# Asset contract

The runtime paths and stable IDs below cover the shared game assets and Chełmiec. Creative approval of artwork and provisional dimensions is separate. Folder markers do not supply runtime assets.

## Formats and paths
- PNG (lossless, alpha where needed) for pixel-art sprites, tiles and backgrounds. Nearest-neighbor rendering; no JPEG or lossy WebP. Lossless WebP may be considered later for large backgrounds only if measured savings warrant it; do not convert approved originals without permission.
- WAV for owner-supplied original/authorized music initially. Measure total download size before release; a compressed distribution format is a later decision if necessary. Basic SFX are procedural Web Audio, not WAV files.
- Lowercase kebab-case English names, stable IDs, no spaces, version suffixes, accents or uppercase. Drafts and original reference photos stay in ignored private/ or asset-work/; approved runtime exports alone go in public/assets/. Do not ignore PNG or WAV globally.
- Resolve URLs relative to the app base (including a Pages project subpath). One central asset catalog in the implementation (path, type, optional frame dimensions/animations, anchor, fallback); no scattered filenames or runtime directory scanning. Replacing an approved export at its canonical path must not require changing gameplay logic. Changes to sheet geometry require explicit catalog update and validation.

- APPROVED: player (including Super Kelton) and enemy sprite sheets are transparent PNG exports of exactly 256 × 256 px. Frame count, grid, padding and anchor are asset-specific; the approved nine-pose hero layout remains unchanged. Do not infer frame dimensions by dividing the sheet size.

## Shared runtime assets
| ID | Runtime path | Role / fallback |
|---|---|---|
| player-popek | public/assets/player/popek-sheet.png | Present; all nine poses integrated. The procedural player is anchored to the independent gameplay body. |
| projectile-dumbbell | public/assets/projectiles/dumbbell.png | Present; 64 × 64 px transparent sprite used for the PR03 pickup and throw. |
| item-steak | public/assets/items/steak.png | Integrated; 64 × 64 px RGBA energy pickup with a procedural fallback. |
| item-harnas | public/assets/items/harnas.png | Integrated; 64 × 64 px RGBA energy pickup with a procedural fallback. |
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

The dumbbell uses its measured alpha rectangle. For steak, Harnaś and Mr Max, the runtime derives the visible rectangle from each loaded 64 × 64 px RGBA image. It centers the visible part in the display area at its native aspect ratio. An empty image or wrong dimensions use procedural art. Collision is independent of sprite bounds.

## Later assets (reserved conventions, not MVP deliverables)
- player/super-kelton-sheet.png, original transformed hero; attack pose is a rush strike, not a dumbbell throw. Exact variant frames TBD.
- enemies/<enemy-id>-sheet.png, mounts/<mount-id>-sheet.png (riding architecture TBD), items/<item-id>.png, projectiles/<projectile-id>.png.
- tilesets/<level-id>-tiles.png, backgrounds/<level-id>-<sky|far|mid|near>.png, ui/<role>.png, audio/music/<level-id>.wav. Use stable IDs such as level-01; distinct reusable assets may use semantic IDs.
- Use the Chełmiec enemy contract below for its four enemies. Define a contract before integrating any other sheet.
- Tracker status: MISSING / DRAFT / APPROVED / INTEGRATED / VERIFIED. Track IDs, paths, frame grid/anchor, required/optional and approval; no separate duplicated catalog of filenames in scene code.

## Chełmiec enemy sheets

The four enemy sheets use transparent 256 × 256 px RGBA PNGs. Each frame rectangle
is 64 × 64 px in source pixels (x, y, width, height).

| Frame | Rectangle |
|---|---|
| Idle | (0, 0, 64, 64) |
| Move A | (64, 0, 64, 64) |
| Move B | (128, 0, 64, 64) |
| Move C | (192, 0, 64, 64) |
| Attack A | (0, 64, 64, 64) |
| Attack B | (64, 64, 64, 64) |
| Hurt | (128, 64, 64, 64) |
| Defeat | (192, 64, 64, 64) |

Keep rows 3 and 4 transparent and keep each pose within its cell. Author facing
right. Align the feet to local (32, 64) in every pose, including for the flyer
where the point aligns with the bottom of its moving body. The normalized anchor
is (0.5, 1). The scene mirrors at runtime. The three basic types display each
cell at 36 × 36 logical pixels, Złomiara at 56 × 56. Body dimensions are independent.

Idle is the resting pose. Locomotion cycles Move A–C at 8 FPS, including hops
and flight. Złomiara uses Attack A to telegraph and Attack B during execution
for both attacks. Hurt shows briefly after a valid nonlethal hit and Defeat
shows at zero health. Basic enemies show Defeat briefly and stop colliding
immediately. Their attack and hurt slots are reserved for use by this contract.

| ID | Runtime path |
|---|---|
| enemy-walker | public/assets/enemies/walker-sheet.png |
| enemy-jumper | public/assets/enemies/jumper-sheet.png |
| enemy-flyer | public/assets/enemies/flyer-sheet.png |
| enemy-zlomiara | public/assets/enemies/zlomiara-sheet.png |

All four sheets are currently missing. Missing, unreadable, wrong-sized or
empty required frames use procedural art. The 64 × 64 RGBA reward
`public/assets/items/mr-max.png` is also currently missing and uses a drawn
placeholder.

## Chełmiec environment

Under `public/assets/backgrounds/`, the runtime uses these strips at native
scale. The residential row and both landmarks align to a shared bottom edge.
The main foreground controls collision independently.

| File under backgrounds/ | Runtime use |
|---|---|
| level-01-start-house.png | 217 × 160, one world-space opening landmark |
| level-01-mid-residential-a.png through -f.png | 160 px high, fixed A–F sequence with vegetation breaks; transparent margins of A are cropped |
| level-01-mid-vegetation.png | 395 × 160, vegetation breaks |
| level-01-end-groszek.png | 307 × 160, one world-space finish landmark |
| level-01-far.png | 1024 × 80, tiled panorama |
| level-01-sky.png | Missing; procedural sky and scrolling clouds |

The asphalt file `public/assets/tilesets/level-01-ground-asphalt.png` is 256 × 32.
The files `level-01-platform-wood.png`, `level-01-platform-concrete.png` and
`level-01-platform-grass.png` in the same folder are 64 × 16. The renderer
tiles and crops at native scale. Solid obstacles and top-only ledges have
separate Arcade bodies.
