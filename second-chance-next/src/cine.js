'use strict';
/* SECOND CHANCE - cinematics: letterboxed scenes cut from shot to shot, with Dez talking over them.
   A scene is a list of shots. Each shot puts the camera somewhere (still, moving, or circling), can set the stage, and
   has lines: Dez's narration ('vo'), or somebody speaking. Lines play on their own, at reading pace or at the length of
   a recording; a tap moves on a line, BACK skips the scene. Every line has an ID (scene id and a number), so a voice can
   be recorded for it later and dropped into voices/ with a line in voices/manifest.json: no code to change.
   Scenes are defined by each night's script with SC.cineDef(id, () => spec), so they can read the night's flags. */
(function () {
  const U = SC.ui, A = SC.audio, cam = SC.cam, v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const LIB = {}, $ = id => document.getElementById(id);
  SC.cineDef = (id, make) => { LIB[id] = make; };
  // more shots for a scene from elsewhere (the big case's hooks at the end of each night): added when it is built
  const APPEND = {}; SC.cineAppend = (id, make) => { (APPEND[id] = APPEND[id] || []).push(make); };

  /* ---------- recorded voices: voices/manifest.json maps a line ID to a file beside it. Nothing there, nothing changes ---------- */
  const VO = SC.vo = { files: {}, bufs: {}, base: 'voices/' };
  VO.load = function () {
    // opened straight from a file the browser will not fetch beside it (and says so in the console): only when asked, with #voices
    if (location.protocol === 'file:' && !/voices/.test(location.hash)) return;
    try { fetch(VO.base + 'manifest.json').then(r => r.ok ? r.json() : null).then(m => { if (!m) return; VO.files = m.lines || m;
      Object.keys(VO.files).forEach(id => { VO.raw[id] = fetch(VO.base + VO.files[id]).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); }); }).catch(() => {}); } catch (e) { /* no voices */ }
  };
  VO.raw = {};
  VO.has = id => !!VO.files[id];
  VO.prime = function (ids) {
    if (!A.ctx) return; ids.filter(id => VO.files[id] && !VO.bufs[id]).forEach(id => { VO.bufs[id] = 'loading';
      (VO.raw[id] || fetch(VO.base + VO.files[id]).then(r => r.arrayBuffer())).then(b => b ? A.ctx.decodeAudioData(b.slice(0)) : Promise.reject()).then(buf => { VO.bufs[id] = buf; }).catch(() => { delete VO.bufs[id]; }); });
  };
  VO.ready = id => { const b = VO.bufs[id]; return b && b !== 'loading' ? b : null; };

  /* ---------- a scene, built: every line gets its ID from its place in the scene ---------- */
  function build(id) {
    const make = LIB[id]; if (!make) return null;
    const spec = make(); let n = 0;
    spec.id = id;
    (APPEND[id] || []).forEach(f => { const sh = f(); if (sh) spec.shots.push(sh); });
    // a shot marked same: true holds the camera where the shot before it ended
    spec.shots.forEach((s, i) => { if (s.same && i) { const b = spec.shots[i - 1]; if (b.orbit) s.orbit = b.orbit; else { s.at = b.to || b.at; s.look = b.lookTo || b.look; } s.fov = b.fov; } });
    spec.shots.forEach(s => { s.lines = (s.lines || []).map(l => { const o = Array.isArray(l) ? { who: l[0], text: l[1], when: l[2] } : l; n++; o.id = id + '.' + (n < 10 ? '0' : '') + n; return o; }); });
    return spec;
  }
  const words = t => String(t).replace(/\*/g, '').split(/\s+/).filter(Boolean).length;
  const readSecs = l => Math.max(2.1, 1.1 + words(l.text) * 0.33);
  function lineSecs(l) { const b = VO.ready(l.id); return b ? b.duration + 0.35 : readSecs(l); }
  const live = l => !l.when || l.when();

  /* a cut through black, so the camera never visibly jumps between the scene and the street */
  function blink() { const f = $('fade'); if (!f) return; f.classList.remove('blink'); void f.offsetWidth; f.classList.add('blink'); }
  /* ---------- playing one ---------- */
  let C = null;
  /* "Previously on": before a night's cold open, the night before in a few lines of Dez's, shot from the open's own first
     camera (or, when a player comes back mid-night, circling him where he stands). Settings: RECAPS ON/OFF. */
  const RECAP = { 'sat.open': 'sat', 'sun.open': 'sun', 'mon.open': 'mon', 'tue.open': 'tue', 'wed.open': 'wed', 'thu.open': 'thu', 'fin.open': 'fin' };
  SC.recapOn = () => SC.settings.recaps !== false;
  SC.cine = function (id, done, opts) {
    opts = opts || {};
    if (RECAP[id] && LIB['prev.' + RECAP[id]] && SC.recapOn() && !opts.noRecap) {
      const open = build(id), cam0 = open && open.shots[0];
      return SC.cine('prev.' + RECAP[id], () => SC.cine(id, done, Object.assign({}, opts, { noRecap: true })), { keep: true, cam: cam0 });
    }
    const spec = build(id); if (!spec) { if (done) done(); return; }
    if (opts.cam) spec.shots.forEach(s => { if (!s.at && !s.orbit) { const c = opts.cam; Object.assign(s, { at: c.at, look: c.look, to: c.to, lookTo: c.lookTo, fov: c.fov, orbit: c.orbit }); if (!s.setup) s.setup = c.setup; } });
    const pl = SC.player, st = SC.story;
    C = { spec, done, opts, shot: -1, line: -1, lineT: 0, shotT: 0, shotDur: 0, scene0: st.scene, ctl: pl.control };
    st.scene = true; pl.control = false; pl.vel.set(0, 0, 0); U.showHud(false); SC.emit('letterbox', true); U.cineOn = true; document.body.classList.add('incine');
    A.cineMode = spec.music || 'street'; A.lift(1);
    VO.prime([].concat(...spec.shots.map(s => s.lines.map(l => l.id))));
    $('cine').classList.remove('hide'); $('cineCard').textContent = ''; $('cineSub').innerHTML = ''; blink();
    // a recording for the first line still being read: hold the black for a moment rather than start without it
    const first = (spec.shots[0].lines.filter(live)[0] || {}).id;
    C.wait = first && VO.has(first) && !VO.ready(first) ? 1.6 : 0; C.first = first;
    if (!C.wait) nextShot();
  };
  SC.cine.active = () => !!C;
  SC.cine.speaker = () => { const c = C, l = c && c.lines && c.lines[c.line]; return l && c.lineT > 0 && c.lineT !== Infinity ? l.who : null; };
  SC.cine.state = () => C ? { id: C.spec.id, shot: C.shot, line: C.line, shots: C.spec.shots.length, text: (document.getElementById('cineSub') || {}).textContent || '' } : null;
  function shotLines(s) { return s.lines.filter(live); }
  function nextShot() {
    const c = C; c.shot++; const s = c.spec.shots[c.shot];
    if (!s) { finish(); return; }
    if (s.setup) s.setup();
    c.lines = shotLines(s); c.line = -1; c.shotT = 0;
    c.shotDur = Math.max(s.hold || 0, c.lines.reduce((a, l) => a + lineSecs(l), 0) + (s.pad === undefined ? 0.5 : s.pad));
    const P = a => v3(a[0], a[1], a[2]), fov = s.fov || 40;
    if (s.orbit) { const o = s.orbit; cam.orbit(v3(o[0], o[1], o[2]), o[3], o[4], o[5], o[6], fov); }
    else if (s.to) cam.move(P(s.at), P(s.look), P(s.to), P(s.lookTo || s.look), c.shotDur, fov);
    else cam.cine(P(s.at), P(s.look), fov);
    if (cam.shot) cam.shot.free = !!s.free;
    const card = $('cineCard'); card.textContent = s.card || ''; card.classList.toggle('on', !!s.card);
    // a first meeting: the name, big, and what they are, small, the way a film introduces somebody
    const nm = $('cineName'); nm.classList.remove('on'); if (s.name) { nm.innerHTML = '<span>' + s.name[0] + '</span><small>' + (s.name[1] || '') + '</small>'; void nm.offsetWidth; nm.classList.add('on'); }
    nextLine();
  }
  function nextLine() {
    const c = C; c.line++; const l = c.lines[c.line], sub = $('cineSub');
    if (!l) { sub.innerHTML = ''; sub.className = ''; c.lineT = Infinity; return; }
    const vo = l.who === 'vo', sp = U.SPEAK[vo ? 'hero' : l.who] || {};
    U.met(l.who);
    sub.className = vo ? 'vo' : 'say';
    sub.innerHTML = (vo ? '' : '<b>' + (sp.name || '') + '</b>') + '<span>' + U.fmt(typeof l.text === 'function' ? l.text() : l.text) + '</span>';
    c.lineT = lineSecs(l);
    const buf = VO.ready(l.id);
    if (buf) A.voice(buf); else A.murmur(String(l.text).replace(/\*/g, ''), Math.min(c.lineT - 0.3, 6), vo || l.who === 'hero' ? 'dez' : l.who, l.pos || null);
    SC.emit('cineLine', l);
  }
  SC.cine.tick = function (rdt) {
    const c = C; if (!c) return;
    if (c.shot < 0) { c.wait -= rdt; if (c.wait <= 0 || VO.ready(c.first)) nextShot(); return; }
    c.shotT += rdt; c.lineT -= rdt;
    const s = c.spec.shots[c.shot]; if (s && s.tick) s.tick(c.shotT, rdt, c.shotDur);
    if (c.lineT <= 0) nextLine();
    if (c.line >= c.lines.length && c.shotT >= c.shotDur) nextShot();
  };
  // a tap: the rest of this line, and on
  SC.cine.tap = function () { const c = C; if (!c || c.shot < 0) return; if (c.line < c.lines.length) { c.lineT = 0; c.shotT = Math.max(c.shotT, c.shotDur - 0.4); } else c.shotT = c.shotDur; };
  SC.cine.skip = function () { if (!C) return; SC.audio.sfx('ui'); finish(); };
  function finish() {
    const c = C; if (!c) return; C = null; U.cineOn = false; A.cineMode = null; A.voiceStop(); document.body.classList.remove('incine');
    // every shot's stage is set, so the world is left the way the last one would have left it
    for (let i = c.shot + 1; i < c.spec.shots.length; i++) { const s = c.spec.shots[i]; if (s.setup && s.always) s.setup(); }
    if (c.spec.end) c.spec.end();
    $('cine').classList.add('hide'); $('cineCard').classList.remove('on'); $('cineName').classList.remove('on');
    SC.story.scene = c.scene0;
    if (!c.opts.keep && SC.player.state === 'scripted') { SC.player.setState('idle'); SC.player.script = null; }
    if (!c.opts.keep) { blink(); SC.emit('letterbox', false); cam.endCine(0.01); U.showHud(true); SC.player.control = c.opts.control === undefined ? true : c.opts.control; }
    if (c.done) c.done();
  }
  /* the voice script: every line of every scene, for whoever records them (tools/voices.js writes it out) */
  SC.cine.script = function () {
    return Object.keys(LIB).map(id => { const s = build(id); return { id, title: s.title || id, shots: s.shots.map(sh => ({ card: sh.card || '', lines: sh.lines.map(l => ({ id: l.id, who: l.who, name: l.who === 'vo' ? 'DEZ (NARRATING)' : ((U.SPEAK[l.who] || {}).name || l.who).replace('&middot;', '-'), text: String(typeof l.text === 'function' ? l.text() : l.text).replace(/\*/g, ''), when: l.when ? String(l.when).replace(/^\(\)\s*=>\s*/, '') : '', note: l.note || '' })) })) }; });
  };
  SC.on('init', () => {});
  window.addEventListener('load', () => {
    VO.load();
    const el = $('cine'); if (!el) return;
    el.addEventListener('pointerdown', e => { e.stopPropagation(); SC.audio.unlock(); if (e.target.closest('#cineSkip')) SC.cine.skip(); else SC.cine.tap(); });
  });
})();
