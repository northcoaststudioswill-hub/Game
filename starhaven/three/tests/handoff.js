// Starhaven 3D: every part opened the way the part before it hands on (a fresh page, straight there). The place comes up with
// nothing thrown; the village is only built for the parts set in it; nothing is drawn while the screen is black; she is built
// once, in the right clothes; and a page that opened without the village can still go home.
// Usage: node starhaven/three/tests/handoff.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const results = [], check = (n, ok, x) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + JSON.stringify(x) : '')); }, html = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), J = ['begin', 'jumpDawn', 'jumpUmbra', 'jumpClimb', 'jumpCh1', 'jumpAsh', 'jumpRing', 'jumpLib', 'jumpTether', 'jumpRoofs', 'jumpWall', 'jumpEvening', 'jumpHub', 'jumpTide', 'jumpVault', 'jumpSiege', 'jumpLamps', 'jumpBelow']; let i = 0;
  const open = async (init, arg) => { const c = await b.newContext({ viewport: { width: 320, height: 180 } }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); await p.route(/fonts\./, r => r.abort()); await p.addInitScript(init, arg); await p.goto(html); return { c, p, errs, ev: (f, a) => p.evaluate(f, a) }; };
  await Promise.all([0, 1].map(async () => { while (i < J.length) { const j = J[i++], near = j === 'begin' || j === 'jumpBelow';
    const o = await open(j => { localStorage.setItem('starhaven3d.howto', '1'); sessionStorage.setItem('starhaven3d.autostart', j); window.M = { under: 0, wrens: 0 };
      const t = setInterval(() => { const S = window.SH; if (!S || !S.gfx || !S.gfx.render || !S.rig || !S.rig.build) return; if (!M.on) { M.on = 1; const r = S.gfx.render, k = S.rig.build; S.gfx.render = function () { if (S.dark() && !M.up && !document.getElementById('page').classList.contains('show')) M.under++; return r.apply(this, arguments); }; S.rig.build = function (w) { if (w === 'wren') M.wrens++; return k.apply(this, arguments); }; }
        if (!S.playing) return; const pg = document.getElementById('page').classList.contains('show'); if (pg) S.ui.tap(); if (!document.getElementById('fade').classList.contains('on')) M.up = 1; }, 4); }, j);
    const up = await o.p.waitForFunction(() => window.M && M.up, null, { timeout: 60000 }).then(() => true, () => false); await o.p.waitForTimeout(500);
    const r = await o.ev(() => ({ lite: !!SH.lite, homes: SH.world.homes.length, under: M.under, wrens: M.wrens, kept: SH.errors.slice(0, 2) }));
    check(j + ': opens' + (near ? ', in the village' : ', and the village is not built'), up && !o.errs.length && !r.kept.length && (near ? !r.lite && r.homes > 5 : r.lite && r.homes === 0), o.errs.length || r.kept.length ? [o.errs, r] : undefined); check(j + ': at most one picture is drawn under the black', r.under <= 1, r.under); if (!['begin', 'jumpDawn', 'jumpUmbra', 'jumpClimb'].includes(j)) check(j + ': she is built once', r.wrens <= 1, r.wrens); await o.c.close(); } }));
  const o = await open(() => { localStorage.setItem('starhaven3d.howto', '1'); window.SH_LITE = true; }); await o.p.waitForTimeout(900); await o.ev(() => { SH.test.noRender = SH.test.fast = SH.test.auto = true; SH.test.hold = 20; SH.settings.textSpeed = 'instant'; SH.startAt('jumpBelow'); });
  check('A page that opened without the village can still go home', await o.p.waitForFunction(() => !SH.lite && SH.world.homes.length > 5 && SH.story.things.some(t => t.id === 'b-knock') && SH.actors.npcs.filter(n => n.id === 'nessa').length === 1, null, { timeout: 40000 }).then(() => true, () => false) && !o.errs.length, o.errs);
  console.log(results.filter(x => x).length + ' of ' + results.length + ' passed'); await b.close(); process.exit(results.every(x => x) ? 0 : 1);
})();
