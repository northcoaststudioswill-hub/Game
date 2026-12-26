// One afternoon. (Knox with Moss)  The sun is the clock. Five happenings in an order nobody knows, then the last minute, then the photograph.
//   ?day=120 makes the whole afternoon two minutes long, for tests.
import * as THREE from 'three';
import { createWishes, WISHES } from './wishes.js';
import { createActs } from './acts.js';
const clamp = THREE.MathUtils.clamp;
// at: places by name, first one that exists. loads: what they carry. ours: the big thing that comes with it
const HAPPENINGS = [
  { name: 'wedding', role: 'wedding', at: ['church', 'street', 'square'], n: 12, speed: 1.3, gap: 1.6, loads: ['veil', 'bowtie', 'cake', 'tophat', 'tiara', 'pearls'], ours: 'arch' },
  { name: 'band', role: 'band', at: ['bandstand', 'square'], n: 9, speed: 1.7, gap: 1.5, loads: ['tuba', 'medal', 'trophy', 'tuba', 'fez'], ours: 'drum' },
  { name: 'race', role: 'rider', at: ['quay', 'square'], n: 9, speed: 7.5, gap: 2.6, loads: ['helmet', 'medal', 'sunglasses'], ours: 'bicycle' },
  { name: 'fashion', role: 'model', at: ['hotel', 'pool', 'square'], n: 8, speed: 1.5, gap: 2.2, loads: ['corset', 'boa', 'sunhat', 'tutu', 'handbag', 'cape'], ours: 'venus' },
  { name: 'moving', role: 'mover', at: ['hotel', 'street', 'square'], n: 8, speed: 1.4, gap: 2, loads: ['lampshade', 'candelabra', 'birdcage', 'parasol'], ours: 'piano' },
];
// Every afternoon has a name and one thing that changes how you are thrown. First the plain one, then one after the other, then as the seed likes, never the same twice running.
// The tide: square, up, down to the water, up, and back to the harbour for the end. Happenings, wishes, new things and the last rain all pull the same way
const TIDE = [['square', 'fountain'], ['bandstand', 'street', 'church'], ['quay', 'pier'], ['hotel', 'pool', 'street'], ['quay', 'pier', 'square']];
const REGATTA = [['pier', 'quay'], ['quay', 'pier'], ['yacht', 'quay'], ['bandstand', 'street'], ['pier', 'quay']];   // that day belongs to the water
export const DAYS = {
  wash: { title: 'The Big Wash', line: 'Every sheet in town is out to dry. Bounce on it!' }, wind: { title: 'The Mistral', line: 'The wind carries whoever lets go. And everybody\'s hats.' }, regatta: { title: 'The Regatta', line: 'The harbour is full of boats. Nobody needs a bridge today.' },
  carnival: { title: 'Carnival', line: 'Today everybody is as silly as the two of you.' }, rain: { title: 'After the Rain', line: 'Everything slides. Hold on, or do not.' },
}, PLAIN = { title: 'The last afternoon', line: 'She gives everything away. Whatever you touch by sunset is yours.' };
export const READY = ['wash', 'wind', 'carnival', 'regatta', 'rain'];   // the days that are finished and may come up by themselves; the others only with ?day=
export default function create(G) {
  const D = { secs: 600, t: 0, order: [], now: null, last: false, done: false, wish: null, kind: undefined, name: PLAIN.title, line: PLAIN.line, wind: new THREE.Vector3(), gust: 0, tide: null, DAYS, WISHES, HAPPENINGS }, wishes = D.wishes = createWishes(G, D), acts = D.acts = createActs(G, D), p = new THREE.Vector3(), v = new THREE.Vector3(); let seed = 1, plan = [], rain = 0, on = false, shown = -1;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, place = names => { const l = G.game.level.places || []; for (const n of names) { const q = l.find(x => x.name === n); if (q) return q.pos; } return G.game.level.spawn.pos; };
  // Called through levelEnd, before the next town is built: G.day.kind is null or 'wash' 'wind' 'regatta' 'carnival' 'rain'
  function choose() { const q = G.params.get('day'), n = (G.save.data.album || []).length; let k = null; if (q && DAYS[q]) k = q; else if (!G.TEST || G.params.has('days')) { if (n > 0 && n <= READY.length) k = READY[n - 1]; else if (n > READY.length) { const l = [null, ...READY].filter(x => x !== D.kind); k = l[(Math.random() * l.length) | 0]; } } D.kind = k; const d = DAYS[k] || PLAIN; D.name = d.title; D.line = d.line; }
  D.levelEnd = () => { choose(); D.wind.set(0, 0, 0); };
  D.levelStart = level => { G.folk.wild = false;
    const want = G.params.get('secs') || G.params.get('day'); D.secs = +want > 0 ? +want : 600; on = level.id !== 'gym' || G.params.has('day') || G.params.has('secs'); if (D.kind === undefined) choose(); if (level.day === undefined && D.kind) level.day = D.kind; seed = ((G.game.seed || 1) * 13) % 2147483646 + 1; for (let i = 0; i < 6; i++) rnd(); D.t = clamp(G.game.sun || 0, 0, 1) * D.secs; D.now = null; D.last = D.done = false; rain = 0; shown = -1;
    const l = [...HAPPENINGS]; for (let i = l.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } D.order = l.map(h => h.name); plan = l.map((h, i) => ({ ...h, at: (D.kind === 'regatta' ? REGATTA : TIDE)[i], t: (.075 + i * .165) * D.secs })).filter(h => h.t > D.t - 2); wishes.start(rnd); acts.start(); sun();
  };
  function sun() { const s = clamp(D.t / D.secs, 0, 1); G.game.sun = s; if (Math.abs(s - shown) > .0015) { shown = s; G.art.sun?.(s); } }
  function begin(h) { const at = place(h.at); D.now = { name: h.name, pos: at.clone(), till: D.t + .13 * D.secs }; G.folk.troupe?.(h.role, { at, n: h.n, speed: h.speed, gap: h.gap, loads: h.loads, secs: .13 * D.secs }); if (!G.loot.ours.some(o => o.id === h.ours) && !G.loot.placed.some(o => o.id === h.ours)) { p.copy(at); const g = G.physics.groundAt(p.x + 3, p.y + 3, p.z + 3, 8); p.set(p.x + 3, g?.point ? g.point.y : p.y, p.z + 3); G.loot.spawn({ id: h.ours, pos: p }); } G.events.emit('happening', { name: h.name, pos: at.clone(), secs: .13 * D.secs }); }
  // last minute: everything that is left goes over the balustrade, in high arcs, towards wherever the two are
  function throwAll(dt) { if ((rain -= dt) > 0) return; rain = .5; const from = place(['villa', 'hotel']), m = G.duo.mid, q = place(['quay', 'square']), dq = Math.hypot(q.x - m.x, q.z - m.z) || 1, lead = Math.min(11, dq * .5); p.copy(from).y += 3; const w = rnd() * 6.283, r = 2 + rnd() * 6, T = 2.6, tx = m.x + (q.x - m.x) / dq * lead + Math.sin(w) * r, tz = m.z + (q.z - m.z) / dq * lead + Math.cos(w) * r; /* the rain walks ahead of them, down to the harbour */ v.set((tx - p.x) / T, (m.y + 1 - p.y) / T + 8 * T, (tz - p.z) / T); const far = Math.hypot(tx - p.x, tz - p.z); if (far > 60) { const k = 1 - 55 / far; p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; p.y = Math.max(p.y, m.y + 12); v.set((tx - p.x) / T, (m.y + 1 - p.y) / T + 8 * T, (tz - p.z) / T); } G.loot.fling(null, p, v, 'villa'); G.events.emit('villa:throw', { pos: p.clone() }); }
  let fine = 0; const goal = new THREE.Vector3();
  // where the day is going: to the next happening from half a minute before it starts, else where the present one is; at the end to the quay
  function tide() { const nxt = plan[0]; D.tide = goal.copy(D.last || !nxt && !D.now ? place(['quay', 'yacht', 'square']) : D.now ? D.now.pos : nxt ? place(nxt.at) : D.tide || place(['square'])); }
  D.step = dt => {
    if (!on || D.done || G.game.state !== 'playing') return; D.t += dt; sun(); while (plan.length && D.t >= plan[0].t) begin(plan.shift()); if (D.now && D.t > D.now.till) D.now = null; wishes.step(dt); acts.step(dt); tide(); if (D.t > D.secs * .4 && !D.last && (fine -= dt) <= 0) { fine = D.secs * .045; G.loot.entrance?.(); }
    if (!D.last && D.t > D.secs * .9) { D.last = true; G.folk.wild = true; G.events.emit('last', { secs: D.secs - D.t, pos: place(['villa', 'hotel']).clone() }); } if (D.last) throwAll(dt);
    if (D.t >= D.secs) { D.done = true; G.events.emit('sunset', {}); G.game.photograph(); }
  };
  return D;
}
