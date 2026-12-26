// Air you can see and HIT. (Knox)  No circling, ever: every rising air is a thing. You cross its heart, pull up inside, and it throws you as high as you were fast. Then it is spent for a while.
//   list: [{id, kind, pos (foot, on the ground), r, top (metres above the foot), power 0..1, spent 0..1 (1 = just used, falls back to 0), born}]  drawn by Vera and Pip, kind says how it looks:
//     dust (a dust devil over a dry field), storks (a turning pillar of birds), smoke (a chimney, bends with the wind), leaves (off a ridge), cliff (spray and snow up a wall), cloud (Vera: a real one with a flat dark belly, its base is top metres above pos), spray (off a wave), cold (sinks, over ice: pushes DOWN, blue breath)
//   at(pos, out): the wind in m/s, daily wind plus what climbs up slopes that face it. wind {x, z, name}: the same for everybody on one day.
import * as THREE from 'three';
import { createFront } from './front.js';
const clamp = THREE.MathUtils.clamp;
// what grows where. [kind, weight, radius, top, power]
const GROWS = [
  [['dust', 5, 19, 95, 1], ['storks', 2, 24, 120, 1.15], ['smoke', 2, 16, 85, .9], ['leaves', 2, 20, 75, .85]],
  [['cliff', 5, 18, 120, 1.2], ['leaves', 2, 17, 70, .9], ['storks', 1, 20, 140, 1.15], ['cold', 2, 26, 40, 1]],
  [['dust', 3, 16, 90, 1], ['smoke', 3, 14, 110, 1.1], ['cloud', 3, 32, 200, 1.4], ['storks', 1, 20, 120, 1.1]],
  [['spray', 5, 21, 62, 1.15], ['storks', 2, 22, 100, 1.1], ['smoke', 1, 16, 85, 1]],
];
const CELL = 300, SPENT = 25;
export default function create(G) {
  const A = { list: [], wind: { x: 0, z: -3, speed: 3, name: '' }, at, next, WINDS: 8 }, cells = new Map(), v = new THREE.Vector3(), n = new THREE.Vector3(); let seed = 1, inside = null, y0 = 0, vy = 0, given = 0, rideT = 0, wall = 0, cold = 0, dayT = 0, breath = false;
  const front = createFront(G, A), h = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + seed * .013) * 43758.5453; return s - Math.floor(s); };
  A.levelStart = o => {
    seed = o?.seed || 1; cells.clear(); A.list.length = 0; inside = null; dayT = 0; breath = false; front.start(o?.start?.z ?? 0);
    // the wind of the day: eight winds, the same for everybody on one date
    const k = Math.floor(h(seed, 9) * 8), a = k / 8 * 6.283, s = 2 + h(seed, 4) * 5; A.wind = { x: Math.sin(a) * s, z: -Math.cos(a) * s, speed: +s.toFixed(1), dir: k, name: ['south', 'southwest', 'west', 'northwest', 'north', 'northeast', 'east', 'southeast'][k] };
  };
  // one cell of the country, once: where the ground tells you there will be rising air. 
  function grow(c) {
    const out = [], land = G.land, k = clamp(land.country(-(c + .5) * CELL), 0, 3), l = GROWS[k], sum = l.reduce((q, e) => q + e[1], 0); let w = h(c, 2) * sum, g = l[0]; for (const e of l) { if ((w -= e[1]) <= 0) { g = e; break; } }
    // the foot of the glacier is the one long climb of the journey: there the snow goes up the rock, strong, four times in a row, and nothing presses down
    const foot = (c + .5) * CELL > 15350 && (c + .5) * CELL < 16700; if (foot) g = ['cliff', 1, 22, 120, 1.9];
    // right before the climb, where somebody who is slow needs it, and not far from the river, which is the easy way
    let x = 0, z = 0, bs = -1e9; for (let a = 0; a < 5; a++) { const Z = -(c + .1 + a * .2) * CELL, rx = land.river ? land.river(-Z) : 0; for (let i = 0; i < 7; i++) { const X = rx + (i - 3) * 38 + (h(c * 7 + a, 20 + i) - .5) * 26, y = land.height(X, Z), rise = land.height(X, Z - 170) - y, kind = land.kind(X, Z), s = (g[0] === 'cold' ? -Math.abs(rise) : rise) * .8 - Math.abs(X - rx) * .035 + (kind === 'water' ? (g[0] === 'spray' ? 30 : -80) : g[0] === 'spray' ? -30 : 0) + (kind === 'ice' && g[0] === 'cold' ? 40 : 0) + h(c, 40 + i + a * 9) * 7; if (s > bs) { bs = s; x = X; z = Z; } } }
    out.push({ id: c, kind: g[0], pos: new THREE.Vector3(x, land.height(x, z), z), r: g[2], top: g[3], power: g[4], spent: 0, born: 0 }); return out;
  }
  // the next thing that lifts in front of the glider, for the bot, the camera and whoever wants to point at it
  function next(pos, max = 900) { let b = null, bd = max; for (const e of A.list) { const d = pos.z - e.pos.z; if (d > 20 && d < bd && e.kind !== 'cold' && e.spent < .2) { bd = d; b = e; } } return b; }
  function at(p, out) {
    const w = A.wind, L = G.land, y = L.height(p.x, p.z), agl = Math.max(0, p.y - y); out.set(w.x, 0, w.z);
    // the wind has to go up where the ground does. Strongest close to it, gone a hundred metres higher
    if (agl < 110) { L.normal(p.x, p.z, n); const up = -(n.x * w.x + n.z * w.z) / Math.max(.25, n.y); out.y = clamp(up, -1.2, 4) * (1 - agl / 110); }
    const c = L.country(p.z);
    // THE WALL: whatever the wind does, along a rock face it goes up. The nearer, the more, from seventy metres on
    if (c === 1) { let best = 0; for (const s of [-1, 1]) for (const d of [18, 38, 64]) if (L.height(p.x + s * d, p.z) > p.y + 6) { best = Math.max(best, 1 - (d - 18) / 66); break; } out.y += best * 6.5; wall = best; cold = 0; if (agl < 70 && L.kind(p.x, p.z) === 'ice') { const b = L.blue?.(p.x, p.z) || 0; out.y -= (p.z < -15350 && p.z > -16700 ? .3 : 1.3) * (1 - agl / 70) * (1 - b); cold = b; } /* cold air presses down on the white side, collects in the blue crevasse and runs down it like a river (Moss #87) */ } else wall = cold = 0;
    // THE COAST: no slope helps you out there, only a hand above the water
    if (c === 3) { out.z += p.z < -40060 ? 5 : -3.5; /* the land breeze goes out to sea with you, behind the last sand it stands against you */ if (L.kind(p.x, p.z) === 'water') out.y = agl < 6 ? 1.1 * (1 - agl / 6) : -.2; }
    { const li = G.run?.light ?? 1; if (li < 1) out.y -= 2.6 * (1 - li); } front.wind(p, out); return out;
  }
  const heart = (e, p) => { const u = clamp((p.y - e.pos.y) / e.top, 0, 1.4), lean = u * 9, x = e.pos.x + A.wind.x * lean * .12, z = e.pos.z + A.wind.z * lean * .12, r = e.r * (.75 + u * .6); return u > 1.05 ? 9 : Math.hypot(p.x - x, p.z - z) / r; };
  A.heart = heart;
  A.step = dt => {
    front.tick(dt); if (cold > .2 && G.game.state === 'fly') { const F = G.flight; F.speed += 4 * cold * clamp((46 - F.speed) / 16, 0, 1) * dt; } const F = G.flight, p = F.pos, c = Math.floor(-p.z / CELL); for (let i = c - 1; i <= c + 10; i++) if (i >= 0 && !cells.has(i)) { const l = grow(i); cells.set(i, l); A.list.push(...l); }
    if (cells.size > 15) for (const [i, l] of cells) if (i < c - 2 || i > c + 12) { cells.delete(i); for (const e of l) A.list.splice(A.list.indexOf(e), 1); }
    // The second breath: once a day, and only in the first eighty seconds. Who is spent that early gets a gust full of leaves right in front of the wing. He sees it, and he has to hit it
    if (G.game.state === 'fly') { dayT += dt; if (!breath && dayT > 12 && dayT < 80 && F.speed < 22 && F.agl < 12 && !['roll', 'rest', 'carried'].includes(F.stateName)) { breath = true; v.copy(F.vel).setY(0).normalize(); const x = p.x + v.x * 62, z = p.z + v.z * 62, e = { id: -1 - dayT, kind: 'leaves', breath: true, pos: new THREE.Vector3(x, G.land.height(x, z), z), r: 24, top: 90, power: 2.1, spent: 0, born: .5 }; A.list.push(e); (cells.get(c) || []).push(e); G.events.emit('breath', { pos: e.pos }); } }
    for (const e of A.list) { e.born = Math.min(1, e.born + dt * .5); if (e.spent > 0 && e !== inside) e.spent = Math.max(0, e.spent - dt / SPENT); }
    if (G.game.state !== 'fly' || ['roll', 'rest', 'carried'].includes(F.stateName)) { inside = null; return; }
    // it draws you in: a glider that comes by within three and a half widths is pulled towards the heart
    if (!inside) for (const e of A.list) { if (e.spent > .15 || e.kind === 'cold') continue; const q = heart(e, p), dz = p.z - e.pos.z; if (q > .9 && q < 3 && dz > -4 && dz < 110) { const s = Math.sign(e.pos.x - p.x) * Math.min(1, 3 - q) * 12 * dt; v.set(s, 0, 0); F.push(v); } }
    if (!inside) { for (const e of A.list) { if (e.spent > .15 || Math.abs(e.pos.z - p.z) > 60) continue; if (heart(e, p) < 1) { inside = e; y0 = p.y; rideT = given = 0; // as high as you were fast: at 20 m/s 20 m, at 30 33, at 45 64, at 60 106: whoever is slow is saved, whoever is fast is thrown
          const s = F.speed, up = clamp(9 + s * s * .027, 20, 120) * e.power * Math.max(.1, G.run?.light ?? 1) * clamp(1.25 - (p.y - e.pos.y) / 28, .3, 1.1); /* its strength is in the FOOT: all of it at five metres, four fifths at twelve, half at twenty, a third above. Nobody lives from the air who never comes down */ vy = Math.sqrt(2 * 9.8 * up); if (e.kind === 'cold') vy = -7; G.events.emit('lift:in', { kind: e.kind, id: e.id, pos: e.pos }); break; } } return; }
    const e = inside, q = heart(e, p); rideT += dt; const pull = clamp(.45 + (F.pitch || 0) * 2.2 + (G.input.stick.y < -.2 ? .35 : 0), .35, 1); // whoever pulls up inside gets all of it, whoever flies straight on gets a third
    if (q < 1) { const a = vy * dt / .55 * (1.15 - q * .6) * (e.kind === 'cold' ? 1 : pull); if (Math.abs(given) < Math.abs(vy)) { given += a; v.set(0, a, 0); F.push(v); G.input.rumble?.(.35, .05); } e.spent = Math.max(e.spent, .3); }
    if (q >= 1.15 || rideT > 3) { e.spent = 1; inside = null; const hgt = Math.max(0, given * given / 19.6); if (G.run?.today) G.run.today.lifts++; G.events.emit('lift', { kind: e.kind, height: Math.round(hgt), id: e.id, full: Math.abs(given) > Math.abs(vy) * .75 }); }
  };
  Object.defineProperty(A, 'inside', { get: () => inside }); Object.defineProperty(A, 'wall', { get: () => wall }); Object.defineProperty(A, 'river', { get: () => cold }); return A;
}
