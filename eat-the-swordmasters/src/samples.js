// Recorded sounds. They are MP3s in sound/ beside the page, and the game is whole without them: whatever is missing, late or broken is made up
// by audio.js the way it always was. audio.js asks here first; nobody else needs to know that this file exists.
// build.mjs looks in sound/ and writes what is there into the page as RECORDED. There is normally nothing. How to make some: sound/README.md.
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  rnd = (a, b) => a + Math.random() * (b - a),
  pow = (dB) => Math.pow(10, dB / 20);
let IX = null, // what there is: { id: { n: [which], kind, db, under, load, as, loop } }
  ac = null,
  small = false; // a phone
const base = 'sound/';
const TUNES = {}, // every tune in score.js that somebody has recorded: { q, f }
  have = new Map(), // file -> { buf, on, end, pk, g, bytes, used, ... }
  dead = new Set(), // asked for once, and not there
  asked = new Map(), // file -> how badly
  kept = new Map(); // tunes that will be wanted soon, not opened yet
let busy = 0,
  sizeFx = 0;
export const has = () => !!IX;
export const about = () => ({ on: !!IX, have: [...have.keys()], dead: [...dead], waiting: asked.size + busy, bytes, fx: sizeFx, music: [...have.values()].reduce((a, r) => a + (r.long ? r.size : 0), 0) }); // prettier-ignore
let bytes = 0; // fetched so far

// ---------------------------------------------------------------- arithmetic, so that node can check it
// where the sound is in the file, and how loud. Files come with a little nothing at the front, and an effect must never be late because of it
export function meter(chs, rate, sharp) {
  const x = chs[0],
    n = x.length;
  let pk = 0,
    at = 0;
  for (let i = 0; i < n; i++) {
    const v = Math.abs(x[i]);
    if (v > pk) ((pk = v), (at = i));
  }
  if (pk < 1e-4) return null;
  let on = 0,
    end = n - 1;
  const lo = pk * (sharp ? 0.2 : 0.03),
    tail = pk * 0.004;
  while (Math.abs(x[on]) < lo) on++;
  while (end > on && Math.abs(x[end]) < tail) end--;
  on = Math.max(0, on - Math.round(rate * (sharp ? 0.0015 : 0.002)));
  // the loudest fiftieth of a second or so, and the average of whatever is not silence
  const W = Math.round(rate * 0.05);
  let sum = 0,
    top = 0,
    all = 0,
    c = 0;
  for (let i = on; i <= end; i++) {
    const q = x[i] * x[i];
    sum += q;
    if (i - on >= W) sum -= x[i - W] * x[i - W];
    if (sum > top) top = sum;
    if (q > 1e-6) ((all += q), c++);
  }
  const dB = (v) => 10 * Math.log10(v + 1e-12);
  return {
    on: on / rate,
    end: (end + 1) / rate,
    pk: at / rate,
    peak: pk,
    top: dB(top / Math.min(W, end - on + 1)),
    mean: dB(all / Math.max(1, c)),
  };
}
// how long a recorded tune is before it is the beginning again: the place near the end that is most like the start. { len, fit }
// It listens in six bands, because a different bar with the same rhythm is not the beginning
export function period(chs, rate, on, end) {
  const x = chs[0],
    D = Math.max(1, Math.round(rate / 11000)), // every third sample or so is enough to hear a tune
    H = Math.round(rate / 100 / D),
    N = Math.floor(((end - on) * rate) / (H * D)),
    K = [90, 180, 360, 720, 1440, 2880].map((f) => 1 - Math.exp((-2 * Math.PI * f * D) / rate)),
    Z = K.length,
    y = new Float32Array(Z),
    e = K.map(() => new Float32Array(N));
  for (let j = 0, s = Math.floor(on * rate); j < N; j++)
    for (let i = 0; i < H; i++) {
      let v = x[s + (j * H + i) * D],
        up = v;
      for (let z = Z - 1; z >= 0; z--) {
        y[z] += K[z] * (up - y[z]);
        const band = up - y[z]; // what this one let go of
        up = y[z];
        e[z][j] += band < 0 ? -band : band;
      }
    }
  const W = Math.min(500, Math.floor(N / 4)),
    first = Math.floor(N * 0.5),
    sum = new Float32Array(N);
  let fit = 0,
    len = 0;
  for (const E of e) for (let j = 0; j < N; j++) sum[j] += E[j];
  const like = (k) => {
    let a = 0,
      b = 0,
      c = 0;
    for (const E of e) {
      // each band against its own average, so that the bass does not decide everything
      let ma = 0,
        mb = 0;
      for (let i = 0; i < W; i += 2) ((ma += E[i]), (mb += E[k + i]));
      ma /= W / 2;
      mb /= W / 2;
      const q = 1 / (ma + mb + 1e-6);
      for (let i = 0; i < W; i += 2) {
        const u = (E[i] - ma) * q,
          v = (E[k + i] - mb) * q;
        a += u * u;
        b += v * v;
        c += u * v;
      }
    }
    let la = 0,
      lb = 0;
    for (let i = 0; i < W; i += 4) ((la += sum[i]), (lb += sum[k + i]));
    // a place where it is fading out is not the beginning either
    return c / Math.sqrt(a * b + 1e-12) - 0.04 * Math.abs(20 * Math.log10((lb + 1e-6) / (la + 1e-6))) + (0.04 * k) / N;
  };
  // roughly, and then exactly
  for (let k = first; k + W < N; k += 2) {
    const c = like(k);
    if (c > fit) ((fit = c), (len = k));
  }
  for (const k of [len - 1, len + 1]) if (k > 0 && k + W < N && like(k) > fit) ((fit = like(k)), (len = k));
  return { len: (len * H * D) / rate, fit };
}
// the same place to the sample, or very nearly
function near(x, rate, on, len) {
  const a = Math.floor(on * rate),
    W = Math.floor(rate * 0.35),
    c = Math.floor((on + len) * rate),
    S = Math.floor(rate * 0.012);
  let best = -1,
    at = 0;
  const go = (from, to, st, hop) => {
    for (let d = from; d <= to; d += st) {
      let s = 0,
        n = 0;
      for (let i = 0; i < W && c + d + i < x.length; i += hop) {
        const v = x[c + d + i];
        s += x[a + i] * v;
        n += v * v;
      }
      const q = s / Math.sqrt(n + 1e-9);
      if (q > best) ((best = q), (at = d));
    }
  };
  go(-S, S, 6, 5);
  go(at - 6, at + 6, 1, 3);
  return (c + at - a) / rate;
}
// folds the end of a recording into its beginning, in place, so that it can go round for ever: whatever padding the file has is never heard.
// Returns { from, a, b }: play from `from`, and go back to a whenever you get to b
export function seam(chs, rate, m, music) {
  let xf, len;
  const L = m.end - m.on;
  if (music) {
    const p = period(chs, rate, m.on, m.end);
    // a hundredth of a second is as near as that gets. The recording itself says the rest
    if (p.fit > 0.5) ((xf = 0.09), (len = near(chs[0], rate, m.on, p.len)));
  }
  if (!len) ((xf = Math.min(music ? 1.6 : 2.5, L / 4)), (len = L - xf));
  const X = Math.floor(xf * rate),
    A = Math.floor(m.on * rate),
    B = Math.min(chs[0].length - X, A + Math.floor(len * rate));
  for (const x of chs)
    for (let i = 0; i < X; i++) {
      const u = ((i / X) * Math.PI) / 2;
      x[B + i] = x[B + i] * Math.cos(u) + x[A + i] * Math.sin(u);
    }
  return { from: m.on, a: (A + X) / rate, b: (B + X) / rate };
}

// ---------------------------------------------------------------- fetching. A few at a time, and what matters first
const file = (id, n) => (n ? `${id}-${n}` : id) + '.mp3',
  entry = (f) => IX[f.replace(/(-\d+)?\.mp3$/, '')];
export function open(ctx) {
  ac = ctx;
  const R = typeof RECORDED === 'undefined' ? null : RECORDED; // eslint-disable-line no-undef
  if (IX || !R || location.protocol === 'file:') return; // a page on a disk may not read its neighbours
  small = matchMedia('(pointer: coarse)').matches || (navigator.deviceMemory || 8) <= 4;
  know(R);
}
// what there is
export function know(j) {
  IX = j;
  for (const id in j) {
    const e = j[id];
    for (const t of e.as || []) {
      const T = (TUNES[t] = TUNES[t] || {});
      if (/_quiet$/.test(id)) T.q = id;
      else T.f = id;
      T.k = T.f || T.q;
      T.pair = !!(T.q && T.f);
    }
  }
  group('start', 5);
}
const want = (f, pr) => {
    if (have.has(f) || dead.has(f) || (asked.get(f) ?? -1) >= pr) return;
    asked.set(f, pr);
    pump();
  },
  files = (id) => (IX[id] ? IX[id].n.map((n) => file(id, n)) : []);
export function group(g, pr) {
  if (IX) for (const id in IX) if (IX[id].load === g && !IX[id].as) files(id).forEach((f) => want(f, pr));
}
// title and shore come through first, and three at a time leaves the game some of the line and most of the machine
function pump() {
  while (busy < 3 && asked.size) {
    let f = null,
      p = -1;
    for (const [k, v] of asked) if (v > p) ((f = k), (p = v));
    asked.delete(f);
    get(f, p);
  }
}
async function get(f, pr) {
  busy++;
  get.now.add(f);
  try {
    let b = kept.get(f);
    if (!b) {
      const r = await fetch(base + f);
      if (!r.ok) throw new Error('' + r.status);
      b = await r.arrayBuffer();
      bytes += b.byteLength;
    }
    kept.delete(f);
    if (pr < 0) kept.set(f, b);
    else await load(f, b);
    // no more than a handful wait with their coats on
    while (kept.size > 6) kept.delete(kept.keys().next().value);
  } catch (e) {
    dead.add(f);
  }
  get.now.delete(f);
  busy--;
  pump();
}
get.now = new Set();
// half the size opened up, and nobody can hear what is missing: MP3s at these rates stop well below 16 kHz
const RATE = () => (small ? 24000 : 32000);
async function load(f, b) {
  const e = entry(f),
    buf = await new OfflineAudioContext(1, 1, RATE()).decodeAudioData(b);
  put(f, e, buf);
}
export function put(f, e, buf) {
  const long = !!(e.as || e.loop),
    rate = buf.sampleRate,
    chs = [...Array(buf.numberOfChannels)].map((_, i) => buf.getChannelData(i)),
    m = meter(chs, rate, e.under > 0 && e.kind === 'hit');
  if (!m) return void dead.add(f);
  let R;
  if (long) {
    const s = e.loop ? seam(chs, rate, m, e.kind === 'music') : null;
    R = { buf, ...m, ...s, long: 1, size: buf.length * 4 * chs.length };
  } else {
    // only the part with the sound in it, and one side of it: where it comes from is decided when it is played
    const keep = e.kind === 'music' ? chs.length : 1,
      a = Math.floor(m.on * rate),
      z = Math.min(buf.length, Math.ceil(m.end * rate)),
      c = ac.createBuffer(keep, Math.max(1, z - a), rate);
    for (let k = 0; k < keep; k++) {
      const y = c.getChannelData(k),
        l = chs[k],
        r = keep === 1 && chs[1] ? chs[1] : l;
      for (let i = 0; i < y.length; i++) y[i] = (l[a + i] + r[a + i]) / 2;
      // no clicks at either end
      const w = Math.min(Math.floor(rate * 0.012), y.length >> 2);
      for (let i = 0; i < w; i++) y[y.length - 1 - i] *= i / w;
      for (let i = 0, u = Math.floor(rate * 0.0007); i < u && i < y.length; i++) y[i] *= i / u;
    }
    R = {
      buf: c,
      ...m,
      pk: m.pk - m.on,
      size: c.length * 4 * keep,
      words: e.kind === 'voice' ? words(c.getChannelData(0), rate) : null,
    };
    sizeFx += R.size;
  }
  R.e = e;
  R.used = ac.currentTime;
  have.set(f, R);
  trim();
}
// where somebody starts to say something after not saying anything
function words(x, rate) {
  const H = Math.floor(rate * 0.02),
    L = [0];
  let q = 0,
    pk = 0;
  for (let i = 0; i < x.length; i += 4) pk = Math.max(pk, Math.abs(x[i]));
  for (let i = 0; i + H < x.length; i += H) {
    let s = 0;
    for (let j = 0; j < H; j += 4) s = Math.max(s, Math.abs(x[i + j]));
    if (s < pk * 0.06) q++;
    else {
      if (q > 4) L.push(Math.max(0, i / rate - 0.01));
      q = 0;
    }
  }
  return L;
}
// a phone has not much room. What has not been heard for longest goes first, and what is needed at the very start stays
function trim() {
  const drop = (pick, cap, size) => {
    while (size() > cap) {
      let w = null;
      for (const [f, r] of have) if (pick(f, r) && (!w || r.used < have.get(w).used)) w = f;
      if (!w) return;
      const r = have.get(w);
      have.delete(w);
      if (!r.long) sizeFx -= r.size;
    }
  };
  drop(
    (f, r) => !r.long && r.e.load !== 'start' && ac.currentTime - r.used > 20,
    (small ? 16 : 48) * 1e6,
    () => sizeFx,
  );
  drop((f, r) => r.long && !playing(f) && ac.currentTime - r.used > 4, (small ? 40 : 130) * 1e6, () => [...have.values()].reduce((a, r) => a + (r.long ? r.size : 0), 0)); // prettier-ignore
}

// ---------------------------------------------------------------- one sound
// how loud a file has to be made to leave the game at the loudness in the list. The rest is what every sound goes through on its way out of audio.js
// (and the limiter at the end adds 2.3 dB to everything it is given)
const OUT = { fx: -3.4, say: 3.8, mus: 13.4 };
const last = {};
// the record, or null, and then it is on its way for next time. which: always the same one, please
function pickOne(id, which) {
  const e = IX && IX[id];
  if (!e) return null;
  const F = files(id),
    ready = F.filter((f) => have.has(f));
  if (ready.length < F.length) F.forEach((f) => want(f, 4));
  if (!ready.length) return null;
  let f = ready[which === undefined ? (Math.random() * ready.length) | 0 : which % ready.length];
  if (which === undefined && ready.length > 1 && f === last[id]) f = ready[(ready.indexOf(f) + 1) % ready.length];
  last[id] = f;
  const r = have.get(f);
  r.used = ac.currentTime;
  return r;
}
// plays it now. It is never later than t. o: rate, g, pre (seconds until the blow that this swing belongs to), bus, which
export function shot(ctx, to, t, id, o = {}) {
  const r = pickOne(id, o.which);
  if (!r) return null;
  const s = ctx.createBufferSource(),
    g = ctx.createGain(),
    rate = o.rate || 1;
  s.buffer = r.buf;
  s.playbackRate.value = rate;
  g.gain.value = pow(r.e.db - (r.e.kind === 'music' || r.e.kind === 'voice' ? r.mean : r.top) + OUT[o.bus || 'fx']) * (o.g ?? 1);
  // no file is allowed to be so quiet that turning it up is mostly hiss, or so peaky that it hits the limiter by itself
  g.gain.value = Math.min(g.gain.value, (1.6 / r.peak) * pow(OUT[o.bus || 'fx'] + 3.4), pow(30));
  s.connect(g);
  g.connect(to);
  // a swing is at its loudest before the blow lands, and not after it
  const from = o.from ?? (o.pre ? Math.max(0, r.pk - (o.pre * 0.8) / rate) : 0);
  s.start(t, from);
  const end = t + (r.buf.duration - from) / rate;
  return { end: o.len ? Math.min(end, t + o.len) : end, under: r.e.under ?? 0, src: s, r };
}
// ---- which recordings make up a sound. S: what the sword is like, m: what the body is made of
const COAST = new Set('hop brolly splice moor skim bellow limp ditto'.split(' ')),
  SCALE = [0, 2, 4, 5, 7, 9, 12],
  BIG = { shell: 1, flesh: 1, bell: 1, wood: 1 };
const cut = (S) =>
  S.m === 'steel' ? (S.w < 0.3 ? 'cut_steel_light' : S.w < 0.72 ? 'cut_steel_mid' : 'cut_steel_heavy') : 'cut_' + S.m;
export function parts(k, o, S, m) {
  const v = rnd(0.95, 1.05),
    g = pow(rnd(-1.2, 0.8));
  if (k === 'hit' || k === 'heavy') {
    const big = k === 'heavy',
      r = v * (big ? 0.94 : o.n === 1 ? 1.06 : 1),
      L = [{ id: cut(S), rate: r, g }];
    if (big) L.push({ id: S.w < 0.3 ? 'hew_light' : S.w < 0.72 ? 'hew_mid' : 'hew_heavy', rate: v, g });
    if (m) L.push({ id: 'body_' + m, rate: rnd(0.93, 1.07) * (big ? 0.88 : 1), g });
    if (S.two) L.push({ id: cut(S), rate: r * 1.09, g: g * 0.5, at: S.two });
    return L;
  }
  if (k === 'swing') {
    const id = o.k
      ? BIG[m]
        ? 'big'
        : m === 'jelly'
          ? 'wet'
          : 'reedy'
      : S.m === 'fire'
        ? 'fire'
        : S.w < 0.3
          ? 'light'
          : S.w < 0.72 && o.n !== 2
            ? 'mid'
            : 'heavy';
    return [{ id: 'swing_' + id, rate: v * (o.n === 1 ? 1.06 : 1), g, pre: o.pre }];
  }
  if (k === 'parry') return [{ id: k, rate: Math.pow(2, SCALE[clamp((o.n || 1) - 1, 0, 6)] / 12) }];
  if (k === 'string' || k === 'blade') return [{ id: k, rate: (k === 'blade' ? 1 : 0.8) + (o.n || 0) * 0.08 }];
  if (k === 'kill') return [{ id: k, rate: v, g }, { id: 'die_' + (COAST.has(o.k) ? 'coast' : o.k), rate: rnd(0.92, 1.1) }]; // prettier-ignore
  if (k === 'bite')
    return m
      ? [
          { id: k, rate: v },
          { id: 'body_' + m, rate: 0.85, g: 0.7 },
        ]
      : [{ id: k, rate: v }];
  if (k === 'fin') return [{ id: IX && IX['fin_' + o.k] ? 'fin_' + o.k : 'fin_other' }];
  if (k === 'tech') return [{ id: IX && IX['tech_' + o.id] ? 'tech_' + o.id : 'tech_any', rate: v }];
  if (k === 'grow') return [{ id: k }, { id: 'stretch', rate: v, g: 0.7 }];
  if (k === 'glint' || k === 'red') return [{ id: k }]; // these always sound the same. That is what they are for
  return [{ id: k, rate: k === 'gong' ? 1 : v, g }];
}
// everything that play() needs: starts what there is, and says how much of the made-up sound to keep. null when there is nothing
export function fx(ctx, to, t, k, o, S, m) {
  if (!IX) return null;
  let under = 1,
    end = 0;
  for (const p of parts(k, o, S, m)) {
    const s = shot(ctx, to, t + (p.at || 0), p.id, p);
    if (!s) continue;
    if (!p.at) under = Math.min(under, s.under);
    end = Math.max(end, s.end);
  }
  return end ? { under, end } : null;
}
// a phrase on top. Seconds, or 0
export function sting(ctx, to, t, k) {
  const s = IX && shot(ctx, to, t, 'sting_' + k, { bus: 'mus' });
  return s ? s.end - t : 0;
}
// somebody says something for sec seconds. The same line is always the same: h is a number made of it
export function voice(ctx, to, t, who, h, sec) {
  const id = 'voice_' + (who === 'thread2' ? 'thread' : who),
    r = IX && pickOne(id, h);
  if (!r) return false;
  const W = r.words.filter((w) => w + sec < r.buf.duration),
    from = W.length ? W[(h >> 5) % W.length] : 0,
    s = shot(ctx, to, t, id, { bus: 'say', which: h, from, len: sec });
  s.src.loop = r.buf.duration - from < sec;
  s.src.stop(t + sec + 0.3);
  return true;
}

// ---------------------------------------------------------------- what goes round and round
let M = null, // the tune: { k, q, f }
  P = null, // the air of the place
  since = 0,
  was = null,
  scene = null;
const playing = (f) => (M && (M.files.includes(f) || M.ids.some((id) => file(id) === f))) || (P && file(P.id) === f);
function round(ctx, to, T, id, bus, fade) {
  const r = have.get(file(id, IX[id].n[0]));
  r.used = ctx.currentTime;
  const s = ctx.createBufferSource(),
    lp = ctx.createBiquadFilter(),
    g = ctx.createGain(),
    v = pow(r.e.db - r.mean + OUT[bus]);
  s.buffer = r.buf;
  s.loop = true;
  s.loopStart = r.a;
  s.loopEnd = r.b;
  lp.type = 'lowpass';
  lp.frequency.value = 16000 > ctx.sampleRate / 2 ? ctx.sampleRate / 2 : 16000;
  lp.Q.value = 0.2;
  g.gain.value = 0;
  s.connect(lp);
  lp.connect(g);
  g.connect(to);
  s.start(T, r.from);
  return { s, g, lp, v, fade, r, lvl: -1 };
}
const level = (x, T, u, tc) => {
    if (x && Math.abs(x.lvl - u) > 0.02) ((x.lvl = u), x.g.gain.setTargetAtTime(x.v * u, T, tc));
  },
  stop = (x, T, tc) => {
    if (!x) return;
    x.g.gain.cancelScheduledValues(T);
    x.g.gain.setTargetAtTime(0, T, tc);
    x.s.stop(T + tc * 7);
    x.s.onended = () => x.g.disconnect();
  },
  ready = (id) => id && have.has(file(id, IX[id].n[0]));
const NEXT = { title: [], shore: ['reeds'], shore2: ['reeds'], shore3: ['reeds'], reeds: ['reed', 'toad', 'abbey'], abbey: ['abbot', 'cook', 'weir'], weir: ['thread', 'puppet', 'deep'], deep: ['lamp', 'moth', 'stair'], stair: ['first', 'up1'], up1: ['upm1', 'upm2', 'up2'], up2: ['upm3', 'upm4', 'up3'], up3: ['upm5', 'uplast'], kid: ['kidduel'] }; // prettier-ignore
// somewhere new: what will be wanted here, and then what will be wanted next
function enter(id) {
  if (scene === id) return;
  scene = id;
  if (id === 'title' || id === 'tide' || id === 'chapter') return; // nothing else until the first hunt, or home
  group(id, 3);
  if (/^shore|^night$/.test(id)) (group('shore', 4), group('kid', 1));
  if (/^(coast|spit|bank|cross)$/.test(id)) group('coast', 3);
  if (/^kid/.test(id)) group('kid', 4);
  if (/^(under|nobody)$/.test(id)) group('under', 4);
  group('fight', 2);
  for (const n of NEXT[id] || []) {
    const t = TUNES[n];
    if (t) for (const f of [t.f, t.q]) if (f) want(file(f, IX[f].n[0]), -1);
  }
}
// called every frame. 1: it is being played, 2: it is nearly here, so wait for it quietly, 0: play it yourself
export function tune(ctx, to, T, id, l, heat) {
  if (!IX) return 0;
  enter(id);
  const t = TUNES[id];
  if (id !== was) ((was = id), (since = T));
  if (M && (!t || M.k !== t.k)) {
    stop(M.q, T, 0.25);
    stop(M.f, T, 0.25);
    M = null;
  }
  if (!t) return 0;
  const ids = [t.f, t.q].filter(Boolean);
  if (!M) {
    ids.forEach((f) => ready(f) || get.now.has(file(f)) || want(file(f, IX[f].n[0]), 9));
    const got = ids.filter(ready);
    if (!got.length) return T - since < 1.2 && !ids.every((f) => dead.has(file(f, IX[f].n[0]))) ? 2 : 0;
    M = { k: t.k, q: null, f: null, hot: false, ids, files: [], late: T - since > 1.2 };
  }
  // the other version may turn up while the first is already playing
  for (const w of ['q', 'f'])
    if (t[w] && !M[w] && ready(t[w])) {
      M[w] = round(ctx, to, T + 0.03, t[w], 'mus');
      M.files.push(file(t[w], IX[t[w]].n[0]));
    }
  // it changes when the fight does, and does not dither about it
  M.hot = l > 0 && heat > (M.hot ? 0.28 : 0.4);
  const tc = M.late ? 0.6 : M.q && M.f && M.q.lvl + M.f.lvl > 0.2 ? 0.35 : 0.04,
    lean = 0.92 + 0.12 * (l ? heat : 0.5);
  M.late = false;
  if (M.q && M.f) {
    level(M.q, T, M.hot ? 0 : 1, tc);
    level(M.f, T, M.hot ? lean : 0, tc);
  } else {
    // only one of them: with a coat over it until it is time
    const x = M.f || M.q,
      dull = M.f && x.r.e.pair && !M.hot ? 1 : 0;
    level(x, T, dull ? 0.7 : lean, tc);
    if (x.dull !== dull)
      ((x.dull = dull), x.lp.frequency.setTargetAtTime(dull ? 1500 : Math.min(16000, ctx.sampleRate / 2), T, 0.4));
  }
  for (const w of ['q', 'f']) if (M[w]) M[w].r.used = ctx.currentTime;
  return 1;
}
// the air of the place. True when it is being played
export function air(ctx, to, T, k) {
  const id = 'air_' + k;
  if (P && P.id !== id) {
    stop(P.x, T, 0.5);
    P = null;
  }
  if (!IX || !IX[id]) return false;
  if (!P) {
    if (!ready(id)) {
      want(file(id, IX[id].n[0]), 6);
      return false;
    }
    P = { id, x: round(ctx, to, T, id, 'mus') };
    level(P.x, T, 1, 0.8);
  }
  P.x.r.used = ctx.currentTime;
  return true;
}
// for rendering on the side: a player with nothing playing, and then the old one back again
export function aside() {
  const o = [M, P, since, was, scene];
  M = P = was = scene = null;
  since = 0;
  return () => ([M, P, since, was, scene] = o);
}
