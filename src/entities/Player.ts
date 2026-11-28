/**
 * @module Entities/Player
 * Controllable 2D protagonist entity supporting all 3 playable heroes of ECLIPSE:
 * - Kaelen Vane (Guardião do Eclipse)
 * - Sylvara Noctis (Caçadora da Lua Sangrenta)
 * - Vaelen Thorne (Feiticeiro do Véu Abissal)
 *
 * Implements strict potion-only recovery for Sangue (HP) and Poder/Magia (Umbra),
 * plus real-time in-match Weapon Swapping (Sword, Silver Whip, Blood Moon Scythe,
 * Carmilla Twin Daggers, and Abyssal Arcane Catalyst).
 */

import Phaser from 'phaser';
import { GothicAudioEngine } from '../audio/GothicAudioEngine';
import { CombatHitStyle, CombatSystem } from '../combat/CombatSystem';
import { EventBus } from '../core/EventBus';
import { FrameInputSnapshot } from '../core/InputManager';
import { WeaponAttackStyle } from '../inventory/InventorySystem';
import {
  CharacterDefinition,
  getCharacterDefinition,
  PlayableCharacterId,
} from '../progression/CharacterRoster';

export interface PlayerProjectile extends Phaser.Physics.Arcade.Sprite {
  damageAmount: number;
  piercing: boolean;
  hitStyle?: CombatHitStyle;
  hitEnemies: Set<Phaser.GameObjects.GameObject>;
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  public characterId: PlayableCharacterId;
  public characterDef: CharacterDefinition;
  private animPrefix: 'kaelen' | 'sylvara' | 'vaelen';

  public facing: -1 | 1 = 1;
  public currentHp: number;
  public maxHp: number;
  public currentUmbra: number;
  public maxUmbra: number;
  public attackPower: number;
  public defensePower: number;
  public equippedWeaponStyle: WeaponAttackStyle;

  public isAttacking = false;
  public isAerialAttack = false;
  public isAttackHitboxActive = false;
  public isDodging = false;
  public isInvulnerable = false;
  public isHurtStaggered = false;
  public isDead = false;
  public isCelebratingVictory = false;
  public isInCutscene = false;
  public lastAttackStyle: CombatHitStyle = 'sword';
  private swordComboFlip = false;

  private maxRunSpeed = 225;
  private walkThresholdSpeed = 135;
  private jumpVelocity = -445;
  private dodgeVelocity = 405;

  private moveStartTimestamp = 0;
  private wasOnFloor = true;
  private landingUntil = 0;

  private lastDodgeTime = 0;
  private dodgeCooldownMs = 600;
  private dodgeDurationMs = 230;

  private lastAttackTime = 0;
  private attackCooldownMs = 360;
  private attackDurationMs = 240;

  private lastSkillTime = 0;
  private skillCooldownMs = 580;

  private coyoteTimeUntil = 0;
  private jumpBufferUntil = 0;
  private maxJumps = 2;
  private jumpsRemaining = 2;
  private hasUsedDoubleJump = false;
  private doubleJumpAnimUntil = 0;

  public activeAttackHitbox: Phaser.GameObjects.Zone;
  public hitEnemiesInCurrentSwing = new Set<Phaser.GameObjects.GameObject>();
  public projectilesGroup: Phaser.Physics.Arcade.Group;
  private groundShadow: Phaser.GameObjects.Ellipse;
  private lastGroundedY = 432;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    characterId: PlayableCharacterId,
    stats: {
      currentHp: number;
      maxHp: number;
      currentUmbra: number;
      maxUmbra: number;
      attackPower: number;
      defensePower: number;
      equippedWeaponStyle?: WeaponAttackStyle;
    }
  ) {
    const charDef = getCharacterDefinition(characterId);
    const prefix =
      charDef.id === 'sylvara_blood_huntress'
        ? 'sylvara'
        : charDef.id === 'vaelen_abyssal_sorcerer'
        ? 'vaelen'
        : 'kaelen';

    super(scene, x, y, `${prefix}_idle_0`);

    this.characterId = charDef.id;
    this.characterDef = charDef;
    this.animPrefix = prefix;

    this.currentHp = stats.currentHp;
    this.maxHp = stats.maxHp;
    this.currentUmbra = stats.currentUmbra;
    this.maxUmbra = stats.maxUmbra;
    this.attackPower = stats.attackPower;
    this.defensePower = stats.defensePower;
    this.equippedWeaponStyle =
      stats.equippedWeaponStyle ||
      (charDef.id === 'sylvara_blood_huntress'
        ? 'whip'
        : charDef.id === 'vaelen_abyssal_sorcerer'
        ? 'arcane'
        : 'sword');

    this.maxRunSpeed = charDef.moveSpeed;
    this.walkThresholdSpeed = Math.floor(charDef.moveSpeed * 0.6);
    this.jumpVelocity = charDef.jumpVelocity;
    this.attackCooldownMs = charDef.attackCooldownMs;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    // 256x256 2x-supersampled HD hero texture -> 0.28 scale matches 71.7px crisp world height
    this.setScale(0.28);
    this.setDepth(25);
    this.setCollideWorldBounds(true);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(68, 176);
    body.setOffset(92, 60);
    body.setMaxVelocity(520, 720);

    // Dynamic grounded contact shadow that tracks the floor & softens during jumps
    this.lastGroundedY = Math.min(431, y + 29);
    this.groundShadow = scene.add
      .ellipse(x, this.lastGroundedY, 34, 8, 0x05030a, 0.52)
      .setDepth(23.5);

    this.activeAttackHitbox = scene.add.zone(x + 36, y, charDef.attackRangePx, 46);
    scene.physics.add.existing(this.activeAttackHitbox, false);
    const hitboxBody = this.activeAttackHitbox.body as Phaser.Physics.Arcade.Body;
    hitboxBody.setAllowGravity(false);
    hitboxBody.enable = false;

    this.projectilesGroup = scene.physics.add.group();

    this.playAnimIfNotPlaying(`${this.animPrefix}-idle`);
  }

  private updateGroundShadow(onFloor: boolean): void {
    if (!this.groundShadow || !this.groundShadow.active) return;
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (onFloor) {
      this.lastGroundedY = body.bottom;
    }
    const shadowY = onFloor ? body.bottom - 1 : Math.max(body.bottom + 4, this.lastGroundedY - 1);
    const heightAbove = Math.max(0, shadowY - body.bottom);
    const factor = Phaser.Math.Clamp(1 - heightAbove / 170, 0.28, 1);
    this.groundShadow.setPosition(this.x, Math.min(431, shadowY));
    this.groundShadow.setScale(factor, factor * 0.85);
    this.groundShadow.setAlpha(this.isDead ? 0.3 : 0.52 * factor);
  }

  private playAnimIfNotPlaying(animKey: string, ignoreIfPlaying = true): void {
    if (!this.anims) return;
    if (ignoreIfPlaying && this.anims.currentAnim?.key === animKey && this.anims.isPlaying) {
      return;
    }
    this.play(animKey, ignoreIfPlaying);
  }

  public updateMovementAndActions(time: number, input: FrameInputSnapshot): void {
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (this.isDead) {
      body.setVelocityX(0);
      this.playAnimIfNotPlaying(`${this.animPrefix}-death`);
      return;
    }

    if (this.isCelebratingVictory || this.isInCutscene) {
      body.setVelocityX(0);
      if (this.isInCutscene) {
        this.playAnimIfNotPlaying(`${this.animPrefix}-idle`);
      }
      return;
    }

    // NOTE: Neither Sangue (HP) nor Magia/Poder (Umbra) regenerates passively.
    // Both only recover when the player drinks a Poção de Sangue or Poção de Poder from the Mochila!

    const onFloor = body.blocked.down || body.touching.down;
    this.updateGroundShadow(onFloor);

    if (onFloor && !this.wasOnFloor) {
      this.landingUntil = time + 125;
      this.spawnLandingDust();
    }
    this.wasOnFloor = onFloor;

    if (onFloor && body.velocity.y >= -10) {
      this.coyoteTimeUntil = time + 110;
      this.jumpsRemaining = this.maxJumps;
      this.hasUsedDoubleJump = false;
      this.doubleJumpAnimUntil = 0;
    }

    if (input.jumpJustPressed) {
      this.jumpBufferUntil = time + 125;
    }

    if (this.isHurtStaggered) {
      this.syncHitboxPosition();
      return;
    }

    // 1. Handle Shadow Dodge
    if (
      input.dodgeJustPressed &&
      !this.isDodging &&
      time - this.lastDodgeTime >= this.dodgeCooldownMs
    ) {
      this.performShadowDodge(time, input.moveAxisX);
      return;
    }

    if (this.isDodging) {
      body.setVelocityX(this.facing * this.dodgeVelocity);
      this.spawnShadowAfterImage();
      this.syncHitboxPosition();
      return;
    }

    // 2. Lateral Movement with Walk -> Run Acceleration
    if (input.moveAxisX !== 0) {
      const nextFacing: -1 | 1 = input.moveAxisX < 0 ? -1 : 1;
      if (this.facing !== nextFacing && !this.isAttacking) {
        this.facing = nextFacing;
        this.setFlipX(this.facing === -1);
        this.moveStartTimestamp = time;
      } else if (this.moveStartTimestamp === 0) {
        this.moveStartTimestamp = time;
      }

      const elapsedMove = time - this.moveStartTimestamp;
      const rampFactor = elapsedMove < 140 ? 0.6 : 1.0;
      const attackPenalty = this.isAttacking && onFloor ? 0.35 : 1.0;
      body.setVelocityX(input.moveAxisX * this.maxRunSpeed * rampFactor * attackPenalty);
    } else {
      this.moveStartTimestamp = 0;
      body.setVelocityX(0);
    }

    // 3. Single & Double Jump (Salto Duplo Natural) — Strictly 2 jumps per air cycle, zero ropes/tethers
    if (this.jumpBufferUntil > time && !this.isAttacking) {
      if (this.coyoteTimeUntil > time || onFloor) {
        // First Jump (from Ground / Coyote window)
        body.setVelocityY(this.jumpVelocity);
        this.jumpsRemaining = this.maxJumps - 1;
        this.hasUsedDoubleJump = false;
        this.doubleJumpAnimUntil = 0;
        this.jumpBufferUntil = 0;
        this.coyoteTimeUntil = 0;
        this.landingUntil = 0;
        this.play(`${this.animPrefix}-jump`, true);
        GothicAudioEngine.playJump();
      } else if (!onFloor && this.jumpsRemaining > 0 && !this.hasUsedDoubleJump) {
        // Second Jump in Mid-Air (Natural Aerial Impulse — No Rope, Cord, or Hook)
        body.setVelocityY(this.jumpVelocity * 0.95);
        this.jumpsRemaining = 0;
        this.hasUsedDoubleJump = true;
        this.doubleJumpAnimUntil = time + 320;
        this.jumpBufferUntil = 0;
        this.coyoteTimeUntil = 0;
        this.landingUntil = 0;
        const djAnim = this.scene.anims.exists(`${this.animPrefix}-double-jump`)
          ? `${this.animPrefix}-double-jump`
          : `${this.animPrefix}-jump`;
        this.play(djAnim, true);
        this.spawnDoubleJumpEffect();
        GothicAudioEngine.playJump();
      }
    }

    // 4. Primary Weapon Attack (dynamically adapts to the currently equipped weapon in the Mochila!)
    if (
      input.attackJustPressed &&
      !this.isAttacking &&
      time - this.lastAttackTime >= this.attackCooldownMs
    ) {
      this.performPrimaryAttack(time, !onFloor);
    }

    // 5. Signature Umbral Skill ([U] / Touch Skill button)
    if (
      input.skillJustPressed &&
      !this.isAttacking &&
      time - this.lastSkillTime >= this.skillCooldownMs
    ) {
      this.performSignatureSkill(time, !onFloor);
    }

    // 6. Select & Play Fluid Animation
    this.updateAnimationState(time, onFloor, body.velocity.x, body.velocity.y);
    this.syncHitboxPosition();
  }

  private performShadowDodge(time: number, moveAxisX: number): void {
    this.isDodging = true;
    this.isInvulnerable = true;
    this.lastDodgeTime = time;
    this.doubleJumpAnimUntil = 0;

    if (this.isAttacking) {
      this.cancelActiveAttack();
    }

    if (moveAxisX !== 0) {
      this.facing = moveAxisX < 0 ? -1 : 1;
      this.setFlipX(this.facing === -1);
    }

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(this.facing * this.dodgeVelocity);
    body.setVelocityY(Math.min(body.velocity.y, 45));

    this.play(`${this.animPrefix}-dodge`, true);
    this.setAlpha(0.76);
    GothicAudioEngine.playShadowDodge();

    this.scene.time.delayedCall(this.dodgeDurationMs, () => {
      if (!this.active) return;
      this.isDodging = false;
      this.setAlpha(1);
    });

    this.scene.time.delayedCall(this.dodgeDurationMs + 95, () => {
      if (!this.active) return;
      this.isInvulnerable = false;
    });
  }

  private performPrimaryAttack(time: number, isAirborne: boolean): void {
    this.isAttacking = true;
    this.isAerialAttack = isAirborne;
    this.lastAttackTime = time;
    this.doubleJumpAnimUntil = 0;
    this.hitEnemiesInCurrentSwing.clear();

    const animKey = isAirborne
      ? `${this.animPrefix}-attack-air`
      : `${this.animPrefix}-attack-ground`;
    this.play(animKey, true);

    const body = this.body as Phaser.Physics.Arcade.Body;
    if (isAirborne && body.velocity.y > 0) {
      body.setVelocityY(Math.min(body.velocity.y, 75));
    }

    const style = this.equippedWeaponStyle;
    this.lastAttackStyle = style;
    const hitboxBody = this.activeAttackHitbox.body as Phaser.Physics.Arcade.Body;

    if (style === 'arcane') {
      // Arcane Catalyst / Grimoire: Cast sigil flash + Ranged Abyssal Bolt
      GothicAudioEngine.playArcaneCast();
      this.spawnCastSigil(0x38bdf8, 0xc084fc);
      this.scene.time.delayedCall(45, () => {
        if (!this.active || this.isDead) return;
        this.spawnProjectile(
          'proj_abyssal_orb',
          this.x + this.facing * 24,
          this.y - 4,
          this.facing * 400,
          0,
          Math.floor(this.attackPower * 0.98),
          false,
          760,
          'arcane'
        );
      });
    } else if (style === 'whip') {
      // Barbed Silver Chain-Whip: Long-range whip crack + luminous gold tip burst
      GothicAudioEngine.playWhipCrack();
      hitboxBody.setSize(88, isAirborne ? 36 : 28);

      this.scene.time.delayedCall(45, () => {
        if (!this.active || !this.isAttacking || this.isDead) return;
        this.isAttackHitboxActive = true;
        hitboxBody.enable = true;
        this.syncHitboxPosition();

        const whipFx = this.scene.add
          .sprite(this.x + this.facing * 48, this.y + (isAirborne ? -3 : 1), 'whip_chain_strike')
          .setFlipX(this.facing === -1)
          .setScale(0.52)
          .setDepth(28);

        const tipFlash = this.scene.add
          .circle(this.x + this.facing * 84, this.y + (isAirborne ? -3 : 1), 7.5, 0xfef08a, 0.9)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(29);

        this.scene.tweens.add({
          targets: whipFx,
          scaleX: 0.6,
          alpha: 0,
          duration: 165,
          ease: 'Cubic.Out',
          onComplete: () => whipFx.destroy(),
        });
        this.scene.tweens.add({
          targets: tipFlash,
          scale: 2.2,
          alpha: 0,
          duration: 155,
          ease: 'Cubic.Out',
          onComplete: () => tipFlash.destroy(),
        });
      });
    } else if (style === 'scythe') {
      // Foice da Lua Sangrenta: Wide Crimson Reaping Arc with resonant heavy slash SFX
      GothicAudioEngine.playHeavyScytheSlash();
      hitboxBody.setSize(74, 58);

      this.scene.time.delayedCall(45, () => {
        if (!this.active || !this.isAttacking || this.isDead) return;
        this.isAttackHitboxActive = true;
        hitboxBody.enable = true;
        this.syncHitboxPosition();

        const scytheFx = this.scene.add
          .sprite(this.x + this.facing * 36, this.y - 2, 'slash_scythe_crimson')
          .setFlipX(this.facing === -1)
          .setScale(0.56)
          .setDepth(28);

        this.scene.tweens.add({
          targets: scytheFx,
          x: this.x + this.facing * 54,
          scaleX: 0.74,
          scaleY: 0.7,
          alpha: 0,
          duration: 210,
          ease: 'Cubic.Out',
          onComplete: () => scytheFx.destroy(),
        });
      });
    } else if (style === 'daggers') {
      // Adagas Gêmeas de Carmilla: Rapid twin cross-slash glint + thrown silver dagger
      GothicAudioEngine.playDaggerFlurry();
      hitboxBody.setSize(50, 38);

      this.scene.time.delayedCall(35, () => {
        if (!this.active || !this.isAttacking || this.isDead) return;
        this.isAttackHitboxActive = true;
        hitboxBody.enable = true;
        this.syncHitboxPosition();

        for (const deg of [-24, 24]) {
          const glint = this.scene.add
            .rectangle(this.x + this.facing * 26, this.y - 2, 30, 2.2, 0xe2e8f0, 0.9)
            .setAngle(deg)
            .setDepth(28);
          this.scene.tweens.add({
            targets: glint,
            x: glint.x + this.facing * 12,
            scaleX: 1.35,
            alpha: 0,
            duration: 130,
            onComplete: () => glint.destroy(),
          });
        }

        this.spawnProjectile(
          'proj_silver_dagger',
          this.x + this.facing * 22,
          this.y - 3,
          this.facing * 460,
          0,
          Math.floor(this.attackPower * 0.72),
          false,
          520,
          'daggers'
        );
      });
    } else {
      // Sword / Greatsword Alternating Crescent Cleave with subtle forward lunge & steel sparks
      this.swordComboFlip = !this.swordComboFlip;
      GothicAudioEngine.playSwordSlash();
      hitboxBody.setSize(isAirborne ? 60 : 58, isAirborne ? 52 : 42);

      if (!isAirborne && !this.isHurtStaggered) {
        body.setVelocityX(body.velocity.x * 0.5 + this.facing * 52);
      }

      this.scene.time.delayedCall(45, () => {
        if (!this.active || !this.isAttacking || this.isDead) return;
        this.isAttackHitboxActive = true;
        hitboxBody.enable = true;
        this.syncHitboxPosition();

        const slashTexture = isAirborne ? 'slash_crescent_air' : 'slash_crescent_ground';
        const slashFx = this.scene.add
          .sprite(this.x + this.facing * 28, this.y + (isAirborne ? -4 : 0), slashTexture)
          .setFlipX(this.facing === -1)
          .setFlipY(!isAirborne && this.swordComboFlip)
          .setScale(0.54)
          .setDepth(28);

        this.scene.tweens.add({
          targets: slashFx,
          x: this.x + this.facing * 46,
          alpha: 0,
          scaleX: 0.72,
          scaleY: isAirborne ? 0.7 : 0.62,
          duration: 185,
          ease: 'Cubic.Out',
          onComplete: () => slashFx.destroy(),
        });

        // Subtle luminous steel motion glint sparks along blade sweep
        for (let i = 0; i < 4; i++) {
          const spark = this.scene.add
            .rectangle(
              this.x + this.facing * (22 + i * 9),
              this.y + Phaser.Math.Between(-14, 12),
              7,
              1.6,
              i % 2 === 0 ? 0xfef08a : 0xef4444,
              0.88
            )
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(29);
          this.scene.tweens.add({
            targets: spark,
            x: spark.x + this.facing * 18,
            alpha: 0,
            duration: 160,
            onComplete: () => spark.destroy(),
          });
        }
      });
    }

    this.scene.time.delayedCall(175, () => {
      if (!this.active) return;
      this.isAttackHitboxActive = false;
      hitboxBody.enable = false;
    });

    this.scene.time.delayedCall(this.attackDurationMs, () => {
      if (!this.active) return;
      this.isAttacking = false;
      this.isAerialAttack = false;
      this.isAttackHitboxActive = false;
      hitboxBody.enable = false;
    });
  }

  private spawnCastSigil(outerColor: number, innerColor: number): void {
    const cx = this.x + this.facing * 20;
    const cy = this.y - 4;
    const ring = this.scene.add
      .circle(cx, cy, 10, innerColor, 0.2)
      .setStrokeStyle(2, outerColor, 0.9)
      .setDepth(29);
    this.scene.tweens.add({
      targets: ring,
      scale: 2.3,
      alpha: 0,
      duration: 240,
      ease: 'Cubic.Out',
      onComplete: () => ring.destroy(),
    });
  }

  private performSignatureSkill(time: number, isAirborne: boolean): void {
    const cost = this.characterDef.signatureSkillUmbraCost;
    if (this.currentUmbra < cost) {
      EventBus.emit('banner:notify', {
        text: `Poder (Magia) insuficiente! Tome uma Poção de Poder na Mochila [B] para restaurar (${cost} necessário).`,
        tone: 'violet',
      });
      this.lastSkillTime = time;
      return;
    }

    this.currentUmbra = Math.max(0, this.currentUmbra - cost);
    this.lastSkillTime = time;
    this.lastAttackStyle = 'skill';
    this.isAttacking = true;
    this.isAerialAttack = isAirborne;
    this.doubleJumpAnimUntil = 0;

    const animKey = this.scene.anims.exists(`${this.animPrefix}-cast`)
      ? `${this.animPrefix}-cast`
      : isAirborne
      ? `${this.animPrefix}-attack-air`
      : `${this.animPrefix}-attack-ground`;
    this.play(animKey, true);

    if (this.characterId === 'kaelen_shadow_warden') {
      GothicAudioEngine.playSpellCrimsonWave();
      this.spawnCastSigil(0xef4444, 0xfbbf24);
      this.spawnProjectile(
        'proj_crimson_wave',
        this.x + this.facing * 28,
        this.y - 2,
        this.facing * 360,
        0,
        Math.floor(this.attackPower * 1.65),
        true,
        900,
        'skill'
      );
    } else if (this.characterId === 'sylvara_blood_huntress') {
      GothicAudioEngine.playSpellSilverDaggers();
      this.spawnCastSigil(0xf43f5e, 0xf8fafc);
      const spreadAngles = [-55, 0, 55];
      for (const vy of spreadAngles) {
        this.spawnProjectile(
          'proj_silver_dagger',
          this.x + this.facing * 24,
          this.y - 4,
          this.facing * 450,
          vy,
          Math.floor(this.attackPower * 0.92),
          false,
          750,
          'daggers'
        );
      }
    } else {
      GothicAudioEngine.playSpellAbyssalSpear();
      this.spawnCastSigil(0x38bdf8, 0xc084fc);
      this.spawnProjectile(
        'proj_abyssal_spear',
        this.x + this.facing * 30,
        this.y - 4,
        this.facing * 470,
        0,
        Math.floor(this.attackPower * 1.85),
        true,
        1050,
        'arcane'
      );
    }

    this.scene.time.delayedCall(220, () => {
      if (!this.active) return;
      this.isAttacking = false;
      this.isAerialAttack = false;
    });
  }

  private spawnProjectile(
    textureKey: string,
    x: number,
    y: number,
    velocityX: number,
    velocityY: number,
    damageAmount: number,
    piercing: boolean,
    lifetimeMs: number,
    hitStyle: CombatHitStyle = 'arcane'
  ): void {
    const proj = this.scene.physics.add
      .sprite(x, y, textureKey)
      .setScale(0.54)
      .setDepth(28)
      .setFlipX(velocityX < 0) as PlayerProjectile;

    proj.damageAmount = damageAmount;
    proj.piercing = piercing;
    proj.hitStyle = hitStyle;
    proj.hitEnemies = new Set<Phaser.GameObjects.GameObject>();

    this.projectilesGroup.add(proj);
    const body = proj.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setVelocity(velocityX, velocityY);

    // Lightweight luminous spell trail particles (max 4 subtle puffs per projectile)
    const trailColor =
      hitStyle === 'skill' ? 0xef4444 : hitStyle === 'daggers' ? 0xe2e8f0 : 0x38bdf8;
    const trailEvent = this.scene.time.addEvent({
      delay: 85,
      repeat: 4,
      callback: () => {
        if (!proj.active) return;
        const mote = this.scene.add
          .circle(proj.x, proj.y, hitStyle === 'skill' ? 4 : 2.6, trailColor, 0.55)
          .setDepth(27);
        this.scene.tweens.add({
          targets: mote,
          scale: 0.2,
          alpha: 0,
          duration: 190,
          onComplete: () => mote.destroy(),
        });
      },
    });

    this.scene.time.delayedCall(lifetimeMs, () => {
      trailEvent.remove(false);
      if (proj.active) {
        proj.destroy();
      }
    });
  }

  private cancelActiveAttack(): void {
    this.isAttacking = false;
    this.isAerialAttack = false;
    this.isAttackHitboxActive = false;
    const hitboxBody = this.activeAttackHitbox.body as Phaser.Physics.Arcade.Body;
    if (hitboxBody) {
      hitboxBody.enable = false;
    }
  }

  private syncHitboxPosition(): void {
    const reachOffset =
      this.equippedWeaponStyle === 'whip'
        ? 46
        : this.equippedWeaponStyle === 'scythe'
        ? 38
        : 32;
    const offsetX = this.facing * reachOffset;
    const offsetY = this.isAerialAttack ? -4 : 1;
    this.activeAttackHitbox.setPosition(this.x + offsetX, this.y + offsetY);
  }

  private updateAnimationState(
    time: number,
    onFloor: boolean,
    velocityX: number,
    velocityY: number
  ): void {
    const p = this.animPrefix;
    if (this.isDead) {
      this.playAnimIfNotPlaying(`${p}-death`);
      return;
    }
    if (this.isHurtStaggered) {
      this.playAnimIfNotPlaying(`${p}-hurt`);
      return;
    }
    if (this.isDodging) {
      this.playAnimIfNotPlaying(`${p}-dodge`);
      return;
    }
    if (this.isAttacking) {
      this.playAnimIfNotPlaying(
        this.isAerialAttack ? `${p}-attack-air` : `${p}-attack-ground`
      );
      return;
    }

    if (!onFloor) {
      if (velocityY < -15) {
        if (time < this.doubleJumpAnimUntil && this.scene.anims.exists(`${p}-double-jump`)) {
          this.playAnimIfNotPlaying(`${p}-double-jump`);
        } else {
          this.playAnimIfNotPlaying(`${p}-jump`);
        }
      } else {
        this.playAnimIfNotPlaying(`${p}-fall`);
      }
      return;
    }

    const absVx = Math.abs(velocityX);
    if (absVx > 10) {
      if (absVx < this.walkThresholdSpeed) {
        this.playAnimIfNotPlaying(`${p}-walk`);
      } else {
        this.playAnimIfNotPlaying(`${p}-run`);
      }
      return;
    }

    if (time < this.landingUntil) {
      this.playAnimIfNotPlaying(`${p}-land`);
      return;
    }

    this.playAnimIfNotPlaying(`${p}-idle`);
  }

  private spawnLandingDust(): void {
    for (let i = -1; i <= 1; i += 2) {
      const puff = this.scene.add
        .ellipse(this.x + i * 9, this.y + 24, 14, 7, 0xe2e8f0, 0.72)
        .setStrokeStyle(1, 0x05050a, 0.85)
        .setDepth(24);
      this.scene.tweens.add({
        targets: puff,
        x: puff.x + i * 18,
        y: puff.y - 5,
        scaleX: 1.5,
        scaleY: 0.5,
        alpha: 0,
        duration: 230,
        ease: 'Quad.Out',
        onComplete: () => puff.destroy(),
      });
    }
  }

  private spawnDoubleJumpEffect(): void {
    // Natural aerial push-off burst directly beneath boots (zero cords, ropes, or hooks)
    const accentColor =
      this.animPrefix === 'vaelen'
        ? 0x38bdf8
        : this.animPrefix === 'sylvara'
        ? 0xf43f5e
        : 0xfbbf24;

    // 1. Subtle natural body upward stretch pulse (calibrated to 2x HD 0.28 base scale)
    this.scene.tweens.killTweensOf(this);
    this.setScale(0.255, 0.308);
    this.scene.tweens.add({
      targets: this,
      scaleX: 0.28,
      scaleY: 0.28,
      duration: 145,
      ease: 'Back.Out',
    });

    // 2. Crisp translucent air-impulse ring directly below the feet
    const windRing = this.scene.add
      .ellipse(this.x, this.y + 22, 30, 8, 0xe2e8f0, 0.24)
      .setStrokeStyle(1.8, 0xf8fafc, 0.72)
      .setDepth(24);

    this.scene.tweens.add({
      targets: windRing,
      scaleX: 1.85,
      scaleY: 1.25,
      y: windRing.y + 10,
      alpha: 0,
      duration: 210,
      ease: 'Cubic.Out',
      onComplete: () => windRing.destroy(),
    });

    // 3. Discreet radial air/mist wisps fanning downward from the second leap impulse
    const wispDirs = [-1.2, -0.5, 0.5, 1.2];
    wispDirs.forEach((dx, idx) => {
      const wisp = this.scene.add
        .ellipse(
          this.x + dx * 8,
          this.y + 21,
          idx === 1 || idx === 2 ? 7 : 5,
          3.2,
          idx % 2 === 0 ? 0xe2e8f0 : accentColor,
          0.7
        )
        .setDepth(24);

      this.scene.tweens.add({
        targets: wisp,
        x: wisp.x + dx * 18,
        y: wisp.y + 12,
        scaleX: 1.4,
        scaleY: 0.5,
        alpha: 0,
        duration: 200,
        ease: 'Quad.Out',
        onComplete: () => wisp.destroy(),
      });
    });
  }

  private spawnShadowAfterImage(): void {
    // 1. Sleek crimson-red horizontal dash speed-streak lines (matching IMG_3129)
    const streakY = this.y + Phaser.Math.Between(-14, 18);
    const streakWidth = Phaser.Math.Between(36, 68);
    const streakColor = Phaser.Math.Between(0, 100) > 30 ? 0xef4444 : 0xfbbf24;
    const streak = this.scene.add
      .rectangle(
        this.x - this.facing * Phaser.Math.Between(16, 36),
        streakY,
        streakWidth,
        2.2,
        streakColor,
        0.88
      )
      .setDepth(23);

    this.scene.tweens.add({
      targets: streak,
      x: streak.x - this.facing * 26,
      scaleX: 0.25,
      alpha: 0,
      duration: 170,
      ease: 'Quad.Out',
      onComplete: () => streak.destroy(),
    });

    // 2. Crisp cel-shaded boot dust cloud puff
    if (Phaser.Math.Between(0, 100) > 45) {
      const dust = this.scene.add
        .ellipse(
          this.x - this.facing * 14,
          this.y + 24,
          Phaser.Math.Between(12, 20),
          Phaser.Math.Between(6, 10),
          0xcbd5e1,
          0.65
        )
        .setStrokeStyle(1, 0x05050a, 0.8)
        .setDepth(22);

      this.scene.tweens.add({
        targets: dust,
        x: dust.x - this.facing * 18,
        y: dust.y - 4,
        scaleX: 1.4,
        alpha: 0,
        duration: 190,
        onComplete: () => dust.destroy(),
      });
    }

    if (Phaser.Math.Between(0, 100) > 55) return;
    const ghost = this.scene.add
      .image(this.x, this.y, this.texture.key)
      .setScale(this.scaleX, this.scaleY)
      .setFlipX(this.flipX)
      .setTint(0xdc2626)
      .setAlpha(0.38)
      .setDepth(22);

    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      duration: 175,
      onComplete: () => ghost.destroy(),
    });
  }

  public receiveDamage(rawDamage: number, attackerX: number): boolean {
    if (
      this.isInvulnerable ||
      this.isDodging ||
      this.isDead ||
      this.isCelebratingVictory ||
      this.isInCutscene
    ) {
      return false;
    }

    this.cancelActiveAttack();

    const damageTaken = CombatSystem.computeFinalDamage(rawDamage, this.defensePower, false);
    this.currentHp = Math.max(0, this.currentHp - damageTaken);

    CombatSystem.spawnDamageNumber(this.scene, this.x, this.y - 18, damageTaken, {
      isPlayerDamage: true,
    });
    CombatSystem.spawnHitSparks(this.scene, this.x, this.y, 0xdc2626);
    GothicAudioEngine.playPlayerHurt();
    this.scene.cameras.main.shake(125, 0.0055);

    const knockDir = this.x < attackerX ? -1 : 1;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(knockDir * 175, -170);

    if (this.currentHp <= 0) {
      this.isDead = true;
      this.isHurtStaggered = false;
      body.setVelocityX(0);
      this.play(`${this.animPrefix}-death`, true);
      return true;
    }

    this.isHurtStaggered = true;
    this.isInvulnerable = true;
    this.play(`${this.animPrefix}-hurt`, true);
    this.setTint(0xf87171);

    this.scene.time.delayedCall(180, () => {
      if (!this.active || this.isDead) return;
      this.isHurtStaggered = false;
      this.clearTint();
    });

    this.scene.tweens.add({
      targets: this,
      alpha: 0.45,
      yoyo: true,
      repeat: 3,
      duration: 95,
      onComplete: () => {
        if (this.active && !this.isDead) {
          this.setAlpha(1);
          this.isInvulnerable = false;
        }
      },
    });

    return true;
  }

  public applyPotionRestore(healAmount: number, umbraAmount: number): void {
    if (this.isDead) return;
    if (healAmount > 0) {
      this.currentHp = Math.min(this.maxHp, this.currentHp + healAmount);
      const aura = this.scene.add.circle(this.x, this.y, 26, 0xef4444, 0.35).setDepth(29);
      this.scene.tweens.add({
        targets: aura,
        scale: 1.6,
        alpha: 0,
        duration: 420,
        onComplete: () => aura.destroy(),
      });
    }
    if (umbraAmount > 0) {
      this.currentUmbra = Math.min(this.maxUmbra, this.currentUmbra + umbraAmount);
      const aura = this.scene.add.circle(this.x, this.y, 26, 0x8b5cf6, 0.35).setDepth(29);
      this.scene.tweens.add({
        targets: aura,
        scale: 1.6,
        alpha: 0,
        duration: 420,
        onComplete: () => aura.destroy(),
      });
    }
    GothicAudioEngine.playPotionDrink();
  }

  public applyWeaponEquip(newStyle: WeaponAttackStyle, newAttackPower: number): void {
    this.equippedWeaponStyle = newStyle;
    this.attackPower = newAttackPower;
    GothicAudioEngine.playWeaponEquip();
    const ring = this.scene.add
      .circle(this.x, this.y, 22, 0xfbbf24, 0.35)
      .setDepth(29);
    this.scene.tweens.add({
      targets: ring,
      scale: 1.75,
      alpha: 0,
      duration: 380,
      onComplete: () => ring.destroy(),
    });
  }

  public playVictoryPose(): void {
    if (this.isDead) return;
    this.isCelebratingVictory = true;
    this.isInvulnerable = true;
    this.cancelActiveAttack();
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    this.facing = 1;
    this.setFlipX(false);

    const animKey = this.scene.anims.exists(`${this.animPrefix}-victory`)
      ? `${this.animPrefix}-victory`
      : `${this.animPrefix}-idle`;
    this.play(animKey, true);

    // Radiant gothic gold-crimson pillar and rising embers celebrating stage triumph
    const pillar = this.scene.add
      .rectangle(this.x, this.y - 36, 42, 160, 0xfbbf24, 0.24)
      .setDepth(24);
    this.scene.tweens.add({
      targets: pillar,
      scaleX: 1.7,
      alpha: 0,
      duration: 780,
      ease: 'Cubic.Out',
      onComplete: () => pillar.destroy(),
    });

    const ring = this.scene.add
      .ellipse(this.x, this.y + 24, 44, 12, 0xfef08a, 0.28)
      .setStrokeStyle(2, 0xfbbf24, 0.9)
      .setDepth(24);
    this.scene.tweens.add({
      targets: ring,
      scaleX: 2.2,
      scaleY: 1.6,
      alpha: 0,
      duration: 680,
      ease: 'Cubic.Out',
      onComplete: () => ring.destroy(),
    });

    for (let i = 0; i < 12; i++) {
      const ember = this.scene.add
        .circle(
          this.x + Phaser.Math.Between(-24, 24),
          this.y + Phaser.Math.Between(-10, 26),
          Phaser.Math.FloatBetween(2, 4),
          i % 2 === 0 ? 0xfef08a : 0xef4444,
          0.9
        )
        .setDepth(29);
      this.scene.tweens.add({
        targets: ember,
        y: ember.y - Phaser.Math.Between(48, 96),
        x: ember.x + Phaser.Math.Between(-18, 18),
        alpha: 0,
        duration: Phaser.Math.Between(520, 880),
        ease: 'Quad.Out',
        onComplete: () => ember.destroy(),
      });
    }
  }

  public restoreFullVitals(): void {
    this.currentHp = this.maxHp;
    this.currentUmbra = this.maxUmbra;
    this.isDead = false;
    this.isCelebratingVictory = false;
    this.isHurtStaggered = false;
    this.isInvulnerable = false;
    this.clearTint();
    this.setAlpha(1);
    this.playAnimIfNotPlaying(`${this.animPrefix}-idle`, false);
  }
}
