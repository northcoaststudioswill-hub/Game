# 36.5 brief: camera fade, return jobs, sheckels everywhere

S = /tmp/claude-0/s/082809106407/scratchpad. Base: `S/work31.html`, which is live build 36.4.1. Never edit it.

All the rules in `S/blv/BRIEF.md` still bind: lore only, every invention flagged **mine**, the cast rules, banned names, seed rule, performance and saves. The engine API is `S/blv/engine/API.md`, and the six level designs are in `S/blv/design/LEVELS.md`.

## Will's words, Dec 18
- "Sometimes the camera still comes in too close, but I do really like these new underground areas."
- He agreed to my plan: fade the wall between the camera and Brick (the Mario Odyssey way) instead of pulling the camera in, and add return jobs inside the six levels, Mario 64 style. Each level gets 3–4 different jobs that change how you play it.
- "shekels should just be the money around the whole game. The ones outside and inside, so we don't have an extra currency."

## Testing and deliverables
- **Testing:**
  - Run every browser under `flock S/bots/browser.lock`.
  - Copy `S/mkgame.py` into your folder and point it at your own work file and module-check file. Never write into `S/bots/` or `S/mod_check.mjs`.
  - The six-level smoke test is `S/blv/final/all6.js`; copy it and point it at your page.
  - The regression is `S/runreg32.sh`, with baseline `S/reg32.log`.
  - The layout check is `S/swarm/lay.js`, with baseline `S/blv/final/lay30.json`.
- **Deliverables:** `patch.py` (in.html out.html, exact replacements each asserted once), `REPORT.md` with the **mine** list and the checks, and `shots/`. Look at every shot before you keep it.
