/**
 * @module Core/GameEngine
 * Manages the Phaser 3.90.0 instance lifecycle, active campaign save state, and
 * High-Density (up to 2x DPR) physical canvas buffer synchronization with visual-stability guards.
 */

import Phaser from 'phaser';
import { CampaignSaveData, createNewCampaignSave } from '../localSave/SaveTypes';
import { BootScene } from '../scenes/BootScene';
import { ValtherionHallScene } from '../scenes/ValtherionHallScene';
import { createPhaserGameConfig, getClampedDevicePixelRatio } from './GameConfig';

export class GameEngine {
  private static gameInstance: Phaser.Game | null = null;
  private static activeSave: CampaignSaveData = createNewCampaignSave(1);
  private static currentDpr = 1;
  private static resizeObserver: ResizeObserver | null = null;
  private static resizeRafId: number | null = null;
  private static windowResizeHandler: (() => void) | null = null;
  private static lastCssWidth = 0;
  private static lastCssHeight = 0;

  public static setActiveSave(save: CampaignSaveData): void {
    this.activeSave = save;
  }

  public static getActiveSave(): CampaignSaveData {
    return this.activeSave;
  }

  public static getRenderDpr(): number {
    return this.currentDpr;
  }

  private static measureContainer(container: HTMLElement | null): { cssW: number; cssH: number } {
    const rect = container?.getBoundingClientRect();
    const cssW = Math.max(
      260,
      Math.round(rect && rect.width > 40 ? rect.width : window.innerWidth || 960)
    );
    const cssH = Math.max(
      220,
      Math.round(rect && rect.height > 40 ? rect.height : window.innerHeight || 540)
    );
    return { cssW, cssH };
  }

  private static applyCanvasDisplayStyle(game: Phaser.Game): void {
    if (game.canvas) {
      game.canvas.style.width = '100%';
      game.canvas.style.height = '100%';
      game.canvas.style.display = 'block';
    }
  }

  private static scheduleHighDensityResize(parentContainerId: string, force = false): void {
    if (this.resizeRafId !== null) {
      window.cancelAnimationFrame(this.resizeRafId);
    }

    this.resizeRafId = window.requestAnimationFrame(() => {
      this.resizeRafId = null;
      const game = this.gameInstance;
      if (!game) return;

      const container = document.getElementById(parentContainerId);
      const { cssW, cssH } = this.measureContainer(container);
      const nextDpr = getClampedDevicePixelRatio();

      // Stability guard: ignore tiny sub-pixel or mobile browser bar micro-oscillations
      const dprChanged = Math.abs(nextDpr - this.currentDpr) > 0.05;
      const widthDelta = Math.abs(cssW - this.lastCssWidth);
      const heightDelta = Math.abs(cssH - this.lastCssHeight);
      const orientationFlipped =
        (this.lastCssWidth > this.lastCssHeight) !== (cssW > cssH);

      if (
        !force &&
        !dprChanged &&
        !orientationFlipped &&
        widthDelta < 6 &&
        heightDelta < 52
      ) {
        return;
      }

      this.currentDpr = nextDpr;
      this.lastCssWidth = cssW;
      this.lastCssHeight = cssH;

      const bufferW = Math.round(cssW * nextDpr);
      const bufferH = Math.round(cssH * nextDpr);
      game.scale.resize(bufferW, bufferH);
      this.applyCanvasDisplayStyle(game);
    });
  }

  public static mountGame(parentContainerId: string, initialSave: CampaignSaveData): Phaser.Game {
    this.activeSave = initialSave;

    if (this.gameInstance) {
      this.destroyGame();
    }

    const container =
      typeof document !== 'undefined' ? document.getElementById(parentContainerId) : null;
    const { cssW, cssH } = this.measureContainer(container);
    this.currentDpr = getClampedDevicePixelRatio();
    this.lastCssWidth = cssW;
    this.lastCssHeight = cssH;

    const config = createPhaserGameConfig(
      parentContainerId,
      [BootScene, ValtherionHallScene],
      cssW * this.currentDpr,
      cssH * this.currentDpr
    );

    this.gameInstance = new Phaser.Game(config);
    this.applyCanvasDisplayStyle(this.gameInstance);

    if (typeof window !== 'undefined') {
      const onResize = () => this.scheduleHighDensityResize(parentContainerId, false);
      this.windowResizeHandler = onResize;
      window.addEventListener('resize', onResize, { passive: true });
      window.addEventListener('orientationchange', onResize, { passive: true });

      if (container && typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => {
          this.scheduleHighDensityResize(parentContainerId, false);
        });
        this.resizeObserver.observe(container);
      }
    }

    return this.gameInstance;
  }

  public static destroyGame(): void {
    if (this.resizeRafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.resizeRafId);
      this.resizeRafId = null;
    }

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.windowResizeHandler && typeof window !== 'undefined') {
      window.removeEventListener('resize', this.windowResizeHandler);
      window.removeEventListener('orientationchange', this.windowResizeHandler);
      this.windowResizeHandler = null;
    }

    if (this.gameInstance) {
      this.gameInstance.destroy(true);
      this.gameInstance = null;
    }

    this.lastCssWidth = 0;
    this.lastCssHeight = 0;
  }
}
