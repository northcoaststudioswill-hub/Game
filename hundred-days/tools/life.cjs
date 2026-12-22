// Watches the plaza quickly: simulated time, drawing only the frames that are kept.
//   node tools/life.cjs "?day=3&h=9&quality=low" name '<steps>' [w h]
// steps: ["eval", js]  ["run", seconds]  ["film", frames, every-seconds, columns]  ["shot", "a"] (canvas)  ["page", "a"] (with the interface)
//   ["grab"] ... ["sheet", columns] keep single pictures and lay them out
//   ["cam", px,py,pz, tx,ty,tz] holds the camera there, ["cam"] gives it back; ["on", "expr for a citizen or point", dist, angle, height] follows it
// Films become one contact sheet: $SHOTS/name.jpg, name-2.jpg ...
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const [q, name, stepsJson = '[]', w = 480, h = 320] = process.argv.slice(2);
const D = process.env.SHOTS || '/tmp/claude-0/s/294831860602/scratchpad/shots/' + path.basename(path.resolve(__dirname, '../..'));
const src = fs.readFileSync(path.join(__dirname, 'player.cjs'), 'utf8'), clock = src.slice(src.indexOf('const clock = '), src.indexOf('const inPage'));
(async () => {
  fs.mkdirSync(D, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: +w, height: +h } }), errors = [];
  page.on('console', (m) => { if (m.type() === 'error' || /^LIFE/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 6).join('\n')));
  await page.addInitScript(`${clock}; clock();`);
  await page.addInitScript(fs.readFileSync(path.join(__dirname, 'pad.js'), 'utf8'));
  await page.goto('file://' + path.resolve(__dirname, '..', process.env.PAGE || 'game.html') + q + '&new&debug&nomenu');
  await page.waitForFunction('window.__done === true', null, { timeout: 60000 }).catch(async () => { errors.push('NOT READY ' + await page.evaluate(() => document.querySelector('#loading')?.textContent).catch(() => '?')); });
  if (errors.some((e) => /^NOT READY/.test(e))) { console.log(errors.join('\n')); await browser.close(); process.exit(1); }
  await page.evaluate(() => {
    const { G, THREE } = window.__api, V = window.__v, real = G.post.render.bind(G.post), draw = G.renderer.render.bind(G.renderer); let on = false;
    G.post.render = (...a) => (on ? real(...a) : 0); G.renderer.render = (...a) => (on ? draw(...a) : 0);
    const cu = G.cam.update.bind(G.cam), T = new THREE.Vector3();
    G.cam.update = (...a) => { const f = window.__follow, k = window.__cam; if (f) { const o = f.of(), p = o.pos || o; T.set(p.x, (p.y || 0) + (f.look ?? 1), p.z); const y = (f.rel ? o.body?.yaw || 0 : 0) + f.a; G.camera.position.set(p.x + Math.sin(y) * f.d, (p.y || 0) + f.h, p.z + Math.cos(y) * f.d); G.camera.lookAt(T); } else if (k) { G.camera.position.set(k[0], k[1], k[2]); G.camera.lookAt(k[3], k[4], k[5]); } else cu(...a); };
    window.C = (k) => G.campaign.c(k);
    V.start();
    window.__run = (s, fps = 30) => { for (let i = 0; i < s * fps; i++) V.step(1000 / fps); };
    window.__shot = () => { on = true; V.step(1000 / 30); V.step(1); on = false; return G.renderer.domElement.toDataURL('image/jpeg', 0.85); };
    window.__draw = (v) => (on = v);
  });
  const grab = async () => Buffer.from((await page.evaluate(() => window.__shot())).split(',')[1], 'base64');
  const run = async (s) => { for (; s > 0; s -= 5) await page.evaluate((t) => window.__run(t), Math.min(5, s)); };
  let film = 0; const kept = [];
  await page.evaluate(() => { const { G } = window.__api; window.__D = (n) => { const A = G.citizens[0].body.anim; const was = A.base; A.play(n, { fade: 0 }); const d = A.base.clip.dur || 1; A.base = was; return d; }; });
  for (const [k, ...a] of JSON.parse(stepsJson)) try {
    if (k === 'eval') { const r = await page.evaluate(a[0]); if (r !== undefined) console.log('=>', typeof r === 'string' ? r : JSON.stringify(r)); }
    if (k === 'run') await run(a[0]);
    if (k === 'cam') await page.evaluate((c) => { window.__follow = null; window.__cam = c.length ? c : null; }, a);
    if (k === 'on') await page.evaluate(([e, d = 4, an = 0.6, hh = 1.5, look = 0.95]) => { const f = new Function('return ' + e); window.__follow = { of: f, d, a: an, h: hh, look, rel: true }; }, a);
    if (k === 'shot') fs.writeFileSync(`${D}/${name}_${a[0]}.jpg`, await grab());
    if (k === 'page') { await grab(); await page.evaluate(() => { window.__draw(true); window.__v.step(33); }); await page.screenshot({ path: `${D}/${name}_${a[0]}.png` }); await page.evaluate(() => window.__draw(false)); }
    if (k === 'grab') { const f = `${D}/.${name}_k${kept.length}.jpg`; fs.writeFileSync(f, await grab()); kept.push(f); }
    if (k === 'sheet') { const out = `${D}/${name}.jpg`; execFileSync('montage', [...kept, '-tile', a[0] + 'x', '-geometry', '+2+2', '-quality', '85', out]); kept.splice(0).forEach((f) => fs.unlinkSync(f)); console.log(out); }
    if (k === 'film') {
      const [n, every, cols = 4] = a, files = []; film++;
      for (let i = 0; i < n; i++) { const f = `${D}/.${name}_${i}.jpg`; fs.writeFileSync(f, await grab()); files.push(f); if (i < n - 1) await run(every); }
      const out = `${D}/${name}${film > 1 ? '-' + film : ''}.jpg`; execFileSync('montage', [...files, '-tile', cols + 'x', '-geometry', '+2+2', '-quality', '85', out]); files.forEach((f) => fs.unlinkSync(f)); console.log(out);
    }
  } catch (e) { errors.push(`STEP ${k}: ${e.message.slice(0, 500)}`); }
  if (errors.length) console.log([...new Set(errors)].slice(0, 12).join('\n'));
  await browser.close();
})();
