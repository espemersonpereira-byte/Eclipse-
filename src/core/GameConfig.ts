/**
 * @module Core/GameConfig
 * Official Phaser 3.90.0 High-Density (up to 2x DPR) configuration for ECLIPSE — O Reino das Sombras.
 * Uses Phaser.Scale.NONE with physical Retina drawing buffer sizing managed by GameEngine's
 * jitter-guarded ResizeObserver so compatible screens render natively up to 2x pixel density
 * with razor-sharp vectors, lighting, and characters while CSS displays at 100% viewport fill.
 */

import Phaser from 'phaser';

export const LOGICAL_WIDTH = 960;
export const LOGICAL_HEIGHT = 540;
export const WORLD_GRAVITY_Y = 1120;
export const MAX_RENDER_DPR = 2;

export function getClampedDevicePixelRatio(): number {
  if (typeof window === 'undefined') return 1;
  const raw = window.devicePixelRatio || 1;
  return Math.max(1, Math.min(MAX_RENDER_DPR, Math.round(raw * 100) / 100));
}

export function createPhaserGameConfig(
  parentContainerId: string,
  scenes: Phaser.Types.Scenes.SceneType[],
  initialBufferWidth: number,
  initialBufferHeight: number
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent: parentContainerId,
    width: Math.max(320, Math.round(initialBufferWidth)),
    height: Math.max(240, Math.round(initialBufferHeight)),
    backgroundColor: '#09070e',
    pixelArt: false,
    roundPixels: false,
    antialias: true,
    render: {
      antialias: true,
      antialiasGL: true,
      powerPreference: 'high-performance',
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.NONE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    input: {
      gamepad: true,
      activePointers: 5,
    },
    audio: {
      noAudio: true,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: WORLD_GRAVITY_Y },
        debug: false,
      },
    },
    scene: scenes,
  };
}
