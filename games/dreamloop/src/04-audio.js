
  /* ================================================================ AUDIO
     Every sound is made in the browser (Web Audio), like the engine's own sound, so the game ships no audio files.

     - beds: a place's ambience, made of layers (wind, hum, waves, crickets, cicadas, traffic, crowd, drone, choir,
       fountain, gulls, rain, room, static). A new place crossfades its bed in.
     - music: sparse and generative. The dreamer's motif is made from the world seed and follows them through every
       dream; each place plays it on its own instrument, at its own pace. Music slows with instability, changes
       instrument, is cut off, falls silent, or comes out of an object (a radio, a phone, a music box) instead.
     - voices: syllables through vowel formants: distant conversations, muffled talk through walls, announcements.
     - familiar sounds, slightly wrong: a doorbell, a phone, a school chime, a level crossing, an ice-cream van,
       a mall chime, a train horn, a dog.
     Sounds placed in the world are panned and quietened by distance from the camera. */
  DL.module('audio', (dl) => {
    const A = { ctx: null, on: true, volume: 0.8, rate: 1, layers: [], loops: [], timers: [], muffle: 0 };
    let master, comp, lowpass, verb, verbIn, busAmb, busMusic, busFx, noiseBuf, pinkBuf;
    function unlock() {
      if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {}); return true; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try { A.ctx = new AC(); } catch (err) { return false; }
      const c = A.ctx;
      master = c.createGain(); master.gain.value = A.volume;
      lowpass = c.createBiquadFilter(); lowpass.type = 'lowpass'; lowpass.frequency.value = 18000; lowpass.Q.value = 0.4;
      comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
      master.connect(lowpass); lowpass.connect(comp); comp.connect(c.destination);
      // A long, soft reverb: everything in a dream is a little far away.
      verb = c.createConvolver(); const len = c.sampleRate * 3.2, ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      verb.buffer = ir; verbIn = c.createGain(); verbIn.gain.value = 0.32; verbIn.connect(verb); verb.connect(master);
      busAmb = bus(0.7, 0.15); busMusic = bus(0.55, 0.45); busFx = bus(0.9, 0.3);
      noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      pinkBuf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate); { const d = pinkBuf.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2) * 0.9; } }
      return true;
    }
    function bus(g, send) { const b = A.ctx.createGain(); b.gain.value = g; b.connect(master); const s = A.ctx.createGain(); s.gain.value = send; b.connect(s); s.connect(verbIn); return b; }
    const now = () => A.ctx.currentTime;
    const ok = () => !!A.ctx && A.on;

    // ---- small building blocks
    function env(g, t0, a, peak, d, sustain, r, end) {   // attack / decay / release on a gain param
      g.setValueAtTime(0.0001, t0); g.linearRampToValueAtTime(peak, t0 + a);
      if (d) g.exponentialRampToValueAtTime(Math.max(0.0001, peak * sustain), t0 + a + d);
      if (end) { g.setValueAtTime(Math.max(0.0001, peak * (d ? sustain : 1)), end); g.exponentialRampToValueAtTime(0.0001, end + r); }
    }
    function noiseSrc(pink) { const s = A.ctx.createBufferSource(); s.buffer = pink ? pinkBuf : noiseBuf; s.loop = true; s.loopStart = Math.random(); return s; }
    // A positional output: gain and pan follow a world position relative to the camera every frame.
    function placeAt(pos, out, range) {
      const g = A.ctx.createGain(), p = A.ctx.createStereoPanner ? A.ctx.createStereoPanner() : null;
      g.connect(p || out); if (p) p.connect(out);
      const rec = { g, p, pos: pos ? pos.clone ? pos.clone() : new T.Vector3(pos[0], pos[1], pos[2]) : null, range: range || 30, input: g, dead: false };
      if (rec.pos) { A.loops.push(rec); spatial(rec); }
      return rec;
    }
    const camRight = new T.Vector3(), toS = new T.Vector3();
    function spatial(rec) {
      const cam = dl.core.camera;
      toS.subVectors(rec.pos, cam.position);
      const d = toS.length();
      const k = clamp(1 - d / rec.range, 0, 1);
      rec.g.gain.setTargetAtTime(k * k * (rec.level === undefined ? 1 : rec.level), now(), 0.08);
      if (rec.p) { camRight.set(1, 0, 0).applyQuaternion(cam.quaternion); rec.p.pan.setTargetAtTime(clamp(toS.normalize().dot(camRight), -0.9, 0.9), now(), 0.08); }
    }

    // ---- voices (synth instruments)
    const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const INST = {
      musicbox(t, f, d, g, out) { tone(t, f, 'sine', 0.002, 1.6, g, out); tone(t, f * 4.01, 'sine', 0.002, 0.4, g * 0.25, out); },
      epiano(t, f, d, g, out) { const c = A.ctx, o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), a = c.createGain();
        m.frequency.value = f * 1.0; mg.gain.setValueAtTime(f * 1.4, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 1.2); m.connect(mg); mg.connect(o.frequency);
        o.frequency.value = f; env(a.gain, t, 0.005, g, 2.2, 0.01); o.connect(a); a.connect(out); o.start(t); m.start(t); o.stop(t + 2.4); m.stop(t + 2.4); },
      flute(t, f, d, g, out) { const c = A.ctx, o = c.createOscillator(), a = c.createGain(), v = c.createOscillator(), vg = c.createGain();
        o.type = 'triangle'; o.frequency.value = f; v.frequency.value = 5.2; vg.gain.value = f * 0.008; v.connect(vg); vg.connect(o.frequency);
        env(a.gain, t, 0.09, g * 0.8, 0, 1, 0.25, t + d); o.connect(a); a.connect(out); o.start(t); v.start(t); o.stop(t + d + 0.4); v.stop(t + d + 0.4); },
      organ(t, f, d, g, out) { const c = A.ctx, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; lp.connect(out);
        for (const [m, k] of [[1, 1], [2, 0.5], [3, 0.25]]) tone(t, f * m, 'square', 0.03, d, g * k * 0.25, lp, d); },
      strings(t, f, d, g, out) { const c = A.ctx, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.connect(out);
        for (const det of [-6, 0, 7]) { const o = c.createOscillator(), a = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; env(a.gain, t, 0.5, g * 0.22, 0, 1, 0.9, t + d); o.connect(a); a.connect(lp); o.start(t); o.stop(t + d + 1.2); } },
      marimba(t, f, d, g, out) { tone(t, f, 'sine', 0.002, 0.5, g, out); tone(t, f * 3.9, 'sine', 0.001, 0.08, g * 0.3, out); },
      bell(t, f, d, g, out) { for (const [m, k, dd] of [[1, 1, 3], [2.76, 0.4, 1.6], [5.4, 0.25, 0.8], [0.5, 0.3, 3.5]]) tone(t, f * m, 'sine', 0.002, dd, g * k * 0.6, out); },
      toy(t, f, d, g, out) { tone(t, f, 'square', 0.002, 0.3, g * 0.3, out); tone(t, f * 2, 'sine', 0.002, 0.6, g * 0.3, out); },
      choir(t, f, d, g, out) { voiceTone(t, f, d, g, out, ['a', 'o', 'u'][Math.floor(Math.random() * 3)]); },
      square(t, f, d, g, out) { tone(t, f, 'square', 0.004, d, g * 0.22, out, d); }
    };
    function tone(t, f, type, a, decay, g, out, hold) {
      const c = A.ctx, o = c.createOscillator(), e = c.createGain();
      o.type = type; o.frequency.value = f;
      if (hold) env(e.gain, t, a, g, 0, 1, 0.12, t + hold); else env(e.gain, t, a, g, decay, 0.001);
      o.connect(e); e.connect(out); o.start(t); o.stop(t + (hold || 0) + decay + 0.3);
      return o;
    }
    const VOWELS = { a: [800, 1150], e: [400, 1600], i: [300, 2300], o: [450, 800], u: [325, 700] };
    function voiceTone(t, f, d, g, out, vowel) {
      const c = A.ctx, o = c.createOscillator(), e = c.createGain(), F = VOWELS[vowel] || VOWELS.a;
      o.type = 'sawtooth'; o.frequency.value = f;
      const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 4.6; vg.gain.value = f * 0.01; v.connect(vg); vg.connect(o.frequency);
      env(e.gain, t, 0.35, g * 0.5, 0, 1, 0.7, t + d);
      for (const fr of F) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = 9; o.connect(b); b.connect(e); }
      e.connect(out); o.start(t); v.start(t); o.stop(t + d + 1); v.stop(t + d + 1);
    }

    // ---- familiar sounds, slightly wrong
    const SFX = {
      doorbell(t, out, k) { INST.bell(t, NOTE(76), 1, 0.5 * k, out); INST.bell(t + 0.55, NOTE(72), 1, 0.5 * k, out); },
      phone(t, out, k) { for (let i = 0; i < 2; i++) { const c = A.ctx, o1 = c.createOscillator(), o2 = c.createOscillator(), e = c.createGain(), am = c.createOscillator(), ag = c.createGain();
        o1.frequency.value = 440; o2.frequency.value = 482; am.frequency.value = 20; ag.gain.value = 0.5; am.connect(ag); ag.connect(e.gain);
        env(e.gain, t + i * 0.55, 0.01, 0.12 * k, 0, 1, 0.05, t + i * 0.55 + 0.42); o1.connect(e); o2.connect(e); e.connect(out);
        for (const o of [o1, o2, am]) { o.start(t + i * 0.55); o.stop(t + i * 0.55 + 0.6); } } },
      chime(t, out, k) { [64, 60, 62, 55, 55, 62, 64, 60].forEach((n, i) => INST.bell(t + i * 0.62 * A.rate, NOTE(n), 1, 0.35 * k, out)); },
      crossing(t, out, k) { for (let i = 0; i < 6; i++) { tone(t + i * 0.42, 740, 'square', 0.002, 0.35, 0.08 * k, out); tone(t + i * 0.42, 1110, 'sine', 0.002, 0.3, 0.06 * k, out); } },
      icecream(t, out, k) { [72, 74, 76, 72, 76, 77, 79, 0, 79, 77, 76, 74, 72].forEach((n, i) => { if (n) INST.toy(t + i * 0.24 * A.rate, NOTE(n) * (1 + Math.sin(i) * 0.012), 0.2, 0.5 * k, out); }); },
      mallchime(t, out, k) { [79, 76, 72].forEach((n, i) => INST.bell(t + i * 0.45, NOTE(n), 1, 0.4 * k, out)); },
      horn(t, out, k) { for (const n of [58, 62]) tone(t, NOTE(n), 'sawtooth', 0.1, 0, 0.07 * k, out, 1.6); },
      bark(t, out, k) { for (let i = 0; i < 2; i++) burst(t + i * 0.28, 0.12, 700, 4, 0.5 * k, out, 900); },
      knock(t, out, k) { for (let i = 0; i < 3; i++) burst(t + i * 0.2, 0.06, 220, 2, 0.7 * k, out); },
      thud(t, out, k) { tone(t, 70, 'sine', 0.002, 0.4, 0.6 * k, out); burst(t, 0.08, 300, 1, 0.3 * k, out); },
      creak(t, out, k) { const c = A.ctx, o = c.createOscillator(), e = c.createGain(), b = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(140, t + 0.6);
        b.type = 'bandpass'; b.frequency.value = 900; b.Q.value = 6; env(e.gain, t, 0.05, 0.25 * k, 0, 1, 0.2, t + 0.6); o.connect(b); b.connect(e); e.connect(out); o.start(t); o.stop(t + 1); },
      whoosh(t, out, k) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), e = c.createGain(); b.type = 'bandpass'; b.Q.value = 1.4; b.frequency.setValueAtTime(300, t); b.frequency.exponentialRampToValueAtTime(3000, t + 0.9); b.frequency.exponentialRampToValueAtTime(200, t + 1.8);
        env(e.gain, t, 0.6, 0.45 * k, 0, 1, 0.9, t + 0.9); s.connect(b); b.connect(e); e.connect(out); s.start(t); s.stop(t + 2); },
      swell(t, out, k) { for (const n of [48, 55, 60, 64, 71]) { const c = A.ctx, o = c.createOscillator(), e = c.createGain(); o.type = 'sine'; o.frequency.value = NOTE(n); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.06 * k, t + 1.6); e.gain.exponentialRampToValueAtTime(0.0001, t + 1.9); o.connect(e); e.connect(out); o.start(t); o.stop(t + 2); } },
      tapestop(t, out, k) { const c = A.ctx, o = c.createOscillator(), e = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.4); env(e.gain, t, 0.01, 0.2 * k, 0, 1, 0.3, t + 1.3); o.connect(e); e.connect(out); o.start(t); o.stop(t + 1.8); },
      heartbeat(t, out, k) { for (let i = 0; i < 2; i++) tone(t + i * 0.22, 52, 'sine', 0.005, 0.25, 0.5 * k, out); },
      blip(t, out, k) { tone(t, 1320, 'sine', 0.002, 0.15, 0.12 * k, out); },
      touch(t, out, k) { INST.bell(t, NOTE(84 + Math.floor(Math.random() * 3) * 2), 1, 0.12 * k, out); },
      splash(t, out, k) { burst(t, 0.35, 1800, 0.6, 0.35 * k, out); },
      static(t, out, k) { burst(t, 0.6, 3000, 0.3, 0.18 * k, out); },
      choir(t, out, k) { const r = Math.floor(Math.random() * 3); for (const n of [[57, 60, 64], [55, 59, 62], [53, 57, 60]][r]) voiceTone(t, NOTE(n + 12), 3.2, 0.45 * k, out, ['o', 'a', 'u'][r]); },
      chimeUp(t, out, k) { [72, 76, 79, 84].forEach((n, i) => INST.bell(t + i * 0.12, NOTE(n), 1, 0.25 * k, out)); },
      hum(t, out, k) { tone(t, 55, 'sine', 0.8, 0, 0.25 * k, out, 2.5); tone(t, 82.5, 'sine', 0.8, 0, 0.12 * k, out, 2.5); }
    };
    function burst(t, d, f, q, g, out, f2) {
      const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), e = c.createGain();
      b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q;
      env(e.gain, t, 0.005, g, d, 0.01); s.connect(b); b.connect(e); e.connect(out); s.start(t); s.stop(t + d + 0.1);
    }
    // play('doorbell', { at: [x, y, z] | Vector3, k, range, delay })
    function play(name, o) {
      if (!ok() || !SFX[name]) return;
      o = o || {};
      let out = busFx;
      if (o.at) { const r = placeAt(o.at, busFx, o.range || 40); out = r.input; setTimeout(() => { r.dead = true; }, 9000); }
      if (o.muffled) { const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(out); out = lp; }
      SFX[name](now() + (o.delay || 0), out, o.k === undefined ? 1 : o.k);
    }

    // ---- talk: a run of syllables with a pitch contour, through vowel formants
    function speak(o) {
      if (!ok()) return 0;
      o = o || {};
      const c = A.ctx, r = rngOf('speak', o.seed === undefined ? Math.random() : o.seed);
      let out = busFx;
      if (o.at) { const rec = placeAt(o.at, busFx, o.range || 22); out = rec.input; setTimeout(() => { rec.dead = true; }, (o.dur || 3) * 1000 + 3000); }
      if (o.muffled || o.radio) { const lp = c.createBiquadFilter(); lp.type = o.radio ? 'bandpass' : 'lowpass'; lp.frequency.value = o.radio ? 1400 : 650; lp.Q.value = o.radio ? 1.2 : 0.5; lp.connect(out); out = lp; }
      const base = o.pitch || r.range(105, 230), dur = o.dur || r.range(1.6, 3.6), rate = (o.rate || 1) * A.rate;
      let t = now() + (o.delay || 0) + 0.05, end = t + dur;
      while (t < end) {
        const sd = r.range(0.07, 0.19) / rate, vow = r.pick(Object.keys(VOWELS)), F = VOWELS[vow];
        const osc = c.createOscillator(), e = c.createGain();
        osc.type = 'sawtooth';
        const f0 = base * (1 + Math.sin((t - end + dur) * 2.3) * 0.12 + r.range(-0.06, 0.06));
        osc.frequency.setValueAtTime(f0, t); osc.frequency.linearRampToValueAtTime(f0 * r.range(0.9, 1.08), t + sd);
        env(e.gain, t, 0.015, (o.k || 0.5) * 0.16, 0, 1, 0.04, t + sd);
        for (const fr of F) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr * r.range(0.9, 1.1) * (o.child ? 1.25 : 1); b.Q.value = 7; osc.connect(b); b.connect(e); }
        e.connect(out); osc.start(t); osc.stop(t + sd + 0.1);
        t += sd + (r.chance(0.18) ? r.range(0.12, 0.4) / rate : 0.01);
      }
      return dur;
    }

    // ---- ambience beds: layers that loop until the place changes
    const LAYER = {
      wind(o) { const c = A.ctx, s = noiseSrc(true), b = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        b.type = 'bandpass'; b.frequency.value = o.f || 400; b.Q.value = 0.8; l.frequency.value = 0.07; lg.gain.value = (o.f || 400) * 0.6; l.connect(lg); lg.connect(b.frequency);
        g.gain.value = (o.k || 0.5) * 0.5; s.connect(b); b.connect(g); s.start(); l.start(); return { out: g, nodes: [s, l] }; },
      hum(o) { const c = A.ctx, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; lp.connect(g); g.gain.value = (o.k || 0.4) * 0.12;
        const a = c.createOscillator(), b = c.createOscillator(); a.type = 'sawtooth'; a.frequency.value = o.f || 60; b.type = 'sine'; b.frequency.value = (o.f || 60) * 2.003; a.connect(lp); b.connect(lp);
        const s = noiseSrc(true), sb = c.createBiquadFilter(); sb.type = 'lowpass'; sb.frequency.value = 700; const sg = c.createGain(); sg.gain.value = 0.6; s.connect(sb); sb.connect(sg); sg.connect(g);
        a.start(); b.start(); s.start(); return { out: g, nodes: [a, b, s] }; },
      waves(o) { const c = A.ctx, s = noiseSrc(true), lp = c.createBiquadFilter(), g = c.createGain(), sw = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        lp.type = 'lowpass'; lp.frequency.value = 900; l.frequency.value = o.rate || 0.11; lg.gain.value = 0.45; l.connect(lg); lg.connect(sw.gain); sw.gain.value = 0.55;
        g.gain.value = (o.k || 0.6) * 0.9; s.connect(lp); lp.connect(sw); sw.connect(g); s.start(); l.start(); return { out: g, nodes: [s, l] }; },
      rain(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(); b.type = 'highpass'; b.frequency.value = 1800; g.gain.value = (o.k || 0.5) * 0.25; s.connect(b); b.connect(g); s.start(); return { out: g, nodes: [s] }; },
      fountain(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = 2400; b.Q.value = 0.5; g.gain.value = (o.k || 0.5) * 0.4; s.connect(b); b.connect(g); s.start(); return { out: g, nodes: [s], at: o.at }; },
      drone(o) { const c = A.ctx, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.bright || 600; lp.connect(g); g.gain.value = (o.k || 0.5) * 0.07;
        const nodes = (o.notes || [36, 43, 48, 55]).map((n, i) => { const x = c.createOscillator(); x.type = i % 2 ? 'triangle' : 'sawtooth'; x.frequency.value = NOTE(n); x.detune.value = (i - 1.5) * 5; x.connect(lp); x.start(); return x; });
        const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.05; lg.gain.value = 300; l.connect(lg); lg.connect(lp.frequency); l.start(); nodes.push(l);
        return { out: g, nodes }; },
      choir(o) { const c = A.ctx, g = c.createGain(); g.gain.value = (o.k || 0.4) * 0.25; const nodes = [];
        for (const n of o.notes || [57, 60, 64]) { const x = c.createOscillator(); x.type = 'sawtooth'; x.frequency.value = NOTE(n); x.detune.value = Math.random() * 12 - 6;
          for (const fr of VOWELS[o.vowel || 'o']) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = 10; x.connect(b); b.connect(g); } x.start(); nodes.push(x); }
        return { out: g, nodes }; },
      room(o) { return LAYER.hum({ f: 50, k: (o.k || 0.3) * 0.5 }); },
      static(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = 2500; b.Q.value = 0.4; g.gain.value = (o.k || 0.3) * 0.15; s.connect(b); b.connect(g); s.start(); return { out: g, nodes: [s], at: o.at }; },
      // Event layers: a timer fires a little sound now and then.
      crickets(o) { return { every: [0.15, 0.9], fire: (t, out) => { const f = (o.f || 4200) * (1 + Math.random() * 0.06); for (let i = 0; i < 3; i++) tone(t + i * 0.045, f, 'sine', 0.003, 0.03, (o.k || 0.4) * 0.05, out); } }; },
      cicadas(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(), am = c.createOscillator(), ag = c.createGain(), sw = c.createOscillator(), swg = c.createGain();
        b.type = 'bandpass'; b.frequency.value = 5200; b.Q.value = 3; am.frequency.value = 38; ag.gain.value = 0.5; am.connect(ag); ag.connect(g.gain); g.gain.value = 0.5;
        sw.frequency.value = 0.09; swg.gain.value = 0.45; const out = c.createGain(); out.gain.value = (o.k || 0.4) * 0.22; sw.connect(swg); swg.connect(out.gain);
        s.connect(b); b.connect(g); g.connect(out); s.start(); am.start(); sw.start(); return { out, nodes: [s, am, sw] }; },
      traffic(o) { return { every: [4, 11], fire: (t, out) => { const c = A.ctx, s = noiseSrc(true), lp = c.createBiquadFilter(), e = c.createGain(); lp.type = 'lowpass'; lp.frequency.value = 500;
        e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime((o.k || 0.4) * 0.35, t + 2.2); e.gain.exponentialRampToValueAtTime(0.0001, t + 4.6); s.connect(lp); lp.connect(e); e.connect(out); s.start(t); s.stop(t + 4.8); } }; },
      gulls(o) { return { every: [3, 9], fire: (t, out) => { for (let i = 0; i < 3; i++) { const c = A.ctx, x = c.createOscillator(), e = c.createGain(); x.type = 'triangle'; x.frequency.setValueAtTime(1500, t + i * 0.3); x.frequency.exponentialRampToValueAtTime(900, t + i * 0.3 + 0.25);
        env(e.gain, t + i * 0.3, 0.02, (o.k || 0.4) * 0.05, 0.25, 0.01); x.connect(e); e.connect(out); x.start(t + i * 0.3); x.stop(t + i * 0.3 + 0.4); } } }; },
      birds(o) { return { every: [1.5, 6], fire: (t, out) => { for (let i = 0; i < 4; i++) tone(t + i * 0.09, 2600 + Math.random() * 1400, 'sine', 0.003, 0.06, (o.k || 0.3) * 0.05, out); } }; },
      crowd(o) { return { every: [0.6, 1.6], fire: () => speak({ dur: 1.4 + Math.random() * 1.5, k: (o.k || 0.3) * 0.5, muffled: true, delay: Math.random() * 0.3 }) }; },
      talk(o) { return { every: [6, 16], fire: () => speak({ at: o.at, dur: 2 + Math.random() * 3, k: o.k || 0.5, muffled: o.muffled !== false, range: o.range || 18 }) }; },
      dogs(o) { return { every: [9, 26], fire: (t, out) => SFX.bark(t, out, (o.k || 0.3) * 0.4) }; },
      clock(o) { return { every: [1, 1], fire: (t, out) => burst(t, 0.02, 3000, 3, (o.k || 0.3) * 0.25, out) }; },
      chimes(o) { return { every: [2, 7], fire: (t, out) => { const n = [84, 86, 88, 91, 93]; for (let i = 0; i < 3; i++) INST.bell(t + i * Math.random() * 0.6, NOTE(n[Math.floor(Math.random() * n.length)]), 1, (o.k || 0.3) * 0.12, out); } }; },
      distant(o) { return { every: [14, 40], fire: (t, out) => { const n = o.sounds || ['horn', 'crossing', 'chime', 'icecream', 'doorbell']; SFX[n[Math.floor(Math.random() * n.length)]](t, out, (o.k || 0.3) * 0.35); } }; }
    };
    let BED = [];
    function setBed(layers, fade) {
      if (!ok()) { A.pendingBed = layers; return; }
      fade = fade === undefined ? 2.5 : fade;
      const old = BED; BED = [];
      for (const L of old) stopLayer(L, fade);
      for (const spec of layers || []) {
        const def = LAYER[spec.type]; if (!def) continue;
        const L = def(spec) || {};
        L.spec = spec;
        const out = spec.at ? placeAt(spec.at, busAmb, spec.range || 30) : { input: busAmb };
        L.place = spec.at ? out : null;
        L.gain = A.ctx.createGain(); L.gain.gain.setValueAtTime(0.0001, now()); L.gain.gain.exponentialRampToValueAtTime(1, now() + Math.max(0.05, fade));
        L.gain.connect(out.input);
        if (L.out) L.out.connect(L.gain);
        if (L.every) L.next = now() + Math.random() * L.every[1];
        BED.push(L);
      }
    }
    function stopLayer(L, fade) {
      if (!L.gain) return;
      const t = now();
      try { L.gain.gain.cancelScheduledValues(t); L.gain.gain.setValueAtTime(Math.max(0.0001, L.gain.gain.value), t); L.gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, fade)); } catch (err) { /* ok */ }
      setTimeout(() => { for (const n of L.nodes || []) { try { n.stop(); } catch (err) { /* already stopped */ } } try { L.gain.disconnect(); } catch (err) { /* gone */ } if (L.place) L.place.dead = true; }, (fade + 0.2) * 1000);
      L.every = null;
    }

    // ---- music: the dreamer's motif, played sparsely
    const MODES = { lydian: [0, 2, 4, 6, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], major: [0, 2, 4, 5, 7, 9, 11], penta: [0, 2, 4, 7, 9], minor: [0, 2, 3, 5, 7, 8, 10], whole: [0, 2, 4, 6, 8, 10], japanese: [0, 1, 5, 7, 8] };
    const MUS = { piece: null, next: 0, step: 0, phrase: 0, silentUntil: 0, src: null, out: null, motif: null };
    function motif() {
      if (MUS.motif) return MUS.motif;
      const r = rngOf('motif', dl.psyche.state.worldSeed);
      const len = r.int(5, 8), notes = [], durs = [];
      let d = r.int(0, 4);
      for (let i = 0; i < len; i++) { notes.push(d); durs.push(r.pick([1, 1, 1, 2, 2, 3])); d += r.pick([-2, -1, 1, 1, 2, 3, -3, 0]); d = clamp(d, -2, 9); }
      MUS.motif = { notes, durs, mode: r.pick(['lydian', 'dorian', 'major', 'penta']), root: r.int(57, 64) };
      return MUS.motif;
    }
    // piece: { inst, tempo (beats/s), transpose, mode, transform: normal|slow|reverse|fragment|invert, density 0..1, bass, at (a world position) }
    function setMusic(piece) {
      MUS.piece = piece;
      if (MUS.src) { MUS.src.dead = true; MUS.src = null; }
      if (!ok() || !piece) return;
      MUS.out = busMusic;
      if (piece.at) { MUS.src = placeAt(piece.at, busMusic, piece.range || 26); MUS.out = MUS.src.input; }
      MUS.next = now() + (piece.delay || 1.5); MUS.step = 0; MUS.phrase = 0;
    }
    function noteFreq(deg, mode, root, transpose) {
      const sc = MODES[mode] || MODES.major, n = sc.length;
      const oct = Math.floor(deg / n), idx = ((deg % n) + n) % n;
      return NOTE(root + (transpose || 0) + oct * 12 + sc[idx]);
    }
    function musicTick() {
      const P = MUS.piece; if (!P || !ok()) return;
      const t = now();
      if (t < MUS.silentUntil) return;
      while (MUS.next < t + 0.25) {
        const M = motif();
        let notes = M.notes, durs = M.durs;
        if (P.transform === 'reverse') { notes = notes.slice().reverse(); durs = durs.slice().reverse(); }
        if (P.transform === 'invert') notes = notes.map((x) => 6 - x);
        const len = P.transform === 'fragment' ? Math.min(3, notes.length) : notes.length;
        const beat = 1 / ((P.tempo || 1.6) * A.rate * (P.transform === 'slow' ? 0.55 : 1));
        if (MUS.step >= len) {
          MUS.step = 0; MUS.phrase++;
          // sparse: rests between phrases, sometimes a long silence
          const rest = beat * (4 + Math.random() * 8) + (Math.random() < 0.25 * (1 - (P.density || 0.5)) ? 8 + Math.random() * 18 : 0);
          MUS.next += rest;
          if (P.bass) INST.strings(MUS.next, noteFreq(0, M.mode || P.mode, M.root - 24, P.transpose), beat * 6, 0.5, MUS.out);
          continue;
        }
        const i = MUS.step;
        if (Math.random() < (P.density === undefined ? 0.85 : 0.55 + P.density * 0.45)) {
          const f = noteFreq(notes[i] + (P.octave || 0) * 7, P.mode || M.mode, M.root, P.transpose) * (P.detune ? 1 + (Math.random() - 0.5) * P.detune : 1);
          (INST[P.inst] || INST.musicbox)(MUS.next, f, beat * durs[i] * 0.9, (P.k || 0.5), MUS.out);
          if (P.harmony && Math.random() < 0.5) (INST[P.inst] || INST.musicbox)(MUS.next, noteFreq(notes[i] - 2, P.mode || M.mode, M.root, P.transpose), beat * durs[i] * 0.9, (P.k || 0.5) * 0.5, MUS.out);
        }
        MUS.next += beat * durs[i];
        MUS.step++;
      }
    }
    const silence = (s) => { if (A.ctx) MUS.silentUntil = now() + s; };

    // ---- each frame: positional sounds follow the camera; event layers fire; the music schedules ahead
    dl.core.phase('ui', (dt) => {
      if (!A.ctx) return;
      for (let i = A.loops.length - 1; i >= 0; i--) { const r = A.loops[i]; if (r.dead) { try { r.g.disconnect(); } catch (err) { /* gone */ } A.loops.splice(i, 1); } else spatial(r); }
      const t = now();
      for (const L of BED) if (L.every && t >= L.next) { L.fire(L.next, L.gain); L.next = t + (L.every[0] + Math.random() * (L.every[1] - L.every[0])) / A.rate; }
      musicTick();
      lowpass.frequency.setTargetAtTime(lerp(18000, 500, A.muffle), t, 0.2);
    });
    const setMuffle = (k) => { A.muffle = clamp(k, 0, 1); };
    const setRate = (r) => { A.rate = clamp(r, 0.3, 1.5); };
    const fadeAll = (s) => { if (!A.ctx) return; master.gain.cancelScheduledValues(now()); master.gain.setValueAtTime(master.gain.value, now()); master.gain.linearRampToValueAtTime(0.0001, now() + s); };
    const restore = (s) => { if (!A.ctx) return; master.gain.cancelScheduledValues(now()); master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now()); master.gain.linearRampToValueAtTime(A.on ? A.volume : 0, now() + (s || 0.5)); };
    const toggle = () => { A.on = !A.on; if (A.ctx) master.gain.value = A.on ? A.volume : 0; return A.on; };
    // A sound that keeps playing from a place (a radio, a ringing phone, a TV): returns { stop }.
    function loopAt(pos, kind, o) {
      if (!ok()) return { stop() {} };
      o = o || {};
      const rec = placeAt(pos, busFx, o.range || 16);
      let alive = true, next = now();
      const tick = () => {
        if (!alive) return;
        if (now() >= next) {
          if (kind === 'phone') { SFX.phone(now(), rec.input, o.k || 1); next = now() + 3; }
          else if (kind === 'talk') { next = now() + 4 + Math.random() * 3; speakInto(rec.input, o); }
          else if (kind === 'static') { burst(now(), 1.2, 2600, 0.3, (o.k || 0.4) * 0.15, rec.input); next = now() + 1.1; }
          else if (SFX[kind]) { SFX[kind](now(), rec.input, o.k || 1); next = now() + (o.every || 5); }
        }
        if (alive) setTimeout(tick, 120);
      };
      tick();
      return { stop() { alive = false; rec.dead = true; }, rec };
    }
    function speakInto(out, o) {   // talk routed through an existing positional output
      const c = A.ctx, r = rngOf('talk', Math.random()), base = o.pitch || r.range(110, 220);
      let t = now() + 0.05; const end = t + 2 + r() * 2;
      const lp = c.createBiquadFilter(); lp.type = o.radio ? 'bandpass' : 'lowpass'; lp.frequency.value = o.radio ? 1500 : 900; lp.connect(out);
      while (t < end) { const sd = r.range(0.07, 0.18), F = VOWELS[r.pick(Object.keys(VOWELS))]; const osc = c.createOscillator(), e = c.createGain(); osc.type = 'sawtooth'; osc.frequency.value = base * r.range(0.9, 1.12);
        env(e.gain, t, 0.015, (o.k || 0.5) * 0.18, 0, 1, 0.04, t + sd); for (const fr of F) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = 7; osc.connect(b); b.connect(e); } e.connect(lp); osc.start(t); osc.stop(t + sd + 0.1); t += sd + (r.chance(0.2) ? 0.25 : 0.01); }
    }
    return { A, unlock, play, speak, setBed, setMusic, silence, setMuffle, setRate, fadeAll, restore, toggle, loopAt, motif, INST, SFX, LAYER,
      get music() { return MUS.piece; }, get ctx() { return A.ctx; },
      pending: () => { if (A.pendingBed) { const b = A.pendingBed; A.pendingBed = null; setBed(b, 1); } if (MUS.piece && !MUS.out) setMusic(MUS.piece); } };
  });
