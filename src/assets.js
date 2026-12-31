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
  'enemy-test': { path: 'enemies/test-mob-sheet.png', type: 'png', fallback: 'colored shape' },
  'item-steak': {
    path: 'items/steak.png', type: 'png',
    art: { width: 64, height: 64, bounds: [3, 12, 58, 40] }, fallback: 'colored icon',
  },
  'item-harnas': {
    path: 'items/harnas.png', type: 'png',
    art: { width: 64, height: 64, bounds: [19, 2, 26, 60] }, fallback: 'colored icon',
  },
  'terrain-test': { path: 'tilesets/test-tiles.png', type: 'png', fallback: 'drawn blocks' },
  'background-test-sky': { path: 'backgrounds/test-sky.png', type: 'png', fallback: 'flat sky' },
  'background-test-far': { path: 'backgrounds/test-far.png', type: 'png', fallback: 'distant silhouettes' },
  'background-test-mid': { path: 'backgrounds/test-mid.png', type: 'png', fallback: 'drawn midground' },
  'background-test-near': { path: 'backgrounds/test-near.png', type: 'png', fallback: 'drawn foreground' },
  'music-menu': { path: 'audio/music/menu.wav', type: 'wav', fallback: 'silence' },
  'music-test': { path: 'audio/music/test.wav', type: 'wav', fallback: 'silence' },
};

export function assetUrl(id) {
  return `${import.meta.env.BASE_URL}assets/${assets[id].path}`;
}
