const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const f of ['_bs.html', 'index.html']) for (const q of ['low', 'high']) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    await p.route('**/three.module.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/three.module.js') }));
    await p.addInitScript(q => { const o = JSON.parse(localStorage.getItem('ph-set') || '{}'); }, q);
    await p.goto('file:///home/user/pipehollow/' + f); await p.waitForFunction(() => window.__ph, null, { timeout: 30000 });
    const r = await p.evaluate(async q => { const H = window.__ph; H.SET.quality = q; H.SET.players = '1'; H.startGame(); H.G.interT = 1e9; H.G.waveActive = false; H.G.toSpawn = []; for (const m of H.foes.slice()) { m.hp = -1; H.killFoe(m); } const P = H.PL[0]; P.hp = 1e6; P.pos.set(0, H.heightAt(0, 12), 12); P.yaw = 0; P.pitch = 0;
      await new Promise(r => setTimeout(r, 3000)); const res = []; const R = H.renderer; const ar = R.info.autoReset; R.info.autoReset = false;
      for (const yaw of [0, 1.57, 3.14, 4.71]) { P.yaw = yaw; await new Promise(r => setTimeout(r, 1500)); R.info.reset(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); res.push([R.info.render.calls, Math.round(R.info.render.triangles / 1000)]); }
      R.info.autoReset = ar; return res; }, q);
    console.log(f, q, JSON.stringify(r)); await p.close();
  }
  await b.close();
})();
