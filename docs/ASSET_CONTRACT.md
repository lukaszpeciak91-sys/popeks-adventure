# Asset contract

Status: provisional until the owner approves a master sprite and tests a graybox. Do not produce final sheets at unconfirmed dimensions.

## Naming and paths
Use lowercase kebab-case English identifiers, stable IDs and descriptive role names. Candidate runtime layout (create only when needed):
- public/assets/player/popek-sheet.png
- public/assets/player/super-kelton-sheet.png
- public/assets/enemies/<enemy-id>-sheet.png
- public/assets/items/<item-id>.png
- public/assets/projectiles/dumbbell.png
- public/assets/tilesets/<biome-id>-tiles.png
- public/assets/backgrounds/<biome-id>-<sky|far|mid|near>.png
- public/assets/ui/<role>.png
- public/assets/audio/<role>.<chosen-format>
Use a relative/base-aware asset path at runtime. No private source photos or unapproved assets in public repo. Preserve approved originals; request permission for binary changes.

## Hero sheet candidate
64 x 64 per frame, 4 columns x 3 rows, 256 x 192 PNG with transparent background. All frames face right; mirror at runtime. Shared baseline and body registration, consistent scale and palette. Reserve blank slots; do not animate them.
| Frame | Pose |
|---:|---|
| 0 | idle |
| 1 | run-1 |
| 2 | run-2 |
| 3 | run-3 |
| 4 | jump-up |
| 5 | jump-down |
| 6 | throw |
| 7 | hurt |
| 8–11 | reserved |
Super Kelton candidate: same frame order and anchor. Death can use runtime motion/effects; airborne throw may reuse frame 6. Run animation 8–12 FPS candidate, validate on device.
Do not depend on AI to align a grid precisely. Approve master sprite, generate/review individual poses, then assemble an exact grid only with author approval. Check alpha, frame bounds, feet baseline, body consistency, silhouette and unintended pixel blur. Hitbox never derives from opaque sprite bounds.

## Enemies and world
Basic enemies 2–3 frames, stronger ~4, boss 4–6 (flexible by behavior). Size and frame count declared per asset; no universal forced boss size. Item and projectile usually one frame; effects may be procedural. Terrain tile size and layer repeating/crossfade strategy depend on graybox and biome art. Each asset should record ID, path, frame grid, anchor, role, required/optional and approval status in the production tracker. No optional media blocks boot.
