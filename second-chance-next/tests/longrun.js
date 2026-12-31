// A long night, measured: what a player pays for over hours rather than minutes.
//   memory  - forty Hollows put down on Friday's block (which never changes area) and the figures, faces, geometry and
//             textures they held are let go
//   frames  - on a street at night the renderer does not look its shaders up again every frame (lamp cones, shadows)
//   sound   - a skipped scene stops talking; nothing piles up while the browser keeps the sound asleep; the city's
//             sounds come by the clock, not by the frame rate
//   node tests/longrun.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const idx = 'file://' + path.resolve(__dirname, '../index.html');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const p = await b.newPage({ viewport: { width: 800, height: 400 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  // count the sound sources that have been started and not yet ended
  await p.addInitScript(() => { window.SC_NOPROLOGUE = true; const H = window.__snd = { live: 0 };
    ['createOscillator', 'createBufferSource'].forEach(k => { const f = BaseAudioContext.prototype[k]; BaseAudioContext.prototype[k] = function () { const n = f.apply(this, arguments);
      if (this instanceof AudioContext) { const st = n.start; n.start = function () { H.live++; n.addEventListener('ended', () => { H.live--; }); return st.apply(this, arguments); }; } return n; }; }); });
  await p.goto(idx); await p.waitForTimeout(600); await p.evaluate(() => localStorage.clear()); await p.goto(idx); await p.waitForTimeout(1200);

  // memory: Friday's yard, forty Hollows in ten waves
  let r = await p.evaluate(() => {
    SC.manual = true; const ST = s => { for (let i = 0; i < Math.round(s * 60); i++) SC.tick(1 / 60); }, G = SC.gfx;
    localStorage.setItem('second-chance-save-v2', JSON.stringify({ v: 1, cp: 'yard', flags: { intro: 1, path: 'ember', e_alley: 1, e_street: 1, key: 1, gate: 1, e_yard: 1 }, path: 'ember', rank: 2, echoes: 0, time: 0 }));
    if (SC.ui.menuOpen) SC.ui.closeMenu(); SC.story.load(); ST(1);
    const wave = () => { ['hollow', 'knifer', 'bruiser', 'hollow'].forEach((k, i) => SC.spawnEnemy(k, 16 + i * 1.8, 0, -9, null)); ST(0.5); G.render();
      SC.enemies.slice().forEach(e => e.hit(9999, 0, -1, {})); ST(5); SC.enemies.slice().forEach(e => e.remove()); ST(0.2); G.render(); };
    wave(); const m = () => ({ figures: SC.humanoids.length, geo: G.renderer.info.memory.geometries, tex: G.renderer.info.memory.textures });
    const a = m(); for (let i = 0; i < 10; i++) wave(); return { before: a, after: m() };
  });
  check(r.after.figures - r.before.figures <= 2, 'forty Hollows later the figures list holds what is on the street: ' + JSON.stringify(r));
  check(r.after.geo - r.before.geo <= 12 && r.after.tex - r.before.tex <= 12, 'and their geometry and textures are freed');

  // frames: Ferry Street at night, shaders looked up again per frame
  r = await p.evaluate(() => {
    SC.player.place(4, 0, 12, 0); SC.cam.snapBehind(); for (let i = 0; i < 20; i++) { SC.tick(1 / 60); SC.gfx.render(); }
    let n = 0; const d = Object.getOwnPropertyDescriptor(THREE.Material.prototype, 'needsUpdate');
    Object.defineProperty(THREE.Material.prototype, 'needsUpdate', { configurable: true, set(v) { if (v) n++; d.set.call(this, v); } });
    try { for (let i = 0; i < 60; i++) { SC.tick(1 / 60); SC.gfx.render(); } } finally { Object.defineProperty(THREE.Material.prototype, 'needsUpdate', d); }
    const cones = [], P = SC.gfx.renderer.properties; SC.gfx.scene.traverse(o => { const m = o.material; if (m && m.side === THREE.DoubleSide && m.transparent && m.blending === THREE.AdditiveBlending && P.get(m).__version !== undefined) cones.push(!!m.forceSinglePass); });
    return { perFrame: +(n / 60).toFixed(2), cones: cones.length, onePass: cones.filter(Boolean).length };
  });
  check(r.perFrame < 1, 'a street at night: materials marked changed per frame ' + r.perFrame + ' (was 6 and more)');
  check(r.cones > 0 && r.onePass === r.cones, 'every lamp cone drawn draws in one pass: ' + JSON.stringify(r));

  // sound
  r = await p.evaluate(async () => {
    SC.gfx.render = () => {}; SC.audio.unlock(); const A = SC.audio, ctx = A.ctx, H = __snd, out = {};
    const waitC = async s => { const e = ctx.currentTime + s; const t0 = Date.now(); while (ctx.currentTime < e && Date.now() - t0 < 20000) await new Promise(r => setTimeout(r, 20)); };
    await waitC(0.3); const base = H.live;
    A.murmur('Nell Szabo has run the night desk at Kestrel for nine years and never once asked me why.', 6, 'dez'); await waitC(0.6);
    out.talking = H.live - base; A.voiceStop(); await waitC(0.5); out.afterStop = H.live - base;
    // a long line, then a short one tapped in on top of it: once the short one is over, nothing of the long one is left
    A.murmur('One long line, and then another on top of it well before the first is done with.', 6, 'nell'); await waitC(0.3);
    A.murmur('A short one.', 0.8, 'dez'); await waitC(1.4); out.leftOfFirst = H.live - base; A.voiceStop(); await waitC(0.5);
    await ctx.suspend(); const b0 = H.live; for (let i = 0; i < 40; i++) A.sfx(['step', 'jab', 'kick', 'hit'][i % 4], 'wet'); out.queuedAsleep = H.live - b0; await ctx.resume();
    // the city: a minute on the audio clock at 30 and at 120 frames a second, the same draws
    const rnd = Math.random, pick = SC.pick, mode = A.mode; Math.random = () => 0.5; A.mode = () => 'street'; const st = SC.state; SC.state = 'play'; out.city = {};
    try { for (const fps of [30, 120]) { let n = 0; SC.pick = a => { n++; return pick(a); }; const oc = new OfflineAudioContext(1, 16000 * 60, 16000); A.build(oc);
      for (let k = 1; k < 60 * fps; k++) oc.suspend(k / fps).then(() => { A.tick(); oc.resume(); }); await oc.startRendering(); out.city[fps] = n; } }
    finally { Math.random = rnd; SC.pick = pick; A.mode = mode; SC.state = st; A.build(ctx); }
    return out;
  });
  check(r.talking > 4 && r.afterStop === 0, 'a line\'s voice stops when the scene is skipped: ' + JSON.stringify({ talking: r.talking, afterStop: r.afterStop }));
  check(r.leftOfFirst === 0, 'a new line takes over from the last, not on top of it: ' + r.leftOfFirst + ' of the first line still sounding');
  check(r.queuedAsleep === 0, 'sounds made while the browser keeps the sound asleep do not wait to go off together: ' + r.queuedAsleep);
  check(Math.abs(r.city[30] - r.city[120]) <= 1 && r.city[30] >= 2, 'the city\'s sounds come by the clock: a minute at 30 and 120 fps ' + JSON.stringify(r.city));
  check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(ok ? 'PASS' : 'FAIL'); await b.close(); process.exit(ok ? 0 : 1);
})();
