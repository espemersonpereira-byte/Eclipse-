/**
 * @module Art/GothicHeroRenderer
 * True 2x-Supersampled HD (256x256) Illustrated 2D Dark-Fantasy Hero Sprite Generator.
 * Renders all 3 playable protagonists with refined anatomical proportions, layered gothic
 * garments & drapery folds, multi-lock flowing hair with luminous sheen, rim lighting,
 * character-unique weapons with runic detail, and fluid weapon motion smears:
 * - Kaelen Vane (Guardião do Eclipse — Runic Greatsword, Midnight Coat & Plated Surcoat)
 * - Sylvara Noctis (Caçadora da Lua Sangrenta — Articulated Silver Chain-Whip & Crimson Corset)
 * - Vaelen Thorne (Feiticeiro do Véu Abissal — Levitating Open Grimoire & Astral Aristocrat Robes)
 */

import Phaser from 'phaser';

export type HeroArtId = 'kaelen' | 'sylvara' | 'vaelen';

interface HeroPoseSpec {
  key: string;
  hero: HeroArtId;
  hipY: number;
  torsoLean: number;
  headTilt: number;
  backThighAngle: number;
  backShinAngle: number;
  frontThighAngle: number;
  frontShinAngle: number;
  backArmAngle: number;
  frontArmAngle: number;
  frontForearmAngle: number;
  capeSweep: number;
  capeLift: number;
  hairWind: number;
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
  castGlow?: number;
  victoryGlow?: number;
  airBurstGlow?: number;
  damageFlash?: boolean;
  collapseProgress?: number;
}

interface HeroPalette {
  ink: string;
  rimLight: string;
  skinBase: string;
  skinShadow: string;
  skinLight: string;
  hairDark: string;
  hairMid: string;
  hairHighlight: string;
  eyeGlow: string;
  capeOuter: string;
  capeOuterDeep: string;
  capeInner: string;
  capeHighlight: string;
  scarf: string;
  scarfShadow: string;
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
    ink: '#07050c',
    rimLight: 'rgba(186, 230, 253, 0.55)',
    skinBase: '#f3d5c0',
    skinShadow: '#be9179',
    skinLight: '#fff3e8',
    hairDark: '#78350f',
    hairMid: '#d97706',
    hairHighlight: '#fef08a',
    eyeGlow: '#38bdf8',
    capeOuter: '#102d47',
    capeOuterDeep: '#071321',
    capeInner: '#881322',
    capeHighlight: '#1e5b88',
    scarf: '#b91c1c',
    scarfShadow: '#690f17',
    armorDark: '#0f172a',
    armorMid: '#243447',
    armorLight: '#64748b',
    trimGold: '#d4a33b',
    trimBright: '#fef08a',
    clothAccent: '#1b3656',
    bladeCore: '#e2e8f0',
    bladeGlow: '#ef4444',
  },
  sylvara: {
    ink: '#08050c',
    rimLight: 'rgba(253, 164, 175, 0.5)',
    skinBase: '#f7ddd2',
    skinShadow: '#c5998a',
    skinLight: '#fff5f0',
    hairDark: '#475569',
    hairMid: '#cbd5e1',
    hairHighlight: '#ffffff',
    eyeGlow: '#f43f5e',
    capeOuter: '#4c0519',
    capeOuterDeep: '#22020b',
    capeInner: '#9f1239',
    capeHighlight: '#be123c',
    scarf: '#0284c7',
    scarfShadow: '#075985',
    armorDark: '#120f1c',
    armorMid: '#2d213a',
    armorLight: '#85779c',
    trimGold: '#e2e8f0',
    trimBright: '#ffffff',
    clothAccent: '#7f1231',
    bladeCore: '#f8fafc',
    bladeGlow: '#f59e0b',
  },
  vaelen: {
    ink: '#06050e',
    rimLight: 'rgba(165, 180, 252, 0.6)',
    skinBase: '#e8e5f4',
    skinShadow: '#ada7c9',
    skinLight: '#faf9ff',
    hairDark: '#312e81',
    hairMid: '#6366f1',
    hairHighlight: '#eef2ff',
    eyeGlow: '#38bdf8',
    capeOuter: '#17133c',
    capeOuterDeep: '#09071d',
    capeInner: '#4c1d95',
    capeHighlight: '#4f46e5',
    scarf: '#d97706',
    scarfShadow: '#78350f',
    armorDark: '#0e0c22',
    armorMid: '#231d52',
    armorLight: '#6366f1',
    trimGold: '#eab308',
    trimBright: '#fef08a',
    clothAccent: '#312e81',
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
    // True 2x-Supersampled 256x256 HD Canvas (drawn in crisp 128x128 logical coordinates scaled 2x)
    const canvasTex = scene.textures.createCanvas(spec.key, 256, 256);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, 256, 256);
    ctx.save();
    ctx.scale(2, 2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const pal = HERO_PALETTES[spec.hero];
    const collapse = spec.collapseProgress ?? 0;

    // Subtle localized foot shadow (main dynamic ground shadow is handled live by Player.ts)
    if (collapse > 0.15) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(62 + collapse * 10, 118, 22 + collapse * 16, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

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
    const headY = shoulderY - 13.5;

    // 1. Multi-Layered Pleated Gothic Cape (Behind Character)
    this.drawFlowingCape(
      ctx,
      pal,
      spec.hero,
      shoulderX,
      shoulderY,
      hipX,
      hipY,
      spec.capeSweep,
      spec.capeLift
    );

    // 2. Back Arm (Secondary arm behind torso)
    this.drawArticulatedArm(
      ctx,
      pal,
      spec.hero,
      shoulderX - 3.5,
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

    // 5. Layered Coat Skirt, Armored Tassets & Flowing Waist Sash
    this.drawCoatTassets(ctx, pal, spec.hero, hipX, hipY, spec.capeSweep);

    // 6. Sculpted Torso, Hero-Specific Vestments, Breastplate & Gold Filigree
    this.drawTorsoAndArmor(ctx, pal, spec.hero, hipX, hipY, shoulderX, shoulderY);

    // 7. Aristocratic High Collar & Flowing Neck Scarf
    this.drawScarfAndCollar(ctx, pal, spec.hero, shoulderX, shoulderY, spec.capeSweep, spec.capeLift);

    // 8. Detailed Anime-Gothic Head, Shaded Profile, Expressive Eye & Multi-Lock Flowing Hair
    this.drawHeadAndHair(ctx, pal, spec.hero, headX, headY, spec.headTilt, spec.hairWind);

    // 9. Front Arm, Sculpted Pauldron & Hero Signature Weapon with Motion Arc
    const handPos = this.drawArticulatedArm(
      ctx,
      pal,
      spec.hero,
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

    // 10a. Heroic Stage-Clear Triumph Aura
    if (spec.victoryGlow && spec.victoryGlow > 0) {
      ctx.save();
      const vg = spec.victoryGlow;
      const haloGrad = ctx.createRadialGradient(
        shoulderX,
        shoulderY - 8,
        4,
        shoulderX,
        shoulderY - 8,
        48
      );
      haloGrad.addColorStop(0, `rgba(254, 240, 138, ${0.46 * vg})`);
      haloGrad.addColorStop(0.55, `rgba(212, 163, 59, ${0.24 * vg})`);
      haloGrad.addColorStop(1, 'rgba(212, 163, 59, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(shoulderX, shoulderY - 8, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(254, 240, 138, ${0.75 * vg})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(hipX, 114, 26 + vg * 8, 4.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 10b. Crisp Aerodynamic Air-Push Arc under Boots on Second Jump
    if (spec.airBurstGlow && spec.airBurstGlow > 0) {
      ctx.save();
      ctx.globalAlpha = spec.airBurstGlow * 0.72;
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(
        hipX,
        hipY + 36,
        18 + (1 - spec.airBurstGlow) * 8,
        4.8,
        0,
        0.12 * Math.PI,
        0.88 * Math.PI
      );
      ctx.stroke();

      ctx.globalAlpha = spec.airBurstGlow * 0.48;
      ctx.strokeStyle = pal.eyeGlow;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(
        hipX,
        hipY + 41,
        13 + (1 - spec.airBurstGlow) * 6,
        3.2,
        0,
        0.15 * Math.PI,
        0.85 * Math.PI
      );
      ctx.stroke();
      ctx.restore();
    }

    // 11. Subtle Crimson Damage Flash Rim
    if (spec.damageFlash) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(239, 68, 68, 0.36)';
      ctx.fillRect(0, 0, 128, 128);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
    canvasTex.refresh();
  }

  private static drawFlowingCape(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    hero: HeroArtId,
    sx: number,
    sy: number,
    hx: number,
    hy: number,
    sweep: number,
    lift: number
  ): void {
    const lengthBonus = hero === 'vaelen' ? 6 : hero === 'kaelen' ? 3 : 0;
    const tipX = hx - 25 - sweep * 2.25;
    const tipY = hy + 34 + lengthBonus - lift * 1.85;
    const midX = hx - 14 - sweep * 1.4;
    const midY = hy + 16 - lift;

    ctx.save();

    // Inner velvet lining (deep crimson / violet gradient)
    const innerGrad = ctx.createLinearGradient(sx, sy, tipX + 10, tipY + 4);
    innerGrad.addColorStop(0, pal.capeInner);
    innerGrad.addColorStop(1, '#1a050c');
    ctx.beginPath();
    ctx.moveTo(sx - 4, sy);
    ctx.quadraticCurveTo(midX + 6, midY, tipX + 12, tipY + 4);
    ctx.lineTo(hx + 3, hy + 26 - lift * 0.55);
    ctx.closePath();
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Main outer cape silhouette with swallowtail split hem
    const outerGrad = ctx.createLinearGradient(sx, sy - 4, tipX, tipY);
    outerGrad.addColorStop(0, pal.capeHighlight);
    outerGrad.addColorStop(0.38, pal.capeOuter);
    outerGrad.addColorStop(1, pal.capeOuterDeep);

    ctx.beginPath();
    ctx.moveTo(sx - 5.5, sy - 2);
    ctx.quadraticCurveTo(midX - 7, midY - 4, tipX - 2, tipY - 1);
    ctx.quadraticCurveTo(tipX + 6, tipY - 5, tipX + 10, tipY + 1);
    ctx.quadraticCurveTo(tipX + 14, tipY - 2, tipX + 18, tipY + 5);
    ctx.quadraticCurveTo(midX + 3, midY + 4, sx + 2, sy + 6);
    ctx.closePath();
    ctx.fillStyle = outerGrad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Sculpted drapery shadow pleats along the cape cloth
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx - 3, sy + 3);
    ctx.quadraticCurveTo(midX - 1, midY + 1, tipX + 7, tipY - 1);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(sx - 1, sy + 5);
    ctx.quadraticCurveTo(midX + 3, midY + 3, tipX + 14, tipY + 3);
    ctx.stroke();

    // Crisp moonlight rim-highlight along top wind edge of cape
    ctx.strokeStyle = pal.rimLight;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(sx - 5, sy - 1);
    ctx.quadraticCurveTo(midX - 6, midY - 3, tipX + 1, tipY - 1);
    ctx.stroke();

    // Ornate double-line golden embroidered hem filigree
    ctx.strokeStyle = pal.trimGold;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tipX + 1, tipY - 2.5);
    ctx.quadraticCurveTo(tipX + 10, tipY - 5.5, tipX + 16.5, tipY + 2.5);
    ctx.stroke();

    ctx.strokeStyle = pal.trimBright;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(tipX + 3, tipY - 4.5);
    ctx.quadraticCurveTo(tipX + 10, tipY - 7, tipX + 15.5, tipY);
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
    // Sculpted Tapered Thigh (fitted dark trousers + armored cuisse)
    const thighGrad = ctx.createLinearGradient(hipX - 4, hipY, kneeX + 4, kneeY);
    thighGrad.addColorStop(0, isBack ? pal.armorDark : pal.armorMid);
    thighGrad.addColorStop(0.55, isBack ? '#090d16' : pal.armorDark);
    thighGrad.addColorStop(1, '#070910');

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 10.6;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.stroke();

    ctx.strokeStyle = thighGrad;
    ctx.lineWidth = 7.4;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.stroke();

    // Specular thigh edge on front leg
    if (!isBack) {
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(hipX + 1.5, hipY + 1);
      ctx.lineTo(kneeX + 1.5, kneeY - 2);
      ctx.stroke();
    }

    // Tall Armored Gothic Greave Boot
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 9.4;
    ctx.beginPath();
    ctx.moveTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY);
    ctx.stroke();

    const bootGrad = ctx.createLinearGradient(kneeX - 3, kneeY, ankleX + 4, ankleY);
    bootGrad.addColorStop(0, isBack ? pal.armorDark : pal.armorLight);
    bootGrad.addColorStop(0.48, isBack ? '#0a0e17' : pal.armorMid);
    bootGrad.addColorStop(1, pal.armorDark);
    ctx.strokeStyle = bootGrad;
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.moveTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY);
    ctx.stroke();

    // Shin Armor Straps & Gold Trim Buckles
    const midShinX = (kneeX + ankleX) * 0.5;
    const midShinY = (kneeY + ankleY) * 0.5;
    if (!isBack) {
      ctx.strokeStyle = pal.trimGold;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(midShinX - 3, midShinY - 1);
      ctx.lineTo(midShinX + 3.2, midShinY + 0.5);
      ctx.stroke();
    }

    // Pointed Armored Knee-Cop (Poleyn)
    ctx.fillStyle = isBack ? pal.armorMid : pal.armorLight;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(kneeX - 3, kneeY - 3.5);
    ctx.lineTo(kneeX + 5.2, kneeY - 1);
    ctx.lineTo(kneeX + 3.6, kneeY + 4);
    ctx.lineTo(kneeX - 3.2, kneeY + 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isBack) {
      ctx.fillStyle = pal.trimGold;
      ctx.fillRect(kneeX, kneeY - 1.5, 2.8, 2.6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(kneeX + 0.6, kneeY - 1.2, 1.1, 1.1);
    }

    // Pointed Sabaton Gothic Boot Foot with Metallic Heel & Toe Cap
    ctx.fillStyle = isBack ? '#0b0f1a' : pal.armorMid;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(ankleX - 4, ankleY - 2.2);
    ctx.lineTo(ankleX + 10.5, ankleY + 0.8);
    ctx.lineTo(ankleX + 9.2, ankleY + 4);
    ctx.lineTo(ankleX - 5, ankleY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Boot cuff & metallic buckle
    ctx.fillStyle = pal.trimGold;
    ctx.fillRect(ankleX - 1.5, ankleY - 3, 5, 2);
    if (!isBack) {
      ctx.fillStyle = pal.armorLight;
      ctx.beginPath();
      ctx.moveTo(ankleX + 4, ankleY - 0.5);
      ctx.lineTo(ankleX + 9.5, ankleY + 1);
      ctx.lineTo(ankleX + 8.5, ankleY + 2.6);
      ctx.lineTo(ankleX + 4, ankleY + 1.8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private static drawCoatTassets(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    hero: HeroArtId,
    hx: number,
    hy: number,
    sweep: number
  ): void {
    ctx.save();
    const tailLen = hero === 'vaelen' ? 24 : 20;
    const grad = ctx.createLinearGradient(hx, hy, hx - 12 - sweep, hy + tailLen);
    grad.addColorStop(0, pal.clothAccent);
    grad.addColorStop(0.65, pal.armorDark);
    grad.addColorStop(1, '#06050b');

    // Primary gothic longcoat skirt
    ctx.beginPath();
    ctx.moveTo(hx - 8.5, hy - 2);
    ctx.lineTo(hx + 8.5, hy - 2);
    ctx.quadraticCurveTo(hx + 11.5, hy + 10, hx + 6.5, hy + tailLen - 2);
    ctx.lineTo(hx + 1, hy + tailLen - 5);
    ctx.lineTo(hx - 4.5 - sweep * 0.72, hy + tailLen);
    ctx.quadraticCurveTo(hx - 12.5 - sweep * 0.92, hy + 11, hx - 8.5, hy - 2);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.7;
    ctx.stroke();

    // Cloth fold lines & gold embroidered lower border
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(hx - 1, hy + 1);
    ctx.lineTo(hx - 3 - sweep * 0.35, hy + tailLen - 3);
    ctx.stroke();

    ctx.strokeStyle = pal.trimGold;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hx - 4.5 - sweep * 0.65, hy + tailLen - 1.8);
    ctx.lineTo(hx + 5.5, hy + tailLen - 3.6);
    ctx.stroke();

    // Flowing Waist Sash Ribbon (gives strong dynamic silhouette)
    ctx.fillStyle = pal.scarf;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(hx - 6, hy + 1);
    ctx.quadraticCurveTo(hx - 14 - sweep * 0.55, hy + 8, hx - 16 - sweep * 0.85, hy + 16);
    ctx.lineTo(hx - 11 - sweep * 0.7, hy + 17.5);
    ctx.quadraticCurveTo(hx - 9 - sweep * 0.4, hy + 9, hx - 2, hy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  private static drawTorsoAndArmor(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    hero: HeroArtId,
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

    // Hero-tailored anatomical torso silhouette (wider shoulders for Kaelen, sleek waist for Sylvara)
    const shoulderHalf = hero === 'sylvara' ? 8.5 : 10.5;
    const waistHalf = hero === 'sylvara' ? 5.6 : 7.0;

    ctx.beginPath();
    ctx.moveTo(sx - shoulderHalf, sy);
    ctx.lineTo(sx + shoulderHalf, sy);
    ctx.lineTo(hx + waistHalf, hy + 2);
    ctx.lineTo(hx - waistHalf, hy + 2);
    ctx.closePath();
    ctx.fillStyle = chestGrad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    if (hero === 'kaelen') {
      // Kaelen: Sculpted Obsidian-Steel Breastplate, Twin Heraldic Lapels & Silver Gorget
      ctx.fillStyle = pal.clothAccent;
      ctx.beginPath();
      ctx.moveTo(sx - 7, sy + 1);
      ctx.lineTo(sx + 1, sy + 15);
      ctx.lineTo(sx + 8, sy + 1);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = pal.trimGold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx - 7, sy + 1.5);
      ctx.lineTo(sx + 1, sy + 15);
      ctx.lineTo(sx + 8, sy + 1.5);
      ctx.stroke();

      // Abdominal segmented armor plates
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(hx - 4.5, hy - 8);
      ctx.lineTo(hx + 5.5, hy - 8);
      ctx.moveTo(hx - 4, hy - 5);
      ctx.lineTo(hx + 5, hy - 5);
      ctx.stroke();
    } else if (hero === 'sylvara') {
      // Sylvara: Burgundy Laced Gothic Corset + Silver Throwing-Dagger Bandolier
      ctx.fillStyle = pal.clothAccent;
      ctx.beginPath();
      ctx.moveTo(sx - 6.5, sy + 3);
      ctx.lineTo(sx + 7, sy + 3);
      ctx.lineTo(hx + 5.2, hy);
      ctx.lineTo(hx - 5.2, hy);
      ctx.closePath();
      ctx.fill();

      // Cross-lacing gold/silver stitches
      ctx.strokeStyle = pal.trimBright;
      ctx.lineWidth = 0.9;
      for (let i = 0; i < 3; i++) {
        const ly = sy + 6 + i * 5;
        ctx.beginPath();
        ctx.moveTo(sx - 2, ly);
        ctx.lineTo(sx + 3, ly + 3);
        ctx.moveTo(sx + 3, ly);
        ctx.lineTo(sx - 2, ly + 3);
        ctx.stroke();
      }

      // Diagonal leather bandolier across chest with silver hilt tips
      ctx.strokeStyle = '#1f1629';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx - 7, sy + 2);
      ctx.lineTo(hx + 6, hy - 2);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(sx - 2, sy + 7, 2.5, 4);
      ctx.fillRect(sx + 1.5, sy + 11, 2.5, 4);
    } else {
      // Vaelen: Aristocratic Indigo-Gold Runic Vestments & Layered Chest Mantle
      ctx.fillStyle = pal.clothAccent;
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy + 1);
      ctx.lineTo(sx + 6, sy + 1);
      ctx.lineTo(hx + 4, hy);
      ctx.lineTo(hx - 4, hy);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = pal.trimGold;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx - 5, sy + 2);
      ctx.lineTo(hx - 3, hy - 1);
      ctx.moveTo(sx + 5, sy + 2);
      ctx.lineTo(hx + 3, hy - 1);
      ctx.moveTo(sx, sy + 3);
      ctx.lineTo(hx, hy - 2);
      ctx.stroke();

      // Glowing astral diamond sigil on chest
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(sx + 1, sy + 5);
      ctx.lineTo(sx + 4, sy + 9);
      ctx.lineTo(sx + 1, sy + 13);
      ctx.lineTo(sx - 2, sy + 9);
      ctx.closePath();
      ctx.fill();
    }

    // Specular chest rim highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(sx + shoulderHalf - 2.5, sy + 1.5);
    ctx.lineTo(hx + waistHalf - 1.5, hy - 3);
    ctx.stroke();

    // Central Eclipse Brooch Clasp at sternum
    ctx.fillStyle = pal.trimGold;
    ctx.beginPath();
    ctx.arc(sx + 1, sy + 6, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.bladeGlow;
    ctx.beginPath();
    ctx.arc(sx + 1, sy + 6, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted Leather & Gilded Waist Belt + Ornate Buckle
    ctx.fillStyle = pal.armorDark;
    ctx.fillRect(hx - waistHalf - 1, hy - 3.2, (waistHalf + 1) * 2, 6);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(hx - waistHalf - 1, hy - 3.2, (waistHalf + 1) * 2, 6);

    ctx.fillStyle = pal.trimGold;
    ctx.fillRect(hx - 2.2, hy - 3.8, 6.2, 7.2);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.0;
    ctx.strokeRect(hx - 2.2, hy - 3.8, 6.2, 7.2);
    ctx.fillStyle = pal.trimBright;
    ctx.fillRect(hx - 0.2, hy - 1.8, 2.6, 3.2);
    ctx.restore();
  }

  private static drawScarfAndCollar(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    hero: HeroArtId,
    sx: number,
    sy: number,
    sweep: number,
    lift: number
  ): void {
    ctx.save();
    // Dual-layer streaming scarf tail with shadow underside
    ctx.beginPath();
    ctx.moveTo(sx - 4, sy - 1);
    ctx.quadraticCurveTo(
      sx - 18 - sweep,
      sy - 6 - lift * 0.7,
      sx - 30 - sweep * 1.45,
      sy + 4 - lift
    );
    ctx.lineTo(sx - 23 - sweep * 1.2, sy + 9.5 - lift * 0.8);
    ctx.quadraticCurveTo(sx - 12 - sweep * 0.6, sy + 2.5, sx + 2, sy + 3);
    ctx.closePath();
    const scarfGrad = ctx.createLinearGradient(sx, sy - 3, sx - 28 - sweep, sy + 8);
    scarfGrad.addColorStop(0, pal.scarf);
    scarfGrad.addColorStop(1, pal.scarfShadow);
    ctx.fillStyle = scarfGrad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // High Gothic Aristocratic Upright Collar (iconic Castlevania silhouette!)
    ctx.fillStyle = pal.armorDark;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sx - 8, sy);
    ctx.lineTo(sx - 11.5, sy - 9.5);
    ctx.lineTo(sx - 3, sy - 6);
    ctx.lineTo(sx + 6, sy - 6.5);
    ctx.lineTo(sx + 8, sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold trim along upright collar
    ctx.strokeStyle = pal.trimGold;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(sx - 11, sy - 9);
    ctx.lineTo(sx - 3, sy - 5.8);
    ctx.lineTo(sx + 6, sy - 6.2);
    ctx.stroke();

    // Front wrapped scarf fold
    ctx.fillStyle = hero === 'vaelen' ? pal.clothAccent : pal.scarf;
    ctx.beginPath();
    ctx.ellipse(sx + 1, sy - 0.8, 8.8, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.5;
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

    // Sculpted Neck with Cast Shadow
    ctx.fillStyle = pal.skinShadow;
    ctx.fillRect(-3, 5, 6, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(-3, 5, 6, 2.5);

    // Back Hair Volume — Multi-lock flowing gothic mane
    const hairGrad = ctx.createLinearGradient(-15, -13, 10, 16);
    hairGrad.addColorStop(0, pal.hairHighlight);
    hairGrad.addColorStop(0.42, pal.hairMid);
    hairGrad.addColorStop(1, pal.hairDark);

    const backLockLen = hero === 'sylvara' ? 28 : hero === 'vaelen' ? 23 : 19;

    // Deep shadow hair under-layer
    ctx.fillStyle = pal.hairDark;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -7);
    ctx.quadraticCurveTo(-18 - hairWind * 1.1, -1, -21 - hairWind * 1.45, backLockLen * 0.78);
    ctx.lineTo(-12 - hairWind * 0.8, backLockLen * 0.58);
    ctx.quadraticCurveTo(-14 - hairWind, 12, -9 - hairWind * 0.9, backLockLen * 0.96);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Primary luminous trailing hair locks
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.quadraticCurveTo(-15 - hairWind, -4, -18 - hairWind * 1.3, backLockLen * 0.62);
    ctx.lineTo(-10 - hairWind * 0.7, backLockLen * 0.42);
    ctx.quadraticCurveTo(-12 - hairWind * 0.9, 9, -7 - hairWind * 0.8, backLockLen * 0.82);
    ctx.lineTo(-1, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted Anime-Gothic Face Profile (Forehead, Nose Bridge, Lips, Jawline)
    const skinGrad = ctx.createLinearGradient(-6, -8, 9, 8);
    skinGrad.addColorStop(0, pal.skinLight);
    skinGrad.addColorStop(0.6, pal.skinBase);
    skinGrad.addColorStop(1, pal.skinShadow);

    ctx.beginPath();
    ctx.moveTo(-6, -7);
    ctx.quadraticCurveTo(6.2, -9.2, 8.6, -2.2);
    ctx.lineTo(9.8, 1.3); // sharp nose bridge
    ctx.lineTo(8.3, 2.7);
    ctx.lineTo(8.6, 4.1); // subtle upper lip contour
    ctx.lineTo(6.7, 7.3); // noble chin
    ctx.lineTo(-1.8, 7.6);
    ctx.quadraticCurveTo(-7, 5, -6, -7);
    ctx.closePath();
    ctx.fillStyle = skinGrad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.65;
    ctx.stroke();

    // Cheek & Jaw subtle shading
    ctx.fillStyle = 'rgba(130, 82, 72, 0.22)';
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(6, 5.5);
    ctx.lineTo(5.8, 7.0);
    ctx.lineTo(-2, 7.2);
    ctx.closePath();
    ctx.fill();

    // Expressive Detailed Eye (Sclera, Upper Lash, Luminous Iris, Specular Catchlight)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(5.4, -0.5, 2.5, 1.3, -0.08, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.eyeGlow;
    ctx.beginPath();
    ctx.arc(5.8, -0.5, 1.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#09070e';
    ctx.beginPath();
    ctx.arc(6.0, -0.5, 0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(5.3, -0.9, 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Sharp upper eyelid lash
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(2.4, -1.4);
    ctx.quadraticCurveTo(5.4, -2.5, 7.9, -1.7);
    ctx.stroke();

    // Expressive Determined Brow
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(2.1, -3.5);
    ctx.lineTo(7.8, -4.3);
    ctx.stroke();

    // Sculpted Crown Hair & Sweeping Front Bangs
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(-9.5, 1.5);
    ctx.quadraticCurveTo(-13.5, -8.5, -4, -12.5);
    ctx.lineTo(1.2, -15.4);
    ctx.lineTo(3.4, -10.8);
    ctx.lineTo(11, -11.8);
    ctx.quadraticCurveTo(10.5, -4.2, 7.8, -1.4);
    ctx.lineTo(5.2, -5.6);
    ctx.lineTo(1.5, -1.2);
    ctx.lineTo(-1.8, -5.2);
    ctx.lineTo(-4.8, 2.4);
    ctx.lineTo(-6.5, -2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Multi-strand Hair Sheen Ribbons
    ctx.strokeStyle = pal.hairHighlight;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-6, -8.6);
    ctx.quadraticCurveTo(1, -11.4, 6.8, -8.6);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-4, -9.8);
    ctx.quadraticCurveTo(1.5, -12.1, 5.5, -9.8);
    ctx.stroke();

    // Hero-Unique Headgear Accent (Vaelen: Golden Astral Circlet; Sylvara: Crimson Ribbon)
    if (hero === 'vaelen') {
      ctx.strokeStyle = pal.trimGold;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-4, -7.2);
      ctx.quadraticCurveTo(3, -8.4, 8.2, -5.6);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(6.6, -6.5, 1.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (hero === 'sylvara') {
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.ellipse(-6.5, -5.5, 3.2, 1.7, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }

    ctx.restore();
  }

  private static drawArticulatedArm(
    ctx: CanvasRenderingContext2D,
    pal: HeroPalette,
    hero: HeroArtId,
    sx: number,
    sy: number,
    upperDeg: number,
    forearmDeg: number,
    isBack: boolean
  ): { x: number; y: number } {
    const upperLen = 14;
    const foreLen = 14.5;
    const uRad = (upperDeg * Math.PI) / 180;
    const fRad = (forearmDeg * Math.PI) / 180;

    const elbowX = sx + Math.sin(uRad) * upperLen;
    const elbowY = sy + Math.cos(uRad) * upperLen;
    const handX = elbowX + Math.sin(fRad) * foreLen;
    const handY = elbowY + Math.cos(fRad) * foreLen;

    ctx.save();
    // Upper arm sleeve
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 8.0;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(elbowX, elbowY);
    ctx.stroke();

    ctx.strokeStyle = isBack ? pal.armorDark : pal.armorMid;
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(elbowX, elbowY);
    ctx.stroke();

    // Armored Forearm Vambrace with gold cuff ring
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 7.6;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    const vambraceGrad = ctx.createLinearGradient(elbowX, elbowY, handX, handY);
    vambraceGrad.addColorStop(0, isBack ? pal.armorDark : pal.armorMid);
    vambraceGrad.addColorStop(1, isBack ? pal.armorDark : pal.armorLight);
    ctx.strokeStyle = vambraceGrad;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Articulated Armored Gauntlet Hand
    ctx.fillStyle = isBack ? pal.armorDark : pal.armorLight;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(handX, handY, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!isBack) {
      ctx.fillStyle = pal.trimGold;
      ctx.beginPath();
      ctx.arc(handX, handY, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered Gothic Shoulder Pauldron (Double-tiered with gold filigree & specular rim)
    if (!isBack) {
      const pGrad = ctx.createLinearGradient(sx - 8, sy - 7, sx + 8, sy + 7);
      pGrad.addColorStop(0, pal.armorLight);
      pGrad.addColorStop(0.5, pal.armorMid);
      pGrad.addColorStop(1, pal.armorDark);

      ctx.fillStyle = pGrad;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(sx - 8.5, sy + 2.5);
      ctx.quadraticCurveTo(sx - 5.5, sy - 8.5, sx + 4.5, sy - 6.5);
      ctx.quadraticCurveTo(sx + 10.5, sy - 2, sx + 7.5, sy + 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Secondary laminated pauldron plate
      ctx.strokeStyle = pal.trimGold;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx - 6.8, sy + 1.4);
      ctx.quadraticCurveTo(sx + 0.5, sy - 4.2, sx + 6.6, sy + 2.4);
      ctx.stroke();

      // Top metallic specular highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(sx - 3.5, sy - 5.2);
      ctx.quadraticCurveTo(sx + 1, sy - 6.2, sx + 5.5, sy - 3.4);
      ctx.stroke();

      if (hero === 'vaelen') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(sx + 1, sy - 2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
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
      // Ornate Runic Gothic Greatsword with Built-in Motion Smear on Strikes
      let angle = -0.55;
      if (spec.weaponState === 'carried') angle = -2.35;
      else if (spec.weaponState === 'windup') angle = -2.65;
      else if (spec.weaponState === 'strike') angle = 0.05;
      else if (spec.weaponState === 'follow') angle = 0.65;
      else if (spec.weaponState === 'air_slash') angle = -0.32;
      else if (spec.weaponState === 'cast') angle = -1.45;
      else if (spec.weaponState === 'victory') angle = -1.57;

      ctx.translate(hx, hy);
      ctx.rotate(angle);

      // Dynamic luminous blade swing trail behind blade during active strike frames
      if (spec.weaponState === 'strike' || spec.weaponState === 'air_slash') {
        const smearGrad = ctx.createLinearGradient(12, -26, 46, 0);
        smearGrad.addColorStop(0, 'rgba(220, 38, 38, 0)');
        smearGrad.addColorStop(0.55, 'rgba(239, 68, 68, 0.36)');
        smearGrad.addColorStop(1, 'rgba(254, 240, 138, 0.72)');
        ctx.fillStyle = smearGrad;
        ctx.beginPath();
        ctx.moveTo(8, -3);
        ctx.quadraticCurveTo(32, -26, 52, -3);
        ctx.lineTo(44, 0);
        ctx.closePath();
        ctx.fill();
      }

      // Leather-wrapped grip & jeweled pommel
      ctx.fillStyle = pal.armorDark;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.4;
      ctx.fillRect(-11, -2.1, 13, 4.2);
      ctx.strokeRect(-11, -2.1, 13, 4.2);
      ctx.fillStyle = pal.trimGold;
      ctx.beginPath();
      ctx.arc(-12, 0, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Winged Gothic Crossguard with filigree tips
      ctx.fillStyle = pal.trimGold;
      ctx.beginPath();
      ctx.moveTo(0, -10.5);
      ctx.lineTo(6, -3.4);
      ctx.lineTo(6, 3.4);
      ctx.lineTo(0, 10.5);
      ctx.lineTo(-2.2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crimson Eclipse Gem in Crossguard
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(2.2, 0, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(1.7, -0.6, 0.8, 0, Math.PI * 2);
      ctx.fill();

      // Tapered Two-Tone Damascus Steel Blade with Crimson-Gold Runic Fuller
      const bladeLen =
        spec.weaponState === 'strike' ? 50 : spec.weaponState === 'victory' ? 48 : 44;
      const bladeGrad = ctx.createLinearGradient(4, -5, 4, 5);
      bladeGrad.addColorStop(0, '#ffffff');
      bladeGrad.addColorStop(0.42, pal.bladeCore);
      bladeGrad.addColorStop(0.54, '#94a3b8');
      bladeGrad.addColorStop(1, '#475569');

      ctx.beginPath();
      ctx.moveTo(4, -4.6);
      ctx.lineTo(bladeLen - 9, -3.4);
      ctx.lineTo(bladeLen, 0);
      ctx.lineTo(bladeLen - 9, 3.4);
      ctx.lineTo(4, 4.6);
      ctx.closePath();
      ctx.fillStyle = bladeGrad;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Glowing Runic Fuller Groove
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

      // Blade top razor specular edge
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(6, -3.5);
      ctx.lineTo(bladeLen - 9, -2.5);
      ctx.stroke();

      if (spec.weaponState === 'victory') {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
        ctx.beginPath();
        ctx.arc(bladeLen - 4, 0, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (hero === 'sylvara') {
      // Articulated Barbed Silver-Gold Hunter Chain-Whip
      ctx.translate(hx, hy);
      if (spec.weaponState === 'strike' || spec.weaponState === 'air_slash') {
        // Crackling energy ribbon behind chain-whip
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, -7, 50, 0);
        ctx.stroke();

        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, -7, 50, 0);
        ctx.stroke();

        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, -7, 50, 0);
        ctx.stroke();

        // Articulated silver links along curve
        ctx.fillStyle = '#ffffff';
        for (let t = 0.15; t <= 0.85; t += 0.14) {
          const lx = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * 22 + t * t * 50;
          const ly = 2 * (1 - t) * t * -7;
          ctx.beginPath();
          ctx.arc(lx, ly, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Whip Tip Star Flare
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(50, 0, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(50, 0, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Ornate Whip Handle + Coiled Silver Links
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 4.0;
        ctx.beginPath();
        ctx.arc(5.5, 6.5, 8.5, 0, Math.PI * 1.75);
        ctx.stroke();
        ctx.strokeStyle = '#f1f5f9';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(5.5, 6.5, 8.5, 0, Math.PI * 1.75);
        ctx.stroke();
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.2;
        ctx.fillRect(-2.5, -3.5, 5, 11);
        ctx.strokeRect(-2.5, -3.5, 5, 11);
      }
    } else {
      // Vaelen Thorne — Levitating Open Astral Grimoire + Orbiting Astrolabe & Catalyst Orb
      const orbX =
        spec.weaponState === 'strike' || spec.weaponState === 'cast' ? hx + 15 : sx + 19;
      const orbY = spec.weaponState === 'windup' ? sy - 16 : hy - 8;

      // Ambient astral aura
      const glowGrad = ctx.createRadialGradient(orbX, orbY, 1, orbX, orbY, 16);
      glowGrad.addColorStop(0, '#ffffff');
      glowGrad.addColorStop(0.38, '#38bdf8');
      glowGrad.addColorStop(0.72, 'rgba(139, 92, 246, 0.55)');
      glowGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 16, 0, Math.PI * 2);
      ctx.fill();

      // Open Illuminated Grimoire below the orb
      ctx.save();
      ctx.translate(orbX, orbY + 8);
      ctx.fillStyle = '#3b0764';
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-9, 1);
      ctx.lineTo(0, 4);
      ctx.lineTo(9, 1);
      ctx.lineTo(7, -3);
      ctx.lineTo(0, 0);
      ctx.lineTo(-7, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.moveTo(-7.5, 0);
      ctx.lineTo(0, 2.4);
      ctx.lineTo(7.5, 0);
      ctx.lineTo(6, -2.5);
      ctx.lineTo(0, -0.5);
      ctx.lineTo(-6, -2.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Dual Orbiting Golden Astrolabe Rings
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(orbX, orbY, 11, 4.4, -0.45, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(orbX, orbY, 9, 3.6, 0.55, 0, Math.PI * 2);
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
    const r = 11 + intensity * 6.5;
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 1.4);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.4, pal.eyeGlow);
    grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = pal.trimBright;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Inner sacred hexagram rune diamond
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.75);
    ctx.lineTo(cx + r * 0.75, cy);
    ctx.lineTo(cx, cy + r * 0.75);
    ctx.lineTo(cx - r * 0.75, cy);
    ctx.closePath();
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
        backShinAngle: -10,
        frontThighAngle: 18,
        frontShinAngle: 4,
        backArmAngle: -28,
        frontArmAngle: 48,
        frontForearmAngle: 86,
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
        torsoLean: 0.22,
        headTilt: -0.15,
        backThighAngle: -22,
        backShinAngle: -14,
        frontThighAngle: 24,
        frontShinAngle: 2,
        backArmAngle: -36,
        frontArmAngle: 86,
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
        torsoLean: 0.12,
        headTilt: 0,
        backThighAngle: -14,
        backShinAngle: -8,
        frontThighAngle: 16,
        frontShinAngle: 4,
        backArmAngle: -22,
        frontArmAngle: 42,
        frontForearmAngle: 64,
        capeSweep: 10,
        capeLift: 6,
        hairWind: 8,
        weaponState: 'ready',
        castGlow: 0.35,
      },
    ];

    const hurtSpecs: HeroPoseSpec[] = [
      {
        key: `${p}_hurt_0`,
        hero,
        hipY: 2,
        torsoLean: -0.34,
        headTilt: 0.35,
        backThighAngle: -14,
        backShinAngle: -20,
        frontThighAngle: 24,
        frontShinAngle: 10,
        backArmAngle: -44,
        frontArmAngle: -30,
        frontForearmAngle: -18,
        capeSweep: 14,
        capeLift: 8,
        hairWind: 10,
        weaponState: 'carried',
        damageFlash: true,
      },
      {
        key: `${p}_hurt_1`,
        hero,
        hipY: 3,
        torsoLean: -0.22,
        headTilt: 0.2,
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
