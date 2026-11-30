/**
 * @module Scenes/ValtherionHallScene
 * Primary playable 2D Metroidvania scene of ECLIPSE — O Reino das Sombras.
 * Supports:
 * - Collectible Field Pickups & Monster Drops (Poções de Sangue, Poções de Poder, e Armas Diferentes)
 * - Real-time In-Match Weapon Swapping & Potion Consumption from the Corner Backpack (Mochilinha)
 * - Dynamic Responsive Camera Zoom (`Phaser.Scale.RESIZE`)
 */

import Phaser from 'phaser';
import { GothicAudioEngine } from '../audio/GothicAudioEngine';
import { CombatSystem } from '../combat/CombatSystem';
import { EventBus } from '../core/EventBus';
import { GameEngine } from '../core/GameEngine';
import { InputManager } from '../core/InputManager';
import { BiomeMonster } from '../enemies/BiomeMonster';
import { CursedWolf } from '../enemies/CursedWolf';
import { EnemyBase } from '../enemies/EnemyBase';
import {
  FacelessKnightMiniBoss,
  MAJOR_BOSS_PROFILES,
  MajorBossId,
} from '../enemies/FacelessKnightMiniBoss';
import { ShadowSentinel } from '../enemies/ShadowSentinel';
import { VampireBat } from '../enemies/VampireBat';
import { Player, PlayerProjectile } from '../entities/Player';
import { SaveSanctuary } from '../entities/SaveSanctuary';
import { InventorySystem } from '../inventory/InventorySystem';
import { getCharacterDefinition, PlayableCharacterId } from '../progression/CharacterRoster';
import { ProgressionSystem } from '../progression/ProgressionSystem';
import {
  BuiltChestEntity,
  BuiltDoorZone,
  BuiltFieldPickup,
  BuiltHazardEntity,
  BuiltMovingPlatform,
  PerchingCrowEntity,
  ValtherionRoomBuilder,
} from '../world/ValtherionRoomBuilder';
import {
  DEFAULT_STARTING_ROOM_ID,
  RoomDefinition,
  WORLD_ROOMS,
} from '../world/WorldRegistry';

export class ValtherionHallScene extends Phaser.Scene {
  private currentRoom!: RoomDefinition;
  private player!: Player;
  private inputManager!: InputManager;
  private enemies!: Phaser.Physics.Arcade.Group;
  private platformsGroup!: Phaser.Physics.Arcade.StaticGroup;
  private sanctuary!: SaveSanctuary;
  private doorZones: BuiltDoorZone[] = [];
  private chests: BuiltChestEntity[] = [];
  private pickups: BuiltFieldPickup[] = [];
  private crows: PerchingCrowEntity[] = [];
  private hazards: BuiltHazardEntity[] = [];
  private movingPlatforms: BuiltMovingPlatform[] = [];
  private activeMiniBoss?: FacelessKnightMiniBoss;

  private isScenePaused = false;
  private isTransitioningRoom = false;
  private isBossIntroActive = false;
  private enemiesSlainInStage = 0;
  private lastHudBroadcastTime = 0;
  private lastContactDamageTime = 0;
  private lastHazardDamageTime = 0;
  private lastFramedWidth = 0;
  private lastFramedHeight = 0;
  private baseFollowOffsetY = -18;
  private unsubscribePause?: () => void;
  private unsubscribeRespawn?: () => void;
  private unsubscribePotionDrank?: () => void;
  private unsubscribeWeaponEquipped?: () => void;
  private unsubscribeStageAdvance?: () => void;

  constructor() {
    super({ key: 'ValtherionHallScene' });
  }

  public create(): void {
    this.isTransitioningRoom = false;
    this.isBossIntroActive = false;
    this.isScenePaused = false;
    CombatSystem.setExternallyPaused(false);
    this.enemiesSlainInStage = 0;
    this.activeMiniBoss = undefined;

    const activeSave = GameEngine.getActiveSave();
    const requestedRoomId = activeSave.checkpoint?.roomId || DEFAULT_STARTING_ROOM_ID;
    this.currentRoom =
      WORLD_ROOMS[requestedRoomId] || WORLD_ROOMS[DEFAULT_STARTING_ROOM_ID];

    // Lock physics world bottom bound strictly to the main floor surface (y = 432) so no boss or enemy can ever sink below the floor
    this.physics.world.setBounds(0, 0, this.currentRoom.width, 432);

    // 1. Build Multi-Biome 2D Room Environment with Field Pickups & Grounded Portals
    const built = ValtherionRoomBuilder.buildRoom(
      this,
      this.currentRoom,
      activeSave.worldFlags || {},
      {
        defeatedBosses: activeSave.defeatedBosses || [],
        hasKey: (keyId: string) => InventorySystem.hasItem(activeSave.inventory, keyId),
      }
    );
    this.platformsGroup = built.platforms;
    this.doorZones = built.doorZones;
    this.chests = built.chests;
    this.pickups = built.pickups;
    this.crows = built.crows;
    this.hazards = built.hazards;
    this.movingPlatforms = built.movingPlatforms;

    // 2. Spawn Save Sanctuary (Altar da Chama Umbral)
    const savePointDef = this.currentRoom.savePoints[0];
    const isAlreadyKindled = Boolean(
      activeSave.worldFlags?.[`sanctuary_${savePointDef.id}`] ||
        activeSave.worldFlags?.first_sanctuary_kindled
    );
    this.sanctuary = new SaveSanctuary(this, savePointDef, isAlreadyKindled);

    // 3. Calculate Player Derived Stats from Progression + Inventory
    const weaponPower = InventorySystem.getEquippedWeaponPower(activeSave.inventory);
    const weaponStyle = InventorySystem.getEquippedWeaponStyle(activeSave.inventory);
    const armorDefense = InventorySystem.getEquippedDefense(activeSave.inventory);
    const attackPower = ProgressionSystem.calculateMeleeBaseDamage(
      activeSave.progression.level,
      activeSave.progression.attributes,
      weaponPower
    );
    const defensePower = ProgressionSystem.calculateDefenseMitigation(
      activeSave.progression.attributes,
      armorDefense
    );

    const rawSpawnX = activeSave.checkpoint?.positionX || 180;
    const rawSpawnY = activeSave.checkpoint?.positionY || 396;
    const safeSpawnY = Math.min(rawSpawnY, 398);

    // 4. Spawn Selected Protagonist (Kaelen Vane, Sylvara Noctis, or Vaelen Thorne)
    const charId = (activeSave.progression.characterId || 'kaelen_shadow_warden') as PlayableCharacterId;
    this.player = new Player(this, rawSpawnX, safeSpawnY, charId, {
      currentHp: activeSave.progression.currentHp,
      maxHp: activeSave.progression.maxHp,
      currentUmbra: activeSave.progression.currentUmbra,
      maxUmbra: activeSave.progression.maxUmbra,
      attackPower,
      defensePower,
      equippedWeaponStyle: weaponStyle,
    });

    this.physics.add.collider(this.player, built.platforms);
    this.physics.add.collider(this.player, built.movingPlatformsGroup);

    // Functional Hazards Overlap (Iron Spikes, Blood-Briar Thorns, Abyssal Lava)
    this.physics.add.overlap(this.player, built.hazardsGroup, (_pObj, hObj) => {
      if (this.player.isDead || this.time.now - this.lastHazardDamageTime < 820) return;
      const hazardSprite = hObj as Phaser.Physics.Arcade.Image;
      const matched = this.hazards.find((h) => h.sprite === hazardSprite);
      const dmg = matched ? matched.spec.damage : 16;
      const didHit = this.player.receiveDamage(dmg, hazardSprite.x);
      if (didHit) {
        this.lastHazardDamageTime = this.time.now;
        const pBody = this.player.body as Phaser.Physics.Arcade.Body;
        pBody.setVelocityY(-270);
        this.syncPlayerVitalsToSave();
        if (this.player.isDead) {
          EventBus.emit('player:died', undefined);
        }
      }
    });

    // 5. Spawn Biome-Specific Enemies & Mini-Boss
    this.enemies = this.physics.add.group();
    this.spawnRoomEnemies(built.platforms);

    // 6. Configure Melee Attack Overlap with Enemies
    this.physics.add.overlap(
      this.player.activeAttackHitbox,
      this.enemies,
      (_hitbox, enemyObj) => {
        const enemy = enemyObj as EnemyBase;
        if (!this.player.isAttacking || !this.player.isAttackHitboxActive || enemy.isDead) {
          return;
        }
        if (this.player.hitEnemiesInCurrentSwing.has(enemy)) return;

        this.player.hitEnemiesInCurrentSwing.add(enemy);
        const damageMultiplier = this.player.isAerialAttack ? 1.15 : 1.0;

        enemy.takeDamage(
          Math.floor(this.player.attackPower * damageMultiplier),
          this.player.x,
          this.time.now,
          this.player.isAerialAttack,
          (slain) => {
            this.handleEnemySlain(slain);
          },
          this.player.lastAttackStyle
        );
      }
    );

    // 7. Configure Player Projectile / Spell Overlap with Enemies
    this.physics.add.overlap(
      this.player.projectilesGroup,
      this.enemies,
      (projObj, enemyObj) => {
        const proj = projObj as PlayerProjectile;
        const enemy = enemyObj as EnemyBase;
        if (!proj.active || enemy.isDead) return;
        if (proj.hitEnemies.has(enemy)) return;

        proj.hitEnemies.add(enemy);
        enemy.takeDamage(
          proj.damageAmount,
          proj.x,
          this.time.now,
          true,
          (slain) => {
            this.handleEnemySlain(slain);
          },
          proj.hitStyle || 'arcane'
        );

        if (!proj.piercing) {
          proj.destroy();
        }
      }
    );

    // 8. Configure Contact Damage between Enemies and Player
    this.physics.add.overlap(this.player, this.enemies, (_playerObj, enemyObj) => {
      const enemy = enemyObj as EnemyBase;
      if (enemy.isDead || this.player.isDead) return;
      if (this.time.now - this.lastContactDamageTime < 450) return;

      const didDamage = this.player.receiveDamage(
        Math.floor(enemy.config.attackDamage * 0.72),
        enemy.x
      );
      if (didDamage) {
        this.lastContactDamageTime = this.time.now;
        this.syncPlayerVitalsToSave();
        if (this.player.isDead) {
          EventBus.emit('player:died', undefined);
        }
      }
    });

    // 9. Rock-Solid Locked Camera Framing (No involuntary zoom or oscillating look-ahead shifts)
    this.lastFramedWidth = 0;
    this.lastFramedHeight = 0;
    this.cameras.main.setBounds(0, 0, this.currentRoom.width, this.currentRoom.height);
    this.cameras.main.startFollow(this.player, true, 0.14, 0.04, 0, -20);
    this.cameras.main.setDeadzone(24, 96);
    this.applyResponsiveCameraFraming(this.scale.gameSize.width, this.scale.gameSize.height, true);
    this.cameras.main.fadeIn(420, 9, 7, 14);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      if (!this.sys || !this.cameras?.main) return;
      this.applyResponsiveCameraFraming(gameSize.width, gameSize.height, false);
    };
    this.scale.on('resize', onResize);

    // 10. Multiplatform Input Manager & Automatic Regional Soundtrack Switching
    this.inputManager = new InputManager(this);
    GothicAudioEngine.setMusicForBiome(
      this.currentRoom.biome,
      this.currentRoom.stageNumber
    );

    // Event Listeners for Pause, Respawn, Potion Consumption, Weapon Swap & In-Stage Map Fast Travel
    this.unsubscribePause = EventBus.on('game:set_paused', (paused) => {
      this.isScenePaused = paused;
      CombatSystem.setExternallyPaused(paused);
      if (!this.sys || !this.physics || !this.physics.world) {
        return;
      }
      if (paused) {
        this.physics.world.pause();
      } else {
        this.physics.world.resume();
      }
    });

    this.unsubscribePotionDrank = EventBus.on(
      'player:potion_drank',
      ({ healAmount, umbraAmount }) => {
        if (!this.player || !this.player.active) return;
        this.player.applyPotionRestore(healAmount, umbraAmount);
        this.syncPlayerVitalsToSave();
      }
    );

    this.unsubscribeWeaponEquipped = EventBus.on('player:weapon_equipped', () => {
      if (!this.player || !this.player.active) return;
      const save = GameEngine.getActiveSave();
      const nextWeaponPower = InventorySystem.getEquippedWeaponPower(save.inventory);
      const nextStyle = InventorySystem.getEquippedWeaponStyle(save.inventory);
      const nextAttackPower = ProgressionSystem.calculateMeleeBaseDamage(
        save.progression.level,
        save.progression.attributes,
        nextWeaponPower
      );
      this.player.applyWeaponEquip(nextStyle, nextAttackPower);
    });

    const unsubscribeFastTravel = EventBus.on(
      'room:fast_travel',
      ({ targetRoomId, targetRegionId, spawnX, spawnY }) => {
        if (!this.sys || this.isTransitioningRoom) return;
        if (targetRoomId === this.currentRoom.id) {
          this.player?.setPosition(spawnX, Math.min(spawnY, 398));
          return;
        }
        this.transitionToRoom(targetRoomId, targetRegionId, spawnX, spawnY);
      }
    );

    this.unsubscribeRespawn = EventBus.on('game:respawn', (saveData) => {
      if (!this.sys || !this.physics || !this.physics.world || !this.player?.active) {
        return;
      }
      if (saveData.checkpoint.roomId !== this.currentRoom.id) {
        this.scene.restart();
        return;
      }
      const respawnY = Math.min(saveData.checkpoint.positionY, 398);
      this.isBossIntroActive = false;
      this.player.isInCutscene = false;
      this.player.setPosition(saveData.checkpoint.positionX, respawnY);
      this.player.restoreFullVitals();
      this.cameras.main?.startFollow(this.player, true, 0.14, 0.04, 0, this.baseFollowOffsetY);
      this.enemies.clear(true, true);
      this.spawnRoomEnemies(built.platforms);
      this.cameras.main?.fadeIn(400, 9, 7, 14);
    });

    this.unsubscribeStageAdvance = EventBus.on(
      'stage:advance_confirmed',
      ({ targetRoomId, targetRegionId, spawnX, spawnY }) => {
        if (!this.sys) return;
        this.transitionToRoom(targetRoomId, targetRegionId, spawnX, spawnY);
      }
    );

    const cleanupSceneListeners = () => {
      this.scale.off('resize', onResize);
      this.inputManager?.destroy();
      CombatSystem.setExternallyPaused(false);
      this.unsubscribePause?.();
      this.unsubscribePause = undefined;
      this.unsubscribePotionDrank?.();
      this.unsubscribePotionDrank = undefined;
      this.unsubscribeWeaponEquipped?.();
      this.unsubscribeWeaponEquipped = undefined;
      this.unsubscribeStageAdvance?.();
      this.unsubscribeStageAdvance = undefined;
      unsubscribeFastTravel();
      this.unsubscribeRespawn?.();
      this.unsubscribeRespawn = undefined;
    };

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanupSceneListeners);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanupSceneListeners);
  }

  private applyResponsiveCameraFraming(
    bufferWidth: number,
    bufferHeight: number,
    force = false
  ): void {
    const dpr = GameEngine.getRenderDpr();
    const safeW = Math.max(260, Math.round(bufferWidth / dpr));
    const safeH = Math.max(220, Math.round(bufferHeight / dpr));

    // Ignore minor mobile browser bar / HUD micro-resize jitter (< 52px) so camera zoom stays 100% locked
    if (
      !force &&
      this.lastFramedWidth > 0 &&
      Math.abs(safeW - this.lastFramedWidth) < 52 &&
      Math.abs(safeH - this.lastFramedHeight) < 52
    ) {
      return;
    }

    this.lastFramedWidth = safeW;
    this.lastFramedHeight = safeH;

    const isPortrait = safeH > safeW;
    if (isPortrait) {
      // Fill mobile portrait screen cleanly so floor sits comfortably above bottom touch controls
      const minHeightFillZoom = safeH / 565;
      const widthComfortZoom = safeW / 355;
      const logicalZoom = Phaser.Math.Clamp(
        Math.max(minHeightFillZoom, widthComfortZoom),
        0.92,
        1.42
      );
      this.cameras.main.setZoom(logicalZoom * dpr);
      this.baseFollowOffsetY = 8;
      this.cameras.main.setFollowOffset(0, this.baseFollowOffsetY);
    } else {
      const targetVisibleWorldWidth = 860;
      const targetVisibleWorldHeight = 485;
      const zoomX = safeW / targetVisibleWorldWidth;
      const zoomY = safeH / targetVisibleWorldHeight;
      const proportionalZoom = Math.min(zoomX, zoomY * 1.04);
      const logicalZoom = Phaser.Math.Clamp(proportionalZoom, 0.72, 1.42);
      this.cameras.main.setZoom(logicalZoom * dpr);
      this.baseFollowOffsetY = -18;
      this.cameras.main.setFollowOffset(0, this.baseFollowOffsetY);
    }
  }

  private spawnRoomEnemies(platforms: Phaser.Physics.Arcade.StaticGroup): void {
    const activeSave = GameEngine.getActiveSave();
    const { width, stageNumber, enemySpecies, majorBossId } = this.currentRoom;
    const speciesList =
      enemySpecies && enemySpecies.length > 0
        ? enemySpecies
        : (['cursed_wolf', 'vampire_bat', 'shadow_sentinel'] as const);

    // Spawn 9 to 11 enemies distributed across the entire long stage (from x=460 to width-520)
    const startX = 460;
    const endX = majorBossId ? width - 780 : width - 380;
    const stepX = 330;
    let spawnIndex = 0;

    for (let sx = startX; sx <= endX; sx += stepX) {
      const species = speciesList[spawnIndex % speciesList.length];
      spawnIndex++;

      if (species === 'vampire_bat') {
        const batY = 230 + (spawnIndex % 3) * 35;
        const bat = new VampireBat(this, sx, batY, 125);
        this.enemies.add(bat);
      } else if (species === 'cursed_wolf') {
        const wolf = new CursedWolf(this, sx, 402, 140);
        this.enemies.add(wolf);
        this.physics.add.collider(wolf, platforms);
      } else if (species === 'shadow_sentinel') {
        const sentinel = new ShadowSentinel(this, sx, 396, 130);
        this.enemies.add(sentinel);
        this.physics.add.collider(sentinel, platforms);
      } else if (
        species === 'crypt_skeleton' ||
        species === 'mist_wraith' ||
        species === 'obsidian_gargoyle' ||
        species === 'crimson_warlock'
      ) {
        const isAerial = species === 'mist_wraith' || species === 'obsidian_gargoyle';
        const spawnY = isAerial ? 245 + (spawnIndex % 2) * 40 : 396;
        const monster = new BiomeMonster(this, sx, spawnY, species, 140, stageNumber);
        this.enemies.add(monster);
        if (!isAerial) {
          this.physics.add.collider(monster, platforms);
        }
      }
    }

    // Spawn the Major Act Boss on every 10th stage (Fase 10, 20, 30, 40, 50)
    if (majorBossId) {
      const isBossDefeated = activeSave.defeatedBosses.includes(majorBossId);
      const bossX = width - 420;
      if (!isBossDefeated) {
        this.activeMiniBoss = new FacelessKnightMiniBoss(
          this,
          bossX,
          366,
          160,
          majorBossId
        );
        this.enemies.add(this.activeMiniBoss);
        this.physics.add.collider(this.activeMiniBoss, platforms);
      } else {
        const guard = new ShadowSentinel(this, bossX, 396, 135);
        this.enemies.add(guard);
        this.physics.add.collider(guard, platforms);
      }
    }
  }

  private ensureMajorBossPresentAndAccessible(): void {
    const majorBossId = this.currentRoom.majorBossId;
    if (!majorBossId) return;

    const save = GameEngine.getActiveSave();
    if (save.defeatedBosses.includes(majorBossId)) return;

    if (!this.activeMiniBoss || !this.activeMiniBoss.active || this.activeMiniBoss.isDead) {
      const bossX = this.currentRoom.width - 420;
      this.activeMiniBoss = new FacelessKnightMiniBoss(
        this,
        bossX,
        366,
        160,
        majorBossId
      );
      this.enemies.add(this.activeMiniBoss);
      if (this.platformsGroup) {
        this.physics.add.collider(this.activeMiniBoss, this.platformsGroup);
      }
    }

    // If player is already inside the final boss arena at the east end of the stage, ensure the boss is within arena sight
    if (
      this.activeMiniBoss &&
      !this.activeMiniBoss.isDead &&
      this.player.x >= this.currentRoom.width - 740
    ) {
      const arenaMinX = this.currentRoom.width - 820;
      const arenaMaxX = this.currentRoom.width - 150;
      if (this.activeMiniBoss.x < arenaMinX || this.activeMiniBoss.x > arenaMaxX) {
        const targetX = Phaser.Math.Clamp(this.player.x - 165, arenaMinX + 60, arenaMaxX - 40);
        this.activeMiniBoss.setPosition(targetX, 366);
      }
    }
  }

  private handleEnemySlain(enemy: EnemyBase): void {
    this.enemiesSlainInStage += 1;
    const bossProfile = MAJOR_BOSS_PROFILES[enemy.config.id as MajorBossId];

    if (bossProfile) {
      this.activeMiniBoss = undefined;
      const save = GameEngine.getActiveSave();
      save.worldFlags[`boss_defeated_${bossProfile.id}`] = true;
      if (bossProfile.id === 'miniboss_vargos_faceless_knight') {
        save.worldFlags.valtherion_outer_gate_unlocked = true;
        InventorySystem.addItem(save.inventory, 'key_valtherion_gate_crest', 1);
      }
      if (bossProfile.id === 'boss_stage_50_vaelkor') {
        save.worldFlags.campaign_completed_eclipse_50 = true;
      }
      if (!save.defeatedBosses.includes(bossProfile.id)) {
        save.defeatedBosses.push(bossProfile.id);
      }

      // Visually break chains & ignite runes on any portal unlocked by this boss
      let unlockedAnyDoor = false;
      for (const builtDoor of this.doorZones) {
        if (!builtDoor.isLocked) continue;
        const bossCleared =
          !builtDoor.definition.requiresBossDefeatedId ||
          save.defeatedBosses.includes(builtDoor.definition.requiresBossDefeatedId);
        const keySatisfied =
          !builtDoor.definition.lockedByKeyId ||
          InventorySystem.hasItem(save.inventory, builtDoor.definition.lockedByKeyId);
        if (bossCleared && keySatisfied) {
          builtDoor.playUnlockAnimation();
          unlockedAnyDoor = true;
        }
      }
      if (unlockedAnyDoor) {
        GothicAudioEngine.playDoorUnlock();
        this.cameras.main.flash(320, 251, 191, 36, false);
      }

      // If Vaelkor (Stage 50 Final Boss) is slain, automatically present the Grand Campaign Finale after his collapse fanfare
      if (bossProfile.id === 'boss_stage_50_vaelkor' && this.currentRoom.stageNumber === 50) {
        this.time.delayedCall(3400, () => {
          if (!this.sys || this.isTransitioningRoom || this.player.isDead) return;
          this.isTransitioningRoom = true;
          this.syncPlayerVitalsToSave();
          this.player.playVictoryPose();
          GothicAudioEngine.playStageVictory();
          const targetRoom = WORLD_ROOMS[DEFAULT_STARTING_ROOM_ID];
          EventBus.emit('stage:completed', {
            completedRoomId: this.currentRoom.id,
            stageNumber: 50,
            stageName: this.currentRoom.name,
            regionName: this.currentRoom.regionName,
            targetRoomId: targetRoom.id,
            targetRegionId: targetRoom.regionId,
            targetStageNumber: 1,
            targetStageName: targetRoom.name,
            targetSpawnX: 180,
            targetSpawnY: 396,
            enemiesSlainInStage: this.enemiesSlainInStage,
            xpReward: 1500,
            goldReward: 850,
            bonusItemId: 'elixir_eclipse_sovereign',
            isCampaignFinale: true,
          });
        });
      }
    }

    EventBus.emit('player:enemy_slain', {
      enemyId: enemy.config.id,
      xpEarned: enemy.config.xpReward,
      goldEarned: enemy.config.goldReward,
      isBoss: Boolean(bossProfile),
    });

    // Drop a collectible Blood Potion or Power Potion where the enemy fell
    const dropRoll = Phaser.Math.Between(1, 100);
    if (dropRoll <= 75) {
      const isBloodDrop = dropRoll % 2 === 0;
      const dropItemId = isBloodDrop ? 'elixir_sanguine_draught' : 'elixir_umbral_nectar';
      const texKey = isBloodDrop ? 'pickup_blood_potion' : 'pickup_power_potion';
      const haloColor = isBloodDrop ? 0xef4444 : 0x8b5cf6;
      const dropY = Math.min(enemy.y, 412);

      const halo = this.add.circle(enemy.x, dropY, 16, haloColor, 0.25).setDepth(21);
      const sprite = this.add.sprite(enemy.x, dropY, texKey).setDepth(22);

      this.tweens.add({
        targets: [sprite, halo],
        y: dropY - 6,
        yoyo: true,
        repeat: -1,
        duration: 800,
      });

      this.pickups.push({
        pickupFlagId: '',
        itemId: dropItemId,
        quantity: 1,
        sprite,
        halo,
        isCollected: false,
      });
    }
  }

  private syncPlayerVitalsToSave(): void {
    const save = GameEngine.getActiveSave();
    save.progression.currentHp = this.player.currentHp;
    save.progression.currentUmbra = this.player.currentUmbra;
  }

  public update(time: number): void {
    const input = this.inputManager.pollFrameInput();

    if (input.pauseJustPressed) {
      EventBus.emit('game:toggle_pause', undefined);
      return;
    }

    if (this.isScenePaused || this.isTransitioningRoom) return;

    // 1. Update Moving Mechanical Clockwork Platforms & Carry Player Rider Smoothly
    for (const mp of this.movingPlatforms) {
      if (!mp.sprite.active) continue;
      mp.prevX = mp.sprite.x;
      mp.prevY = mp.sprite.y;
      const wave = Math.sin(time * 0.001 * mp.spec.speed + mp.phaseOffset) * mp.spec.range;
      const nextX = mp.spec.axis === 'x' ? mp.originX + wave : mp.originX;
      const nextY = mp.spec.axis === 'y' ? mp.originY + wave : mp.originY;
      mp.sprite.setPosition(nextX, nextY);
      const mpBody = mp.sprite.body as Phaser.Physics.Arcade.Body;
      mpBody.updateFromGameObject();

      // If player is standing on top of this moving platform, carry horizontally
      const pBody = this.player.body as Phaser.Physics.Arcade.Body;
      const dx = nextX - mp.prevX;
      if (
        Math.abs(dx) > 0.01 &&
        pBody.blocked.down &&
        Math.abs(this.player.x - nextX) <= 72 &&
        Math.abs(pBody.bottom - mpBody.top) <= 10
      ) {
        this.player.x += dx;
      }
    }

    // 1b. Guarantee Major Act Boss is present in the arena & trigger Cinematic Boss Entrance on approach
    this.ensureMajorBossPresentAndAccessible();

    if (
      this.activeMiniBoss &&
      !this.activeMiniBoss.isDead &&
      !this.activeMiniBoss.hasTriggeredIntro &&
      !this.isBossIntroActive &&
      !this.player.isDead
    ) {
      const distToBoss = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        this.activeMiniBoss.x,
        this.activeMiniBoss.y
      );
      if (distToBoss <= 470) {
        this.startCinematicBossIntro(this.activeMiniBoss);
      }
    }

    // 1c. Update Player Movement, Combat, Spells & Animations
    this.player.updateMovementAndActions(time, input);

    // 2. Update All Active Enemies
    this.enemies.getChildren().forEach((child) => {
      const enemy = child as EnemyBase;
      enemy.updateBehavior(time, this.player);
    });

    // 3. Startle Perching Crows when Player Approaches
    for (const crow of this.crows) {
      if (crow.hasFlown || !crow.sprite.active) continue;
      const dist = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        crow.sprite.x,
        crow.sprite.y
      );
      if (dist <= 115) {
        crow.hasFlown = true;
        crow.sprite.play('crow-fly');
        const flyDir = this.player.x < crow.sprite.x ? 1 : -1;
        crow.sprite.setFlipX(flyDir === -1);
        this.tweens.add({
          targets: crow.sprite,
          x: crow.sprite.x + flyDir * 280,
          y: crow.sprite.y - 210,
          alpha: 0,
          duration: 1450,
          ease: 'Quad.In',
          onComplete: () => crow.sprite.destroy(),
        });
      }
    }

    // 4. Collect Field Pickups (Potions & Swappable Weapons) into Player's Mochila
    for (const pickup of this.pickups) {
      if (pickup.isCollected || !pickup.sprite.active) continue;
      const dist = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        pickup.sprite.x,
        pickup.sprite.y
      );
      if (dist <= 40) {
        pickup.isCollected = true;
        GothicAudioEngine.playWeaponEquip();

        this.tweens.add({
          targets: [pickup.sprite, pickup.halo],
          y: pickup.sprite.y - 24,
          scale: 1.4,
          alpha: 0,
          duration: 280,
          onComplete: () => {
            pickup.sprite.destroy();
            pickup.halo.destroy();
          },
        });

        EventBus.emit('item:pickup', {
          pickupFlagId: pickup.pickupFlagId || undefined,
          itemId: pickup.itemId,
          quantity: pickup.quantity,
        });
      }
    }

    // 5. Check Proximity to Save Sanctuary (Altar da Chama Umbral)
    const distToSanctuary = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.sanctuary.x,
      this.sanctuary.y
    );
    const nearSanctuary = distToSanctuary <= 64;
    this.sanctuary.setPlayerNearby(nearSanctuary);

    if (nearSanctuary && input.interactJustPressed && !this.player.isDead) {
      this.sanctuary.kindleAndSave();
      this.syncPlayerVitalsToSave();

      EventBus.emit('sanctuary:rest', {
        savePointId: this.sanctuary.definition.id,
        roomId: this.sanctuary.definition.roomId,
        regionId: this.sanctuary.definition.regionId,
        x: this.sanctuary.definition.spawnX,
        y: this.sanctuary.definition.spawnY,
      });
    }

    // 6. Check Proximity to Secret Relic Chests
    let nearChestPrompt: string | undefined;
    for (const chest of this.chests) {
      if (chest.isOpened) continue;
      const dist = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        chest.sprite.x,
        chest.sprite.y
      );
      if (dist <= 58) {
        nearChestPrompt = `Abrir ${chest.definition.label}`;
        if (input.interactJustPressed && !this.player.isDead) {
          chest.isOpened = true;
          chest.sprite.setTexture('chest_open');
          GothicAudioEngine.playSanctuarySave();

          EventBus.emit('chest:opened', {
            chestId: chest.definition.id,
            itemId: chest.definition.rewardItemId,
            goldAmount: chest.definition.rewardGold,
            label: chest.definition.label,
          });
        }
      }
    }

    // 7. Check Proximity to Room Transition Doors / Portals
    let nearInteractableLabel: string | undefined = nearChestPrompt;
    const save = GameEngine.getActiveSave();

    for (const builtDoor of this.doorZones) {
      const dist = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        builtDoor.zone.x,
        builtDoor.zone.y
      );
      if (dist <= 78) {
        nearInteractableLabel = builtDoor.definition.label;

        if (input.interactJustPressed && !this.player.isDead) {
          const reqBoss = builtDoor.definition.requiresBossDefeatedId;
          if (reqBoss && !save.defeatedBosses.includes(reqBoss)) {
            this.ensureMajorBossPresentAndAccessible();
            if (this.activeMiniBoss && !this.activeMiniBoss.isDead) {
              const engageX = Math.max(280, builtDoor.zone.x - 220);
              if (Math.abs(this.activeMiniBoss.x - this.player.x) > 260) {
                this.activeMiniBoss.setPosition(engageX, 366);
              }
              this.activeMiniBoss.isEngagedWithPlayer = true;
              if (!this.activeMiniBoss.hasTriggeredIntro && !this.isBossIntroActive) {
                this.startCinematicBossIntro(this.activeMiniBoss);
              }
            }
            builtDoor.playLockedShake();
            GothicAudioEngine.playEnemyHit(false);
            const reqProfile = MAJOR_BOSS_PROFILES[reqBoss as MajorBossId];
            const bossTitle = reqProfile ? reqProfile.name : 'o Chefão desta Fase';
            EventBus.emit('banner:notify', {
              text: `Portão Selado: Derrote ${bossTitle} bem aqui diante do portão para destrancar a passagem!`,
              tone: 'crimson',
            });
            break;
          }

          const reqKey = builtDoor.definition.lockedByKeyId;
          if (reqKey && !InventorySystem.hasItem(save.inventory, reqKey)) {
            builtDoor.playLockedShake();
            GothicAudioEngine.playEnemyHit(false);
            EventBus.emit('banner:notify', {
              text: `${builtDoor.definition.label}: Selado pelo Brasão Real do Claustro Interior.`,
              tone: 'gold',
            });
            break;
          }

          // If door was still visually locked when key was obtained externally, unlock it first
          if (builtDoor.isLocked) {
            builtDoor.playUnlockAnimation();
            GothicAudioEngine.playDoorUnlock();
          }

          const targetRoom = WORLD_ROOMS[builtDoor.definition.targetRoomId];
          if (targetRoom) {
            if (builtDoor.isEastExit) {
              // Stage Exit Celebration: Door Opens + Hero Victory Pose + Stage Complete Summary!
              this.isTransitioningRoom = true;
              this.syncPlayerVitalsToSave();
              builtDoor.playOpenAnimation();
              this.player.playVictoryPose();
              GothicAudioEngine.playDoorOpen();
              GothicAudioEngine.playStageVictory();

              const stageNum = this.currentRoom.stageNumber;
              const isCampaignFinale = stageNum === 50;
              const xpReward = 95 + stageNum * 18 + (this.currentRoom.majorBossId ? 140 : 0);
              const goldReward = 45 + stageNum * 12 + (this.currentRoom.majorBossId ? 120 : 0);
              const bonusItemId =
                stageNum % 5 === 0
                  ? 'elixir_eclipse_sovereign'
                  : stageNum % 2 === 0
                  ? 'elixir_umbral_nectar'
                  : 'elixir_sanguine_draught';

              this.time.delayedCall(920, () => {
                if (!this.sys) return;
                EventBus.emit('stage:completed', {
                  completedRoomId: this.currentRoom.id,
                  stageNumber: stageNum,
                  stageName: this.currentRoom.name,
                  regionName: this.currentRoom.regionName,
                  targetRoomId: targetRoom.id,
                  targetRegionId: targetRoom.regionId,
                  targetStageNumber: targetRoom.stageNumber,
                  targetStageName: targetRoom.name,
                  targetSpawnX: builtDoor.definition.targetSpawnX,
                  targetSpawnY: builtDoor.definition.targetSpawnY,
                  enemiesSlainInStage: this.enemiesSlainInStage,
                  xpReward,
                  goldReward,
                  bonusItemId,
                  isCampaignFinale,
                });
              });
              return;
            }

            // Westward return door: smooth open + transition without victory modal
            builtDoor.playOpenAnimation();
            GothicAudioEngine.playDoorOpen();
            this.isTransitioningRoom = true;
            this.time.delayedCall(380, () => {
              if (!this.sys) return;
              this.transitionToRoom(
                targetRoom.id,
                targetRoom.regionId,
                builtDoor.definition.targetSpawnX,
                builtDoor.definition.targetSpawnY
              );
            });
            return;
          }
        }
      }
    }

    // 8. Broadcast HUD Telemetry at 20Hz
    if (time - this.lastHudBroadcastTime >= 50) {
      this.lastHudBroadcastTime = time;
      this.player.maxHp = save.progression.maxHp;
      this.player.maxUmbra = save.progression.maxUmbra;

      const charDef = getCharacterDefinition(save.progression.characterId);
      const equippedWeaponDef = InventorySystem.getItemDefinition(
        save.inventory.equipped.primaryWeaponId
      );

      const activeBossPayload =
        this.activeMiniBoss &&
        !this.activeMiniBoss.isDead &&
        this.activeMiniBoss.isEngagedWithPlayer
          ? {
              id: this.activeMiniBoss.config.id,
              name: this.activeMiniBoss.config.name,
              title: this.activeMiniBoss.bossProfile.title,
              currentHp: this.activeMiniBoss.currentHp,
              maxHp: this.activeMiniBoss.config.maxHp,
              phase: this.activeMiniBoss.bossPhase,
            }
          : undefined;

      EventBus.emit('hud:update', {
        characterId: charDef.id,
        characterName: charDef.name,
        equippedWeaponName: equippedWeaponDef?.name || charDef.weaponName,
        signatureSkillName: charDef.signatureSkillName,
        signatureSkillCost: charDef.signatureSkillUmbraCost,
        currentHp: this.player.currentHp,
        maxHp: this.player.maxHp,
        currentUmbra: this.player.currentUmbra,
        maxUmbra: this.player.maxUmbra,
        level: save.progression.level,
        experience: save.progression.experience,
        experienceToNextLevel: save.progression.experienceToNextLevel,
        goldCinders: save.inventory.goldCinders,
        roomId: this.currentRoom.id,
        stageNumber: this.currentRoom.stageNumber,
        roomName: this.currentRoom.name,
        regionName: this.currentRoom.regionName,
        roomWidth: this.currentRoom.width,
        roomHeight: this.currentRoom.height,
        sanctuaryX: this.sanctuary?.x,
        hasBoss: Boolean(this.currentRoom.majorBossId),
        nearSanctuary,
        sanctuaryName: nearSanctuary ? this.sanctuary.definition.name : undefined,
        nearInteractableLabel,
        gamepadConnected: input.gamepadConnected,
        playerX: Math.round(this.player.x),
        playerY: Math.round(this.player.y),
        activeBoss: activeBossPayload,
      });
    }
  }

  /**
   * Coordinates the imposing pre-battle boss entrance using smooth horizontal camera panning ONLY
   * (strictly preserving locked camera zoom so the screen never jitters or zooms unexpectedly).
   */
  private startCinematicBossIntro(boss: FacelessKnightMiniBoss): void {
    this.isBossIntroActive = true;
    this.player.isInCutscene = true;

    const cam = this.cameras.main;
    cam.stopFollow();
    cam.pan(boss.x - 16, boss.y - 24, 520, 'Sine.easeInOut', true);

    boss.triggerBossIntro(() => {
      if (!this.sys || !this.cameras?.main || !this.player?.active) {
        this.isBossIntroActive = false;
        return;
      }

      this.cameras.main.pan(this.player.x, this.player.y, 440, 'Sine.easeInOut', true);
      this.time.delayedCall(450, () => {
        if (!this.sys || !this.cameras?.main || !this.player?.active) return;
        this.cameras.main.startFollow(this.player, true, 0.14, 0.04, 0, this.baseFollowOffsetY);
        this.player.isInCutscene = false;
        this.isBossIntroActive = false;
      });
    });
  }

  private transitionToRoom(
    targetRoomId: string,
    targetRegionId: string,
    spawnX: number,
    spawnY: number
  ): void {
    this.isTransitioningRoom = true;
    this.syncPlayerVitalsToSave();

    EventBus.emit('room:transition', {
      targetRoomId,
      targetRegionId,
      spawnX,
      spawnY,
    });

    this.cameras.main.fadeOut(320, 7, 5, 11);
    this.time.delayedCall(330, () => {
      this.scene.restart();
    });
  }
}
