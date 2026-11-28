/**
 * @module Art/GothicEnemyRenderer
 * High-Resolution Illustrated 2D Dark-Fantasy Monster & Boss Sprite Generator.
 * - 7 Distinct Creature Families (128x128 HD 2x supersampled) with unique anatomy & silhouettes
 * - 5 Truly Unique Major Bosses (192x192 HD 2x supersampled) — zero palette-swap clones!
 *   1. boss_fenrir (Fase 10): Colossal Quadruped Lunar Dire-Wolf Sovereign
 *   2. boss_vargos (Fase 20): Faceless Crimson-Plate Cathedral Commander
 *   3. boss_malakor (Fase 30): Levitating Necromantic Bone-Lich Lord
 *   4. boss_seraphina (Fase 40): Winged Rose-Thorn Vampire Empress
 *   5. boss_vaelkor (Fase 50): Ascended Eclipse Arch-Vampire with Black Sun Halo
 */

import Phaser from 'phaser';

export type BossArtPrefix =
  | 'boss_fenrir'
  | 'boss_vargos'
  | 'boss_malakor'
  | 'boss_seraphina'
  | 'boss_vaelkor';

type BossAnimState = 'idle' | 'patrol' | 'approach' | 'windup' | 'attack' | 'hurt' | 'death';

export class GothicEnemyRenderer {
  public static generateAllEnemyAndBossSprites(scene: Phaser.Scene): void {
    this.generateShadowSentinelSprites(scene);
    this.generateCursedWolfSprites(scene);
    this.generateVampireBatSprites(scene);
    this.generateCryptSkeletonSprites(scene);
    this.generateMistWraithSprites(scene);
    this.generateObsidianGargoyleSprites(scene);
    this.generateCrimsonWarlockSprites(scene);

    // 5 Completely Unique Major Boss Sprite Suites (192x192 HD)
    this.generateBossSuite(scene, 'boss_fenrir');
    this.generateBossSuite(scene, 'boss_vargos');
    this.generateBossSuite(scene, 'boss_malakor');
    this.generateBossSuite(scene, 'boss_seraphina');
    this.generateBossSuite(scene, 'boss_vaelkor');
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

  // ==================== 1. CAVALEIRO AMALDIÇOADO (SHADOW SENTINEL - 128x128) ====================
  private static generateShadowSentinelSprites(scene: Phaser.Scene): void {
    const drawSentinel = (
      key: string,
      opts: {
        bodyY: number;
        lean: number;
        stride: number;
        halberdAngle: number;
        shieldX: number;
        capeWave: number;
        eyeColor: string;
        flash?: boolean;
        collapse?: number;
      }
    ) => {
      if (scene.textures.exists(key)) return;
      const tex = scene.textures.createCanvas(key, 128, 128);
      if (!tex) return;
      const ctx = tex.getContext();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const collapse = opts.collapse ?? 0;
      const cx = 62 + opts.lean * 12;
      const cy = 66 + opts.bodyY + collapse * 32;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(62, 118, 28 + collapse * 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      if (collapse > 0) {
        ctx.translate(cx, cy);
        ctx.rotate(-collapse * 1.15);
        ctx.translate(-cx, -cy);
      }

      // Tattered Crimson Cloak
      const cloakGrad = ctx.createLinearGradient(cx - 8, cy - 26, cx - 34, cy + 44);
      cloakGrad.addColorStop(0, '#991b1b');
      cloakGrad.addColorStop(0.6, '#450a0a');
      cloakGrad.addColorStop(1, '#1a0408');
      ctx.fillStyle = cloakGrad;
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 28);
      ctx.quadraticCurveTo(cx - 26 - opts.capeWave, cy + 6, cx - 34 - opts.capeWave * 1.5, cy + 46);
      ctx.lineTo(cx - 16 - opts.capeWave, cy + 40);
      ctx.lineTo(cx - 6, cy + 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Articulated Steel-Plate Greaves
      const drawGreave = (hipX: number, footX: number, isBack: boolean) => {
        ctx.strokeStyle = '#07050c';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(hipX, cy + 16);
        ctx.lineTo(footX, 114);
        ctx.stroke();

        const g = ctx.createLinearGradient(hipX - 5, cy + 16, footX + 5, 114);
        g.addColorStop(0, isBack ? '#1f2937' : '#64748b');
        g.addColorStop(0.5, isBack ? '#111827' : '#334155');
        g.addColorStop(1, '#0f172a');
        ctx.strokeStyle = g;
        ctx.lineWidth = 9.5;
        ctx.beginPath();
        ctx.moveTo(hipX, cy + 16);
        ctx.lineTo(footX, 114);
        ctx.stroke();

        // Armored Sabaton Boot
        ctx.fillStyle = isBack ? '#1e293b' : '#475569';
        ctx.strokeStyle = '#07050c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(footX - 6, 111);
        ctx.lineTo(footX + 12, 113);
        ctx.lineTo(footX + 10, 117);
        ctx.lineTo(footX - 7, 117);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };

      drawGreave(cx - 8, cx - 10 - opts.stride * 12, true);
      drawGreave(cx + 8, cx + 10 + opts.stride * 12, false);

      // Gothic Ribbed Plate Cuirass + Crimson Heraldic Tabard
      const plateGrad = ctx.createLinearGradient(cx - 18, cy - 26, cx + 18, cy + 20);
      plateGrad.addColorStop(0, '#64748b');
      plateGrad.addColorStop(0.45, '#334155');
      plateGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = plateGrad;
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy - 26);
      ctx.lineTo(cx + 18, cy - 26);
      ctx.lineTo(cx + 13, cy + 18);
      ctx.lineTo(cx - 13, cy + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crimson Tabard Stripe & Gold Trim
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(cx - 6, cy - 22, 12, 46);
      ctx.strokeStyle = '#d4a33b';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(cx - 6, cy - 22, 12, 46);

      // Spiked Cathedral Pauldrons
      for (const side of [-1, 1]) {
        ctx.fillStyle = side === 1 ? '#64748b' : '#334155';
        ctx.strokeStyle = '#07050c';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx + side * 12, cy - 26);
        ctx.lineTo(cx + side * 26, cy - 33);
        ctx.lineTo(cx + side * 23, cy - 12);
        ctx.lineTo(cx + side * 10, cy - 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Horned Gothic Sallet Helmet & Glowing Visor
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx - 11, cy - 28);
      ctx.lineTo(cx - 12, cy - 46);
      ctx.lineTo(cx, cy - 56);
      ctx.lineTo(cx + 12, cy - 46);
      ctx.lineTo(cx + 11, cy - 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Curved Iron Helmet Horns
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 45);
      ctx.quadraticCurveTo(cx - 22, cy - 52, cx - 18, cy - 64);
      ctx.quadraticCurveTo(cx - 13, cy - 54, cx - 6, cy - 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 10, cy - 45);
      ctx.quadraticCurveTo(cx + 22, cy - 52, cx + 18, cy - 64);
      ctx.quadraticCurveTo(cx + 13, cy - 54, cx + 6, cy - 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Visor Slit + Burning Eye
      ctx.fillStyle = '#050408';
      ctx.fillRect(cx - 5, cy - 41, 15, 5);
      ctx.fillStyle = opts.eyeColor;
      ctx.fillRect(cx + 1, cy - 40, 7, 3);

      // Ornate Crimson-Steel Heater Greatshield
      const shX = cx + 10 + opts.shieldX;
      const shGrad = ctx.createLinearGradient(shX - 8, cy - 18, shX + 12, cy + 24);
      shGrad.addColorStop(0, '#dc2626');
      shGrad.addColorStop(0.6, '#7f1d1d');
      shGrad.addColorStop(1, '#3b0712');
      ctx.fillStyle = shGrad;
      ctx.strokeStyle = '#d4a33b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(shX - 7, cy - 20);
      ctx.lineTo(shX + 11, cy - 20);
      ctx.lineTo(shX + 11, cy + 8);
      ctx.lineTo(shX + 2, cy + 25);
      ctx.lineTo(shX - 7, cy + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Executioner Halberd / Poleaxe
      ctx.save();
      ctx.translate(cx + 16, cy - 4);
      ctx.rotate(opts.halberdAngle);
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.lineTo(0, -48);
      ctx.stroke();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.lineTo(0, -48);
      ctx.stroke();

      // Crescent Halberd Axe Blade + Spear Tip
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(5, -42);
      ctx.lineTo(18, -46);
      ctx.quadraticCurveTo(22, -32, 16, -20);
      ctx.lineTo(2, -26);
      ctx.lineTo(-4, -42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (opts.flash) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(0, 0, 128, 128);
      }
      ctx.restore();
      tex.refresh();
    };

    drawSentinel('sentinel_idle_0', { bodyY: 0, lean: 0, stride: 0, halberdAngle: 0.08, shieldX: 0, capeWave: 0, eyeColor: '#ef4444' });
    drawSentinel('sentinel_idle_1', { bodyY: -2, lean: 0, stride: 0, halberdAngle: 0.12, shieldX: 0, capeWave: 3, eyeColor: '#fbbf24' });
    drawSentinel('sentinel_patrol_0', { bodyY: 0, lean: 0.1, stride: -0.6, halberdAngle: 0.12, shieldX: 2, capeWave: 4, eyeColor: '#ef4444' });
    drawSentinel('sentinel_patrol_1', { bodyY: -2, lean: 0.1, stride: 0, halberdAngle: 0.08, shieldX: 1, capeWave: 6, eyeColor: '#ef4444' });
    drawSentinel('sentinel_patrol_2', { bodyY: 0, lean: 0.1, stride: 0.6, halberdAngle: 0.15, shieldX: 2, capeWave: 4, eyeColor: '#ef4444' });
    drawSentinel('sentinel_patrol_3', { bodyY: -2, lean: 0.1, stride: 0, halberdAngle: 0.08, shieldX: 1, capeWave: 2, eyeColor: '#ef4444' });
    drawSentinel('sentinel_approach_0', { bodyY: 2, lean: 0.35, stride: -0.9, halberdAngle: 0.35, shieldX: 4, capeWave: 9, eyeColor: '#fbbf24' });
    drawSentinel('sentinel_approach_1', { bodyY: 0, lean: 0.35, stride: 0.2, halberdAngle: 0.28, shieldX: 4, capeWave: 11, eyeColor: '#fbbf24' });
    drawSentinel('sentinel_approach_2', { bodyY: 2, lean: 0.35, stride: 0.9, halberdAngle: 0.35, shieldX: 4, capeWave: 9, eyeColor: '#fbbf24' });
    drawSentinel('sentinel_approach_3', { bodyY: 0, lean: 0.35, stride: -0.2, halberdAngle: 0.28, shieldX: 4, capeWave: 7, eyeColor: '#fbbf24' });
    drawSentinel('sentinel_windup_0', { bodyY: 2, lean: -0.25, stride: -0.4, halberdAngle: -0.65, shieldX: -3, capeWave: 5, eyeColor: '#fde047' });
    drawSentinel('sentinel_windup_1', { bodyY: 3, lean: -0.35, stride: -0.5, halberdAngle: -0.95, shieldX: -5, capeWave: 7, eyeColor: '#ffffff' });
    drawSentinel('sentinel_attack_0', { bodyY: 3, lean: 0.55, stride: 0.85, halberdAngle: 1.45, shieldX: 5, capeWave: 13, eyeColor: '#ffffff' });
    drawSentinel('sentinel_attack_1', { bodyY: 3, lean: 0.45, stride: 0.7, halberdAngle: 1.58, shieldX: 4, capeWave: 10, eyeColor: '#fbbf24' });
    drawSentinel('sentinel_attack_2', { bodyY: 1, lean: 0.2, stride: 0.3, halberdAngle: 0.65, shieldX: 2, capeWave: 5, eyeColor: '#ef4444' });
    drawSentinel('sentinel_hurt_0', { bodyY: 2, lean: -0.4, stride: -0.3, halberdAngle: -0.35, shieldX: -4, capeWave: 8, eyeColor: '#ffffff', flash: true });
    drawSentinel('sentinel_hurt_1', { bodyY: 3, lean: -0.25, stride: -0.1, halberdAngle: -0.15, shieldX: -2, capeWave: 4, eyeColor: '#ef4444' });
    drawSentinel('sentinel_death_0', { bodyY: 4, lean: -0.3, stride: 0, halberdAngle: -0.4, shieldX: -3, capeWave: 4, eyeColor: '#991b1b', collapse: 0.2 });
    drawSentinel('sentinel_death_1', { bodyY: 6, lean: -0.3, stride: 0, halberdAngle: -0.7, shieldX: -4, capeWave: 2, eyeColor: '#7f1d1d', collapse: 0.5 });
    drawSentinel('sentinel_death_2', { bodyY: 8, lean: -0.2, stride: 0, halberdAngle: -1.0, shieldX: -5, capeWave: 1, eyeColor: '#450a0a', collapse: 0.8 });
    drawSentinel('sentinel_death_3', { bodyY: 10, lean: -0.1, stride: 0, halberdAngle: -1.2, shieldX: -5, capeWave: 0, eyeColor: '#1f1024', collapse: 1.0 });

    this.registerAnim(scene, 'sentinel-idle', ['sentinel_idle_0', 'sentinel_idle_1'], 4, -1);
    this.registerAnim(scene, 'sentinel-patrol', ['sentinel_patrol_0', 'sentinel_patrol_1', 'sentinel_patrol_2', 'sentinel_patrol_3'], 7, -1);
    this.registerAnim(scene, 'sentinel-approach', ['sentinel_approach_0', 'sentinel_approach_1', 'sentinel_approach_2', 'sentinel_approach_3'], 11, -1);
    this.registerAnim(scene, 'sentinel-windup', ['sentinel_windup_0', 'sentinel_windup_1'], 8, 0);
    this.registerAnim(scene, 'sentinel-attack', ['sentinel_attack_0', 'sentinel_attack_1', 'sentinel_attack_2'], 13, 0);
    this.registerAnim(scene, 'sentinel-hurt', ['sentinel_hurt_0', 'sentinel_hurt_1'], 10, 0);
    this.registerAnim(scene, 'sentinel-death', ['sentinel_death_0', 'sentinel_death_1', 'sentinel_death_2', 'sentinel_death_3'], 9, 0);
  }

  // ==================== 2. BESTA SOBRENATURAL (CURSED DIRE WOLF - 128x96) ====================
  private static generateCursedWolfSprites(scene: Phaser.Scene): void {
    const keys: string[] = [];
    for (let i = 0; i < 4; i++) {
      const key = `cursed_wolf_${i}`;
      keys.push(key);
      if (scene.textures.exists(key)) continue;
      const tex = scene.textures.createCanvas(key, 128, 96);
      if (!tex) continue;
      const ctx = tex.getContext();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const phase = (i / 4) * Math.PI * 2;
      const stride = Math.sin(phase) * 14;
      const bob = Math.cos(phase * 2) * 3;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(64, 88, 42, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bushy Shadow Tail
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(30, 48 + bob);
      ctx.quadraticCurveTo(10, 36 + bob, 6, 52 + bob);
      ctx.quadraticCurveTo(16, 62 + bob, 32, 56 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Quadruped Articulated Legs (Back pair then Front pair)
      const drawWolfLeg = (x0: number, y0: number, dx: number, dark: boolean) => {
        ctx.strokeStyle = '#07050c';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + dx * 0.5 - 4, y0 + 16);
        ctx.lineTo(x0 + dx, 84);
        ctx.stroke();
        ctx.strokeStyle = dark ? '#111827' : '#334155';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + dx * 0.5 - 4, y0 + 16);
        ctx.lineTo(x0 + dx, 84);
        ctx.stroke();
      };

      drawWolfLeg(38, 56 + bob, -stride, true);
      drawWolfLeg(80, 56 + bob, stride, true);

      // Muscular Arched Lupine Torso
      const bodyGrad = ctx.createLinearGradient(30, 34, 92, 68);
      bodyGrad.addColorStop(0, '#475569');
      bodyGrad.addColorStop(0.5, '#1e293b');
      bodyGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(28, 52 + bob);
      ctx.quadraticCurveTo(56, 32 + bob, 88, 38 + bob);
      ctx.quadraticCurveTo(96, 52 + bob, 82, 62 + bob);
      ctx.quadraticCurveTo(56, 60 + bob, 32, 62 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bristling Spiked Shadow Mane & Crimson Lunar Markings
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(54, 40 + bob);
      ctx.lineTo(64, 24 + bob);
      ctx.lineTo(72, 36 + bob);
      ctx.lineTo(82, 22 + bob);
      ctx.lineTo(90, 38 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawWolfLeg(44, 58 + bob, stride, false);
      drawWolfLeg(86, 58 + bob, -stride, false);

      // Snarling Wolf Head, Pointed Ears, Fangs & Glowing Blood-Red Eyes
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(82, 38 + bob);
      ctx.lineTo(94, 26 + bob);
      ctx.lineTo(118, 36 + bob);
      ctx.lineTo(114, 46 + bob);
      ctx.lineTo(96, 48 + bob);
      ctx.lineTo(112, 52 + bob);
      ctx.lineTo(90, 56 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ears
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(88, 30 + bob);
      ctx.lineTo(92, 14 + bob);
      ctx.lineTo(100, 29 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing Red Eye & Razor White Fangs
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(96, 34 + bob);
      ctx.lineTo(104, 33 + bob);
      ctx.lineTo(101, 38 + bob);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(108, 45 + bob);
      ctx.lineTo(111, 51 + bob);
      ctx.lineTo(114, 45 + bob);
      ctx.closePath();
      ctx.fill();

      tex.refresh();
    }
    this.registerAnim(scene, 'wolf-run', keys, 12, -1);
  }

  // ==================== 3. CRIATURA VOADORA (VAMPIRE BLOOD-BAT - 104x88) ====================
  private static generateVampireBatSprites(scene: Phaser.Scene): void {
    const keys: string[] = [];
    for (let i = 0; i < 4; i++) {
      const key = `vampire_bat_${i}`;
      keys.push(key);
      if (scene.textures.exists(key)) continue;
      const tex = scene.textures.createCanvas(key, 104, 88);
      if (!tex) continue;
      const ctx = tex.getContext();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const wingY = i === 0 ? -24 : i === 1 ? -6 : i === 2 ? 18 : -4;
      const cx = 52;
      const cy = 44;

      // Scalloped Veined Crimson-Black Bat Wings
      for (const side of [-1, 1]) {
        const wGrad = ctx.createLinearGradient(cx, cy, cx + side * 48, cy + wingY);
        wGrad.addColorStop(0, '#991b1b');
        wGrad.addColorStop(0.55, '#450a0a');
        wGrad.addColorStop(1, '#110714');

        ctx.fillStyle = wGrad;
        ctx.strokeStyle = '#050408';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx + side * 6, cy);
        ctx.quadraticCurveTo(cx + side * 26, cy - 16 + wingY, cx + side * 48, cy + wingY);
        ctx.quadraticCurveTo(cx + side * 34, cy + 16 + wingY * 0.5, cx + side * 28, cy + 20 + wingY * 0.4);
        ctx.quadraticCurveTo(cx + side * 18, cy + 12, cx + side * 6, cy + 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Wing Finger Bones
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx + side * 14, cy - 2 + wingY * 0.35);
        ctx.lineTo(cx + side * 34, cy + 14 + wingY * 0.45);
        ctx.stroke();
      }

      // Furry Bat Body & Pointed Ears
      ctx.fillStyle = '#1e1b2e';
      ctx.strokeStyle = '#050408';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 3, 12, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + side * 4, cy - 8);
        ctx.lineTo(cx + side * 13, cy - 24);
        ctx.lineTo(cx + side * 12, cy - 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Glowing Amber Eyes & White Vampire Fangs
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - 7, cy - 4, 4.5, 3);
      ctx.fillRect(cx + 2.5, cy - 4, 4.5, 3);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy + 4);
      ctx.lineTo(cx - 2.5, cy + 10);
      ctx.lineTo(cx - 1, cy + 4);
      ctx.moveTo(cx + 1, cy + 4);
      ctx.lineTo(cx + 2.5, cy + 10);
      ctx.lineTo(cx + 4, cy + 4);
      ctx.fill();

      tex.refresh();
    }
    this.registerAnim(scene, 'bat-fly', keys, 12, -1);
  }

  // ==================== 4. MORTO-VIVO (CRYPT BONE KNIGHT - 128x128) ====================
  private static generateCryptSkeletonSprites(scene: Phaser.Scene): void {
    const keys: string[] = [];
    for (let i = 0; i < 4; i++) {
      const key = `crypt_skeleton_${i}`;
      keys.push(key);
      if (scene.textures.exists(key)) continue;
      const tex = scene.textures.createCanvas(key, 128, 128);
      if (!tex) continue;
      const ctx = tex.getContext();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const stride = i === 0 ? -10 : i === 2 ? 10 : 0;
      const bob = i % 2 === 0 ? 0 : -3;
      const cx = 62;
      const cy = 66 + bob;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(cx, 118, 22, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tattered Burial Shroud Cape
      ctx.fillStyle = '#3b1522';
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy - 22);
      ctx.lineTo(cx - 28, cy + 32);
      ctx.lineTo(cx - 14, cy + 28);
      ctx.lineTo(cx - 4, cy + 36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Femur & Tibia Bone Legs
      for (const [hx, fx] of [
        [cx - 6, cx - 8 + stride],
        [cx + 6, cx + 8 - stride],
      ]) {
        ctx.strokeStyle = '#07050c';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(hx, cy + 14);
        ctx.lineTo(fx, 114);
        ctx.stroke();
        ctx.strokeStyle = '#e7e5e4';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(hx, cy + 14);
        ctx.lineTo(fx, 114);
        ctx.stroke();
      }

      // Spine & Anatomical Ribcage
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 20);
      ctx.lineTo(cx, cy + 15);
      ctx.stroke();
      ctx.strokeStyle = '#f5f5f4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 20);
      ctx.lineTo(cx, cy + 15);
      ctx.stroke();

      for (let r = 0; r < 4; r++) {
        const ry = cy - 16 + r * 7;
        const rw = 14 - r * 1.6;
        ctx.strokeStyle = '#07050c';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx - rw, ry);
        ctx.quadraticCurveTo(cx, ry - 3, cx + rw, ry);
        ctx.stroke();
        ctx.strokeStyle = '#e7e5e4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - rw, ry);
        ctx.quadraticCurveTo(cx, ry - 3, cx + rw, ry);
        ctx.stroke();
      }

      // Detailed Skull + Glowing Necromantic Emerald Sockets
      ctx.fillStyle = '#f5f5f4';
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx + 2, cy - 33, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(cx - 4, cy - 26, 12, 7);
      ctx.strokeRect(cx - 4, cy - 26, 12, 7);

      ctx.fillStyle = '#050408';
      ctx.beginPath();
      ctx.arc(cx + 6, cy - 33, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(cx + 6.5, cy - 33, 2, 0, Math.PI * 2);
      ctx.fill();

      // Rusted Round Iron Buckler Shield
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#d4a33b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(cx - 10, cy - 2, 11, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Curved Notched Bone Scimitar
      ctx.save();
      ctx.translate(cx + 14, cy - 6);
      ctx.rotate(i === 2 ? 0.35 : -0.35);
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(18, -14, 34, -26);
      ctx.quadraticCurveTo(28, -4, 4, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      tex.refresh();
    }
    this.registerAnim(scene, 'skeleton-walk', keys, 9, -1);
  }

  // ==================== 5. CRIATURA MÁGICA (MIST WRAITH REAPER - 128x128) ====================
  private static generateMistWraithSprites(scene: Phaser.Scene): void {
    const keys: string[] = [];
    for (let i = 0; i < 4; i++) {
      const key = `mist_wraith_${i}`;
      keys.push(key);
      if (scene.textures.exists(key)) continue;
      const tex = scene.textures.createCanvas(key, 128, 128);
      if (!tex) continue;
      const ctx = tex.getContext();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const floatY = Math.sin((i / 4) * Math.PI * 2) * 6;
      const cx = 64;
      const cy = 62 + floatY;

      // Ethereal Astral Aura Glow
      const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 48);
      aura.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
      aura.addColorStop(0.55, 'rgba(139, 92, 246, 0.22)');
      aura.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, Math.PI * 2);
      ctx.fill();

      // Tattered Spectral Cloaked Robe Trailing Wisps
      const cloakGrad = ctx.createLinearGradient(cx, cy - 36, cx, cy + 48);
      cloakGrad.addColorStop(0, '#1e1b4b');
      cloakGrad.addColorStop(0.55, '#0f172a');
      cloakGrad.addColorStop(1, 'rgba(56, 189, 248, 0.15)');
      ctx.fillStyle = cloakGrad;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 36);
      ctx.quadraticCurveTo(cx + 22, cy - 22, cx + 18, cy + 28);
      ctx.lineTo(cx + 8, cy + 44);
      ctx.lineTo(cx, cy + 30);
      ctx.lineTo(cx - 10, cy + 48);
      ctx.lineTo(cx - 22, cy + 24);
      ctx.quadraticCurveTo(cx - 24, cy - 22, cx, cy - 36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Deep Shadowed Hood & Glowing Cyan Spectral Eyes
      ctx.fillStyle = '#05040a';
      ctx.beginPath();
      ctx.ellipse(cx + 3, cy - 18, 9, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(cx + 2, cy - 20, 4, 2.5);
      ctx.fillRect(cx + 8, cy - 20, 4, 2.5);

      // Orbiting Crystalline Shards
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.5;
      for (let s = 0; s < 3; s++) {
        const a = (i / 4) * Math.PI * 2 + (s * Math.PI * 2) / 3;
        const sx = cx + Math.cos(a) * 34;
        const sy = cy - 4 + Math.sin(a) * 14;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 8);
        ctx.lineTo(sx + 5, sy);
        ctx.lineTo(sx, sy + 8);
        ctx.lineTo(sx - 5, sy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Glowing Astral Scythe
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx + 16, cy + 28);
      ctx.lineTo(cx + 26, cy - 32);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + 16, cy + 28);
      ctx.lineTo(cx + 26, cy - 32);
      ctx.stroke();

      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 26, cy - 32);
      ctx.quadraticCurveTo(cx + 4, cy - 46, cx - 16, cy - 24);
      ctx.quadraticCurveTo(cx + 6, cy - 34, cx + 24, cy - 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      tex.refresh();
    }
    this.registerAnim(scene, 'wraith-float', keys, 8, -1);
  }

  // ==================== 6. CRIATURA DEMONÍACA (OBSIDIAN GARGOYLE - 128x128) ====================
  private static generateObsidianGargoyleSprites(scene: Phaser.Scene): void {
    const keys: string[] = [];
    for (let i = 0; i < 4; i++) {
      const key = `obsidian_gargoyle_${i}`;
      keys.push(key);
      if (scene.textures.exists(key)) continue;
      const tex = scene.textures.createCanvas(key, 128, 128);
      if (!tex) continue;
      const ctx = tex.getContext();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const wingLift = i === 0 ? -24 : i === 1 ? -6 : i === 2 ? 18 : -4;
      const cx = 64;
      const cy = 64;

      // Huge Veined Demon-Stone Wings
      for (const side of [-1, 1]) {
        const wGrad = ctx.createLinearGradient(cx, cy, cx + side * 56, cy + wingLift);
        wGrad.addColorStop(0, '#334155');
        wGrad.addColorStop(0.55, '#1e293b');
        wGrad.addColorStop(1, '#090d16');
        ctx.fillStyle = wGrad;
        ctx.strokeStyle = '#050408';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(cx + side * 8, cy - 6);
        ctx.lineTo(cx + side * 34, cy - 28 + wingLift);
        ctx.lineTo(cx + side * 58, cy - 8 + wingLift);
        ctx.quadraticCurveTo(cx + side * 40, cy + 16 + wingLift * 0.5, cx + side * 26, cy + 20);
        ctx.lineTo(cx + side * 8, cy + 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Molten Amber Wing Cracks
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + side * 14, cy - 4);
        ctx.lineTo(cx + side * 36, cy - 14 + wingLift * 0.7);
        ctx.stroke();
      }

      // Muscular Obsidian Torso & Clawed Legs
      const bodyGrad = ctx.createLinearGradient(cx - 16, cy - 20, cx + 16, cy + 28);
      bodyGrad.addColorStop(0, '#475569');
      bodyGrad.addColorStop(0.5, '#1e293b');
      bodyGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#050408';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy - 14);
      ctx.lineTo(cx + 15, cy - 14);
      ctx.lineTo(cx + 10, cy + 20);
      ctx.lineTo(cx - 10, cy + 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Horned Demonic Head + Glowing Molten Eyes
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(cx, cy - 24, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f59e0b';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + side * 8, cy - 30);
        ctx.lineTo(cx + side * 24, cy - 46);
        ctx.lineTo(cx + side * 12, cy - 24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(cx - 7, cy - 26, 5, 3);
      ctx.fillRect(cx + 2, cy - 26, 5, 3);

      // Taloned Feet
      for (const side of [-1, 1]) {
        ctx.strokeStyle = '#050408';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(cx + side * 7, cy + 18);
        ctx.lineTo(cx + side * 12, cy + 38);
        ctx.stroke();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(cx + side * 7, cy + 18);
        ctx.lineTo(cx + side * 12, cy + 38);
        ctx.stroke();
      }

      tex.refresh();
    }
    this.registerAnim(scene, 'gargoyle-fly', keys, 10, -1);
  }

  // ==================== 7. FEITICEIRO DAS SOMBRAS (CRIMSON WARLOCK - 128x128) ====================
  private static generateCrimsonWarlockSprites(scene: Phaser.Scene): void {
    const keys: string[] = [];
    for (let i = 0; i < 4; i++) {
      const key = `crimson_warlock_${i}`;
      keys.push(key);
      if (scene.textures.exists(key)) continue;
      const tex = scene.textures.createCanvas(key, 128, 128);
      if (!tex) continue;
      const ctx = tex.getContext();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const bob = Math.sin((i / 4) * Math.PI * 2) * 3;
      const cx = 62;
      const cy = 66 + bob;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(cx, 118, 24, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tall Layered Crimson & Gold Aristocrat Cultist Robes
      const robeGrad = ctx.createLinearGradient(cx, cy - 30, cx, 116);
      robeGrad.addColorStop(0, '#991b1b');
      robeGrad.addColorStop(0.5, '#5b0c1c');
      robeGrad.addColorStop(1, '#1a050c');
      ctx.fillStyle = robeGrad;
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 36);
      ctx.lineTo(cx + 22, 114);
      ctx.lineTo(cx - 22, 114);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold Ritual Stole Down Center
      ctx.fillStyle = '#d4a33b';
      ctx.fillRect(cx - 4, cy - 16, 8, 62);
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(cx - 4, cy - 16, 8, 62);

      // Ornate Shoulder Mantle
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy - 10);
      ctx.quadraticCurveTo(cx, cy - 26, cx + 22, cy - 10);
      ctx.lineTo(cx + 16, cy + 2);
      ctx.lineTo(cx - 16, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hood & Gilded Horned Ceremonial Mask
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.arc(cx, cy - 32, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy - 40);
      ctx.lineTo(cx + 10, cy - 40);
      ctx.lineTo(cx + 8, cy - 24);
      ctx.lineTo(cx + 2, cy - 20);
      ctx.lineTo(cx - 6, cy - 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Emerald Eye Slit
      ctx.fillStyle = '#10b981';
      ctx.fillRect(cx + 1, cy - 34, 7, 3);

      // Towering Umbral Ritual Staff + Pulsing Violet Orb
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(cx + 26, 115);
      ctx.lineTo(cx + 28, cy - 44);
      ctx.stroke();
      ctx.strokeStyle = '#d4a33b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + 26, 115);
      ctx.lineTo(cx + 28, cy - 44);
      ctx.stroke();

      const orbGlow = ctx.createRadialGradient(cx + 28, cy - 48, 2, cx + 28, cy - 48, 16);
      orbGlow.addColorStop(0, '#ffffff');
      orbGlow.addColorStop(0.45, '#c084fc');
      orbGlow.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = orbGlow;
      ctx.beginPath();
      ctx.arc(cx + 28, cy - 48, 16, 0, Math.PI * 2);
      ctx.fill();

      tex.refresh();
    }
    this.registerAnim(scene, 'warlock-walk', keys, 8, -1);
  }

  // ==================== 8. FIVE TRULY UNIQUE 192x192 MAJOR BOSS SUITES ====================
  private static generateBossSuite(scene: Phaser.Scene, bossPrefix: BossArtPrefix): void {
    const states: { state: BossAnimState; frames: number; fps: number; repeat: number }[] = [
      { state: 'idle', frames: 2, fps: 4, repeat: -1 },
      { state: 'patrol', frames: 4, fps: 7, repeat: -1 },
      { state: 'approach', frames: 4, fps: 10, repeat: -1 },
      { state: 'windup', frames: 2, fps: 7, repeat: 0 },
      { state: 'attack', frames: 3, fps: 12, repeat: 0 },
      { state: 'hurt', frames: 2, fps: 10, repeat: 0 },
      { state: 'death', frames: 4, fps: 8, repeat: 0 },
    ];

    for (const s of states) {
      const frameKeys: string[] = [];
      for (let i = 0; i < s.frames; i++) {
        const key = `${bossPrefix}_${s.state}_${i}`;
        frameKeys.push(key);
        this.drawUniqueBossFrame(scene, bossPrefix, key, s.state, i);
      }
      this.registerAnim(scene, `${bossPrefix}-${s.state}`, frameKeys, s.fps, s.repeat);
    }
  }

  private static drawUniqueBossFrame(
    scene: Phaser.Scene,
    boss: BossArtPrefix,
    key: string,
    state: BossAnimState,
    frame: number
  ): void {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 192, 192);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const phase = (frame / 4) * Math.PI * 2;
    const isAttack = state === 'attack';
    const isWindup = state === 'windup';
    const isHurt = state === 'hurt';
    const collapse = state === 'death' ? (frame + 1) * 0.25 : 0;
    const bob =
      state === 'patrol' || state === 'approach'
        ? Math.sin(phase) * 5
        : state === 'idle'
        ? frame * -3
        : 0;

    // Ground Aura Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(96, 178, 52 + collapse * 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (collapse > 0) {
      ctx.translate(96, 140);
      ctx.rotate(-collapse * 1.15);
      ctx.translate(-96, -140);
    }

    if (boss === 'boss_fenrir') {
      this.paintFenrirBoss(ctx, bob, phase, isWindup, isAttack);
    } else if (boss === 'boss_vargos') {
      this.paintVargosBoss(ctx, bob, phase, isWindup, isAttack);
    } else if (boss === 'boss_malakor') {
      this.paintMalakorBoss(ctx, bob, phase, isWindup, isAttack);
    } else if (boss === 'boss_seraphina') {
      this.paintSeraphinaBoss(ctx, bob, phase, isWindup, isAttack);
    } else {
      this.paintVaelkorBoss(ctx, bob, phase, isWindup, isAttack);
    }

    if (isHurt) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(0, 0, 192, 192);
    }

    ctx.restore();
    tex.refresh();
  }

  // BOSS 1 (Fase 10): Fenrir-Umbra — Colossal Lunar Dire-Wolf Sovereign
  private static paintFenrirBoss(
    ctx: CanvasRenderingContext2D,
    bob: number,
    phase: number,
    isWindup: boolean,
    isAttack: boolean
  ): void {
    const stride = Math.sin(phase) * 18;
    const lungeX = isAttack ? 18 : isWindup ? -14 : 0;
    const y0 = 96 + bob;

    // Crimson Lunar Aura Ring behind Beast
    const aura = ctx.createRadialGradient(96 + lungeX, y0 - 6, 8, 96 + lungeX, y0 - 6, 68);
    aura.addColorStop(0, 'rgba(239,68,68,0.35)');
    aura.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(96 + lungeX, y0 - 6, 68, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping Flame-Tipped Shadow Tail
    ctx.fillStyle = '#310a14';
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(42 + lungeX, y0);
    ctx.quadraticCurveTo(10, y0 - 38, 18, y0 + 8);
    ctx.quadraticCurveTo(28, y0 + 26, 48 + lungeX, y0 + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Massive Muscular Quadruped Legs
    const drawLeg = (x: number, dx: number, dark: boolean) => {
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 17;
      ctx.beginPath();
      ctx.moveTo(x + lungeX, y0 + 18);
      ctx.lineTo(x + lungeX + dx * 0.4 - 6, y0 + 48);
      ctx.lineTo(x + lungeX + dx, 174);
      ctx.stroke();
      ctx.strokeStyle = dark ? '#181826' : '#334155';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(x + lungeX, y0 + 18);
      ctx.lineTo(x + lungeX + dx * 0.4 - 6, y0 + 48);
      ctx.lineTo(x + lungeX + dx, 174);
      ctx.stroke();
    };
    drawLeg(56, -stride, true);
    drawLeg(122, stride, true);

    // Colossal Armored Dire-Wolf Torso
    const grad = ctx.createLinearGradient(44, y0 - 34, 140, y0 + 36);
    grad.addColorStop(0, '#475569');
    grad.addColorStop(0.5, '#1e293b');
    grad.addColorStop(1, '#090710');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(40 + lungeX, y0 + 6);
    ctx.quadraticCurveTo(86 + lungeX, y0 - 44, 138 + lungeX, y0 - 18);
    ctx.quadraticCurveTo(148 + lungeX, y0 + 12, 126 + lungeX, y0 + 32);
    ctx.quadraticCurveTo(82 + lungeX, y0 + 24, 48 + lungeX, y0 + 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jagged Crimson-Black Spine Mane
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(76 + lungeX, y0 - 22);
    ctx.lineTo(90 + lungeX, y0 - 54);
    ctx.lineTo(106 + lungeX, y0 - 30);
    ctx.lineTo(120 + lungeX, y0 - 58);
    ctx.lineTo(136 + lungeX, y0 - 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawLeg(68, stride, false);
    drawLeg(132, isAttack ? 28 : -stride, false);

    // Sovereign Wolf Skull Head with Bone Antler Crown & Burning Blood-Moon Eyes
    const hx = 134 + lungeX;
    const hy = y0 - 22;
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(hx - 14, hy + 8);
    ctx.lineTo(hx + 6, hy - 14);
    ctx.lineTo(hx + 42, hy + 2);
    ctx.lineTo(hx + 34, hy + 18);
    ctx.lineTo(hx + 10, hy + 20);
    ctx.lineTo(hx + 32, hy + 28);
    ctx.lineTo(hx - 4, hy + 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bone Crown Antlers
    ctx.fillStyle = '#f5f5f4';
    ctx.beginPath();
    ctx.moveTo(hx - 2, hy - 10);
    ctx.lineTo(hx - 22, hy - 44);
    ctx.lineTo(hx - 4, hy - 22);
    ctx.lineTo(hx + 4, hy - 40);
    ctx.lineTo(hx + 10, hy - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Eye & Fangs
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(hx + 12, hy - 2, 10, 4.5);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(hx + 24, hy + 16);
    ctx.lineTo(hx + 28, hy + 26);
    ctx.lineTo(hx + 32, hy + 16);
    ctx.fill();
  }

  // BOSS 2 (Fase 20): Comandante Vargos — Towering Crimson Cathedral Knight
  private static paintVargosBoss(
    ctx: CanvasRenderingContext2D,
    bob: number,
    phase: number,
    isWindup: boolean,
    isAttack: boolean
  ): void {
    const cx = 94 + (isAttack ? 14 : isWindup ? -10 : 0);
    const cy = 98 + bob;
    const stride = Math.sin(phase) * 14;

    // Sweeping Royal Crimson Mantle
    const cloakGrad = ctx.createLinearGradient(cx, cy - 42, cx - 56, cy + 72);
    cloakGrad.addColorStop(0, '#dc2626');
    cloakGrad.addColorStop(0.6, '#7f1d1d');
    cloakGrad.addColorStop(1, '#26040a');
    ctx.fillStyle = cloakGrad;
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 44);
    ctx.quadraticCurveTo(cx - 50, cy + 12, cx - 58, cy + 72);
    ctx.lineTo(cx - 8, cy + 68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Heavy Crimson-Gold Plate Legs
    for (const [hx, fx] of [
      [cx - 14, cx - 16 - stride],
      [cx + 14, cx + 16 + stride],
    ]) {
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(hx, cy + 26);
      ctx.lineTo(fx, 174);
      ctx.stroke();
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(hx, cy + 26);
      ctx.lineTo(fx, 174);
      ctx.stroke();
    }

    // Ornate Cathedral Plate Cuirass + Gold Crown Filigree
    const plateGrad = ctx.createLinearGradient(cx - 28, cy - 44, cx + 28, cy + 32);
    plateGrad.addColorStop(0, '#ef4444');
    plateGrad.addColorStop(0.5, '#991b1b');
    plateGrad.addColorStop(1, '#450a0a');
    ctx.fillStyle = plateGrad;
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy - 42);
    ctx.lineTo(cx + 30, cy - 42);
    ctx.lineTo(cx + 22, cy + 30);
    ctx.lineTo(cx - 22, cy + 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold Cross Crest on Chest
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(cx - 4, cy - 34, 8, 52);
    ctx.fillRect(cx - 18, cy - 18, 36, 7);

    // Winged Faceless Helm
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 42);
    ctx.lineTo(cx - 18, cy - 68);
    ctx.lineTo(cx, cy - 86);
    ctx.lineTo(cx + 18, cy - 68);
    ctx.lineTo(cx + 16, cy - 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden Crown Wings on Helm
    ctx.fillStyle = '#fbbf24';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 14, cy - 62);
      ctx.lineTo(cx + side * 36, cy - 84);
      ctx.lineTo(cx + side * 20, cy - 52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Faceless Black Void Face with Single Burning Gold Slit
    ctx.fillStyle = '#050408';
    ctx.fillRect(cx - 10, cy - 64, 20, 16);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx - 6, cy - 58, 12, 4);

    // Colossal Tower Greatshield
    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 12, cy - 34);
    ctx.lineTo(cx + 42, cy - 34);
    ctx.lineTo(cx + 42, cy + 20);
    ctx.lineTo(cx + 27, cy + 44);
    ctx.lineTo(cx + 12, cy + 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Colossal Crimson Execution Halberd
    ctx.save();
    ctx.translate(cx + 22, cy - 8);
    ctx.rotate(isAttack ? 1.5 : isWindup ? -0.9 : 0.14);
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.lineTo(0, -78);
    ctx.stroke();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.lineTo(0, -78);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -88);
    ctx.lineTo(8, -68);
    ctx.lineTo(32, -74);
    ctx.quadraticCurveTo(38, -50, 28, -32);
    ctx.lineTo(4, -40);
    ctx.lineTo(-6, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // BOSS 3 (Fase 30): Malakor das Cinzas — Levitating Bone-Lich Sovereign
  private static paintMalakorBoss(
    ctx: CanvasRenderingContext2D,
    bob: number,
    _phase: number,
    isWindup: boolean,
    isAttack: boolean
  ): void {
    const cx = 96;
    const cy = 92 + bob * 1.4;

    // Necromantic Emerald Soul Vortex
    const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, 74);
    aura.addColorStop(0, 'rgba(16,185,129,0.42)');
    aura.addColorStop(0.6, 'rgba(6,78,59,0.2)');
    aura.addColorStop(1, 'rgba(16,185,129,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0, Math.PI * 2);
    ctx.fill();

    // Floating Ossuary Rib-Cage Mantle Behind Torso
    ctx.strokeStyle = '#d6d3d1';
    ctx.lineWidth = 5;
    for (let r = -2; r <= 2; r++) {
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 44 + Math.abs(r) * 4, Math.PI * 0.9 + r * 0.16, Math.PI * 2.1 - r * 0.16);
      ctx.stroke();
    }

    // Floating Tattered Ossuary Lich Robes
    const robeGrad = ctx.createLinearGradient(cx, cy - 42, cx, cy + 78);
    robeGrad.addColorStop(0, '#134e4a');
    robeGrad.addColorStop(0.5, '#0f172a');
    robeGrad.addColorStop(1, 'rgba(16,185,129,0.2)');
    ctx.fillStyle = robeGrad;
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 48);
    ctx.lineTo(cx + 34, cy + 56);
    ctx.lineTo(cx + 14, cy + 78);
    ctx.lineTo(cx, cy + 58);
    ctx.lineTo(cx - 18, cy + 80);
    ctx.lineTo(cx - 34, cy + 54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Exposed Ribcage & Glowing Emerald Phylactery Core
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 5, 0, Math.PI * 2);
    ctx.fill();

    // Horned Lich Skull Crown
    ctx.fillStyle = '#f5f5f4';
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy - 46, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - 54);
    ctx.lineTo(cx - 24, cy - 78);
    ctx.lineTo(cx - 8, cy - 62);
    ctx.lineTo(cx, cy - 86);
    ctx.lineTo(cx + 8, cy - 62);
    ctx.lineTo(cx + 24, cy - 78);
    ctx.lineTo(cx + 18, cy - 54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Emerald Eye Fire
    ctx.fillStyle = '#10b981';
    ctx.fillRect(cx - 9, cy - 49, 6, 4);
    ctx.fillRect(cx + 4, cy - 49, 6, 4);

    // Colossal Emerald Soul-Flame Scythe
    ctx.save();
    ctx.translate(cx + 24, cy - 8);
    ctx.rotate(isAttack ? 1.35 : isWindup ? -0.85 : 0.12);
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 66);
    ctx.lineTo(0, -76);
    ctx.stroke();
    ctx.strokeStyle = '#e7e5e4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 66);
    ctx.lineTo(0, -76);
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -74);
    ctx.quadraticCurveTo(46, -86, 62, -34);
    ctx.quadraticCurveTo(32, -56, 2, -58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // BOSS 4 (Fase 40): Seraphina do Véu Carmesim — Winged Rose-Thorn Vampire Empress
  private static paintSeraphinaBoss(
    ctx: CanvasRenderingContext2D,
    bob: number,
    phase: number,
    isWindup: boolean,
    isAttack: boolean
  ): void {
    const cx = 96;
    const cy = 96 + bob;
    const wingBeat = Math.sin(phase) * 14;

    // Crimson Rose-Petal Vampire Wings
    for (const side of [-1, 1]) {
      const wGrad = ctx.createLinearGradient(cx, cy - 20, cx + side * 78, cy - 42 + wingBeat);
      wGrad.addColorStop(0, '#f43f5e');
      wGrad.addColorStop(0.55, '#881337');
      wGrad.addColorStop(1, '#2a0514');
      ctx.fillStyle = wGrad;
      ctx.strokeStyle = '#07050c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx + side * 8, cy - 18);
      ctx.quadraticCurveTo(cx + side * 48, cy - 64 + wingBeat, cx + side * 80, cy - 28 + wingBeat);
      ctx.quadraticCurveTo(cx + side * 66, cy + 6 + wingBeat * 0.4, cx + side * 46, cy + 20);
      ctx.quadraticCurveTo(cx + side * 28, cy + 6, cx + side * 8, cy + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Aristocratic Crimson Gown & Thorny Gold Corset
    const gownGrad = ctx.createLinearGradient(cx, cy - 30, cx, 174);
    gownGrad.addColorStop(0, '#be123c');
    gownGrad.addColorStop(0.5, '#4c0519');
    gownGrad.addColorStop(1, '#18030c');
    ctx.fillStyle = gownGrad;
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 24);
    ctx.lineTo(cx + 16, cy - 24);
    ctx.quadraticCurveTo(cx + 36, cy + 44, cx + 44, 174);
    ctx.lineTo(cx - 44, 174);
    ctx.quadraticCurveTo(cx - 36, cy + 44, cx - 16, cy - 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold Filigree Bodice
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 22);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx + 12, cy - 22);
    ctx.stroke();

    // Pale Noble Vampire Face, Flowing Crimson Hair & Rose-Thorn Crown
    ctx.fillStyle = '#fff1f2';
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy - 42, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flowing Crimson Hair + Golden Thorn Tiara
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 44);
    ctx.quadraticCurveTo(cx, cy - 66, cx + 16, cy - 44);
    ctx.lineTo(cx + 22, cy - 16);
    ctx.lineTo(cx + 12, cy - 28);
    ctx.lineTo(cx - 12, cy - 28);
    ctx.lineTo(cx - 22, cy - 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 52);
    ctx.lineTo(cx - 8, cy - 68);
    ctx.lineTo(cx, cy - 56);
    ctx.lineTo(cx + 8, cy - 68);
    ctx.lineTo(cx + 16, cy - 52);
    ctx.stroke();

    // Glowing Crimson Eyes
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(cx + 1, cy - 44, 5, 2.5);
    ctx.fillRect(cx + 8, cy - 44, 5, 2.5);

    // Rose-Thorn Whip Rapier
    ctx.save();
    ctx.translate(cx + 18, cy - 10);
    ctx.rotate(isAttack ? 0.1 : isWindup ? -1.1 : -0.35);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(36, -12, isAttack ? 78 : 56, 2);
    ctx.stroke();
    ctx.restore();
  }

  // BOSS 5 (Fase 50): Vaelkor, Soberano do Sol Negro — Ascended Eclipse Arch-Vampire
  private static paintVaelkorBoss(
    ctx: CanvasRenderingContext2D,
    bob: number,
    phase: number,
    isWindup: boolean,
    isAttack: boolean
  ): void {
    const cx = 96;
    const cy = 96 + bob;
    const wingBeat = Math.sin(phase) * 16;

    // 1. Monumental Black Sun Eclipse Halo Behind Head
    const haloGrad = ctx.createRadialGradient(cx, cy - 48, 12, cx, cy - 48, 56);
    haloGrad.addColorStop(0, '#05030a');
    haloGrad.addColorStop(0.42, '#05030a');
    haloGrad.addColorStop(0.5, '#fbbf24');
    haloGrad.addColorStop(0.68, 'rgba(168,85,247,0.55)');
    haloGrad.addColorStop(1, 'rgba(168,85,247,0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy - 48, 56, 0, Math.PI * 2);
    ctx.fill();

    // 2. Massive Seraph-Bat Eclipse Wings
    for (const side of [-1, 1]) {
      const wGrad = ctx.createLinearGradient(cx, cy - 22, cx + side * 86, cy - 50 + wingBeat);
      wGrad.addColorStop(0, '#581c87');
      wGrad.addColorStop(0.5, '#1e1b4b');
      wGrad.addColorStop(1, '#07050e');
      ctx.fillStyle = wGrad;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx + side * 12, cy - 24);
      ctx.lineTo(cx + side * 58, cy - 68 + wingBeat);
      ctx.lineTo(cx + side * 88, cy - 22 + wingBeat);
      ctx.quadraticCurveTo(cx + side * 66, cy + 14, cx + side * 44, cy + 28);
      ctx.lineTo(cx + side * 12, cy + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 3. Sovereign Obsidian & Gold Armor Mantle
    const armorGrad = ctx.createLinearGradient(cx - 26, cy - 36, cx + 26, cy + 68);
    armorGrad.addColorStop(0, '#312e81');
    armorGrad.addColorStop(0.5, '#110d24');
    armorGrad.addColorStop(1, '#050309');
    ctx.fillStyle = armorGrad;
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy - 34);
    ctx.lineTo(cx + 26, cy - 34);
    ctx.lineTo(cx + 34, 174);
    ctx.lineTo(cx - 34, 174);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold Sovereign Ribs & High Vampire Collar
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy - 34);
    ctx.lineTo(cx, cy + 16);
    ctx.lineTo(cx + 24, cy - 34);
    ctx.stroke();

    // Sovereign Crowned Head
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#07050c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy - 48, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 56);
    ctx.lineTo(cx - 12, cy - 80);
    ctx.lineTo(cx - 4, cy - 64);
    ctx.lineTo(cx, cy - 88);
    ctx.lineTo(cx + 4, cy - 64);
    ctx.lineTo(cx + 12, cy - 80);
    ctx.lineTo(cx + 16, cy - 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Burning Violet-Gold Eyes
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(cx - 7, cy - 50, 5, 3);
    ctx.fillRect(cx + 3, cy - 50, 5, 3);

    // Colossal Abyssal Greatsword of the Black Sun
    ctx.save();
    ctx.translate(cx + 24, cy - 8);
    ctx.rotate(isAttack ? 1.45 : isWindup ? -1.05 : -0.32);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-10, -4, 24, 8);
    ctx.fillStyle = '#0f0a1f';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(0, -92);
    ctx.lineTo(6, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
