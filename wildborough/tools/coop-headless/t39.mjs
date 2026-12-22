// Round 37: a rest stop in the deep forest and a seat at the old ruins, and every wayside signpost can be read
// (the two nearest places, how far, and which way from where you stand). Signs never steal another prompt.
import { start } from './common.mjs';
const W = new URL('../../src', import.meta.url).pathname;
const { PROPS, PLACES } = await import(W + '/world/layout.js');
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
const toasts = []; const t0 = g.toast.bind(g); g.toast = (p, text, k) => { toasts.push(text); return t0(p, text, k); };
g.state.hour = 11; S.step(10);
const start0 = PROPS.findIndex((p) => p[0] === 'bench' && p[1] === 147);
const mine = PROPS.map((p, i) => [p, i]).filter(([, i]) => i >= start0 && i < start0 + 7);
ck(start0 > 0 && mine.length === 7, 'the 7 new pieces are in the valley');
let seatOk = 0; const benches = mine.filter(([p]) => p[0] === 'bench');
for (const [p, i] of benches) {
  const it = g.interactions.items.get('bench' + i); const q = it.pos;
  S.place(0, q.x, q.z, p[3] + Math.PI); S.place(1, q.x + Math.cos(p[3]) * 0.6, q.z - Math.sin(p[3]) * 0.6, p[3] + Math.PI); S.step(3);
  it.act(P[0]); S.step(2); it.act(P[1]); S.step(10);
  if (P[0].emote === 'bench' && P[1].emote === 'bench') seatOk++; else out(`bench ${i}: ${P[0].emote} ${P[1].emote}`);
  for (const pl of P) S.stick(pl.slot, 0, 1); S.step(40); for (const pl of P) S.stick(pl.slot, 0, 0); S.step(5);
}
ck(seatOk === benches.length, `the new benches seat both of you (${seatOk}/${benches.length})`);
// every signpost reads, and the arrows agree with where you face
const signs = PROPS.map((p, i) => [p, i]).filter(([p]) => p[0] === 'signpost'); let read = 0, ahead = 0, behind = 0;
for (const [p, i] of signs) {
  const it = g.interactions.items.get('sign' + i); if (!it) { out('no sign ' + i); continue; }
  S.place(0, p[1] + 0.9, p[2], 0); S.step(3);
  const n0 = toasts.length; it.act(P[0]); S.step(2); const t = toasts.slice(n0).join(' ');
  if (/🪧 \S.* m, /.test(t)) { read++; out("  " + t); } else out('sign ' + i + ' said: ' + t);
  // face the nearest named place, then turn round
  const names = ['plaza', 'park', 'beach', 'pier', 'meadow', 'forestEdge', 'ruinsView', 'highmeadow', 'cliffs', 'forest', 'coast', 'ruins', 'home', 'lighthouse', 'commons'];
  const best = names.map((k) => [k, PLACES[k]]).map(([k, [x, z]]) => ({ k, dx: x - p[1], dz: z - p[2] })).filter((o) => Math.hypot(o.dx, o.dz) > 25).sort((a, b) => Math.hypot(a.dx, a.dz) - Math.hypot(b.dx, b.dz))[0];
  P[0].yaw = Math.atan2(best.dx, best.dz); let n1 = toasts.length; g.interactions.items.get('sign' + i).act(P[0]); if (/^🪧 [^·]*ahead/.test(toasts.slice(n1).join(' '))) ahead++;
  P[0].yaw += Math.PI; n1 = toasts.length; it.act(P[0]); if (/^🪧 [^·]*behind/.test(toasts.slice(n1).join(' '))) behind++;
}
ck(read === signs.length, `every wayside signpost can be read (${read}/${signs.length})`);
ck(ahead === signs.length && behind === signs.length, 'the directions follow the way you face');
// a signpost never outranks another prompt standing near it
let stolen = 0;
for (const [p] of signs) for (const it of g.interactions.items.values()) {
  if (/^sign\d/.test(it.id) || !it.pos || typeof it.pos === 'function') continue;
  const q = it.pos; if (Math.hypot(q.x - p[1], q.z - p[2]) > 3) continue;
  S.place(0, q.x, q.z, Math.atan2(p[1] - q.x, p[2] - q.z)); S.step(2); const n = g.interactions.nearest(P[0]);
  if (n && /^sign\d/.test(n.it.id) && it.label && it.label(P[0])) { stolen++; out(`sign beats ${it.id} at ${q.x.toFixed(1)},${q.z.toFixed(1)}`); }
}
ck(stolen === 0, 'no signpost takes over a nearby prompt');
let trapped = 0;
for (const [p] of mine) for (const off of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) {
  const x = p[1] + off[0], z = p[2] + off[1]; let best = 0;
  for (let k = 0; k < 8 && best < 2; k++) { S.place(0, x, z, 0); S.step(3); const x0 = P[0].pos.x, z0 = P[0].pos.z; S.stick(0, Math.sin(k * Math.PI / 4), -Math.cos(k * Math.PI / 4)); S.step(40); S.stick(0, 0, 0); S.step(2); best = Math.max(best, Math.hypot(P[0].pos.x - x0, P[0].pos.z - z0)); }
  if (best < 2) { trapped++; out(`trapped near ${p[0]} at ${x},${z}`); }
}
ck(trapped === 0, 'nobody gets wedged among the new pieces');
ck(err() === e0, 'no errors');
out(`${pass} pass ${fail} fail`); process.exit(0);
