/**
 * @module Core/GameConfig
 * Official Phaser 3.90.0 configuration for ECLIPSE — O Reino das Sombras.
 * Uses Phaser.Scale.RESIZE so the HTML5 Canvas fills 100% of the available stage
 * on mobile phones (landscape & portrait), tablets, and desktop monitors without black bars,
 * while dynamic camera zoom maintains crisp HD Pixel Art proportions.
 */

import Phaser from 'phaser';

export const LOGICAL_WIDTH = 960;
export const LOGICAL_HEIGHT = 540;
export const WORLD_GRAVITY_Y = 1120;

export function createPhaserGameConfig(
  parentContainerId: string,
  scenes: Phaser.Types.Scenes.SceneType[]
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent: parentContainerId,
    width: '100%',
    height: '100%',
    backgroundColor: '#09070e',
    pixelArt: false,
    roundPixels: false,
    antialias: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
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
