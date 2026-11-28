/**
 * @module Scenes/BootScene
 * High-Resolution 2D Dark-Fantasy Asset & Animation Loader for ECLIPSE — O Reino das Sombras:
 * - Preloads 6 custom-painted 16:9 dark-fantasy region backdrops via static Vite asset imports
 * - Delegates HD 2x-supersampled Protagonist sprites (256x256, 12 animations) to GothicHeroRenderer
 * - Delegates HD Monster Families (128x128) & 5 Unique Major Bosses (192x192) to GothicEnemyRenderer
 * - Generates 2x-supersampled Canvas2D Combat Slashes, Magic Projectiles, Impact Bursts,
 *   Volumetric Lighting Textures, Ornate World Props, Pickups, Architectural Tiles & Hazards
 */

import Phaser from 'phaser';
import { GothicEnemyRenderer } from '../art/GothicEnemyRenderer';
import { GothicHeroRenderer } from '../art/GothicHeroRenderer';
import { GAME_IMAGE_ASSETS } from '../assets/assetManifest';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    // 6 Custom-Painted Castlevania-Grade 2D Dark-Fantasy Region Backdrops (Vite-bundled static URLs)
    this.load.image('bg_region_cursed_forest', GAME_IMAGE_ASSETS.bgRegionCursedForest);
    this.load.image('bg_region_dark_castle', GAME_IMAGE_ASSETS.bgRegionDarkCastle);
    this.load.image('bg_region_catacombs', GAME_IMAGE_ASSETS.bgRegionCatacombs);
    this.load.image('bg_region_dungeons', GAME_IMAGE_ASSETS.bgRegionDungeons);
    this.load.image('bg_region_clockwork_tower', GAME_IMAGE_ASSETS.bgRegionClockworkTower);
    this.load.image('bg_region_throne_halls', GAME_IMAGE_ASSETS.bgRegionThroneHalls);
  }

  public create(): void {
    // 1. Generate 2x-Supersampled HD Protagonist Sprites (256x256, 12 animations each)
    GothicHeroRenderer.generateAllHeroSprites(this);

    // 2. Generate 2x-Supersampled HD Monster Families & 5 Truly Unique Major Bosses (192x192)
    GothicEnemyRenderer.generateAllEnemyAndBossSprites(this);

    // 3. Generate Volumetric Lighting, World Props, 2x Combat VFX, Pickups, Tiles & Hazards
    this.generateVolumetricLightingTextures();
    this.generateSanctuaryTorchAndWorldLifeAnimations();
    this.generateCombatAndSpellEffectAnimations();
    this.generateFieldItemPickups();
    this.generateArchitecturalTilesAndHazards();

    this.scene.start('ValtherionHallScene');
  }

  /**
   * Helper for crisp Canvas2D texture creation with automatic refresh and safe re-entry.
   */
  private createPaintedTexture(
    key: string,
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
  ): void {
    if (this.textures.exists(key)) return;
    const tex = this.textures.createCanvas(key, width, height);
    if (!tex) return;
    const ctx = tex.getContext();
    if (typeof ctx.roundRect !== 'function') {
      (ctx as CanvasRenderingContext2D & { roundRect: typeof ctx.roundRect }).roundRect = function (
        x: number,
        y: number,
        w: number,
        h: number,
        radii?: number | DOMPointInit | Iterable<number | DOMPointInit>
      ) {
        let r = 4;
        if (typeof radii === 'number') {
          r = radii;
        } else if (Array.isArray(radii) && typeof radii[0] === 'number') {
          r = radii[0];
        }
        const cr = Math.max(0, Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5));
        this.moveTo(x + cr, y);
        this.arcTo(x + w, y, x + w, y + h, cr);
        this.arcTo(x + w, y + h, x, y + h, cr);
        this.arcTo(x, y + h, x, y, cr);
        this.arcTo(x, y, x + w, y, cr);
        this.closePath();
      };
    }
    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    draw(ctx, width, height);
    tex.refresh();
  }

  private generateVolumetricLightingTextures(): void {
    // Smooth tintable radial light pool for additive torches, lanterns, altars & spell halos
    this.createPaintedTexture('fx_soft_radial_glow', 128, 128, (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, w * 0.5);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      g.addColorStop(0.22, 'rgba(255, 248, 230, 0.58)');
      g.addColorStop(0.55, 'rgba(255, 232, 190, 0.22)');
      g.addColorStop(0.82, 'rgba(255, 214, 150, 0.06)');
      g.addColorStop(1, 'rgba(255, 214, 150, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });

    // Soft feathered angled cathedral/forest light shaft (tintable & additive)
    this.createPaintedTexture('fx_light_shaft', 160, 320, (ctx, w, h) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(78, 0);
      ctx.lineTo(154, h);
      ctx.lineTo(48, h);
      ctx.closePath();
      ctx.clip();

      const vert = ctx.createLinearGradient(50, 0, 100, h);
      vert.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
      vert.addColorStop(0.35, 'rgba(255, 250, 235, 0.26)');
      vert.addColorStop(0.8, 'rgba(255, 240, 215, 0.09)');
      vert.addColorStop(1, 'rgba(255, 240, 215, 0)');
      ctx.fillStyle = vert;
      ctx.fillRect(0, 0, w, h);

      // Soft central luminous beam streak
      const streak = ctx.createLinearGradient(42, 0, 112, h);
      streak.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
      streak.addColorStop(0.65, 'rgba(255, 255, 255, 0.08)');
      streak.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = streak;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(50, 0);
      ctx.lineTo(102, h);
      ctx.stroke();
      ctx.restore();
    });
  }

  private generateFieldItemPickups(): void {
    const drawGothicFlask = (
      ctx: CanvasRenderingContext2D,
      glowRgba: string,
      liquidDark: string,
      liquidBright: string,
      liquidHighlight: string
    ) => {
      // Ambient aura
      const aura = ctx.createRadialGradient(16, 17, 2, 16, 17, 15);
      aura.addColorStop(0, glowRgba);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 32, 32);

      // Ornate flask silhouette & glass outline
      ctx.fillStyle = '#07050c';
      ctx.beginPath();
      ctx.roundRect(7, 9, 18, 19, 7);
      ctx.fill();
      ctx.fillRect(11.5, 4.5, 9, 6);

      // Gold collar & cork stopper
      const gold = ctx.createLinearGradient(11, 4, 21, 9);
      gold.addColorStop(0, '#fef08a');
      gold.addColorStop(0.55, '#d97706');
      gold.addColorStop(1, '#78350f');
      ctx.fillStyle = gold;
      ctx.fillRect(12.5, 5, 7, 3);
      ctx.fillRect(11, 8, 10, 2.2);

      // Glass interior chamber
      ctx.fillStyle = '#14111d';
      ctx.beginPath();
      ctx.roundRect(9, 10.5, 14, 15.5, 5.5);
      ctx.fill();

      // Rich glowing liquid with vertical shading
      const liq = ctx.createLinearGradient(9, 12, 23, 26);
      liq.addColorStop(0, liquidHighlight);
      liq.addColorStop(0.45, liquidBright);
      liq.addColorStop(1, liquidDark);
      ctx.fillStyle = liq;
      ctx.beginPath();
      ctx.roundRect(10, 13.5, 12, 11.5, 4.2);
      ctx.fill();

      // Liquid meniscus & specular glass reflection
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.beginPath();
      ctx.ellipse(16, 14.2, 4.8, 1.3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath();
      ctx.roundRect(11.4, 14.8, 2.2, 7.2, 1.1);
      ctx.fill();
    };

    this.createPaintedTexture('pickup_blood_potion', 32, 32, (ctx) => {
      drawGothicFlask(ctx, 'rgba(220, 38, 38, 0.42)', '#7f1d1d', '#dc2626', '#fca5a5');
    });

    this.createPaintedTexture('pickup_power_potion', 32, 32, (ctx) => {
      drawGothicFlask(ctx, 'rgba(56, 189, 248, 0.42)', '#0c4a6e', '#0ea5e9', '#bae6fd');
    });

    this.createPaintedTexture('pickup_weapon_relic', 40, 40, (ctx) => {
      const aura = ctx.createRadialGradient(20, 20, 3, 20, 20, 19);
      aura.addColorStop(0, 'rgba(251, 191, 36, 0.48)');
      aura.addColorStop(0.65, 'rgba(220, 38, 38, 0.16)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 40, 40);

      // Gilded halo ring
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(20, 20, 15, 0, Math.PI * 2);
      ctx.stroke();

      // Reliquary crimson pennant behind blade
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.moveTo(20, 7);
      ctx.lineTo(33, 12.5);
      ctx.lineTo(29, 17);
      ctx.lineTo(20, 19);
      ctx.closePath();
      ctx.fill();

      // Silver broadsword blade with bevel
      const blade = ctx.createLinearGradient(17, 6, 23, 28);
      blade.addColorStop(0, '#ffffff');
      blade.addColorStop(0.5, '#cbd5e1');
      blade.addColorStop(1, '#475569');
      ctx.fillStyle = blade;
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(20, 4.5);
      ctx.lineTo(23.5, 11);
      ctx.lineTo(22.5, 25);
      ctx.lineTo(17.5, 25);
      ctx.lineTo(16.5, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ornate crossguard & ruby pommel
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(11.5, 24, 17, 3.2);
      ctx.strokeRect(11.5, 24, 17, 3.2);
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(18.5, 27.2, 3, 6.2);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(20, 34, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  private generateSanctuaryTorchAndWorldLifeAnimations(): void {
    const altarFrames = [
      { key: 'sanctuary_altar_unlit', lit: false, flameH: 0 },
      { key: 'sanctuary_altar_lit_0', lit: true, flameH: 18 },
      { key: 'sanctuary_altar_lit_1', lit: true, flameH: 22 },
      { key: 'sanctuary_altar_lit_2', lit: true, flameH: 16 },
    ];

    for (const v of altarFrames) {
      this.createPaintedTexture(v.key, 56, 64, (ctx) => {
        // Stepped carved stone altar pedestal
        const baseGrad = ctx.createLinearGradient(4, 42, 52, 64);
        baseGrad.addColorStop(0, '#334155');
        baseGrad.addColorStop(0.5, '#1e293b');
        baseGrad.addColorStop(1, '#090b12');
        ctx.fillStyle = baseGrad;
        ctx.strokeStyle = '#050408';
        ctx.lineWidth = 2;
        ctx.fillRect(5, 51, 46, 12);
        ctx.strokeRect(5, 51, 46, 12);
        ctx.fillRect(10, 42, 36, 10);
        ctx.strokeRect(10, 42, 36, 10);

        // Antique gold bevel inlay
        ctx.fillStyle = '#d97706';
        ctx.fillRect(10, 42, 36, 2.2);
        ctx.fillRect(6, 51.5, 44, 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(12, 42.3, 32, 0.9);

        if (v.lit) {
          const glow = ctx.createRadialGradient(28, 30, 2, 28, 30, v.flameH + 6);
          glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          glow.addColorStop(0.32, 'rgba(253, 224, 71, 0.82)');
          glow.addColorStop(0.68, 'rgba(245, 158, 11, 0.42)');
          glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(28, 30, v.flameH + 6, 0, Math.PI * 2);
          ctx.fill();
        }

        // Sacred silver & gold reliquary cross-sword anchored in the altar
        const bladeGrad = ctx.createLinearGradient(25, 10, 31, 42);
        bladeGrad.addColorStop(0, '#ffffff');
        bladeGrad.addColorStop(0.55, '#cbd5e1');
        bladeGrad.addColorStop(1, '#64748b');
        ctx.fillStyle = bladeGrad;
        ctx.strokeStyle = '#050408';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(28, 8);
        ctx.lineTo(31, 14);
        ctx.lineTo(30.5, 42);
        ctx.lineTo(25.5, 42);
        ctx.lineTo(25, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Ornate crossguard + blood ruby center
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(17, 18.5, 22, 3.6);
        ctx.strokeRect(17, 18.5, 22, 3.6);
        ctx.fillStyle = v.lit ? '#ef4444' : '#7f1d1d';
        ctx.beginPath();
        ctx.arc(28, 20.3, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    this.registerAnim(
      'sanctuary-lit-loop',
      ['sanctuary_altar_lit_0', 'sanctuary_altar_lit_1', 'sanctuary_altar_lit_2'],
      7,
      -1
    );

    // 5-Candle Ornate Gothic Wall Candelabra (Canvas2D with brass highlights & teardrop flames)
    const torchKeys: string[] = [];
    for (let i = 0; i < 4; i++) {
      const key = `tile_torch_frame_${i}`;
      torchKeys.push(key);
      this.createPaintedTexture(key, 44, 46, (ctx) => {
        const cx = 22;

        // Warm soft glow behind candles
        const aura = ctx.createRadialGradient(cx, 13, 2, cx, 13, 20);
        aura.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
        aura.addColorStop(0.55, 'rgba(245, 158, 11, 0.16)');
        aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, 44, 34);

        // Curved wrought-brass arms
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#050408';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, 20);
        ctx.lineTo(cx, 42);
        ctx.moveTo(cx - 13, 23);
        ctx.quadraticCurveTo(cx - 7, 30, cx, 28);
        ctx.quadraticCurveTo(cx + 7, 30, cx + 13, 23);
        ctx.stroke();

        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2.1;
        ctx.stroke();

        // Center brass boss
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(cx, 28, 2.8, 0, Math.PI * 2);
        ctx.fill();

        const candleOffsets = [
          { dx: -13, topY: 16 },
          { dx: -6.5, topY: 13 },
          { dx: 0, topY: 10 },
          { dx: 6.5, topY: 13 },
          { dx: 13, topY: 16 },
        ];
        candleOffsets.forEach((c, idx) => {
          const xPos = cx + c.dx;
          // Wax pillar
          ctx.fillStyle = '#07050c';
          ctx.fillRect(xPos - 2.2, c.topY, 4.4, 24 - c.topY);
          const wax = ctx.createLinearGradient(xPos - 1.5, c.topY, xPos + 1.5, 24);
          wax.addColorStop(0, '#fffbeb');
          wax.addColorStop(1, '#d6d3d1');
          ctx.fillStyle = wax;
          ctx.fillRect(xPos - 1.3, c.topY + 0.8, 2.6, 22.8 - c.topY);

          // Brass drip cup
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(xPos - 2.6, 23, 5.2, 1.8);

          // Teardrop flickering flame
          const sway = Math.sin((i + idx * 0.7) * 1.6) * 0.9;
          const hScale = 1 + ((i + idx) % 2 === 0 ? 0.16 : -0.1);
          const fy = c.topY - 2.6;
          ctx.fillStyle = 'rgba(249, 115, 22, 0.92)';
          ctx.beginPath();
          ctx.moveTo(xPos + sway, fy - 4.8 * hScale);
          ctx.quadraticCurveTo(xPos + 2.8, fy, xPos, fy + 2.4);
          ctx.quadraticCurveTo(xPos - 2.8, fy, xPos + sway, fy - 4.8 * hScale);
          ctx.fill();

          ctx.fillStyle = '#fef9c3';
          ctx.beginPath();
          ctx.ellipse(xPos + sway * 0.4, fy - 0.5, 1.1, 2.2 * hScale, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    }
    this.registerAnim('torch-burn', torchKeys, 8, -1);

    // Glowing Golden Grapple Ring
    this.createPaintedTexture('prop_golden_grapple_ring', 40, 40, (ctx) => {
      const glow = ctx.createRadialGradient(20, 20, 3, 20, 20, 19);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
      glow.addColorStop(0.55, 'rgba(245, 158, 11, 0.22)');
      glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 40, 40);

      ctx.strokeStyle = '#050408';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.arc(20, 20, 9.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Cardinal filigree points
      ctx.fillStyle = '#fde047';
      const pts = [
        [20, 3.5, 17, 10, 23, 10],
        [20, 36.5, 17, 30, 23, 30],
        [3.5, 20, 10, 17, 10, 23],
        [36.5, 20, 30, 17, 30, 23],
      ];
      for (const [x1, y1, x2, y2, x3, y3] of pts) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();
        ctx.fill();
      }
    });

    // Carved Stone Bat-Gargoyle Platform Relief
    this.createPaintedTexture('prop_bat_gargoyle_relief', 80, 50, (ctx) => {
      const stone = ctx.createLinearGradient(10, 6, 70, 46);
      stone.addColorStop(0, '#475569');
      stone.addColorStop(0.45, '#1e293b');
      stone.addColorStop(1, '#0b0f19');
      ctx.fillStyle = stone;
      ctx.strokeStyle = '#050408';
      ctx.lineWidth = 2.2;

      // Left & right scalloped bat wings
      ctx.beginPath();
      ctx.moveTo(40, 22);
      ctx.lineTo(5, 6);
      ctx.quadraticCurveTo(10, 26, 18, 43);
      ctx.quadraticCurveTo(28, 34, 40, 32);
      ctx.quadraticCurveTo(52, 34, 62, 43);
      ctx.quadraticCurveTo(70, 26, 75, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wing bevel highlight
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(38, 22);
      ctx.lineTo(9, 10);
      ctx.moveTo(42, 22);
      ctx.lineTo(71, 10);
      ctx.stroke();

      // Gargoyle medallion head
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#050408';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(40, 24, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing amber eyes
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(34.5, 21.5, 3.5, 2);
      ctx.fillRect(42, 21.5, 3.5, 2);
    });

    // Crows
    for (let i = 0; i < 2; i++) {
      this.createPaintedTexture(`crow_perch_${i}`, 24, 24, (ctx) => {
        ctx.fillStyle = '#06050b';
        ctx.beginPath();
        ctx.ellipse(12, 15 + i * 0.7, 5.2, 6.2, -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(14.5, 8.8 + i * 0.7, 3.8, 0, Math.PI * 2);
        ctx.fill();
        // Blue-slate feather sheen
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(11.2, 14.5 + i * 0.7, 3.4, 2.2, 4.2);
        ctx.stroke();
        // Crimson eye & beak
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(16, 8 + i * 0.7, 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(17.5, 7.6 + i * 0.7);
        ctx.lineTo(22.5, 9.8 + i * 0.7);
        ctx.lineTo(17.5, 10.8 + i * 0.7);
        ctx.closePath();
        ctx.fill();
      });

      this.createPaintedTexture(`crow_fly_${i}`, 24, 24, (ctx) => {
        ctx.fillStyle = '#06050b';
        ctx.beginPath();
        ctx.ellipse(12, 13, 6.2, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        if (i === 0) {
          ctx.moveTo(13, 12);
          ctx.quadraticCurveTo(6, 3, 2, 2);
          ctx.lineTo(17, 11);
        } else {
          ctx.moveTo(13, 13);
          ctx.quadraticCurveTo(6, 21, 2, 22);
          ctx.lineTo(17, 14);
        }
        ctx.closePath();
        ctx.fill();
      });
    }
    this.registerAnim('crow-perch', ['crow_perch_0', 'crow_perch_1'], 3, -1);
    this.registerAnim('crow-fly', ['crow_fly_0', 'crow_fly_1'], 12, -1);

    // Ornate Gilded Relic Chests
    this.createPaintedTexture('chest_closed', 40, 32, (ctx) => {
      const wood = ctx.createLinearGradient(4, 8, 4, 30);
      wood.addColorStop(0, '#991b1b');
      wood.addColorStop(0.55, '#641219');
      wood.addColorStop(1, '#2f090e');
      ctx.fillStyle = wood;
      ctx.strokeStyle = '#050408';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(3.5, 8, 33, 22, 4.5);
      ctx.fill();
      ctx.stroke();

      // Embossed gold bands & lockplate
      const gold = ctx.createLinearGradient(4, 10, 36, 28);
      gold.addColorStop(0, '#fef08a');
      gold.addColorStop(0.5, '#f59e0b');
      gold.addColorStop(1, '#92400e');
      ctx.fillStyle = gold;
      ctx.fillRect(4, 10.5, 32, 2.6);
      ctx.fillRect(4, 19.5, 32, 2.4);
      ctx.fillRect(8, 9, 2.4, 20.5);
      ctx.fillRect(29.6, 9, 2.4, 20.5);
      ctx.fillRect(17.5, 16.5, 5, 7.2);
      ctx.fillStyle = '#050408';
      ctx.fillRect(19.2, 18.8, 1.6, 3.2);
    });

    this.createPaintedTexture('chest_open', 40, 32, (ctx) => {
      // Interior treasure shimmer
      const glow = ctx.createRadialGradient(20, 14, 2, 20, 14, 15);
      glow.addColorStop(0, 'rgba(254, 249, 195, 0.92)');
      glow.addColorStop(0.6, 'rgba(251, 191, 36, 0.45)');
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(2, 2, 36, 20);

      // Raised gilded lid
      ctx.fillStyle = '#7f1d1d';
      ctx.strokeStyle = '#050408';
      ctx.lineWidth = 2;
      ctx.fillRect(4, 4, 32, 8);
      ctx.strokeRect(4, 4, 32, 8);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(4, 4, 32, 2.5);

      // Base chest box
      ctx.fillStyle = '#641219';
      ctx.fillRect(4, 14, 32, 16);
      ctx.strokeRect(4, 14, 32, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(4, 14, 32, 2.2);
      ctx.fillRect(8, 14, 2.4, 16);
      ctx.fillRect(29.6, 14, 2.4, 16);
    });
  }

  /**
   * 2x-SUPERSAMPLED HD Combat Slashes, Chain-Whip, Magic Projectiles & Impact Bursts.
   * Dimensions are coordinated 2:1 with Player.ts (~0.52-0.56 scale) and CombatSystem.ts (~0.56-0.68 scale)
   * so every slash, projectile, and hit flash renders razor-sharp on Retina/HiDPI displays.
   */
  private generateCombatAndSpellEffectAnimations(): void {
    // Helper: swept tapered luminous crescent arc (blade smear + hot specular edge)
    const drawSweptCrescent = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      outerR: number,
      innerR: number,
      startDeg: number,
      endDeg: number,
      trailDark: string,
      midColor: string,
      edgeColor: string
    ) => {
      const start = Phaser.Math.DegToRad(startDeg);
      const end = Phaser.Math.DegToRad(endDeg);

      // Feathered motion-blur trailing fan
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, start, end, false);
      ctx.arc(cx - 10, cy, innerR, end, start, true);
      ctx.closePath();

      const bodyGrad = ctx.createRadialGradient(cx - 6, cy, innerR * 0.55, cx, cy, outerR + 4);
      bodyGrad.addColorStop(0, 'rgba(0,0,0,0)');
      bodyGrad.addColorStop(0.45, trailDark);
      bodyGrad.addColorStop(0.82, midColor);
      bodyGrad.addColorStop(1, edgeColor);
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Secondary inner razor ribbon
      ctx.lineCap = 'round';
      ctx.strokeStyle = midColor;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR - 3, start + 0.08, end - 0.08, false);
      ctx.stroke();

      // Incandescent outer blade highlight
      ctx.strokeStyle = edgeColor;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, start + 0.14, end - 0.14, false);
      ctx.stroke();

      // Pure white-hot apex core
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR + 1, start + 0.28, end - 0.28, false);
      ctx.stroke();

      // Tiny trailing speed sparks along arc
      for (let s = 0; s < 5; s++) {
        const a = Phaser.Math.Linear(start + 0.2, end - 0.2, s / 4);
        const r = outerR - 10 - (s % 2) * 8;
        ctx.fillStyle = s % 2 === 0 ? '#ffffff' : edgeColor;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s % 2 === 0 ? 2.2 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // 1. Ground Crescent Slash (128x116 — 2x HD)
    this.createPaintedTexture('slash_crescent_ground', 128, 116, (ctx) => {
      drawSweptCrescent(
        ctx,
        36,
        58,
        74,
        34,
        -72,
        72,
        'rgba(124, 45, 18, 0.62)',
        'rgba(220, 38, 38, 0.92)',
        '#fde047'
      );
    });

    // 2. Aerial Sweeping Crescent Slash (132x124 — 2x HD)
    this.createPaintedTexture('slash_crescent_air', 132, 124, (ctx) => {
      drawSweptCrescent(
        ctx,
        36,
        62,
        78,
        34,
        -78,
        78,
        'rgba(127, 29, 29, 0.66)',
        'rgba(245, 158, 11, 0.95)',
        '#fef08a'
      );
    });

    // 3. Blood Moon Scythe Wide Reaping Arc (140x136 — 2x HD)
    this.createPaintedTexture('slash_scythe_crimson', 140, 136, (ctx) => {
      drawSweptCrescent(
        ctx,
        32,
        68,
        88,
        36,
        -80,
        80,
        'rgba(76, 5, 25, 0.78)',
        'rgba(239, 68, 68, 0.96)',
        '#fecdd3'
      );
    });

    // 4. Blazing Golden Chain-Whip Lash (208x88 — 2x HD)
    this.createPaintedTexture('whip_chain_strike', 208, 88, (ctx) => {
      const cy = 44;

      // Sweeping fire-amber motion wake behind whip
      const wake = ctx.createLinearGradient(6, cy, 176, cy);
      wake.addColorStop(0, 'rgba(180, 83, 9, 0)');
      wake.addColorStop(0.55, 'rgba(245, 158, 11, 0.45)');
      wake.addColorStop(1, 'rgba(254, 240, 138, 0.85)');
      ctx.strokeStyle = wake;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(10, cy + 5);
      ctx.quadraticCurveTo(88, cy - 10, 168, cy);
      ctx.stroke();

      // Interlocking forged gold-iron chain links
      for (let lx = 10; lx < 158; lx += 14) {
        const yOff = Math.sin(lx * 0.045) * 3.5;
        ctx.fillStyle = '#07050c';
        ctx.beginPath();
        ctx.roundRect(lx - 2, cy - 7 + yOff, 14, 14, 5);
        ctx.fill();

        const linkGrad = ctx.createLinearGradient(lx, cy - 6 + yOff, lx, cy + 6 + yOff);
        linkGrad.addColorStop(0, '#fef9c3');
        linkGrad.addColorStop(0.45, '#f59e0b');
        linkGrad.addColorStop(1, '#78350f');
        ctx.strokeStyle = linkGrad;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(lx + 0.5, cy - 4.5 + yOff, 9, 9, 3.5);
        ctx.stroke();
      }

      // Radiant consecrated morningstar tip burst
      const sx = 168;
      const sy = cy;
      const tipGlow = ctx.createRadialGradient(sx, sy, 3, sx, sy, 36);
      tipGlow.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      tipGlow.addColorStop(0.32, 'rgba(253, 224, 71, 0.85)');
      tipGlow.addColorStop(0.7, 'rgba(245, 158, 11, 0.25)');
      tipGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = tipGlow;
      ctx.fillRect(sx - 38, sy - 38, 76, 76);

      ctx.strokeStyle = 'rgba(254, 240, 138, 0.92)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(sx, sy, 22, 0, Math.PI * 2);
      ctx.stroke();

      // 4-point star flare
      ctx.fillStyle = '#fde047';
      const starPts: [number, number, number, number, number, number][] = [
        [sx, sy - 34, sx - 7, sy, sx + 7, sy],
        [sx, sy + 34, sx - 7, sy, sx + 7, sy],
        [sx - 34, sy, sx, sy - 7, sx, sy + 7],
        [sx + 34, sy, sx, sy - 7, sx, sy + 7],
      ];
      for (const [x1, y1, x2, y2, x3, y3] of starPts) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, 8.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. Thrown Silver Dagger Projectile (52x24 — 2x HD)
    this.createPaintedTexture('proj_silver_dagger', 52, 24, (ctx) => {
      // Motion trail
      const trail = ctx.createLinearGradient(0, 12, 30, 12);
      trail.addColorStop(0, 'rgba(226, 232, 240, 0)');
      trail.addColorStop(1, 'rgba(226, 232, 240, 0.55)');
      ctx.fillStyle = trail;
      ctx.fillRect(0, 8, 30, 8);

      // Ornate gold hilt
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 1.6;
      ctx.fillRect(5, 9, 10, 6);
      ctx.strokeRect(5, 9, 10, 6);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(14, 5.5, 3.5, 13);

      // Tapered silver blade
      const blade = ctx.createLinearGradient(16, 6, 48, 18);
      blade.addColorStop(0, '#ffffff');
      blade.addColorStop(0.55, '#e2e8f0');
      blade.addColorStop(1, '#64748b');
      ctx.fillStyle = blade;
      ctx.beginPath();
      ctx.moveTo(17.5, 6.5);
      ctx.lineTo(49, 12);
      ctx.lineTo(17.5, 17.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Center fuller specular
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(19, 12);
      ctx.lineTo(44, 12);
      ctx.stroke();
    });

    // 6. Crimson Wave Projectile (76x96 — 2x HD)
    this.createPaintedTexture('proj_crimson_wave', 76, 96, (ctx) => {
      drawSweptCrescent(
        ctx,
        16,
        48,
        50,
        24,
        -68,
        68,
        'rgba(127, 29, 29, 0.72)',
        'rgba(220, 38, 38, 0.95)',
        '#fde047'
      );
    });

    // 7. Abyssal Orb Projectile (48x48 — 2x HD)
    this.createPaintedTexture('proj_abyssal_orb', 48, 48, (ctx) => {
      const outer = ctx.createRadialGradient(24, 24, 2, 24, 24, 23);
      outer.addColorStop(0, '#ffffff');
      outer.addColorStop(0.28, '#7dd3fc');
      outer.addColorStop(0.6, 'rgba(14, 165, 233, 0.78)');
      outer.addColorStop(0.85, 'rgba(99, 102, 241, 0.32)');
      outer.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = outer;
      ctx.fillRect(0, 0, 48, 48);

      // Arcane orbiting rune ring
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.82)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(24, 24, 14, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(24, 24, 6.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 8. Abyssal Spear Projectile (116x40 — 2x HD)
    this.createPaintedTexture('proj_abyssal_spear', 116, 40, (ctx) => {
      const aura = ctx.createLinearGradient(4, 20, 114, 20);
      aura.addColorStop(0, 'rgba(14, 165, 233, 0)');
      aura.addColorStop(0.45, 'rgba(56, 189, 248, 0.42)');
      aura.addColorStop(0.88, 'rgba(186, 230, 253, 0.75)');
      aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.ellipse(60, 20, 54, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Energy shaft
      const shaft = ctx.createLinearGradient(8, 15, 88, 25);
      shaft.addColorStop(0, 'rgba(2, 132, 199, 0.25)');
      shaft.addColorStop(0.5, '#0284c7');
      shaft.addColorStop(1, '#7dd3fc');
      ctx.fillStyle = shaft;
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 1.8;
      ctx.fillRect(10, 15, 76, 10);
      ctx.strokeRect(10, 15, 76, 10);

      // Spearhead crystal
      const head = ctx.createLinearGradient(78, 6, 112, 34);
      head.addColorStop(0, '#e0f2fe');
      head.addColorStop(0.5, '#38bdf8');
      head.addColorStop(1, '#0369a1');
      ctx.fillStyle = head;
      ctx.beginPath();
      ctx.moveTo(80, 5);
      ctx.lineTo(113, 20);
      ctx.lineTo(80, 35);
      ctx.lineTo(86, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White-hot plasma core line
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(22, 18.5, 78, 3);
    });

    // 9. 4-Frame 2x HD Golden Star Impact Burst (112x112)
    const impactKeys: string[] = [];
    for (let i = 0; i < 4; i++) {
      const key = `impact_burst_${i}`;
      impactKeys.push(key);
      this.createPaintedTexture(key, 112, 112, (ctx) => {
        const c = 56;
        const alpha = Math.max(0.22, 1 - i * 0.22);
        const radius = 16 + i * 11;
        const spikeLen = 48 - i * 6;

        // Soft incandescent flash
        const flash = ctx.createRadialGradient(c, c, 2, c, c, 46 - i * 4);
        flash.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        flash.addColorStop(0.35, `rgba(253, 224, 71, ${alpha * 0.72})`);
        flash.addColorStop(0.75, `rgba(245, 158, 11, ${alpha * 0.25})`);
        flash.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = flash;
        ctx.fillRect(0, 0, 112, 112);

        // Expanding shockwave ring
        ctx.strokeStyle = `rgba(254, 240, 138, ${alpha * 0.9})`;
        ctx.lineWidth = Math.max(1.5, 4.4 - i * 0.9);
        ctx.beginPath();
        ctx.arc(c, c, radius, 0, Math.PI * 2);
        ctx.stroke();

        // 4-point primary razor flare
        ctx.fillStyle = `rgba(251, 191, 36, ${alpha})`;
        const w = Math.max(3, 8 - i * 1.4);
        const flares: [number, number, number, number, number, number][] = [
          [c, c - spikeLen, c - w, c, c + w, c],
          [c, c + spikeLen, c - w, c, c + w, c],
          [c - spikeLen, c, c, c - w, c, c + w],
          [c + spikeLen, c, c, c - w, c, c + w],
        ];
        for (const [x1, y1, x2, y2, x3, y3] of flares) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.closePath();
          ctx.fill();
        }

        // Diagonal crystalline sparks
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.92})`;
        ctx.lineWidth = Math.max(1.2, 2.8 - i * 0.4);
        const d = 24 - i * 3;
        ctx.beginPath();
        ctx.moveTo(c - d, c - d);
        ctx.lineTo(c + d, c + d);
        ctx.moveTo(c + d, c - d);
        ctx.lineTo(c - d, c + d);
        ctx.stroke();

        // Hot core
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(c, c, Math.max(4, 12 - i * 2), 0, Math.PI * 2);
        ctx.fill();
      });
    }
    this.registerAnim('impact-burst', impactKeys, 24, 0);
  }

  private generateArchitecturalTilesAndHazards(): void {
    // Helper for richly shaded 32x32 gothic ashlar floor tiles (keeps exact 32px physics grid!)
    const drawAshlarTile = (
      ctx: CanvasRenderingContext2D,
      stoneTop: string,
      stoneBot: string,
      highlight: string,
      topStripA: string,
      topStripB: string,
      trimLine: string,
      extra?: (c: CanvasRenderingContext2D) => void
    ) => {
      // Deep mortar backdrop
      ctx.fillStyle = '#06050b';
      ctx.fillRect(0, 0, 32, 32);

      const blocks = [
        [1, 7, 14, 11],
        [17, 7, 14, 11],
        [1, 20, 19, 11],
        [22, 20, 9, 11],
      ];
      for (const [bx, by, bw, bh] of blocks) {
        const g = ctx.createLinearGradient(bx, by, bx, by + bh);
        g.addColorStop(0, stoneTop);
        g.addColorStop(1, stoneBot);
        ctx.fillStyle = g;
        ctx.fillRect(bx, by, bw, bh);
        // Top-left carved bevel highlight
        ctx.fillStyle = highlight;
        ctx.fillRect(bx, by, bw, 1.5);
        ctx.fillRect(bx, by, 1.2, bh - 1);
      }

      // Top floor coping / runner strip
      const runner = ctx.createLinearGradient(0, 0, 0, 5.5);
      runner.addColorStop(0, topStripA);
      runner.addColorStop(1, topStripB);
      ctx.fillStyle = runner;
      ctx.fillRect(0, 0, 32, 5);
      ctx.fillStyle = trimLine;
      ctx.fillRect(0, 5, 32, 1.5);

      if (extra) extra(ctx);
    };

    // 1. Dark Castle Slate Stone with Crimson Carpet Runner
    this.createPaintedTexture('tile_stone_floor', 32, 32, (ctx) => {
      drawAshlarTile(
        ctx,
        '#2d4352',
        '#142029',
        'rgba(148, 184, 204, 0.34)',
        '#ef4444',
        '#7f1d1d',
        '#fbbf24'
      );
    });

    // 2. Cursed Forest Mossy Cobblestone
    this.createPaintedTexture('tile_forest_ground', 32, 32, (ctx) => {
      drawAshlarTile(
        ctx,
        '#243835',
        '#111c1b',
        'rgba(110, 168, 148, 0.28)',
        '#4d7c6b',
        '#1d3b31',
        '#14532d',
        (c) => {
          // Subtle hanging moss tufts
          c.fillStyle = '#2f6b57';
          c.fillRect(4, 6, 3, 2);
          c.fillRect(21, 6, 4, 2.5);
        }
      );
    });

    // 3. Sub-masonry Cross Section
    this.createPaintedTexture('tile_sub_masonry', 32, 32, (ctx) => {
      ctx.fillStyle = '#050409';
      ctx.fillRect(0, 0, 32, 32);
      const subs = [
        [1, 1, 13, 13],
        [16, 1, 15, 13],
        [1, 16, 19, 15],
        [22, 16, 9, 15],
      ];
      for (const [x, y, w, h] of subs) {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#161f2c');
        g.addColorStop(1, '#0b1018');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(100, 116, 139, 0.16)';
        ctx.fillRect(x, y, w, 1);
      }
    });

    // 4. Fluted Carved Gothic Column (48x380)
    this.createPaintedTexture('tile_gothic_column', 48, 380, (ctx) => {
      // Column shadow silhouette
      ctx.fillStyle = '#050408';
      ctx.fillRect(6, 0, 36, 380);

      // Cylindrical stone shading with carved fluting
      const colGrad = ctx.createLinearGradient(8, 0, 40, 0);
      colGrad.addColorStop(0, '#101a24');
      colGrad.addColorStop(0.24, '#273c4d');
      colGrad.addColorStop(0.46, '#46687e');
      colGrad.addColorStop(0.72, '#1e303e');
      colGrad.addColorStop(1, '#0c131b');
      ctx.fillStyle = colGrad;
      ctx.fillRect(9, 0, 30, 380);

      // Vertical fluted grooves
      ctx.fillStyle = 'rgba(5, 4, 10, 0.36)';
      ctx.fillRect(14, 20, 2, 340);
      ctx.fillRect(23, 20, 2, 340);
      ctx.fillRect(32, 20, 2, 340);

      // Carved stone mortar seams
      ctx.fillStyle = 'rgba(5, 4, 10, 0.45)';
      for (let my = 48; my < 350; my += 44) {
        ctx.fillRect(9, my, 30, 1.5);
      }

      // Gilded Corinthian capital & stepped base plinth
      const gold = ctx.createLinearGradient(4, 0, 44, 0);
      gold.addColorStop(0, '#78350f');
      gold.addColorStop(0.38, '#fbbf24');
      gold.addColorStop(0.55, '#fef08a');
      gold.addColorStop(1, '#78350f');
      ctx.fillStyle = gold;
      ctx.fillRect(3, 6, 42, 7);
      ctx.fillRect(6, 15, 36, 3.5);
      ctx.fillRect(6, 359, 36, 3.5);
      ctx.fillRect(3, 365, 42, 9);
    });

    // 5. Pointed Crimson Diamond-Lattice Stained Glass Window (96x200)
    this.createPaintedTexture('tile_stained_window', 96, 200, (ctx) => {
      // Heavy carved lancet frame
      ctx.fillStyle = '#050408';
      ctx.beginPath();
      ctx.roundRect(0, 0, 96, 200, [48, 48, 4, 4]);
      ctx.fill();

      // Radiant stained-glass interior gradient
      const glass = ctx.createLinearGradient(48, 8, 48, 192);
      glass.addColorStop(0, '#f87171');
      glass.addColorStop(0.32, '#dc2626');
      glass.addColorStop(0.75, '#7f1d1d');
      glass.addColorStop(1, '#3b0712');
      ctx.fillStyle = glass;
      ctx.beginPath();
      ctx.roundRect(6, 6, 84, 188, [42, 42, 2, 2]);
      ctx.fill();

      // Clip interior for diamond leaded lattice
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(8, 8, 80, 184, [40, 40, 2, 2]);
      ctx.clip();

      // Golden inner glow behind rose medallion
      const roseGlow = ctx.createRadialGradient(48, 46, 3, 48, 46, 34);
      roseGlow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      roseGlow.addColorStop(0.55, 'rgba(245, 158, 11, 0.35)');
      roseGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = roseGlow;
      ctx.fillRect(0, 0, 96, 100);

      // Leaded diamond mullions
      ctx.strokeStyle = 'rgba(7, 5, 12, 0.82)';
      ctx.lineWidth = 2;
      for (let y = 16; y < 196; y += 20) {
        ctx.beginPath();
        ctx.moveTo(8, y);
        ctx.lineTo(88, y + 26);
        ctx.moveTo(88, y);
        ctx.lineTo(8, y + 26);
        ctx.stroke();
      }
      // Vertical stone tracery mullions
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(48, 8);
      ctx.lineTo(48, 194);
      ctx.moveTo(28, 72);
      ctx.lineTo(28, 194);
      ctx.moveTo(68, 72);
      ctx.lineTo(68, 194);
      ctx.stroke();

      // Ornate golden rose medallion at top arch
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(48, 46, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(48, 46, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // 6. Swamp Ground
    this.createPaintedTexture('tile_swamp_ground', 32, 32, (ctx) => {
      drawAshlarTile(
        ctx,
        '#1f3932',
        '#0f1e1a',
        'rgba(52, 211, 153, 0.25)',
        '#34d399',
        '#065f46',
        '#10b981'
      );
    });

    // 7. Catacomb Bone & Obsidian Tile
    this.createPaintedTexture('tile_catacomb_bone', 32, 32, (ctx) => {
      drawAshlarTile(
        ctx,
        '#362c38',
        '#19141b',
        'rgba(214, 211, 209, 0.28)',
        '#e7e5e4',
        '#a8a29e',
        '#10b981'
      );
    });

    // 8. Abyssal Dungeon Riveted Iron Grate Tile
    this.createPaintedTexture('tile_dungeon_iron', 32, 32, (ctx) => {
      ctx.fillStyle = '#050408';
      ctx.fillRect(0, 0, 32, 32);
      const plate = ctx.createLinearGradient(0, 5, 0, 31);
      plate.addColorStop(0, '#334155');
      plate.addColorStop(0.5, '#1e293b');
      plate.addColorStop(1, '#0f172a');
      ctx.fillStyle = plate;
      ctx.fillRect(1, 5, 30, 26);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(2.5, 6.5, 27, 23);

      // Top brushed-steel tread bar
      const tread = ctx.createLinearGradient(0, 0, 0, 4.5);
      tread.addColorStop(0, '#94a3b8');
      tread.addColorStop(1, '#334155');
      ctx.fillStyle = tread;
      ctx.fillRect(0, 0, 32, 4.5);

      // Metallic rivets
      for (const [rx, ry] of [
        [6, 11],
        [26, 11],
        [6, 25],
        [26, 25],
      ]) {
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(rx, ry, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 9. Snow Stone
    this.createPaintedTexture('tile_snow_stone', 32, 32, (ctx) => {
      drawAshlarTile(
        ctx,
        '#2b3d54',
        '#141f2e',
        'rgba(186, 230, 253, 0.35)',
        '#ffffff',
        '#cbd5e1',
        '#38bdf8'
      );
    });

    // 10. Blood Gardens Moss & Rose Stone
    this.createPaintedTexture('tile_garden_moss', 32, 32, (ctx) => {
      drawAshlarTile(
        ctx,
        '#3b2035',
        '#1a0e18',
        'rgba(244, 63, 94, 0.28)',
        '#f43f5e',
        '#881337',
        '#fbbf24'
      );
    });

    // 11. Clockwork Tower Brass & Obsidian Tile
    this.createPaintedTexture('tile_spire_obsidian', 32, 32, (ctx) => {
      drawAshlarTile(
        ctx,
        '#3d291d',
        '#1c120c',
        'rgba(251, 191, 36, 0.28)',
        '#fbbf24',
        '#b45309',
        '#ef4444'
      );
    });

    // 12. Throne Hall Royal Obsidian Marble & Gold Inlay
    this.createPaintedTexture('tile_throne_marble', 32, 32, (ctx) => {
      drawAshlarTile(
        ctx,
        '#2d1b3d',
        '#120a1a',
        'rgba(216, 180, 254, 0.24)',
        '#dc2626',
        '#7f1d1d',
        '#fbbf24',
        (c) => {
          // Subtle golden marble veining
          c.strokeStyle = 'rgba(251, 191, 36, 0.42)';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(4, 12);
          c.lineTo(11, 25);
          c.moveTo(20, 10);
          c.lineTo(28, 22);
          c.stroke();
        }
      );
    });

    // 13. Moving Mechanical Clockwork Platform (128x24)
    this.createPaintedTexture('tile_clockwork_platform', 128, 24, (ctx) => {
      const grad = ctx.createLinearGradient(0, 0, 0, 24);
      grad.addColorStop(0, '#f59e0b');
      grad.addColorStop(0.28, '#92400e');
      grad.addColorStop(0.75, '#451a03');
      grad.addColorStop(1, '#120804');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#050408';
      ctx.lineWidth = 2;
      ctx.fillRect(2, 2, 124, 20);
      ctx.strokeRect(2, 2, 124, 20);

      ctx.fillStyle = '#fde68a';
      for (let rx = 12; rx <= 116; rx += 20) {
        ctx.beginPath();
        ctx.arc(rx, 11, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4, 5);
      ctx.lineTo(124, 5);
      ctx.stroke();
    });

    // 14. Functional Hazard: Gothic Iron Spikes (64x24)
    this.createPaintedTexture('hazard_spikes', 64, 24, (ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 19, 64, 5);
      ctx.strokeStyle = '#050408';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(0, 19, 64, 5);

      for (let i = 0; i < 4; i++) {
        const bx = 2 + i * 16;
        const grad = ctx.createLinearGradient(bx, 2, bx + 12, 20);
        grad.addColorStop(0, '#f8fafc');
        grad.addColorStop(0.45, '#64748b');
        grad.addColorStop(1, '#1e293b');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx + 6, 1);
        ctx.lineTo(bx + 12, 20);
        ctx.lineTo(bx, 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(bx + 6, 1);
        ctx.lineTo(bx + 8.5, 8);
        ctx.lineTo(bx + 3.5, 8);
        ctx.closePath();
        ctx.fill();
      }
    });

    // 15. Functional Hazard: Cursed Blood-Briar Thorns (64x24)
    this.createPaintedTexture('hazard_thorns', 64, 24, (ctx) => {
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(2, 21);
      ctx.quadraticCurveTo(18, 6, 32, 18);
      ctx.quadraticCurveTo(46, 5, 62, 20);
      ctx.stroke();

      ctx.strokeStyle = '#4c0519';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      const thornXs = [10, 22, 36, 48, 56];
      for (const tx of thornXs) {
        ctx.fillStyle = '#e11d48';
        ctx.strokeStyle = '#07050c';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(tx, 2);
        ctx.lineTo(tx + 4, 15);
        ctx.lineTo(tx - 4, 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    });

    // 16. Functional Hazard: Abyssal Molten Lava / Soul-Fire Pool (64x20)
    this.createPaintedTexture('hazard_lava', 64, 20, (ctx) => {
      const grad = ctx.createLinearGradient(0, 0, 0, 20);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.25, '#f97316');
      grad.addColorStop(0.65, '#dc2626');
      grad.addColorStop(1, '#450a0a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 4, 64, 16);

      ctx.fillStyle = '#fef08a';
      for (let wx = 4; wx < 60; wx += 14) {
        ctx.beginPath();
        ctx.ellipse(wx + 4, 6, 5, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  private registerAnim(key: string, textureKeys: string[], frameRate: number, repeat: number): void {
    if (this.anims.exists(key)) return;
    this.anims.create({
      key,
      frames: textureKeys.map((k) => ({ key: k })),
      frameRate,
      repeat,
    });
  }
}
