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
- Recorded the approved gameplay rules and the four-PR MVP roadmap. Await owner audit of PR01 before starting PR02.
- The player-facing shell uses temporary English copy. Final language, hosting, checkpoint granularity, artwork and gameplay tuning remain OPEN. The 480 × 270 logical viewport remains WORKING.

## PR01 validation

- Automated: `npm test` and `node --test --test-isolation=none` passed (six cases). Covered save/settings, invalid data, blocked storage and failed writes, viewport fit, lifecycle transitions and listener cleanup, and fullscreen/orientation API fallback.
- Production: `npm run build` passed. Vite reported its large-chunk advisory for the roughly 336 kB gzip Phaser bundle.
- Browser smoke: headless desktop Chromium served the build from `/popeks-adventure/` with zero production PNG/WAV files. Verified startup, navigation, disabled Continue, reload and browser reopen with a persistent profile, cancel/confirm overwrite, independent saved volumes, malformed and blocked storage, portrait/landscape resizing in place, fullscreen entry/exit and rejected fullscreen. Both optional WAVs resolved under the project subpath and their absence allowed continued use.
- Physical device testing remains pending. With an approved WAV present, playback, looping and track switching also remain pending.

## Physical-device acceptance (Android Chrome and iPhone Safari)

- Open in normal browser mode and check menu targets, sliders, viewport fit and safe areas with browser chrome visible.
- Rotate during menu, Options and the placeholder level. Check the portrait guard, landscape recovery and progress preservation.
- Enter and exit fullscreen where available. Check best-effort landscape lock and manual rotation where fullscreen or lock is denied or unavailable.
- Background and foreground the tab, switch apps, lock and unlock the device, and use back/forward. Check screen preservation and audio pause/recovery.
- Create a save and change both volumes. Reload and close/reopen the browser, then verify Continue and both volume values. Check the procedural UI sound and, when an authorized WAV is supplied, independent music volume, looping and track switching.
