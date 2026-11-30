/**
 * @module Enemies/FacelessKnightMiniBoss
 * 5 Truly Unique Major Act Bosses for ECLIPSE — O Reino das Sombras (Fases 10, 20, 30, 40, 50):
 * - Each boss uses its own exclusive 192x192 HD illustrated sprite suite (zero palette-swap clones!)
 * - Full 2-Phase Boss Combat: At ≤ 50% HP, each boss enters Phase 2 ("FÚRIA / FASE II") with a
 *   dramatic entrance aura burst and signature boss-specific attack patterns!
 *
 * 1. Fase 10: Fenrir-Umbra (`boss_fenrir`) — Colossal Quadruped Lunar Wolf · Salto Lunar Sanguíneo
 * 2. Fase 20: Comandante Vargos (`boss_vargos`) — Faceless Crimson-Plate Knight · Execução Dupla
 * 3. Fase 30: Malakor das Cinzas (`boss_malakor`) — Levitating Bone-Lich Lord · Pilares de Almas
 * 4. Fase 40: Seraphina do Véu Carmesim (`boss_seraphina`) — Winged Rose Empress · Leque de Espinhos
 * 5. Fase 50: Vaelkor, Soberano do Sol Negro (`boss_vaelkor`) — Eclipse Arch-Vampire · Juízo do Sol Negro
 */

import Phaser from 'phaser';
import { BossArtPrefix } from '../art/GothicEnemyRenderer';
import { GothicAudioEngine } from '../audio/GothicAudioEngine';
import { EventBus } from '../core/EventBus';
import { Player } from '../entities/Player';
import { EnemyBase } from './EnemyBase';

export type MajorBossId =
  | 'boss_stage_10_fenrir_umbra'
  | 'miniboss_vargos_faceless_knight'
  | 'boss_stage_30_malakor'
  | 'boss_stage_40_seraphina'
  | 'boss_stage_50_vaelkor';

export interface MajorBossProfile {
  id: MajorBossId;
  artPrefix: BossArtPrefix;
  stageNumber: number;
  name: string;
  title: string;
  tagline: string;
  accentHex: string;
  roarPitch: number;
  phase2Callout: string;
  maxHp: number;
  attackDamage: number;
  defense: number;
  xpReward: number;
  goldReward: number;
  scale: number;
  isQuadruped?: boolean;
  waveColor: number;
  secondaryWaveColor: number;
  rewardAnnouncement: string;
}

export const MAJOR_BOSS_PROFILES: Record<MajorBossId, MajorBossProfile> = {
  boss_stage_10_fenrir_umbra: {
    id: 'boss_stage_10_fenrir_umbra',
    artPrefix: 'boss_fenrir',
    stageNumber: 10,
    name: 'Fenrir-Umbra',
    title: 'O Alfa da Lua Sangrenta',
    tagline: 'Das brumas antigas ergue-se a fera que devora os juramentos da noite.',
    accentHex: '#ef4444',
    roarPitch: 0.92,
    phase2Callout: 'FENRIR-UMBRA UIVA PARA A LUA SANGRENTA! FASE II: CAÇADA LUNAR!',
    maxHp: 340,
    attackDamage: 28,
    defense: 8,
    xpReward: 420,
    goldReward: 180,
    scale: 0.72,
    isQuadruped: true,
    waveColor: 0xef4444,
    secondaryWaveColor: 0xfbbf24,
    rewardAnnouncement:
      'FENRIR-UMBRA DERROTADO! A Floresta Amaldiçoada foi purificada — Passagem para o Castelo Sombrio liberada!',
  },
  miniboss_vargos_faceless_knight: {
    id: 'miniboss_vargos_faceless_knight',
    artPrefix: 'boss_vargos',
    stageNumber: 20,
    name: 'Comandante Vargos',
    title: 'O Cavaleiro Sem Rosto dos Portões',
    tagline: 'Guardião implacável cujo aço carmesim jamais recuou diante de um mortal.',
    accentHex: '#dc2626',
    roarPitch: 0.84,
    phase2Callout: 'COMANDANTE VARGOS ACENDE A LÂMINA CARMESIM! FASE II: EXECUÇÃO DUPLA!',
    maxHp: 480,
    attackDamage: 34,
    defense: 11,
    xpReward: 650,
    goldReward: 260,
    scale: 0.7,
    waveColor: 0xdc2626,
    secondaryWaveColor: 0xfbbf24,
    rewardAnnouncement:
      'COMANDANTE VARGOS DERROTADO! Brasão de Valtherion conquistado — Passagem para as Catacumbas Subterrâneas destrancada!',
  },
  boss_stage_30_malakor: {
    id: 'boss_stage_30_malakor',
    artPrefix: 'boss_malakor',
    stageNumber: 30,
    name: 'Malakor das Cinzas',
    title: 'O Senhor do Ossuário Subterrâneo',
    tagline: 'Os mortos das catacumbas ajoelham-se ao sussurro de seu cetro espectral.',
    accentHex: '#10b981',
    roarPitch: 1.06,
    phase2Callout: 'MALAKOR DESPERTA AS ALMAS DO OSSUÁRIO! FASE II: PILARES NECROMÂNTICOS!',
    maxHp: 640,
    attackDamage: 40,
    defense: 14,
    xpReward: 950,
    goldReward: 380,
    scale: 0.72,
    waveColor: 0x10b981,
    secondaryWaveColor: 0xfef08a,
    rewardAnnouncement:
      'MALAKOR DAS CINZAS DERROTADO! As Catacumbas cederam — Passagem para as Masmorras Abissais aberta!',
  },
  boss_stage_40_seraphina: {
    id: 'boss_stage_40_seraphina',
    artPrefix: 'boss_seraphina',
    stageNumber: 40,
    name: 'Seraphina do Véu Carmesim',
    title: 'A Imperatriz dos Espinhos',
    tagline: 'Cada pétala de sangue que toca o chão anuncia a sentença da corte sombria.',
    accentHex: '#e11d48',
    roarPitch: 1.18,
    phase2Callout: 'SERAPHINA ABRE SUAS ASAS CARMESINS! FASE II: VALSA DOS ESPINHOS!',
    maxHp: 840,
    attackDamage: 48,
    defense: 17,
    xpReward: 1350,
    goldReward: 520,
    scale: 0.74,
    waveColor: 0xe11d48,
    secondaryWaveColor: 0xc084fc,
    rewardAnnouncement:
      'SERAPHINA DO VÉU CARMESIM DERROTADA! Os portões da Torre do Relógio e dos Salões do Trono estão livres!',
  },
  boss_stage_50_vaelkor: {
    id: 'boss_stage_50_vaelkor',
    artPrefix: 'boss_vaelkor',
    stageNumber: 50,
    name: 'Vaelkor, Soberano do Sol Negro',
    title: 'O Senhor Absoluto do Eclipse',
    tagline: 'O arquiteto da noite eterna ergue-se sobre o trono para julgar Valtherion.',
    accentHex: '#a855f7',
    roarPitch: 0.72,
    phase2Callout: 'O SOL NEGRO SE ABRE ACIMA DO TRONO! FASE II: JUÍZO DO ECLIPSE!',
    maxHp: 1180,
    attackDamage: 58,
    defense: 22,
    xpReward: 2500,
    goldReward: 1000,
    scale: 0.78,
    waveColor: 0xa855f7,
    secondaryWaveColor: 0xfbbf24,
    rewardAnnouncement:
      'VAELKOR, O SOBERANO DO SOL NEGRO, FOI VENCIDO! Lyra Astrea está livre e a maldição do Eclipse foi quebrada!',
  },
};

export function getMajorBossForStage(stageNumber: number): MajorBossProfile | undefined {
  if (stageNumber === 10) return MAJOR_BOSS_PROFILES.boss_stage_10_fenrir_umbra;
  if (stageNumber === 20) return MAJOR_BOSS_PROFILES.miniboss_vargos_faceless_knight;
  if (stageNumber === 30) return MAJOR_BOSS_PROFILES.boss_stage_30_malakor;
  if (stageNumber === 40) return MAJOR_BOSS_PROFILES.boss_stage_40_seraphina;
  if (stageNumber === 50) return MAJOR_BOSS_PROFILES.boss_stage_50_vaelkor;
  return undefined;
}

type BossAiState = 'PATROL' | 'APPROACH' | 'WINDUP' | 'CLEAVE' | 'SPECIAL' | 'COOLDOWN';

export class FacelessKnightMiniBoss extends EnemyBase {
  public readonly bossProfile: MajorBossProfile;
  private readonly artPrefix: BossArtPrefix;
  private readonly patrolOriginX: number;
  private readonly patrolRadius: number;
  private readonly patrolSpeed = 58;
  private readonly chaseSpeed = 128;
  private readonly detectionRange = 430;
  private readonly attackRange = 98;
  private patrolDirection: 1 | -1 = -1;
  private aiState: BossAiState = 'PATROL';
  private stateTimerUntil = 0;
  private hasTriggeredCleaveHit = false;
  private attackCounter = 0;
  public isEngagedWithPlayer = false;
  public isIntroPlaying = false;
  public hasTriggeredIntro = false;
  public bossPhase: 1 | 2 = 1;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    patrolRadius = 155,
    bossId: MajorBossId = 'miniboss_vargos_faceless_knight'
  ) {
    const profile =
      MAJOR_BOSS_PROFILES[bossId] || MAJOR_BOSS_PROFILES.miniboss_vargos_faceless_knight;

    super(scene, x, y, `${profile.artPrefix}_idle_0`, {
      id: profile.id,
      name: profile.name,
      maxHp: profile.maxHp,
      attackDamage: profile.attackDamage,
      defense: profile.defense,
      xpReward: profile.xpReward,
      goldReward: profile.goldReward,
    });

    this.isBossEntity = true;
    this.bossProfile = profile;
    this.artPrefix = profile.artPrefix;
    this.patrolOriginX = x;
    this.patrolRadius = patrolRadius;

    this.setScale(profile.scale);

    // Calibrated 192x192 HD physics body
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (profile.isQuadruped) {
      body.setSize(108, 92);
      body.setOffset(42, 82);
    } else {
      body.setSize(68, 128);
      body.setOffset(62, 46);
    }

    // Ensure body.bottom starts 4px ABOVE the main floor surface (y = 432) so Arcade physics never tunnels on frame 0
    const safeStandingY = Math.round(432 - 78 * profile.scale - 4);
    this.setPosition(x, Math.min(y, safeStandingY));
    body.reset(x, Math.min(y, safeStandingY));

    // Prominent overhead boss health bar directly above boss in addition to the top HUD Boss Bar
    this.healthBarOffsetY = -66;
    this.healthBarBg.setSize(58, 7).setVisible(true);
    this.healthBarFill.setSize(56, 5).setVisible(true);
    this.updateHealthBarPosition();

    this.play(`${this.artPrefix}-patrol`, true);
  }

  /**
   * Triggers the imposing pre-battle entrance sequence with roaring SFX, dark aura rings,
   * dramatic posture, and full-width boss presentation card.
   */
  public triggerBossIntro(onFinished: () => void): void {
    if (this.hasTriggeredIntro || this.isDead) {
      onFinished();
      return;
    }

    this.hasTriggeredIntro = true;
    this.isIntroPlaying = true;
    this.isEngagedWithPlayer = true;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(0);
    this.setFlipX(true); // Face player approaching from the west
    this.play(`${this.artPrefix}-windup`, true);

    EventBus.emit('boss:intro_start', {
      id: this.bossProfile.id,
      name: this.bossProfile.name,
      title: this.bossProfile.title,
      stageNumber: this.bossProfile.stageNumber,
      tagline: this.bossProfile.tagline,
      accentHex: this.bossProfile.accentHex,
    });

    // Staggered roaring entrance aura & subtle camera tremor
    this.scene.time.delayedCall(380, () => {
      if (!this.active || this.isDead) return;
      GothicAudioEngine.playBossRoar(this.bossProfile.roarPitch);
      this.scene.cameras.main.shake(320, 0.0065);

      // Expanding imposition aura rings
      for (let r = 0; r < 2; r++) {
        this.scene.time.delayedCall(r * 210, () => {
          if (!this.active || this.isDead) return;
          const aura = this.scene.add
            .circle(this.x, this.y - 10, 26 + r * 8, this.bossProfile.waveColor, 0.24)
            .setStrokeStyle(3, this.bossProfile.secondaryWaveColor, 0.9)
            .setDepth(27);
          this.scene.tweens.add({
            targets: aura,
            scale: 4.8 + r * 0.9,
            alpha: 0,
            duration: 620,
            ease: 'Cubic.Out',
            onComplete: () => aura.destroy(),
          });
        });
      }

      // Ground fissure dust wave beneath the boss
      const groundSigil = this.scene.add
        .ellipse(this.x, this.y + 44, 96, 18, this.bossProfile.waveColor, 0.42)
        .setStrokeStyle(2, this.bossProfile.secondaryWaveColor, 0.85)
        .setDepth(21);
      this.scene.tweens.add({
        targets: groundSigil,
        scaleX: 2.3,
        alpha: 0,
        duration: 850,
        ease: 'Quad.Out',
        onComplete: () => groundSigil.destroy(),
      });

      // Vertical shadow embers rising around boss silhouette
      for (let i = 0; i < 10; i++) {
        const ember = this.scene.add
          .rectangle(
            this.x + Phaser.Math.Between(-46, 46),
            this.y + Phaser.Math.Between(-24, 38),
            3,
            7,
            i % 2 === 0 ? this.bossProfile.waveColor : this.bossProfile.secondaryWaveColor,
            0.9
          )
          .setDepth(28);
        this.scene.tweens.add({
          targets: ember,
          y: ember.y - Phaser.Math.Between(48, 92),
          alpha: 0,
          duration: Phaser.Math.Between(520, 860),
          ease: 'Quad.Out',
          onComplete: () => ember.destroy(),
        });
      }
    });

    this.scene.time.delayedCall(1220, () => {
      if (!this.active || this.isDead) return;
      this.play(`${this.artPrefix}-idle`, true);
    });

    this.scene.time.delayedCall(2100, () => {
      this.isIntroPlaying = false;
      this.aiState = 'APPROACH';
      EventBus.emit('boss:intro_end', undefined);
      onFinished();
    });
  }

  protected onDamageReceived(_time: number): void {
    this.isEngagedWithPlayer = true;
    this.checkPhaseTwoTransition();
  }

  private checkPhaseTwoTransition(): void {
    if (this.bossPhase === 2 || this.isDead) return;
    if (this.currentHp <= this.config.maxHp * 0.5) {
      this.bossPhase = 2;

      // Dramatic Phase 2 Awakening Visual Burst
      const ring = this.scene.add
        .circle(this.x, this.y, 24, this.bossProfile.waveColor, 0.35)
        .setStrokeStyle(4, this.bossProfile.secondaryWaveColor)
        .setDepth(28);
      this.scene.tweens.add({
        targets: ring,
        scale: 5.4,
        alpha: 0,
        duration: 620,
        ease: 'Cubic.Out',
        onComplete: () => ring.destroy(),
      });

      const innerPulse = this.scene.add
        .circle(this.x, this.y - 8, 18, 0xffffff, 0.45)
        .setDepth(29);
      this.scene.tweens.add({
        targets: innerPulse,
        scale: 3.4,
        alpha: 0,
        duration: 360,
        ease: 'Quad.Out',
        onComplete: () => innerPulse.destroy(),
      });

      this.scene.cameras.main.shake(290, 0.0085);
      GothicAudioEngine.playBossRoar(this.bossProfile.roarPitch * 1.08);

      EventBus.emit('banner:notify', {
        text: this.bossProfile.phase2Callout,
        tone: 'crimson',
      });
    }
  }

  protected onDeathTriggered(): void {
    this.isIntroPlaying = false;
    this.play(`${this.artPrefix}-death`, true);
    GothicAudioEngine.playBossDefeatFanfare();

    // Emit rich boss defeat banner event
    EventBus.emit('boss:defeated', {
      id: this.bossProfile.id,
      name: this.bossProfile.name,
      title: this.bossProfile.title,
      stageNumber: this.bossProfile.stageNumber,
      xpReward: this.bossProfile.xpReward,
      goldReward: this.bossProfile.goldReward,
      rewardAnnouncement: this.bossProfile.rewardAnnouncement,
      accentHex: this.bossProfile.accentHex,
    });

    // Multi-stage dramatic boss collapse: 3 staggered arcane shockwaves + golden eclipse pillar
    const burstTimings = [0, 310, 660];
    burstTimings.forEach((delay, idx) => {
      this.scene.time.delayedCall(delay, () => {
        if (!this.scene || !this.scene.sys) return;
        const bx = this.x + (idx === 1 ? -18 : idx === 2 ? 14 : 0);
        const by = this.y + (idx === 1 ? -16 : idx === 2 ? -6 : 0);

        this.scene.cameras.main.shake(idx === 2 ? 320 : 160, idx === 2 ? 0.0085 : 0.005);

        const nova = this.scene.add
          .circle(
            bx,
            by,
            16 + idx * 5,
            idx === 2 ? this.bossProfile.secondaryWaveColor : this.bossProfile.waveColor,
            0.48
          )
          .setStrokeStyle(3.5, idx === 2 ? 0xffffff : this.bossProfile.secondaryWaveColor)
          .setDepth(30);
        this.scene.tweens.add({
          targets: nova,
          scale: 4.5 + idx * 1.4,
          alpha: 0,
          duration: 540 + idx * 120,
          ease: 'Cubic.Out',
          onComplete: () => nova.destroy(),
        });

        // Radial shards bursting outward
        for (let s = 0; s < 6; s++) {
          const angle = (Math.PI * 2 * s) / 6 + idx * 0.4;
          const shard = this.scene.add
            .rectangle(bx, by, 8, 2.5, s % 2 === 0 ? 0xfef08a : this.bossProfile.waveColor, 0.95)
            .setRotation(angle)
            .setDepth(31);
          this.scene.tweens.add({
            targets: shard,
            x: bx + Math.cos(angle) * (58 + idx * 24),
            y: by + Math.sin(angle) * (46 + idx * 18),
            alpha: 0,
            duration: 420,
            ease: 'Quad.Out',
            onComplete: () => shard.destroy(),
          });
        }

        // Final ascending purification beam on final burst
        if (idx === 2) {
          const beam = this.scene.add
            .rectangle(this.x, this.y - 110, 44, 340, this.bossProfile.secondaryWaveColor, 0.36)
            .setDepth(29);
          this.scene.tweens.add({
            targets: beam,
            scaleX: 2.2,
            alpha: 0,
            duration: 640,
            ease: 'Quad.Out',
            onComplete: () => beam.destroy(),
          });
        }
      });
    });
  }

  public updateBehavior(time: number, player: Player): void {
    if (this.isDead || !this.active) return;

    const body = this.body as Phaser.Physics.Arcade.Body;
    const maxStandingY = Math.round(432 - 78 * this.bossProfile.scale);
    if (this.y > maxStandingY) {
      this.y = maxStandingY;
      if (body.velocity.y > 0) {
        body.setVelocityY(0);
      }
    }
    const worldW = this.scene.physics.world.bounds.width || 4200;
    if (this.x < 180) {
      this.x = 180;
    } else if (this.x > worldW - 135) {
      this.x = worldW - 135;
    }

    this.updateHealthBarPosition();

    // Hold imposing stance during cinematic entrance
    if (this.isIntroPlaying) {
      body.setVelocityX(0);
      return;
    }

    if (time < this.stunUntil) {
      this.play(`${this.artPrefix}-hurt`, true);
      return;
    }

    const distToPlayer = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
    const verticalDelta = Math.abs(this.y - player.y);
    const dirToPlayer: 1 | -1 = player.x >= this.x ? 1 : -1;

    if (!player.isDead && distToPlayer <= this.detectionRange + 140) {
      this.isEngagedWithPlayer = true;
    }

    const phaseSpeedMult = this.bossPhase === 2 ? 1.24 : 1.0;
    const phaseCooldownMult = this.bossPhase === 2 ? 0.72 : 1.0;

    switch (this.aiState) {
      case 'PATROL': {
        this.play(`${this.artPrefix}-patrol`, true);
        if (this.x >= this.patrolOriginX + this.patrolRadius) this.patrolDirection = -1;
        if (this.x <= this.patrolOriginX - this.patrolRadius) this.patrolDirection = 1;

        this.setFlipX(this.patrolDirection === -1);
        body.setVelocityX(this.patrolDirection * this.patrolSpeed);

        if (!player.isDead && distToPlayer <= this.detectionRange && verticalDelta <= 140) {
          this.aiState = 'APPROACH';
        }
        break;
      }

      case 'APPROACH': {
        if (player.isDead || distToPlayer > this.detectionRange * 1.65) {
          this.aiState = 'PATROL';
          break;
        }

        this.setFlipX(dirToPlayer === -1);

        // In Phase 2 (or every 3rd attack), trigger boss-specific signature pattern from mid-range
        const canTriggerSignature =
          (this.bossPhase === 2 && distToPlayer <= 290 && this.attackCounter % 2 === 1) ||
          (distToPlayer <= 255 && this.attackCounter > 0 && this.attackCounter % 3 === 0);

        if (canTriggerSignature && verticalDelta <= 115) {
          body.setVelocityX(0);
          this.aiState = 'WINDUP';
          this.stateTimerUntil = time + Math.round(430 * phaseCooldownMult);
          this.hasTriggeredCleaveHit = false;
          this.play(`${this.artPrefix}-windup`, true);
          this.spawnWindupTelegraph(dirToPlayer, true);
        } else if (distToPlayer <= this.attackRange && verticalDelta <= 86) {
          body.setVelocityX(0);
          this.aiState = 'WINDUP';
          this.stateTimerUntil = time + Math.round(390 * phaseCooldownMult);
          this.hasTriggeredCleaveHit = false;
          this.play(`${this.artPrefix}-windup`, true);
          this.spawnWindupTelegraph(dirToPlayer, false);
        } else {
          this.play(`${this.artPrefix}-approach`, true);
          body.setVelocityX(dirToPlayer * this.chaseSpeed * phaseSpeedMult);
        }
        break;
      }

      case 'WINDUP': {
        body.setVelocityX(0);
        this.setFlipX(dirToPlayer === -1);
        if (time >= this.stateTimerUntil) {
          this.attackCounter++;
          const useSignature =
            (this.bossPhase === 2 && this.attackCounter % 2 === 0) ||
            this.attackCounter % 3 === 0;

          if (useSignature) {
            this.aiState = 'SPECIAL';
            this.stateTimerUntil = time + 480;
            this.play(`${this.artPrefix}-attack`, true);
            this.executeBossSignatureAttack(player, dirToPlayer);
          } else {
            this.aiState = 'CLEAVE';
            this.stateTimerUntil = time + 330;
            this.play(`${this.artPrefix}-attack`, true);
            GothicAudioEngine.playHeavyScytheSlash();
          }
        }
        break;
      }

      case 'CLEAVE': {
        if (!this.hasTriggeredCleaveHit) {
          this.hasTriggeredCleaveHit = true;
          const strikeDir: 1 | -1 = this.flipX ? -1 : 1;
          body.setVelocityX(strikeDir * (this.bossPhase === 2 ? 235 : 190));

          this.spawnGroundShockwave(strikeDir, this.bossPhase === 2 ? 1.15 : 1.0);

          const strikeDist = Math.abs(player.x - (this.x + strikeDir * 52));
          if (strikeDist <= 84 && Math.abs(player.y - this.y) <= 64) {
            player.receiveDamage(this.config.attackDamage, this.x);
          }
        }

        if (time >= this.stateTimerUntil) {
          body.setVelocityX(0);
          this.aiState = 'COOLDOWN';
          this.stateTimerUntil = time + Math.round(580 * phaseCooldownMult);
          this.play(`${this.artPrefix}-idle`, true);
        }
        break;
      }

      case 'SPECIAL': {
        if (time >= this.stateTimerUntil) {
          body.setVelocityX(0);
          this.aiState = 'COOLDOWN';
          this.stateTimerUntil = time + Math.round(640 * phaseCooldownMult);
          this.play(`${this.artPrefix}-idle`, true);
        }
        break;
      }

      case 'COOLDOWN': {
        body.setVelocityX(0);
        if (time >= this.stateTimerUntil) {
          this.aiState = 'APPROACH';
        }
        break;
      }
    }
  }

  private spawnWindupTelegraph(dir: 1 | -1, isSignature: boolean): void {
    const flash = this.scene.add
      .circle(
        this.x,
        this.y - 12,
        isSignature ? 24 : 16,
        this.bossProfile.secondaryWaveColor,
        isSignature ? 0.42 : 0.28
      )
      .setStrokeStyle(2, this.bossProfile.waveColor)
      .setDepth(26);
    this.scene.tweens.add({
      targets: flash,
      scale: isSignature ? 2.4 : 1.7,
      alpha: 0,
      duration: 330,
      onComplete: () => flash.destroy(),
    });

    // Ground danger line warning in front of boss so player can read & dodge skillfully
    const warnLine = this.scene.add
      .rectangle(
        this.x + dir * (isSignature ? 82 : 56),
        this.y + 38,
        isSignature ? 116 : 74,
        4,
        this.bossProfile.waveColor,
        0.55
      )
      .setDepth(22);
    this.scene.tweens.add({
      targets: warnLine,
      alpha: 0,
      scaleX: 1.18,
      duration: 340,
      onComplete: () => warnLine.destroy(),
    });
  }

  private spawnGroundShockwave(dir: 1 | -1, scaleMult: number): void {
    const waveX = this.x + dir * 48;
    const wave = this.scene.add
      .rectangle(
        waveX,
        this.y + 22,
        62 * scaleMult,
        24,
        this.bossProfile.waveColor,
        0.88
      )
      .setStrokeStyle(2, this.bossProfile.secondaryWaveColor)
      .setDepth(24);

    this.scene.tweens.add({
      targets: wave,
      x: waveX + dir * (115 * scaleMult),
      scaleX: 1.65,
      alpha: 0,
      duration: 360,
      onComplete: () => wave.destroy(),
    });
  }

  /**
   * Executes each Major Boss's exclusive signature attack pattern so every boss feels truly distinct!
   */
  private executeBossSignatureAttack(player: Player, dir: 1 | -1): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    GothicAudioEngine.playArcaneCast();

    switch (this.artPrefix) {
      case 'boss_fenrir': {
        // Salto Lunar Sanguíneo: high-velocity feral pounce + twin claw shockwaves (Phase 2 chains a return lunge!)
        body.setVelocity(dir * 325, -265);
        this.spawnGroundShockwave(dir, 1.25);
        this.scene.time.delayedCall(260, () => {
          if (!this.active || this.isDead) return;
          this.scene.cameras.main.shake(125, 0.005);
          this.spawnGroundShockwave(1, 0.92);
          this.spawnGroundShockwave(-1, 0.92);
          if (Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y) <= 105) {
            player.receiveDamage(Math.round(this.config.attackDamage * 1.15), this.x);
          }

          if (this.bossPhase === 2) {
            const followDir: 1 | -1 = player.x >= this.x ? 1 : -1;
            this.setFlipX(followDir === -1);
            body.setVelocity(followDir * 290, -195);
            GothicAudioEngine.playHeavyScytheSlash();
            this.spawnGroundShockwave(followDir, 1.1);
          }
        });
        break;
      }

      case 'boss_vargos': {
        // Execução Dupla: advancing twin crimson ground waves + Phase 2 erupting crimson blade pillar
        body.setVelocityX(dir * 225);
        this.spawnGroundShockwave(dir, 1.3);
        this.scene.time.delayedCall(190, () => {
          if (!this.active || this.isDead) return;
          GothicAudioEngine.playHeavyScytheSlash();
          this.spawnGroundShockwave(dir, 1.5);
          if (Math.abs(player.x - (this.x + dir * 78)) <= 92 && Math.abs(player.y - this.y) <= 72) {
            player.receiveDamage(Math.round(this.config.attackDamage * 1.1), this.x);
          }

          if (this.bossPhase === 2) {
            const pillarX = Phaser.Math.Clamp(
              player.x,
              120,
              this.scene.physics.world.bounds.width - 120
            );
            const warn = this.scene.add
              .ellipse(pillarX, 428, 48, 12, 0xdc2626, 0.52)
              .setStrokeStyle(2, 0xfbbf24)
              .setDepth(22);
            this.scene.time.delayedCall(310, () => {
              warn.destroy();
              if (!this.active || this.isDead) return;
              const blade = this.scene.add
                .rectangle(pillarX, 330, 30, 200, 0xdc2626, 0.88)
                .setStrokeStyle(2, 0xfef08a)
                .setDepth(26);
              this.scene.tweens.add({
                targets: blade,
                scaleX: 0.12,
                alpha: 0,
                duration: 340,
                onComplete: () => blade.destroy(),
              });
              if (Math.abs(player.x - pillarX) <= 34 && player.y >= 220) {
                player.receiveDamage(Math.round(this.config.attackDamage * 0.95), pillarX);
              }
            });
          }
        });
        break;
      }

      case 'boss_malakor': {
        // Pilares de Almas do Ossuário: telegraphed emerald soul-fire pillars + Phase 2 skull-orb volley
        const targetXs = this.bossPhase === 2 ? [player.x - 95, player.x, player.x + 95] : [player.x];
        for (const px of targetXs) {
          const warn = this.scene.add
            .ellipse(px, 428, 52, 14, 0x10b981, 0.48)
            .setStrokeStyle(2, 0xfef08a)
            .setDepth(22);
          this.scene.time.delayedCall(340, () => {
            warn.destroy();
            if (!this.active || this.isDead) return;
            const pillar = this.scene.add
              .rectangle(px, 310, 42, 240, 0x10b981, 0.85)
              .setStrokeStyle(3, 0xfef08a)
              .setDepth(26);
            this.scene.tweens.add({
              targets: pillar,
              scaleX: 0.15,
              alpha: 0,
              duration: 380,
              onComplete: () => pillar.destroy(),
            });
            if (Math.abs(player.x - px) <= 38 && player.y >= 190) {
              player.receiveDamage(Math.round(this.config.attackDamage * 1.05), px);
            }
          });
        }

        if (this.bossPhase === 2) {
          const orb = this.scene.add
            .circle(this.x + dir * 26, this.y - 18, 11, 0x34d399, 0.92)
            .setStrokeStyle(2, 0xfef08a)
            .setDepth(27);
          this.scene.tweens.add({
            targets: orb,
            x: this.x + dir * 320,
            duration: 720,
            onUpdate: () => {
              if (!orb.active || player.isDead) return;
              if (Phaser.Math.Distance.Between(orb.x, orb.y, player.x, player.y) <= 28) {
                player.receiveDamage(Math.round(this.config.attackDamage * 0.82), orb.x);
                orb.destroy();
              }
            },
            onComplete: () => {
              if (orb.active) orb.destroy();
            },
          });
        }
        break;
      }

      case 'boss_seraphina': {
        // Valsa dos Espinhos Carmesins: phantom backstep + crimson rose-thorn fan projectiles
        if (this.bossPhase === 2) {
          // Graceful crimson mist dash before unleashing the thorn fan
          const mist = this.scene.add
            .circle(this.x, this.y - 8, 28, 0xe11d48, 0.36)
            .setDepth(24);
          this.scene.tweens.add({
            targets: mist,
            scale: 2.2,
            alpha: 0,
            duration: 320,
            onComplete: () => mist.destroy(),
          });
          body.setVelocityX(-dir * 160);
        }

        const angles = this.bossPhase === 2 ? [-0.34, -0.15, 0, 0.15, 0.32] : [-0.22, 0, 0.18];
        for (const a of angles) {
          const thorn = this.scene.add
            .circle(this.x + dir * 32, this.y - 16, 10, 0xe11d48, 0.95)
            .setStrokeStyle(2, 0xfbbf24)
            .setDepth(26);
          const vx = dir * Math.cos(a) * 268;
          const vy = Math.sin(a) * 185;
          this.scene.tweens.add({
            targets: thorn,
            x: thorn.x + vx * 0.96,
            y: thorn.y + vy * 0.96,
            duration: 620,
            onUpdate: () => {
              if (!thorn.active || player.isDead) return;
              if (Phaser.Math.Distance.Between(thorn.x, thorn.y, player.x, player.y) <= 28) {
                player.receiveDamage(Math.round(this.config.attackDamage * 0.85), thorn.x);
                thorn.destroy();
              }
            },
            onComplete: () => {
              if (thorn.active) thorn.destroy();
            },
          });
        }
        break;
      }

      case 'boss_vaelkor': {
        // Juízo do Sol Negro: twin golden-violet shockwaves + descending eclipse nova orbs + Phase 2 eclipse beam
        this.spawnGroundShockwave(1, 1.45);
        this.spawnGroundShockwave(-1, 1.45);
        const orbOffsets = this.bossPhase === 2 ? [-135, -45, 45, 135] : [-80, 0, 80];
        for (const dx of orbOffsets) {
          const ox = Phaser.Math.Clamp(player.x + dx, 120, this.scene.physics.world.bounds.width - 120);
          const orb = this.scene.add
            .circle(ox, 110, 14, 0xa855f7, 0.92)
            .setStrokeStyle(3, 0xfbbf24)
            .setDepth(27);
          this.scene.tweens.add({
            targets: orb,
            y: 424,
            duration: 650,
            ease: 'Quad.In',
            onUpdate: () => {
              if (!orb.active || player.isDead) return;
              if (Phaser.Math.Distance.Between(orb.x, orb.y, player.x, player.y) <= 30) {
                player.receiveDamage(Math.round(this.config.attackDamage * 0.95), orb.x);
                orb.destroy();
              }
            },
            onComplete: () => {
              if (orb.active) orb.destroy();
            },
          });
        }

        if (this.bossPhase === 2) {
          // Horizontal Solar Eclipse Ray sweep
          const beamWarn = this.scene.add
            .rectangle(this.x + dir * 180, this.y - 6, 360, 6, 0xfbbf24, 0.45)
            .setDepth(25);
          this.scene.time.delayedCall(260, () => {
            beamWarn.destroy();
            if (!this.active || this.isDead) return;
            const beam = this.scene.add
              .rectangle(this.x + dir * 180, this.y - 6, 360, 26, 0xa855f7, 0.84)
              .setStrokeStyle(2, 0xfef08a)
              .setDepth(28);
            this.scene.tweens.add({
              targets: beam,
              scaleY: 0.1,
              alpha: 0,
              duration: 320,
              onComplete: () => beam.destroy(),
            });
            const inBeamX =
              dir === 1
                ? player.x >= this.x && player.x <= this.x + 360
                : player.x <= this.x && player.x >= this.x - 360;
            if (inBeamX && Math.abs(player.y - (this.y - 6)) <= 32) {
              player.receiveDamage(Math.round(this.config.attackDamage * 1.05), this.x);
            }
          });
        }
        break;
      }
    }
  }
}
