// All sound is synthesised. Starts on the first click or key press.
let off = false,
  ac,
  master,
  mus,
  sfx,
  noise;
const rnd = (a, b) => a + Math.random() * (b - a);
export const vol = { music: 0.6, sfx: 0.8 };
// offline render used by test/audio.mjs: returns peak and loudness, so levels can be checked without ears
export async function measure(sec, fill) {
  const keep = [ac, master, mus, sfx, noise, next, st];
  const o = new OfflineAudioContext(1, 44100 * sec, 44100);
  setup(o);
  off = true;
  next = 0.05;
  st = 0;
  fill(play, tick, music);
  off = false;
  const b = (await o.startRendering()).getChannelData(0);
  [ac, master, mus, sfx, noise, next, st] = keep;
  let pk = 0,
    e = 0,
    n = 0,
    z = 0;
  for (let i = 0; i < b.length; i++) {
    const v = Math.abs(b[i]);
    if (v > pk) pk = v;
    if (v > 0.002) {
      e += v * v;
      n++;
    }
    if (i && b[i] > 0 !== b[i - 1] > 0) z++;
  }
  return {
    peak: +pk.toFixed(2),
    db: +(10 * Math.log10(e / Math.max(1, n) + 1e-9)).toFixed(1),
    sec: +(n / 44100).toFixed(2),
    hz: Math.round(z / 2 / Math.max(0.01, n / 44100)),
  };
}
export function start() {
  if (ac) {
    ac.resume && ac.resume().catch(() => {});
    return;
  }
  try {
    setup(new (window.AudioContext || window.webkitAudioContext)());
  } catch (e) {
    ac = null;
  }
}
function setup(ctx) {
  ac = ctx;
  const cp = ac.createDynamicsCompressor();
  cp.threshold.value = -14;
  cp.ratio.value = 5;
  cp.connect(ac.destination);
  master = ac.createGain();
  master.gain.value = 0.9;
  master.connect(cp);
  mus = ac.createGain();
  sfx = ac.createGain();
  mus.connect(master);
  sfx.connect(master);
  setVol();
  const n = ac.sampleRate;
  noise = ac.createBuffer(1, n, n);
  const d = noise.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  next = ac.currentTime + 0.1;
}
export function setVol() {
  if (mus) {
    mus.gain.value = vol.music * 0.42;
    sfx.gain.value = vol.sfx * 2.2;
  }
}
function tone(f, t, d, o = {}) {
  const g = ac.createGain(),
    s = ac.createOscillator();
  s.type = o.w || 'sine';
  s.frequency.setValueAtTime(f, t);
  if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + (o.ft || d));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime((o.g || 0.3) * (o.to ? 1 : boost), t + (o.a || 0.003));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(g);
  g.connect(o.to || sfx);
  s.start(t);
  s.stop(t + d + 0.02);
}
function nz(t, d, f, o = {}) {
  const s = ac.createBufferSource(),
    b = ac.createBiquadFilter(),
    g = ac.createGain();
  s.buffer = noise;
  b.type = o.ty || 'bandpass';
  b.frequency.setValueAtTime(f, t);
  if (o.f2) b.frequency.exponentialRampToValueAtTime(o.f2, t + d);
  b.Q.value = o.q || 1;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime((o.g || 0.3) * (o.to ? 1 : boost), t + (o.a || 0.004));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(b);
  b.connect(g);
  g.connect(o.to || sfx);
  s.start(t, Math.random() * 0.5);
  s.stop(t + d + 0.02);
}
// evened out from measured loudness (test/audio.mjs). The warning cues are deliberately the loudest things after a parry.
const BOOST = {
  swing: 2.4,
  glint: 3.2,
  red: 2.2,
  dash: 2.6,
  slip: 2.6,
  shot: 5,
  eat: 2.6,
  hit: 1.8,
  ward: 1.4,
  block: 1.6,
  empty: 2,
  charge: 1.5,
  heal: 1.5,
  kill: 1.6,
  heavy: 1.4,
  parry: 1.6,
  tech: 1.4,
  hurt: 1.5,
};
let boost = 1;
export function play(k, o = {}) {
  if (!ac || (!off && ac.state !== 'running')) return;
  const t = (o.at || 0) + ac.currentTime + 0.001,
    p = rnd(0.95, 1.05);
  boost = BOOST[k] || 1;
  switch (k) {
    case 'swing':
      nz(t, 0.16, 900 * p, { f2: 2600 + (o.n || 0) * 500, g: 0.22, q: 1.4, a: 0.03 });
      break;
    case 'hit':
      nz(t, 0.07, 2600, { g: 0.4, q: 0.7 });
      tone(170 * p, t, 0.13, { f2: 60, g: 0.5, w: 'triangle' });
      nz(t + 0.02, 0.12, 420, { g: 0.25, q: 2 });
      break;
    case 'heavy':
      nz(t, 0.12, 1800, { g: 0.5, q: 0.6 });
      tone(130 * p, t, 0.26, { f2: 38, g: 0.8 });
      nz(t + 0.02, 0.2, 300, { g: 0.4, q: 1.5 });
      break;
    case 'parry':
      [1, 2.76, 4.07, 5.4, 8.1].forEach((m, i) =>
        tone(660 * m * p, t, 0.55 - i * 0.07, { g: 0.24 / (i + 1), w: i ? 'sine' : 'triangle' }),
      );
      nz(t, 0.05, 6000, { g: 0.5, q: 0.5 });
      tone(120, t, 0.16, { f2: 50, g: 0.5 });
      break;
    case 'ward':
      tone(420 * p, t, 0.16, { g: 0.2, w: 'square' });
      nz(t, 0.05, 3000, { g: 0.3 });
      break;
    case 'block':
      tone(220 * p, t, 0.15, { g: 0.3, w: 'square', f2: 150 });
      nz(t, 0.08, 1500, { g: 0.3 });
      break;
    case 'glint':
      tone(1980, t, 0.2, { g: 0.13 });
      tone(2970, t + 0.02, 0.24, { g: 0.09 });
      break;
    case 'red':
      tone(196, t, 0.3, { g: 0.22, w: 'sawtooth', f2: 233 });
      tone(277, t, 0.3, { g: 0.16, w: 'sawtooth', f2: 311 });
      break;
    case 'dash':
      nz(t, 0.2, 500, { f2: 1700, g: 0.3, q: 0.8, a: 0.02 });
      tone(240, t, 0.12, { f2: 90, g: 0.15 });
      break;
    case 'slip':
      tone(880, t, 0.25, { f2: 1760, g: 0.13 });
      break;
    case 'hurt':
      tone(210, t, 0.3, { f2: 60, g: 0.55, w: 'sawtooth' });
      nz(t, 0.2, 500, { g: 0.5, q: 0.7 });
      break;
    case 'break':
      tone(90, t, 0.6, { f2: 30, g: 0.9 });
      nz(t, 0.35, 3800, { f2: 300, g: 0.5, q: 0.6 });
      [1, 1.5, 2.1].forEach((m) => tone(300 * m, t, 0.5, { g: 0.12, w: 'triangle' }));
      break;
    case 'eat':
      for (let i = 0; i < 5; i++) nz(t + i * 0.07, 0.09, rnd(250, 700), { f2: rnd(150, 900), g: 0.4, q: 5 });
      break;
    case 'bite':
      tone(110, t, 0.3, { f2: 40, g: 0.8 });
      nz(t, 0.18, 700, { f2: 160, g: 0.7, q: 3 });
      nz(t + 0.09, 0.2, 340, { f2: 900, g: 0.4, q: 7 });
      break;
    case 'tech':
      tone(110, t, 0.5, { f2: 440, g: 0.3, w: 'sawtooth' });
      nz(t, 0.45, 400, { f2: 3400, g: 0.4, q: 0.8 });
      break;
    case 'kill':
      nz(t, 0.3, 500, { f2: 120, g: 0.45, q: 2 });
      tone(150, t, 0.25, { f2: 40, g: 0.4 });
      break;
    case 'boom':
      tone(80, t, 0.4, { f2: 30, g: 0.8 });
      nz(t, 0.25, 600, { f2: 120, g: 0.4 });
      break;
    case 'shot':
      tone(520 * p, t, 0.14, { f2: 260, g: 0.14, w: 'triangle' });
      break;
    case 'charge':
      tone(660, t, 0.14, { g: 0.12 });
      tone(990, t + 0.07, 0.2, { g: 0.12 });
      break;
    case 'heal':
      [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.05, 0.25, { g: 0.09 }));
      break;
    case 'empty':
      tone(140, t, 0.1, { g: 0.2, w: 'square' });
      break;
    case 'ui':
      tone(520, t, 0.07, { g: 0.1, w: 'triangle' });
      break;
    case 'ok':
      tone(392, t, 0.1, { g: 0.14, w: 'triangle' });
      tone(587, t + 0.05, 0.16, { g: 0.14, w: 'triangle' });
      break;
    case 'gong':
      [1, 1.48, 2.3, 3.1].forEach((m, i) => tone(98 * m, t, 2.4 - i * 0.4, { g: 0.32 / (i + 1) }));
      nz(t, 0.7, 900, { f2: 200, g: 0.2 });
      break;
    case 'win':
      [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * 0.09, 0.5, { g: 0.13, w: 'triangle' }));
      break;
  }
}
// music: drums, bass and a plucked line. Drums join in a fight, the lead joins for masters.
const SC = {
    tide: [0, 2, 5, 7, 9],
    reeds: [0, 2, 5, 7, 9],
    abbey: [0, 1, 5, 7, 8],
    weir: [0, 3, 5, 7, 10],
    deep: [0, 1, 4, 7, 8],
    stair: [0, 1, 5, 6, 10],
  },
  RT = { tide: 50, reeds: 50, abbey: 45, weir: 47, deep: 43, stair: 48 },
  BPM = { tide: 84, reeds: 104, abbey: 96, weir: 118, deep: 108, stair: 126 };
let next = 0,
  st = 0,
  floor = 'tide',
  lvl = 0,
  mel = 2;
export function music(f, l) {
  floor = f;
  lvl = l;
}
export function tick(at) {
  if (!ac || (!off && ac.state !== 'running')) return;
  const T = at ?? ac.currentTime;
  if (next < T - 0.3) next = T + 0.05;
  while (next < T + 0.15) {
    const s = st % 16,
      bar = (st / 16) | 0,
      sc = SC[floor],
      rt = RT[floor] + (bar % 8 >= 6 ? -2 : bar % 8 >= 4 ? 3 : 0),
      hz = (n) => 440 * Math.pow(2, (n - 69) / 12),
      t = next,
      o = { to: mus };
    if (lvl > 0) {
      if (s === 0 || s === 10 || (lvl > 1 && s === 6)) {
        tone(92, t, 0.32, { f2: 42, g: 0.75, ...o });
        nz(t, 0.05, 1200, { g: 0.16, ...o });
      }
      if (s === 4 || s === 12) {
        nz(t, 0.14, 1900, { g: 0.24, q: 0.7, ...o });
        tone(190, t, 0.12, { f2: 110, g: 0.25, ...o });
      }
      if (s % 2 === 0 || (lvl > 1 && s % 4 === 3)) nz(t, 0.035, 8200, { g: s % 4 === 2 ? 0.1 : 0.05, ty: 'highpass', ...o });
      if (lvl > 1 && (s === 14 || s === 15) && bar % 2) tone(150 - (s - 14) * 30, t, 0.16, { f2: 60, g: 0.45, ...o });
    }
    if ([0, 3, 6, 8, 11, 14][lvl ? [0, 3, 6, 8, 11, 14].indexOf(s) : s === 0 ? 0 : s === 8 ? 3 : -1] === s)
      tone(hz(rt - 12 + (s === 11 ? sc[2] : s === 6 ? 12 : 0)), t, 0.24, { g: 0.32, w: 'triangle', ...o });
    if (s === 0 && bar % 2 === 0)
      [0, 7, 12 + sc[2 + (bar % 3 ? 0 : 1)]].forEach((n) => tone(hz(rt + n), t, 3.4, { g: 0.045, a: 0.6, w: 'sawtooth', ...o }));
    if (Math.random() < [0.2, 0.32, 0.5][lvl] * (s % 2 ? 0.45 : 1)) {
      mel = Math.max(0, Math.min(9, mel + ((Math.random() * 5) | 0) - 2));
      const n = rt + 24 + sc[mel % 5] + 12 * ((mel / 5) | 0);
      tone(hz(n), t, 0.5, { g: 0.12, w: 'triangle', a: 0.002, ...o });
      tone(hz(n) * 2.01, t, 0.2, { g: 0.05, ...o });
    }
    next += 60 / BPM[floor] / 4;
    st++;
  }
}
