/**
 * @module Scenes/BootScene
 * High-Resolution 2D Dark-Fantasy Asset & Animation Loader for ECLIPSE — O Reino das Sombras:
 * - Preloads 6 custom-painted 16:9 dark-fantasy region backdrops:
 *   Floresta Amaldiçoada, Castelo Sombrio, Catacumbas Subterrâneas,
 *   Masmorras Abissais, Torre do Relógio, and Salões do Trono
 * - Delegates HD 2x-supersampled Protagonist sprites (128x128, 12 animations) to GothicHeroRenderer
 * - Delegates HD Monster Families (128x128) & 5 Unique Major Bosses (192x192) to GothicEnemyRenderer
 * - Generates HD Gothic Architectural Tiles, Functional Hazards (Spikes, Thorns, Lava),
 *   Clockwork Moving Platforms, Combat Slashes/Spells, Pickups, and World Props
 */

import Phaser from 'phaser';
import { GothicEnemyRenderer } from '../art/GothicEnemyRenderer';
import { GothicHeroRenderer } from '../art/GothicHeroRenderer';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    // 6 Brand-New Custom-Painted Castlevania-Grade 2D Dark-Fantasy Region Backdrops
    this.load.image(
      'bg_region_cursed_forest',
      '/src/assets/images/bg_region_cursed_forest_1795827672392.jpg'
    );
    this.load.image(
      'bg_region_dark_castle',
      '/src/assets/images/bg_region_dark_castle_1795827673273.jpg'
    );
    this.load.image(
      'bg_region_catacombs',
      '/src/assets/images/bg_region_catacombs_1795827673209.jpg'
    );
    this.load.image(
      'bg_region_dungeons',
      '/src/assets/images/bg_region_dungeons_1795827676632.jpg'
    );
    this.load.image(
      'bg_region_clockwork_tower',
      '/src/assets/images/bg_region_clockwork_tower_1795827674632.jpg'
    );
    this.load.image(
      'bg_region_throne_halls',
      '/src/assets/images/bg_region_throne_halls_1795827676575.jpg'
    );
  }

  public create(): void {
    // 1. Generate 2x-Supersampled HD Protagonist Sprites (128x128, 12 animations each)
    GothicHeroRenderer.generateAllHeroSprites(this);

    // 2. Generate 2x-Supersampled HD Monster Families & 5 Truly Unique Major Bosses (192x192)
    GothicEnemyRenderer.generateAllEnemyAndBossSprites(this);

    // 3. Generate World Props, Combat VFX, Pickups, Architectural Tiles & Hazards
    this.generateSanctuaryTorchAndWorldLifeAnimations();
    this.generateCombatAndSpellEffectAnimations();
    this.generateFieldItemPickups();
    this.generateArchitecturalTilesAndHazards();

    this.scene.start('ValtherionHallScene');
  }

  private generateFieldItemPickups(): void {
    if (!this.textures.exists('pickup_blood_potion')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xdc2626, 0.28);
      g.fillCircle(16, 16, 14);
      g.fillStyle(0x050408, 1);
      g.fillRoundedRect(8, 9, 16, 18, 6);
      g.fillStyle(0xfbbf24, 1);
      g.fillRect(12, 4, 8, 5);
      g.fillStyle(0x991b1b, 1);
      g.fillRoundedRect(10, 11, 12, 14, 4);
      g.fillStyle(0xef4444, 1);
      g.fillRoundedRect(11, 13, 10, 11, 3);
      g.fillStyle(0xffffff, 0.9);
      g.fillRect(12, 14, 2, 5);
      g.generateTexture('pickup_blood_potion', 32, 32);
      g.destroy();
    }

    if (!this.textures.exists('pickup_power_potion')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x38bdf8, 0.28);
      g.fillCircle(16, 16, 14);
      g.fillStyle(0x050408, 1);
      g.fillRoundedRect(8, 9, 16, 18, 6);
      g.fillStyle(0xfbbf24, 1);
      g.fillRect(12, 4, 8, 5);
      g.fillStyle(0x0284c7, 1);
      g.fillRoundedRect(10, 11, 12, 14, 4);
      g.fillStyle(0x38bdf8, 1);
      g.fillRoundedRect(11, 13, 10, 11, 3);
      g.fillStyle(0xffffff, 0.9);
      g.fillRect(12, 14, 2, 5);
      g.generateTexture('pickup_power_potion', 32, 32);
      g.destroy();
    }

    if (!this.textures.exists('pickup_weapon_relic')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xfbbf24, 0.28);
      g.fillCircle(20, 20, 18);
      g.lineStyle(2, 0xfbbf24, 0.95);
      g.strokeCircle(20, 20, 15);
      g.fillStyle(0x050408, 1);
      g.fillRect(17, 6, 6, 24);
      g.fillStyle(0xffffff, 1);
      g.fillRect(18, 7, 4, 22);
      g.fillStyle(0xef4444, 1);
      g.fillTriangle(20, 7, 33, 13, 20, 17);
      g.fillStyle(0xfbbf24, 1);
      g.fillRect(12, 23, 16, 3);
      g.generateTexture('pickup_weapon_relic', 40, 40);
      g.destroy();
    }
  }

  private generateSanctuaryTorchAndWorldLifeAnimations(): void {
    const altarFrames = [
      { key: 'sanctuary_altar_unlit', lit: false, flameH: 0 },
      { key: 'sanctuary_altar_lit_0', lit: true, flameH: 18 },
      { key: 'sanctuary_altar_lit_1', lit: true, flameH: 22 },
      { key: 'sanctuary_altar_lit_2', lit: true, flameH: 16 },
    ];

    for (const v of altarFrames) {
      if (this.textures.exists(v.key)) continue;
      const g = this.make.graphics({ x: 0, y: 0 });

      g.fillStyle(0x050408, 1);
      g.fillRect(5, 51, 46, 13);
      g.fillStyle(0x1e293b, 1);
      g.fillRect(6, 52, 44, 11);
      g.fillStyle(0x334155, 1);
      g.fillRect(10, 42, 36, 10);
      g.fillStyle(0xfbbf24, 1);
      g.fillRect(10, 42, 36, 2);
      g.fillRect(6, 52, 44, 2);

      if (v.lit) {
        g.fillStyle(0xf59e0b, 0.55);
        g.fillCircle(28, 30, v.flameH);
        g.fillStyle(0xfbbf24, 0.85);
        g.fillCircle(28, 30, v.flameH * 0.65);
        g.fillStyle(0xffffff, 0.95);
        g.fillCircle(28, 30, v.flameH * 0.35);
      }

      g.fillStyle(0x050408, 1);
      g.fillRect(25, 11, 6, 32);
      g.fillStyle(0xe2e8f0, 1);
      g.fillRect(26, 12, 4, 30);
      g.fillStyle(0xfbbf24, 1);
      g.fillRect(18, 19, 20, 3);
      g.fillStyle(0xdc2626, 1);
      g.fillRect(26, 19, 4, 3);

      g.generateTexture(v.key, 56, 64);
      g.destroy();
    }

    this.registerAnim(
      'sanctuary-lit-loop',
      ['sanctuary_altar_lit_0', 'sanctuary_altar_lit_1', 'sanctuary_altar_lit_2'],
      7,
      -1
    );

    // 5-Candle Ornate Gothic Wall Candelabra
    const torchKeys: string[] = [];
    for (let i = 0; i < 4; i++) {
      const key = `tile_torch_frame_${i}`;
      torchKeys.push(key);
      if (this.textures.exists(key)) continue;

      const g = this.make.graphics({ x: 0, y: 0 });
      const cx = 22;

      g.lineStyle(2.5, 0x050408, 1);
      g.strokeLineShape(new Phaser.Geom.Line(cx, 22, cx, 42));
      g.strokeLineShape(new Phaser.Geom.Line(cx - 12, 26, cx + 12, 26));
      g.lineStyle(1.8, 0xc89d45, 1);
      g.strokeLineShape(new Phaser.Geom.Line(cx, 22, cx, 41));
      g.strokeLineShape(new Phaser.Geom.Line(cx - 12, 26, cx + 12, 26));
      g.fillStyle(0xfbbf24, 1);
      g.fillCircle(cx, 28, 3);

      const candleOffsets = [
        { dx: -12, topY: 16 },
        { dx: -6, topY: 13 },
        { dx: 0, topY: 10 },
        { dx: 6, topY: 13 },
        { dx: 12, topY: 16 },
      ];
      candleOffsets.forEach((c, idx) => {
        const xPos = cx + c.dx;
        g.fillStyle(0x050408, 1);
        g.fillRect(xPos - 2, c.topY, 4, 26 - c.topY);
        g.fillStyle(0xf8fafc, 1);
        g.fillRect(xPos - 1, c.topY + 1, 2, 25 - c.topY);

        const flickerY = (i + idx) % 2 === 0 ? -1 : 1;
        g.fillStyle(0xf59e0b, 0.95);
        g.fillEllipse(xPos, c.topY - 3 + flickerY, 4, 6);
        g.fillStyle(0xfef08a, 1);
        g.fillEllipse(xPos, c.topY - 3 + flickerY, 2, 3.5);
      });

      g.generateTexture(key, 44, 46);
      g.destroy();
    }
    this.registerAnim('torch-burn', torchKeys, 8, -1);

    // Glowing Golden Grapple Ring
    if (!this.textures.exists('prop_golden_grapple_ring')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xfbbf24, 0.24);
      g.fillCircle(20, 20, 17);
      g.lineStyle(3.5, 0x050408, 1);
      g.strokeCircle(20, 20, 9);
      g.lineStyle(2.2, 0xfef08a, 1);
      g.strokeCircle(20, 20, 9);
      g.fillStyle(0xfef08a, 1);
      g.fillTriangle(20, 4, 17, 10, 23, 10);
      g.fillTriangle(20, 36, 17, 30, 23, 30);
      g.fillTriangle(4, 20, 10, 17, 10, 23);
      g.fillTriangle(36, 20, 30, 17, 30, 23);
      g.generateTexture('prop_golden_grapple_ring', 40, 40);
      g.destroy();
    }

    // Carved Stone Bat-Gargoyle Platform Relief
    if (!this.textures.exists('prop_bat_gargoyle_relief')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillTriangle(40, 24, 4, 6, 18, 44);
      g.fillTriangle(40, 24, 76, 6, 62, 44);
      g.fillStyle(0x1e293b, 1);
      g.fillTriangle(40, 24, 8, 9, 20, 41);
      g.fillTriangle(40, 24, 72, 9, 60, 41);
      g.fillStyle(0x0f172a, 1);
      g.fillCircle(40, 24, 12);
      g.lineStyle(2, 0x050408, 1);
      g.strokeCircle(40, 24, 12);
      g.fillStyle(0xfbbf24, 0.85);
      g.fillRect(35, 21, 3, 2);
      g.fillRect(42, 21, 3, 2);
      g.generateTexture('prop_bat_gargoyle_relief', 80, 50);
      g.destroy();
    }

    // Crows
    for (let i = 0; i < 2; i++) {
      const perchKey = `crow_perch_${i}`;
      if (!this.textures.exists(perchKey)) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(0x050408, 1);
        g.fillEllipse(12, 15 + i, 10, 12);
        g.fillCircle(14, 9 + i, 4);
        g.fillStyle(0xef4444, 1);
        g.fillCircle(16, 8 + i, 1.2);
        g.fillStyle(0x64748b, 1);
        g.fillTriangle(17, 8 + i, 22, 10 + i, 17, 11 + i);
        g.generateTexture(perchKey, 24, 24);
        g.destroy();
      }

      const flyKey = `crow_fly_${i}`;
      if (!this.textures.exists(flyKey)) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(0x050408, 1);
        g.fillEllipse(12, 13, 12, 6);
        if (i === 0) {
          g.fillTriangle(12, 12, 2, 2, 16, 11);
        } else {
          g.fillTriangle(12, 13, 2, 22, 16, 14);
        }
        g.generateTexture(flyKey, 24, 24);
        g.destroy();
      }
    }
    this.registerAnim('crow-perch', ['crow_perch_0', 'crow_perch_1'], 3, -1);
    this.registerAnim('crow-fly', ['crow_fly_0', 'crow_fly_1'], 12, -1);

    // Secret Relic Chests
    if (!this.textures.exists('chest_closed')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRoundedRect(3, 8, 34, 24, 4);
      g.fillStyle(0x7f1d1d, 1);
      g.fillRoundedRect(5, 10, 30, 20, 3);
      g.fillStyle(0xfbbf24, 1);
      g.fillRect(4, 10, 32, 3);
      g.fillRect(4, 20, 32, 2);
      g.fillRect(18, 17, 4, 7);
      g.generateTexture('chest_closed', 40, 32);
      g.destroy();
    }
    if (!this.textures.exists('chest_open')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(3, 13, 34, 19);
      g.fillStyle(0x7f1d1d, 1);
      g.fillRect(5, 14, 30, 17);
      g.fillStyle(0xfbbf24, 1);
      g.fillRect(4, 4, 32, 6);
      g.fillStyle(0xfef08a, 0.9);
      g.fillRect(8, 11, 24, 5);
      g.generateTexture('chest_open', 40, 32);
      g.destroy();
    }
  }

  private generateCombatAndSpellEffectAnimations(): void {
    // 1. Ground Crescent Slash
    if (!this.textures.exists('slash_crescent_ground')) {
      const sg = this.make.graphics({ x: 0, y: 0 });
      sg.fillStyle(0x451a03, 0.88);
      sg.beginPath();
      sg.arc(18, 28, 34, Phaser.Math.DegToRad(-68), Phaser.Math.DegToRad(68), false);
      sg.lineTo(18, 28);
      sg.closePath();
      sg.fillPath();

      sg.lineStyle(6, 0x991b1b, 0.95);
      sg.beginPath();
      sg.arc(18, 28, 33, Phaser.Math.DegToRad(-65), Phaser.Math.DegToRad(65), false);
      sg.strokePath();

      sg.lineStyle(3.5, 0xfbbf24, 1);
      sg.beginPath();
      sg.arc(18, 28, 35, Phaser.Math.DegToRad(-62), Phaser.Math.DegToRad(62), false);
      sg.strokePath();

      sg.lineStyle(1.8, 0xffffff, 1);
      sg.beginPath();
      sg.arc(18, 28, 36, Phaser.Math.DegToRad(-50), Phaser.Math.DegToRad(50), false);
      sg.strokePath();

      sg.generateTexture('slash_crescent_ground', 60, 56);
      sg.destroy();
    }

    // 2. Aerial Sweeping Crescent Slash
    if (!this.textures.exists('slash_crescent_air')) {
      const ag = this.make.graphics({ x: 0, y: 0 });
      ag.fillStyle(0x7f1d1d, 0.85);
      ag.beginPath();
      ag.arc(18, 30, 36, Phaser.Math.DegToRad(-75), Phaser.Math.DegToRad(75), false);
      ag.lineTo(18, 30);
      ag.closePath();
      ag.fillPath();

      ag.lineStyle(5, 0xf59e0b, 1);
      ag.beginPath();
      ag.arc(18, 30, 35, Phaser.Math.DegToRad(-72), Phaser.Math.DegToRad(72), false);
      ag.strokePath();

      ag.lineStyle(2.2, 0xffffff, 1);
      ag.beginPath();
      ag.arc(18, 30, 37, Phaser.Math.DegToRad(-60), Phaser.Math.DegToRad(60), false);
      ag.strokePath();

      ag.generateTexture('slash_crescent_air', 62, 60);
      ag.destroy();
    }

    // 3. Blood Moon Scythe Wide Reaping Arc
    if (!this.textures.exists('slash_scythe_crimson')) {
      const sc = this.make.graphics({ x: 0, y: 0 });
      sc.fillStyle(0x450a0a, 0.88);
      sc.beginPath();
      sc.arc(16, 32, 42, Phaser.Math.DegToRad(-75), Phaser.Math.DegToRad(75), false);
      sc.lineTo(16, 32);
      sc.closePath();
      sc.fillPath();

      sc.lineStyle(5, 0xef4444, 1);
      sc.beginPath();
      sc.arc(16, 32, 40, Phaser.Math.DegToRad(-72), Phaser.Math.DegToRad(72), false);
      sc.strokePath();

      sc.lineStyle(2.5, 0xfef08a, 1);
      sc.beginPath();
      sc.arc(16, 32, 42, Phaser.Math.DegToRad(-65), Phaser.Math.DegToRad(65), false);
      sc.strokePath();

      sc.generateTexture('slash_scythe_crimson', 64, 64);
      sc.destroy();
    }

    // 4. Blazing Golden Chain-Whip Lash
    if (!this.textures.exists('whip_chain_strike')) {
      const wg = this.make.graphics({ x: 0, y: 0 });
      wg.lineStyle(5, 0x78350f, 0.78);
      wg.beginPath();
      wg.arc(46, 22, 42, Phaser.Math.DegToRad(165), Phaser.Math.DegToRad(245), false);
      wg.strokePath();

      for (let lx = 4; lx < 78; lx += 8) {
        wg.fillStyle(0x050408, 1);
        wg.fillRect(lx - 1, 18, 8, 8);
        wg.fillStyle(0xf59e0b, 1);
        wg.fillRect(lx, 19, 6, 6);
        wg.fillStyle(0xfef08a, 1);
        wg.fillRect(lx + 1, 20, 4, 3);
      }

      const sx = 82;
      const sy = 22;
      wg.lineStyle(1.8, 0xfef08a, 0.9);
      wg.strokeCircle(sx, sy, 12);
      wg.fillStyle(0xfbbf24, 1);
      wg.fillTriangle(sx, sy - 18, sx - 4, sy, sx + 4, sy);
      wg.fillTriangle(sx, sy + 18, sx - 4, sy, sx + 4, sy);
      wg.fillTriangle(sx - 18, sy, sx, sy - 4, sx, sy + 4);
      wg.fillTriangle(sx + 18, sy, sx, sy - 4, sx, sy + 4);
      wg.fillStyle(0xffffff, 1);
      wg.fillCircle(sx, sy, 5);

      wg.generateTexture('whip_chain_strike', 104, 44);
      wg.destroy();
    }

    // 5. Thrown Silver Dagger Projectile
    if (!this.textures.exists('proj_silver_dagger')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(1, 3, 22, 6);
      g.fillStyle(0xfbbf24, 1);
      g.fillRect(2, 4, 5, 4);
      g.fillStyle(0xffffff, 1);
      g.fillTriangle(7, 3, 24, 6, 7, 9);
      g.generateTexture('proj_silver_dagger', 26, 12);
      g.destroy();
    }

    // 6. Crimson Wave Projectile
    if (!this.textures.exists('proj_crimson_wave')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.lineStyle(6, 0x991b1b, 0.95);
      g.beginPath();
      g.arc(10, 24, 20, Phaser.Math.DegToRad(-65), Phaser.Math.DegToRad(65), false);
      g.strokePath();
      g.lineStyle(3, 0xfbbf24, 1);
      g.beginPath();
      g.arc(10, 24, 22, Phaser.Math.DegToRad(-60), Phaser.Math.DegToRad(60), false);
      g.strokePath();
      g.generateTexture('proj_crimson_wave', 38, 48);
      g.destroy();
    }

    // 7. Abyssal Orb Projectile
    if (!this.textures.exists('proj_abyssal_orb')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x0284c7, 0.45);
      g.fillCircle(12, 12, 11);
      g.fillStyle(0x38bdf8, 0.95);
      g.fillCircle(12, 12, 7);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(12, 12, 3.5);
      g.generateTexture('proj_abyssal_orb', 24, 24);
      g.destroy();
    }

    // 8. Abyssal Spear Projectile
    if (!this.textures.exists('proj_abyssal_spear')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(2, 5, 44, 10);
      g.fillStyle(0x0284c7, 1);
      g.fillRect(6, 7, 38, 6);
      g.fillStyle(0x38bdf8, 1);
      g.fillTriangle(42, 2, 56, 10, 42, 18);
      g.fillStyle(0xffffff, 1);
      g.fillRect(14, 9, 34, 2);
      g.generateTexture('proj_abyssal_spear', 58, 20);
      g.destroy();
    }

    // 9. 4-Frame 4-Point Golden Star Impact Burst
    const impactKeys: string[] = [];
    for (let i = 0; i < 4; i++) {
      const key = `impact_burst_${i}`;
      impactKeys.push(key);
      if (this.textures.exists(key)) continue;

      const g = this.make.graphics({ x: 0, y: 0 });
      const c = 28;
      const radius = 8 + i * 5;
      const spikeLen = 24 - i * 3;

      g.lineStyle(2.5 - i * 0.4, 0xfef08a, 1 - i * 0.2);
      g.strokeCircle(c, c, radius);

      g.fillStyle(0xfbbf24, 1 - i * 0.18);
      g.fillTriangle(c, c - spikeLen, c - 4, c, c + 4, c);
      g.fillTriangle(c, c + spikeLen, c - 4, c, c + 4, c);
      g.fillTriangle(c - spikeLen, c, c, c - 4, c, c + 4);
      g.fillTriangle(c + spikeLen, c, c, c - 4, c, c + 4);

      g.lineStyle(1.5, 0xffffff, 0.9 - i * 0.2);
      g.strokeLineShape(new Phaser.Geom.Line(c - 12, c - 12, c + 12, c + 12));
      g.strokeLineShape(new Phaser.Geom.Line(c + 12, c - 12, c - 12, c + 12));

      g.fillStyle(0xffffff, 1 - i * 0.2);
      g.fillCircle(c, c, Math.max(2, 6 - i));

      g.generateTexture(key, 56, 56);
      g.destroy();
    }
    this.registerAnim('impact-burst', impactKeys, 24, 0);
  }

  private generateArchitecturalTilesAndHazards(): void {
    // 1. Dark Castle Slate Stone with Crimson Carpet Runner
    if (!this.textures.exists('tile_stone_floor')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x1e2f38, 1);
      g.fillRect(2, 7, 13, 11);
      g.fillRect(17, 7, 13, 11);
      g.fillRect(2, 20, 18, 10);
      g.fillRect(22, 20, 8, 10);
      g.fillStyle(0x385361, 1);
      g.fillRect(3, 8, 11, 3);
      g.fillRect(18, 8, 11, 3);
      g.fillStyle(0x991b1b, 1);
      g.fillRect(0, 0, 32, 5);
      g.fillStyle(0xdc2626, 1);
      g.fillRect(0, 1, 32, 2);
      g.fillStyle(0xfbbf24, 0.9);
      g.fillRect(0, 5, 32, 1.5);
      g.generateTexture('tile_stone_floor', 32, 32);
      g.destroy();
    }

    // 2. Cursed Forest Mossy Cobblestone
    if (!this.textures.exists('tile_forest_ground')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x1a2826, 1);
      g.fillRect(2, 6, 13, 11);
      g.fillRect(17, 6, 13, 11);
      g.fillRect(2, 19, 17, 11);
      g.fillRect(21, 19, 9, 11);
      g.fillStyle(0x28453a, 1);
      g.fillRect(0, 1, 32, 4);
      g.fillStyle(0x4d7c6b, 1);
      g.fillRect(3, 2, 11, 2);
      g.fillRect(18, 2, 11, 2);
      g.generateTexture('tile_forest_ground', 32, 32);
      g.destroy();
    }

    // 3. Sub-masonry Cross Section
    if (!this.textures.exists('tile_sub_masonry')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x0f1722, 0.78);
      g.fillRect(2, 2, 12, 12);
      g.fillRect(16, 2, 14, 12);
      g.fillRect(2, 16, 18, 14);
      g.generateTexture('tile_sub_masonry', 32, 32);
      g.destroy();
    }

    // 4. Gothic Column
    if (!this.textures.exists('tile_gothic_column')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(6, 0, 36, 380);
      g.fillStyle(0x182833, 1);
      g.fillRect(9, 0, 30, 380);
      g.fillStyle(0x28404f, 1);
      g.fillRect(14, 0, 20, 380);
      g.fillStyle(0x3b5b6e, 1);
      g.fillRect(19, 0, 10, 380);
      g.fillStyle(0xfbbf24, 0.75);
      g.fillRect(4, 8, 40, 6);
      g.fillRect(6, 16, 36, 3);
      g.fillRect(6, 360, 36, 3);
      g.fillRect(4, 366, 40, 8);
      g.generateTexture('tile_gothic_column', 48, 380);
      g.destroy();
    }

    // 5. Pointed Crimson Diamond-Lattice Stained Glass Window
    if (!this.textures.exists('tile_stained_window')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRoundedRect(0, 0, 96, 200, 46);
      g.fillStyle(0x991b1b, 0.92);
      g.fillRoundedRect(6, 6, 84, 188, 42);
      g.fillStyle(0xef4444, 0.85);
      g.fillRoundedRect(12, 14, 72, 172, 36);
      g.lineStyle(2, 0x050408, 0.85);
      for (let y = 20; y < 185; y += 22) {
        g.strokeLineShape(new Phaser.Geom.Line(12, y, 84, y + 24));
        g.strokeLineShape(new Phaser.Geom.Line(84, y, 12, y + 24));
      }
      g.strokeLineShape(new Phaser.Geom.Line(48, 10, 48, 190));
      g.fillStyle(0xfbbf24, 0.8);
      g.fillCircle(48, 44, 16);
      g.fillStyle(0x050408, 1);
      g.fillCircle(48, 44, 6);
      g.generateTexture('tile_stained_window', 96, 200);
      g.destroy();
    }

    // 6. Swamp Ground
    if (!this.textures.exists('tile_swamp_ground')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x162923, 1);
      g.fillRect(2, 6, 13, 11);
      g.fillRect(17, 6, 13, 11);
      g.fillRect(3, 19, 16, 11);
      g.fillStyle(0x10b981, 0.85);
      g.fillRect(0, 0, 32, 4);
      g.generateTexture('tile_swamp_ground', 32, 32);
      g.destroy();
    }

    // 7. Catacomb Bone & Obsidian Tile
    if (!this.textures.exists('tile_catacomb_bone')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x282129, 1);
      g.fillRect(2, 6, 12, 11);
      g.fillRect(16, 6, 14, 11);
      g.fillRect(2, 19, 18, 11);
      g.fillStyle(0xd6d3d1, 0.9);
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0x10b981, 0.72);
      g.fillRect(0, 4, 32, 1.5);
      g.generateTexture('tile_catacomb_bone', 32, 32);
      g.destroy();
    }

    // 8. Abyssal Dungeon Riveted Iron Grate Tile
    if (!this.textures.exists('tile_dungeon_iron')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x1e2530, 1);
      g.fillRect(1, 5, 30, 26);
      g.lineStyle(1.5, 0x334155, 1);
      g.strokeRect(2, 6, 28, 24);
      g.fillStyle(0x475569, 1);
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0x94a3b8, 1);
      g.fillCircle(6, 12, 1.8);
      g.fillCircle(26, 12, 1.8);
      g.fillCircle(6, 24, 1.8);
      g.fillCircle(26, 24, 1.8);
      g.generateTexture('tile_dungeon_iron', 32, 32);
      g.destroy();
    }

    // 9. Snow Stone
    if (!this.textures.exists('tile_snow_stone')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x1e293b, 1);
      g.fillRect(2, 6, 13, 10);
      g.fillRect(17, 6, 13, 10);
      g.fillRect(2, 18, 17, 12);
      g.fillStyle(0xf8fafc, 0.95);
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0x38bdf8, 0.75);
      g.fillRect(0, 4, 32, 1.5);
      g.generateTexture('tile_snow_stone', 32, 32);
      g.destroy();
    }

    // 10. Blood Gardens Moss & Rose Stone
    if (!this.textures.exists('tile_garden_moss')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x291826, 1);
      g.fillRect(2, 6, 13, 11);
      g.fillRect(17, 6, 13, 11);
      g.fillStyle(0xe11d48, 0.95);
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0xfbbf24, 0.8);
      g.fillRect(0, 4, 32, 1.5);
      g.generateTexture('tile_garden_moss', 32, 32);
      g.destroy();
    }

    // 11. Clockwork Tower Brass & Obsidian Tile
    if (!this.textures.exists('tile_spire_obsidian')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x050408, 1);
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x2b1e16, 1);
      g.fillRect(2, 6, 13, 11);
      g.fillRect(17, 6, 13, 11);
      g.fillStyle(0xf59e0b, 0.95);
      g.fillRect(0, 0, 32, 3);
      g.fillStyle(0xef4444, 0.85);
      g.fillRect(0, 3, 32, 2);
      g.generateTexture('tile_spire_obsidian', 32, 32);
      g.destroy();
    }

    // 12. Throne Hall Royal Obsidian Marble & Gold Inlay
    if (!this.textures.exists('tile_throne_marble')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x06040b, 1);
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x1f142b, 1);
      g.fillRect(1, 6, 14, 24);
      g.fillRect(17, 6, 14, 24);
      g.fillStyle(0xb91c1c, 1);
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0xfbbf24, 1);
      g.fillRect(0, 4, 32, 2);
      g.lineStyle(1, 0xfbbf24, 0.45);
      g.strokeLineShape(new Phaser.Geom.Line(4, 14, 12, 24));
      g.strokeLineShape(new Phaser.Geom.Line(20, 12, 28, 22));
      g.generateTexture('tile_throne_marble', 32, 32);
      g.destroy();
    }

    // 13. Moving Mechanical Clockwork Platform (128x24)
    if (!this.textures.exists('tile_clockwork_platform')) {
      const tex = this.textures.createCanvas('tile_clockwork_platform', 128, 24);
      if (tex) {
        const ctx = tex.getContext();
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

        // Ornamental brass gear teeth along underside & rivets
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
        tex.refresh();
      }
    }

    // 14. Functional Hazard: Gothic Iron Spikes (64x24)
    if (!this.textures.exists('hazard_spikes')) {
      const tex = this.textures.createCanvas('hazard_spikes', 64, 24);
      if (tex) {
        const ctx = tex.getContext();
        // Base iron plate
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 19, 64, 5);
        ctx.strokeStyle = '#050408';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(0, 19, 64, 5);

        // 4 razor gothic spears with metallic specular & crimson tips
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

          // Crimson tip warning accent
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(bx + 6, 1);
          ctx.lineTo(bx + 8.5, 8);
          ctx.lineTo(bx + 3.5, 8);
          ctx.closePath();
          ctx.fill();
        }
        tex.refresh();
      }
    }

    // 15. Functional Hazard: Cursed Blood-Briar Thorns (64x24)
    if (!this.textures.exists('hazard_thorns')) {
      const tex = this.textures.createCanvas('hazard_thorns', 64, 24);
      if (tex) {
        const ctx = tex.getContext();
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

        // Sharp crimson thorns poking upwards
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
        tex.refresh();
      }
    }

    // 16. Functional Hazard: Abyssal Molten Lava / Soul-Fire Pool (64x20)
    if (!this.textures.exists('hazard_lava')) {
      const tex = this.textures.createCanvas('hazard_lava', 64, 20);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createLinearGradient(0, 0, 0, 20);
        grad.addColorStop(0, '#fef08a');
        grad.addColorStop(0.25, '#f97316');
        grad.addColorStop(0.65, '#dc2626');
        grad.addColorStop(1, '#450a0a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 4, 64, 16);

        // Glowing surface waves
        ctx.fillStyle = '#fef08a';
        for (let wx = 4; wx < 60; wx += 14) {
          ctx.beginPath();
          ctx.ellipse(wx + 4, 6, 5, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        tex.refresh();
      }
    }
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
