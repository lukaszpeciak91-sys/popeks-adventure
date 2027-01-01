# Decisions

Status legend: APPROVED = user explicitly accepted; WORKING = agreed direction or provisional recommendation; OPEN = no final decision. Update only with evidence or owner approval.

| ID | Status | Decision |
|---|---|---|
| D001 | APPROVED | Title Popek's Adventure; original birthday platformer, classic retro inspiration, personal humor. |
| D002 | APPROVED | Lean scope; aim for completion well before 2027-01-27, not Lapino-scale. |
| D003 | APPROVED | Mobile-first landscape with rotate-device requirement; desktop is secondary. |
| D004 | APPROVED | Stable collision geometry separate from artwork; inherit prior hitbox principles. |
| D005 | APPROVED | Dumbbell attack, Super Kelton transformation, time-draining energy, steak and Harnaś game pickups. |
| D006 | APPROVED | Classic platforming-style bonus stages, not bespoke minigames. |
| D007 | WORKING | 16-bit-inspired pixel art; visual direction; final art scale and palette remain provisional. |
| D008 | WORKING | Reuse Justimania motion and Kłusoczłek parallax/input lessons; adapt to new mechanics. |
| D009 | WORKING | Party supply quest and five candidate biomes; content not locked. |
| D010 | WORKING | Phaser 3 + Arcade Physics + Vite; GitHub Pages primary candidate, here.now fallback; no deployment yet. |
| D011 | APPROVED | Public repository created by owner. |
| D012 | WORKING | No custom Actions at foundation; local build/test preferred due to account allowance history. |
| D013 | OPEN | Exact touch layout and timing, physics tuning, invulnerability duration, stage progression, save granularity and art dimensions. |
| D014 | OPEN | Hosting/deployment validation, final content and music delivery optimization. |
| D015 | APPROVED | Exactly nine hero poses on a 256 × 256 px PNG sheet with a 3 × 3 grid. The dumbbell is a separate image. Final sheet not yet approved. |
| D016 | APPROVED | MVP: one test platforming level with one basic mob; movement/jump/throw, core collision, pickups/energy and restart. Missing artwork uses functional placeholders. |
| D017 | APPROVED | Main menu: New Game, Continue, Fullscreen, Options; independent SFX and music volume. Fullscreen control not on play HUD. |
| D018 | APPROVED | Continue survives ordinary reload/browser restart; landscape guard, fullscreen and best-effort automatic landscape lock, with manual rotation fallback. |
| D019 | APPROVED | Basic SFX generated in code; owner supplies music later. Stable asset folders and filenames; PNG starting format. |
| D020 | WORKING | WAV initial music format; evaluate compressed delivery only if download size warrants it. PR01 uses versioned localStorage records for the level entry and separate settings. Future checkpoint granularity remains open. |
| D021 | WORKING | Runtime asset contract and reserved slots in ASSET_CONTRACT. Exact hero frame dimensions, grid offset and padding remain OPEN. |
| D022 | WORKING | Level 01 residential Chełmiec-inspired route to a shop; platforming-first layered environment, quieter backgrounds, original hybrid visual direction (concept C with B readability recommended, not locked). School, church, rainy riverside and winter candidates; branching and mount mechanics open. |
| D023 | WORKING | Left thumb for directional controls and right thumb for actions; one patrol mob; checkpoint restart with stable identifiers. |
| D024 | APPROVED | Four mobile controls (LEFT, RIGHT, JUMP, ATTACK) with manual movement and simultaneous multitouch actions. |
| D025 | APPROVED | Start unarmed. Collect a dumbbell to unlock unlimited throwing. A hit while armed removes the weapon and grants temporary invulnerability. A hit while unarmed causes defeat. |
| D026 | APPROVED | Energy drains over time. Running out causes defeat. Steak and Harnaś pickups restore energy. |
| D027 | APPROVED | Future power-ups and mounts follow Adventure Island-inspired principles. Exact mechanics and assets remain OPEN. |
| D028 | APPROVED | Back to Menu suspends a live run in memory. Continue prioritizes that run in the current page and uses the checkpoint save after reload or a terminal run. New Game requires confirmation before replacing a live run. |
| D029 | APPROVED | Use the existing run animation during active grounded play, including while stationary. Nonlethal mob contact applies subtle recoil. Recoil tuning remains provisional. |

| D030 | APPROVED | Use Polish player-facing copy and a native in-game New Game confirmation for an active suspended run, a saved midpoint or an unreadable save. Keep the title Popek's Adventure. |
| D031 | APPROVED | Dumbbell throws follow a shorter ballistic arc with visual spin and stop on the first terrain or enemy impact. Throw tuning remains provisional. |

No numeric gameplay constants, asset dimensions, level orders or hosting are final until approved. Repository docs are the source of truth; tracker is for work status.
