/* SOUND: people talking, without words. A throat made here from a buzz and a breath, five moving resonances, and the line itself: its syllables, its stress, where it
   stops for breath and whether it goes up at the end. Low and close, as if through a coat. Nobody is meant to make out a word: the words are on the screen.
     plan(text, who, secs)      pure: [{ t, d, p semitones, v how strong, f1 f2, c consonant }]. The same line always gives the same music
     voice.say(who, text, { secs, at: mover | null, radio, vo })     voice.hush()
   content/voices/<id>.json: { hz, range, rate syllables a second, size of the head, breath, rough, dark (how muffled, Hz), nose, gain }. voice "dez_014" on a line plays assets/sound/voice/dez_014.mp3 instead, as
   soon as there is one: the day somebody records them nothing else has to change. */
const VOWEL = { a: [700, 1180], e: [510, 1720], i: [360, 2050], o: [480, 880], u: [350, 940], y: [340, 1960] }, HARD = 'ptkcqx', SOFT = 'bdgj', AIR = 'sfzvh', HUM = 'mnlrw';
export function plan(text, V, secs = 0) {
  const out = [], words = text.replace(/[’]/g, "'").match(/[A-Za-z0-9']+|[.,?!;:]|--/g) || []; let t = 0, k = 0, h = 7; for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0; const chance = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; };
  let start = 0; const phrase = end => { /* a stretch between two stops: it falls, unless it asks, or hangs, waiting for the rest */ const n = out.length - start; for (let i = 0; i < n; i++) { const s = out[start + i], x = n > 1 ? i / (n - 1) : 1; s.p += (1 - x) * 1.6 - x * 1.3; if (i >= n - 2) { const e = i === n - 1 ? 1 : 0.45; s.p += end === '?' ? 5 * e : end === ',' ? 1.4 * e : end === '!' ? 1.8 * e : -2.6 * e; } if (i === n - 1) { s.d *= 1.55; } } start = out.length; };
  for (let w = 0; w < words.length; w++) {
    const q = words[w]; if (/[.,?!;:]|--/.test(q) && !/[A-Za-z0-9]/.test(q)) { phrase(q === '?' || q === '!' ? q : q === '.' ? '.' : ','); t += q === ',' ? 0.17 : 0.32; k = 0; out.length && (out[out.length - 1].gap = q === ',' ? 0.17 : 0.32); continue; }
    const low = q.toLowerCase(), sy = (/\d/.test(low) ? 'eoea' : low.replace(/([^aeiouy])e$/, '$1')).match(/[^aeiouy']*[aeiouy]+/g) || [low + 'e'], small = /^(a|an|the|of|to|in|on|and|it|is|i|you|he|she|was|at|for|that|my|with|as|but|or|we|had|have|be)$/.test(low);
    for (let i = 0; i < sy.length; i++) { const v = (sy[i].match(/[aeiouy]/) || ['e'])[0], c = sy[i].replace(/[aeiouy].*/, '').slice(-1), strong = i === 0 && !small; out.push({ t: 0, d: strong ? 1.25 : small ? 0.72 : 0.86, p: (strong ? 2.1 : 0) + (chance() - 0.5) * 1.7, v: strong ? 1 : small ? 0.5 : 0.66, vow: v, c, gap: 0, first: i === 0 }); k++; }
  }
  if (start < out.length) phrase('.'); let sum = 0, gaps = 0; for (const s of out) { sum += s.d; gaps += s.gap; } const last = out[out.length - 1]; if (last) { gaps -= last.gap; last.gap = 0; }
  const each = 1 / (V.rate || 5), full = sum * each + gaps, squeeze = secs && full > secs ? secs / full : 1; t = 0; for (const s of out) { s.t = t; s.d *= each * squeeze; s.p *= V.range || 1; t += s.d + s.gap * squeeze; } out.secs = t; return out;
}
export function makeVoice(game, env) {
  const who = game.content.voices || {}, rng = game.rng('voice'), space = env.space; let now = null, buzz = null;
  const O = { g: 1, lp: 1, pan: 0, back: 0, d: 0, way: '' };
  const V = {
    said: null, who, get talking() { return !!now; },
    say(id, text, o = {}) {
      const P = who[id] || who.anybody; V.said = { who: id, syllables: 0, secs: 0 }; if (!P || !text) return; const s = plan(text, P, o.secs || 0); V.said.syllables = s.length; V.said.secs = s.secs; const e = env.now(); V.hush(0.02); if (!e || !s.length) return;
      const real = o.voice && `sound/voice/${o.voice}.mp3`; if (real && game.assets.manifest[real]) { recorded(e, real, P, o); return; } throat(e, P, s, o);
    },
    hush(k = 0.05) { const e = env.now(); if (!now) return; const n = now; now = null; if (!e) return; const t = e.ctx.currentTime; n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0, t, k); for (const s of n.stop) try { s.stop(t + k * 6 + 0.05); } catch (q) { /* it had finished */ } },
    fixed() { const e = env.now(); if (!now || !e) return; const t = e.ctx.currentTime; if (t > now.end) { now = null; return; } if (now.at && t > now.next) { now.next = t + 0.1; space.hear(now.at.x, (now.at.y || 0) + 1.6, now.at.z, O); now.pan.pan.setTargetAtTime(O.pan * 0.8, t, 0.06); now.far.gain.setTargetAtTime(Math.max(0.16, Math.min(1, O.g * 1.25)), t, 0.06); now.wall.frequency.setTargetAtTime(Math.min(now.dark, O.lp), t, 0.06); } }
  };
  /* where it goes: from somebody in the street, or out of the handset, or from inside his head */
  function out(e, P, o) {
    const { ctx, desk } = e, g = desk.G(1), pan = ctx.createStereoPanner(), far = desk.G(1), dark = o.radio ? 2600 : o.vo ? 2100 : P.dark || 2400, wall = desk.F('lowpass', dark, 0, 0.5); g.connect(wall); wall.connect(far); far.connect(pan); pan.connect(o.vo || o.radio ? desk.close : desk.voice);
    if (o.radio) { const hp = desk.F('highpass', 520, 0, 0.8), hot = ctx.createWaveShaper(), c = new Float32Array(257); for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * 2.4) * 0.6; hot.curve = c; wall.disconnect(); wall.connect(hp); hp.connect(hot); hot.connect(far); pan.pan.value = 0.16; }
    else { const r = desk.G(o.vo ? 0.05 : 0.16); pan.connect(r); r.connect(e.desk.rooms[o.vo ? 'wood' : e.place || 'alley']); } return { g, pan, far, wall, dark };
  }
  function recorded(e, file, P, o) { const n = { ...out(e, P, o), stop: [], at: o.at || null, next: 0, end: e.ctx.currentTime + 60 }; now = n; n.dark = 16000; if (!o.radio) n.wall.frequency.value = 16000; game.assets.load(file).then(b => e.ctx.decodeAudioData(b.slice(0))).then(b => { if (now !== n) return; const s = e.ctx.createBufferSource(); s.buffer = b; s.connect(n.g); s.start(); n.stop.push(s); n.end = e.ctx.currentTime + b.duration; }).catch(() => {}); }
  /* a glottis: every harmonic a little weaker than the last. The same wave for everybody; what makes them different is how it is driven */
  function wave(ctx) { if (buzz && buzz.ctx === ctx) return buzz.w; const n = 48, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) { const a = 1 / Math.pow(k, 1.35); re[k] = a * Math.cos(k * 0.9); im[k] = a * Math.sin(k * 0.9); } buzz = { ctx, w: ctx.createPeriodicWave(re, im) }; const len = Math.floor(ctx.sampleRate * 1.7), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = rng.next() * 2 - 1; buzz.air = b; return buzz.w; }
  function throat(e, P, s, o) {
    const { ctx, desk } = e, t0 = ctx.currentTime + 0.03, n = out(e, P, o), osc = ctx.createOscillator(), air = ctx.createBufferSource(), body = desk.G(0), breath = desk.G(0), hiss = desk.G(0), size = P.size || 1; osc.setPeriodicWave(wave(ctx)); air.buffer = buzz.air; air.loop = true;
    const f1 = desk.F('bandpass', 500, 0, 5), f2 = desk.F('bandpass', 1500, 0, 8), f3 = desk.F('bandpass', 2500 * size, 0, 9), chest = desk.F('lowpass', P.hz * 2.6, 0, 0.6), nose = desk.F('peaking', 270 * size, 5, 2), sib = desk.F('bandpass', 3600, 0, 0.9), sum = desk.G((P.gain || 1) * (o.vo ? 0.95 : 1));
    osc.connect(body); air.connect(breath); for (const [f, g] of [[f1, 1.7], [f2, 1.15], [f3, 0.42], [chest, 0.34]]) { const w = desk.G(g); body.connect(f); breath.connect(f); f.connect(w); w.connect(nose); } nose.connect(sum); air.connect(hiss); hiss.connect(sib); sib.connect(sum); sum.connect(n.g);
    /* nobody's voice is steady: a slow wander, and for some of them gravel */
    const wob = ctx.createOscillator(), wg = desk.G(P.hz * 0.008), rough = ctx.createBufferSource(), rg = desk.G(P.hz * (P.rough || 0.02)), rl = desk.F('lowpass', 55); wob.frequency.value = 3.1; wob.connect(wg); wg.connect(osc.frequency); rough.buffer = buzz.air; rough.loop = true; rough.connect(rl); rl.connect(rg); rg.connect(osc.frequency);
    const A = body.gain, B = breath.gain, H = hiss.gain, hz = P.hz, br = P.breath || 0.1; osc.frequency.setValueAtTime(hz, t0); A.setValueAtTime(0, t0); B.setValueAtTime(0, t0); H.setValueAtTime(0, t0);
    for (let i = 0; i < s.length; i++) {
      const q = s[i], T = t0 + q.t, d = q.d, [a, b] = VOWEL[q.vow] || VOWEL.e, c = q.c, stop = HARD.includes(c) && c, thud = SOFT.includes(c) && c, sh = AIR.includes(c) && c, hum = HUM.includes(c) && c, on = Math.min(0.06, d * 0.32), v = q.v * (0.9 + 0.2 * ((q.t * 7919) % 1)), f = hz * Math.pow(2, q.p / 12);
      osc.frequency.setTargetAtTime(f * (q.v > 0.9 ? 1.045 : 1.01), T, 0.034); osc.frequency.setTargetAtTime(f * (q.p > 3.5 ? 1.09 : 0.93), T + d * 0.45, d * 0.32); f1.frequency.setTargetAtTime((hum ? 290 : thud ? 330 : a) * size, T, 0.012); f2.frequency.setTargetAtTime((hum ? 1050 : b) * size, T, 0.018); if (hum || thud) { f1.frequency.setTargetAtTime(a * size, T + on, 0.022); f2.frequency.setTargetAtTime(b * size, T + on, 0.03); }
      A.setTargetAtTime(stop || sh ? 0 : thud ? v * 0.16 : hum ? v * 0.5 : v * (q.first ? 0.4 : 0.7), T, 0.01); A.setTargetAtTime(v, T + on, 0.016); B.setTargetAtTime(br * v, T + on * 0.6, 0.02); A.setTargetAtTime(v * 0.55, T + d * 0.6, d * 0.2);
      if (stop) { H.setValueAtTime(0, T + on * 0.5); H.linearRampToValueAtTime(0.34 * v, T + on * 0.6); H.setTargetAtTime(0, T + on * 0.65, 0.009); } else if (sh) { H.setTargetAtTime(0.17 * v, T, 0.012); H.setTargetAtTime(0, T + on, 0.014); }
      if (q.gap || i === s.length - 1) { A.setTargetAtTime(0, T + d * 0.82, 0.035); B.setTargetAtTime(0, T + d, 0.06); }
    }
    const end = t0 + s.secs + 0.35; for (const x of [osc, air, wob, rough]) { x.start(t0); x.stop(end); } now = Object.assign(n, { stop: [osc, air, wob, rough], at: o.at || null, next: 0, end }); if (o.at) V.fixed();
  }
  return V;
}
