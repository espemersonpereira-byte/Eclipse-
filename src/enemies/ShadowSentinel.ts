/**
 * @module Enemies/ShadowSentinel
 * Evolved Sentinela Umbral de Valtherion with full state machine & dedicated animations:
 * - IDLE (animação de espera nos pontos de vigília)
 * - PATROL (patrulha cadenciada com marcha animada)
 * - APPROACH (detecção do jogador com alerta e aproximação agressiva)
 * - WINDUP & ATTACK (preparação telegrafada e golpe de alabarda)
 * - HURT (reação animada ao receber dano)
 * - DEATH (colapso animado com recompensa de XP e Brasas de Ouro)
 */

import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { EnemyBase } from './EnemyBase';

type SentinelAIState = 'IDLE' | 'PATROL' | 'APPROACH' | 'WINDUP' | 'ATTACK' | 'HURT' | 'DEAD';

export class ShadowSentinel extends EnemyBase {
  private aiState: SentinelAIState = 'PATROL';
  private patrolMinX: number;
  private patrolMaxX: number;
  private patrolDir: -1 | 1 = -1;
  private patrolSpeed = 68;
  private approachSpeed = 122;
  private aggroRange = 220;
  private attackRange = 50;

  private idleWaitUntil = 0;
  private lastAttackTime = 0;
  private attackCooldownMs = 1400;
  private hasAlertedPlayer = false;

  constructor(scene: Phaser.Scene, x: number, y: number, patrolRadius = 135) {
    super(scene, x, y, 'sentinel_patrol_0', {
      id: 'shadow_sentinel_valtherion',
      name: 'Sentinela Umbral',
      maxHp: 72,
      attackDamage: 22,
      defense: 6,
      xpReward: 48,
      goldReward: 20,
    });

    this.patrolMinX = Math.max(90, x - patrolRadius);
    this.patrolMaxX = x + patrolRadius;

    // 128x128 2x supersampled HD sprite with feet at Y = 116 -> ~74px display height
    this.setScale(0.58);
    this.healthBarOffsetY = -46;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(42, 88);
    body.setOffset(43, 28);

    this.playAnim('sentinel-patrol');
  }

  private playAnim(key: string, ignoreIfPlaying = true): void {
    if (!this.anims) return;
    if (ignoreIfPlaying && this.anims.currentAnim?.key === key && this.anims.isPlaying) {
      return;
    }
    this.play(key, ignoreIfPlaying);
  }

  protected onDamageReceived(_time: number): void {
    if (this.isDead) return;
    this.aiState = 'HURT';
    this.playAnim('sentinel-hurt', false);
  }

  protected onDeathTriggered(): void {
    this.aiState = 'DEAD';
    this.playAnim('sentinel-death', false);
  }

  public updateBehavior(time: number, player: Player): void {
    if (this.isDead || !this.active || this.aiState === 'DEAD') return;

    this.updateHealthBarPosition();

    const body = this.body as Phaser.Physics.Arcade.Body;

    // 1. Recovering from Hit Stun
    if (time < this.stunUntil) {
      this.playAnim('sentinel-hurt');
      return;
    }

    if (this.aiState === 'HURT') {
      this.aiState = 'APPROACH';
    }

    // 2. Locked in Attack Windup or Active Halberd Thrust
    if (this.aiState === 'WINDUP' || this.aiState === 'ATTACK') {
      body.setVelocityX(0);
      return;
    }

    const dx = player.x - this.x;
    const dy = Math.abs(player.y - this.y);
    const dist = Math.abs(dx);

    // 3. Player Detection & Approach State
    if (!player.isDead && dist <= this.aggroRange && dy < 88) {
      if (!this.hasAlertedPlayer) {
        this.hasAlertedPlayer = true;
        this.showDetectionAlert();
      }

      this.patrolDir = dx < 0 ? -1 : 1;
      this.setFlipX(this.patrolDir === -1);

      if (dist <= this.attackRange) {
        body.setVelocityX(0);
        if (time - this.lastAttackTime >= this.attackCooldownMs) {
          this.performTelegraphedHalberdAttack(time, player);
        } else {
          this.aiState = 'IDLE';
          this.playAnim('sentinel-idle');
        }
      } else {
        this.aiState = 'APPROACH';
        body.setVelocityX(this.patrolDir * this.approachSpeed);
        this.playAnim('sentinel-approach');
      }
      return;
    }

    this.hasAlertedPlayer = false;

    // 4. Waypoint Idle Pause State
    if (time < this.idleWaitUntil) {
      this.aiState = 'IDLE';
      body.setVelocityX(0);
      this.playAnim('sentinel-idle');
      return;
    }

    // 5. Corridor Patrol State
    this.aiState = 'PATROL';
    if (this.x <= this.patrolMinX && this.patrolDir === -1) {
      this.patrolDir = 1;
      this.idleWaitUntil = time + 950;
      body.setVelocityX(0);
      this.playAnim('sentinel-idle');
      return;
    } else if (this.x >= this.patrolMaxX && this.patrolDir === 1) {
      this.patrolDir = -1;
      this.idleWaitUntil = time + 950;
      body.setVelocityX(0);
      this.playAnim('sentinel-idle');
      return;
    }

    this.setFlipX(this.patrolDir === -1);
    body.setVelocityX(this.patrolDir * this.patrolSpeed);
    this.playAnim('sentinel-patrol');
  }

  private performTelegraphedHalberdAttack(time: number, player: Player): void {
    this.aiState = 'WINDUP';
    this.lastAttackTime = time;
    this.playAnim('sentinel-windup', false);

    // 260ms telegraphed windup so skilled players can Shadow Dodge or jump
    this.scene.time.delayedCall(260, () => {
      if (!this.active || this.isDead || time < this.stunUntil) {
        this.aiState = 'PATROL';
        return;
      }

      this.aiState = 'ATTACK';
      this.playAnim('sentinel-attack', false);

      const reachX = this.x + this.patrolDir * 34;
      const hitDistX = Math.abs(player.x - reachX);
      const hitDistY = Math.abs(player.y - this.y);

      if (hitDistX <= 38 && hitDistY <= 44) {
        player.receiveDamage(this.config.attackDamage, this.x);
      }

      this.scene.time.delayedCall(270, () => {
        if (!this.active || this.isDead) return;
        this.aiState = 'APPROACH';
      });
    });
  }
}
