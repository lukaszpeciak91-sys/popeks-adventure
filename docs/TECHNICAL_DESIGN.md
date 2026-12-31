# Technical design

## Platform
Confirmed: mobile-first landscape browser game; show a rotate-device guard in portrait as in Kłusoczłek. Desktop keyboard support. No automatic deployment or custom Actions workflows during foundation.
PR01 uses Phaser 3 / Arcade Physics and Vite. Prefer static output, relative asset URLs, no backend. GitHub Pages is proposed primary hosting; here.now is fallback/test option. Termux or local Codex build/test; verify actual deployment constraints before release. Do not assume GitHub Pages branch deployment bypasses the account's Actions restrictions.

## PR01 architecture

- Vite builds a static JavaScript application with a relative base. Phaser 3 owns the canvas and a single placeholder scene with Arcade Physics enabled. The logical viewport is configurable in `src/config.js` and starts at 480 × 270 (WORKING).
- Native DOM buttons and sliders own menu, options and return navigation. The placeholder draws its decoration procedurally. The asset catalog reserves all MVP slots. PR01 requests only the optional menu and test WAVs, after audio interaction. Artwork loading and sheet validation belong with the scenes that use them.
- One browser lifecycle observer combines portrait, visibility, page and focus signals. It observes the safe-area box, sizes the stage and lets Phaser fit the canvas. The placeholder and audio resume automatically when active again. Returning from the back-forward cache keeps the current screen.
- The localStorage adapter validates separate settings and progress records. The only persisted entry is `level-test` / `entry`. New Game asks before replacing an existing record, including unreadable data. Storage failures allow play and report when progress cannot be saved.
- One gesture-created Web Audio context contains separate SFX and music gains. A short oscillator click validates SFX. One looping media element switches tracks by screen and pauses when inactive. Missing or rejected music playback is nonfatal.

## Movement and collision
Reuse principles from Justimania, not its portrait viewport, automatic bounce or procedural generator. Reference constants: gravity 1100, initial vertical jump velocity -570, horizontal max speed 205, acceleration 900, drag 1200 (logical units and seconds). These are not Popuś tuning values.
- Manual ground jump; air steering; responsive acceleration/deceleration.
- Candidate: variable jump height, short coyote time and input buffer; validate by feel.
- Stable body collision independent of artwork, transparent margins and animation frames; feet anchored to ground. Separate player/enemy damage areas, projectile colliders and terrain geometry. Slightly forgiving contact boundaries; exact sizes after physical testing.
- Dumbbell throws integrate an arc and spin on active-play time. A two-axis swept hitbox selects the earliest contact with terrain or the mob independently of sprite rotation. See [MVP-PR07](MVP-PR07.md).
- Design required jumps with conservative reachable envelopes and safety margin; avoid impossible jumps and blind landings. No need for procedural levels unless explicitly approved.
- Camera follows horizontal player progress with room to see upcoming hazards; exact backtracking and vertical follow TBD.

## Mobile input and lifecycle
WORKING layout: left thumb LEFT/RIGHT, right thumb JUMP/ATTACK; support simultaneous movement+jump+attack without one release cancelling another. Decide tap/hold behavior before implementation. Keep controls in screen space, safe-area aware, large touch targets; no scrolling/zoom gestures on play surface. Per-pointer ownership and release/cancel/outside cleanup; reset on pause, rotate, blur, background and scene shutdown. Freeze simulation and energy on pause/hidden/portrait; resume only when appropriate. Keep UI readable on real devices, not merely screenshots. Fullscreen support is requested from a user gesture in the main menu; best-effort landscape lock only where supported, otherwise show the rotate guard and respect OS orientation. Do not force or fake fullscreen, retry endlessly or block play when permission/API unavailable; keep responsive layout, safe areas and normal browser mode functional. Recompute viewport on orientation, resize and fullscreen changes without reloading/restarting the level. Clear inputs and freeze energy/simulation on interruption; require explicit Resume after an interruption during play. No fullscreen control on game HUD; optional in pause options. PR01 reference adaptations are listed below.
Use a simple DOM overlay for menu/game-over/victory where suitable, with deterministic reset.

## Persistence and menus
Approved behavior: New Game, Continue (enabled with a suspended live run or a valid save), Fullscreen and Options; separate SFX and music volume, saved across ordinary reload and browser closure. Player-facing copy is Polish. A native modal confirms New Game when a live run is suspended, a midpoint is saved or the save is unreadable. A fresh or entry-only save without a live run opens directly. See [MVP-PR05](MVP-PR05.md) for live suspension, lifecycle Resume and checkpoint fallback.
Working implementation: versioned JSON in localStorage, separate namespaced keys (popeks-adventure:save:v1 and popeks-adventure:settings:v1). Store stable level/checkpoint IDs and progression, not transient physics objects; save at checkpoint/level start/completion and settings changes. The test level has entry and midpoint checkpoints. Checkpoint recovery starts at a safe spawn with full energy and a weapon pickup nearby. Menu return preserves progress; New Game resets only game progress, not options. Validate schema and defaults/migrations; corrupt or unavailable storage must fail safely with usable New Game and honest save warning. No promise of survival after clearing site data, private browsing or change of origin/host; cache is not the save store. No cloud account, backend or service worker required.

## Audio
Procedural original non-musical SFX via Web Audio (jump, throw, hit, pickup, hurt, defeat, UI/finish as needed); use short oscillators/noise/envelopes and one SFX gain. Separate music gain, persisted volume controls; start/unlock audio only after an interaction and handle rejected playback. Pause/mute on hidden/portrait as appropriate; no accumulated SFX on resume. Music is optional WAV supplied later, loop by track ID; missing music = silence. Avoid generating or embedding soundtrack now.


## Background and render
Use layered camera-driven horizontal parallax; optional independent drift for clouds/weather. Prefer seamless repeating pixel-art layers where practical; crossfade between oversized compositions when non-seamless art warrants it. Sky Mayhem has static sky and three cloud layers (0/5/12/23 logical px/s), two recycled images per moving layer, overscan and smoothstep crossfade during the final 18% of the cycle. No per-frame texture creation. Adapt to camera travel and new art, not the ship's drift rates by default. Keep gameplay layer and HUD distinct; nearest-neighbor filtering for pixel visuals. Lazy non-critical audio; missing optional audio never blocks startup.

## Reference implementation links
- [Justimania gameplay contract](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/docs/GAMEPLAY_CONTRACT.md), [Player](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/src/gameplay/Player.js), [difficulty/reachability](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/src/gameplay/difficulty.js), [background](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/src/gameplay/BackgroundManager.js).
- [Kłusoczłek parallax](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/src/airship-parallax.js), [parallax tests](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/tests/airship-parallax.test.js), [joystick](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/src/joystick.js), [viewport/orientation](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/src/viewport.js), [player visual](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/src/character-visual.js).
These files were inspected during concept discussion except player visual, which is a reference for later review. No code has been ported or tested for this project.

PR01 adapts these accessible references:

- Justimania uses native DOM actions over Phaser and keeps optional media outside startup. [Browser Game Lessons](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/docs/BROWSER_GAME_LESSONS.md)
- Kłusoczłek observes the safe-area game box and refreshes Phaser sizing after viewport changes. It requests fullscreen from a gesture and treats orientation lock as optional. [Viewport](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/src/viewport.js), [Fullscreen](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/src/fullscreen.js)
- Gridfall combines background/foreground lifecycle signals with teardown and contains audio failures. PR01 uses those patterns with the placeholder scene and one Web Audio context. [Session lifecycle](https://github.com/lukaszpeciak91-sys/Gridfall-Tactics/blob/main/src/systems/sessionLifecycle.js), [Audio safety](https://github.com/lukaszpeciak91-sys/Gridfall-Tactics/blob/main/src/audio/audioSafety.js)

## Prototype acceptance
After implementation approval, verify:
- Main menu and Options work; fullscreen/rotation fallback, safe areas and orientation guard work during menu and play; exiting fullscreen or rotating does not reset progress; returning clears stale input.
- One graybox level supports responsive move/jump/throw, one basic mob, energy/pickups, camera scroll, win/fail/restart. Simultaneous movement+jump+attack, pointer cancellation and keyboard work; stable physics regardless of art.
- Continue restores saved progress after reload and normal browser close/reopen; New Game confirmation, volume persistence and corrupt/blocked storage fallback work.
- All reserved assets can be absent; menu and game remain playable with readable procedural visuals and SFX. Approved player sheet and dumbbell drop in at canonical paths; no gameplay code edits. No soundtrack needed.
- Verify source tests/build separately from physical Android Chrome and iPhone Safari touch/orientation/fullscreen/audio/lifecycle checks before bulk art/levels. Exact constants and viewport remain provisional until tuning.
