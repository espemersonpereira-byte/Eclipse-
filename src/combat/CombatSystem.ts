/**
 * @module Combat/CombatSystem
 * Central combat resolution system: melee hitboxes, damage calculation,
 * multi-layered weapon impact slashes, metallic armor sparks, boss impact shockwaves,
 * arcane detonation rings, floating damage numbers, pause-safe hit-stop, and knockback physics.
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

const STYLE_COLORS: Record<
  CombatHitStyle,
  { primary: number; secondary: number; core: number }
> = {
  sword: { primary: 0xfef08a, secondary: 0xef4444, core: 0xffffff },
  whip: { primary: 0xfef08a, secondary: 0xf59e0b, core: 0xffffff },
  scythe: { primary: 0xfda4af, secondary: 0xdc2626, core: 0xfef08a },
  daggers: { primary: 0xe2e8f0, secondary: 0x38bdf8, core: 0xffffff },
  arcane: { primary: 0x38bdf8, secondary: 0xc084fc, core: 0xffffff },
  skill: { primary: 0xfbbf24, secondary: 0xe11d48, core: 0xffffff },
};

export class CombatSystem {
  private static lastHitStopAt = 0;
  private static externallyPaused = false;
  private static pendingHitStopTimer: number | null = null;

  public static setExternallyPaused(paused: boolean): void {
    this.externallyPaused = paused;
    if (paused && this.pendingHitStopTimer !== null) {
      window.clearTimeout(this.pendingHitStopTimer);
      this.pendingHitStopTimer = null;
    }
  }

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

    // 1. Soft additive luminous impact halo (brief & compact so sprites stay crisp)
    const impactGlow = scene.add
      .circle(x, y, style === 'scythe' || style === 'skill' ? 18 : 13, colors.secondary, 0.34)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(45.5);

    scene.tweens.add({
      targets: impactGlow,
      scale: 2.0,
      alpha: 0,
      duration: 150,
      ease: 'Cubic.Out',
      onComplete: () => impactGlow.destroy(),
    });

    // 2. Crisp dual-layer angled slash-cut flash across the impact point
    const slashLen = style === 'scythe' || style === 'skill' ? 50 : style === 'daggers' ? 32 : 42;
    const slashAngle =
      style === 'whip'
        ? Phaser.Math.Between(-10, 10)
        : isAerial
        ? -38
        : Phaser.Math.Between(-30, 30);

    const slashOuter = scene.add
      .rectangle(x, y, slashLen, style === 'scythe' ? 6 : 4.2, colors.secondary, 0.78)
      .setAngle(slashAngle)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(47);

    const slashCore = scene.add
      .rectangle(x, y, slashLen * 0.92, style === 'scythe' ? 2.8 : 2, colors.core, 0.98)
      .setAngle(slashAngle)
      .setDepth(47.5);

    scene.tweens.add({
      targets: [slashOuter, slashCore],
      scaleX: 1.5,
      scaleY: 0.14,
      alpha: 0,
      duration: 155,
      ease: 'Cubic.Out',
      onComplete: () => {
        slashOuter.destroy();
        slashCore.destroy();
      },
    });

    // 3. Secondary cross-glint for heavy scythe, arcane detonation, or signature skills
    if (style === 'scythe' || style === 'arcane' || style === 'skill') {
      const ring = scene.add
        .circle(x, y, 8, colors.primary, 0.14)
        .setStrokeStyle(2, colors.primary, 0.85)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(46.5);

      scene.tweens.add({
        targets: ring,
        scale: style === 'skill' ? 2.5 : 2.0,
        alpha: 0,
        duration: 190,
        ease: 'Cubic.Out',
        onComplete: () => ring.destroy(),
      });
    }

    if (!scene.textures.exists('impact_burst_0')) return;
    const burst = scene.add
      .sprite(x, y, 'impact_burst_0')
      .setDepth(46)
      .setScale(isAerial ? 0.68 : 0.56)
      .setTint(colors.primary);

    burst.play('impact-burst');
    burst.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      burst.destroy();
    });
  }

  /**
   * Bright metallic ricochet sparks & shockwave ring when striking armored knights, gargoyles, or major bosses.
   */
  public static spawnArmorSparks(
    scene: Phaser.Scene,
    x: number,
    y: number,
    knockDir: -1 | 1,
    isBoss = false
  ): void {
    const sparkCount = isBoss ? 12 : 7;
    for (let i = 0; i < sparkCount; i++) {
      const len = Phaser.Math.Between(7, 15);
      const spark = scene.add
        .rectangle(x, y, len, 1.8, i % 2 === 0 ? 0xffffff : 0xfbbf24, 0.96)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(48);
      const spreadAngle = Phaser.Math.FloatBetween(-1.2, 1.2);
      const baseAngle = knockDir > 0 ? 0 : Math.PI;
      const finalAngle = baseAngle + spreadAngle;
      spark.setRotation(finalAngle);

      const dist = Phaser.Math.Between(24, isBoss ? 58 : 42);
      scene.tweens.add({
        targets: spark,
        x: x + Math.cos(finalAngle) * dist,
        y: y + Math.sin(finalAngle) * dist + 10,
        alpha: 0,
        scaleX: 0.2,
        duration: Phaser.Math.Between(170, 290),
        ease: 'Quad.Out',
        onComplete: () => spark.destroy(),
      });
    }

    if (isBoss) {
      const ring = scene.add
        .circle(x, y, 11, 0xfef08a, 0.2)
        .setStrokeStyle(2.2, 0xfbbf24, 0.9)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(47);
      scene.tweens.add({
        targets: ring,
        scale: 2.8,
        alpha: 0,
        duration: 230,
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
      ? '#fde047'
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
      .setResolution(2)
      .setScale(options.isCritical ? 1.2 : 1)
      .setDepth(50);

    scene.tweens.add({
      targets: text,
      y: y - 56,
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
    const count = style === 'skill' || style === 'arcane' ? 10 : 8;
    for (let i = 0; i < count; i++) {
      const isElongated = i % 2 === 0;
      const spark = scene.add
        .rectangle(
          x + Phaser.Math.Between(-5, 5),
          y + Phaser.Math.Between(-6, 6),
          isElongated ? 7 : 3.2,
          isElongated ? 2 : 3.2,
          i % 3 === 0 ? colors.core : i % 2 === 0 ? tintColor : colors.primary,
          0.95
        )
        .setDepth(45);

      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      spark.setRotation(angle);
      const dist = Phaser.Math.Between(18, 42);

      scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist + 6,
        alpha: 0,
        scaleX: 0.25,
        scaleY: 0.25,
        duration: Phaser.Math.Between(170, 310),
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
    PlatformBridge.triggerHapticFeedback(
      isKill || options.isBoss ? 32 : options.isHeavy ? 22 : 14
    );

    // Pause-safe calibrated hit-stop on killing blows, heavy strikes, and boss impacts
    const shouldHitStop = isKill || options.isHeavy || options.isBoss;
    const stopMs = isKill ? 40 : options.isBoss ? 30 : 24;
    const now = performance.now();
    if (
      shouldHitStop &&
      !this.externallyPaused &&
      now - this.lastHitStopAt > 240 &&
      scene.physics?.world &&
      !scene.physics.world.isPaused
    ) {
      this.lastHitStopAt = now;
      scene.physics.world.pause();
      if (this.pendingHitStopTimer !== null) {
        window.clearTimeout(this.pendingHitStopTimer);
      }
      this.pendingHitStopTimer = window.setTimeout(() => {
        this.pendingHitStopTimer = null;
        if (
          !this.externallyPaused &&
          scene.sys?.isActive() &&
          scene.physics?.world?.isPaused
        ) {
          scene.physics.world.resume();
        }
      }, stopMs);
    }
  }
}
