# AGENTS.md — Popek's Adventure

## Purpose
NEPAHU STUDIOS is making a small, original, mobile-first browser platformer as a personal birthday gift. The deadline is 2027-01-27, with completion intended much earlier. This is lean production between Justimania and Kłusoczłek, not another Lapino-scale project.

## Read before work
Start with docs/PROGRESS.md and docs/DECISIONS.md. Read the relevant design, technical or asset contract before changing that area. Respect approved decisions; treat proposals and TBDs as non-canonical. Ask the owner about material creative or scope decisions; do not silently invent canon.

## Working rules
- Polish conversation; concise English repository documentation and identifiers. Player-facing language is TBD.
- Design first; no implementation until the owner approves the relevant scope.
- Prefer the simplest sufficient approach; reuse validated solutions from prior NEPAHU projects instead of redesigning indiscriminately.
- No backend, unnecessary frameworks, generated scaffolding or speculative architecture.
- Do not create/enable GitHub Actions, publish, deploy, invoke paid generation, change repository visibility, or add paid services without explicit approval.
- Follow ASSET_CONTRACT.md canonical IDs/paths; keep placeholders procedural, gameplay independent of asset loading, and never require optional music. Do not commit drafts or references from private/ or asset-work/.
- Never alter existing user-owned art/audio binaries (including resizing, conversion, optimization or replacement) without authorization. Use placeholders only in an approved prototype.
- Original characters, artwork, music, level layouts and world; inspiration from retro genres is not permission to copy game assets or melodies.
- Public repository: do not commit personal anecdotes identifying third parties, private photos, secrets, tokens or unapproved reference material.
- Each production task states goal, expected result, scope, constraints, validation and stop condition. Prefer coherent small changes and inspect the diff; no arbitrary PR target.
- Keep PROGRESS current after meaningful changes; update DECISIONS when a material choice is explicitly approved. No fabricated test results.
- Use the simplest sufficient model; suggest stronger tools only for clear benefit. Track total cost and rework, not artificial usage experiments.

## Verification
Automated validation is governed by the Lean Execution Protocol below. Physical Android Chrome and iPhone Safari checks are required for touch, orientation, viewport, lifecycle, audio and game feel; source tests do not prove device usability. Report source and physical-device validation separately. Do not claim a build exists until verified.

## NEPAHU Lean Execution Protocol V1
- Keep the approved specification in the repository as the single source of truth. Tasks should reference it briefly, not duplicate it.
- Read only the specification and directly relevant files; inspect prior projects only for a specific reusable solution.
- Implement only approved scope. No speculative systems or unrelated refactoring.
- Add automated tests only for critical stable contracts or confirmed regressions. Do not lock provisional gameplay values, placeholder visuals or temporary behavior into tests.
- Run relevant existing tests and one final build for code changes; documentation-only changes require diff inspection only.
- Do not duplicate owner manual validation or launch extensive browser automation unless explicitly requested.
- Gameplay feel and physical-device acceptance belong to the owner.
- Update only affected documentation. Report actual blockers, deviations and validation results concisely.
- Stop at the requested deliverable. No automatic merge, deployment or next task.
- Use the simplest sufficient model; obtain owner approval before escalating reasoning effort.
