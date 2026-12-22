// ===== r27_cars.js (round 23, area: cars) =====
// Owner: "Keep developing odd jobs. 3 agents. One on cars." Polish what exists: no new car types, missions or systems.
// Every car the player can drive (anything made by makeCar: the player's car, traffic, cruisers, mission cars, hidden rides) gets:
//  - a driver's door that is its own hinge pivot, a real opening behind it, and the front seats, dash and steering wheel inside
//  - see-through glass (windshield, side and rear windows) on a frame of pillars and a roof, so the interior shows
//  - wheels rebuilt as one piece each: rounded tyre, five-spoke rim, hub and lugs (they still spin and steer)
//  - reverse lights and indicators that work (traffic signals its turns, hazards when it waits or is wrecked)
//  - body roll, dive and squat on springs, suspension bounce for every car, tyre smoke on drifts, dust off the road
//  - handling: a gentler steering lock at top speed (so a full stick or a touch button doesn't snap the car round), quicker self-centring
//  - capsule collision for the player's car so the nose and tail don't push into walls
//  - damage pieces (dent, sagging bumper, popped hood) placed on each body shape instead of inside vans and above karts
// Parked cars (buildCarMesh with no makeCar) keep their merged opaque look; they get the new wheels (merged by perf6) and are seated on the ground.
// Contract with r27_anim.js (they own getting in and out): car.mesh.userData.door27 = { pivot, side, open, dir, max, hinge, len }
//   pivot: THREE.Group at the front hinge, child of the body (rolls with it). Rotate pivot.rotation.y = dir * angle to open (dir is -1 for side 'L').
//   side: 'L' = the car's own left = local +x (left-hand drive). seat27 = { x, y, z }: driver's seat in car.mesh local space (top of the cushion).
const M27cars = { err: 0, firstErr: '', live: 0, doors: 0, interiors: 0, glass: 0, wheels: 0, parked: 0, parkedFix: 0, lights: 0, dmgFix: 0, dust: 0, smoke: 0, skids: 0, capHits: 0, steerCap: 0, drivers: 0, kinds: {} };
function err27cars(e) { M27cars.err++; if (!M27cars.firstErr) M27cars.firstErr = String(e && e.stack || e).slice(0, 400); }
let LIVE27cars = 0;
function kind27cars(otype) { const t = (VEH[otype] && VEH[otype].mesh) || otype; return (t === 'hatch' || t === 'cruiser' || t === 'traffic') ? 'sedan' : t === 'van' ? 'van' : t === 'yukon' ? 'yukon' : t === 'tow' ? 'tow' : t === 'kart' ? 'kart' : t === 'float' ? 'float' : null; }
// ---------- geometry helpers ----------
const _m27cars = new THREE.Matrix4(), _v27cars = new THREE.Vector3(), _q27cars = new THREE.Quaternion(), _e27cars = new THREE.Euler(), _s27cars = new THREE.Vector3();
function mtx27cars(p, r, s) { return new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0)), new THREE.Vector3(s ? s[0] : 1, s ? s[1] : 1, s ? s[2] : 1)); }
// merge [geometry, matrix] pairs into one non-indexed position+normal geometry
function mergeG27cars(list) {
  let n = 0; const parts = [];
  for (const [geo, mx] of list) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (mx) g.applyMatrix4(mx); if (!g.attributes.normal) g.computeVertexNormals(); const flip = mx && mx.determinant() < 0; parts.push([g, flip]); n += g.attributes.position.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let off = 0;
  for (const [g, flip] of parts) { const a = g.attributes.position.array, b = g.attributes.normal.array, c = g.attributes.position.count;
    for (let t = 0; t < c; t += 3) for (let k = 0; k < 3; k++) { const s = (t + (flip ? [0, 2, 1][k] : k)) * 3, d = (off + t + k) * 3; pos[d] = a[s]; pos[d + 1] = a[s + 1]; pos[d + 2] = a[s + 2]; nor[d] = b[s]; nor[d + 1] = b[s + 1]; nor[d + 2] = b[s + 2]; }
    off += c; g.dispose(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.computeBoundingSphere(); return geo;
}
// a rounded box (pass 14's bevelled box when it is there) as [geometry, matrix]
function bx27cars(w, h, d, x, y, z, rx, ry, rz, r) { const rr = r === undefined ? Math.min(Math.min(w, h, d) * 0.3, 0.06) : r; const g = (typeof bevGeo14 === 'function' && rr >= 0.02) ? bevGeo14(w, h, d, rr) : geoBox; return [g, mtx27cars([x, y, z], [rx || 0, ry || 0, rz || 0], [w, h, d])]; }
// a thin bar between two (z, y) points at a given x
function bar27cars(x, z0, y0, z1, y1, t, d) { const dz = z1 - z0, dy = y1 - y0, L = Math.hypot(dz, dy); return bx27cars(t, d || t, L + t * 0.6, x, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(-dy, dz), 0, 0, 0.02); }
// a flat glass polygon in the plane x = const, points given as (z, y)
function pane27cars(pts, x) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); const g = new THREE.ShapeGeometry(s); g.rotateY(-Math.PI / 2); return [g, mtx27cars([x, 0, 0])]; }
// a quad from four corners (glass)
function quad27cars(a, b, c, d) { const g = new THREE.BufferGeometry(); const p = new Float32Array([...a, ...b, ...c, ...a, ...c, ...d]); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.computeVertexNormals(); return [g, null]; }
// side profile extruded across the car (same build as art19's sideGeo19, kept local so this file stands alone)
function side27cars(shape, width, bevel) { const depth = Math.max(0.01, width - 2 * bevel); const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 }); geo.translate(0, 0, -depth / 2); geo.rotateY(-Math.PI / 2); geo.computeVertexNormals(); return geo; }
function shapeOf27cars(pts) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); return s; }
const GLASS27cars = (() => { const m = new THREE.MeshToonMaterial({ color: 0xa8cce0, gradientMap: TOON_RAMP, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }); return m; })();
const SPEC27cars = {}, CACHE27cars = {};
// ---------- per body: where the door, the windows and the seats go ----------
// z runs to the front (+), x to the car's left (+). Door: z0 rear edge, z1 front edge (hinge), y0 sill, y1 beltline (the actual surfaces, bevels included).
SPEC27cars.sedan = {
  bevel: 0.13, width: 2.1, outer: 1.05, glassX: 0.9,
  body: () => { const y0 = 0.5, s = new THREE.Shape(); s.moveTo(-2.06, y0); s.lineTo(-2.03, y0); s.absarc(-1.35, y0, 0.68, Math.PI, 0, true); s.lineTo(0.67, y0); s.absarc(1.35, y0, 0.68, Math.PI, 0, true);
    s.lineTo(2.1, y0); s.quadraticCurveTo(2.24, 0.92, 2.12, 1.24); s.lineTo(1.0, 1.46); s.lineTo(0.97, 1.461); s.lineTo(0.97, 0.67); s.lineTo(-0.6, 0.67); s.lineTo(-0.6, 1.482); s.lineTo(-1.7, 1.5); s.quadraticCurveTo(-2.08, 1.5, -2.08, 1.18); s.lineTo(-2.06, y0); return s; },
  door: { z0: -0.47, z1: 0.84, y0: 0.8, y1: 1.58, win: [[0.86, 1.6], [0.37, 2.24], [-0.43, 2.24], [-0.43, 1.6]] },
  seat: [0.44, 0.86, -0.02], wheel: [0.44, 1.4, 0.56], cap: [1.22, 1.08]
};
SPEC27cars.van = {
  bevel: 0.14, width: 2.3, outer: 1.15, glassX: 1.07,
  body: () => { const y0 = 0.6, s = new THREE.Shape(); s.moveTo(-2.8, y0); s.lineTo(-2.42, y0); s.absarc(-1.7, y0, 0.72, Math.PI, 0, true); s.lineTo(0.98, y0); s.absarc(1.7, y0, 0.72, Math.PI, 0, true);
    s.lineTo(2.78, y0); s.quadraticCurveTo(2.86, 1.0, 2.8, 1.45); s.lineTo(2.8, 1.76); s.lineTo(2.36, 1.76); s.lineTo(2.36, 1.24); s.lineTo(0.66, 1.24); s.lineTo(0.66, 2.8); s.lineTo(-2.5, 2.8); s.quadraticCurveTo(-2.8, 2.8, -2.8, 2.5); s.lineTo(-2.8, y0); return s; },
  door: { z0: 0.8, z1: 2.22, y0: 1.38, y1: 1.9, win: [[2.17, 1.93], [2.17, 2.6], [0.86, 2.6], [0.86, 1.93]] },
  seat: [0.55, 1.36, 1.32], wheel: [0.55, 1.86, 1.98], cap: [1.75, 1.2], floor: 1.26
};
SPEC27cars.yukon = {
  bevel: 0.14, width: 2.3, outer: 1.15, glassX: 1.0,
  body: () => { const y0 = 0.55, s = new THREE.Shape(); s.moveTo(-2.5, y0); s.lineTo(-2.42, y0); s.absarc(-1.7, y0, 0.72, Math.PI, 0, true); s.lineTo(0.98, y0); s.absarc(1.7, y0, 0.72, Math.PI, 0, true);
    s.lineTo(2.46, y0); s.quadraticCurveTo(2.6, 1.2, 2.44, 1.85); s.lineTo(1.09, 1.85); s.lineTo(1.09, 0.81); s.lineTo(-0.44, 0.81); s.lineTo(-0.44, 1.85); s.lineTo(-2.3, 1.85); s.quadraticCurveTo(-2.52, 1.85, -2.52, 1.6); s.lineTo(-2.5, y0); return s; },
  door: { z0: -0.3, z1: 0.95, y0: 0.95, y1: 1.99, win: [[0.92, 2.03], [0.92, 2.66], [-0.27, 2.66], [-0.27, 2.03]] },
  seat: [0.5, 1.06, 0.3], wheel: [0.5, 1.68, 0.84], cap: [1.4, 1.2]
};
SPEC27cars.tow = Object.assign({}, SPEC27cars.yukon, {
  body: () => { const y0 = 0.55, s = new THREE.Shape(); s.moveTo(-2.5, y0); s.lineTo(-2.42, y0); s.absarc(-1.7, y0, 0.72, Math.PI, 0, true); s.lineTo(0.98, y0); s.absarc(1.7, y0, 0.72, Math.PI, 0, true);
    s.lineTo(2.46, y0); s.quadraticCurveTo(2.6, 1.2, 2.44, 1.85); s.lineTo(1.09, 1.85); s.lineTo(1.09, 0.81); s.lineTo(-0.49, 0.81); s.lineTo(-0.49, 1.85); s.lineTo(-2.3, 1.85); s.quadraticCurveTo(-2.52, 1.85, -2.52, 1.6); s.lineTo(-2.5, y0); return s; },
  door: { z0: -0.35, z1: 0.95, y0: 0.95, y1: 1.99, win: [[0.92, 2.03], [0.92, 2.66], [-0.32, 2.66], [-0.32, 2.03]] },
  seat: [0.5, 1.06, 0.28]
});
SPEC27cars.kart = { door: { z0: -0.85, z1: 0.35, y0: 0.42, y1: 0.98, flap: true, x: 0.93 }, seat: [0, 0.92, -0.3], cap: [0.9, 0.95] };
SPEC27cars.float = { door: { z0: 1.25, z1: 2.4, y0: 0.74, y1: 1.44, flap: true, x: 1.33 }, seat: [0.55, 1.67, 2.2], cap: [1.5, 1.4] }; // the float's driver rides up on the deck, in front of the sign
// headroom: the cast are tall when seated (about 1.55 above the cushion), so the hatch and van greenhouses are stretched upwards:
// every point above y0 moves up, by dy at yTop (the roof's underside) and above. [y0, yTop, dy]
const LIFT27cars = { sedan: [1.62, 2.26, 0.2], van: [1.96, 2.66, 0.32] };
function liftY27cars(kind, y) { const L = LIFT27cars[kind]; if (!L || !(y > L[0])) return y; return y + L[2] * Math.min(1, (y - L[0]) / (L[1] - L[0])); }
function liftGeo27cars(geo, kind) {
  if (!geo || !LIFT27cars[kind] || !geo.attributes || !geo.attributes.position || (geo.userData && geo.userData.lift27)) return geo;
  const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, liftY27cars(kind, P.getY(i)));
  P.needsUpdate = true; geo.userData = geo.userData || {}; geo.userData.lift27 = kind; geo.computeBoundingSphere(); geo.computeBoundingBox(); return geo;
}
// ---------- the door: panel, window, frame, inner trim ----------
function doorParts27cars(kind, sd) {
  const S = SPEC27cars[kind], D = S.door, key = kind + sd; if (CACHE27cars['door' + key]) return CACHE27cars['door' + key];
  const out = { paint: [], glass: [], trim: P23() };
  if (D.flap) { // kart / float: a plain hinged side panel
    const t = 0.07, L = D.z1 - D.z0 - 0.04, h = D.y1 - D.y0, zc = (D.z0 + D.z1) / 2, x = sd * D.x; out.paint.push(bx27cars(t, h, L, x, (D.y0 + D.y1) / 2, zc, 0, 0, 0, 0.025));
    out.trim.box(0.02, h * 0.6, L * 0.8, 0x2a2a30, x - sd * 0.045, (D.y0 + D.y1) / 2, zc); out.trim.box(0.03, 0.04, 0.18, 0xd0d4da, x + sd * 0.045, D.y0 + h * 0.62, D.z0 + 0.22);
  } else {
    const b = 0.08, gap = 0.015, th = 0.18, xc = S.outer - th / 2, z0 = D.z0 + b + gap, z1 = D.z1 - b - gap, y0 = D.y0 + b + gap, y1 = D.y1 - b;
    const sh = shapeOf27cars([[z0, y0], [z1, y0], [z1, y1], [z0, y1], [z0, y0]]), g = side27cars(sh, th, b);
    out.paint.push([g, mtx27cars([sd * xc, 0, 0])]);
    const W = D.win, gx = sd * S.glassX; out.glass.push(pane27cars(W, gx));
    // window frame: top and both sides (bottom is the beltline)
    for (let i = 0; i < W.length - 1; i++) { const [za, ya] = W[i], [zb, yb] = W[i + 1]; if (Math.abs(ya - W[0][1]) < 0.01 && Math.abs(yb - W[0][1]) < 0.01) continue; out.paint.push(bar27cars(gx, za, ya, zb, yb, 0.07, 0.08)); }
    out.paint.push(bar27cars(gx, W[W.length - 1][0], W[W.length - 1][1], W[0][0], W[0][1] - 0.001, 0.07, 0.08));
    // inner trim: a dark door card with an armrest and a handle, so an open door reads from inside
    const ix = sd * (S.outer - th - 0.015), h = D.y1 - D.y0, zc = (D.z0 + D.z1) / 2, L = D.z1 - D.z0;
    out.trim.box(0.03, h * 0.86, L * 0.9, 0x34343c, ix, D.y0 + h * 0.48, zc); out.trim.box(0.09, 0.06, L * 0.5, 0x26262c, ix - sd * 0.05, D.y0 + h * 0.5, zc - L * 0.12);
    out.trim.box(0.03, 0.05, 0.14, 0xc8ccd2, ix - sd * 0.02, D.y0 + h * 0.72, D.z0 + L * 0.72);
  }
  return (CACHE27cars['door' + key] = out);
}
// ---------- the frame around the glass: pillars, roof, plus the glass ----------
function upper27cars(kind, sd) {
  const key = 'up' + kind; if (CACHE27cars[key]) return CACHE27cars[key];
  const S = SPEC27cars[kind], P = [], G = [], gx = S.glassX, D = S.door;
  const mirrorPane = (W, x) => G.push(pane27cars(W, x));
  const frame = (W, x) => { for (let i = 0; i < W.length - 1; i++) { const [za, ya] = W[i], [zb, yb] = W[i + 1]; if (Math.abs(ya - W[0][1]) < 0.01 && Math.abs(yb - W[0][1]) < 0.01) continue; P.push(bar27cars(x, za, ya, zb, yb, 0.07, 0.08)); } P.push(bar27cars(x, W[W.length - 1][0], W[W.length - 1][1], W[0][0], W[0][1] - 0.001, 0.07, 0.08)); };
  if (kind === 'sedan') {
    P.push(bx27cars(1.82, 0.1, 1.62, 0, 2.31, -0.44, 0, 0, 0, 0.045)); // roof
    for (const s of [-1, 1]) {
      P.push(bar27cars(s * 0.86, 0.98, 1.5, 0.33, 2.29, 0.1, 0.1)); // A
      P.push(bx27cars(0.1, 0.72, 0.12, s * 0.89, 1.93, -0.47, 0, 0, 0, 0.03)); // B
      P.push(bar27cars(s * 0.86, -1.21, 2.29, -1.6, 1.56, 0.12, 0.12)); // C
      P.push(bar27cars(s * 0.88, 0.33, 2.27, -1.21, 2.27, 0.08, 0.1)); // roof rail
      mirrorPane([[-0.51, 1.6], [-0.51, 2.24], [-1.19, 2.24], [-1.55, 1.6]], s * gx); // rear side window
    }
    G.push(quad27cars([-0.84, 1.5, 0.97], [0.84, 1.5, 0.97], [0.8, 2.27, 0.34], [-0.8, 2.27, 0.34])); // windshield
    G.push(quad27cars([0.8, 2.27, -1.21], [-0.8, 2.27, -1.21], [-0.84, 1.58, -1.58], [0.84, 1.58, -1.58])); // rear window
  } else if (kind === 'van') {
    P.push(bx27cars(2.3, 0.28, 2.02, 0, 2.8, 1.79, 0, 0, 0, 0.12)); // cab roof
    for (const s of [-1, 1]) P.push(bx27cars(0.16, 0.96, 0.14, s * 1.07, 2.32, 2.73, 0, 0, 0, 0.04)); // A pillars
    G.push(quad27cars([-1.0, 1.88, 2.74], [1.0, 1.88, 2.74], [1.0, 2.68, 2.74], [-1.0, 2.68, 2.74])); // windshield (upright, like the old van)
    P.push(bx27cars(2.1, 0.06, 0.08, 0, 2.66, 2.74, 0, 0, 0, 0.02));
  } else if (kind === 'yukon' || kind === 'tow') {
    const tow = kind === 'tow', zb = tow ? -0.47 : -2.22;
    P.push(bx27cars(2.14, 0.16, (1.12 - zb), 0, 2.79, (1.12 + zb) / 2, 0, 0, 0, 0.07)); // roof
    G.push(quad27cars([-1.0, 2.02, 1.42], [1.0, 2.02, 1.42], [0.96, 2.73, 1.12], [-0.96, 2.73, 1.12])); // windshield
    for (const s of [-1, 1]) {
      P.push(bar27cars(s * 1.0, 1.42, 2.0, 1.12, 2.75, 0.1, 0.1)); // A
      P.push(bx27cars(0.1, 0.72, 0.12, s * 1.0, 2.38, D.z0 - 0.04, 0, 0, 0, 0.03)); // B
      mirrorPane([[1.37, 2.03], [1.12, 2.66], [0.97, 2.66], [0.97, 2.03]], s * gx); // quarter glass ahead of the door
      P.push(bx27cars(0.07, 0.66, 0.06, s * gx, 2.36, 0.955, 0, 0, 0, 0.02));
      if (!tow) {
        P.push(bx27cars(0.1, 0.72, 0.12, s * 1.0, 2.38, -1.36, 0, 0, 0, 0.03)); // C
        P.push(bar27cars(s * 0.98, -2.22, 2.75, -2.37, 2.01, 0.12, 0.12)); // D
        mirrorPane([[-0.4, 2.03], [-0.4, 2.66], [-1.3, 2.66], [-1.3, 2.03]], s * gx); mirrorPane([[-1.42, 2.03], [-1.42, 2.66], [-2.2, 2.66], [-2.33, 2.03]], s * gx);
      } else { P.push(bx27cars(0.36, 0.72, 0.1, s * 0.9, 2.38, -0.47, 0, 0, 0, 0.03)); P.push(bx27cars(0.12, 0.3, 1.9, s * 1.06, 2.12, -1.44, 0, 0, 0, 0.04)); }
    }
    if (!tow) G.push(quad27cars([0.96, 2.73, -2.22], [-0.96, 2.73, -2.22], [-1.0, 2.02, -2.37], [1.0, 2.02, -2.37]));
    else { G.push(quad27cars([0.72, 2.04, -0.47], [-0.72, 2.04, -0.47], [-0.72, 2.7, -0.47], [0.72, 2.7, -0.47])); P.push(bx27cars(1.5, 0.1, 0.1, 0, 2.03, -0.47, 0, 0, 0, 0.03)); P.push(bx27cars(2.2, 0.3, 0.12, 0, 2.12, -2.42, 0, 0, 0, 0.04)); }
  }
  // the passenger door is fixed: its panel, window and frame are part of the body
  if (!D.flap && S.glassX) { const fd = doorParts27cars(kind, -1); for (const [g, m] of fd.paint) P.push([g, new THREE.Matrix4().multiplyMatrices(mtx27cars([0, 0, 0]), m)]); for (const [g, m] of fd.glass) G.push([g, m]); }
  return (CACHE27cars[key] = { paint: P.length ? liftGeo27cars(mergeG27cars(P), kind) : null, glass: G.length ? liftGeo27cars(mergeG27cars(G), kind) : null, trim: (!D.flap && S.glassX) ? doorParts27cars(kind, -1).trim : null });
}
// ---------- the interior: seats, dash, steering wheel, floor ----------
const SEATC27cars = [0x3a3a44, 0x6a4a34, 0x8a8478, 0x30384a];
function interior27cars(kind, v) {
  const key = 'in' + kind + v; if (CACHE27cars[key]) return CACHE27cars[key];
  const S = SPEC27cars[kind], L = P23(), sc = SEATC27cars[v % SEATC27cars.length], sc2 = tone23(sc, 0.75), DK = 0x26262c, FL = 0x2e2e34;
  const [sx, sy, sz] = S.seat, [wx, wy, wz] = S.wheel || [0, 0, 0];
  const seat = (x, y, z, w) => { L.box(w, 0.16, 0.6, sc, x, y - 0.08, z); L.box(w * 0.96, 0.74, 0.16, sc, x, y + 0.36, z - 0.33, -0.18); L.box(w * 0.9, 0.05, 0.5, sc2, x, y + 0.005, z + 0.02); L.box(w * 0.6, 0.2, 0.12, sc, x, y + 0.86, z - 0.44, -0.18); };
  if (kind === 'sedan' || kind === 'yukon' || kind === 'tow' || kind === 'van') {
    const D = S.door, fy = S.floor || D.y0 + 0.02, hw = S.outer - 0.2;
    L.box(hw * 2, 0.05, D.z1 - D.z0, FL, 0, fy, (D.z0 + D.z1) / 2); // floor
    L.box(hw * 2, D.y1 - fy, 0.05, FL, 0, (fy + D.y1) / 2, D.z0 + 0.03); // behind the seats
    L.box(hw * 2, D.y1 - fy, 0.05, FL, 0, (fy + D.y1) / 2, D.z1 - 0.03); // firewall
    L.box(hw * 2 - 0.04, 0.17, 0.4, DK, 0, D.y1 - 0.02, D.z1 - 0.12); // dash top
    L.box(0.56, 0.12, 0.16, 0x1c1c20, wx, D.y1 + 0.08, D.z1 - 0.22); // gauge hood
    for (const k of [-0.11, 0.11]) L.ball(0.07, 0.07, 0.02, 0xdce6f0, wx + k, D.y1 + 0.07, D.z1 - 0.31, true);
    L.box(0.3, 0.16, 0.05, 0x4a5a6a, -0.02, D.y1 - 0.02, D.z1 - 0.33); // radio
    L.box(0.26, 0.26, D.z1 - D.z0 - 0.5, DK, 0, fy + 0.15, (D.z0 + D.z1) / 2 + 0.05); // console
    L.ball(0.055, 0.055, 0.055, 0xc0c0c8, 0, fy + 0.4, sz + 0.3, true); L.cyl(0.02, 0.16, 0x888890, 0, fy + 0.32, sz + 0.3, 0, 0, 0, true);
    seat(sx, sy, sz, 0.6); seat(-sx, sy, sz, 0.6);
    // steering wheel: rim, three spokes, column into the dash
    L.add(new THREE.TorusGeometry(0.2, 0.034, 6, 18), 0x1e1e22, [wx, wy, wz], [1, 1, 1], [-0.42, 0, 0]);
    L.box(0.36, 0.035, 0.03, 0x2a2a30, wx, wy, wz, -0.42); L.box(0.035, 0.18, 0.03, 0x2a2a30, wx, wy - 0.09 * Math.cos(0.42), wz - 0.09 * Math.sin(0.42) * -1, -0.42);
    L.cyl(0.07, 0.06, 0x2a2a30, wx, wy, wz, Math.PI / 2 - 0.42, 0, 0, true);
    L.cyl(0.04, 0.42, 0x222226, wx, wy - 0.1, wz + 0.18, Math.PI / 2 - 0.42 - 0.35, 0, 0, true);
    if (kind === 'sedan') { L.box(1.6, 0.14, 0.52, sc, 0, 1.66, -1.02); L.box(1.6, 0.42, 0.13, sc, 0, 1.92, -1.27, -0.2); L.box(1.5, 0.04, 0.4, sc2, 0, 1.735, -1.0); L.box(1.7, 0.04, 0.34, 0x26262c, 0, 1.6, -1.42); }
    if (kind === 'yukon') { L.box(1.8, 0.14, 0.55, sc, 0, 2.06, -0.95); L.box(1.8, 0.48, 0.13, sc, 0, 2.34, -1.22, -0.18); L.box(1.86, 0.04, 0.85, 0x2a2a30, 0, 2.0, -1.8); }
    if (kind === 'van') { L.box(2.0, 1.2, 0.05, 0x2a2a30, 0, 2.2, 0.83); L.box(0.7, 0.04, 0.5, 0x6a6a72, -0.5, fy + 0.04, 1.0); }
  } else if (kind === 'kart') {
    seat(0, 0.86, -0.3, 0.62); L.add(new THREE.TorusGeometry(0.16, 0.03, 6, 16), 0x1e1e22, [0, 1.12, 0.32], [1, 1, 1], [-0.6, 0, 0]); L.cyl(0.03, 0.4, 0x222226, 0, 1.0, 0.48, Math.PI / 2 - 0.95, 0, 0, true);
    // kit: front wing, rear wing on struts, twin exhausts, a roll hoop behind the seat
    L.box(2.0, 0.07, 0.42, 0x2a2a30, 0, 0.36, 1.86); for (const s of [-1, 1]) { L.box(0.05, 0.22, 0.46, 0x2a2a30, s * 1.0, 0.42, 1.86); L.box(0.06, 0.5, 0.08, 0x2a2a30, s * 0.55, 1.12, -1.5); L.cyl(0.07, 0.5, 0x9a9aa2, s * 0.3, 0.62, -1.82, Math.PI / 2, 0, 0, true); }
    L.box(1.9, 0.07, 0.48, 0x2a2a30, 0, 1.4, -1.56, 0.1); L.add(new THREE.TorusGeometry(0.36, 0.045, 6, 14, Math.PI), 0x9a9aa2, [0, 1.06, -0.72], [1, 1, 1], [0, 0, 0]);
  } else if (kind === 'float') { // bunting along the deck trim: little pennants in party colours, and the driver's peep slot
    const cols = [0xff5050, 0xffd040, 0x40a0ff, 0x60d070, 0xff70c0], cone = new THREE.ConeGeometry(0.12, 0.26, 4); let i = 0;
    for (let z = -2.7; z <= 2.71; z += 0.36) for (const s of [-1, 1]) L.add(cone, cols[i++ % 5], [s * 1.41, 1.33, z], [1, 1, 0.4], [Math.PI, 0, 0]);
    for (let x = -1.2; x <= 1.21; x += 0.4) for (const s of [-1, 1]) L.add(cone, cols[i++ % 5], [x, 1.33, s * 2.91], [1, 1, 0.4], [Math.PI, Math.PI / 2, 0]);
    // the driver's perch on the deck: a seat, a steering wheel on a post, a foot rail
    const [fx, fy2, fz] = S.seat; seat(fx, fy2, fz, 0.62); L.cyl(0.035, 0.5, 0x2a2a30, fx, fy2 + 0.08, fz + 0.62, -0.5, 0, 0, true);
    L.add(new THREE.TorusGeometry(0.17, 0.03, 6, 16), 0x1e1e22, [fx, fy2 + 0.34, fz + 0.52], [1, 1, 1], [-0.75, 0, 0]); L.box(0.7, 0.05, 0.05, 0x9a9aa2, fx, fy2 - 0.02, fz + 0.62);
  }
  const g = new THREE.Group(); const m = merge23(g, L); const geo = m ? m.geometry : null; if (m) g.remove(m);
  return (CACHE27cars[key] = geo);
}
// ---------- a driver for traffic and mission cars (shirt colours vary) ----------
const DRVC27cars = [0x3a6ab0, 0xb04a3a, 0x4a8a4a, 0xd0a040, 0x6a4a9a, 0x2a2a2a, 0xd8d8d8];
function driver27cars(kind, v, cop) {
  const key = 'dr' + kind + v + (cop ? 'c' : ''); if (CACHE27cars[key]) return CACHE27cars[key];
  const S = SPEC27cars[kind], [x, y, z] = S.seat, L = P23(), shirt = cop ? 0x58783a : DRVC27cars[v % DRVC27cars.length], skin = [0xf0c8a0, 0xc89068, 0x8a5a3a, 0xe8b890][v % 4], hair = [0x2a1a10, 0x6a4a20, 0x1a1a1a, 0xc8a050][(v >> 1) % 4];
  L.box(0.46, 0.52, 0.3, shirt, x, y + 0.34, z - 0.18, -0.12); L.ball(0.17, 0.19, 0.17, skin, x, y + 0.82, z - 0.12);
  if (cop) L.box(0.38, 0.1, 0.4, 0x2a3a20, x, y + 0.98, z - 0.1); else L.ball(0.175, 0.1, 0.18, hair, x, y + 0.93, z - 0.15);
  for (const s of [-1, 1]) L.box(0.11, 0.11, 0.44, shirt, x + s * 0.2, y + 0.42, z + 0.12, -0.5);
  const g = new THREE.Group(); const m = merge23(g, L); const geo = m ? m.geometry : null; if (m) g.remove(m);
  return (CACHE27cars[key] = geo);
}
// ---------- wheels: rounded tyre, five-spoke rim, hub, lugs; one merged mesh per wheel ----------
function wheelGeo27cars(r, side) {
  const key = 'wh' + r.toFixed(2) + side; if (CACHE27cars[key]) return CACHE27cars[key];
  const L = P23(), w = 0.2, ri = r * 0.64, TY = 0x1c1c20, RIM = 0xc4c8d0, DK = 0x2c2c32;
  const prof = [[ri, -w], [r * 0.88, -w], [r * 0.97, -w * 0.78], [r, -w * 0.42], [r, w * 0.42], [r * 0.97, w * 0.78], [r * 0.88, w], [ri, w]].map(p => new THREE.Vector2(p[0], p[1]));
  const lathe = new THREE.LatheGeometry(prof, 14); lathe.rotateZ(-Math.PI / 2);
  L.add(lathe, TY, [0, 0, 0]);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; L.box(w * 1.5, 0.05, 0.13, 0x2a2a2e, 0, Math.cos(a) * (r + 0.004), Math.sin(a) * (r + 0.004), a); } // tread blocks: show the spin
  L.cyl(ri * 0.99, w * 1.7, DK, 0, 0, 0, 0, 0, Math.PI / 2); // rim barrel
  L.cyl(ri, 0.05, RIM, side * w * 0.62, 0, 0, 0, 0, Math.PI / 2); // rim face
  L.add(new THREE.TorusGeometry(ri * 0.97, 0.035, 4, 14), 0xe0e4ea, [side * w * 0.7, 0, 0], [1, 1, 1], [0, Math.PI / 2, 0]);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; L.box(0.05, ri * 0.82, 0.075, 0xe4e8ee, side * w * 0.72, Math.cos(a) * ri * 0.45, Math.sin(a) * ri * 0.45, a); }
  L.cyl(r * 0.17, 0.08, 0xb8bcc4, side * w * 0.76, 0, 0, 0, 0, Math.PI / 2, true);
  for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * Math.PI * 2; L.box(0.03, 0.05, 0.05, 0x7a7e86, side * w * 0.8, Math.cos(a) * r * 0.27, Math.sin(a) * r * 0.27); }
  const g = new THREE.Group(); const m = merge23(g, L); const geo = m.geometry; g.remove(m);
  const ol = new THREE.LatheGeometry([[ri * 1.02, -w * 0.9], [r * 0.9, -w], [r, -w * 0.45], [r, w * 0.45], [r * 0.9, w], [ri * 1.02, w * 0.9]].map(p => new THREE.Vector2(p[0], p[1])), 12); ol.rotateZ(-Math.PI / 2);
  CACHE27cars[key + 'o'] = ol;
  return (CACHE27cars[key] = geo);
}
function rewheel27cars(g, live) {
  const W = g.userData.wheels; if (!W) return; const det = g.userData.det23 || [];
  for (const p of W) { const sp = p.userData && p.userData.spin, r = p.userData && p.userData.r; if (!sp || !r) continue; const side = Math.sign(p.position.x) || 1;
    for (const o of sp.children.slice()) { if (o.isMesh) { sp.remove(o); const i = det.indexOf(o); if (i >= 0) det.splice(i, 1); } }
    const m = new THREE.Mesh(wheelGeo27cars(r, side), vcm23()); m.castShadow = true; m.receiveShadow = true; m.userData.wheel27 = true; m.userData.noOutline = true; sp.add(m); M27cars.wheels++;
    // the outline follows the tyre only (cheaper than outlining every spoke and lug); parked cars have no outlines
    if (!live) continue; const ol = new THREE.Mesh(CACHE27cars['wh' + r.toFixed(2) + side + 'o'], OUTLINE_MAT); ol.userData.isOutline = true; ol.castShadow = false; ol.receiveShadow = false; ol.visible = settings.quality > 0; m.add(ol); OUTLINES.push(ol); }
}
// ---------- move triangles of a merged detail mesh that sit in a box (door region) into a new mesh ----------
function splitTris27cars(mesh, test, xf) {
  const g = mesh.geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, n = P.count; if (!C) return null;
  const keep = [], take = [];
  for (let t = 0; t < n; t += 3) { const cx = (P.getX(t) + P.getX(t + 1) + P.getX(t + 2)) / 3, cy = (P.getY(t) + P.getY(t + 1) + P.getY(t + 2)) / 3, cz = (P.getZ(t) + P.getZ(t + 1) + P.getZ(t + 2)) / 3;
    const ext = Math.max(P.getZ(t), P.getZ(t + 1), P.getZ(t + 2)) - Math.min(P.getZ(t), P.getZ(t + 1), P.getZ(t + 2)); const r = test(cx, cy, cz, ext); if (r === 1) take.push(t); else if (r !== -1) keep.push(t); }
  if (!take.length) return null;
  const build = (list, off) => { const pos = new Float32Array(list.length * 9), nor = new Float32Array(list.length * 9), col = new Float32Array(list.length * 9);
    list.forEach((t, i) => { for (let k = 0; k < 3; k++) { const s = t + k, d = (i * 3 + k) * 3; pos[d] = P.getX(s) - off[0]; pos[d + 1] = P.getY(s) - off[1]; pos[d + 2] = P.getZ(s) - off[2]; nor[d] = N.getX(s); nor[d + 1] = N.getY(s); nor[d + 2] = N.getZ(s); col[d] = C.getX(s); col[d + 1] = C.getY(s); col[d + 2] = C.getZ(s); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeBoundingSphere(); return geo; };
  const kept = build(keep, [0, 0, 0]), moved = build(take, xf); mesh.geometry = kept; return moved;
}
// concatenate vertex-coloured geometries (non-indexed)
function concatC27cars(list) {
  list = list.filter(Boolean); let n = 0; for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let off = 0;
  for (const g of list) { pos.set(g.attributes.position.array, off * 3); nor.set(g.attributes.normal.array, off * 3); col.set(g.attributes.color.array, off * 3); off += g.attributes.position.count; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeBoundingSphere(); return geo;
}
function geoOfP23cars(L) { const g = new THREE.Group(); const m = merge23(g, L); if (!m) return null; g.remove(m); return m.geometry; }
// translate the triangles of a geometry that pass a test
function moveTris27cars(geo, test) {
  const P = geo.attributes.position, n = P.count; let moved = 0;
  if (P.isInterleavedBufferAttribute || P.itemSize !== 3) {
    for (let t = 0; t < n; t += 3) { const cx = (P.getX(t) + P.getX(t + 1) + P.getX(t + 2)) / 3, cy = (P.getY(t) + P.getY(t + 1) + P.getY(t + 2)) / 3, cz = (P.getZ(t) + P.getZ(t + 1) + P.getZ(t + 2)) / 3;
      const d = test(cx, cy, cz); if (!d) continue; moved++; for (let k = 0; k < 3; k++) P.setXYZ(t + k, P.getX(t + k) + d[0], P.getY(t + k) + d[1], P.getZ(t + k) + d[2]); }
  } else {
    const a = P.array;
    for (let t = 0; t < n; t += 3) { const i = t * 3; const d = test((a[i] + a[i + 3] + a[i + 6]) / 3, (a[i + 1] + a[i + 4] + a[i + 7]) / 3, (a[i + 2] + a[i + 5] + a[i + 8]) / 3); if (!d) continue; moved++;
      for (let k = 0; k < 9; k += 3) { a[i + k] += d[0]; a[i + k + 1] += d[1]; a[i + k + 2] += d[2]; } }
  }
  if (moved) { P.needsUpdate = true; geo.computeBoundingSphere(); } return moved;
}
// ---------- lamps, grille and plates sat inside the rounded nose and tail (the bevelled body is fuller than the old box): bring them to the surface ----------
const LAMPDZ27cars = {};
function lampFix27cars(g, otype) {
  const kind = kind27cars(otype), body = g.userData.body; if (!body || !(kind === 'sedan' || kind === 'van' || kind === 'yukon' || kind === 'tow')) return;
  const b0 = body.children[0]; if (!b0 || !b0.isMesh || b0.geometry.type !== 'ExtrudeGeometry' && !b0.userData.body27) return;
  const heads = body.children.filter(o => o.isMesh && o.material === HEAD_MAT && o.geometry !== G23.box && o.scale.x > 0.3 && Math.abs(o.position.z) > 1), tails = body.children.filter(o => o.isMesh && (o.material === TAIL_MAT || o.material === g.userData.tail13) && o.scale.x > 0.3 && Math.abs(o.position.z) > 1);
  if (!heads.length || !tails.length) return;
  const hz = heads[0].position.z, tz = tails[0].position.z, hy = heads[0].position.y, ty = tails[0].position.y;
  let D = LAMPDZ27cars[kind];
  if (!D) { const P = b0.geometry.attributes.position; let zF = -9, zR = 9;
    const scan = (y0, win, f, zt) => { let best = null; for (let i = 0; i < P.count; i++) { if (Math.abs(P.getX(i)) > 1.02 || Math.abs(P.getY(i) - y0) >= win) continue; const z = P.getZ(i); if (Math.abs(z - zt) > 0.6) continue; best = best === null ? z : f(best, z); } return best; };
    zF = scan(hy, 0.12, Math.max, hz) ?? scan(hy, 0.9, Math.max, hz) ?? -9; zR = scan(ty, 0.12, Math.min, tz) ?? scan(ty, 0.9, Math.min, tz) ?? 9;
    D = LAMPDZ27cars[kind] = [Math.max(0, zF - (hz + 0.05) + 0.012), Math.min(0, zR - (tz - 0.05) - 0.012)]; }
  const [dF, dR] = D; if (!dF && !dR) return;
  for (const o of heads) o.position.z += dF; for (const o of tails) o.position.z += dR;
  const zcutF = hz - 0.16, zcutR = tz + 0.16;
  for (const o of (g.userData.det23 || [])) { if (!o.isMesh || o.parent !== body) continue;
    if (o.geometry === G23.box) { o.position.z += o.position.z > 0 ? dF : dR; continue; } // plates
    moveTris27cars(o.geometry, (x, y, z) => z > zcutF ? [0, 0, dF] : z < zcutR ? [0, 0, dR] : null); }
  for (const o of body.children) if (o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && Math.abs(o.position.z) > 1.8 && Math.abs(o.position.x) < 0.5) o.position.z += o.position.z > 0 ? dF : dR; // rear stickers
  M27cars.lampFix = (M27cars.lampFix || 0) + 1;
}
// ---------- the live car: opening, door, glass, interior ----------
const BODYGEO27cars = {};
function live27cars(g, otype, color) {
  const kind = kind27cars(otype), body = g.userData.body; if (!kind || !body) return;
  const S = SPEC27cars[kind], D = S.door, sd = 1, type = (VEH[otype] && VEH[otype].mesh) || otype; M27cars.kinds[kind] = (M27cars.kinds[kind] || 0) + 1;
  const b0 = body.children[0], paint = b0 && b0.material, det = g.userData.det23 || (g.userData.det23 = []);
  const glassy = !D.flap;
  const v = (Math.abs((color ?? (VEH[otype] && VEH[otype].col) ?? 0) | 0) >> 3) % 4;
  if (glassy) {
    // 1. the body gets the opening for the front seats
    b0.geometry = BODYGEO27cars[kind] || (BODYGEO27cars[kind] = liftGeo27cars(side27cars(S.body(), S.width, S.bevel), kind)); b0.userData.body27 = true; b0.scale.set(1, 1, 1); b0.position.set(0, 0, 0); b0.rotation.set(0, 0, 0);
    // 2. the old solid cabin, roof panel and painted window panels go; the new frame and glass go in
    const near = (a, b) => Math.abs(a - b) < 0.03, drop = [];
    for (const o of body.children) { if (!o.isMesh || o === b0) continue; const s = o.scale;
      if (kind === 'sedan' && (o.geometry.type === 'ExtrudeGeometry' || (near(s.y, 0.1) && o.position.y > 2.2 && s.x > 1.5 && s.x < 1.9))) drop.push(o);
      if (kind !== 'sedan' && ((near(s.x, 2.1) && near(s.y, 1.0)) || (near(s.x, 2.0) && near(s.y, 0.8) && near(s.z, 0.1)))) drop.push(o); }
    for (const o of drop) body.remove(o);
    if (LIFT27cars[kind]) { // headroom: raise whatever sits up on the old roof (light bars, signs, the merged detail)
      const L0 = det[0] && det[0].isMesh && det[0].material === vcm23() && det[0].parent === body ? det[0] : null;
      for (const o of body.children) { if (o === b0) continue; if (o === L0) liftGeo27cars(o.geometry, kind); else if (o.position.y > LIFT27cars[kind][0]) o.position.y = liftY27cars(kind, o.position.y); } }
    const cabMat = type === 'cruiser' ? (typeof mat18 === 'function' ? mat18(0xf0f0e8, 'PAINT18') : M(0xf0f0e8)) : paint;
    const U = upper27cars(kind, sd);
    if (U.paint) { const m = new THREE.Mesh(U.paint, cabMat); m.castShadow = true; m.receiveShadow = true; body.add(m); addOutlines(m, true); m.userData.noOutline = true; m.userData.upper27 = true; }
    if (U.glass) { const m = new THREE.Mesh(U.glass, GLASS27cars); m.userData.noOutline = true; m.userData.noMerge = true; m.renderOrder = 2; body.add(m); M27cars.glass++; }
    // 3. move the parts of the old body: tow light bar onto the new cab, van signs off the cab door, wipers and mirrors to the new windshield
    for (const o of body.children) { if (!o.isMesh) continue;
      if (kind === 'tow' && near(o.scale.x, 0.4) && near(o.scale.y, 0.8) && o.position.y > 2.8) o.position.set(0, 3.02, 0.35);
      if (kind === 'van' && o.geometry && o.geometry.type === 'PlaneGeometry' && Math.abs(Math.abs(o.position.x) - 1.16) < 0.05) { o.position.z = -0.95; o.scale.setScalar(0.82); } }
    const Ld = det[0] && det[0].isMesh && det[0].material === vcm23() && det[0].parent === body ? det[0] : null;
    if (Ld) {
      if (kind === 'yukon' || kind === 'tow') moveTris27cars(Ld.geometry, (x, y, z) => (Math.abs(x) < 0.95 && y > 1.7 && y < 1.95 && z > 1.8 && z < 2.4) ? [0, 0.2, -0.62] : (kind === 'tow' && Math.abs(x) > 1.15 && y > 1.8 && y < 2.3 && z > 1.7 && z < 2.3) ? [0, 0, -0.8] : null);
      if (kind === 'van') moveTris27cars(Ld.geometry, (x, y, z) => (Math.abs(x) < 0.95 && y > 1.7 && y < 1.9 && z > 2.6) ? [0, 0.16, 0.1] : null);
    }
    // 4. the driver's door on its hinge; the badge, handle, mirror and seams on that panel come with it
    const hx = sd * (S.outer - 0.03), hz = D.z1, pivot = new THREE.Group(); pivot.position.set(hx, 0, hz); pivot.name = 'door27'; body.add(pivot);
    const DP = doorParts27cars(kind, sd), dpg = CACHE27cars['dpg' + kind] || (CACHE27cars['dpg' + kind] = liftGeo27cars(mergeG27cars(DP.paint), kind)), dgg = CACHE27cars['dgg' + kind] || (CACHE27cars['dgg' + kind] = liftGeo27cars(mergeG27cars(DP.glass), kind));
    const dm = new THREE.Mesh(dpg, paint); dm.position.set(-hx, 0, -hz); dm.castShadow = true; dm.receiveShadow = true; dm.userData.door27 = true; pivot.add(dm);
    const dg = new THREE.Mesh(dgg, GLASS27cars); dg.position.set(-hx, 0, -hz); dg.userData.noOutline = true; dg.userData.noMerge = true; dg.renderOrder = 2; pivot.add(dg);
    let moved = null; const ys = kind === 'sedan' ? 0.897 : kind === 'van' ? -9 : 1.043, hw = kind === 'sedan' ? 1.05 : 1.15;
    if (Ld) moved = splitTris27cars(Ld, (cx, cy, cz) => {
      if (cx * sd < S.outer - 0.13) return 0;
      if (Math.abs(cy - ys) < 0.05 && Math.abs(cx * sd - (hw + 0.02)) < 0.04) return -1; // the long rub strip on this side: rebuilt in pieces below
      return (cz > D.z0 - 0.03 && cz < D.z1 + 0.03 && cy > D.y0 - 0.06 && cy < 2.95) ? 1 : 0; }, [hx, 0, hz]);
    const ddKey = 'dd' + kind; let dd = CACHE27cars[ddKey];
    if (dd === undefined) { const T = P23(); for (const e of DP.trim) T.push(e.slice()); if (ys > 0) T.box(0.035, 0.07, D.z1 - D.z0 - 0.06, 0x2a2a2e, sd * (hw + 0.02), ys, (D.z0 + D.z1) / 2); for (const e of T) e[2] = [e[2][0] - hx, e[2][1], e[2][2] - hz]; dd = CACHE27cars[ddKey] = liftGeo27cars(geoOfP23cars(T), kind); }
    const dgeo = moved ? concatC27cars([dd, moved]) : dd; if (dgeo) { const m = new THREE.Mesh(dgeo, vcm23()); m.userData.noOutline = true; m.receiveShadow = true; pivot.add(m); }
    g.userData.door27 = { pivot, side: sd > 0 ? 'L' : 'R', open: 0, dir: -sd, max: 1.15, hinge: [hx, 0, hz], len: D.z1 - D.z0, kind };
    // 5. the interior, the fixed passenger door's inside, and the rub strip around the opening
    const ik = 'in2' + kind + v; let ig = CACHE27cars[ik];
    if (!ig) { const T = P23(); if (U.trim) for (const e of U.trim) T.push(e); if (ys > 0) { const zf = kind === 'sedan' ? 1.53 : 1.8, zr = -zf; T.box(0.035, 0.07, zf - D.z1 - 0.03, 0x2a2a2e, sd * (hw + 0.02), ys, (zf + D.z1 + 0.03) / 2); T.box(0.035, 0.07, D.z0 - zr - 0.03, 0x2a2a2e, sd * (hw + 0.02), ys, (zr + D.z0 - 0.03) / 2); }
      ig = CACHE27cars[ik] = liftGeo27cars(concatC27cars([interior27cars(kind, v), geoOfP23cars(T)]), kind); }
    const im = new THREE.Mesh(ig, vcm23()); im.userData.noOutline = true; im.receiveShadow = true; im.userData.int27 = true; body.add(im); det.push(im); M27cars.interiors++;
  } else {
    // kart and float: a hinged side flap (the kart's nerf panel, the float's skirt hatch), and the kit
    const hx = sd * D.x, hz = D.z1, pivot = new THREE.Group(); pivot.position.set(hx, 0, hz); pivot.name = 'door27'; body.add(pivot);
    const DP = doorParts27cars(kind, sd), dpg = CACHE27cars['dpg' + kind] || (CACHE27cars['dpg' + kind] = mergeG27cars(DP.paint));
    const dm = new THREE.Mesh(dpg, kind === 'float' ? M(0xffd866) : paint); dm.position.set(-hx, 0, -hz); dm.castShadow = true; dm.userData.door27 = true; pivot.add(dm);
    const ddKey = 'dd' + kind; let dd = CACHE27cars[ddKey]; if (dd === undefined) { const T = P23(); for (const e of DP.trim) T.push([e[0], e[1], [e[2][0] - hx, e[2][1], e[2][2] - hz], e[3], e[4]]); dd = CACHE27cars[ddKey] = geoOfP23cars(T); }
    if (dd) { const m = new THREE.Mesh(dd, vcm23()); m.userData.noOutline = true; pivot.add(m); }
    g.userData.door27 = { pivot, side: sd > 0 ? 'L' : 'R', open: 0, dir: -sd, max: kind === 'kart' ? 1.3 : 1.15, hinge: [hx, 0, hz], len: D.z1 - D.z0, kind };
    const ig = interior27cars(kind, v); if (ig) { const im = new THREE.Mesh(ig, vcm23()); im.userData.noOutline = kind === 'float'; im.receiveShadow = true; im.userData.int27 = true; body.add(im); if (kind === 'float') det.push(im); }
    if (kind === 'kart') { const bt = body.children.find(o => !o.isMesh && o !== pivot && Math.abs(o.scale.x - 0.55) < 0.02); if (bt) g.userData.bot27 = bt; } // the mascot driver: steps aside while you drive
  }
  g.userData.seat27 = { x: S.seat[0], y: S.seat[1], z: S.seat[2] };
  g.userData.kind27 = kind; g.userData.glass27 = true; M27cars.doors++;
  // 6. a driver silhouette for traffic and mission cars (hidden in the player's car and in parked hidden rides; shown by the frame update)
  if (glassy) { const dgeo = driver27cars(kind, (v * 3 + (M27cars.live % 7)) % 7, type === 'cruiser'); if (dgeo) { const m = new THREE.Mesh(dgeo, vcm23()); m.userData.noOutline = true; m.userData.drv27 = true; m.visible = false; body.add(m); g.userData.drv27 = m; } }
  // 7. lights: indicators split into left and right with their own material, reverse lights
  lights27cars(g);
}
function lights27cars(g) {
  const body = g.userData.body, det = g.userData.det23 || []; if (typeof AMB23 === 'undefined') return;
  const amb = det.find(o => o && o.isMesh && o.material === AMB23 && o.parent === body);
  if (amb) {
    const mk = sgn => { const P = amb.geometry.attributes.position, N = amb.geometry.attributes.normal, list = [];
      for (let t = 0; t < P.count; t += 3) { const cx = (P.getX(t) + P.getX(t + 1) + P.getX(t + 2)) / 3; if (Math.sign(cx) === sgn) list.push(t); }
      const pos = new Float32Array(list.length * 9), nor = new Float32Array(list.length * 9); list.forEach((t, i) => { for (let k = 0; k < 9; k++) { pos[i * 9 + k] = P.array[t * 3 + k]; nor[i * 9 + k] = N.array[t * 3 + k]; } });
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.computeBoundingSphere();
      const m = new THREE.Mesh(geo, AMB23.clone()); m.userData.noOutline = true; m.userData.det23 = true; body.add(m); det.push(m); return m; };
    const L = mk(1), R = mk(-1); body.remove(amb); det.splice(det.indexOf(amb), 1); g.userData.ind27 = [L, R];
  }
  const tails = body.children.filter(o => o.isMesh && (o.material === TAIL_MAT || o.material === g.userData.tail13) && o.scale.x > 0.3 && Math.abs(o.position.z) > 1);
  if (tails.length) { const L = P23(); for (const t of tails) { const sx = Math.sign(t.position.x) || 1; L.box(0.14, 0.1, 0.03, 0xffffff, t.position.x - sx * 0.3, t.position.y - 0.02, t.position.z - 0.085); }
    const geo = geoOfP23cars(L); if (geo) { geo.deleteAttribute('color'); const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xe8e8e4, emissive: 0xffffff, emissiveIntensity: 0 })); m.userData.noOutline = true; body.add(m); det.push(m); g.userData.rev27 = m; } }
  M27cars.lights++;
}
// ---------- hooks: makeCar marks a live build; buildCarMesh does the work ----------
const LIVELIST27cars = [];
{
  const _bcm = buildCarMesh;
  buildCarMesh = function (otype, color) {
    const g = _bcm.apply(this, arguments);
    try { lampFix27cars(g, otype); } catch (e) { err27cars(e); }
    try { rewheel27cars(g, LIVE27cars > 0); } catch (e) { err27cars(e); }
    if (LIVE27cars > 0) { try { live27cars(g, otype, color); M27cars.live++; } catch (e) { err27cars(e); } }
    else { M27cars.parked++; PARKED27cars.push(g); }
    return g;
  };
  const _mc = makeCar;
  makeCar = function (type, x, z, yaw, color) {
    LIVE27cars++; let c; try { c = _mc.apply(this, arguments); } finally { LIVE27cars--; }
    try { if (c && c.mesh) { c.kind27 = c.mesh.userData.kind27 || kind27cars(type); const S = SPEC27cars[c.kind27]; c.cap27 = S ? S.cap : null; c.r27 = { ro: 0, rv: 0, pi: 0, pv: 0, vF: 0 }; LIVELIST27cars.push(c); } } catch (e) { err27cars(e); }
    return c;
  };
}
const PARKED27cars = [];
// ---------- driving: steering, springs, bounce, capsule collision ----------
const CTL27cars = { throttle: 0, brake: 0, steer: 0, hand: 0 }, CAPO27cars = { x: 0, z: 0 };
const KSPR27cars = { sedan: 1, van: 1.35, yukon: 1.2, tow: 1.2, kart: 0.45, float: 1.3 };
{
  const _dc = driveCar;
  driveCar = function (c, dt, ctl, mods) {
    let use = ctl;
    const pl = c === car && c.kind27 && ctl;
    if (pl) { try {
      const vF0 = c.vx * Math.sin(c.yaw) + c.vz * Math.cos(c.yaw), sp = Math.abs(vF0);
      let f = 1;
      if (!ctl.hand && sp > 14) { const full = 0.62 / (1 + sp * 0.035) * sp * sp / 2.6; f = Math.min(1, 62 / Math.max(1, full)); if (f < 0.999) M27cars.steerCap++; }
      CTL27cars.throttle = ctl.throttle; CTL27cars.brake = ctl.brake; CTL27cars.hand = ctl.hand; CTL27cars.steer = (ctl.steer || 0) * f; use = CTL27cars;
      if (Math.abs(use.steer) < Math.abs(c.steer || 0) - 0.02) c.steer = lerp(c.steer, use.steer, Math.min(1, dt * 5)); // quicker return to centre
    } catch (e) { err27cars(e); use = ctl; } }
    let imp = _dc.call(this, c, dt, use, mods);
    try {
      const ud = c.mesh && c.mesh.userData, B = ud && ud.body; if (!B || !c.r27) return imp;
      const st = c.r27, h = Math.min(dt, 0.05), vF = c.vx * Math.sin(c.yaw) + c.vz * Math.cos(c.yaw), k = KSPR27cars[c.kind27] || 1;
      let tR = 0, tP = 0;
      if (h > 0) { const lat = (c.yawRate || 0) * vF, lon = clamp((vF - st.vF) / h, -60, 60);
        if (!(c.air > 0.05)) { tR = clamp(lat * 0.0032 * k, -0.14, 0.14); tP = clamp(-lon * 0.0024 * k, -0.085, 0.085); }
        st.rv += ((tR - st.ro) * 95 - st.rv * 10) * h; st.ro += st.rv * h; st.pv += ((tP - st.pi) * 80 - st.pv * 9) * h; st.pi += st.pv * h; }
      st.vF = vF;
      B.rotation.z += st.ro - (c.roll || 0); B.rotation.x += st.pi - (c.pitch || 0);
      if (c !== car) { c.bv = (c.bv || 0) + (-(c.bounce || 0) * 60 - (c.bv || 0) * 6) * h; c.bounce = (c.bounce || 0) + c.bv * h; B.position.y = c.bounce * 0.15; }
      else if (!(c.air > 0.05) && Math.abs(vF) > 4 && typeof onRoad === 'function' && !onRoad(c.x, c.z, 5)) c.bv += (Math.random() - 0.5) * Math.min(1.2, Math.abs(vF) * 0.05); // rougher off the road
      // capsule: two more circles at the nose and the tail keep the long body out of walls
      if (pl && c.cap27 && !P.onFoot) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), [off, rr] = c.cap27;
        for (const s of [1, -1]) { CAPO27cars.x = c.x + fx * off * s; CAPO27cars.z = c.z + fz * off * s; const ox = CAPO27cars.x, oz = CAPO27cars.z; const i2 = collideStatic(CAPO27cars, rr, c);
          const dx = CAPO27cars.x - ox, dz = CAPO27cars.z - oz; if (dx || dz) { c.x += dx; c.z += dz; M27cars.capHits++; } if (i2 > imp) imp = i2; }
        c.mesh.position.x = c.x; c.mesh.position.z = c.z; }
    } catch (e) { err27cars(e); }
    return imp;
  };
}
// ---------- tyre smoke on drifts, dust off the road, skid marks that follow the ground ----------
const PUFF27cars = { list: [], i: 0, t: 0 };
function puff27cars(x, y, z, col, s, life) {
  try {
    if (!PUFF27cars.list.length) for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(geoSph, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.userData.noOutline = true; m.userData.noMerge = true; world.add(m); PUFF27cars.list.push({ m, t: 0, life: 1, s: 1, vy: 0 }); }
    const p = PUFF27cars.list[PUFF27cars.i]; PUFF27cars.i = (PUFF27cars.i + 1) % PUFF27cars.list.length;
    p.m.position.set(x, y, z); p.m.material.color.setHex(col); p.t = 0; p.life = life; p.s = s; p.vy = 0.8 + Math.random() * 0.6; p.m.visible = true; p.m.scale.setScalar(s * 0.5);
  } catch (e) { err27cars(e); }
}
function tickPuffs27cars(dt) { for (const p of PUFF27cars.list) { if (!p.m.visible) continue; p.t += dt; const k = p.t / p.life; if (k >= 1) { p.m.visible = false; continue; } p.m.position.y += p.vy * dt; p.m.scale.setScalar(p.s * (0.5 + k * 1.6)); p.m.material.opacity = 0.5 * (1 - k); } }
function wheelFx27cars(dt) {
  if (P.onFoot || !car || !car.mesh || car.dead5 || (typeof IN7 !== 'undefined' && IN7.room)) return;
  const sp = Math.hypot(car.vx, car.vz); if (car.air > 0.05 || sp < 4) return;
  PUFF27cars.t -= dt; if (PUFF27cars.t > 0) return;
  const off = typeof onRoad === 'function' ? !onRoad(car.x, car.z, 5) : false, drift = (car.drift || 0) > 4.5 || (CTL27cars.hand && sp > 9);
  if (!off && !drift) return;
  const fx = Math.sin(car.yaw), fz = Math.cos(car.yaw), rx = Math.cos(car.yaw), rz = -Math.sin(car.yaw), back = -(car.r || 2) * 0.7;
  const gy = typeof gH21 === 'function' ? gH21(car.x, car.z) : 0;
  for (const s of [-0.95, 0.95]) puff27cars(car.x + fx * back + rx * s, (car.y || gy) + 0.35, car.z + fz * back + rz * s, off ? 0xc0aa82 : 0xe8e8ea, off ? 0.9 + sp * 0.03 : 1.1, off ? 0.9 : 1.2);
  if (off) M27cars.dust++; else M27cars.smoke++;
  PUFF27cars.t = off ? 0.09 - Math.min(0.04, sp * 0.0015) : 0.06;
}
if (typeof skid12 === 'function') {
  const _sk = skid12, _mk = new THREE.Matrix4(), _pk = new THREE.Vector3(), _qk = new THREE.Quaternion(), _sk3 = new THREE.Vector3();
  skid12 = function (x, z, x0, z0) {
    const i0 = P12.skidI; _sk(x, z, x0, z0);
    try { if (P12.skid && P12.skidI !== i0) { const i = i0; P12.skid.getMatrixAt(i, _mk); _mk.decompose(_pk, _qk, _sk3);
        const off = typeof onRoad === 'function' && !onRoad((x + x0) / 2, (z + z0) / 2, 4);
        if (off) _sk3.set(0, 0, 0); else _pk.y = 0.15 + (typeof gH21 === 'function' ? gH21(_pk.x, _pk.z) : 0);
        _mk.compose(_pk, _qk, _sk3); P12.skid.setMatrixAt(i, _mk); P12.skid.instanceMatrix.needsUpdate = true; M27cars.skids++; } } catch (e) { err27cars(e); }
  };
}
// ---------- per frame: lights, drivers, puffs ----------
let FR27cars = { t: 0, prune: 0 };
function frame27cars(dt) {
  tickPuffs27cars(dt); wheelFx27cars(dt);
  FR27cars.prune -= dt; if (FR27cars.prune < 0) { FR27cars.prune = 1; for (let i = LIVELIST27cars.length - 1; i >= 0; i--) { const c = LIVELIST27cars[i]; if (!c.mesh || !c.mesh.parent) LIVELIST27cars.splice(i, 1); } }
  const blink = ((typeof T === 'number' ? T : 0) * 3) % 2 < 1, cx = camera.position.x, cz = camera.position.z;
  for (const c of LIVELIST27cars) {
    const ud = c.mesh.userData; if (!c.mesh.visible) continue;
    const near = Math.abs(c.x - cx) < 80 && Math.abs(c.z - cz) < 80;
    const vF = c.vx * Math.sin(c.yaw) + c.vz * Math.cos(c.yaw), dead = c.dead5 || c.wreckT > 0;
    if (ud.rev27) { const on = !dead && vF < -0.4; const m = ud.rev27.material; m.emissiveIntensity = on ? 1.6 : 0; }
    if (ud.ind27) { let l = false, r = false;
      if (!dead) { if (c === car) { if (c.hp < 25) l = r = true; }
        else if ((c.wait13 || 0) > 0.7 || (c.stuck || 0) > 0.6 || c.rev > 0) l = r = true;
        else if (Math.abs(vF) > 0.8 && Math.abs(c.steer || 0) > 0.3) { if (c.steer > 0) r = true; else l = true; } }
      ud.ind27[0].material.emissiveIntensity = l && blink ? 1.9 : 0.25; ud.ind27[1].material.emissiveIntensity = r && blink ? 1.9 : 0.25; }
    if (ud.bot27) { const r = P.rig && P.rig.root, sit = c === car && !P.onFoot && !!r && r.visible && Math.abs(r.position.x - c.x) < 1.6 && Math.abs(r.position.z - c.z) < 1.6; if (ud.bot27.visible === sit) ud.bot27.visible = !sit; }
    const d = ud.drv27; if (d) { const show = near && (c !== car || (!P.onFoot && P.rig && P.rig.root && !P.rig.root.visible)) && !c.hid10 && !dead && d.material === vcm23() && !(c.hitch10); if (d.visible !== show) { d.visible = show; if (show) M27cars.drivers++; } }
  }
}
{ const _u = updateHR; updateHR = function (dt) { _u.apply(this, arguments); try { frame27cars(dt); } catch (e) { err27cars(e); } }; }
// ---------- damage: dent, sagging bumper and popped hood placed on each body (they sat inside vans and trucks, above karts) ----------
const DMG27cars = { sedan: { dent: [1.6, 1.45], bump: [0.6, 2.27], hood: [1.72, 1.35, -0.55] }, van: { dent: [1.25, 2.96, 1], bump: [0.72, 3.02], hood: [1.15, 3.0, 0.4] }, yukon: { dent: [2.02, 1.95], bump: [0.72, 2.74], hood: [2.15, 1.9, -0.5] },
  tow: { dent: [2.02, 1.95], bump: [0.72, 2.74], hood: [2.15, 1.9, -0.5] }, kart: { dent: [0.9, 1.05, 0, 0.55], bump: [0.4, 1.9], hood: [1.32, -1.45, 0.45, 0.8] }, float: { dent: [1.68, 0.75], bump: [0.85, 2.98], hood: [1.72, -2.2, 0.35] } };
{
  const _ud = updateCarDamage;
  updateCarDamage = function (c, dt) {
    const B = c && c.mesh && c.mesh.userData.body, n0 = B ? B.children.length : 0, st0 = (c && c.dmgStage) || 0;
    const r = _ud.apply(this, arguments);
    try {
      if (B && (c.dmgStage || 0) > st0 && B.children.length > n0) {
        const kind = c.kind27 || kind27cars(c.type), T = DMG27cars[kind]; if (!T) return r;
        const paint = B.children[0] && B.children[0].material, col = paint && paint.color ? paint.color.getHex() : 0x888888, near = (a, b) => Math.abs(a - b) < 0.02;
        for (const o of B.children.slice(n0)) { if (!o.isMesh) continue; const s = o.scale;
          if (near(s.x, 1.2) && near(s.y, 0.3)) { const t = T.dent; o.position.y = t[0]; o.position.z = t[1]; o.position.x = clamp(o.position.x, -0.45, 0.45); if (t[2]) o.rotation.x += Math.PI / 2; if (t[3]) o.scale.multiplyScalar(t[3]); o.material = M(tone23(col, 0.55)); }
          else if (near(s.x, 2.1) && near(s.y, 0.35)) { const t = T.bump; o.position.y = t[0]; o.position.z = t[1]; o.material = M(0x2a2a30);
            if (kind === 'kart') o.scale.x = 1.9; else if (kind === 'van' || kind === 'yukon' || kind === 'tow') o.scale.x = 2.4;
            const fb = B.children.find(q => q !== o && q.isMesh && q.position.z > 1 && near(q.position.y, kind === 'sedan' ? 0.62 : 0.72) && q.scale.x > 2.1 && near(q.scale.z, 0.26)); if (fb) fb.visible = false; }
          else if (near(s.x, 1.6) && near(s.y, 0.12)) { const t = T.hood; o.position.y = t[0]; o.position.z = t[1]; o.rotation.x = t[2]; if (t[3]) o.scale.multiplyScalar(t[3]); if (paint) o.material = paint; }
        }
        M27cars.dmgFix++;
      }
    } catch (e) { err27cars(e); }
    return r;
  };
}
// ---------- lore traffic signs: the pole stood inside the cabin; now it stands on the roof ----------
if (typeof decorate9 === 'function') { const _d9 = decorate9; decorate9 = function (c, L) { _d9.apply(this, arguments); try { const g = c.dec9; if (g && c.kind27 === 'sedan') { g.position.y = 2.62 + LIFT27cars.sedan[2]; const p = g.children[0]; if (p && p.isMesh) { p.position.y = -0.12; p.scale.y = 0.26; } } } catch (e) { err27cars(e); } }; }
// ---------- parked cars: seat each one on the ground under its four wheels (terrain has slopes) ----------
function parkFix27cars() {
  if (typeof gH21 !== 'function') return; let fixed = 0, worst = 0;
  for (const g of PARKED27cars) {
    if (!g.parent || g.userData.park27) continue; g.userData.park27 = true;
    if (g.parent !== world || g.userData.r27) continue; // on a lift, a trailer or inside another group: placed on purpose
    g.updateMatrixWorld(true);
    const W = g.userData.wheels || []; if (W.length < 4) continue;
    const hs = W.map(p => { const v = new THREE.Vector3(); p.getWorldPosition(v); return [v, gH21(v.x, v.z), p.userData.r || 0.55]; });
    const y0 = g.position.y, bottoms = hs.map(([v, h, r]) => v.y - r - h), mn = Math.min(...bottoms), mx = Math.max(...bottoms);
    if (mn > 0.6 || mn < -0.8) continue; // well off the ground: a deliberate placement, not a slope
    worst = Math.max(worst, Math.abs(mn), Math.abs(mx));
    if (mn < -0.04 || mn > 0.06) { g.position.y = y0 - mn; fixed++; }
    const fz = (hs[0][1] + hs[1][1]) / 2 - (hs[2][1] + hs[3][1]) / 2, sx = (hs[0][1] + hs[2][1]) / 2 - (hs[1][1] + hs[3][1]) / 2, wl = Math.abs(W[0].position.z - W[2].position.z) || 2.7, ww = Math.abs(W[0].position.x - W[1].position.x) || 2.1;
    if (Math.abs(fz) > 0.06 || Math.abs(sx) > 0.06) { const yaw = g.rotation.y; g.rotation.order = 'YXZ'; g.rotation.set(-Math.atan2(fz, wl), yaw, Math.atan2(sx, ww) * Math.sign(W[0].position.x || 1) * -1); g.updateMatrixWorld(true);
      const b2 = W.map(p => { const v = new THREE.Vector3(); p.getWorldPosition(v); return v.y - (p.userData.r || 0.55) - gH21(v.x, v.z); }); g.position.y -= Math.min(...b2); fixed++; }
  }
  M27cars.parkedFix += fixed; M27cars.parkedWorst = +worst.toFixed(3);
}
if (typeof buildCollectibles === 'function') { const _bc = buildCollectibles; buildCollectibles = function () { const r = _bc.apply(this, arguments); try { parkFix27cars(); } catch (e) { err27cars(e); } return r; }; }
// ---------- test hooks ----------
function show27cars(x, z, yaw, only) { const out = []; const ks = only ? only.split(',') : ['hatch', 'traffic', 'cruiser', 'yukon', 'tow', 'van', 'float', 'kart']; ks.forEach((k, i) => { const c = makeCar(k, x + (i % 4) * 9, z + Math.floor(i / 4) * 10, yaw === undefined ? 0.6 : yaw); out.push(c); }); return out; }
window.__oj27cars = { M27cars, LAMPDZ27cars, SPEC27cars, LIFT27cars, LIVELIST27cars, PARKED27cars, show27cars, spawn: (t, x, z, y) => spawnCar(t, x, z, y || 0), repaint: hex => { if (typeof repaint10 === 'function') repaint10(car, hex); }, kind27cars, parkFix27cars, buildCarMesh: (t, c) => buildCarMesh(t, c), makeCar: (t, x, z, y, c) => makeCar(t, x, z, y, c), GLASS27cars,
  dmg27: n => { for (const c of LIVELIST27cars) { if (c === car) continue; const keep = car; car = c; try { c.hp = Math.max(1, (c.hp || 100) - n); updateCarDamage(c, 0.016); } finally { car = keep; } } } };
