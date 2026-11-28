/**
 * @module Entities/SaveSanctuary
 * Interactive Gothic Save Point ("Altar da Chama Umbral").
 * Restores player vitals and triggers Local IndexedDB + Cloud Supabase synchronization.
 */

import Phaser from 'phaser';
import { GothicAudioEngine } from '../audio/GothicAudioEngine';
import { SavePointDefinition } from '../world/WorldRegistry';

export class SaveSanctuary extends Phaser.Physics.Arcade.Sprite {
  public readonly definition: SavePointDefinition;
  public isKindled = false;
  private flameGlow: Phaser.GameObjects.Arc;
  private promptBadge: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, definition: SavePointDefinition, initiallyKindled = false) {
    super(
      scene,
      definition.spawnX,
      definition.spawnY,
      initiallyKindled ? 'sanctuary_altar_lit_0' : 'sanctuary_altar_unlit'
    );

    this.definition = definition;
    this.isKindled = initiallyKindled;

    scene.add.existing(this);
    scene.physics.add.existing(this, true); // static body
    this.setDepth(16);

    if (initiallyKindled) {
      this.play('sanctuary-lit-loop');
    }

    // Atmospheric light halo around the sanctuary
    this.flameGlow = scene.add
      .circle(
        this.x,
        this.y - 10,
        52,
        initiallyKindled ? 0xa855f7 : 0xc89d45,
        initiallyKindled ? 0.18 : 0.08
      )
      .setDepth(15);

    scene.tweens.add({
      targets: this.flameGlow,
      scale: 1.16,
      alpha: initiallyKindled ? 0.26 : 0.14,
      yoyo: true,
      repeat: -1,
      duration: 1400,
      ease: 'Sine.InOut',
    });

    this.promptBadge = scene.add
      .text(this.x, this.y - 46, '[E] Comungar no Altar', {
        fontFamily: '"Cinzel", Georgia, serif',
        fontSize: '10px',
        color: '#f3e8ff',
        backgroundColor: '#09070ee0',
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(35)
      .setVisible(false);
  }

  public setPlayerNearby(isNearby: boolean): void {
    this.promptBadge.setVisible(isNearby);
  }

  public kindleAndSave(): void {
    this.isKindled = true;
    this.play('sanctuary-lit-loop');
    this.flameGlow.setFillStyle(0xa855f7, 0.24);
    GothicAudioEngine.playSanctuarySave();

    // Emit rising violet-gold embers
    for (let i = 0; i < 16; i++) {
      const ember = this.scene.add
        .rectangle(
          this.x + Phaser.Math.Between(-20, 20),
          this.y + Phaser.Math.Between(-12, 14),
          3,
          3,
          i % 2 === 0 ? 0xc084fc : 0xfbbf24
        )
        .setDepth(30);

      this.scene.tweens.add({
        targets: ember,
        y: ember.y - Phaser.Math.Between(36, 78),
        alpha: 0,
        duration: Phaser.Math.Between(550, 950),
        ease: 'Sine.Out',
        onComplete: () => ember.destroy(),
      });
    }
  }
}
