# MVP-PR02 — Core Platforming
Status: ready for implementation; gameplay tuning provisional.
Base: main after PR01. Follow AGENTS.md Lean Execution Protocol and approved DECISIONS.md.

## Goal
Replace the placeholder entry with one playable scrolling graybox level. Owner can assess movement and jumping on a phone before combat is added.

## Scope
- Retain Phaser Arcade, existing menu, settings, save entry, audio and lifecycle. Use the existing logical viewport.
- Four touch buttons LEFT, RIGHT, JUMP, ATTACK; independent pointer ownership, simultaneous direction and jump, release/cancel/blur/rotation cleanup. ATTACK is reserved and has no combat effect yet. Desktop arrow keys and space for development.
- Manual ground jump, acceleration/braking, air steering and reliable landing. Working default: variable jump height. Centralize tunable physics; do not lock numeric values into tests. Apply Justimania's reachability margin and separate visual/collision geometry, adapting its motion rather than copying auto-bounce.
- One authored short test level: flat start, raised platforms, gaps and a clear end marker. Ensure jumps are reachable from intended takeoff points with a safety margin. Falling resets to entry; no combat or progression system.
- Horizontal camera following with level bounds and simple camera-driven parallax using procedural layers. Reuse Kłusoczłek principles of bounded reusable layers; no per-frame texture creation or unnecessary crossfade system.
- Use existing public/assets/player/popek-sheet.png for idle/run/jump/fall if actual frame rectangles can be identified reliably. Sheet is 256x256, nine row-major poses; do not assume 256/3 frame size. Record actual rectangles/anchors centrally. If ambiguous, retain procedural fallback and report the blocker. Never edit binary assets. Existing public/assets/projectiles/dumbbell.png is reserved for PR03; no weapon pickup or throw now.
- Preserve menu return, Continue entry and orientation/fullscreen behavior. Pause on interruption, clear held inputs, require deliberate resume after interruption during play. No duplicated lifecycle listeners.
- Update affected progress and asset documentation only; note both existing PNGs and actual integration status.

## Validation and stop
Inspect diff, run relevant existing tests and one final local build. New automated tests only if needed for a critical stable input/collision contract or confirmed regression; no tests of provisional physics numbers, visual layout or placeholder geometry. No broad browser automation, Actions, deployment or repeated historical repo audits. Report build/test results and a short owner manual checklist (movement, simultaneous jump, landing, camera, interruption). Physical acceptance remains pending until owner tests. Open one Draft PR targeting main, do not merge. No combat, enemies, energy, pickups, checkpoints, gameplay SFX, mounts, transformation or final level art; these remain later increments.
