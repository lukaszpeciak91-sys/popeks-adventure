import { assetUrl, warnFallback } from './assets.js';
import { checkpointId, levelEntry, viewport } from './config.js';

export const roadY = 226;
export const arena = { left: 15800, right: 16280, bossX: 16105, trigger: 16000 };
export const levelWidth = 16536;
export const midpointX = 8180;
export const spawns = {
  [levelEntry.checkpointId]: { x: 104, y: roadY - 16 },
  [checkpointId]: { x: midpointX, y: roadY - 16 },
};

// The gaps are measured against the unchanged PR07 jump and acceleration.
const gaps = [
  [960, 1008], [1870, 1924], [3140, 3188], [3860, 3908], [4930, 4986],
  [5880, 5936], [7250, 7306], [7830, 7880], [9110, 9160], [9840, 9894],
  [10960, 11016], [11630, 11678], [12530, 12584], [13840, 13896], [14900, 14954],
];

const ledges = [
  [700, 182, 128, 'wood'], [1720, 185, 112, 'grass'],
  [2480, 177, 160, 'concrete'], [2564, 136, 108, 'wood'],
  [3040, 190, 96, 'grass'], [3920, 184, 120, 'concrete'],
  [4620, 181, 108, 'wood'], [4720, 143, 104, 'grass'],
  [5740, 192, 116, 'concrete'], [6070, 179, 156, 'wood'],
  [7100, 177, 116, 'grass'], [7660, 187, 120, 'concrete'],
  [8730, 178, 140, 'wood'], [8840, 136, 100, 'grass'],
  [9748, 186, 88, 'concrete'], [10300, 178, 140, 'wood'],
  [11440, 189, 140, 'grass'], [12100, 185, 128, 'concrete'],
  [12212, 144, 128, 'wood'], [13360, 179, 136, 'grass'],
  [14400, 186, 144, 'wood'], [14730, 182, 110, 'concrete'],
  [15180, 177, 120, 'grass'],
];
const obstacles = [
  [1340, 204, 40, 'concrete'], [3530, 200, 48, 'grass'],
  [6570, 202, 48, 'wood'], [9480, 202, 48, 'concrete'],
  [10610, 198, 56, 'grass'], [12920, 200, 56, 'wood'],
  [14260, 200, 50, 'concrete'], [15470, 202, 48, 'grass'],
];

const midArt = [
  ['residential-a', 332, 30], ['residential-b', 423], ['vegetation', 395],
  ['residential-c', 423], ['residential-d', 513], ['vegetation', 395],
  ['residential-e', 621], ['residential-f', 334], ['vegetation', 395],
];
const colors = { asphalt: 0x505664, wood: 0x985e3a, concrete: 0x818b93, grass: 0x668045 };

export function createLevel(scene) {
  const terrain = scene.physics.add.staticGroup();
  const placement = [];
  let roadStart = 0;
  for (const [edge, next] of [...gaps, [levelWidth, levelWidth]]) {
    addTerrain(roadStart, roadY, edge - roadStart, 32, 'asphalt');
    roadStart = next;
  }
  for (const [x, y, width, key] of obstacles) addTerrain(x, y, width, roadY - y, key);
  for (const [x, y, width, key] of ledges) addTerrain(x, y, width, 16, key, true);

  function addTerrain(x, y, width, height, key, oneWay = false) {
    // Following Justimania, the landing body is separate from the skin and
    // has no sides or underside when this is a floating ledge.
    const block = scene.add.rectangle(x + width / 2, y + height / 2, width, height, colors[key]);
    block.setStrokeStyle(1, 0x38414a);
    terrain.add(block);
    if (oneWay) {
      block.body.checkCollision.down = false;
      block.body.checkCollision.left = false;
      block.body.checkCollision.right = false;
    }
    placement.push({ block, x, y, width, height, key });
  }

  const clouds = scene.add.graphics().setScrollFactor(0).setDepth(-6);
  clouds.fillStyle(0xdcecf2, 0.8);
  for (const x of [18, 192, 372]) {
    clouds.fillEllipse(x, 38 + x % 40, 68, 13);
    clouds.fillEllipse(x + 7, 33 + x % 40, 27, 16);
  }
  scene.add.rectangle(0, roadY - 12, viewport.width, 12, 0x748e52)
    .setOrigin(0).setScrollFactor(0).setDepth(-3);
  const distantHouse = scene.add.graphics({ x: 310, y: roadY - 16 }).setScrollFactor(0.7).setDepth(-4);
  distantHouse.fillStyle(0xbc9b76).fillRect(0, -26, 48, 26);
  distantHouse.fillStyle(0x7d6159).fillTriangle(-4, -26, 23, -44, 52, -26);
  distantHouse.fillStyle(0x516875).fillRect(10, -20, 8, 8);
  distantHouse.fillRect(31, -20, 8, 8).fillRect(21, -11, 8, 11);

  scene.add.text(18, 43, 'Chełmiec', {
    fontFamily: 'monospace', fontSize: '13px', color: '#fff3d4', backgroundColor: '#293a48',
    padding: { x: 5, y: 3 },
  }).setDepth(1);
  const layers = [];
  const segments = [];
  const midFactor = 0.84;
  let cursor = 420;
  // Repeat only the authored A–F sequence. The last cycle is cropped to
  // the shop approach; the shop and entry house are world-space landmarks.
  const shopX = levelWidth - 307;
  const joinAt = Math.round(shopX - arena.left * (1 - midFactor));
  while (cursor < joinAt) {
    for (const [key, width, cropX = 0] of midArt) {
      if (cursor >= joinAt) break;
      segments.push({ key, x: cursor, width: Math.min(width, joinAt - cursor), cropX, factor: midFactor });
      cursor = Math.min(cursor + width, joinAt) - (cursor + width < joinAt ? 2 : 0);
    }
  }
  segments.push({ key: 'start-house', x: 0, width: 217, factor: 1 });
  segments.push({ key: 'end-groszek', x: shopX, width: 307, factor: 1 });

  const ids = new Set(['sky', 'far', ...segments.map(item => item.key), ...placement.map(item => item.key)]);
  for (const id of ids) scene.load.image(id, assetUrl(id));
  scene.load.once('complete', () => {
    for (const id of ids) {
      if (!scene.textures.exists(id)) warnFallback(id);
    }
    for (const { key, y, factor, depth } of [
      { key: 'sky', y: 0, factor: 0.08, depth: -7 },
      { key: 'far', y: 132, factor: 0.32, depth: -5 },
    ]) {
      if (!scene.textures.exists(key)) continue;
      const height = scene.textures.get(key).getSourceImage().height;
      const art = scene.add.tileSprite(0, y, viewport.width, height, key)
        .setOrigin(0).setScrollFactor(0).setDepth(depth);
      layers.push({ art, factor });
      if (key === 'sky') clouds.setVisible(false);
    }
    for (const { key, x, width, factor, cropX = 0 } of segments) {
      if (!scene.textures.exists(key)) continue;
      const source = scene.textures.get(key).getSourceImage();
      const art = scene.add.image(x - cropX, roadY - 8, key).setOrigin(0, 1)
        .setScrollFactor(factor, 1).setDepth(factor === 1 ? -1 : -2);
      if (width < source.width) art.setCrop(cropX, 0, width, source.height);
    }
    for (const { block, x, y, width, height, key } of placement) {
      if (!scene.textures.exists(key)) continue;
      scene.add.tileSprite(x, y, width, height, key).setOrigin(0).setDepth(1);
      block.setVisible(false);
    }
    update(scene.cameras.main.scrollX);
  });

  function update(scrollX) {
    for (const { art, factor } of layers) art.tilePositionX = scrollX * factor;
    clouds.x = -(scrollX * 0.08 % viewport.width);
  }

  return { terrain, update };
}
