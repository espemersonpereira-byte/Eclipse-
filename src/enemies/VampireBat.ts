/**
 * @module Enemies/VampireBat
 * Flying predator of the Floresta dos Corvos & Portões de Valtherion.
 * Patrols in a sinusoidal flight wave and swoops down toward the protagonist when in range.
 */

import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { EnemyBase } from './EnemyBase';

export class VampireBat extends EnemyBase {
  private baseX: number;
  private baseY: number;
  private patrolRadius: number;
  private patrolDir: -1 | 1 = -1;
  private swoopCooldownUntil = 0;
  private hasAlerted = false;

  constructor(scene: Phaser.Scene, x: number, y: number, patrolRadius = 115) {
    super(scene, x, y, 'vampire_bat_0', {
      id: 'vampire_bat_forest',
      name: 'Morcego Vampiro de Sangue',
      maxHp: 38,
      attackDamage: 16,
      defense: 2,
      xpReward: 26,
      goldReward: 12,
    });

    this.baseX = x;
    this.baseY = y;
    this.patrolRadius = patrolRadius;

    // 104x88 2x supersampled HD vampire bat sprite
    this.setScale(0.52);
    this.healthBarOffsetY = -30;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(44, 34);
    body.setOffset(30, 26);

    this.play('bat-fly');
  }

  protected onDamageReceived(_time: number): void {
    // Brief upward flutter on hit
  }

  protected onDeathTriggered(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (body) {
      body.setVelocity(0, 80);
    }
  }

  public updateBehavior(time: number, player: Player): void {
    if (this.isDead || !this.active) return;

    this.updateHealthBarPosition();
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (time < this.stunUntil) {
      return;
    }

    const dx = player.x - this.x;
    const dy = player.y - 10 - this.y;
    const dist = Math.hypot(dx, dy);

    if (!player.isDead && dist <= 230 && time >= this.swoopCooldownUntil) {
      if (!this.hasAlerted) {
        this.hasAlerted = true;
        this.showDetectionAlert();
      }
      this.patrolDir = dx < 0 ? -1 : 1;
      this.setFlipX(this.patrolDir === -1);

      const angle = Math.atan2(dy, dx);
      const speed = 138;
      body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);

      if (dist <= 26) {
        this.swoopCooldownUntil = time + 950;
        body.setVelocity(-this.patrolDir * 90, -110);
      }
      return;
    }

    this.hasAlerted = false;

    // Sinusoidal aerial patrol
    if (this.x <= this.baseX - this.patrolRadius) {
      this.patrolDir = 1;
    } else if (this.x >= this.baseX + this.patrolRadius) {
      this.patrolDir = -1;
    }

    this.setFlipX(this.patrolDir === -1);
    const targetY = this.baseY + Math.sin(time * 0.0045) * 22;
    body.setVelocityX(this.patrolDir * 82);
    body.setVelocityY((targetY - this.y) * 4);
  }
}
