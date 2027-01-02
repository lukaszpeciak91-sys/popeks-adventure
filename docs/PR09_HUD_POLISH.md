# PR09 — HUD Polish / Retro Arcade

## Goal
Polish the existing HUD before physical Level 01 acceptance. Match the SNES-inspired art direction without obscuring scenery or changing gameplay. PR08 is merged.

## Approved design
- Top left: compact energy panel with 12 retro segments, green / amber / red according to remaining energy. Suggested thresholds: above 50%, above 20%, otherwise red. Subtle low-energy pulse; respect reduced motion. Display partial segments where useful; preserve exact underlying energy and accessible progress semantics.
- Beside energy: existing dumbbell asset, crisp nearest-neighbor rendering; full color when armed, dimmed when unarmed. Preserve accessible Polish state text.
- Top right: compact pause-style icon (accessible label "Menu"); retain existing return-to-menu and live Continue behavior, not a new pause mechanism.
- Bottom left: left/right controls. Bottom right: jump/attack. Four equal square touch targets, responsive sizing around 44–66 CSS px where space permits, consistent gaps and bottom alignment. Semi-transparent dark slate faces, restrained warm-neutral outlines, subtle inset bevel and clear held feedback.
- Direction icons: one centered SVG silhouette and its exact 180-degree rotation; identical viewBox, optical center and dimensions. No font glyph arrows. Jump: upward arrow; attack: dumbbell icon. Small Polish labels "SKOK" and "ATAK". Decorative icons must not intercept pointer events.
- Boss: centered upper HUD during active Złomiara encounter only, name "ZŁOMIARA" and five red health segments reflecting actual boss health. Avoid overlap with energy/menu at narrow landscape sizes; use a second row if needed. Hide on encounter end/reset and outside gameplay. Reuse existing boss state/rendering path where practical; no duplicate health display.

## Implementation boundaries
Keep existing HTML/CSS HUD and control bindings. Inspect index.html, src/style.css, src/main.js, src/controls.js and the relevant boss/world HUD code only. Preserve data-control identifiers, pointer capture/release/cancel behavior, simultaneous movement + jump/attack, keyboard bindings, safe-area handling, orientation lifecycle, save/checkpoint, menu and terminal behavior. Preserve existing status/error messages. Keep desktop controls visible as today. No new binary assets, dependencies, gameplay tuning, level changes or unrelated refactors. UI in Polish; code/docs in English.

## Acceptance
- Equal button dimensions and mirrored, centered arrows at representative landscape sizes; no clipped or overlapping HUD.
- Energy and weapon indicators reflect actual state, including reset, damage and pickup; boss segments reflect five-hit encounter and clear correctly.
- Existing held feedback, multitouch, keyboard, menu/Continue and lifecycle behavior remain intact.
- Run existing tests and build; focused local smoke if available. Report actual results and limitations. Physical Android Chrome and iPhone Safari acceptance remains owner responsibility; do not claim it from emulation.
- One focused PR; no automatic merge, deployment or GitHub Actions. Stop after implementation and report changed files and checks.
