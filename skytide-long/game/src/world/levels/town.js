// THE FIRST TOWN (Moss): shape and collision, out of the data in town/plan.js. A bowl open to the harbour; the street climbs to the church; three floors: water, street, roofs.
// Houses' faces (IDA), dress (JORIS), water (OTTO), people (BO, NOOR), finds (KIT) are files in town/; each is called at the end with (K, G, plan) and may give back { frame(dt, real), step(dt), dispose() }.
// One that breaks says so in the console and is left out, the others go on.
import * as THREE from 'three';
import plan from '../../town/plan.js';
import createTownState from '../../town/state.js';
import { townLook } from '../../art/town.js';
// each by itself: one that is missing or broken must not stop the others (Pip). world/index.js waits for ready() before it builds
const M = {}, FILES = { houses: () => import('../../town/houses.js'), dress: () => import('../../town/dress.js'), water: () => import('../../town/water.js'), people: () => import('../../town/people.js'), finds: () => import('../../town/finds.js'), doors: () => import('../../town/doors.js'), loose: () => import('../../town/loose.js'), hoops: () => import('../../town/hoops.js'), finch: () => import('../../town/finch.js'), ounce: () => import('../../town/ounce.js'), signs: () => import('../../town/signs.js') };
export async function ready() { for (const n in FILES) try { M[n] = await FILES[n](); } catch (e) { console.warn('town/' + n + '.js left out:', e); } }
export const seed = 41;
const P = plan, V3 = THREE.Vector3;
export default function (K, G) {
  const box = (w, h, d, x, y, z, mat, o) => K.add(new THREE.BoxGeometry(w, h, d).translate(x, y, z), mat, o), slab = (x0, x1, y0, y1, z0, z1, mat, o) => box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, mat, o);
  const geo = (pos, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  G.town ||= createTownState(G); const parts = {};
  const call1 = n => { const m = M[n], f = m?.default || m?.createWater; if (f) try { parts[n] = f(K, G, P) || {}; return true; } catch (e) { console.warn('town/' + n + '.js', e); } return false; };
  // houses.whole / dress.whole = true: that file gives body, roof and collision itself, mine stay away
  ground(); cistern(); ship(); for (const s of P.STAIRS) stairs(s); ways(); shipyard(); const own = call1('houses') && M.houses.whole; if (!own) { for (const h of P.HOUSES) house(h); hall(); } church(own); toys(call1('dress') && M.dress.whole); works(); den(); if (!call1('doors')) frames(); for (const n of ['water', 'people', 'finds', 'hoops', 'loose', 'finch', 'ounce', 'signs']) call1(n);

  // ---- the ground, one grid. Where two neighbours lie further apart than one can step, a wall of masonry stands instead of a slope
  function ground() {
    const st = P.STEP, X0 = -102, X1 = 102, Z0 = -136.5, Z1 = 142.5, nx = (X1 - X0) / st, nz = (Z1 - Z0) / st, H = new Float32Array((nx + 1) * (nz + 1)), Q = [], C = P.CISTERN, id = (i, j) => j * (nx + 1) + i, hole = (i, j) => Q[id(i, j)] === 'market';
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + i * st, z = Z0 + j * st, q = Q[id(i, j)] = P.zone(x, z); let h = P.ground(x, z); if (q === 'rim') { const k = Math.min(1, Math.max(0, h) / 20); h += 3.2 * K.n3(x * .06, 1, z * .06) * k; h = Math.min(h, 44 + 2.5 * K.n3(x * .03, 5, z * .03)); } H[id(i, j)] = h; }
    // flat ground and the cliffs in bigger pieces: four cells of cliff make one, sixteen of a level floor. Where a big piece of cliff meets small ones, the point in the middle of its edge is laid on the edge, so nothing gapes
    const taken = new Uint8Array((nx + 1) * (nz + 1)), big = [], look = (i, j, n) => { const q0 = Q[id(i, j)]; let flat = true, rim = true; for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) { const k = id(i + a, j + b); if (Q[k] === 'market' || taken[k] && a < n && b < n) return ''; if (Q[k] !== q0 || Math.abs(H[k] - H[id(i, j)]) > 1e-4) flat = false; if (Q[k] !== 'rim') rim = false; } return flat ? 'flat' : rim ? 'rim' : ''; };
    for (const n of [8, 4, 2]) for (let j = 0; j + n <= nz; j += n) for (let i = 0; i + n <= nx; i += n) { const w = look(i, j, n); if (w === 'flat' && Q[id(i, j)] !== 'rim' || w && n === 2) { big.push([i, j, n]); for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) taken[id(i + a, j + b)] = 1; } }
    for (const [i, j, n] of big) if (n === 2) { H[id(i + 1, j)] = (H[id(i, j)] + H[id(i + 2, j)]) / 2; H[id(i, j + 1)] = (H[id(i, j)] + H[id(i, j + 2)]) / 2; H[id(i + 2, j + 1)] = (H[id(i + 2, j)] + H[id(i + 2, j + 2)]) / 2; H[id(i + 1, j + 2)] = (H[id(i, j + 2)] + H[id(i + 2, j + 2)]) / 2; }
    const lists = {}, wall = [], wi = [], matOf = q => q.some(n => n === 'rim') ? 'rock' : ['street', 'square', 'quay', 'lane'].includes(q[0]) ? 'stone_trim' : 'sand'; const quad = (mat, a, b, c, d) => { (lists[mat] ||= []).push([a, b, c, d]); };
    for (const [i, j, n] of big) { const k = [id(i, j), id(i + n, j), id(i, j + n), id(i + n, j + n)]; quad(matOf(k.map(q => Q[q])), ...k); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      if (taken[id(i, j)]) continue; const k = [id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1)], h = k.map(n => H[n]), q = k.map(n => Q[n]); if (q.some(n => n === 'market')) continue;
      const hi = Math.max(...h), lo = Math.min(...h), x = X0 + i * st, z = Z0 + j * st;
      if (hi - lo > 1.05 && !q.includes('rim')) { // a wall: its top follows the upper side
        const dx = Math.max(Math.abs(h[0] - h[1]), Math.abs(h[2] - h[3])), dz = Math.max(Math.abs(h[0] - h[2]), Math.abs(h[1] - h[3])), top = dx > .9 && dz > .9 ? [hi, hi, hi, hi] : dx >= dz ? [Math.max(h[0], h[1]), Math.max(h[0], h[1]), Math.max(h[2], h[3]), Math.max(h[2], h[3])] : [Math.max(h[0], h[2]), Math.max(h[1], h[3]), Math.max(h[0], h[2]), Math.max(h[1], h[3])];
        const [dX, , dZ, dW] = C.door, N = P.DEN.hole, b = x < dX + 1.4 && x > dX - 1.4 && z + st > dZ - dW / 2 && z < dZ + dW / 2 ? 3 : x < N.x && x + st > N.x - .1 && z >= N.cell[0] - .1 && z < N.cell[1] - .1 ? P.DEN.floor + N.h : lo - 1.2, n = wall.length / 3, c = [[x, z], [x + st, z], [x, z + st], [x + st, z + st]];
        for (let a = 0; a < 4; a++) wall.push(c[a][0], top[a] + .03, c[a][1]); for (let a = 0; a < 4; a++) wall.push(c[a][0], b, c[a][1]); wi.push([n, top, b, x, z, st]); continue;
      }
      quad(matOf(q), ...k);
    }
    for (const [mat, l] of Object.entries(lists)) for (let bx = X0; bx < X1; bx += 60) for (let bz = Z0; bz < Z1; bz += 60) {
      const map = new Map(), pos = [], idx = [], v = n => { if (!map.has(n)) { map.set(n, map.size); const i = n % (nx + 1), j = (n - i) / (nx + 1); pos.push(X0 + i * st, H[n], Z0 + j * st); } return map.get(n); };
      for (const [a, b, c, d] of l) { const i = a % (nx + 1), x = X0 + i * st, z = Z0 + (a - i) / (nx + 1) * st; if (x < bx || x >= bx + 60 || z < bz || z >= bz + 60) continue; Math.abs(H[a] - H[d]) < Math.abs(H[b] - H[c]) ? idx.push(v(a), v(c), v(d), v(a), v(d), v(b)) : idx.push(v(a), v(c), v(b), v(b), v(c), v(d)); }
      if (idx.length) K.add(geo(pos, idx), mat);
    }
    // masonry: every face its own corners, so the edges stay sharp
    const chunks = new Map(); for (const [n] of wi) { const p = a => wall.slice((n + a) * 3, (n + a) * 3 + 3), key = Math.floor(wall[n * 3] / 45) + '|' + Math.floor(wall[n * 3 + 2] / 45), c = chunks.get(key) || chunks.set(key, { pos: [], idx: [] }).get(key); for (const f of [[0, 2, 3, 1], [4, 0, 1, 5], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5], [5, 7, 6, 4]]) { const b = c.pos.length / 3; for (const a of f) c.pos.push(...p(a)); c.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); } }
    for (const c of chunks.values()) K.add(geo(c.pos, c.idx), 'stone');
  }

  // ---- below the market: a low half-flooded hall. In by the canal, out by the well
  function cistern() {
    const C = P.CISTERN, [wx, wz, wr] = C.well, f = C.floor; slab(C.x0, 16.6, f - 1, f, C.z0, C.z1, 'stone'); slab(C.x0, C.x0 + 1, f - 1, C.ceil + .1, C.z0, C.z1, 'stone'); slab(C.x0, C.x1, f - 1, C.ceil + .1, C.z0, C.z0 + 1, 'stone'); slab(C.x0, C.x1, f - 1, C.ceil + .1, C.z1 - 1, C.z1, 'stone');
    const [dx, , dz, dw] = C.door; slab(C.x1 - 1, C.x1, f - 1, C.ceil + .1, C.z0, dz - dw / 2, 'stone'); slab(C.x1 - 1, C.x1, f - 1, C.ceil + .1, dz + dw / 2, C.z1, 'stone'); slab(C.x1 - 1, C.x1, 3, C.ceil + .1, dz - dw / 2, dz + dw / 2, 'stone');
    for (const s of [-1, 1]) slab(C.x1, dx + 1.4, f - 1, 3.4, dz + s * (dw / 2 + .3) - .3, dz + s * (dw / 2 + .3) + .3, 'stone'); slab(C.x1, dx + .1, 3, 3.6, dz - dw / 2, dz + dw / 2, 'stone');
    const s = new THREE.Shape(); s.moveTo(C.x0, C.z0); s.lineTo(C.x1, C.z0); s.lineTo(C.x1, C.z1); s.lineTo(C.x0, C.z1); s.closePath(); const ring = (x, z, r) => { const h = new THREE.Path(); h.absarc(x, z, r, 0, Math.PI * 2, true); s.holes.push(h); }; ring(wx, wz, wr); for (const [x, z] of C.grates) ring(x, z, .8);
    const g = new THREE.ExtrudeGeometry(s, { depth: C.top - C.ceil, bevelEnabled: false, curveSegments: 18 }); g.rotateX(Math.PI / 2); g.translate(0, C.top, 0); K.add(g, 'stone_trim');
    for (const [x, z] of C.grates) for (const o of [-.4, 0, .4]) K.beam([x + o, C.top - .06, z - .9], [x + o, C.top - .06, z + .9], .1, .1, { mat: 'metal_rust' });
    K.add(new THREE.LatheGeometry([[wr, -.2], [wr, .75], [wr + .55, .75], [wr + .6, -.2]].map(p => new THREE.Vector2(...p)).reverse(), 24).translate(wx, C.top, wz), 'stone');
    for (const [x, z] of C.pillars) { K.add(new THREE.CylinderGeometry(.6, .7, C.ceil - f, 10).translate(x, (C.ceil + f) / 2, z), 'stone'); box(1.9, .4, 1.9, x, C.ceil - .2, z, 'stone_trim'); }
  }

  // ---- a house: a body and a roof one can run on. What it looks like is IDA's
  function prism(half, rise, len, th = .35) { // ridge along z, bottom at y 0
    const s = new THREE.Shape(); s.moveTo(-half, -th); s.lineTo(half, -th); s.lineTo(half, 0); s.lineTo(.35, rise); s.lineTo(-.35, rise); s.lineTo(-half, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }).translate(0, 0, -len / 2);
  }
  function roof(kind, w, d, rise, over) {
    if (kind === 'gable') return prism(w / 2 + over, rise, d + over * 1.4); if (kind === 'long') return prism(d / 2 + over, rise, w + over * 1.4).rotateY(Math.PI / 2);
    if (kind === 'lean') { const s = new THREE.Shape(), a = d / 2 + over; s.moveTo(-a, 0); s.lineTo(a, -.3); s.lineTo(a, .02); s.lineTo(-a, rise); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: w + over * 1.4, bevelEnabled: false }).translate(0, 0, -(w + over * 1.4) / 2).rotateY(-Math.PI / 2); }
    return new THREE.BoxGeometry(w + .7, .4, d + .7).translate(0, -.2, 0);
  }
  function house(h) {
    K.at({ pos: [h.x, 0, h.z], yaw: h.ry }, () => { slabL(h.w, h.low, h.top - .08, h.d); K.add(roof(h.roof, h.w, h.d, h.rise, h.over).translate(0, h.top, 0), 'coral_a', { lens: true }); });
    function slabL(w, y0, y1, d) { K.add(new THREE.BoxGeometry(w, y1 - y0, d).translate(0, (y0 + y1) / 2, 0), 'stone', { lens: true }); }
  }

  function church(own) {   // own: IDA's houses.js brings tower, bell roof and nave; the boards, the gallery and the clock stay mine
    const C = P.CHURCH, y = C.y, T = C.tower, n = C.nave, z = C.z, x = C.x; if (!own) { box(T, C.body + 1, T, x, y + C.body / 2 - .5, z, 'stone', { lens: true }); box(T + 1.6, 2, T + 1.6, x, y + .4, z, 'stone_trim');
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(1.25, C.belfry - C.body, 1.25, x + a * 3.8, y + (C.belfry + C.body) / 2, z + b * 3.8, 'stone'); box(T + 1, .9, T + 1, x, y + C.body, z, 'stone_trim'); box(T + 1, .9, T + 1, x, y + C.belfry, z, 'stone_trim');
    K.add(new THREE.ConeGeometry(6.9, C.tip - C.belfry, 4, 4).rotateY(Math.PI / 4).translate(x, y + (C.belfry + C.tip) / 2 + .4, z), 'coral_a');
    box(n.w, n.h + 1, n.z1 - n.z0, x, y + n.h / 2 - .5, (n.z0 + n.z1) / 2, 'stone', { lens: true }); K.add(prism(n.w / 2 + 1, n.rise, n.z1 - n.z0 + 1).translate(x, y + n.h, (n.z0 + n.z1) / 2), 'coral_a', { lens: true }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(1.8, 9, 1.6, s * (n.w / 2 + .6), y + 4, n.z1 - 5 - i * 8, 'stone'); }
    // the scaffold on the west side: six boards, then the gallery under the clock
    const g = C.gallery; for (let i = 0; i < P.BOARDS.length; i++) { const [bx, yy, bz] = P.BOARDS[i]; box(3.2, .3, 3.2, bx, yy - .15, bz, 'wood'); K.beam([x - T / 2, yy - 1.7, bz], [bx - .8, yy - .3, bz], .22, .22, { mat: 'wood_dark' }); }
    box(T + 5.6, .5, 3.4, x, g.y - .25, z + T / 2 + 1.7, 'stone_trim'); box(3, .5, T, x + T / 2 + 1.5, g.y - .25, z, 'stone_trim'); for (const a of [-5.5, -2, 2, 5.5]) K.beam([x + a * .8, g.y - 2.6, z + T / 2], [x + a, g.y - .5, z + T / 2 + 2.9], .4, .4, { mat: 'stone' });
    K.add(new THREE.CylinderGeometry(C.clock.r, C.clock.r, .3, 32).rotateX(Math.PI / 2).translate(...C.clock.pos), 'shell', { collide: false }); K.add(new THREE.TorusGeometry(C.clock.r, .28, 8, 32).translate(...C.clock.pos), 'brass', { collide: false });
  }

  function hall() { const H = P.HALL; for (const a of [-1, 1]) for (const b of [-1, -.33, .33, 1]) K.add(new THREE.CylinderGeometry(.34, .42, H.h, 9).translate(H.x + a * (H.w / 2 - .6), H.y + H.h / 2, H.z + b * (H.d / 2 - .8)), 'wood_dark'); K.add(prism(H.w / 2 + .8, H.rise, H.d + 1.4).translate(H.x, H.y + H.h, H.z), 'coral_c', { lens: true }); }

  function ship() { const s = P.SHIP; K.at({ pos: s.pos, yaw: s.yaw, roll: .06, pitch: .03 }, () => { K.hull({ L: s.L, B: s.B, D: s.D, holds: [[-5, 0]], broken: .05, rail: .7 }); K.log([0, -.5, 5], [0, 10, 5.4], .42, { taper: .6 }); K.log([-3.6, 7.4, 5.3], [3.6, 7.4, 5.3], .26); }); }

  function stairs({ a, b, w, land }) {
    const A = new V3(...a), B = new V3(...b), up = B.y - A.y, n = Math.ceil(up / .3), d = new V3(B.x - A.x, 0, B.z - A.z), L = d.length(); d.normalize(); const run = L / n;
    for (let i = 0; i < n; i++) { const yy = A.y + up * (i + 1) / n, m = (i + .5) * run, cx = A.x + d.x * m, cz = A.z + d.z * m, bot = A.y - 1, sx = Math.abs(d.x) > .5 ? run + .02 : w, sz = Math.abs(d.x) > .5 ? w : run + .02; box(sx, yy - bot, sz, cx, (yy + bot) / 2, cz, 'stone_trim'); }
    if (land) box(w, B.y - A.y + 1, 1.8, B.x, (B.y + A.y - 1) / 2, B.z + d.z * .9, 'stone_trim');   // a landing: here one turns aside onto the pier or the bank
  }

  function ways() {
    for (const b of P.BRIDGES) { const [x0, y0, z0] = b.a, [x1, y1, z1] = b.b, hump = b.id === 'foot' ? .9 : .7; K.path([[x0 - 1, y0 - .05, z0], [x0 + .4, y0 + .02, z0], [(x0 + x1) / 2, (y0 + y1) / 2 + hump, (z0 + z1) / 2], [x1 - .4, y1 + .02, z1], [x1 + 1, y1 - .05, z1]], b.w, { th: .7, mat: 'stone', topMat: 'stone_trim', wob: 0 }); }
    for (const p of P.PIERS) { const [x, y, z0] = p.a, z1 = p.b[2]; for (let z = z0 + .7; z < z1; z += 1.4) box(p.w, .22, 1.3, x, y - .11, z, 'wood'); for (let z = z0 + 5; z <= z1; z += 6) for (const s of [-1, 1]) K.log([x + s * (p.w / 2 - .3), -2, z], [x + s * (p.w / 2 - .3), y + 1.1, z], .3); }
    // the long slope: a smooth trough of stone with low banks
    const s = P.SLOPE, [x0, y0, z0] = s.from, [x1, y1, z1] = s.to; K.path([[x0, y0, z0 - 3], [x0, y0, z0], [(x0 + x1) / 2, (y0 + y1) / 2 + .6, (z0 + z1) / 2 - 1], [x1, y1 + .1, z1], [x1, y1 - .1, z1 + 3]], s.w, { th: 1.2, mat: 'stone', topMat: 'stone_trim', wob: 0 });
    for (let i = 0; i < 4; i++) { const k = (i + .8) / 5, yy = y0 + (y1 - y0) * k; K.add(new THREE.CylinderGeometry(.7, .9, yy + 1, 8).translate(x0 + (x1 - x0) * k, (yy - 1) / 2 - .6, z0 + (z1 - z0) * k), 'stone'); }
    const g = P.GATE; for (const a of [-1, 1]) box(2.6, g.h + 2, 3, g.pos[0] + a * (g.w / 2 + 1), g.pos[1] + g.h / 2, g.pos[2], 'stone'); box(g.w + 6, 2.4, 3.2, g.pos[0], g.pos[1] + g.h + 1, g.pos[2], 'stone_trim'); box(g.w, g.h, .6, g.pos[0], g.pos[1] + g.h / 2, g.pos[2] - .4, 'wood_dark');
  }

  function frames() { // only if Vera's doors.js is not there
    for (const d of P.DOORS) K.at({ pos: d.pos, yaw: d.yaw }, () => { for (const a of [-1, 1]) K.add(new THREE.BoxGeometry(.6, 4, .7).translate(a * 1.7, 2, 0), 'brass'); K.add(new THREE.BoxGeometry(4.2, .6, .8).translate(0, 4.2, 0), 'brass'); K.add(new THREE.BoxGeometry(2.9, 4, .2).translate(0, 2, -.2), 'metal_rust'); });
  }

  // the room behind the hole: a short low passage through the wall, then one can stand up again
  function den() {
    const D = P.DEN, h = D.hole, f = D.floor, m = 'stone', L = { lens: true }; slab(D.x0 - .6, h.x, f - .8, f, D.z0 - .6, D.z1 + .6, 'stone_trim'); slab(D.x0 - .6, D.x1 + .5, D.ceil, D.ceil + .5, D.z0 - .6, D.z1 + .6, m);
    slab(D.x0 - .6, D.x0, f - .5, D.ceil, D.z0 - .6, D.z1 + .6, m, L); slab(D.x0, D.x1 + .5, f - .5, D.ceil, D.z0 - .6, D.z0, m, L); slab(D.x0, D.x1 + .5, f - .5, D.ceil, D.z1, D.z1 + .6, m, L);
    for (const s of [-1, 1]) { const e = h.z + s * h.w / 2, o = s < 0 ? D.z0 : D.z1; slab(D.x1, D.x1 + .5, f - .5, D.ceil, Math.min(e, o), Math.max(e, o), m, L); slab(D.x1, h.x - .02, f - .5, f + h.h + .3, Math.min(e, e + s * .3), Math.max(e, e + s * .3), m, L); } slab(D.x1, D.x1 + .5, f + h.h, D.ceil, h.z - h.w / 2, h.z + h.w / 2, m, L); slab(D.x1, h.x - .02, f + h.h, f + h.h + .3, h.z - h.w / 2 - .3, h.z + h.w / 2 + .3, m, L);
  }

  function shipyard() {
    slab(P.CANAL.line[0][0] - 3, P.CANAL.line[0][0] + 3, -1.4, .3, 58.8, 60, 'stone_trim');   // the sill at the mouth of the canal (Otto)
    const c = P.CRANE, [x, y, z] = c.pos, [a, b] = c.arm; for (const [i, k] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.log([x + i * 1.9, y - 1, z + k * 1.9], [x + i * .8, y + c.h - .4, z + k * .8], .34); for (const h of [5, 9.5, 13.5]) { const r = 1.95 - h * .055; box(r * 2.6, .28, r * 2.6, x, y + h, z, 'wood'); }
    K.log(a, b, .55, { taper: .8 }); K.log([x, y + c.h - 1.5, z], [x, y + c.h + 3.4, z], .5); K.log([x, y + c.h + 3.3, z], b, .12);
    // ribs of a ship nobody has finished, on its slip
    for (let i = 0; i < 7; i++) { const zz = 27 + i * 3.4, r = 4.6 * Math.sqrt(1 - Math.pow((i - 3) / 4.6, 2)), yy = zz > 42 ? 2 - (zz - 42) * .158 : 2; K.add(new THREE.TorusGeometry(r, .3, 6, 14, Math.PI).rotateZ(Math.PI).translate(39, yy + r + .4, zz), 'wood'); } K.log([39, 2.5, 25], [39, 1.7, 49], .4);
    for (const s of [-1, 1]) K.log([39 + s * 4.4, 6.6, 28.5], [39 + s * 4.4, 6.2, 46], .3);
    // half of her planks are on: a bowl one runs up in and rolls back
    { const R = 4.25, n = 18, pos = [], idx = []; for (let i = 0; i <= n; i++) { const a = -1.15 + 2.3 * i / n; for (const [r, z] of [[R, 26.4], [R, 41], [R + .25, 26.4], [R + .25, 41]]) pos.push(39 + Math.sin(a) * r, 7 - Math.cos(a) * r, z); } for (let i = 0; i < n; i++) { const a = i * 4, b = a + 4; idx.push(a, a + 1, b, b, a + 1, b + 1, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3, a, b, a + 2, b, b + 2, a + 2, a + 1, a + 3, b + 1, b + 1, a + 3, b + 3); } K.add(geo(pos, idx), 'wood'); }
  }

  // ---- what makes going about a joy
  function toys(own) {
    if (!own) for (const w of P.AWNINGS) { const h = P.house(w.on); K.at({ pos: [h.x, h.y, h.z], yaw: h.ry }, () => { const g = new THREE.BoxGeometry(w.w, .16, 2.5); g.rotateX(.2).translate(w.lx, w.ly, h.d / 2 + 1.15); K.add(g, 'coral_b', { bounce: w.up, oneWay: true }); for (const s of [-1, 1]) K.beam([w.lx + s * (w.w / 2 - .1), w.ly - 1.4, h.d / 2], [w.lx + s * (w.w / 2 - .1), w.ly - .4, h.d / 2 + 2.1], .1, .1, { mat: 'wood_dark', collide: false }); }); }
    if (!own) for (const l of P.LINES) { const [x, y, z0] = l.a, z1 = l.b[2], n = 8; for (let i = 0; i < n; i++) { const za = z0 + (z1 - z0) * i / n, zb = z0 + (z1 - z0) * (i + 1) / n, sag = k => y - 1.1 * 4 * k * (1 - k); K.beam([x, sag(i / n), za], [x, sag((i + 1) / n), zb], 1.1, .12, { mat: 'shell' }); } for (const z of [z0, z1]) K.log([x, P.ground(x, z) - .5, z], [x, y + .9, z], .2); }
    for (const g of [...P.GONGS, ...P.CALLS, ...P.NEST.gongs, ...P.SONG]) K.gong(...g.pos, { mount: 'none', yaw: g.yaw || 0, id: g.id });
    { const [x, y, z] = P.NEST.pos; K.mesa(x, z, P.NEST.r, y, { base: y - 9, topMat: 'sand', sideMat: 'rock', flare: -.5, strata: .3 }); }
    // the gongs hang from ropes strung over the roofs; one looks along the rope and knows where it goes on
    const rope = l => { for (let i = 0; i + 1 < l.length; i++) K.beam(l[i], l[i + 1], .09, .09, { mat: 'rope', collide: false }); }, up = g => [g.pos[0], g.pos[1] + 1.62, g.pos[2]], [r1, r2, r3, r4, r5, r6, r7, r8, r9, r10] = P.GONGS.map(up);
    { const c = Object.fromEntries(P.CALLS.map(g => [g.id, up(g)])); rope([[-9, 14.6, 33.4], c.c0, [10, 14, 33]]); rope([[7, 14.8, 28.4], c.c1, c.c2, c.k1, c.k2, c.k3, [29, 19.4, -11]]); rope([[-9, 15.4, 8], c.l1, c.l2, [-27, 19, -12]]); rope([[-28, 18.6, -16], c.l3, [-41, 23.4, -23]]); rope([[-40, 24.4, -26], c.l4, c.l5, [-25, 27, -46]]); }
    rope([[11.4, 14, 32.5], r1, r2, r3, [36.4, 20.4, 44.4]]); rope([[52, 20, 14], r4, r5, [44, 26, -13]]); rope([[38, 25, -16], r6, [32, 18.4, -31], r7, [18, 24.4, -48.5]]); rope([[-59.5, 27.6, -12], ...P.NEST.gongs.map(up), [-72, 42, -28]]); rope([[13, 25, -48.5], r8, r9, r10, [-21, 26, -48.5]]); { const s = P.SONG.map(up); rope([[-14, 17.4, -73], ...s.slice(0, 5), [7, 30, -92]]); rope([[0, 36, -82], s[5], s[6], [4.2, 45.4, -62]]); } if (!own) for (const [x, z, r, up] of P.DOMES) { const y = P.ground(x, z); K.add(new THREE.SphereGeometry(r, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .72, 1).translate(x, y, z), 'coral_b', { bounce: up }); }
    for (const v of P.VENTS) K.entity({ type: 'vent', pos: v.pos, height: v.height, radius: v.radius, rest: v.canal ? () => (G.town?.water?.full ?? 0) > .5 : null }); for (const [x, y, z] of P.LEDGES) box(1.7, .25, 2.2, x, y - .12, z, 'wood');
  }
  // ---- what works again when a level is cleared (G.town.k): each stands still until then, and even so one can climb on it
  function works() {
    const W = P.WORKS, turn = id => { let p = 0, last = 0; return t => { const dt = Math.min(.05, Math.max(0, t - last)); last = t; p += dt * (G.town?.k(id) || 0); return p; }; }, boxes = l => l.map(([w, h, d, x, y, z, m, rx = 0]) => [new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z), m]), ease = (u, a, b) => { u = Math.min(1, Math.max(0, (u - a) / (b - a))); return u * u * (3 - 2 * u); }, updown = u => ease(u, .12, .45) - ease(u, .6, .95);
    { // the wheel in the canal: eight boards that stay level, a boardwalk round a wheel
      const w = W.wheel, p = turn('lock'), rim = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; rim.push([new THREE.BoxGeometry(.24, w.r * 2, .24).rotateX(a / 2 + (i % 2) * Math.PI / 2).translate(w.w / 2 + .3, 0, 0), 'wood_dark']); } rim.push([new THREE.TorusGeometry(w.r, .16, 6, 28).rotateY(Math.PI / 2).translate(w.w / 2 + .3, 0, 0), 'wood_dark'], [new THREE.CylinderGeometry(.3, .3, w.w + 1.4, 8).rotateZ(Math.PI / 2).translate(.3, 0, 0), 'metal_rust']);
      K.mover(rim, (t, o) => { o.position.set(...w.pos); o.rotation.x = p(t) * w.speed; }); for (let i = 0; i < 8; i++) { const q = turn('lock'); K.mover(boxes([[w.w, .24, 1.7, 0, -.12, 0, 'wood']]), (t, o) => { const a = i / 8 * Math.PI * 2 + q(t) * w.speed; o.position.set(w.pos[0], w.pos[1] - Math.cos(a) * w.r, w.pos[2] + Math.sin(a) * w.r); }); }
    }
    for (const [id, l] of [['rigging', W.crane], ['scales', W.basket]]) { const p = turn(id); K.mover(boxes([[l.w, .3, l.w, 0, -.15, 0, 'wood'], [.16, .9, l.w, -l.w / 2, .3, 0, 'rope'], [.16, .9, l.w, l.w / 2, .3, 0, 'rope']]), (t, o) => { const u = p(t) / l.time % 1; o.position.set(l.pos[0], l.y0 + (l.y1 - l.y0) * updown(u), l.pos[2]); }); K.beam([l.pos[0], l.rope, l.pos[2]], [l.pos[0], l.y1 + 3, l.pos[2]], .1, .1, { mat: 'rope', collide: false }); }
    { // the raft he arrives on: it lies on the water and dips when somebody lands
      const R = P.RAFT, w = R.w; let y = 0, v = 0, was = false, last = 0; const logs = []; for (let i = 0; i < 5; i++) logs.push([new THREE.CylinderGeometry(.5, .5, w, 9).rotateX(Math.PI / 2).translate((i - 2) * w / 5, -.55, 0), 'wood_dark']); logs.push([new THREE.BoxGeometry(w, .22, w).translate(0, -.11, 0), 'wood'], [new THREE.BoxGeometry(w + .3, .2, .4).translate(0, -.24, w / 2 - .4), 'rope'], [new THREE.BoxGeometry(w + .3, .2, .4).translate(0, -.24, .4 - w / 2), 'rope']);
      const mv = K.mover(logs, (t, o) => { const dt = Math.min(.05, Math.max(0, t - last)); last = t; const on = G.player?.groundMover === mv0(); if (on && !was) v -= 1.5; was = on; v += (-(y + (on ? .1 : 0)) * 34 - v * 3.6) * dt; y += v * dt; o.position.set(R.pos[0], R.pos[1] + y + Math.sin(t * 1.1) * .045, R.pos[2]); o.rotation.set(Math.sin(t * .8) * .012, 0, Math.sin(t * .95 + 1) * .014); }); function mv0() { return mv_; } var mv_ = mv;
    }
    { const f = W.ferry, p = turn('sleepers'); K.mover([[new THREE.BoxGeometry(3, .3, 6.4).translate(0, 0, 0), 'wood'], [new THREE.BoxGeometry(.3, .8, 6.6).translate(-1.6, .3, 0), 'wood_dark'], [new THREE.BoxGeometry(.3, .8, 6.6).translate(1.6, .3, 0), 'wood_dark']], (t, o) => { const u = p(t) / f.time % 1, k = updown(u); o.position.set(f.a[0] + (f.b[0] - f.a[0]) * k, .35 + Math.sin(t * 1.3) * .06, f.a[2] + (f.b[2] - f.a[2]) * k + Math.sin(k * Math.PI) * 9); }); }
    { const c = P.CHURCH.clock, p = turn('clock'); for (const [l, w, sp, a0] of [[2.1, .34, .9, 1.05], [1.4, .42, .075, 4.28]]) K.mover([[new THREE.BoxGeometry(w, l, .5).translate(0, l / 2, 0), 'metal_rust']], (t, o) => { const q = Math.floor(p(t)) + Math.min(1, (p(t) % 1) * 5); o.position.set(c.pos[0], c.pos[1], c.pos[2] + .45); o.rotation.z = -(a0 + q * sp * .5236); }); }   // ten past eight until the level is cleared, then a tick a second
  }
  // the water in the well draws him to its middle, so that he comes out of the hole and not against the ceiling
  K.update((t, dt) => { const p = G.player, [x, z, r] = P.CISTERN.well; if (!p || p.pos.y > 6 || p.pos.y < -.5 || p.state === 'zip') return; const dx = x - p.pos.x, dz = z - p.pos.z; if (Math.hypot(dx, dz) > r) return; const k = 1 - Math.exp(-9 * dt); p.vel.x += (dx * 5 - p.vel.x) * k; p.vel.z += (dz * 5 - p.vel.z) * k; });
  // out at sea a current turns him back; there is nothing to fall into
  K.update((t, dt) => { const p = G.player; if (!p) return; if (p.pos.z > 100) p.vel.z -= (p.pos.z - 100) * 6 * dt; const o = Math.abs(p.pos.x) - 78; if (p.pos.z > 62 && o > 0) p.vel.x -= Math.sign(p.pos.x) * o * 6 * dt; });
  for (const [x, z, r] of [[-70, 92, 3.4], [-62, 99, 2.2], [68, 90, 3], [59, 97, 2.4], [71, 101, 1.8]]) K.boulder(x, .2, z, r, { sy: .7 });
  // they live as long as the place does: one entity carries them all
  G.spawners.town = () => {
    G.town.start(); let look = null, lit = null; G.game.level?.root.traverse(o => { if (o.isMesh && ['rope', 'sand', 'stone_trim'].includes(o.userData.mat)) o.castShadow = false; });   // ground and ropes throw no shadow one would miss, and a phone pays for each
    const all = Object.entries(parts), call = (what, ...a) => { for (const [n, p] of all) if (p[what]) try { p[what](...a); } catch (e) { console.warn('town/' + n + '.js ' + what, e); p[what] = null; } };
    return { parts, step(dt) { call('step', dt); }, frame(dt, real) { if (!look) { look = G.town.look = townLook(G, { water: P.HARBOUR.water }); look.mist?.([0, 100], [150, 90]); } if (G.town.windows && G.town.windows !== lit) look.windows?.(lit = G.town.windows); look.frame?.(real ?? dt); call('frame', dt, real); }, dispose() { look?.stop?.(); call('dispose'); } };
  }; K.entity({ type: 'town', pos: [0, 0, 0] });
  return { plan: P, name: 'The Town', spawn: P.spawnAt(G.town?.from), noFloor: true, move: 'town', snug: [{ x0: P.DEN.x0 - 1, x1: P.DEN.hole.x + .15, y0: P.DEN.floor - .6, y1: P.DEN.ceil, z0: P.DEN.z0 - .5, z1: P.DEN.z1 + .5, at: [P.DEN.hole.x + 1.8, P.DEN.floor, P.DEN.hole.z] }], killY: -20, mood: 'town', cell: 110, seaY: 130, ceilingY: 130 };
}
