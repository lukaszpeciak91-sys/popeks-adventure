# Progress

## 2026-12-26 — Foundation
- Owner created public repository popeks-adventure.
- Initial documentation records concept, design direction, provisional decisions and prior-project technical references.
- No implementation, asset production, deployment, Actions workflow or physical tests exist in this project yet.
- Target: playable short gift completed substantially before 2027-01-27. A 7–10 day total production estimate was proposed; not a commitment.

## 2026-12-30 — MVP and asset integration planning
- Draft player master and nine-frame sheet produced outside repo; final refinement and export validation pending. Environment concept comparison prepared; visual direction recommendation only.
- Owner requested persistent menu/options/Continue, fullscreen and rotation handling, procedural SFX, and one test platformer with a basic mob.
- Asset contract revised to nine poses, stable PNG paths, optional WAV music, procedural fallbacks. Reserved runtime folders scaffolded; no binary assets or game code.
- No playable build or device tests yet. Implementation requires explicit approval; hosting remains undecided.

## MVP-PR01 — Foundation & Game Shell

- Implemented the Phaser/Vite shell, native menu and options, placeholder level entry, persistent local saves and settings, browser lifecycle, fullscreen/rotation fallback, asset catalog and optional audio.
- Recorded the approved gameplay rules and the four-PR MVP roadmap. PR01 became the base for PR02.
- The player-facing shell uses temporary English copy. Final language, hosting, checkpoint granularity, artwork and gameplay tuning remain OPEN. The 480 × 270 logical viewport remains WORKING.

## PR01 validation

- Automated: `npm test` and `node --test --test-isolation=none` passed (six cases). Covered save/settings, invalid data, blocked storage and failed writes, viewport fit, lifecycle transitions and listener cleanup, and fullscreen/orientation API fallback.
- Production: `npm run build` passed. Vite reported its large-chunk advisory for the roughly 336 kB gzip Phaser bundle.
- Browser smoke: headless desktop Chromium served the build from `/popeks-adventure/` with zero production PNG/WAV files. Verified startup, navigation, disabled Continue, reload and browser reopen with a persistent profile, cancel/confirm overwrite, independent saved volumes, malformed and blocked storage, portrait/landscape resizing in place, fullscreen entry/exit and rejected fullscreen. Both optional WAVs resolved under the project subpath and their absence allowed continued use.
- Physical device testing remains pending. With an approved WAV present, playback, looping and track switching also remain pending.

## Physical-device acceptance (Android Chrome and iPhone Safari)

- Open in normal browser mode and check menu targets, sliders, viewport fit and safe areas with browser chrome visible.
- Rotate during menu, Options and play. Check the portrait guard, landscape recovery and progress preservation.
- Enter and exit fullscreen where available. Check best-effort landscape lock and manual rotation where fullscreen or lock is denied or unavailable.
- Background and foreground the tab, switch apps, lock and unlock the device, and use back/forward. Check screen preservation and audio pause/recovery.
- Create a save and change both volumes. Reload and close/reopen the browser, then verify Continue and both volume values. Check the procedural UI sound and, when an authorized WAV is supplied, independent music volume, looping and track switching.

## MVP-PR02 — Core Platforming

- Replaced the placeholder with a scrolling graybox route. The test level has raised landings, gaps, an end marker and an entry reset after falling.
- Added independent touch controls and desktop arrows/Space. Hold Jump for full height; Attack is reserved. Interruption clears held controls and requires Resume in play.
- The existing 256 × 256 hero PNG supplies idle, run, rising and falling poses. The body stays independent of the sprite, with a procedural fallback for missing or incompatible art. The existing 64 × 64 dumbbell PNG is reserved for PR03.

- Local validation: all six foundation tests passed; the Vite production build passed with the existing Phaser bundle-size advisory. Physical-device acceptance is pending.

### Owner acceptance

- On Android Chrome and iPhone Safari, check steering and braking, simultaneous direction and jump, jump release, stable landings and return to entry after a fall.
- Cross the gaps and reach the end marker. Check camera following, parallax and bounds while moving both ways.
- Rotate or background the app while holding a control. Verify that play stays paused until Resume and no old input carries through. Check Back to Menu and Continue.

## MVP-PR03 — Combat & Survival

- Added dumbbell pickups and throws (ATTACK or X), a patrol mob, weapon loss and contact protection, active-play energy drain, and steak and Harnaś pickups. Both owner-supplied 64 × 64 RGBA food PNGs now load through the canonical catalog IDs. Procedural graphics remain available when either file is missing.
- The midpoint extends the PR01 save format. Restart and Continue spawn at the latest checkpoint with full energy, no weapon, and a nearby dumbbell. Falling, lethal contact, or zero energy triggers defeat. The end marker completes the run. Both terminal screens offer Restart and Back to Menu.
- Audit: audio initialization and playback failures are contained, including when a browser rejects an operation synchronously. Local validation passed for the existing tests, production build, focused audio fault checks, canonical loader registration, pickup texture selection, and byte-for-byte copies of both food PNGs in the build. Vite reported the existing Phaser bundle-size advisory. Browser and physical-device acceptance remain pending.

### Owner acceptance

- On Android Chrome and iPhone Safari, collect and throw the dumbbell while moving and jumping. Verify that throws defeat the mob, armed contact removes the weapon, and sustained contact causes defeat once temporary invulnerability expires.
- Check energy drain during play and freezing during interruption and on terminal screens. Collect both foods, run out of energy, fall, and restart.
- Reach the midpoint and reload, then Continue. Verify the safe spawn, fresh energy and nearby weapon. For live menu suspension, follow PR05 acceptance. Reach the end marker and repeat Restart, Back to Menu, Continue and New Game, including rotation with an overlay open.

## MVP-PR04 — Asset Integration & MVP Polish

- Integrated the throw, hurt and defeat poses from the existing hero sheet using measured frame bounds and footing anchors. Throw and hurt use the existing active-play countdowns. The defeat pose appears with the terminal overlay, including at the viewport edge after a fall.
- Protection alternates full and partial opacity twice per second on the hero sprite and procedural fallback. Full opacity returns on expiry or reset. Damage and movement rules are unchanged.
- The dumbbell, steak and Harnaś now scale from their visible bounds and stay centered on their existing positions. The source PNGs and gameplay collision geometry are unchanged.
- Local validation: `npm test` and `npm run build` passed. Vite reported the existing Phaser bundle-size advisory. The built PNGs match the source files byte for byte.

### Owner acceptance

- On Android Chrome and iPhone Safari, play the test level from entry to finish. Check movement, jump, simultaneous touch input, standing and air throws, hurt and protection feedback, energy pickups, defeat and restart, checkpoint and Continue, repeated menu navigation, rotation, fullscreen and audio settings. Physical-device acceptance is pending.

## MVP-PR05 — Pause, Continue & Final Gameplay Feedback

- Implemented live-run suspension and checkpoint fallback, plus the approved grounded run animation and nonlethal recoil. See [MVP-PR05](MVP-PR05.md) for the continuation rules and owner acceptance checklist. Physical-device acceptance is pending.
- Local validation: `npm test` and `npm run build` passed. Vite reported the existing large-chunk advisory. A focused check with simulated UI, storage and lifecycle events verified live Continue, interruption Resume, overwrite confirmation, terminal Restart and checkpoint fallback.

## Recovery-01 — Failed physical MVP acceptance (2026-12-31)

- Owner ran main (05504b8) locally through Termux/Vite on Android Chrome. HTML menu and HUD appeared; world, hero and platforms did not render, and energy did not drain. The menu and fullscreen placement also failed owner visual expectations. MVP physical acceptance failed.
- Static recovery audit identified a Phaser 3.90.0 scene registration defect: custom top-level functions on the scene config object are not copied onto the actual Scene (resetRun fails in create). Expected runtime TypeError has not yet been captured on device.
- Targeted recovery scope and device-before-merge acceptance gate: [RECOVERY-01](RECOVERY-01.md).

## Recovery-01 — Implementation and Android retest

- Registered the existing world as a Phaser Scene subclass following Justimania and Kłusoczłek. The menu enables play after scene creation and reports initialization failure. New Game confirms replacement of a suspended run, midpoint save or unreadable save.
- Adapted the NEPAHU menu hierarchy, fullscreen icon and button feedback to the native HTML menu and touch HUD.
- Local validation: `npm test` and `npm run build` passed. Vite reported the existing large-chunk advisory. A fresh landscape Chromium session rendered the world after New Game, drained energy, rendered a keyboard jump, froze energy in the menu and resumed the live run with Continue. The page reported no uncaught exceptions or console errors during the smoke check.
- The owner reported visible hero and terrain and working energy drain on Android Chrome after recovery. Full physical acceptance and iPhone Safari remain pending.

## MVP-PR07 — Arcade throw and Polish player experience

- Dumbbells now arc and spin during active play and stop at the first terrain or mob impact. Throw tuning remains provisional.
- The player interface uses Polish. A native modal confirms replacement of a suspended run, a saved midpoint or an unreadable save.
- Local validation: `npm test` and `npm run build` passed. Vite reported the existing large-chunk advisory. A focused landscape Chromium smoke on the production build verified Polish menu labels, fresh start without a prompt, Cancel and Escape with preserved progress, one reset on confirmation, a curved rotating throw, mob and terrain impacts, and live Continue after pausing. No uncaught page exceptions were reported.
- Owner acceptance remains pending on physical Android Chrome and iPhone Safari. See [MVP-PR07](MVP-PR07.md#scope-and-validation).

## LEVEL01-PR08 — Chełmiec

- Implemented the authored road, one-way ledges, layered Chełmiec art, midpoint
  and three enemy behaviors. The locked Złomiara arena opens after five valid
  hits and collecting Mr Max outside Groszek completes the stage.
- Preserved the PR07 controls, throw, damage, energy and live Continue. Existing
  entry and midpoint records load into the corresponding Chełmiec locations
  using the same save format.
- The sky, the four enemy sheets and Mr Max are missing and use procedural
  graphics. See [ASSET_CONTRACT](ASSET_CONTRACT.md) for drop-in paths and exact
  frame registration. Existing art binaries were kept as supplied.
- Local validation: `npm test` and one `npm run build` passed. Vite reported
  its large-chunk advisory. A focused headless Chromium smoke on local Vite
  verified rendering, the first road gap and one-way landing, hits on all three
  enemy types, the midpoint save, live Continue, both boss attacks, rearming
  after damage, five boss hits, Mr Max completion and checkpoint Restart.
  The harness repositioned the player between encounters. Full-route pacing
  and physical Android Chrome and iPhone Safari acceptance remain pending.

## PR09 — HUD Polish / Retro Arcade

- The HTML HUD uses 12 energy segments, the existing dumbbell for weapon
  status, and a compact Menu button. Equal square controls share an inline
  SVG arrow silhouette and retain independent pointer handling.
- Złomiara's five health segments use the live encounter state and replace
  the world-rendered health display.
- Local validation: `npm test` and `npm run build` passed. Vite reported its
  existing large-chunk advisory. A focused Chromium smoke verified control
  geometry at four landscape sizes, simultaneous touch and cancellation,
  keyboard held feedback, energy thresholds, weapon pickup and loss, all five
  boss hits and HUD clearance, Resume and live Continue. The harness
  repositioned the player and stepped combat state for encounter checks.
- Physical Android Chrome and iPhone Safari acceptance remains pending.
- Mobile ergonomics follow-up: increased the square controls to 56–80 CSS px
  and scaled their icons proportionally. Tests and build passed. Chromium
  verified spacing at six landscape sizes down to 320 × 144, emulated
  safe-area clearance, and simultaneous touch and cancellation.
