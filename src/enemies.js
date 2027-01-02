import Phaser from 'phaser';
import { assetUrl, readAlpha, visibleBounds, warnFallback } from './assets.js';
import { roadY } from './level01.js';

const frames = ['idle', 'move-a', 'move-b', 'move-c', 'attack-a', 'attack-b', 'hurt', 'defeat'];
const kinds = {
  walker: { width: 23, height: 24, speed: 52, color: 0xbb648b, display: 36 },
  jumper: { width: 23, height: 23, speed: 36, color: 0x6da63c, display: 36 },
  flyer: { width: 25, height: 18, speed: 48, color: 0x4695af, display: 36 },
  zlomiara: { width: 39, height: 46, color: 0x905691, display: 56 },
};

export function loadEnemies(scene) {
  for (const kind of Object.keys(kinds)) {
    const id = `enemy-${kind}`;
    scene.load.image(id, assetUrl(id));
  }
  scene.load.once('complete', () => {
    for (const kind of Object.keys(kinds)) {
      const id = `enemy-${kind}`;
      const texture = scene.textures.get(id);
      const source = texture.getSourceImage();
      if (source.width === 256 && source.height === 256 && scene.textures.exists(id)) {
        const alpha = readAlpha(source);
        const cells = frames.map((_, i) => [(i % 4) * 64, Math.floor(i / 4) * 64, 64, 64]);
        if (cells.every(cell => visibleBounds(alpha, 256, ...cell))) {
          cells.forEach((cell, i) => texture.add(frames[i], 0, ...cell));
          continue;
        }
      }
      warnFallback(id);
    }
  });
}

export function createEnemy(scene, kind) {
  const { width, height, color, display } = kinds[kind];
  const area = new Phaser.Geom.Rectangle(0, 0, width, height);
  const placeholder = scene.add.graphics().setDepth(3);
  const sprite = scene.add.image(0, 0, '__MISSING').setOrigin(0.5, 1)
    .setScale(display / 64).setDepth(3).setVisible(false);
  const key = `enemy-${kind}`;

  return {
    area,
    show(x, bottom, facing, pose, alpha = 1) {
      area.setPosition(x - width / 2, bottom - height);
      const useArt = scene.textures.get(key).has(pose);
      sprite.setVisible(useArt);
      placeholder.setVisible(!useArt);
      if (useArt) {
        sprite.setTexture(key, pose).setPosition(x, bottom).setFlipX(facing < 0).setAlpha(alpha);
        return;
      }

      const defeated = pose === 'defeat';
      const sizeY = defeated ? height / 3 : height;
      const edge = width / 2;
      placeholder.clear().setPosition(x, bottom).setAlpha(alpha);
      if (kind === 'flyer' && !defeated) {
        const wing = pose === 'move-b' ? -2 : -10;
        placeholder.fillStyle(0xd0edf6).fillTriangle(-edge - 7, -height + wing, 0, -height + 4, -edge, -5);
        placeholder.fillTriangle(edge + 7, -height + wing, 0, -height + 4, edge, -5);
      }
      placeholder.fillStyle(0x293044).fillRoundedRect(-edge - 1, -sizeY - 1, width + 2, sizeY + 1, 5);
      placeholder.fillStyle(pose === 'attack-a' ? 0xed9c60 : color)
        .fillRoundedRect(-edge + 1, -sizeY + 1, width - 2, sizeY - 2, 4);
      if (!defeated) {
        placeholder.fillStyle(0xffeed9).fillRect(facing * 4 - 3, -height + 6, 6, 6);
        placeholder.fillStyle(0x293044).fillRect(facing * 5 - 1, -height + 7, 3, 5);
      }
    },
    hide() {
      placeholder.setVisible(false);
      sprite.setVisible(false);
    },
  };
}

const encounters = [
  ['walker', 455, 395, 535], ['jumper', 1530, 1480, 1640], ['flyer', 2100, 2050, 2240],
  ['walker', 2780, 2700, 2890], ['jumper', 3380, 3260, 3450], ['flyer', 4300, 4210, 4430],
  ['walker', 5190, 5100, 5300], ['jumper', 5470, 5400, 5610], ['flyer', 6740, 6690, 6920],
  ['walker', 7460, 7380, 7580], ['jumper', 8580, 8480, 8690], ['flyer', 9290, 9230, 9410],
  ['walker', 10125, 10010, 10270], ['jumper', 11240, 11130, 11350],
  ['flyer', 11920, 11810, 12030], ['walker', 12750, 12655, 12870],
  ['jumper', 13560, 13510, 13730], ['flyer', 14635, 14580, 14720],
  ['walker', 15640, 15570, 15725],
];

export function createPatrols(scene) {
  return encounters.map(([kind, start, left, right]) => {
    const view = createEnemy(scene, kind);
    let x, bottom, direction, time, defeatTime;
    const move = seconds => {
      x += direction * kinds[kind].speed * seconds;
      if (x >= right || x <= left) {
        direction = x >= right ? -1 : 1;
        x = Phaser.Math.Clamp(x, left, right);
      }
    };
    return {
      area: view.area,
      get alive() { return defeatTime === null; },
      reset() {
        x = start;
        direction = 1;
        time = 0;
        defeatTime = null;
        bottom = kind === 'flyer' ? roadY - 23 : roadY;
        view.show(x, bottom, direction, 'idle');
      },
      update(seconds, playerX) {
        if (defeatTime !== null) {
          if (defeatTime <= 0) return;
          defeatTime = Math.max(0, defeatTime - seconds);
          view.show(x, bottom, direction, 'defeat', defeatTime / 0.4);
          if (!defeatTime) view.hide();
        } else if (Math.abs(playerX - start) < 510) {
          time += seconds;
          const hopTime = time % 1.65;
          const hopping = kind === 'jumper' && hopTime < 0.7;
          if (hopping || kind !== 'jumper') move(seconds);
          if (kind === 'jumper') bottom = roadY - (hopping ? 270 * hopTime * (0.7 - hopTime) : 0);
          if (kind === 'flyer') bottom = roadY - 23 + Math.sin(time * 3) * 6;
          const pose = kind !== 'jumper' || hopping ? frames[1 + Math.floor(time * 8) % 3] : 'idle';
          view.show(x, bottom, direction, pose);
        }
      },
      hit() {
        defeatTime = 0.4;
      },
    };
  });
}
