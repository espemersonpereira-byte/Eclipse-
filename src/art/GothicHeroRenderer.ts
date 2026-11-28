/**
 * @module Art/GothicHeroRenderer
 * High-Resolution (128x128, 2x Supersampled) Illustrated 2D Dark-Fantasy Hero Sprite Generator.
 * Uses smooth HTML5 Canvas2D Bezier curves, multi-stop lighting gradients, metallic speculars,
 * layered gothic vestments, anatomical proportions, and continuous frame kinematics for all 3 protagonists:
 * - Kaelen Vane (Guardião do Eclipse — Runic Greatsword, Midnight Coat & Flowing Blue-Gold Mantle)
 * - Sylvara Noctis (Caçadora da Lua Sangrenta — Silver Chain-Whip, Crimson Corset & Flowing Scarf)
 * - Vaelen Thorne (Feiticeiro do Véu Abissal — Levitating Astral Grimoire & Indigo Aristocrat Robes)
 *
 * Generates 12 dedicated fluid animations per protagonist:
 * idle, walk, run, jump, fall, land, attack-ground, attack-air, cast, dodge, hurt, death.
 */

import Phaser from 'phaser';

export type HeroArtId = 'kaelen' | 'sylvara' | 'vaelen';

interface HeroPoseSpec {
  key: string;
  hero: HeroArtId;
  hipY: number; // Vertical body offset (breathing, crouch, jump, collapse)
  torsoLean: number; // Radians-like horizontal lean (-0.3 to +0.4)
  headTilt: number;
  backThighAngle: number; // Degrees from vertical down
  backShinAngle: number;
  frontThighAngle: number;
  frontShinAngle: number;
  backArmAngle: number;
  frontArmAngle: number;
  frontForearmAngle: number;
  capeSweep: number; // How far cape trails backward
  capeLift: number; // Vertical billow of cape
  hairWind: number; // Dynamic hair trail
  weaponState:
    | 'ready'
    | 'carried'
    | 'windup'
    | 'strike'
    | 'follow'
    | 'air_slash'
    | 'cast'
    | 'victory'
    | 'dropped';
  castGlow?: number; // 0..1 arcane circle glow
  victoryGlow?: number; // 0..1 heroic stage-clear triumph aura
  airBurstGlow?: number; // 0..1 subtle aerodynamic air-push impulse under boots on double-jump
  damageFlash?: boolean;
  collapseProgress?: number; // 0..1 for death sequence
}

interface HeroPalette {
  ink: string;
  skinBase: string;
  skinShadow: string;
  skinLight: string;
  hairDark: string;
  hairMid: string;
  hairHighlight: string;
  eyeGlow: string;
  capeOuter: string;
  capeInner: string;
  capeHighlight: string;
  scarf: string;
  armorDark: string;
  armorMid: string;
  armorLight: string;
  trimGold: string;
  trimBright: string;
  clothAccent: string;
  bladeCore: string;
  bladeGlow: string;
}

const HERO_PALETTES: Record<HeroArtId, HeroPalette> = {
  kaelen: {
    ink: '#090710',
    skinBase: '#f3d7c3',
    skinShadow: '#c79f88',
    skinLight: '#fff0e4',
    hairDark: '#92400e',
    hairMid: '#d97706',
    hairHighlight: '#fde047',
    eyeGlow: '#38bdf8',
    capeOuter: '#0f2942',
    capeInner: '#7f1d1d',
    capeHighlight: '#0284c7',
    scarf: '#dc2626',
    armorDark: '#111827',
    armorMid: '#263447',
    armorLight: '#64748b',
    trimGold: '#d4a33b',
    trimBright: '#fef08a',
    clothAccent: '#1e3a5f',
    bladeCore: '#e2e8f0',
    bladeGlow: '#ef4444',
  },
  sylvara: {
    ink: '#09060d',
    skinBase: '#f7dfd4',
    skinShadow: '#cca495',
    skinLight: '#fff3ee',
    hairDark: '#475569',
    hairMid: '#cbd5e1',
    hairHighlight: '#ffffff',
    eyeGlow: '#f43f5e',
    capeOuter: '#4c0519',
    capeInner: '#9f1239',
    capeHighlight: '#f43f5e',
    scarf: '#0ea5e9',
    armorDark: '#14111f',
    armorMid: '#2c2238',
    armorLight: '#7c6f91',
    trimGold: '#e2e8f0',
    trimBright: '#ffffff',
    clothAccent: '#881337',
    bladeCore: '#f8fafc',
    bladeGlow: '#f59e0b',
  },
  vaelen: {
    ink: '#07060f',
    skinBase: '#e6e4f2',
    skinShadow: '#b0acc9',
    skinLight: '#f8f7ff',
    hairDark: '#312e81',
    hairMid: '#6366f1',
    hairHighlight: '#e0e7ff',
    eyeGlow: '#38bdf8',
    capeOuter: '#17133a',
    capeInner: '#4c1d95',
    capeHighlight: '#6366f1',
    scarf: '#f59e0b',
    armorDark: '#0f0d24',
    armorMid: '#241f52',
    armorLight: '#6366f1',
    trimGold: '#eab308',
    trimBright: '#fef08a',
    clothAccent: '#3730a3',
    bladeCore: '#38bdf8',
    bladeGlow: '#c084fc',
  },
};

export class GothicHeroRenderer {
  public static generateAllHeroSprites(scene: Phaser.Scene): void {
    (['kaelen', 'sylvara', 'vaelen'] as HeroArtId[]).forEach((hero) => {
      this.generateHeroAnimations(scene, hero);
    });
  }

  private static registerAnim(
    scene: Phaser.Scene,
    key: string,
    frameKeys: string[],
    frameRate: number,
    repeat: number
  ): void {
    if (scene.anims.exists(key)) return;
    scene.anims.create({
      key,
      frames: frameKeys.map((k) => ({ key: k })),
      frameRate,
      repeat,
    });
  }

  private static drawHeroFrame(scene: Phaser.Scene, spec: HeroPoseSpec): void {
    if (scene.textures.exists(spec.key)) return;
    const canvasTex = scene.textures.createCanvas(spec.key, 128, 128);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, 128, 128);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const pal = HERO_PALETTES[spec.hero];
    const collapse = spec.collapseProgress ?? 0;

    // Ground contact shadow
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(62 + collapse * 10, 118, 22 + collapse * 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const hipX = 62 + spec.torsoLean * 14 + collapse * 6;
    const hipY = 74 + spec.hipY + collapse * 32;

    ctx.save();
    if (collapse > 0) {
      ctx.translate(hipX, hipY);
      ctx.rotate(-collapse * 1.15);
      ctx.translate(-hipX, -hipY);
    }

    const shoulderX = hipX + spec.torsoLean * 16;
    const shoulderY = hipY - 26;
    const headX = shoulderX + spec.torsoLean * 6 + 2;
    const headY = shoulderY - 13;

    // 1. Flowing Layered Gothic Cape (Behind Character)
    this.drawFlowingCape(ctx, pal, shoulderX, shoulderY, hipX, hipY, spec.capeSweep, spec.capeLift);

    // 2. Back Arm (Secondary arm behind torso)
    this.drawArticulatedArm(
      ctx,
      pal,
      shoulderX - 3,
      shoulderY + 2,
      spec.backArmAngle,
      spec.backArmAngle - 20,
      true
    );

    // 3. Back Leg (Left Leg)
    this.drawArticulatedLeg(
      ctx,
      pal,
      hipX - 4,
      hipY + 2,
      spec.backThighAngle,
      spec.backShinAngle,
      true
    );

    // 4. Front Leg (Right Leg)
    this.drawArticulatedLeg(
      ctx,
      pal,
      hipX + 4,
      hipY + 2,
      spec.frontThighAngle,
      spec.frontShinAngle,
      false
    );

    // 5. Coat Skirt / Armored Tassets (Layered Gothic Hip Vestment)
    this.drawCoatTassets(ctx, pal, hipX, hipY, spec.capeSweep);

    // 6. Sculpted Torso, Layered Gothic Breastplate & Gold Filigree
    this.drawTorsoAndArmor(ctx, pal, hipX, hipY, shoulderX, shoulderY);

    // 7. Flowing Gothic Neck Scarf / High Collar
    this.drawScarfAndCollar(ctx, pal, shoulderX, shoulderY, spec.capeSweep, spec.capeLift);

    // 8. Sculpted Anime-Gothic Head, Sharp Profile, Expressive Eye & Layered Hair
    this.drawHeadAndHair(ctx, pal, spec.hero, headX, headY, spec.headTilt, spec.hairWind);

    // 9. Front Arm, Pauldron & Hero Signature Weapon
    const handPos = this.drawArticulatedArm(
      ctx,
      pal,
      shoulderX + 2,
      shoulderY + 2,
      spec.frontArmAngle,
      spec.frontForearmAngle,
      false
    );

    this.drawHeroWeapon(ctx, pal, spec.hero, handPos.x, handPos.y, shoulderX, shoulderY, spec);

    // 10. Optional Arcane Casting Sigil
    if (spec.castGlow && spec.castGlow > 0) {
      this.drawArcaneCastCircle(ctx, pal, handPos.x + 12, handPos.y - 4, spec.castGlow);
    }

    // 10a. Heroic Stage-Clear Triumph Aura (golden-crimson vertical beam & crest ring)
    if (spec.victoryGlow && spec.victoryGlow > 0) {
      ctx.save();
      const vg = spec.victoryGlow;
      const haloGrad = ctx.createRadialGradient(shoulderX, shoulderY - 8, 4, shoulderX, shoulderY - 8, 46);
      haloGrad.addColorStop(0, `rgba(254, 240, 138, ${0.42 * vg})`);
      haloGrad.addColorStop(0.55, `rgba(212, 163, 59, ${0.22 * vg})`);
      haloGrad.addColorStop(1, 'rgba(212, 163, 59, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(shoulderX, shoulderY - 8, 46, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(254, 240, 138, ${0.7 * vg})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(hipX, 114, 26 + vg * 8, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 10b. Subtle Aerodynamic Air-Push Arc under Boots on Second Jump (Zero cords/ropes)
    if (spec.airBurstGlow && spec.airBurstGlow > 0) {
      ctx.save();
      ctx.globalAlpha = spec.airBurstGlow * 0.65;
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY + 36, 18 + (1 - spec.airBurstGlow) * 8, 5, 0, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();

      ctx.globalAlpha = spec.airBurstGlow * 0.42;
      ctx.strokeStyle = pal.eyeGlow;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(hipX, hipY + 41, 13 + (1 - spec.airBurstGlow) * 6, 3.5, 0, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    // 11. Subtle Crimson Damage Flash Rim
    if (spec.damageFlash) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(239, 68, 68, 0.38)';
      ctx.fillRect(0, 0, 128, 128);
      ctx.restore();
    }

    ctx.restore();
    canvasTex.refresh();
  }

  private static drawFlowingCape(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    sx: number,
    sy: number,
    hx: number,
    hy: number,
    sweep: number,
    lift: number
  ): void {
    const tipX = hx - 24 - sweep * 2.2;
    const tipY = hy + 34 - lift * 1.8;
    const midX = hx - 14 - sweep * 1.4;
    const midY = hy + 16 - lift;

    // Inner lining (crimson / royal accent)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sx - 4, sy);
    ctx.quadraticCurveTo(midX + 6, midY, tipX + 12, tipY + 4);
    ctx.lineTo(hx + 2, hy + 26 - lift * 0.6);
    ctx.closePath();
    ctx.fillStyle = pal.capeInner;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Outer cape drape with gradient lighting
    const grad = ctx.createLinearGradient(sx, sy, tipX, tipY);
    grad.addColorStop(0, pal.capeHighlight);
    grad.addColorStop(0.45, pal.capeOuter);
    grad.addColorStop(1, '#07060d');

    ctx.beginPath();
    ctx.moveTo(sx - 5, sy - 2);
    ctx.quadraticCurveTo(midX - 6, midY - 4, tipX, tipY);
    ctx.quadraticCurveTo(tipX + 10, tipY - 4, tipX + 16, tipY + 5);
    ctx.quadraticCurveTo(midX + 2, midY + 4, sx + 2, sy + 6);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Golden hem filigree line
    ctx.beginPath();
    ctx.moveTo(tipX + 2, tipY - 2);
    ctx.quadraticCurveTo(tipX + 10, tipY - 6, tipX + 15, tipY + 2);
    ctx.strokeStyle = pal.trimGold;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  private static drawArticulatedLeg(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    hipX: number,
    hipY: number,
    thighDeg: number,
    shinDeg: number,
    isBack: boolean
  ): void {
    const thighLen = 20;
    const shinLen = 21;
    const tRad = (thighDeg * Math.PI) / 180;
    const sRad = (shinDeg * Math.PI) / 180;

    const kneeX = hipX + Math.sin(tRad) * thighLen;
    const kneeY = hipY + Math.cos(tRad) * thighLen;
    const ankleX = kneeX + Math.sin(sRad) * shinLen;
    const ankleY = Math.min(116, kneeY + Math.cos(sRad) * shinLen);

    ctx.save();
    // Thigh (fitted dark trousers + cuisse armor)
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.stroke();

    ctx.strokeStyle = isBack ? pal.armorDark : pal.armorMid;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.stroke();

    // Shin (tall armored gothic greave boot)
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY);
    ctx.stroke();

    const bootGrad = ctx.createLinearGradient(kneeX - 4, kneeY, ankleX + 4, ankleY);
    bootGrad.addColorStop(0, isBack ? pal.armorDark : pal.armorLight);
    bootGrad.addColorStop(0.5, isBack ? '#0a0e17' : pal.armorMid);
    bootGrad.addColorStop(1, pal.armorDark);
    ctx.strokeStyle = bootGrad;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY);
    ctx.stroke();

    // Sculpted Knee-Guard Plate
    ctx.fillStyle = isBack ? pal.armorMid : pal.armorLight;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(kneeX + 1.5, kneeY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gold knee accent
    if (!isBack) {
      ctx.fillStyle = pal.trimGold;
      ctx.fillRect(kneeX, kneeY - 1.5, 3, 3);
    }

    // Pointed Gothic Boot Foot
    ctx.fillStyle = isBack ? '#0b0f1a' : pal.armorMid;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ankleX - 4, ankleY - 2);
    ctx.lineTo(ankleX + 10, ankleY + 1);
    ctx.lineTo(ankleX + 8, ankleY + 4);
    ctx.lineTo(ankleX - 5, ankleY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Boot buckle highlight
    ctx.fillStyle = pal.trimGold;
    ctx.fillRect(ankleX - 1, ankleY - 3, 5, 2.2);
    ctx.restore();
  }

  private static drawCoatTassets(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    hx: number,
    hy: number,
    sweep: number
  ): void {
    ctx.save();
    const grad = ctx.createLinearGradient(hx, hy, hx - 12 - sweep, hy + 22);
    grad.addColorStop(0, pal.clothAccent);
    grad.addColorStop(1, pal.armorDark);

    ctx.beginPath();
    ctx.moveTo(hx - 8, hy - 2);
    ctx.lineTo(hx + 8, hy - 2);
    ctx.quadraticCurveTo(hx + 11, hy + 10, hx + 6, hy + 18);
    ctx.lineTo(hx - 4 - sweep * 0.7, hy + 20);
    ctx.quadraticCurveTo(hx - 12 - sweep * 0.9, hy + 11, hx - 8, hy - 2);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Gold hem trim
    ctx.strokeStyle = pal.trimGold;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(hx - 4 - sweep * 0.65, hy + 18);
    ctx.lineTo(hx + 5, hy + 16);
    ctx.stroke();
    ctx.restore();
  }

  private static drawTorsoAndArmor(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    hx: number,
    hy: number,
    sx: number,
    sy: number
  ): void {
    ctx.save();
    const chestGrad = ctx.createLinearGradient(sx - 10, sy, sx + 10, hy);
    chestGrad.addColorStop(0, pal.armorLight);
    chestGrad.addColorStop(0.45, pal.armorMid);
    chestGrad.addColorStop(1, pal.armorDark);

    // Tapered heroic V-torso cuirass
    ctx.beginPath();
    ctx.moveTo(sx - 10, sy);
    ctx.lineTo(sx + 10, sy);
    ctx.lineTo(hx + 7, hy + 2);
    ctx.lineTo(hx - 7, hy + 2);
    ctx.closePath();
    ctx.fillStyle = chestGrad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Vertical sternum ridge + gothic gold filigree V + layered gorget plate
    ctx.strokeStyle = pal.trimGold;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(sx - 6, sy + 2);
    ctx.lineTo(sx + 1, sy + 14);
    ctx.lineTo(sx + 7, sy + 2);
    ctx.stroke();

    // Subtle specular highlight along chest ridge for richer metallic depth
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx - 7, sy + 1.5);
    ctx.lineTo(sx - 2, sy + 11);
    ctx.stroke();

    // Chest crimson eclipse gem clasp
    ctx.fillStyle = pal.bladeGlow;
    ctx.beginPath();
    ctx.arc(sx + 1, sy + 8, 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Ornate Leather & Gold Cross-Belt at Waist
    ctx.fillStyle = pal.armorDark;
    ctx.fillRect(hx - 8, hy - 3, 16, 6);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(hx - 8, hy - 3, 16, 6);

    ctx.fillStyle = pal.trimGold;
    ctx.fillRect(hx - 2, hy - 3.5, 6, 7);
    ctx.fillStyle = pal.trimBright;
    ctx.fillRect(hx, hy - 1.5, 2.5, 3);
    ctx.restore();
  }

  private static drawScarfAndCollar(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    sx: number,
    sy: number,
    sweep: number,
    lift: number
  ): void {
    ctx.save();
    // Streaming scarf tail
    ctx.beginPath();
    ctx.moveTo(sx - 4, sy - 2);
    ctx.quadraticCurveTo(sx - 18 - sweep, sy - 5 - lift * 0.7, sx - 28 - sweep * 1.4, sy + 4 - lift);
    ctx.lineTo(sx - 22 - sweep * 1.2, sy + 9 - lift * 0.8);
    ctx.quadraticCurveTo(sx - 12 - sweep * 0.6, sy + 2, sx + 2, sy + 3);
    ctx.closePath();
    ctx.fillStyle = pal.scarf;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // High gothic aristocratic collar wrap
    ctx.fillStyle = pal.scarf;
    ctx.beginPath();
    ctx.ellipse(sx + 1, sy - 1, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }

  private static drawHeadAndHair(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    hero: HeroArtId,
    hx: number,
    hy: number,
    tilt: number,
    hairWind: number
  ): void {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(tilt * 0.12);

    // Neck
    ctx.fillStyle = pal.skinShadow;
    ctx.fillRect(-3, 5, 6, 8);

    // Back Hair Volume (Long gothic locks trailing behind)
    const hairGrad = ctx.createLinearGradient(-14, -12, 10, 12);
    hairGrad.addColorStop(0, pal.hairHighlight);
    hairGrad.addColorStop(0.45, pal.hairMid);
    hairGrad.addColorStop(1, pal.hairDark);

    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2;

    const backLockLen = hero === 'sylvara' ? 24 : hero === 'vaelen' ? 20 : 16;
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.quadraticCurveTo(-15 - hairWind, -4, -18 - hairWind * 1.3, backLockLen * 0.65);
    ctx.lineTo(-10 - hairWind * 0.7, backLockLen * 0.45);
    ctx.quadraticCurveTo(-13 - hairWind, 10, -8 - hairWind, backLockLen * 0.85);
    ctx.lineTo(-1, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted Anime-Gothic Face Profile (Jawline + Chin + Cheek)
    const skinGrad = ctx.createLinearGradient(-6, -8, 8, 8);
    skinGrad.addColorStop(0, pal.skinLight);
    skinGrad.addColorStop(0.65, pal.skinBase);
    skinGrad.addColorStop(1, pal.skinShadow);

    ctx.beginPath();
    ctx.moveTo(-6, -7);
    ctx.quadraticCurveTo(6, -9, 8.5, -2);
    ctx.lineTo(9.5, 1.5); // subtle nose bridge
    ctx.lineTo(8, 3.5);
    ctx.lineTo(6.5, 7.2); // defined chin
    ctx.lineTo(-2, 7.5);
    ctx.quadraticCurveTo(-7, 5, -6, -7);
    ctx.closePath();
    ctx.fillStyle = skinGrad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.9;
    ctx.stroke();

    // Piercing Luminous Anime-Gothic Eye + Brow
    ctx.fillStyle = pal.ink;
    ctx.beginPath();
    ctx.moveTo(2.5, -1.5);
    ctx.lineTo(7.5, -2.2);
    ctx.lineTo(7.2, 0.5);
    ctx.lineTo(3, 0.8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.eyeGlow;
    ctx.fillRect(4.2, -1.1, 2.8, 1.7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(5.2, -1.0, 1.1, 1.0);

    // Expressive Brow
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(2, -3.5);
    ctx.lineTo(7.5, -4.2);
    ctx.stroke();

    // Sculpted Sweeping Hair Bangs & Crown Spikes
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-9, 1);
    ctx.quadraticCurveTo(-13, -8, -4, -12);
    ctx.lineTo(1, -15);
    ctx.lineTo(3, -10.5);
    ctx.lineTo(10.5, -11.5);
    ctx.quadraticCurveTo(10, -4, 7.5, -1.5);
    ctx.lineTo(4.5, -5.5);
    ctx.lineTo(1, -1.5);
    ctx.lineTo(-2, -5);
    ctx.lineTo(-6, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular Hair Sheen Arc
    ctx.strokeStyle = pal.hairHighlight;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-5, -8.5);
    ctx.quadraticCurveTo(1, -11, 6, -8.5);
    ctx.stroke();

    ctx.restore();
  }

  private static drawArticulatedArm(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    sx: number,
    sy: number,
    upperDeg: number,
    forearmDeg: number,
    isBack: boolean
  ): { x: number; y: number } {
    const upperLen = 14;
    const foreLen = 14;
    const uRad = (upperDeg * Math.PI) / 180;
    const fRad = (forearmDeg * Math.PI) / 180;

    const elbowX = sx + Math.sin(uRad) * upperLen;
    const elbowY = sy + Math.cos(uRad) * upperLen;
    const handX = elbowX + Math.sin(fRad) * foreLen;
    const handY = elbowY + Math.cos(fRad) * foreLen;

    ctx.save();
    // Upper arm sleeve
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(elbowX, elbowY);
    ctx.stroke();

    ctx.strokeStyle = isBack ? pal.armorDark : pal.armorMid;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(elbowX, elbowY);
    ctx.stroke();

    // Armored Forearm Vambrace
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    ctx.strokeStyle = isBack ? pal.armorDark : pal.armorLight;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Gauntlet Hand
    ctx.fillStyle = isBack ? pal.armorDark : pal.armorLight;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(handX, handY, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Layered Sculpted Shoulder Pauldron (Front shoulder gets ornate layered plates)
    if (!isBack) {
      const pGrad = ctx.createLinearGradient(sx - 7, sy - 6, sx + 7, sy + 6);
      pGrad.addColorStop(0, pal.armorLight);
      pGrad.addColorStop(0.55, pal.armorMid);
      pGrad.addColorStop(1, pal.armorDark);

      ctx.fillStyle = pGrad;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 8, sy + 2);
      ctx.quadraticCurveTo(sx - 5, sy - 8, sx + 4, sy - 6);
      ctx.quadraticCurveTo(sx + 10, sy - 2, sx + 7, sy + 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold trim ridge on pauldron
      ctx.strokeStyle = pal.trimGold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy + 1);
      ctx.quadraticCurveTo(sx, sy - 4, sx + 6, sy + 2);
      ctx.stroke();
    }

    ctx.restore();
    return { x: handX, y: handY };
  }

  private static drawHeroWeapon(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    hero: HeroArtId,
    hx: number,
    hy: number,
    sx: number,
    sy: number,
    spec: HeroPoseSpec
  ): void {
    if (spec.weaponState === 'dropped') return;

    ctx.save();
    if (hero === 'kaelen') {
      // Ornate Runic Gothic Greatsword
      let angle = -0.55;
      let ox = hx;
      let oy = hy;
      if (spec.weaponState === 'carried') {
        angle = -2.35;
      } else if (spec.weaponState === 'windup') {
        angle = -2.65;
      } else if (spec.weaponState === 'strike') {
        angle = 0.05;
      } else if (spec.weaponState === 'follow') {
        angle = 0.65;
      } else if (spec.weaponState === 'air_slash') {
        angle = -0.35;
      } else if (spec.weaponState === 'cast') {
        angle = -1.45;
      } else if (spec.weaponState === 'victory') {
        angle = -1.57;
      }

      ctx.translate(ox, oy);
      ctx.rotate(angle);

      // Pommel & Grip
      ctx.fillStyle = pal.armorDark;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.fillRect(-10, -2, 12, 4);
      ctx.strokeRect(-10, -2, 12, 4);
      ctx.fillStyle = pal.trimGold;
      ctx.beginPath();
      ctx.arc(-11, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Winged Gothic Crossguard
      ctx.fillStyle = pal.trimGold;
      ctx.beginPath();
      ctx.moveTo(0, -9.5);
      ctx.lineTo(5.5, -3);
      ctx.lineTo(5.5, 3);
      ctx.lineTo(0, 9.5);
      ctx.lineTo(-2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crimson Ruby Jewel in Crossguard
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(2, 0, 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Tapered Two-Tone Steel & Crimson-Runed Blade
      const bladeLen = spec.weaponState === 'strike' ? 48 : spec.weaponState === 'victory' ? 46 : 42;
      const bladeGrad = ctx.createLinearGradient(4, -5, 4, 5);
      bladeGrad.addColorStop(0, '#ffffff');
      bladeGrad.addColorStop(0.45, pal.bladeCore);
      bladeGrad.addColorStop(1, '#64748b');

      ctx.beginPath();
      ctx.moveTo(4, -4.4);
      ctx.lineTo(bladeLen - 8, -3.3);
      ctx.lineTo(bladeLen, 0);
      ctx.lineTo(bladeLen - 8, 3.3);
      ctx.lineTo(4, 4.4);
      ctx.closePath();
      ctx.fillStyle = bladeGrad;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Glowing Fuller Groove & Victory Radiant Gleam
      ctx.strokeStyle =
        spec.weaponState === 'victory'
          ? '#fef08a'
          : spec.weaponState === 'strike' || spec.weaponState === 'air_slash'
          ? pal.bladeGlow
          : pal.trimGold;
      ctx.lineWidth = spec.weaponState === 'victory' ? 2.0 : 1.5;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(bladeLen - 11, 0);
      ctx.stroke();

      if (spec.weaponState === 'victory') {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
        ctx.beginPath();
        ctx.arc(bladeLen - 4, 0, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (hero === 'sylvara') {
      // Barbed Silver-Gold Hunter Chain-Whip
      ctx.translate(hx, hy);
      if (spec.weaponState === 'strike' || spec.weaponState === 'air_slash') {
        // Extended crackling silver-gold whip
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, -6, 48, 0);
        ctx.stroke();

        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, -6, 48, 0);
        ctx.stroke();

        // Whip Tip Star Flare
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(48, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Coiled Whip Handle + Glowing Silver Links
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(5, 6, 8, 0, Math.PI * 1.7);
        ctx.stroke();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(5, 6, 8, 0, Math.PI * 1.7);
        ctx.stroke();
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-2, -3, 5, 10);
      }
    } else {
      // Vaelen Thorne — Floating Astral Grimoire & Abyssal Catalyst Orb
      const orbX = spec.weaponState === 'strike' || spec.weaponState === 'cast' ? hx + 14 : sx + 18;
      const orbY = spec.weaponState === 'windup' ? sy - 16 : hy - 8;

      const glowGrad = ctx.createRadialGradient(orbX, orbY, 1, orbX, orbY, 14);
      glowGrad.addColorStop(0, '#ffffff');
      glowGrad.addColorStop(0.4, '#38bdf8');
      glowGrad.addColorStop(0.75, 'rgba(139, 92, 246, 0.5)');
      glowGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 14, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting Golden Astrolabe Ring
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(orbX, orbY, 10, 4.5, -0.45, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private static drawArcaneCastCircle(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    cx: number,
    cy: number,
    intensity: number
  ): void {
    ctx.save();
    ctx.globalAlpha = Math.min(1, intensity);
    const r = 11 + intensity * 6;
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 1.3);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.4, pal.eyeGlow);
    grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = pal.trimBright;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private static generateHeroAnimations(scene: Phaser.Scene, hero: HeroArtId): void {
    const p = hero;

    const idleSpecs: HeroPoseSpec[] = [0, 1, 2, 3, 4, 5].map((i) => {
      const wave = Math.sin((i / 6) * Math.PI * 2);
      return {
        key: `${p}_idle_${i}`,
        hero,
        hipY: wave * 1.4,
        torsoLean: 0.04,
        headTilt: wave * 0.25,
        backThighAngle: -10,
        backShinAngle: -8,
        frontThighAngle: 12,
        frontShinAngle: 4,
        backArmAngle: -18 + wave * 3,
        frontArmAngle: 16 - wave * 3,
        frontForearmAngle: 46,
        capeSweep: 3 + wave * 2.5,
        capeLift: 1 + wave * 1.2,
        hairWind: 2 + wave * 1.5,
        weaponState: 'ready',
      };
    });

    const walkSpecs: HeroPoseSpec[] = [0, 1, 2, 3, 4, 5].map((i) => {
      const phase = (i / 6) * Math.PI * 2;
      const stride = Math.sin(phase);
      const lift = Math.abs(Math.cos(phase));
      return {
        key: `${p}_walk_${i}`,
        hero,
        hipY: -lift * 2.2,
        torsoLean: 0.14,
        headTilt: 0.1,
        backThighAngle: -stride * 26,
        backShinAngle: -stride * 26 - Math.max(0, stride) * 18,
        frontThighAngle: stride * 26,
        frontShinAngle: stride * 26 - Math.max(0, -stride) * 18,
        backArmAngle: stride * 20,
        frontArmAngle: -stride * 12 + 12,
        frontForearmAngle: 42,
        capeSweep: 7 + lift * 3,
        capeLift: 3 + lift * 2,
        hairWind: 5 + lift * 2,
        weaponState: 'ready',
      };
    });

    const runSpecs: HeroPoseSpec[] = [0, 1, 2, 3, 4, 5].map((i) => {
      const phase = (i / 6) * Math.PI * 2;
      const stride = Math.sin(phase);
      const bob = Math.cos(phase * 2);
      return {
        key: `${p}_run_${i}`,
        hero,
        hipY: 2 + bob * 2.5,
        torsoLean: 0.34,
        headTilt: -0.15,
        backThighAngle: -stride * 42,
        backShinAngle: -stride * 42 - (stride > 0 ? 34 : 8),
        frontThighAngle: stride * 42,
        frontShinAngle: stride * 42 - (stride < 0 ? 34 : 8),
        backArmAngle: stride * 34 - 18,
        frontArmAngle: -28 - stride * 12,
        frontForearmAngle: -46,
        capeSweep: 15 + bob * 3,
        capeLift: 7 + bob * 2,
        hairWind: 11 + bob * 2,
        weaponState: 'carried',
      };
    });

    const jumpSpecs: HeroPoseSpec[] = [
      {
        key: `${p}_jump_0`,
        hero,
        hipY: -4,
        torsoLean: 0.18,
        headTilt: -0.25,
        backThighAngle: -22,
        backShinAngle: -48,
        frontThighAngle: 36,
        frontShinAngle: -10,
        backArmAngle: -32,
        frontArmAngle: 28,
        frontForearmAngle: 60,
        capeSweep: 10,
        capeLift: 2,
        hairWind: 8,
        weaponState: 'ready',
      },
      {
        key: `${p}_jump_1`,
        hero,
        hipY: -6,
        torsoLean: 0.22,
        headTilt: -0.3,
        backThighAngle: -28,
        backShinAngle: -56,
        frontThighAngle: 44,
        frontShinAngle: -18,
        backArmAngle: -40,
        frontArmAngle: 34,
        frontForearmAngle: 68,
        capeSweep: 12,
        capeLift: -2,
        hairWind: 9,
        weaponState: 'ready',
      },
    ];

    const doubleJumpSpecs: HeroPoseSpec[] = [
      {
        // Frame 0: Mid-air knee tuck & torso coil gathering upward momentum
        key: `${p}_double_jump_0`,
        hero,
        hipY: 1,
        torsoLean: 0.28,
        headTilt: 0.12,
        backThighAngle: -42,
        backShinAngle: -78,
        frontThighAngle: 56,
        frontShinAngle: -46,
        backArmAngle: -18,
        frontArmAngle: -24,
        frontForearmAngle: 32,
        capeSweep: 14,
        capeLift: 9,
        hairWind: 11,
        weaponState: 'carried',
        airBurstGlow: 0.35,
      },
      {
        // Frame 1: Explosive natural aerial push-off — lead knee drives high, trailing leg kicks down, arms lift
        key: `${p}_double_jump_1`,
        hero,
        hipY: -8,
        torsoLean: 0.14,
        headTilt: -0.35,
        backThighAngle: -16,
        backShinAngle: -28,
        frontThighAngle: 64,
        frontShinAngle: -22,
        backArmAngle: -68,
        frontArmAngle: 58,
        frontForearmAngle: 92,
        capeSweep: 16,
        capeLift: -10,
        hairWind: 14,
        weaponState: 'ready',
        airBurstGlow: 1.0,
      },
      {
        // Frame 2: Peak upward vault extension with natural body balance
        key: `${p}_double_jump_2`,
        hero,
        hipY: -9,
        torsoLean: 0.18,
        headTilt: -0.22,
        backThighAngle: -24,
        backShinAngle: -54,
        frontThighAngle: 48,
        frontShinAngle: -16,
        backArmAngle: -52,
        frontArmAngle: 42,
        frontForearmAngle: 72,
        capeSweep: 14,
        capeLift: -4,
        hairWind: 11,
        weaponState: 'ready',
        airBurstGlow: 0.45,
      },
      {
        // Frame 3: Smooth crest transition ready for fall, air attack, or dodge
        key: `${p}_double_jump_3`,
        hero,
        hipY: -5,
        torsoLean: 0.12,
        headTilt: 0.05,
        backThighAngle: -20,
        backShinAngle: -42,
        frontThighAngle: 32,
        frontShinAngle: -4,
        backArmAngle: -44,
        frontArmAngle: 22,
        frontForearmAngle: 48,
        capeSweep: 13,
        capeLift: 6,
        hairWind: 9,
        weaponState: 'ready',
      },
    ];

    const fallSpecs: HeroPoseSpec[] = [
      {
        key: `${p}_fall_0`,
        hero,
        hipY: -2,
        torsoLean: 0.1,
        headTilt: 0.25,
        backThighAngle: -18,
        backShinAngle: -38,
        frontThighAngle: 24,
        frontShinAngle: 6,
        backArmAngle: -52,
        frontArmAngle: -24,
        frontForearmAngle: -42,
        capeSweep: 13,
        capeLift: 13,
        hairWind: 10,
        weaponState: 'carried',
      },
      {
        key: `${p}_fall_1`,
        hero,
        hipY: -1,
        torsoLean: 0.12,
        headTilt: 0.3,
        backThighAngle: -14,
        backShinAngle: -34,
        frontThighAngle: 28,
        frontShinAngle: 10,
        backArmAngle: -58,
        frontArmAngle: -28,
        frontForearmAngle: -48,
        capeSweep: 15,
        capeLift: 16,
        hairWind: 12,
        weaponState: 'carried',
      },
    ];

    const landSpecs: HeroPoseSpec[] = [
      {
        key: `${p}_land_0`,
        hero,
        hipY: 9,
        torsoLean: 0.26,
        headTilt: 0.2,
        backThighAngle: -34,
        backShinAngle: 12,
        frontThighAngle: 40,
        frontShinAngle: -12,
        backArmAngle: -34,
        frontArmAngle: 24,
        frontForearmAngle: 52,
        capeSweep: 10,
        capeLift: 1,
        hairWind: 6,
        weaponState: 'ready',
      },
      {
        key: `${p}_land_1`,
        hero,
        hipY: 4,
        torsoLean: 0.14,
        headTilt: 0.08,
        backThighAngle: -18,
        backShinAngle: -4,
        frontThighAngle: 22,
        frontShinAngle: 0,
        backArmAngle: -22,
        frontArmAngle: 18,
        frontForearmAngle: 48,
        capeSweep: 6,
        capeLift: 0,
        hairWind: 3,
        weaponState: 'ready',
      },
    ];

    const dodgeSpecs: HeroPoseSpec[] = [
      {
        key: `${p}_dodge_0`,
        hero,
        hipY: 7,
        torsoLean: 0.52,
        headTilt: -0.25,
        backThighAngle: -48,
        backShinAngle: -62,
        frontThighAngle: 44,
        frontShinAngle: -18,
        backArmAngle: -64,
        frontArmAngle: -46,
        frontForearmAngle: -60,
        capeSweep: 22,
        capeLift: 10,
        hairWind: 16,
        weaponState: 'carried',
      },
      {
        key: `${p}_dodge_1`,
        hero,
        hipY: 8,
        torsoLean: 0.58,
        headTilt: -0.3,
        backThighAngle: -54,
        backShinAngle: -68,
        frontThighAngle: 48,
        frontShinAngle: -22,
        backArmAngle: -72,
        frontArmAngle: -54,
        frontForearmAngle: -66,
        capeSweep: 24,
        capeLift: 12,
        hairWind: 18,
        weaponState: 'carried',
      },
      {
        key: `${p}_dodge_2`,
        hero,
        hipY: 4,
        torsoLean: 0.3,
        headTilt: -0.1,
        backThighAngle: -28,
        backShinAngle: -20,
        frontThighAngle: 28,
        frontShinAngle: 0,
        backArmAngle: -32,
        frontArmAngle: 12,
        frontForearmAngle: 36,
        capeSweep: 12,
        capeLift: 5,
        hairWind: 9,
        weaponState: 'ready',
      },
    ];

    const attackGroundSpecs: HeroPoseSpec[] = [
      {
        key: `${p}_atk_ground_0`,
        hero,
        hipY: 3,
        torsoLean: -0.16,
        headTilt: 0.05,
        backThighAngle: -24,
        backShinAngle: -10,
        frontThighAngle: 20,
        frontShinAngle: 4,
        backArmAngle: -20,
        frontArmAngle: -48,
        frontForearmAngle: -72,
        capeSweep: 8,
        capeLift: 4,
        hairWind: 5,
        weaponState: 'windup',
      },
      {
        key: `${p}_atk_ground_1`,
        hero,
        hipY: 4,
        torsoLean: 0.44,
        headTilt: -0.1,
        backThighAngle: -42,
        backShinAngle: -30,
        frontThighAngle: 38,
        frontShinAngle: -6,
        backArmAngle: -48,
        frontArmAngle: 78,
        frontForearmAngle: 92,
        capeSweep: 19,
        capeLift: 8,
        hairWind: 13,
        weaponState: 'strike',
      },
      {
        key: `${p}_atk_ground_2`,
        hero,
        hipY: 5,
        torsoLean: 0.36,
        headTilt: 0,
        backThighAngle: -36,
        backShinAngle: -22,
        frontThighAngle: 32,
        frontShinAngle: -2,
        backArmAngle: -38,
        frontArmAngle: 44,
        frontForearmAngle: 38,
        capeSweep: 15,
        capeLift: 5,
        hairWind: 9,
        weaponState: 'follow',
      },
      {
        key: `${p}_atk_ground_3`,
        hero,
        hipY: 2,
        torsoLean: 0.14,
        headTilt: 0,
        backThighAngle: -16,
        backShinAngle: -10,
        frontThighAngle: 18,
        frontShinAngle: 4,
        backArmAngle: -20,
        frontArmAngle: 22,
        frontForearmAngle: 46,
        capeSweep: 7,
        capeLift: 2,
        hairWind: 4,
        weaponState: 'ready',
      },
    ];

    const attackAirSpecs: HeroPoseSpec[] = [
      {
        key: `${p}_atk_air_0`,
        hero,
        hipY: -4,
        torsoLean: -0.1,
        headTilt: -0.15,
        backThighAngle: -20,
        backShinAngle: -44,
        frontThighAngle: 34,
        frontShinAngle: -14,
        backArmAngle: -26,
        frontArmAngle: -56,
        frontForearmAngle: -84,
        capeSweep: 10,
        capeLift: 6,
        hairWind: 8,
        weaponState: 'windup',
      },
      {
        key: `${p}_atk_air_1`,
        hero,
        hipY: -3,
        torsoLean: 0.38,
        headTilt: -0.1,
        backThighAngle: -32,
        backShinAngle: -52,
        frontThighAngle: 42,
        frontShinAngle: -10,
        backArmAngle: -46,
        frontArmAngle: 82,
        frontForearmAngle: 96,
        capeSweep: 18,
        capeLift: 10,
        hairWind: 13,
        weaponState: 'air_slash',
      },
      {
        key: `${p}_atk_air_2`,
        hero,
        hipY: -2,
        torsoLean: 0.3,
        headTilt: 0.05,
        backThighAngle: -24,
        backShinAngle: -42,
        frontThighAngle: 34,
        frontShinAngle: 0,
        backArmAngle: -36,
        frontArmAngle: 46,
        frontForearmAngle: 34,
        capeSweep: 14,
        capeLift: 8,
        hairWind: 9,
        weaponState: 'follow',
      },
      {
        key: `${p}_atk_air_3`,
        hero,
        hipY: -2,
        torsoLean: 0.14,
        headTilt: 0.1,
        backThighAngle: -18,
        backShinAngle: -36,
        frontThighAngle: 24,
        frontShinAngle: 4,
        backArmAngle: -28,
        frontArmAngle: 20,
        frontForearmAngle: 48,
        capeSweep: 10,
        capeLift: 7,
        hairWind: 7,
        weaponState: 'ready',
      },
    ];

    const castSpecs: HeroPoseSpec[] = [
      {
        key: `${p}_cast_0`,
        hero,
        hipY: -1,
        torsoLean: -0.1,
        headTilt: -0.2,
        backThighAngle: -16,
        backShinAngle: -8,
        frontThighAngle: 18,
        frontShinAngle: 6,
        backArmAngle: 45,
        frontArmAngle: 66,
        frontForearmAngle: 98,
        capeSweep: 12,
        capeLift: 8,
        hairWind: 10,
        weaponState: 'cast',
        castGlow: 0.55,
      },
      {
        key: `${p}_cast_1`,
        hero,
        hipY: -2,
        torsoLean: 0.18,
        headTilt: -0.1,
        backThighAngle: -24,
        backShinAngle: -12,
        frontThighAngle: 24,
        frontShinAngle: 4,
        backArmAngle: -34,
        frontArmAngle: 84,
        frontForearmAngle: 94,
        capeSweep: 18,
        capeLift: 12,
        hairWind: 14,
        weaponState: 'cast',
        castGlow: 1.0,
      },
      {
        key: `${p}_cast_2`,
        hero,
        hipY: 0,
        torsoLean: 0.22,
        headTilt: 0,
        backThighAngle: -20,
        backShinAngle: -10,
        frontThighAngle: 20,
        frontShinAngle: 4,
        backArmAngle: -28,
        frontArmAngle: 76,
        frontForearmAngle: 86,
        capeSweep: 14,
        capeLift: 7,
        hairWind: 10,
        weaponState: 'cast',
        castGlow: 0.65,
      },
      {
        key: `${p}_cast_3`,
        hero,
        hipY: 0,
        torsoLean: 0.08,
        headTilt: 0,
        backThighAngle: -12,
        backShinAngle: -8,
        frontThighAngle: 14,
        frontShinAngle: 4,
        backArmAngle: -18,
        frontArmAngle: 30,
        frontForearmAngle: 52,
        capeSweep: 7,
        capeLift: 3,
        hairWind: 4,
        weaponState: 'ready',
        castGlow: 0.2,
      },
    ];

    const hurtSpecs: HeroPoseSpec[] = [
      {
        key: `${p}_hurt_0`,
        hero,
        hipY: 4,
        torsoLean: -0.32,
        headTilt: -0.45,
        backThighAngle: -10,
        backShinAngle: -20,
        frontThighAngle: 26,
        frontShinAngle: 10,
        backArmAngle: -42,
        frontArmAngle: -30,
        frontForearmAngle: -10,
        capeSweep: 14,
        capeLift: 8,
        hairWind: 12,
        weaponState: 'carried',
        damageFlash: true,
      },
      {
        key: `${p}_hurt_1`,
        hero,
        hipY: 2,
        torsoLean: -0.18,
        headTilt: -0.2,
        backThighAngle: -12,
        backShinAngle: -12,
        frontThighAngle: 18,
        frontShinAngle: 6,
        backArmAngle: -24,
        frontArmAngle: -10,
        frontForearmAngle: 16,
        capeSweep: 8,
        capeLift: 4,
        hairWind: 6,
        weaponState: 'ready',
      },
    ];

    const deathSpecs: HeroPoseSpec[] = [0, 1, 2, 3, 4].map((i) => ({
      key: `${p}_death_${i}`,
      hero,
      hipY: 4 + i * 3,
      torsoLean: -0.25,
      headTilt: 0.45,
      backThighAngle: -18 - i * 8,
      backShinAngle: -40 - i * 8,
      frontThighAngle: 22 + i * 6,
      frontShinAngle: -20 - i * 10,
      backArmAngle: -30,
      frontArmAngle: 15,
      frontForearmAngle: 25,
      capeSweep: 6 - i,
      capeLift: -2,
      hairWind: 2,
      weaponState: 'dropped',
      damageFlash: i < 2,
      collapseProgress: i * 0.24,
    }));

    const victorySpecs: HeroPoseSpec[] = [
      {
        key: `${p}_victory_0`,
        hero,
        hipY: 2,
        torsoLean: 0.04,
        headTilt: -0.05,
        backThighAngle: -14,
        backShinAngle: -8,
        frontThighAngle: 16,
        frontShinAngle: 4,
        backArmAngle: -26,
        frontArmAngle: 42,
        frontForearmAngle: 88,
        capeSweep: 8,
        capeLift: 3,
        hairWind: 6,
        weaponState: 'ready',
        victoryGlow: 0.25,
      },
      {
        key: `${p}_victory_1`,
        hero,
        hipY: -1,
        torsoLean: -0.04,
        headTilt: -0.2,
        backThighAngle: -12,
        backShinAngle: -6,
        frontThighAngle: 14,
        frontShinAngle: 4,
        backArmAngle: -32,
        frontArmAngle: 118,
        frontForearmAngle: 158,
        capeSweep: 15,
        capeLift: 9,
        hairWind: 11,
        weaponState: 'victory',
        victoryGlow: 0.65,
      },
      {
        key: `${p}_victory_2`,
        hero,
        hipY: -3,
        torsoLean: -0.06,
        headTilt: -0.28,
        backThighAngle: -10,
        backShinAngle: -5,
        frontThighAngle: 14,
        frontShinAngle: 4,
        backArmAngle: -36,
        frontArmAngle: 148,
        frontForearmAngle: 174,
        capeSweep: 20,
        capeLift: 14,
        hairWind: 15,
        weaponState: 'victory',
        victoryGlow: 1.0,
      },
      {
        key: `${p}_victory_3`,
        hero,
        hipY: -2,
        torsoLean: -0.05,
        headTilt: -0.24,
        backThighAngle: -10,
        backShinAngle: -5,
        frontThighAngle: 14,
        frontShinAngle: 4,
        backArmAngle: -34,
        frontArmAngle: 144,
        frontForearmAngle: 170,
        capeSweep: 18,
        capeLift: 12,
        hairWind: 13,
        weaponState: 'victory',
        victoryGlow: 0.85,
      },
      {
        key: `${p}_victory_4`,
        hero,
        hipY: -2.5,
        torsoLean: -0.06,
        headTilt: -0.26,
        backThighAngle: -10,
        backShinAngle: -5,
        frontThighAngle: 14,
        frontShinAngle: 4,
        backArmAngle: -35,
        frontArmAngle: 146,
        frontForearmAngle: 172,
        capeSweep: 19,
        capeLift: 13,
        hairWind: 14,
        weaponState: 'victory',
        victoryGlow: 0.92,
      },
    ];

    const allSpecs = [
      ...idleSpecs,
      ...walkSpecs,
      ...runSpecs,
      ...jumpSpecs,
      ...doubleJumpSpecs,
      ...fallSpecs,
      ...landSpecs,
      ...dodgeSpecs,
      ...attackGroundSpecs,
      ...attackAirSpecs,
      ...castSpecs,
      ...hurtSpecs,
      ...deathSpecs,
      ...victorySpecs,
    ];

    allSpecs.forEach((spec) => this.drawHeroFrame(scene, spec));

    this.registerAnim(scene, `${p}-idle`, idleSpecs.map((s) => s.key), 7, -1);
    this.registerAnim(scene, `${p}-walk`, walkSpecs.map((s) => s.key), 10, -1);
    this.registerAnim(scene, `${p}-run`, runSpecs.map((s) => s.key), 14, -1);
    this.registerAnim(scene, `${p}-jump`, jumpSpecs.map((s) => s.key), 10, 0);
    this.registerAnim(scene, `${p}-double-jump`, doubleJumpSpecs.map((s) => s.key), 15, 0);
    this.registerAnim(scene, `${p}-fall`, fallSpecs.map((s) => s.key), 10, -1);
    this.registerAnim(scene, `${p}-land`, landSpecs.map((s) => s.key), 16, 0);
    this.registerAnim(scene, `${p}-dodge`, dodgeSpecs.map((s) => s.key), 16, 0);
    this.registerAnim(scene, `${p}-attack-ground`, attackGroundSpecs.map((s) => s.key), 18, 0);
    this.registerAnim(scene, `${p}-attack-air`, attackAirSpecs.map((s) => s.key), 18, 0);
    this.registerAnim(scene, `${p}-cast`, castSpecs.map((s) => s.key), 16, 0);
    this.registerAnim(scene, `${p}-hurt`, hurtSpecs.map((s) => s.key), 12, 0);
    this.registerAnim(scene, `${p}-death`, deathSpecs.map((s) => s.key), 8, 0);
    this.registerAnim(scene, `${p}-victory`, victorySpecs.map((s) => s.key), 8, 0);
  }
}
