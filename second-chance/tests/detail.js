// The dressing on the walls and floors (src/detail.js) is in nobody's way: in every place, on every night that uses it,
// nothing solid it adds stands on a person, a clue, a thing to pick up, a way in or out, or a spot an enemy starts from.
// Also: each place stays inside a drawing budget a phone can hold, and coming and going leaves nothing behind.
//   node tests/detail.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const idx = 'file://' + path.resolve(__dirname, '../index.html'), bad = [], errs = [], cost = {};
  const RUNS = [[1, ['block']], [6, ['chapel', 'market', 'canal']], [7, ['canal', 'diner', 'market']], [10, ['canal', 'market']], [11, ['canal', 'hill']], [12, ['house', 'hill']], [13, ['block']], [14, ['court', 'canal']], [15, ['hill', 'house']], [17, ['canal']], [18, ['court']], [20, ['block']]];
  const total = RUNS.reduce((n, r) => n + r[1].length, 0); let seen = 0;
  const work = async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    while (RUNS.length) { const [n, areas] = RUNS.shift(), p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.on('pageerror', e => errs.push(e.message)); await p.goto(idx); await p.waitForTimeout(500);
      await p.evaluate(n => { localStorage.clear(); SC.settings.recaps = false; SC.ui.closeMenu(); SC.startChapter(SC.CHAPTERS.find(c => c.n === n), 'ember'); }, n);
      for (let k = 0; k < 60 && !(await p.evaluate(() => SC.chapterReady)); k++) await p.waitForTimeout(200);
      for (const a of areas) { const r = await p.evaluate(a => new Promise(res => { SC.manual = true; const W = SC.world, ST = s => { for (let i = 0; i < s * 20; i++) SC.tick(1 / 20); };
        const flush = () => { for (let i = 0; i < 200 && (SC.ui.blocking() || SC.cine.active()); i++) { if (SC.cine.active()) SC.cine.skip(); else if (SC.ui.dlg && SC.ui.dlg.choosing) SC.ui.pick(0); else if (SC.ui.menuOpen) SC.ui.closeMenu(); else SC.ui.tap(); ST(0.15); } };
        const done = () => { ST(0.5); flush(); const D = W.solids.filter(s => s.detail), hit = (x, y, z, r) => D.find(s => x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1 && y + 0.1 < s.y1 && y + 1.6 > s.y0), out = [], say = (what, x, y, z, r) => { const s = hit(x, y, z, r); if (s) out.push(what + ' at ' + [x, y, z].map(v => v.toFixed(1)) + ' in ' + [s.x0, s.z0, s.x1, s.z1].map(v => v.toFixed(1))); };
          const def = W.AREAS[a]; for (const k in def.spawns) { const s = def.spawns[k]; say('way in ' + k, s[0], s[1], s[2], 0.35); } def.exits.forEach(e => say('way out ' + e.to, (e.box[0] + e.box[2]) / 2, e.y || 0, (e.box[1] + e.box[3]) / 2, 0.5));
          W.interacts.forEach(i => { let ok = !hit(i.x, i.y || 0, i.z, 0.3); for (let k = 0; !ok && k < 8; k++) ok = !hit(i.x + Math.sin(k * 0.785) * 0.9, i.y || 0, i.z + Math.cos(k * 0.785) * 0.9, 0.35); if (!ok) out.push('clue ' + i.id + ' cannot be stood at'); });
          W.pickups.forEach(i => say('pickup', i.o.position.x, i.o.position.y - 0.6, i.o.position.z, 0.1)); (SC.humanoids || []).forEach(h => { let o = h.group, v = true; for (; o.parent; o = o.parent) if (!o.visible) v = false; if (v && o === SC.gfx.scene) say('person ' + h.kind, h.group.position.x, h.group.position.y, h.group.position.z, 0.2); });
          (SC.enemies || []).forEach(e => say('enemy', e.pos.x, e.pos.y, e.pos.z, 0.3));
          const R = SC.gfx.renderer, I = R.info; I.autoReset = false; R.render(SC.gfx.scene, SC.gfx.camera); I.reset(); R.render(SC.gfx.scene, SC.gfx.camera); const c = [I.render.calls, I.render.triangles, D.length]; I.autoReset = true;
          const g = []; for (let i = 0; i < 3; i++) { W.loadArea(a); R.render(SC.gfx.scene, SC.gfx.camera); g.push([I.memory.geometries, I.memory.textures, W.dyn.length]); } res({ out, c, g }); };
        flush(); if (W.areaId === a) return done(); SC.story.go(a, Object.keys(W.AREAS[a].spawns)[0]); let k = 0; const w = () => { ST(0.3); if (W.areaId === a || k++ > 40) done(); else setTimeout(w, 5); }; w(); }), a);
        seen++; r.out.forEach(x => bad.push('ch ' + n + ' ' + a + ': ' + x)); cost[a] = r.c; if (!r.c[2] && a !== 'diner' && a !== 'court') bad.push('ch ' + n + ' ' + a + ': not dressed');
        if (r.c[0] > 420 || r.c[1] > 260000) bad.push('ch ' + n + ' ' + a + ': too much to draw, ' + r.c.join(' ')); if (r.g[2][0] > r.g[1][0] + 3 || r.g[2][1] > r.g[1][1] + 3) bad.push('ch ' + n + ' ' + a + ': something is left behind ' + JSON.stringify(r.g)); }
      await p.close(); } await b.close(); };
  await Promise.all([work(), work(), work()]);
  for (const a in cost) console.log(a + ': ' + cost[a][0] + ' draws, ' + Math.round(cost[a][1] / 1000) + 'k triangles, ' + cost[a][2] + ' solids added');
  [...new Set(bad)].forEach(x => console.log('FAIL ' + x)); [...new Set(errs)].forEach(x => console.log('FAIL error: ' + x)); if (seen !== total) console.log('FAIL only ' + seen + ' of ' + total + ' places seen');
  const ok = !bad.length && !errs.length && seen === total; console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
})();
