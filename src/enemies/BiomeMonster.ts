/**
 * @module Enemies/BiomeMonster
 * Diverse 2D Biome Monsters for ECLIPSE's 50-Stage Campaign:
 * - `crypt_skeleton`: Esqueleto Guerreiro das Criptas (Ground patrol + rapid scimitar lunge)
 * - `mist_wraith`: Espectro Ceifador da Névoa (Floating sine-wave reaper + spectral swoop)
 * - `obsidian_gargoyle`: Gárgula de Obsidiana (Aerial stone hover + heavy dive impact)
 * - `crimson_warlock`: Bruxo Carmesim do Eclipse (Ground cultist + umbral flame shockwave)
 */

import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { EnemyBase } from './EnemyBase';

export type BiomeMonsterKind =
  | 'crypt_skeleton'
  | 'mist_wraith'
  | 'obsidian_gargoyle'
  | 'crimson_warlock';

const MONSTER_TEMPLATES: Record<
  BiomeMonsterKind,
  {
    id: string;
    name: string;
    textureKey: string;
    animKey: string;
    baseHp: number;
    baseDamage: number;
    defense: number;
    baseXp: number;
    baseGold: number;
    isFlying: boolean;
    patrolSpeed: number;
    chaseSpeed: number;
    detectionRange: number;
    attackRange: number;
  }
> = {
  crypt_skeleton: {
    id: 'enemy_crypt_skeleton',
    name: 'Esqueleto Guerreiro das Criptas',
    textureKey: 'crypt_skeleton_0',
    animKey: 'skeleton-walk',
    baseHp: 85,
    baseDamage: 18,
    defense: 6,
    baseXp: 52,
    baseGold: 18,
    isFlying: false,
    patrolSpeed: 74,
    chaseSpeed: 145,
    detectionRange: 255,
    attackRange: 64,
  },
  mist_wraith: {
    id: 'enemy_mist_wraith',
    name: 'Espectro Ceifador da Névoa',
    textureKey: 'mist_wraith_0',
    animKey: 'wraith-float',
    baseHp: 95,
    baseDamage: 22,
    defense: 5,
    baseXp: 68,
    baseGold: 24,
    isFlying: true,
    patrolSpeed: 88,
    chaseSpeed: 162,
    detectionRange: 270,
    attackRange: 60,
  },
  obsidian_gargoyle: {
    id: 'enemy_obsidian_gargoyle',
    name: 'Gárgula de Obsidiana',
    textureKey: 'obsidian_gargoyle_0',
    animKey: 'gargoyle-fly',
    baseHp: 130,
    baseDamage: 26,
    defense: 10,
    baseXp: 85,
    baseGold: 30,
    isFlying: true,
    patrolSpeed: 82,
    chaseSpeed: 175,
    detectionRange: 275,
    attackRange: 66,
  },
  crimson_warlock: {
    id: 'enemy_crimson_warlock',
    name: 'Bruxo Carmesim do Eclipse',
    textureKey: 'crimson_warlock_0',
    animKey: 'warlock-walk',
    baseHp: 115,
    baseDamage: 25,
    defense: 7,
    baseXp: 80,
    baseGold: 28,
    isFlying: false,
    patrolSpeed: 68,
    chaseSpeed: 122,
    detectionRange: 265,
    attackRange: 148,
  },
};

export class BiomeMonster extends EnemyBase {
  private readonly kind: BiomeMonsterKind;
  private readonly animKey: string;
  private readonly isFlying: boolean;
  private readonly spawnOriginX: number;
  private readonly patrolRadius: number;
  private readonly patrolSpeed: number;
  private readonly chaseSpeed: number;
  private readonly detectionRange: number;
  private readonly attackRange: number;
  private patrolDir: 1 | -1 = 1;
  private nextSpecialActionTime = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    kind: BiomeMonsterKind,
    patrolRadius = 135,
    stageNumber = 1
  ) {
    const tpl = MONSTER_TEMPLATES[kind];
    const stageScale = 1 + Math.max(0, stageNumber - 1) * 0.035;

    super(scene, x, y, tpl.textureKey, {
      id: tpl.id,
      name: tpl.name,
      maxHp: Math.round(tpl.baseHp * stageScale),
      attackDamage: Math.round(tpl.baseDamage * (1 + Math.max(0, stageNumber - 1) * 0.02)),
      defense: tpl.defense + Math.floor(stageNumber * 0.25),
      xpReward: Math.round(tpl.baseXp * stageScale),
      goldReward: Math.round(tpl.baseGold * stageScale),
    });

    this.kind = kind;
    this.animKey = tpl.animKey;
    this.isFlying = tpl.isFlying;
    this.spawnOriginX = x;
    this.patrolRadius = patrolRadius;
    this.patrolSpeed = tpl.patrolSpeed;
    this.chaseSpeed = tpl.chaseSpeed;
    this.detectionRange = tpl.detectionRange;
    this.attackRange = tpl.attackRange;

    // 128x128 2x supersampled HD monster sprites (~74px display height)
    this.setScale(0.58);
    this.healthBarOffsetY = tpl.isFlying ? -40 : -46;
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (this.isFlying) {
      body.setAllowGravity(false);
      body.setSize(48, 56);
      body.setOffset(40, 34);
    } else {
      body.setSize(42, 88);
      body.setOffset(43, 28);
    }

    this.play(this.animKey, true);
  }

  protected onDamageReceived(_time: number): void {
    // Hit reaction handled by base class stunUntil
  }

  protected onDeathTriggered(): void {
    // Death handled by base class
  }

  public updateBehavior(time: number, player: Player): void {
    if (this.isDead || !this.active) return;

    this.play(this.animKey, true);
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (time < this.stunUntil) {
      this.updateHealthBarPosition();
      return;
    }

    const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
    const dirToPlayer: 1 | -1 = player.x >= this.x ? 1 : -1;

    if (this.isFlying) {
      // Aerial Wraith / Obsidian Gargoyle behavior
      if (!player.isDead && dist <= this.detectionRange) {
        this.setFlipX(dirToPlayer === -1);
        const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y - 12);
        const speed =
          this.kind === 'obsidian_gargoyle' && time >= this.nextSpecialActionTime
            ? this.chaseSpeed * 1.45
            : this.chaseSpeed;

        if (this.kind === 'obsidian_gargoyle' && time >= this.nextSpecialActionTime && dist < 140) {
          this.nextSpecialActionTime = time + 2400;
        }

        body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      } else {
        if (this.x >= this.spawnOriginX + this.patrolRadius) this.patrolDir = -1;
        if (this.x <= this.spawnOriginX - this.patrolRadius) this.patrolDir = 1;
        this.setFlipX(this.patrolDir === -1);
        const waveY = Math.cos(time * 0.004 + this.spawnOriginX) * 42;
        body.setVelocity(this.patrolDir * this.patrolSpeed, waveY);
      }
    } else {
      // Ground Crypt Skeleton / Crimson Warlock behavior
      if (!player.isDead && dist <= this.detectionRange) {
        this.setFlipX(dirToPlayer === -1);

        if (this.kind === 'crypt_skeleton') {
          // Shield & Scimitar rush when close
          if (dist <= 115 && time >= this.nextSpecialActionTime) {
            this.nextSpecialActionTime = time + 2100;
            body.setVelocityX(dirToPlayer * (this.chaseSpeed * 1.65));
            if (body.blocked.down) {
              body.setVelocityY(-180);
            }
          } else if (time >= this.nextSpecialActionTime - 1650) {
            body.setVelocityX(dirToPlayer * this.chaseSpeed);
          }
        } else {
          // Crimson Warlock casts a dark energy burst around the player or stalks
          if (dist <= this.attackRange && time >= this.nextSpecialActionTime) {
            this.nextSpecialActionTime = time + 2300;
            body.setVelocityX(0);
            this.castWarlockUmbralBurst(player, dirToPlayer);
          } else {
            body.setVelocityX(dirToPlayer * this.chaseSpeed);
          }
        }
      } else {
        if (this.x >= this.spawnOriginX + this.patrolRadius) this.patrolDir = -1;
        if (this.x <= this.spawnOriginX - this.patrolRadius) this.patrolDir = 1;
        this.setFlipX(this.patrolDir === -1);
        body.setVelocityX(this.patrolDir * this.patrolSpeed);
      }
    }

    this.updateHealthBarPosition();
  }

  private castWarlockUmbralBurst(player: Player, dir: 1 | -1): void {
    const burstX = this.x + dir * 56;
    const burstY = this.y - 4;
    const orb = this.scene.add
      .circle(burstX, burstY, 16, 0xa855f7, 0.78)
      .setStrokeStyle(2, 0xfbbf24)
      .setDepth(25);

    this.scene.tweens.add({
      targets: orb,
      x: burstX + dir * 75,
      scale: 1.5,
      alpha: 0,
      duration: 420,
      onComplete: () => orb.destroy(),
    });

    const distToPlayer = Phaser.Math.Distance.Between(burstX + dir * 30, burstY, player.x, player.y);
    if (distToPlayer <= 68 && !player.isDead) {
      player.receiveDamage(this.config.attackDamage, this.x);
    }
  }
}
