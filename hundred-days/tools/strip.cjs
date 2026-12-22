// Frame strips of fight clips, for judging poses.  node tools/strip.cjs out.jpg '[["fgCut1",["keyblade"],"yaw?"],...]' [frames] [px] [who]
// yaw: camera angle round her in degrees (0 in front, 90 her left side).  who: the preset whose body wears them (ilse)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [out, json, n = 8, px = 230] = process.argv.slice(2), rows = JSON.parse(json);
(async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: +px, height: +px } }), err = [];
  page.on('pageerror', (e) => err.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') err.push(m.text()); });
  const clock = fs.readFileSync(path.join(__dirname, 'player.cjs'), 'utf8').match(/const clock = (\(\) => \{[\s\S]*?\n\});/)[1]; await page.addInitScript(`(${clock})()`);
  await page.goto('file://' + path.resolve(__dirname, '..', 'game.html') + '?new&debug&day=3&h=11&quality=balanced');
  await page.waitForFunction('window.__done === true', null, { timeout: 240000 });
  await page.evaluate(() => { const G = __api.G; __v.start(); const draw = G.post.render.bind(G.post); G.post.render = (...a) => { if (window.__see) draw(...a); }; document.querySelectorAll('.hud,#toast,#debug,.corner').forEach((e) => (e.style.display = 'none')); G.player.body.pos.set(0, 0, 12.4); G.player.body.yaw = 0; for (const c of G.citizens) { c.busy = true; c.update = () => {}; c.body.setVisible(false); c.state = 'inside'; } window.__cy = 60; G.cam.update = () => { const p = G.player.pos, a = __cy * Math.PI / 180; G.camera.position.set(p.x + Math.sin(a) * 3.1, 1.35, p.z + Math.cos(a) * 3.1); G.camera.lookAt(p.x, 0.95, p.z); }; });
  const files = [];
  for (const [r, [name, arms, yaw = 60]] of rows.entries()) for (let i = 0; i < +n; i++) {
    const info = await page.evaluate(([name, arms, yaw, i, n]) => { window.__cy = yaw; if (i === 0) window.__set = __api.G.fight.peek(arms); const c = __api.G.fight.clips[name], t = c.loop ? (i / n) * c.dur : (i / (n - 1)) * c.dur; __set(name, t); for (let k = 0; k < 10; k++) { window.__see = k === 9; __v.step(16); } return t; }, [name, arms, yaw, i, +n]);
    void info; const f = `${out}.${r}.${String(i).padStart(2, '0')}.png`; await page.screenshot({ path: f }); files.push(f);
  }
  execFileSync('montage', [...files, '-tile', `${n}x`, '-geometry', '+1+1', '-quality', '85', out]); files.forEach((f) => fs.unlinkSync(f));
  if (err.length) console.log('ERRORS', [...new Set(err)].slice(0, 5).join('\n')); await b.close();
})();
