/** What each city sounds like: a whistle and boots; a bell, spoons and somebody counting; hammers, a saw, a call and its answer. (sound/foley.js has the kit.) */
import { FOLEY } from '../../sound/foley.js';
import { makeRng, puff, ring } from '../../sound/dsp.js';

const buf = (sr, s) => new Float32Array(Math.ceil(sr * s));
Object.assign(FOLEY, {
  watchWhistle: { n: 2, sr: 32000, *make(sr, i) { // two notes with a pea in it
    const long = i ? 0.9 : 0.34, o = buf(sr, long + 0.42), r = makeRng(700 + i); let ph = 0; for (const [at, d, f] of i ? [[0, long, 2350]] : [[0, 0.14, 2350], [0.2, long, 2480]]) for (let n = 0; n < d * sr; n++) { const t = n / sr, e = Math.min(1, t / 0.012) * Math.min(1, (d - t) / 0.05), w = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 31); ph += (f + 70 * w) / sr * 2 * Math.PI; o[Math.floor(at * sr) + n] += e * (0.55 + 0.45 * w) * (Math.sin(ph) + 0.25 * Math.sin(ph * 2.01)) * 0.3 + e * (r.next() - 0.5) * 0.05; if ((n & 8191) === 0) yield; }
    return o; } },
  boots: { n: 3, sr: 32000, *make(sr, i) { const o = buf(sr, 0.3), r = makeRng(720 + i); for (const at of [0, 0.016 + i * 0.004]) { yield* puff(o, sr, r, { at, dur: 0.05, amp: 0.5, lo: 90, hi: 1900, att: 0.001, curve: 5 }); yield* ring(o, sr, 92 + i * 6, 0.35, 0.09, { at, att: 0.001 }); } return o; } },
  shareBell: { n: 2, sr: 44100, *make(sr, i) { const o = buf(sr, 2.6); for (const [f, a, t] of [[784, 1, 1.7], [789, 0.6, 1.5], [1568, 0.55, 1.1], [1880, 0.4, 0.8], [2350, 0.34, 0.6], [3180, 0.2, 0.35], [4400, 0.12, 0.2]]) yield* ring(o, sr, f * (1 + i * 0.004), a * 0.24, t, { at: 0, att: 0.001 }); return o; } },
  spoon: { n: 4, sr: 32000, *make(sr, i) { const o = buf(sr, 0.35); for (const [at, k] of [[0, 1], [0.09 + i * 0.02, 0.6]]) for (const [f, a, t] of [[2600 + i * 240, 0.5, 0.12], [4100 + i * 150, 0.3, 0.07], [1450 + i * 90, 0.3, 0.1]]) yield* ring(o, sr, f, a * k * 0.4, t, { at, att: 0.0008 }); return o; } },
  saw: { n: 3, sr: 32000, *make(sr, i) { const o = buf(sr, 1.5), r = makeRng(740 + i); for (const [at, dir] of [[0, 1], [0.36, 0], [0.74, 1], [1.1, 0]]) { const d = 0.3; let z = 0; for (let n = 0; n < d * sr; n++) { const t = n / sr, e = Math.sin(Math.PI * t / d) ** 0.8, w = r.next() * 2 - 1, f = dir ? 0.42 : 0.3; z += (w - z) * f; const teeth = 0.55 + 0.45 * Math.sin(t * 2 * Math.PI * (dir ? 96 : 78)); o[Math.floor(at * sr) + n] += (w - z) * e * teeth * (dir ? 0.3 : 0.19); } yield; } return o; } },
  hammer: { n: 3, sr: 32000, *make(sr, i) { const o = buf(sr, 0.4), r = makeRng(760 + i); yield* puff(o, sr, r, { at: 0, dur: 0.02, amp: 0.5, lo: 700, hi: 5200, att: 0.0005, curve: 6 }); for (const [f, a, t] of [[320 + i * 30, 0.7, 0.07], [610 + i * 40, 0.45, 0.05], [1240, 0.2, 0.03]]) yield* ring(o, sr, f, a * 0.5, t, { at: 0, att: 0.0008 }); return o; } },
});

const rnd = Math.random;
/** Called every frame while she is out of doors. at(name, x, z, { gain, ref, rate, t }). */
export class Noise {
  constructor(rule) { this.rule = rule; this.n = { a: 3, b: 6, c: 2, step: 0 }; this.march = null; }
  at(name, x, z, o) { this.rule.G.life?.noise(name, x, z, { ref: 6, ...o }); }
  ring(times = 7) { const b = this.rule.place('bell').pos, t = this.rule.G.sound?.ctx?.currentTime || 0; for (let i = 0; i < times; i++) this.at('shareBell', b.x, b.z, { gain: 0.5 - i * 0.02, ref: 9, t: t + i * 0.42 }); }
  whistle(id, long) { const p = this.rule.place(id || 'sentry:north')?.pos; if (p) this.at('watchWhistle', p.x, p.z, { gain: 0.3, ref: 8, rate: long ? 0.97 : 1.02 }); }
  update(dt) {
    const R = this.rule, G = R.G, S = G.sound, n = this.n, h = G.hour, w = R.who; if (!S?._live || R.stage < 2 || G.player.pos.x > 500 || G.player.pos.x < -56 || G.wait?.on || G.day >= 100 && h > 19) return;
    const now = S.ctx.currentTime, day = h > 6.5 && h < 20, tired = R.stage >= 3 ? 1.7 : 1;
    if (w === 'watch') {
      if ((n.a -= dt) < 0) { n.a = (24 + rnd() * 34) * tired; if (day || rnd() < 0.5) this.whistle(['sentry:north', 'sentry:west', 'sentry:south'][Math.floor(rnd() * 3)], rnd() < 0.4); }
      if (!this.march && (n.b -= dt) < 0) { n.b = 18 + rnd() * 26; const s = R.ropes[Math.floor(rnd() * R.ropes.length)]; if (s) this.march = { s, d: 5, t: 0 }; } // a pair of them, in step, down one of the kept streets and away
      if (this.march && (this.march.t -= dt) < 0) { const m = this.march; m.t = 0.56; m.d += 0.8; if (m.d > 22) this.march = null; else this.at('boots', m.s.pos.x + m.s.out.x * m.d, m.s.pos.z + m.s.out.z * m.d, { gain: 0.34, ref: 6, rate: 0.96 + (m.k = !m.k) * 0.07 }); }
    } else if (w === 'share' || (w === 'all' && G.day >= 97)) {
      if (day && (n.a -= dt) < 0) { n.a = (0.7 + rnd() * 3.4) * (h > 11.8 && h < 14.4 ? 0.45 : 1.5) * tired; const p = R.place(`seat:${Math.floor(rnd() * 16)}`).pos; this.at(rnd() < 0.7 ? 'spoon' : 'mug', p.x, p.z, { gain: 0.13, ref: 3.5, rate: 0.94 + rnd() * 0.14 }); }
    } else if (w === 'mend') {
      if (day && (n.a -= dt) < 0) { n.a = (3.5 + rnd() * 7) * tired; const q = [[9.6, 6.1], [0, 5.5], [-15.6, -6.2], [15.4, -7.4]][Math.floor(rnd() * 4)], k = 2 + Math.floor(rnd() * 3), a = now + 0.03; for (let i = 0; i < k; i++) this.at('hammer', q[0], q[1], { gain: 0.3, ref: 5, t: a + i * 0.43, rate: 0.97 + rnd() * 0.05 }); const o = [-q[0] * 0.8, -q[1]]; if (rnd() < 0.6) for (let i = 0; i < 2; i++) this.at('hammer', o[0], o[1], { gain: 0.2, ref: 5, t: a + k * 0.43 + 0.5 + i * 0.43, rate: 0.84 }); } // a call, and an answer from the other side
      if (day && (n.b -= dt) < 0) { n.b = (7 + rnd() * 10) * tired; const c = 1 + Math.floor(rnd() * 3); for (let i = 0; i < c; i++) this.at('saw', 9.6, 6.1, { gain: 0.22, ref: 4.5, t: now + 0.05 + i * 1.46, rate: 0.95 + rnd() * 0.08 }); }
    }
  }
}
