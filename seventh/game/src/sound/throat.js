// One throat, computed: a buzz, breath, three moving mouth filters, a roughness knob. No recording, no library, no browser needed. (Finn)
// throat(rate).say('uhoh', who, {energy, seed, wobble(t), squeeze(t), cut}) -> Float32Array mono. who = {size .7..1.4, speed, tune, rasp, nose}
const VOW = { a: [760, 1180, 2550], e: [480, 1900, 2600], i: [300, 2250, 3000], o: [470, 860, 2450], u: [320, 720, 2350], m: [250, 950, 2100], y: [310, 1750, 2300], w: [300, 640, 2200], '@': [520, 1350, 2450] };
// syllable: [onset, mouth from, mouth to, seconds, melody from, melody to (half tones), loudness, roughness, breath]
export const WORDS = {
  come:  [['p', 'i', 'a', .13, 0, 5, .9, 0, .1], ['', 'a', 'a', .1, 5, 7, 1, 0, .1], ['b', 'o', 'u', .2, 9, 4, 1, 0, .1]],
  yes:   [['m', 'm', '@', .09, 0, 3, .7, 0, .1], ['m', '@', 'a', .16, 7, 9, .9, 0, .1]],
  no:    [['n', '@', 'a', .12, 4, 2, .9, .1, .1], ['n', 'a', 'o', .24, 2, -4, .9, .15, .1]],
  mine:  [['m', 'i', 'i', .1, 8, 9, 1, 0, .05], ['m', 'i', 'i', .1, 9, 10, 1, 0, .05], ['m', 'i', 'a', .22, 12, 7, 1, .1, .05]],
  heavy: [['g', '@', '@', .5, -5, -1, .6, .5, .5], ['', '@', 'a', .5, -1, 6, .9, .7, .5], ['h', 'o', 'u', .3, 2, -8, .7, .1, .7]],
  uhoh:  [['', '@', '@', .13, 5, 4, .8, 0, .1], ['-', '@', '@', .11, 0, 0, 0, 0, 0], ['', 'o', 'u', .3, -1, -3, .8, .05, .15]],
  help:  [['h', 'e', 'a', .16, 10, 15, 1, .4, .2], ['', 'a', 'a', .75, 17, 13, 1, 1, .15]],
  fall:  [['w', 'o', 'a', .22, 5, 12, 1, .2, .1], ['', 'a', 'o', 1.9, 17, -6, 1, .7, .15]],
  phew:  [['p', 'u', 'u', .1, 4, 3, .6, 0, 1], ['', 'y', 'u', .5, 3, -7, .8, 0, 1.3]],
  laugh: [['h', '@', 'a', .11, 5, 6, .8, .15, .9], ['h', 'a', 'a', .1, 8, 6, 1, .2, .8], ['h', 'a', 'a', .1, 7, 5, .9, .2, .8], ['h', 'a', '@', .12, 5, 2, .7, .2, .9], ['h', '@', '@', .13, 3, 0, .5, .15, 1]],
  ow:    [['', 'a', 'u', .28, 12, 1, 1, .6, .1]], what: [['h', 'w', 'a', .22, 0, 9, .8, 0, .2]],
};
const lerp = (a, b, k) => a + (b - a) * k, sm = k => k * k * (3 - 2 * k), rng = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6d2b79f5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296);
export function throat(rate = 24000) {
  function voice(syl, who = {}, o = {}) {
    const { size = 1, speed = 1, tune = 0, rasp = 0, nose = 0 } = who, E = o.energy ?? 1, R = rng((o.seed ?? 1) * 7919 + 17), pre = .01, total = syl.reduce((a, s) => a + s[3] / speed + .012, pre) + .12, n = Math.ceil(total * rate), out = new Float32Array(n), base = 175 / size * 2 ** (tune / 12);
    let ph = 0, rp = 0, i = Math.floor(pre * rate), jit = 0, lastN = 0, drift = 0; const F = [[0, 0], [0, 0], [0, 0]], C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], vary = () => (R() - .5) * 2; let mout = 0, dc = 0;
    for (const [on, v1, v2, sec, p1, p2, amp, rough, br] of syl) {
      const len = Math.floor(sec / speed * (1 + vary() * .1) * rate), A = VOW[v1], B = VOW[v2], hop = on === 'p' || on === 'b' || on === 'g' ? .03 : 0, dp = vary() * .8, P1 = p1 * (.7 + .5 * E) + dp, P2 = p2 * (.7 + .5 * E) + dp; const shut = Math.floor(hop * rate);
      if (hop) { for (let k = 0; k < shut && i < n; k++, i++) out[i] += k > shut - 90 ? vary() * .25 * (on === 'p' ? 1 : .5) * (1 - (shut - k) / 90) : 0; }
      for (let k = 0; k < len && i < n; k++, i++) {
        const q = k / len, t = i / rate, sq = o.squeeze ? o.squeeze(t) : 0, wb = o.wobble ? o.wobble(t) : 0;
        if (k % 32 === 0) { const g = sm(Math.min(1, q * 1.4)), nas = on === 'm' || on === 'n' ? Math.max(0, 1 - q * len / rate / .05) : 0; drift += vary() * .06; drift *= .97; for (let f = 0; f < 3; f++) { const open = 1 + (f === 0 ? .25 * (E - 1) : 0) - (f ? 0 : sq * .45); let hz = lerp(lerp(A[f], B[f], g), VOW.m[f], nas) / size ** .85 * open; hz = Math.min(hz * (1 + .02 * drift), rate * .45); const bw = [80, 110, 170][f] * (1 + rough * .8), r = Math.exp(-Math.PI * bw / rate); C[f][0] = 2 * r * Math.cos(6.28318 * hz / rate); C[f][1] = -r * r; C[f][2] = (1 - r * r) * Math.sin(6.28318 * hz / rate) * 1.4; } }
        jit += (vary() * (.004 + .02 * (rough + rasp)) - jit) * .02; const vib = Math.sin(t * 34) * .012 * Math.min(1, q * 3) * (sec > .4 ? 1 : 0), hz = base * 2 ** ((lerp(P1, P2, q) + wb * 3 + sq * 7 + drift * .25) / 12) * (1 + jit * 4 + vib);
        ph += hz / rate; if (ph >= 1) ph -= 1; const ro = Math.min(1, rough + rasp * .5); rp += (62 + 25 * drift) / rate; if (rp > 1) rp -= 1; const tr = 1 - ro * .75 * (.5 + .5 * Math.sin(rp * 6.283)), sub = 1 - ro * .3 * (Math.floor(rp * 2) % 2);
        const open_ = ph < .62 ? Math.sin(Math.PI * ph / .62) ** 2 : 0, puls = open_ - (ph > .5 && ph < .62 ? (ph - .5) * 7 : 0); const noise = vary(); lastN = lastN * .35 + noise * .65; const env = Math.min(1, k / (rate * (on === 'h' ? .035 : .012))) * Math.min(1, (len - k) / (rate * .03)), h = on === 'h' ? Math.max(0, 1 - k / (rate * .05)) : 0;
        let x = (puls * .9 * tr * sub * (1 - h) * (br > 1 ? .25 : 1) + lastN * (.05 + .5 * br * (.4 + open_) + .6 * h)) * amp * env * (.45 + .55 * E); dc += (x - dc) * .004; x -= dc;
        let s = 0, y = x; for (let f = 0; f < 3; f++) { const z = F[f], v = C[f][2] * y + C[f][0] * z[0] + C[f][1] * z[1]; z[1] = z[0]; z[0] = v; s += v * [1, 1.1, .9][f] * (f ? .55 + .6 * (1 - nose) : 1) * (f === 1 ? -1 : 1); } mout += (s - mout) * .85; out[i] = Math.tanh((s + x * .12 + (s - mout) * 1.2) * (1.5 + ro * 1.2)) * .85;
      }
      i += Math.floor(.012 * rate);
    }
    if (o.cut) { const c = Math.floor(o.cut * rate); for (let k = Math.max(0, c - 40); k < n; k++) out[k] = k < c ? out[k] * (c - k) / 40 : 0; return out.slice(0, c); } return out;
  }
  return { say: (w, who, o) => voice(WORDS[w], who, o), voice, WORDS,
    // a hum while all is well: a small tune of its own, never quite the same
    hum(who, bars = 8, seed = 3) { const R = rng(seed * 31 + 5), S = [0, 2, 4, 7, 9, 7, 4, 2, 5, 12]; let j = 0; return voice(Array.from({ length: bars }, (_, i) => { j = Math.max(0, Math.min(9, j + Math.round((R() - .45) * 4))); return ['m', 'm', R() < .3 ? 'u' : 'm', R() < .3 ? .36 : .18, S[j], S[j], .45, 0, .05]; }), who, { seed }); } };
}
export const CREW = { big: { size: 1.45, speed: .8, tune: -3, rasp: .25, nose: .2 }, mid: { size: 1, speed: 1, tune: 0, rasp: .05, nose: .8 }, small: { size: .66, speed: 1.3, tune: 2, rasp: 0, nose: 0 } };
