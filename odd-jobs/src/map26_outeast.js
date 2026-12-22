// ===== map26_outeast.js (round 22, map overhaul): everything outside both domes east of x=40, Wending Lake (Linda's)
// and its shores, and the outside face of King Bibi's dome wall. Polish only: no new missions, systems or characters.
//  - Wending Lake was a hard blue rectangle with one straight strip of sand. It now has a shore all the way round
//    (foam line, wet and dry sand, draped over the slopes), rocks, reeds and cattails, lily pads, and a low concrete
//    footing where the dome wall crosses the water, so the gold rim no longer lies on bare water
//  - the warm rock swallowed Big Merv (his home spot was inside it): it moved a few metres east so he sulks beside it,
//    on a flat stepping stone, and the pier got pilings, rails, lantern posts, plank seams, cleats, a bench and a ladder
//    (people walking the pier now stand on the deck instead of inside it)
//  - two old houses straddled the dome wall (the gold rim ran through their rooms): moved clear, outside the wall
//  - the dome wall's outside got a concrete footing with gold anchor brackets and weeds where it meets the ground
//  - Sproutwild's meadow was a flat plane buried under the hills: it now follows the ground, the sprouts sit on it,
//    and a split-rail fence with a gate runs along the bypass side
//  - the Iron Dome ruins: the sign no longer sinks into the hill, plus a cracked footing ring, rubble and a fallen strut
//  - the countryside got grass tufts, wildflowers, rocks, bushes, a tree line at the map edge, a pasture with hay,
//    weeds and litter along the bypass verge, and a few signs in the world's own voice
const M26outeast = { err: 0, firstErr: '', fixes: 0, props: 0, coll: 0, circ: 0, tris: 0, draws: 0, steps: {}, moved: [], signs: 0 };
function err26outeast(e) { M26outeast.err++; M26outeast.firstErr = M26outeast.firstErr || String(e && e.stack || e).slice(0, 300); }
let rs26outeast = 26022;
function rnd26outeast() { rs26outeast = rs26outeast + 0x6D2B79F5 | 0; let t = Math.imul(rs26outeast ^ rs26outeast >>> 15, 1 | rs26outeast); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function rr26outeast(a, b) { return a + (b - a) * rnd26outeast(); }
const LAKE26outeast = { x0: 91, x1: 331, z0: -240, z1: -180, cx: 211, cz: -210 };
const PIER26outeast = { x0: 186, x1: 194, z0: -205, z1: -179, top: 0.8 };
function area26outeast(x, z) { if (x >= 40 && !inDome(x, z) && !inLanternDome(x, z)) return true; return z < -172 && x > 92 && x < 330; }
function deep26outeast(x, z, m) { m = m == null ? 2 : m; return area26outeast(x, z) && area26outeast(x + m, z) && area26outeast(x - m, z) && area26outeast(x, z + m) && area26outeast(x, z - m); }
function q26outeast(x, z) { return Math.sqrt(((x - LD.x) / LD.rx) ** 2 + ((z - LD.z) / LD.rz) ** 2); }
function wallDist26outeast(x, z) { const q = q26outeast(x, z), d = Math.hypot(x - LD.x, z - LD.z); return q > 1e-6 ? (q - 1) * d / q : -1e9; } // metres outside the dome wall (negative inside)
function gh26outeast(x, z) { return typeof gH21 === 'function' ? gH21(x, z) : 0; }
function ghMin26outeast(x, z, r) { let m = gh26outeast(x, z); for (let a = 0; a < 8; a++) m = Math.min(m, gh26outeast(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r)); return m; }
function ghMax26outeast(x, z, r) { let m = gh26outeast(x, z); for (let a = 0; a < 8; a++) m = Math.max(m, gh26outeast(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r)); return m; }
function walk26outeast(x, z) { return typeof walkH23 === 'function' ? walkH23(x, z) : 0; }
function inWater26outeast(x, z, pad) { pad = pad || 0; return x > LAKE26outeast.x0 + pad && x < LAKE26outeast.x1 - pad && z > LAKE26outeast.z0 + pad && z < LAKE26outeast.z1 - pad; }
function inPlay26outeast(x, z) { return Math.abs(x) < 327 && Math.abs(z) < 227; } // collideStatic keeps everyone inside |x| 325, |z| 225
function lotHit26outeast(x0, x1, z0, z1, pad) { pad = pad || 0; if (typeof T20 === 'undefined') return false; for (const L of T20.lots) if (x1 > L.x0 - pad && x0 < L.x1 + pad && z1 > L.z0 - pad && z0 < L.z1 + pad) return true; return false; }
function collHit26outeast(x0, x1, z0, z1, pad, skip) { pad = pad || 0; for (const c of COLL) if (c !== skip && x1 > c.x0 - pad && x0 < c.x1 + pad && z1 > c.z0 - pad && z0 < c.z1 + pad) return true; return false; }
function circHit26outeast(x, z, r, skip) { for (const c of CIRC) { if (c === skip) continue; const dx = x - c.x, dz = z - c.z, rr = r + c.r; if (dx * dx + dz * dz < rr * rr) return true; } return false; }
function circBoxHit26outeast(x0, x1, z0, z1, pad) { for (const c of CIRC) if (c.x + c.r + pad > x0 && c.x - c.r - pad < x1 && c.z + c.r + pad > z0 && c.z - c.r - pad < z1) return true; return false; }
function door26outeast(x0, x1, z0, z1) { try { return typeof doorBlocked24 === 'function' && doorBlocked24(x0, x1, z0, z1); } catch (e) { return false; } }
const SPOTS26outeast = []; // [x, z, r]: npc homes, landmark doors, pickups, drones, cards, gags, eggs, booths, every coordinate named in the source
function spots26outeast() {
  SPOTS26outeast.length = 0; const add = (x, z, r) => { if (typeof x === 'number' && typeof z === 'number' && x > 0) SPOTS26outeast.push([x, z, r]); };
  for (const id in NPCS) { const n = NPCS[id]; if (n.home) add(n.home[0], n.home[1], 2.2); add(n.x, n.z, 2.2); }
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (L.door) add(L.door.x, L.door.z, 5); }
  for (const A of [typeof PICKUPS !== 'undefined' ? PICKUPS : [], typeof DRONES !== 'undefined' ? DRONES : [], typeof CARDS !== 'undefined' ? CARDS : [], typeof GAGS !== 'undefined' ? GAGS : [], typeof EGGS5 !== 'undefined' ? EGGS5 : []]) for (const d of A) add(d.x, d.z, 2.5);
  if (typeof VIG_DEFS !== 'undefined') for (const v of VIG_DEFS) if (v && v.pos) add(v.pos[0], v.pos[1], 4);
  if (typeof BOOTH_POS !== 'undefined') for (const b of BOOTH_POS) add(b[0], b[1], 3);
  if (typeof EXCL20 !== 'undefined') for (const e of EXCL20) add(e[0], e[1], 2);
}
function nearSpot26outeast(x, z, r) { for (const s of SPOTS26outeast) { const dx = x - s[0], dz = z - s[1], rr = r + s[2]; if (dx * dx + dz * dz < rr * rr) return true; } return false; }
// is a spot free for a small piece of scenery of radius r? o.water: may stand in the lake; o.solid: stays clear of named spots too
function free26outeast(x, z, r, o) {
  o = o || {};
  if (!deep26outeast(x, z, o.margin == null ? 2 : o.margin)) return false;
  if (!o.water && inWater26outeast(x, z, -1.5)) return false;
  if (onRoad(x, z, (o.road == null ? 1.6 : o.road) + r)) return false;
  if (walk26outeast(x, z) || walk26outeast(x + r, z) || walk26outeast(x - r, z) || walk26outeast(x, z + r) || walk26outeast(x, z - r)) return false;
  if (lotHit26outeast(x - r, x + r, z - r, z + r, 0.4)) return false;
  if (collHit26outeast(x - r, x + r, z - r, z + r, 0.4)) return false;
  if (circHit26outeast(x, z, r + 0.3)) return false;
  if (door26outeast(x - r - 0.3, x + r + 0.3, z - r - 0.3, z + r + 0.3)) return false;
  if (x > PIER26outeast.x0 - 3 && x < PIER26outeast.x1 + 3 && z > PIER26outeast.z0 - 3 && z < -170) return false;
  if (nearSpot26outeast(x, z, o.solid ? r + 1.5 : r * 0.5)) return false;
  return true;
}
// ---------- collectors: merged parts per 160 m chunk, instanced repeats, atlas signs ----------
const CH26outeast = {};
function part26outeast(x, z) { const k = Math.floor(x / 160) + ',' + Math.floor(z / 160); return CH26outeast[k] || (CH26outeast[k] = P23()); }
const INST26outeast = {};
function inst26outeast(name, geo, mat) { return INST26outeast[name] || (INST26outeast[name] = { geo, mat: mat || null, list: [] }); }
function put26outeast(name, x, y, z, sx, sy, sz, ry, col, rx, rz) { INST26outeast[name].list.push([x, y, z, sx, sy, sz, ry || 0, col, rx || 0, rz || 0]); M26outeast.props++; }
const SIGNS26outeast = [];
function sign26outeast(lines, w, h, bg, fg, x, y, z, ry, posts) {
  SIGNS26outeast.push({ lines, w, h, bg, fg, x, y, z, ry: ry || 0 });
  const L = part26outeast(x, z), c = Math.cos(ry || 0), s = Math.sin(ry || 0);
  L.box(w + 0.14, h + 0.14, 0.07, 0x3a3328, x, y, z, 0, ry || 0, 0); // the board between the two faces
  if (posts) { const g0 = ghMin26outeast(x, z, w / 2); for (const px of [-w / 2 + 0.25, w / 2 - 0.25]) { const wx = x + px * c, wz = z - px * s, g = gh26outeast(wx, wz); const top = y - h / 2 + 0.1; L.box(0.14, top - g + 0.25, 0.14, 0x6a4a2a, wx, (top + g - 0.25) / 2 + 0.06, wz, 0, ry || 0, 0); } }
  M26outeast.signs++; M26outeast.props++;
}
// a split-rail fence from a to b following the ground; returns the post positions
function fence26outeast(ax, az, bx, bz, coll, col) {
  const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 3)), ry = Math.atan2(-(bz - az), bx - ax); col = col || 0x7e6448;
  const posts = []; for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; posts.push([x, z, gh26outeast(x, z)]); }
  for (let i = 0; i <= n; i++) { const [x, z, g] = posts[i]; const L = part26outeast(x, z); L.box(0.2, 1.3, 0.2, tone23(col, 0.86), x, g + 0.55, z, 0, ry + (i % 3) * 0.05, 0); L.box(0.24, 0.06, 0.24, tone23(col, 0.7), x, g + 1.22, z, 0, ry, 0); }
  for (let i = 0; i < n; i++) { const [x0, z0, g0] = posts[i], [x1, z1, g1] = posts[i + 1]; const L = part26outeast(x0, z0), sl = Math.hypot(x1 - x0, z1 - z0), tilt = Math.atan2(g1 - g0, sl);
    for (const hy of [0.48, 0.98]) L.box(sl + 0.05, 0.11, 0.08, i % 2 ? col : tone23(col, 0.93), (x0 + x1) / 2, (g0 + g1) / 2 + hy, (z0 + z1) / 2, 0, ry, tilt); M26outeast.props++; }
  if (coll) { const c = { x0: Math.min(ax, bx) - 0.2, x1: Math.max(ax, bx) + 0.2, z0: Math.min(az, bz) - 0.2, z1: Math.max(az, bz) + 0.2 };
    if (!lotHit26outeast(c.x0, c.x1, c.z0, c.z1, 0.2) && !onRoad((ax + bx) / 2, (az + bz) / 2, 0.5)) { COLL.push(c); M26outeast.coll++; } }
  return posts;
}
// ---------- 1. two old houses that straddled the dome wall move clear of it ----------
function houses26outeast() {
  const cands = [];
  for (const c of COLL) { const w = c.x1 - c.x0, d = c.z1 - c.z0; if (w < 5 || d < 5 || w > 30 || d > 30) continue; const cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2; if (!area26outeast(cx, cz) || inWater26outeast(cx, cz) || wallDist26outeast(cx, cz) < 0) continue;
    const ws = [[c.x0, c.z0], [c.x1, c.z0], [c.x0, c.z1], [c.x1, c.z1]].map(p => wallDist26outeast(p[0], p[1])); if (Math.min(...ws) >= 3) continue;
    const g = world.children.find(o => o.isGroup && Math.abs(o.position.x - cx) < 0.05 && Math.abs(o.position.z - cz) < 0.05); if (g) cands.push([c, g]); }
  for (const [c, g] of cands) {
    const w = c.x1 - c.x0, d = c.z1 - c.z0; let best = null;
    const flat = (x0, x1, z0, z1) => { for (let x = x0; x <= x1 + 0.01; x += Math.max(1, (x1 - x0) / 8)) for (let z = z0; z <= z1 + 0.01; z += Math.max(1, (z1 - z0) / 8)) if (gh26outeast(x, z) > 1.6) return false; return true; }; // the ground is levelled under the new spot
    // a tree standing where the house lands is taken out (instances at its circle, every instanced mesh, and the circle)
    const treeAt = q => { for (const o of world.children) if (o.isInstancedMesh) { const m4 = new THREE.Matrix4(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); const e = m4.elements; if (Math.abs(e[12] - q.x) < 0.06 && Math.abs(e[14] - q.z) < 0.06 && e[0] !== 0) return true; } } return false; };
    const D = g.userData.door24, ok = (dx, dz) => {
      const x0 = c.x0 + dx, x1 = c.x1 + dx, z0 = c.z0 + dz, z1 = c.z1 + dz;
      const W = M26outeast.why = M26outeast.why || {}, no = k => { W[k] = (W[k] || 0) + 1; return false; };
      if (x0 < 42.5) return no('x');
      for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, z0], [(x0 + x1) / 2, z1], [x0, (z0 + z1) / 2], [x1, (z0 + z1) / 2]]) { if (wallDist26outeast(x, z) < 3.6 || !area26outeast(x, z)) return no('wall'); if (onRoad(x, z, 2)) return no('road'); }
      if (collHit26outeast(x0, x1, z0, z1, 1.5, c)) return no('coll'); if (lotHit26outeast(x0, x1, z0, z1, 1.2)) return no('lot'); const cut = CIRC.filter(q => { const m = q.r < 1.6 ? 3.4 : 0.6; return q.x + q.r + m > x0 && q.x - q.r - m < x1 && q.z + q.r + m > z0 && q.z - q.r - m < z1; }); if (cut.some(q => (q.r >= 1.6 && q.x + q.r + 0.6 > x0 && q.x - q.r - 0.6 < x1 && q.z + q.r + 0.6 > z0 && q.z - q.r - 0.6 < z1) || (q.r < 1.6 && !treeAt(q)))) return no('circ');
      if (!flat(x0 - 1.5, x1 + 1.5, z0 - 1.5, z1 + 1.5)) return no('flat');
      for (let x = x0; x <= x1; x += 2) for (let z = z0; z <= z1; z += 2) if (nearSpot26outeast(x, z, 0.8) || walk26outeast(x, z)) return no('spot');
      if (door26outeast(x0 - 0.5, x1 + 0.5, z0 - 0.5, z1 + 0.5)) return no('door');
      if (D) { // the corridor in front of this house's own door must be clear too (house rotation is kept)
        const e = g.matrixWorld.elements, hw = D.dw / 2 + 0.4; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
        for (const lx of [D.dx - hw, D.dx + hw]) for (const lz of [D.fz + 0.6, D.fz + 4.2]) { const X = e[0] * lx + e[8] * lz + e[12] + dx, Z = e[2] * lx + e[10] * lz + e[14] + dz; a0 = Math.min(a0, X); a1 = Math.max(a1, X); b0 = Math.min(b0, Z); b1 = Math.max(b1, Z); }
        if (collHit26outeast(a0, a1, b0, b1, 0.3, c) || lotHit26outeast(a0, a1, b0, b1, 0.3) || circBoxHit26outeast(a0, a1, b0, b1, 0.3) || onRoad((a0 + a1) / 2, (b0 + b1) / 2, 0) || !flat(a0, a1, b0, b1)) return false;
        if (wallDist26outeast((a0 + a1) / 2, (b0 + b1) / 2) < 3) return false; }
      return true; };
    const tries = []; for (let dx = -16; dx <= 16; dx += 0.5) for (let dz = -18; dz <= 18; dz += 0.5) tries.push([dx, dz, dx * dx + dz * dz]);
    tries.sort((a, b) => a[2] - b[2]); g.updateMatrixWorld(true);
    for (const [dx, dz] of tries) if (ok(dx, dz)) { best = [dx, dz]; break; }
    if (!best) { M26outeast.moved.push('stuck ' + c.x0.toFixed(1) + ',' + c.z0.toFixed(1)); continue; }
    { const [dx, dz] = best, x0 = c.x0 + dx, x1 = c.x1 + dx, z0 = c.z0 + dz, z1 = c.z1 + dz, m4 = new THREE.Matrix4();
      for (const q of CIRC.filter(q => q.r < 1.6 && q.x + q.r + 3.4 > x0 && q.x - q.r - 3.4 < x1 && q.z + q.r + 3.4 > z0 && q.z - q.r - 3.4 < z1)) {
        cutTree26outeast(q); M26outeast.fixes++; } }
    { const [dx, dz] = best; let a0 = c.x0 + dx - 2, a1 = c.x1 + dx + 2, b0 = c.z0 + dz - 2, b1 = c.z1 + dz + 2;
      if (D) { const e = g.matrixWorld.elements; for (const lz of [D.fz + 4.6]) for (const lx of [D.dx - 1.5, D.dx + 1.5]) { const X = e[0] * lx + e[8] * lz + e[12] + dx, Z = e[2] * lx + e[10] * lz + e[14] + dz; a0 = Math.min(a0, X); a1 = Math.max(a1, X); b0 = Math.min(b0, Z); b1 = Math.max(b1, Z); } }
      level26outeast(a0, a1, b0, b1, 10); }
    const [dx, dz] = best, E = { x0: c.x0 - 1.6, x1: c.x1 + 1.6, z0: c.z0 - 1.6, z1: c.z1 + 1.6 }, inE = (x, z) => x > E.x0 && x < E.x1 && z > E.z0 && z < E.z1;
    const box3 = new THREE.Box3(), v = new THREE.Vector3(), m4 = new THREE.Matrix4(); let n = 0; const treeC = CIRC.filter(q => q.r < 1.6 && inE(q.x, q.z)); // trees by the old spot stay put
    for (const o of world.children.slice()) {
      if (o.isInstancedMesh) { const me = o.matrixWorld.elements; if (Math.abs(me[12]) + Math.abs(me[14]) > 0.001 || Math.abs(me[0] - 1) > 1e-6 || Math.abs(me[10] - 1) > 1e-6) continue; let ch = false;
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); const e = m4.elements; if (e[13] < 14 && inE(e[12], e[14]) && !treeC.some(q => Math.abs(q.x - e[12]) < 0.06 && Math.abs(q.z - e[14]) < 0.06)) { e[12] += dx; e[14] += dz; o.setMatrixAt(i, m4); ch = true; n++; } }
        if (ch) { o.instanceMatrix.needsUpdate = true; if (o.computeBoundingSphere) o.computeBoundingSphere(); } continue; }
      if (o === g) { o.position.x += dx; o.position.z += dz; n++; continue; }
      if (!(o.isMesh || o.isGroup || o.isSprite)) continue;
      if (o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters && o.geometry.parameters.width > 100) continue;
      box3.setFromObject(o); if (box3.isEmpty()) continue; box3.getCenter(v); const sx = box3.max.x - box3.min.x, sz = box3.max.z - box3.min.z;
      if (sx < 16 && sz < 16 && v.y < 14 && inE(v.x, v.z)) { o.position.x += dx; o.position.z += dz; n++; }
    }
    c.x0 += dx; c.x1 += dx; c.z0 += dz; c.z1 += dz;
    if (typeof FILLER !== 'undefined') for (const f of FILLER) if (Math.abs(f.x - (c.x0 + c.x1 - 2 * dx) / 2) < 0.05 && Math.abs(f.z - (c.z0 + c.z1 - 2 * dz) / 2) < 0.05) { f.x += dx; f.z += dz; }
    g.updateMatrixWorld(true); if (g.userData.inv24) g.userData.inv24 = new THREE.Matrix4().copy(g.matrixWorld).invert();
    { const bx0 = c.x0 - 0.8, bx1 = c.x1 + 0.8, bz0 = c.z0 - 0.8, bz1 = c.z1 + 0.8; // crowns of trees outside the footprint that still reach into the house
      for (const o of world.children) { if (!o.isInstancedMesh || !/Icosahedron|Dodecahedron|Sphere/.test(o.geometry.type) || o.userData.map26) continue;
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); const e = m4.elements, r = Math.hypot(e[0], e[1], e[2]); if (r === 0 || e[13] > 14 || e[13] < 1) continue;
          if (e[12] + r * 0.8 > bx0 && e[12] - r * 0.8 < bx1 && e[14] + r * 0.8 > bz0 && e[14] - r * 0.8 < bz1) { let best = null, bd = 4.5; for (const q of CIRC) if (q.r < 1.6) { const d = Math.hypot(q.x - e[12], q.z - e[14]); if (d < bd) { bd = d; best = q; } }
            if (best) cutTree26outeast(best); else { m4.makeScale(0, 0, 0); o.setMatrixAt(i, m4); o.instanceMatrix.needsUpdate = true; } M26outeast.fixes++; } } } }
    // the old footprint was bare flattened ground; the new spot gets a gravel path to the door and a mailbox
    M26outeast.moved.push((c.x0 - dx).toFixed(1) + ',' + (c.z0 - dz).toFixed(1) + ' by ' + dx + ',' + dz + ' (' + n + ' pieces)'); M26outeast.fixes++;
    if (D) { const e = g.matrixWorld.elements, L = part26outeast(e[12], e[14]); for (let k = 0; k < 4; k++) { const lz = D.fz + 0.9 + k * 0.95, lx = D.dx + (k % 2 ? 0.12 : -0.1); const X = e[0] * lx + e[8] * lz + e[12], Z = e[2] * lx + e[10] * lz + e[14];
      L.box(0.8, 0.05, 0.62, k % 2 ? 0xa8a296 : 0x9c968a, X, gh26outeast(X, Z) + 0.03, Z, 0, Math.atan2(e[8], e[10]) + (k % 2 ? 0.1 : -0.08), 0); M26outeast.props++; } }
  }
}
// take a tree out: every instance standing at its circle (trunk, crown, outline) and crown blobs nearer to it than to any other tree
function cutTree26outeast(q) {
  const m4 = new THREE.Matrix4(), others = CIRC.filter(o => o !== q && o.r < 1.6 && Math.abs(o.x - q.x) < 8 && Math.abs(o.z - q.z) < 8);
  for (const o of world.children) { if (!o.isInstancedMesh || o.userData.map26) continue; const crown = /Icosahedron|Dodecahedron|Sphere/.test(o.geometry.type); let ch = false;
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); const e = m4.elements; if (e[0] === 0 && e[5] === 0) continue; const d = Math.hypot(e[12] - q.x, e[14] - q.z);
      if (d < 0.06 || (crown && d < 2.8 && e[13] > 1 && !others.some(t => Math.hypot(e[12] - t.x, e[14] - t.z) < d))) { m4.makeScale(0, 0, 0); o.setMatrixAt(i, m4); ch = true; } }
    if (ch) o.instanceMatrix.needsUpdate = true; }
  const k = CIRC.indexOf(q); if (k >= 0) CIRC.splice(k, 1);
}
// level the ground over a box (with a soft edge), and carry everything already standing on that ground down with it
function level26outeast(x0, x1, z0, z1, fall) {
  if (typeof TR21 === 'undefined' || !TR21.on || !TR21.h) return; const { x0: gx, z0: gz, s, nx, nz } = TR21, H = TR21.h, old = new Float32Array(H);
  const i0 = Math.max(0, Math.floor((x0 - fall - gx) / s)), i1 = Math.min(nx - 1, Math.ceil((x1 + fall - gx) / s)), j0 = Math.max(0, Math.floor((z0 - fall - gz) / s)), j1 = Math.min(nz - 1, Math.ceil((z1 + fall - gz) / s));
  let ch = 0; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = gx + i * s, z = gz + j * s; if (x < 40.5) continue; const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1), d = Math.hypot(dx, dz); const f = d <= 0 ? 0 : sstep21(0, fall, d); const k = j * nx + i; if (H[k] > 0 && f < 1) { H[k] *= f; ch++; } }
  if (!ch) return; const ax = gx + i0 * s, bx = gx + i1 * s, az = gz + j0 * s, bz = gz + j1 * s, oldH = (x, z) => { const t = TR21.h; TR21.h = old; const h = gH21(x, z); TR21.h = t; return h; };
  for (const o of world.children) { if (!o.isMesh || o.isInstancedMesh || !o.geometry || o.geometry.type !== 'PlaneGeometry' || !o.userData.soft21) continue; const P = o.geometry.attributes.position, cx = o.position.x;
    for (let v = 0; v < P.count; v++) { const x = P.getX(v) + cx, z = -P.getY(v); if (x >= ax - 0.1 && x <= bx + 0.1 && z >= az - 0.1 && z <= bz + 0.1) P.setZ(v, gH21(x, z)); } P.needsUpdate = true; o.geometry.computeVertexNormals(); }
  const m4 = new THREE.Matrix4(), box = new THREE.Box3(), c = new THREE.Vector3();
  for (const o of world.children) { if (o.isInstancedMesh) { const me = o.matrixWorld.elements; if (Math.abs(me[12]) + Math.abs(me[13]) + Math.abs(me[14]) > 0.001) continue; let chg = false;
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); const e = m4.elements; if (e[12] < ax || e[12] > bx || e[14] < az || e[14] > bz) continue; const d = oldH(e[12], e[14]) - gH21(e[12], e[14]); if (d > 0.005) { e[13] -= d; o.setMatrixAt(i, m4); chg = true; } }
      if (chg) { o.instanceMatrix.needsUpdate = true; if (o.computeBoundingSphere) o.computeBoundingSphere(); } continue; }
    if (!(o.isMesh || o.isGroup) || o.userData.soft21) continue; box.setFromObject(o); if (box.isEmpty() || box.max.x - box.min.x > 8 || box.max.z - box.min.z > 8) continue; box.getCenter(c); if (c.x < ax || c.x > bx || c.z < az || c.z > bz) continue;
    const d = oldH(c.x, c.z) - gH21(c.x, c.z); if (d > 0.005) o.position.y -= d; }
  M26outeast.leveled = (M26outeast.leveled || 0) + ch;
}
// ---------- 2. Wending Lake: a shore all the way round ----------
function lakeCurve26outeast(t, a, b, n) { const c = Math.cos(t), s = Math.sin(t); return [LAKE26outeast.cx + a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), LAKE26outeast.cz + b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; }
function shoreAt26outeast(t) { // inner (water's edge) and outer (dry edge) of the shore band at parameter t
  const d1 = 4.6 + 1.0 * Math.sin(t * 5 + 0.7) + 0.6 * Math.sin(t * 11 + 1.9), d2 = 6.2 + 1.3 * Math.sin(t * 7 + 0.3) + 0.7 * Math.sin(t * 13 + 2.6);
  const inn = lakeCurve26outeast(t, 120 - d1, 30 - d1, 7), out = lakeCurve26outeast(t, 120 + d2, 30 + d2, 10), foam = lakeCurve26outeast(t, 119.2 - d1, 29.2 - d1, 7);
  if (out[1] > -178.5) out[1] = -178.5 - 0.25 * (1 + Math.sin(out[0] * 0.21)); // the south shore stops short of the town edge and the road end
  if (Math.sin(t) > 0 && inn[1] > out[1] - 1.5) inn[1] = out[1] - 1.5;
  return { inn, out, foam };
}
function lake26outeast() {
  // the straight sand strip along the south edge gives way to the new shore
  for (const o of world.children) if (o.isMesh && !o.isInstancedMesh && Math.abs(o.position.x - 211) < 0.5 && Math.abs(o.position.z + 179) < 0.5 && o.position.y < 0.3) { o.geometry.computeBoundingBox && o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (bb && (bb.max.x - bb.min.x) * o.scale.x > 200) { o.visible = false; M26outeast.fixes++; } }
  // the shore band: foam, wet sand, dry sand, draped where the ground rises
  const N = 520, rows = 4, pos = new Float32Array(N * rows * 3), col = new Float32Array(N * rows * 3), cs = [new THREE.Color(0xe4f2f8), new THREE.Color(0x9a8a64), new THREE.Color(0xc2b183), new THREE.Color(0xd8c992)];
  for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2, S = shoreAt26outeast(t), mid = [S.inn[0] + (S.out[0] - S.inn[0]) * 0.38, S.inn[1] + (S.out[1] - S.inn[1]) * 0.38];
    const P = [[S.foam[0], 0.078, S.foam[1]], [S.inn[0], 0.098, S.inn[1]], [mid[0], Math.max(0.118, gh26outeast(mid[0], mid[1]) + 0.05), mid[1]], [S.out[0], Math.max(gh26outeast(S.out[0], S.out[1]) + 0.035, inWater26outeast(S.out[0], S.out[1], -3) ? 0.085 : 0), S.out[1]]]; // never dips under the water plane
    const jit = 0.94 + 0.12 * Math.sin(i * 1.7) * Math.sin(i * 0.37);
    for (let r = 0; r < rows; r++) { const k = (i * rows + r) * 3; pos[k] = P[r][0]; pos[k + 1] = P[r][1]; pos[k + 2] = P[r][2]; col[k] = cs[r].r * (r ? jit : 1); col[k + 1] = cs[r].g * (r ? jit : 1); col[k + 2] = cs[r].b * (r ? jit : 1); } }
  const idx = []; for (let i = 0; i < N; i++) { const j = (i + 1) % N; for (let r = 0; r < rows - 1; r++) { const a = i * rows + r, b = j * rows + r, c = i * rows + r + 1, d = j * rows + r + 1; idx.push(a, b, c, b, d, c); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  { const nr = geo.attributes.normal; let up = 0; for (let i = 0; i < nr.count; i++) up += nr.getY(i); if (up < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } geo.setIndex(idx); geo.computeVertexNormals(); } }
  geo.computeBoundingSphere(); const band = new THREE.Mesh(geo, vcm23()); band.receiveShadow = true; band.userData.noOutline = true; band.userData.shore26 = true; world.add(band); M26outeast.fixes++;
  // rocks along the shore, reeds and cattails in the shallows, lily pads further out
  inst26outeast('rock', new THREE.IcosahedronGeometry(1, 0)); inst26outeast('blade', new THREE.BoxGeometry(1, 1, 1)); inst26outeast('tuft', new THREE.ConeGeometry(0.2, 1, 3, 1, true)); inst26outeast('pad', new THREE.CylinderGeometry(1, 1, 1, 7));
  const nearPier = (x, z, m) => x > PIER26outeast.x0 - m && x < PIER26outeast.x1 + m && z > PIER26outeast.z0 - m;
  const keep = (x, z, r) => !nearPier(x, z, 4) && !(x > 172 && x < 210 && z > -186) && !nearSpot26outeast(x, z, r) && Math.hypot(x - 216.4, z + 199.8) > 4.4 && Math.hypot(x - 212, z + 199) > 2.5 && Math.abs(wallDist26outeast(x, z)) > 3.2;
  for (let i = 0; i < 150; i++) { const t = rnd26outeast() * Math.PI * 2, S = shoreAt26outeast(t), f = rr26outeast(-0.15, 0.55), x = S.inn[0] + (S.out[0] - S.inn[0]) * f, z = S.inn[1] + (S.out[1] - S.inn[1]) * f;
    if (!deep26outeast(x, z, 0.5) || !keep(x, z, 0.6) || onRoad(x, z, 1) || walk26outeast(x, z)) continue; const s = rr26outeast(0.25, i % 9 ? 0.75 : 1.3), g = gh26outeast(x, z);
    put26outeast('rock', x, g + 0.05 + s * 0.12, z, s * rr26outeast(1, 1.5), s * rr26outeast(0.5, 0.8), s * rr26outeast(0.9, 1.3), rnd26outeast() * 6.28, rnd26outeast() < 0.5 ? 0x8a8780 : 0x9b958a, rr26outeast(-0.2, 0.2), rr26outeast(-0.2, 0.2)); }
  for (let k = 0; k < 64; k++) { const t = rnd26outeast() * Math.PI * 2, S = shoreAt26outeast(t), cx = LAKE26outeast.cx + (S.inn[0] - LAKE26outeast.cx) * 0.985, cz = LAKE26outeast.cz + (S.inn[1] - LAKE26outeast.cz) * 0.94;
    if (!keep(cx, cz, 1.5) || !deep26outeast(cx, cz, 0.5)) continue; const nb = 4 + Math.floor(rnd26outeast() * 5);
    for (let b = 0; b < nb; b++) { const x = cx + rr26outeast(-1.6, 1.6), z = cz + rr26outeast(-1.2, 1.2), h = rr26outeast(0.9, 1.9), lean = rr26outeast(-0.18, 0.18);
      put26outeast('tuft', x, h / 2, z, 0.3, h, 0.3, rnd26outeast() * 3, rnd26outeast() < 0.5 ? 0x5a8a3a : 0x7a9a48, lean, rr26outeast(-0.15, 0.15));
      if (rnd26outeast() < 0.35) put26outeast('blade', x + Math.sin(lean) * 0, h * 0.9, z, 0.13, 0.34, 0.13, 0, 0x6a4628, lean, 0); } }
  for (let k = 0; k < 26; k++) { const t = rnd26outeast() * Math.PI * 2, S = shoreAt26outeast(t), f = rr26outeast(0.86, 0.95), cx = LAKE26outeast.cx + (S.inn[0] - LAKE26outeast.cx) * f, cz = LAKE26outeast.cz + (S.inn[1] - LAKE26outeast.cz) * (f * 0.6 + 0.2);
    if (!keep(cx, cz, 2) || !inWater26outeast(cx, cz, 2)) continue;
    for (let b = 0; b < 4 + Math.floor(rnd26outeast() * 4); b++) { const x = cx + rr26outeast(-2.5, 2.5), z = cz + rr26outeast(-2, 2), s = rr26outeast(0.35, 0.75); if (!inWater26outeast(x, z, 1)) continue;
      put26outeast('pad', x, 0.075, z, s, 0.02, s, rnd26outeast() * 6.28, rnd26outeast() < 0.5 ? 0x3f8a3a : 0x4f9a40);
      if (rnd26outeast() < 0.3) put26outeast('rock', x + s * 0.2, 0.14, z, 0.12, 0.08, 0.12, 0, 0xf0a0c8); } }
  // the warm rock: Big Merv's home spot was inside it. It moves a few metres east so he sulks beside it, on a flat stone
  const rock = world.children.find(o => o.isMesh && Math.abs(o.position.x - 212) < 0.1 && Math.abs(o.position.z + 196) < 0.1);
  const rc = CIRC.find(c => c.x === 212 && c.z === -196);
  const RX = 216.4, RZ = -199.8, RR = 3.2;
  if (rock) { rock.position.set(RX, 0.12, RZ); rock.scale.set(RR * 2, RR * 1.5, RR * 2); rock.rotation.y = 0.6; M26outeast.fixes++; }
  if (rc) { rc.x = RX; rc.z = RZ; rc.r = RR; }
  const L = part26outeast(RX, RZ), rk = INST26outeast.rock.geo;
  L.add(rk, 0x7d7a72, [RX + 3.1, 0.1, RZ - 1.4], [1.3, 0.7, 1.1], [0.2, 0.7, 0.1]); L.add(rk, 0x85827a, [RX + 1.8, 0.05, RZ + 2.4], [0.9, 0.45, 1.0], [0.1, 1.9, 0]); L.add(rk, 0x77746c, [RX - 0.6, 0.05, RZ - 3.3], [0.8, 0.4, 0.7], [0, 0.4, 0.2]);
  L.add(rk, 0x6f6c66, [212, -0.02, -199], [1.7, 0.13, 1.5], [0, 0.3, 0]); // Merv's stepping stone
  L.box(0.5, 0.06, 0.32, 0xc8a048, RX - 1.6, 1.85, RZ + 2.2, -0.5, 0.4, 0); // a little brass tag on the rock's south face
  // the pier: pilings, rails, plank seams, cleats, a bench, a ladder, lantern posts at the shore end
  const PL = part26outeast(190, -192), wood = 0x8a6a48, dark = 0x5e4630, P0 = PIER26outeast;
  for (let z = P0.z1 - 0.9; z > P0.z0 + 0.2; z -= 0.92) PL.box(7.9, 0.014, 0.05, 0x5a4430, 190, P0.top + 0.007, z);
  const pz = []; for (let z = -180.4; z >= -204.6; z -= 3.03) pz.push(z);
  pz.forEach((z, i) => { for (const x of [P0.x0 + 0.3, P0.x1 - 0.3]) { const lantern = i === 0; PL.cyl(0.19, lantern ? 3.1 : 1.95, dark, x, lantern ? 1.15 : 0.58, z, 0, 0, 0, true);
      if (lantern) { PL.box(0.42, 0.5, 0.42, 0x3a3a3a, x, 2.85, z); PL.box(0.3, 0.36, 0.3, 0xffe08a, x, 2.85, z); PL.box(0.5, 0.08, 0.5, 0x2a2a2a, x, 3.14, z); }
      else PL.box(0.28, 0.06, 0.28, tone23(dark, 0.8), x, 1.58, z); }
    if (i % 2 === 1) for (const x of [P0.x0 + 0.65, P0.x1 - 0.65]) { PL.box(0.5, 0.07, 0.12, 0x9a9aa0, x, P0.top + 0.06, z + 1.5); PL.box(0.12, 0.08, 0.12, 0x9a9aa0, x, P0.top + 0.03, z + 1.5); } });
  for (const x of [P0.x0 + 0.3, P0.x1 - 0.3]) { PL.box(0.1, 0.12, 24.3, wood, x, 1.5, -192.5); PL.box(0.08, 0.1, 24.3, tone23(wood, 0.9), x, 1.08, -192.5); }
  PL.box(7.4, 0.12, 0.1, wood, 190, 1.5, -204.6); PL.box(7.4, 0.1, 0.08, tone23(wood, 0.9), 190, 1.08, -204.6);
  for (let z = -181; z > -205; z -= 4) for (const x of [P0.x0 + 0.3, P0.x1 - 0.3]) PL.box(0.12, 0.5, 0.12, dark, x, -0.05, z + 1.5); // cross braces showing at the waterline
  PL.box(8.2, 0.1, 0.25, tone23(wood, 0.8), 190, 0.24, P0.z0 + 0.1); PL.box(0.22, 0.1, 26, tone23(wood, 0.8), P0.x0, 0.24, -192); PL.box(0.22, 0.1, 26, tone23(wood, 0.8), P0.x1, 0.24, -192);
  // the ladder down off the end, a life ring on the end rail, a bench, a bucket, coiled rope and a tackle box
  for (const dx of [-0.35, 0.35]) PL.box(0.07, 1.6, 0.07, 0x9a9aa0, 192.4 + dx, 0.2, P0.z0 - 0.12); for (let k = 0; k < 4; k++) PL.box(0.7, 0.05, 0.05, 0x9a9aa0, 192.4, -0.3 + k * 0.32, P0.z0 - 0.12);
  PL.add(new THREE.TorusGeometry(0.34, 0.09, 6, 14), 0xe8582c, [188.4, 1.25, P0.z0 + 0.48], [1, 1, 1], [0, 0, 0]); PL.box(0.16, 0.2, 0.05, 0xf4f0e6, 188.4, 1.58, P0.z0 + 0.48); PL.box(0.16, 0.2, 0.05, 0xf4f0e6, 188.4, 0.92, P0.z0 + 0.48);
  PL.box(0.5, 0.08, 1.8, wood, 193.1, 1.24, -189.5); PL.box(0.1, 0.45, 1.8, tone23(wood, 0.85), 193.4, 1.5, -189.5); for (const dz of [-0.75, 0.75]) PL.box(0.4, 0.44, 0.1, dark, 193.1, 1.0, -189.5 + dz);
  COLL.push({ x0: 192.75, x1: 193.65, z0: -190.5, z1: -188.5 }); M26outeast.coll++;
  PL.cyl(0.22, 0.4, 0x4a7ab0, 188.0, 1.0, -186.2, 0, 0, 0, true); PL.cyl(0.2, 0.04, 0x2a4a6a, 188.0, 1.21, -186.2, 0, 0, 0, true);
  PL.add(new THREE.TorusGeometry(0.28, 0.07, 5, 12), 0xc8b080, [187.3, 0.86, -193.6], [1, 1, 1], [Math.PI / 2, 0, 0]); PL.add(new THREE.TorusGeometry(0.17, 0.06, 5, 10), 0xc8b080, [187.3, 0.95, -193.6], [1, 1, 1], [Math.PI / 2, 0, 0]);
  PL.box(0.6, 0.3, 0.36, 0x3a6a3a, 192.6, 0.95, -196.0); PL.box(0.62, 0.05, 0.38, 0x2a4a2a, 192.6, 1.12, -196.0);
  M26outeast.props += 40;
  // the rails are solid along both long sides; the shore end stays open
  COLL.push({ x0: P0.x0, x1: P0.x0 + 0.55, z0: P0.z0, z1: -181.1 }, { x0: P0.x1 - 0.55, x1: P0.x1, z0: P0.z0, z1: -181.1 }); M26outeast.coll += 2;
  // signs and small stories round the shore (everything outside the dome; the north shore is seen from the road)
  sign26outeast(['WENDING LAKE', "LINDA'S. PER THE DIVORCE."], 3.6, 1.1, '#e8f8ff', '#1a4a5a', 83.5, 1.75, -205, Math.PI / 2, true);
  { const x = 85.5, z = -195, g = gh26outeast(x, z), T = part26outeast(x, z); // an empty boat trailer: he took the boat
    if (free26outeast(x, z, 2.2, { solid: true, margin: 1 })) {
      T.box(1.9, 0.12, 0.12, 0x6a7078, x, g + 0.62, z - 1.6); T.box(1.9, 0.12, 0.12, 0x6a7078, x, g + 0.62, z + 1.4); for (const dx of [-0.85, 0.85]) T.box(0.12, 0.12, 4.4, 0x6a7078, x + dx, g + 0.62, z); T.box(0.1, 0.1, 1.6, 0x6a7078, x, g + 0.55, z + 2.9); T.box(0.3, 0.3, 0.3, 0x6a7078, x, g + 0.62, z + 3.6);
      for (const dx of [-1.1, 1.1]) { T.cyl(0.36, 0.22, 0x222226, x + dx, g + 0.36, z - 0.2, 0, 0, Math.PI / 2); T.cyl(0.16, 0.24, 0xb0b0b8, x + dx, g + 0.36, z - 0.2, 0, 0, Math.PI / 2, true); T.box(0.32, 0.08, 0.9, 0x6a7078, x + dx * 0.95, g + 0.72, z - 0.2); }
      for (const dz of [-1.0, 0.3]) T.box(1.5, 0.16, 0.24, 0x3a3a40, x, g + 0.76, z + dz); T.box(0.14, 0.5, 0.14, 0x6a7078, x, g + 0.25, z + 3.0);
      sign26outeast(['HE TOOK THE BOAT.', 'I TOOK THE LAKE. - L.'], 1.6, 0.55, '#ffffff', '#1a4a5a', x, g + 1.3, z + 0.6, Math.PI / 2, false);
      COLL.push({ x0: x - 1.4, x1: x + 1.4, z0: z - 1.9, z1: z + 3.8 }); M26outeast.coll++; M26outeast.props += 4; } }
  { const x = 240, z = -251.5, g = gh26outeast(x, z), B = part26outeast(x, z); // Bessie Watch: a bench, a tripod spotting scope, and the tally
    B.box(2.0, 0.09, 0.5, 0x8a6a48, x - 1.5, g + 0.5, z); B.box(2.0, 0.42, 0.08, 0x7a5a3a, x - 1.5, g + 0.82, z - 0.24); for (const dx of [-0.8, 0.8]) B.box(0.1, 0.5, 0.45, 0x4a4a4a, x - 1.5 + dx, g + 0.25, z);
    for (let k = 0; k < 3; k++) { const a = k * 2.094; B.box(0.04, 1.3, 0.04, 0x3a3a3a, x + 1.2 + Math.sin(a) * 0.25, g + 0.62, z + Math.cos(a) * 0.25, Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); }
    B.cyl(0.09, 0.55, 0x2a3a4a, x + 1.2, g + 1.32, z + 0.12, Math.PI / 2 - 0.1, 0, 0, true); B.cyl(0.11, 0.06, 0x88aacc, x + 1.2, g + 1.34, z + 0.4, Math.PI / 2 - 0.1, 0, 0, true);
    sign26outeast(['BESSIE WATCH', 'SIGHTINGS: 0 (ALMOST: 212)'], 3.0, 0.95, '#2a4a3a', '#d8f0c0', x + 3.6, g + 1.55, z - 0.4, 0, true); M26outeast.props += 4; }
  sign26outeast(['NO SWIMMING', "IT'S MINE. - LINDA"], 2.6, 0.9, '#ffffff', '#c03a2a', 150, gh26outeast(150, -249) + 1.45, -249, 0, true);
  { const x = 262, z = -219, B = part26outeast(x, z); // King Soggy's crown is somewhere in the lake: a buoy marks "somewhere"
    B.cyl(0.42, 0.7, 0xe86a2a, x, 0.2, z, 0, 0, 0, true); B.cyl(0.48, 0.1, 0xf4f0e6, x, 0.42, z, 0, 0, 0, true); B.cyl(0.05, 1.3, 0x3a3a3a, x, 1.15, z, 0, 0, 0, true); B.box(0.36, 0.28, 0.05, 0xf0c030, x + 0.2, 1.62, z);
    sign26outeast(['CROWN:', 'SOMEWHERE HERE'], 1.2, 0.45, '#f0c030', '#3a2a10', x, 1.18, z - 0.06, 0.2, false); M26outeast.props += 2; }
}
// people on the pier stand on its deck (it is 0.8 m above the water), not inside it
function onPier26outeast(x, z) { return x > PIER26outeast.x0 + 0.2 && x < PIER26outeast.x1 - 0.2 && z > PIER26outeast.z0 + 0.2 && z < PIER26outeast.z1 - 0.2; }
{ const _uhr26outeast = updateHR; updateHR = function (dt) { _uhr26outeast(dt); try {
  if (!M26outeast.built) return;
  if (P.rig && P.onFoot && onPier26outeast(P.x, P.z) && P.rig.root.position.y < PIER26outeast.top) P.rig.root.position.y = PIER26outeast.top;
  for (const p of PEDS) { const r = p.rig && p.rig.root; if (r && r.visible && !p.fly && onPier26outeast(r.position.x, r.position.z) && r.position.y < PIER26outeast.top) r.position.y = PIER26outeast.top; }
} catch (e) { err26outeast(e); } }; }
// ---------- 3. the dome wall from outside: footing, anchors, weeds; a breakwater where it crosses the lake ----------
function rim26outeast() {
  inst26outeast('tuft', new THREE.ConeGeometry(0.2, 1, 3, 1, true));
  const segs = []; let t = 0;
  while (t < Math.PI * 2) { const sp = Math.hypot(LD.rx * Math.sin(t), LD.rz * Math.cos(t)), dt = 2.4 / sp, t1 = Math.min(Math.PI * 2, t + dt);
    const p0 = [LD.x + LD.rx * Math.cos(t), LD.z + LD.rz * Math.sin(t)], p1 = [LD.x + LD.rx * Math.cos(t1), LD.z + LD.rz * Math.sin(t1)], tm = (t + t1) / 2, pm = [LD.x + LD.rx * Math.cos(tm), LD.z + LD.rz * Math.sin(tm)];
    let nx = Math.cos(tm) / LD.rx, nz = Math.sin(tm) / LD.rz; const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl;
    segs.push({ p0, p1, pm, nx, nz, len: Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ry: Math.atan2(-(p1[1] - p0[1]), p1[0] - p0[0]) }); t = t1; }
  let land = 0, water = 0, plaques = 0;
  const PLQ = [['POCKET LANTERN', 'DOME WALL. PLEASE DO NOT LICK.'], ['NO EXIT HERE', 'USE A GATE. THERE ARE TWO.'], ['DOME WALL', 'WET PAINT SINCE RELIGHT NIGHT'], ['DOME WALL', 'ALSO TEMPORARY. ASK GLENN.']];
  segs.forEach((s, i) => {
    const [mx, mz] = s.pm, fx = mx + s.nx * 1.85, fz = mz + s.nz * 1.85;
    if (Math.abs(mx - 170) < 13 && mz > 150) return; // the south gate
    if (inWater26outeast(mx, mz, -0.5)) { // the breakwater: a low concrete curb the rim rests on, both sides of the wall line
      if (mx > PIER26outeast.x0 - 1.2 && mx < PIER26outeast.x1 + 1.2) return;
      const L = part26outeast(mx, mz); L.box(s.len + 0.08, 0.5, 4.8, i % 2 ? 0x8f8b82 : 0x96928a, mx, 0.07, mz, 0, s.ry, 0);
      L.box(s.len + 0.08, 0.05, 0.3, 0x6e6a62, mx + s.nx * 2.3, 0.33, mz + s.nz * 2.3, 0, s.ry, 0); L.box(s.len + 0.08, 0.05, 0.3, 0x6e6a62, mx - s.nx * 2.3, 0.33, mz - s.nz * 2.3, 0, s.ry, 0);
      if (i % 7 === 0) { L.box(0.5, 0.75, 0.9, 0xb89040, mx + s.nx * 1.2, 0.55, mz + s.nz * 1.2, 0, s.ry, 0); L.box(0.5, 0.75, 0.9, 0xb89040, mx - s.nx * 1.2, 0.55, mz - s.nz * 1.2, 0, s.ry, 0); }
      water++; return; }
    if (fx < 42 || !area26outeast(fx, fz)) return;
    const e0 = [s.p0[0] + s.nx * 1.85, s.p0[1] + s.nz * 1.85], e1 = [s.p1[0] + s.nx * 1.85, s.p1[1] + s.nz * 1.85];
    for (const [x, z] of [[fx, fz], e0, e1]) { if (onRoad(x, z, 1.2) || walk26outeast(x, z) || walk26outeast(x + s.nx * 0.8, z + s.nz * 0.8)) return; if (lotHit26outeast(x - 0.9, x + 0.9, z - 0.9, z + 0.9, 0)) return; if (collHit26outeast(x - 0.9, x + 0.9, z - 0.9, z + 0.9, 0.1)) return; }
    if (door26outeast(fx - 1.6, fx + 1.6, fz - 1.6, fz + 1.6)) return;
    const g = gh26outeast(fx, fz), L = part26outeast(fx, fz);
    L.box(s.len + 0.06, 0.26 + g, 1.7, i % 3 ? 0xb3ada2 : 0xaca69b, fx, (0.24 + g) / 2 - 0.01, fz, 0, s.ry, 0);
    if (i % 5 === 0) { L.box(0.46, 0.72, 0.92, 0xb89040, mx + s.nx * 1.3, 0.38, mz + s.nz * 1.3, 0, s.ry, 0); L.box(0.9, 0.06, 1.2, 0x8a7a50, mx + s.nx * 1.55, 0.27 + g, mz + s.nz * 1.55, 0, s.ry, 0);
      for (const dl of [-0.3, 0.3]) { const c = Math.cos(s.ry), sn = Math.sin(s.ry); L.box(0.1, 0.07, 0.1, 0x5a5040, mx + s.nx * 1.95 + dl * c, 0.31 + g, mz + s.nz * 1.95 - dl * sn); } }
    if (i % 11 === 3) L.box(s.len * 0.6, 0.012, 0.05, 0x7a766e, fx, 0.25 + g, fz, 0, s.ry + 0.25, 0); // a crack
    const nt = rnd26outeast() < 0.6 ? 1 + Math.floor(rnd26outeast() * 3) : 0;
    for (let k = 0; k < nt; k++) { const d = rr26outeast(2.75, 3.3), along = rr26outeast(-1, 1), c = Math.cos(s.ry), sn = Math.sin(s.ry), x = mx + s.nx * d + along * c, z = mz + s.nz * d - along * sn;
      if (onRoad(x, z, 0.5) || walk26outeast(x, z) || door26outeast(x - 0.3, x + 0.3, z - 0.3, z + 0.3) || lotHit26outeast(x, x, z, z, 0.3)) continue; const h = rr26outeast(0.35, 0.8);
      put26outeast('tuft', x, gh26outeast(x, z) + h / 2, z, rr26outeast(0.8, 1.3), h, rr26outeast(0.8, 1.3), rnd26outeast() * 3, rnd26outeast() < 0.5 ? 0x5e8a36 : 0x74a040); }
    land++;
    if (plaques < PLQ.length && i % 37 === 9 && inPlay26outeast(mx, mz)) { const px = mx + s.nx * 3.8, pz = mz + s.nz * 3.8;
      if (free26outeast(px, pz, 1.0, { margin: 1 })) { sign26outeast(PLQ[plaques], 2.4, 0.75, '#ffd866', '#3a2a10', px, gh26outeast(px, pz) + 1.15, pz, Math.atan2(s.nx, s.nz), true); plaques++; } }
  });
  M26outeast.steps.rimLand = land; M26outeast.steps.rimWater = water; M26outeast.steps.plaques = plaques; M26outeast.props += land + water;
}
// ---------- 4. Sproutwild: the meadow follows the ground, the sprouts sit on it, a fence and gate on the bypass side ----------
function sprout26outeast() {
  const sw = world.children.find(o => o.isGroup && Math.abs(o.position.x - 100) < 0.01 && Math.abs(o.position.z - 240) < 0.01 && o.children.some(c => c.geometry && c.geometry.type === 'PlaneGeometry' && c.geometry.parameters.width === 110));
  if (!sw) return;
  const gnd = sw.children.find(c => c.geometry && c.geometry.type === 'PlaneGeometry' && c.geometry.parameters.width === 110);
  const geo = new THREE.PlaneGeometry(110, 40, 55, 20), P = geo.attributes.position;
  for (let v = 0; v < P.count; v++) { let x = P.getX(v), y = P.getY(v); const ex = 55 - Math.abs(x), ey = 20 - Math.abs(y);
    if (ex < 0.01) x -= Math.sign(x) * (1.2 + 1.1 * Math.sin(y * 0.7 + 1)); if (ey < 0.01) y -= Math.sign(y) * (1.0 + 0.9 * Math.sin(x * 0.45 + 2));
    P.setX(v, x); P.setY(v, y); P.setZ(v, ghMax26outeast(sw.position.x + x, sw.position.z - y, 1.2) + 0.1 - gnd.position.y); } // max of the ground around each vertex so no ridge of grass pokes through between vertices
  P.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); gnd.geometry = geo; gnd.material = gnd.material.clone(); if (typeof SOFT21 !== 'undefined') gnd.material.gradientMap = SOFT21; M26outeast.fixes++;
  // each sprout's ball, leaf and eyes were lifted separately by the terrain pass; put each sprout back together on the ground
  const sp = []; for (let i = 0; i < 9; i++) sp.push({ x: -48 + i * 12, z: i % 2 ? 6 : -6, h: 2 + (i % 3), parts: [] });
  const cv = new THREE.Vector3();
  for (const c of sw.children) { if (c === gnd || !c.isMesh) continue; if (Math.abs(c.position.z + 19) < 0.1) continue; let best = null, bd = 9; for (const s of sp) { const d = Math.hypot(c.position.x - s.x, c.position.z - s.z); if (d < bd) { bd = d; best = s; } } if (best && bd < 3) best.parts.push(c); }
  for (const s of sp) { if (!s.parts.length) continue; const wx = sw.position.x + s.x, wz = sw.position.z + s.z, base = ghMin26outeast(wx, wz, s.h * 0.45) - 0.08;
    for (const c of s.parts) { c.geometry.boundingSphere || c.geometry.computeBoundingSphere(); c.updateMatrixWorld(true); cv.copy(c.geometry.boundingSphere.center).applyMatrix4(c.matrixWorld); const was = gh26outeast(cv.x, cv.z); const orig = c.position.y - (was >= 0.01 ? was : 0); c.position.y = orig + base; } M26outeast.fixes++; }
  // split-rail fence along the bypass side with a gate gap at the sign, short runs down each end
  const fz = 221.6;
  const runs = [[47, 94.6], [105.4, 153]];
  for (const [a, b] of runs) { let ok = true; for (let x = a; x <= b; x += 2) if (walk26outeast(x, fz) || onRoad(x, fz, 0.3) || !deep26outeast(x, fz, 1)) ok = false; if (ok) fence26outeast(a, fz, b, fz, true); }
  if (deep26outeast(46.6, 240, 1)) fence26outeast(47, fz, 47, 257, true); if (deep26outeast(153.4, 240, 1)) fence26outeast(153, fz, 153, 257, true);
  // the gate: two stout posts and a swung-open five-bar gate
  { const L = part26outeast(100, fz); for (const x of [94.6, 105.4]) { const g = gh26outeast(x, fz); L.box(0.32, 1.7, 0.32, 0x6a4a2a, x, g + 0.75, fz); L.box(0.4, 0.08, 0.4, 0x4a3420, x, g + 1.62, fz); }
    const hx = 105.4, g = gh26outeast(hx, fz), ux = -Math.cos(1.2), uz = Math.sin(1.2), ry = Math.atan2(-uz, ux); // swung open into the meadow, hinged on the east post
    for (let k = 0; k < 4; k++) L.box(3.4, 0.1, 0.08, 0x8a6a48, hx + ux * 1.85, g + 0.35 + k * 0.28, fz + uz * 1.85, 0, ry, 0);
    L.box(3.5, 0.1, 0.08, 0x7a5a3a, hx + ux * 1.85, g + 0.75, fz + uz * 1.85, 0, ry, 0.36); L.box(0.12, 1.05, 0.1, 0x7a5a3a, hx + ux * 3.5, g + 0.75, fz + uz * 3.5, 0, ry, 0);
    M26outeast.props += 3; }
  // a smashable picket section stood on the sidewalk right in front of the gate: it moves along the sidewalk, clear of it
  for (const p of PROPS) if (p.type === 'fence' && p.mesh && Math.abs(p.mesh.position.x - 105) < 0.5 && Math.abs(p.mesh.position.z - 218.2) < 0.5) { p.mesh.position.x += 6; p.x += 6; if (p.x0 !== undefined) p.x0 += 6; M26outeast.fixes++; }
  // socks: the sprouts have been at the washing again
  inst26outeast('blade', new THREE.BoxGeometry(1, 1, 1));
  for (let k = 0; k < 18; k++) { const x = rr26outeast(52, 148), z = rr26outeast(223.5, 256); if (circHit26outeast(x, z, 0.4)) continue; put26outeast('blade', x, gh26outeast(x, z) + 0.05, z, 0.16, 0.06, 0.42, rnd26outeast() * 6.28, [0xe04040, 0xf0f0f0, 0x3a6ad0, 0xf0c030, 0x7a3ab0][k % 5]); }
}
// ---------- 5. Iron Dome ruins: sign out of the hill, a cracked footing ring, rubble, a fallen strut, a scorched top ----------
function iron26outeast() {
  const ir = world.children.find(o => o.isGroup && Math.abs(o.position.x - 252) < 0.01 && Math.abs(o.position.z - 226) < 0.01); if (!ir) return;
  for (const c of ir.children) if (Math.abs(c.position.z + 13) < 0.05) { const wx = ir.position.x + c.position.x, wasG = gh26outeast(wx, ir.position.z - 13); c.position.z = -15.6; const nowG = gh26outeast(wx, ir.position.z - 15.6); c.position.y += nowG - Math.max(0, wasG) + 0; M26outeast.fixes++; }
  const cx = 252, cz = 226, L = part26outeast(cx, cz), hill = r => 3.92 * Math.sqrt(Math.max(0, 1 - (r / 14) ** 2)), rk = INST26outeast.rock ? INST26outeast.rock.geo : new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 10; i++) { const a0 = (i + 0.18) / 10 * Math.PI * 2, a1 = (i + 0.82) / 10 * Math.PI * 2; if (i === 3 || i === 7) continue; const am = (a0 + a1) / 2, r = 8.6, x = cx + Math.cos(am) * r, z = cz + Math.sin(am) * r, len = r * (a1 - a0) * (0.75 + 0.2 * Math.sin(i * 3));
    L.box(len, 0.45, 0.9, i % 2 ? 0x9c9a92 : 0x8f8d86, x, gh26outeast(x, z) + hill(r) - 0.05, z, 0.05 * Math.sin(i), -am + Math.PI / 2 + 0.06 * Math.cos(i * 2), -0.33 * Math.cos(0)); }
  for (let i = 0; i < 34; i++) { const a = rnd26outeast() * 6.28, r = rr26outeast(5, 17), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, s = rr26outeast(0.25, 0.8), y = gh26outeast(x, z) + hill(r);
    L.add(rk, rnd26outeast() < 0.7 ? 0x9a9890 : 0x7a7a88, [x, y + s * 0.2, z], [s * 1.3, s * 0.6, s], [rnd26outeast(), rnd26outeast() * 6, rnd26outeast()]); }
  { const r = 11.5, a = 2.2, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; L.box(0.5, 0.5, 5.4, 0x9a9aa8, x, gh26outeast(x, z) + hill(r) + 0.3, z, 0.18, a, 0.1); L.box(0.7, 0.12, 0.7, 0x6a6a74, x + Math.cos(a) * 2.6, gh26outeast(x, z) + hill(r) + 0.05, z + Math.sin(a) * 2.6); }
  L.cyl(2.6, 0.06, 0x3c3a34, cx, gh26outeast(cx, cz) + hill(0) + 0.0, cz, 0, 0, 0); L.cyl(1.4, 0.07, 0x2a2824, cx + 0.4, gh26outeast(cx, cz) + hill(0) + 0.02, cz - 0.3, 0, 0, 0, true);
  M26outeast.props += 50;
}
// ---------- 6. countryside: a tree line at the map edge, a pasture with hay, a farm sign ----------
function fields26outeast() {
  inst26outeast('trunk', new THREE.CylinderGeometry(0.5, 0.6, 1, 6)); inst26outeast('crown', new THREE.IcosahedronGeometry(1, 0));
  let n = 0;
  const tree = (x, z, s) => { if (!free26outeast(x, z, 1.4 * s, { solid: true, margin: 2 })) return false; const g = ghMin26outeast(x, z, 0.6), h = 2.6 * s; put26outeast('trunk', x, g + h / 2 - 0.1, z, 0.42 * s, h, 0.42 * s, 0, 0x6a4a2a);
    const c = [0x3f8a3a, 0x4a9a42, 0x357a32, 0x5a9a3a][Math.floor(rnd26outeast() * 4)]; put26outeast('crown', x, g + h + 1.3 * s, z, 2.0 * s, 1.8 * s, 2.0 * s, rnd26outeast() * 6, c); put26outeast('crown', x + 0.4 * s, g + h + 2.6 * s, z - 0.3 * s, 1.3 * s, 1.2 * s, 1.3 * s, rnd26outeast() * 6, tone23(c, 1.1));
    if (inPlay26outeast(x, z)) { CIRC.push({ x, z, r: 0.55 * s }); M26outeast.circ++; } n++; return true; };
  const belt = (x0, x1, z0, z1, step, p) => { for (let x = x0; x <= x1; x += step) for (let z = z0; z <= z1; z += step) if (rnd26outeast() < p) tree(x + rr26outeast(-3, 3), z + rr26outeast(-3, 3), rr26outeast(0.8, 1.35)); };
  belt(180, 372, 240, 272, 10, 0.45); belt(338, 372, -236, 236, 10, 0.4); belt(44, 372, -274, -254, 10, 0.45); belt(44, 88, 240, 272, 10, 0.4); belt(44, 90, -250, -218, 11, 0.3);
  M26outeast.steps.trees = n;
  // a pasture past the Iron Dome: fence, round hay bales, a farm sign that faces the road side
  const fx0 = 284, fx1 = 326, fz0 = 238, fz1 = 262;
  if (deep26outeast(fx0, fz0, 1) && !circHit26outeast(fx0, fz0, 2)) {
    fence26outeast(fx0, fz0, fx1, fz0, false); fence26outeast(fx0, fz0, fx0, fz1, false); fence26outeast(fx1, fz0, fx1, fz1, false);
    for (let k = 0; k < 7; k++) { const x = rr26outeast(fx0 + 4, fx1 - 4), z = rr26outeast(fz0 + 4, fz1 - 4), g = ghMin26outeast(x, z, 0.8), L = part26outeast(x, z), ry = rnd26outeast() * 3;
      L.cyl(0.78, 1.3, 0xd8b860, x, g + 0.74, z, 0, ry, Math.PI / 2); L.cyl(0.6, 1.32, 0xc8a850, x, g + 0.74, z, 0, ry, Math.PI / 2); M26outeast.props++; }
    sign26outeast(["JUNE'S BACK FORTY", 'NO SPROUTS PAST THIS FENCE'], 3.4, 0.95, '#3a6a2a', '#f0f0d0', fx0 + 6, gh26outeast(fx0 + 6, fz0 - 0.4) + 1.6, fz0 - 0.4, Math.PI, true);
  }
}
// ---------- 7. everywhere open: grass tufts, wildflowers, rocks, bushes ----------
function scatter26outeast() {
  inst26outeast('tuft', new THREE.ConeGeometry(0.2, 1, 3, 1, true)); inst26outeast('flower', new THREE.OctahedronGeometry(1, 0)); inst26outeast('rock', new THREE.IcosahedronGeometry(1, 0)); inst26outeast('bush', new THREE.IcosahedronGeometry(1, 0));
  const want = { tuft: 1000, flower: 110, rock: 150, bush: 150 }, got = { tuft: 0, flower: 0, rock: 0, bush: 0 }; let circs = 0;
  const pick = () => { for (let k = 0; k < 30; k++) { const x = rr26outeast(42, 376), z = rr26outeast(-276, 276); if (area26outeast(x, z)) return [x, z]; } return null; };
  for (let tries = 0; tries < 26000; tries++) {
    const kind = got.tuft < want.tuft && tries % 3 ? 'tuft' : got.flower < want.flower && tries % 5 === 0 ? 'flower' : got.rock < want.rock && tries % 2 ? 'rock' : got.bush < want.bush ? 'bush' : got.tuft < want.tuft ? 'tuft' : null;
    if (!kind) break; const p = pick(); if (!p) continue; const [x, z] = p;
    if (kind === 'tuft') { if (!free26outeast(x, z, 0.3, { margin: 1.2, road: 0.6 })) continue; const g = gh26outeast(x, z);
      for (let b = 0; b < 3; b++) { const bx = x + rr26outeast(-0.6, 0.6), bz = z + rr26outeast(-0.6, 0.6), h = rr26outeast(0.3, 0.75); put26outeast('tuft', bx, gh26outeast(bx, bz) + h / 2 - 0.03, bz, rr26outeast(0.8, 1.4), h, rr26outeast(0.8, 1.4), rnd26outeast() * 3, [0x5e8a36, 0x74a040, 0x8aa848, 0x6a9a3a][Math.floor(rnd26outeast() * 4)], rr26outeast(-0.15, 0.15), rr26outeast(-0.15, 0.15)); }
      got.tuft += 3; continue; }
    if (kind === 'flower') { if (!free26outeast(x, z, 1.2, { margin: 1.5 })) continue; const c = [0xf0d040, 0xf4f4f0, 0xd85aa0, 0x8a6ad8, 0xf08a3a][Math.floor(rnd26outeast() * 5)];
      for (let b = 0; b < 4; b++) { const bx = x + rr26outeast(-1.0, 1.0), bz = z + rr26outeast(-1.1, 1.1), h = rr26outeast(0.25, 0.45); put26outeast('tuft', bx, gh26outeast(bx, bz) + h / 2 - 0.03, bz, 0.5, h, 0.5, 0, 0x5a8a36); put26outeast('flower', bx, gh26outeast(bx, bz) + h, bz, 0.1, 0.07, 0.1, rnd26outeast() * 3, c); }
      got.flower++; continue; }
    if (kind === 'rock') { const s = rr26outeast(0.3, rnd26outeast() < 0.18 ? 1.5 : 0.8), solid = s > 0.95 && inPlay26outeast(x, z) && Math.hypot(x - 252, z - 226) > 38;
      if (!free26outeast(x, z, s * 1.2, { margin: 1.5, solid, road: solid ? 4 : 1.2 })) continue; const g = ghMin26outeast(x, z, s * 0.8);
      put26outeast('rock', x, g + s * 0.25, z, s * rr26outeast(1, 1.4), s * rr26outeast(0.55, 0.85), s * rr26outeast(0.9, 1.3), rnd26outeast() * 6.28, [0x8a8780, 0x9b958a, 0x7e7a72][Math.floor(rnd26outeast() * 3)], rr26outeast(-0.2, 0.2), rr26outeast(-0.2, 0.2));
      if (solid && circs < 24) { CIRC.push({ x, z, r: s * 1.0 }); circs++; M26outeast.circ++; } got.rock++; continue; }
    if (kind === 'bush') { const s = rr26outeast(0.6, 1.3); if (!free26outeast(x, z, s * 1.1, { margin: 1.5, road: 1.5 })) continue; const g = ghMin26outeast(x, z, s * 0.7), c = [0x3f7a34, 0x4a8a3a, 0x5a9a40, 0x356a2e][Math.floor(rnd26outeast() * 4)];
      put26outeast('bush', x, g + s * 0.45, z, s * 1.15, s * 0.8, s, rnd26outeast() * 6.28, c); if (rnd26outeast() < 0.5) put26outeast('bush', x + s * 0.7, g + s * 0.3, z + s * 0.3, s * 0.7, s * 0.55, s * 0.7, 0, tone23(c, 1.12)); got.bush++; continue; }
  }
  M26outeast.steps.scatter = got; M26outeast.steps.scatterCirc = circs;
}
// ---------- 8. the bypass verge: weeds along the sidewalk edge, litter, a mile marker, an end barrier ----------
function verge26outeast() {
  const edge = (x, dir) => { let seen = false; for (let d = 5; d < 16; d += 0.25) { const z = 210 + dir * d, w = walk26outeast(x, z); if (w) seen = true; else if (seen && !onRoad(x, z, 0)) return z + dir * 0.3; } return null; }; // the grass just past the sidewalk
  for (let x = 48; x < 166; x += rr26outeast(1.5, 3.5)) for (const dir of [-1, 1]) { const ez = edge(x, dir); if (ez === null) continue; const z = ez + dir * rr26outeast(0.3, 0.9);
    if (!deep26outeast(x, z, 1) || door26outeast(x - 0.4, x + 0.4, z - 0.4, z + 0.4) || lotHit26outeast(x, x, z, z, 0.3) || collHit26outeast(x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0) || circHit26outeast(x, z, 0.3)) continue;
    for (let b = 0; b < 2; b++) { const h = rr26outeast(0.35, 0.9), bx = x + rr26outeast(-0.4, 0.4); put26outeast('tuft', bx, gh26outeast(bx, z) + h / 2 - 0.03, z + rr26outeast(-0.2, 0.2), rr26outeast(0.8, 1.3), h, rr26outeast(0.8, 1.3), rnd26outeast() * 3, rnd26outeast() < 0.5 ? 0x6a9a3a : 0x8aa04a); }
    if (rnd26outeast() < 0.12) { const L = part26outeast(x, z), lz = z + dir * rr26outeast(0.6, 2), g = gh26outeast(x, lz); if (rnd26outeast() < 0.5) L.cyl(0.05, 0.13, [0xc83030, 0x30a0d0, 0xe0e0e0][Math.floor(rnd26outeast() * 3)], x + 0.3, g + 0.05, lz, Math.PI / 2, rnd26outeast() * 3, 0, true); else L.box(0.22, 0.02, 0.28, 0xeeeeea, x + 0.3, g + 0.02, lz, 0.1, rnd26outeast() * 3, 0.15); M26outeast.props++; } }
  { const x = 138, ez = edge(138, 1); if (ez !== null) { const z = ez + 1.6; if (free26outeast(x, z, 0.6, { margin: 1 })) sign26outeast(['LANTERN BYPASS', 'MILE 0.47 (ROUNDED UP)'], 1.6, 0.6, '#2a7a3a', '#ffffff', x, gh26outeast(x, z) + 1.25, z, 0, true); } }
  // the bypass stops dead east of the south gate road: a chevron barrier on the grass past the corner
  { let bx = 180.5; for (; bx < 190; bx += 0.5) { let clear = true; for (let z = 206; z <= 214; z += 1) if (walk26outeast(bx, z) || onRoad(bx, z, 0.3)) clear = false; if (clear) break; }
    if (bx < 190 && deep26outeast(bx + 0.5, 210, 1) && !collHit26outeast(bx - 0.3, bx + 0.3, 206.5, 213.5, 0.2) && !lotHit26outeast(bx - 0.3, bx + 0.3, 206.5, 213.5, 0.2) && !door26outeast(bx - 0.5, bx + 0.5, 206, 214)) {
      const g = gh26outeast(bx, 210), L = part26outeast(bx, 210); for (const z of [207.2, 212.8]) { L.box(0.16, 1.4, 0.16, 0x6a6a70, bx + 0.2, g + 0.6, z); }
      sign26outeast(['>>> END >>>', 'BYPASS RESUMES NEVER'], 6.0, 0.8, '#f0c030', '#1a1a1a', bx, g + 1.0, 210, -Math.PI / 2, false);
      COLL.push({ x0: bx - 0.15, x1: bx + 0.45, z0: 206.9, z1: 213.1 }); M26outeast.coll++; } }
}
// ---------- build the atlas signs, the merged chunks and the instanced repeats ----------
function signsBuild26outeast() {
  if (!SIGNS26outeast.length) return;
  const CW = 512, CHh = 128, cols = 2, rows = Math.ceil(SIGNS26outeast.length / cols), H = Math.max(128, rows * CHh);
  const cv = document.createElement('canvas'); cv.width = CW * cols; cv.height = H; const g = cv.getContext('2d');
  SIGNS26outeast.forEach((s, i) => { const ox = (i % cols) * CW, oy = Math.floor(i / cols) * CHh;
    g.fillStyle = s.bg; g.fillRect(ox, oy, CW, CHh); g.strokeStyle = s.fg; g.lineWidth = 10; g.strokeRect(ox + 5, oy + 5, CW - 10, CHh - 10);
    g.fillStyle = s.fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = s.lines.length, fs = Math.min(64, (CHh - 20) / n * 0.8);
    s.lines.forEach((t, k) => { let f = fs; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; while (g.measureText && g.measureText(t).width > CW - 34 && f > 10) { f -= 2; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; } g.fillText(t, ox + CW / 2, oy + CHh / 2 + (k - (n - 1) / 2) * fs * 1.1); }); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const pos = [], uv = [], idx = [];
  SIGNS26outeast.forEach((s, i) => { const u0 = (i % cols) / cols, u1 = (i % cols + 1) / cols, r = Math.floor(i / cols), v1 = 1 - r * CHh / H, v0 = 1 - (r + 1) * CHh / H;
    for (const face of [0, 1]) { const ry = s.ry + face * Math.PI, c = Math.cos(ry), sn = Math.sin(ry), off = 0.045, nx = sn * off, nz = c * off, b = pos.length / 3;
      for (const [lx, ly, uu, vv] of [[-s.w / 2, -s.h / 2, u0, v0], [s.w / 2, -s.h / 2, u1, v0], [s.w / 2, s.h / 2, u1, v1], [-s.w / 2, s.h / 2, u0, v1]]) { pos.push(s.x + lx * c + nx, s.y + ly, s.z - lx * sn + nz); uv.push(uu, vv); }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3); } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, fog: true })); m.userData.noOutline = true; m.userData.signs26 = true; world.add(m); M26outeast.draws++; M26outeast.tris += idx.length / 3;
}
function flush26outeast() {
  for (const k in CH26outeast) { const L = CH26outeast[k]; if (!L.length) continue; const m = merge23(world, L); if (m) { m.userData.map26 = 'outeast'; M26outeast.draws++; M26outeast.tris += m.geometry.attributes.position.count / 3; M26outeast.steps.mergedTris = (M26outeast.steps.mergedTris || 0) + m.geometry.attributes.position.count / 3; } }
  const q = new THREE.Quaternion(), e = new THREE.Euler(), m4 = new THREE.Matrix4(), v = new THREE.Vector3(), s = new THREE.Vector3(), cc = new THREE.Color();
  for (const name in INST26outeast) { const R = INST26outeast[name]; if (!R.list.length) continue;
    for (const half of [0, 1]) { const list = R.list.filter(a => (a[2] < 0 ? 0 : 1) === half); if (!list.length) continue;
      const mat = R.mat || new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_RAMP }); const im = new THREE.InstancedMesh(R.geo, mat, list.length);
      list.forEach((a, i) => { m4.compose(v.set(a[0], a[1], a[2]), q.setFromEuler(e.set(a[8], a[6], a[9])), s.set(a[3], a[4], a[5])); im.setMatrixAt(i, m4); im.setColorAt(i, cc.setHex(a[7])); });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; if (im.computeBoundingSphere) im.computeBoundingSphere();
      im.castShadow = false; im.receiveShadow = true; im.userData.noOutline = true; im.userData.map26 = 'outeast'; world.add(im); M26outeast.draws++;
      const gt = R.geo.index ? R.geo.index.count / 3 : R.geo.attributes.position.count / 3; M26outeast.tris += gt * list.length; } }
}
function build26outeast() {
  const step = (name, f) => { const t0 = Date.now(); try { f(); M26outeast.steps[name + 'Ms'] = Date.now() - t0; } catch (e) { err26outeast(e); M26outeast.steps[name] = 'ERR'; } };
  step('spots', spots26outeast); step('houses', houses26outeast); step('lake', lake26outeast); step('rim', rim26outeast); step('sprout', sprout26outeast); step('iron', iron26outeast);
  step('fields', fields26outeast); step('scatter', scatter26outeast); step('verge', verge26outeast); step('signs', signsBuild26outeast); step('flush', flush26outeast);
  M26outeast.tris = Math.round(M26outeast.tris); M26outeast.built = true;
}
const _bc26outeast = buildCollectibles; buildCollectibles = function () { const r = _bc26outeast.apply(this, arguments); try { build26outeast(); } catch (e) { M26outeast.err++; M26outeast.firstErr = M26outeast.firstErr || String(e && e.stack || e).slice(0, 300); } return r; };
window.__oj26outeast = { M26outeast, area26outeast, wallDist26outeast, shoreAt26outeast };
