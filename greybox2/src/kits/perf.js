/* PERF: the phone performance check. It measures the game as it is and estimates how it runs on a phone, then points
   at what is slow, each with a fix you can apply with one tap.

     measured   time spent in each part of a frame (thinking, moving, physics, posing, drawing ...), draw calls,
                triangles, lights, shadow casters, characters, smooth-skinned characters, pieces, particles
     estimate   a rough phone frame rate: the work measured here, scaled for a phone's slower processor and graphics
     findings   too many draw calls (fix: batch the level), heavy shadows (fix: lower picture quality), many night
                lights (fix: only the 4 nearest light up), many skinned characters (fix: outlines only near the
                camera), a sharp screen on a phone (fix: render at 1.5x), many thinking characters far away
                (fix: far characters think less often)

   Menu > Performance shows it with a live frame rate; tests/perf_check.js <game> runs it on a phone-sized screen and
   prints the report. kit.perfCheck() -> { phoneFps, frameMs, parts, counts, findings }, kit.perfFix(id).
   On medium and low quality (auto picks them on phones) the light cap and slower far brains are on by themselves. */
GB.module('perf', { needs: ['render', 'character', 'ui', 'input', 'level', 'camera', 'hero'], uses: ['batch', 'looks', 'weather', 'enemies'] }, (gb) => {
  const { renderer, scene, camera } = gb.render;
  const FIX = { lightCap: 0, outlineNear: 0, thinkFar: false };
  function counts() {
    let meshes = 0, casters = 0, points = 0, skinned = 0, skinVerts = 0, particles = 0;
    scene.traverse((o) => {
      if (!o.visible) return;
      if (o.isMesh) { meshes++; if (o.castShadow) casters++; if (o.isSkinnedMesh) { skinned++; skinVerts += o.geometry.getAttribute('position').count; } }
      if (o.isPointLight && o.intensity > 0) points++;
      if (o.isPoints || o.isLineSegments) particles++;
    });
    const chars = gb.character.ALL.filter((c) => !c.off).length;
    return { meshes, casters, pointLights: points, skinned, skinVerts, particles, characters: chars, pieces: gb.level.solids.length, pixelRatio: renderer.getPixelRatio(),
      draws: renderer.info.render.calls, triangles: renderer.info.render.triangles };
  }
  function measure(frames) {   // step the game, timing each part of the frame (and one drawn frame for the counts)
    frames = frames || 90;
    gb.time.prof = {};
    const t0 = performance.now();
    window.greybox.test.step(frames);
    const logic = (performance.now() - t0) / frames, parts = {};
    for (const [k, v] of Object.entries(gb.time.prof)) parts[k] = Math.round(v / frames * 100) / 100;
    gb.time.prof = null;
    const r0 = performance.now(); renderer.render(scene, camera); const drawMs = performance.now() - r0;
    return { logic, parts, drawMs };
  }
  function check() {
    const m = measure(90), c = counts();
    // a phone: about 3x slower at the frame's work; graphics cost from what is drawn
    const cpu = m.logic * 3;
    const tier = gb.kit.quality ? gb.kit.quality().tier : 'high', shadowOn = renderer.shadowMap.enabled;
    const shadow = shadowOn ? c.draws * 0.02 + ({ high: 2.2, medium: 1.1, low: 0.5 }[tier] || 1) : 0;   // the shadow pass draws most things again, into a map
    const gpu = c.draws * 0.035 + c.triangles / 1e6 * 5 + c.pointLights * 1.1 + shadow + c.skinVerts / 1e5 * 0.8 + (c.pixelRatio > 1.6 ? 3 : c.pixelRatio > 1.2 ? 1.2 : 0);
    const frameMs = Math.max(cpu, gpu) + Math.min(cpu, gpu) * 0.3;
    const phoneFps = Math.round(Math.min(60, 1000 / Math.max(16.7, frameMs)));
    const F = [], add = (id, level, text, fix) => F.push({ id, level, text, fix: fix || null });
    const batch = gb.kit.batching ? gb.kit.batching() : true;
    if (c.draws > 180) add('draws', c.draws > 400 ? 'slow' : 'watch', c.draws + ' draw calls a frame (a phone is happy under about 150).', !batch ? 'Batch the level' : null);
    if (c.triangles > 400000) add('tris', 'watch', Math.round(c.triangles / 1000) + 'k triangles a frame: models or detail far away cost the most.');
    if (shadowOn && tier === 'high' && (c.draws > 120 || c.triangles > 250000)) add('shadows', 'watch', 'Shadows are drawn at high quality in a busy scene.', 'Lower the picture quality');
    if (c.pointLights > 4) add('lights', c.pointLights > 8 ? 'slow' : 'watch', c.pointLights + ' lights are on (each one costs every pixel).', 'Only the 4 nearest lights glow');
    if (c.skinned > 8) add('skins', 'watch', c.skinned + ' smooth-skinned bodies and outlines on screen.', 'Outlines only near the camera');
    if (c.pixelRatio > 1.6 && innerWidth < 900) add('sharp', 'watch', 'Drawing at ' + c.pixelRatio + 'x the screen size on a small screen.', 'Render at 1.5x');
    if (c.characters > 25) add('chars', 'watch', c.characters + ' characters think and move every frame.', 'Far characters think less often');
    const heavy = Object.entries(m.parts).sort((a, b) => b[1] - a[1])[0];
    if (heavy && heavy[1] * 3 > 8) add('cpu', 'slow', 'The "' + heavy[0] + '" part of each frame takes ' + heavy[1] + ' ms here (about ' + Math.round(heavy[1] * 3) + ' ms on a phone).');
    if (!F.length) add('ok', 'good', 'Nothing heavy found.');
    return { tier, phoneFps, frameMs: Math.round(frameMs * 10) / 10, cpuMs: Math.round(cpu * 10) / 10, gpuMs: Math.round(gpu * 10) / 10, parts: m.parts, counts: c, findings: F, batching: batch };
  }
  // ---- the fixes
  function fix(id) {
    if (id === 'draws' && gb.kit.batching) gb.kit.batching(true);
    if (id === 'shadows' && gb.kit.setQuality) gb.kit.setQuality('low');
    if (id === 'lights') FIX.lightCap = 4;
    if (id === 'skins') FIX.outlineNear = 14;
    if (id === 'sharp') renderer.setPixelRatio(1.5);
    if (id === 'chars') FIX.thinkFar = true;
    return true;
  }
  // the quality tier (core/batch, auto on phones) turns the cheap fixes on by itself: fewer lamps lit, far brains slower
  const byTier = (tier) => { if (tier === 'high') return; FIX.lightCap = Math.min(FIX.lightCap || 99, tier === 'low' ? 3 : 4); FIX.thinkFar = true; if (tier === 'low') FIX.outlineNear = FIX.outlineNear || 14; };
  gb.on('quality', byTier);
  if (gb.kit.quality) byTier(gb.kit.quality().tier);
  gb.phase('render', () => {
    if (FIX.lightCap && gb.weather) {
      const lit = gb.weather.GLOWS.map((G) => ({ G, d: G.light.position.distanceTo(camera.position) })).sort((a, b) => a.d - b.d);
      lit.forEach((q, i) => { q.G.light.visible = i < FIX.lightCap; });
    }
    if (FIX.outlineNear && gb.looks) for (const [c, S] of gb.looks.SKINS) if (S.line && c.state) S.line.visible = S.mesh.visible && c.state.pos.distanceTo(camera.position) < FIX.outlineNear;
  });
  if (gb.character) {   // far characters think every third frame
    let n = 0;
    gb.phase('think', () => {
      if (!FIX.thinkFar) return;
      n++;
      const h = gb.hero.hero; if (!h) return;
      for (const c of gb.character.ALL) {
        if (c.player >= 0 || c.off || !c.state || !c.brain) continue;
        const far = c.state.pos.distanceTo(h.state.pos) > 30;
        if (far && !c.slowBrain) { c.slowBrain = c.brain; c.brain = (q, dt) => { if (n % 3 === 0) q.slowBrain(q, dt * 3); }; }
        else if (!far && c.slowBrain) { c.brain = c.slowBrain; c.slowBrain = null; }
      }
    });
  }
  // ---- the sheet
  const sheet = gb.ui.sheet('perfSheet', 'Performance', () => render(), { side: true });
  let last = null, fps = 60;
  const esc = (q) => String(q).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const COL = { slow: '#ff6a5a', watch: '#ffb020', good: '#6fe08a' };
  function render() {
    last = check();
    const c = last.counts, verdict = last.phoneFps >= 55 ? 'Smooth on a phone' : last.phoneFps >= 40 ? 'Mostly smooth on a phone' : last.phoneFps >= 28 ? 'Choppy on a phone' : 'Slow on a phone';
    const h = ['<p style="font-size:20px;margin:4px 0"><b style="color:' + (last.phoneFps >= 50 ? COL.good : last.phoneFps >= 30 ? COL.watch : COL.slow) + '">≈ ' + last.phoneFps + ' fps</b> · ' + verdict + '</p>',
      '<p class="note">A rough estimate for a typical phone, from the work measured here. Live here: <b id="perfLive">' + Math.round(fps) + '</b> fps.</p>'];
    for (const f of last.findings) h.push('<div class="row" style="border-left:3px solid ' + COL[f.level] + ';padding-left:8px"><span style="flex:1">' + esc(f.text) + '</span>' + (f.fix ? '<button type="button" data-fix="' + f.id + '">' + esc(f.fix) + '</button>' : '') + '</div>');
    h.push('<h2>Measured</h2><table>' + [['Draw calls', c.draws], ['Triangles', Math.round(c.triangles / 1000) + 'k'], ['Lights on', c.pointLights], ['Shadow casters', c.casters], ['Characters', c.characters + ' (' + c.skinned + ' skinned)'],
      ['Level pieces', c.pieces], ['Pixel ratio', c.pixelRatio], ['Frame work here', Object.entries(last.parts).sort((a, b) => b[1] - a[1]).slice(0, 5).map((q) => q[0] + ' ' + q[1] + ' ms').join(', ')]].map((r) => '<tr><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td></tr>').join('') + '</table>');
    h.push('<div class="row"><button type="button" data-a="again">Measure again</button></div>');
    sheet.body.innerHTML = h.join('');
  }
  gb.ui.tap(sheet.body, (e) => {
    const f = e.target.closest('[data-fix]'); if (f) { fix(f.dataset.fix); gb.ui.toast('Fixed: ' + f.textContent); render(); return; }
    if (e.target.closest('[data-a=again]')) render();
  });
  gb.phase('ui', (dt) => { if (dt > 0) fps = fps * 0.95 + (1 / dt) * 0.05; if (sheet.isOpen) { const el = document.getElementById('perfLive'); if (el) el.textContent = Math.round(fps); } });
  gb.input.action('perfCheck', { keys: [], hint: '', players: 'one', touch: { label: 'Performance', menu: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('perfCheck')) sheet.toggle(); });
  return { FIX, check, fix,
    kit: { perfCheck: () => check(), perfFix: (id) => fix(id), perfFixes: () => Object.assign({}, FIX) } };
});
