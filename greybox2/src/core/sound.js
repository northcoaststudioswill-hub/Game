/* SOUND: synthesised with Web Audio, so the engine ships no files; a game can swap any sound for its own recordings
   (kit.sound, or `sounds` in the game file). Sounds with a position come from where they happen: louder near, panned,
   muffled behind walls and between indoors and out (gb.sound.SFX.inside is the room the camera is in, set by the
   interiors kit). Footsteps, landings and impacts change with the surface and with the weight of whatever makes them.
   It starts after the first key, click, tap or controller button. M mutes. */
GB.module('sound', { needs: ['render', 'level', 'ui', 'input'] }, (gb) => {
  const { camera } = gb.render;
  const SFX = { ctx: null, master: null, noise: null, on: true, bus: null, files: {}, pending: [], volume: 0.6, hrtf: false, inside: null };
  try { SFX.on = localStorage.getItem('greybox-sound') !== 'off'; } catch (err) { /* storage blocked */ }
  function audioUnlock() {
    if (!SFX.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        SFX.ctx = new AC();
        SFX.master = SFX.ctx.createGain(); SFX.master.gain.value = SFX.volume; SFX.master.connect(SFX.ctx.destination);
        const n = SFX.ctx.createBuffer(1, SFX.ctx.sampleRate, SFX.ctx.sampleRate), d = n.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        SFX.noise = n;
        for (const f of SFX.pending.splice(0)) f();   // sound files that arrived before audio could start
      } catch (err) { SFX.ctx = null; return; }
    }
    if (SFX.ctx.state === 'suspended') SFX.ctx.resume().catch(() => {});
  }
  window.addEventListener('pointerdown', audioUnlock, true);
  window.addEventListener('keydown', audioUnlock, true);
  function envelope(g, t0, dur, vol) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }
  function tone(f0, f1, dur, type, vol, delay) {
    const c = SFX.ctx, t0 = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    envelope(g, t0, dur, vol);
    o.connect(g); g.connect(SFX.bus || SFX.master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function hiss(dur, vol, filter, f0, f1, delay) {
    const c = SFX.ctx, t0 = c.currentTime + (delay || 0), src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = SFX.noise; src.loop = true;
    f.type = filter; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    envelope(g, t0, dur, vol);
    src.connect(f); f.connect(g); g.connect(SFX.bus || SFX.master);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.02);
  }
  // Where a sound comes from: a panner (and a muffling filter when a wall or the building's shell is in the way).
  const sndV = new T.Vector3();
  function spatial(pos) {
    if (!SFX.ctx) return false;   // audio not started yet (no key, click or tap so far)
    if (!pos) return null;
    const c = SFX.ctx, lp = camera.position, d = sndV.set(pos.x, pos.y, pos.z).distanceTo(lp);
    if (d > 90) return false;   // too far to hear
    const pan = c.createPanner();
    pan.panningModel = SFX.hrtf ? 'HRTF' : 'equalpower';
    pan.distanceModel = 'inverse'; pan.refDistance = 3; pan.rolloffFactor = 1.1; pan.maxDistance = 90;
    if (pan.positionX) { pan.positionX.value = pos.x; pan.positionY.value = pos.y; pan.positionZ.value = pos.z; } else pan.setPosition(pos.x, pos.y, pos.z);
    pan.connect(SFX.master);
    const inside = SFX.inside, there = inside && pos.x > inside.x0 && pos.x < inside.x1 && pos.z > inside.z0 && pos.z < inside.z1;
    const blocked = (inside && !there) || (d > 2 && d < 45 && !gb.level.lineClear(sndV.clone().setY(pos.y + 0.3), lp));
    if (!blocked) return pan;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 0.5;
    const g = c.createGain(); g.gain.value = 0.55;
    f.connect(g); g.connect(pan);
    return f;
  }
  function updateListener() {   // the ears are the camera's
    if (!SFX.ctx) return;
    const L = SFX.ctx.listener, p = camera.position, f = sndV.set(0, 0, -1).applyQuaternion(camera.quaternion), u = new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    if (L.positionX) {
      const t = SFX.ctx.currentTime;
      L.positionX.setValueAtTime(p.x, t); L.positionY.setValueAtTime(p.y, t); L.positionZ.setValueAtTime(p.z, t);
      L.forwardX.setValueAtTime(f.x, t); L.forwardY.setValueAtTime(f.y, t); L.forwardZ.setValueAtTime(f.z, t);
      L.upX.setValueAtTime(u.x, t); L.upY.setValueAtTime(u.y, t); L.upZ.setValueAtTime(u.z, t);
    } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); }
  }
  // A game's own recordings: kit.sound('step:grass', ['sounds/grass1.ogg', 'sounds/grass2.ogg'], { volume, vary }).
  function loadSound(name, srcs, opts) {
    srcs = Array.isArray(srcs) ? srcs : [srcs];
    const entry = SFX.files[name] = { buffers: [], volume: (opts && opts.volume) || 1, vary: opts && opts.vary !== undefined ? opts.vary : 0.06 };
    return Promise.all(srcs.map((src) => (src instanceof ArrayBuffer ? Promise.resolve(src) : fetch(src).then((r) => { if (!r.ok) throw new Error(src + ': ' + r.status); return r.arrayBuffer(); }))
      .then((buf) => new Promise((res, rej) => {
        const decode = () => SFX.ctx.decodeAudioData(buf, (b) => { entry.buffers.push(b); res(b); }, rej);
        if (SFX.ctx) decode(); else SFX.pending.push(decode);
      }))))
      .catch((err) => { console.warn('greybox kit.sound ' + name + ':', err.message || err, location.protocol === 'file:' ? '(serve the folder to load files)' : ''); });
  }
  function playFile(entry, k, pos) {
    const c = SFX.ctx, src = c.createBufferSource(), g = c.createGain();
    src.buffer = entry.buffers[Math.floor(Math.random() * entry.buffers.length)];
    src.playbackRate.value = 1 + (Math.random() * 2 - 1) * entry.vary;
    g.gain.value = entry.volume * k;
    src.connect(g); g.connect(SFX.bus || SFX.master); src.start();
  }
  const fileFor = (...names) => { for (const n of names) { const e = n && SFX.files[n]; if (e && e.buffers.length) return e; } return null; };
  function sfx(name, k, pos) {
    gb.emit('sound', name, k, pos);   // captions (kits/access) hear it even with the sound off
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    k = k === undefined ? 1 : k;
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor(name);
      if (file) playFile(file, k, pos); else synth(name, k);
    } finally { SFX.bus = null; }
  }
  function synth(name, k) {
    switch (name) {
      case 'step': hiss(0.07, 0.05 * k, 'lowpass', 900, 400); break;
      case 'pawstep': hiss(0.04, 0.025 * k, 'lowpass', 2000, 1000); break;
      case 'thud': hiss(0.14, 0.12 * k, 'lowpass', 260, 110); break;
      case 'jump': tone(260, 440, 0.12, 'triangle', 0.06 * k); break;
      case 'land': hiss(0.16, 0.05 + 0.12 * k, 'lowpass', 420, 140); break;
      case 'splash': hiss(0.5, 0.15 * k, 'bandpass', 2000, 450); break;
      case 'bark': tone(600, 380, 0.09, 'sawtooth', 0.05); hiss(0.07, 0.04, 'bandpass', 1400, 900); tone(560, 360, 0.08, 'sawtooth', 0.04, 0.15); break;
      case 'roar': tone(130, 70, 1.2, 'sawtooth', 0.08); hiss(1.1, 0.08, 'lowpass', 800, 200); break;
      case 'flap': hiss(0.2, 0.06 * k, 'lowpass', 520, 160); break;
      case 'ring': [880, 1175, 1568].forEach((f, i) => tone(f, f * 1.01, 0.28, 'sine', 0.06, i * 0.07)); break;
      case 'flag': tone(660, 662, 0.12, 'triangle', 0.07); tone(990, 992, 0.28, 'triangle', 0.07, 0.1); break;
      case 'all': [523, 659, 784, 1047].forEach((f, i) => tone(f, f * 1.01, 0.35, 'triangle', 0.07, i * 0.12)); break;
      case 'throw': hiss(0.25, 0.05, 'highpass', 600, 2600); break;
      case 'bounce': tone(720, 480, 0.06, 'sine', 0.05 * k); break;
      case 'whoosh': hiss(0.3, 0.06, 'bandpass', 380, 1500); break;
      case 'whistle': tone(1400, 2300, 0.18, 'sine', 0.05); tone(2300, 1700, 0.25, 'sine', 0.05, 0.2); break;
      case 'zip': hiss(0.7, 0.05, 'bandpass', 900, 2400); tone(300, 620, 0.7, 'sawtooth', 0.012); break;
      case 'grab': tone(220, 170, 0.06, 'square', 0.025); break;
      case 'click': tone(1200, 1200, 0.03, 'square', 0.02); break;
      case 'morph': tone(lerp(900, 300, clamp(k, 0, 1.5) / 1.5), lerp(300, 1100, clamp(k, 0, 1.5) / 1.5), 1.1, 'sine', 0.06);
        tone(1320, 2640, 1.0, 'triangle', 0.015, 0.1); hiss(1.1, 0.04, 'highpass', 3000, 7000); break;
      case 'stretch': tone(180, 620, 0.22, 'sawtooth', 0.025 * k); tone(240, 820, 0.2, 'sine', 0.04 * k); break;
      case 'snap': tone(900, 300, 0.07, 'square', 0.03 * k); hiss(0.05, 0.06 * k, 'highpass', 2000, 900); break;
      case 'pop': hiss(0.09, 0.14 * k, 'bandpass', 1800, 600); tone(500, 120, 0.08, 'sine', 0.07 * k); break;
      case 'creak': tone(140, 190, 0.32, 'sawtooth', 0.02 * k); tone(150, 120, 0.28, 'square', 0.008 * k, 0.05); break;
      case 'clang': tone(420, 400, 0.6, 'triangle', 0.07 * k); tone(1130, 1100, 0.45, 'sine', 0.035 * k); hiss(0.08, 0.08 * k, 'highpass', 3000, 1200); break;
      case 'crack': for (let i = 0; i < 4; i++) hiss(0.035, 0.09 * k, 'highpass', 2600, 1100, i * 0.07 + Math.random() * 0.03); tone(190, 80, 0.12, 'square', 0.025 * k, 0.05); break;
      case 'honk': tone(392, 392, 0.22, 'square', 0.03); tone(494, 494, 0.22, 'square', 0.025); tone(392, 392, 0.3, 'square', 0.03, 0.28); tone(494, 494, 0.3, 'square', 0.025, 0.28); break;
      case 'squeak': tone(2600, 3400, 0.07, 'sine', 0.05); tone(2900, 3600, 0.06, 'sine', 0.04, 0.1); break;
      case 'bonk': tone(240, 90, 0.2, 'sine', 0.12 * k); hiss(0.15, 0.1 * k, 'lowpass', 600, 150); break;
      case 'skid': hiss(0.38, 0.06, 'bandpass', 2600, 700); break;
      case 'boing': tone(180, 520, 0.3, 'sine', 0.08); tone(90, 260, 0.3, 'triangle', 0.04); break;
      case 'clack': tone(1600, 1100, 0.04, 'square', 0.03 * k); hiss(0.05, 0.04 * k, 'highpass', 2500, 1500); break;
      case 'thunk': hiss(0.12, 0.09 * k, 'lowpass', 380, 140); tone(140, 90, 0.1, 'sine', 0.06 * k); break;
      case 'kick': hiss(0.06, 0.07 * k, 'lowpass', 900, 300); tone(320, 180, 0.06, 'sine', 0.05 * k); break;
      case 'hiss': hiss(0.7, 0.07, 'highpass', 3000, 5000); break;
      case 'screech': tone(1900, 1300, 0.5, 'sawtooth', 0.04); tone(2400, 1600, 0.45, 'square', 0.015, 0.05); break;
    }
  }
  function toggleSound() {
    SFX.on = !SFX.on;
    try { localStorage.setItem('greybox-sound', SFX.on ? 'on' : 'off'); } catch (err) { /* storage blocked */ }
    gb.ui.button('bSound', SFX.on ? 'Sound: on' : 'Sound: off');
    if (SFX.on) { audioUnlock(); sfx('click'); }
  }


  // ---- surfaces, weight, footsteps, landings, impacts
  const SURF_REGIONS = [];   // floor areas that are not concrete: { x0, z0, x1, z1, surface } (kit.surface)
  function surfaceAt(x, y, z) {
    if (gb.level.inWater(x, z) && y < gb.level.WATER_Y + 0.35) return 'water';
    let best = null, top = -Infinity;
    for (const s of gb.level.solids) {
      if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
      const t = gb.level.topAt(s, x, z);
      if (t <= y + 0.25 && t > top) { top = t; best = s; }
    }
    if (best && top > -0.05) return best.surface || (best.prop ? 'wood' : 'concrete');
    for (const r of SURF_REGIONS) if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1 && (r.y0 === undefined || y >= r.y0) && (r.y1 === undefined || y <= r.y1)) return r.surface;
    return 'concrete';
  }
  // Weight in hero units (an adult human is 1): lower and louder as it goes up.
  const wPitch = (w) => clamp(Math.pow(w, -0.2), 0.55, 1.8), wVol = (w) => clamp(Math.pow(w, 0.35), 0.3, 2.2);
  function stepSynth(surface, k, pf, paw) {
    const d = paw ? 0.6 : 1;
    switch (surface) {
      case 'wood': tone(190 * pf, 140 * pf, 0.08 * d, 'triangle', 0.045 * k); hiss(0.05 * d, 0.03 * k, 'bandpass', 900 * pf, 600 * pf); break;
      case 'metal': tone(520 * pf, 505 * pf, 0.2 * d, 'triangle', 0.028 * k); tone(1340 * pf, 1320 * pf, 0.13 * d, 'sine', 0.013 * k); hiss(0.04 * d, 0.04 * k, 'highpass', 3000, 1500); break;
      case 'grass': hiss(0.13 * d, 0.035 * k, 'bandpass', 2600 * pf, 1500 * pf); hiss(0.05 * d, 0.02 * k, 'lowpass', 400 * pf, 200 * pf); break;
      case 'gravel': for (let i = 0; i < 4; i++) hiss(0.022 * d, 0.04 * k, 'bandpass', (2600 + Math.random() * 2200) * pf, 1400 * pf, i * 0.013 + Math.random() * 0.01); break;
      case 'water': hiss(0.2 * d, 0.06 * k, 'bandpass', 1500 * pf, 600 * pf); tone(420 * pf, 760 * pf, 0.06, 'sine', 0.02 * k, 0.03); break;
      default: hiss(0.065 * d, 0.05 * k, 'lowpass', 1400 * pf, 500 * pf); tone(130 * pf, 90 * pf, 0.045 * d, 'sine', 0.022 * k);   // concrete
    }
  }
  // A footfall at pos: weight in hero units, pace 0 (walk) .. 1 (sprint), paw for animals.
  function footstep(pos, weight, pace, paw) {
    gb.emit('footfall', pos, weight || 1, paw);   // kits/decals leaves prints in snow, mud and sand
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    const surface = surfaceAt(pos.x, pos.y + 0.05, pos.z), w = weight || 1, k = (0.55 + 0.6 * (pace || 0)) * wVol(w), pf = wPitch(w);
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor((paw ? 'paw:' : 'step:') + surface, paw ? 'paw' : 'step');
      if (file) playFile(file, k, pos);
      else { stepSynth(surface, k, pf, paw); if (w > 4) tone(70 * pf, 40, 0.16, 'sine', 0.05 * Math.min(2, w / 6)); }   // the big ones shake the ground
    } finally { SFX.bus = null; }
  }
  // Landing from a fall: impact speed (m/s down), weight.
  function landSound(pos, impact, weight) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    const surface = surfaceAt(pos.x, pos.y + 0.05, pos.z), w = weight || 1, hard = clamp((impact - 3) / 10, 0, 1.5), k = (0.6 + hard) * wVol(w), pf = wPitch(w);
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor('land:' + surface, 'land');
      if (file) { playFile(file, k, pos); return; }
      stepSynth(surface, k, pf); stepSynth(surface, k * 0.8, pf * 0.95);
      tone(110 * pf, 55 * pf, 0.14 + 0.1 * hard, 'sine', (0.05 + 0.06 * hard) * wVol(w));   // the body's weight arriving
      if (hard > 0.6) hiss(0.18, 0.08 * hard, 'lowpass', 380 * pf, 120 * pf);
      if (surface === 'metal' && hard > 0.3) tone(300 * pf, 290 * pf, 0.6, 'triangle', 0.04 * hard);
      if (surface === 'wood' && hard > 0.3) tone(95 * pf, 80 * pf, 0.3, 'triangle', 0.05 * hard);
    } finally { SFX.bus = null; }
  }
  // Something hitting something: speed (m/s), mass (kg-ish), material of the thing: wood, metal, ball, heavy, body, soft.
  function impactSound(pos, speed, mass, material) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running' || speed < 1) return;
    const k = clamp(speed / 8, 0.15, 1.3) * clamp(Math.pow(mass || 1, 0.3), 0.4, 2), pf = clamp(Math.pow(mass || 1, -0.15), 0.6, 1.6);
    const bus = spatial(pos);
    if (bus === false) return;
    SFX.bus = bus;
    try {
      const file = fileFor('impact:' + material, 'impact');
      if (file) { playFile(file, k, pos); return; }
      switch (material) {
        case 'wood': tone(240 * pf, 160 * pf, 0.1, 'triangle', 0.06 * k); hiss(0.08, 0.07 * k, 'bandpass', 1000 * pf, 500 * pf); break;
        case 'metal': tone(700 * pf, 680 * pf, 0.45, 'triangle', 0.05 * k); tone(1870 * pf, 1850 * pf, 0.3, 'sine', 0.02 * k); hiss(0.05, 0.06 * k, 'highpass', 3500, 1800); break;
        case 'ball': tone(520 * pf, 380 * pf, 0.07, 'sine', 0.06 * k); break;
        case 'heavy': tone(90 * pf, 50 * pf, 0.25, 'sine', 0.12 * k); hiss(0.18, 0.1 * k, 'lowpass', 300, 100); break;
        case 'body': tone(150 * pf, 70 * pf, 0.16, 'sine', 0.09 * k); hiss(0.12, 0.08 * k, 'lowpass', 700, 180); break;
        default: hiss(0.1, 0.07 * k, 'lowpass', 600 * pf, 200 * pf);
      }
    } finally { SFX.bus = null; }
  }
  // A slide or skid along the ground, by surface.
  function scrapeSound(pos, k) {
    if (!SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    const surface = surfaceAt(pos.x, pos.y + 0.05, pos.z), f = { metal: 3200, wood: 1300, grass: 2400, gravel: 2800, water: 1200 }[surface] || 2000;
    const bus = spatial(pos);
    if (bus === false || !SFX.on || !SFX.ctx || SFX.ctx.state !== 'running') return;
    SFX.bus = bus;
    try { const file = fileFor('scrape:' + surface, 'scrape'); if (file) playFile(file, k, pos); else { hiss(0.38, 0.06 * k, 'bandpass', f * 1.3, f * 0.35); if (surface === 'metal') tone(900, 700, 0.35, 'sawtooth', 0.01 * k); } }
    finally { SFX.bus = null; }
  }

  gb.on('padpress', () => { if (!SFX.ctx || SFX.ctx.state !== 'running') audioUnlock(); });   // controller players start the sound too
  gb.phase('render', updateListener);
  gb.ui.button('bSound', SFX.on ? 'Sound: on' : 'Sound: off', toggleSound);
  gb.input.action('mute', { keys: ['KeyM'], players: 'one' });
  gb.phase('think', () => { if (gb.input.one.pressed('mute')) toggleSound(); });
  for (const [name, files] of Object.entries(gb.config.sounds || {})) loadSound(name, files);
  return { SFX, audioUnlock, sfx, tone, hiss, spatial, loadSound, footstep, landSound, impactSound, scrapeSound, surfaceAt, SURF_REGIONS, toggleSound,
    kit: { sound: (name, src, opts) => loadSound(name, src, opts), sfx: (name, k, pos) => sfx(name, k, pos), footstep, impact: (pos, speed, mass, material) => impactSound(pos, speed, mass, material),
      surfaceAt: (x, y, z) => surfaceAt(x, y, z),
      surface: (area, kind) => {   // a box (what kit.box returns), a solid, or a floor area { x0, z0, x1, z1 }
        const solid = area && (area.solid || ('x0' in area && 'y1' in area ? area : null));
        if (solid) solid.surface = kind; else if (area) SURF_REGIONS.push(Object.assign({}, area, { surface: kind }));
        return kind;
      },
      volume: (v) => { if (v !== undefined) { SFX.volume = v; if (SFX.master) SFX.master.gain.value = v; } return SFX.volume; } } };
});
