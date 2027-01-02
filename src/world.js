import Phaser from 'phaser';
import { assets, assetUrl } from './assets.js';
import { createCombat } from './combat.js';
import { arena, createLevel, levelWidth } from './level01.js';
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

const bodySize = { width: 18, height: 32 };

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
      this.level = createLevel(this);
      this.cameras.main.setBounds(0, 0, levelWidth, viewport.height);
      this.physics.world.setBounds(0, 0, levelWidth, viewport.height, true, true, false, false);

      this.player = this.add.rectangle(0, 0, bodySize.width, bodySize.height)
        .setVisible(false);
      this.physics.add.existing(this.player);
      this.player.body.setCollideWorldBounds(true).setMaxVelocity(movement.maxSpeed, 560);
      this.physics.add.collider(this.player, this.level.terrain, undefined, (player, block) => {
        if (block.body.checkCollision.down) return true;
        const { body } = player;
        return body.velocity.y >= 0 && body.prev.y + body.height <= block.body.top + 1;
      });

      this.fallback = this.add.rectangle(0, 0, 24, 37, 0xffc66d).setOrigin(0.5, 1).setDepth(5);
      this.visual = this.add.sprite(0, 0, '__MISSING')
        .setOrigin(...assets[heroId].anchor).setScale(0.58).setDepth(5).setVisible(false);

      this.combat = createCombat(this, events, this.level.terrain);
      scene = this;
      this.resetRun(spawnId);
      sync();
      loadHero(this, this.visual, this.fallback);
    }

    resetRun(id) {
      const spawn = this.combat.reset(id, this.player.body);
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
      camera.scrollX = this.combat.arenaActive ? arena.left :
        Phaser.Math.Clamp(body.center.x - viewport.width * 0.42, 0,
        levelWidth - viewport.width);
      this.level.update(camera.scrollX);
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

      if (direction) this.facing = direction;
      this.visual.setFlipX(this.facing < 0);
      const result = this.combat.update(body, this.facing, controls.takePress('attack'),
        Math.min(delta, 50) / 1000);
      this.updateView();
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
      backgroundColor: '#a8d4e4',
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
