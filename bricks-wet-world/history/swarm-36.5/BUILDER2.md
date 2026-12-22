# 36.5 return jobs: brief for the level builders

S = /tmp/claude-0/s/082809106407/scratchpad.

## Base
Your base is `S/work32.html`. Never edit it. It is the live build 36.4.1 plus:
- the currency patch (sheckels everywhere, `moneyTxt(n)` / `moneyTxt(n,'n')` / `moneyTxt(n,'h')`; see `S/blv2/cash/REPORT.md`)
- the engine patch (wall fade plus the return-jobs framework; see `S/blv2/engine/API-JOBS.md` and `REPORT.md`)

## Read
1. `S/blv2/BRIEF.md` and `S/blv/BRIEF.md`. All the rules bind: lore only, every invention flagged **mine**, the cast rules, and Mort says only punctuality, "meat" and rudeness.
2. `S/blv2/engine/API-JOBS.md`. Use this API exactly.
3. Your level's section in `S/blv2/design/JOBS.md`, plus §0 (shared rules) and §7.

## Task
Add return jobs 2–4 to your level, inside your own `BLV.def('<key>',...)` block, as JOBS.md designs them. You may simplify a design if it doesn't play well, but say why in your REPORT. Keep each job to about 150 lines or fewer. Any money on screen goes through `moneyTxt`.

The hall builder has an extra note: the engine already registered the hall's job 3 as a worked example. Keep it, polish it if needed, and add jobs 2 and 4.

**Merge safety:** edit only inside your level's `BLV.def` block. Your `patch.py` must apply to `S/work32.html`, and five other builders are patching the same file in parallel. Put every replacement inside your block, each asserted to occur once. If you need an engine change, don't make it; write it in your REPORT under "Engine asks".

## Test
- Run browsers only under `flock S/bots/browser.lock`. Make your own mkgame copy that writes to your own folder.
- Play each job with `__bww.BLV.job(key,n)`: it must be winnable along the intended route, and its fail must restart cleanly.
- Check `BLV.jobNow()` and `info().job` for each job.
- Check that job 1 still pays and finishes. Use a copy of `S/blv2/final/all6c.js` limited to your level.
- 0 errors.
- Take shots of each job (start, the mid-objective, the ending) and look at them.

## Deliverables
In `S/blv2/<key>/`: `patch.py`, `REPORT.md` (jobs built, changes from the design, the **mine** list, checks, engine asks) and `shots/`. Reply with a short summary.
