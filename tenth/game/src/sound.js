// LIGHTFOOT, everything one hears (Dov). Computed in the page, no files. The sound IS the rule: nobody plays it but your feet, and slow is silence.
// Every step a drum: five grounds, three strengths. A push that sits has a tone, and the tones climb with the row. Half a second later the dark ahead answers: deep where the land falls away, short where it rises.
const TAU = Math.PI * 2, SR = 32000, R = (a, b) => a + Math.random() * (b - a), clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, WHAT = ['stone', 'snow', 'heather', 'scree', 'water'];
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24], ROOT = 146.83, note = i => { const n = i < 9 ? i : 6 + [0, 2, 1, 3, 4, 2][(i - 9) % 6]; return SCALE[clamp(n, 0, 10) | 0]; };
export default function create(G) {
  let ctx = null, N = null, buf = {}, voices = [], wind, hiss, fire, glide, lastWhat = 'stone', coal = 0, made = false; const log = [], quiet = G.TEST && !G.params?.has?.('audio');
  const mk = (sec, f, keep) => { const n = Math.ceil(sec * SR), b = ctx.createBuffer(1, n, SR), x = b.getChannelData(0); f(x, n); let p = 0; for (let i = 0; i < n; i++) p = Math.max(p, Math.abs(x[i])); const g = .9 / (p || 1), e = keep ? 1 : Math.min(n, 1200); for (let i = 0; i < n; i++) x[i] *= g * Math.min(1, (n - i) / e); return b; };
  const ping = (x, at, f, d, a) => { if (f > SR * .45) return; const s = at * SR | 0, n = Math.min(x.length - s, d * 7 * SR | 0), w = TAU * f / SR, q = Math.exp(-1 / (d * SR)); let e = a; for (let i = 0; i < n; i++) { x[s + i] += Math.sin(w * i) * e * Math.min(1, i / 20); e *= q; } };
  const hush = (x, at, d, a, lo, hi, up = 0) => { const s = at * SR | 0, n = Math.min(x.length - s, d * 6 * SR | 0), q = Math.exp(-1 / (d * SR)); let e = a, y = 0, z = 0; for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; y += (r - y) * hi; z += (y - z) * lo; x[s + i] += (y - z) * e * Math.min(1, i / (up * SR + 6)); e *= q; } };
  const skin = (x, f0, f1, d, a, dr = 2) => { let ph = 0; const n = Math.min(x.length, d * 7 * SR | 0); for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (f1 + (f0 - f1) * Math.exp(-t / (d * .22))) / SR; x[i] += Math.tanh(Math.sin(ph) * dr * Math.exp(-t / d)) * a * Math.min(1, i / 24); } };
  // k: 0 a trot, 1 a step, 2 a landing out of a long leap
  const DRUM = {
    stone: (x, k) => { skin(x, 210 - k * 25, 92 - k * 16, .05 + k * .035, 1); ping(x, 0, R(1500, 1750), .012, .4); ping(x, 0, R(2500, 2900), .008, .25); ping(x, 0, 380 - k * 40, .03, .35); hush(x, 0, .005, .7, .2, .8); },
    snow: (x, k) => { skin(x, 130, 62, .05 + k * .03, .6, 1.4); for (let i = 0; i < 26 + k * 16; i++) hush(x, i * R(.0022, .0042), R(.002, .005), R(.2, .8) * (1 - i / (32 + k * 16)), .25, .7); hush(x, 0, .05 + k * .03, .5, .06, .28, .004); },
    heather: (x, k) => { skin(x, 150, 70, .055 + k * .03, .9, 1.6); hush(x, 0, .035 + k * .02, .7, .12, .5, .006); for (let i = 0; i < 5; i++) hush(x, R(0, .09), .004, .3, .3, .8); },
    scree: (x, k) => { skin(x, 170, 78, .045 + k * .03, .85); for (let i = 0; i < 12 + k * 12; i++) { const t = .01 + Math.abs(R(-.12, .28)) * (1 + k * .4), a = R(.12, .5) * (1 - t * 1.6); if (a > 0) { ping(x, t, R(900, 3400), R(.004, .012), a); hush(x, t, .003, a, .2, .8); } } },
    water: (x, k) => { skin(x, 240, 95, .04 + k * .03, .6, 1.3); hush(x, 0, .05 + k * .05, 1, .16, .75, .003); for (let i = 0; i < 7 + k * 4; i++) { const t = R(.03, .3 + k * .1), f = R(700, 1900), s = t * SR | 0, n = .045 * SR | 0; for (let j = 0; j < n && s + j < x.length; j++) x[s + j] += Math.sin(TAU * f * (1 + j / n * .7) * j / SR) * .28 * Math.sin(Math.PI * j / n) * (1 - t); } },
  };
  // the tone of a push that sits: a plate of thin steel, struck with the ball of the foot
  const steel = f => x => { for (const [h, a, d] of [[1, 1, .42], [2, .55, .26], [3, .3, .15], [1.005, .3, .5], [5.4, .05, .05]]) ping(x, 0, f * h, d, a); hush(x, 0, .004, .25, .1, .5); };
  function hall(sec) { const n = sec * ctx.sampleRate | 0, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate; y += (Math.random() * 2 - 1 - y) * Math.max(.03, .34 - t * .16); x[i] = y * Math.exp(-t * 1.9) * clamp((t - .03) / .12); } } return b; }
  function loop(sec, f, node) { const b = mk(sec, f, true), x = b.getChannelData(0), k = SR * .25 | 0, n = x.length; for (let i = 0; i < k; i++) { const m = i / k; x[i] = x[i] * Math.sqrt(m) + x[n - k + i] * Math.sqrt(1 - m); } const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = sec - .25; s.connect(node); s.start(); return s; }
  function build() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C({ latencyHint: 'interactive' }); const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; }, fl = (type, f, q = .7) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, lim = ctx.createDynamicsCompressor(); lim.threshold.value = -8; lim.knee.value = 5; lim.ratio.value = 14; lim.attack.value = .002; lim.release.value = .16;
    N = { out: g(.9), all: g(1), dry: g(1), far: fl('lowpass', 1100), hall: ctx.createConvolver(), send: g(.10), back: g(.8) }; N.hall.buffer = hall(G.quality === 'low' ? 1.8 : 3.2); N.dry.connect(N.all); N.dry.connect(N.send); N.send.connect(N.hall); N.far.connect(N.hall); N.far.connect(N.all); N.hall.connect(N.back); N.back.connect(N.all); N.all.connect(lim); lim.connect(N.out); N.out.connect(ctx.destination);
    // wind: nothing but your speed
    wind = { f: fl('bandpass', 260, .8), g: g(0) }; wind.f.connect(wind.g); wind.g.connect(N.all); hiss = { f: fl('highpass', 1800, .5), g: g(0) }; hiss.f.connect(hiss.g); hiss.g.connect(N.all); const air = (x, n) => { let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * .5; x[i] = y * (1 + .3 * Math.sin(i / SR * 1.7) + .2 * Math.sin(i / SR * 4.3)); } }; loop(4, air, wind.f); loop(3, air, hiss.f);
    // the fire: a low flutter and what bursts in it
    fire = { f: fl('lowpass', 420, .6), g: g(0), c: g(0) }; fire.f.connect(fire.g); fire.g.connect(N.all); fire.c.connect(N.all); loop(3.7, (x, n) => { let y = 0, a = .6; for (let i = 0; i < n; i++) { if (i % 900 === 0) a = R(.35, 1); y += (Math.random() * 2 - 1 - y) * .2; x[i] = y * (x.a = (x.a ?? a) + (a - (x.a ?? a)) * .002); } }, fire.f);
    loop(5.3, x => { for (let i = 0; i < 60; i++) { const t = R(0, 5.1); hush(x, t, R(.0008, .004), R(.1, 1) ** 2, .3, .9); if (Math.random() < .3) ping(x, t, R(1800, 5200), .003, .3); } }, fire.c);
    // in the air a thin tone sinks towards the ground: it arrives when the foot does
    glide = { o: ctx.createOscillator(), g: g(0) }; glide.o.type = 'sine'; glide.o.frequency.value = ROOT; glide.o.connect(glide.g); glide.g.connect(N.dry); glide.o.start();
    const todo = []; for (const w of WHAT) for (let k = 0; k < 3; k++) todo.push(() => { buf[w + k] = [0, 1, 2].map(() => mk([.28, .42, .75][k], x => DRUM[w](x, k))); }); for (let o = 0; o < 4; o++) todo.push(() => { buf['t' + o] = [mk(1.9, steel(ROOT * 2 ** (o - 1)))]; }); todo.push(() => { buf.dull = [0, 1].map(() => mk(.2, x => { skin(x, 105, 58, .05, 1, 1.2); hush(x, 0, .02, .4, .05, .2); })); buf.sizz = [mk(1.1, x => { hush(x, 0, .16, 1, .3, .9, .01); for (let i = 0; i < 20; i++) hush(x, R(.05, .9), .003, .3, .3, .9); })]; });
    const work = () => { const t = performance.now(); while (todo.length && performance.now() - t < 6) todo.shift()(); if (todo.length) setTimeout(work, 10); else made = true; }; if (G.TEST) { while (todo.length) todo.shift()(); made = true; } else work();
  }
  const live = () => ctx?.state === 'running';
  function play(id, { gain = 1, rate = 1, at = 0, pan = 0, to = 'dry' } = {}) { if (G.TEST) log.push([+(G.time.t || 0).toFixed(3), id, +gain.toFixed(2)]); if (!live()) return; const bs = buf[id]; if (!bs || gain < .01) return; const t = ctx.currentTime; for (let i = voices.length - 1; i >= 0; i--) if (voices[i].end < t) voices.splice(i, 1); if (voices.length > 26) { const v = voices.shift(); v.g.gain.setTargetAtTime(0, t, .01); v.s.stop(t + .06); } const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner?.() || ctx.createGain(); if (p.pan) p.pan.value = pan; s.buffer = bs[Math.random() * bs.length | 0]; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(p); p.connect(N[to]); s.start(t + at); voices.push({ s, g, end: t + at + s.buffer.duration / rate }); }
  const tone = (semi, o) => { const oct = clamp(Math.floor(semi / 12) + 1, 0, 3), r = 2 ** ((semi - (oct - 1) * 12) / 12); play('t' + oct, { ...o, rate: (o.rate || 1) * r }); };
  let foot = 1, row = 0;
  function step(e) {
    const w = WHAT.includes(e.what) ? e.what : 'stone', sp = clamp((e.speed || 0) / 22), into = clamp((e.into ?? 4) / 15), k = into > .55 || sp > .7 ? 2 : sp > .3 ? 1 : 0; foot = -foot; lastWhat = w; play(w + k, { gain: .06 + sp * .62 + into * .30, rate: R(.94, 1.06) * (foot > 0 ? 1.03 : .97), pan: foot * .16 });
  }
  function push(e) {
    const w = WHAT.includes(e.what) ? e.what : lastWhat, q = e.q ?? 0; row = G.run?.row ?? row + 1; const semi = note(Math.max(0, row - 1)); if (q > .4) tone(semi, { gain: .10 + .30 * q * q, pan: foot * .1 }); if (q > .85) tone(semi + 7, { gain: .10, at: .012 });
    // the dark ahead answers
    const r = G.run, H = G.hill, h = H?.h; if (!h || !r) return; const v = Math.hypot(r.vx, r.vz) || 1, dx = r.vx / v, dz = r.vz / v, far = 24 + v * 1.4, y0 = h(r.x, r.z), y1 = h(r.x + dx * far, r.z + dz * far), g = clamp((y1 - y0) / far * 1.6, -1, 1), what = H.what?.(r.x + dx * far, r.z + dz * far) || w, falls = g < -.12, rises = g > .10;
    tone(semi + (falls ? -12 : rises ? 12 : 0), { gain: (.05 + .13 * q) * (falls ? 1.3 : .8), at: falls ? .62 : rises ? .34 : .5, to: rises ? 'dry' : 'far', pan: -foot * .4 }); if (what === 'water') for (let i = 0; i < 3; i++) tone(semi + 24, { gain: .03, at: .55 + i * .09, to: 'far', pan: R(-.6, .6) });
  }
  const on = (n, f) => G.events.on(n, f); on('step', step); on('push', push); on('miss', () => { row = 0; play('dull', { gain: .7 }); }); on('fall', () => { row = 0; coal = 2.4; play(lastWhat + '2', { gain: 1, rate: .8 }); play('dull', { gain: 1, rate: .8, at: .09 }); play('sizz', { gain: .5, at: .05 }); }); on('up', () => { play('sizz', { gain: .22, rate: .7 }); });
  // a beacon catches: the whole row at once, from the ground up
  on('beacon', () => { coal = 0; for (let i = 0; i < 9; i++) tone(SCALE[i], { gain: .3, at: i * .11 }); for (const s of [-12, 0, 7, 12]) tone(s, { gain: .4, at: 1.15 }); play('stone2', { gain: 1, rate: .5 }); });
  const wake = () => { if (quiet) return; if (!ctx) build(); if (ctx && ctx.state !== 'running') ctx.resume(); }; for (const e of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(e, wake, { capture: true, passive: true });
  document.addEventListener?.('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return {
    log, wake, get ctx() { return ctx; }, get ready() { return made; }, tap(n) { N?.out.connect(n); }, volume(v) { if (N) N.out.gain.setTargetAtTime(v, ctx.currentTime, .05); },
    frame(dt, real = dt) {
      if (G.hands?.pressed || G.input?.pressed) wake(); if (!live()) return; const r = G.run; if (!r) return; const t = ctx.currentTime, sp = clamp(Math.hypot(r.vx || 0, r.vy || 0, r.vz || 0) / 26), f = clamp(r.fire ?? 0), up = (r.air || 0) > .05; coal = Math.max(0, coal - real);
      wind.f.frequency.setTargetAtTime(190 + sp * 620, t, .12); wind.g.gain.setTargetAtTime(.006 + .55 * sp ** 1.7 * (up ? 1.15 : 1), t, .1); hiss.g.gain.setTargetAtTime(.10 * sp ** 2.6, t, .1); const b = coal > 0 ? .12 : 1; fire.g.gain.setTargetAtTime((.035 + .30 * f) * b, t, coal > 0 ? .03 : .25); fire.f.frequency.setTargetAtTime(260 + 500 * f + sp * 300, t, .15); fire.c.gain.setTargetAtTime((.03 + .16 * f) * (coal > 0 ? .5 : 1), t, .2);
      const L = r.land, tl = up && L && isFinite(L.t) ? L.t : -1; if (tl > .02 && tl < 1.6 && (r.air || 0) > .1) { const semi = note(Math.max(0, r.row || 0)); glide.o.frequency.setTargetAtTime(ROOT * 2 * 2 ** (semi / 12 + tl * .9), t, .012); glide.g.gain.setTargetAtTime(.022 + .03 * clamp(1 - tl * 1.6), t, .03); } else glide.g.gain.setTargetAtTime(0, t, .012);
    },
  };
}
