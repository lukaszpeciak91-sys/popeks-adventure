# Workflow

## Lean stages
1. Agree on minimal gameplay and visuals; mark unanswered decisions.
2. Confirm stack and static output strategy.
3. Build one ugly complete vertical slice only after approval.
4. Validate touch, jump feel, orientation and lifecycle on physical phones.
5. Produce original assets and a handful of authored stages sharing mechanics; add bonus stages and personal touches.
6. Balance and test; approve publication separately. Finish well before birthday.

## Roles
Owner: creative/product approvals, reference assets, phone tests, release permission.
ChatGPT: game design, documentation, production prompts, reviews and creative coordination.
Codex: approved implementation tasks and local tests, no unauthorized deployment or binary edits.
Other tools: choose the lowest-cost appropriate option, with paid jobs explicitly authorized.

## Task format
Goal / deliverable / scope / constraints / validation / stop condition. Keep increments coherent. Avoid unnecessary PR churn and CI runs; use local focused tests and builds first. For substantive changes, review diffs and record verification. Prefer draft PRs for reviewable implementation; owner decides merge. Documentation-only initial bootstrap can be on main in an empty repository.

## Tracker plan (not created)
One Google Sheets workbook if approved, tabs: DASHBOARD, TASKS, ASSETS, LEVELS, AUDIO. Track IDs, status, owner, dependencies, approved asset path and evidence as relevant. Use repo docs for decisions/contracts; do not duplicate them in the tracker.

## Read prior lessons
[Simple Browser Game Cookbook](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/docs/SIMPLE_BROWSER_GAME_COOKBOOK.md) and [Browser Game Lessons](https://github.com/lukaszpeciak91-sys/justimania-mountain-edition/blob/main/docs/BROWSER_GAME_LESSONS.md). Reuse only relevant proven practices: simple UI, proper device validation, non-critical media loading, minimal architecture.
