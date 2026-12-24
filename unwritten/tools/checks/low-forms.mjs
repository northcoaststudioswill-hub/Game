// The land between the places in the Low Country (src/low/forms): he walks to it, through it and out of it on the
// controller, does all ten finds by real input, and finds them as he left them after a reload. notes/low-forms.md
import { washLine } from '../../src/low/forms/ground.js';
import { MARKS, CAIRNS, FENCE, LONE, OUTCROPS, FINDS, clearOf } from '../../src/low/forms/plan.js';

import { WALLS, HOLES, GUTTER, HEAPS, LINES } from '../../src/low/ground/plan.js';
import { levelOut, ROUTE } from '../../src/low/wild/plan.js';

export const name = 'low-forms';

export default async ({ ev, page, assert }) => {
  // nothing stands in the way of a road, a place or a post (the arch spans one on purpose; the wash runs under two)
  for (const k in MARKS) if (k !== 'arch') assert(clearOf(MARKS[k].x, MARKS[k].z) >= MARKS[k].r - 0.6, `${k} is too near a road or a place`);
  for (const o of OUTCROPS) assert(clearOf(o[0], o[1]) >= o[2] - 0.4, `the low rock at ${o[0]}, ${o[1]} is too near a road or a place`);
  for (const k in LONE) assert(clearOf(LONE[k].x, LONE[k].z) >= 0, `${k} is too near a road or a place`);

  // what the land was used for: off the roads, the places, the levels and the drays' round, all along
  const along = (P, f) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let k = 0; k <= n; k++) f(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); } };
  const round = []; along([...ROUTE, ROUTE[0]], (x, z) => round.push([x, z])); const drays = (x, z) => Math.min(...round.map((q) => Math.hypot(q[0] - x, q[1] - z)));
  const off = (what, room) => (x, z) => { assert(clearOf(x, z) >= room, `${what} at ${x.toFixed(0)}, ${z.toFixed(0)} is too near a road or a place (${clearOf(x, z).toFixed(1)})`); assert(levelOut(x, z) >= room, `${what} at ${x.toFixed(0)}, ${z.toFixed(0)} is on a screed's level`); assert(drays(x, z) >= 2.4 + room, `${what} at ${x.toFixed(0)}, ${z.toFixed(0)} is in the drays' way (${drays(x, z).toFixed(1)})`); };
  WALLS.forEach((w, i) => along(w.pts, off('wall ' + i, 0.4))); HOLES.forEach((h, i) => along([h.a, h.b], off('post-holes ' + i, 0.2))); along(GUTTER, off('the gutter', 0.4)); for (const [x, z, r] of HEAPS) off('a heap', r - 0.6)(x, z); for (const [a, b, c, d] of LINES) along([[a, b], [c, d]], off('a line', 0.4));

  const line = washLine().map((p) => [p.x, p.z, p.dep, p.tx, p.tz]);
  const lib = () => {   // (everything open, as in the sandbox, but kept: this browser's storage is the check's own)
    const g = __game, c = g.controller, F = g.low.forms; g.enterSandbox(); window.__unwrittenSandbox = false; g.sandboxDo('sb-time', 0.42);
    // on the controller to (x, z): looks where he goes, presses jump when something stands in front of him
    const go = window._go = (x, z, sec = 10, near = 1.2, sprint = true) => {
      let bx = c.pos.x, bz = c.pos.z, still = 0;
      for (let i = 0; i < 30 * sec && Math.hypot(x - c.pos.x, z - c.pos.z) > near; i++) {
        g.cam.yaw = Math.atan2(x - c.pos.x, z - c.pos.z); g.simulate(1 / 30, { moveY: 1, sprint, press: still > 8 && still % 9 === 0 ? ['jump'] : [] });
        g.player.health.current = g.player.health.max; if (i % 3 === 0) { still = Math.hypot(c.pos.x - bx, c.pos.z - bz) < 0.12 ? still + 3 : 0; bx = c.pos.x; bz = c.pos.z; }
      }
      return +Math.hypot(x - c.pos.x, z - c.pos.z).toFixed(1);
    };
    window._put = (x, z) => { g.teleportTo(x, z); g.simulate(0.2, {}); };
    window._way = (P, sec = 10, near = 1.4) => { let m = 0; for (const p of P) m = Math.max(m, go(p[0], p[1], sec, near)); return m; };
    // walks in, faces it, and does it
    window._do = (id, P) => {
      const f = F.finds.get(id); g.teleportTo(P[0][0], P[0][1]); g.simulate(0.2, {}); const miss = P.length > 1 ? _way(P.slice(1), 10, 0.7) : 0;
      go(f.at.x, f.at.z, 5, f.radius * 0.62, false); g.simulate(0.3, {}); g.cam.yaw = Math.atan2(f.at.x - c.pos.x, f.at.z - c.pos.z); g.simulate(0.15, { moveY: 0.2 }); g.simulate(0.2, {});
      const d = +Math.hypot(f.at.x - c.pos.x, f.at.z - c.pos.z).toFixed(2), first = !f.found, h0 = g.player.health.current = 40; g.simulate(1 / 60, { press: ['interact'] }); g.simulate(id === 'flue' || id === 'split' ? 6 : 2.6, {});
      return { id, miss, d, at: [+c.pos.x.toFixed(1), +c.pos.y.toFixed(1), +c.pos.z.toFixed(1)], first, found: f.found, mended: g.player.health.current > h0 + 20 };
    };
  };
  await ev(`(${lib})()`);

  // the ways through: under the arch by the road; the bed from the falls to the pan; out of the pool by the ledges; the maze
  const r = await ev(({ line, M, C }) => {
    const g = __game, c = g.controller, L = g.low, out = {};
    { const P = L.roadLine('long').filter((q) => q.x > 505 && q.x < 590).map((q) => [q.x, q.z]); _put(...P[0]); out.arch = _way(P.slice(1).filter((_, i) => i % 3 === 2)); }
    _put(line[1][0], line[1][1]); out.pool = c.pos.y; out.wash = _way(line.filter((_, i) => i % 4 === 3), 6, 1.8); out.pan = +c.pos.y.toFixed(1);
    // (up the two blocks and over the edge)
    { const [x, z, , tx, tz] = line[0], at = (a, l) => [x - tx * a - tz * l, z - tz * a + tx * l]; _put(...at(-1, -1)); const y0 = c.pos.y; out.ledges = [_way([at(0.6, 3.2)], 6, 0.9), _way([at(1.0, 5.4)], 6, 0.8), _way([at(2.2, 7.0)], 6, 0.8), _way([at(2.6, 11)], 14, 1.2)]; out.up = +(c.pos.y - y0).toFixed(1); out.over = +(c.pos.y - g.low.land.groundAt(c.pos.x, c.pos.z)).toFixed(1); }
    // dropped anywhere in the bed: to its middle, along it to where it meets a road, and out
    out.drops = []; for (const i of [6, 13, 20, 27, 34, 56, 62, 68, 74, 92, 98, 104]) { const p = line[i], s = i % 2 ? 1 : -1, w = 2.6; if (!p) continue; _put(p[0] - p[4] * w * s, p[1] + p[3] * w * s); let j = i; while (j + 1 < line.length && line[j][2] > 0.05) j++; const Q = []; for (let k = i; k <= j; k += 3) Q.push([line[k][0], line[k][1]]); Q.push([line[j][0], line[j][1]]); const m = _way(Q, 6, 1.6); out.drops.push(m); }
    // up the bank on the inside of a bend
    out.bank = 0; for (const i of [17, 60, 96]) { const p = line[i], best = [1, -1].map((s) => { _put(p[0], p[1]); const y0 = c.pos.y; _way([[p[0] - p[4] * 13 * s, p[1] + p[3] * 13 * s]], 7, 1.5); return c.pos.y - y0; }); out.bank += Math.max(...best) > 1.6 ? 1 : 0; }
    const S = M.slots, W = [[-26, 1.0], [-19, 1.6], [-14.5, 1.4], [-12.7, 0], [-11.9, -4], [-11.1, -7.8], [-8.6, -9.8], [-4.6, -10.0], [-1.2, -8.8], [-0.6, -5], [-0.4, -2]].map(([a, b]) => [S.x + a, S.z + b]);
    _put(...W[0]); out.maze = _way(W.slice(1), 6, 0.9); out.back = _way(W.slice().reverse(), 6, 0.9);
    // up to the brow by the cairns
    _put(637, 141); out.cairns = _way(C.map(([x, z], i) => [x + (i < 5 ? -1.3 : 0), z + (i < 5 ? 0 : -1.4)]).concat([[608, 193]]), 10, 1.5); out.brow = +c.pos.y.toFixed(1);
    // to its very edge, and back from it; and across the lip of the falls
    _go(606, 185.2, 4, 0.5, false); const e0 = c.pos.y; out.edge = _go(606, 194, 5, 1, false); out.edgeY = +(c.pos.y - e0).toFixed(1);
    { const [x, z, , tx, tz] = line[0]; _put(x - tx * 6.6, z - tz * 6.6); out.lip = _go(x - tx * 17, z - tz * 17, 6, 1, false); }
    return out;
  }, { line, M: MARKS, C: CAIRNS });
  const j = JSON.stringify(r); if (process.env.SAY) console.log(j);
  assert(r.arch < 1.6, 'stopped under the arch: ' + j); assert(r.wash < 2.2, 'stuck in the dry bed: ' + j); assert(r.up > 5 && r.ledges[3] < 1.3, 'could not climb out of the pool by the ledges: ' + j);
  assert(r.drops.every((d) => d < 2), 'a drop into the bed with no way out: ' + j); assert(r.bank === 3, 'no bank to walk up on the inside of a bend: ' + j);
  assert(r.edge < 1.1 && r.edgeY < 3 && r.lip < 1.1, 'stuck at the edge of the brow or on the lip of the falls: ' + j);
  assert(r.maze < 1.2 && r.back < 1.2, 'the way into the maze or out of it: ' + j); assert(r.cairns < 2 && r.brow > -62.5, 'the cairns do not lead up to the brow: ' + j);

  // the ten, each walked up to and done by hand
  const S = MARKS.slots, H = MARKS.hoods, P = {
    basin: [[S.x - 1.2, S.z - 8.6], [S.x - 0.6, S.z - 4]], load: [[704, 14], [710.6, 23], [712, 28.6]], sight: [[612, 198], [606, 193]], wheel: [[596, -33], [600.6, -37.4]], post: [[550, -97], [547, -102.4]],
    split: [[701, -40], [696, -46]], drop: [[line[8][0], line[8][1]], [line[2][0], line[2][1]]], flue: FENCE.slice(4).map(([x, z]) => [x - 0.8, z + 0.8]), trials: [[868, -104], [874.6, -111]],
    turn: [[H.x - 6, H.z + 6.6], [H.x - 3.2, H.z + 3.6], [H.x - 1.4, H.z + 4.4], [H.x, H.z + 2.4]],
  };
  const D = []; for (const f of FINDS) { const q = await ev(([id, P]) => _do(id, P), [f.id, P[f.id]]); D.push(q); if (process.env.SAY) console.log(JSON.stringify(q)); }
  for (const q of D) { assert(q.first && q.found, `${q.id} was not found by hand: ` + JSON.stringify(q)); assert(q.mended, `${q.id} mended nothing: ` + JSON.stringify(q)); }

  // what it costs, stood where the most of it shows
  const b = await ev(() => {
    const g = __game, F = g.low.forms, V = g.camera.position.constructor, out = { tris: 0, draws: 0, ms: 0, far: Math.round(F.far.geometry.index.count / 3) };
    const M4 = g.camera.matrixWorld.constructor, m = new M4(), Fr = []; void Fr;
    for (const [x, z] of [[548, 21], [576, -20], [606, 192], [703, -2], [712, 26], [724, 56], [768, -40], [748, 60], [830, 100], [853, 103], [870, 150], [880, -104], [700, 60], [640, 60], [540, -100]]) {
      g.teleportTo(x, z); g.simulate(0.1, {});
      for (let a = 0; a < 8; a++) {
        g.cam.yaw = a * Math.PI / 4; g.camera.position.set(x, g.controller.pos.y + 1.8, z); g.camera.lookAt(x + Math.sin(g.cam.yaw) * 10, g.controller.pos.y + 1.6, z + Math.cos(g.cam.yaw) * 10); g.camera.updateMatrixWorld(true); m.multiplyMatrices(g.camera.projectionMatrix, g.camera.matrixWorldInverse);
        // the six planes, taken from the matrix
        const e = m.elements, pl = []; for (let k = 0; k < 3; k++) for (const s of [1, -1]) { const q = [e[3] + s * e[k], e[7] + s * e[4 + k], e[11] + s * e[8 + k], e[15] + s * e[12 + k]], l = Math.hypot(q[0], q[1], q[2]); pl.push(q.map((v) => v / l)); }
        let t = 0, d = 0; const c = new V(); F.group.updateMatrixWorld(true);
        const see = (o) => { if (!o.geometry) return; const G = o.geometry; if (!G.boundingSphere) G.computeBoundingSphere(); const B = o.isInstancedMesh && o.boundingSphere ? o.boundingSphere : G.boundingSphere; c.copy(B.center).applyMatrix4(o.matrixWorld); const r = B.radius; if (o.frustumCulled && pl.some((q) => q[0] * c.x + q[1] * c.y + q[2] * c.z + q[3] < -r)) return; const n = G.index ? Math.min(G.index.count, G.drawRange.count) : G.attributes.position.count; t += n / 3 * (o.isInstancedMesh ? o.count : 1); d++; };
        F.group.traverseVisible(see); const rock = t, dr = d; for (const [, C] of g.low.land.chunks) if (C.mesh.visible) for (const q of C.mesh.children) see(q); out.rock = Math.max(out.rock || 0, Math.round(rock)); d = dr;   // (the finer ground is the forms' doing too: its triangles count)
        if (t > out.tris) { out.tris = Math.round(t); out.at = [x, z, a]; } if (d > out.draws) { out.draws = d; out.dat = [x, z, a]; }
      }
    }
    g.teleportTo(748, 60); g.simulate(1, {}); const ctx = { pos: g.controller.pos, time: 5, sound: g.sound }; const n = 2000, t0 = performance.now(); for (let i = 0; i < n; i++) F.update(1 / 60, ctx); out.ms = +((performance.now() - t0) / n).toFixed(3); return out;
  });
  if (process.env.SAY) console.log(JSON.stringify(b));
  assert(b.far <= 8000, 'the far shapes: ' + JSON.stringify(b)); assert(b.rock <= 60000, 'too much rock in sight: ' + JSON.stringify(b)); assert(b.tris <= 115000, 'too much rock and ground in sight: ' + JSON.stringify(b));   // (the ground here is every place\'s, not only the forms\')
  assert(b.draws <= 20, 'too many draws: ' + JSON.stringify(b)); assert(b.ms < 0.4, 'update: ' + JSON.stringify(b));

  // and it is all as he left it
  const keep = await ev(() => { const s = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/low\.finds/.test(k)) s[k] = localStorage.getItem(k); } return s; });
  assert(Object.keys(keep).length, 'nothing was kept'); const sown = await ev(() => __game.low.forms.finds.get('turn').n.join());
  await page.reload(); await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 }); await ev(`(${lib})()`);
  const k = await ev(() => {
    const g = __game, c = g.controller, F = g.low.forms, out = { n: F.finds.found.size }; _put(853.5, 107); out.sown = F.finds.get('turn').n.join(); _put(696, -46); const s = F.finds.get('split'); out.open = s.open;
    // through the gap he made
    const a = 0.5, at = (v) => [694 + v * Math.sin(a), -50 + v * Math.cos(a)]; _put(...at(3.2)); out.through = _go(...at(-3.2), 6, 0.8, false); _put(711, 27); out.sherd = F.finds.get('load').take.visible; return out;
  });
  if (process.env.SAY) console.log(JSON.stringify(k));
  assert(k.sown === sown && sown !== '4,0,3,5,1,4,2,6,0,3,4,3', 'the pebbles are not as he left them: ' + sown + ' / ' + k.sown);
  assert(k.n === 10 && k.open === 1 && !k.sherd, 'not as he left it: ' + JSON.stringify(k)); assert(k.through < 1, 'the split stone does not let him through: ' + JSON.stringify(k));
  // nothing of the far country (world/distant.js) stands over ground he can walk: a mesa's foot once lay across the north-west
  // (only what is drawn: the sheets keep the unused corners of the hole cut in them)
  const far = await ev(() => { const g = __game, L = g.low.land, v = g.controller.pos.clone(), bad = []; g.scene.traverse((o) => { if (!o.isMesh || o.name !== 'distance' && !(o.parent && o.parent.name === 'distance')) return; const P = o.geometry.attributes.position, I = o.geometry.index.array, D = o.geometry.drawRange, n = Math.min(I.length, D.start + D.count); o.updateWorldMatrix(true, false);
    for (let i = D.start; i < n && bad.length < 4; i++) { v.fromBufferAttribute(P, I[i]).applyMatrix4(o.matrixWorld); if (v.x > 497 && v.x < 923 && v.z > -184 && v.z < 243 && v.y > L.groundAt(v.x, v.z) + 0.5) bad.push([v.x | 0, v.y | 0, v.z | 0].join()); } }); return bad; });
  assert(!far.length, 'the far country stands over the ground at ' + far.join('  '));
};
