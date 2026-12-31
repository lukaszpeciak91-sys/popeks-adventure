# MVP-PR07 — Arcade throw and Polish player experience

## Baseline
Owner reports successful Android Chrome gameplay after RECOVERY-01, including visible hero, terrain and energy drain. Full physical acceptance and iPhone Safari remain open.

## Projectile
Replace the straight dumbbell shot with an Adventure Island-inspired ballistic arc: forward and modest upward initial velocity, downward gravity, visible rotation, shorter practical reach. Tune initial values in the existing combat configuration; these are provisional, not measured original-game constants. Preserve unlimited ammunition while armed, cooldown, facing, throw pose, movement and airborne attacks. Use active-play delta only; freeze during pause/menu and clear on reset. Adapt swept collision to both axes to prevent tunneling through enemies and solid terrain; remove projectile on first impact, expiry or leaving the world. Rotation is visual, independent of collision. Preserve enemy damage and player protection rules. No new dependencies or binary changes.

## Polish UI
Keep title Popek's Adventure, code identifiers, asset paths and repository documentation in English. Translate all player-facing strings (including dynamic statuses, errors, orientation/fullscreen guidance, accessible labels, options, terminal screens and level end marker) into natural Polish with diacritics. Suggested labels: Nowa gra, Kontynuuj, Ustawienia, Menu, Energia, Uzbrojony, Bez broni, Skok, Atak, Wznów, Spróbuj ponownie, Koniec gry, Poziom ukończony, Muzyka, Efekty. Check text fit in landscape and preserve touch targets.

## New Game confirmation
Replace window.confirm with an in-game native DOM modal matching existing menu styling. Inspect the proven confirmation/modal patterns in Kłusoczłek and Justimania; adapt relevant code only. Preserve RECOVERY-01 confirmation conditions: live suspended run, saved midpoint or unreadable save; no prompt for empty or entry-only save without live run. Use Polish context-specific warning and clear actions (Rozpocznij od nowa / Anuluj). Cancel/Escape must preserve run and storage; confirmation executes New Game exactly once. Prevent underlying menu input while open, manage focus, avoid duplicate listeners, preserve landscape guard and fullscreen/lifecycle behavior. No reset or save write before confirmation.

## Scope and validation
Do not redesign menu, change hero/food/dumbbell PNGs, hitboxes, movement, level geometry or other mechanics. Asset stylistic refinement is separate owner work.
Follow AGENTS.md Lean Execution Protocol. Existing relevant tests once and one build; one focused real Chromium smoke if available: Polish menu, fresh New Game without prompt, cancel/confirm live-run replacement, curved rotating throw and collision, pause/Continue. Report actual evidence and blockers, no blind retries. Update affected docs and PROGRESS. Open draft PR; no automatic merge, deployment or Actions. Owner may merge to main after static audit, then git pull and physical Android acceptance; merge is not acceptance. iPhone Safari remains pending until physically tested.
