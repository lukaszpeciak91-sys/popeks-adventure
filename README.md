# Popek's Adventure

**NEPAHU STUDIOS — Project Popek**

A small, original retro side-scrolling platformer made as a birthday gift. Classic console-style running, jumping, throwing dumbbells and collecting party supplies, with an original world, characters and assets.

**Status:** Level 01 Chełmiec is implemented for review. See [Progress](docs/PROGRESS.md) for validation and physical-device acceptance.

## Start here
- [AGENTS.md](AGENTS.md) — agent and repository rules.
- [Game design](docs/GAME_DESIGN.md) — mechanics and content.
- [Technical design](docs/TECHNICAL_DESIGN.md) — platform, input, physics and references.
- [Art bible](docs/ART_BIBLE.md) and [asset contract](docs/ASSET_CONTRACT.md) — visual direction and production standards.
- [Decisions](docs/DECISIONS.md) — approved versus provisional choices.
- [Progress](docs/PROGRESS.md) — current status and next action.
- [Workflow](docs/WORKFLOW.md) — lightweight production and validation.

## Local development

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The build produces static files in `dist/`. The MVP roadmap is in [Workflow](docs/WORKFLOW.md).

Mobile-first landscape browser game; desktop support is secondary. Keep production small, free where practical, and focused on fun. No custom GitHub Actions or deployment at this stage.
