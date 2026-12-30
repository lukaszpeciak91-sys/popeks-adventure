import Phaser from 'phaser';
import { viewport } from './config.js';

const key = 'placeholder';

export function createWorld(parent) {
  let active = false;
  let playing = false;
  let scene;

  function sync() {
    if (!scene) return;
    scene.decoration.setVisible(playing);
    if (active && playing && scene.scene.isPaused()) scene.scene.resume();
    if ((!active || !playing) && !scene.scene.isPaused()) scene.scene.pause();
  }

  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    ...viewport,
    backgroundColor: '#22354a',
    pixelArt: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade' },
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scene: {
      key,
      create() {
        // Procedural decoration only. No level geometry or art dependency.
        this.decoration = this.add.graphics();
        this.decoration.lineStyle(2, 0x7d9bb5, 0.65);
        this.decoration.strokeRect(10, 10, viewport.width - 20, viewport.height - 20);
        scene = this;
        sync();
      },
    },
  });

  return {
    setPlaying(value) {
      playing = value;
      sync();
    },
    setActive(value) {
      active = value;
      sync();
    },
    resize: () => game.scale.refresh(),
    destroy: () => game.destroy(true),
  };
}
