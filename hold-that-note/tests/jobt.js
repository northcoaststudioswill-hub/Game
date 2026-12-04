const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const out = {};
  await p.evaluate(() => { const H = window.__ph; H.SET.players = '1'; H.startGame(); H.G.waveActive = false; H.G.toSpawn = []; for (const m of H.foes.slice()) { m.hp = -1; H.killFoe(m); } H.PL[0].hp = 1e6;
    H.JOBDEFS.push({ id: 't1', kind: 'errand', who: 'brick', n: 'TEST ERRAND', d: 'Carry a thing.', errand: { at: [10, 0], item: 'A WRENCH', to: 'gary' }, T: 60, pay: 1500, ask: 'ask', done: 'done', fail: 'fail' });
    H.G.jobsDone = {}; H.G.wave = 2; H.G.interT = 5; for (const j of H.JOBDEFS) if (j.id !== 't1') H.G.jobsDone[j.id] = 1; H.G.pick = [{ f() {}, id: 'x', n: 'X' }]; H.chooseTuning(0); });
  await p.waitForTimeout(1500); await p.screenshot({ path: 'job-1.png' });
  out.a = await p.evaluate(() => ({ on: window.__ph.JOB.on, txt: document.getElementById('job').innerText }));
  await p.evaluate(() => { const H = window.__ph, P = H.PL[0]; P.pos.set(10, H.heightAt(10, 0), 0); });
  await p.waitForTimeout(800); out.b = await p.evaluate(() => ({ carry: window.__ph.JOB.carry }));
  await p.evaluate(() => { const H = window.__ph, P = H.PL[0], g = H.CAST.gary; P.pos.set(g.x + 1, H.heightAt(g.x, g.z), g.z + 1); });
  await p.waitForTimeout(800); out.c = await p.evaluate(() => ({ on: window.__ph.JOB.on, interT: window.__ph.G.interT, score: window.__ph.G.score }));
  // fix job via bolts
  await p.evaluate(() => { const H = window.__ph; H.JOBDEFS.push({ id: 't2', kind: 'fix', who: 'june', n: 'TEST FIX', d: 'Shoot it.', fix: { at: [6, 4], hits: 3, fx: 'spray', label: 'PUMP' }, T: 60, pay: 1000, ask: 'a', done: 'd', fail: 'f' }); for (const j of H.JOBDEFS) if (j.id !== 't2') H.G.jobsDone[j.id] = 1; H.startJob(); const P = H.PL[0]; P.pos.set(6, H.heightAt(6, 14), 14); P.yaw = 0; P.pitch = -.06; });
  await p.waitForTimeout(1500); await p.screenshot({ path: 'job-2.png' });
  out.d = await p.evaluate(async () => { const H = window.__ph; const r = []; for (let i = 0; i < 3; i++) { const o = H.camera.position.clone(), d = H.camera.position.clone().set(6, H.heightAt(6, 4) + 1.2, 4).sub(o).normalize(); const h = H.studioHit(o, d, 40); r.push(h && h.kind); if (h) H.studioShot(h, o.clone().addScaledVector(d, h.t), H.PL[0]); } return { r, on: H.JOB.on }; });
  console.log(JSON.stringify({ out, errs }, null, 1)); await b.close();
})();
