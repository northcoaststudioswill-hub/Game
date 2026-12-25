'use strict';
// Starhaven (3D): the loop. Build the world, put Wren at her door at dusk, wait for BEGIN, then every frame:
// read input, move everyone, let the story look round, move the camera, draw.
(function (S) {
  let last = 0, t = 0, started = false;
  S.test = S.test || {};
  S.errors = []; S.logError = e => { S.errors.push(String(e && (e.stack || e.message) || e).slice(0, 300)); if (S.errors.length > 8) S.errors.shift(); };
  window.addEventListener('error', e => S.logError(e.error || e.message)); window.addEventListener('unhandledrejection', e => S.logError(e.reason));
  // the parts that happen in Hollowmere; every other part opens without the village (S.lite: see W.build)
  const NEAR = ['begin', 'jumpBelow'];
  S.unlite = function () { if (!S.lite) return; S.lite = false; const T = S.story.things || []; S.world.build(); S.story.setup(); S.story.things.push(...T); };
  // ---- the screen is black (a fade between two places): nothing is drawn under it
  let blackAt = 0, primed = 0; const fadeEl = () => document.getElementById('fade');
  S.dark = () => blackAt > 0 && performance.now() - blackAt > 640;
  function underBlack(now) { const on = fadeEl().classList.contains('on'); if (!on) { blackAt = 0; return false; } if (!blackAt) { blackAt = S.bootDark ? now - 1000 : now; S.bootDark = false; primed = 0; } if (!S.dark()) return false;
    const card = document.getElementById('page').classList.contains('show'); if (!card) { if (primed > 1) primed = 0; }
    else if (!primed) primed = now;   /* a card is up over the black: once it can be seen, the place behind it is made ready, and drawn once */
    else if (primed > 1 && now - primed > 260) { primed = 1; S.gfx.ready().then(() => { if (S.dark()) S.gfx.render(); }); }
    S.gfx.scene.updateMatrixWorld(); return true; }
  // the menu's Restart this chapter / Chapters / Start over, and the end of each part, come back through a reload
  function boot() {
    let auto = null, openCh = null; try { auto = sessionStorage.getItem('starhaven3d.autostart'); openCh = sessionStorage.getItem('starhaven3d.openChapters'); sessionStorage.removeItem('starhaven3d.autostart'); sessionStorage.removeItem('starhaven3d.openChapters'); } catch (e) {}
    { const sv = S.save.get(); if (!auto && sv.auto && Date.now() - (sv.autoAt || 0) < 120000) auto = sv.auto; if (sv.auto) S.save.put('auto', null); }   // the hand-off kept in the save too: a phone that will not keep session storage in a frame still goes straight on
    if (S.studio && S.studio.wanted() || S.builder && S.builder.wanted()) auto = null;
    if (!auto) return build(null, openCh);
    const L = document.getElementById('loading'), f = fadeEl(); f.style.transition = 'none'; f.classList.add('on'); S.ui.title(false); S.bootDark = true;   /* where she is going, on the screen before the work starts: never the title again, never a blank, frozen screen */
    if (L) { const nm = auto === 'jumpHub' ? 'STARHAVEN' : ((CHAPTERS.find(c => c[0] === auto) || [])[1] || ''); L.querySelector('b').textContent = nm; L.classList.add('on'); }
    requestAnimationFrame(() => setTimeout(() => { f.style.transition = ''; build(auto, openCh); }, 0));
  }
  function build(auto, openCh) {
    S.lite = !!(auto && !NEAR.includes(auto) || window.SH_LITE);
    const O = S.story, wear = S.lite && auto ? (auto === 'jumpDawn' ? null : auto === 'jumpUmbra' || auto === 'jumpClimb' ? O.OUTFIT_AURELLE() : auto === 'jumpCh1' || auto === 'jumpAsh' ? O.OUTFIT_LIT() : O.OUTFIT_DUSK()) : auto === 'jumpBelow' ? O.OUTFIT_DUSK() : null;
    S.gfx.init(); S.input.init(); S.world.build(S.lite); S.cam.init(); S.fx.init();
    S.story.setup(S.lite);
    S.actors.makePlayer(-8.3, 9.3, -Math.PI / 2, wear); S.cam.snapBehind(); S.cam.yaw = 1.57;
    S.gfx.setHour('dusk'); S.ui.wings(); S.ui.goal('');
    S.cam.orbit(new THREE.Vector3(-4, 2, 4), 26, 11, 0.06, 2.2, 44);   // the title sits over the village, turning slowly
    if (S.studio && S.studio.wanted()) { S.studioStart = () => { started = true; S.playing = true; }; S.studio.init(); requestAnimationFrame(loopS); return; }   // the studio: the cast, the animator, the maps
    if (S.builder && S.builder.wanted()) { S.builder.init(); requestAnimationFrame(loopB); return; }   // the character builder instead of the game
    document.getElementById('start').onclick = start; titleMenu();
    if (openCh) document.getElementById('chapters').hidden = false;
    if (auto) setTimeout(() => auto === 'begin' ? start() : startAt(auto), 0);   // on from one part to the next: straight on, the title never shows
    if (new URLSearchParams(location.search).has('fps')) document.getElementById('fps').hidden = false;
    if (new URLSearchParams(location.search).has('debug')) { const d = document.createElement('pre'); d.id = 'debug'; document.body.appendChild(d); S.debugEl = d; }
    requestAnimationFrame(loop);
  }
  async function start() {
    if (started) return; started = true; S.playing = true; S.audio.unlock(); S.ui.title(false);
    for (const k of ['sparks', 'errands', 'hubMet', 'found', 'bonds', 'cp', 'hub', 'choices', 'toldSpark', 'puzzles', 'thoughts']) S.save.put(k, null); if (S.wren) S.wren.reset();   // a new story: what she did last time is gone (the chapters she reached stay open)
    if (!S.ui.howtoSeen()) await S.ui.howto();   // the first time: how to play, for whatever she is being played with
    if (S.lite) S.unlite(); if (!S.bootDark && !S.dark()) { fadeEl().classList.add('on'); await new Promise(r => setTimeout(r, 300)); }
    S.voice.ready('begin'); S.ui.warm(['nessa', 'wren', 'lissa']); S.story.begin();
  }
  S.start = start;
  // start partway through: a chapter from the list, or where you left off
  // on to the next part: where, kept in the session and in the save (and as where CONTINUE goes), then the page starts over
  S.go = function (target, reload) { try { sessionStorage.setItem('starhaven3d.autostart', target); } catch (e) {} S.save.put('auto', target); S.save.put('autoAt', Date.now()); if (target !== 'begin') S.save.put('last', target); if (reload) location.reload(); };
  async function startAt(jump) {
    S.voice.ready(jump);
    if (started) return; started = true; S.playing = true; S.audio.unlock(); S.ui.title(false);
    if (!S.bootDark && !S.dark()) { fadeEl().classList.add('on'); await new Promise(r => setTimeout(r, 300)); }
    if (S.lite && NEAR.includes(jump)) S.unlite();
    S.cam.mode = 'follow'; S.cam.shot = null; S.cam.blend = 0; S.ui.cine(false);   // the title's own picture, going round the village, is over: a part she comes back to in the middle has no opening scene to take it down
    S.story.ready = true; S.voice.ready(jump);
    S.story.applyGifts && S.story.applyGifts();   // what has woken in her, from the save
    Object.assign(S.flags, S.save.get().choices || {});   // and what she chose, earlier in the story
    if (typeof S.story[jump] !== 'function') jump = 'jumpCh1' in S.story && jump !== 'begin' ? 'jumpCh1' : null;   // an old or broken save: somewhere safe
    if (!jump) { S.story.begin(); return; }
    try { await S.story[jump](); } catch (e) { S.logError && S.logError(e); document.getElementById('fade').classList.remove('on'); }
  }
  S.startAt = startAt;
  // ---- saving: the furthest part reached, and every part reached, kept in this browser
  const CHAPTERS = [['begin', 'PROLOGUE', 'Hollowmere at dusk'], ['jumpDawn', 'THE DAWNHOLD', 'Above the Horizon'], ['jumpUmbra', 'THE UMBRA', 'The cell, the debt, the Weighing'],
    ['jumpClimb', 'THE CLIMB', 'The broken stair, and the dark'], ['jumpCh1', 'CHAPTER 1 · ASHES', 'Starhaven, the lamps, the roof'], ['jumpAsh', 'INTERLUDE · THE ASH YARD', 'Paint, and the ash that walks'], ['jumpRing', 'CHAPTER 2 · THE FIVE', 'The Training Ring, the parry, the glass pit'], ['jumpLib', 'CHAPTER 2 · THE LIBRARY', 'Thane, the lantern, the black glass'], ['jumpTether', 'CHAPTER 2 · THE TETHER', 'His voice in her head, and a wall to keep it out'], ['jumpRoofs', 'CHAPTER 2 · THE ROOFTOPS', 'Vesper\'s report, and the first glass'], ['jumpWall', 'CHAPTER 2 · THE NORTH WALL', 'The siege, the Five beside her, the Hound'], ['jumpEvening', 'CHAPTER 2 · THE EVENING', 'Iris\'s vision, the Five, and first light'], ['jumpTide', 'CHAPTER 3 · THE TIDE\'S BAY', 'Halcyon, the open bay, the three chains'], ['jumpVault', 'CHAPTER 3 · THE HANGING VAULT', 'The theft: a drowned palace in the clouds (in progress)'], ['jumpSiege', 'CHAPTER 4 · THE NIGHT OF GLASS', 'Starhaven, and the glass out of the sky'], ['jumpLamps', 'CHAPTER 4 · THE LAMPLIGHTER', 'The lamps relit by hand, and the wall in the square'], ['jumpBelow', 'CHAPTER 5 · THE ROAD BELOW', 'Home, and a door that does not know her (the first part; more being built)']];
  S.CHAPTERS = CHAPTERS;
  S.save = {
    get() { try { return JSON.parse(localStorage.getItem('starhaven3d.save') || '{}'); } catch (e) { return {}; } },
    put(k, v) { try { const s = S.save.get(); s[k] = v; localStorage.setItem('starhaven3d.save', JSON.stringify(s)); } catch (e) {} },   // progress within a part
    reach(id) { try { const s = S.save.get(); s.reached = s.reached || {}; s.reached[id] = 1; s.last = id; localStorage.setItem('starhaven3d.save', JSON.stringify(s)); } catch (e) {} },
  };
  function titleMenu() {
    const s = S.save.get(), cont = document.getElementById('continue'), list = document.getElementById('chapters');
    setTimeout(() => S.voice.ready(s.last || 'begin'), 900);   // her first words are fetched while the title is up
    if (s.last && s.last !== 'begin') { cont.hidden = false; cont.onclick = () => startAt(s.last); }
    list.innerHTML = ''; for (const [id, name, sub] of CHAPTERS) { const b = document.createElement('button'); b.innerHTML = name + '<small>' + sub + '</small>'; if (s.reached && s.reached[id]) b.classList.add('reached'); b.onclick = () => (S.save.put('cp', null), id === 'begin') ? start() : startAt(id); list.appendChild(b); }
    document.getElementById('chapters-btn').onclick = () => { list.hidden = !list.hidden; };
  }
  let fpsN = 0, fpsT = 0;
  // ?debug: a small overlay for playtesting: frame rate, draw calls, where she is, what the story thinks is happening
  function debugTick(f) {
    const p = S.actors.player, i = S.gfx.renderer.info.render, ar = p ? S.world.areaAt(p.pos.x, p.pos.z) : null, foes = S.actors.wolves.filter(w => !w.dead && !w.gone).length;
    S.debugEl.textContent = Math.round(f) + ' fps  ' + i.calls + ' draws  ' + Math.round(i.triangles / 1000) + 'k tris\n' + (ar ? ar.id : '') + '  ' + (S.story.step || '-') + (S.story.busy ? ' (busy)' : '') + '\n' + (p ? 'x ' + p.pos.x.toFixed(1) + ' z ' + p.pos.z.toFixed(1) + '  ' + p.state + '  hp ' + p.hp + '  ink ' + (p.ink || 0).toFixed(1) : '') + '\nfoes ' + foes + (S.errors.length ? '  errors ' + S.errors.length : '');
  }
  function loopS(now) { requestAnimationFrame(loopS); const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now; if (S.studio.playing) { const k = S.arena && S.arena.on ? S.arena.tick(dt) : dt; if (k > 0) step(k); if (S.arena && S.arena.on) S.arena.after(dt, k); } else { S.now = (S.now || 0) + dt; S.fx.tick && S.fx.tick(dt); S.studio.frame(dt); } S.gfx.render(); }
  function loopB(now) { requestAnimationFrame(loopB); const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now; S.fx.tick && S.fx.tick(dt); S.builder.frame(dt); S.gfx.render(); }
  function loop(now) {
    requestAnimationFrame(loop);
    let dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
    if (!S.test.frozen && !S.paused) step(dt);
    else if (S.paused) S.input.frame(dt);   // the game waits, but the controller is still read: it is what works the menu
    { const inf = S.gfx.renderer && S.gfx.renderer.info; if (inf) { inf.autoReset = false; inf.reset(); } }   /* count every pass of a frame, not only the last */
    if (S.lite && started && S.story.ready && !S.story.busy && S.actors.player) { const q = S.actors.player.pos; if (q.x < 260 && q.z > -130 && q.z < 200) S.unlite(); }   // (only the developer's warps can bring her here)
    const black = started && underBlack(now) || !started && S.bootDark;
    if (!S.test.noRender) { if (!black) S.gfx.render(); if (started && S.ui.face) S.ui.face(dt); } S.gfx.watch(dt);   // a test can run the world without drawing it, and draw only the frames it keeps
    fpsN++; fpsT += dt; if (fpsT > 0.5) { const f = fpsN / fpsT, el = document.getElementById('fps'); if (!el.hidden) el.textContent = Math.round(f) + ' fps';
      if (started) { S.fpsAvg = S.fpsAvg ? S.fpsAvg * 0.9 + f * 0.1 : f; S.fpsLow = Math.min(S.fpsLow || 999, f); }   // for the feedback report
      if (S.debugEl) debugTick(f); fpsN = 0; fpsT = 0; }
  }
  function step(dt) {
    t += dt; S.now = t;
    S.input.frame(dt);
    if (S.dev) { dt *= S.dev.scale(); S.dev.frame(dt); }   // the dev menu's game speed and switches
    S.fx.tick(dt); let gdt = dt * S.fx.scale; if (S.actors.hitstop > 0) { S.actors.hitstop -= dt; gdt = dt * 0.15; }
    if (started) {
      S.actors.updatePlayer(gdt); S.actors.updateNpcs(gdt); if (!(S.dev && S.dev.frozen())) S.actors.updateWolves(gdt); S.actors.updateArrows(gdt); S.actors.updateStar(gdt); S.ash.tick(gdt); if (S.wren) S.wren.tick(gdt); if (S.lampl) S.lampl.tick(gdt); S.ring.tick(gdt); S.lib.tick(gdt); S.tether.tick(gdt); S.roofs.tick(gdt); S.wall.tick(gdt); S.siege.tick(gdt); S.side.tick(dt); S.air.tick(dt); S.vault.tick(dt); S.tide.tick(gdt); S.house.tick(gdt);
      S.story.tick(dt);
    } else { S.actors.updateNpcs(dt); S.actors.updatePlayer(0.0001); }
    S.world.tick(dt, t); if (started && S.batch) S.batch.tick(dt);
    S.cam.update(dt); if (started && S.hud) S.hud.tick();
    S.gfx.skyMat.uniforms.t.value = t;
  }
  S.test.step = (n, d) => { for (let i = 0; i < (n || 1); i++) step(d || 1 / 60); };
  S.test.render = () => S.gfx.render();
  S.test.state = () => { const p = S.actors.player; return { x: p.pos.x, z: p.pos.z, hp: p.hp, step: S.story.step, busy: S.story.busy, state: p.state, wolves: S.actors.wolves.map(w => w.state), star: S.actors.star && S.actors.star.fallen }; };
  window.addEventListener('load', boot);
})(window.SH);
