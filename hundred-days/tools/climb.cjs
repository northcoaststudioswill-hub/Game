// Looks at one move at a time: the page's clock is driven by hand, the pad is simulated, and a strip of frames is kept.
//   node tools/climb.cjs out.jpg '<scenario json>' [quality]
// scenario: { day, hour, at: [x, z, y, yaw], cam: "side" | "game" | [x,y,z], every: ms between frames, n: frames, pre: ms before the
//   first one, size: px, pad: [[ms, "run" | "leap" | "stick", value], ...] } ("stick": [x, y] in world x, z unless cam is "game"; "stick": yaw)
// ("leap", ms: how long it is held. instead of a time, a bit of script: "M.mode === 'swing' && M.w.th > 0.5")  alone: 1 for an empty city
// prints where she was, and what the mover thought, for every frame.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [out, json, q = 'balanced'] = process.argv.slice(2); const list = [].concat(JSON.parse(json));
const clock = fs.readFileSync(path.join(__dirname, 'player.cjs'), 'utf8').match(/const clock = (\(\) => \{[\s\S]*?\n\});/)[1];
(async () => {
  const b = await chromium.launch(), S = list[0].size || 360, page = await b.newPage({ viewport: { width: S, height: list[0].h || S } }), err = [];
  page.on('pageerror', (e) => err.push(e.message + (e.stack || '').split('\n').slice(0, 5).join('\n'))); page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text())) err.push(m.text()); });
  await page.addInitScript(`(${clock})()`); await page.addInitScript(fs.readFileSync(path.join(__dirname, 'pad.js'), 'utf8'));
  await page.goto('file://' + path.resolve(__dirname, '..', 'game.html') + `?new&debug&day=${list[0].day || 3}&h=${list[0].hour || 10}&quality=${q}`);
  await page.waitForFunction("window.__done === true || /^Error/.test(document.querySelector('#loading p')?.textContent)", null, { timeout: 180000 });
  await page.evaluate(() => { const G = __api.G, V = __v; window.__view = 'game'; window.__y0 = 0; document.querySelectorAll('.hud,#toast,#debug,.corner').forEach((e) => (e.style.visibility = 'hidden')); V.start(); window.__draw = [G.post.render.bind(G.post)]; G.post.render = (...a) => { if (window.__see) window.__draw[0](...a); };
    const cu = G.cam.update.bind(G.cam); G.cam.update = (...a) => { cu(...a); const m = window.__view, p = window.__look || G.player.pos; if (m === 'game') return; const y = G.player.body.yaw, s = m === 'side' ? [Math.cos(window.__y0) * 3.6, 0.55, -Math.sin(window.__y0) * 3.6] : m === 'back' ? [-Math.sin(window.__y0) * 3.2, 1.1, -Math.cos(window.__y0) * 3.2] : m; void y; if (m === 'side' || m === 'back') { G.camera.position.set(p.x + s[0], p.y + 0.9 + s[1], p.z + s[2]); G.camera.lookAt(p.x, p.y + 0.95, p.z); } else { G.camera.position.set(...m); G.camera.lookAt(p.x, p.y + 0.9, p.z); } }; });
  const files = [];
  for (const [k, s] of list.entries()) {
    const rows = await page.evaluate((s) => { const G = __api.G, P = G.player, M = P.move; if (s.bridge) G.world.quarter.setBridge(1); if (s.init) (0, eval)(s.init); const R = G.world.routes, at = s.at, c = at[0] !== 'rope' && R.climbs.find((q) => q.id === at[1]), r = R.ropes.find((q) => q.id === at[1]), B = at[0] === 'bar' && R.bars[at[1]], sp = at[0] === 'span' && R.spans[at[1]], sy = sp && Math.atan2(sp.b.x - sp.a.x, sp.b.z - sp.a.z), back = at[2] || 0;
      const by = B && Math.atan2(B.b.x - B.a.x, B.b.z - B.a.z) + Math.PI / 2 * (at[3] || 1); const W = at[0] === 'wall' && G.world.solids[at[1]], wy = W && Math.atan2(W.c, -W.s) * 1 + (at[4] || 0), wx = W && W.x + W.c * at[2] + W.s * at[3], wz = W && W.z - W.s * at[2] + W.c * at[3]; const [x, z, y, yaw] = W ? [wx, wz, G.world.field.floor(wx, wz, at[5] ?? 0.2), wy] : B ? [(B.a.x + B.b.x) / 2 - Math.sin(by) * back, (B.a.z + B.b.z) / 2 - Math.cos(by) * back, G.world.field.floor((B.a.x + B.b.x) / 2 - Math.sin(by) * back, (B.a.z + B.b.z) / 2 - Math.cos(by) * back, B.a.y - 1.5), by] : sp ? [sp.a.x - Math.sin(sy) * back, sp.a.z - Math.cos(sy) * back, G.world.field.floor(sp.a.x - Math.sin(sy) * back, sp.a.z - Math.cos(sy) * back, sp.a.y + 1.5), sy] : at[0] === 'climb' ? [c.foot.x, c.foot.z, c.foot.y, c.yaw] : at[0] === 'head' ? [c.head.x, c.head.z, c.head.y, c.yaw + (at[2] || 0)] : at[0] === 'rope' ? [r.a.x - Math.sin(r.yaw) * 0.5, r.a.z - Math.cos(r.yaw) * 0.5, G.world.field.floor(r.a.x - Math.sin(r.yaw) * 0.5, r.a.z - Math.cos(r.yaw) * 0.5, 40), r.yaw] : at; for (const e of s.pad || []) if (e[1] === 'stick' && typeof e[2] === 'string') e[2] = yaw + +e[2]; G.closeDialog(); P.state = 'free'; M.reset(); P.body.pos.set(x, y, z); M.aloft = y > 0.05 || !G.world.inWalkable(x, z, 0.1); P.body.yaw = yaw; P.body.play('idle', { fade: 0 }); P.energy = 1; if (s.help) M.help = s.help; window.__view = s.cam || 'side'; window.__y0 = yaw; G.cam.yaw = yaw + Math.PI; G.cam.cur = null; G.cam.curDist = undefined; if (s.pitch !== undefined) G.cam.pitch = s.pitch; window.__pad.axes.fill(0); for (const q of window.__pad.buttons) { q.pressed = false; q.value = 0; } window.__S = { t: 0, i: 0, s }; if (s.alone) for (const c of G.citizens) { c.busy = true; c.update = () => {}; c.body.setVisible(false); c.state = 'inside'; c.body.pos.set(900, 0, 900); } M.log = []; return 0; }, s);
    void rows;
    for (let f = 0; f < (s.n || 12); f++) {
      const r = await page.evaluate(([ms]) => { const T = window.__S, s = T.s, V = __v, G = __api.G, P = G.player, pad = window.__pad; let left = ms;
        const set = (i, v) => { pad.buttons[i] = { pressed: v > 0, value: v }; };
        while (left > 0) { const d = Math.min(16.67, left); left -= d; T.t += d;
          for (const e of s.pad || []) { if (e._d) continue; if (typeof e[0] === 'string' ? (T.f ||= {}, (T.f[e[0]] ||= new Function('G', 'M', 'P', 'T', 'return ' + e[0]))(G, P.move, P, T)) : T.t >= e[0]) { e._d = 1; if (e[1] === 'run') set(7, e[2] ?? 1); if (e[1] === 'leap') { set(1, 1); T.up = T.t + (e[2] || 90); } if (e[1] === 'stick') T.dir = e[2]; if (e[1] === 'stop') T.dir = null; if (e[1] === 'js') (0, eval)(e[2]); } }
          if (T.up && T.t > T.up) { set(1, 0); T.up = 0; }
          if (T.dir !== null && T.dir !== undefined) { const r = T.dir - (G.cam.yaw + Math.PI); pad.axes[0] = -Math.sin(r); pad.axes[1] = -Math.cos(r); } else pad.axes[0] = pad.axes[1] = 0;
          window.__see = left <= 0.01; V.step(d); }
        const p = P.pos, M = P.move; return `${T.t.toFixed(0)}ms ${p.x.toFixed(2)},${p.z.toFixed(2)} y${p.y.toFixed(2)} ${P.state}/${M.mode || '-'}${M.aloft ? '^' : ''} ${P.body.anim.base.name}@${P.body.anim.base.t.toFixed(2)} flow${M.flow.toFixed(2)} vy${(M.vy || 0).toFixed(1)}${M.w?.th !== undefined && M.mode === 'swing' ? ' th' + M.w.th.toFixed(2) : ''} hint:${M.look() || ''}`; }, [f ? s.every || 80 : s.pre || 40]);
      const file = `${out}.${k}.${String(f).padStart(2, '0')}.png`; if (!s.blind) { await page.screenshot({ path: file }); files.push(file); } console.log(r);
    }
    console.log(JSON.stringify(await page.evaluate(() => __api.G.player.move.log)));
  }
  if (files.length) { execFileSync('montage', [...files, '-tile', `${list[0].tile || 6}x`, '-geometry', `${list[0].w || S}x+2+2`, '-quality', '82', out]); for (const f of files) fs.unlinkSync(f); }
  if (err.length) console.log('ERRORS', [...new Set(err)].slice(0, 6).join('\n')); await b.close();
})();
