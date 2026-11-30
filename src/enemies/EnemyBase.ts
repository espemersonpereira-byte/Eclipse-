/**
 * @module Enemies/EnemyBase
 * Base abstract class for all Castle enemies in ECLIPSE — O Reino das Sombras.
 * Supports multi-frame hit reactions, animated impact bursts, overhead health bars, and death sequences.
 */

import Phaser from 'phaser';
import { CombatHitStyle, CombatSystem } from '../combat/CombatSystem';
import { Player } from '../entities/Player';

export interface EnemyConfig {
  id: string;
  name: string;
  maxHp: number;
  attackDamage: number;
  defense: number;
  xpReward: number;
  goldReward: number;
}

export abstract class EnemyBase extends Phaser.Physics.Arcade.Sprite {
  public readonly config: EnemyConfig;
  public currentHp: number;
  public isDead = false;
  protected isBossEntity = false;

  protected healthBarBg: Phaser.GameObjects.Rectangle;
  protected healthBarFill: Phaser.GameObjects.Rectangle;
  protected alertText: Phaser.GameObjects.Text;
  protected stunUntil = 0;
  protected healthBarOffsetY = -44;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    textureKey: string,
    config: EnemyConfig
  ) {
    super(scene, x, y, textureKey);
    this.config = config;
    this.currentHp = config.maxHp;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);
    this.setDepth(23);

    // Overhead miniature gothic health bar
    this.healthBarBg = scene.add
      .rectangle(x, y + this.healthBarOffsetY, 38, 5, 0x09070e)
      .setStrokeStyle(1, 0xc89d45)
      .setDepth(30);

    this.healthBarFill = scene.add
      .rectangle(x - 18, y + this.healthBarOffsetY, 36, 3, 0xdc2626)
      .setOrigin(0, 0.5)
      .setDepth(31);

    this.alertText = scene.add
      .text(x, y + this.healthBarOffsetY - 12, '!', {
        fontFamily: '"Cinzel", Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fbbf24',
        stroke: '#09070e',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(32)
      .setVisible(false);
  }

  public abstract updateBehavior(time: number, player: Player): void;

  protected abstract onDamageReceived(time: number): void;
  protected abstract onDeathTriggered(): void;

  protected showDetectionAlert(): void {
    if (!this.active || this.isDead) return;
    this.alertText.setPosition(this.x, this.y + this.healthBarOffsetY - 12);
    this.alertText.setVisible(true);
    this.alertText.setAlpha(1);
    this.scene.tweens.add({
      targets: this.alertText,
      y: this.y + this.healthBarOffsetY - 24,
      alpha: 0,
      duration: 580,
      ease: 'Cubic.Out',
      onComplete: () => {
        if (this.alertText.active) this.alertText.setVisible(false);
      },
    });
  }

  protected updateHealthBarPosition(): void {
    if (!this.active || this.isDead) return;
    const body = this.body as Phaser.Physics.Arcade.Body | undefined;
    if (body && body.allowGravity && body.bottom > 432.5) {
      const correction = body.bottom - 432;
      this.y -= correction;
      body.y -= correction;
      if (body.velocity.y > 0) {
        body.setVelocityY(0);
      }
    }
    const barInnerW = this.isBossEntity ? 56 : 36;
    const halfInner = barInnerW * 0.5;
    this.healthBarBg.setPosition(this.x, this.y + this.healthBarOffsetY);
    this.healthBarFill.setPosition(this.x - halfInner, this.y + this.healthBarOffsetY);
    const ratio = Phaser.Math.Clamp(this.currentHp / this.config.maxHp, 0, 1);
    this.healthBarFill.width = Math.round(barInnerW * ratio);
  }

  protected isArmoredTarget(): boolean {
    if (this.isBossEntity) return true;
    const id = this.config.id;
    return (
      id.includes('sentinel') ||
      id.includes('gargoyle') ||
      id.includes('knight') ||
      id.includes('boss') ||
      this.config.defense >= 6
    );
  }

  protected spawnStunIndicator(): void {
    if (!this.active || this.isDead || this.isBossEntity) return;
    const ring = this.scene.add
      .ellipse(this.x, this.y + this.healthBarOffsetY + 12, 22, 6, 0xfef08a, 0.14)
      .setStrokeStyle(1.4, 0xfbbf24, 0.85)
      .setDepth(33);
    this.scene.tweens.add({
      targets: ring,
      angle: 14,
      alpha: 0,
      duration: 280,
      ease: 'Quad.Out',
      onComplete: () => ring.destroy(),
    });
  }

  public takeDamage(
    rawDamage: number,
    attackerX: number,
    time: number,
    isAerialHit: boolean,
    onSlain: (enemy: EnemyBase) => void,
    hitStyle: CombatHitStyle = 'sword'
  ): void {
    if (this.isDead) return;

    const isCritical = isAerialHit || Phaser.Math.Between(1, 100) <= 18;
    const isHeavy = isCritical || hitStyle === 'scythe' || hitStyle === 'skill';
    const isArmored = this.isArmoredTarget();
    const damage = CombatSystem.computeFinalDamage(rawDamage, this.config.defense, isCritical);
    this.currentHp = Math.max(0, this.currentHp - damage);
    this.stunUntil = time + (this.isBossEntity ? 145 : isHeavy ? 320 : 250);

    const knockDir: -1 | 1 = this.x < attackerX ? -1 : 1;
    const impactX = (this.x + attackerX) * 0.5;
    CombatSystem.spawnImpactBurst(this.scene, impactX, this.y - 4, isAerialHit, hitStyle);
    CombatSystem.spawnDamageNumber(this.scene, this.x, this.y - 22, damage, {
      isCritical,
    });
    CombatSystem.spawnHitSparks(
      this.scene,
      this.x,
      this.y,
      isAerialHit ? 0xc084fc : 0xdc2626,
      hitStyle
    );

    if (isArmored) {
      CombatSystem.spawnArmorSparks(this.scene, impactX, this.y - 6, knockDir, this.isBossEntity);
    }

    const body = this.body as Phaser.Physics.Arcade.Body;
    const knockForce = this.isBossEntity ? 48 : isHeavy ? 175 : 138;
    body.setVelocity(knockDir * knockForce, this.isBossEntity ? -35 : -105);

    // Tactile hit-recoil tilt & crisp flash recovery
    this.setTintFill(isArmored ? 0xfef08a : 0xffffff);
    this.setAngle(knockDir * (this.isBossEntity ? 3 : 8));
    this.scene.tweens.add({
      targets: this,
      angle: 0,
      duration: 165,
      ease: 'Back.Out',
    });
    this.scene.time.delayedCall(75, () => {
      if (this.active && !this.isDead) this.clearTint();
    });

    this.spawnStunIndicator();
    this.updateHealthBarPosition();

    if (this.currentHp <= 0) {
      this.die(onSlain);
    } else {
      this.onDamageReceived(time);
      CombatSystem.applyImpactFeedback(this.scene, isHeavy ? 0.0044 : 0.0032, 85, false, {
        isArmored,
        isHeavy,
        isBoss: this.isBossEntity,
      });
    }
  }

  protected die(onSlain: (enemy: EnemyBase) => void): void {
    this.isDead = true;
    CombatSystem.applyImpactFeedback(
      this.scene,
      this.isBossEntity ? 0.0085 : 0.006,
      this.isBossEntity ? 220 : 140,
      true,
      {
        isBoss: this.isBossEntity,
        isHeavy: true,
        isArmored: this.isArmoredTarget(),
      }
    );

    this.cleanupOverheadUi();

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(0);
    body.enable = false;

    this.onDeathTriggered();
    onSlain(this);

    // Emit umbral soul cinders rising from slain enemy
    const cinderCount = this.isBossEntity ? 18 : 10;
    for (let i = 0; i < cinderCount; i++) {
      const cinder = this.scene.add
        .rectangle(
          this.x + Phaser.Math.Between(this.isBossEntity ? -36 : -12, this.isBossEntity ? 36 : 12),
          this.y + Phaser.Math.Between(this.isBossEntity ? -34 : -12, this.isBossEntity ? 24 : 12),
          this.isBossEntity ? 4 : 3,
          this.isBossEntity ? 4 : 3,
          i % 2 === 0 ? 0xc084fc : 0xfbbf24
        )
        .setDepth(32);

      this.scene.tweens.add({
        targets: cinder,
        y: cinder.y - Phaser.Math.Between(36, this.isBossEntity ? 96 : 60),
        alpha: 0,
        duration: Phaser.Math.Between(480, this.isBossEntity ? 980 : 720),
        ease: 'Quad.Out',
        onComplete: () => cinder.destroy(),
      });
    }

    const fadeDelay = this.isBossEntity ? 1150 : 420;
    this.scene.time.delayedCall(fadeDelay, () => {
      if (!this.active) return;
      this.scene.tweens.add({
        targets: this,
        alpha: 0,
        duration: this.isBossEntity ? 360 : 240,
        onComplete: () => this.destroy(),
      });
    });
  }

  protected cleanupOverheadUi(): void {
    if (this.healthBarBg && this.healthBarBg.scene) {
      this.healthBarBg.destroy();
    }
    if (this.healthBarFill && this.healthBarFill.scene) {
      this.healthBarFill.destroy();
    }
    if (this.alertText && this.alertText.scene) {
      this.alertText.destroy();
    }
  }

  public override destroy(fromScene?: boolean): void {
    this.cleanupOverheadUi();
    super.destroy(fromScene);
  }
}
