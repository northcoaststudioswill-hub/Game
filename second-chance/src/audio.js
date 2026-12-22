'use strict';
/* SECOND CHANCE - audio: everything is synthesised, so the game stays one file.
   One mixer: effects, music and weather each on their own fader, all through a compressor, with a short room (a burst
   of dying noise) that everything sends a little into, so a punch in an alley sounds like it happened in an alley. */
(function () {
  const A = SC.audio = { on: true, ctx: null, combat: 0, inside: false, swell: 1, musN: 0 };
  let ctx, master, comp, sfx, mus, amb, revIn, noiseBuf, rainG, rainF, humG, next = 0, stepN = 0, seq = 0, evT = 12, pan = 0, vol = 1, room = 0.16;
  const R = (a, b) => a + Math.random() * (b - a);

  function impulse(c, secs, decay) {
    const n = Math.floor(c.sampleRate * secs), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay);
      // a few hard early echoes: brick on both sides, a wall at the end
      [0.023, 0.041, 0.067, 0.11].forEach((t, k) => { const j = Math.floor((t + ch * 0.004) * c.sampleRate); if (j < n) d[j] += (k % 2 ? -0.7 : 0.8) / (k + 1); }); }
    return b;
  }
  /* build the mixer on any context: the real one, or an offline one for the tests to listen with */
  function build(c) {
    ctx = A.ctx = c;
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -8; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = 0.012; comp.release.value = 0.22;   // a safety net for the loud moments, not a squash
    master = ctx.createGain(); master.gain.value = A.on ? 0.9 : 0; comp.connect(master); master.connect(ctx.destination);
    sfx = ctx.createGain(); sfx.gain.value = 1; sfx.connect(comp);
    mus = A.mus = ctx.createGain(); mus.gain.value = 0.62; mus.connect(comp);
    amb = ctx.createGain(); amb.gain.value = 1; amb.connect(comp);
    const rev = ctx.createConvolver(), revOut = ctx.createGain(); rev.buffer = impulse(ctx, 1.7, 2.8); revOut.gain.value = 0.55;
    revIn = ctx.createGain(); revIn.connect(rev); rev.connect(revOut); revOut.connect(comp);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // weather: rain as filtered hiss that never stops, and the low hum of a city behind it
    const rs = ctx.createBufferSource(); rs.buffer = noiseBuf; rs.loop = true; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 700;
    rainF = ctx.createBiquadFilter(); rainF.type = 'lowpass'; rainF.frequency.value = 6500; rainG = ctx.createGain(); rainG.gain.value = 0.0001;
    rs.connect(hp); hp.connect(rainF); rainF.connect(rainG); rainG.connect(amb); rs.start();
    humG = ctx.createGain(); humG.gain.value = 0.0001; humG.connect(amb);
    [55, 82.6, 110.4].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.value = i ? 0.3 : 0.6; o.connect(g); g.connect(humG); o.start(); });
    // music leaking out of a door: its own bus, muffled, panned toward where it comes from
    leakIn = ctx.createGain(); leakF = ctx.createBiquadFilter(); leakF.type = 'lowpass'; leakF.frequency.value = 620; leakF.Q.value = 0.7; leakG = ctx.createGain(); leakG.gain.value = 0.0001;
    leakIn.connect(leakF); leakF.connect(leakG); if (ctx.createStereoPanner) { leakP = ctx.createStereoPanner(); leakG.connect(leakP); leakP.connect(amb); } else { leakP = null; leakG.connect(amb); }
    // Sunday's wind, when the rain has stopped: low hiss that swells and drops
    const ws = ctx.createBufferSource(); ws.buffer = noiseBuf; ws.loop = true; windF = ctx.createBiquadFilter(); windF.type = 'bandpass'; windF.frequency.value = 420; windF.Q.value = 0.6;
    windG = ctx.createGain(); windG.gain.value = 0.0001; ws.connect(windF); windF.connect(windG); windG.connect(amb); ws.start();
    next = ctx.currentTime + 0.1; seq = 0; lastT = ctx.currentTime;
  }
  A.build = build;
  /* a context the browser has not let start yet (no click, tap or key so far: a pad's buttons do not count), or one put
     to sleep with a hidden tab, holds its clock still: every sound made meanwhile waits at the same instant, and they all
     go off together when it starts. So nothing is made until it runs. (The tests' offline contexts always run.) */
  const asleep = () => ctx.state !== 'running' && !(window.OfflineAudioContext && ctx instanceof OfflineAudioContext);
  let leakIn, leakF, leakG, leakP, windF, windG, lastT = 0, leak = null, leakK = 0, windT = 0;
  // the places music comes out of: set by each night's script for the area Dez is in. { x, y, z, kind: 'bar' | 'hymn' | 'radio', r, when }
  A.emit = [];
  A.unlock = function () {
    // 'interrupted' is iOS after a call or Siri: it wants the same resume from a tap, or the game stays silent
    if (ctx) { if (ctx.state !== 'running' && ctx.state !== 'closed' && ctx.resume) { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } return; }
    try { build(new (window.AudioContext || window.webkitAudioContext)()); } catch (e) { /* no sound on this device */ }
  };
  // a quick fade, not a cut: a cut mid-note is a click
  A.toggle = function () { A.on = !A.on; if (master) { const g = master.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(A.on ? 0.9 : 0, t + 0.05); } return A.on; };

  /* ---------- two instruments: a pitched tone and a burst of filtered noise ---------- */
  function out(g, o) {
    let n = g; const p = o.pan !== undefined ? o.pan : pan;
    if (p && ctx.createStereoPanner) { const sp = ctx.createStereoPanner(); sp.pan.value = SC.clamp(p, -1, 1); g.connect(sp); n = sp; }
    n.connect(o.out || sfx); const r = o.rev !== undefined ? o.rev : room; if (r > 0) { const s = ctx.createGain(); s.gain.value = r; n.connect(s); s.connect(revIn); }
  }
  function tone(f, dur, o) {
    o = o || {}; const t = (o.at || ctx.currentTime), os = ctx.createOscillator(), g = ctx.createGain(), k = (o.gain || 0.2) * (o.out ? 1 : vol);
    os.type = o.type || 'square'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
    if (o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vib; lg.gain.value = f * (o.vibAmt || 0.02); l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + dur + 0.02); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(k, t + (o.att || 0.005)); if (o.hold) g.gain.setValueAtTime(k, t + Math.min(dur * 0.9, o.hold)); g.gain.exponentialRampToValueAtTime(0.002, t + dur * 0.96); g.gain.linearRampToValueAtTime(0, t + dur);
    if (o.lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(o.lp, t); if (o.lpTo) fl.frequency.exponentialRampToValueAtTime(o.lpTo, t + dur); fl.Q.value = o.q || 0.8; os.connect(fl); fl.connect(g); } else os.connect(g);
    out(g, o); os.start(t); os.stop(t + dur + 0.02); if (o.out === mus) A.musN++; if (col) col.push({ s: os, g });
  }
  function noise(dur, o) {
    o = o || {}; const t = (o.at || ctx.currentTime), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), k = (o.gain || 0.3) * (o.out ? 1 : vol);
    s.buffer = noiseBuf; s.loop = true; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1200, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur); f.Q.value = o.q || 1;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(k, t + (o.att || 0.004)); g.gain.exponentialRampToValueAtTime(0.002, t + dur * 0.96); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f); f.connect(g); out(g, o); s.start(t, Math.random()); s.stop(t + dur + 0.02); if (o.out === mus) A.musN++; if (col) col.push({ s, g });
  }
  const now = () => ctx.currentTime;

  /* ---------- the effects ---------- */
  const S = {
    // her court: a gavel (one knock, or three), and the public benches stirring
    gavel: n => { for (let i = 0; i < (n || 1); i++) { const t = now() + i * 0.32; tone(196, 0.09, { type: 'triangle', to: 120, gain: 0.5, at: t, rev: 0.7 }); noise(0.05, { type: 'lowpass', f: 1500, to: 400, gain: 0.7, at: t, rev: 0.7 }); tone(392, 0.04, { type: 'sine', gain: 0.12, at: t }); } },
    gallery: () => { for (let k = 0; k < 7; k++) { const sv = pan; pan = R(0.15, 0.8); vol = R(0.35, 0.7); try { murmur('x'.repeat(Math.round(R(8, 26))), R(0.9, 1.8), 'g' + k); } catch (e) { /* */ } pan = sv; vol = 1; } noise(1.6, { type: 'lowpass', f: 500, gain: 0.05, att: 0.4, rev: 0.6 }); },
    scratch: () => { for (let k = 0; k < 3; k++) noise(R(0.03, 0.07), { f: R(5200, 7800), type: 'highpass', q: 0.7, gain: R(0.02, 0.035), at: now() + k * R(0.05, 0.11), rev: 0.05 }); },
    voice: () => murmur('They say Deacon Voss is dead. Somebody put him through a cold store floor.', 2.6, 'civ2'),
    whoosh: v => { noise(0.11, { type: 'lowpass', f: v ? 1400 : 2200, to: v ? 500 : 700, q: 0.6, gain: 0.2, att: 0.02, rev: 0.05 }); noise(0.07, { f: v ? 380 : 540, q: 2.6, gain: 0.08, at: now() + 0.05, rev: 0.05 }); },   // a coat flapping, not air
    // four kinds of blow, each with a slap, a thud and (for the big ones) a crack; never quite the same twice
    jab: () => { const d = R(0.92, 1.1); noise(0.05, { f: 2600 * d, to: 900, gain: 0.36 }); tone(200 * d, 0.08, { type: 'sine', to: 90, gain: 0.36 }); tone(1300, 0.012, { type: 'square', gain: 0.05 }); },
    cross: () => { const d = R(0.9, 1.08); noise(0.07, { f: 1900 * d, to: 600, gain: 0.46 }); tone(160 * d, 0.13, { type: 'sine', to: 60, gain: 0.5 }); noise(0.02, { f: 5200, type: 'highpass', gain: 0.12 }); },
    body: () => { const d = R(0.9, 1.1); noise(0.1, { f: 700 * d, to: 200, type: 'lowpass', gain: 0.55 }); tone(115 * d, 0.2, { type: 'sine', to: 45, gain: 0.62 }); noise(0.05, { f: 1500, to: 700, gain: 0.2 }); },
    kick: () => { const d = R(0.92, 1.06); noise(0.12, { f: 2600 * d, to: 500, gain: 0.55 }); tone(125 * d, 0.25, { type: 'sine', to: 40, gain: 0.72 }); noise(0.3, { f: 320, to: 80, type: 'lowpass', gain: 0.5 }); noise(0.03, { f: 5600, type: 'highpass', gain: 0.26 }); },
    hit: v => { noise(0.06, { type: 'highpass', f: R(1000, 1250), gain: 0.4 }); tone(v ? 84 : 132, v ? 0.18 : 0.1, { type: 'triangle', to: v ? 36 : 62, gain: v ? 0.55 : 0.38 }); if (v) { noise(0.18, { type: 'lowpass', f: 520, to: 140, gain: 0.42, at: now() + 0.01 }); tone(46, 0.25, { type: 'sine', gain: 0.3 }); } },   // wet leather, then the weight behind it
    hurt: () => { noise(0.12, { f: 640, to: 420, q: 3.2, gain: 0.34 }); tone(76, 0.24, { type: 'triangle', to: 38, gain: 0.46 }); tone(180, 0.16, { type: 'sawtooth', to: 120, gain: 0.08, lp: 700 }); S.grunt(1); },   // the wind knocked out of him
    // a man making an effort, a man being hit: breath through a throat, not a note
    effort: v => { const f = v ? 620 : 760; noise(0.09 + (v ? 0.05 : 0), { f, to: f * 0.7, q: 5, gain: 0.55, att: 0.012, rev: 0.05 }); noise(0.07, { f: f * 1.7, q: 7, gain: 0.3, att: 0.012, rev: 0.05 }); tone(v ? 118 : 138, 0.09, { type: 'sawtooth', to: 96, gain: 0.07, lp: 700, rev: 0.05 }); },
    grunt: v => { noise(0.16, { f: 520, to: 360, q: 4, gain: 0.6, att: 0.01 }); tone(v ? 128 : 150, 0.17, { type: 'sawtooth', to: 86, gain: 0.12, lp: 620 }); },
    // the Hollows: something breathing through a mask it did not choose
    moan: v => { const f = R(78, 98) * (v ? 0.8 : 1); tone(f, 0.75, { type: 'sawtooth', to: f * 0.72, gain: 0.13, lp: 480, q: 5, att: 0.14, vib: 5.5, vibAmt: 0.03, rev: 0.5 }); noise(0.6, { f: 380, to: 240, q: 6, gain: 0.3, att: 0.18, rev: 0.5 }); },
    hiss: () => noise(0.42, { f: 2600, to: 5200, q: 3.5, gain: 0.3, att: 0.2, rev: 0.3 }),
    dodge: () => { noise(0.14, { type: 'lowpass', f: 1800, to: 600, q: 0.5, gain: 0.2, att: 0.02 }); tone(1900, 0.05, { type: 'sine', to: 2300, gain: 0.035, at: now() + 0.11 }); noise(0.05, { f: 2600, q: 3, gain: 0.1, at: now() + 0.11 }); },   // cloth, and a shoe squeak on wet stone
    perfect: () => { tone(1568, 0.03, { type: 'square', gain: 0.06, lp: 3000 }); tone(392, 0.9, { type: 'sine', gain: 0.18, rev: 0.6, vib: 3, vibAmt: 0.004 }); tone(587, 0.9, { type: 'sine', gain: 0.1, rev: 0.6, at: now() + 0.02 }); noise(0.6, { type: 'lowpass', f: 900, to: 200, gain: 0.05, att: 0.2 }); },   // a clock's tick, and a bell under water
    land: () => { noise(0.05, { type: 'lowpass', f: 1100, to: 300, gain: 0.36 }); tone(88, 0.11, { type: 'triangle', to: 44, gain: 0.34 }); noise(0.08, { f: 3800, to: 2400, q: 0.8, gain: 0.06, at: now() + 0.02 }); },   // boots on wet stone, and the splash
    // feet: 'wet' street, 'wood' boards, 'metal' steps and containers, 'gravel' roofs, 'conc' warehouse floor
    step: s => { const a = stepN++ % 2, d = R(0.92, 1.08);
      if (s === 'wood') { tone((a ? 118 : 104) * d, 0.05, { type: 'triangle', to: 70, gain: 0.18, rev: 0.1 }); noise(0.025, { f: 1300 * d, q: 2.5, gain: 0.22 }); }
      else if (s === 'metal') { tone((a ? 812 : 744) * d, 0.12, { type: 'sine', gain: 0.06, rev: 0.35 }); tone(1210 * d, 0.05, { type: 'triangle', gain: 0.03 }); noise(0.02, { f: 3400, q: 3, gain: 0.18 }); }
      else if (s === 'gravel') { noise(0.06, { type: 'highpass', f: 2300 * d, q: 0.5, gain: 0.14 }); noise(0.04, { f: 1100, q: 1, gain: 0.14, at: now() + 0.015 }); }
      else if (s === 'marble') { tone((a ? 1650 : 1480) * d, 0.035, { type: 'triangle', gain: 0.05, rev: 0.5 }); noise(0.03, { f: (a ? 2600 : 2300) * d, q: 4, gain: 0.32, rev: 0.6 }); noise(0.05, { type: 'lowpass', f: 420 * d, gain: 0.16 }); }
      else if (s === 'conc') { noise(0.05, { f: (a ? 440 : 380) * d, q: 3, gain: 0.5, rev: 0.35 }); }
      else { noise(0.035, { type: 'lowpass', f: (a ? 900 : 780) * d, gain: 0.4 }); noise(0.08, { type: 'highpass', f: 4200 * d, gain: 0.07, att: 0.01 }); } },   // heel and sole, and the wet
    crate: () => { noise(0.16, { type: 'lowpass', f: 1200, to: 260, gain: 0.5 }); tone(140, 0.12, { type: 'triangle', to: 60, gain: 0.2 }); for (let i = 0; i < 3; i++) noise(0.03, { type: 'highpass', f: R(2600, 4200), gain: 0.1, at: now() + 0.03 + i * 0.06 }); },   // pine splitting
    pickup: () => { tone(1760, 0.05, { type: 'sine', gain: 0.1 }); tone(2637, 0.12, { type: 'sine', gain: 0.07, at: now() + 0.04 }); noise(0.04, { f: 5000, q: 4, gain: 0.05, at: now() + 0.02 }); },   // a coin into a pocket
    deny: () => { tone(180, 0.06, { type: 'triangle', to: 150, gain: 0.16 }); tone(150, 0.08, { type: 'triangle', to: 120, gain: 0.14, at: now() + 0.09 }); },   // two knocks on a shut door
    ui: () => { noise(0.018, { type: 'highpass', f: 2500, gain: 0.2, rev: 0 }); tone(260, 0.03, { type: 'triangle', gain: 0.08, rev: 0 }); },   // a typewriter key
    blip: () => tone(240 + Math.random() * 40, 0.03, { type: 'triangle', gain: 0.1, rev: 0 }),
    lock: () => { noise(0.012, { type: 'highpass', f: 3500, gain: 0.2, rev: 0 }); noise(0.015, { f: 1800, q: 6, gain: 0.14, at: now() + 0.05, rev: 0 }); },   // a revolver's cylinder
    alert: () => { tone(233, 0.3, { type: 'sawtooth', gain: 0.1, lp: 1200, lpTo: 500 }); tone(277, 0.3, { type: 'sawtooth', gain: 0.07, lp: 1200, lpTo: 500 }); S.hiss(); },   // a low brass stab
    leap: () => { noise(0.32, { type: 'lowpass', f: 400, to: 2600, q: 1.8, gain: 0.22, att: 0.06 }); tone(160, 0.3, { type: 'triangle', to: 320, gain: 0.05 }); },
    ember: () => { noise(0.8, { type: 'lowpass', f: 900, to: 140, q: 0.6, gain: 0.8 }); tone(52, 0.8, { type: 'triangle', to: 26, gain: 0.8 }); noise(0.6, { f: 1500, to: 500, q: 0.6, gain: 0.14, att: 0.05 }); for (let i = 0; i < 7; i++) noise(0.03, { type: 'highpass', f: R(3000, 6500), gain: 0.1, at: now() + 0.1 + i * 0.07 }); },   // a furnace door, and the crackle after
    shade: () => { noise(0.36, { type: 'lowpass', f: 3800, to: 300, q: 0.4, gain: 0.26, att: 0.2, rev: 0.6 }); tone(196, 0.36, { type: 'triangle', to: 98, gain: 0.12, rev: 0.6, vib: 6, vibAmt: 0.01 }); },   // a breath drawn in by the dark
    shadeHit: () => { noise(0.1, { type: 'highpass', f: 2800, gain: 0.42 }); tone(72, 0.26, { type: 'triangle', to: 34, gain: 0.55 }); tone(147, 0.18, { type: 'sine', to: 73, gain: 0.12 }); },
    chainThrow: () => { noise(0.18, { type: 'highpass', f: 1800, to: 4200, gain: 0.16, att: 0.04 }); for (let i = 0; i < 3; i++) tone(R(2600, 3400), 0.04, { type: 'triangle', gain: 0.05, at: now() + i * 0.04 }); },
    chain: () => { for (let i = 0; i < 5; i++) { tone(R(1900, 3600), 0.06, { type: 'triangle', gain: 0.07, at: now() + i * 0.045, rev: 0.25 }); noise(0.02, { type: 'highpass', f: 6000, gain: 0.06, at: now() + i * 0.045 }); } },
    chainYank: () => { for (let i = 0; i < 4; i++) tone(1800 + i * 260, 0.05, { type: 'triangle', gain: 0.07, at: now() + i * 0.03, rev: 0.25 }); tone(70, 0.32, { type: 'triangle', to: 34, gain: 0.55 }); noise(0.12, { type: 'lowpass', f: 600, to: 150, gain: 0.3 }); },
    finishWind: () => { tone(65, 0.55, { type: 'triangle', to: 260, gain: 0.2, att: 0.35 }); tone(130, 0.55, { type: 'sawtooth', to: 520, gain: 0.05, lp: 900, lpTo: 2400, att: 0.35 }); noise(0.55, { type: 'highpass', f: 800, to: 4000, gain: 0.08, att: 0.4 }); },
    finish: () => { noise(0.9, { type: 'lowpass', f: 1200, to: 90, q: 0.5, gain: 0.95 }); tone(44, 1.0, { type: 'triangle', to: 22, gain: 0.95 }); tone(311, 0.8, { type: 'sine', gain: 0.14, rev: 0.6 }); tone(466, 0.8, { type: 'sine', gain: 0.09, rev: 0.6, at: now() + 0.03 }); noise(0.03, { type: 'highpass', f: 5000, gain: 0.3 }); },
    revive: () => { tone(58, 0.14, { type: 'triangle', gain: 0.6 }); tone(52, 0.18, { type: 'triangle', gain: 0.5, at: now() + 0.22 }); noise(0.9, { type: 'lowpass', f: 300, to: 3200, q: 0.6, gain: 0.32, att: 0.5, at: now() + 0.3 }); tone(147, 1.0, { type: 'sine', to: 294, gain: 0.14, att: 0.4, at: now() + 0.3 }); },   // two heartbeats, then breath
    slam: () => { noise(0.45, { type: 'lowpass', f: 700, to: 110, q: 0.5, gain: 0.75 }); tone(48, 0.45, { type: 'triangle', to: 24, gain: 0.75 }); noise(0.06, { f: 1600, q: 1, gain: 0.16 }); },
    roar: () => { tone(68, 1.0, { type: 'sawtooth', to: 46, gain: 0.3, lp: 600, lpTo: 300, vib: 4, vibAmt: 0.06 }); tone(102, 0.9, { type: 'sawtooth', to: 70, gain: 0.14, lp: 500 }); noise(1.0, { type: 'lowpass', f: 700, to: 300, q: 0.6, gain: 0.26 }); },
    dazed: () => { tone(1480, 0.18, { type: 'sine', to: 1320, gain: 0.12 }); tone(1175, 0.22, { type: 'sine', to: 1047, gain: 0.1, at: now() + 0.14 }); tone(1480, 0.3, { type: 'sine', to: 1250, gain: 0.08, at: now() + 0.3 }); },
    thunder: () => { noise(2.6, { f: 220, to: 50, type: 'lowpass', gain: 0.6, att: 0.08, rev: 0.5 }); noise(0.35, { f: 1400, to: 300, q: 0.7, gain: 0.25 }); tone(55, 1.6, { type: 'sine', to: 30, gain: 0.35, att: 0.05 }); for (let i = 0; i < 3; i++) noise(0.5, { f: 180, to: 60, type: 'lowpass', gain: 0.25, at: now() + 0.9 + i * 0.5 }); },
    dissolve: () => { noise(0.6, { type: 'highpass', f: 1200, to: 5000, gain: 0.14, att: 0.1, rev: 0.5 }); S.moan(1); },
    door: () => { tone(310, 0.9, { type: 'sawtooth', to: 270, gain: 0.05, lp: 900, vib: 13, vibAmt: 0.05 }); noise(0.9, { f: 260, to: 180, q: 5, gain: 0.35, att: 0.06 }); tone(62, 0.18, { type: 'triangle', gain: 0.3, at: now() + 0.85 }); },   // a hinge, then the door home
    clue: () => { tone(392, 0.5, { type: 'sine', gain: 0.2, rev: 0.4 }); tone(622, 0.6, { type: 'sine', gain: 0.14, at: now() + 0.12, rev: 0.45 }); tone(932, 0.8, { type: 'triangle', gain: 0.06, at: now() + 0.24, rev: 0.5 }); },   // three soft piano notes, minor
    path: () => { tone(147, 1.3, { type: 'sawtooth', to: 220, gain: 0.16, att: 0.4, lp: 900, lpTo: 2600 }); tone(587, 1.1, { type: 'sine', gain: 0.16, at: now() + 0.45, rev: 0.6 }); tone(880, 1.0, { type: 'sine', gain: 0.08, at: now() + 0.6, rev: 0.6 }); noise(1.0, { type: 'lowpass', f: 200, to: 2400, gain: 0.18, att: 0.6 }); },
    page: () => { noise(0.1, { type: 'highpass', f: 1600, to: 3400, gain: 0.1, att: 0.03, rev: 0.05 }); noise(0.04, { type: 'lowpass', f: 900, gain: 0.06, at: now() + 0.07, rev: 0.05 }); },   // paper, turned
    static: () => { noise(0.22, { f: 2200, to: 1800, q: 0.7, gain: 0.11, rev: 0 }); tone(1100, 0.05, { type: 'square', gain: 0.035, rev: 0 }); },
    glass: () => { tone(2400, 0.25, { type: 'sine', gain: 0.08 }); tone(3100, 0.3, { type: 'sine', gain: 0.05, at: now() + 0.04 }); },
    fuse: () => noise(0.4, { f: 3000, to: 5000, q: 6, gain: 0.12 }),
    boom: () => { noise(1.1, { f: 600, to: 50, type: 'lowpass', gain: 1 }); tone(55, 0.9, { type: 'sine', to: 25, gain: 0.9 }); noise(0.3, { f: 2500, to: 600, gain: 0.4 }); for (let i = 0; i < 5; i++) noise(0.06, { f: R(800, 2600), q: 4, gain: 0.1, at: now() + 0.3 + i * 0.07 }); },
    splat: () => { noise(0.18, { f: 900, to: 200, q: 2, gain: 0.6 }); tone(90, 0.2, { type: 'sine', to: 40, gain: 0.6 }); },
    splash: () => { noise(0.35, { f: 2600, to: 400, q: 1.2, gain: 0.4 }); tone(800, 0.08, { type: 'triangle', to: 1600, gain: 0.1 }); },
    // an iron railing taking a man at the hip, and a man going into deep water
    rail: () => { tone(196, 0.5, { type: 'triangle', to: 180, gain: 0.16, rev: 0.4 }); tone(587, 0.35, { type: 'sine', gain: 0.08, rev: 0.4 }); noise(0.07, { f: 3200, q: 2.5, gain: 0.3 }); },
    plunge: () => { noise(0.9, { f: 1400, to: 160, type: 'lowpass', gain: 0.75, att: 0.01 }); tone(110, 0.5, { type: 'sine', to: 45, gain: 0.45 }); for (let i = 0; i < 5; i++) noise(0.12, { f: R(1800, 3600), q: 3, gain: 0.12, at: now() + 0.2 + i * 0.09 }); },
    coin: () => { tone(1320, 0.06, { type: 'square', gain: 0.07 }); tone(1760, 0.1, { type: 'square', gain: 0.07, at: now() + 0.05 }); },
    climb: () => { tone(R(520, 600), 0.07, { type: 'triangle', gain: 0.1, rev: 0.3 }); noise(0.03, { f: 2000, q: 2, gain: 0.24 }); },
    gunshot: () => { noise(0.3, { f: 3200, to: 300, gain: 1, rev: 0.6 }); tone(150, 0.22, { type: 'square', to: 45, gain: 0.5, lp: 1200 }); noise(0.03, { f: 6000, type: 'highpass', gain: 0.5 }); noise(0.8, { f: 500, to: 120, type: 'lowpass', gain: 0.3, att: 0.05, rev: 0.6 }); },
    echo: () => { tone(330, 1.6, { type: 'sine', to: 165, gain: 0.25, att: 0.4, rev: 0.6 }); tone(495, 1.6, { type: 'sine', to: 247, gain: 0.15, att: 0.6, rev: 0.6 }); noise(1.4, { f: 6000, to: 800, q: 4, gain: 0.08, att: 0.6 }); },
    ascend: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.9, { type: 'sine', gain: 0.16, att: 0.1, at: now() + i * 0.18, rev: 0.6 })); },
    // far-off things: the city getting on with its night
    siren: () => { for (let i = 0; i < 6; i++) tone(i % 2 ? 620 : 470, 0.5, { type: 'triangle', gain: 0.04, att: 0.1, hold: 0.4, at: now() + i * 0.5, lp: 900, rev: 0.8, pan: -0.6 + i * 0.1 }); },
    horn: () => { tone(98, 2.4, { type: 'sawtooth', gain: 0.03, att: 0.4, hold: 1.8, lp: 320, rev: 0.8, pan: 0.6 }); tone(147, 2.4, { type: 'sawtooth', gain: 0.012, att: 0.5, hold: 1.8, lp: 300, rev: 0.8, pan: 0.6 }); },
    train: () => { noise(4.5, { f: 110, to: 70, type: 'lowpass', gain: 0.35, att: 1.6, rev: 0.6, pan: -0.5 }); for (let i = 0; i < 10; i++) noise(0.05, { f: 700, q: 3, gain: 0.07, at: now() + 0.8 + i * 0.33, rev: 0.7, pan: -0.5 }); },
    drip: () => tone(R(1400, 2100), 0.05, { type: 'sine', to: 900, gain: 0.1, rev: 0.7, pan: R(-0.7, 0.7) }),
    // more of the city, by where you are: the el overhead, a dog two streets off, a bell, a car on a wet road
    eltrain: () => { const side = Math.random() < 0.5 ? -1 : 1; noise(6, { f: 150, to: 90, type: 'lowpass', gain: 0.32, att: 2.2, rev: 0.5, pan: 0 });
      for (let i = 0; i < 14; i++) { const at = now() + 1.2 + i * 0.3, p = side * (-0.8 + i * 0.12); noise(0.045, { f: R(700, 1000), q: 4, gain: 0.08, at, rev: 0.4, pan: p }); noise(0.04, { f: R(600, 900), q: 4, gain: 0.06, at: at + 0.09, rev: 0.4, pan: p }); }
      tone(R(2300, 2700), 1.4, { type: 'sine', gain: 0.008, att: 0.4, at: now() + 2.4, rev: 0.6, vib: 7, vibAmt: 0.004 }); },
    dog: () => { const p = R(-0.8, 0.8), n = 2 + Math.floor(R(0, 3)); for (let i = 0; i < n; i++) { const at = now() + i * R(0.32, 0.5); tone(R(430, 520), 0.13, { type: 'sawtooth', to: R(280, 340), gain: 0.03, lp: 1000, q: 2, rev: 0.85, at, pan: p }); noise(0.06, { f: 1100, q: 2, gain: 0.02, at, rev: 0.85, pan: p }); } },
    bell: () => { const p = R(-0.6, 0.6), f0 = R(185, 205); for (let i = 0; i < 3; i++) { const at = now() + i * 2.4; [1, 2.01, 2.76, 4.07].forEach((m, k) => tone(f0 * m, 3.6 - k * 0.6, { type: 'sine', gain: 0.03 / (k + 1), att: 0.004, at, rev: 0.9, pan: p })); } },
    car: () => { const d = Math.random() < 0.5 ? -1 : 1, wet = !(SC.gfx && SC.gfx.tod && (SC.gfx.tod.id === 'sunday' || SC.gfx.tod.id === 'monday'));
      [0, 1].forEach(h => { const at = now() + h * 1.3; noise(1.5, { f: h ? 2200 : 900, to: h ? 800 : 2200, q: 0.7, gain: wet ? 0.05 : 0.02, att: h ? 0.02 : 1.2, at, rev: 0.4, pan: d * (h ? 0.6 : -0.6) }); tone(h ? 64 : 72, 1.5, { type: 'sawtooth', to: h ? 52 : 64, gain: 0.02, att: h ? 0.02 : 1.2, at, lp: 260, rev: 0.4, pan: d * (h ? 0.6 : -0.6) }); }); },
    shout: () => { const p = R(-0.7, 0.7), b = R(150, 220); for (let i = 0; i < 4; i++) { const at = now() + i * R(0.14, 0.22); tone(b * R(0.95, 1.25), 0.16, { type: 'sawtooth', gain: 0.022, lp: 800, q: 3, rev: 0.9, at, pan: p }); }
      for (let i = 0; i < 5; i++) tone(b * 1.4 * (1 - i * 0.05), 0.09, { type: 'sawtooth', gain: 0.015, lp: 900, q: 3, rev: 0.9, at: now() + 1.0 + i * 0.12, pan: p }); },
    gust: () => noise(3.4, { f: 280, to: 640, q: 0.6, gain: 0.14, att: 1.4, rev: 0.3, pan: R(-0.5, 0.5) }),
    creak: () => tone(R(150, 240), 0.7, { type: 'sawtooth', to: R(110, 190), gain: 0.022, lp: 650, q: 7, att: 0.08, rev: 0.5, pan: R(-0.6, 0.6) }),
    cat: () => { tone(R(620, 760), 0.38, { type: 'sawtooth', to: R(420, 520), gain: 0.05, lp: 1600, q: 3, vib: 7, vibAmt: 0.02, att: 0.04, rev: 0.4, pan: pan }); },
    flap: () => { for (let i = 0; i < 12; i++) noise(0.05, { f: R(900, 1700), q: 1.2, gain: 0.09 * (1 - i / 14), at: now() + i * 0.045 + R(0, 0.02), rev: 0.2, pan: pan }); },
    cups: () => { [0, 0.13].forEach(d => tone(R(2500, 3300), 0.18, { type: 'sine', gain: 0.04, at: now() + d, rev: 0.3, pan: R(-0.5, 0.5) })); }
  };
  /* what the city sounds like from here: chosen by the place, the night, and whether there is a roof overhead */
  function cityPick(indoors, p) {
    const a = SC.world && SC.world.areaId, n = A.night ? A.night() : 'fri';
    if (n === 'mon' && Math.random() < 0.4) return null;   // the fog: the city holding its breath
    if (indoors) return a === 'house' ? 'creak' : a === 'diner' ? 'cups' : 'drip';
    const L = a === 'canal' ? ['eltrain', 'eltrain', 'dog', 'siren', n === 'sat' || n === 'sun' ? 'bell' : 'car']
      : a === 'market' ? ['eltrain', 'dog', 'shout', 'drip']
      : a === 'hill' ? ['gust', 'gust', 'bell', 'dog']
      : a === 'block' ? (p && p.x > 30 ? ['horn', 'horn', 'siren', 'car'] : ['car', 'siren', 'dog', 'shout', 'horn', 'train'])
      : ['siren', 'train', 'drip', 'horn'];
    return SC.pick(L);
  }
  A.cityPick = cityPick;
  /* play one. pos (a world position) puts it left or right of the camera and makes it quieter with distance */
  A.sfx = function (name, v, pos) {
    if (SC.input && SC.input.feel) SC.input.feel(name);
    if (name === 'clue') A.lift(0.75);
    if (!ctx || !A.on || !S[name] || asleep()) return;
    pan = 0; vol = 1;
    if (pos && SC.gfx && SC.gfx.camera) { const c = SC.gfx.camera, e = c.matrixWorld.elements, dx = pos.x - c.position.x, dy = pos.y - c.position.y, dz = pos.z - c.position.z, d = Math.hypot(dx, dy, dz);
      pan = SC.clamp((dx * e[0] + dy * e[1] + dz * e[2]) / Math.max(4, d) * 1.1, -0.9, 0.9); vol = SC.clamp(1.25 - d / 26, 0.18, 1); }
    try { S[name](v); } catch (e) { /* audio is never worth a crash */ }
    pan = 0; vol = 1;
  };
  A.names = () => Object.keys(S);
  /* a recorded line (see cine.js): straight to the effects bus, the music ducked under it while it plays */
  let vox = null;
  A.voice = function (buf) {
    if (!ctx || !A.on || !buf || asleep()) return 0; A.voiceStop();
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = 1; s.connect(g); g.connect(sfx); s.start();
    const t = ctx.currentTime; mus.gain.cancelScheduledValues(t); mus.gain.setTargetAtTime(0.3, t, 0.08); mus.gain.setTargetAtTime(0.62, t + buf.duration, 0.4);
    vox = s; s.onended = () => { if (vox === s) vox = null; }; return buf.duration;
  };
  A.voiceStop = function () { hush(); if (vox) { try { vox.stop(); } catch (e) { /* already stopped */ } vox = null; if (ctx) { mus.gain.cancelScheduledValues(ctx.currentTime); mus.gain.setTargetAtTime(0.62, ctx.currentTime, 0.3); } } };
  /* somebody talking, heard from a few steps off: not words, just a voice going up and down behind the caption.
     Every voice has its own pitch, from who it is. */
  const voiceHz = who => { if (who === 'dez') return 92; if (who === 'grey') return 84 + Math.random() * 6; let h = 7; for (const c of String(who || 'x')) h = (h * 31 + c.charCodeAt(0)) % 997; return 118 + (h % 90); };
  function murmur(text, secs, who) {
    const base = voiceHz(who), syl = SC.clamp(Math.round(text.length / 4.2), 2, 22), span = Math.max(0.6, secs * 0.82), t0 = ctx.currentTime + 0.04, step = span / syl;
    for (let i = 0; i < syl; i++) {
      if (Math.random() < 0.12 && i > 0) continue;   // a breath
      const t = t0 + i * step + R(0, step * 0.2), f = base * (1 + R(-0.1, 0.14) - (i === syl - 1 ? 0.12 : 0)), d = step * R(0.55, 0.9);
      tone(f, d, { type: 'sawtooth', gain: 0.05, att: 0.02, at: t, lp: R(700, 1300), lpTo: R(500, 900), q: 3.2, to: f * R(0.9, 1.05), rev: 0.12 });
      if (Math.random() < 0.3) noise(0.035, { f: R(2600, 4200), q: 1.4, gain: 0.018, at: t, rev: 0 });
    }
  }
  /* one voice speaking at a time: a murmur is scheduled whole, seconds ahead, so a new line (or a skipped scene) has
     to stop the rest of the last one, or tapping through a scene piles voices up and they talk on after it */
  let col = null; const talk = [];
  function hush() {
    if (ctx) { const t = ctx.currentTime; for (const v of talk) { try { const a = v.g.gain; if (a.cancelAndHoldAtTime) a.cancelAndHoldAtTime(t); else a.cancelScheduledValues(t); a.setTargetAtTime(0, t, 0.015); v.s.stop(t + 0.12); } catch (e) { /* already done */ } } }
    talk.length = 0;
  }
  A.hush = hush;
  A.murmur = function (text, secs, who, pos) {
    if (!ctx || !A.on || !text || asleep()) return; hush(); pan = 0; vol = 1;
    if (pos && SC.gfx && SC.gfx.camera) { const c = SC.gfx.camera, e = c.matrixWorld.elements, dx = pos.x - c.position.x, dy = (pos.y || 0) + 1.6 - c.position.y, dz = pos.z - c.position.z, d = Math.hypot(dx, dy, dz);
      pan = SC.clamp((dx * e[0] + dy * e[1] + dz * e[2]) / Math.max(4, d) * 1.1, -0.9, 0.9); vol = SC.clamp(1.2 - d / 22, 0.2, 1); }
    col = talk; try { murmur(text, secs || 2.5, who); } catch (e) { /* never worth a crash */ } col = null;
    pan = 0; vol = 1;
  };

  /* ---------- the score ----------
     D minor, four chords, two bars each. One clock; what plays on it depends on where Dez is and what is happening:
     a walking bass and brushes on the street, a kit and a riff in a fight, more of both for Voss, a pulse and nothing
     else when he is running for his life, a trio in the bar. */
  const hz = n => 440 * Math.pow(2, (n - 71) / 12);   // the score sits a tone below where the notes are written: C minor
  const CH = [[38, 41, 45, 48], [31, 34, 38, 41], [34, 38, 41, 45], [33, 37, 40, 43]];   // i, iv, VI, V7: Cm7, Fm7, Abmaj7, G7 as heard
  const WALK = [0, 2, 1, 3, 0, 1, 2, 3], RIFF = [62, 0, 65, 62, 0, 67, 65, 0, 62, 0, 60, 62, 0, 57, 0, 0], MOTIF = [74, 72, 69, 0, 65, 67, 69, 0];
  const JUKE = [67, 0, 64, 67, 69, 0, 67, 64, 62, 0, 60, 62, 64, 0, 0, 0, 67, 0, 64, 67, 72, 0, 71, 69, 67, 0, 64, 62, 60, 0, 0, 0];
  A.juke = function () { A.jukeAt = seq; A.jukeOn = 64; A.sfx('ui'); };
  const M = { out: null, rev: 0.22 };
  const kickD = (t, g) => { tone(96, 0.22, { type: 'triangle', to: 34, gain: g * 1.1, at: t, out: mus, rev: 0.05 }); noise(0.012, { type: 'lowpass', f: 2400, gain: g * 0.3, at: t, out: mus, rev: 0 }); };   // a felt beater
  const snare = (t, g) => { noise(0.2, { type: 'lowpass', f: 2600, to: 1200, gain: g * 0.9, att: 0.008, at: t, out: mus, rev: 0.3 }); tone(330, 0.04, { type: 'sine', gain: g * 0.35, at: t, out: mus, rev: 0.1 }); };   // a brushed snare and the rim
  const hat = (t, g, open) => noise(open ? 0.16 : 0.035, { f: 7800, type: 'highpass', q: 0.8, gain: g, at: t, out: mus, rev: 0.05 });
  const brush = (t, g) => noise(0.11, { f: 4200, q: 0.5, gain: g * 2.2, att: 0.03, at: t, out: mus, rev: 0.1 });
  const stab = (t, ch, dur, g, type) => ch.forEach((n, k) => { if (k) tone(hz(n + 24), dur, { type: type || 'triangle', gain: g, att: 0.02, at: t + k * 0.012, out: mus, rev: 0.35, lp: type === 'sawtooth' ? 1800 : 0 }); });
  /* the band on the street plays for a while after something happens (a chapter, a clue, a fight won, a new place)
     and then leaves the street to the rain and the night's own quiet voice */
  A.lift = function (v) { A.swell = Math.max(A.swell, v); };
  A.night = () => (SC.story && SC.story.night ? SC.story.night() : 'fri');
  let wasFight = false, lastArea = null;
  /* each place's own colour under the night's: the house's clock and a music box nobody wound; chimes on the Rise; a
     squeezebox somewhere in the market. Quiet: under the night, not over it */
  function placeVoice(a, i, bar, ch, t, stepT, q) {
    if (q < 0.05 || SC.state !== 'play') return;
    if (a === 'house') {
      if (i % 4 === 0) noise(0.02, { f: i % 8 ? 2600 : 3300, q: 12, gain: 0.05 * q, at: t, out: mus, rev: 0.5 });
      if (bar % 4 === 1 && i % 2 === 0 && i < 14) { const n = MOTIF[(i >> 1) % 8]; if (n) tone(hz(n + 12), stepT * 3, { type: 'sine', gain: 0.03 * q, att: 0.003, at: t, out: mus, rev: 0.8 }); }
    } else if (a === 'hill') {
      if (Math.random() < 0.06) tone(hz(ch[(i + bar) % 4] + 24 + (Math.random() < 0.5 ? 7 : 0)), stepT * 14, { type: 'sine', gain: 0.02 * q, att: 0.002, at: t, out: mus, rev: 0.9 });
    } else if (a === 'market' && SC.player && SC.player.pos.z > -58.4) {
      if (i === 0 && bar % 4 === 0) ch.forEach((n, k) => tone(hz(n + 12), stepT * 15, { type: 'sawtooth', gain: 0.012 * q, att: 0.6, at: t + k * 0.03, out: mus, lp: 900, vib: 5.5, vibAmt: 0.004, rev: 0.4 }));
    }
  }
  function nightVoice(night, i, bar, ch, t, stepT, q) {
    if (q < 0.05) return;
    if (night === 'fin') {
      // the last night: the whole theme at last, slow, on a piano in an empty room, over a low held note
      if (i === 0 && bar % 4 === 0) tone(hz(ch[0] - 12), stepT * 60, { type: 'sine', gain: 0.07 * q, att: 2.4, at: t, out: mus, rev: 0.5 });
      if (bar % 4 < 2 && i % 4 === 0) { const n = MOTIF[((bar % 4) * 4 + (i >> 2)) % 8]; if (n) tone(hz(n), stepT * 7, { type: 'triangle', gain: 0.05 * q, att: 0.005, at: t, out: mus, rev: 0.65, lp: 2200 }); }
      return;
    }
    if (night === 'mon') {
      // a clock somewhere, and two low notes a semitone apart that never settle: the account
      if (i % 8 === 0) noise(0.03, { f: i ? 1650 : 2150, q: 9, gain: 0.05 * q, at: t, out: mus, rev: 0.3 });
      if (i === 0 && bar % 4 === 0) { tone(hz(38), stepT * 44, { type: 'sine', gain: 0.08 * q, att: 2, at: t, out: mus, rev: 0.5 }); tone(hz(39), stepT * 40, { type: 'sine', gain: 0.045 * q, att: 2.6, at: t + stepT * 4, out: mus, rev: 0.5 }); }
    } else if (night === 'thu') {
      // the trial: a clock that will not stop, a low pulse like a held breath, and now and then two notes of the piano from Wednesday
      if (i % 4 === 0) noise(0.025, { f: i % 8 ? 1500 : 1900, q: 10, gain: 0.04 * q, at: t, out: mus, rev: 0.4 });
      if ((i === 0 || i === 6) && bar % 1 === 0) tone(hz(ch[0] - 24), stepT * 2.2, { type: 'sine', gain: (i ? 0.05 : 0.08) * q, att: 0.01, at: t, out: mus, rev: 0.2 });
      if (i === 8 && bar % 4 === 3) tone(hz(ch[2] + 12), stepT * 8, { type: 'triangle', gain: 0.035 * q, att: 0.006, at: t, out: mus, rev: 0.6, lp: 1600 });
    } else if (night === 'wed') {
      // the courthouse: a slow piano, two notes and a rest, like somebody reading the charges; a knock now and then
      if ((i === 0 || i === 3) && bar % 2 === 0) tone(hz(ch[i ? 2 : 1] + 12), stepT * 9, { type: 'triangle', gain: 0.04 * q, att: 0.006, at: t, out: mus, rev: 0.55, lp: 1800 });
      if (i === 0 && bar % 8 === 4) noise(0.05, { f: 420, q: 3, gain: 0.06 * q, at: t, out: mus, rev: 0.4 });
      if (i === 0 && bar % 4 === 0) tone(hz(ch[0] - 12), stepT * 36, { type: 'sine', gain: 0.06 * q, att: 1.8, at: t, out: mus, rev: 0.4 });
    } else if (night === 'sun') {
      // mist: a vibraphone, a note here and there, nothing under it
      if ((i === 0 || i === 6) && bar % 2 === 0) { const n = MOTIF[(bar + (i ? 3 : 0)) % 8]; if (n) { tone(hz(n), stepT * 10, { type: 'sine', gain: 0.045 * q, att: 0.005, at: t, out: mus, rev: 0.7 }); tone(hz(n + 12), stepT * 4, { type: 'sine', gain: 0.012 * q, att: 0.005, at: t, out: mus, rev: 0.7 }); } }
    } else if (night === 'sat') {
      // the chapel's chords, a long way off, on an organ with the stops pushed in
      if (i === 0 && bar % 2 === 0) ch.forEach((n, k) => { if (k) tone(hz(n + 12), stepT * 30, { type: 'triangle', gain: 0.018 * q, att: 1.4, at: t + k * 0.06, out: mus, rev: 0.6, lp: 1100 }); });
    } else {
      // Friday and Tuesday: rain nights. A low note under the rain, and now and then the trumpet's three notes
      if (i === 0 && bar % 4 === 0) tone(hz(ch[0] - 12), stepT * 40, { type: 'sine', gain: 0.075 * q, att: 1.6, at: t, out: mus, rev: 0.4 });
      if (night === 'tue' && i % 4 === 0 && bar % 4 === 2) tone(hz(ch[(i >> 2) % 4] + 12), stepT * 7, { type: 'triangle', gain: 0.045 * q, att: 0.008, at: t, out: mus, rev: 0.5 });
      if (bar % 16 === 14 && (i === 0 || i === 4 || i === 8)) { const n = MOTIF[i >> 2]; if (n) tone(hz(n - 12), stepT * 5, { type: 'square', gain: 0.032 * q, att: 0.04, at: t, out: mus, lp: 1200, vib: 5, vibAmt: 0.006, rev: 0.5 }); }
    }
  }
  A.mode = function () {
    const st = SC.story, en = st && st.enc;
    if (A.cineMode) return A.cineMode;
    if (SC.state !== 'play') return 'title';
    if (st && st.pro) return st.pro.step === 'shot' || st.pro.step === 'dead' ? 'still' : st.pro.step === 'page' || st.pro.step === 'up' ? 'street' : 'chase';
    if (en && (en.id === 'boss' || en.boss)) return 'boss';
    if (SC.combat && SC.combat.active) return 'fight';
    if (st && st.music) return st.music;
    if (A.inside || A.jukeOn > 0) return 'bar';
    return 'street';
  };
  A.tick = function () {
    if (!ctx || !A.on || asleep()) return;
    const mode = A.mode(), fight = mode === 'fight' || mode === 'boss', t0 = ctx.currentTime;
    A.combat = fight ? Math.min(1, A.combat + 0.06 * (1.2 - A.combat)) : Math.max(0, A.combat - 0.018);   // in fast, out slow
    if (wasFight && !fight) A.lift(0.85); wasFight = fight;   // a fight won: the band plays him out
    const area = SC.world && SC.world.areaId; if (area !== lastArea) { if (lastArea) A.lift(0.6); lastArea = area; }
    // weather and the city follow him indoors and out
    room = A.room || 0.16; const walled = A.inside || A.walls;
    const indoors = walled || (SC.world && SC.player && SC.world.underRoof(SC.player.pos.x, SC.player.pos.y + 0.5, SC.player.pos.z));
    const G = SC.gfx, dry = !!(G && G.tod && (G.tod.id === 'sunday' || G.tod.id === 'monday')), dtA = Math.min(0.1, Math.max(0, t0 - lastT)); lastT = t0;
    if (mode === 'street') A.swell = Math.max(0, A.swell - dtA / 32);
    const canopy = !walled && indoors;   // under an awning, an arch, a fire escape: the rain is on something just overhead
    rainG.gain.setTargetAtTime(dry ? 0.0001 : SC.state === 'play' ? (walled ? 0.012 : canopy ? 0.03 : 0.05) : 0.03, t0, 0.5); rainF.frequency.setTargetAtTime(walled ? 900 : canopy ? 2600 : 6500, t0, 0.5);
    // the rain landing on things: single drops near by, and a drum on whatever is overhead
    if (!dry && SC.state === 'play' && !walled) { const rate = canopy ? 26 : 9; let n = dtA * rate; while (n > 0) { if (Math.random() < n) noise(canopy ? R(0.03, 0.06) : 0.022, { f: canopy ? R(700, 1500) : R(2800, 6500), q: canopy ? 2.2 : 1.6, gain: canopy ? R(0.025, 0.05) : R(0.008, 0.02), pan: R(-0.8, 0.8), out: amb, rev: canopy ? 0.05 : 0.15 }); n -= 1; } }
    // no rain on Sunday: a wind instead, that comes and goes
    if ((windT -= dtA) < 0) { windT = R(2.5, 6); windG.gain.setTargetAtTime(dry && SC.state === 'play' ? R(0.006, 0.03) * (walled ? 0.3 : 1) : 0.0001, t0, 1.4); windF.frequency.setTargetAtTime(R(280, 620), t0, 2); }
    // music through a wall: the loudest door near Dez, while the score is only walking the street
    let best = null, bk = 0; if (SC.state === 'play' && SC.player && (mode === 'street' || mode === 'hymn')) { const p = SC.player.pos;
      for (const e of A.emit) { if (e.when && !e.when()) continue; const d = Math.hypot(p.x - e.x, (p.y - (e.y || 0)) * 0.6, p.z - e.z), k = Math.pow(SC.clamp(1 - d / (e.r || 14), 0, 1), 1.4); if (k > bk) { bk = k; best = e; } } }
    if (best && best.kind === 'hymn' && mode === 'hymn') bk = 0;   // already in the chapel: the real thing
    leak = bk > 0.01 ? best : leak; leakK = bk;
    leakG.gain.setTargetAtTime(Math.max(0.0001, bk * 0.45), t0, 0.35);
    if (best && leakP) { const c = G.camera, e = c.matrixWorld.elements, dx = best.x - c.position.x, dz = best.z - c.position.z, d = Math.hypot(dx, dz); leakP.pan.setTargetAtTime(SC.clamp((dx * e[0] + dz * e[2]) / Math.max(3, d), -0.85, 0.85), t0, 0.3); }
    leakF.frequency.setTargetAtTime(400 + bk * 700, t0, 0.4);
    humG.gain.setTargetAtTime(indoors ? 0.006 : 0.014, t0, 1);
    // a crowd: voices, never words, from all round, in the market under the arches and in a full Lethe
    const P = SC.player && SC.player.pos, crowd = SC.state === 'play' && !fight && P && ((area === 'market' && P.z > -58.4) || (A.inside && !(SC.flags && SC.flags.otis === 'taken')));
    if (crowd && (A.crowdT = (A.crowdT || 0) - dtA) < 0) { A.crowdT = R(0.9, 2.2); const sp = pan, sv = vol; pan = R(-0.85, 0.85); vol = R(0.2, 0.42); try { murmur('x'.repeat(Math.round(R(8, 26))), R(0.8, 1.8), 'c' + Math.floor(R(0, 9))); } catch (e) { /* */ } pan = sp; vol = sv; }
    // the city's next sound counts down by the clock, not by the frame: a 120 Hz screen heard twice as much of it
    if (SC.state === 'play' && !fight && (evT -= dtA) < 0) { evT = R(11, 26); const p = SC.player ? SC.player.pos : null;
      const k = cityPick(indoors, p); if (k && S[k]) S[k](); }
    const bpm = mode === 'boss' ? 114 : mode === 'fight' ? 108 : mode === 'chase' ? 140 : mode === 'bar' ? 76 : 86, stepT = 60 / bpm / 4;
    if (next < t0 - 0.3) next = t0 + 0.05;
    while (next < t0 + 0.16) {
      const i = seq % 16, bar = (seq >> 4), ch = CH[(bar >> 1) % 4], beat = i >> 2, sw = (i % 4 === 2 && !fight && mode !== 'chase') ? stepT * 0.34 : 0, t = next + sw;
      if (mode === 'hymn') {
        // through a wall: an organ that holds each chord a whole bar, and voices under it
        if (i === 0) ch.forEach((n, k) => { tone(hz(n + 12), stepT * 17, { type: 'triangle', gain: 0.045, att: 0.9, at: t + k * 0.05, out: mus, rev: 0.7, lp: 1400 }); if (k < 2) tone(hz(n), stepT * 17, { type: 'sine', gain: 0.06, att: 1.1, at: t, out: mus, rev: 0.6 }); });
        if (i === 0 && bar % 2 === 0) tone(hz(ch[1] + 24), stepT * 30, { type: 'sawtooth', gain: 0.018, att: 2.2, at: t, out: mus, rev: 0.8, lp: 900, vib: 4.5, vibAmt: 0.008 });
      } else if (mode === 'still' || mode === 'title') {
        // almost nothing: one low note and the rain
        if (i === 0 && bar % 2 === 0) tone(hz(26), stepT * 30, { type: 'sine', gain: 0.2, att: 1.2, at: t, out: mus, rev: 0.4 });
        if (mode === 'title' && i === 8 && bar % 4 === 1) MOTIF.slice(0, 3).forEach((n, k) => tone(hz(n - 12), stepT * 6, { type: 'triangle', gain: 0.05, att: 0.05, at: t + k * stepT * 4, out: mus, rev: 0.6 }));
      } else if (mode === 'chase') {
        // running: a heart, a pulse, a string that will not resolve
        if (i % 4 === 0) kickD(t, 0.5); if (i % 4 === 1) kickD(t, 0.22);
        if (i % 2 === 0) tone(hz(38), stepT * 1.6, { type: 'sawtooth', gain: 0.1, at: t, out: mus, lp: 500, rev: 0.1 });
        if (i === 0) tone(hz(62 + (bar % 4 === 3 ? 1 : 0)), stepT * 15, { type: 'sawtooth', gain: 0.035, att: 0.6, at: t, out: mus, lp: 1500, vib: 5, vibAmt: 0.004, rev: 0.5 });
        if (i % 4 === 2) hat(t, 0.03);
      } else if (mode === 'bar') {
        if (i % 4 === 0) tone(hz(ch[WALK[(bar * 4 + beat) % 8]] + (beat === 3 ? 1 : 0)), stepT * 3.6, { type: 'triangle', gain: 0.26, at: t, out: mus, rev: 0.12 });
        if (i % 4 === 0 || i % 4 === 2) brush(t, i % 8 === 4 ? 0.07 : 0.035);
        if ((i === 6 || i === 14) && bar % 2 === 0) stab(t, ch, stepT * 3, 0.04);
        if (A.jukeOn > 0 && i % 2 === 0) { A.jukeOn--; const n = JUKE[((seq - A.jukeAt) >> 1) % JUKE.length]; if (n) { tone(hz(n), stepT * 3.2, { type: 'square', gain: 0.05, at: t, out: mus, lp: 2200, rev: 0.3 }); if (i % 8 === 0) tone(hz(n - 12), stepT * 6, { type: 'sine', gain: 0.07, at: t, out: mus }); } }
      } else {
        const k = A.combat, night = A.night(), sv = SC.clamp(A.swell * 1.6, 0, 1), greys = k > 0.25 && SC.enemies && SC.enemies.some(e => e.kind === 'grey' && e.state !== 'dead');
        // the street under everything: a bass that walks, brushes, a chord now and then, a horn line every few bars;
        // but only for a while after something has happened. The rest of the time, the night's own voice and the rain
        if (k < 0.75) {
          const q = (1 - k) * sv;
          if (q > 0.02) {
            if (i % 4 === 0) tone(hz(ch[WALK[(bar * 4 + beat) % 8]] + (beat === 3 && bar % 2 ? 1 : 0)), stepT * 3.4, { type: 'triangle', gain: 0.3 * q, at: t, out: mus, rev: 0.1 });
            if ((i % 4 === 0 || i % 4 === 2) && night !== 'sun') brush(t, (i % 8 === 4 ? 0.06 : 0.028) * q);
            if (i === 10 && bar % 2 === 1) stab(t, ch, stepT * 5, 0.035 * q);
            if (bar % 8 >= 6 && i % 2 === 0) { const n = MOTIF[((bar % 2) * 8 + (i >> 1)) % 8]; if (n) tone(hz(n - 12), stepT * 2.6, { type: 'square', gain: 0.04 * q, att: 0.03, at: t, out: mus, lp: 1300, vib: 5, vibAmt: 0.006, rev: 0.4 }); }
          }
          nightVoice(night, i, bar, ch, t, stepT, (1 - k) * (1 - sv * 0.6));
          placeVoice(SC.world && SC.world.areaId, i, bar, ch, t, stepT, (1 - k) * (1 - sv * 0.5));
        }
        // the grey men's fights: a march under it, a snare that never stops, the two low notes of the account
        if (greys) {
          if (i % 2 === 1) snare(t, 0.05 * k);
          if (i === 0 || i === 8) tone(hz(38), stepT * 7, { type: 'sawtooth', gain: 0.1 * k, at: t, out: mus, lp: 420, rev: 0.1 });
          if (i === 4 || i === 12) tone(hz(39), stepT * 3, { type: 'sawtooth', gain: 0.07 * k, at: t, out: mus, lp: 420, rev: 0.1 });
        }
        // the fight on top: kit, a driven bass, brass stabs, the riff; all of it harder for Voss
        if (k > 0.25) {
          const boss = mode === 'boss';
          if (i === 0 || i === 6 || i === 10 || (boss && i === 13)) kickD(t, 0.55 * k);
          if (i === 4 || i === 12) snare(t, 0.3 * k);
          hat(t, (i % 2 ? 0.025 : 0.05) * k, i === 14 && bar % 2 === 1);
          if (i % 2 === 0) tone(hz(ch[0] + (i === 8 ? 12 : i === 14 ? 7 : 0)), stepT * 1.7, { type: 'sawtooth', gain: 0.17 * k, at: t, out: mus, lp: 700, rev: 0.05 });
          if (i === 0 || (boss && i === 8) || i === 11) stab(t, ch, stepT * 2.2, 0.03 * k, 'sawtooth');
          const n = RIFF[i]; if (n && bar % 4 < (boss ? 4 : 2)) tone(hz(n + (boss ? 12 : 0) + (boss && bar % 2 && i > 8 ? 1 : 0)), stepT * 1.5, { type: 'square', gain: 0.04 * k, at: t, out: mus, lp: 2400, rev: 0.25 });
          if (boss && bar % 4 === 3 && i >= 12) tone(90 - (i - 12) * 8, 0.14, { type: 'sine', to: 50, gain: 0.4 * k, at: t, out: mus });
        }
      }
      if (leak && leakK > 0.01) {
        const L = { out: leakIn, rev: 0 };
        if (leak.kind === 'bar') {
          if (i % 4 === 0) tone(hz(ch[WALK[(bar * 4 + beat) % 8]]), stepT * 3.6, Object.assign({ type: 'triangle', gain: 0.34, at: t }, L));
          if (i % 4 === 0 || i % 4 === 2) noise(0.11, Object.assign({ f: 2600, q: 0.5, gain: i % 8 === 4 ? 0.12 : 0.06, att: 0.03, at: t }, L));
          if ((i === 6 || i === 14) && bar % 2 === 0) ch.forEach((n, k) => { if (k) tone(hz(n + 24), stepT * 3, Object.assign({ type: 'triangle', gain: 0.06, att: 0.02, at: t + k * 0.012 }, L)); });
          if (i % 2 === 0) { const n = JUKE[(seq >> 1) % JUKE.length]; if (n && bar % 4 >= 2) tone(hz(n), stepT * 3, Object.assign({ type: 'square', gain: 0.06, at: t }, L)); }
        } else if (leak.kind === 'hymn') {
          if (i === 0) ch.forEach((n, k) => tone(hz(n + 12), stepT * 17, Object.assign({ type: 'triangle', gain: 0.08, att: 0.9, at: t + k * 0.05 }, L)));
          if (i === 0 && bar % 2 === 0) tone(hz(ch[1] + 24), stepT * 30, Object.assign({ type: 'sawtooth', gain: 0.035, att: 2.2, at: t, vib: 4.5, vibAmt: 0.008 }, L));
        } else if (leak.kind === 'piano') {
          // somebody upstairs at a piano, slowly, the same few chords, as if waiting for someone
          if (i === 0 && bar % 2 === 0) ch.forEach((n, k) => tone(hz(n + 12), stepT * 14, Object.assign({ type: 'triangle', gain: 0.07, att: 0.01, at: t + k * stepT * 1.1 }, L)));
          if ((i === 8 || i === 12) && bar % 4 === 1) { const n = MOTIF[(bar + (i >> 2)) % 8]; if (n) tone(hz(n), stepT * 7, Object.assign({ type: 'triangle', gain: 0.06, att: 0.01, at: t }, L)); }
        } else if (leak.kind === 'radio') {
          // a crooner on a cheap set: the tune thin and boxy, the band a rumour under it
          if (i % 4 === 0 && bar % 2 === 0) { const n = MOTIF[((bar >> 1) * 4 + beat) % 8]; if (n) tone(hz(n), stepT * 3.8, Object.assign({ type: 'square', gain: 0.05, att: 0.04, at: t, lp: 1600, q: 4, vib: 5.5, vibAmt: 0.01 }, L)); }
          if (i % 8 === 0) tone(hz(ch[0] + 12), stepT * 7, Object.assign({ type: 'triangle', gain: 0.08, at: t, lp: 900 }, L));
          if (i % 4 === 2) noise(0.05, Object.assign({ f: 3000, q: 0.8, gain: 0.02, at: t }, L));
        }
      }
      seq++; next += stepT;
    }
  };
  /* short pieces of music for moments: a clue falling into place, a chapter turning, a death, a second chance */
  A.sting = function (kind) {
    if (kind !== 'death' && kind !== 'dead') A.lift(1);
    if (!ctx || !A.on || asleep()) return; const t = ctx.currentTime, n = (m, at, dur, g, type) => tone(hz(m), dur, { type: type || 'triangle', gain: g || 0.09, att: 0.03, at: t + at, out: mus, rev: 0.5 });
    if (kind === 'chapter') { n(50, 0, 1.6, 0.12, 'sawtooth'); n(57, 0.1, 1.5); n(62, 0.2, 1.4); n(65, 0.55, 1.2); n(69, 0.75, 1.4); }
    else if (kind === 'death') { n(62, 0, 0.6); n(61, 0.35, 0.6); n(58, 0.7, 0.7); n(50, 1.1, 2.2, 0.12); n(38, 1.1, 2.4, 0.16, 'sine'); }
    else if (kind === 'dead') { [0, 0.5, 1.0].forEach((d, k) => n(57 - k * 2, d, 0.9, 0.08)); n(26, 1.5, 3, 0.2, 'sine'); }
    else if (kind === 'deduce') { n(69, 0, 0.18); n(65, 0.09, 0.18); n(72, 0.27, 0.3); n(77, 0.5, 1.1, 0.1, 'sine'); }   // down a step, then up and held
    else if (kind === 'win') { [[50, 0], [62, 0.05], [65, 0.3], [69, 0.42], [72, 0.75], [77, 0.9]].forEach((m, k) => n(m[0], m[1], 2.4 - k * 0.25, 0.08, k > 3 ? 'sine' : 'triangle')); }
  };
})();
