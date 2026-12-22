// ===== pass 22 (round 17): gentle terrain =====
// The world was a dead-flat table. This raises soft rolling ground and banks wherever nothing is built:
// roads, sidewalks, lots, buildings, props, mission spots, the dome town and the lake all stay at 0,
// and the ground eases up from them over about 14 m, so the edges of the roads read as banks.
// One height grid (4 m) drives the ground meshes, the car, the player on foot, people and traffic,
// so nothing floats or sinks. Taller hills ring the map edge and hide where the world stops.
const TR21 = { on: false, x0: -380, z0: -280, s: 4, nx: 191, nz: 141, h: null, err: 0, firstErr: '', lifted: 0, maxH: 0, free: 0 };
function gH21(x, z) {
  if (!TR21.on) return 0;
  const fx = (x - TR21.x0) / TR21.s, fz = (z - TR21.z0) / TR21.s, i = Math.floor(fx), j = Math.floor(fz);
  if (!(i >= 0 && j >= 0 && i < TR21.nx - 1 && j < TR21.nz - 1)) return 0;
  const u = fx - i, v = fz - j, H = TR21.h, n = TR21.nx, k = j * n + i;
  return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + n] * (1 - u) + H[k + n + 1] * u) * v;
}
function gGrad21(x, z) { const e = 0.6; return [(gH21(x + e, z) - gH21(x - e, z)) / (2 * e), (gH21(x, z + e) - gH21(x, z - e)) / (2 * e)]; }
// a soft light ramp for the ground, so hills shade smoothly instead of in hard cartoon bands
const SOFT21 = (() => { const d = new Uint8Array([150, 175, 200, 222, 240, 255]); const t = new THREE.DataTexture(d, 6, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
function sstep21(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function buildTerrain21() {
  const { x0, z0, s, nx, nz } = TR21, N = nx * nz, blk = new Uint8Array(N);
  const mark = (ax, bx, az, bz) => { const i0 = Math.max(0, Math.ceil((ax - x0) / s)), i1 = Math.min(nx - 1, Math.floor((bx - x0) / s)), j0 = Math.max(0, Math.ceil((az - z0) / s)), j1 = Math.min(nz - 1, Math.floor((bz - z0) / s));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) blk[j * nx + i] = 1; };
  const dot = (x, z, r) => mark(x - r, x + r, z - r, z + r);
  for (const [ax, az, bx, bz] of ROADS) mark(Math.min(ax, bx) - 17, Math.max(ax, bx) + 17, Math.min(az, bz) - 17, Math.max(az, bz) + 17);
  for (const c of COLL) mark(c.x0 - 3, c.x1 + 3, c.z0 - 3, c.z1 + 3);
  const treeKey = new Set(TREE_POS.map(t => t[0].toFixed(2) + ',' + t[1].toFixed(2)));
  for (const c of CIRC) if (c.r > 2 && !treeKey.has(c.x.toFixed(2) + ',' + c.z.toFixed(2))) dot(c.x, c.z, c.r + 2.5); // bushes, rocks and posts out in the open just ride the ground
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (L.door) dot(L.door.x, L.door.z, 8); if (L.x !== undefined) dot(L.x, L.z, 10); }
  for (const p of PICKUPS) dot(p.x, p.z, 4);
  for (const p of PROPS) { const q = p.mesh ? p.mesh.position : p; if (q && q.x !== undefined) dot(q.x, q.z, 3); }
  for (const [ex, ez] of EXCL20) dot(ex, ez, 6);
  for (const L of T20.lots) mark(L.x0 - 2, L.x1 + 2, L.z0 - 2, L.z1 + 2);
  for (const r of RAMPS) dot(r[0], r[1], r[3] / 2 + 5);
  for (const A of [DRONES, CARDS, GAGS]) for (const d of A) dot(d.x, d.z, 4);
  for (const [bx, bz] of BOOTH_POS) dot(bx, bz, 5);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * s, z = z0 + j * s;
    const ex = (x - LD.x) / LD.rx, ez = (z - LD.z) / LD.rz, q = Math.sqrt(ex * ex + ez * ez), rl = q > 1e-3 ? Math.hypot(x - LD.x, z - LD.z) / q : 1; // the Lantern Dome's rim keeps a flat band
    if (Math.abs(q - 1) * rl < 7 || Math.hypot(x - DC.x, z - DC.z) < DR + 10 || inLake(x, z) || inLake(x, z - 6) || inLake(x - 6, z) || inLake(x + 6, z)) blk[j * nx + i] = 1; }
  // distance from built ground, in metres (two-pass chamfer)
  const D = new Float32Array(N); for (let k = 0; k < N; k++) D[k] = blk[k] ? 0 : 1e6;
  const a = s, b = s * Math.SQRT2;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; let d = D[k]; if (!d) continue;
    if (i > 0) d = Math.min(d, D[k - 1] + a); if (j > 0) { d = Math.min(d, D[k - nx] + a); if (i > 0) d = Math.min(d, D[k - nx - 1] + b); if (i < nx - 1) d = Math.min(d, D[k - nx + 1] + b); } D[k] = d; }
  for (let j = nz - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const k = j * nx + i; let d = D[k]; if (!d) continue;
    if (i < nx - 1) d = Math.min(d, D[k + 1] + a); if (j < nz - 1) { d = Math.min(d, D[k + nx] + a); if (i < nx - 1) d = Math.min(d, D[k + nx + 1] + b); if (i > 0) d = Math.min(d, D[k + nx - 1] + b); } D[k] = d; }
  let H = new Float32Array(N);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (blk[k]) continue; const x = x0 + i * s, z = z0 + j * s;
    const n = 0.55 + 0.25 * Math.sin(x * 0.045 + 1.1) * Math.sin(z * 0.052 + 0.4) + 0.2 * Math.sin((x * 0.7 + z) * 0.021 + 2.0);
    const edge = Math.max(sstep21(250, 345, Math.abs(x)), sstep21(170, 250, Math.abs(z))), taper = 1 - Math.max(sstep21(358, 380, Math.abs(x)), sstep21(258, 280, Math.abs(z)));
    H[k] = (3.2 + 5 * edge) * Math.max(0.12, n) * sstep21(0, 14, D[k]) * taper; }
  for (let pass = 0; pass < 2; pass++) { const G = new Float32Array(N);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let t = 0, c = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue; t += H[jj * nx + ii]; c++; } G[j * nx + i] = t / c; }
    H = G; }
  for (let k = 0; k < N; k++) { if (blk[k]) H[k] = 0; if (H[k] > TR21.maxH) TR21.maxH = H[k]; if (H[k] > 0.05) TR21.free++; }
  for (let i = 0; i < nx; i++) { H[i] = H[(nz - 1) * nx + i] = 0; } for (let j = 0; j < nz; j++) { H[j * nx] = H[j * nx + nx - 1] = 0; }
  TR21.h = H; TR21.on = true;
  // reshape the ground planes on the same grid, so the mesh and the physics agree
  for (const o of world.children.slice()) {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry || o.geometry.type !== 'PlaneGeometry') continue;
    const pg = o.geometry.parameters; let W, Hh, cx;
    if (pg.width === 760 && pg.height === 560) { W = 760; Hh = 560; cx = 0; }
    else if (pg.width === 340 && pg.height === 560) { W = 344; Hh = 560; cx = -200; o.position.x = cx; o.position.y = 0.03; }
    else continue;
    const geo = scaleUv19(new THREE.PlaneGeometry(W, Hh, W / 4, Hh / 4), W / 7, Hh / 7), P = geo.attributes.position;
    for (let v = 0; v < P.count; v++) P.setZ(v, gH21(P.getX(v) + cx, -P.getY(v)));
    P.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); o.geometry.dispose(); o.geometry = geo;
    o.material = o.material.clone(); o.material.gradientMap = SOFT21; o.userData.soft21 = true;
  }
  // put what already stands in the open onto the ground under it: small things move up whole,
  // long flat things (paths, fences, rows of decor) bend to follow the ground, instanced trees move one by one
  world.updateMatrixWorld(true);
  const m4 = new THREE.Matrix4(), wm = new THREE.Matrix4(), pv = new THREE.Vector3(), qv = new THREE.Quaternion(), sv = new THREE.Vector3(), cv = new THREE.Vector3(), inv = new THREE.Matrix4();
  const touch = (x, z, r) => { let mx = gH21(x, z); for (let a = 0; a < 8 && r > 0.5; a++) for (const f of [0.5, 1]) mx = Math.max(mx, gH21(x + Math.cos(a * 0.785) * r * f, z + Math.sin(a * 0.785) * r * f)); return mx; };
  const list = []; world.traverse(o => { if (o.isMesh && !o.userData.isOutline && o.geometry && o.geometry.type !== 'PlaneGeometry' && o.geometry.type !== 'WireframeGeometry') list.push(o); });
  const uses = new Map(); for (const o of list) uses.set(o.geometry, (uses.get(o.geometry) || 0) + 1);
  for (const o of list) {
    if (o.isInstancedMesh) { let ch = false; o.matrixWorld.decompose(pv, qv, sv); const sy = sv.y || 1; wm.copy(o.matrixWorld);
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); m4.decompose(pv, qv, sv); if (sv.x === 0 && sv.y === 0) continue; cv.copy(pv).applyMatrix4(wm); const h = gH21(cv.x, cv.z); if (h < 0.01) continue;
        pv.y += h / sy; m4.compose(pv, qv, sv); o.setMatrixAt(i, m4); ch = true; TR21.lifted++; }
      if (ch) { o.instanceMatrix.needsUpdate = true; if (o.boundingSphere) o.computeBoundingSphere(); } continue; }
    const g0 = o.geometry; if (!g0.boundingSphere) g0.computeBoundingSphere();
    o.matrixWorld.decompose(pv, qv, sv); const r = g0.boundingSphere.radius * Math.max(sv.x, sv.y, sv.z); cv.copy(g0.boundingSphere.center).applyMatrix4(o.matrixWorld);
    if (r > 200 || cv.y > 40) continue; if (touch(cv.x, cv.z, r) < 0.01) continue;
    if (r < 4) { // rigid: move the whole thing up by the ground height under its middle
      const h = gH21(cv.x, cv.z); if (h < 0.01) continue; const wp = new THREE.Vector3(); o.getWorldPosition(wp); wp.y += h; if (o.parent) o.parent.worldToLocal(wp); o.position.copy(wp); o.updateMatrixWorld(true); TR21.lifted++; continue; }
    // drape: move each vertex up by the ground height under it
    const g = (uses.get(g0) > 1) ? g0.clone() : g0, P = g.attributes.position; wm.copy(o.matrixWorld); inv.copy(wm).invert();
    for (let v = 0; v < P.count; v++) { pv.fromBufferAttribute(P, v).applyMatrix4(wm); const h = gH21(pv.x, pv.z); if (h < 0.005) continue; pv.y += h; pv.applyMatrix4(inv); P.setXYZ(v, pv.x, pv.y, pv.z); }
    P.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox();
    if (g !== g0) { o.geometry = g; for (const c of o.children) if (c.userData.isOutline && c.geometry === g0) c.geometry = g; }
    TR21.draped = (TR21.draped || 0) + 1;
  }
}
{ const _bc21 = buildCollectibles; buildCollectibles = function () { const r = _bc21.apply(this, arguments); try { buildTerrain21(); } catch (e) { TR21.err++; TR21.on = false; if (!TR21.firstErr) TR21.firstErr = String(e && e.stack || e).slice(0, 300); } return r; }; }
// the car: the slope comes through the same path the ramps use
{ const _ra21 = rampAt; rampAt = function (x, z) { const r = _ra21(x, z), h = gH21(x, z); if (h < 0.02 || (r && r[0] >= h)) return r;
  const [gx, gz] = gGrad21(x, z), m = Math.hypot(gx, gz); return [h, m, m > 1e-4 ? Math.atan2(gx, gz) : 0]; }; }
// people and traffic stand on the ground too
{ const _uhr21 = updateHR; updateHR = function (dt) { _uhr21(dt); if (!TR21.on) return;
  for (const p of PEDS) { const r = p.rig && p.rig.root; if (!r || !r.visible) continue; const h = gH21(r.position.x, r.position.z); if (r.position.y < h) r.position.y = h; }
  for (const c of TRAFFIC) { if (!c.mesh) continue; const h = gH21(c.x, c.z); if (c.mesh.position.y < h) c.mesh.position.y = h; }
}; }
window.__oj21 = { TR21, gH21 };
// lean the body with the side of a slope, not only its front and back
{ const _dc21 = driveCar; driveCar = function (c) { const r = _dc21.apply(this, arguments);
  try { const B = c.mesh && c.mesh.userData.body, R = c.ramp; if (B && R && R[0] > 0.02 && gH21(c.x, c.z) > 0.02) B.rotation.z += -Math.atan(R[1]) * Math.sin(c.yaw - R[2]); } catch (e) { TR21.err++; }
  return r; }; }
