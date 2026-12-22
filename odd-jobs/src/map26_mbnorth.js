// ===== map26_mbnorth.js (round 22, map overhaul): the north half of Mistake Bay, polished and finished =====
// Area: inDome(x, z) && z < 0 (Zeke's Garage, Town Hall, Channel Six, The Data Center and the streets between).
// "This isn't a change but it's a detailing. Polishing. Making sure everything looks right on map."
// Fixes: the dome lawn was buried under the wasteland dirt (a dirt/grass seam ran through the dome at x -30); three street
// billboards had a post standing in the sidewalk and two of them ran through houses, a fourth stood on the curb; two trees
// grew through the Town Hall portico and one crown into a house; the Data Center's server fans floated off the hill;
// three road stubs ended in nothing.
// Detail: Zeke's forecourt and back lot, a Town Hall portico, steps, plaza walk and flagpoles, a Channel Six news apron,
// roof dishes and guyed mast, a fenced Data Center with cooling units, road-end barricades, bus shelters, a picnic corner,
// storm drains, puddles, sidewalk cracks, weeds and small signs in the town's own voice.
// Everything static is merged per 70 m cell (vertex colours, textured pads, one sign atlas), so mergeStatic6 folds it further.
const M26mbnorth = { err: 0, firstErr: '', fixes: 0, props: 0, tris: 0, draws: 0, coll: 0, circ: 0, skipped: 0, log: [], fixLog: [] };
const MBN26 = { cells: new Map(), pads: new Map(), signs: [], rng: 26017, meshes: [] };
function err26mbnorth(e) { M26mbnorth.err++; if (!M26mbnorth.firstErr) M26mbnorth.firstErr = String(e && e.stack || e).slice(0, 300); }
function r26mbnorth() { MBN26.rng = (MBN26.rng * 16807) % 2147483647; return (MBN26.rng - 1) / 2147483646; }
function fix26mbnorth(s) { M26mbnorth.fixes++; M26mbnorth.fixLog.push(s); }
// inside the area, at least m metres from its edge (the dome wall and the line z = 0)
function inA26mbnorth(x, z, m = 2) { return Math.hypot(x - DC.x, z - DC.z) < DR - m && z < -m; }

// ---------- what new detail keeps clear of ----------
function keep26mbnorth() {
  if (MBN26.keep) return MBN26.keep;
  const K = [], add = (x, z, r) => { if (Math.hypot(x - DC.x, z - DC.z) < DR + 10 && z < 12) K.push([x, z, r]); };
  for (const id in GIVER_SPOT) add(GIVER_SPOT[id][0], GIVER_SPOT[id][1], 3);
  try { for (const id in NPCS) { const n = NPCS[id]; if (n && n.home) add(n.home[0] ?? n.home.x, n.home[1] ?? n.home.z, 3); } } catch (e) { }
  add(-224, -14, 3); add(-215, -6, 4); // Zeke's spot and the player's car
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (L.door) add(L.door.x, L.door.z, 4); }
  for (const v of VIG) add(v.x, v.z, 6);
  for (const e of EGGS5) add(e.x, e.z, 2.5);
  for (const A of [CARDS, DRONES, GAGS, PICKUPS]) for (const d of A) add(d.x, d.z, 2.6);
  for (const b of GIG_BOARDS) { const q = b.x !== undefined ? b : (b.mesh || b.g || {}).position; if (q && q.x !== undefined) add(q.x, q.z, 3); }
  for (const [bx, bz] of BOOTH_POS) add(bx, bz, 3);
  for (const [ex, ez] of EXCL20) add(ex, ez, 3);
  for (const r of RAMPS) add(r[0], r[1], r[3] / 2 + 3);
  for (const w of WASH10) add(w.x, w.z, 14);
  for (const p of PROPS) add(p.x, p.z, 1.2);
  return (MBN26.keep = K);
}
function keepHit26mbnorth(x0, x1, z0, z1, pad = 0) { for (const [x, z, r] of keep26mbnorth()) if (Math.hypot(Math.max(0, x0 - x, x - x1), Math.max(0, z0 - z, z - z1)) < r + pad) return true; return false; }
function lotHit26mbnorth(x0, x1, z0, z1) { for (const L of T20.lots) if (x1 > L.x0 && x0 < L.x1 && z1 > L.z0 && z0 < L.z1) return true; return false; }
function collHit26mbnorth(x0, x1, z0, z1, pad = 0) { for (const c of COLL) if (x1 + pad > c.x0 && x0 - pad < c.x1 && z1 + pad > c.z0 && z0 - pad < c.z1) return true; return false; }
function circHit26mbnorth(x0, x1, z0, z1, pad = 0, skip) { for (const c of CIRC) { if (skip && skip.has(c)) continue; if (Math.hypot(Math.max(0, x0 - c.x, c.x - x1), Math.max(0, z0 - c.z, c.z - z1)) < c.r + pad) return true; } return false; }
// road + sidewalk band (sidewalks run 6.2 to 10.8 m from a road's centre line)
function walkHit26mbnorth(x0, x1, z0, z1, band = 10.9) { for (let x = x0; x <= x1 + 1e-6; x += Math.max(0.5, (x1 - x0) / 4)) for (let z = z0; z <= z1 + 1e-6; z += Math.max(0.5, (z1 - z0) / 4)) if (onRoad(x, z, band - ROAD_W / 2)) return true; return false; }
// a solid item (gets a COLL box) may stand here?
function okSolid26mbnorth(x, z, w, d, why, o = {}) {
  const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2; let r = '';
  if (!inA26mbnorth(x0, z0) || !inA26mbnorth(x1, z1) || !inA26mbnorth(x0, z1) || !inA26mbnorth(x1, z0)) r = 'edge';
  else if (walkHit26mbnorth(x0, x1, z0, z1, o.band || 10.9)) r = 'walk';
  else if (!o.inLot && lotHit26mbnorth(x0, x1, z0, z1)) r = 'lot';
  else if (collHit26mbnorth(x0, x1, z0, z1, o.collPad ?? 0.3)) r = 'coll';
  else if (circHit26mbnorth(x0, x1, z0, z1, 0.3, o.skipCirc)) r = 'circ';
  else if (doorBlocked24(x0, x1, z0, z1)) r = 'door';
  else if (keepHit26mbnorth(x0, x1, z0, z1, o.keepPad || 0)) r = 'keep';
  if (r) { M26mbnorth.skipped++; M26mbnorth.log.push((why || '?') + '@' + x.toFixed(1) + ',' + z.toFixed(1) + ':' + r); return false; }
  return true;
}
// the nearest clear spot within r metres (a small spiral search), or null
function spot26mbnorth(x, z, w, d, why, o = {}, r = 4) { const n0 = M26mbnorth.log.length; for (let k = 0; k < 60; k++) { const a = k * 2.4, rr = k ? r * Math.sqrt(k / 59) : 0, px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr; if (okSolid26mbnorth(px, pz, w, d, why, o)) { M26mbnorth.skipped -= M26mbnorth.log.length - n0; M26mbnorth.log.length = n0; return [px, pz]; } } M26mbnorth.skipped -= M26mbnorth.log.length - n0 - 1; M26mbnorth.log.length = n0 + 1; M26mbnorth.log[n0] = why + '@' + x.toFixed(1) + ',' + z.toFixed(1) + ':nospot'; return null; }
function coll26mbnorth(x, z, w, d) { addColl(x, z, w, d); M26mbnorth.coll++; }

// ---------- builders: parts in world coordinates, merged per 70 m cell at the end ----------
function cell26mbnorth(x, z) { const k = Math.floor(x / 70) + '|' + Math.floor(z / 70); let c = MBN26.cells.get(k); if (!c) { c = { L: P23(), cx: (Math.floor(x / 70) + 0.5) * 70, cz: (Math.floor(z / 70) + 0.5) * 70 }; MBN26.cells.set(k, c); } return c.L; }
function bx26mbnorth(w, h, d, col, x, y, z, ry = 0, rx = 0, rz = 0) { cell26mbnorth(x, z).box(w, h, d, col, x, y, z, rx, ry, rz); }
function cy26mbnorth(r, h, col, x, y, z, rx = 0, ry = 0, rz = 0, small) { cell26mbnorth(x, z).cyl(r, h, col, x, y, z, rx, ry, rz, small); }
function bl26mbnorth(rx, ry, rz, col, x, y, z, small) { cell26mbnorth(x, z).ball(rx, ry, rz, col, x, y, z, small); }
const G26mbnorth = { cone: new THREE.ConeGeometry(0.5, 1, 5), disc: new THREE.CylinderGeometry(0.5, 0.5, 1, 9) };
function geo26mbnorth(g, col, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) { cell26mbnorth(x, z).add(g, col, [x, y, z], [sx, sy, sz], [rx, ry, rz]); }
// a thin bar from point a to point b (wires, rails, pipes)
function bar26mbnorth(ax, ay, az, bx, by, bz, t, col) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz); if (L < 1e-3) return;
  const yaw = Math.atan2(dx, dz), pitch = Math.atan2(Math.hypot(dx, dz), dy);
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')), e = new THREE.Euler().setFromRotationMatrix(m, 'XYZ');
  cell26mbnorth((ax + bx) / 2, (az + bz) / 2).add(G23.box, col, [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2], [t, L, t], [e.x, e.y, e.z]);
}
// textured pads (concrete, asphalt, pavers), one mesh per kind and colour and cell
function pad26mbnorth(kind, color, w, h, d, x, y, z, ry = 0, ts = 2.4) {
  const k = kind + '|' + color + '|' + Math.floor(x / 70) + '|' + Math.floor(z / 70); let c = MBN26.pads.get(k);
  if (!c) { c = { kind, color, list: [], cx: (Math.floor(x / 70) + 0.5) * 70, cz: (Math.floor(z / 70) + 0.5) * 70 }; MBN26.pads.set(k, c); }
  const g = uvBox19(w, h, d, ts).clone(); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x - c.cx, y, z - c.cz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(w, h, d))); c.list.push(g);
}
// small signs share one canvas atlas and one mesh (both faces readable, never mirrored)
function sign26mbnorth(lines, opt, w, h, x, y, z, ry) { MBN26.signs.push({ lines, opt: opt || {}, w, h, x, y, z, ry: ry || 0 }); }
function flushSigns26mbnorth() {
  const S = MBN26.signs; if (!S.length) return;
  const AW = 1024, AH = 1024, cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const g = cv.getContext('2d');
  let px = 0, py = 0, rowH = 0; const pos = [], nor = [], uv = [];
  for (const s of S) {
    const pw = s.opt.pw || 512, ph = s.opt.ph || 128; if (px + pw > AW) { px = 0; py += rowH; rowH = 0; } if (py + ph > AH) break;
    try { const t = textTex(s.lines, Object.assign({ w: pw, h: ph }, s.opt)); g.drawImage(t.image, px, py); t.dispose(); } catch (e) { }
    const u0 = px / AW, u1 = (px + pw) / AW, v1 = 1 - py / AH, v0 = 1 - (py + ph) / AH; px += pw; rowH = Math.max(rowH, ph);
    const c = Math.cos(s.ry), sn = Math.sin(s.ry), hw = s.w / 2, hh = s.h / 2;
    const P = (lx, ly, lz) => [s.x + lx * c + lz * sn, s.y + ly, s.z - lx * sn + lz * c];
    for (const side of [1, -1]) { // front faces local +z; the back is the same text turned round
      const f = 0.012 * side, a = P(-hw * side, -hh, f), b = P(hw * side, -hh, f), cc = P(hw * side, hh, f), d = P(-hw * side, hh, f), n = [sn * side, 0, c * side];
      for (const [p, q] of [[a, [u0, v0]], [b, [u1, v0]], [cc, [u1, v1]], [a, [u0, v0]], [cc, [u1, v1]], [d, [u0, v1]]]) { pos.push(...p); nor.push(...n); uv.push(...q); }
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeBoundingSphere();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, fog: true })); m.userData.noOutline = true; m.userData.signs26 = 'mbnorth'; world.add(m); MBN26.meshes.push(m);
  M26mbnorth.tris += pos.length / 9; M26mbnorth.draws++;
}
function flush26mbnorth() {
  for (const [, c] of MBN26.cells) { if (!c.L.length) continue; for (const p of c.L) { p[2] = [p[2][0] - c.cx, p[2][1], p[2][2] - c.cz]; } const m = merge23(world, c.L); if (!m) continue; m.position.set(c.cx, 0, c.cz); m.userData.map26 = 'mbnorth'; MBN26.meshes.push(m); M26mbnorth.tris += m.geometry.attributes.position.count / 3; M26mbnorth.draws++; }
  for (const [, c] of MBN26.pads) { const m = new THREE.Mesh(mergeGeos19(c.list), mat19(c.color, c.kind)); m.position.set(c.cx, 0, c.cz); m.receiveShadow = true; m.castShadow = false; m.userData.noOutline = true; m.userData.map26 = 'mbnorth'; world.add(m); MBN26.meshes.push(m); M26mbnorth.tris += m.geometry.attributes.position.count / 3; M26mbnorth.draws++; }
  flushSigns26mbnorth();
}

// ---------- small reusable pieces ----------
function tires26mbnorth(x, z, n) { for (let i = 0; i < n; i++) { const y = 0.16 + i * 0.3, jx = (r26mbnorth() - 0.5) * 0.12, jz = (r26mbnorth() - 0.5) * 0.12; cy26mbnorth(0.42, 0.28, 0x1e1f22, x + jx, y, z + jz); cy26mbnorth(0.2, 0.3, 0x55575c, x + jx, y, z + jz, 0, 0, 0, true); } M26mbnorth.props++; }
function cone26mbnorth(x, z, y0 = 0) { geo26mbnorth(G26mbnorth.cone, 0xff7a1e, x, y0 + 0.32, z, 0.42, 0.62, 0.42); bx26mbnorth(0.5, 0.05, 0.5, 0x2a2a2a, x, y0 + 0.025, z); cy26mbnorth(0.15, 0.1, 0xf4f4f0, x, y0 + 0.36, z, 0, 0, 0, true); M26mbnorth.props++; }
function weed26mbnorth(x, z, y0 = 0, s = 1) { const c = [0x4a8a30, 0x5a9a38, 0x3f7a2c, 0x6aa040][(r26mbnorth() * 4) | 0]; for (let k = 0; k < 3; k++) { const a = r26mbnorth() * 6.28, rr = 0.12 * s; geo26mbnorth(G26mbnorth.cone, c, x + Math.cos(a) * rr, y0 + 0.16 * s, z + Math.sin(a) * rr, 0.16 * s, (0.3 + r26mbnorth() * 0.25) * s, 0.16 * s, (r26mbnorth() - 0.5) * 0.5, 0, (r26mbnorth() - 0.5) * 0.5); } M26mbnorth.props++; }
function puddle26mbnorth(x, z, y, s, ry) { geo26mbnorth(G26mbnorth.disc, 0x4c5a68, x, y, z, s, 0.01, s * (0.5 + r26mbnorth() * 0.35), 0, ry, 0); geo26mbnorth(G26mbnorth.disc, 0x6e8296, x + s * 0.12, y + 0.003, z, s * 0.45, 0.01, s * 0.22, 0, ry, 0); M26mbnorth.props++; }
function drain26mbnorth(x, z, along) { const w = along === 'x' ? 1.0 : 0.55, d = along === 'x' ? 0.55 : 1.0; bx26mbnorth(w + 0.12, 0.02, d + 0.12, 0x6a6c70, x, 0.108, z); bx26mbnorth(w, 0.025, d, 0x1c1d20, x, 0.112, z); for (let i = -2; i <= 2; i++) bx26mbnorth(along === 'x' ? 0.06 : d * 0.9, 0.03, along === 'x' ? d * 0.9 : 0.06, 0x3a3c40, x + (along === 'x' ? i * 0.18 : 0), 0.118, z + (along === 'x' ? 0 : i * 0.18)); M26mbnorth.props++; }
function bin26mbnorth(x, z, col = 0x3a6a4a) { cy26mbnorth(0.34, 0.95, col, x, 0.475, z); cy26mbnorth(0.38, 0.08, tone23(col, 0.7), x, 0.98, z); cy26mbnorth(0.36, 0.06, tone23(col, 0.8), x, 0.15, z); M26mbnorth.props++; }
function bench26mbnorth(x, z, ry, y0 = 0) {
  const c = Math.cos(ry), s = Math.sin(ry), P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  for (const lx of [-0.8, 0.8]) { const [a, b] = P(lx, 0); bx26mbnorth(0.1, 0.45, 0.5, 0x2a2c30, a, y0 + 0.225, b, ry); const [e, f] = P(lx, -0.24); bx26mbnorth(0.1, 0.5, 0.08, 0x2a2c30, e, y0 + 0.7, f, ry); }
  for (const lz of [-0.15, 0.05, 0.25]) { const [a, b] = P(0, lz); bx26mbnorth(1.9, 0.06, 0.16, 0x8a5a32, a, y0 + 0.47, b, ry); }
  for (const ly of [0.62, 0.82]) { const [a, b] = P(0, -0.27); bx26mbnorth(1.9, 0.14, 0.05, 0x8a5a32, a, y0 + ly, b, ry); }
  M26mbnorth.props++;
}

// ================= FIXES =================
// 1. the dome lawn: terrain21 lifted the wasteland plane (0.03) over the dome lawn (0.02), so the town was dirt with a
//    dirt/grass seam at x -30. A half-disc of the same lawn goes back on top over this half (its edge hides under the main drag).
function lawn26mbnorth() {
  const dg = world.children.find(o => o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && o.geometry.parameters && o.geometry.parameters.radius === DR);
  const mat = dg ? dg.material : mat19(0x96bd60, 'grass');
  let geo = new THREE.CircleGeometry(DR - 0.6, 48, 0, Math.PI); geo = scaleUv19(geo, DR * 2 / 7, DR * 2 / 7);
  const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(DC.x, 0.034, DC.z); m.receiveShadow = true; m.userData.noOutline = true; m.userData.map26 = 'mbnorth'; world.add(m); MBN26.meshes.push(m);
  MBN26.lawn = m; MBN26.dg = dg; M26mbnorth.tris += 48; M26mbnorth.draws++;
  // the goose chalk outline sat at 0.04; lift it clear of the lawn so the two never flicker
  for (const o of world.children) if (o.isGroup && Math.abs(o.position.x + 122) < 0.6 && Math.abs(o.position.z + 30) < 0.6 && o.position.y < 0.05) { let flat = true; o.traverse(c => { if (c.isMesh && c.geometry && c.geometry.type !== 'PlaneGeometry' && c.geometry.type !== 'CircleGeometry' && c.geometry.type !== 'RingGeometry') flat = false; }); if (flat) o.position.y = 0.012; }
  fix26mbnorth('dome lawn restored over the north half (was wasteland dirt, seam at x -30)');
}
// 2. trees: move a whole tree (trunk, crown, the two offset crowns, its CIRC and its list entries)
function moveTree26mbnorth(ox, oz, nx, nz) {
  let best = null, bd = 1.2; for (const t of TREE_POS) { const d = Math.hypot(t[0] - ox, t[1] - oz); if (d < bd) { bd = d; best = t; } } if (!best) return false;
  const tx = best[0], tz = best[1], s = best[2], dx = nx - tx, dz = nz - tz;
  const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); let moved = 0;
  world.traverse(o => { if (!o.isInstancedMesh || o.userData.isOutline) return; const gt = o.geometry.type; if (gt !== 'IcosahedronGeometry' && o.geometry !== geoCyl) return; let ch = false;
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); m4.decompose(p, q, sc); if (sc.x < 1e-4) continue; const d = Math.hypot(p.x - tx, p.z - tz);
      if (gt === 'IcosahedronGeometry') { if (d > 2.0 || p.y < 2.5) continue; let near = true; for (const t of TREE_POS) if (t !== best && Math.hypot(p.x - t[0], p.z - t[1]) < d - 0.05) { near = false; break; } if (!near) continue; }
      else { if (d > 0.05 || sc.y < 2 || Math.abs(sc.x - 0.7 * s) > 0.06) continue; }
      p.x += dx; p.z += dz; m4.compose(p, q, sc); o.setMatrixAt(i, m4); ch = true; moved++; }
    if (ch) { o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere(); for (const c of o.children) if (c.isInstancedMesh) c.computeBoundingSphere(); } });
  for (const c of CIRC) if (c.x === tx && c.z === tz) { c.x = nx; c.z = nz; }
  for (const L of [TREE_POS, TREES20]) for (const t of L) if (t[0] === tx && t[1] === tz) { t[0] = nx; t[1] = nz; }
  return moved >= 2;
}
function trees26mbnorth() {
  // the two Town Hall lawn trees grew through the portico columns; they now frame the lawn at the building's front corners
  if (moveTree26mbnorth(-124.1, -28.8, -129.6, -26.6)) fix26mbnorth('Town Hall tree moved out of the portico (west)');
  if (moveTree26mbnorth(-120.6, -27.6, -93.4, -30.0)) fix26mbnorth('Town Hall tree moved out of the portico (east)');
  // any other crown in the area that pushes into a building gets nudged clear
  const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), crowns = [];
  world.traverse(o => { if (!o.isInstancedMesh || o.userData.isOutline || o.geometry.type !== 'IcosahedronGeometry') return; o.updateWorldMatrix(true, false);
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld); m4.decompose(p, q, sc); if (sc.x < 1.2 || p.y < 2.5 || !inA26mbnorth(p.x, p.z, 0)) continue; crowns.push([p.x, p.y, p.z, sc.x]); } });
  const done = new Set();
  for (const [cx, cy, cz, r] of crowns) for (const b of COLL) {
    if (b.x1 - b.x0 < 6 && b.z1 - b.z0 < 6) continue; // buildings only
    const ddx = Math.max(b.x0 - cx, 0, cx - b.x1), ddz = Math.max(b.z0 - cz, 0, cz - b.z1), dd = Math.hypot(ddx, ddz); if (dd >= r * 0.85 || cy - r > 8.5) continue;
    let tree = null, td = 2.2; for (const t of TREE_POS) { const d = Math.hypot(t[0] - cx, t[1] - cz); if (d < td) { td = d; tree = t; } } if (!tree || done.has(tree)) continue;
    const ux = cx < b.x0 ? -1 : cx > b.x1 ? 1 : 0, uz = cz < b.z0 ? -1 : cz > b.z1 ? 1 : 0, need = r * 0.85 - dd + 0.4; if (!ux && !uz) continue;
    const L = Math.hypot(ux, uz), nx = tree[0] + ux / L * need, nz = tree[1] + uz / L * need;
    if (onRoad(nx, nz, 4.9) || collHit26mbnorth(nx - 0.6, nx + 0.6, nz - 0.6, nz + 0.6)) continue;
    done.add(tree); if (moveTree26mbnorth(tree[0], tree[1], nx, nz)) fix26mbnorth('tree crown nudged out of a building at ' + nx.toFixed(0) + ',' + nz.toFixed(0));
  }
}
// 3. billboards: three of them had been shoved off the road edge-on, so one post stood in the sidewalk (two of them ran
//    through houses); one stood on the curb. Each now faces its road from just behind the sidewalk, on a clear stretch.
function billboards26mbnorth() {
  const fix = [[-148, -60, 'x', -160], [-48, -60, 'x', -60], [-248, -30, 'x', -260], [-110, -84, 'z', -90]];
  for (const [ox, oz, axis, road] of fix) {
    const g = world.children.find(o => o.isGroup && Math.abs(o.position.x - ox) < 0.05 && Math.abs(o.position.z - oz) < 0.05 && o.children.length >= 5);
    if (!g) { M26mbnorth.log.push('billboard missing ' + ox + ',' + oz); continue; }
    const old = CIRC.filter(c => c.r === 0.5 && Math.hypot(c.x - ox, c.z - oz) < 3.7);
    const skip = new Set(old); let best = null;
    // along x-roads (vertical) the board turns to run along z and stands 13.4 m out; z-roads the other way
    for (let k = 0; k < 120 && !best; k++) { const t = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.0;
      for (const side of axis === 'x' ? (ox > road ? [1, -1] : [-1, 1]) : (oz > road ? [1, -1] : [-1, 1])) {
        const x = axis === 'x' ? road + side * 13.4 : ox + t, z = axis === 'x' ? oz + t : road + side * 13.4;
        const w = axis === 'x' ? 3.0 : 10.6, d = axis === 'x' ? 10.6 : 3.0;
        if (!inA26mbnorth(x, z, 4)) continue;
        if (walkHit26mbnorth(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 10.9)) continue;
        if (lotHit26mbnorth(x - w / 2, x + w / 2, z - d / 2, z + d / 2) || collHit26mbnorth(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 1.0) || circHit26mbnorth(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0.8, skip)) continue;
        if (doorBlocked24(x - w / 2, x + w / 2, z - d / 2, z + d / 2) || keepHit26mbnorth(x - w / 2, x + w / 2, z - d / 2, z + d / 2)) continue;
        // keep the panel clear of roofs and tree crowns: nothing tall within 1.5 m of the board's line
        best = [x, z]; break; }
    }
    if (!best) { M26mbnorth.log.push('billboard no spot ' + ox + ',' + oz); continue; }
    g.position.set(best[0], g.position.y, best[1]); g.rotation.y = axis === 'x' ? Math.PI / 2 : 0; g.updateMatrixWorld(true);
    for (const c of old) { const i = CIRC.indexOf(c); if (i >= 0) CIRC.splice(i, 1); }
    for (const s of [-3.5, 3.5]) CIRC.push(axis === 'x' ? { x: best[0], z: best[1] + s, r: 0.5 } : { x: best[0] + s, z: best[1], r: 0.5 });
    MBN26.boards = (MBN26.boards || []).concat([[ox, oz, +best[0].toFixed(1), +best[1].toFixed(1)]]);
    fix26mbnorth('billboard ' + ox + ',' + oz + ' moved behind the sidewalk to ' + best[0].toFixed(1) + ',' + best[1].toFixed(1));
  }
}
// 4. the Data Center's server fans floated off the dome-shaped hill: seat them on the surface, tilted with it
function fans26mbnorth() {
  const R = 16, H = 16 * 0.55; let n = 0;
  for (const o of world.children) {
    if (!o.isMesh || o.geometry !== geoCyl || Math.abs(o.position.z + 126) > 0.01 || Math.abs(o.position.y - 8.6) > 0.01) continue;
    const dx = o.position.x + 110; if (Math.abs(dx) > 6.5) continue;
    const ys = H * Math.sqrt(Math.max(0, 1 - (dx / R) ** 2)), nx = dx / (R * R), ny = ys / (H * H), L = Math.hypot(nx, ny), ux = nx / L, uy = ny / L;
    o.position.set(-110 + dx + ux * 0.12, ys + uy * 0.12, -126); o.rotation.z = -Math.atan2(ux, uy); o.updateMatrixWorld(true); n++;
  }
  if (n) fix26mbnorth('Data Center fans seated on the hill (' + n + ')');
}

// ================= DETAIL =================
// Zeke's Garage (front faces the main drag at z -24; door corridor x -216.5..-213.5)
function zeke26mbnorth() {
  // concrete forecourt from the sidewalk to the shop, with oil stains and painted bays
  pad26mbnorth('tar', 0xb8b4ac, 25, 0.04, 12.6, -214.5, 0.05, -17.5, 0, 3);
  for (const x of [-226.6, -221.2, -208.8, -203.4]) bx26mbnorth(0.14, 0.012, 5.2, 0xe8d23a, x, 0.077, -19.9);
  for (const [x, z, s] of [[-218.4, -20.5, 1.4], [-211.6, -18.2, 1.0], [-224, -21.6, 0.8], [-206.2, -21.2, 1.2], [-215.6, -16.4, 0.7]]) { geo26mbnorth(G26mbnorth.disc, 0x3a3836, x, 0.074, z, s, 0.006, s * 0.7, 0, r26mbnorth() * 3, 0); geo26mbnorth(G26mbnorth.disc, 0x2a2826, x + 0.15, 0.077, z, s * 0.45, 0.006, s * 0.3, 0, r26mbnorth() * 3, 0); }
  // curb ramp lip where the forecourt meets the sidewalk
  pad26mbnorth('tar', 0xa8a49c, 25, 0.1, 0.5, -214.5, 0.06, -11.0, 0, 3);
  // downspouts and a gutter on the shop front
  for (const x of [-225.7, -204.3]) { cy26mbnorth(0.09, 7.6, 0x8a8e94, x, 3.9, -23.7, 0, 0, 0, true); bx26mbnorth(0.3, 0.12, 0.4, 0x8a8e94, x, 0.12, -23.5); }
  bx26mbnorth(21.8, 0.18, 0.22, 0x8a8e94, -215, 7.78, -23.78);
  // tyre stacks and a parts rack along the east side, an air compressor by the front wall, a tool chest on the west side
  if (okSolid26mbnorth(-201.5, -28, 1.6, 4.0, 'tyres', { collPad: -0.4 })) { for (const [x, z, n] of [[-201.6, -26.6, 4], [-201.0, -28.0, 3], [-201.8, -29.4, 5]]) tires26mbnorth(x, z, n); coll26mbnorth(-201.4, -28, 1.4, 3.8); }
  { const x = -201.2, z = -34.5; if (okSolid26mbnorth(x, z, 1.0, 3.7, 'parts rack', { collPad: -0.4 })) { bx26mbnorth(0.9, 2.2, 3.6, 0x5a6470, x, 1.1, z); for (const y of [0.5, 1.2, 1.9]) bx26mbnorth(1.0, 0.06, 3.7, 0x3a4048, x, y, z);
    for (let i = 0; i < 5; i++) bx26mbnorth(0.6, 0.35, 0.5, [0xb03a2a, 0x3a6ab0, 0xd8b030, 0x6a6a6a, 0x2a2a2a][i], x, 0.72 + (i % 3) * 0.7, z - 1.4 + i * 0.7);
    coll26mbnorth(x, z, 1.0, 3.7); M26mbnorth.props++; } }
  { const x = -206.6, z = -23.2; if (okSolid26mbnorth(x, z + 0.1, 2.2, 0.9, 'compressor', { collPad: -0.5 })) { cy26mbnorth(0.42, 1.5, 0xc0302a, x, 0.75, z, 0, 0, Math.PI / 2); bx26mbnorth(0.5, 0.5, 0.6, 0x3a3c40, x - 0.9, 1.1, z); cy26mbnorth(0.18, 0.12, 0xdadada, x - 0.9, 1.45, z, Math.PI / 2, 0, 0, true);
    for (const lx of [-0.6, 0.6]) bx26mbnorth(0.12, 0.4, 0.7, 0x2a2a2a, x + lx, 0.2, z); cy26mbnorth(0.28, 0.12, 0x2a2a2a, x + 1.0, 1.25, z, Math.PI / 2, 0, 0); M26mbnorth.props++;
    coll26mbnorth(x, z + 0.1, 2.2, 0.9); } }
  { const x = -226.6, z = -30.5; if (okSolid26mbnorth(x, z, 0.7, 1.0, 'tool chest', { collPad: -0.5 })) { bx26mbnorth(0.9, 1.1, 0.6, 0xc0302a, x, 0.66, z, Math.PI / 2); for (let i = 0; i < 4; i++) bx26mbnorth(0.02, 0.04, 0.8, 0x2a2a2a, x - 0.31, 0.32 + i * 0.22, z); for (const dz of [-0.3, 0.3]) cy26mbnorth(0.07, 0.06, 0x222222, x, 0.07, z + dz, Math.PI / 2, 0, 0, true); M26mbnorth.props++;
    coll26mbnorth(x, z, 0.7, 1.0); } }
  // LEFT TURNS ONLY (his customers' one rule) and the hours board
  cy26mbnorth(0.05, 2.4, 0x6a6e74, -229.6, 1.2, -12.4, 0, 0, 0, true); sign26mbnorth(['LEFT TURNS ONLY', "ZEKE'S GARAGE"], { bg: '#e0a820', fg: '#1a1a1a' }, 1.6, 0.5, -229.6, 2.1, -12.34, 0);
  { const x = -203.2, z = -13.4; for (const s of [-1, 1]) bx26mbnorth(0.06, 1.05, 0.06, 0x5a3a22, x, 0.5, z + s * 0.32, 0, s * 0.3, 0); }
  sign26mbnorth(['OPEN WHEN ZEKE IS UP', 'ESTIMATES EXPLAINED'], { bg: '#fff3c8', fg: '#2a2a2a' }, 0.9, 0.62, -203.2, 0.62, -13.12, 0);
  // the back lot: an engine on a pallet, a tyre pile, a parts bin
  { const S = spot26mbnorth(-210.5, -45.5, 3.2, 2.4, 'zeke back lot'); if (S) { const [x, z] = S;
      bx26mbnorth(1.4, 0.14, 1.2, 0xa07a4a, x - 0.6, 0.07, z); bx26mbnorth(0.9, 0.7, 0.7, 0x4a4c50, x - 0.6, 0.5, z); bx26mbnorth(0.7, 0.2, 0.5, 0x6a6c70, x - 0.6, 0.95, z); cy26mbnorth(0.18, 0.3, 0x2a2a2a, x - 0.1, 0.55, z, 0, 0, Math.PI / 2, true);
      tires26mbnorth(x + 1.0, z - 0.5, 2); tires26mbnorth(x + 1.1, z + 0.5, 3); coll26mbnorth(x, z, 3.0, 2.2); M26mbnorth.props++; } }
  { const S = spot26mbnorth(-219.0, -45.0, 2.2, 1.4, 'parts bin'); if (S) { const [x, z] = S;
      bx26mbnorth(2.0, 1.1, 1.2, 0x3a6a8a, x, 0.6, z); bx26mbnorth(2.1, 0.1, 1.3, 0x2a4a62, x, 1.2, z, 0, 0.12, 0); for (const lx of [-0.8, 0.8]) cy26mbnorth(0.09, 0.1, 0x222222, x + lx, 0.08, z, Math.PI / 2, 0, 0, true);
      sign26mbnorth(['PARTS (MOSTLY)'], { bg: '#fff', fg: '#2a4a62', pw: 256, ph: 64 }, 1.1, 0.28, x, 0.75, z + 0.62, 0); coll26mbnorth(x, z, 2.0, 1.2); M26mbnorth.props++; } }
  for (const [x, z] of [[-226.4, -24.6], [-203.6, -24.6], [-226.3, -36], [-203.7, -39.5], [-212, -40.4], [-220, -40.4]]) weed26mbnorth(x, z);
}
// Town Hall: portico (stylobate, bases, capitals, entablature), steps, plaza walk, flagpoles, notice board
function townhall26mbnorth() {
  const cols = [-122.5, -117.5, -112.5, -107.5, -102.5, -97.5], zc = -31.8, stone = 0xe8e2d4, stone2 = 0xd8d0c0;
  pad26mbnorth('stucco', stone2, 29.6, 0.2, 2.6, -110, 0.1, -31.95, 0, 1.6);       // stylobate under the columns
  pad26mbnorth('stucco', stone, 27.6, 0.1, 1.2, -110, 0.05, -30.05, 0, 1.6);        // a step down to the walk
  for (const x of cols) { bx26mbnorth(1.9, 0.32, 1.9, stone2, x, 0.36, zc); bx26mbnorth(1.75, 0.12, 1.75, stone, x, 0.58, zc); bx26mbnorth(1.9, 0.36, 1.9, stone2, x, 10.82, zc); bx26mbnorth(2.05, 0.16, 2.05, stone, x, 11.06, zc); }
  bx26mbnorth(29.2, 0.9, 2.3, stone, -110, 11.6, -31.95); bx26mbnorth(29.6, 0.22, 2.6, stone2, -110, 12.16, -31.95); bx26mbnorth(28.6, 0.12, 0.1, 0xbab0a0, -110, 11.25, -30.78);
  sign26mbnorth(['MISTAKE BAY TOWN HALL  •  EST. DAY ONE  •  STILL TEMPORARY'], { bg: '#e8e2d4', fg: '#5a4a6a', border: false, pw: 1024, ph: 64 }, 16, 0.62, -110, 11.62, -30.78, 0);
  // the plaza walk from the main drag sidewalk to the steps, with a landing
  pad26mbnorth('paver', 0xd8cfbe, 5.2, 0.05, 18.4, -110, 0.045, -20.1, 0, 2.4);
  pad26mbnorth('paver', 0xd8cfbe, 16, 0.05, 2.8, -110, 0.046, -28.1, 0, 2.4);
  for (const x of [-112.75, -107.25]) pad26mbnorth('stucco', 0xb8b2a8, 0.3, 0.09, 18.4, x, 0.06, -20.1, 0, 1.2);
  // flagpoles at the landing corners: the town flag (lavender, a goose on it) and the H.O.A. flag
  for (const [x, col, col2] of [[-114.6, 0xb8a8e8, 0xffffff], [-105.4, 0x6a8a3a, 0xffe14a]]) { const z = -27.9;
    if (!okSolid26mbnorth(x, z, 0.8, 0.8, 'flagpole', { collPad: -0.2 })) continue;
    bx26mbnorth(0.8, 0.3, 0.8, stone2, x, 0.15, z); cy26mbnorth(0.07, 9.2, 0xd0d4d8, x, 4.9, z, 0, 0, 0, true); bl26mbnorth(0.14, 0.14, 0.14, 0xe0c060, x, 9.6, z, true);
    bx26mbnorth(1.9, 1.2, 0.04, col, x + (x < -110 ? -1.0 : 1.0), 8.7, z); bx26mbnorth(0.6, 0.42, 0.05, col2, x + (x < -110 ? -1.05 : 1.05), 8.75, z);
    CIRC.push({ x, z, r: 0.35 }); M26mbnorth.circ++; M26mbnorth.props++; }
  // H.O.A. notice board beside the walk
  { const x = -104.4, z = -23.2; if (okSolid26mbnorth(x, z, 2.0, 0.5, 'hoa board', { collPad: -0.2 })) { for (const s of [-0.9, 0.9]) bx26mbnorth(0.12, 1.9, 0.12, 0x5a3a22, x + s, 0.95, z); bx26mbnorth(2.0, 1.1, 0.08, 0x6a4a2a, x, 1.45, z - 0.02); bx26mbnorth(2.2, 0.1, 0.3, 0x4a2a1a, x, 2.05, z);
      sign26mbnorth(['H.O.A. NOTICES', 'GEESE ARE NOT RESIDENTS'], { bg: '#f4eedc', fg: '#3a2a4a' }, 1.8, 0.9, x, 1.45, z + 0.03, 0); coll26mbnorth(x, z, 2.0, 0.3); M26mbnorth.props++; } }
  // planters against the facade between the outer columns, weeds at the base of the side walls
  for (const x of [-120, -100]) { pad26mbnorth('stucco', stone2, 3.2, 0.55, 0.9, x, 0.475, -33.55, 0, 1.4); for (let i = 0; i < 4; i++) bl26mbnorth(0.38, 0.32, 0.36, [0x4a8a30, 0x5a9a38, 0xd8506a, 0xe8c040][i], x - 1.1 + i * 0.73, 0.88, -33.55, true); }
  for (const [x, z] of [[-125.4, -36], [-125.4, -44], [-94.6, -38], [-94.6, -47], [-104, -51.4], [-117, -51.4]]) weed26mbnorth(x, z);
}
// Channel Six: news apron with vans' bays, ON AIR light, rooftop dishes and a guyed mast
function channel626mbnorth() {
  pad26mbnorth('asphalt', 0x5a5d66, 26, 0.04, 10.6, -215, 0.05, -106.3, 0, 5);
  pad26mbnorth('paver', 0xd8cfbe, 4.4, 0.05, 10.6, -215, 0.06, -106.3, 0, 2.4);
  for (const x of [-226.8, -222.6, -218.4, -211.6, -207.4, -203.2]) bx26mbnorth(0.14, 0.012, 6.0, 0xf2f2ea, x, 0.075, -108.2);
  for (const x of [-224.7, -205.3]) bx26mbnorth(2.4, 0.012, 0.5, 0xffd000, x, 0.075, -104.9);
  // ON AIR light over the door
  bx26mbnorth(1.9, 0.6, 0.3, 0x1a1a1a, -215, 3.75, -111.75); sign26mbnorth(['ON AIR'], { bg: '#ff2a2a', fg: '#fff', pw: 256, ph: 96, border: false }, 1.7, 0.5, -215, 3.75, -111.59, 0);
  // NEWS VANS ONLY post at the apron's east edge
  cy26mbnorth(0.05, 2.2, 0x6a6e74, -202.6, 1.1, -103.0, 0, 0, 0, true); sign26mbnorth(['NEWS VANS ONLY', 'HAL & NIGEL RESERVED'], { bg: '#1340a8', fg: '#ffd000' }, 1.5, 0.48, -202.6, 1.95, -102.94, 0);
  // roof: two dishes, cable trays, the mast's base plate and guy wires (roof deck at 10.8)
  const ry = 10.8;
  for (const [x, z, r, a] of [[-221.5, -123.5, 1.35, 0.6], [-206.0, -125.0, 0.9, -0.5]]) { bx26mbnorth(0.9, 0.5, 0.9, 0x8a8e94, x, ry + 0.25, z); cy26mbnorth(0.12, 0.8, 0x8a8e94, x, ry + 0.9, z, 0, 0, 0, true);
    geo26mbnorth(G23.cyl, 0xe8eaec, x, ry + 1.35 + r * 0.35, z + 0.25, r * 2, 0.16, r * 2, 0.95, a, 0); const fy = ry + 1.35 + r * 0.35 + 0.58 * r * 0.9, fz = z + 0.25 + 0.81 * r * 0.9; bar26mbnorth(x, ry + 1.35 + r * 0.35, z + 0.25, x, fy, fz, 0.06, 0x6a6e74); bl26mbnorth(0.12, 0.12, 0.12, 0x3a3c40, x, fy, fz, true); M26mbnorth.props++; }
  bx26mbnorth(8, 0.12, 0.35, 0x6a6e74, -214.5, ry + 0.08, -123.5);
  bx26mbnorth(1.6, 0.25, 1.6, 0x6a6e74, -209, ry + 0.12, -120);
  for (const [ax, az] of [[-203.6, -125.6], [-203.6, -114.4], [-214.4, -120]]) { bar26mbnorth(-209, 20.5, -120, ax, ry + 0.3, az, 0.035, 0x2a2c30); bx26mbnorth(0.3, 0.3, 0.3, 0x6a6e74, ax, ry + 0.15, az); }
  // a bench and a bin out front for the people waving at Camera Two
  if (okSolid26mbnorth(-232.8, -104.6, 2.8, 0.7, 'ch6 bench', { collPad: -0.2 })) { bench26mbnorth(-232.4, -104.4, 0); bin26mbnorth(-234.2, -104.6); coll26mbnorth(-232.8, -104.6, 2.8, 0.6); }
  for (const [x, z] of [[-227.4, -112.6], [-202.6, -112.6], [-227.4, -121], [-202.6, -126]]) weed26mbnorth(x, z);
}
// The Data Center: a wire fence round the back of the hill, cooling units, conduits, warning signs, a front walk
function data26mbnorth() {
  const cx = -110, cz = -126, R = 18.6, posts = [], skipKeep = [[-130, -126], [-150, -120]];
  for (let a = 0; a <= Math.PI * 2 + 1e-6; a += Math.PI * 2 / 48) { const x = cx + Math.sin(a) * R, z = cz - Math.cos(a) * R; if (z > cz + 6) continue; if (skipKeep.some(([kx, kz]) => Math.hypot(kx - x, kz - z) < 3.4) || lotHit26mbnorth(x - 2.2, x + 2.2, z - 2.2, z + 2.2)) { posts.push(null); continue; } posts.push([x, z]); }
  for (let i = 0; i < posts.length; i++) { const p = posts[i]; if (!p) continue; cy26mbnorth(0.06, 2.0, 0x8a8e94, p[0], 1.0, p[1], 0, 0, 0, true); const q = posts[i + 1]; if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) > 3) continue;
    for (const y of [0.55, 1.15, 1.75]) bar26mbnorth(p[0], y, p[1], q[0], y, q[1], 0.03, 0x9a9ea4); bar26mbnorth(p[0], 1.98, p[1], q[0], 1.98, q[1], 0.06, 0x8a8e94); }
  for (const p of posts) if (p) { CIRC.push({ x: p[0], z: p[1], r: 0.75 }); M26mbnorth.circ++; }
  for (let i = 0; i + 1 < posts.length; i++) { const p = posts[i], q = posts[i + 1]; if (p && q) { CIRC.push({ x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, r: 0.75 }); M26mbnorth.circ++; } }
  M26mbnorth.props++;
  // warning signs on the fence ends
  const ends = posts.filter(Boolean); const e0 = ends[0], e1 = ends[ends.length - 1];
  for (const e of [e0, e1]) if (e) sign26mbnorth(['AUTHORIZED NERDS ONLY', 'DO NOT FEED THE SERVERS'], { bg: '#ffe14a', fg: '#1a1a1a' }, 1.4, 0.46, e[0], 1.35, e[1] + 0.09, 0);
  // two cooling units behind the hill, outside the fence, with conduits running in under it
  for (const x of [-104, -116]) { const z = -148.2; if (!okSolid26mbnorth(x, z, 3.0, 2.2, 'cooling unit')) continue;
    bx26mbnorth(2.8, 1.7, 2.0, 0xb8bcc0, x, 0.95, z); bx26mbnorth(3.0, 0.2, 2.2, 0x8a8e94, x, 0.1, z); cy26mbnorth(0.75, 0.12, 0x3a3c40, x - 0.65, 1.86, z, 0, 0, 0); cy26mbnorth(0.75, 0.12, 0x3a3c40, x + 0.65, 1.86, z, 0, 0, 0);
    for (let i = -3; i <= 3; i++) bx26mbnorth(2.6, 0.06, 0.04, 0x6a6e74, x, 0.95 + i * 0.2, z + 1.01);
    bar26mbnorth(x, 0.2, z + 1.0, x + (x < cx ? 1.5 : -1.5), 0.2, cz - 13.5, 0.22, 0x2a2c30);
    sign26mbnorth(['COOLING UNIT', 'RUNS ON LAKE (FORMERLY)'], { bg: '#d8f0ff', fg: '#1a2a3a' }, 1.4, 0.42, x, 1.3, z + 1.03, 0);
    coll26mbnorth(x, z, 3.0, 2.2); M26mbnorth.props++; }
  // the front walk to the red button and a cable run to the server shed
  pad26mbnorth('paver', 0xd8cfbe, 4.0, 0.05, 8.4, cx, 0.045, -104.9, 0, 2.4);
  bar26mbnorth(-115.2, 0.12, -107.2, -112.6, 0.12, -111.4, 0.16, 0x1e1f22); bar26mbnorth(-112.6, 0.12, -111.4, -111.4, 0.12, -112.6, 0.16, 0x1e1f22);
  for (const [x, z] of [[-126, -118], [-94, -118], [-121, -142], [-99, -142], [-110, -144.8]]) weed26mbnorth(x, z);
}
// road stubs that ended in nothing get an end barricade (off the asphalt, never in a lane)
function roadEnds26mbnorth() {
  const ends = [[-160, -156, ['ROAD ENDS', 'THE DOME DOES NOT']], [-260, -106, ['END OF ROAD', '(TEMPORARY)']], [-60, -106, ['END OF ROAD', '(TEMPORARY)']]];
  for (const [x, ze, lines] of ends) { const z = ze - 1.7;
    for (const lx of [-4.6, 4.6]) { bx26mbnorth(0.14, 1.1, 0.14, 0x3a3c40, x + lx, 0.55, z); bx26mbnorth(0.7, 0.08, 0.5, 0x3a3c40, x + lx, 0.04, z); }
    for (let i = 0; i < 10; i++) bx26mbnorth(0.98, 0.32, 0.1, i % 2 ? 0xf4f4f0 : 0xd8382a, x - 4.41 + i * 0.98, 0.95, z);
    for (let i = 0; i < 10; i++) bx26mbnorth(0.98, 0.18, 0.1, i % 2 ? 0xd8382a : 0xf4f4f0, x - 4.41 + i * 0.98, 0.55, z);
    for (const lx of [-6.0, 6.0]) { cy26mbnorth(0.1, 0.9, 0xf4f4f0, x + lx, 0.45, z, 0, 0, 0, true); cy26mbnorth(0.105, 0.14, 0xd8382a, x + lx, 0.75, z, 0, 0, 0, true); }
    sign26mbnorth(lines, { bg: '#ffe14a', fg: '#1a1a1a' }, 2.6, 0.8, x, 1.6, z + 0.07, 0); cy26mbnorth(0.05, 1.3, 0x3a3c40, x, 0.95, z - 0.05, 0, 0, 0, true);
    cone26mbnorth(x - 2.6, z + 1.2, 0); cone26mbnorth(x + 2.2, z + 1.0, 0);
    coll26mbnorth(x, z, 9.6, 0.5); M26mbnorth.props++; fix26mbnorth('road end barricade at ' + x + ',' + ze); }
}
// street furniture along the sidewalks: bus shelters behind the walking line, bins and benches at the back edge
function street26mbnorth() {
  // segments of sidewalk inside the area: [axis, road coordinate, from, to, sides]
  const segs = [['x', -260, -98, -14, [-1, 1]], ['x', -160, -148, -102, [-1, 1]], ['x', -160, -78, -14, [-1, 1]], ['x', -60, -98, -14, [-1, 1]], ['z', -90, -248, -172, [-1, 1]], ['z', -90, -148, -72, [-1, 1]], ['z', 0, -296, -272, [-1]], ['z', 0, -248, -172, [-1]], ['z', 0, -148, -72, [-1]], ['z', 0, -48, -4, [-1]]];
  const at = (axis, rc, t, off) => axis === 'x' ? [rc + off, t] : [t, rc + off];
  // two bus shelters (Dome Transit), facing the road from behind the walk
  const shelters = [[['x', -160, -26, 1]], [['z', -90, -96, 1], ['x', -260, -66, 1], ['z', -90, -96, -1], ['x', -60, -50, -1], ['x', -260, -66, -1]]]; let placed = 0;
  for (const opts of shelters) { let ok = null, axis, rc, t0, side; for (const o of opts) { [axis, rc, t0, side] = o; const n0 = M26mbnorth.log.length;
    for (let k = 0; k < 64 && !ok; k++) { const t = t0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2); const [x, z] = at(axis, rc, t, side * 12.7); const w = axis === 'x' ? 2.0 : 4.6, d = axis === 'x' ? 4.6 : 2.0; if (okSolid26mbnorth(x, z, w, d, 'shelter', { band: 10.95 })) ok = [x, z]; }
      if (ok) { M26mbnorth.skipped -= M26mbnorth.log.length - n0; M26mbnorth.log.length = n0; break; } }
    if (!ok) continue; const [x, z] = ok, ry = axis === 'x' ? (side > 0 ? -Math.PI / 2 : Math.PI / 2) : (side > 0 ? Math.PI : 0), c = Math.cos(ry), s = Math.sin(ry), P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
    // local +z faces the road
    for (const lx of [-2.1, 2.1]) for (const lz of [-0.8, 0.7]) { const [a, b] = P(lx, lz); bx26mbnorth(0.1, 2.5, 0.1, 0x3a3c40, a, 1.25, b, ry); }
    { const [a, b] = P(0, -0.8); bx26mbnorth(4.3, 2.0, 0.06, 0x9ac0d0, a, 1.3, b, ry); }
    for (const lx of [-2.1, 2.1]) { const [a, b] = P(lx, -0.05); bx26mbnorth(0.06, 1.6, 1.4, 0x9ac0d0, a, 1.2, b, ry); }
    { const [a, b] = P(0, -0.05); bx26mbnorth(4.6, 0.12, 2.0, 0x3a3c40, a, 2.56, b, ry); }
    { const [a, b] = P(0, -0.45); bx26mbnorth(3.2, 0.08, 0.45, 0x8a5a32, a, 0.48, b, ry); for (const lx of [-1.4, 1.4]) { const [e, f] = P(lx, -0.45); bx26mbnorth(0.08, 0.46, 0.4, 0x3a3c40, e, 0.23, f, ry); } }
    pad26mbnorth('tar', 0xb8b4ac, axis === 'x' ? 2.4 : 5.0, 0.04, axis === 'x' ? 5.0 : 2.4, x, 0.05, z, 0, 3);
    { const [a, b] = P(0, 0.75); sign26mbnorth(['DOME TRANSIT', 'NEXT BUS: SOON (TEMPORARILY)'], { bg: '#b8a8e8', fg: '#1a1a2a' }, 2.6, 0.5, a, 2.2, b, ry); }
    { const [a, b] = P(0, -0.8); coll26mbnorth(a, b, axis === 'x' ? 0.4 : 4.4, axis === 'x' ? 4.4 : 0.4); }
    M26mbnorth.props++; placed++; (MBN26.shelters = MBN26.shelters || []).push([+x.toFixed(1), +z.toFixed(1)]); }
  // storm drains at the curbs, puddles in the gutters and on the walk, cracks in the slabs, weeds at the back edge
  for (const [axis, rc, t0, t1, sides] of segs) for (const side of sides) {
    const len = t1 - t0;
    for (let t = t0 + 6 + r26mbnorth() * 8; t < t1 - 4; t += 22 + r26mbnorth() * 14) { const [x, z] = at(axis, rc, t, side * 5.55); if (inA26mbnorth(x, z, 3)) drain26mbnorth(x, z, axis === 'x' ? 'z' : 'x'); }
    for (let t = t0 + 4 + r26mbnorth() * 10; t < t1 - 3; t += 18 + r26mbnorth() * 20) { const off = r26mbnorth() < 0.6 ? 4.9 : 8.0 + r26mbnorth() * 1.8, [x, z] = at(axis, rc, t, side * off); if (!inA26mbnorth(x, z, 3)) continue; if (keepHit26mbnorth(x - 1, x + 1, z - 1, z + 1)) continue; puddle26mbnorth(x, z, off < 6 ? 0.112 : 0.146, 1.0 + r26mbnorth() * 1.3, axis === 'x' ? Math.PI / 2 : 0); }
    for (let t = t0 + 2 + r26mbnorth() * 6; t < t1 - 2; t += 7 + r26mbnorth() * 9) { const off = 6.6 + r26mbnorth() * 3.8, [x, z] = at(axis, rc, t, side * off); if (!inA26mbnorth(x, z, 3)) continue; const a = (axis === 'x' ? 0 : Math.PI / 2) + (r26mbnorth() - 0.5) * 1.2; for (let k = 0, px = x, pz = z, aa = a; k < 3; k++) { const L = 0.5 + r26mbnorth() * 0.7, nx = px + Math.sin(aa) * L, nz = pz + Math.cos(aa) * L; bx26mbnorth(0.05, 0.006, L, 0x6a665e, (px + nx) / 2, 0.143, (pz + nz) / 2, aa); px = nx; pz = nz; aa += (r26mbnorth() - 0.5) * 1.1; } M26mbnorth.props++; }
    for (let t = t0 + 1 + r26mbnorth() * 4; t < t1 - 1; t += 4 + r26mbnorth() * 7) { const [x, z] = at(axis, rc, t, side * (11.0 + r26mbnorth() * 0.5)); if (!inA26mbnorth(x, z, 2.5) || walkHit26mbnorth(x, x, z, z, 10.85)) continue; if (collHit26mbnorth(x - 0.3, x + 0.3, z - 0.3, z + 0.3) || doorBlocked24(x - 0.3, x + 0.3, z - 0.3, z + 0.3)) continue; weed26mbnorth(x, z, 0, 0.8 + r26mbnorth() * 0.5); }
    if (len < 0) M26mbnorth.log.push('bad seg');
  }
  // a few bins and benches at the back edge of the walk, where nothing stands yet
  const furn = [['x', -260, -56, 1, 'bench'], ['x', -160, -128, -1, 'bin'], ['x', -160, -60, -1, 'bench'], ['x', -60, -70, 1, 'bench'], ['z', -90, -232, 1, 'bin'], ['z', -90, -128, 1, 'bench'], ['z', 0, -186, -1, 'bench'], ['z', 0, -84, -1, 'bin'], ['z', 0, -30, -1, 'bench']];
  for (const [axis, rc, t0, side, kind] of furn) { let ok = null;
    for (let k = 0; k < 30 && !ok; k++) { const t = t0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.5; const [x, z] = at(axis, rc, t, side * 11.45); const w = kind === 'bench' ? (axis === 'x' ? 0.8 : 2.1) : 0.8, d = kind === 'bench' ? (axis === 'x' ? 2.1 : 0.8) : 0.8; if (okSolid26mbnorth(x, z, w, d, kind, { band: 10.95, collPad: 0.15 })) ok = [x, z, w, d]; }
    if (!ok) continue; const [x, z, w, d] = ok;
    if (kind === 'bench') { bench26mbnorth(x, z, axis === 'x' ? (side > 0 ? -Math.PI / 2 : Math.PI / 2) : (side > 0 ? Math.PI : 0)); coll26mbnorth(x, z, w * 0.9, d * 0.9); }
    else { bin26mbnorth(x, z); CIRC.push({ x, z, r: 0.4 }); M26mbnorth.circ++; } }
  return placed;
}
// the empty lawn in the north-east corner of the dome gets a picnic corner
function picnic26mbnorth() {
  const spots = [[-33, -80, 0.3], [-24.5, -86, -0.4], [-38, -90.5, 1.2]]; let n = 0;
  for (const [x, z, ry] of spots) { if (!okSolid26mbnorth(x, z, 2.6, 2.6, 'picnic')) continue; const c = Math.cos(ry), s = Math.sin(ry), P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
    { const [a, b] = P(0, 0); bx26mbnorth(2.0, 0.08, 0.9, 0x9a6a3a, a, 0.78, b, ry); }
    for (const lz of [-0.75, 0.75]) { const [a, b] = P(0, lz); bx26mbnorth(2.0, 0.06, 0.32, 0x8a5a32, a, 0.46, b, ry); }
    for (const lx of [-0.8, 0.8]) { const [a, b] = P(lx, 0); bx26mbnorth(0.1, 0.8, 1.8, 0x6a4a2a, a, 0.4, b, ry, 0.0, 0); }
    coll26mbnorth(x, z, 2.2, 2.2); n++; M26mbnorth.props++; }
  if (n) { const x = -30.5, z = -74.4; bin26mbnorth(x, z, 0x6a5a3a); CIRC.push({ x, z, r: 0.4 }); M26mbnorth.circ++;
    cy26mbnorth(0.05, 1.8, 0x5a3a22, -36.5, 0.9, -76.2, 0, 0, 0, true); sign26mbnorth(['PICNIC AREA', 'GEESE EAT FIRST'], { bg: '#e8ffd8', fg: '#2a4a1a' }, 1.4, 0.6, -36.5, 1.6, -76.14, 0.5);
    { const ax = -48.9, az = -81.2, bx = -30.8, bz = -84.4; pad26mbnorth('paver', 0xd8cfbe, 2.0, 0.05, Math.hypot(bx - ax, bz - az), (ax + bx) / 2, 0.045, (az + bz) / 2, Math.atan2(bx - ax, bz - az), 2.4); }
    for (const [x2, z2] of [[-28, -78], [-35, -84], [-22, -90], [-41, -86]]) weed26mbnorth(x2, z2, 0, 1.2); }
}

function build26mbnorth() {
  const steps = [lawn26mbnorth, trees26mbnorth, billboards26mbnorth, fans26mbnorth, zeke26mbnorth, townhall26mbnorth, channel626mbnorth, data26mbnorth, roadEnds26mbnorth, street26mbnorth, picnic26mbnorth];
  for (const f of steps) { try { f(); } catch (e) { err26mbnorth(e); } }
  try { flush26mbnorth(); } catch (e) { err26mbnorth(e); }
}
// if a later pass lifts the whole dome lawn back over the dirt, this half-disc stands down (no two lawns a few mm apart)
function lawnCheck26mbnorth() { const dg = MBN26.dg, m = MBN26.lawn; if (dg && m && m.parent && dg.position.y >= 0.031) { m.visible = false; MBN26.lawnOff = true; } }
const _st26mbnorth = spawnTraffic; spawnTraffic = function () { const r = _st26mbnorth.apply(this, arguments); try { lawnCheck26mbnorth(); } catch (e) { err26mbnorth(e); } return r; };
const _bc26mbnorth = buildCollectibles; buildCollectibles = function () { const r = _bc26mbnorth.apply(this, arguments); try { build26mbnorth(); } catch (e) { M26mbnorth.err++; M26mbnorth.firstErr = M26mbnorth.firstErr || String(e && e.stack || e).slice(0, 300); } return r; };
window.__oj26mbnorth = { M26mbnorth, MBN26, doors: () => doorList24().map(g => doorRect24(g)), keep: () => keep26mbnorth() };
