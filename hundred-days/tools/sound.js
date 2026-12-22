// Renders the game's sound to buffers, with the same code that plays it (see sound.sh).
import { Sound } from '../src/game/audio.js';
import { CUES, ENDINGS } from '../src/game/sound/cues.js';
import { INSTRUMENTS } from '../src/game/sound/instruments.js';
import { FOLEY } from '../src/game/sound/foley.js';
import { Performance } from '../src/game/sound/music.js';
import * as score from '../src/game/sound/score.js';
import { chapterOf } from '../src/game/script.js';
import { randomCitizen } from '../src/character/dna.js';

const SR = 48000;
/** Run `step(t)` every dt seconds of an offline context while it renders, as the game's loop would. */
async function run(secs, dt, setup) {
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * secs), SR), S = new Sound(ctx), step = await setup(S, ctx);
  for (let t = dt; t < secs - 0.01; t += dt) ctx.suspend(t).then(() => { step?.(t); ctx.resume(); });
  step?.(0); const b = await ctx.startRendering(); return { ch: [b.getChannelData(0), b.getChannelData(1)], S };
}
const make = (S, names) => { S.bank.want(names); while (S.bank.work(1e4)) { /* all of it */ } };

/** Everything a cue schedules, for checking against the score. */
const log = (P) => { const n = P._note.bind(P); P.log = []; P._note = (e) => { P.log.push({ t: +e.t.toFixed(4), i: e.i, m: e.m, d: +e.d.toFixed(3), v: +e.v.toFixed(3), k: e.k }); n(e); }; return P; };

export async function cue(name, { secs = 40, ch = 1, hour = 8, R, seed = 5, dry = false, solo, live = {}, sag = false, ...st } = {}) {
  R ??= [0, 0.97, 0.88, 0.7, 0.52, 0.3, 0.08][ch]; let P;
  const out = await run(secs, 0.25, (S, ctx) => {
    const end = ENDINGS[name], C = end || CUES[name], s = { ch, hour, R, seed, day: 1, live, ...st }, need = typeof C.need === 'function' ? C.need(s) : C.need;
    make(S, [...need, ...(dry ? [] : ['room:hall'])]); if (sag) S.sag = 2 ** ((-200 * (1 - R) ** 1.5) / 1200);
    P = log(new Performance(S, name, end ? C.play(seed) : C.play(s))); P.cursor = 0.1; if (solo) { const f = P._note; P._note = (e) => (solo.includes(e.k) !== solo.includes('-')) && f(e); }
    return (t) => { for (const [k, v] of Object.entries(live.layers || {})) P.layer(k, typeof v === 'number' ? v : t >= v[0] ? 1 : 0); P.pump(); };
  });
  return { ch: out.ch, log: P.log };
}
export async function instrument(name, { notes, secs = 3, gain = 1 } = {}) {
  const I = INSTRUMENTS[name], ms = notes || I.roots, L = [];
  const out = await run(ms.length * secs, 1, (S) => { make(S, [name]); S.mix.limiter.threshold.value = 0; ms.forEach((m, i) => { const n = S.bank.note(name, m), t = i * secs + 0.05; L.push({ t, m }); S.mix.play(n.buf, { t, rate: n.rate, gain: gain * I.gain, loop: !!I.loop, dur: I.loop ? secs - 0.8 : I.rings ? 0 : secs - 0.6, att: I.loop ? Math.min(I.att, 0.4) : 0, rel: I.rel, to: S.mix.music }); }); });
  return { ch: out.ch, log: L };
}
export async function foley(names, { secs } = {}) {
  names = names?.length ? names : Object.keys(FOLEY); const L = []; let t = 0.1; const plan = names.flatMap((n) => Array.from({ length: FOLEY[n].loop ? 1 : FOLEY[n].n || 1 }, (_, i) => { const d = FOLEY[n].loop ? 4 : 1.4, e = { t, name: n, i }; t += d; return e; }));
  const out = await run(secs || t, 5, (S) => { make(S, names); return (t0) => { for (const e of plan) if (e.t >= t0 && e.t < t0 + 5) { const b = S.bank.fx[e.name][e.i]; L.push({ ...e, dur: +b.duration.toFixed(2) }); S.mix.play(b, { t: e.t, gain: 0.5, loop: !!FOLEY[e.name].loop, dur: FOLEY[e.name].loop ? 3.6 : 0 }); } }; });
  return { ch: out.ch, log: L };
}
/** A pretend game, enough of one for scape.js: day, hour, where the courier stands, who is about. */
function pretend({ day = 3, hour = 10, pos = [3, 7], yaw = 0, people = 8, rain = 0, snow = 0, wet = 0, room = null, walk = 0, bonus = 0, speak, seed = 3, dna } = {}) {
  const V = (x, z) => ({ x, y: 0, z, distanceTo(o) { return Math.hypot(this.x - o.x, this.z - o.z); }, clone() { return V(this.x, this.z); } });
  const kinds = ['worker', 'merchant', 'scholar', 'soldier', 'elder', 'youth', 'aristocrat', 'outcast'];
  const citizens = Array.from({ length: people }, (_, i) => { const a = i * 2.4, r = 2 + i * 0.9, arch = kinds[i % 8]; return { dna: randomCitizen(4000 + i * 7919, arch), arch, awake: true, state: i % 3 ? 'walk' : 'social', pos: V(pos[0] + Math.cos(a) * r, pos[1] + Math.sin(a) * r), body: { anim: { overlay: i % 3 ? null : { name: 'talk' }, base: { name: i % 3 ? 'walk' : 'idle' }, lastRecord: i % 3 ? { gait: { phase: i / 8 } } : null } } }; });
  const mk = (x, z) => ({ open: 0, outside: V(x, z) }), G = { day, hour, speed: 1, citizens, byDist: citizens.map((c) => ({ c, d: 1 })), player: { pos: V(...pos), energy: 1, dna: {} }, room: room && { id: room }, quest: { stage: 0 }, dialog: null, campaign: { chapter: chapterOf(day), heading: () => ({ from: 0 }), run: null }, weather: { snow, wet, puddles: wet, isLanternNight: () => false }, world: { doors: [mk(12, 9)], buildings: [{ type: 'tavern', pos: V(11, 14.6), door: mk(10, 13) }], lamps: [{ x: 5, z: 6, lit: 1 }] }, reserveNow: () => Math.max(0, 1 - (day - 1 + hour / 24 - bonus) / 100) };
  return { G, V, rain, walk, speak, yaw };
}
export async function scene(o = {}) {
  const { secs = 20 } = o, D = 0.05, w = pretend(o), { G, V } = w; let said = 0, ph = 0, ms = 0, top = 0, n = 0; const music = o.music ? { pos: V(9.5, 12), level: 1 } : null;
  let t0; const out = await run(secs, D, (S) => {
    setTimeout(() => (t0 ??= performance.now())); make(S, [...S.scape.first, 'rainStone', 'rainCanvas', 'drip', 'stepSnow', 'stepWet', 'fire', 'cart', 'squeak', 'room:hall', 'room:plaza', 'room:street', 'room:room', ...(o.score ? CUES.world.need({ ch: G.campaign.chapter.n, hour: G.hour }) : []), ...(music ? CUES.tavern.need() : [])]);
    return (t) => {
      G.hour += D / 25; for (const c of G.citizens) { const g = c.body.anim.lastRecord?.gait; if (g) g.phase = (g.phase + D / 1.1) % 1; }
      if (o.script) o.script.filter(([a]) => a >= t && a < t + D).forEach(([, f, ...a]) => S[f](...a));
      if (o.path) { const [x, z] = o.path; G.player.pos.x += x * D; G.player.pos.z += z * D; }
      const p0 = performance.now(); S.update(D, { game: G, listener: G.player.pos, listenerYaw: w.yaw, heart: V(0, 0), night: G.hour > 19.5 || G.hour < 5.5 ? 1 : 0, talkers: 2, paused: false, music, rain: w.rain }); const p1 = performance.now() - p0; ms += p1; n++; if (t > 1) top = Math.max(top, p1);
      if (w.walk) { const p = ph; ph = (ph + D * (w.walk === 2 ? 1.4 : 0.92)) % 1; if ((p < 0.5 && ph >= 0.5) || ph < p) S.step(w.walk === 2); }
      if (w.speak) { G.dialog = { c: G.citizens[o.who || 0] }; if (t > 1) { said = Math.min(w.speak.length, said + D * 44 * (/[.?!…]/.test(w.speak[said | 0]) ? 0.09 : 1)); S.speak(G.dialog.c, w.speak, said | 0); } }
    };
  });
  return { ch: out.ch, log: [{ played: out.S.mix.played, wall: performance.now() - t0, updateMs: ms / n, worstMs: top, score: out.S.score.key, source: !!out.S.score.src }] };
}
/** Every trade says the same line. */
export async function voices(line = 'Good morning, courier. You’re late! Is that for me? No… I didn’t think so.', { n = 8, secs = 6 } = {}) {
  const w = pretend({ people: 8 }), D = 0.025, L = []; let cur = -1, said = 0;
  const out = await run(n * secs, D, (S) => { make(S, ['room:plaza']); return (t) => { const i = Math.floor(t / secs); if (i !== cur) { cur = i; said = 0; L.push({ t, who: w.G.citizens[i]?.arch }); } const c = w.G.citizens[i]; if (!c) return; S.state = { mood: 0 }; if (said < line.length) { said = Math.min(line.length, said + D * 44 * (/[.?!…]/.test(line[said | 0]) ? 0.09 : 1)); S.speak(c, line, Math.ceil(said)); } }; });
  return { ch: out.ch, log: L };
}
/** The winding rhythm, played by a perfect pair of hands (miss: beats to miss). */
export async function turning({ beats = 14, bpm = 80, miss = [], good = [] } = {}) {
  const gap = 60 / bpm, B = Array.from({ length: beats }, (_, i) => ({ at: 1 + gap * (2 + i), late: false })), r = { beats: B }, L = []; let k = 0, h = 0;
  const out = await run(B[beats - 1].at + 5, 0.02, (S, ctx) => { make(S, [...S.turning.need(), 'ratchet', 'mend', 'room:hall']); return (t) => { while (k < beats && B[k].at < t + 0.12) { S.turning.beat(r, B[k], B[k].at - t, gap); k++; } while (h < beats && B[h].at <= t) { L.push({ t, k: h, m: S.turning.tune[h].m }); if (miss.includes(h)) S.turning.miss(); else S.turning.hit(r, B[h], good.includes(h) ? 'good' : 'perfect'); h++; if (h === beats) setTimeout(() => {}, 0); } }; });
  return { ch: out.ch, log: L };
}
export function timing() { const S = new Sound(new OfflineAudioContext(2, 48000, 48000)), out = {}; for (const n of [...Object.keys(INSTRUMENTS), ...Object.keys(FOLEY), 'room:hall', 'room:plaza', 'room:street', 'room:room']) { const t = performance.now(), b = S.bank.bytes; make(S, [n]); out[n] = [+(performance.now() - t).toFixed(0), +((S.bank.bytes - b) / 1e6).toFixed(2)]; } return { ms: out, spent: S.bank.spent, MB: S.bank.bytes / 1e6 }; }

/** The harmony on paper: every chord, how it was voiced, and anything that breaks a rule. */
export function check() {
  const { tune, chords, voices, parallels, bassOf, CHAPTER, THEME, VIGIL, ROUND, UNSENT, SPRING } = score, N = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'], nm = (m) => N[m % 12] + (Math.floor(m / 12) - 1), out = []; let flags = 0;
  const look = (label, t, c, lead) => {
    const mel = tune(t, 3), C = chords(c, 3), V = voices(C, mel, lead); let last = null; out.push('', label);
    C.forEach((k, i) => {
      const u = mel.filter((m) => m.b < k.b + k.d - 1e-6 && m.b + m.d > k.b + 1e-6), on = u.find((m) => Math.abs(m.b - k.b) < 1e-6), all = [bassOf(k), ...V[i], ...(on ? [on.m] : [])], f = [];
      if (on && !k.pcs.includes(on.m % 12)) f.push(`${nm(on.m)} leans on ${k.name}`); for (const v of V[i]) for (const m of u) if (Math.abs(m.m - v) === 1) f.push(`${nm(v)} against ${nm(m.m)}`); if (last) for (const p of parallels(last, all)) f.push(`parallel ${p[2] ? 'fifths' : 'octaves'} ${p[0]}-${p[1]}`);
      last = [bassOf(k), ...V[i], ...(u.length ? [u[u.length - 1].m] : [])]; flags += f.length; out.push(`  ${k.name.padEnd(9)}${nm(bassOf(k)).padEnd(4)} ${V[i].map(nm).join(' ').padEnd(16)}${u.map((m) => nm(m.m)).join(' ').padEnd(16)}${f.join('; ')}`);
    });
  };
  for (let n = 1; n < 7; n++) for (const s of ['A', 'B']) look(`chapter ${n}, ${s}`, CHAPTER[n].t[s], CHAPTER[n][s]); for (const s of ['A', 'B', 'Z']) look('vigil ' + s, THEME[s].replace(/([A-G]#?)(\d)/g, (_, a, o) => a + (o - 1)), VIGIL[s], { n: 2, lo: 50, hi: 66 });
  for (const [n, T] of [['round', ROUND], ['unsent', UNSENT], ['spring', SPRING]]) for (const s of ['A', 'B']) look(`${n} ${s}`, T[s], T['c' + s]);
  return out.join('\n') + `\n\n${flags} to look at`;
}
export const names = () => ({ cues: Object.keys(CUES), endings: Object.keys(ENDINGS), instruments: Object.keys(INSTRUMENTS), foley: Object.keys(FOLEY) });
window.R = { cue, instrument, foley, scene, voices, turning, timing, check, names };
