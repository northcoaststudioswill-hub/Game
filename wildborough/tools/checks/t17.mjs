// Room audit: builds every interior with the real code and checks the furniture and the floor plan.
//  • unknown prop types (they silently turn into crates)   • pieces poking through walls
//  • floor pieces floating, table-top pieces with nothing under them   • solid pieces overlapping each other
//  • big pieces with no collider (you'd walk through them)   • every door, seat, counter and board reachable from the door
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three');
const W = new URL('../../src', import.meta.url).pathname;
const { CollisionWorld } = await import(W + '/world/collision.js');
const { Interiors, INTERIORS } = await import(W + '/world/interiors.js');
const { Interactions } = await import(W + '/game/interact.js');
const { BUILDINGS } = await import(W + '/world/layout.js');
const props = await import(W + '/gen/props.js');
const src = (await import('node:fs')).readFileSync(W + '/gen/props.js', 'utf8');
const state = { day: 7, hour: 12, flags: {}, npcs: {} };
const buildings = {}; for (const b of BUILDINGS) buildings[b.id] = { def: b, door: { x: b.x, z: b.z + 5 }, doorFace: 0, y: 0 };
const col = new CollisionWorld(), IA = new Interactions();
const g = { state, started: true, scene: new THREE.Scene(), players: [], world: { col, buildings, height: () => 0 }, interactions: IA, audio: { sfx() {} }, toast() {}, caption() {}, bus: { emit() {}, on() {} },
  npcs: { list: [], rec: () => ({ friendship: [0, 0] }), befriend() {}, remember() {}, resume() {} }, cozy: { sitAt() {}, standUp() {} }, together: { grow() {} }, partnerOf: () => null, device: { open() {} } };
const I = new Interiors(g); g.interiors = I;
for (const [file, cls] of [['/sim/galleries.js', 'Galleries'], ['/sim/diner.js', 'Diner']]) { try { const m = await import(W + file); g[cls.toLowerCase()] = new m[cls](g); } catch (e) { console.log('skipped', cls); } }
for (const t of ['researchDesk', 'fabricator', 'forge']) I.setModule(t, true);
const { F } = await import(W + '/gen/furniture.js');
const known = (t) => props.PROP_TYPES.includes(t) || !!F[t] || new RegExp('P\\.' + t + ' = ').test(src);
const FLAT = /rug|Rug|mat$/;
const SUPPORT = new Set(['table', 'counter', 'workbench', 'diningTable', 'writingDesk', 'craftTable', 'researchDesk', 'shelf', 'crateShelf', 'cabinet', 'coldCase', 'sideTable']);
const problems = []; const P = (room, msg) => problems.push(`${room}: ${msg}`);
const HOUSE_SKIP = ['sofa', 'rug', 'table', 'lamp', 'plant', 'chair'];
let pieces = 0;
for (const [id, def] of Object.entries(INTERIORS)) {
  const it = I.list[id], { w, d } = def;
  const boxes = [];
  for (const [type, x, z, rot, cfg] of def.furniture) {
    if ((id === 'home' || def.house) && HOUSE_SKIP.includes(type)) continue;
    pieces++;
    if (!known(type)) P(id, `unknown prop "${type}" (shows as a crate)`);
    const pr = props.createProp(type, cfg); pr.position.set(x, cfg.y || 0, z); pr.rotation.y = rot; pr.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(pr); boxes.push({ type, x, z, cfg, bb });
    const wallMounted = cfg.y !== undefined && (Math.abs(Math.abs(z) - d / 2) < 0.7 || Math.abs(Math.abs(x) - w / 2) < 0.7);
    const out = Math.max(-w / 2 - bb.min.x, bb.max.x - w / 2, -d / 2 - bb.min.z, bb.max.z - d / 2);
    if (out > (wallMounted ? 0.12 : 0.05)) P(id, `${type} at ${x},${z} pokes ${out.toFixed(2)} m through a wall`);
    if (!wallMounted && cfg.y === undefined && bb.min.y > 0.06) P(id, `${type} at ${x},${z} floats ${bb.min.y.toFixed(2)} m`);
    if (bb.min.y < -0.05) P(id, `${type} at ${x},${z} is sunk ${(-bb.min.y).toFixed(2)} m into the floor`);
    if (cfg.y > 0.15 && !wallMounted && type !== 'radio' && type !== 'oilCans') { // a table-top piece needs a support under it at about the right height
      const sup = boxes.find((b) => SUPPORT.has(b.type) && b !== boxes[boxes.length - 1] && x >= b.bb.min.x - 0.05 && x <= b.bb.max.x + 0.05 && z >= b.bb.min.z - 0.05 && z <= b.bb.max.z + 0.05);
      if (!sup) P(id, `${type} at ${x},${z} (y ${cfg.y}) has nothing under it`);
      else if (Math.abs(sup.bb.max.y - cfg.y) > 0.14) P(id, `${type} sits at y ${cfg.y} but the ${sup.type} top is at ${sup.bb.max.y.toFixed(2)}`);
    }
  }
  // seat chairs the room spawns itself
  for (const s of def.seats || []) if (s[3] !== null) { const pr = props.createProp(s[3] || 'chair', {}); pr.position.set(s[0], 0, s[1]); pr.rotation.y = s[2]; pr.updateMatrixWorld(true); boxes.push({ type: s[3] || 'chair', x: s[0], z: s[1], cfg: {}, bb: new THREE.Box3().setFromObject(pr), seat: true }); }
  // solid pieces overlapping each other
  const solid = boxes.filter((b) => b.cfg.y === undefined && !FLAT.test(b.type) && b.bb.max.y > 0.3);
  for (let a = 0; a < solid.length; a++) for (let b = a + 1; b < solid.length; b++) {
    const A = solid[a].bb, B = solid[b].bb;
    const ox = Math.min(A.max.x, B.max.x) - Math.max(A.min.x, B.min.x), oz = Math.min(A.max.z, B.max.z) - Math.max(A.min.z, B.min.z);
    if (ox > 0.12 && oz > 0.12 && !(solid[a].seat || solid[b].seat) && !(/chair|stool/.test(solid[a].type) || /chair|stool/.test(solid[b].type))) P(id, `${solid[a].type} and ${solid[b].type} overlap (${ox.toFixed(2)} × ${oz.toFixed(2)} m)`);
  }
  // pieces you'd walk straight through
  const cols = col.all.filter((c) => c.loc === id);
  for (const b of solid) {
    if (b.seat || /chair|stool|bench|armchair|sectional|sofa|windowSeat/.test(b.type) && (def.seats || []).some((s) => Math.hypot(s[0] - b.x, s[1] - b.z) < 1.2)) continue;
    const fw = (b.bb.max.x - b.bb.min.x) * (b.bb.max.z - b.bb.min.z); if (fw < 0.12 || b.bb.max.y < 0.5) continue;
    const ax = it.origin.x + b.x, az = it.origin.z + b.z;
    if (!cols.some((c) => (c.type === 'circle' ? Math.hypot(ax - c.x, az - c.z) < c.r + 0.05 : col.inBox(ax, az, c, 0.05)))) P(id, `${b.type} at ${b.x},${b.z} has no collider (walk-through)`);
  }
  // floor plan: free cells for a 0.36 m player, flood from the spawn point
  const step = 0.2, nx = Math.ceil(w / step), nz = Math.ceil(d / step), free = new Uint8Array(nx * nz), seen = new Uint8Array(nx * nz);
  const cell = (i, j) => ({ x: it.origin.x - w / 2 + (i + 0.5) * step, z: it.origin.z - d / 2 + (j + 0.5) * step });
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const c = cell(i, j), q = { x: c.x, z: c.z }; col.resolve(q, 0.36, 0, 1.7, id); free[i * nz + j] = Math.hypot(q.x - c.x, q.z - c.z) < 1e-4 ? 1 : 0; }
  const si = Math.floor((it.spawn.x - (it.origin.x - w / 2)) / step), sj = Math.floor((it.spawn.z - (it.origin.z - d / 2)) / step);
  if (!free[si * nz + sj]) P(id, 'spawn point is blocked');
  const qq = [[si, sj]]; seen[si * nz + sj] = 1; let reach = 0, total = 0;
  while (qq.length) { const [i, j] = qq.pop(); reach++; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= nx || v >= nz || seen[u * nz + v] || !free[u * nz + v]) continue; seen[u * nz + v] = 1; qq.push([u, v]); } }
  for (let k = 0; k < free.length; k++) total += free[k];
  const reachable = (x, z, r) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (seen[i * nz + j]) { const c = cell(i, j); if (Math.hypot(c.x - x, c.z - z) <= r) return true; } return false; };
  if (total - reach > 37) { const pk = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (free[i * nz + j] && !seen[i * nz + j]) { const c = cell(i, j); pk.push(`${(c.x - it.origin.x).toFixed(1)},${(c.z - it.origin.z).toFixed(1)}`); } P(id, `${((total - reach) * step * step).toFixed(1)} m² of floor is walled off from the door (${pk.slice(0, 4).join(' ')}…)`); }
  for (const ia of IA.items.values()) {
    if (ia.loc !== id) continue; const q = typeof ia.pos === 'function' ? ia.pos() : ia.pos; if (!q) continue;
    if (!reachable(q.x, q.z, Math.min(ia.r, 1.6) - 0.1)) P(id, `can't get close enough to use "${ia.id}"`);
  }
  for (const [k, s] of Object.entries(def.spots || {})) if (!reachable(it.origin.x + s[0], it.origin.z + s[1], 0.6)) P(id, `spot "${k}" can't be walked to`);
  // keepers are placed, not walked: their spot just mustn't be inside a piece of furniture
  for (const s of def.keepers || []) { const kx = it.origin.x + s[0], kz = it.origin.z + s[1]; if (cols.some((c) => c.type !== 'circle' && col.inBox(kx, kz, c, 0.05))) P(id, `keeper spot ${s[0]},${s[1]} is inside a piece of furniture`); }
  it.floorFree = (reach * step * step).toFixed(0);
}
console.log(`audited ${Object.keys(INTERIORS).length} rooms, ${pieces} pieces`);
console.log(problems.length ? problems.join('\n') : 'no problems');
