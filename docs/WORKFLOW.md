# Workflow

## Lean stages
1. Agree on minimal gameplay and visuals; mark unanswered decisions.
2. Confirm stack and static output strategy.
3. Build the MVP in the approved increments below. Use canonical asset IDs and functional fallbacks.
4. Validate touch, jump feel, orientation, fullscreen, save/Continue and audio on physical phones.
5. Produce original assets and a handful of authored stages sharing mechanics; add bonus stages and personal touches.
6. Balance and test; approve publication separately. Finish well before birthday.

## MVP roadmap

| PR | Scope |
|---|---|
| PR01 — Foundation & Game Shell | Menu, options, save/Continue, fullscreen, orientation, lifecycle, assets and audio foundations, and a placeholder level entry. |
| PR02 — Core Platforming | Movement, multitouch controls, jumping, physics, collision geometry, player animation, camera, parallax and graybox level. |
| PR03 — Combat & Survival | Weapon pickup, throwing, enemy behavior, damage, energy, collectibles, procedural gameplay SFX, defeat, checkpoints and level completion. |
| PR04 — Asset Integration & MVP Polish | Approved hero and dumbbell assets, animation validation, physical device testing, gameplay tuning and regression fixes. |

## Roles
Owner: creative/product approvals, reference assets, phone tests, release permission.
ChatGPT: game design, documentation, production prompts, reviews and creative coordination.
Codex: approved implementation tasks and local tests, no unauthorized deployment or binary edits.
Other tools: choose the lowest-cost appropriate option, with paid jobs explicitly authorized.

## Task format
Goal / deliverable / scope / constraints / validation / stop condition. Keep increments coherent. Avoid unnecessary PR churn and CI runs; use local focused tests and builds first. For substantive changes, review diffs and record verification. Prefer draft PRs for reviewable implementation; owner decides merge. Documentation-only initial bootstrap can be on main in an empty repository.

## Tracker plan (not created)
One Google Sheets workbook if approved (not a prerequisite for the MVP), tabs: DASHBOARD, TASKS, ASSETS, LEVELS, AUDIO. Track IDs, status, owner, dependencies, approved asset path and evidence as relevant. Use repo docs for decisions/contracts; do not duplicate them in the tracker.

## Read prior lessons
[Simple Browser Game Cookbook](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/docs/SIMPLE_BROWSER_GAME_COOKBOOK.md) and [Browser Game Lessons](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/docs/BROWSER_GAME_LESSONS.md). Reuse only relevant proven practices: simple UI, proper device validation, non-critical media loading, minimal architecture.
