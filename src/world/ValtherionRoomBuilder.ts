/**
 * @module World/ValtherionRoomBuilder
 * High-Resolution 2D Dark-Fantasy Gothic Stage Builder for ECLIPSE — O Reino das Sombras:
 * - Maps all 50 stages across 6 distinct custom-painted dark-fantasy region backdrops:
 *   1. Floresta Amaldiçoada (`bg_region_cursed_forest`)
 *   2. Castelo Sombrio (`bg_region_dark_castle`)
 *   3. Catacumbas Subterrâneas (`bg_region_catacombs`)
 *   4. Masmorras Abissais (`bg_region_dungeons`)
 *   5. Torre do Relógio (`bg_region_clockwork_tower`)
 *   6. Salões do Trono (`bg_region_throne_halls`)
 * - Builds region-specific architectural foreground props (rotating brass gears, iron cages,
 *   cathedral stained glass, skull rubble, heraldic banners, twisted trees & iron fences)
 * - Spawns functional Stage Hazards (`spikes`, `thorns`, `lava`) and Moving Mechanical Platforms
 */

import Phaser from 'phaser';
import { GothicAudioEngine } from '../audio/GothicAudioEngine';
import {
  EnvironmentBiome,
  MovingPlatformSpec,
  RoomDefinition,
  RoomDoorTransition,
  SecretChestDefinition,
  StageHazardSpec,
} from './WorldRegistry';

export interface BuiltDoorZone {
  definition: RoomDoorTransition;
  zone: Phaser.GameObjects.Zone;
  isEastExit: boolean;
  isLocked: boolean;
  isOpened: boolean;
  playUnlockAnimation: () => void;
  playOpenAnimation: () => void;
  playLockedShake: () => void;
}

export interface RoomDoorLockContext {
  defeatedBosses: string[];
  hasKey: (keyId: string) => boolean;
}

export interface BuiltChestEntity {
  definition: SecretChestDefinition;
  sprite: Phaser.GameObjects.Sprite;
  isOpened: boolean;
}

export interface BuiltFieldPickup {
  pickupFlagId: string;
  itemId: string;
  quantity: number;
  sprite: Phaser.GameObjects.Sprite;
  halo: Phaser.GameObjects.Arc;
  isCollected: boolean;
}

export interface PerchingCrowEntity {
  sprite: Phaser.GameObjects.Sprite;
  hasFlown: boolean;
}

export interface BuiltHazardEntity {
  spec: StageHazardSpec;
  sprite: Phaser.Physics.Arcade.Image;
}

export interface BuiltMovingPlatform {
  spec: MovingPlatformSpec;
  sprite: Phaser.Physics.Arcade.Image;
  originX: number;
  originY: number;
  phaseOffset: number;
  prevX: number;
  prevY: number;
}

export interface BuiltRoomEnvironment {
  platforms: Phaser.Physics.Arcade.StaticGroup;
  movingPlatformsGroup: Phaser.Physics.Arcade.Group;
  movingPlatforms: BuiltMovingPlatform[];
  hazardsGroup: Phaser.Physics.Arcade.StaticGroup;
  hazards: BuiltHazardEntity[];
  doorZones: BuiltDoorZone[];
  chests: BuiltChestEntity[];
  pickups: BuiltFieldPickup[];
  crows: PerchingCrowEntity[];
  grappleRings: { x: number; y: number }[];
}

interface FloatingMote {
  rect: Phaser.GameObjects.Rectangle;
  baseX: number;
  baseY: number;
  speedY: number;
  phase: number;
}

interface RainDrop {
  line: Phaser.GameObjects.Rectangle;
  speedX: number;
  speedY: number;
  roomWidth: number;
}

const BIOME_PALETTES: Record<
  EnvironmentBiome,
  {
    skyTop: number;
    skyBottomLeft: number;
    skyBottomRight: number;
    backdropKey: string;
    floorTile: string;
    runnerColor: number;
    trimColor: number;
    motePrimary: number;
    moteSecondary: number;
    fogColor: number;
  }
> = {
  crow_forest: {
    skyTop: 0x050911,
    skyBottomLeft: 0x0e1d27,
    skyBottomRight: 0x16262e,
    backdropKey: 'bg_region_cursed_forest',
    floorTile: 'tile_forest_ground',
    runnerColor: 0x1e3a2f,
    trimColor: 0x4d7c6b,
    motePrimary: 0xbae6fd,
    moteSecondary: 0xfbbf24,
    fogColor: 0x94a3b8,
  },
  ashen_swamp: {
    skyTop: 0x050b09,
    skyBottomLeft: 0x0f2520,
    skyBottomRight: 0x1a2c24,
    backdropKey: 'bg_region_cursed_forest',
    floorTile: 'tile_swamp_ground',
    runnerColor: 0x14332a,
    trimColor: 0x10b981,
    motePrimary: 0x34d399,
    moteSecondary: 0xfbbf24,
    fogColor: 0x34d399,
  },
  outer_gates: {
    skyTop: 0x060a12,
    skyBottomLeft: 0x132030,
    skyBottomRight: 0x24121d,
    backdropKey: 'bg_region_dark_castle',
    floorTile: 'tile_stone_floor',
    runnerColor: 0x7f1d1d,
    trimColor: 0xfbbf24,
    motePrimary: 0xfbbf24,
    moteSecondary: 0xef4444,
    fogColor: 0x94a3b8,
  },
  obsidian_catacombs: {
    skyTop: 0x06080d,
    skyBottomLeft: 0x131d24,
    skyBottomRight: 0x1d121a,
    backdropKey: 'bg_region_catacombs',
    floorTile: 'tile_catacomb_bone',
    runnerColor: 0x2e2329,
    trimColor: 0x10b981,
    motePrimary: 0x34d399,
    moteSecondary: 0x38bdf8,
    fogColor: 0x6ee7b7,
  },
  abyssal_dungeons: {
    skyTop: 0x05070c,
    skyBottomLeft: 0x111722,
    skyBottomRight: 0x1b1526,
    backdropKey: 'bg_region_dungeons',
    floorTile: 'tile_dungeon_iron',
    runnerColor: 0x1e293b,
    trimColor: 0x94a3b8,
    motePrimary: 0x38bdf8,
    moteSecondary: 0xf97316,
    fogColor: 0x64748b,
  },
  frozen_peaks: {
    skyTop: 0x060b16,
    skyBottomLeft: 0x122238,
    skyBottomRight: 0x1e2236,
    backdropKey: 'bg_region_dungeons',
    floorTile: 'tile_snow_stone',
    runnerColor: 0x1e3a5f,
    trimColor: 0x38bdf8,
    motePrimary: 0x38bdf8,
    moteSecondary: 0xf8fafc,
    fogColor: 0xbae6fd,
  },
  blood_gardens: {
    skyTop: 0x0a050b,
    skyBottomLeft: 0x1e1120,
    skyBottomRight: 0x300e1c,
    backdropKey: 'bg_region_dungeons',
    floorTile: 'tile_garden_moss',
    runnerColor: 0x881337,
    trimColor: 0xf43f5e,
    motePrimary: 0xf43f5e,
    moteSecondary: 0xfbbf24,
    fogColor: 0xfda4af,
  },
  clockwork_tower: {
    skyTop: 0x0c0704,
    skyBottomLeft: 0x26160c,
    skyBottomRight: 0x361b0f,
    backdropKey: 'bg_region_clockwork_tower',
    floorTile: 'tile_spire_obsidian',
    runnerColor: 0x78350f,
    trimColor: 0xf59e0b,
    motePrimary: 0xfbbf24,
    moteSecondary: 0xf97316,
    fogColor: 0xf59e0b,
  },
  castle_nave: {
    skyTop: 0x070a12,
    skyBottomLeft: 0x161d2e,
    skyBottomRight: 0x28121f,
    backdropKey: 'bg_region_dark_castle',
    floorTile: 'tile_stone_floor',
    runnerColor: 0x7f1d1d,
    trimColor: 0xfbbf24,
    motePrimary: 0xfbbf24,
    moteSecondary: 0xef4444,
    fogColor: 0x94a3b8,
  },
  throne_halls: {
    skyTop: 0x08040d,
    skyBottomLeft: 0x220d1e,
    skyBottomRight: 0x2d0f28,
    backdropKey: 'bg_region_throne_halls',
    floorTile: 'tile_throne_marble',
    runnerColor: 0x991b1b,
    trimColor: 0xfbbf24,
    motePrimary: 0xfbbf24,
    moteSecondary: 0xc084fc,
    fogColor: 0xe11d48,
  },
  eclipse_spire: {
    skyTop: 0x0b050b,
    skyBottomLeft: 0x26101c,
    skyBottomRight: 0x33121a,
    backdropKey: 'bg_region_throne_halls',
    floorTile: 'tile_throne_marble',
    runnerColor: 0x991b1b,
    trimColor: 0xfbbf24,
    motePrimary: 0xfbbf24,
    moteSecondary: 0xa855f7,
    fogColor: 0xf59e0b,
  },
};

export class ValtherionRoomBuilder {
  public static buildRoom(
    scene: Phaser.Scene,
    room: RoomDefinition,
    worldFlags: Record<string, boolean>,
    doorLockContext?: RoomDoorLockContext
  ): BuiltRoomEnvironment {
    const { width, height, biome } = room;
    const palette = BIOME_PALETTES[biome];

    // 1. Deep Atmospheric Gradient Base (Locked vertically so HiDPI 2x zoom never clips)
    const skyBg = scene.add.graphics().setDepth(0).setScrollFactor(0, 1);
    skyBg.fillGradientStyle(
      palette.skyTop,
      palette.skyTop,
      palette.skyBottomLeft,
      palette.skyBottomRight,
      1
    );
    skyBg.fillRect(-1600, -240, width + 3200, height + 520);

    // 1a. Distant Parallax Gothic Silhouette Layer (Horizontal Parallax Only: scrollFactorY = 1)
    const distantSkyline = scene.add.graphics().setDepth(0.6).setScrollFactor(0.18, 1);
    distantSkyline.fillStyle(0x06050c, 0.72);
    for (let sx = -1050; sx < width + 900; sx += 150) {
      const spireH = 95 + (Math.abs(sx * 37) % 85);
      distantSkyline.fillTriangle(sx, 444, sx + 48, 444 - spireH, sx + 96, 444);
      distantSkyline.fillRect(sx + 26, 444 - spireH * 0.68, 44, spireH * 0.68);
      // Narrow gothic spire finial
      distantSkyline.fillTriangle(
        sx + 44,
        444 - spireH + 10,
        sx + 48,
        444 - spireH - 28,
        sx + 52,
        444 - spireH + 10
      );
    }

    // 1b. High-Resolution Custom-Painted Gothic Region Backdrop (Seamless Mirrored Panorama, scrollFactorY = 1)
    const bgTextureKey = scene.textures.exists(palette.backdropKey)
      ? palette.backdropKey
      : 'bg_region_dark_castle';
    if (scene.textures.exists(bgTextureKey)) {
      const panelW = 940;
      const panelH = 540;
      let panelIdx = -2;
      for (let bx = -panelW * 1.5; bx < width + panelW * 1.5; bx += panelW) {
        scene.add
          .image(bx, 220, bgTextureKey)
          .setDisplaySize(panelW + 6, panelH)
          .setFlipX(Math.abs(panelIdx) % 2 === 1)
          .setDepth(1)
          .setScrollFactor(0.28, 1)
          .setAlpha(0.92);
        panelIdx++;
      }
    }

    // 1c. Mid-Ground Atmospheric Colonnade / Archway Depth Plane (Horizontal Parallax Only)
    const midParallax = scene.add.graphics().setDepth(1.8).setScrollFactor(0.48, 1);
    midParallax.fillStyle(0x07060d, 0.32);
    midParallax.lineStyle(1.5, palette.trimColor, 0.14);
    for (let mx = -780; mx < width + 780; mx += 260) {
      midParallax.fillRect(mx - 14, 44, 28, 392);
      midParallax.strokeRoundedRect(mx + 14, 86, 232, 350, { tl: 96, tr: 96, bl: 0, br: 0 });
    }

    // Subtle dark-fantasy atmospheric vignette strip near the floor for foreground readability
    const depthVeil = scene.add.graphics().setDepth(2).setScrollFactor(0, 1);
    depthVeil.fillGradientStyle(0x05040a, 0x05040a, 0x05040a, 0x05040a, 0.0, 0.0, 0.42, 0.42);
    depthVeil.fillRect(-1600, 290, width + 3200, 160);

    const platforms = scene.physics.add.staticGroup();
    const movingPlatformsGroup = scene.physics.add.group({
      allowGravity: false,
      immovable: true,
    });
    const movingPlatforms: BuiltMovingPlatform[] = [];
    const hazardsGroup = scene.physics.add.staticGroup();
    const hazards: BuiltHazardEntity[] = [];
    const crows: PerchingCrowEntity[] = [];
    const grappleRings: { x: number; y: number }[] = [];

    // 2. Region-Specific Architectural Scenery & Dynamic Background Props
    this.buildBiomeScenery(scene, room, crows);

    // 3. Build Main Floor with Architectural Cross-Section & Region Trim
    const floorTileKey = scene.textures.exists(palette.floorTile)
      ? palette.floorTile
      : 'tile_stone_floor';

    for (let fx = 16; fx < width; fx += 32) {
      const tile = platforms.create(fx, 448, floorTileKey) as Phaser.Physics.Arcade.Sprite;
      tile.setDepth(18).refreshBody();

      for (let subY = 480; subY <= 736; subY += 32) {
        scene.add.image(fx, subY, 'tile_sub_masonry').setDepth(17);
      }
    }

    const floorDecor = scene.add.graphics().setDepth(18.5);
    floorDecor.lineStyle(2.5, 0x050408, 1);
    floorDecor.strokeLineShape(new Phaser.Geom.Line(0, 432, width, 432));
    for (let cx = 180; cx < width - 160; cx += 280) {
      floorDecor.fillStyle(palette.runnerColor, 0.95);
      floorDecor.fillRoundedRect(cx, 433, 68, 9, 4);
      floorDecor.lineStyle(1.4, palette.trimColor, 0.8);
      floorDecor.strokeRoundedRect(cx, 433, 68, 9, 4);
    }

    // 4. Build Multi-Tiered Integrated Architectural Stone Platforms
    const platformDecor = scene.add.graphics().setDepth(18.5);
    const isOrganicBiome =
      biome === 'crow_forest' || biome === 'ashen_swamp' || biome === 'blood_gardens';
    const isIndustrialBiome = biome === 'clockwork_tower' || biome === 'abyssal_dungeons';

    room.platforms.forEach((ledge, idx) => {
      const totalWidth = ledge.tiles * 32;
      const leftX = ledge.startX - 16;
      const rightX = leftX + totalWidth;
      const topY = ledge.y - 10;

      // Grounded Contact Drop-Shadow beneath Elevated Stone Ledge
      platformDecor.fillStyle(0x030208, 0.42);
      platformDecor.fillRoundedRect(leftX + 4, topY + 22, totalWidth - 8, 12, {
        tl: 2,
        tr: 2,
        bl: 8,
        br: 8,
      });

      // Grounded Arch-Corbel Masonry Underside (carved gothic stone soffit instead of flat box)
      platformDecor.fillStyle(0x08070f, 0.96);
      platformDecor.fillRoundedRect(leftX - 2, topY + 4, totalWidth + 4, 24, {
        tl: 3,
        tr: 3,
        bl: 10,
        br: 10,
      });

      // Sculpted Gothic Stone Brackets on both ends
      platformDecor.fillStyle(0x161b26, 0.95);
      platformDecor.fillTriangle(leftX + 2, topY + 26, leftX + 32, topY + 26, leftX + 4, topY + 48);
      platformDecor.fillTriangle(
        rightX - 32,
        topY + 26,
        rightX - 2,
        topY + 26,
        rightX - 4,
        topY + 48
      );
      platformDecor.lineStyle(1.4, palette.trimColor, 0.35);
      platformDecor.strokeLineShape(
        new Phaser.Geom.Line(leftX + 4, topY + 48, leftX + 32, topY + 26)
      );
      platformDecor.strokeLineShape(
        new Phaser.Geom.Line(rightX - 4, topY + 48, rightX - 32, topY + 26)
      );

      // Arched Stone Reliefs & Ashlar Block Lines
      platformDecor.lineStyle(1.5, 0x2c3e50, 0.85);
      platformDecor.strokeRoundedRect(leftX, topY, totalWidth, 24, 3);
      for (let gx = leftX + 24; gx < rightX - 18; gx += 32) {
        platformDecor.lineStyle(1.3, 0x334155, 0.65);
        platformDecor.strokeCircle(gx, topY + 17, 7);
        platformDecor.fillStyle(0x050408, 0.65);
        platformDecor.fillCircle(gx, topY + 17, 4.5);
      }

      // Beveled Top Coping Stone + Biome Trim Strip
      platformDecor.fillStyle(palette.runnerColor, 0.96);
      platformDecor.fillRect(leftX + 2, topY, totalWidth - 4, 5);
      platformDecor.lineStyle(1.2, palette.trimColor, 0.82);
      platformDecor.strokeLineShape(
        new Phaser.Geom.Line(leftX + 2, topY + 5, rightX - 2, topY + 5)
      );

      // Biome-Integrated Hanging Details (creeping moss/vines or hanging dungeon/clockwork chains)
      if (isOrganicBiome) {
        platformDecor.lineStyle(2, biome === 'blood_gardens' ? 0x9f1239 : 0x166534, 0.85);
        for (let vx = leftX + 18; vx < rightX - 16; vx += 38) {
          const vineLen = 14 + ((vx * 7) % 20);
          platformDecor.strokeLineShape(new Phaser.Geom.Line(vx, topY + 24, vx + 3, topY + 24 + vineLen));
          platformDecor.fillStyle(biome === 'blood_gardens' ? 0xf43f5e : 0x22c55e, 0.72);
          platformDecor.fillCircle(vx + 3, topY + 24 + vineLen, 2.5);
        }
      } else if (isIndustrialBiome) {
        platformDecor.lineStyle(1.8, biome === 'clockwork_tower' ? 0xb45309 : 0x475569, 0.75);
        for (let cx = leftX + 26; cx < rightX - 20; cx += 54) {
          const chainLen = 16 + ((cx * 11) % 18);
          platformDecor.strokeLineShape(new Phaser.Geom.Line(cx, topY + 26, cx, topY + 26 + chainLen));
          platformDecor.strokeCircle(cx, topY + 26 + chainLen + 3, 3);
        }
      }

      // Wrought-Iron Spiked Fence Railing on alternating platforms
      if (idx % 2 === 0 && totalWidth >= 128) {
        const railW = Math.min(76, totalWidth - 36);
        const railStart = leftX + 14;
        platformDecor.lineStyle(2, 0x050408, 0.95);
        platformDecor.strokeRect(railStart, topY - 22, railW, 22);
        platformDecor.lineStyle(1.4, 0x475569, 0.85);
        platformDecor.strokeLineShape(
          new Phaser.Geom.Line(railStart, topY - 16, railStart + railW, topY - 16)
        );
        for (let rx = railStart + 6; rx < railStart + railW; rx += 10) {
          platformDecor.lineStyle(1.8, 0x050408, 0.95);
          platformDecor.strokeLineShape(new Phaser.Geom.Line(rx, topY - 25, rx, topY));
        }
      }

      if (idx % 3 === 1 && scene.textures.exists('prop_bat_gargoyle_relief')) {
        scene.add
          .image(rightX - 10, topY + 26, 'prop_bat_gargoyle_relief')
          .setDepth(19)
          .setScale(0.76);
      }

      for (let i = 0; i < ledge.tiles; i++) {
        const lx = ledge.startX + i * 32;
        const p = platforms.create(lx, ledge.y, floorTileKey) as Phaser.Physics.Arcade.Sprite;
        p.setScale(1, 0.65).setDepth(18).refreshBody();
      }
    });

    // 4b. Moving Mechanical Clockwork Platforms
    for (let i = 0; i < (room.movingPlatforms || []).length; i++) {
      const mp = room.movingPlatforms[i];
      const sprite = movingPlatformsGroup.create(
        mp.x,
        mp.y,
        'tile_clockwork_platform'
      ) as Phaser.Physics.Arcade.Image;
      sprite.setDepth(19);
      const body = sprite.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setImmovable(true);
      body.setSize(124, 20);
      body.setOffset(2, 2);

      movingPlatforms.push({
        spec: mp,
        sprite,
        originX: mp.x,
        originY: mp.y,
        phaseOffset: i * 1.4,
        prevX: mp.x,
        prevY: mp.y,
      });
    }

    // 4c. Functional Stage Hazards (Iron Spikes, Blood-Briar Thorns, Abyssal Lava)
    for (const hz of room.hazards || []) {
      const texKey =
        hz.type === 'lava'
          ? 'hazard_lava'
          : hz.type === 'thorns'
          ? 'hazard_thorns'
          : 'hazard_spikes';
      if (!scene.textures.exists(texKey)) continue;

      const sprite = hazardsGroup.create(hz.x, hz.y, texKey) as Phaser.Physics.Arcade.Image;
      sprite.setDepth(20);
      sprite.refreshBody();
      const body = sprite.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(54, 14);
      body.setOffset(5, 8);

      // Subtle glowing warning pulse on lava fissures
      if (hz.type === 'lava') {
        const glow = scene.add.ellipse(hz.x, hz.y - 2, 68, 16, 0xf97316, 0.28).setDepth(19.5);
        scene.tweens.add({
          targets: glow,
          alpha: 0.52,
          yoyo: true,
          repeat: -1,
          duration: 680,
          ease: 'Sine.InOut',
        });
      }

      hazards.push({ spec: hz, sprite });
    }

    // 5. Monumental Grounded Gothic Architectural Portals & Stage Exit Doors
    const doorZones: BuiltDoorZone[] = [];
    for (const doorDef of room.doors) {
      const isEastExit = doorDef.x > width * 0.5;
      const bossLocked = Boolean(
        doorDef.requiresBossDefeatedId &&
          doorLockContext &&
          !doorLockContext.defeatedBosses.includes(doorDef.requiresBossDefeatedId)
      );
      const keyLocked = Boolean(
        doorDef.lockedByKeyId && doorLockContext && !doorLockContext.hasKey(doorDef.lockedByKeyId)
      );
      const initiallyLocked = bossLocked || keyLocked;

      const builtDoor = this.buildArchitecturalDoor(
        scene,
        doorDef,
        biome,
        palette,
        isEastExit,
        initiallyLocked
      );
      doorZones.push(builtDoor);
    }

    // 6. Secret Relic Chests
    const chests: BuiltChestEntity[] = [];
    for (const chestDef of room.chests) {
      const isOpened = Boolean(worldFlags[`chest_${chestDef.id}`]);
      const sprite = scene.add
        .sprite(chestDef.x, chestDef.y, isOpened ? 'chest_open' : 'chest_closed')
        .setDepth(21);

      if (!isOpened) {
        const glint = scene.add
          .circle(chestDef.x, chestDef.y - 6, 22, 0xfbbf24, 0.18)
          .setDepth(20);
        scene.tweens.add({
          targets: glint,
          alpha: 0.34,
          scale: 1.18,
          yoyo: true,
          repeat: -1,
          duration: 900,
        });
      }

      chests.push({ definition: chestDef, sprite, isOpened });
    }

    // 7. Collectible Stage Pickups
    const pickups = this.spawnStageFieldPickups(scene, room, worldFlags);

    // 8. Living World Atmosphere: Multi-Depth Fog, Ambient Sky Creatures, Swaying Foliage, Light Shafts & Weather
    this.spawnAtmosphericParticles(scene, width, palette.motePrimary, palette.moteSecondary);
    this.spawnMultiDepthParallaxFog(scene, width, palette.fogColor, Boolean(room.hasGroundFog));
    this.spawnBackgroundAmbientCreatures(scene, width, biome, palette.motePrimary);
    this.spawnDynamicBiomeLife(scene, width, biome, palette.trimColor);
    if (room.hasRainAndLightning) {
      this.spawnOutdoorRainAndLightning(scene, width, height, biome === 'frozen_peaks');
    }

    // Subtle Foreground Silhouette Framing Pillars (Horizontal Parallax Only, pinned to ceiling)
    const fgFrame = scene.add.graphics().setDepth(30).setScrollFactor(1.12, 1);
    fgFrame.fillStyle(0x040308, 0.52);
    for (let fgx = 320; fgx < width * 1.15; fgx += 780) {
      fgFrame.fillTriangle(fgx - 28, 34, fgx + 28, 34, fgx, 94);
    }

    return {
      platforms,
      movingPlatformsGroup,
      movingPlatforms,
      hazardsGroup,
      hazards,
      doorZones,
      chests,
      pickups,
      crows,
      grappleRings,
    };
  }

  /**
   * Constructs a grounded monumental gothic stone & iron portal integrated directly into
   * the stage floor (y = 432) with biome-matched stonework, hinged double doors, rune sconces,
   * optional seal chains, and full unlock + open animations.
   */
  private static buildArchitecturalDoor(
    scene: Phaser.Scene,
    doorDef: RoomDoorTransition,
    biome: EnvironmentBiome,
    palette: {
      runnerColor: number;
      trimColor: number;
      motePrimary: number;
    },
    isEastExit: boolean,
    initiallyLocked: boolean
  ): BuiltDoorZone {
    const floorY = 432;
    const cx = doorDef.x;
    const archTopY = floorY - 146;
    const stoneDark =
      biome === 'throne_halls' || biome === 'eclipse_spire'
        ? 0x1c1022
        : biome === 'clockwork_tower'
        ? 0x26170c
        : biome === 'crow_forest' || biome === 'ashen_swamp'
        ? 0x132220
        : 0x141a24;
    const stoneMid =
      biome === 'throne_halls' || biome === 'eclipse_spire'
        ? 0x3b1838
        : biome === 'clockwork_tower'
        ? 0x5c3415
        : biome === 'crow_forest' || biome === 'ashen_swamp'
        ? 0x243b35
        : 0x2a3648;
    const trimAccent = isEastExit ? 0xd4a33b : 0x38bdf8;
    const woodLeafColor =
      biome === 'abyssal_dungeons'
        ? 0x1e293b
        : biome === 'throne_halls' || biome === 'eclipse_spire'
        ? 0x3f0d1c
        : 0x221712;

    // 1. Projected Ground Shadow & Luminous Inner Passage (revealed as double doors part)
    const groundShadow = scene.add.ellipse(cx, floorY + 2, 118, 12, 0x020206, 0.72).setDepth(15.2);
    void groundShadow;

    const passageBg = scene.add.graphics().setDepth(15.5);
    passageBg.fillStyle(0x05030a, 1);
    passageBg.fillRoundedRect(cx - 34, archTopY + 20, 68, 126, { tl: 34, tr: 34, bl: 0, br: 0 });

    const portalInnerGlow = scene.add
      .ellipse(cx, floorY - 58, 54, 108, isEastExit ? 0xfbbf24 : 0x38bdf8, initiallyLocked ? 0.04 : 0.14)
      .setDepth(15.7);

    // 2. Left & Right Hinged Iron-Bound Door Leaves (slide open cleanly on interaction)
    const createDoorLeaf = (side: -1 | 1): Phaser.GameObjects.Container => {
      const leafX = cx + side * 17;
      const leaf = scene.add.container(leafX, floorY - 62).setDepth(16.1);
      const g = scene.add.graphics();

      // Heavy timber/iron door panel
      g.fillStyle(woodLeafColor, 1);
      g.fillRoundedRect(-17, -62, 34, 124, {
        tl: side === -1 ? 26 : 0,
        tr: side === 1 ? 26 : 0,
        bl: 0,
        br: 0,
      });
      g.lineStyle(2, 0x050408, 1);
      g.strokeRoundedRect(-17, -62, 34, 124, {
        tl: side === -1 ? 26 : 0,
        tr: side === 1 ? 26 : 0,
        bl: 0,
        br: 0,
      });

      // Vertical plank seams / dungeon iron bars
      if (biome === 'abyssal_dungeons') {
        g.lineStyle(2, 0x64748b, 0.85);
        g.strokeLineShape(new Phaser.Geom.Line(-6, -54, -6, 60));
        g.strokeLineShape(new Phaser.Geom.Line(6, -54, 6, 60));
      } else {
        g.lineStyle(1.4, 0x0b0910, 0.78);
        g.strokeLineShape(new Phaser.Geom.Line(-5, -56, -5, 62));
        g.strokeLineShape(new Phaser.Geom.Line(6, -56, 6, 62));
      }

      // Wrought-iron horizontal hinge straps & bolts
      for (const strapY of [-30, 8, 42]) {
        g.fillStyle(0x111827, 1);
        g.fillRect(-16, strapY, 32, 6);
        g.lineStyle(1, trimAccent, 0.55);
        g.strokeRect(-16, strapY, 32, 6);
        g.fillStyle(trimAccent, 0.9);
        g.fillCircle(-10, strapY + 3, 1.6);
        g.fillCircle(10, strapY + 3, 1.6);
      }

      // Ornate ring pull handle near center seam
      const handleX = side === -1 ? 9 : -9;
      g.lineStyle(2.2, trimAccent, 0.95);
      g.strokeCircle(handleX, 12, 4.5);

      leaf.add(g);
      return leaf;
    };

    const leftLeaf = createDoorLeaf(-1);
    const rightLeaf = createDoorLeaf(1);

    // 3. Carved Stone Archway Frame, Fluted Jamb Pillars, Keystone & Stepped Floor Plinth
    const frameG = scene.add.graphics().setDepth(16.6);

    // Outer gothic arch stone surround
    frameG.fillStyle(0x050408, 1);
    frameG.fillRoundedRect(cx - 56, archTopY - 6, 112, 152, { tl: 54, tr: 54, bl: 0, br: 0 });
    frameG.fillStyle(stoneDark, 1);
    frameG.fillRoundedRect(cx - 52, archTopY - 2, 104, 148, { tl: 50, tr: 50, bl: 0, br: 0 });

    // Cut-out inner doorway contour (pillars frame around the leaves)
    // Left & Right Stone Jamb Pillars
    for (const side of [-1, 1]) {
      const px = cx + side * 42;
      frameG.fillStyle(stoneMid, 1);
      frameG.fillRect(px - 10, archTopY + 36, 20, 108);
      frameG.lineStyle(1.8, 0x050408, 1);
      frameG.strokeRect(px - 10, archTopY + 36, 20, 108);
      // Stone mortar lines
      frameG.lineStyle(1.2, 0x0b0a12, 0.72);
      for (let my = archTopY + 54; my < floorY - 12; my += 18) {
        frameG.strokeLineShape(new Phaser.Geom.Line(px - 10, my, px + 10, my));
      }
      // Carved stone pillar capital
      frameG.fillStyle(stoneMid, 1);
      frameG.fillRect(px - 13, archTopY + 30, 26, 9);
      frameG.lineStyle(1.4, trimAccent, 0.65);
      frameG.strokeRect(px - 13, archTopY + 30, 26, 9);
    }

    // Pointed Gothic Arch Lintel & Moulding
    frameG.lineStyle(5, stoneMid, 1);
    frameG.strokeRoundedRect(cx - 42, archTopY + 6, 84, 140, { tl: 42, tr: 42, bl: 0, br: 0 });
    frameG.lineStyle(2, trimAccent, initiallyLocked ? 0.45 : 0.92);
    frameG.strokeRoundedRect(cx - 36, archTopY + 14, 72, 132, { tl: 36, tr: 36, bl: 0, br: 0 });

    // Sculpted Keystone Crest at Arch Apex
    frameG.fillStyle(stoneMid, 1);
    frameG.fillTriangle(cx - 12, archTopY + 2, cx + 12, archTopY + 2, cx, archTopY + 24);
    frameG.lineStyle(1.8, trimAccent, 0.95);
    frameG.strokeTriangle(cx - 12, archTopY + 2, cx + 12, archTopY + 2, cx, archTopY + 24);

    // Biome-specific architectural accents on archway
    if (biome === 'crow_forest' || biome === 'ashen_swamp' || biome === 'blood_gardens') {
      const vineCol = biome === 'blood_gardens' ? 0xbe123c : 0x15803d;
      frameG.lineStyle(2.4, vineCol, 0.9);
      frameG.strokeLineShape(new Phaser.Geom.Line(cx - 46, archTopY + 22, cx - 34, archTopY + 64));
      frameG.strokeLineShape(new Phaser.Geom.Line(cx + 46, archTopY + 18, cx + 36, archTopY + 58));
      frameG.fillStyle(vineCol, 0.85);
      frameG.fillCircle(cx - 40, archTopY + 38, 4);
      frameG.fillCircle(cx + 42, archTopY + 34, 4);
    } else if (biome === 'clockwork_tower') {
      frameG.lineStyle(2, 0xf59e0b, 0.9);
      frameG.strokeCircle(cx, archTopY + 10, 9);
    } else if (biome === 'obsidian_catacombs') {
      frameG.fillStyle(0xe2e8f0, 0.88);
      frameG.fillCircle(cx, archTopY + 11, 5.5);
    }

    // Grounded Stepped Stone Plinth Base firmly anchored to Floor (y = 432)
    frameG.fillStyle(stoneDark, 1);
    frameG.fillRect(cx - 60, floorY - 10, 120, 10);
    frameG.fillStyle(stoneMid, 1);
    frameG.fillRect(cx - 54, floorY - 14, 108, 6);
    frameG.lineStyle(1.6, 0x050408, 1);
    frameG.strokeRect(cx - 60, floorY - 10, 120, 10);
    frameG.lineStyle(1.2, palette.trimColor, 0.55);
    frameG.strokeLineShape(new Phaser.Geom.Line(cx - 54, floorY - 14, cx + 54, floorY - 14));

    // Twin Archway Rune Braziers / Glow Nodes
    const runeGlowLeft = scene.add
      .circle(cx - 42, archTopY + 24, 6.5, initiallyLocked ? 0xef4444 : trimAccent, initiallyLocked ? 0.45 : 0.85)
      .setDepth(16.8);
    const runeGlowRight = scene.add
      .circle(cx + 42, archTopY + 24, 6.5, initiallyLocked ? 0xef4444 : trimAccent, initiallyLocked ? 0.45 : 0.85)
      .setDepth(16.8);
    const keystoneGem = scene.add
      .circle(cx, archTopY + 11, 4.2, initiallyLocked ? 0xef4444 : 0xfef08a, 0.92)
      .setDepth(16.9);

    scene.tweens.add({
      targets: [runeGlowLeft, runeGlowRight, keystoneGem],
      scale: 1.24,
      alpha: 0.55,
      yoyo: true,
      repeat: -1,
      duration: 950,
      ease: 'Sine.InOut',
    });

    // 4. Optional Boss/Key Seal Chains Overlay (visible only while locked)
    const lockOverlay = scene.add.container(cx, floorY - 64).setDepth(17.2);
    const lockG = scene.add.graphics();
    // Crossed heavy wrought-iron seal chains
    lockG.lineStyle(5, 0x050408, 0.95);
    lockG.strokeLineShape(new Phaser.Geom.Line(-34, -32, 34, 34));
    lockG.strokeLineShape(new Phaser.Geom.Line(34, -32, -34, 34));
    lockG.lineStyle(2.6, 0x64748b, 0.92);
    lockG.strokeLineShape(new Phaser.Geom.Line(-34, -32, 34, 34));
    lockG.strokeLineShape(new Phaser.Geom.Line(34, -32, -34, 34));
    // Crimson Arcane Padlock Seal
    lockG.fillStyle(0x450a0a, 1);
    lockG.fillCircle(0, 0, 14);
    lockG.lineStyle(2.4, 0xef4444, 0.95);
    lockG.strokeCircle(0, 0, 14);
    lockG.fillStyle(0xfca5a5, 0.9);
    lockG.fillCircle(0, 0, 4.5);
    lockOverlay.add(lockG);
    lockOverlay.setVisible(initiallyLocked);

    const zone = scene.add.zone(cx, floorY - 64, 86, 134);
    scene.physics.add.existing(zone, true);

    const builtDoor: BuiltDoorZone = {
      definition: doorDef,
      zone,
      isEastExit,
      isLocked: initiallyLocked,
      isOpened: false,
      playLockedShake: () => {
        if (!lockOverlay.active) return;
        scene.tweens.add({
          targets: lockOverlay,
          x: cx + 5,
          yoyo: true,
          repeat: 3,
          duration: 45,
          onComplete: () => {
            if (lockOverlay.active) lockOverlay.setX(cx);
          },
        });
      },
      playUnlockAnimation: () => {
        if (!builtDoor.isLocked) return;
        builtDoor.isLocked = false;

        // Shatter seal chains with golden-crimson sparks
        if (lockOverlay.active) {
          scene.tweens.add({
            targets: lockOverlay,
            scale: 1.55,
            alpha: 0,
            duration: 440,
            ease: 'Back.In',
            onComplete: () => {
              if (lockOverlay.active) lockOverlay.setVisible(false);
            },
          });
        }

        // Ignite runes to warm antique gold
        runeGlowLeft.setFillStyle(trimAccent, 0.95);
        runeGlowRight.setFillStyle(trimAccent, 0.95);
        keystoneGem.setFillStyle(0xfef08a, 1);
        portalInnerGlow.setFillStyle(trimAccent, 0.24);

        const burst = scene.add.circle(cx, floorY - 64, 24, 0xfbbf24, 0.55).setDepth(17.5);
        scene.tweens.add({
          targets: burst,
          scale: 3.1,
          alpha: 0,
          duration: 540,
          ease: 'Cubic.Out',
          onComplete: () => burst.destroy(),
        });

        for (let i = 0; i < 10; i++) {
          const spark = scene.add
            .circle(cx, floorY - 64, Phaser.Math.FloatBetween(2, 4), i % 2 === 0 ? 0xfef08a : 0xef4444, 0.95)
            .setDepth(17.6);
          const angle = (i / 10) * Math.PI * 2;
          scene.tweens.add({
            targets: spark,
            x: cx + Math.cos(angle) * Phaser.Math.Between(34, 62),
            y: floorY - 64 + Math.sin(angle) * Phaser.Math.Between(34, 62),
            alpha: 0,
            duration: 480,
            ease: 'Quad.Out',
            onComplete: () => spark.destroy(),
          });
        }
      },
      playOpenAnimation: () => {
        if (builtDoor.isOpened) return;
        builtDoor.isOpened = true;

        // Slide/part both bolted double-door leaves smoothly outward into the stone jambs
        scene.tweens.add({
          targets: leftLeaf,
          x: cx - 34,
          scaleX: 0.22,
          alpha: 0.72,
          duration: 620,
          ease: 'Cubic.InOut',
        });
        scene.tweens.add({
          targets: rightLeaf,
          x: cx + 34,
          scaleX: 0.22,
          alpha: 0.72,
          duration: 620,
          ease: 'Cubic.InOut',
        });

        // Radiant mystical interior light spills from the open archway
        scene.tweens.add({
          targets: portalInnerGlow,
          alpha: 0.78,
          scaleX: 1.24,
          scaleY: 1.12,
          duration: 600,
          ease: 'Quad.Out',
        });

        for (let i = 0; i < 8; i++) {
          const wisp = scene.add
            .circle(
              cx + Phaser.Math.Between(-20, 20),
              floorY - Phaser.Math.Between(18, 92),
              Phaser.Math.FloatBetween(2, 3.8),
              isEastExit ? 0xfef08a : 0x7dd3fc,
              0.85
            )
            .setDepth(17.4);
          scene.tweens.add({
            targets: wisp,
            y: wisp.y - Phaser.Math.Between(38, 72),
            alpha: 0,
            duration: Phaser.Math.Between(480, 780),
            ease: 'Quad.Out',
            onComplete: () => wisp.destroy(),
          });
        }
      },
    };

    return builtDoor;
  }

  private static buildBiomeScenery(
    scene: Phaser.Scene,
    room: RoomDefinition,
    crows: PerchingCrowEntity[]
  ): void {
    const { width, biome } = room;

    if (biome === 'clockwork_tower') {
      // TORRE DO RELÓGIO: Giant Rotating Brass Gears, Vertical Iron Chains & Stained Arches
      const rotatingGears: Phaser.GameObjects.Container[] = [];
      for (let gx = -360; gx < width + 440; gx += 440) {
        const gy = Math.abs(gx) % 880 === 280 ? 188 : 282;
        const radius = Math.abs(gx) % 880 === 280 ? 96 : 72;
        const gearContainer = scene.add.container(gx, gy).setDepth(4).setScrollFactor(0.55, 1);
        const gg = scene.add.graphics();
        gg.lineStyle(12, 0x050408, 0.85);
        gg.strokeCircle(0, 0, radius);
        gg.lineStyle(8, 0x92400e, 0.8);
        gg.strokeCircle(0, 0, radius);
        gg.lineStyle(3, 0xfbbf24, 0.65);
        gg.strokeCircle(0, 0, radius - 16);
        for (let a = 0; a < 360; a += 45) {
          const rad = Phaser.Math.DegToRad(a);
          gg.lineStyle(5, 0x78350f, 0.8);
          gg.strokeLineShape(
            new Phaser.Geom.Line(0, 0, Math.cos(rad) * radius, Math.sin(rad) * radius)
          );
          gg.fillStyle(0xb45309, 0.9);
          gg.fillCircle(Math.cos(rad) * (radius + 6), Math.sin(rad) * (radius + 6), 5);
        }
        gearContainer.add(gg);
        rotatingGears.push(gearContainer);
      }

      // Smooth continuous clockwork gear rotation (cleaned up on room shutdown)
      this.bindRoomUpdate(scene, (_time: number, delta: number) => {
        rotatingGears.forEach((g, i) => {
          if (!g.active) return;
          g.rotation += (i % 2 === 0 ? 1 : -1) * 0.00035 * delta;
        });
      });

      const chainG = scene.add.graphics().setDepth(5);
      for (let tx = 220; tx < width - 160; tx += 360) {
        chainG.lineStyle(4, 0x050408, 0.9);
        chainG.strokeLineShape(new Phaser.Geom.Line(tx - 48, 34, tx - 48, 432));
        chainG.lineStyle(2, 0xb45309, 0.72);
        chainG.strokeLineShape(new Phaser.Geom.Line(tx - 48, 34, tx - 48, 432));

        scene.add.image(tx, 248, 'tile_gothic_column').setDepth(6);
        this.spawnAnimatedTorch(scene, tx, 265, 0xf59e0b);
      }
    } else if (biome === 'abyssal_dungeons' || biome === 'blood_gardens' || biome === 'frozen_peaks') {
      // MASMORRAS ABISSAIS: Iron Prison Bars, Hanging Gibbet Cages & Cold Iron Torches
      const dungG = scene.add.graphics().setDepth(5);
      for (let dx = 240; dx < width - 200; dx += 380) {
        // Arched Dungeon Cell Bars
        dungG.fillStyle(0x05040a, 0.72);
        dungG.fillRoundedRect(dx - 55, 160, 110, 220, 44);
        dungG.lineStyle(3, 0x334155, 0.9);
        dungG.strokeRoundedRect(dx - 55, 160, 110, 220, 44);
        for (let bx = dx - 40; bx <= dx + 40; bx += 16) {
          dungG.lineStyle(2.5, 0x1e293b, 0.95);
          dungG.strokeLineShape(new Phaser.Geom.Line(bx, 175, bx, 380));
        }

        // Hanging Iron Cage from Ceiling
        const cageX = dx + 140;
        const cageY = 148 + (dx % 760 === 240 ? 28 : 0);
        dungG.lineStyle(2.5, 0x050408, 0.95);
        dungG.strokeLineShape(new Phaser.Geom.Line(cageX, 34, cageX, cageY - 26));
        dungG.strokeRect(cageX - 20, cageY - 26, 40, 54);
        dungG.lineStyle(1.4, 0x64748b, 0.8);
        dungG.strokeLineShape(new Phaser.Geom.Line(cageX - 8, cageY - 26, cageX - 8, cageY + 28));
        dungG.strokeLineShape(new Phaser.Geom.Line(cageX + 8, cageY - 26, cageX + 8, cageY + 28));

        scene.add.image(dx - 88, 250, 'tile_gothic_column').setDepth(6);
        this.spawnAnimatedTorch(scene, dx - 88, 265);
      }
    } else if (biome === 'obsidian_catacombs' || biome === 'ashen_swamp') {
      // CATACUMBAS SUBTERRÂNEAS: Crypt Skull Arches, Angular Rubble & Emerald Soul Braziers
      const ruinG = scene.add.graphics().setDepth(5);
      for (let rx = 280; rx < width - 260; rx += 460) {
        ruinG.fillStyle(0x131d24, 0.72);
        ruinG.fillRoundedRect(rx - 75, 118, 150, 252, 68);
        ruinG.lineStyle(5, 0x1e2f38, 0.95);
        ruinG.strokeRoundedRect(rx - 75, 118, 150, 252, 68);
        ruinG.lineStyle(2.5, 0x050408, 1);
        ruinG.strokeRoundedRect(rx - 78, 116, 156, 256, 70);

        // Angular Stone Rubble Pile
        const pileX = rx + 40;
        const boulders = [
          { dx: -52, dy: 412, w: 32, h: 20 },
          { dx: -24, dy: 398, w: 36, h: 34 },
          { dx: 6, dy: 390, w: 40, h: 42 },
          { dx: 36, dy: 406, w: 32, h: 26 },
        ];
        for (const b of boulders) {
          ruinG.fillStyle(0x050408, 1);
          ruinG.fillRect(pileX + b.dx - 2, b.dy - 2, b.w + 4, b.h + 4);
          ruinG.fillStyle(0x28404f, 1);
          ruinG.fillRect(pileX + b.dx, b.dy, b.w, b.h);
          ruinG.fillStyle(0x648799, 1);
          ruinG.fillRect(pileX + b.dx + 2, b.dy + 2, b.w - 8, 5);
        }

        scene.add.image(rx - 95, 248, 'tile_gothic_column').setDepth(6);
        this.spawnAnimatedTorch(scene, rx - 95, 250, 0x34d399);
      }
    } else if (biome === 'crow_forest') {
      // FLORESTA AMALDIÇOADA: Twisted Tree Trunks, Wrought-Iron Cemetery Fences & Perched Crows
      const forestG = scene.add.graphics().setDepth(5);
      for (let fx = 180; fx < width - 160; fx += 340) {
        // Wrought-iron graveyard fence
        forestG.lineStyle(2.5, 0x050408, 0.95);
        forestG.strokeRect(fx + 26, 386, 136, 46);
        for (let px = fx + 40; px < fx + 158; px += 16) {
          forestG.strokeLineShape(new Phaser.Geom.Line(px, 376, px, 432));
        }

        // Twisted Gothic Tree Trunk Silhouette
        forestG.fillStyle(0x080c12, 0.92);
        forestG.fillRect(fx - 18, 90, 36, 342);
        forestG.fillTriangle(fx - 16, 180, fx - 72, 118, fx - 8, 152);
        forestG.fillTriangle(fx + 14, 155, fx + 78, 96, fx + 18, 130);

        this.spawnAnimatedTorch(scene, fx + 24, 342);

        const crowSprite = scene.add
          .sprite(fx + 64, 372, 'crow_perch_0')
          .setDepth(22)
          .setFlipX(fx % 680 === 0);
        crowSprite.play('crow-perch');
        crows.push({ sprite: crowSprite, hasFlown: false });
      }
    } else if (biome === 'throne_halls' || biome === 'eclipse_spire') {
      // SALÕES DO TRONO: Monumental Stained Glass, Crimson Royal Banners & Gilded Columns
      const throneG = scene.add.graphics().setDepth(5);
      for (let tx = 220; tx < width - 180; tx += 360) {
        scene.add.image(tx, 248, 'tile_gothic_column').setDepth(6);
        this.spawnAnimatedTorch(scene, tx + 48, 272);

        scene.add.image(tx + 180, 214, 'tile_stained_window').setDepth(4).setAlpha(0.92);

        // Tall Crimson & Gold Sovereign Banner
        throneG.fillStyle(0x050408, 1);
        throneG.fillRect(tx - 16, 90, 32, 128);
        throneG.fillStyle(0x7f1d1d, 1);
        throneG.fillRect(tx - 13, 93, 26, 118);
        throneG.lineStyle(2, 0xfbbf24, 0.9);
        throneG.strokeRect(tx - 13, 93, 26, 118);
        throneG.fillStyle(0xfbbf24, 0.95);
        throneG.fillCircle(tx, 145, 7);
      }
    } else {
      // CASTELO SOMBRIO: Heraldic Tapestries, Gold-Framed Mirrors & Gothic Pillars
      const hallG = scene.add.graphics().setDepth(5);
      for (let hx = 220; hx < width - 180; hx += 340) {
        scene.add.image(hx, 248, 'tile_gothic_column').setDepth(6);
        this.spawnAnimatedTorch(scene, hx + 68, 272);

        if (hx % 680 === 220) {
          const tx = hx + 170;
          const ty = 195;
          hallG.fillStyle(0x050408, 1);
          hallG.fillRect(tx - 64, ty - 40, 128, 80);
          hallG.fillStyle(0x28404f, 1);
          hallG.fillRect(tx - 60, ty - 36, 120, 72);
          hallG.lineStyle(3, 0xfbbf24, 0.85);
          hallG.strokeRect(tx - 60, ty - 36, 120, 72);
        } else {
          const mx = hx + 170;
          const my = 215;
          hallG.fillStyle(0x050408, 1);
          hallG.fillRoundedRect(mx - 28, my - 46, 56, 92, 16);
          hallG.fillStyle(0x311026, 1);
          hallG.fillRoundedRect(mx - 23, my - 40, 46, 80, 12);
          hallG.lineStyle(3, 0xfbbf24, 0.92);
          hallG.strokeRoundedRect(mx - 24, my - 42, 48, 84, 14);
        }
      }
    }

    // Architectural Ceiling Border
    const ceilingGraphics = scene.add.graphics().setDepth(18);
    ceilingGraphics.fillStyle(0x050408, 1);
    ceilingGraphics.fillRect(0, 0, width, 34);
    ceilingGraphics.lineStyle(2, 0x385361, 0.72);
    ceilingGraphics.strokeLineShape(new Phaser.Geom.Line(0, 34, width, 34));
  }

  private static spawnStageFieldPickups(
    scene: Phaser.Scene,
    room: RoomDefinition,
    worldFlags: Record<string, boolean>
  ): BuiltFieldPickup[] {
    const weaponsCycle = [
      'daggers_carmilla_fang',
      'whip_silver_vesper',
      'scythe_blood_moon',
      'catalyst_abyssal_grimoire',
      'greatsword_crimson_vesper',
    ];

    const p1 = room.platforms[1] || { startX: 600, tiles: 5, y: 310 };
    const p3 = room.platforms[3] || { startX: 1200, tiles: 5, y: 280 };
    const p6 = room.platforms[6] || { startX: 2050, tiles: 5, y: 300 };
    const p9 = room.platforms[Math.min(9, Math.max(0, room.platforms.length - 1))] || {
      startX: 2850,
      tiles: 5,
      y: 290,
    };

    const weaponA = weaponsCycle[(room.stageNumber - 1) % weaponsCycle.length];
    const weaponB = weaponsCycle[(room.stageNumber + 1) % weaponsCycle.length];

    const specs: { flagId: string; itemId: string; x: number; y: number }[] = [
      {
        flagId: `pickup_s${room.stageNumber}_blood_1`,
        itemId: 'elixir_sanguine_draught',
        x: p1.startX + 48,
        y: p1.y - 26,
      },
      {
        flagId: `pickup_s${room.stageNumber}_weapon_1`,
        itemId: weaponA,
        x: p3.startX + 48,
        y: p3.y - 28,
      },
      {
        flagId: `pickup_s${room.stageNumber}_power_1`,
        itemId: 'elixir_umbral_nectar',
        x: p6.startX + 48,
        y: p6.y - 26,
      },
      {
        flagId: `pickup_s${room.stageNumber}_weapon_2`,
        itemId: weaponB,
        x: p9.startX + 48,
        y: p9.y - 28,
      },
      {
        flagId: `pickup_s${room.stageNumber}_blood_2`,
        itemId:
          room.stageNumber % 5 === 0
            ? 'elixir_eclipse_sovereign'
            : 'elixir_sanguine_draught',
        x: room.width - 540,
        y: 386,
      },
    ];

    const built: BuiltFieldPickup[] = [];
    for (const sp of specs) {
      if (worldFlags[sp.flagId]) continue;

      const isBlood = sp.itemId === 'elixir_sanguine_draught';
      const isPower =
        sp.itemId === 'elixir_umbral_nectar' || sp.itemId === 'elixir_eclipse_sovereign';
      const texKey = isBlood
        ? 'pickup_blood_potion'
        : isPower
        ? 'pickup_power_potion'
        : 'pickup_weapon_relic';
      const haloColor = isBlood ? 0xef4444 : isPower ? 0x38bdf8 : 0xfbbf24;

      const halo = scene.add.circle(sp.x, sp.y, 18, haloColor, 0.24).setDepth(21);
      const sprite = scene.add.sprite(sp.x, sp.y, texKey).setDepth(22);

      scene.tweens.add({
        targets: [sprite, halo],
        y: sp.y - 6,
        yoyo: true,
        repeat: -1,
        duration: 950,
        ease: 'Sine.InOut',
      });

      built.push({
        pickupFlagId: sp.flagId,
        itemId: sp.itemId,
        quantity: 1,
        sprite,
        halo,
        isCollected: false,
      });
    }

    return built;
  }

  /**
   * Binds a room-scoped UPDATE callback that automatically unregisters when the scene shuts down,
   * preventing listener accumulation across all 50 stages.
   */
  private static bindRoomUpdate(
    scene: Phaser.Scene,
    handler: (time: number, delta: number) => void
  ): void {
    scene.events.on(Phaser.Scenes.Events.UPDATE, handler);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.events.off(Phaser.Scenes.Events.UPDATE, handler);
    });
  }

  private static spawnAnimatedTorch(
    scene: Phaser.Scene,
    x: number,
    y: number,
    lightColor = 0xf59e0b
  ): void {
    const torch = scene.add.sprite(x, y, 'tile_torch_frame_0').setDepth(7);
    torch.play('torch-burn');

    const flickerDuration = Phaser.Math.Between(360, 580);

    if (scene.textures.exists('fx_soft_radial_glow')) {
      // Soft additive radial torchlight pool illuminating nearby gothic stonework
      const outerGlow = scene.add
        .image(x, y - 8, 'fx_soft_radial_glow')
        .setDisplaySize(164, 164)
        .setTint(lightColor)
        .setAlpha(0.32)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(8);
      const coreGlow = scene.add
        .image(x, y - 10, 'fx_soft_radial_glow')
        .setDisplaySize(66, 66)
        .setTint(0xfef08a)
        .setAlpha(0.46)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(8.1);
      // Warm additive floor light bounce beneath each candelabra
      const floorGlow = scene.add
        .image(x, 429, 'fx_soft_radial_glow')
        .setDisplaySize(132, 26)
        .setTint(lightColor)
        .setAlpha(0.24)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(18.2);

      scene.tweens.add({
        targets: [outerGlow, coreGlow],
        scaleX: '*=1.08',
        scaleY: '*=1.08',
        alpha: '+=0.08',
        yoyo: true,
        repeat: -1,
        duration: flickerDuration,
        ease: 'Sine.InOut',
      });
      scene.tweens.add({
        targets: floorGlow,
        alpha: 0.34,
        scaleX: '*=1.09',
        yoyo: true,
        repeat: -1,
        duration: flickerDuration + 95,
        ease: 'Sine.InOut',
      });
    } else {
      const outerHalo = scene.add
        .circle(x, y - 6, 54, lightColor, 0.14)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(8);
      const innerHalo = scene.add
        .circle(x, y - 6, 20, 0xfef08a, 0.24)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(8);
      scene.tweens.add({
        targets: [outerHalo, innerHalo],
        scale: Phaser.Math.FloatBetween(1.06, 1.14),
        alpha: '+=0.05',
        yoyo: true,
        repeat: -1,
        duration: flickerDuration,
        ease: 'Sine.InOut',
      });
    }
  }

  /**
   * Multi-depth parallax mist drifting at distinct speeds across far, mid, and ground planes.
   */
  private static spawnMultiDepthParallaxFog(
    scene: Phaser.Scene,
    roomWidth: number,
    fogColor: number,
    denseGroundFog: boolean
  ): void {
    // 1. Far misty horizon veil (horizontal parallax only: scrollFactorY = 1)
    for (let fx = -760; fx < roomWidth + 760; fx += 380) {
      const farMist = scene.add
        .ellipse(fx, 372, 360, 68, fogColor, denseGroundFog ? 0.09 : 0.05)
        .setDepth(2.6)
        .setScrollFactor(0.32, 1);
      scene.tweens.add({
        targets: farMist,
        x: fx + 70,
        alpha: denseGroundFog ? 0.14 : 0.09,
        yoyo: true,
        repeat: -1,
        duration: Phaser.Math.Between(5200, 7400),
        ease: 'Sine.InOut',
      });
    }

    // 2. Mid-depth drifting fog ribbon (horizontal parallax only: scrollFactorY = 1)
    for (let fx = -680; fx < roomWidth + 680; fx += 340) {
      const midMist = scene.add
        .ellipse(fx, 412, 290, 40, fogColor, denseGroundFog ? 0.1 : 0.05)
        .setDepth(13.5)
        .setScrollFactor(0.72, 1);
      scene.tweens.add({
        targets: midMist,
        x: fx - 64,
        alpha: denseGroundFog ? 0.15 : 0.1,
        yoyo: true,
        repeat: -1,
        duration: Phaser.Math.Between(4000, 5800),
        ease: 'Sine.InOut',
      });
    }

    // 3. Foreground ground mist wisps when the stage calls for ground fog
    if (denseGroundFog) {
      this.spawnDriftingGroundFog(scene, roomWidth, fogColor);
    }
  }

  /**
   * Lightweight silhouetted bats, distant ravens, or catacomb soul-wisps gliding in the background sky.
   */
  private static spawnBackgroundAmbientCreatures(
    scene: Phaser.Scene,
    roomWidth: number,
    biome: EnvironmentBiome,
    accentColor: number
  ): void {
    const isUnderground = biome === 'obsidian_catacombs' || biome === 'abyssal_dungeons';
    const creatureCount = 6;
    const flyers: {
      container: Phaser.GameObjects.Container;
      leftWing?: Phaser.GameObjects.Triangle;
      rightWing?: Phaser.GameObjects.Triangle;
      speedX: number;
      baseY: number;
      phase: number;
    }[] = [];

    for (let i = 0; i < creatureCount; i++) {
      const startX = Phaser.Math.Between(-360, Math.max(700, Math.round(roomWidth * 0.75)));
      const baseY = Phaser.Math.Between(96, 230);
      const dir = i % 2 === 0 ? 1 : -1;
      const container = scene.add
        .container(startX, baseY)
        .setDepth(3.4)
        .setScrollFactor(0.42, 1)
        .setAlpha(isUnderground ? 0.52 : 0.78);

      if (isUnderground) {
        // Drifting catacomb/dungeon ghostly ember-wisp
        const core = scene.add.circle(0, 0, 3.2, accentColor, 0.85);
        const halo = scene.add.circle(0, 0, 9, accentColor, 0.22);
        container.add([halo, core]);
        flyers.push({
          container,
          speedX: dir * Phaser.Math.FloatBetween(0.28, 0.58),
          baseY,
          phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        });
      } else {
        // Silhouetted gothic bat / raven with animated flapping wings
        const scale = Phaser.Math.FloatBetween(0.7, 1.12);
        const body = scene.add.ellipse(0, 0, 5 * scale, 3.2 * scale, 0x07050c, 1);
        const leftWing = scene.add.triangle(
          -6 * scale,
          -1,
          0,
          3 * scale,
          8 * scale,
          0,
          6 * scale,
          5 * scale,
          0x090711,
          1
        );
        const rightWing = scene.add.triangle(
          6 * scale,
          -1,
          8 * scale,
          3 * scale,
          0,
          0,
          2 * scale,
          5 * scale,
          0x090711,
          1
        );
        container.add([leftWing, rightWing, body]);
        flyers.push({
          container,
          leftWing,
          rightWing,
          speedX: dir * Phaser.Math.FloatBetween(0.65, 1.25),
          baseY,
          phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        });
      }
    }

    const wrapMinX = -420;
    const wrapMaxX = Math.max(1200, roomWidth + 420);
    this.bindRoomUpdate(scene, (time: number) => {
      for (const f of flyers) {
        if (!f.container.active) continue;
        f.container.x += f.speedX;
        f.container.y = f.baseY + Math.sin(time * 0.0026 + f.phase) * 9;
        if (f.leftWing && f.rightWing) {
          const flap = Math.sin(time * 0.015 + f.phase) * 0.48;
          f.leftWing.setRotation(flap);
          f.rightWing.setRotation(-flap);
        }
        if (f.container.x > wrapMaxX) f.container.x = wrapMinX + 10;
        if (f.container.x < wrapMinX) f.container.x = wrapMaxX - 10;
      }
    });
  }

  /**
   * Biome-specific living details:
   * - Organic biomes: swaying tree boughs, creeping vines & gently drifting leaves/petals.
   * - Castle / Throne biomes: angled cathedral stained-glass light beams & softly billowing banners.
   * - Clockwork / Dungeons: gently swinging ceiling chains & warm ember drafts.
   */
  private static spawnDynamicBiomeLife(
    scene: Phaser.Scene,
    roomWidth: number,
    biome: EnvironmentBiome,
    trimColor: number
  ): void {
    const isOrganic =
      biome === 'crow_forest' || biome === 'ashen_swamp' || biome === 'blood_gardens';
    const isCathedral =
      biome === 'castle_nave' ||
      biome === 'outer_gates' ||
      biome === 'throne_halls' ||
      biome === 'eclipse_spire';

    if (isOrganic) {
      // Swaying upper canopy branches & hanging foliage clusters
      const leafColor =
        biome === 'blood_gardens' ? 0x9f1239 : biome === 'ashen_swamp' ? 0x115e59 : 0x14332a;
      const highlightLeaf =
        biome === 'blood_gardens' ? 0xf43f5e : biome === 'ashen_swamp' ? 0x34d399 : 0x2f6b57;

      for (let bx = 180; bx < roomWidth - 140; bx += 320) {
        const bough = scene.add.container(bx, 38).setDepth(9);
        const g = scene.add.graphics();
        g.fillStyle(0x070a0f, 0.9);
        g.fillTriangle(-42, 0, 42, 0, 0, 36);
        g.fillStyle(leafColor, 0.85);
        g.fillEllipse(-18, 22, 56, 20);
        g.fillEllipse(18, 26, 48, 18);
        // Hanging natural tendrils
        g.lineStyle(1.8, highlightLeaf, 0.65);
        g.strokeLineShape(new Phaser.Geom.Line(-16, 26, -20, 62));
        g.strokeLineShape(new Phaser.Geom.Line(12, 28, 16, 56));
        bough.add(g);

        scene.tweens.add({
          targets: bough,
          angle: { from: -2.6, to: 2.6 },
          yoyo: true,
          repeat: -1,
          duration: Phaser.Math.Between(2400, 3400),
          ease: 'Sine.InOut',
        });
      }

      // Gently falling autumn/blood leaves drifting across the stage
      const leaves: {
        shape: Phaser.GameObjects.Ellipse;
        speedY: number;
        speedX: number;
        phase: number;
      }[] = [];
      for (let i = 0; i < 16; i++) {
        const lx = Phaser.Math.Between(60, roomWidth - 60);
        const ly = Phaser.Math.Between(55, 410);
        const shape = scene.add
          .ellipse(lx, ly, 6, 3, i % 2 === 0 ? highlightLeaf : leafColor, 0.72)
          .setDepth(28);
        leaves.push({
          shape,
          speedY: Phaser.Math.FloatBetween(0.32, 0.62),
          speedX: Phaser.Math.FloatBetween(-0.45, -0.15),
          phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        });
      }

      this.bindRoomUpdate(scene, (time: number) => {
        for (const leaf of leaves) {
          if (!leaf.shape.active) continue;
          leaf.shape.y += leaf.speedY;
          leaf.shape.x += leaf.speedX + Math.sin(time * 0.002 + leaf.phase) * 0.38;
          leaf.shape.rotation = Math.sin(time * 0.003 + leaf.phase) * 0.8;
          if (leaf.shape.y > 430) {
            leaf.shape.y = 48;
            leaf.shape.x = Phaser.Math.Between(60, roomWidth - 60);
          }
        }
      });

      // Soft silver-moonlight canopy rays piercing the dark woods
      if (scene.textures.exists('fx_light_shaft')) {
        const moonTint =
          biome === 'blood_gardens' ? 0xf43f5e : biome === 'ashen_swamp' ? 0x34d399 : 0x93c5fd;
        for (let rx = 320; rx < roomWidth - 260; rx += 580) {
          const ray = scene.add
            .image(rx, 240, 'fx_light_shaft')
            .setDisplaySize(176, 396)
            .setTint(moonTint)
            .setAlpha(0.16)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(6.5);
          scene.tweens.add({
            targets: ray,
            alpha: 0.28,
            yoyo: true,
            repeat: -1,
            duration: Phaser.Math.Between(3200, 4800),
            ease: 'Sine.InOut',
          });
        }
      }
    } else if (isCathedral) {
      // Dynamic Cathedral Window Light Shafts (soft additive volumetric rays + floor pools)
      const rayColor =
        biome === 'throne_halls' || biome === 'eclipse_spire' ? 0xf43f5e : trimColor;
      for (let rx = 380; rx < roomWidth - 260; rx += 540) {
        if (scene.textures.exists('fx_light_shaft')) {
          const ray = scene.add
            .image(rx, 244, 'fx_light_shaft')
            .setDisplaySize(196, 392)
            .setTint(rayColor)
            .setAlpha(0.22)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(6.5);
          const pool = scene.add
            .image(rx + 28, 430, 'fx_soft_radial_glow')
            .setDisplaySize(148, 24)
            .setTint(rayColor)
            .setAlpha(0.22)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(18.1);
          const dur = Phaser.Math.Between(2900, 4400);
          scene.tweens.add({
            targets: [ray, pool],
            alpha: 0.34,
            yoyo: true,
            repeat: -1,
            duration: dur,
            ease: 'Sine.InOut',
          });
        } else {
          const ray = scene.add
            .polygon(rx, 240, [0, 0, 74, 0, 154, 340, 44, 340], rayColor, 0.065)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(6.5);
          scene.tweens.add({
            targets: ray,
            alpha: 0.125,
            yoyo: true,
            repeat: -1,
            duration: Phaser.Math.Between(2900, 4400),
            ease: 'Sine.InOut',
          });
        }
      }
    } else {
      // Dungeons / Catacombs / Clockwork / Frozen: Gently swaying overhead chains & hanging lanterns
      for (let cx = 290; cx < roomWidth - 220; cx += 460) {
        const chain = scene.add.container(cx, 34).setDepth(8.5);
        const cg = scene.add.graphics();
        cg.lineStyle(2.2, 0x050408, 0.9);
        cg.strokeLineShape(new Phaser.Geom.Line(0, 0, 0, 76));
        cg.lineStyle(1.4, trimColor, 0.55);
        cg.strokeLineShape(new Phaser.Geom.Line(0, 0, 0, 76));
        cg.fillStyle(trimColor, 0.7);
        cg.fillCircle(0, 80, 4);
        chain.add(cg);

        scene.tweens.add({
          targets: chain,
          angle: { from: -3.2, to: 3.2 },
          yoyo: true,
          repeat: -1,
          duration: Phaser.Math.Between(2600, 3800),
          ease: 'Sine.InOut',
        });
      }
    }
  }

  private static spawnAtmosphericParticles(
    scene: Phaser.Scene,
    roomWidth: number,
    primaryColor: number,
    secondaryColor: number
  ): void {
    const motes: FloatingMote[] = [];
    for (let i = 0; i < 48; i++) {
      const bx = Phaser.Math.Between(60, roomWidth - 60);
      const by = Phaser.Math.Between(90, 425);
      const isPrimary = i % 2 === 0;
      const rect = scene.add
        .rectangle(
          bx,
          by,
          2.5,
          2.5,
          isPrimary ? primaryColor : secondaryColor,
          isPrimary ? 0.45 : 0.35
        )
        .setDepth(29);

      motes.push({
        rect,
        baseX: bx,
        baseY: by,
        speedY: Phaser.Math.FloatBetween(0.12, 0.32),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    this.bindRoomUpdate(scene, (time: number) => {
      for (const m of motes) {
        if (!m.rect.active) continue;
        m.rect.y -= m.speedY;
        m.rect.x = m.baseX + Math.sin(time * 0.0015 + m.phase) * 10;
        if (m.rect.y < 75) {
          m.rect.y = 425;
        }
      }
    });
  }

  private static spawnDriftingGroundFog(
    scene: Phaser.Scene,
    roomWidth: number,
    fogColor: number
  ): void {
    for (let fx = 120; fx < roomWidth; fx += 260) {
      const fogWisp = scene.add.ellipse(fx, 422, 240, 26, fogColor, 0.08).setDepth(27);
      scene.tweens.add({
        targets: fogWisp,
        x: fx + 55,
        alpha: 0.14,
        yoyo: true,
        repeat: -1,
        duration: Phaser.Math.Between(3200, 4800),
        ease: 'Sine.InOut',
      });
    }
  }

  private static spawnOutdoorRainAndLightning(
    scene: Phaser.Scene,
    roomWidth: number,
    roomHeight: number,
    isSnow = false
  ): void {
    const drops: RainDrop[] = [];
    for (let i = 0; i < 64; i++) {
      const rx = Phaser.Math.Between(20, roomWidth - 20);
      const ry = Phaser.Math.Between(60, 430);
      const line = scene.add
        .rectangle(
          rx,
          ry,
          isSnow ? 3 : 1.5,
          isSnow ? 3 : 13,
          isSnow ? 0xf8fafc : 0x93c5fd,
          isSnow ? 0.55 : 0.28
        )
        .setAngle(isSnow ? 0 : 14)
        .setDepth(33);
      drops.push({
        line,
        speedX: isSnow ? -0.9 : -2.2,
        speedY: isSnow
          ? Phaser.Math.FloatBetween(1.8, 3.2)
          : Phaser.Math.FloatBetween(6.5, 9.2),
        roomWidth,
      });
    }

    const lightningOverlay = scene.add
      .rectangle(roomWidth / 2, roomHeight / 2, roomWidth, roomHeight, 0xe2e8f0, 0)
      .setDepth(40);

    let nextLightningTime = scene.time.now + Phaser.Math.Between(7500, 14000);

    this.bindRoomUpdate(scene, (time: number) => {
      for (const d of drops) {
        if (!d.line.active) continue;
        d.line.x += d.speedX;
        d.line.y += d.speedY;
        if (d.line.y > 436) {
          d.line.y = 55;
          d.line.x = Phaser.Math.Between(20, d.roomWidth - 20);
        }
      }

      if (time >= nextLightningTime && lightningOverlay.active) {
        nextLightningTime = time + Phaser.Math.Between(12000, 19500);
        GothicAudioEngine.playThunderClap();
        scene.tweens.add({
          targets: lightningOverlay,
          alpha: { from: 0.18, to: 0 },
          duration: 360,
          ease: 'Cubic.Out',
        });
      }
    });
  }
}
