// Starhaven 3D, every area judged the same way: from where each part starts, find all the ground she can walk to, take six
// places as far from one another as they can be, and photograph each looking back over the area. Nothing is picked by hand, so
// a bare corner has nowhere to hide. Also prints, for each picture, how much there is in it.
// Usage: node starhaven/three/tests/areas.js outDir [parts,comma,separated]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/areas'; fs.mkdirSync(out, { recursive: true });
  const Q = (process.argv[3] || 'begin,jumpDawn,jumpUmbra,jumpClimb,jumpCh1,jumpHub,jumpAsh,jumpRing,jumpLib,jumpTether,jumpRoofs,jumpWall,jumpEvening,jumpTide,jumpVault,jumpSiege,jumpLamps').split(',');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const one = async name => { const [j, sub] = name.split('#');
    const page = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(), errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 120))); await page.route(/fonts\./, r => r.abort()); const ev = (f, a) => page.evaluate(f, a);
    await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1000);
    await ev(j => { localStorage.setItem('starhaven3d.howto', '1'); SH.test.fast = true; SH.settings.textSpeed = 'instant'; if (j === 'begin') { SH.test.auto = true; SH.test.hold = 30; SH.start(); } else SH.startAt(j); }, j);
    const t0 = Date.now(); while (Date.now() - t0 < 90000 && !(await ev(() => SH.story.ready && !SH.story.busy && SH.actors.player.control && !SH.ui.blocking()))) { if (await ev(() => document.querySelectorAll('#choices .choice').length)) await page.click('#choices .choice').catch(() => {}); else if (j !== 'begin') await page.mouse.click(320, 280); await page.waitForTimeout(130); }
    if (sub) await ev(n => SH.vault.enter(n), +sub);   /* jumpVault#2: that floor of the Vault */
    const spots = await ev(() => {
      const S = SH, W = S.world, p = S.actors.player, st = 1.5; S.test.frozen = true; S.flags.invulnerable = 1; S.settings.graphics = 3; S.gfx.applyTier(3); S.gfx.q.dpr = 1; S.gfx.resize(); document.getElementById('hud').style.visibility = 'hidden';
      { const st = document.createElement('style'); st.textContent = '#mcue, #toast, #area, #goal, #menu-btn { visibility: hidden !important; }'; document.head.appendChild(st); } for (const id of ['toast', 'dialogue', 'area', 'goal']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }
      const x0 = p.pos.x, z0 = p.pos.z, seen = new Map([['0,0', 0]]), q = [[0, 0]], pts = [];
      while (q.length && pts.length < 9000) { const [i, k] = q.shift(), x = x0 + i * st, z = z0 + k * st, h = W.height(x, z); pts.push([x, z]);
        for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (i + a) + ',' + (k + c); if (seen.has(n)) continue; const X = x + a * st, Z = z + c * st; if (Math.hypot(X - x0, Z - z0) > 110) continue; const r = W.resolve(X, Z, 0.4), H = W.height(X, Z); if (W.blocked && W.blocked(X, Z) || Math.hypot(r[0] - X, r[1] - Z) > 0.25 || !(Math.abs(H - h) < 1.3)) continue; seen.set(n, 1); q.push([i + a, k + c]); } }
      const got = [[x0, z0]]; while (got.length < 6 && pts.length > got.length) { let best = null, bd = -1; for (const c of pts) { let d = 1e9; for (const g of got) d = Math.min(d, Math.hypot(c[0] - g[0], c[1] - g[1])); if (d > bd) { bd = d; best = c; } } if (bd < 3) break; got.push(best); }
      const cx = pts.reduce((a, c) => a + c[0], 0) / pts.length, cz = pts.reduce((a, c) => a + c[1], 0) / pts.length; return got.map(g => [g[0], g[1], Math.atan2(cx - g[0], cz - g[1]), pts.length]); });
    const stat = [];
    for (let i = 0; i < spots.length; i++) {
      const r = await ev(([x, z, yaw]) => { const S = SH, p = S.actors.player, R = S.gfx.renderer; p.pos.set(x, S.world.height(x, z), z); p.yaw = yaw; if (p.vel) p.vel.set(0, 0, 0); S.cam.snapBehind(); S.cam.yaw = yaw; S.test.step(20); p.pos.x = x; p.pos.z = z; S.cam.snapBehind(); S.cam.yaw = yaw; S.test.step(30); S.test.render(); S.test.step(6); R.info.autoReset = false; R.info.reset(); S.test.render(); const o = [R.info.render.calls, Math.round(R.info.render.triangles / 1000)]; R.info.autoReset = true; return o; }, spots[i]);
      await page.screenshot({ path: `${out}/${name.replace('#', '')}-${i}.png` }); stat.push(`(${spots[i][0].toFixed(0)},${spots[i][1].toFixed(0)}) ${r[0]}/${r[1]}k`); }
    console.log(name.padEnd(12), 'ground', spots[0][3], ' ', stat.join('  '), errs.length ? 'ERR ' + errs[0] : ''); await page.close(); };
  await Promise.all([0, 1].map(async () => { while (Q.length) { const j = Q.shift(); await one(j).catch(e => console.log(j, 'ERR', String(e).slice(0, 200))); } })); await b.close();
})();
