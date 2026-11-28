/**
 * @module Combat/CombatSystem
 * Central combat resolution system: melee hitboxes, damage calculation,
 * weapon-tailored impact slashes, metallic armor sparks, boss heavy impact rings,
 * floating damage numbers, calibrated hit-stop pauses, and knockback physics.
 */

import Phaser from 'phaser';
import { GothicAudioEngine } from '../audio/GothicAudioEngine';
import { PlatformBridge } from '../core/PlatformBridge';

export type CombatHitStyle = 'sword' | 'whip' | 'scythe' | 'daggers' | 'arcane' | 'skill';

export interface DamageEvent {
  attackerId: string;
  targetSprite: Phaser.Physics.Arcade.Sprite;
  rawDamage: number;
  targetDefense: number;
  isCritical: boolean;
  knockbackDirectionX: -1 | 1;
  knockbackForce: number;
}

const STYLE_COLORS: Record<CombatHitStyle, { primary: number; secondary: number }> = {
  sword: { primary: 0xfef08a, secondary: 0xef4444 },
  whip: { primary: 0xf8fafc, secondary: 0xfbbf24 },
  scythe: { primary: 0xdc2626, secondary: 0xfda4af },
  daggers: { primary: 0xe2e8f0, secondary: 0x38bdf8 },
  arcane: { primary: 0xc084fc, secondary: 0x38bdf8 },
  skill: { primary: 0xfbbf24, secondary: 0xc084fc },
};

export class CombatSystem {
  private static lastHitStopAt = 0;

  public static computeFinalDamage(
    rawDamage: number,
    targetDefense: number,
    isCritical: boolean
  ): number {
    const mitigated = Math.max(4, rawDamage - Math.floor(targetDefense * 0.65));
    return isCritical ? Math.floor(mitigated * 1.45) : mitigated;
  }

  public static spawnImpactBurst(
    scene: Phaser.Scene,
    x: number,
    y: number,
    isAerial = false,
    style: CombatHitStyle = 'sword'
  ): void {
    const colors = STYLE_COLORS[style];

    // Crisp angled slash-cut flash across the impact point (kept compact so sprites stay legible)
    const slashLen = style === 'scythe' || style === 'skill' ? 44 : style === 'daggers' ? 28 : 36;
    const slashAngle =
      style === 'whip'
        ? Phaser.Math.Between(-12, 12)
        : isAerial
        ? -38
        : Phaser.Math.Between(-32, 32);
    const slashLine = scene.add
      .rectangle(x, y, slashLen, style === 'scythe' ? 4 : 2.6, colors.primary, 0.92)
      .setAngle(slashAngle)
      .setDepth(47);

    scene.tweens.add({
      targets: slashLine,
      scaleX: 1.45,
      scaleY: 0.15,
      alpha: 0,
      duration: 145,
      ease: 'Cubic.Out',
      onComplete: () => slashLine.destroy(),
    });

    if (!scene.textures.exists('impact_burst_0')) return;
    const burst = scene.add
      .sprite(x, y, 'impact_burst_0')
      .setDepth(46)
      .setScale(isAerial ? 1.15 : 0.96)
      .setTint(colors.secondary);

    burst.play('impact-burst');
    burst.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      burst.destroy();
    });
  }

  /**
   * Bright metallic ricochet sparks when striking armored knights, gargoyles, or major bosses.
   */
  public static spawnArmorSparks(
    scene: Phaser.Scene,
    x: number,
    y: number,
    knockDir: -1 | 1,
    isBoss = false
  ): void {
    const sparkCount = isBoss ? 10 : 6;
    for (let i = 0; i < sparkCount; i++) {
      const len = Phaser.Math.Between(6, 12);
      const spark = scene.add
        .rectangle(x, y, len, 1.8, i % 2 === 0 ? 0xffffff : 0xfbbf24, 0.95)
        .setDepth(48);
      const spreadAngle = Phaser.Math.FloatBetween(-1.15, 1.15);
      const baseAngle = knockDir > 0 ? 0 : Math.PI;
      const finalAngle = baseAngle + spreadAngle;
      spark.setRotation(finalAngle);

      const dist = Phaser.Math.Between(22, isBoss ? 52 : 38);
      scene.tweens.add({
        targets: spark,
        x: x + Math.cos(finalAngle) * dist,
        y: y + Math.sin(finalAngle) * dist + 8,
        alpha: 0,
        scaleX: 0.25,
        duration: Phaser.Math.Between(160, 270),
        ease: 'Quad.Out',
        onComplete: () => spark.destroy(),
      });
    }

    if (isBoss) {
      const ring = scene.add
        .circle(x, y, 10, 0xfef08a, 0.18)
        .setStrokeStyle(2, 0xfbbf24, 0.85)
        .setDepth(47);
      scene.tweens.add({
        targets: ring,
        scale: 2.6,
        alpha: 0,
        duration: 210,
        ease: 'Cubic.Out',
        onComplete: () => ring.destroy(),
      });
    }
  }

  public static spawnDamageNumber(
    scene: Phaser.Scene,
    x: number,
    y: number,
    amount: number,
    options: { isPlayerDamage?: boolean; isCritical?: boolean } = {}
  ): void {
    const color = options.isPlayerDamage
      ? '#ef4444'
      : options.isCritical
      ? '#fbbf24'
      : '#f8fafc';

    const label = options.isCritical ? `${amount}!` : `${amount}`;

    const text = scene.add
      .text(x + Phaser.Math.Between(-6, 6), y - 22, label, {
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: options.isCritical ? '15px' : '12px',
        fontStyle: 'bold',
        color,
        stroke: '#09070e',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setScale(options.isCritical ? 1.18 : 1)
      .setDepth(50);

    scene.tweens.add({
      targets: text,
      y: y - 54,
      scale: 0.92,
      alpha: 0,
      duration: 620,
      ease: 'Cubic.Out',
      onComplete: () => text.destroy(),
    });
  }

  public static spawnHitSparks(
    scene: Phaser.Scene,
    x: number,
    y: number,
    tintColor = 0xdc2626,
    style: CombatHitStyle = 'sword'
  ): void {
    const colors = STYLE_COLORS[style];
    for (let i = 0; i < 8; i++) {
      const spark = scene.add
        .rectangle(
          x + Phaser.Math.Between(-5, 5),
          y + Phaser.Math.Between(-6, 6),
          style === 'arcane' || style === 'skill' ? 3.5 : 2.8,
          style === 'arcane' || style === 'skill' ? 3.5 : 2.8,
          i % 2 === 0 ? tintColor : colors.primary
        )
        .setDepth(45);

      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(16, 36);

      scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(170, 300),
        ease: 'Quad.Out',
        onComplete: () => spark.destroy(),
      });
    }
  }

  public static applyImpactFeedback(
    scene: Phaser.Scene,
    intensity = 0.0035,
    durationMs = 90,
    isKill = false,
    options: { isArmored?: boolean; isHeavy?: boolean; isBoss?: boolean } = {}
  ): void {
    const shakeIntensity = options.isBoss
      ? Math.max(intensity, 0.0046)
      : options.isHeavy
      ? Math.max(intensity, 0.0042)
      : intensity;

    scene.cameras.main.shake(durationMs, shakeIntensity);
    GothicAudioEngine.playEnemyHit(isKill);
    if (options.isArmored || options.isBoss) {
      GothicAudioEngine.playArmorClang();
    }
    PlatformBridge.triggerHapticFeedback(isKill || options.isBoss ? 32 : options.isHeavy ? 22 : 14);

    // Calibrated brief hit-stop pause on killing blows, critical/heavy hits & boss impacts
    // Strictly throttled (>= 240ms cooldown) so player input responsiveness is never compromised
    const shouldHitStop = isKill || options.isHeavy || options.isBoss;
    const stopMs = isKill ? 42 : options.isBoss ? 32 : 26;
    const now = performance.now();
    if (
      shouldHitStop &&
      now - this.lastHitStopAt > 240 &&
      scene.physics?.world &&
      !scene.physics.world.isPaused
    ) {
      this.lastHitStopAt = now;
      scene.physics.world.pause();
      window.setTimeout(() => {
        if (scene.sys?.isActive() && scene.physics?.world?.isPaused) {
          scene.physics.world.resume();
        }
      }, stopMs);
    }
  }
}
