/**
 * The conductor. Decides what should be playing from what is happening, and plays it: notes are handed
 * to the audio clock more than a second before they sound, so a dropped frame is never heard.
 *
 * A Performance runs one cue (cues.js) on its own fader, with a fader for each of the cue's layers.
 * Score decides between them. Most of the time the answer is nothing: the theme visits, and leaves.
 */
import { clamp, makeRng } from './dsp.js';
import { CUES, ENDINGS, silence } from './cues.js';
import { winding } from './score.js';

const AHEAD = 1.4;
const SOFT = { piano: 1, pluck: 1, brass: 1 }; // quieter notes on these are darker ones too

export class Performance {
  constructor(S, cue, gen, { gain = 1, to } = {}) {
    this.S = S; this.cue = cue; this.gen = gen; this.out = S.ctx.createGain(); this.out.gain.value = gain; this.out.connect(to || S.mix.music);
    this.layers = {}; this.levels = {}; this.queue = []; this.cursor = S.ctx.currentTime + 0.12; this.ended = false; this.live = []; this.notes = 0;
  }
  /** Bring a layer in or out. */
  layer(name, v, tc = 0.5) {
    if (this.levels[name] === v) return; this.levels[name] = v;
    const g = this.layers[name]; if (g) g.gain.setTargetAtTime(v, this.S.ctx.currentTime, tc);
  }
  _dest(L) { if (!L) return this.out; if (!this.layers[L]) { const g = this.S.ctx.createGain(); g.gain.value = this.levels[L] ?? 1; g.connect(this.out); this.layers[L] = g; } return this.layers[L]; }

  pump(ahead = AHEAD) {
    if (this.stopped) return; const now = this.S.ctx.currentTime, to = now + ahead;
    // the tab slept or a frame took seconds: carry on from here rather than catch up all at once
    const late = this.queue.length ? now - this.queue[0].t : now - this.cursor; if (late > 0.25) { for (const e of this.queue) e.t += late + 0.1; this.cursor += late + 0.1; }
    while (!this.ended && this.cursor < to) {
      const s = this.gen.next(); if (s.done) { this.ended = true; break; }
      if (s.value.rest) { this.cursor += s.value.rest; continue; }
      this.bars = [this.bars?.[1], { t: this.cursor, len: s.value.len, C: s.value.C, V: s.value.V }]; for (const e of s.value.ev) { e.t += this.cursor; this.queue.push(e); } this.cursor += s.value.len;
    }
    let i = 0; for (; i < this.queue.length && this.queue[i].t < to; i++) this._note(this.queue[i]); if (i) this.queue.splice(0, i);
    if (this.live.length > 60) this.live = this.live.filter((h) => h.end > now);
  }
  _note(e) {
    const { S } = this, n = S.bank.note(e.i, e.m); if (!n) return;
    const I = n.I, drum = I.roots.length === 1, sag = drum ? 1 : S.sag, v = clamp(e.v, 0, 1.2), f = 440 * 2 ** ((e.m - 69) / 12);
    const lp = e.lp || (SOFT[e.i] && !I.loop && v < 0.6 ? Math.max(f * 2.5, 700 + v * v * 14000) : 0);
    const h = S.mix.play(n.buf, { t: e.t, rate: n.rate * sag, gain: v * v * I.gain * 1.6 + v * I.gain * 0.3, pan: e.p, to: this._dest(e.L), dur: I.rings ? 0 : e.d, att: e.att ?? (I.loop ? Math.min(I.att, e.d * 0.6) : 0), rel: e.rel ?? I.rel, loop: !!I.loop, lp, pri: 3 });
    if (h) { this.live.push(h); this.notes++; this.tail = Math.max(this.tail || 0, Math.min(h.end, e.t + e.d + 3)); }
  }
  get playing() { return !this.stopped && (!this.ended || this.queue.length > 0 || this.S.ctx.currentTime < (this.tail || 0) - 1); }
  /** Fade away over about `s` seconds and let go of everything. */
  stop(s = 2.5) {
    if (this.stopped) return; this.stopped = true; this.queue.length = 0; const now = this.S.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now); this.out.gain.setTargetAtTime(0, now, s / 4);
    for (const h of this.live) if (h.end > now) h.stop(Math.max(0.05, s));
    this.gone = now + s * 1.6 + 0.1;
  }
  free() { this.out.disconnect(); for (const g of Object.values(this.layers)) g.disconnect(); }
}

/** Scenes the campaign plays (script.js), by how they feel. The rest go unaccompanied. */
const SAD = new Set(['corra', 'cart', 'grating', 'elspeth', 'costList', 'lineTold', 'lineGiven', 'lineKept', 'confession', 'letter', 'pencil', 'forFen', 'night', 'reckoning', 'box']);
const WARM = new Set(['keep', 'tamsin', 'brann', 'envelope', 'envelope2', 'crew', 'mender', 'deliver', 'collect', 'effects', 'satchel', 'lastorders', 'lanterns']);
export const moodOf = (beat) => (SAD.has(beat) ? -1 : WARM.has(beat) ? 1 : 0);

export class Score {
  constructor(S) { this.S = S; this.key = null; this.now = null; this.old = []; this.n = 0; this.quietUntil = 0; this.seed = (Date.now() % 9973) + 1; this.src = null; }

  /** What the moment asks for: [key, cue name]. Null: nothing. undefined: leave things as they are. */
  _wanted(st) {
    if (st.ending) return [`end:${st.ending}`, 'ending'];
    if (st.finale) return null;
    if (st.card) return [`card:${st.day}`, 'card'];
    if (st.title) return ['title', 'title'];
    if (st.paused) return undefined;
    if (st.turning) return null;
    if (st.rescue) return ['rescue', 'rescue'];
    if (st.lamp) return ['lamp', 'lamp'];
    if (st.fight) return [st.fight, st.fight];
    if (st.dance) return null;
    if (st.vigil) return ['vigil', 'vigil'];
    if (st.winding) return [`winding:${st.day}`, 'winding'];
    if (st.lantern) return ['lantern', 'lantern'];
    if (st.chat && st.mood) return [`scene:${st.beat}`, st.mood < 0 ? 'sad' : 'warm'];
    return ['world', 'world'];
  }

  update(st) {
    const S = this.S, now = S.ctx.currentTime, w = this._wanted(st); this.st = st; if (st.live) Object.assign((this.live ||= {}), st.live);
    if (w !== undefined && (w?.[0] ?? null) !== this.key) this._change(w, st, now);
    // the theme comes by when it has been quiet long enough, and nobody is talking
    if (this.key === 'world' && !this.wait && !this.now?.playing && !st.paused && now > this.quietUntil) {
      if (this._was) { this._was = false; this.quietUntil = now + silence(st.R, makeRng(this.seed + this.n * 7).next()); }
      else if (!st.chat && !st.source && !st.reading && st.fast < 4 && !st.busy) this._begin(['world', 'world'], st);
      else this.quietUntil = now + 4;
    }
    if (this.wait && S.bank.has(this.wait.need)) { const { w: k } = this.wait; this.wait = null; if (k[0] === this.key) this._begin(k, st); }
    // layers
    const P = this.now; if (P && this.key === 'rescue') { P.layer('drive', st.live.urge > 0.45 || st.live.hold ? 1 : 0, 0.8); P.layer('call', st.live.hold || st.live.near ? 1 : 0, 0.5); }
    if (P && /^fight/.test(this.key)) { P.layer('press', st.live.press ? 1 : 0, 0.7); P.layer('high', st.live.high ? 1 : 0, 0.9); }
    if (P && this.key === 'lamp') for (let i = 0; i <= 5; i++) P.layer('l' + i, i <= 1 || st.live.lit >= i ? 1 : 0, 0.6);
    this._stride(st, now); this._source(st, now);
    this.pump();
  }
  pump() { const now = this.S.ctx.currentTime; this.now?.pump(); this.src?.P.pump(); this.run?.pump(); if (this.old.length) this.old = this.old.filter((p) => p.gone > now || (p.free(), false)); }

  /** She has found her stride (move/, `flow`): the round comes in under her, and goes when she stands still. It never plays over anything that matters. */
  _stride(st, now) {
    const S = this.S, M = S.game?.player?.move, f = this.key === 'world' && !st.paused && !st.chat && !st.source && !st.reading ? M?.flow || 0 : 0; if (M && this.heard !== M) { this.heard = M; M.on('move', (e) => e.clean && this.step(e.kind)); }
    if (this.run && !this.run.stopped) { this.idle = f < 0.16 ? (this.idle || 0) + 1 / 60 : 0; if (this.idle > (f === 0 && this.key !== 'world' ? 0 : 1.2)) { this.run.stop(2.2); this.old.push(this.run); this.run = null; this.quietUntil = Math.max(this.quietUntil, now + 20); return; } const P = this.run; P.layer('r0', f > 0.2 ? Math.min(1, 0.55 + f * 0.5) : 0.4, 0.5); P.layer('r1', f > 0.45 ? Math.min(1, f + 0.15) : 0, 0.5); P.layer('r2', f > 0.75 ? 1 : 0, 0.8); return; }
    if (f < 0.32) return; const cue = CUES.run, need = cue.need(); if (!S.bank.has(need)) { S.bank.want(need, true); return; }
    if (this.now) { this.now.stop(1.4); this.old.push(this.now); this.now = null; this._was = true; } this.idle = 0; this.run = new Performance(S, 'run', cue.play({ ...st, seed: this.seed + ++this.n }), { gain: 0.9 }); this.run.layer('r1', 0, 0.01); this.run.layer('r2', 0, 0.01); this.run.layer('r0', 0.6, 0.3);
  }
  /** What she does is a note in it, on the next half of a beat. */
  step(kind) {
    const S = this.S, P = this.run; if (!P || P.stopped || kind === 'land' || kind === 'leap') return; const now = S.ctx.currentTime + 0.02, B = P.bars?.find((b) => b && now >= b.t && now < b.t + b.len) || P.bars?.[1]; if (!B) return;
    const bars = B.C[B.C.length - 1].b + B.C[B.C.length - 1].d, q = B.len / (bars * 2), k = Math.ceil((now - B.t) / q), t = B.t + k * q, i = Math.max(0, B.C.findLastIndex((c) => c.b <= k / 2 + 1e-6)), set = B.V[i]; if (!set || t < now - 0.01) return; this.stepN = ((this.stepN || 0) + 1) % set.length;
    P._note({ i: 'mbox', m: set[this.stepN] + 12, t, d: 0.5, v: 0.34, p: 0.2, L: 'r0' }); P._note({ i: 'celesta', m: set[(this.stepN + 1) % set.length] + 24, t: t + q / 2, d: 0.4, v: 0.16, p: 0.35, L: 'r0' });
  }

  _change(w, st, now) {
    const from = this.key, P = this.now; this.key = w?.[0] ?? null; this.wait = null;
    const cue = w && (w[1] === 'ending' ? ENDINGS[st.ending] : CUES[w[1]]);
    if (P?.playing) {
      const sudden = cue?.urgent || st.turning || st.finale;
      if (this.key === 'world' && /^(card|winding)/.test(from)) { this._was = true; return; } // let it finish: it becomes the visit
      P.stop(st.finale ? 0.5 : sudden ? 0.9 : /^card/.test(this.key || '') ? 1.6 : 3); this.old.push(P); this.now = null;
    } else if (P) { P.stop(0.5); this.old.push(P); this.now = null; }
    if (this.key === 'world') {
      // how the last thing ended decides whether the city answers it
      const end = from === 'rescue' ? (st.live.saved ? 'saved' : 'late') : from === 'lamp' && st.live.full ? 'lamped' : null;
      if (end) { this._begin(['world', end], st); this._was = true; return; }
      this._was = false; this.quietUntil = now + (from === null || from === 'title' ? 9 : 25 + 20 * makeRng(this.seed + this.n).next());
      this.S.bank.want(CUES.world.need(st)); return;
    }
    if (w) this._begin(w, st);
  }
  _begin(w, st) {
    const S = this.S, cue = w[1] === 'ending' ? ENDINGS[st.ending] : CUES[w[1]]; if (!cue) return;
    const seed = this.seed + ++this.n, s = { ...st, seed, live: (this.live ||= {}) }, need = typeof cue.need === 'function' ? cue.need(s) : cue.need;
    if (!S.bank.has(need)) { S.bank.want(need, true); this.wait = { need, w }; return; }
    if (this.now) { this.now.stop(1); this.old.push(this.now); }
    this.now = new Performance(S, w[1], w[1] === 'ending' ? cue.play(seed) : cue.play(s)); this.name = w[1]; if (w[1] === 'world') this._was = true;
  }

  /** Music that is really there, coming from somewhere: the tavern's box, a dance. */
  _source(st, now) {
    const S = this.S, m = st.source, name = st.dance ? 'dance' : 'tavern';
    if (this.src && (!m || this.src.name !== name)) { this.src.P.stop(m ? 0.8 : 2.5); this.old.push(this.src.P); const c = this.src.chain; setTimeout(() => c.g.disconnect(), 6000); this.src = null; }
    if (!m || st.finale) return;
    if (!this.src) {
      const need = CUES[name].need(st); if (!S.bank.has(need)) { S.bank.want(need, name === 'dance'); return; }
      const g = S.ctx.createGain(), p = S.ctx.createStereoPanner(), f = S.ctx.createBiquadFilter(); f.type = 'lowpass'; g.gain.value = 0; g.connect(f).connect(p).connect(S.mix.duck);
      this.src = { name, chain: { g, p, f }, P: new Performance(S, name, CUES[name].play({ ...st, seed: this.seed + ++this.n }), { to: g }) };
      const send = S.ctx.createGain(); send.gain.value = 0.35; p.connect(send).connect(S.mix.muffle);
    }
    const { g, p, f } = this.src.chain; g.gain.setTargetAtTime(st.paused ? 0 : m.gain, now, 0.4); p.pan.setTargetAtTime(m.pan, now, 0.2); f.frequency.setTargetAtTime(m.lp, now, 0.3);
  }

  /** Stop everything, now: a new game, a jump to another day. */
  clear(s = 0.6) { for (const P of [this.now, this.src?.P, this.run]) if (P) { P.stop(s); this.old.push(P); } this.now = this.src = this.wait = this.run = null; this.key = undefined; }
}

/* ------------------------------------------------------------ the winding rhythm */

/**
 * The crank plays the Heartwell's theme, one note to a beat, and the player is the one playing it. The
 * ground (bass, chords, the mechanism) falls on the beats wherever they fall, late ones included; the
 * tune sounds only when the crank is turned: bright on a perfect turn, muted on a good one, and only the
 * dry click of a pin on a missed one. The last note is the D the theme never reaches by itself.
 */
export class Turning {
  constructor(S) { this.S = S; this.run = null; }
  need() { return ['mbox', 'celesta', 'piano', 'pluck', 'strings', 'tick', 'tock', 'gear']; }
  prepare() { this.S.bank.want(this.need(), true); }
  _for(run) { if (this.run !== run) { this.run = run; this.tune = winding(run.beats.length); this.prepare(); } return this.tune; }
  _n(i, m, t, v, o = {}) { const { S } = this, n = S.bank.note(i, m); if (n) return S.mix.play(n.buf, { t, rate: n.rate * (n.I.roots.length > 1 ? S.sag : 1), gain: v * n.I.gain, to: S.mix.music, rel: n.I.rel, loop: !!n.I.loop, att: n.I.att || 0, pri: 5, ...o }); return null; }
  /** Beat k is coming in `delay` seconds. gap: seconds until the one after. */
  beat(run, k, delay, gap = 0.7) {
    const S = this.S, T = this._for(run), t = S.ctx.currentTime + delay;
    if (k.count) { this._n('tock', 60, t, 0.9, { to: S.mix.near }); return; }
    const i = run.beats.indexOf(k), n = T[i]; if (!n) return;
    this._n(k.late ? 'tock' : 'tick', 60, t, 1.1, { to: S.mix.near }); if (k.late) this._n('gear', 60, t - Math.min(0.3, delay), 0.5, { to: S.mix.near });
    this._n('pluck', n.bass, t, 0.7, { dur: gap * 0.95, pan: -0.15 }); n.v.forEach((m, j) => this._n('piano', m, t + 0.008 * j, 0.24, { dur: gap * 0.8, lp: 2200, pan: 0.1 }));
    if (i > T.length - 5 || run.beats.length < 8) n.v.slice(0, 2).forEach((m) => this._n('strings', m, t, 0.3, { dur: gap, att: 0.15 }));
  }
  hit(run, b, kind) {
    const S = this.S, i = run.beats.indexOf(b), n = this._for(run)[i], t = S.ctx.currentTime; if (!n) return; const last = i === run.beats.length - 1;
    S.fx('ratchet', { gain: 0.5, t });
    if (kind === 'perfect') { this._n('mbox', n.m, t, 0.95, { offset: 0.008, pan: 0.05 }); this._n('celesta', n.m + 12, t, 0.22, { pan: 0.25 }); if (last) { this._n('mbox', n.m - 12, t, 0.7); this._n('strings', 62, t, 0.4, { dur: 2, att: 0.1 }); this._n('strings', 50, t, 0.4, { dur: 2, att: 0.1 }); } }
    else this._n('mbox', n.m, t, 0.5, { offset: 0.008, dur: 0.16, rel: 0.1, lp: 2600 });
  }
  miss() { this.S.fx('mend', { gain: 0.16, lp: 900 }); this._n('gear', 60, this.S.ctx.currentTime, 0.6, { to: this.S.mix.near, rate: 0.6 }); }
  /** The mechanism's verdict: a D chord, whole, or bare, or only a knock. */
  end(score) {
    const t = this.S.ctx.currentTime + 0.15, set = score >= 0.85 ? [62, 66, 69, 74, 78] : score >= 0.5 ? [62, 69, 74] : [50];
    set.forEach((m, i) => { this._n(score >= 0.5 ? 'celesta' : 'piano', m, t + i * 0.07, 0.5); if (i < 3) this._n('strings', m, t, 0.35, { dur: 1.6, att: 0.2 }); }); this.run = null;
  }
}
