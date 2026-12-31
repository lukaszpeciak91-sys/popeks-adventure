# Asset contract

The runtime paths and stable IDs below are the MVP integration contract. Creative approval of actual artwork and numeric dimensions is separate. The hero, dumbbell, steak and Harnaś PNGs are present. Other slots remain missing. Folder markers do not supply runtime assets.

## Formats and paths
- PNG (lossless, alpha where needed) for pixel-art sprites, tiles and backgrounds. Nearest-neighbor rendering; no JPEG or lossy WebP. Lossless WebP may be considered later for large backgrounds only if measured savings warrant it; do not convert approved originals without permission.
- WAV for owner-supplied original/authorized music initially. Measure total download size before release; a compressed distribution format is a later decision if necessary. Basic SFX are procedural Web Audio, not WAV files.
- Lowercase kebab-case English names, stable IDs, no spaces, version suffixes, accents or uppercase. Drafts and original reference photos stay in ignored private/ or asset-work/; approved runtime exports alone go in public/assets/. Do not ignore PNG or WAV globally.
- Resolve URLs relative to the app base (including a Pages project subpath). One central asset catalog in the implementation (path, type, optional frame dimensions/animations, anchor, fallback); no scattered filenames or runtime directory scanning. Replacing an approved export at its canonical path must not require changing gameplay logic. Changes to sheet geometry require explicit catalog update and validation.

- APPROVED: player (including Super Kelton) and enemy sprite sheets are transparent PNG exports of exactly 256 × 256 px. Frame count, grid, padding and anchor are asset-specific; the approved nine-pose hero layout remains unchanged. Do not infer frame dimensions by dividing the sheet size.

## Reserved MVP slots
| ID | Runtime path | Role / fallback |
|---|---|---|
| player-popek | public/assets/player/popek-sheet.png | Present; all nine poses integrated. The procedural player is anchored to the independent gameplay body. |
| projectile-dumbbell | public/assets/projectiles/dumbbell.png | Present; 64 × 64 px transparent sprite used for the PR03 pickup and throw. |
| enemy-test | public/assets/enemies/test-mob-sheet.png | 256 × 256 px sheet; basic test mob; colored shape, no final species chosen |
| item-steak | public/assets/items/steak.png | Integrated; 64 × 64 px RGBA energy pickup with a procedural fallback. |
| item-harnas | public/assets/items/harnas.png | Integrated; 64 × 64 px RGBA energy pickup with a procedural fallback. |
| terrain-test | public/assets/tilesets/test-tiles.png | Optional graybox skin; drawn blocks |
| background-test-sky | public/assets/backgrounds/test-sky.png | Optional; flat sky |
| background-test-far | public/assets/backgrounds/test-far.png | Optional; drawn distant silhouettes |
| background-test-mid | public/assets/backgrounds/test-mid.png | Optional; drawn midground |
| background-test-near | public/assets/backgrounds/test-near.png | Optional; drawn foreground |
| music-menu | public/assets/audio/music/menu.wav | Optional; silence |
| music-test | public/assets/audio/music/test.wav | Optional; silence |

Menus/HUD/control labels and basic effects use code initially; no UI images required. A missing, corrupt or incompatible image must select a readable fallback without breaking startup or game state; log the asset ID once in development, not per frame. Validate sheet dimensions before registering animations. Missing music never blocks play. Fallbacks use the same origin, collision bodies, movement, timing, hit and pickup logic as real art. Validate missing-asset fallback and approved artwork when relevant to the current change; follow AGENTS.md for validation scope.

## Hero sheet
APPROVED pose count: exactly 9, 3 columns x 3 rows, row-major, no reserved cells. APPROVED file format: a transparent PNG measuring exactly 256 × 256 px. The runtime registers all nine poses using measured alpha rectangles in `src/assets.js`. Frames align to the bottom of the independent collision body. Throw and hurt use offsets that center their footing when mirrored. Final export geometry remains open. Face right and mirror at runtime; shared ground baseline and registration, consistent scale, palette and transparent background.
| Index | Pose |
|---:|---|
| 0 | idle |
| 1 | run-1 |
| 2 | run-2 |
| 3 | run-3 |
| 4 | jump-up |
| 5 | jump-down |
| 6 | throw |
| 7 | hurt |
| 8 | defeat |
Air throw may reuse frame 6; run 8–12 FPS candidate. Do not rely on AI for exact grid alignment: review alpha, bounds, baseline, identity and crisp pixels before approval. Hitbox never derives from opaque sprite bounds. The current runtime PNG is provisional.

The dumbbell, steak and Harnaś textures use measured alpha rectangles for the current 64 × 64 px exports so the visible art fits its display area. The runtime centers those rectangles on their existing pickup or projectile positions, preserving aspect ratio and independent collision geometry. Other usable dimensions display the full texture.

## Later assets (reserved conventions, not MVP deliverables)
- player/super-kelton-sheet.png, original transformed hero; attack pose is a rush strike, not a dumbbell throw. Exact variant frames TBD.
- enemies/<enemy-id>-sheet.png, mounts/<mount-id>-sheet.png (riding architecture TBD), items/<item-id>.png, projectiles/<projectile-id>.png.
- tilesets/<level-id>-tiles.png, backgrounds/<level-id>-<sky|far|mid|near>.png, ui/<role>.png, audio/music/<level-id>.wav. Use stable IDs such as level-01; distinct reusable assets may use semantic IDs.
- Basic enemies 2–3 frames candidate; stronger ~4, boss 4–6; declare dimensions/anchor individually. Terrain 16 x 16 candidate; parallax layers can repeat or use authored segments. Do not force dimensions before graybox tests.
- Tracker status: MISSING / DRAFT / APPROVED / INTEGRATED / VERIFIED. Track IDs, paths, frame grid/anchor, required/optional and approval; no separate duplicated catalog of filenames in scene code.
