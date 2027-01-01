import Phaser from 'phaser';
import { assets, assetUrl } from './assets.js';
import { createCombat } from './combat.js';
import { levelEntry, viewport } from './config.js';

const heroId = 'player-popek';
const movement = {
  gravity: 1000,
  maxSpeed: 170,
  groundAcceleration: 1050,
  airAcceleration: 750,
  groundDrag: 1250,
  airDrag: 350,
  jumpSpeed: 390,
  releasedJumpSpeed: 155,
};

const levelWidth = 1472;
const bodySize = { width: 18, height: 32 };
// x, top, width. The highest ascent (40 px) leaves about 0.66 s
// to land a held jump. From rest, air acceleration gives about 93 px
// of travel, or 70 px with Justimania's 25% margin. Gaps are at most 60 px.
const platforms = [
  [0, 226, 288],
  [340, 194, 136],
  [536, 154, 144],
  [736, 192, 154],
  [948, 224, 172],
  [1176, 188, 296],
];

function createParallax(scene) {
  const pattern = scene.make.graphics({ add: false });
  pattern.fillStyle(0x324760);
  pattern.fillTriangle(0, 210, 115, 93, 245, 210);
  pattern.fillTriangle(190, 210, 350, 78, 480, 210);
  pattern.fillRect(0, 210, viewport.width, 60);
  pattern.generateTexture('graybox-far', viewport.width, viewport.height);
  pattern.clear();
  pattern.fillStyle(0x41586c);
  for (const [x, y, width] of [[15, 194, 85], [112, 166, 56], [178, 181, 91],
    [286, 151, 62], [372, 179, 84]]) {
    pattern.fillRect(x, y, width, viewport.height - y);
  }
  pattern.generateTexture('graybox-mid', viewport.width, viewport.height);
  pattern.destroy();

  return ['graybox-far', 'graybox-mid'].map((key, index) => {
    const layer = scene.add.tileSprite(0, 0, viewport.width, viewport.height, key);
    layer.setOrigin(0).setScrollFactor(0);
    return { layer, factor: [0.2, 0.45][index] };
  });
}

function loadHero(scene, visual, fallback) {
  const { sheet, anchor, poseAnchors } = assets[heroId];
  scene.load.once('complete', () => {
    const texture = scene.textures.get(heroId);
    const { width, height } = texture.getSourceImage();
    if (width !== sheet.width || height !== sheet.height) {
      if (import.meta.env.DEV) console.warn(`Using fallback for ${heroId}`);
      return;
    }
    for (const [name, bounds] of Object.entries(sheet.frames)) {
      const frame = texture.add(name, 0, ...bounds);
      frame.customPivot = true;
      [frame.pivotX, frame.pivotY] = poseAnchors[name] ?? anchor;
    }
    scene.anims.create({
      key: 'hero-run',
      frames: ['run-1', 'run-2', 'run-3'].map(frame => ({ key: heroId, frame })),
      frameRate: 10,
      repeat: -1,
    });
    visual.setTexture(heroId, scene.defeated ? 'defeat' : 'idle').setVisible(true);
    fallback.setVisible(false);
  });
  scene.load.image(heroId, assetUrl(heroId));
  scene.load.start();
}

export function createWorld(parent, controls, events) {
  let spawnId = levelEntry.checkpointId;
  let running = false;
  let scene;

  function sync() {
    if (!scene) return;
    if (running) {
      scene.physics.world.resume();
      scene.anims.resumeAll();
    } else {
      scene.physics.world.pause();
      scene.anims.pauseAll();
      scene.player.body.setAccelerationX(0);
    }
  }

  function reportFailure(error) {
    console.error('Could not initialize the game world.', error);
    queueMicrotask(events.failed);
  }

  class WorldScene extends Phaser.Scene {
    create() {
      try {
        this.createWorld();
      } catch (error) {
        scene = undefined;
        reportFailure(error);
        return;
      }
      queueMicrotask(events.ready);
    }

    createWorld() {
      this.layers = createParallax(this);
      this.cameras.main.setBounds(0, 0, levelWidth, viewport.height);
      this.physics.world.setBounds(0, 0, levelWidth, viewport.height, true, true, false, false);

      const terrain = this.physics.add.staticGroup();
      for (const [x, y, width] of platforms) {
        const block = this.add.rectangle(x + width / 2, (y + 320) / 2, width, 320 - y, 0x657077);
        terrain.add(block);
        this.add.rectangle(x + width / 2, y + 2, width, 4, 0xaebaad);
      }
      this.add.rectangle(1400, 165, 4, 46, 0xf3db95);
      this.add.text(1406, 142, 'META', { fontFamily: 'monospace', fontSize: '14px' })
        .setBackgroundColor('#293a48').setPadding(4, 2);

      this.player = this.add.rectangle(0, 0, bodySize.width, bodySize.height)
        .setVisible(false);
      this.physics.add.existing(this.player);
      this.player.body.setCollideWorldBounds(true).setMaxVelocity(movement.maxSpeed, 560);
      this.physics.add.collider(this.player, terrain);

      this.fallback = this.add.rectangle(0, 0, 24, 37, 0xffc66d).setOrigin(0.5, 1);
      this.visual = this.add.sprite(0, 0, '__MISSING')
        .setOrigin(...assets[heroId].anchor).setScale(0.58).setVisible(false);

      this.combat = createCombat(this, events, terrain);
      scene = this;
      this.resetRun(spawnId);
      sync();
      loadHero(this, this.visual, this.fallback);
    }

    resetRun(id) {
      const spawn = this.combat.reset(id);
      this.player.body.reset(spawn.x, spawn.y);
      this.facing = 1;
      this.defeated = false;
      this.fallback.setDisplaySize(24, 37);
      this.visual.setAlpha(1);
      this.fallback.setAlpha(1);
      this.player.body.setAcceleration(0);
      this.visual.anims.stop();
      if (this.visual.visible) this.visual.setFrame('idle');
      this.visual.setFlipX(false);
      this.updateView();
    }

    updateView() {
      const { body } = this.player;
      for (const art of [this.visual, this.fallback]) art.setPosition(body.center.x, body.bottom);
      const camera = this.cameras.main;
      camera.scrollX = Phaser.Math.Clamp(body.center.x - viewport.width * 0.42, 0,
        levelWidth - viewport.width);
      for (const { layer, factor } of this.layers) layer.tilePositionX = camera.scrollX * factor;
    }

    endRun(result) {
      if (result === 'defeat') {
        this.defeated = true;
        this.updateView();
        // Keep the last pose visible at the bottom of the viewport after a fall.
        const y = Math.min(this.player.body.bottom, viewport.height);
        this.visual.setY(y).setAlpha(1);
        this.visual.anims.stop();
        if (this.visual.visible) this.visual.setFrame('defeat');
        this.fallback.setY(y).setAlpha(1).setDisplaySize(37, 14);
      }
      events.terminal(result);
    }

    update(_time, delta) {
      if (!running) return;
      const { body } = this.player;
      if (body.top > viewport.height + 36) {
        this.endRun('defeat');
        return;
      }

      const grounded = body.blocked.down;
      const direction = Number(controls.held('right')) - Number(controls.held('left'));
      body.setAccelerationX(direction * (grounded ? movement.groundAcceleration : movement.airAcceleration));
      body.setDragX(grounded ? movement.groundDrag : movement.airDrag);
      if (controls.takePress('jump') && grounded) {
        body.setVelocityY(-movement.jumpSpeed);
        events.sound('jump');
      }
      if (!controls.held('jump') && body.velocity.y < -movement.releasedJumpSpeed) {
        body.setVelocityY(-movement.releasedJumpSpeed);
      }

      this.updateView();
      if (direction) this.facing = direction;
      this.visual.setFlipX(this.facing < 0);
      const result = this.combat.update(body, this.facing, controls.takePress('attack'),
        Math.min(delta, 50) / 1000);
      const alpha = this.combat.playerAlpha;
      this.visual.setAlpha(alpha);
      this.fallback.setAlpha(alpha);
      if (result) {
        this.endRun(result);
        return;
      }
      if (!this.visual.visible) return;
      const pose = this.combat.pose;
      if (pose) {
        this.visual.anims.stop();
        this.visual.setFrame(pose);
      } else if (!grounded || body.velocity.y < 0) {
        this.visual.anims.stop();
        this.visual.setFrame(body.velocity.y < 0 ? 'jump-up' : 'jump-down');
      } else {
        this.visual.play('hero-run', true);
      }
    }
  }

  let game;
  try {
    game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent,
      ...viewport,
      backgroundColor: '#22354a',
      pixelArt: true,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      physics: { default: 'arcade', arcade: { gravity: { y: movement.gravity } } },
      audio: { noAudio: true },
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      scene: WorldScene,
    });
  } catch (error) {
    reportFailure(error);
  }

  return {
    reset(id) {
      spawnId = id;
      scene?.resetRun(id);
    },
    setActive(value) {
      if (running === value) return;
      running = value;
      sync();
    },
    resize: () => game?.scale.refresh(),
    destroy: () => game?.destroy(true),
  };
}
