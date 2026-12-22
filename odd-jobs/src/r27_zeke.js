// ===== r27_zeke.js (round 23): Zeke's Garage, inside and out =====
// Owner: "One on Zeke's garage in and out since that's where you first start."
// OUTSIDE (the landmark 'garage' at -215,-32, front wall at z -24, built on round 22's map26_mbnorth forecourt):
//   the old 10 m grey slab "roll-up door" is replaced by a real front: two steel roll-up bay doors with slats, frames
//   and yellow headers (BAY 1 half open on a dark bay with a creeper sticking out, BAY 2 closed "for refactor"),
//   an office window with blinds and a neon OPEN, a transom over the office door, a lit cabinet behind the big sign with
//   gooseneck lamps, a blade sign, a two-post lift in the west painted bay with a customer car up on it, a tyre display,
//   a customer bench, a reserved sign for the hatchback's spot, a rooftop router and mast. The three upper windows that sat
//   behind the big sign are taken out; detail6's storefront slides 0.25 m to make room for the bay door frame.
// FIRST VIEW: on a fresh game the intro dialogue plays over a composed shot of the garage, then eases into the follow cam.
// INSIDE (ROOMS7.garage, after fitRoom24): a roll-up bay door on the side wall, workbench under the pegboard with real
//   tool shapes, rolling tool chest, parts shelving, Zeke's desk with laptops, monitor stands, server rack, chair,
//   whiteboard, posters, wall-mounted strip lights, tripod work light, engine on a stand, lift arms and floor markings,
//   oil stains, fridge (Beef's pate), bin, extinguisher. Everything has a solid, and paths to every spot stay open.
// All names end in 27zeke. Static detail is merged (vertex colours, one sign atlas per place, no new lights).
const M27zeke = { err: 0, firstErr: '', ext: 0, int: 0, hid: 0, winHid: 0, moved6: 0, signs: 0, coll: 0, solids: 0, tris: 0, draws: 0, roomTris: 0, roomDraws: 0, intro: 0, introDone: 0, ms: 0, log: [] };
const Z27zeke = { meshes: [], room: null, intro: null, extBuilt: 0 };
function err27zeke(e) { M27zeke.err++; if (!M27zeke.firstErr) M27zeke.firstErr = String(e && e.stack || e).slice(0, 400); }

// ---------- part lists: L = outlined furniture (bevelled), D = small detail, G = glowing (unlit) ----------
const G27zeke = { tor: null, cone: null, disc: null };
function geo27zeke() {
  if (!G27zeke.tor) { G27zeke.tor = new THREE.TorusGeometry(0.5, 0.16, 6, 16); G27zeke.cone = new THREE.ConeGeometry(0.5, 1, 12); G27zeke.disc = new THREE.CylinderGeometry(0.5, 0.5, 1, 14); }
  return G27zeke;
}
function kit27zeke() {
  const K = { L: P23(), D: P23(), G: P23(), signs: [], solids: [] };
  // a bevelled box for the outlined list (reads rounded under toon light like every other box() in the game)
  K.bb = (w, h, d, col, x, y, z, ry = 0, rx = 0, rz = 0) => {
    const m = Math.min(w, h, d);
    if (m >= 0.2 && typeof bevGeo14 === 'function') { const r = Math.min(0.32, 0.14 * m); K.L.add(bevGeo14(w, h, d, r), col, [x, y, z], [w, h, d], [rx, ry, rz]); } // bevGeo14 is unit-sized: scale by the box
    else K.L.box(w, h, d, col, x, y, z, rx, ry, rz);
  };
  K.b = (w, h, d, col, x, y, z, ry = 0, rx = 0, rz = 0) => K.D.box(w, h, d, col, x, y, z, rx, ry, rz);
  K.c = (r, h, col, x, y, z, rx = 0, ry = 0, rz = 0, small) => K.D.cyl(r, h, col, x, y, z, rx, ry, rz, small);
  K.cl = (r, h, col, x, y, z, rx = 0, ry = 0, rz = 0) => K.L.cyl(r, h, col, x, y, z, rx, ry, rz);
  K.s = (rx, ry, rz, col, x, y, z) => K.D.ball(rx, ry, rz, col, x, y, z, true);
  K.g = (w, h, d, col, x, y, z, ry = 0, rx = 0, rz = 0) => K.G.box(w, h, d, col, x, y, z, rx, ry, rz);
  K.gc = (r, h, col, x, y, z, rx = 0, ry = 0, rz = 0) => K.G.cyl(r, h, col, x, y, z, rx, ry, rz, true);
  K.tor = (R, t, col, x, y, z, rx = 0, ry = 0, rz = 0) => K.D.add(geo27zeke().tor, col, [x, y, z], [R * 2, R * 2, t / 0.16 * 0.5 * 2 * 0.5 * 2], [rx, ry, rz]);
  K.cone = (r, h, col, x, y, z, rx = 0, ry = 0, rz = 0) => K.D.add(geo27zeke().cone, col, [x, y, z], [r * 2, h, r * 2], [rx, ry, rz]);
  K.disc = (rx, rz, col, x, y, z, ry = 0) => K.D.add(geo27zeke().disc, col, [x, y, z], [rx * 2, 0.006, rz * 2], [0, ry, 0]);
  // a thin bar from a to b (rails, hoses, cords, braces)
  K.bar = (ax, ay, az, bx, by, bz, t, col, glow) => {
    const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz); if (L < 1e-3) return;
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L, dy / L, dz / L)), e = new THREE.Euler().setFromQuaternion(q, 'XYZ');
    (glow ? K.G : K.D).add(G23.box, col, [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2], [t, L, t], [e.x, e.y, e.z]);
  };
  K.sign = (lines, opt, w, h, x, y, z, ry = 0) => K.signs.push({ lines, opt: opt || {}, w, h, x, y, z, ry });
  return K;
}
// flush a kit into a parent: up to three merged meshes and one sign atlas mesh
function flush27zeke(K, parent, outline, tag) {
  const out = [];
  const add = m => { if (!m) return; m.userData.r27 = 'zeke'; m.userData.z27 = tag; out.push(m); Z27zeke.meshes.push(m); };
  if (K.L.length) { const m = merge23(parent, K.L); if (m) { m.castShadow = true; if (outline) m.userData.noOutline = false; add(m); } }
  if (K.D.length) add(merge23(parent, K.D));
  if (K.G.length) { if (!Z27zeke.glowMat) Z27zeke.glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true }); const m = merge23(parent, K.G, Z27zeke.glowMat); if (m) { m.receiveShadow = false; add(m); } }
  if (K.signs.length) add(atlas27zeke(K.signs, parent));
  let tris = 0; for (const m of out) tris += m.geometry.attributes.position.count / 3;
  return { meshes: out, tris, draws: out.length };
}
// small signs share one canvas atlas (both faces readable, never mirrored; textures render grey in the offline preview)
function atlas27zeke(S, parent) {
  const AW = 1024, AH = 1024, cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const g = cv.getContext('2d');
  let px = 0, py = 0, rowH = 0; const pos = [], nor = [], uv = [];
  for (const s of S) {
    const pw = s.opt.pw || 512, ph = s.opt.ph || 128; if (px + pw > AW) { px = 0; py += rowH; rowH = 0; } if (py + ph > AH) break;
    try { const t = textTex(s.lines, Object.assign({ w: pw, h: ph }, s.opt)); g.drawImage(t.image, px, py); t.dispose(); } catch (e) { }
    const u0 = px / AW, u1 = (px + pw) / AW, v1 = 1 - py / AH, v0 = 1 - (py + ph) / AH; px += pw; rowH = Math.max(rowH, ph);
    const c = Math.cos(s.ry), sn = Math.sin(s.ry), hw = s.w / 2, hh = s.h / 2;
    const P = (lx, ly, lz) => [s.x + lx * c + lz * sn, s.y + ly, s.z - lx * sn + lz * c];
    for (const side of [1, -1]) {
      const f = 0.008 * side, a = P(-hw * side, -hh, f), b = P(hw * side, -hh, f), cc = P(hw * side, hh, f), d = P(-hw * side, hh, f), n = [sn * side, 0, c * side];
      for (const [p, q] of [[a, [u0, v0]], [b, [u1, v0]], [cc, [u1, v1]], [a, [u0, v0]], [cc, [u1, v1]], [d, [u0, v1]]]) { pos.push(...p); nor.push(...n); uv.push(...q); }
    }
    M27zeke.signs++;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeBoundingSphere();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, fog: true })); m.userData.noOutline = true; parent.add(m); return m;
}

// ---------- shared furniture ----------
// a steel roll-up door in a plane. Local frame: u runs along the wall, the door faces +n. open = height of the gap under it.
function rollup27zeke(K, at, u0, u1, top, open, opt = {}) {
  const hs = opt.hoist === 'L' ? -1 : 1, hu = hs > 0 ? u1 + 0.28 : u0 - 0.28;
  const w = u1 - u0, um = (u0 + u1) / 2, steel = opt.steel || 0xc9cdd3, rib = tone23(steel, 0.78), trim = opt.trim || 0xe0a820, jamb = 0x5e646c;
  for (const u of [u0 - 0.11, u1 + 0.11]) at(K.bb, 0.22, top + 0.12, 0.26, jamb, u, (top + 0.12) / 2, 0.06);
  at(K.bb, w + 0.44, 0.4, 0.3, trim, um, top + 0.2, 0.07);                                      // header
  at(K.b, w + 0.4, 0.06, 0.06, tone23(trim, 0.7), um, top + 0.02, 0.2);
  if (open > 0) at(K.b, w, open, 0.04, 0x121418, um, open / 2, 0.0);                          // the dark bay behind a half-open door
  const ph = top - open; at(K.bb, w, ph, 0.08, steel, um, open + ph / 2, 0.02);
  for (let y = open + 0.3; y < top - 0.1; y += 0.32) at(K.b, w - 0.02, 0.035, 0.04, rib, um, y, 0.075);
  at(K.b, w, 0.09, 0.11, 0x24262a, um, open + 0.045, 0.04);                                     // rubber seal on the bottom rail
  if (!open) { at(K.b, 0.3, 0.06, 0.06, 0x3a3c40, um, 0.55, 0.09); at(K.b, 0.12, 0.16, 0.04, 0x8a8e94, um + 0.5, 0.6, 0.08); }
  else at(K.b, 0.3, 0.06, 0.06, 0x3a3c40, um, open + 0.3, 0.09);
  // window strip
  const wy = Math.min(top - 0.75, open + ph * 0.7), nW = Math.max(3, Math.round(w / 1.1)), ww = w / nW;
  for (let i = 0; i < nW; i++) { at(K.b, ww - 0.22, 0.34, 0.03, 0x2c3a4a, u0 + (i + 0.5) * ww, wy, 0.07); at(K.b, ww - 0.12, 0.06, 0.04, rib, u0 + (i + 0.5) * ww, wy - 0.2, 0.08); }
  // chain hoist on the right jamb
  at(K.b, 0.03, top - 1.0, 0.03, 0x6a6e74, hu, top / 2 + 0.4, 0.14); at(K.b, 0.18, 0.18, 0.14, 0x3a3c40, hu, top - 0.05, 0.12);
}

// ================= OUTSIDE =================
const EXT27zeke = { x: -215, zf: -24 }; // building centre x and its front wall
function ext27zeke() {
  if (Z27zeke.extBuilt) return; Z27zeke.extBuilt = 1;
  const t0 = performance.now(), K = kit27zeke(), FZ = EXT27zeke.zf;
  const grp = new THREE.Group(); grp.position.set(0, 0, 0); grp.userData.r27 = 'zeke'; world.add(grp); Z27zeke.ext = grp;
  // facade helper: (fn, w, h, d, col, u, y, n) with u along the wall (world x) and n out of the wall from the plinth face
  const at = (fn, w, h, d, col, u, y, n) => fn(w, h, d, col, u, y, FZ + 0.1 + n + d / 2 * 0);
  try { hide27zeke(); } catch (e) { err27zeke(e); }
  // ---- bay doors ----
  rollup27zeke(K, at, -225.3, -221.25, 3.8, 1.25);                                  // BAY 1, half open
  rollup27zeke(K, at, -208.7, -204.65, 3.8, 0, { hoist: 'L' });                                     // BAY 2, closed
  K.sign(['BAY 1'], { bg: '#e0a820', fg: '#1a1a1a', pw: 256, ph: 96, border: false }, 1.3, 0.3, -223.27, 4.0, FZ + 0.33);
  K.sign(['BAY 2 (DEPRECATED)'], { bg: '#e0a820', fg: '#1a1a1a', pw: 512, ph: 96, border: false }, 2.6, 0.3, -206.68, 4.0, FZ + 0.33);
  K.sign(['CLOSED FOR', 'REFACTOR'], { bg: '#fff3c8', fg: '#b02a20', pw: 256, ph: 128 }, 1.0, 0.5, -206.1, 2.0, FZ + 0.25);
  // BAY 1's dark mouth: a creeper sticking out, a drain pan, a work light on its cord
  { const x = -222.6, z = FZ + 0.62; K.b(0.62, 0.06, 1.0, 0x3a3c40, x, 0.2, z); for (const [dx, dz] of [[-0.24, -0.4], [0.24, -0.4], [-0.24, 0.4], [0.24, 0.4]]) K.c(0.05, 0.08, 0x111111, x + dx, 0.12, z + dz, Math.PI / 2, 0, 0, true);
    K.b(0.5, 0.04, 0.22, 0x8a2a24, x, 0.25, z + 0.38); }
  coll27zeke(-223.5, FZ + 0.6, 2.6, 1.0);
  K.c(0.38, 0.1, 0x2a2c30, -224.4, 0.13, FZ + 0.55); K.c(0.33, 0.02, 0x14100c, -224.4, 0.18, FZ + 0.55);
  K.c(0.06, 0.3, 0x2a2a2a, -220.95, 0.24, FZ + 0.52, 0, 0, 1.2); K.g(0.1, 0.16, 0.1, 0xfff2c0, -221.08, 0.3, FZ + 0.52);
  K.bar(-220.8, 0.1, FZ + 0.45, -219.9, 0.09, FZ + 0.9, 0.025, 0xc0a020); K.bar(-219.9, 0.09, FZ + 0.9, -219.2, 0.09, FZ + 0.55, 0.025, 0xc0a020);
  // ---- office window (west of the door): frame, dark glass, half-drawn blinds, neon OPEN, lettering ----
  { const u0 = -220.4, u1 = -216.95, um = (u0 + u1) / 2, w = u1 - u0;
    at(K.bb, w + 0.3, 0.16, 0.2, 0x2a2a2a, um, 1.12, 0.02); at(K.bb, w + 0.3, 0.16, 0.16, 0x2a2a2a, um, 3.08, 0.0); for (const u of [u0, u1]) at(K.bb, 0.16, 2.1, 0.16, 0x2a2a2a, u, 2.1, 0.0);
    at(K.b, w - 0.1, 1.8, 0.03, 0x2c3a4a, um, 2.1, -0.05); at(K.b, 0.06, 1.8, 0.06, 0x2a2a2a, um, 2.1, 0.0);
    for (let y = 2.95; y > 2.2; y -= 0.11) at(K.b, w - 0.16, 0.06, 0.02, 0xd8d4c8, um, y, -0.02);
    at(K.b, w - 0.12, 0.05, 0.05, 0x9a9690, um, 2.18, -0.01);
    at(K.g, 0.95, 0.42, 0.03, 0xff3a3a, um + 0.92, 1.62, -0.02); at(K.b, 1.05, 0.5, 0.02, 0x2a1010, um + 0.92, 1.62, -0.035);
    K.sign(['OPEN', '(MOSTLY)'], { bg: '#ff3a3a', fg: '#fff2f0', pw: 256, ph: 128, border: false }, 0.85, 0.36, um + 0.92, 1.62, FZ + 0.1 + 0.01);
    K.sign(['WE FIX CARS', 'AND EXPLAIN THEM'], { bg: '#2c3a4a', fg: '#ffd23a', pw: 512, ph: 128, border: false }, 1.5, 0.4, um - 0.87, 1.65, FZ + 0.1 + 0.01);
    at(K.b, w + 0.2, 0.08, 0.24, 0x8a8e94, um, 1.0, 0.12); }
  // ---- office door: transom sign and a lamp over it ----
  at(K.bb, 2.9, 0.62, 0.2, 0x2a2a2a, -215, 3.62, 0.02);
  K.sign(['OFFICE', "KNOCK. I'M ON A CALL."], { bg: '#1a1420', fg: '#ffd23a', pw: 512, ph: 128, border: false }, 2.6, 0.5, -215, 3.62, FZ + 0.1 + 0.135);
  at(K.b, 0.08, 0.36, 0.08, 0x2a2a2a, -215, 4.15, 0.05); K.bar(-215, 4.33, FZ + 0.15, -215, 4.33, FZ + 0.62, 0.05, 0x2a2a2a); K.cone(0.16, 0.14, 0x2a2a2a, -215, 4.28, FZ + 0.66); K.g(0.14, 0.04, 0.14, 0xfff2c0, -215, 4.2, FZ + 0.66);
  // ---- the big sign gets a cabinet and three gooseneck lamps ----
  K.bb(12.4, 2.72, 0.2, 0x26282c, -215, 7.0, FZ + 0.14);
  K.b(12.5, 0.08, 0.26, 0xe0a820, -215, 8.37, FZ + 0.15); K.b(12.5, 0.08, 0.26, 0xe0a820, -215, 5.63, FZ + 0.15);
  for (const x of [-219.6, -215, -210.4]) { K.c(0.035, 0.42, 0x2a2a2a, x, 8.62, FZ + 0.27, 0, 0, 0, true); K.bar(x, 8.82, FZ + 0.27, x, 8.9, FZ + 0.85, 0.06, 0x2a2a2a); K.cone(0.2, 0.18, 0x2a2a2a, x, 8.83, FZ + 0.92, -0.35, 0, 0); K.g(0.16, 0.03, 0.16, 0xfff2c0, x, 8.74, FZ + 0.92); }
  // ---- blade sign at the east corner, readable along the street from both ways ----
  { const x = -204.92, z0 = FZ + 0.32, z1 = FZ + 1.62, zm = (z0 + z1) / 2;
    K.bb(0.2, 2.8, z1 - z0 + 0.14, 0xe0a820, x, 6.2, zm); for (const y of [7.45, 4.95]) K.bar(x, y, FZ + 0.1, x, y, z0, 0.07, 0x3a3c40);
    for (const s of [1, -1]) K.sign(['TIRES', 'OIL', 'BRAKES', 'EXPLAINING'], { bg: '#1a1420', fg: '#ffd23a', pw: 256, ph: 512, border: false }, 1.16, 2.6, x + s * 0.106, 6.2, zm, s * Math.PI / 2); }
  // ---- tyre display under the office window ----
  { const x = -218.68, z = FZ + 0.62; for (const dx of [-1.42, 1.42]) K.bb(0.1, 1.0, 0.5, 0x5e646c, x + dx, 0.55, z); K.b(2.94, 0.08, 0.5, 0x5e646c, x, 0.12, z); K.b(2.94, 0.06, 0.06, 0x5e646c, x, 0.98, z - 0.18);
    for (const dx of [-0.88, 0, 0.88]) { K.cl(0.43, 0.27, 0x1e1f22, x + dx, 0.6, z, Math.PI / 2, 0, 0); K.c(0.24, 0.29, 0x8a8e94, x + dx, 0.6, z, Math.PI / 2, 0, 0, true); K.c(0.09, 0.3, 0x3a3c40, x + dx, 0.6, z, Math.PI / 2, 0, 0, true); }
    K.sign(['TIRES', 'NOW ROUND'], { bg: '#fff3c8', fg: '#1a1a1a', pw: 256, ph: 128 }, 0.62, 0.32, x, 0.25, z + 0.27);
    coll27zeke(x, z, 3.04, 0.62); }
  // ---- customer bench under detail6's storefront ----
  { const x = -211.1, z = FZ + 0.55; for (const dx of [-0.8, 0.8]) { K.b(0.1, 0.45, 0.46, 0x2a2c30, x + dx, 0.3, z); K.b(0.1, 0.5, 0.08, 0x2a2c30, x + dx, 0.75, z - 0.2); }
    for (const dz of [-0.13, 0.05, 0.22]) K.b(1.9, 0.06, 0.16, 0x8a5a32, x, 0.54, z + dz); for (const y of [0.72, 0.9]) K.b(1.9, 0.1, 0.05, 0x8a5a32, x, y, z - 0.23);
    K.c(0.045, 0.12, 0xf4f0e6, x + 0.55, 0.63, z + 0.1, 0, 0, 0, true); K.c(0.048, 0.02, 0x3a2a20, x + 0.55, 0.69, z + 0.1, 0, 0, 0, true);
    K.sign(['WAITING AREA', 'WIFI: ZEKE-NET', 'PW: WITHTESTS'], { bg: '#1a1420', fg: '#7dff8a', pw: 512, ph: 192, border: false }, 0.9, 0.34, x, 0.81, z - 0.2 + 0.03);
    coll27zeke(x, z, 2.0, 0.6); }
  // ---- the lift, in the west painted bay, a customer's car up on it ----
  lift27zeke(K, -223.9, -19.7);
  // ---- the hatchback's spot: a reserved sign facing the street ----
  { const x = -218.6, z = -11.65; K.c(0.04, 1.5, 0x6a6e74, x, 0.82, z, 0, 0, 0, true); K.b(0.32, 0.06, 0.32, 0x5a5c60, x, 0.1, z);
    K.sign(['RESERVED', 'THE HATCHBACK', '(PRODUCTION)'], { bg: '#e0a820', fg: '#1a1a1a', pw: 256, ph: 192 }, 0.66, 0.5, x, 1.42, z + 0.05); CIRC.push({ x, z, r: 0.2 }); M27zeke.coll++; }
  // ---- rooftop: a router the size of a car, a mast with a dish and a red light ----
  { const x = -213, z = -26.2, y = 8.6; K.bb(2.2, 0.5, 1.2, 0x2a2c30, x, y + 0.27, z); for (let i = 0; i < 5; i++) K.g(0.08, 0.06, 0.02, i % 2 ? 0x40ff80 : 0x40c0ff, x - 0.8 + i * 0.3, y + 0.34, z + 0.61);
    for (const dx of [-0.95, -0.32, 0.32, 0.95]) { K.c(0.06, 1.9, 0x1a1a1c, x + dx, y + 1.45, z - 0.35, (dx > 0 ? -0.08 : 0.08), 0, dx * 0.12); }
    for (const dx of [-0.9, 0.9]) K.b(0.2, 0.12, 0.9, 0x1a1a1c, x + dx, y + 0.06, z); }
  { const x = -208, z = -34, y = 8.6, H = 4.6; for (const [dx, dz] of [[-0.35, -0.35], [0.35, -0.35], [0, 0.35]]) K.bar(x + dx, y, z + dz, x + dx * 0.25, y + H, z + dz * 0.25, 0.06, 0x9aa0a8);
    for (let k = 0.6; k < H; k += 0.9) { const f = 1 - k / H * 0.75; K.bar(x - 0.35 * f, y + k, z - 0.35 * f, x + 0.35 * f, y + k + 0.45, z - 0.35 * f, 0.03, 0x9aa0a8); }
    K.c(0.04, 1.0, 0x9aa0a8, x, y + H + 0.5, z, 0, 0, 0, true); K.gc(0.09, 0.14, 0xff2a20, x, y + H + 1.05, z);
    K.cone(0.7, 0.28, 0xe8e8e4, x, y + H - 0.6, z + 0.45, Math.PI / 2 + 0.5, 0, 0); K.c(0.03, 0.6, 0x6a6e74, x, y + H - 0.6, z + 0.2, Math.PI / 2, 0, 0, true);
    for (const [dx, dz] of [[-0.35, -0.35], [0.35, -0.35], [0, 0.35]]) K.b(0.3, 0.1, 0.3, 0x5a5c60, x + dx, y + 0.05, z + dz); }
  // ---- wall packs on the piers either side of the office ----
  for (const x of [-220.75, -209.0]) { at(K.b, 0.34, 0.24, 0.2, 0x2a2c30, x, 4.62, 0.08); at(K.g, 0.26, 0.08, 0.04, 0xfff2c0, x, 4.52, 0.18); }
  const r = flush27zeke(K, grp, true, 'ext');
  // a customer's car on the lift: a stock body from the game's own car builder, static, out of traffic
  try { liftCar27zeke(grp); } catch (e) { err27zeke(e); }
  M27zeke.ext = 1; M27zeke.tris += r.tris; M27zeke.draws += r.draws; M27zeke.ms += performance.now() - t0;
}
function coll27zeke(x, z, w, d) { addColl(x, z, w, d); M27zeke.coll++; }
// a two-post lift: posts, base plates, carriages, swing arms with pads, power unit and hose, overhead bar
const LIFT27zeke = { x: 0, z: 0, top: 2.02 };
function lift27zeke(K, x, z) {
  LIFT27zeke.x = x; LIFT27zeke.z = z; const Y = LIFT27zeke.top, pw = 4.3, H = 4.2;
  for (const s of [-1, 1]) { const px = x + s * pw / 2;
    K.b(0.7, 0.05, 0.7, 0x5a5c60, px, 0.1, z);
    K.bb(0.36, H, 0.42, 0xd8b020, px, H / 2 + 0.07, z);
    K.b(0.1, H - 0.4, 0.1, 0x2a2a2a, px - s * 0.2, H / 2, z);                                      // the slot the carriage rides in
    K.bb(0.5, 0.6, 0.5, 0x3a3c40, px - s * 0.12, Y - 0.15, z);                                     // carriage
    for (const dz of [-1, 1]) { const ax = px - s * 0.25, az = z + dz * 0.2, bx2 = x + s * 0.72, bz = z + dz * 1.35;
      K.bar(ax, Y - 0.1, az, bx2, Y - 0.1, bz, 0.12, 0xc89a18); K.c(0.17, 0.08, 0x1a1a1a, bx2, Y - 0.01, bz, 0, 0, 0, true); }
    K.b(0.42, 0.06, 0.48, 0xd8b020, px, H + 0.1, z); }
  K.b(pw + 0.36, 0.22, 0.24, 0xd8b020, x, H + 0.03, z);                                           // overhead bar
  K.b(0.1, 0.1, 0.2, 0x2a2a2a, x - pw / 2 - 0.2, 1.6, z + 0.35); K.bb(0.42, 0.62, 0.34, 0x2a5aa0, x - pw / 2 - 0.42, 1.3, z + 0.32); K.c(0.1, 0.4, 0x8a8e94, x - pw / 2 - 0.42, 1.8, z + 0.32, 0, 0, 0, true);
  K.bar(x - pw / 2 - 0.3, 0.9, z + 0.35, x - pw / 2 + 0.1, 0.1, z + 0.6, 0.04, 0x1a1a1a); K.bar(x - pw / 2 + 0.1, 0.1, z + 0.6, x + pw / 2 - 0.1, 0.1, z + 0.6, 0.06, 0x2a2a2a);
  // floor: yellow hatching under the car, a drain pan
  for (const s of [-1, 1]) K.b(0.12, 0.012, 5.0, 0xe8d23a, x + s * 1.6, 0.079, z);
  K.c(0.42, 0.1, 0x2a2c30, x, 0.13, z - 0.6); K.c(0.36, 0.02, 0x14100c, x, 0.18, z - 0.6);
  for (const s of [-1, 1]) K.sign(['LIFT v0.3', 'STAND CLEAR (BETA)'], { bg: '#1a1a1a', fg: '#ffd23a', pw: 256, ph: 128 }, 0.62, 0.32, x + s * (pw / 2), 2.95, z + 0.215 * 1.0 + 0.02);
  K.sign(['CUSTOMER CAR', 'TURNS LEFT. WONTFIX.'], { bg: '#fff3c8', fg: '#2a2a2a', pw: 256, ph: 128 }, 0.7, 0.35, x + pw / 2 - 0.01, 1.3, z + 0.24);
  coll27zeke(x - 0.15, z, pw + 1.3, 5.0); // car, arms and posts: nobody walks under it
}
function liftCar27zeke(grp) {
  if (typeof buildCarMesh !== 'function') return;
  const m = buildCarMesh('traffic', 0x4a6a8a); m.position.set(LIFT27zeke.x, LIFT27zeke.top - 0.26, LIFT27zeke.z); m.rotation.y = 0; m.userData.parked20 = true; m.userData.r27 = 'zeke';
  grp.add(m); m.updateMatrixWorld(true);
  // sit the car's floor on the lift pads whatever the body shape is
  const b = new THREE.Box3().setFromObject(m); let low = 1e9; m.traverse(o => { if (o.isMesh && !o.userData.isOutline && o.geometry) { const bb = new THREE.Box3().setFromObject(o); if (bb.max.y - bb.min.y > 0.25 && Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) > 2.5) low = Math.min(low, bb.min.y); } });
  if (low < 1e8) m.position.y += LIFT27zeke.top + 0.04 - low; else m.position.y = LIFT27zeke.top - 0.26;
  try { addOutlines(m, true); } catch (e) { }
  Z27zeke.liftCar = m; M27zeke.liftCarY = +m.position.y.toFixed(2); M27zeke.liftCarLen = +(b.max.z - b.min.z).toFixed(2);
}
// take out what the new front replaces: the old grey slab door and the upper windows hidden behind the sign
function hide27zeke() {
  const FZ = EXT27zeke.zf; world.updateMatrixWorld(true); const v = new THREE.Vector3();
  world.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.isOutline || !o.material || !o.material.color) return;
    if (o.material.color.getHex() !== 0x8a96a8) return; const b = new THREE.Box3().setFromObject(o), c = b.getCenter(v);
    if (Math.abs(c.x - EXT27zeke.x) < 0.5 && Math.abs(c.z - (FZ + 0.1)) < 0.4 && Math.abs(b.max.x - b.min.x - 10) < 0.6 && Math.abs(b.max.y - b.min.y - 6) < 0.6) { o.visible = false; M27zeke.hid++; }
  });
  const M = new THREE.Matrix4(), IM = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  world.traverse(o => {
    if (!o.isInstancedMesh || o.userData.isOutline) return; let ch = false;
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, IM); M.multiplyMatrices(o.matrixWorld, IM); const e = M.elements;
      if (Math.abs(e[14] - FZ) > 0.35 || e[13] < 4.2 || e[13] > 6.6) continue;
      if (![-219.4, -215, -210.6].some(x => Math.abs(e[12] - x) < 0.3)) continue;
      // back to the instance's own frame: zero scale keeps index order for anything else that walks the instances
      o.setMatrixAt(i, Z); ch = true; M27zeke.winHid++; }
    if (ch) { o.instanceMatrix.needsUpdate = true; if (o.computeBoundingSphere) o.computeBoundingSphere(); }
  });
  move627zeke();
}
function move627zeke() {
  if (Z27zeke.moved6 || typeof WINDOWS6 === 'undefined') return;
  const w = WINDOWS6.find(q => q.id === 'garage'); if (!w) return;
  if (Math.abs(w.g.position.z - (EXT27zeke.zf + 0.08)) < 0.3 && w.g.position.x > -212 && w.g.position.x < -210) { w.g.position.x -= 0.25; Z27zeke.moved6 = 1; M27zeke.moved6 = +w.g.position.x.toFixed(2); }
}

// ================= FIRST VIEW =================
// a fresh game opens on the intro dialogue: hold a composed shot of the garage (the whole front, the lift, the hatchback,
// Zeke and Beef) while it plays, then ease into the follow camera over a second.
const CAM27zeke = { p: new THREE.Vector3(), t: new THREE.Vector3(), q: new THREE.Vector3(), lk: new THREE.Vector3() };
function introShot27zeke(out) {
  const portrait = window.innerWidth < window.innerHeight;
  // look point between the garage door and Zeke, camera across the road and a little east, higher and farther on a tall screen
  // (the talk box covers the bottom of the screen, so the shot looks down a little and keeps the garage and Zeke above it)
  const I = Z27zeke.intro, push = I ? Math.min(I.t, 14) * 0.1 : 0;
  const T = CAM27zeke.t.set(portrait ? -214.5 : -214.2, portrait ? -1.5 : 1.3, portrait ? -14 : -15), a = portrait ? 0.18 : 0.28, dist = (portrait ? 24 : 20) - push, h = (portrait ? 12 : 9.0) - push * 0.4;
  out.set(T.x + Math.sin(a) * dist, T.y + h, T.z + Math.cos(a) * dist);
  return T;
}
function camIntro27zeke(dt) {
  const I = Z27zeke.intro; if (!I) return;
  if (I.on) {
    I.t += dt;
    const moved = Math.hypot(P.x - I.x, P.z - I.z) > 0.6 || !P.onFoot || (typeof IN7 !== 'undefined' && IN7.room) || (typeof CAMSHOT !== 'undefined' && CAMSHOT) || (typeof AERIAL !== 'undefined' && AERIAL);
    if (mode !== 'talk' || moved || I.t > 40) { I.on = false; I.b = moved ? 0 : 1; M27zeke.introDone++; }
  }
  if (!I.on) { I.b = Math.max(0, I.b - dt * 1.1); if (I.b <= 0) { Z27zeke.intro = null; return; } }
  const T = introShot27zeke(CAM27zeke.p), k = I.on ? 1 : I.b * I.b * (3 - 2 * I.b);
  // where the follow camera is looking (main.js: lookAt(tx, ty + 0.8, tz) on foot)
  CAM27zeke.lk.set(P.x, (P.y || 0) + 1.35 + 0.8, P.z);
  camera.position.lerp(CAM27zeke.p, k); CAM27zeke.q.copy(CAM27zeke.lk).lerp(T, k); camera.lookAt(CAM27zeke.q);
  I.frames++;
}
function startIntro27zeke() {
  if (!(S && S.level === 1 && P.onFoot && Math.hypot(P.x - (-212), P.z - (-9)) < 3 && mode === 'talk')) return;
  Z27zeke.intro = { on: true, t: 0, b: 1, x: P.x, z: P.z, frames: 0 }; M27zeke.intro++;
  // the follow camera starts from right behind Zeke instead of sweeping in from across the map
  try { camState.base = P.yaw; camState.drag = 0; camState.x = P.x - Math.sin(P.yaw) * 6.2; camState.z = P.z - Math.cos(P.yaw) * 6.2; camState.y = (P.y || 0) + 1.35 + 2.7; } catch (e) { }
}

// ================= INSIDE =================
// room-local metres: x -9..9 (walls at +-8.85), z -6.5..6.5 (back wall face -6.35, low front wall 6.35, doorway |x| < 1.6)
function int27zeke(g, R, K0, W, D) {
  const t0 = performance.now(), K = kit27zeke(), sol = (x0, x1, z0, z1) => { R.solids.push([x0, x1, z0, z1]); K.solids.push([x0, x1, z0, z1]); M27zeke.solids++; };
  const BZ = -D / 2 + 0.15, LX = -W / 2 + 0.15, RX = W / 2 - 0.15; // wall faces
  const steel = 0x5e646c, red = 0xb52a22, ylw = 0xe0a820, wood = 0x9a6a3a;
  // the nine plain sticks on the pegboard give way to real tool shapes
  { g.updateMatrixWorld(true); const b = new THREE.Box3(); for (const o of g.children) { if (!o.isMesh || o.userData.isOutline) continue; b.setFromObject(o);
      const x0 = b.min.x - g.position.x, x1 = b.max.x - g.position.x, z0 = b.min.z - g.position.z, z1 = b.max.z - g.position.z, h = b.max.y - b.min.y;
      if (x0 > 2.2 && x1 < 7.0 && z0 > -6.32 && z1 < -6.05 && h > 0.45 && h < 1.3 && x1 - x0 < 0.45) { o.visible = false; M27zeke.pegHid = (M27zeke.pegHid || 0) + 1; } } }
  // ---- side-wall roll-up bay door (the car comes in here), BAY 1 sign over it ----
  { const at = (fn, w, h, d, col, u, y, n) => fn(d, h, w, col, LX + n + 0.04, y, u); rollup27zeke(K, at, -5.6, -1.2, 3.7, 0, { trim: ylw });
    K.sign(['BAY 1', '(THE ONLY BAY)'], { bg: '#e0a820', fg: '#1a1420', pw: 256, ph: 128 }, 1.4, 0.44, LX + 0.25, 4.37, -3.4, Math.PI / 2); }
  // ---- lift: base plates, swing arms to the car, power unit, hose, floor hatching, a drain pan and stains ----
  { const zc = -3.2, Y = 1.3;
    for (const px of [-4.98, -1.02]) { K.b(0.6, 0.04, 0.6, 0x5a5c60, px, 0.04, zc); const s = px < -3 ? 1 : -1;
      for (const dz of [-1, 1]) { K.bar(px, Y - 0.02, zc + dz * 0.12, px + s * 0.9, Y - 0.02, zc + dz * 0.75, 0.09, 0xc89a18); } }
    K.bb(0.36, 0.55, 0.3, 0x2a5aa0, -5.55, 1.1, zc + 0.05); K.c(0.08, 0.32, 0x8a8e94, -5.55, 1.53, zc + 0.05, 0, 0, 0, true);
    K.bar(-5.4, 0.85, zc + 0.05, -5.1, 0.2, zc + 0.05, 0.035, 0x1a1a1a); sol(-5.76, -5.36, zc - 0.15, zc + 0.25);
    for (const [x0, x1, z0, z1] of [[-5.9, -0.1, -4.75, -4.65], [-5.9, -0.1, -1.75, -1.65]]) for (let x = x0; x < x1 - 0.1; x += 0.5) K.b(0.25, 0.012, 0.1, 0xe8d23a, x + 0.125, 0.026, (z0 + z1) / 2);
    for (const x of [-5.95, -0.05]) for (let z = -4.6; z < -1.8; z += 0.5) K.b(0.1, 0.012, 0.25, 0xe8d23a, x, 0.026, z + 0.125);
    K.c(0.36, 0.1, 0x2a2c30, -3.0, 0.07, -3.2); K.c(0.3, 0.02, 0x14100c, -3.0, 0.12, -3.2);
    K.sign(['LIFT v0.3', 'DO NOT STAND UNDER'], { bg: '#1a1a1a', fg: '#ffd23a', pw: 256, ph: 128 }, 0.62, 0.3, -1.02, 1.95, zc + 0.17); }
  // oil stains
  for (const [x, z, s] of [[-3.4, -2.0, 0.9], [-2.2, -3.9, 0.6], [6.9, -0.1, 0.7], [1.2, -1.2, 0.45], [-6.2, -2.6, 0.5]]) { K.disc(s, s * 0.7, 0x3c3c3a, x, 0.026, z, s); K.disc(s * 0.45, s * 0.3, 0x2c2c2a, x + 0.1, 0.03, z, s); }
  // ---- workbench under the pegboard: butcher-block top, red drawer cabinet, vise, toolbox, battery, laptop, mug ----
  { const x0 = 2.25, x1 = 6.95, zc = BZ + 0.42, top = 0.92;
    K.bb(x1 - x0, 0.07, 0.84, wood, (x0 + x1) / 2, top - 0.035, zc);
    for (const x of [x0 + 0.08, 4.1]) K.b(0.08, top - 0.07, 0.7, steel, x, (top - 0.07) / 2, zc);
    K.b(4.1 - x0, 0.05, 0.7, steel, (x0 + 4.1) / 2, 0.22, zc); K.bb(0.7, 0.3, 0.45, 0x3a6ab0, 3.0, 0.39, zc);
    K.bb(x1 - 4.15, top - 0.08, 0.76, red, (4.15 + x1) / 2, (top - 0.08) / 2, zc + 0.02);
    for (let i = 0; i < 4; i++) { const y = 0.14 + i * 0.19; K.b(x1 - 4.3, 0.02, 0.02, tone23(red, 0.6), (4.15 + x1) / 2, y, zc + 0.41); K.b(0.4, 0.03, 0.04, 0xd8d8d8, (4.15 + x1) / 2, y + 0.09, zc + 0.42); }
    K.bb(0.36, 0.22, 0.3, 0x5a6470, 6.55, top + 0.11, zc + 0.18); K.b(0.5, 0.06, 0.06, 0x8a8e94, 6.55, top + 0.18, zc + 0.36); K.c(0.03, 0.32, 0x8a8e94, 6.55, top + 0.18, zc + 0.42, 0, 0, Math.PI / 2, true);
    K.bb(0.66, 0.3, 0.3, red, 2.85, top + 0.15, zc - 0.1); K.b(0.4, 0.04, 0.04, 0x2a2a2a, 2.85, top + 0.33, zc - 0.1);
    K.bb(0.4, 0.26, 0.28, 0x1a1a1c, 5.3, top + 0.13, zc - 0.05); K.c(0.035, 0.05, 0xd03020, 5.18, top + 0.28, zc - 0.05, 0, 0, 0, true); K.c(0.035, 0.05, 0x2a2a2a, 5.42, top + 0.28, zc - 0.05, 0, 0, 0, true);
    laptop27zeke(K, 3.95, top, zc + 0.1, 0x40d070, 0);
    K.c(0.06, 0.12, 0xf4f0e6, 4.65, top + 0.06, zc + 0.25, 0, 0, 0, true);
    for (let i = 0; i < 5; i++) K.b(0.1, 0.05, 0.06, [0xb03a2a, 0x3a6ab0, 0xd8b030, 0x8a8e94, 0x2a2a2a][i], 2.4 + i * 0.12, top + 0.025, zc + 0.3);
    // strip light over the bench
    K.b(4.0, 0.12, 0.26, 0xd8dce0, 4.6, 4.25, BZ + 0.15); K.g(3.8, 0.05, 0.1, 0xf4fbff, 4.6, 4.18, BZ + 0.24);
    sol(x0 - 0.05, x1 + 0.05, BZ - 0.05, BZ + 0.9); }
  // ---- pegboard: wrenches by size, hammers, screwdrivers, a socket rail, a coiled air hose, tape ----
  { const z = BZ + 0.16;
    for (let i = 0; i < 7; i++) { const x = 2.45 + i * 0.2, L = 0.8 - i * 0.07; K.b(0.05, L, 0.02, 0x9aa4b0, x, 3.4 - L / 2, z); K.c(0.06, 0.02, 0x9aa4b0, x, 3.42, z, Math.PI / 2, 0, 0, true); K.c(0.05, 0.02, 0x9aa4b0, x, 3.4 - L, z, Math.PI / 2, 0, 0, true); }
    for (const [x, c] of [[4.15, 0x8a5a32], [4.45, 0xc03028]]) { K.b(0.05, 0.6, 0.03, c, x, 2.3, z); K.b(0.26, 0.09, 0.05, 0x5a5c60, x, 2.62, z); }
    for (let i = 0; i < 6; i++) { const x = 4.8 + i * 0.14; K.c(0.03, 0.18, [0xd03020, 0xe0a820, 0x3a6ab0][i % 3], x, 2.95, z, 0, 0, 0, true); K.b(0.015, 0.22, 0.015, 0xc8ccd2, x, 2.75, z); }
    K.b(1.3, 0.05, 0.04, 0x3a3c40, 5.7, 2.2, z); for (let i = 0; i < 8; i++) K.c(0.04 + i * 0.006, 0.09, 0xc8ccd2, 5.15 + i * 0.16, 2.12, z + 0.02, 0, 0, 0, true);
    K.tor(0.28, 0.05, 0x2a5ac0, 6.45, 3.0, z + 0.02); K.c(0.1, 0.06, 0xe8d8a0, 2.55, 2.0, z + 0.01, Math.PI / 2, 0, 0, true);
    K.b(0.95, 0.04, 0.16, 0x7a8088, 3.35, 1.98, z + 0.02); for (let i = 0; i < 3; i++) K.c(0.05, 0.2, [0xd03020, 0x2a5aa0, 0xe0a820][i], 3.1 + i * 0.25, 2.1, z + 0.02, 0, 0, 0, true); }
  // ---- rolling tool chest between the lift and the bench ----
  { const x = 0.75, z = BZ + 0.4; K.bb(1.4, 1.15, 0.7, red, x, 0.62, z); K.bb(1.36, 0.5, 0.62, red, x, 1.47, z - 0.02); K.b(1.44, 0.04, 0.74, 0x2a2a2a, x, 1.23, z);
    for (let i = 0; i < 6; i++) { const y = 0.3 + i * 0.16; K.b(1.3, 0.015, 0.02, tone23(red, 0.55), x, y, z + 0.36); K.b(0.9, 0.025, 0.04, 0xd8d8d8, x, y + 0.07, z + 0.37); }
    for (const dx of [-0.6, 0.6]) K.c(0.06, 0.06, 0x1a1a1a, x + dx, 0.05, z + 0.25, Math.PI / 2, 0, 0, true);
    K.b(0.8, 0.04, 0.04, 0xd8d8d8, x, 1.6, z + 0.32);
    sol(x - 0.75, x + 0.75, BZ - 0.05, BZ + 0.8); }
  // ---- posters and boards on the back wall ----
  K.b(1.6, 1.0, 0.04, 0x1a1420, 0.75, 2.55, BZ + 0.03);
  K.sign(['DAYS SINCE LAST', 'INCIDENT:', '0'], { bg: '#fff8e0', fg: '#b02a20', pw: 256, ph: 192 }, 1.46, 0.88, 0.75, 2.55, BZ + 0.06);
  K.g(1.5, 0.42, 0.04, 0xff3ac8, 0.75, 3.55, BZ + 0.04);
  K.sign(['SHIP IT'], { bg: '#ff3ac8', fg: '#fff0fa', pw: 256, ph: 96, border: false }, 1.4, 0.36, 0.75, 3.55, BZ + 0.07);
  K.b(2.0, 1.1, 0.03, 0x2a2a2a, -7.2, 2.55, BZ + 0.03);
  K.sign(['MOVE FAST', 'AND FIX THINGS'], { bg: '#e0a820', fg: '#1a1420', pw: 512, ph: 256 }, 1.9, 1.0, -7.2, 2.55, BZ + 0.055);
  // ---- Beef's fridge in the back corner ----
  { const x = -7.7, z = BZ + 0.38; K.bb(0.8, 1.05, 0.72, 0xe8ecef, x, 0.53, z); K.b(0.04, 0.4, 0.04, 0x8a8e94, x + 0.3, 0.7, z + 0.37); K.b(0.78, 0.02, 0.02, 0xb8bcc0, x, 0.78, z + 0.37);
    K.c(0.04, 0.14, 0xd03020, x - 0.2, 1.12, z, 0, 0, 0, true); K.c(0.04, 0.14, 0x2a8ac0, x - 0.05, 1.12, z, 0, 0, 0, true);
    K.sign(['PATE', "BEEF'S. P0."], { bg: '#fff', fg: '#b02a20', pw: 256, ph: 128 }, 0.56, 0.28, x - 0.05, 0.6, z + 0.37);
    sol(x - 0.45, x + 0.45, BZ - 0.05, BZ + 0.8); }
  // ---- creeper and a floor jack parked behind the lift ----
  { const x = -3.0, z = -5.25; K.b(1.0, 0.06, 0.5, 0x3a3c40, x, 0.12, z); for (const dx of [-0.4, 0.4]) for (const dz of [-0.2, 0.2]) K.c(0.04, 0.06, 0x111111, x + dx, 0.05, z + dz, Math.PI / 2, 0, 0, true); K.b(0.3, 0.04, 0.4, 0x8a2a24, x - 0.4, 0.17, z); sol(x - 0.55, x + 0.55, z - 0.3, z + 0.3); }
  // ---- parts shelving on the right wall ----
  { const x = RX - 0.36, z0 = -6.1, z1 = -2.45, zm = (z0 + z1) / 2;
    for (const z of [z0, (z0 + z1) / 2, z1]) for (const dx of [-0.3, 0.3]) K.b(0.05, 2.6, 0.05, steel, x + dx, 1.3, z);
    for (const y of [0.15, 0.8, 1.45, 2.1, 2.58]) K.b(0.66, 0.04, z1 - z0 + 0.06, 0x7a8088, x, y, zm);
    const C = [0xb8925a, 0xa8824a, 0xc8a26a, 0x2a5aa0, 0xd06020, 0x2a2a2a, 0xe0c020];
    let k = 0; for (const y of [0.17, 0.82, 1.47, 2.12]) for (let z = z0 + 0.25; z < z1 - 0.2; z += 0.42 + (k % 3) * 0.06) { k++;
      const t = k % 5; if (t < 2) K.b(0.5, 0.34 + (k % 2) * 0.08, 0.36, C[k % 3], x, y + 0.2 + (k % 2) * 0.04, z);
      else if (t === 2) { for (let j = 0; j < 3; j++) K.c(0.06, 0.26, [0x2a5aa0, 0xd8b030, 0x1a1a1a][j], x - 0.15 + j * 0.15, y + 0.15, z, 0, 0, 0, true); }
      else if (t === 3) { K.c(0.1, 0.16, 0xd06020, x - 0.1, y + 0.1, z, 0, 0, 0, true); K.c(0.1, 0.16, 0x2a5aa0, x + 0.12, y + 0.1, z, 0, 0, 0, true); }
      else K.b(0.4, 0.14, 0.28, 0xe8e4d8, x, y + 0.09, z); }
    K.sign(['PARTS', '(SOME OF THEM)'], { bg: '#fff', fg: '#2a4a62', pw: 256, ph: 128 }, 0.9, 0.36, x - 0.34, 2.38, zm, -Math.PI / 2);
    K.b(0.12, 0.12, 2.9, 0xd8dce0, RX - 0.05, 3.95, zm); K.g(0.05, 0.05, 2.7, 0xf4fbff, RX - 0.13, 3.88, zm);
    sol(x - 0.38, RX + 0.1, z0 - 0.1, z1 + 0.1); }
  // ---- bin of oily rags between the bench and the shelves ----
  { const x = 7.55, z = BZ + 0.45; K.cl(0.27, 0.72, 0x3a6a4a, x, 0.36, z); K.c(0.29, 0.06, 0x2a4a34, x, 0.73, z); K.s(0.18, 0.08, 0.14, 0xc8b8a0, x - 0.05, 0.77, z + 0.03); sol(x - 0.3, x + 0.3, z - 0.3, z + 0.3); }
  // ---- hose reel over the drums ----
  { const z = -1.1; K.c(0.42, 0.06, 0x3a3c40, RX - 0.05, 2.35, z, 0, 0, Math.PI / 2); K.tor(0.3, 0.07, 0xd03020, RX - 0.14, 2.35, z, 0, Math.PI / 2, 0); K.bar(RX - 0.2, 2.1, z + 0.2, RX - 0.4, 1.2, z + 0.5, 0.03, 0xd03020); }
  // ---- Zeke's desk: monitor stands (they floated), laptops, keyboard, cans, lamp, chair, server rack ----
  { const top = 0.76, zm = 1.81;
    for (const x of [3.2, 4.6, 6.0]) { K.b(0.1, 0.17, 0.06, 0x2a2a2a, x, top + 0.085, zm - 0.06); K.b(0.36, 0.02, 0.24, 0x2a2a2a, x, top + 0.01, zm - 0.02); }
    laptop27zeke(K, 3.6, top, 2.3, 0x40a0ff, 0); laptop27zeke(K, 5.5, top, 2.32, 0x7dff8a, 0.15);
    K.b(0.62, 0.025, 0.2, 0x1e1e22, 4.6, top + 0.013, 2.42); K.b(0.07, 0.025, 0.11, 0x1e1e22, 5.05, top + 0.013, 2.45);
    for (let i = 0; i < 3; i++) K.c(0.04, 0.14, [0x40e0a0, 0xe04080, 0x40e0a0][i], 2.98 + i * 0.1, top + 0.07, 2.55 - (i % 2) * 0.08, 0, 0, 0, true);
    K.c(0.06, 0.11, 0xf4f0e6, 6.15, top + 0.055, 2.5, 0, 0, 0, true);
    K.c(0.1, 0.02, 0x2a2a2a, 6.15, top + 0.01, 2.05); K.bar(6.15, top, 2.05, 6.0, top + 0.45, 2.1, 0.03, 0x2a2a2a); K.bar(6.0, top + 0.45, 2.1, 5.8, top + 0.55, 2.2, 0.03, 0x2a2a2a); K.cone(0.1, 0.12, 0xe0a820, 5.76, top + 0.5, 2.22); K.g(0.08, 0.02, 0.08, 0xfff2c0, 5.76, top + 0.44, 2.22);
    // gaming chair, rolled away from the desk
    { const x = 6.3, z = 3.5, ry = -0.6; K.c(0.32, 0.04, 0x1a1a1a, x, 0.08, z); K.c(0.04, 0.38, 0x8a8e94, x, 0.3, z, 0, 0, 0, true);
      K.bb(0.56, 0.12, 0.52, 0x1a1a1c, x, 0.5, z, ry); const bx = x + Math.sin(ry) * 0.24, bz = z + Math.cos(ry) * 0.24; K.bb(0.54, 0.72, 0.12, 0x1a1a1c, bx, 0.9, bz, ry, -0.12); K.b(0.4, 0.5, 0.02, 0xe0a820, bx - Math.sin(ry) * 0.065, 0.92, bz - Math.cos(ry) * 0.065, ry, -0.12);
      sol(x - 0.38, x + 0.38, z - 0.38, z + 0.38); }
    // server rack: PROD
    { const x = 7.1, z = 2.2; K.bb(0.7, 1.7, 0.78, 0x1a1a1e, x, 0.85, z);
      for (let i = 0; i < 6; i++) { const y = 0.3 + i * 0.24; K.b(0.6, 0.16, 0.02, 0x2a2a30, x, y, z - 0.4); K.g(0.05, 0.03, 0.02, i % 3 ? 0x40ff80 : 0xffb020, x - 0.2, y, z - 0.415); K.g(0.05, 0.03, 0.02, 0x40ff80, x - 0.1, y, z - 0.415); }
      K.sign(['PROD'], { bg: '#ff3a3a', fg: '#fff', pw: 128, ph: 64, border: false }, 0.3, 0.13, x, 1.6, z - 0.405, Math.PI);
      sol(x - 0.37, x + 0.37, z - 0.41, z + 0.41); } }
  // ---- whiteboard on the right wall by the desk ----
  { const z = 2.0; K.b(0.04, 1.5, 2.6, 0x8a8e94, RX - 0.02, 2.25, z); K.b(0.03, 1.4, 2.5, 0xf4f4f0, RX - 0.05, 2.25, z); K.b(0.1, 0.05, 1.2, 0x8a8e94, RX - 0.07, 1.48, z);
    K.sign(['ROADMAP', 'Q1: WHEELS', 'Q2: MORE WHEELS', 'Q3: ???', 'Q4: MONDAY (WITH TESTS)'], { bg: '#f4f4f0', fg: '#2a3a8a', pw: 512, ph: 320, border: false }, 2.3, 1.3, RX - 0.075, 2.25, z, -Math.PI / 2);
    K.b(0.12, 0.12, 2.6, 0xd8dce0, RX - 0.05, 4.05, z); K.g(0.05, 0.05, 2.4, 0xf4fbff, RX - 0.13, 3.98, z); }
  // ---- left wall: strip light over the patch notes, a fire extinguisher by the door ----
  K.b(0.12, 0.12, 2.8, 0xd8dce0, LX + 0.05, 4.1, 2.4); K.g(0.05, 0.05, 2.6, 0xf4fbff, LX + 0.13, 4.03, 2.4);
  { const x = 2.3, z = D / 2 - 0.45; K.cl(0.13, 0.5, 0xd02a20, x, 0.3, z); K.c(0.05, 0.08, 0x2a2a2a, x, 0.59, z, 0, 0, 0, true); K.bar(x, 0.6, z, x + 0.12, 0.45, z - 0.12, 0.02, 0x2a2a2a);
    K.b(0.2, 0.04, 0.2, 0x2a2a2a, x, 0.02, z); }
  // ---- engine on a stand ----
  { const x = -3.2, z = 0.6; K.b(0.08, 0.06, 1.0, steel, x, 0.1, z); K.b(0.9, 0.06, 0.08, steel, x, 0.1, z - 0.45); for (const [dx, dz] of [[-0.42, -0.45], [0.42, -0.45], [0, 0.48]]) K.c(0.05, 0.06, 0x111111, x + dx, 0.04, z + dz, Math.PI / 2, 0, 0, true);
    K.b(0.1, 0.8, 0.1, 0xc03028, x, 0.5, z - 0.45); K.b(0.1, 0.1, 0.36, 0xc03028, x, 0.9, z - 0.3);
    K.bb(0.7, 0.55, 0.62, 0x5a5e64, x, 1.02, z + 0.05); for (const dx of [-0.2, 0.2]) K.bb(0.22, 0.12, 0.56, 0xc03028, x + dx, 1.36, z + 0.05);
    K.c(0.12, 0.05, 0x2a2a2a, x, 0.92, z + 0.4, Math.PI / 2, 0, 0, true); K.c(0.08, 0.05, 0x2a2a2a, x + 0.2, 1.12, z + 0.4, Math.PI / 2, 0, 0, true); K.bar(x - 0.12, 0.92, z + 0.43, x + 0.2, 1.17, z + 0.43, 0.04, 0x1a1a1a);
    sol(x - 0.55, x + 0.55, z - 0.6, z + 0.6); }
  // ---- tripod work light aimed at the lift ----
  { const x = -5.75, z = -1.25; for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; K.bar(x, 1.0, z, x + Math.cos(a) * 0.38, 0.02, z + Math.sin(a) * 0.38, 0.03, 0x2a2a2a); }
    K.c(0.025, 1.0, 0x2a2a2a, x, 1.4, z, 0, 0, 0, true); K.bb(0.36, 0.28, 0.22, 0xe0a820, x + 0.06, 1.95, z - 0.12, 0.5, -0.4); K.g(0.28, 0.2, 0.03, 0xfff6d0, x + 0.12, 1.92, z - 0.24, 0.5, -0.4);
    K.bar(x, 0.6, z, x - 0.5, 0.02, z + 0.6, 0.02, 0x1a1a1a); sol(x - 0.4, x + 0.4, z - 0.4, z + 0.4); }
  // ---- the tyre stack by the door reads as tyres: seams, a rim and the hole on top ----
  { const x = -7.0, z = 3.6; for (const y of [0.29, 0.56, 0.83]) K.c(0.47, 0.03, 0x0c0c0e, x, y, z); K.c(0.27, 0.012, 0x6a6e74, x, 1.116, z); K.c(0.17, 0.016, 0x0a0a0a, x, 1.12, z); }
  // ---- boxes of the next patch, not shipped ----
  { const x = -7.4, z = 5.3; K.bb(0.9, 0.62, 0.8, 0xb8925a, x, 0.31, z); K.bb(0.66, 0.46, 0.6, 0xc8a26a, x + 0.05, 0.85, z - 0.04, 0.2); K.b(0.92, 0.04, 0.12, 0xd8c890, x, 0.63, z);
    K.sign(['PATCH 0.48', 'DO NOT SHIP'], { bg: '#c8a26a', fg: '#7a1a10', pw: 256, ph: 128, border: false }, 0.56, 0.28, x + 0.08, 0.86, z + 0.27 + 0.02, 0.2);
    sol(x - 0.5, x + 0.5, z - 0.45, z + 0.45); }
  // ---- Zeke's corner: a rug under the desk, a beanbag for "meetings" ----
  K.b(5.0, 0.012, 3.6, 0x3a2a3a, 4.95, 0.026, 2.75); K.b(4.7, 0.014, 3.3, 0x5a3a4a, 4.95, 0.028, 2.75);
  { const x = 7.1, z = 5.0; K.s(0.6, 0.36, 0.56, 0x2a7ab0, x, 0.34, z); K.s(0.42, 0.22, 0.38, 0x3a8ac0, x - 0.08, 0.6, z + 0.06); sol(x - 0.62, x + 0.62, z - 0.58, z + 0.58); }
  // ---- floor drain ----
  K.b(0.5, 0.01, 0.5, 0x6a6c70, -1.6, 0.025, 0.4); for (let i = -2; i <= 2; i++) K.b(0.04, 0.012, 0.44, 0x2a2a2c, -1.6 + i * 0.09, 0.03, 0.4);
  const r = flush27zeke(K, g, true, 'room');
  Z27zeke.room = { R, K, n: r.meshes.length }; M27zeke.int++; M27zeke.roomTris = r.tris; M27zeke.roomDraws = r.draws; M27zeke.ms += performance.now() - t0;
}
// an open laptop: base on the desk at (x, y, z), lid behind it, screen facing +z
function laptop27zeke(K, x, y, z, glow, ry) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  { const [a, b] = at(0, 0); K.b(0.52, 0.03, 0.36, 0x9aa0a8, a, y + 0.015, b, ry); }
  { const [a, b] = at(0, 0.06); K.b(0.44, 0.005, 0.16, 0x2a2a2c, a, y + 0.032, b, ry); }
  { const [a, b] = at(0, -0.2); K.b(0.52, 0.34, 0.025, 0x9aa0a8, a, y + 0.18, b, ry, -0.22); }
  { const [a, b] = at(0, -0.183); K.g(0.46, 0.28, 0.01, glow, a, y + 0.185, b, ry, -0.22); }
}

// ---------- hooks ----------
try {
  const _bc27zeke = buildCollectibles;
  buildCollectibles = function () { const r = _bc27zeke.apply(this, arguments); try { ext27zeke(); } catch (e) { err27zeke(e); } return r; };
} catch (e) { err27zeke(e); }
try {
  const _bg27zeke = BUILD7.garage;
  BUILD7.garage = function (g, R, K, W, D) { _bg27zeke.apply(this, arguments); try { int27zeke(g, R, K, W, D); } catch (e) { err27zeke(e); } };
} catch (e) { err27zeke(e); }
try {
  const _sg27zeke = startGame;
  startGame = function (fresh) { const r = _sg27zeke.apply(this, arguments); try { if (fresh) startIntro27zeke(); } catch (e) { err27zeke(e); } return r; };
} catch (e) { err27zeke(e); }
try {
  const _uc27zeke = updateCamera;
  updateCamera = function (dt) { _uc27zeke(dt); if (Z27zeke.intro) { try { camIntro27zeke(dt); } catch (e) { err27zeke(e); Z27zeke.intro = null; } } };
} catch (e) { err27zeke(e); }
try {
  // detail6's storefront may be built after the map pass; slide it once it exists
  const _uhr27zeke = updateHR;
  updateHR = function (dt) { _uhr27zeke(dt); if (!Z27zeke.moved6 && Z27zeke.extBuilt) { try { move627zeke(); } catch (e) { err27zeke(e); Z27zeke.moved6 = -1; } } };
} catch (e) { err27zeke(e); }
window.__oj27zeke = { M27zeke, Z27zeke, LIFT27zeke, EXT27zeke, introShot27zeke, int27zeke, ext27zeke };
