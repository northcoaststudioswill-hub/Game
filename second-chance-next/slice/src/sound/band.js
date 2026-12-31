/* SOUND: four or five people in a corner, playing the scene. Notes come from compose.js a bar at a time and are played here, from recordings, a quarter of a second ahead.
     band.go(arr, { now, form, title })   change to another arrangement, on the next bar; now: at once, in the middle of whatever they were doing
     band.stop(secs)          they put them down
     band.cut()               everybody but the bass stops, this instant. Notes that were sounding are choked; notes that were coming do not come
     band.S                   what they are told: quiet tension up dark hurt last choosing nell still stop (compose.js). Anybody may write it
     band.bend                1 as written; lower, and the whole band slows and sinks like a record under a thumb
     band.reply()             Nell's clarinet has the last word
     band.answer(how hard)    the drummer saw that
     band.pend                notes written down and not yet played: { b beat, i instrument, m pitch, d beats, v }
     band.notes, band.tally   how many have been played, and by whom. band.heard: the last 256, as [time, instrument, pitch], for tests */
import { compose, reply, chordAt, ARR } from './compose.js'; import { HIS } from './score.js';
/* who stands where, how loud, how much of the room is in it. Attack and release in seconds */
const SEAT = {
  bass: { g: 1.5, pan: -0.06, room: 0.1, rel: 0.09, takes: 'bass', loud: 'bass_hard', over: 0.86 }, piano: { g: 0.86, pan: -0.42, room: 0.34, rel: 0.34, takes: 'piano', loud: 'piano_hard', over: 0.52, soft: 2600 }, piano_hard: { g: 0.72, pan: -0.34, room: 0.26, rel: 0.12, takes: 'piano_hard', soft: 5200 },
  horn: { g: 0.9, pan: 0.3, room: 0.62, rel: 0.17, att: 0.03, takes: 'horn', soft: 3600, vib: 1 }, horn_hard: { g: 0.72, pan: 0.26, room: 0.4, rel: 0.1, att: 0.014, takes: 'horn_hard', soft: 6500, vib: 1 }, clar: { g: 0.8, pan: 0.42, room: 0.45, rel: 0.09, att: 0.016, takes: 'clar', soft: 4200 },
  stir: { g: 0.3, pan: 0.1, room: 0.12 }, tap: { g: 0.62, pan: 0.1, room: 0.2 }, slap: { g: 0.95, pan: 0.1, room: 0.24 }, foot: { g: 0.42, pan: 0.24, room: 0.16 }, ride: { g: 0.4, pan: -0.2, room: 0.2 }, ride_hard: { g: 0.46, pan: -0.2, room: 0.2 }, kick: { g: 1.05, pan: 0, room: 0.1 }, tom: { g: 1.0, pan: -0.24, room: 0.24 }, tom_hard: { g: 1.0, pan: -0.24, room: 0.26 }, rim: { g: 0.55, pan: 0.1, room: 0.34 }, crash: { g: 0.42, pan: -0.12, room: 0.2 } };
const PITCHED = new Set(['bass', 'piano', 'piano_hard', 'horn', 'horn_hard', 'clar']);
export function makeBand(game, env) {
  const rng = game.rng('band'), pend = [], live = [], heard = []; let arr = null, want = null, beat = 0, next = 0, from = 0, last = -1, seats = null, lfo = null, level = 1, form0 = 0, shift = 0;
  const S = { arr: '', form: 0, quiet: 0, tension: 0, up: 0, dark: false, hurt: false, last: false, choosing: false, nell: false, still: false, stop: false, since: 0, title: false };
  const B = {
    S, heard, pend, tally: {}, notes: 0, bend: 1, get playing() { return arr; }, get beat() { return beat; }, get coming() { return want ? want.arr : arr; },
    go(a, o = {}) { if (a === (want ? want.arr : arr) && !o.now) return; want = a ? { arr: a, form: o.form, title: !!o.title, now: !!o.now } : null; if (!a) { B.stop(o.secs || 0.6); return; } if (o.now || !arr) begin(); },
    stop(secs = 0.6) { arr = want = null; S.arr = ''; pend.length = 0; const e = env(); if (e) for (const n of live) choke(n, e.ctx.currentTime, secs / 3); },
    cut() { const e = env(); for (let i = pend.length - 1; i >= 0; i--) if (pend[i].i !== 'bass') pend.splice(i, 1); if (e) for (const n of live) if (n.i !== 'bass') choke(n, e.ctx.currentTime, 0.009); },
    reply() { if (!arr) return; const t = Math.ceil(beat * 2 + 0.3) / 2; reply(chord(), rng, (b, i, m, d, v) => push(b, i, m, d, v), t, rng.next() < 0.6); },
    answer(k = 0.5) { if (arr !== 'fight' || S.dark) return; const t = Math.ceil(beat * 2 + 0.25) / 2; push(t, k > 0.75 ? 'tom_hard' : 'slap', 0, 0.4, 0.32 + k * 0.4); if (k > 0.75) { push(t, 'crash', 0, 2, 0.4); push(t, 'kick', 0, 0.4, 0.8); for (const m of [36, 43, 51]) push(t, 'piano_hard', m, 0.5, 0.6); } },
    /* the front of his tune, alone, wherever we are */
    his(n = 6, g = 1, stretch = 1) { const t = Math.ceil(beat + 0.2); for (let i = 0; i < Math.min(n, HIS.length); i++) push(t + HIS[i][0] * stretch, 'horn', HIS[i][1], HIS[i][2] * stretch, HIS[i][3] * g); },
    level(v) { level = v; },
    fixed(dt) {
      const e = env(); if (!e || !e.bank.has('bass')) { if (want && !e) begin(); return; } const { ctx } = e, now = ctx.currentTime; if (last < 0) last = now; if (!seats || seats.ctx !== ctx) seat(e);
      const bend = Math.max(0.12, B.bend), A = arr && ARR[arr], bpm = A ? A.bpm : 72, per = bpm / 60 * bend; beat += (now - last) * per; last = now; if (Math.abs(bend - shift) > 0.004) { shift = bend; for (const n of live) if (n.src.playbackRate) n.src.playbackRate.setTargetAtTime(n.rate * Math.pow(bend, 0.8), now, 0.05); }
      if (arr) { const ahead = 0.3 * per; while (beat + ahead >= next) { if (want) { begin(true); break; } bar(); } }
      const till = now + 0.26; for (let i = 0; i < pend.length; i++) { const p = pend[i], t = now + (p.b - beat) / per; if (t > till) continue; pend[i--] = pend[pend.length - 1]; pend.pop(); if (t > now - 0.12) play(e, p, Math.max(now, t), p.d / per); }
      for (let i = live.length - 1; i >= 0; i--) if (live[i].end < now) { live[i] = live[live.length - 1]; live.pop(); }
      e.desk.music.gain.setTargetAtTime(0.46 * level * Math.pow(bend, 1.4), now, 0.12); seats.rate = Math.pow(bend, 0.8);
    },
    reset() { arr = want = null; pend.length = 0; const e = env(); if (e) for (const n of live) choke(n, e.ctx.currentTime, 0.1); B.bend = 1; for (const k in S) S[k] = typeof S[k] === 'number' ? 0 : typeof S[k] === 'string' ? '' : false; form0 = 0; }
  };
  const chord = () => chordAt(S.form, beat - from > 2), push = (b, i, m, d, v, x) => { pend.push({ b, i, m, d, v, x }); };
  function begin(onBar) { const was = arr && ARR[arr]; if (!want) return; if (!onBar) { next = beat + 0.02; } arr = want.arr; S.arr = arr; S.since = -1; S.title = want.title; if (want.form !== undefined) form0 = want.form; else if (was && !was.solo) form0 = S.form; S.bar = -1; want = null; if (!onBar) { for (let i = pend.length - 1; i >= 0; i--) pend.splice(i, 1); } bar(); }
  function bar() { const A = ARR[arr]; S.bar++; S.since = S.bar; S.form = form0 + Math.floor(S.bar / A.per); from = next; const b = from; compose(S.bar, S, rng, (t, i, m, d, v, x) => push(b + t, i, m, d, v, x)); next = from + A.beats; }
  function choke(n, t, k) { n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0, t, k); try { n.src.stop(t + k * 6 + 0.02); } catch (e) { /* it had finished */ } n.end = Math.min(n.end, t + k * 6 + 0.02); }
  function seat(e) { seats = { ctx: e.ctx, rate: 1 }; const { desk, ctx } = e; for (const n in SEAT) { const s = SEAT[n], g = desk.G(s.g), r = desk.G(s.room); g.connect(desk.music); g.connect(r); r.connect(desk.rooms.club); seats[n] = g; } lfo = ctx.createOscillator(); lfo.frequency.value = 5.1; lfo.start(); }
  function play(e, p, t, secs) {
    const { ctx, bank } = e, s = SEAT[p.i]; if (!s) return; if (heard.length > 255) heard.shift(); heard.push([+t.toFixed(3), p.i, p.m]); B.notes++; B.tally[p.i] = (B.tally[p.i] || 0) + 1; const tuned = PITCHED.has(p.i);
    let name = s.takes || p.i; if (s.loud && p.v >= s.over && bank.has(s.loud)) name = s.loud; const k = tuned ? bank.near(name, p.m) : bank.pick(name); if (!k) return;
    const src = ctx.createBufferSource(), g = ctx.createGain(), pan = ctx.createStereoPanner(); src.buffer = k.buf; const rate = tuned ? Math.pow(2, (p.m - k.midi) / 12) : p.i === 'stir' ? 0.94 + rng.next() * 0.12 : 0.98 + rng.next() * 0.04; let len = Math.min(k.len / rate, 9), at = k.at; pan.pan.value = Math.max(-1, Math.min(1, s.pan + (p.x || 0)));
    const v = p.v, G = g.gain; if (p.i === 'stir') { /* one stroke, out of a long recording of somebody stirring: slow in, round, and gone across the skin */ len = secs * 1.25; at = k.at + rng.next() * Math.max(0, k.len - len * rate - 0.1); const peak = p.m ? 0.42 : 0.5; G.setValueAtTime(0, t); G.linearRampToValueAtTime(v * 0.55, t + len * 0.16); G.linearRampToValueAtTime(v, t + len * peak); G.linearRampToValueAtTime(v * 0.3, t + len * 0.78); G.linearRampToValueAtTime(0, t + len); pan.pan.setValueAtTime(p.m ? 0.3 : -0.12, t); pan.pan.linearRampToValueAtTime(p.m ? -0.12 : 0.3, t + len); }
    else if (tuned) { const hold = Math.min(secs, len - 0.02), rel = s.rel || 0.1, a = s.att || 0.003; G.setValueAtTime(0, t); G.linearRampToValueAtTime(v, t + a); if (s.vib) { G.linearRampToValueAtTime(v * 1.1, t + Math.min(hold, a + 0.3)); } G.setTargetAtTime(0, t + Math.max(a, hold), rel / 2.6); len = Math.min(len, hold + rel * 2.2); }
    else G.setValueAtTime(v, t);
    const r = rate * seats.rate; if (s.vib) { src.playbackRate.setValueAtTime(r * (secs > 0.5 ? 0.965 : 0.985), t); src.playbackRate.setTargetAtTime(r, t, 0.03); if (secs > 0.8) { const w = ctx.createGain(); w.gain.value = 0; w.gain.setValueAtTime(0, t + 0.3); w.gain.linearRampToValueAtTime(r * 0.0062, t + 0.9); lfo.connect(w); w.connect(src.playbackRate); src.onended = () => { try { lfo.disconnect(w); } catch (q) { /* the desk is new */ } }; } } else src.playbackRate.value = r;
    if (s.soft) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.value = Math.min(14000, s.soft * (0.55 + v * 1.1)); src.connect(f); f.connect(g); } else src.connect(g); g.connect(pan); pan.connect(seats[p.i]); src.start(t, at, len * rate + 0.05); const n = { src, g, i: p.i, rate, end: t + len + 0.1 }; live.push(n); src.stop(t + len / Math.min(1, seats.rate) + 0.15);
  }
  return B;
}
