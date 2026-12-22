// ===== map26_pleast.js (round 22): east half of Pocket Lantern (King Bibi's Dome), polish and detail =====
// Owner: "Operation map overhaul and completion ... This isn't a change but it's a detailing. Polishing.
// Making sure everything looks right on map." Area: inLanternDome(x, z) && x >= 175 && !inLake(x, z).
// Fixes: billboards whose posts stood on the curb or across the sidewalk move behind it; loose picket rows that
// stood on the sidewalk go, the rest get rails and a collision line; sidewalk props step out of the walking line
// (lamps, hydrants and bins to the curb, mailboxes, gnomes and fence bits to the yard edge); Cousin Dan's house
// loses its old mailbox (her orange one stays); King Bibi's comeback-map sign steps off the gate road onto the sidewalk.
// Detail: Flow Pros gets a street front on the main drag (its sign and door faced the back of the block) and a
// work yard with the van; Bottie's Studio, Hank's Road Post and The Seep get paths and dressing; dead ends get
// barricades; doors that open onto lawn get walks (and gates where a picket row stood across them); streets get
// drains and manholes; bare hillsides and back lawns get shrubs, rocks, grass, wildflowers and a few trees.
// Everything static is merged: vertex-coloured parts per half of the area, textured slabs per material, all signs in one
// atlas, the scatter as instanced meshes. No lights, no per-frame work.
const M26pleast = { err: 0, firstErr: '', fixes: 0, props: 0, tris: 0, draws: 0, coll: 0, moved: 0, pickets: 0, rails: 0, walks: 0, scatter: 0, notes: [] };
function err26pleast(e) { M26pleast.err++; if (!M26pleast.firstErr) M26pleast.firstErr = String(e && e.stack || e).slice(0, 300); }
const A26pleast = (x, z) => inLanternDome(x, z) && x >= 175 && !inLake(x, z);
// at least m metres inside the area on every side
function IN26pleast(x, z, m) { m = m ?? 2; for (let a = 0; a < 8; a++) if (!A26pleast(x + Math.cos(a * 0.785) * m, z + Math.sin(a * 0.785) * m)) return false; return A26pleast(x, z); }
const R26pleast = { s: 26017 }; const rnd26pleast = () => (R26pleast.s = (R26pleast.s * 16807) % 2147483647) / 2147483647;
const gy26pleast = (x, z) => typeof gH21 === 'function' ? gH21(x, z) : 0;
// lowest and highest ground under a footprint
function gmin26pleast(x0, x1, z0, z1) { let lo = 1e9; for (const x of [x0, (x0 + x1) / 2, x1]) for (const z of [z0, (z0 + z1) / 2, z1]) lo = Math.min(lo, gy26pleast(x, z)); return lo; }
function gmax26pleast(x0, x1, z0, z1) { let hi = -1e9; for (const x of [x0, (x0 + x1) / 2, x1]) for (const z of [z0, (z0 + z1) / 2, z1]) hi = Math.max(hi, gy26pleast(x, z)); return hi; }

// ---------- batching ----------
const B26pleast = { solid: new Map(), det: new Map(), tex: new Map(), signs: [], rects: [], m4: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), v: new THREE.Vector3(), s: new THREE.Vector3(), tmp: new THREE.Group() };
// a P23 part list in local coordinates, placed at x, y, z turned by yaw, goes into the chunk batch (solid ones get outlines)
function put26pleast(L, x, y, z, yaw, solid) {
  if (!L || !L.length) return; const g = B26pleast.tmp; g.position.set(x, y, z); g.rotation.set(0, yaw || 0, 0); g.updateMatrix();
  const m = merge23(g, L); if (!m) return; g.remove(m); SC23.det--; m.geometry.applyMatrix4(g.matrix);
  const key = z < 0 ? 'n' : 's', map = solid ? B26pleast.solid : B26pleast.det;
  if (!map.has(key)) map.set(key, []); map.get(key).push(m.geometry); M26pleast.props++;
}
// a textured slab (art19 painted surfaces), UVs at real size
function tbox26pleast(kind, color, w, h, d, ts, x, y, z, ry, rx, rz) {
  const B = B26pleast, g = uvBox19(w, h, d, ts || 2).clone(); B.q.setFromEuler(B.e.set(rx || 0, ry || 0, rz || 0)); B.m4.compose(B.v.set(x, y, z), B.q, B.s.set(w, h, d)); g.applyMatrix4(B.m4);
  const k = kind + '|' + color; if (!B.tex.has(k)) B.tex.set(k, []); B.tex.get(k).push(g);
}
// a flat textured pad that follows the ground (paths, aprons, dirt), lift metres above it
function pad26pleast(kind, color, x0, x1, z0, z1, lift, ts) {
  B26pleast.rects.push([x0, x1, z0, z1]); const nx = Math.max(1, Math.ceil((x1 - x0) / 2)), nz = Math.max(1, Math.ceil((z1 - z0) / 2)), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const P = g.attributes.position, U = g.attributes.uv; ts = ts || 2;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, gy26pleast(x, z) + lift); U.setXY(i, x / ts, -z / ts); }
  g.computeVertexNormals(); const k = kind + '|' + color; if (!B26pleast.tex.has(k)) B26pleast.tex.set(k, []); B26pleast.tex.get(k).push(g);
}
// a sign painted into the shared atlas: lines, size in metres, place, yaw; two-sided like signMesh
function sign26pleast(lines, w, h, x, y, z, yaw, opt) { B26pleast.signs.push({ lines: Array.isArray(lines) ? lines : [lines], w, h, x, y, z, yaw: yaw || 0, opt: opt || {}, flat: !!(opt && opt.flat), one: !!(opt && opt.one) }); }
function concat26pleast(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const g of list) { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += c; g.dispose(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeBoundingSphere(); return geo;
}
function count26pleast(m) { const g = m.geometry, n = g.index ? g.index.count / 3 : g.attributes.position.count / 3; M26pleast.tris += Math.round(n * (m.isInstancedMesh ? m.count : 1)); M26pleast.draws++; }
function flush26pleast() {
  const B = B26pleast;
  for (const [map, solid] of [[B.solid, true], [B.det, false]]) for (const [, list] of map) {
    const m = new THREE.Mesh(concat26pleast(list), vcm23()); m.castShadow = false; m.receiveShadow = true; m.userData.noMerge = true; m.userData.m26pleast = solid ? 'solid' : 'det'; world.add(m); count26pleast(m);
    if (solid) { const o = new THREE.Mesh(m.geometry, OUTLINE_MAT_SM); o.userData.isOutline = true; o.visible = settings.quality > 0; m.add(o); OUTLINES.push(o); M26pleast.draws++; }
  }
  for (const [k, list] of B.tex) { const [kind, cs] = k.split('|'), m = new THREE.Mesh(mergeGeos19(list), mat19(+cs, kind)); m.receiveShadow = true; m.userData.noMerge = true; m.userData.noOutline = true; m.userData.m26pleast = 'tex'; world.add(m); count26pleast(m); }
  B.solid.clear(); B.det.clear(); B.tex.clear();
  if (B.signs.length) signAtlas26pleast(B.signs);
}
// every sign in one canvas, one material, one draw call
function signAtlas26pleast(list) {
  const AW = 1024, cells = list.map(s => { const pw = s.w / s.h > 3 ? 512 : 256, ph = Math.max(64, Math.min(256, Math.round(pw * s.h / s.w / 32) * 32)); return { pw, ph }; });
  let x = 0, y = 0, rowH = 0; for (const c of cells) { if (x + c.pw > AW) { x = 0; y += rowH; rowH = 0; } c.x = x; c.y = y; x += c.pw; rowH = Math.max(rowH, c.ph); }
  const AH = Math.pow(2, Math.ceil(Math.log2(Math.max(64, y + rowH)))), cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const g = cv.getContext('2d');
  list.forEach((s, i) => { const c = cells[i], o = s.opt, W = c.pw, H = c.ph; g.save(); g.translate(c.x, c.y);
    g.fillStyle = o.bg || '#fff8e0'; g.fillRect(0, 0, W, H);
    if (o.border !== false) { g.strokeStyle = o.fg || '#222'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); }
    g.fillStyle = o.fg || '#222'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = s.lines, fs = Math.min(64, (H - 16) / L.length * 0.8);
    L.forEach((t, j) => { let f = fs; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; while (g.measureText && g.measureText(t).width > W - 24 && f > 9) { f -= 2; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; } g.fillText(t, W / 2, H / 2 + (j - (L.length - 1) / 2) * fs * 1.1); });
    g.restore(); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const pos = [], uv = [], nor = [], v = new THREE.Vector3(), nv = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach((s, i) => { const c = cells[i], u0 = c.x / AW, u1 = (c.x + c.pw) / AW, v1 = 1 - c.y / AH, v0 = 1 - (c.y + c.ph) / AH;
    for (const side of s.one ? [0] : [0, 1]) {
      q.setFromEuler(e.set(s.flat ? -Math.PI / 2 : 0, s.yaw + (side ? Math.PI : 0), 0, 'YXZ')); const off = side ? -0.012 : 0.012;
      const corner = (a, b) => { v.set(a * s.w / 2, b * s.h / 2, off).applyQuaternion(q); return [s.x + v.x, s.y + v.y, s.z + v.z]; };
      const p00 = corner(-1, -1), p10 = corner(1, -1), p11 = corner(1, 1), p01 = corner(-1, 1); nv.set(0, 0, 1).applyQuaternion(q);
      for (const [p, t] of [[p00, [u0, v0]], [p10, [u1, v0]], [p11, [u1, v1]], [p00, [u0, v0]], [p11, [u1, v1]], [p01, [u0, v1]]]) { pos.push(...p); uv.push(...t); nor.push(nv.x, nv.y, nv.z); }
    } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, fog: true })); m.userData.noMerge = true; m.userData.noOutline = true; m.userData.m26pleast = 'signs'; world.add(m); count26pleast(m);
  M26pleast.signs = list.length;
}

// ---------- where new solid things may go ----------
const KC26pleast = []; // [x, z, r] keep clear: doors, people's spots, mission and lore points, vignettes
function kc26pleast() {
  const K = KC26pleast, add = (x, z, r) => { if (Math.abs(x - 255) < 110 && Math.abs(z) < 215) K.push([x, z, r]); };
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (L.door) add(L.door.x, L.door.z, 4.5); }
  for (const [x, z] of [[214, 15], [226, 15], [220, -26], [300, 10]]) add(x, z, 3.6); // Marcus, Derek, Bottie, Hank (placed after this runs)
  for (const [x, z] of EXCL20) add(x, z, 3);
  for (const A of [PICKUPS, CARDS, DRONES, GAGS]) for (const p of A) add(p.x, p.z, 3);
  if (typeof EGGS5 !== 'undefined') for (const p of EGGS5) add(p.x, p.z, 2.5);
  if (typeof VIG !== 'undefined') for (const v of VIG) add(v.x, v.z, 4);
  for (const r of RAMPS) add(r[0], r[1], r[3] / 2 + 4);
  for (const [x, z] of [[210, 42], [230, -41], [240, 148], [299, 24], [300, 40], [246, 28], [232, 22], [236, 20]]) add(x, z, 3.5);
  if (typeof T5 !== 'undefined' && T5.portas) for (const p of T5.portas) add(p.x, p.z, 2.5);
  if (typeof GIVER_SPOT !== 'undefined') for (const id in GIVER_SPOT) add(GIVER_SPOT[id][0], GIVER_SPOT[id][1], 3);
}
function kcHit26pleast(x0, x1, z0, z1) { for (const [x, z, r] of KC26pleast) if (Math.hypot(Math.max(0, x0 - x, x - x1), Math.max(0, z0 - z, z - z1)) < r) return true; return false; }
function lotHit26pleast(x0, x1, z0, z1, pad) { pad = pad ?? 0.2; for (const L of T20.lots) if (x1 + pad > L.x0 && x0 - pad < L.x1 && z1 + pad > L.z0 && z0 - pad < L.z1) return true; return false; }
function collHit26pleast(x0, x1, z0, z1, pad) { pad = pad ?? 0.3; for (const c of COLL) if (x1 + pad > c.x0 && x0 - pad < c.x1 && z1 + pad > c.z0 && z0 - pad < c.z1) return true;
  for (const c of CIRC) if (Math.hypot(Math.max(0, x0 - c.x, c.x - x1), Math.max(0, z0 - c.z, c.z - z1)) < c.r + pad) return true; return false; }
// road plus sidewalk: the sidewalk's outer edge is 10.8 m from a road's centre line
const walkband26pleast = (x, z, pad) => onRoad(x, z, 4.8 + (pad ?? 0.3));
function free26pleast(x0, x1, z0, z1, o) {
  o = o || {}; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [cx, cz]]) { if (!IN26pleast(x, z, o.edge ?? 2)) return false; if (!o.walk && walkband26pleast(x, z, o.road)) return false; }
  if (!o.lots && lotHit26pleast(x0, x1, z0, z1, o.lotPad)) return false;
  if (!o.coll && collHit26pleast(x0, x1, z0, z1, o.collPad)) return false;
  if (doorBlocked24(x0, x1, z0, z1)) return false;
  if (!o.kc && kcHit26pleast(x0, x1, z0, z1)) return false;
  return true;
}
function coll26pleast(x0, x1, z0, z1) { COLL.push({ x0, x1, z0, z1 }); M26pleast.coll++; }

// Cousin Dan's house (cast25 danHouse25 picks it the same way, later, at runtime): its door, facing and the yard she uses
function danDoor26pleast() {
  if (typeof doorList24 !== 'function') return null; let best = null, bd = 1e9; const V = new THREE.Vector3();
  for (const g of doorList24()) { const d = g.userData.door24; if (!d || !d.house) continue; g.updateMatrixWorld(true); V.set(d.dx, 0, d.fz).applyMatrix4(g.matrixWorld);
    if (!inLanternDome(V.x, V.z) || Math.hypot(V.x - 112, V.z - 20) < 30) continue; const dd = Math.hypot(V.x - 206, V.z - 38); if (dd < bd) { bd = dd; best = g; } }
  if (!best) return null; const d = best.userData.door24, e = best.matrixWorld.elements, door = new THREE.Vector3(d.dx, 0, d.fz).applyMatrix4(best.matrixWorld);
  let nx = e[8], nz = e[10]; const nl = Math.hypot(nx, nz) || 1; return { x: door.x, z: door.z, nx: nx / nl, nz: nz / nl, g: best };
}

// ---------- 1. fixes ----------
// billboards: posts on the curb line (footings in the gutter) or straddling the sidewalk move to just behind it
function fixBillboards26pleast() {
  const MOVE = { '220,116': [220, 121.7], '240,-104': [218, -98.3], '282,50': [285.2, 50], '282,-60': [285.2, -60], '182,-60': [185.2, -60], '182,60': [185.2, 60] };
  for (const b of BILLBOARDS) {
    const [x, z, rot] = b, to = MOVE[x + ',' + z]; if (!to || !A26pleast(x, z)) continue;
    const g = world.children.find(o => o.isGroup && Math.abs(o.position.x - x) < 0.01 && Math.abs(o.position.z - z) < 0.01); if (!g) { M26pleast.notes.push('billboard not found ' + x + ',' + z); continue; }
    const along = rot ? [0, 1] : [1, 0], posts = s => [s[0] - along[0] * 3.5, s[1] - along[1] * 3.5, s[0] + along[0] * 3.5, s[1] + along[1] * 3.5];
    const [ax, az, bx, bz] = posts(to); let ok = true;
    for (const [px, pz] of [[ax, az], [bx, bz]]) if (walkband26pleast(px, pz, 0.45) || lotHit26pleast(px - 0.55, px + 0.55, pz - 0.55, pz + 0.55, 0.1) || COLL.some(c => px + 0.6 > c.x0 && px - 0.6 < c.x1 && pz + 0.6 > c.z0 && pz - 0.6 < c.z1)) ok = false;
    if (!ok) { M26pleast.notes.push('billboard kept ' + x + ',' + z); continue; }
    const [ox0, oz0, ox1, oz1] = posts([x, z]);
    for (let i = CIRC.length - 1; i >= 0; i--) { const c = CIRC[i]; if (c.r === 0.5 && ((Math.abs(c.x - ox0) < 0.01 && Math.abs(c.z - oz0) < 0.01) || (Math.abs(c.x - ox1) < 0.01 && Math.abs(c.z - oz1) < 0.01))) CIRC.splice(i, 1); }
    g.position.set(to[0], 0, to[1]); g.updateMatrixWorld(true); CIRC.push({ x: ax, z: az, r: 0.5 }, { x: bx, z: bz, r: 0.5 }); M26pleast.fixes++; M26pleast.moved++;
  }
}
// a point in front of a door, within reach metres: the door (world), its facing and how far out the point is
const G26pleast = {}; // gates cut in picket rows, keyed by door
function doorAhead26pleast(x, z, reach) { const V = new THREE.Vector3();
  for (const g of doorList24()) { const d = g.userData.door24, e = g.matrixWorld.elements; if (Math.abs(e[12] - x) > 30 || Math.abs(e[14] - z) > 30) continue; V.set(x, 0, z).applyMatrix4(g.userData.inv24);
    const hw = d.dw / 2 + 0.5; if (V.x > d.dx - hw && V.x < d.dx + hw && V.z > d.fz + 0.3 && V.z < d.fz + reach) { const W = new THREE.Vector3(d.dx, 0, d.fz).applyMatrix4(g.matrixWorld), l = Math.hypot(e[8], e[10]) || 1;
      return { x: W.x, z: W.z, ax: Math.round(e[8] / l), az: Math.round(e[10] / l), t: V.z - d.fz, hw: Math.max(0.8, d.dw / 2 + 0.2) }; } }
  return null; }
// the PL picket yards (lore.js) are rows of loose white posts: drop the ones on the sidewalk, in doorways or inside
// buildings and lots, and give the rest rails and a collision line so they read as fences
function fixPickets26pleast() {
  const pk = world.children.filter(o => o.isMesh && o.geometry === geoBox && Math.abs(o.scale.x - 0.15) < 1e-3 && Math.abs(o.scale.y - 0.9) < 1e-3 && Math.abs(o.scale.z - 0.15) < 1e-3 && o.material && o.material.color && o.material.color.getHex() === 0xfafafa && A26pleast(o.position.x, o.position.z));
  const keep = [], gates = G26pleast;
  for (const o of pk) { const x = o.position.x, z = o.position.z, gate = doorAhead26pleast(x, z, 7.5);
    if (gate) { const k = gate.x.toFixed(1) + ',' + gate.z.toFixed(1); if (!gates[k]) gates[k] = gate; gates[k].t = Math.max(gates[k].t || 0, gate.t); world.remove(o); M26pleast.pickets++; M26pleast.fixes++; continue; }
    if (walkband26pleast(x, z, 0.4) || doorBlocked24(x - 0.1, x + 0.1, z - 0.1, z + 0.1) || lotHit26pleast(x - 0.1, x + 0.1, z - 0.1, z + 0.1, 0) || COLL.some(c => x + 0.1 > c.x0 && x - 0.1 < c.x1 && z + 0.1 > c.z0 && z - 0.1 < c.z1) || CIRC.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 0.1)) { world.remove(o); M26pleast.pickets++; M26pleast.fixes++; continue; }
    keep.push(o); }
  // rows: posts 0.7 apart along x (same z) or along z (same x)
  const used = new Set(), runs = [];
  for (const axis of ['x', 'z']) { const other = axis === 'x' ? 'z' : 'x', by = new Map();
    for (const o of keep) { if (used.has(o)) continue; const k = o.position[other].toFixed(2); if (!by.has(k)) by.set(k, []); by.get(k).push(o); }
    for (const [, list] of by) { list.sort((a, b) => a.position[axis] - b.position[axis]); let cur = [];
      const end = () => { if (cur.length >= 2) { runs.push({ axis, list: cur }); cur.forEach(o => used.add(o)); } cur = []; };
      for (const o of list) { if (cur.length && o.position[axis] - cur[cur.length - 1].position[axis] > 0.76) end(); cur.push(o); } end(); } }
  for (const R of runs) { const L = P23(), a = R.list[0].position, ax = R.axis;
    for (let i = 0; i + 1 < R.list.length; i++) { const p = R.list[i].position, q = R.list[i + 1].position, len = Math.abs(q[ax] - p[ax]) + 0.15, mx = (p.x + q.x) / 2 - a.x, mz = (p.z + q.z) / 2 - a.z, by = (p.y + q.y) / 2 - 0.45 - a.y + 0.45;
      for (const h of [0.3, 0.72]) L.box(ax === 'x' ? len : 0.05, 0.07, ax === 'x' ? 0.05 : len, 0xf2eee4, mx, by + h - 0.45, mz); }
    for (const o of R.list) L.box(0.17, 0.05, 0.17, 0xf6f2ea, o.position.x - a.x, o.position.y - a.y + 0.47, o.position.z - a.z); // little caps
    put26pleast(L, a.x, a.y, a.z, 0, false); M26pleast.rails++;
    const f = R.list[0].position, l = R.list[R.list.length - 1].position, x0 = Math.min(f.x, l.x) - 0.12, x1 = Math.max(f.x, l.x) + 0.12, z0 = Math.min(f.z, l.z) - 0.12, z1 = Math.max(f.z, l.z) + 0.12;
    if (!doorBlocked24(x0, x1, z0, z1) && !lotHit26pleast(x0, x1, z0, z1, 0) && !kcHit26pleast(x0, x1, z0, z1)) coll26pleast(x0, x1, z0, z1); }
}
// sidewalk props stood in the middle of the walking line: lamps, hydrants, bins and cones go to the curb,
// mailboxes, gnomes and fence bits to the yard edge (if there is room), lamps reach out over the street
function fixProps26pleast() {
  const CURB = { lamp: 1, hydrant: 1, trash: 1, cone: 1 }, YARD = { mailbox: 1, gnome: 1, fence: 1 };
  for (const p of PROPS) { if (!p.mesh || !(CURB[p.type] || YARD[p.type])) continue; const x = p.x, z = p.z; if (!A26pleast(x, z)) continue;
    let R = null; for (const r of ROADS) { const v = r[0] === r[2]; if (!v && r[1] !== r[3]) continue; const d = v ? x - r[0] : z - r[1], t = v ? z : x, t0 = v ? Math.min(r[1], r[3]) : Math.min(r[0], r[2]), t1 = v ? Math.max(r[1], r[3]) : Math.max(r[0], r[2]);
      if (Math.abs(Math.abs(d) - 8.2) < 0.05 && t > t0 - 6 && t < t1 + 6) { R = { v, c: v ? r[0] : r[1], sd: Math.sign(d) }; break; } }
    if (!R) continue;
    const at = off => R.v ? [R.c + R.sd * off, z] : [x, R.c + R.sd * off];
    const fits = ([nx, nz], r) => !onRoad(nx, nz, 0.25) && !doorBlocked24(nx - r, nx + r, nz - r, nz + r) && !lotHit26pleast(nx - r, nx + r, nz - r, nz + r, 0.1) && !collHit26pleast(nx - r, nx + r, nz - r, nz + r, 0.05) && walkH23(nx, nz) > 0.1;
    let to = null; const half = p.type === 'fence' ? 1.15 : 0.45;
    if (YARD[p.type]) { const c = at(10.15); if (fits(c, half)) to = c; }
    if (!to) { const c = at(7.0); if (fits(c, CURB[p.type] ? 0.35 : half)) to = c; }
    if (!to) continue;
    p.x = p.x0 = to[0]; p.z = p.z0 = to[1]; p.mesh.position.x = to[0]; p.mesh.position.z = to[1];
    if (p.type === 'lamp') p.mesh.rotation.y = R.v ? (R.sd > 0 ? Math.PI : 0) : R.sd * Math.PI / 2;
    M26pleast.fixes++; M26pleast.moved++; }
}
// Cousin Dan's house: the house's own older mailbox stood a metre from her orange one; take it out of the merged
// town20 decor (its post and box), her sign, chair, cooler and mailbox are untouched
function fixDanMail26pleast(D) {
  if (!D) return; const spot = [D.x + D.nx * 6.6, D.z + D.nz * 6.6]; let best = null, bd = 6;
  for (const m of world.children) { if (!m.isMesh || m.userData.town20 !== 'siding' || !m.material.color || m.material.color.getHex() !== 0x5a4a3a) continue; const P = m.geometry.attributes.position;
    for (let s = 0; s + 36 <= P.count; s += 36) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let i = s; i < s + 36; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      if (Math.abs(x1 - x0 - 0.12) > 0.02 || Math.abs(z1 - z0 - 0.12) > 0.02 || Math.abs(y1 - y0 - 1.05) > 0.05) continue;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, d = Math.hypot(cx - spot[0], cz - spot[1]); if (d < bd && (cx - D.x) * D.nx + (cz - D.z) * D.nz > 2) { bd = d; best = { m, s, cx, cz, y0 }; } } }
  if (!best) { M26pleast.notes.push('dan old mailbox not found'); return; }
  const kill = (m, test) => { const P = m.geometry.attributes.position; let n = 0;
    for (let t = 0; t + 3 <= P.count; t += 3) { let all = true; for (let k = 0; k < 3; k++) if (!test(P.getX(t + k), P.getY(t + k), P.getZ(t + k))) { all = false; break; } if (!all) continue;
      for (let k = 0; k < 3; k++) P.setXYZ(t + k, best.cx, best.y0 - 0.5, best.cz); n++; }
    if (n) { P.needsUpdate = true; m.geometry.computeBoundingSphere(); } return n; };
  let n = kill(best.m, (x, y, z) => Math.abs(x - best.cx) < 0.08 && Math.abs(z - best.cz) < 0.08 && y > best.y0 - 0.02 && y < best.y0 + 1.07);
  for (const m of world.children) if (m.isMesh && m.userData.town20 === 'stucco') n += kill(m, (x, y, z) => Math.abs(x - best.cx) < 0.33 && Math.abs(z - best.cz) < 0.33 && y > best.y0 + 0.98 && y < best.y0 + 1.42);
  M26pleast.danMail = [+best.cx.toFixed(2), +best.cz.toFixed(2), n]; M26pleast.fixes++;
}
// King Bibi's comeback-map sign stood on the gate road's carriageway: the same sign, a step back onto the sidewalk
function fixEgg26pleast() {
  if (typeof EGGS5 === 'undefined') return; const e = EGGS5.find(q => Math.abs(q.x - 175) < 0.5 && Math.abs(q.z - 190) < 0.5); if (!e) return;
  const g = world.children.find(o => o.isGroup && Math.abs(o.position.x - e.x) < 0.01 && Math.abs(o.position.z - e.z) < 0.01); if (!g) return;
  const nx = 177.6; g.position.x = nx; e.x = nx; M26pleast.fixes++; M26pleast.moved++;
}

// ---------- 2. landmarks ----------
// a unit triangular prism (base 1 wide on x, apex 1 up, 1 long on z), flat shaded, for little gable ends
let PRISM26pleast = null;
function prism26pleast() { if (PRISM26pleast) return PRISM26pleast; const g = new THREE.CylinderGeometry(1, 1, 1, 3, 1).toNonIndexed(); g.rotateX(-Math.PI / 2); g.translate(0, 0.5, 0); g.scale(1 / 1.732, 1 / 1.5, 1); g.computeVertexNormals(); return (PRISM26pleast = g); }
function findMesh26pleast(x, y, z, test) { return world.children.find(o => o.isMesh && Math.abs(o.position.x - x) < 0.01 && (y == null || Math.abs(o.position.y - y) < 0.01) && Math.abs(o.position.z - z) < 0.01 && (!test || test(o))); }
function findGroup26pleast(x, z) { return world.children.find(o => o.isGroup && Math.abs(o.position.x - x) < 0.01 && Math.abs(o.position.z - z) < 0.01); }
// a solid thing that blocks: placed only where it is clear, gets a box sized to it
function solid26pleast(L, x, z, yaw, x0, x1, z0, z1, o) { o = o || {}; if (!free26pleast(x0, x1, z0, z1, o)) { M26pleast.notes.push('skip ' + (o.name || '') + ' ' + x.toFixed(1) + ',' + z.toFixed(1)); return false; }
  put26pleast(L, x, o.y ?? gy26pleast(x, z), z, yaw, true); if (!o.noColl) coll26pleast(x0, x1, z0, z1); return true; }

// Flow Pros: the yard's street side is the main drag, but its sign and only door faced the back of the block and the sign
// covered the upper windows. The big sign goes up on a rooftop frame facing the street, the street wall gets an office
// door with a walk to the sidewalk, and the strip in front becomes a work yard: apron, drive, the van, pipe rack, stock.
function flowPros26pleast() {
  const fp = findGroup26pleast(220, 38); if (!fp) { M26pleast.notes.push('flow pros group not found'); return; }
  const fps = fp.children.find(c => c.isMesh && c.geometry && c.geometry.type === 'PlaneGeometry' && Math.abs(c.position.y - 6.6) < 0.01 && Math.abs(c.position.z - 7.2) < 0.01);
  if (fps) { fps.position.set(0, 10.75, -7.09); fps.rotation.y = Math.PI; M26pleast.fixes++; }
  const G = gy26pleast(220, 31), R = P23();
  for (const px of [-6.2, 0, 6.2]) R.box(0.2, 2.95, 0.2, 0x5a5a62, px, 9.36 + 1.47, -6.86);
  R.box(13.4, 2.8, 0.1, 0x2c2c38, 0, 10.75, -6.99); R.box(13.6, 0.14, 0.32, 0x5a5a62, 0, 12.22, -6.95); R.box(13.6, 0.14, 0.32, 0x5a5a62, 0, 9.42, -6.95);
  for (const px of [-4.6, 4.6]) { R.box(0.12, 3.16, 0.12, 0x5a5a62, px, 9.8, -5.93, -0.707, 0, 0); R.box(0.4, 0.08, 0.4, 0x5a5a62, px, 8.64, -4.9); } // braces back to the roof deck
  put26pleast(R, 220, 0, 38, 0, true);
  sign26pleast(['FLOW PROS', 'DELIVERIES: KNOCK TWICE'], 3.4, 0.7, 220, 3.95, 45.06, 0, { bg: '#3a3a48', fg: '#f8c060', one: true });
  // office door on the street wall, between the lower windows
  const D = P23(), dx = 217.8; // local origin at the wall foot, the door faces -z
  D.box(1.5, 2.5, 0.12, 0x3a3a48, 0, 1.25 + 0.02, -0.21); D.box(0.62, 0.7, 0.03, 0x9cc8e0, 0, 1.85, -0.285); D.box(1.3, 0.32, 0.03, 0xe88020, 0, 0.3, -0.285);
  D.box(0.08, 0.08, 0.1, 0xd8c070, 0.55, 1.15, -0.31);
  D.box(1.76, 0.12, 0.2, 0xf4efe4, 0, 2.58, -0.22); for (const s of [-1, 1]) D.box(0.12, 2.6, 0.2, 0xf4efe4, s * 0.81, 1.3, -0.22);
  D.box(1.9, 0.15, 0.9, 0xb8b4aa, 0, 0.075, -0.72);
  D.box(2.2, 0.1, 1.0, 0x3a3a48, 0, 2.98, -0.62); for (const s of [-1, 1]) D.box(0.06, 0.5, 0.06, 0x5a5a62, s * 1.0, 2.74, -0.95, 0.9, 0, 0);
  put26pleast(D, dx, G, 31, 0, true);
  sign26pleast(['OFFICE', 'ALL GAS'], 1.3, 0.42, dx, 3.4, 30.97, Math.PI, { bg: '#3a3a48', fg: '#f8c060', one: true });
  // ground: walk to the sidewalk, a concrete apron along the wall, an asphalt drive on the east side
  pad26pleast('paver', 0xc8b8a0, 216.9, 218.7, 10.8, 28.0, 0.062, 1.6);
  pad26pleast('paver', 0xb4b0a8, 209.2, 230.8, 28.0, 30.85, 0.055, 1.6);
  const vx = 234.2, vz = 28.6, drive = free26pleast(231.4, 236.9, 11.2, 31.6, { kc: true, collPad: 0.05 });
  if (drive) pad26pleast('asphalt', 0x5a5a60, 231.4, 236.9, 10.8, 31.6, 0.055, 3); else M26pleast.notes.push('flow pros drive skipped');
  // the van, backed in nose out ("parked in one try", Derek says)
  if (drive && free26pleast(vx - 1.25, vx + 1.25, vz - 2.85, vz + 2.85, { collPad: 0.05 }) && typeof buildCarMesh === 'function') {
    const v = buildCarMesh('van', 0xf2f2ee); v.position.set(vx, gy26pleast(vx, vz) + 0.03, vz); v.rotation.y = Math.PI; v.userData.parked20 = true; world.add(v); coll26pleast(vx - 1.2, vx + 1.2, vz - 2.85, vz + 2.85);
    for (const s of [-1, 1]) sign26pleast(['FLOW PROS', 'PLUMBING • ALL GAS'], 3.2, 0.8, vx + s * 1.18, 1.5, vz + 0.5, s * Math.PI / 2, { bg: '#e88020', fg: '#2c2c38', one: true });
    const O = P23(); O.cyl(0.7, 0.01, 0x2e2e32, 0, 0, 0); O.cyl(0.35, 0.01, 0x26262a, 0.9, 0.002, 0.6); put26pleast(O, vx - 0.6, gy26pleast(vx, 21) + 0.068, 21.5, 0, false);
    const S = P23(); S.box(0.1, 1.6, 0.1, 0x5a5a62, 0, 0.8, 0); S.box(1.5, 0.6, 0.06, 0x2c2c38, 0, 1.55, 0.03); put26pleast(S, vx, gy26pleast(vx, 32.3), 32.3, 0, true);
    sign26pleast(['RESERVED FOR THE VAN', 'PARKED IN ONE TRY (DEREK)'], 1.4, 0.52, vx, 1.85 + gy26pleast(vx, 32.3), 32.25, Math.PI, { bg: '#2c2c38', fg: '#f8c060', one: true });
  } else M26pleast.notes.push('flow pros van skipped');
  // pipe rack
  const P = P23(); for (const z of [-2.3, 0, 2.3]) for (const x of [-0.6, 0.6]) P.box(0.1, 1.5, 0.1, 0x6a6a72, x, 0.75, z);
  for (const y of [0.55, 1.15]) for (const x of [-0.6, 0.6]) P.box(0.08, 0.06, 4.7, 0x6a6a72, x, y, 0);
  for (const z of [-2.3, 0, 2.3]) for (const y of [0.55, 1.15]) P.box(1.3, 0.06, 0.08, 0x6a6a72, 0, y, z);
  const pc = [0xc87a40, 0xeeeeea, 0x8a8a92, 0xc87a40, 0xeeeeea];
  for (let i = 0; i < 5; i++) { P.cyl(0.07, 5.0, pc[i], -0.45 + i * 0.22, 0.65, 0, Math.PI / 2, 0, 0, true); P.cyl(0.06, 4.9, pc[4 - i], -0.4 + i * 0.2, 1.25, 0.05, Math.PI / 2, 0, 0, true); }
  solid26pleast(P, 210.3, 25.6, 0, 209.6, 211.0, 23.15, 28.05, { name: 'pipe rack' });
  // dumpster
  const U = P23(); U.box(2.4, 1.3, 1.4, 0x2f6a4a, 0, 0.75, 0); U.box(2.5, 0.1, 1.5, 0x24543a, 0, 1.45, 0); U.box(2.2, 0.08, 0.05, 0x1e4430, 0, 1.1, -0.72);
  for (const x of [-1.0, 1.0]) for (const z of [-0.55, 0.55]) U.cyl(0.08, 0.1, 0x222222, x, 0.05, z, 0, 0, 0, true);
  solid26pleast(U, 211.6, 29.3, 0, 210.35, 212.85, 28.55, 30.05, { name: 'dumpster' });
  // a pallet of boxed toilets
  const T = P23(); T.box(1.4, 0.15, 1.2, 0x9a7a52, 0, 0.075, 0);
  for (const x of [-0.35, 0.35]) for (const z of [-0.28, 0.28]) T.box(0.62, 0.7, 0.5, 0xc8a070, x, 0.5, z); T.box(0.62, 0.7, 0.5, 0xbe9868, 0, 1.2, 0, 0, 0.3, 0);
  solid26pleast(T, 228.6, 29.2, 0, 227.85, 229.35, 28.55, 29.85, { name: 'pallet' });
  // retired toilet as a planter, a hose reel, cones
  const Q = P23(); Q.cyl(0.24, 0.42, 0xf4f4f0, 0, 0.21, 0); Q.box(0.5, 0.5, 0.2, 0xf4f4f0, 0, 0.6, 0.28); Q.ball(0.26, 0.16, 0.26, 0x4a8a3a, 0, 0.46, -0.02);
  Q.ball(0.07, 0.07, 0.07, 0xff7090, -0.1, 0.6, -0.08, true); Q.ball(0.07, 0.07, 0.07, 0xffd040, 0.1, 0.58, 0.04, true); put26pleast(Q, 215.0, gy26pleast(215, 29.6), 29.6, Math.PI, false);
  const H = P23(); H.box(0.08, 0.7, 0.5, 0x5a5a62, -0.3, 0.35, 0); H.box(0.08, 0.7, 0.5, 0x5a5a62, 0.3, 0.35, 0); H.cyl(0.32, 0.5, 0x3a8a3a, 0, 0.45, 0, 0, 0, Math.PI / 2); H.cyl(0.12, 0.66, 0x2c2c38, 0, 0.45, 0, 0, 0, Math.PI / 2, true);
  put26pleast(H, 213.6, gy26pleast(213.6, 30.4), 30.4, 0, false);
  for (const [cx, cz] of [[230.4, 29.4], [230.5, 12.0]]) { const C = P23(); C.box(0.4, 0.04, 0.4, 0xff6a20, 0, 0.02, 0); C.cyl(0.13, 0.55, 0xff6a20, 0, 0.3, 0, 0, 0, 0, true); C.cyl(0.135, 0.1, 0xf4f4f0, 0, 0.36, 0, 0, 0, 0, true); put26pleast(C, cx, gy26pleast(cx, cz), cz, 0, false); }
}

// Bottie's Studio: the sign hid the tops of the upper windows; it moves up between them and the roof line. A walk to
// the sidewalk, an ON AIR light over the door, speaker stacks either side, a dish and an aerial on the roof, a fan-mail box.
function bottie26pleast() {
  const bs = findGroup26pleast(220, -45); if (!bs) { M26pleast.notes.push('bottie group not found'); return; }
  const bss = bs.children.find(c => c.isMesh && c.geometry && c.geometry.type === 'PlaneGeometry' && Math.abs(c.position.y - 7) < 0.01 && Math.abs(c.position.z - 8.2) < 0.01);
  if (bss) { bss.position.y = 7.78; bss.scale.y = 0.82; M26pleast.fixes++; }
  pad26pleast('paver', 0xb8b8c4, 218.8, 221.2, -35.8, -10.8, 0.062, 1.6);
  const G = gy26pleast(220, -36.5), A = P23(); A.box(1.5, 0.5, 0.16, 0x401018, 0, 3.5, 0); put26pleast(A, 220, G, -36.88, 0, false);
  sign26pleast(['ON AIR'], 1.36, 0.4, 220, G + 3.5, -36.79, 0, { bg: '#ff3040', fg: '#fff4e0', one: true, border: false });
  for (const sx of [216.1, 223.9]) { const S = P23(); S.box(1.1, 0.9, 0.8, 0x18181e, 0, 0.45, 0); S.box(0.9, 0.75, 0.7, 0x18181e, 0, 1.28, 0);
    for (const [y, r] of [[0.45, 0.32], [1.4, 0.14], [1.12, 0.2]]) { S.cyl(r, 0.04, 0x40a0ff, 0, y, 0.41, Math.PI / 2, 0, 0, true); S.cyl(r * 0.45, 0.05, 0x0c0c10, 0, y, 0.42, Math.PI / 2, 0, 0, true); }
    solid26pleast(S, sx, -36.45, 0, sx - 0.55, sx + 0.55, -36.85, -36.05, { name: 'speaker', kc: true, collPad: 0.05 }); }
  const roof = 9.6, R = P23(); R.box(0.7, 0.4, 0.7, 0x6a6a72, 0, 0.2, 0); R.cyl(0.07, 1.0, 0x8a8a92, 0, 0.8, 0, 0, 0, 0, true); R.ball(1.0, 0.22, 1.0, 0xe8e8ee, 0, 1.35, 0.15, -0.7, 0, 0); R.cyl(0.04, 0.8, 0x8a8a92, 0, 1.55, 0.6, -0.7, 0, 0, true);
  put26pleast(R, 214, roof, -48, Math.PI * 0.85, false);
  const M = P23(); M.box(0.5, 0.2, 0.5, 0x6a6a72, 0, 0.1, 0); M.cyl(0.06, 4.2, 0xb0b0b8, 0, 2.2, 0, 0, 0, 0, true); for (const y of [2.6, 3.3, 3.9]) M.box(1.4 - (y - 2.6) * 0.5, 0.05, 0.05, 0xb0b0b8, 0, y, 0);
  M.ball(0.12, 0.12, 0.12, 0xff3040, 0, 4.35, 0, true); put26pleast(M, 227, roof, -50, 0, false);
  if (free26pleast(222.1, 222.7, -12.9, -12.3)) { const F = P23(); F.box(0.1, 1.0, 0.1, 0x2a3040, 0, 0.5, 0); F.box(0.5, 0.42, 0.62, 0x40a0ff, 0, 1.2, 0); F.box(0.52, 0.06, 0.64, 0x2a80d8, 0, 1.43, 0); put26pleast(F, 222.4, gy26pleast(222.4, -12.6), -12.6, 0, false);
    sign26pleast(['FAN MAIL', 'INPUT ONLY'], 0.46, 0.3, 222.4, gy26pleast(222.4, -12.6) + 1.2, -12.28, 0, { bg: '#10141c', fg: '#40a0ff', one: true }); }
}

// Hank's Road Post was a bare brown cube: it gets siding, a little gable roof with a stovepipe, a door and porch deck on
// the road side, a sign, a lantern, shuttered windows, a rain barrel, a log bench, his tally board, a dirt yard. The
// ROAD CLOSED (OPINION) bar gets its stripes and blinkers.
function hank26pleast() {
  const hb = findMesh26pleast(308, 1.75, 18, o => Math.abs(o.scale.x - 4) < 0.01 && Math.abs(o.scale.y - 3.5) < 0.01);
  if (!hb) { M26pleast.notes.push('hank box not found'); return; }
  skin19(hb, 'siding', 1.4, 0xb06038); M26pleast.fixes++;
  const G = 0, R = P23(), a = Math.atan(0.8);
  R.add(prism26pleast(), 0xb06038, [0, 3.5, 0], [4.0, 1.6, 4.0], [0, Math.PI / 2, 0]);
  R.box(0.9, 0.5, 0.06, 0xf4efe4, 2.03, 4.0, 0, 0, Math.PI / 2, 0); R.box(0.9, 0.5, 0.06, 0xf4efe4, -2.03, 4.0, 0, 0, Math.PI / 2, 0); // gable vents
  R.cyl(0.13, 1.4, 0x3a3a40, 1.2, 5.0, 1.0, 0, 0, 0, true); R.cyl(0.2, 0.12, 0x2a2a30, 1.2, 5.75, 1.0, 0, 0, 0, true);
  // door, frame, porch deck and step on the road (north) side
  R.box(1.0, 2.1, 0.1, 0x5a3a22, 0.7, 0.25 + 1.05, -2.06); R.box(0.06, 0.06, 0.08, 0xd8c070, 0.35, 1.3, -2.13);
  R.box(1.2, 0.1, 0.14, 0xf4efe4, 0.7, 2.4, -2.07); for (const s of [-1, 1]) R.box(0.1, 2.15, 0.14, 0xf4efe4, 0.7 + s * 0.55, 1.32, -2.07);
  R.box(4.6, 0.25, 1.6, 0x8a6a48, 0, 0.125, -2.8); for (let i = -2; i <= 2; i++) R.box(4.6, 0.02, 0.04, 0x6a5038, 0, 0.255, -2.8 + i * 0.3);
  R.box(1.3, 0.12, 0.45, 0x8a6a48, 0.7, 0.06, -3.8);
  R.box(0.06, 0.4, 0.06, 0x2a2a30, -0.25, 2.35, -2.09); R.box(0.22, 0.3, 0.22, 0xffe080, -0.25, 2.1, -2.16); // lantern
  R.box(3.5, 0.65, 0.06, 0x3a2414, 0, 2.95, -2.03);
  // shuttered windows on the side walls
  for (const s of [-1, 1]) { R.box(0.08, 0.9, 1.1, 0x223040, s * 2.02, 1.9, 0); R.box(0.1, 0.08, 1.2, 0xf4efe4, s * 2.04, 2.38, 0); R.box(0.12, 0.08, 1.3, 0xf4efe4, s * 2.05, 1.42, 0);
    for (const t of [-1, 1]) R.box(0.06, 1.0, 0.45, 0x3a6a3a, s * 2.05, 1.9, t * 0.8); }
  // rain barrel and downspout at the back corner
  R.cyl(0.38, 0.9, 0x3a5a7a, 2.55, 0.45, 1.5); R.cyl(0.4, 0.06, 0x2a4058, 2.55, 0.92, 1.5); R.box(0.1, 2.6, 0.1, 0x8a8a92, 2.1, 2.1, 1.5);
  put26pleast(R, 308, G, 18, 0, true);
  // the slopes and ridge cap (shingle texture)
  tbox26pleast('shingle', 0x5a3a2a, 4.9, 0.16, 3.07, 1.6, 308, 4.2, 16.75, 0, -a, 0);
  tbox26pleast('shingle', 0x5a3a2a, 4.9, 0.16, 3.07, 1.6, 308, 4.2, 19.25, 0, a, 0);
  tbox26pleast('shingle', 0x40281c, 5.0, 0.14, 0.4, 1.2, 308, 5.17, 18, 0, 0, 0);
  sign26pleast(["HANK'S ROAD POST"], 3.4, 0.55, 308, 2.95, 15.93, Math.PI, { bg: '#5a3a22', fg: '#ffe8b0', one: true });
  // his tally board, by the road where passing drivers can read it
  if (free26pleast(302.4, 304.4, 13.0, 13.5)) { const T = P23(); for (const x of [-0.8, 0.8]) T.box(0.1, 1.95, 0.1, 0x5a3a22, x, 0.97, 0.05); T.box(1.85, 1.0, 0.06, 0x5a3a22, 0, 1.45, 0.02); put26pleast(T, 303.4, gy26pleast(303.4, 13.25), 13.25, 0, false);
    sign26pleast(['TODAY', 'CARS 2 • GEESE 1', 'BOULDERS 3'], 1.7, 0.88, 303.4, gy26pleast(303.4, 13.25) + 1.45, 13.2, Math.PI, { bg: '#2a3a2a', fg: '#f0f0e0', one: true }); }
  const B = P23(); B.cyl(0.28, 2.1, 0x7a5a3a, 0, 0.5, 0, 0, 0, Math.PI / 2); B.cyl(0.24, 2.12, 0xc8a878, 0, 0.5, 0, 0, 0, Math.PI / 2, true); for (const x of [-0.7, 0.7]) B.cyl(0.24, 0.32, 0x6a4a2a, x, 0.16, 0);
  solid26pleast(B, 312.4, 17.6, Math.PI / 2, 312.1, 312.7, 16.5, 18.7, { name: 'log bench' });
  if (free26pleast(301.5, 314.5, 11.4, 24.5, { coll: true, kc: true, lots: false })) pad26pleast('dirt', 0x9a7a58, 301.5, 314.5, 11.4, 24.5, 0.052, 2.5);
  // ROAD CLOSED (OPINION): red bands and blinkers on the white bar
  const W = findMesh26pleast(318, 0.6, 0, o => Math.abs(o.scale.z - 9) < 0.01);
  if (W) { const S = P23(); for (const z of [-3.6, -1.8, 0, 1.8, 3.6]) S.box(0.42, 1.22, 0.9, 0xd83a2a, 0, 0.6, z); for (const z of [-4.2, 4.2]) { S.box(0.3, 0.12, 0.3, 0x2a2a30, 0, 1.26, z); S.cyl(0.13, 0.22, 0xffc020, 0, 1.43, z, 0, 0, 0, true); }
    put26pleast(S, 318, 0, 0, 0, true); M26pleast.fixes++; }
}

// The Seep: the sign floated with no posts and the grate's bars ran out past its rim. The bars are trimmed to the rim,
// a concrete collar rings the grate, the sign goes up on an arch over a new path from the sidewalk.
function seep26pleast() {
  const cx = 230, cz = 150, g0 = gy26pleast(cx, cz); M26pleast.seepG = +g0.toFixed(3);
  for (const o of world.children) if (o.isMesh && Math.abs(o.position.x - cx) < 0.01 && Math.abs(o.scale.x - 13) < 0.01 && Math.abs(o.scale.y - 0.4) < 0.01 && Math.abs(o.scale.z - 0.5) < 0.01) {
    const dz = Math.abs(o.position.z - cz); if (dz > 6.9) continue; o.scale.x = 2 * Math.sqrt(7.0 * 7.0 - (dz + 0.25) * (dz + 0.25)); M26pleast.fixes++; }
  const C = P23(), n = 28; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; C.box(1.72, 0.44, 0.62, 0x8e8c84, Math.cos(t) * 7.33, 0.22, Math.sin(t) * 7.33, 0, -t - Math.PI / 2, 0); }
  put26pleast(C, cx, g0, cz, 0, true);
  pad26pleast('paver', 0xa8a49c, 229, 231, 120.8, 142.8, 0.062, 1.6);
  const sps = findMesh26pleast(cx, 2.4, 140.5); if (sps) { sps.position.y = 3.3; M26pleast.fixes++; }
  const A = P23(); for (const x of [-3.72, 3.72]) { A.box(0.18, 4.6, 0.18, 0x2a2a30, x, 2.3, 0.12); A.box(0.4, 0.12, 0.4, 0x2a2a30, x, 0.06, 0.12); } A.box(7.9, 0.2, 0.2, 0x2a2a30, 0, 4.5, 0.12);
  A.box(7.1, 0.06, 0.06, 0xff7ad8, 0, 4.36, 0.0); put26pleast(A, cx, gy26pleast(cx, 140.6), 140.5, 0, true);
  sign26pleast(['NO DUMPING', 'DRAINS TO THE LAKE'], 1.8, 0.7, cx, gy26pleast(cx, 141.6) + 0.052, 141.55, Math.PI, { bg: '#9a988f', fg: '#f4f0e0', border: false, flat: true, one: true });
  const W = P23(); for (const [x, z, r] of [[-6.2, -5.4, 0.9], [7.4, -3.2, 0.7], [-8.4, 2.6, 0.6]]) W.cyl(r, 0.01, 0x3e4c5a, x, 0.066, z);
  for (let i = 0; i < 14; i++) { const t = i * 2.17, r = 7.75 + (i % 3) * 0.12; W.ball(0.16 + (i % 2) * 0.06, 0.2, 0.16, i % 4 ? 0x5a8a3a : 0x6a9a3a, Math.cos(t) * r, 0.1, Math.sin(t) * r, true); }
  put26pleast(W, cx, g0, cz, 0, false);
}

// the x = 270 road just stopped at the edge of town: a striped barricade across each end (beyond the asphalt, between
// the curbs, the sidewalks stay open) with a sign
function deadEnds26pleast() {
  for (const s of [-1, 1]) { const zc = s * 146.7, x0 = 264.7, x1 = 275.3;
    if (onRoad(x0, zc - s * 0.2, 0) || onRoad(x1, zc - s * 0.2, 0) || !IN26pleast(270, zc, 2) || collHit26pleast(x0, x1, zc - 0.2, zc + 0.2, 0.1) || kcHit26pleast(x0, x1, zc - 0.2, zc + 0.2)) { M26pleast.notes.push('dead end skipped ' + zc); continue; }
    const L = P23(); for (const x of [-4.8, 4.8]) { L.box(0.14, 1.75, 0.14, 0xf4f4f0, x, 0.88, 0); L.box(0.5, 0.1, 0.9, 0x3a3a40, x, 0.05, 0); }
    for (const y of [0.55, 0.95, 1.35]) { L.box(10.0, 0.26, 0.06, 0xf4f4f0, 0, y, -0.08); for (let i = 0; i < 5; i++) L.box(0.95, 0.27, 0.07, 0xff6a20, -4.0 + i * 2.0, y, -0.08); }
    L.box(0.12, 0.7, 0.12, 0xf4f4f0, 0, 1.75, 0); for (const x of [-4.8, 4.8]) { L.box(0.2, 0.2, 0.2, 0x2a2a30, x, 1.85, 0); L.cyl(0.11, 0.18, 0xffc020, x, 2.03, 0, 0, 0, 0, true); }
    put26pleast(L, 270, gy26pleast(270, zc), zc, s > 0 ? 0 : Math.PI, true); coll26pleast(x0, x1, zc - 0.15, zc + 0.15);
    sign26pleast(['DEAD END', '(THE ROAD GAVE UP)'], 2.0, 0.66, 270, gy26pleast(270, zc) + 2.1, zc - s * 0.09, s > 0 ? Math.PI : 0, { bg: '#ffd020', fg: '#1a1a1a' }); }
}

// ---------- 3. streets and yards ----------
// doors that open onto bare lawn: a paver walk straight out to the sidewalk (houses already have theirs)
function walks26pleast() {
  const V = new THREE.Vector3(), out = M26pleast.walkList = [];
  for (const g of doorList24()) { const d = g.userData.door24; if (!d) continue; g.updateMatrixWorld(true); V.set(d.dx, 0, d.fz).applyMatrix4(g.matrixWorld);
    if (!IN26pleast(V.x, V.z, 2)) continue; const e = g.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, nx = e[8] / l, nz = e[10] / l;
    if (Math.abs(nx) < 0.99 && Math.abs(nz) < 0.99) continue; const ax = Math.round(nx), az = Math.round(nz);
    if (d.house && lotHit26pleast(V.x - 0.5, V.x + 0.5, V.z - 0.5, V.z + 0.5, 0.6)) continue; // town20 houses lay their own front walks
    let lm = false; for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (Math.hypot(L.x - V.x, L.z - V.z) < 16) lm = true; } if (lm) continue;
    let t = 0.35, end = 0, ok = true; const hw = Math.max(0.8, d.dw / 2 + 0.2);
    for (; t < 26; t += 0.25) { const x = V.x + ax * t, z = V.z + az * t; if (walkband26pleast(x, z, 0)) { end = t; break; }
      const x0 = x - (az ? hw : 0.1), x1 = x + (az ? hw : 0.1), z0 = z - (ax ? hw : 0.1), z1 = z + (ax ? hw : 0.1);
      if (t > 0.9 && (lotHit26pleast(x0, x1, z0, z1, 0) || collHit26pleast(x0, x1, z0, z1, 0.05))) { ok = false; break; } }
    out.push([+V.x.toFixed(1), +V.z.toFixed(1), ax, az, ok ? +end.toFixed(1) : -1]);
    const gt = G26pleast[V.x.toFixed(1) + ',' + V.z.toFixed(1)]; if ((!ok || !end) && gt && (ax || az)) { ok = true; end = gt.t + 1.9; } // through the new gate and a step past it
    if (!ok || !end || end < 1.2) continue;
    const xa = V.x + ax * 0.3, za = V.z + az * 0.3, xb = V.x + ax * (end + 0.4), zb = V.z + az * (end + 0.4);
    pad26pleast('paver', 0xc4bcae, az ? V.x - hw : Math.min(xa, xb), az ? V.x + hw : Math.max(xa, xb), ax ? V.z - hw : Math.min(za, zb), ax ? V.z + hw : Math.max(za, zb), 0.062, 1.6);
    M26pleast.walks++;
    if (gt) { // past the gate, a second leg sideways to the nearest sidewalk if one is close and clear
      const px = V.x + ax * (end + 0.4 - hw), pz = V.z + az * (end + 0.4 - hw); let best = null;
      for (const s of [-1, 1]) { const bx = az ? s : 0, bz = ax ? s : 0; let ok2 = true, e2 = 0;
        for (let u = hw; u < 16; u += 0.25) { const x = px + bx * u, z = pz + bz * u; if (walkband26pleast(x, z, 0)) { e2 = u; break; }
          const x0 = x - (bz ? hw : 0.1), x1 = x + (bz ? hw : 0.1), z0 = z - (bx ? hw : 0.1), z1 = z + (bx ? hw : 0.1); if (lotHit26pleast(x0, x1, z0, z1, 0) || collHit26pleast(x0, x1, z0, z1, 0.05)) { ok2 = false; break; } }
        if (ok2 && e2 && (!best || e2 < best.e2)) best = { bx, bz, e2 }; }
      if (best) { const xb = px + best.bx * (best.e2 + 0.4), zb = pz + best.bz * (best.e2 + 0.4);
        pad26pleast('paver', 0xc4bcae, best.bz ? px - hw : Math.min(px, xb), best.bz ? px + hw : Math.max(px, xb), best.bx ? pz - hw : Math.min(pz, zb), best.bx ? pz + hw : Math.max(pz, zb), 0.061, 1.6); M26pleast.walks++; } } }
}

// drains in the gutters and manholes in the lanes, spaced along each street (clear of crossings)
function streetBits26pleast() {
  const L = P23(); let n = 0;
  const cross = (x, z) => { let k = 0; for (const r of ROADS) { const v = r[0] === r[2]; if (v ? Math.abs(x - r[0]) < 16 && z > Math.min(r[1], r[3]) - 16 && z < Math.max(r[1], r[3]) + 16 : Math.abs(z - r[1]) < 16 && x > Math.min(r[0], r[2]) - 16 && x < Math.max(r[0], r[2]) + 16) k++; } return k > 1; };
  for (const r of ROADS) { const v = r[0] === r[2]; if (!v && r[1] !== r[3]) continue; const c = v ? r[0] : r[1], t0 = v ? Math.min(r[1], r[3]) : Math.min(r[0], r[2]), t1 = v ? Math.max(r[1], r[3]) : Math.max(r[0], r[2]);
    for (let t = t0 + 18, i = 0; t < t1 - 6; t += 37, i++) for (const s of [-1, 1]) {
      const off = s * 5.72, x = v ? c + off : t, z = v ? t : c + off; if (!IN26pleast(x, z, 2.5) || cross(x, z) || kcHit26pleast(x - 1, x + 1, z - 1, z + 1)) continue;
      const yaw = v ? Math.PI / 2 : 0, ca = Math.cos(yaw), sa = Math.sin(yaw), lx = (u, w) => [x + ca * u + sa * w, z - sa * u + ca * w];
      // grate on the road edge (long side along the curb) and a dark slot in the curb face
      const [gx, gz] = lx(0, 0); L.box(v ? 0.5 : 1.0, 0.02, v ? 1.0 : 0.5, 0x2a2a2e, gx - x, 0.111, gz - z);
      for (let k = -2; k <= 2; k++) L.box(v ? 0.42 : 0.05, 0.022, v ? 0.05 : 0.42, 0x4a4a50, gx - x + (v ? 0 : k * 0.18), 0.112, gz - z + (v ? k * 0.18 : 0));
      const [sx, sz] = [x + (v ? s * 0.39 : 0), z + (v ? 0 : s * 0.39)]; L.box(v ? 0.04 : 1.1, 0.09, v ? 1.1 : 0.04, 0x18181c, sx - x, 0.16, sz - z);
      put26pleast(L.splice(0), x, 0, z, 0, false); n++;
      if (s > 0 && i % 2 === 0) { const mo = -2.9, mx = v ? c + mo : t + 9, mz = v ? t + 9 : c + mo; if (!IN26pleast(mx, mz, 2.5) || cross(mx, mz)) continue;
        const M = P23(); M.cyl(0.46, 0.012, 0x3a3a3e, 0, 0.112, 0); M.cyl(0.36, 0.014, 0x48484e, 0, 0.113, 0); for (let k = -1; k <= 1; k++) M.box(0.6, 0.016, 0.04, 0x2e2e32, 0, 0.114, k * 0.16); put26pleast(M, mx, 0, mz, 0, false); n++; } } }
  M26pleast.street = n;
}

// bare hillsides and back lawns: shrubs, rocks, grass tufts, wildflowers and a few trees, as instanced meshes
function scatter26pleast() {
  const S = { shrub: [], rock: [], tuft: [], flower: [], tree: [] }, rects = B26pleast.rects, R = rnd26pleast;
  const inRect = (x, z, p) => rects.some(r => x > r[0] - p && x < r[1] + p && z > r[2] - p && z < r[3] + p);
  for (let gx = 177; gx < 334; gx += 3.1) for (let gz = -198; gz < 198; gz += 3.1) {
    const x = gx + (R() - 0.5) * 2.6, z = gz + (R() - 0.5) * 2.6;
    if (!IN26pleast(x, z, 3) || onRoad(x, z, 12) || inRect(x, z, 1.5)) continue;
    const h = gy26pleast(x, z), hill = h > 0.5, r = R(), kind = hill ? (r < 0.035 ? 'tree' : r < 0.2 ? 'shrub' : r < 0.29 ? 'rock' : r < 0.5 ? 'flower' : r < 0.92 ? 'tuft' : null)
      : (r < 0.008 ? 'tree' : r < 0.05 ? 'shrub' : r < 0.065 ? 'rock' : r < 0.12 ? 'flower' : r < 0.3 ? 'tuft' : null);
    if (!kind) continue; const big = kind === 'tree' || kind === 'shrub' || kind === 'rock', pad = kind === 'tree' ? 2.2 : big ? 1.2 : 0.4;
    if (lotHit26pleast(x - pad, x + pad, z - pad, z + pad, big ? 4 : 2) || collHit26pleast(x - pad, x + pad, z - pad, z + pad, big ? 1.5 : 0.6) || kcHit26pleast(x - pad, x + pad, z - pad, z + pad) || doorBlocked24(x - pad, x + pad, z - pad, z + pad)) continue;
    S[kind].push([x, z, h, R(), R()]); if (kind === 'tree') CIRC.push({ x, z, r: 0.45 }); }
  const mat = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_RAMP }), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  const make = (geo, list, place, colorOf) => { if (!list.length) return null; const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((it, i) => { place(it, p, e, sc); m4.compose(p, q.setFromEuler(e), sc); im.setMatrixAt(i, m4); im.setColorAt(i, col.setHex(colorOf(it))); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = false; im.receiveShadow = true; im.userData.noMerge = true; im.userData.noOutline = true; im.userData.m26pleast = 'scatter'; world.add(im); count26pleast(im); M26pleast.scatter += list.length; return im; };
  const GREENS = [0x4a8a3a, 0x3f7a34, 0x5a9440, 0x6a9a3a, 0x356c30], FLW = [0xff7090, 0xffd040, 0xc0a8f0, 0xf4f0e8, 0xff9a40];
  make(new THREE.IcosahedronGeometry(1, 0), S.shrub, ([x, z, h, a, b], p, e, s) => { const k = 0.55 + a * 0.55; p.set(x, h + k * 0.45, z); e.set(0, b * 6.28, 0); s.set(k, k * (0.7 + b * 0.25), k * (0.9 + a * 0.2)); }, ([, , , a, b]) => GREENS[(a * 5 + b * 3 | 0) % 5]);
  make(new THREE.DodecahedronGeometry(1, 0), S.rock, ([x, z, h, a, b], p, e, s) => { const k = 0.25 + a * 0.45; p.set(x, h + k * 0.15, z); e.set(b * 0.6, b * 6.28, a * 0.4); s.set(k * 1.2, k * 0.6, k); }, ([, , , a]) => a < 0.5 ? 0x8a8780 : 0x9a968c);
  const tg = []; for (const [ox, oz, tl] of [[0, 0, 0], [0.09, 0.05, 0.3], [-0.07, 0.08, -0.35], [0.02, -0.09, 0.2]]) { const c = new THREE.ConeGeometry(0.05, 0.42, 4).toNonIndexed(); c.translate(0, 0.21, 0); c.rotateZ(tl); c.rotateX(tl * 0.6); c.translate(ox, 0, oz); tg.push(c); }
  const tuft = new THREE.BufferGeometry(), tp = [], tn = []; for (const c of tg) { tp.push(...c.attributes.position.array); tn.push(...c.attributes.normal.array); c.dispose(); } tuft.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tuft.setAttribute('normal', new THREE.Float32BufferAttribute(tn, 3));
  make(tuft, S.tuft, ([x, z, h, a, b], p, e, s) => { const k = 0.8 + a * 0.7; p.set(x, h - 0.02, z); e.set(0, b * 6.28, 0); s.set(k, k, k); }, ([, , , a]) => GREENS[(a * 5) | 0]);
  const fl = []; for (const it of S.flower) { const [x, z, h, a, b] = it, n = 3 + (a * 3 | 0), c = FLW[(b * 5) | 0]; for (let k = 0; k < n; k++) { const t = k * 2.4 + a * 6, rr = 0.15 + ((k * 0.37 + b) % 1) * 0.45; fl.push([x + Math.cos(t) * rr, z + Math.sin(t) * rr, gy26pleast(x + Math.cos(t) * rr, z + Math.sin(t) * rr), c]); } }
  make(new THREE.OctahedronGeometry(0.085, 0), fl, ([x, z, h], p, e, s) => { p.set(x, h + 0.2, z); e.set(0, 0, 0); s.set(1, 0.7, 1); }, it => it[3]);
  const trunk = new THREE.CylinderGeometry(0.16, 0.24, 2.2, 6); trunk.translate(0, 1.1, 0); const crown = new THREE.IcosahedronGeometry(1.45, 1); crown.translate(0, 3.25, 0);
  make(trunk, S.tree, ([x, z, h, a], p, e, s) => { const k = 0.85 + a * 0.45; p.set(x, h - 0.05, z); e.set(0, 0, 0); s.set(k, k, k); }, () => 0x6a4a2a);
  make(crown, S.tree, ([x, z, h, a, b], p, e, s) => { const k = 0.85 + a * 0.45; p.set(x, h - 0.05, z); e.set(0, b * 6.28, 0); s.set(k * (0.9 + b * 0.2), k, k); }, ([, , , a, b]) => [0x2f6a2a, 0x3a7a30, 0x2a5a26][(a * 2 + b | 0) % 3]);
  M26pleast.scatterBy = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, v.length]));
}

function build26pleast() {
  if (M26pleast.built) return; M26pleast.built = true;
  kc26pleast(); const D = danDoor26pleast(); M26pleast.dan = D ? [+D.x.toFixed(1), +D.z.toFixed(1)] : null;
  if (D) for (let k = 1; k <= 8; k++) KC26pleast.push([D.x + D.nx * k, D.z + D.nz * k, 4]); // her yard: sign, chair, cooler, mailbox go here later
  const step = (name, f) => { try { f(); } catch (e) { err26pleast(e); M26pleast.notes.push('fail ' + name); } };
  step('billboards', fixBillboards26pleast); step('pickets', fixPickets26pleast); step('props', fixProps26pleast); step('danmail', () => fixDanMail26pleast(D)); step('egg', fixEgg26pleast);
  step('flowpros', flowPros26pleast); step('bottie', bottie26pleast); step('hank', hank26pleast); step('seep', seep26pleast); step('deadends', deadEnds26pleast);
  step('walks', walks26pleast); step('street', streetBits26pleast); step('scatter', scatter26pleast);
  step('flush', flush26pleast);
}
const _bc26pleast = buildCollectibles; buildCollectibles = function () { const r = _bc26pleast.apply(this, arguments); try { build26pleast(); } catch (e) { err26pleast(e); } return r; };

// for the audit scripts: what stands in the way of a footprint
function why26pleast(x0, x1, z0, z1) { const r = [], f = v => v.toFixed(1);
  for (const L of T20.lots) if (x1 + 0.2 > L.x0 && x0 - 0.2 < L.x1 && z1 + 0.2 > L.z0 && z0 - 0.2 < L.z1) r.push('lot ' + [L.x0, L.x1, L.z0, L.z1].map(f));
  for (const c of COLL) if (x1 + 0.3 > c.x0 && x0 - 0.3 < c.x1 && z1 + 0.3 > c.z0 && z0 - 0.3 < c.z1) r.push('coll ' + [c.x0, c.x1, c.z0, c.z1].map(f));
  for (const c of CIRC) if (Math.hypot(Math.max(0, x0 - c.x, c.x - x1), Math.max(0, z0 - c.z, c.z - z1)) < c.r + 0.3) r.push('circ ' + [c.x, c.z, c.r].map(f));
  if (doorBlocked24(x0, x1, z0, z1)) r.push('door'); if (walkband26pleast(x0, z0) || walkband26pleast(x1, z1)) r.push('walk');
  for (const [x, z, rr] of KC26pleast) if (Math.hypot(Math.max(0, x0 - x, x - x1), Math.max(0, z0 - z, z - z1)) < rr) r.push('kc ' + [x, z, rr].map(f));
  return r.join(' | '); }
window.__oj26pleast = { M26pleast, KC26pleast, A26pleast, why: why26pleast, gy: gy26pleast, free: free26pleast };
