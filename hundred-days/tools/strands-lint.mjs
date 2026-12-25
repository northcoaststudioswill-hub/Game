// The half of tools/strands.cjs that needs no browser: reads the strands with a make-believe T, and says what is wrong with them.
// Bundled by the tool (esbuild) and run in node.
import { CLIPS } from '../src/animation/clips.js';
import '../src/animation/clips-life.js';
import { FOLEY } from '../src/game/sound/foley.js';
import '../src/game/fight/noise.js'; // (adds its own to FOLEY)
import { SETS } from '../src/game/life/sets.js';
import { HELD } from '../src/game/life/held.js';
import { BEATS, CAMPAIGN_DAYS, LOSABLE } from '../src/game/script.js';
import { CAST } from '../src/game/cast.js';
import { length } from '../src/game/strands/stage.js';
import plaza from '../src/game/strands/plaza/index.js';
import water from '../src/game/strands/water/index.js';
import example from '../src/game/strands/example.js';

const val = (v, ...a) => (typeof v === 'function' ? v(...a) : v), LOW = ['marrow', 'jory', 'nettle', 'osric', 'mina', 'dob'];
const SPOTS = ['records', 'mender', 'watch', 'tavern', 'copperleaf', 'workshop', 'home', 'gauge', 'stools', 'north', 'post', 'board', 'crates', 'benches', 'heart', 'crank', 'winder', 'canal', 'windlass', 'footing', 'quay', 'chapel', 'slack', 'ward'];
const count = (t) => (String(t || '').match(/[\p{L}\p{N}’'-]*[\p{L}\p{N}][\p{L}\p{N}’'-]*/gu) || []).length;
export const all = [...plaza, ...water];
export const pick = (ids) => { const l = [...all, example]; return ids.length ? ids.map((i) => l.find((d) => d.id === i) || (() => { throw new Error('no strand ' + i); })()) : all; };

/** A T that answers anything: S is real, the rest is a world where everybody is about. */
function makeT(d, S, know, saw, day, hour) {
  const hush = (name) => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : hush(name)), apply: () => hush(name) });
  const c = (k) => ({ key: k, stopped: false, awake: true, trust: 5, name: CAST[k]?.name || k, pos: hush('pos'), body: hush('body') });
  return { G: new Proxy({ day, hour }, { get: (t, k) => t[k] ?? hush('G') }), C: new Proxy({ S: {}, c, first: (k) => (CAST[k]?.name || k).split(' ')[0], name: (k) => CAST[k]?.name, trust: () => 5 }, { get: (t, k) => t[k] ?? hush('C') }), S, id: d.id, low: day >= 24, knows: () => know, saw: (id) => !!saw[id.split('.').pop()], took: (id) => saw[id.split('.').pop()] === 'took', out: () => null, here: () => true, near: () => true, leave() {}, habit() {}, each() {}, wear() {}, sound() {}, say() {}, news() {} };
}
/** Every way through a scene: [{ picks, flags, said }]. */
function paths(nodes, T) {
  const out = []; const go = (queue, picks, flags, said, n) => {
    queue = [...queue]; const S = { ...T.S, ...flags }, TT = { ...T, S };
    while (queue.length) {
      let q = queue.shift(); while (typeof q === 'function') q = q(TT, TT.C); if (!q) continue;
      if (Array.isArray(q) && typeof q[0] !== 'string' && !(q[0] === null && typeof q[1] === 'string')) { queue.unshift(...q); continue; }
      if (Array.isArray(q)) { said = [...said, q[1]]; continue; }
      if (q.choose) { if (n > 6) return; q.choose.forEach(([label, reply, f], i) => go([...(reply || []), ...queue], [...picks, i], { ...flags, ...f }, [...said, val(label, TT)], n + 1)); return; }
      if (q.set) Object.assign(flags = { ...flags }, q.set), Object.assign(S, q.set);
    }
    out.push({ picks, flags, said });
  };
  go([].concat(nodes || []), [], {}, [], 0); return out;
}
/** Every way through a strand: what she does at each moment, and how it ends. */
export function routes(d, know) {
  let states = [{ S: {}, saw: {}, how: [], text: [] }]; const errors = new Set();
  const soft = (what, fn, or) => { try { return fn(); } catch (e) { errors.add(`${what}: ${e.message}`); return or; } };
  for (const m of d.moments) {
    const next = [];
    for (const st of states) {
      const T0 = () => makeT(d, { ...st.S }, know, st.saw, m.day, m.hours[0]), T = T0(), H = m.hinge, on = !m.when || soft(`${m.id}.when`, () => m.when(T), true);
      const miss = (how) => { const t = T0(), x = m.missed; if (x && !(how === 'saw' && !H)) { Object.assign(t.S, soft(`${m.id}.missed`, () => val(x.state, t))); soft(`${m.id}.missed.do`, () => x.do?.(t)); } else if (m.saw) { Object.assign(t.S, soft(`${m.id}.saw`, () => val(m.saw.state, t))); soft(`${m.id}.saw.do`, () => m.saw.do?.(t)); } return t.S; };
      if (!on) { next.push({ ...st, how: [...st.how, [m.id, 'off']] }); continue; }
      next.push({ S: miss('missed'), saw: st.saw, how: [...st.how, [m.id, 'missed']], text: st.text });
      const t1 = T0(), steps = soft(`${m.id}.play`, () => val(m.play, t1), []) || []; const said = speech(steps, t1, soft);
      const cp = { cast: soft(`${m.id}.cast`, () => val(m.cast, T0()), {}) || {}, props: soft(`${m.id}.props`, () => val(m.props, T0()), {}) || {} };
      next.push({ S: miss('saw'), saw: { ...st.saw, [m.id]: 'saw' }, how: [...st.how, [m.id, 'saw']], text: [...st.text, { m: m.id, said, steps, ...cp }] });
      if (H && (!H.when || soft(`${m.id}.hinge.when`, () => H.when(T), true))) {
        for (const p of H.scene ? soft(`${m.id}.scene`, () => paths(val(H.scene, T), T), []) : [{ picks: [], flags: val(H.set, T) || {}, said: [] }]) {
          const t = T0(); Object.assign(t.S, p.flags); soft(`${m.id}.hinge.done`, () => H.done?.(t)); const then = soft(`${m.id}.then`, () => val(H.then, t), []) || [], before = steps.filter(Boolean).slice(0, H.from ?? 0);
          next.push({ S: t.S, saw: { ...st.saw, [m.id]: 'took' }, how: [...st.how, [m.id, 'took', p.picks]], text: [...st.text, { m: m.id, hinge: true, ...cp, steps: [...before, ...then], said: [...speech(before, t, soft), ...p.said, ...speech(then, t, soft)] }] });
        }
      }
    }
    const seen = new Map(); for (const s of next) { const k = JSON.stringify([s.S, s.saw]); if (!seen.has(k)) seen.set(k, s); } states = [...seen.values()].slice(0, 3000);
  }
  for (const s of states) s.end = soft('end', () => d.end(makeT(d, s.S, know, s.saw, 100, 12)), 'left') ?? null;
  return { states, errors: [...errors] };
}
const flatSteps = (l) => (l || []).filter(Boolean).flatMap((s) => (Array.isArray(s) || s.all ? flatSteps(s.all || s) : [s]));
const speech = (steps, T, soft) => flatSteps(steps).filter((s) => s.say).map((s) => soft('text', () => val(s.text, T), ''));
/** Where a moment is, roughly, for clashes: [x, z] or null if only the game knows. */
const HOUSE = { }; export const setHouses = (h) => Object.assign(HOUSE, h);
function spotOf(at) { if (Array.isArray(at)) return typeof at[0] === 'string' ? HOUSE[at[0]] : [at[0], at[at.length > 2 ? 2 : 1]]; const [n, k] = String(at).split(':'); if (n === 'home' && isNaN(k)) return HOUSE[CAST[k]?.home] || null; return { canal: [-45, 0.7], windlass: [-45, -1.4], footing: [-58, 0.3], quay: [-77, -4.7], chapel: [-94, -14], gauge: [1.7, 5.1], stools: [-4.6, 4.2], north: [2.4, -5.4], heart: [0, 4.4], crank: [4, 0.7], ...Object.fromEntries(Object.entries({ records: 'Hall of Records', mender: 'The Mender', watch: 'Watch House', tavern: 'The Slack Spring', copperleaf: 'Copperleaf', workshop: 'Gearwright Hall', home: 'Rookery Row' }).map(([a, b]) => [a, HOUSE[b]])) }[n] || null; }
const at0 = (d, m) => { try { return val(m.at, makeT(d, {}, false, {}, m.day, m.hours[0])); } catch (e) { return null; } };
const nextDay = (d) => CAMPAIGN_DAYS.find((x) => x > d) || 100, lastDay = (b) => (b.only ? b.day : b.until ?? nextDay(b.day) - 1 + (b.day === 100 ? 1 : 0));
const over = ([a, b], [c, e]) => Math.min(b, e) - Math.max(a, c);

export function lint(list) {
  let bad = 0; const lines = [], say = (d, lvl, t) => { lines.push(`${lvl === 'x' ? 'WRONG ' : lvl === '!' ? 'look  ' : '      '} ${d}  ${t}`); if (lvl === 'x') bad++; };
  for (const d of list) {
    const id = d.id, ms = d.moments || [], x = (t) => say(id, 'x', t), look = (t) => say(id, '!', t);
    for (const k of ['id', 'name', 'who', 'moments', 'ends', 'end']) if (!d[k]) x(`has no ${k}`); if (all.filter((q) => q.id === id).length > 1) x('there are two of that id');
    for (const k of d.who) if (!CAST[k]) x(`nobody is called ${k}`); if (d.who.length < 2 || d.who.length > 3) look(`${d.who.length} people: two or three`);
    if (id !== 'example' && (ms.length < 4 || ms.length > 5)) look(`${ms.length} moments: four or five`); const hs = ms.filter((m) => m.hinge).length; if (hs < 1 || hs > 2) look(`${hs} hinges: one, or two at most`);
    if (!d.ends.left) x('has no `left`'); if (Object.keys(d.ends).filter((k) => k !== 'left' && k !== 'lost').length < 2 && id !== 'example') look('two endings that she made, besides `left`'); if (!d.lost && !d.ends.lost && d.who.some((k) => LOSABLE.includes(k) || LOW.includes(k))) look('somebody in it can be lost, and there is no `lost` line');
    for (const [k, e] of Object.entries(d.ends)) if (!e.epilogue) x(`ending ${k} has no epilogue`);
    for (const h of d.hint || []) { if (!CAST[h.from]) x(`hint from nobody (${h.from})`); const m = h.of === null ? null : h.of ? ms.find((q) => q.id === h.of) : ms.find((q) => q.day > h.day[0]); if (h.of && !m) x(`hint of ${h.of}, which isn't there`); if (m && h.day[0] >= m.day) x(`hint on day ${h.day[0]} for day ${m.day}: a day or more before`); if (h.day[1] - h.day[0] < 1 && !CAMPAIGN_DAYS.includes(h.day[0])) look(`hint only on day ${h.day[0]}, which isn't a played day`); if (LOW.includes(h.from) && h.day[1] < 24) look(`${h.from} can't be talked to before the bridge`); }
    let last = 0;
    for (const m of ms) {
      const w = `${id}.${m.id}`, [a, b] = m.hours; if (!CAMPAIGN_DAYS.includes(m.day)) x(`${w}: day ${m.day} is never played`); if (m.day < last) x(`${w}: out of order`); last = m.day; if (b - a < 1 || b - a > 3) x(`${w}: a window of ${(b - a).toFixed(1)} hours (1 to 3)`); if (!m.seen) x(`${w}: no \`seen\``);
      const at = typeof m.at === 'function' ? null : m.at; if (typeof at === 'string') { const [n, k] = at.split(':'); if (!(n === 'home' && CAST[k]) && !SPOTS.includes(n)) x(`${w}: nowhere is called ${at}`); } if (Array.isArray(at) && typeof at[0] === 'string' && !HOUSE[at[0]]) x(`${w}: no house is called ${at[0]}`);
      if (m.day % 10 === 0 && m.day < 100 && over([a, b], [11.75, 12.5]) > 0) x(`${w}: during the winding`); if (m.day === 50 && over([a, b], [20.4, 23.5]) > 0) x(`${w}: during Lantern Night`); if (d.who.some((k) => LOW.includes(k)) && ((m.day % 10 === 0 && m.day < 100 && over([a, b], [9.4, 14.5]) > 0) || (m.day === 50 && b > 18.2))) look(`${w}: the Low Water sets off early for ${m.day === 50 && b > 18.2 ? 'the lanterns (18.2)' : 'the winding (away from 9.4 to 14.5)'}`); if (m.day === 100 && b > 19) x(`${w}: during the last evening`);
    }
    // everything that can be said and done, by any way through it
    const R = [false, true].map((k) => routes(d, k)); for (const e of new Set(R.flatMap((r) => r.errors))) look(`could not be read without the game: ${e}`);
    const got = new Set(R[0].states.map((s) => s.end)), knew = new Set(R[1].states.map((s) => s.end)); for (const k of Object.keys(d.ends)) if (k !== 'lost' && !got.has(k) && !knew.has(k)) if (d.ends[k].rare) say(id, ' ', `${k}: ${d.ends[k].rare}`); else x(`no way leads to ${k}`); for (const k of new Set([...got, ...knew])) if (k !== null && !d.ends[k]) x(`ends in ${k}, which isn't described`);
    const extra = [...knew].filter((k) => k && !got.has(k)); say(id, ' ', `endings ${[...got].join(', ')}${extra.length ? `; knowing: ${extra.join(', ')}` : ''}`);
    let most = 0; for (const s of R.flatMap((r) => r.states)) most = Math.max(most, s.text.reduce((n, t) => n + t.said.reduce((q, l) => q + count(l), 0), 0)); if (most > 480) x(`${most} words in all (480)`);
    for (const m of ms) {
      const w = `${id}.${m.id}`, T = R.flatMap((r) => r.states).flatMap((s) => s.text.filter((t) => t.m === m.id)), n = (h) => Math.max(0, ...T.filter((t) => !!t.hinge === h).map((t) => t.said.reduce((q, l) => q + count(l), 0))), secs = T.map((t) => length(t.steps)), lo = Math.min(...secs), hi = Math.max(...secs);
      if (n(false) > (m.hinge ? 110 : 60)) x(`${w}: ${n(false)} words (${m.hinge ? 110 : 60})`); if (n(true) > 110) x(`${w}: ${n(true)} words with the hinge (110)`); say(w, ' ', `${n(false)}${m.hinge ? `/${n(true)}` : ''} words, ${lo.toFixed(0)}${hi - lo > 1 ? `-${hi.toFixed(0)}` : ''} s, day ${m.day}, ${m.hours.join('-')}`); const plain = T.filter((t) => !t.hinge).map((t) => length(t.steps)); { const end = m.hours[1] + (hi + (m.hinge ? 25 : 0)) / (m.hours[1] > 17.5 && m.day !== 50 ? 22 : 24), far = d.who.some((k) => LOW.includes(k)), stop = m.day % 10 === 0 && m.day < 100 && m.hours[0] < 12 ? (far ? 9.45 : 11.7) : m.day === 50 ? (far ? 18.2 : 20.4) : m.day === 80 ? 17.4 : m.day === 100 ? (far ? 16.6 : 18.9) : 23.9; if (end > stop) look(`${w}: begun at the last moment it would go on until ${end.toFixed(1)}, past ${stop}, when they're wanted elsewhere`); }
      if (Math.max(...plain) > 34 || Math.min(...plain) < 9) look(`${w}: about ${Math.min(...plain).toFixed(0)} to ${Math.max(...plain).toFixed(0)} seconds (12 to 30)`);
      const cast = Object.assign({}, ...T.map((t) => t.cast)), props = Object.assign({}, ...T.map((t) => t.props));
      for (const k in cast) if (!CAST[k]) x(`${w}: nobody is called ${k}`); for (const [k, q] of Object.entries(props)) { const kind = Array.isArray(q) ? q[0] : q; if (typeof kind === 'string' && !SETS[kind] && !HELD[kind.split(':')[0]]) x(`${w}: prop ${k} is a ${kind}, and there is no such thing`); }
      const done = new Set(); for (const [s, t] of T.flatMap((t) => flatSteps(t.steps).map((s) => [s, t]))) { const { cast, props } = t, who = (k, s) => { if (!(k in cast)) x(`${w}: ${k} does something and isn't in the cast (${JSON.stringify(s).slice(0, 60)})`); }; const key = JSON.stringify([s, Object.keys(cast)]); if (done.has(key)) continue; done.add(key); const verb = ['say', 'go', 'look', 'turn', 'clip', 'put', 'in', 'out', 'wear', 'swap', 'hide', 'show', 'stop', 'over', 'until', 'sound', 'do', 'wait'].find((v) => s[v] !== undefined); if (!verb) { x(`${w}: a step that is nothing: ${key.slice(0, 80)}`); continue; }
        if (['say', 'go', 'look', 'turn', 'clip', 'in', 'out', 'stop', 'over'].includes(verb)) who(s[verb], s); for (const n of [s.clip && s.name, s.go && s.over, s.over && !s.go && !s.put && s.name]) if (n && !CLIPS[n]) x(`${w}: no clip is called ${n}`); if (s.sound && !FOLEY[s.sound]) x(`${w}: no sound is called ${s.sound}`);
        for (const n of [s.put, s.hide, s.show, s.wear, s.swap, s.swap && s.to]) if (n && !props[n]) x(`${w}: no prop is called ${n}`); if (s.put && s.in && s.in !== 'ilse') who(s.in, s); }
      const maybe = new Set(); for (const k in cast) { if (cast[k] === null) continue; // is the story already using them?
        for (const e of BEATS) { if (m.day < e.day || m.day > lastDay(e)) continue; const mine = typeof e.who === 'string' && e.who === k || e.cast?.[k] || e.stage?.[k], h = e.hours || [6, 23]; if (over(m.hours, h) > 0.3 && (mine || e.crowd)) (e.day === m.day && e.main && over(m.hours, h) > m.hours[1] - m.hours[0] - 0.6 && b0(e) ? look : look)(`${w}: ${k} is ${mine ? 'wanted by' : 'in the crowd of'} beat ${e.id} (${e.main ? 'main' : 'if she likes'}, days ${e.day}-${lastDay(e)}, ${h.join('-')}) until that is done`); else if (over(m.hours, h) > 0.3 && typeof e.who === 'function' && e.day === m.day) maybe.add(e.id); }
        for (const o of [...all, ...list]) for (const q of o.moments) { if (q === m || q.day !== m.day || over(q.hours, m.hours) < -0.3) continue; let qc = {}; try { qc = val(q.cast, makeT(o, {}, false, {}, q.day, q.hours[0])) || {}; } catch (e) { /* */ } if (qc[k] !== undefined && qc[k] !== null && !(o === d && ms.indexOf(q) < ms.indexOf(m))) x(`${w}: ${k} is also in ${o.id}.${q.id} (${q.hours.join('-')})`); } }
      if (maybe.size) say(w, ' ', `may want somebody then: ${[...maybe].join(', ')}`);
      if (m.hinge) for (const e of BEATS) if (e.main && e.day <= m.day && lastDay(e) === m.day && e.hours && e.hours[0] <= m.hours[0] + 0.3 && e.hours[1] >= m.hours[1] - 0.3 && e.hours[1] - e.hours[0] < 4) look(`${w}: the hinge has the same window as the main beat ${e.id} (${e.hours.join('-')})`);
      for (const t of new Set(T.flatMap((q) => q.said))) if (/(^|\s)'|"|\.\.\./.test(t)) look(`${w}: straight quotes or dots in “${t}”`);
    }
  }
  const M = list.length === all.length || !list.length ? all.flatMap((d) => d.moments.map((m) => ({ k: `${d.id}.${m.id}`, m, p: spotOf(at0(d, m)) }))) : []; const pairs = []; M.forEach((a, i) => M.slice(i + 1).forEach((b) => { if (a.m.day === b.m.day && over(a.m.hours, b.m.hours) >= 0.5 && a.p && b.p) { const d = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]); if (d > 24) pairs.push(`${a.k} / ${b.k} (day ${a.m.day}, ${d.toFixed(0)} m)`); } }));
  if (M.length) lines.push(`${pairs.length < 4 ? 'look  ' : '      '} pairs that share an hour at opposite ends of town: ${pairs.length}${pairs.length ? `\n         ${pairs.join('\n         ')}` : ''} (four wanted)`);
  return { bad, lines };
}
const b0 = () => true;
export function route(id, ending) { const d = pick([id])[0], found = []; for (const know of [false, true]) { const R = routes(d, know).states.filter((s) => (ending ? s.end === ending : s.end !== undefined)); const score = (s) => s.how.filter((h) => h[1] !== 'missed').length; const l = R.sort((a, b) => score(b) - score(a)); const by = new Map(); for (const s of l) if (!by.has(s.end)) by.set(s.end, s); for (const [k, s] of by) if (k !== null && !found.some((f) => f.end === k)) found.push({ id, end: k, know, how: s.how }); } return found; }
export { length };
