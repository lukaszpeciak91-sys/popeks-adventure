# Technical design

## Platform
Confirmed: mobile-first landscape browser game; show a rotate-device guard in portrait as in Kłusoczłek. Desktop keyboard support. No automatic deployment or custom Actions workflows during foundation.
Working stack (not yet locked): Phaser 3 / Arcade Physics and Vite. Alternatives include plain Canvas/JS if clearly cheaper. Prefer static output, relative asset URLs, no backend. GitHub Pages is proposed primary hosting; here.now is fallback/test option. Termux or local Codex build/test; verify actual deployment constraints before release. Do not assume GitHub Pages branch deployment bypasses the account's Actions restrictions.

## Movement and collision
Reuse principles from Justimania, not its portrait viewport, automatic bounce or procedural generator. Reference constants: gravity 1100, initial vertical jump velocity -570, horizontal max speed 205, acceleration 900, drag 1200 (logical units and seconds). These are not Popuś tuning values.
- Manual ground jump; air steering; responsive acceleration/deceleration.
- Candidate: variable jump height, short coyote time and input buffer; validate by feel.
- Stable body collision independent of artwork, transparent margins and animation frames; feet anchored to ground. Separate player/enemy damage areas, projectile colliders and terrain geometry. Slightly forgiving contact boundaries; exact sizes after physical testing.
- Design required jumps with conservative reachable envelopes and safety margin; avoid impossible jumps and blind landings. No need for procedural levels unless explicitly approved.
- Camera follows horizontal player progress with room to see upcoming hazards; exact backtracking and vertical follow TBD.

## Mobile input and lifecycle
Suggested layout: left thumb left/right, right thumb jump/attack; support simultaneous movement+jump+attack without one release cancelling another. Decide tap/hold behavior before implementation. Keep controls in screen space, safe-area aware, large touch targets; no scrolling/zoom gestures on play surface. Per-pointer ownership and release/cancel/outside cleanup; reset on pause, rotate, blur, background and scene shutdown. Freeze simulation and energy on pause/hidden/portrait; resume only when appropriate. Keep UI readable on real devices, not merely screenshots. Fullscreen is optional, not a required browser capability.
Use a simple DOM overlay for menu/game-over/victory where suitable, with a deterministic reset; persistence semantics still open.

## Background and render
Use layered camera-driven horizontal parallax; optional independent drift for clouds/weather. Prefer seamless repeating pixel-art layers where practical; crossfade between oversized compositions when non-seamless art warrants it. Sky Mayhem has static sky and three cloud layers (0/5/12/23 logical px/s), two recycled images per moving layer, overscan and smoothstep crossfade during the final 18% of the cycle. No per-frame texture creation. Adapt to camera travel and new art, not the ship's drift rates by default. Keep gameplay layer and HUD distinct; nearest-neighbor filtering for pixel visuals. Lazy non-critical audio; missing optional audio never blocks startup.

## Reference implementation links
- [Justimania gameplay contract](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/docs/GAMEPLAY_CONTRACT.md), [Player](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/src/gameplay/Player.js), [difficulty/reachability](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/src/gameplay/difficulty.js), [background](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/src/gameplay/BackgroundManager.js).
- [Kłusoczłek parallax](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/src/airship-parallax.js), [parallax tests](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/tests/airship-parallax.test.js), [joystick](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/src/joystick.js), [viewport/orientation](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/src/viewport.js), [player visual](https://github.com/lukaszpeciak91-sys/klusoczlek/blob/main/src/character-visual.js).
These files were inspected during concept discussion except player visual, which is a reference for later review. No code has been ported or tested for this project.

## Prototype acceptance
After design approval: a graybox level starts, supports mobile controls, moves/jumps/throws, handles one enemy and pickups, drains energy, scrolls, wins or loses and restarts. Validate at least movement+jump+attack, cancellation and repeated rotation on real phones before producing final art/levels. Exact constants and viewport remain provisional until this stage.
