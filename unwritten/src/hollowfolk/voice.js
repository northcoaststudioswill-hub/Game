// Resonant voices. A Hollowfolk voice is breath and a buzzing fold driven through the body's own
// chambers: a comb filter tuned to the chamber's length (the ring you hear in a ceramic tube), then
// three formant bands at the individual's chamber resonances (roster.js voice.chambers), shifted
// syllable by syllable toward different vowels. Pitch, pace and roughness follow the mood; Oru's
// singing is long, gliding notes on an open scale. The spire answers with a wind hum of its own,
// louder near it and when someone sings into it.

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

/** Vowel shapes: multipliers on the three chamber resonances. */
const VOWELS = [[1.0, 1.0, 1.0], [0.72, 1.32, 1.12], [0.55, 1.6, 1.25], [0.8, 0.72, 0.9], [0.62, 0.62, 0.85], [1.15, 1.1, 1.05]];

/**
 * Moods: syllables per second, a pitch contour in semitones over the utterance (u 0..1, i index),
 * vibrato depth and rate, roughness (amplitude flutter), brightness and loudness.
 */
const MOODS = {
  calm: { rate: 5, c: (u) => 2 - 4 * u, vib: 0.012, vr: 5, rough: 0, bright: 0.8, gain: 0.8 },
  question: { rate: 7, c: (u, i, n) => (i === n - 1 ? 3 + 6 * u : 1 + Math.sin(i * 2.1) * 1.5), vib: 0.014, vr: 6, rough: 0, bright: 1.0, gain: 0.85 },
  happy: { rate: 8, c: (u, i) => [0, 4, 7, 4, 9, 7][i % 6], vib: 0.02, vr: 6.5, rough: 0, bright: 1.15, gain: 0.9 },
  warn: { rate: 3.6, c: (u) => -5 - 3 * u, vib: 0.008, vr: 4, rough: 0.55, bright: 0.55, gain: 1.0 },
  fear: { rate: 10, c: (u, i) => 7 + (i % 2) * 3, vib: 0.05, vr: 11, rough: 0.2, bright: 1.1, gain: 0.8 },
  wonder: { rate: 4.5, c: (u) => 2 + 5 * Math.sin(u * Math.PI), vib: 0.02, vr: 5, rough: 0, bright: 1.05, gain: 0.85 },
  sad: { rate: 4, c: (u) => 1 - 6 * u, vib: 0.025, vr: 4.5, rough: 0.1, bright: 0.6, gain: 0.7 },
};
export const MOOD_OF = { curiosity: 'question', happiness: 'happy', amusement: 'happy', suspicion: 'warn', frustration: 'warn', fear: 'fear', sadness: 'sad', affection: 'calm', concentration: 'calm', exhaustion: 'sad', neutral: 'calm' };
const SCALE = [0, 2, 4, 7, 9, 12, 14];

export class Voices {
  constructor(sound) { this.sound = sound; this.spire = null; this.songT = 0; this.swell = 0; }
  get ok() { return !!(this.sound && this.sound.ready); }

  /** A person's voice parameters. */
  _v(p) {
    const r = p.rec.resonance || {}, pitch = r.pitch ?? 1;
    return { f0: 172 * pitch, ch: r.chambers || [500, 1300, 2400], breath: r.breath ?? 0.4, bright: r.bright ?? 0.6, tube: 0.0016 / Math.sqrt(pitch) + 0.0012 * (1 - Math.min(1, pitch)) };
  }

  /** The chain an utterance goes through: buzz + breath -> chamber comb -> formants -> out. */
  _chain(p, gain) {
    const S = this.sound, ctx = S.ctx, v = this._v(p);
    const head = p.pos ? { x: p.pos.x, y: p.pos.y + 0.6, z: p.pos.z } : null;
    const out = S._out(head, gain); if (!out) return null;
    const src = ctx.createOscillator(); src.type = 'sawtooth';
    const fold = ctx.createGain(); fold.gain.value = 0;
    src.connect(fold);
    const nz = ctx.createBufferSource(); nz.buffer = S.noise; nz.loop = true; nz.playbackRate.value = 0.8 + Math.random() * 0.4;
    const nf = ctx.createBiquadFilter(); nf.type = 'highpass'; nf.frequency.value = 900;
    const ng = ctx.createGain(); ng.gain.value = 0;
    nz.connect(nf); nf.connect(ng);
    // the chamber: a short feedback delay, its loop darkened like a clay tube
    const mix = ctx.createGain(); fold.connect(mix); ng.connect(mix);
    const dl = ctx.createDelay(0.05); dl.delayTime.value = v.tube;
    const fb = ctx.createGain(); fb.gain.value = 0.5;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    mix.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl);
    const body = ctx.createGain(); body.gain.value = 0.6; mix.connect(body); lp.connect(body);
    // formants
    const bands = v.ch.map((f, i) => {
      const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 5 + i * 2.5;
      const g = ctx.createGain(); g.gain.value = [1.0, 0.55, 0.32 * (0.5 + v.bright)][i] * 2.2;
      body.connect(b); b.connect(g); g.connect(out);
      return b;
    });
    return { ctx, v, src, fold, nz, ng, bands, out };
  }

  /**
   * Speak for about `seconds` in a mood. Returns the duration actually used (the mouth moves for
   * that long, whether or not sound can play).
   */
  speak(p, mood = 'calm', seconds = 1.2) {
    const M = MOODS[mood] || MOODS.calm;
    const n = Math.max(2, Math.round(seconds * M.rate));
    const dur = n / M.rate;
    if (p.anim) p.anim.speak(dur);
    if (!this.ok) return dur;
    const C = this._chain(p, 0.45 * M.gain); if (!C) return dur;
    const { ctx, v, src, fold, nz, ng, bands } = C, t0 = ctx.currentTime + 0.02;
    const syl = 1 / M.rate;
    src.frequency.setValueAtTime(v.f0, t0);
    // vibrato
    const lfo = ctx.createOscillator(); lfo.frequency.value = M.vr; const lg = ctx.createGain(); lg.gain.value = v.f0 * M.vib; lfo.connect(lg); lg.connect(src.frequency);
    let rough = null;
    if (M.rough) { rough = ctx.createOscillator(); rough.frequency.value = 26 + Math.random() * 8; const rg = ctx.createGain(); rg.gain.value = 0.45 * M.rough; rough.connect(rg); rg.connect(fold.gain); }
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) : 0, ts = t0 + i * syl;
      const len = syl * (0.62 + Math.random() * 0.3);
      const f = v.f0 * Math.pow(2, (M.c(u, i, n) + (Math.random() - 0.5) * 0.8) / 12);
      src.frequency.linearRampToValueAtTime(f, ts + Math.min(0.05, len * 0.3));
      const amp = 0.55 + 0.45 * Math.random();
      fold.gain.setValueAtTime(0.0001, ts);
      fold.gain.linearRampToValueAtTime(amp, ts + 0.025);
      fold.gain.setTargetAtTime(amp * 0.7, ts + 0.04, len * 0.4);
      fold.gain.linearRampToValueAtTime(0.0001, ts + len);
      ng.gain.setValueAtTime(0.0001, ts); ng.gain.linearRampToValueAtTime(v.breath * 0.35, ts + 0.015); ng.gain.linearRampToValueAtTime(0.0001, ts + len * 0.6);
      const vw = VOWELS[Math.floor(Math.random() * VOWELS.length)];
      bands.forEach((b, j) => b.frequency.linearRampToValueAtTime(v.ch[j] * vw[j] * M.bright ** 0.3, ts + Math.min(0.06, len * 0.4)));
    }
    const end = t0 + dur + 0.25;
    for (const o of [src, nz, lfo, rough]) if (o) { o.start(t0); o.stop(end); }
    return dur;
  }

  /** A sung phrase: long notes on an open scale, gliding, with a slow vibrato that blooms. */
  sing(p, seconds = 5) {
    if (p.anim) p.anim.speak(0);
    if (!this.ok) return seconds;
    const C = this._chain(p, 0.40); if (!C) return seconds;
    const { ctx, v, src, fold, nz, ng, bands } = C, t0 = ctx.currentTime + 0.03;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 4.6; const lg = ctx.createGain(); lg.gain.value = 0;
    lfo.connect(lg); lg.connect(src.frequency);
    let t = t0, i = Math.floor(Math.random() * 3);
    src.frequency.setValueAtTime(v.f0 * 0.9, t0);
    fold.gain.setValueAtTime(0.0001, t0); fold.gain.linearRampToValueAtTime(0.7, t0 + 0.4);
    ng.gain.setValueAtTime(v.breath * 0.12, t0);
    while (t < t0 + seconds - 0.6) {
      i = clamp(i + [-2, -1, 1, 1, 2, -1][Math.floor(Math.random() * 6)], 0, SCALE.length - 1);
      const len = 0.55 + Math.random() * 0.8, f = v.f0 * 0.9 * Math.pow(2, SCALE[i] / 12);
      src.frequency.setTargetAtTime(f, t, 0.07);
      lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.018, t + len * 0.8);
      const vw = VOWELS[[0, 3, 4][Math.floor(Math.random() * 3)]];
      bands.forEach((b, j) => b.frequency.setTargetAtTime(v.ch[j] * vw[j], t, 0.12));
      fold.gain.setTargetAtTime(0.55 + 0.3 * Math.random(), t, 0.1);
      t += len;
    }
    fold.gain.setTargetAtTime(0.0001, t, 0.25);
    ng.gain.setTargetAtTime(0.0001, t, 0.2);
    const end = t + 1.2;
    for (const o of [src, nz, lfo]) { o.start(t0); o.stop(end); }
    if (p.anim) p.anim.speak(end - t0 - 0.6);
    this.swell = 1;
    return end - t0;
  }

  /**
   * A first note: the sound of a chamber being struck, as it was when they were named. Struck
   * ceramic (a bright click, then inharmonic partials decaying), on their own pitch, one note
   * after another. A chord (Oru) strikes its notes almost together.
   */
  firstNote(p, notes, at = null) {
    if (!this.ok || !notes || !notes.length) return;
    const S = this.sound, v = this._v(p), pos = at || (p.pos ? { x: p.pos.x, y: p.pos.y + 0.4, z: p.pos.z } : null);
    const out = S._out(pos, 0.22); if (!out) return;
    const chord = notes.length > 3, gap = chord ? 0.06 : 0.34;
    notes.forEach((n, i) => {
      const f = v.f0 * 2 * Math.pow(2, SCALE[n] / 12), t = i * gap;
      S._noise(out, { t, dur: 0.025, freq: f * 6, q: 2, gain: 0.25 });
      S._tone(out, { t, freq: f, dur: 1.6, gain: 0.30 });
      S._tone(out, { t, freq: f * 2.76, dur: 0.6, gain: 0.08 });
      S._tone(out, { t, freq: f * 5.40, dur: 0.25, gain: 0.04 });
    });
  }

  /**
   * Hiv's stones: each pierced standing stone whistles as the wind gusts through its hole (one voice,
   * placed at whichever is nearest). Each stone is pierced a little differently, so each has its pitch.
   */
  _whistle(listener, signs) {
    const S = this.sound, ctx = S.ctx, L = listener;
    if (!this.wh) {
      const g = ctx.createGain(); g.gain.value = 0;
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (pan) { g.connect(pan); pan.connect(S.master); } else g.connect(S.master);
      const n = ctx.createBufferSource(); n.buffer = S.noise; n.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 22;
      const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = 3000; bp2.Q.value = 30;
      const g2 = ctx.createGain(); g2.gain.value = 0.25;
      n.connect(bp); bp.connect(g); n.connect(bp2); bp2.connect(g2); g2.connect(g); n.start();
      this.wh = { g, pan, bp, bp2 };
    }
    let best = null, bd = Infinity, bi = 0;
    signs.forEach(([x, z], i) => { const d = Math.hypot(x - L.x, z - L.z); if (d < bd) { bd = d; best = [x, z]; bi = i; } });
    const t = ctx.currentTime, W = this.wh;
    // gusts: slow, irregular, mostly quiet
    const gust = Math.max(0, Math.sin(t * 0.37) * 0.6 + Math.sin(t * 0.91 + 1.3) * 0.4 + Math.sin(t * 0.13 + 4.0) * 0.5 - 0.35);
    const level = clamp(1 - (bd - 1.5) / 14, 0, 1) ** 2 * gust * 0.5;
    const f = [1480, 1660, 1320][bi % 3] * (1 + gust * 0.06);
    W.g.gain.setTargetAtTime(level, t, 0.25);
    W.bp.frequency.setTargetAtTime(f, t, 0.3); W.bp2.frequency.setTargetAtTime(f * 2.01, t, 0.3);
    if (W.pan && bd > 0.3) { const dx = best[0] - L.x, dz = best[1] - L.z; W.pan.pan.setTargetAtTime(clamp((dx * Math.cos(L.yaw) - dz * Math.sin(L.yaw)) / bd, -1, 1) * -0.6, t, 0.2); }
  }

  /** The spire's hum: a wind-blown drone whose level follows nearness and the singing. */
  update(dt, listener, spire, singing, signs = null) {
    if (!this.ok) return;
    const S = this.sound, ctx = S.ctx;
    if (signs && signs.length) this._whistle(listener, signs);
    if (!this.spire) {
      const g = ctx.createGain(); g.gain.value = 0;
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (pan) { g.connect(pan); pan.connect(S.master); } else g.connect(S.master);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; f.Q.value = 1.2; f.connect(g);
      const oscs = [[73.4, 0.5], [110.1, 0.32], [146.8, 0.16], [220.2, 0.07]].map(([fr, a]) => {
        const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = fr * (1 + (Math.random() - 0.5) * 0.004);
        const og = ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(f); o.start(); return og;
      });
      const n = ctx.createBufferSource(); n.buffer = S.noise; n.loop = true;
      const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 330; nf.Q.value = 9;
      const ng = ctx.createGain(); ng.gain.value = 0.5; n.connect(nf); nf.connect(ng); ng.connect(g); n.start();
      this.spire = { g, pan, nf, oscs };
    }
    const sp = this.spire, L = listener;
    const dx = spire.x - L.x, dz = spire.z - L.z, d = Math.hypot(dx, dz);
    this.swell = Math.max(0, this.swell - dt * 0.12);
    const sing = Math.max(singing ? 0.6 : 0, this.swell);
    const level = clamp(1 - (d - 3) / 32, 0, 1) ** 2 * (0.05 + 0.12 * sing) * (0.75 + 0.25 * Math.sin(ctx.currentTime * 0.31));
    sp.g.gain.setTargetAtTime(level, ctx.currentTime, 0.4);
    sp.nf.frequency.setTargetAtTime(300 + 90 * Math.sin(ctx.currentTime * 0.23), ctx.currentTime, 0.5);
    if (sp.pan && d > 0.3) sp.pan.pan.setTargetAtTime(clamp((dx * Math.cos(L.yaw) - dz * Math.sin(L.yaw)) / d, -1, 1) * -0.6, ctx.currentTime, 0.2);
  }
}
