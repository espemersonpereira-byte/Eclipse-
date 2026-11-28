/**
 * @module Core/GameEngine
 * Manages the Phaser 3.90.0 instance lifecycle and active campaign save state.
 */

import Phaser from 'phaser';
import { CampaignSaveData, createNewCampaignSave } from '../localSave/SaveTypes';
import { BootScene } from '../scenes/BootScene';
import { ValtherionHallScene } from '../scenes/ValtherionHallScene';
import { createPhaserGameConfig } from './GameConfig';

export class GameEngine {
  private static gameInstance: Phaser.Game | null = null;
  private static activeSave: CampaignSaveData = createNewCampaignSave(1);

  public static setActiveSave(save: CampaignSaveData): void {
    this.activeSave = save;
  }

  public static getActiveSave(): CampaignSaveData {
    return this.activeSave;
  }

  public static mountGame(parentContainerId: string, initialSave: CampaignSaveData): Phaser.Game {
    this.activeSave = initialSave;

    if (this.gameInstance) {
      this.destroyGame();
    }

    const config = createPhaserGameConfig(parentContainerId, [
      BootScene,
      ValtherionHallScene,
    ]);

    this.gameInstance = new Phaser.Game(config);
    return this.gameInstance;
  }

  public static destroyGame(): void {
    if (this.gameInstance) {
      this.gameInstance.destroy(true);
      this.gameInstance = null;
    }
  }
}
