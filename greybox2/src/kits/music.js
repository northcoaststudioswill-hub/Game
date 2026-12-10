/* MUSIC: background music written as text and played by oscillators (no audio files), area ambience, and music that
   changes in a fight. The music engine comes from the North Coast Kit's music.js (the Sprouts TV 2 cutscene composer).

   A theme: { bpm, sw (swing, in 16ths), ch: [[rootMidi, minor?], ...] one per bar, lead: ['e5:4 g5:4 c6:6 -:2', ...] one
   per bar ("note:length in 16ths", "-" rests), lv: lead wave (triangle | square | sine | sawtooth), and parts to switch
   on: arp, pad, drone, bell, skank, reggae, bounce, march, tuba, stomp, drop, beat, stac }. One bar is 16 steps.
   Built in: lantern, mystery, town, calm, cave, battle, victory.

   Game file:
     "music": { "play": "town", "fight": "battle", "volume": 0.5, "themes": { "mine": { ... } },
                "areas": [ { "area": [x0, z0, x1, z1], "theme": "cave" } ],
                "ambience": [ { "kind": "wind" | "city" | "cave" | "water" | "birds" | "fire", "area": [x0, z0, x1, z1], "volume": 1 } ] }
   With no "music" section nothing plays. Areas change the theme when player one walks in; "fight" takes over while an
   enemy is chasing or attacking and fades back after. Quiet with the sound off. A trigger can do { "music": "victory" }.
   kit.playMusic(name | theme), kit.stopMusic(), kit.musicTheme(name, theme), kit.musicState(). */
GB.module('music', { needs: ['sound', 'hero'], uses: ['enemies', 'missions'] }, (gb, me) => {
  const SFX = gb.sound.SFX, CFG = gb.config.music || null;
  const S = me.settings({ musicVolume: { value: CFG && CFG.volume !== undefined ? CFG.volume : 0.5, min: 0, max: 1, step: 0.05, label: 'Music volume' },
    ambienceVolume: { value: 0.6, min: 0, max: 1, step: 0.05, label: 'Ambience volume' } });
  // ---- the engine (from the North Coast Kit)
  const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function noteToMidi(n) { const m = /^([a-g])(#?)(\d)$/.exec(n); return m ? [0, 2, 4, 5, 7, 9, 11]['cdefgab'.indexOf(m[1])] + (m[2] ? 1 : 0) + 12 * (+m[3] + 1) : -1; }
  function parseLead(str) { const out = []; let at = 0; for (const tk of str.trim().split(/\s+/)) { const q = tk.split(':'); if (q[0] !== '-') out.push([at, noteToMidi(q[0]), +q[1]]); at += +q[1]; } return out; }
  function tone(ctx, dest, type, f, t, d, vol, o) {
    o = o || {};
    const os = ctx.createOscillator(), ga = ctx.createGain(), a = o.a || 0.012, rl = o.r || 0.08;
    os.type = type; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d);
    if (o.vib) { const lf = ctx.createOscillator(), lg = ctx.createGain(); lf.frequency.value = o.vib; lg.gain.value = f * 0.006; lf.connect(lg); lg.connect(os.frequency); lf.start(t); lf.stop(t + d + rl + 0.02); }
    ga.gain.setValueAtTime(0, t); ga.gain.linearRampToValueAtTime(vol, t + a);
    if (o.dec) ga.gain.exponentialRampToValueAtTime(Math.max(0.0006, vol * o.dec), t + d); else ga.gain.setValueAtTime(vol, t + Math.max(a, d - 0.01));
    ga.gain.linearRampToValueAtTime(0, t + d + rl);
    os.connect(ga); ga.connect(dest); os.start(t); os.stop(t + d + rl + 0.02);
  }
  function hit(ctx, dest, t, d, vol, type, fq) {
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), ga = ctx.createGain();
    q.buffer = SFX.noise; f.type = type; f.frequency.value = fq;
    ga.gain.setValueAtTime(vol, t); ga.gain.exponentialRampToValueAtTime(0.0008, t + d);
    q.connect(f); f.connect(ga); ga.connect(dest); q.start(t, (t * 7.13) % 0.2, d + 0.02);
  }
  function scheduleBar(ctx, dest, T, bar, t) {
    const sd = 60 / T.bpm / 4, at = (s) => t + (s + (s % 2 ? T.sw || 0 : 0)) * sd, c = T.ch[bar % T.ch.length], R = c[0], third = c[1] ? 3 : 4, tri = [0, third, 7];
    const H = midiToHz, P = (...a) => tone(ctx, dest, ...a);
    if (T.lead) for (const q of parseLead(T.lead[bar % T.lead.length])) { const s = q[0], m = q[1], l = q[2], d = (T.stac ? Math.min(l, 1.4) : l - 0.25) * sd; P(T.lv || 'triangle', H(m), at(s), d, T.lv === 'square' || T.lv === 'sawtooth' ? 0.05 : T.lv === 'sine' ? 0.11 : 0.1, { vib: l >= 6 && !T.bell ? 5 : 0, dec: T.bell ? 0.12 : T.stac ? 0.4 : 0.7, r: T.bell ? 0.5 : 0.08 }); }
    if (T.pad) for (const k of tri) P('sine', H(R + 12 + k), t, sd * 15.5, 0.028, { a: 0.25, r: 0.3 });
    if (T.arp) for (let s = 0; s < 16; s += 2) P('triangle', H(R + 12 + [0, 7, 12 + third, 7, 12, 7, 12 + third, 7][s >> 1]), at(s), sd * 1.7, 0.04, { dec: 0.25 });
    if (T.drone) { P('sine', H(R), t, sd * 16, 0.1, { a: 0.6, r: 0.5 }); P('sine', H(R + 7) * 1.003, t, sd * 16, 0.05, { a: 0.8, r: 0.5 }); }
    if (T.bell) for (const s of [4, 12]) P('sine', H(R + 36 + tri[(bar + (s >> 3)) % 3]), at(s), sd * 3.5, 0.03, { dec: 0.05, r: 0.4 });
    if (T.skank) for (const s of [2, 6, 10, 14]) for (const k of tri) P('square', H(R + 12 + k), at(s), sd * 0.8, 0.016, { dec: 0.3, r: 0.03 });
    if (T.reggae) for (const q of [[0, 0, 3], [6, 0, 2], [8, -5, 3], [12, -2, 2], [14, 0, 1.6]]) P('triangle', H(R - 12 + q[1]), at(q[0]), sd * q[2], 0.2, { dec: 0.6 });
    if (T.bounce) for (const q of [[0, 0], [4, -5], [8, 0], [12, -5]]) P('triangle', H(R - 12 + q[1]), at(q[0]), sd * 2.4, 0.17, { dec: 0.4 });
    if (T.march) for (const q of [[0, 0, 6], [8, 0, 3], [12, -5, 3]]) P('triangle', H(R - 12 + q[1]), at(q[0]), sd * q[2], 0.17, { dec: 0.6 });
    if (T.tuba) for (const q of [[0, 0, 4], [6, 0, 1.6], [8, 7, 4]]) P('square', H(R - 12 + q[1]), at(q[0]), sd * q[2], 0.05, { dec: 0.5, a: 0.03 });
    if (T.stomp) for (const s of [0, 8]) P('sine', 95, at(s), 0.22, 0.3, { to: 38, dec: 0.05, a: 0.004 });
    if (T.drop) { P('sine', 110, at(8), 0.16, 0.3, { to: 44, dec: 0.05, a: 0.004 }); hit(ctx, dest, at(8), 0.09, 0.06, 'bandpass', 1700); for (const s of [2, 6, 10, 14]) hit(ctx, dest, at(s), 0.035, 0.03, 'highpass', 7000); }
    if (T.beat) { for (const s of [0, 8]) P('sine', 120, at(s), 0.14, 0.26, { to: 46, dec: 0.05, a: 0.004 }); for (const s of [4, 12]) hit(ctx, dest, at(s), 0.1, 0.07, 'bandpass', 1900); for (let s = 0; s < 16; s += 2) hit(ctx, dest, at(s), 0.03, 0.022, 'highpass', 7500); }
    return t + 16 * sd;
  }
  const THEMES = {
    lantern: { bpm: 80, sw: 0, ch: [[48, 0], [45, 1], [41, 0], [43, 0], [48, 0], [45, 1], [41, 0], [43, 0]], lead: ['e5:4 g5:4 c6:6 -:2', 'a5:4 e5:4 c5:6 -:2', 'f5:4 a5:4 c6:4 a5:4', 'g5:6 d5:2 g5:8', 'e5:4 g5:4 c6:4 e6:4', 'd6:2 c6:2 a5:4 e5:6 -:2', 'f5:4 a5:4 c6:4 a5:4', 'g5:4 b5:4 d6:6 -:2'], lv: 'triangle', arp: 1, pad: 1 },
    mystery: { bpm: 60, sw: 0, ch: [[45, 1], [45, 1], [41, 0], [41, 0], [38, 1], [38, 1], [40, 0], [40, 0]], lead: ['a4:8 e5:8', 'c5:6 b4:2 a4:8', 'f4:8 c5:8', 'a4:6 g4:2 f4:8', 'd5:8 a4:8', 'f5:6 e5:2 d5:8', 'e5:8 b4:8', 'g#4:8 e4:8'], lv: 'sine', drone: 1, bell: 1 },
    town: { bpm: 104, sw: 0.25, ch: [[48, 0], [43, 0], [45, 1], [41, 0]], lead: ['c5:2 e5:2 g5:4 e5:2 c5:2 d5:4', 'b4:2 d5:2 g5:4 f5:2 e5:2 d5:4', 'a4:2 c5:2 e5:4 c5:2 a4:2 b4:4', 'c5:4 a4:2 f4:2 g4:8'], lv: 'square', bounce: 1, stac: 1 },
    calm: { bpm: 70, sw: 0, ch: [[48, 0], [53, 0], [45, 1], [43, 0]], lead: ['g5:8 e5:8', 'f5:8 a5:8', 'e5:8 c5:8', 'd5:12 -:4'], lv: 'sine', pad: 1, bell: 1 },
    cave: { bpm: 54, sw: 0, ch: [[40, 1], [40, 1], [41, 0], [38, 1]], lead: ['-:8 e5:8', '-:4 g5:4 f#5:8', '-:8 c5:8', '-:4 d5:4 b4:8'], lv: 'sine', drone: 1, bell: 1 },
    battle: { bpm: 144, sw: 0, ch: [[45, 1], [45, 1], [41, 0], [43, 0]], lead: ['a4:2 a4:2 c5:2 a4:2 e5:4 d5:4', 'c5:2 b4:2 a4:2 b4:2 c5:4 e5:4', 'f5:2 e5:2 d5:2 c5:2 a4:4 c5:4', 'b4:2 c5:2 d5:2 e5:2 g#4:8'], lv: 'sawtooth', beat: 1, stac: 1, tuba: 1 },
    victory: { bpm: 120, sw: 0, ch: [[48, 0], [53, 0], [55, 0], [48, 0]], lead: ['c5:2 e5:2 g5:2 c6:6 -:4', 'a5:2 c6:2 a5:2 f5:6 -:4', 'b5:2 d6:2 b5:2 g5:6 -:4', 'c6:12 -:4'], lv: 'triangle', march: 1, pad: 1 }
  };
  Object.assign(THEMES, (CFG && CFG.themes) || {});
  // ---- the player: one theme at a time, crossfading
  const M = { name: null, theme: null, bar: 0, next: 0, g: null, want: null, fight: false, calmT: 0, area: null, amb: [] };
  const ready = () => SFX.ctx && SFX.ctx.state === 'running' && SFX.on;
  function start(name) {
    M.want = name;
    if (!ready() || M.name === name) return;
    stop(true);
    const T = typeof name === 'string' ? THEMES[name] : name; if (!T) return;
    const ctx = SFX.ctx; M.g = ctx.createGain(); M.g.gain.setValueAtTime(0, ctx.currentTime); M.g.gain.linearRampToValueAtTime(S.musicVolume * 0.6, ctx.currentTime + 1.2); M.g.connect(SFX.master);
    M.theme = T; M.name = typeof name === 'string' ? name : 'custom'; M.bar = 0; M.next = ctx.currentTime + 0.1;
    gb.emit('music', M.name);
  }
  function stop(keepWant) {
    if (M.g) { const g = M.g, ctx = SFX.ctx; g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, 0.35); setTimeout(() => { try { g.disconnect(); } catch (err) { /* gone */ } }, 3000); }
    M.g = null; M.theme = null; M.name = null; if (!keepWant) M.want = null;
  }
  // ---- ambience: filtered noise beds and little events, louder inside their area
  const AMB = { wind: { type: 'lowpass', fq: 420, vol: 0.06, wobble: 0.35 }, water: { type: 'lowpass', fq: 1300, vol: 0.05, wobble: 0.15 }, city: { type: 'bandpass', fq: 700, vol: 0.035, wobble: 0.1 },
    cave: { type: 'lowpass', fq: 220, vol: 0.05, wobble: 0.05 }, fire: { type: 'bandpass', fq: 2400, vol: 0.025, wobble: 0.6 }, birds: { type: 'highpass', fq: 6000, vol: 0.004, wobble: 0.2 } };
  function ambBed(spec) {
    const A = AMB[spec.kind] || AMB.wind, ctx = SFX.ctx, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = SFX.noise; src.loop = true; f.type = A.type; f.frequency.value = A.fq; g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(SFX.master); src.start();
    return { spec, A, f, g, src, level: 0, t: Math.random() * 10, nextEvent: 1 + Math.random() * 3 };
  }
  const inArea = (a, x, z) => !a || (x > a[0] && x < a[2] && z > a[1] && z < a[3]);
  const edge = (a, x, z) => (!a ? 1 : Math.max(0, Math.min(1, 1 - Math.max(a[0] - x, x - a[2], a[1] - z, z - a[3], 0) / 8)));
  gb.phase('ui', (dt) => {
    if (!CFG && !M.want && !M.amb.length) return;
    const h = gb.hero.hero; if (!h || !h.state) return;
    const x = h.state.pos.x, z = h.state.pos.z;
    // what should play: a fight, an area, the game's theme
    const E = gb.enemies;
    const hot = E && E.ENEMIES.some((c) => !c.off && c.enemy && !c.enemy.dead && /chase|attack|alert/.test(c.enemy.mode) && c.state.pos.distanceTo(h.state.pos) < 25);
    if (hot) { M.fight = true; M.calmT = 0; } else if (M.fight && (M.calmT += dt) > 4) M.fight = false;
    const area = CFG && (CFG.areas || []).find((q) => inArea(q.area, x, z));
    M.area = area ? area.theme : null;
    const want = M.forced || (M.fight && CFG && CFG.fight) || M.area || (CFG && CFG.play) || null;
    if (want !== M.want || (want && !M.name && ready())) { if (want) start(want); else stop(); }
    if (!SFX.on && M.g) stop(true);
    if (M.g) M.g.gain.value = Math.min(M.g.gain.value, S.musicVolume * 0.6 + 0.001);
    if (M.theme && ready()) { let n = 0; const ctx = SFX.ctx; while (M.next < ctx.currentTime + 0.4 && n++ < 3) { if (M.next < ctx.currentTime - 0.05) M.next = ctx.currentTime + 0.05; M.next = scheduleBar(ctx, M.g, M.theme, M.bar++, M.next); } }
    // ambience
    if (CFG && CFG.ambience && ready() && !M.amb.length) M.amb = CFG.ambience.map(ambBed);
    for (const b of M.amb) {
      b.t += dt;
      const want2 = SFX.on ? edge(b.spec.area, x, z) * (b.spec.volume || 1) * S.ambienceVolume : 0;
      b.level += (want2 - b.level) * Math.min(1, dt * 1.5);
      b.g.gain.value = b.level * b.A.vol * (1 + b.A.wobble * Math.sin(b.t * 0.7) * Math.sin(b.t * 0.23));
      if (b.level > 0.05 && (b.nextEvent -= dt) <= 0) {   // the little sounds: a bird, a drip, a horn, a crackle
        const ctx = SFX.ctx, t = ctx.currentTime, k = b.spec.kind, v = b.level * S.ambienceVolume;
        if (k === 'birds') { const f0 = 2600 + Math.random() * 1600; for (let i = 0; i < 2 + (Math.random() * 3 | 0); i++) tone(ctx, SFX.master, 'sine', f0, t + i * 0.12, 0.08, 0.03 * v, { to: f0 * 1.3 }); b.nextEvent = 1.5 + Math.random() * 4; }
        else if (k === 'cave') { tone(ctx, SFX.master, 'sine', 900 + Math.random() * 700, t, 0.05, 0.04 * v, { to: 400, dec: 0.1, r: 0.6 }); b.nextEvent = 1 + Math.random() * 3; }
        else if (k === 'city') { if (Math.random() < 0.4) tone(ctx, SFX.master, 'square', 330 + Math.random() * 80, t, 0.25, 0.012 * v, { dec: 0.6 }); b.nextEvent = 3 + Math.random() * 6; }
        else if (k === 'fire') { hit(ctx, SFX.master, t, 0.04, 0.05 * v, 'highpass', 3000); b.nextEvent = 0.1 + Math.random() * 0.5; }
        else b.nextEvent = 5;
      }
    }
  });
  if (gb.missions) gb.missions.action('music', (a) => { M.forced = a.music === 'stop' ? null : a.music; if (a.music === 'stop') stop(); });
  return { THEMES, M, scheduleBar, parseLead,
    kit: {
      playMusic: (name) => { M.forced = name; start(name); return !!(typeof name === 'string' ? THEMES[name] : name); }, stopMusic: () => { M.forced = null; stop(); },
      musicTheme: (name, theme) => { if (theme) THEMES[name] = theme; return THEMES[name]; }, musicThemes: () => Object.keys(THEMES),
      musicState: () => ({ playing: M.name, want: typeof M.want === 'string' ? M.want : M.want ? 'custom' : null, fight: M.fight, area: M.area, ambience: M.amb.map((b) => ({ kind: b.spec.kind, level: Math.round(b.level * 100) / 100 })), audio: SFX.ctx ? SFX.ctx.state : 'none' })
    } };
});
