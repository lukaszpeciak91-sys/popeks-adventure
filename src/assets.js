export const assets = {
  'player-popek': {
    path: 'player/popek-sheet.png', type: 'png',
    sheet: { width: 256, height: 256, columns: 3, rows: 3 }, anchor: [0.5, 1],
    fallback: 'player shape',
  },
  'projectile-dumbbell': { path: 'projectiles/dumbbell.png', type: 'png', fallback: 'drawn dumbbell' },
  'enemy-test': { path: 'enemies/test-mob-sheet.png', type: 'png', fallback: 'colored shape' },
  'item-steak': { path: 'items/steak.png', type: 'png', fallback: 'colored icon' },
  'item-harnas': { path: 'items/harnas.png', type: 'png', fallback: 'colored icon' },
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
