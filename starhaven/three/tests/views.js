// Look round every map: from where she starts, four eye-level views (the camera turned a quarter each time) and
// one from high above, into one contact sheet per map. For judging detail and finding bare or broken corners.
// Usage: node tests/views.js OUT_DIR [part ...]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ALL = ['begin', 'jumpDawn', 'jumpUmbra', 'jumpCh1', 'jumpAsh', 'jumpRing', 'jumpLib', 'jumpTether', 'jumpRoofs', 'jumpWall', 'jumpEvening', 'jumpHub', 'jumpTide', 'jumpVault', 'jumpSiege'];
(async () => {
  const out = process.argv[2] || '/tmp/views', parts = process.argv.length > 3 ? process.argv.slice(3) : ALL; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const part of parts) {
    const page = await b.newPage({ viewport: { width: 640, height: 300 }, deviceScaleFactor: 1 });
    const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
    const URL = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'), ev = (f, a) => page.evaluate(f, a);
    await page.goto(URL); await ev(() => { localStorage.clear(); localStorage.setItem('starhaven3d.settings', JSON.stringify({ textSpeed: 'instant' })); localStorage.setItem('starhaven3d.howto', '1'); }); await page.goto(URL); await page.waitForTimeout(1000);
    await ev(j => { SH.test.fast = true; SH.startAt(j); }, part);
    { const t0 = Date.now(); while (Date.now() - t0 < 60000) { if (await ev(() => SH.ui.blocking())) { await page.mouse.click(320, 250); await page.waitForTimeout(100); continue; } if (await ev(() => SH.story.ready && !SH.story.busy && SH.actors.player.control)) break; await page.waitForTimeout(200); } }
    await page.waitForTimeout(800); await ev(() => { for (const id of ['hud', 'goal', 'tip', 'toast', 'area']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; } document.body.classList.add('cine-off'); });
    const shots = [];
    for (let i = 0; i < 4; i++) { await ev(i => { const p = SH.actors.player, a = p.yaw + i * Math.PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z); SH.cam.cine(V(p.pos.x - Math.sin(a) * 4.5, p.pos.y + 2.1, p.pos.z - Math.cos(a) * 4.5), V(p.pos.x + Math.sin(a) * 10, p.pos.y + 1.2, p.pos.z + Math.cos(a) * 10), 55); }, i); await page.waitForTimeout(500); shots.push(await page.screenshot({ type: 'jpeg', quality: 80 })); }
    await ev(() => { const p = SH.actors.player, V = (x, y, z) => new THREE.Vector3(x, y, z); SH.cam.cine(V(p.pos.x + 14, p.pos.y + 26, p.pos.z + 14), V(p.pos.x, p.pos.y, p.pos.z), 55); }); await page.waitForTimeout(500); shots.push(await page.screenshot({ type: 'jpeg', quality: 80 }));
    shots.forEach((s, i) => fs.writeFileSync(path.join(out, part + '-' + i + '.jpg'), s));
    console.log(part, errs.length ? errs : 'ok'); await page.close();
  }
  await b.close();
})();
