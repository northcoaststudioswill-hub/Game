const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
  await p.goto('file:///home/user/pipehollow/index.html'); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
  const res = await p.evaluate(() => { const H = window.__ph; H.SET.players = '1'; H.startGame(); H.G.waveActive = false; H.G.toSpawn = []; for (const m of H.foes.slice()) { m.hp = -1; H.killFoe(m); } H.PL[0].hp = 1e6; return H.JOBDEFS.map(j => j.id); });
  const out = {}; let shot = 0;
  for (const id of res) {
    out[id] = await p.evaluate(async (id) => { const H = window.__ph, P = H.PL[0]; if (H.JOB.on) H.endJob(false); H.G.interT = 99; H.G.jobsDone = {}; for (const j of H.JOBDEFS) if (j.id !== id) H.G.jobsDone[j.id] = 1;
      const ok = H.startJob(); if (!ok) return 'nostart'; const d = H.JOB.d; const go = (x, z) => P.pos.set(x, H.heightAt(x, z), z); const w = ms => new Promise(r => setTimeout(r, ms));
      const pos = a => typeof a === 'string' ? [H.CAST[a].x, H.CAST[a].z] : a;
      if (d.kind === 'errand') { go(...pos(d.errand.at)); await w(700); const c = H.JOB.carry; const t = H.CAST[d.errand.to]; go(t.x + .5, t.z + .5); await w(700); return { carry: c, on: H.JOB.on }; }
      if (d.kind === 'visit') { const t = H.CAST[d.visit.to]; go(t.x + .5, t.z + .5); await w(700); return { on: H.JOB.on }; }
      const [x, z] = d.fix.at; const hits = []; for (const [ox, oz] of [[0, 9], [9, 0], [0, -9], [-9, 0], [6, 6], [-6, -6]]) { if (!H.JOB.on) break; go(x + ox, z + oz); P.yaw = Math.atan2(ox, oz); P.pitch = -.05; await w(200);
        for (let i = 0; i < 6 && H.JOB.on; i++) { const o = H.camera.position.clone(), dd = o.clone().set(x, H.heightAt(x, z) + 1.2, z).sub(o).normalize(); const h = H.studioHit(o, dd, 40); hits.push((h && h.kind) || '-'); if (h && h.kind === 'job') H.studioShot(h, o.clone().addScaledVector(dd, h.t), P); else break; } }
      return { hits: hits.join(','), on: H.JOB.on }; }, id);
    if (shot++ < 3) await p.screenshot({ path: 'lore-job-' + id + '.png' });
  }
  // chats: force a few
  out.chat = await p.evaluate(async () => { const H = window.__ph; const w = ms => new Promise(r => setTimeout(r, ms)); const seen = []; for (const c of H.castList) { if (c.line) seen.push(c.name + ': ' + c.line); } return seen.slice(0, 6); });
  console.log(JSON.stringify({ out, errs }, null, 1)); await b.close();
})();
