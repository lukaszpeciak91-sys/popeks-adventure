export const assets = {
  'player-popek': {
    path: 'player/popek-sheet.png', type: 'png',
    sheet: {
      width: 256, height: 256,
      // Tight alpha bounds: x, y, width, height. Feet align to the body bottom.
      frames: {
        idle: [23, 4, 39, 76],
        'run-1': [101, 11, 54, 69],
        'run-2': [193, 9, 41, 71],
        'run-3': [13, 96, 60, 69],
        'jump-up': [105, 95, 46, 65],
        'jump-down': [186, 91, 54, 73],
        throw: [7, 181, 71, 70],
        hurt: [102, 178, 52, 73],
        defeat: [173, 226, 81, 25],
      },
    },
    anchor: [0.5, 1],
    poseAnchors: { throw: [27 / 71, 1], hurt: [31 / 52, 1] },
    fallback: 'player shape',
  },
  'projectile-dumbbell': {
    path: 'projectiles/dumbbell.png', type: 'png',
    art: { width: 64, height: 64, bounds: [2, 17, 60, 30] }, fallback: 'drawn dumbbell',
  },
  'item-steak': { path: 'items/steak.png', type: 'png', fallback: 'drawn steak' },
  'item-harnas': { path: 'items/harnas.png', type: 'png', fallback: 'drawn drink' },
  'item-mr-max': { path: 'items/mr-max.png', type: 'png', fallback: 'drawn reward' },
  'enemy-walker': { path: 'enemies/walker-sheet.png', type: 'png' },
  'enemy-jumper': { path: 'enemies/jumper-sheet.png', type: 'png' },
  'enemy-flyer': { path: 'enemies/flyer-sheet.png', type: 'png' },
  'enemy-zlomiara': { path: 'enemies/zlomiara-sheet.png', type: 'png' },
  'sky': { path: 'backgrounds/level-01-sky.png', type: 'png' },
  'far': { path: 'backgrounds/level-01-far.png', type: 'png' },
  'start-house': { path: 'backgrounds/level-01-start-house.png', type: 'png' },
  'end-groszek': { path: 'backgrounds/level-01-end-groszek.png', type: 'png' },
  'vegetation': { path: 'backgrounds/level-01-mid-vegetation.png', type: 'png' },
  ...Object.fromEntries(Array.from('abcdef', letter => [
    `residential-${letter}`, { path: `backgrounds/level-01-mid-residential-${letter}.png`, type: 'png' },
  ])),
  asphalt: { path: 'tilesets/level-01-ground-asphalt.png', type: 'png' },
  ...Object.fromEntries(['wood', 'concrete', 'grass'].map(material => [
    material, { path: `tilesets/level-01-platform-${material}.png`, type: 'png' },
  ])),
  'music-menu': { path: 'audio/music/menu.wav', type: 'wav', fallback: 'silence' },
  'music-test': { path: 'audio/music/test.wav', type: 'wav', fallback: 'silence' },
};

export function assetUrl(id) {
  return `${import.meta.env.BASE_URL}assets/${assets[id].path}`;
}

// Inspect the decoded image at runtime so approved replacement art can use a
// different silhouette without changing sprite registration or hitboxes.
export function readAlpha(source) {
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(source, 0, 0);
  return context.getImageData(0, 0, canvas.width, canvas.height).data;
}

export function visibleBounds(alpha, stride, x, y, width, height) {
  let left = x + width;
  let top = y + height;
  let right = x - 1;
  let bottom = y - 1;
  for (let row = y; row < y + height; row++) {
    for (let col = x; col < x + width; col++) {
      if (!alpha[(row * stride + col) * 4 + 3]) continue;
      left = Math.min(left, col);
      right = Math.max(right, col);
      top = Math.min(top, row);
      bottom = Math.max(bottom, row);
    }
  }
  if (right >= left) return [left, top, right - left + 1, bottom - top + 1];
}

export function warnFallback(id) {
  if (import.meta.env.DEV) console.warn(`Using fallback for ${id}`);
}
