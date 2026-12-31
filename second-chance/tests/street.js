// The street talking: at every pair of townsfolk, in each stretch of the weekend, Dez walks up and overhears one
// conversation, the right one for what has happened so far, and the people stand clear of walls and of each other.
//   node tests/street.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await page.goto('file://' + path.resolve(__dirname, '../index.html') + '#part2'); await page.waitForTimeout(1200);
  const stages = [
    ['saturday', { arrived: 1, dawn_done: 1, met_nell: 1, notebook: 1 }],
    ['after the crypt', { e_crypt: 1, list: 1, rosa_done: 1, tommy_done: 1, debrief: 1 }],
    ['sunday', { sunday: 1, josie_note: 1, josie_done: 1, hask_done: 1, pruitt_done: 1, pick_done: 1, gang_done: 1 }],
    ['after the end', { ending: 1, burned: 1 }],
    ['tuesday, before closing', { monday: 1, tuesday: 1 }],
    ['tuesday, Otis taken', { t_close: 1, otis: 'taken' }]];
  const res = [];
  for (const [name, add] of stages) {
    res.push(await page.evaluate(([name, add]) => {
      SC.manual = true; const F = SC.flags, pl = SC.player, W = SC.world, out = { stage: name, heard: [], miss: [], clash: [] };
      SC.ui.closeMenu(); SC.state = 'play'; pl.control = true; Object.assign(F, add); if (F.sunday) SC.gfx.setTime('sunday');
      for (const area of (F.tuesday ? ['block'] : ['canal', 'market'])) {
        SC.story.go(area, area === 'block' ? 'ferry' : Object.keys(W.AREAS[area].spawns)[0]); for (let i = 0; i < 20; i++) SC.tick(1 / 30);
        const ppl = SC.story.people.filter(p => p.on);
        for (const sp of { canal: ['c1', 'c2', 'c3'], market: ['m1', 'm2', 'b1'], block: ['tl', 'tp', 'ts'] }[area]) {
          const before = Object.keys(F).filter(k => k.startsWith('heard_'));
          const pair = ppl.filter(p => sp && Math.abs(p.x - 0) >= 0).slice(0);   // all; the spot is found from SPOTS below
          // stand Dez two metres off the pair, out of anything solid, and let a moment pass
          const at = SC.story._spots ? SC.story._spots[area].find(s => s.id === sp).at : null;
          const mx = (at[0][0] + at[1][0]) / 2, mz = (at[0][1] + at[1][1]) / 2; let px = mx, pz = mz;
          for (const [dx, dz] of [[2.4, 0], [-2.4, 0], [0, 2.4], [0, -2.4], [1.7, 1.7], [-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7]]) if (!W.inSolid(mx + dx, 0.6, mz + dz, 0.4)) { px = mx + dx; pz = mz + dz; break; }
          pl.place(px, 0, pz, 0); pl.setState('idle'); SC.ui.barkQ = []; for (let i = 0; i < 40; i++) SC.tick(1 / 30);
          const now = Object.keys(F).filter(k => k.startsWith('heard_') && !before.includes(k));
          if (now.length) out.heard.push(sp + ':' + now.join(',')); else out.miss.push(sp);
          for (let i = 0; i < 200; i++) SC.tick(1 / 30);
        }
        // anyone standing in something solid
        for (const g of ppl) for (const s of W.solids) { if (!s.on || s === g.sol || s.ramp) continue;
          if (g.x > s.x0 + 0.12 && g.x < s.x1 - 0.12 && g.z > s.z0 + 0.12 && g.z < s.z1 - 0.12 && g.y + 0.9 < s.y1 && g.y + 1.2 > s.y0) { out.clash.push(area + ' ' + g.kind + ' ' + g.x.toFixed(1) + ',' + g.z.toFixed(1)); break; } }
        for (let i = 0; i < ppl.length; i++) for (let j = i + 1; j < ppl.length; j++) if (Math.hypot(ppl[i].x - ppl[j].x, ppl[i].z - ppl[j].z) < 0.6) out.clash.push(area + ' ' + ppl[i].kind + '+' + ppl[j].kind + ' too close at ' + ppl[i].x.toFixed(1) + ',' + ppl[i].z.toFixed(1));
      }
      return out;
    }, [name, add]));
  }
  // Friday: the four pairs on Ferry Street and in the wharf yard, at three points in the night
  await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1500);
  for (const [name, add] of [['friday, out of the alley', { e_alley: 1, e_street: 1 }], ['after the landing', { clue_bike: 1, e_pier: 1, e_yard: 1 }], ['late', { seen_red: 1, ruth_done: 1, coll_done: 1 }]]) {
    res.push(await page.evaluate(([name, add]) => {
      SC.manual = true; const pl = SC.player, W = SC.world, S = SC.story, out = { stage: name, heard: [], miss: [], clash: [] };
      localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'landing', flags: Object.assign({ intro: 1, path: 'ember', co_intro: 1, co_fight: 1 }, (SC.flags && SC.flags.intro) ? SC.flags : {}, add), path: 'ember', rank: 1, echoes: 3, time: 900, scrip: 60, up: {} }));
      SC.ui.closeMenu(); S.load(); for (let i = 0; i < 10; i++) SC.tick(1 / 30);
      for (const pr of S.fpairs) {
        if (!pr.sp.when()) continue; const before = Object.keys(SC.flags).filter(k => k.startsWith('fh_'));
        let px = pr.mx, pz = pr.mz; for (const [dx, dz] of [[0, -3.2], [0, 3.2], [3.2, 0], [-3.2, 0]]) if (!W.inSolid(pr.mx + dx, 0.6, pr.mz + dz, 0.4)) { px = pr.mx + dx; pz = pr.mz + dz; break; }
        pl.place(px, 0, pz, 0); pl.setState('idle'); for (let i = 0; i < 20; i++) SC.tick(1 / 30);
        const now = Object.keys(SC.flags).filter(k => k.startsWith('fh_') && !before.includes(k));
        if (now.length) out.heard.push(pr.sp.id + ':' + now.join(',')); else out.miss.push(pr.sp.id);
        pl.place(px + (px > 0 ? -16 : 16), 0, 12, 0); for (let i = 0; i < 260; i++) SC.tick(1 / 30);
        for (const g of pr.ps) for (const s of W.solids) { if (!s.on || s === g.sol || s.ramp) continue;
          if (g.x > s.x0 + 0.12 && g.x < s.x1 - 0.12 && g.z > s.z0 + 0.12 && g.z < s.z1 - 0.12 && 0.9 < s.y1 && 1.2 > s.y0) { out.clash.push(pr.sp.id + ' ' + g.x.toFixed(1) + ',' + g.z.toFixed(1)); break; } }
      }
      return out;
    }, [name, add]));
  }
  res.forEach(r => console.log(JSON.stringify(r)));
  console.log(errs.length ? 'ERRORS ' + errs.join('\n') : 'no console errors');
  const pass = res.every(r => !r.miss.length && !r.clash.length) && !errs.length; console.log(pass ? 'PASS' : 'FAIL');
  await browser.close(); process.exit(pass ? 0 : 1);
})();
