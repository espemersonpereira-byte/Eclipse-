/**
 * @module Enemies/CursedWolf
 * Fast ground predator prowl-patrolling the Floresta dos Corvos.
 * Executes a lunging pounce when the player enters medium range.
 */

import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { EnemyBase } from './EnemyBase';

export class CursedWolf extends EnemyBase {
  private patrolMinX: number;
  private patrolMaxX: number;
  private patrolDir: -1 | 1 = -1;
  private lastPounceTime = 0;
  private pounceCooldownMs = 1550;
  private isPouncing = false;
  private hasAlerted = false;

  constructor(scene: Phaser.Scene, x: number, y: number, patrolRadius = 140) {
    super(scene, x, y, 'cursed_wolf_0', {
      id: 'cursed_wolf_forest',
      name: 'Lobo Amaldiçoado da Névoa',
      maxHp: 58,
      attackDamage: 20,
      defense: 4,
      xpReward: 38,
      goldReward: 16,
    });

    this.patrolMinX = Math.max(80, x - patrolRadius);
    this.patrolMaxX = x + patrolRadius;

    // 128x96 2x supersampled HD wolf sprite with paws at Y = 86
    this.setScale(0.56);
    this.healthBarOffsetY = -36;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(68, 46);
    body.setOffset(30, 38);

    this.play('wolf-run');
  }

  protected onDamageReceived(_time: number): void {
    this.isPouncing = false;
  }

  protected onDeathTriggered(): void {
    this.isPouncing = false;
  }

  public updateBehavior(time: number, player: Player): void {
    if (this.isDead || !this.active) return;

    this.updateHealthBarPosition();
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (time < this.stunUntil) {
      return;
    }

    if (this.isPouncing) {
      return;
    }

    const dx = player.x - this.x;
    const dy = Math.abs(player.y - this.y);
    const dist = Math.abs(dx);

    if (!player.isDead && dist <= 240 && dy < 76) {
      if (!this.hasAlerted) {
        this.hasAlerted = true;
        this.showDetectionAlert();
      }

      this.patrolDir = dx < 0 ? -1 : 1;
      this.setFlipX(this.patrolDir === -1);

      if (dist <= 96 && dist >= 34 && time - this.lastPounceTime >= this.pounceCooldownMs) {
        this.performWolfPounce(time);
        return;
      }

      body.setVelocityX(this.patrolDir * 148);
      return;
    }

    this.hasAlerted = false;

    if (this.x <= this.patrolMinX && this.patrolDir === -1) {
      this.patrolDir = 1;
    } else if (this.x >= this.patrolMaxX && this.patrolDir === 1) {
      this.patrolDir = -1;
    }

    this.setFlipX(this.patrolDir === -1);
    body.setVelocityX(this.patrolDir * 88);
  }

  private performWolfPounce(time: number): void {
    this.isPouncing = true;
    this.lastPounceTime = time;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(this.patrolDir * 245, -165);

    this.scene.time.delayedCall(380, () => {
      if (!this.active || this.isDead) return;
      this.isPouncing = false;
    });
  }
}
