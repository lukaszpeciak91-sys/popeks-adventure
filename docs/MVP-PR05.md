# MVP-PR05 — Pause, Continue & Final Gameplay Feedback

Build on merged PR04 and follow AGENTS.md Lean Execution Protocol. Close the test-level MVP before owner device acceptance. No production levels, new assets or publishing.

## Approved scope — genuine pause and Continue

- Back to Menu from a live run suspends the existing world in memory, rather than resetting it. Continue from the menu resumes that same run, including player/camera position, velocity, energy, weapon, pickups, mob and projectiles, and remaining active-play combat timers. Preserve the existing world instance; do not add a full-state serialization system.
- Pause physics, gameplay timers/animations and input while away. Clear held/queued input on leaving and re-entering; preserve the existing explicit Resume safety after lifecycle interruption. Options and fullscreen must not invalidate a suspended run. Menu music/settings remain independent.
- Enable Continue if there is a resumable in-memory run even if persistent storage is unavailable. After a reload or browser restart, use the existing checkpoint save and safe-spawn policy, not an exact world snapshot. Do not change the save schema.
- New Game only discards a suspended run after existing overwrite confirmation (also confirm when only a live in-memory run exists). Cancel leaves it intact. Defeat/finish are terminal, not resumable live states; Restart and subsequent checkpoint Continue use the existing reset rules. Avoid stale terminal flags and duplicate listeners.
- Keep existing rotate-device guard, fullscreen fallback, touch ownership, simultaneous controls, hitboxes, camera bounds, audio failure isolation and procedural fallbacks.

## Candidate gameplay polish — awaiting owner approval

- **Run in place:** during active grounded play, reuse the existing three run frames even at zero horizontal velocity; no movement or collision changes. Existing throw/hurt/jump/defeat priorities remain. Paused states freeze the animation. No additional frame or sheet.
- **Hit recoil:** on a nonlethal contact only, use a small one-shot impulse away from the contact and optionally a subtle hop, respecting collision and existing invulnerability. Keep weapon-loss, unarmed defeat, energy rules and blinking unchanged. No long input lock, repeated impulse, camera shake or changes to art. Exact impulse remains provisional; owner tests game feel.

Adventure Island II reference research supports running in place, contact death without a protective mount/skateboard, and time-draining energy. Exact hit recoil and blinking timing were not verified; our existing dumbbell-as-protection rule is an approved original design choice (D025), not a claim about the reference game.

Implement only approved scope. Candidate items require owner confirmation before implementation; update decisions when confirmed.

## Validation / stop

- Run relevant existing tests once and one final local build; add only focused regression coverage for stable continuation semantics if needed. No speculative tests for feel/timing, browser automation, Actions, deployment or binary edits.
- Owner acceptance: leave a live run after collecting a weapon/item, return via Continue and verify preserved state; repeat via Options, rotation/background and fullscreen; ensure no stale controls, no energy loss during pause, confirmed/cancelled New Game, terminal Restart and checkpoint recovery after reload. If gameplay polish is approved, verify animation priority, recoil and protection by playing.
- Update affected documentation (PROGRESS, DECISIONS and prior checklist where superseded). Open Draft PR targeting main, do not merge. Report actual validation and blockers; device acceptance remains pending. Stop for audit.
