# Game design

## Concept
Popek's Adventure is an original, humorous horizontal side-scrolling platformer with the pace and simplicity of classic console games. The adult hero Popuś must gather supplies for a party in a fantastical world full of creatures. A short polished adventure matters more than content volume.

## Approved gameplay rules

- Four mobile controls (LEFT, RIGHT, JUMP, ATTACK). Movement is manual and touch actions can be held simultaneously.
- The player starts unarmed. A dumbbell pickup unlocks unlimited throwing.
- Taking damage while armed removes the weapon and grants temporary invulnerability. Taking damage while unarmed causes defeat.
- Energy decreases over time and depletion causes defeat. Steak and Harnaś pickups restore energy.
- Future power-ups and mounts follow Adventure Island-inspired principles.
- The 256 × 256 px hero PNG sheet contains exactly nine poses in a 3 × 3 grid. The dumbbell is a separate sprite.

## Established direction
- Special transformation called Super Kelton, triggered by a fictionalized mass-gainer pickup (Mutant Mass is a candidate). Original transformation design, not an existing anime character.
- Colorful fantastical enemies; no need to make every enemy a personal reference.
- Short classic-style bonus stages built on the core platforming/collecting mechanics, not bespoke minigames.
- Mobile landscape first; keyboard support for desktop.

## Story / content workshop (provisional)
Goal: retrieve Mr. Max, pickled cucumbers and the legendary Tadzik Wódka for the final party. Extra artifacts and story details are open. Names/branding and final presentation remain subject to owner approval.
Candidate environments: residential street to a shop (first introduction); rainy wicker thickets and river embankments; school-themed area; church-themed fantasy setting; snowy winter area. Level count, order, boss designs and enemy roster remain TBD. Use fictionalized humor; personal material stays out of the public repository unless approved.
Candidate enemy patterns: patrol, hop, charge, fly, ranged attack. Prefer reuse of behavior with new original art rather than bespoke code for each creature.

## Open gameplay decisions

- OPEN: directional backtracking, camera behavior, exact touch layout, tap/hold behavior and attack cadence.
- OPEN: invulnerability duration, energy drain and recovery values, defeat presentation and restart semantics.
- OPEN: transformation duration and abilities, mount mechanics, stage count/length, bonus trigger, scoring and progression.
- OPEN: difficulty and checkpoint granularity beyond the PR01 entry save.

## First playable MVP (approved scope, mechanics tuning open)
- Main menu, New Game, Continue, Fullscreen and Options (independent SFX/music volume). Existing progress is not silently discarded.
- One authored test level with flat ground, a few platforms/gaps, camera scroll, energy pickups, one basic mob, dumbbell projectile, player hurt/defeat and a finish/restart route. Use placeholders until approved exports are integrated.
- Test touch and keyboard movement, jumping and attacking together, collision, damage, pickups, energy drain and pause/resume. Exact timing, pacing, touch layout and checkpoint rules remain open.
- Fullscreen/rotate handling and durable local Continue are part of MVP, not post-release extras. No final level art, boss, mounts, transformation, bonus stage, nonlinear map or soundtrack required for the first test.

## Scope
Must: responsive movement, jump, ranged combat, energy/pickups, finish/fail/restart, mobile controls, original art/audio and a complete short adventure.
Should: Super Kelton, classic bonus stages, parallax and personalized humor.
Avoid: complex RPG systems, branching campaigns by default, unique engine per level, online services or elaborate minigames.
