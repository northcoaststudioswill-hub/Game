// UNQUIET audio: the Static's songs through a reactive mix, and every sound effect, synthesised.
// The music runs through a low-pass filter and a gain that follow the game's mood each frame:
// open and full in a fight, muffled when the room is quiet, under water in menus,
// pinched when Ode is nearly gone, and slowed to a stop when Ode goes quiet.

export function createAudio(O) {
  let AC = null, master, sfxBus, musBus, filt, noiseBuf, ok = false;
  const tracks = {}; // key -> { el, src, g, ready, v }
  const st = { key: null, cut: 18000, vol: 1, rate: 1, heart: 0, stinger: 0, boss2: false, np: null };

  function ctx() {
    if (AC) return AC;
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.connect(AC.destination);
      const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
      sfxBus = AC.createGain(); sfxBus.connect(comp);
      filt = AC.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 18000; filt.Q.value = .6;
      musBus = AC.createGain(); filt.connect(musBus); musBus.connect(master);
      noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      ok = true; for (const k in tracks) route(tracks[k]);
    } catch (e) { AC = null; }
    return AC;
  }
  function route(t) { // send a song through the mix; if the browser refuses, fall back to the element's own volume
    if (!AC || t.src) return;
    try { t.src = AC.createMediaElementSource(t.el); t.g = AC.createGain(); t.g.gain.value = 0; t.src.connect(t.g).connect(filt); t.el.volume = 1; } catch (e) { t.src = null; }
  }
  const now = () => AC.currentTime;

  /* ---------- synth helpers ---------- */
  function tone(f, d, type = 'sine', v = .1, slide = 0, at = 0, dest) {
    if (!AC || O.sfx <= 0) return; const t = now() + at, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.01, d / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(dest || sfxBus); o.start(t); o.stop(t + d + .05);
  }
  function swell(f, d, type = 'sine', v = .1, at = 0) { // fades in, then cuts: a sound that arrives exactly when it ends
    if (!AC) return; const t = now() + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f * 1.03, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d); g.gain.linearRampToValueAtTime(0, t + d + .04); o.connect(g).connect(sfxBus); o.start(t); o.stop(t + d + .06);
  }
  function noise(d, v = .2, f0 = 1000, f1 = 0, q = 1, type = 'bandpass', at = 0, rise = 0) {
    if (!AC || O.sfx <= 0) return; const t = now() + at, s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(rise ? .0001 : v, t); if (rise) g.gain.exponentialRampToValueAtTime(v, t + d * rise); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(b).connect(g).connect(sfxBus); s.start(t, Math.random() * .5); s.stop(t + d + .05);
  }
  const bell = (f, v, d) => { for (const [m, a] of [[1, 1], [2, .5], [2.4, .35], [3, .25], [4.2, .15], [5.4, .08]]) tone(f * m, d * (1.2 - m * .12), 'sine', v * a); };

  /* ---------- the sound of everything ---------- */
  const sfx = {
    swing(n) { const big = n === 2; noise(big ? .2 : .12, big ? .22 : .16, big ? 500 : 900, big ? 1800 : 3200, 1.4); if (big) tone(90, .18, 'sine', .08, 40); },
    hit(big, crit) {
      tone(big ? 95 : 130, big ? .2 : .1, 'sine', big ? .4 : .28, -70); noise(.05, .22, 2500, 0, .8, 'highpass');
      if (big) { noise(.22, .18, 400, 120, .7, 'lowpass'); tone(55, .3, 'triangle', .2, -15); }
      if (crit) { tone(1760, .25, 'triangle', .08); tone(2637, .18, 'sine', .05, 0, .03); }
    },
    hurt() { tone(170, .22, 'square', .1, -90); noise(.16, .18, 600, 200, 1, 'lowpass'); noise(.07, .1, 6000, 0, 1, 'highpass', .02); },
    dash() { noise(.2, .2, 3200, 500, 1.2); tone(600, .12, 'sine', .04, -350); },
    flare() { for (const f of [220, 277, 330, 440]) tone(f, .55, 'sawtooth', .045, f * .5); noise(.45, .2, 300, 5000, .6, 'bandpass', 0, .15); tone(55, .5, 'sine', .3, -10); },
    slam() { tone(58, .45, 'sine', .45, -18); noise(.35, .26, 500, 90, .7, 'lowpass'); noise(.06, .15, 3000, 0, 1, 'highpass'); },
    toll(v = 1) { bell(146.8, .14 * v, 2.6); noise(.08, .08 * v, 1800, 0, 2); },
    tollWarn(d) { swell(146.8 * 2, d, 'sine', .035); noise(d, .04, 1500, 3000, 6, 'bandpass', 0, .95); },
    windup(kind, d) { // audio telegraphs: each one swells into the exact moment the blow lands
      if (kind === 'f') { swell(300, d, 'sine', .05); noise(d, .05, 800, 2400, 4, 'bandpass', 0, .9); }
      else if (kind === 'b') { swell(80, d, 'square', .045); swell(160, d, 'sine', .04); noise(.2, .05, 400, 0, 3, 'bandpass', .1); noise(.2, .05, 380, 0, 3, 'bandpass', .45); }
      else if (kind === 'v') { tone(1300, .07, 'sine', .05, 700); tone(1300, .07, 'sine', .05, 700, d * .6); }
      else if (kind === 'k') { for (const f of [196, 247, 294]) swell(f, d, 'sine', .04); swell(98, d, 'triangle', .05); }
    },
    land(kind) { if (kind === 'f') { tone(150, .08, 'square', .06, -60); } else if (kind === 'b') { tone(48, .5, 'sine', .5, -10); noise(.4, .3, 300, 60, .7, 'lowpass'); } },
    shot() { tone(700, .09, 'square', .03, -380); },
    ring() { tone(60, .6, 'sawtooth', .12, -20); for (const f of [392, 466]) tone(f, .5, 'sine', .04, -100); },
    hiss() { noise(.75, .2, 2600, 700, .7, 'bandpass', 0, .08); noise(.5, .1, 200, 0, 1, 'lowpass'); tone(70, .5, 'sine', .1, -10); },
    spark() { noise(.16, .14, 5000, 1500, 2, 'bandpass'); tone(1200, .12, 'square', .025, -800); },
    zap(v = 1) { noise(.07, .12 * v, 7000, 0, 1, 'highpass'); tone(2400 + Math.random() * 800, .05, 'square', .02 * v, -1500); tone(60, .08, 'sawtooth', .05 * v); },
    crash(v = 1) { noise(.5 * v + .1, .13 * v, 7000, 3500, .7, 'highpass'); noise(.25, .06 * v, 3200, 0, 3, 'bandpass'); for (const f of [523, 741, 1109]) tone(f * (1 + Math.random() * .02), .3 * v + .1, 'triangle', .012 * v); },
    layer(k) {
      if (k === 'echo') { for (const [f, at] of [[440, 0], [554, .08], [659, .16]]) { tone(f, .4, 'triangle', .05, 0, at); tone(f, .4, 'triangle', .03, 0, at + .16); } noise(.5, .06, 2000, 4000, 2, 'bandpass', 0, .3); }
      else if (k === 'slip') { noise(.35, .12, 1200, 300, 1.5, 'bandpass'); tone(300, .3, 'sine', .05, -200); }
      else if (k === 'shade') { tone(90, .5, 'sine', .3, -50); noise(.5, .12, 300, 80, 1, 'lowpass'); }
      else if (k === 'glaze') { noise(.06, .2, 7000, 0, 1, 'highpass'); for (let i = 0; i < 6; i++) tone(1800 + i * 330, .25, 'sine', .03, -400, i * .02); tone(60, .4, 'sawtooth', .08, -20); }
    },
    tape() { noise(.12, .1, 900, 0, 2, 'bandpass'); tone(80, .06, 'square', .05, 0, .02); noise(1.2, .03, 5000, 3000, .8, 'highpass', .1, .3); },
    drip() { tone(1800, .05, 'sine', .03, -900); },
    orb(i = 0) { tone(880 * Math.pow(1.06, i % 12), .07, 'triangle', .025); },
    pickup(k) { if (k === 'page') { noise(.25, .07, 4000, 2000, 2, 'bandpass'); tone(523, .3, 'sine', .05, 0, .05); tone(659, .4, 'sine', .045, 0, .15); } else if (k === 'scrap') { tone(330, .1, 'square', .04); tone(495, .12, 'square', .035, 0, .06); noise(.06, .1, 5000, 0, 1, 'highpass'); } else if (k === 'balm') { tone(587, .25, 'sine', .05); tone(784, .3, 'sine', .045, 0, .08); } },
    crack() { noise(.04, .25, 6000, 0, 1, 'highpass'); tone(1400, .06, 'square', .03, -700); },
    shatter() { noise(.05, .2, 7000, 0, 1, 'highpass'); noise(.05, .15, 5000, 0, 1, 'highpass', .04); for (let i = 0; i < 5; i++) tone(2200 + Math.random() * 2600, .2, 'sine', .035, 0, .02 + i * .03); tone(110, .2, 'sine', .12, -50); },
    spawn() { noise(.8, .1, 200, 1600, 1.5, 'bandpass', 0, .95); },
    step(soft) { noise(.045, soft ? .035 : .05, 380, 0, 1, 'lowpass'); },
    door() { tone(82, .3, 'sine', .3, -20); noise(.12, .12, 900, 0, 2, 'bandpass'); tone(523, .4, 'triangle', .05, 0, .1); tone(784, .5, 'triangle', .045, 0, .2); },
    reward(kind) {
      const seq = kind === 'tones' ? [523, 659, 784, 1047] : kind === 'mend' ? [392, 494, 587] : [587, 740, 880, 1175];
      seq.forEach((f, i) => tone(f, .35, 'triangle', .06, 0, i * .07)); if (kind === 'mend') tone(196, .8, 'sine', .08);
    },
    clear() { for (const [f, a] of [[392, 0], [494, .06], [587, .12], [784, .2]]) tone(f, .8, 'triangle', .055, 0, a); tone(98, .9, 'sine', .1); },
    heart() { tone(55, .12, 'sine', .3, -10); tone(52, .12, 'sine', .22, -10, .16); },
    ui(k) { if (k === 'move') tone(1250, .03, 'square', .018); else if (k === 'ok') { tone(660, .07, 'triangle', .06); tone(990, .1, 'triangle', .05, 0, .05); } else if (k === 'back') tone(520, .1, 'triangle', .05, -200); else if (k === 'buy') { tone(660, .12, 'triangle', .06); tone(880, .16, 'triangle', .05, 0, .07); } else if (k === 'no') tone(140, .14, 'square', .05, -30); },
    blip(p = 1) { tone(700 * p + Math.random() * 60, .03, 'square', .012); },
    pause(on) { tone(on ? 440 : 330, .12, 'sine', .07, on ? -200 : 200); },
    // Vell's one sound: a cracked, breathy human note under the last of the bronze, rising a little and breaking off
    vellVoice() { noise(.12, .12, 5000, 2500, 1.2, 'bandpass'); for (const [f, v] of [[147, .11], [294, .05], [640, .035], [1100, .02]]) tone(f, 1.1, 'sawtooth', v, f * .12, .12); noise(1.1, .035, 900, 1400, 3, 'bandpass', 0, .12); tone(1318, .25, 'sine', .03, -300); },
    bossFall() { bell(110, .2, 4); noise(1.5, .2, 3000, 200, .7, 'lowpass'); },
    gone() { swell(110, 1.2, 'sine', .08); tone(55, 2.5, 'sine', .2, -25, 1.2); }
  };

  /* ---------- the songs ---------- */
  // Orsolo's gate has no song yet: until it has its own instrumental, a low organ drone and a slow bell hold the room
  let drone = null;
  function droneOn(on) {
    if (on && !drone && AC) {
      const g = AC.createGain(); g.gain.value = 0; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 3; lp.connect(g); g.connect(filt);
      const os = [[73.42, 'sawtooth'], [73.9, 'sawtooth'], [110, 'triangle'], [146.83, 'sine'], [174.6, 'sine']].map(([f, ty]) => { const o = AC.createOscillator(); o.type = ty; o.frequency.value = f; o.connect(lp); o.start(); return o; });
      const lfo = AC.createOscillator(); lfo.frequency.value = .09; const lg = AC.createGain(); lg.gain.value = 260; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      g.gain.setTargetAtTime(.13, now(), 1.5); drone = { g, os: [...os, lfo], t: 1.5 };
    } else if (!on && drone) { const d = drone; drone = null; d.g.gain.setTargetAtTime(0, now(), .4); setTimeout(() => d.os.forEach(o => { try { o.stop(); } catch (e) { } }), 2500); }
  }
  const music = {
    load(songs) {
      for (const k in songs) {
        const el = new Audio(); el.loop = true; el.preload = k === 'camp' || k === 'run' ? 'auto' : 'metadata'; el.crossOrigin = 'anonymous'; el.volume = 0;
        const t = tracks[k] = { el, src: null, g: null, ready: false, failed: false, v: 0, song: songs[k], retry: 0 };
        el.addEventListener('canplay', () => { t.ready = true; }, { once: true }); el.addEventListener('error', () => { t.failed = true; }); el.src = songs[k].file; if (AC) route(t);
      }
    },
    // mood: { key, fight, menu, talk, low, dying, boss2 }
    update(dt, m) {
      if (!AC) return; if (AC.state === 'suspended') AC.resume().catch(() => { });
      // a song starts as soon as it is chosen; Safari only loads audio once play() is called, so never wait for 'ready'
      const key = m.key;
      const cur = key && tracks[key] && !tracks[key].failed ? key : null;
      droneOn(key === 'boss' && !cur); if (drone && (drone.t -= dt) <= 0) { drone.t = 6.4; bell(146.83, .05, 4); }
      if (cur !== st.key) {
        st.key = cur; const t = cur && tracks[cur];
        if (t && t.el.paused) { try { t.el.currentTime = t.song.start || 0; } catch (e) { } t.el.playbackRate = 1; t.retry = 0; }
        if (t) st.np = cur; st.boss2 = false;
      }
      // if the browser refused to start the song, keep asking (each click or key press also asks, inside the gesture)
      if (cur) { const t = tracks[cur]; if (t.el.paused) { t.retry -= dt; if (t.retry <= 0) { t.retry = .8; t.el.play().catch(() => { }); } } }
      // a big fight past half health: jump to the song's loudest section, once, under a filter sweep
      if (cur && m.boss2 && !st.boss2 && tracks[cur].song.peak) { st.boss2 = true; const t = tracks[cur]; t.el.currentTime = t.song.peak; filt.frequency.cancelScheduledValues(now()); filt.frequency.setValueAtTime(300, now()); st.cut = 300; }
      for (const k in tracks) {
        const t = tracks[k], goal = k === cur ? 1 : 0; t.v += Math.max(-dt * 1.1, Math.min(dt * .7, goal - t.v));
        if (t.g) t.g.gain.setTargetAtTime(t.v, now(), .05); else t.el.volume = Math.max(0, Math.min(1, t.v * O.mus * st.vol));
        if (k !== cur && t.v <= .001 && !t.el.paused) t.el.pause();
      }
      // the mix follows the moment
      const cut = m.dying ? 260 : m.menu ? 850 : m.low ? 2600 : m.fight === 0 ? 2400 : 18000;
      st.cut += (cut - st.cut) * Math.min(1, dt * (cut > st.cut ? 1.5 : 4));
      filt.frequency.setTargetAtTime(st.cut, now(), .03);
      st.stinger = Math.max(0, st.stinger - dt);
      const vol = (m.dying ? .6 : 1) * (m.talk ? .55 : 1) * (st.stinger > 0 ? .45 : 1) * (m.menu ? .8 : 1);
      st.vol += (vol - st.vol) * Math.min(1, dt * 4); musBus.gain.setTargetAtTime(O.mus * st.vol, now(), .04);
      const rate = m.dying ? .55 : 1; st.rate += (rate - st.rate) * Math.min(1, dt * (m.dying ? .9 : 6));
      if (cur) { const el = tracks[cur].el; el.preservesPitch = false; el.mozPreservesPitch = false; el.webkitPreservesPitch = false; if (Math.abs(el.playbackRate - st.rate) > .01) el.playbackRate = st.rate; }
      if (cur) { const t = tracks[cur]; if (t.song.loopEnd && t.el.currentTime > t.song.loopEnd) t.el.currentTime = t.song.loopTo || 0; }
      sfxBus.gain.setTargetAtTime(O.sfx, now(), .05);
      // a heartbeat when Ode is nearly gone
      if (m.low && !m.menu && !m.dying) { st.heart -= dt; if (st.heart <= 0) { st.heart = .85; sfx.heart(); } } else st.heart = 0;
    },
    stinger(d = .9) { st.stinger = d; },
    current() { return st.key; },
    status() { const t = st.key && tracks[st.key]; return `context ${AC ? AC.state : 'not started'}, ${t ? `${t.song.title} ${t.el.paused ? 'paused' : 'playing'} at ${t.el.currentTime.toFixed(0)}s, ready ${t.el.readyState}${t.src ? ', mixed' : ', direct'}` : 'no song'}`; },
    takeNowPlaying() { const k = st.np; st.np = null; return k; },
    // a song the player added from their own files (kept in this browser): play it from there
    setSrc(k, url) { const t = tracks[k]; if (!t) return; t.failed = false; t.ready = false; t.el.src = url; try { t.el.load(); } catch (e) { } if (st.key === k) st.key = null; },
    has(k) { return !!tracks[k]; },
    seekStart(k) { const t = tracks[k]; if (t) { t.el.currentTime = t.song.start || 0; } }
  };
  // call from inside a click or key press: wakes the audio context and lets every song element play later
  function unlock() {
    ctx(); if (!AC) return; if (AC.state !== 'running') AC.resume().catch(() => { });
    for (const k in tracks) {
      const t = tracks[k]; if (t.primed && k !== st.key) continue; if (!t.el.paused) continue;
      const p = t.el.play(); if (p && p.then) p.then(() => { t.primed = true; if (k !== st.key && t.v <= .001) t.el.pause(); }).catch(() => { });
    }
  }
  const blocked = () => !AC || AC.state !== 'running' || (st.key && tracks[st.key].el.paused);
  return { ctx, unlock, blocked, sfx, music, get ok() { return ok; }, tone, noise };
}
