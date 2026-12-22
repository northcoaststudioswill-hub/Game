// ===== detail24.js (Pass 26, round 20): front doors kept clear, room furniture fitted to the true-size people,
// more face detail, billboards with real structure, porta-johns a person can fit in =====
// Builds on scale23 (P23 part lists merged into one vertex-coloured toon mesh). Nothing new to do or pick up:
// this only fixes and details what already stands in the world.
const D24 = { err: 0, firstErr: '', fitted: 0, kept: 0, faces: 0, boards: 0, portas: 0, treesCleared: 0 };
function err24(e) { D24.err++; if (!D24.firstErr) D24.firstErr = String(e && e.stack || e).slice(0, 300); }
const _v24 = new THREE.Vector3(), _b24 = new THREE.Box3();

// ---------- front doors: no yard fence, tree, bench or sign may stand in the 3 m in front of a door step ----------
function doorList24() {
  const out = [];
  for (const o of world.children) { const d = o.userData && o.userData.door24; if (!d) continue; if (!o.userData.inv24) { o.updateWorldMatrix(true, false); o.userData.inv24 = new THREE.Matrix4().copy(o.matrixWorld).invert(); } out.push(o); }
  return out;
}
function doorRect24(g) { // the corridor in front of the door, as a world-space box
  const d = g.userData.door24, hw = d.dw / 2 + 0.4; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const x of [d.dx - hw, d.dx + hw]) for (const z of [d.fz + 0.6, d.fz + 4.2]) { _v24.set(x, 0, z).applyMatrix4(g.matrixWorld); a0 = Math.min(a0, _v24.x); a1 = Math.max(a1, _v24.x); b0 = Math.min(b0, _v24.z); b1 = Math.max(b1, _v24.z); }
  return [a0, a1, b0, b1];
}
function doorBlocked24(x0, x1, z0, z1) {
  try {
    for (const g of doorList24()) {
      const d = g.userData.door24, e = g.matrixWorld.elements; if (Math.max(x0 - e[12], e[12] - x1, z0 - e[14], e[14] - z1) > 30) continue;
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (const x of [x0, x1]) for (const z of [z0, z1]) { _v24.set(x, 0, z).applyMatrix4(g.userData.inv24); a0 = Math.min(a0, _v24.x); a1 = Math.max(a1, _v24.x); b0 = Math.min(b0, _v24.z); b1 = Math.max(b1, _v24.z); }
      const hw = d.dw / 2 + 0.4; if (a1 > d.dx - hw && a0 < d.dx + hw && b1 > d.fz + 0.6 && b0 < d.fz + 4.2) return true;
    }
  } catch (e) { err24(e); }
  return false;
}
function doorTrees24() { // the old random trees: clear any that grew in front of a door
  try { for (let i = TREES20.length - 1; i >= 0; i--) { const [x, z, s] = TREES20[i]; if (doorBlocked24(x - 0.8 * s, x + 0.8 * s, z - 0.8 * s, z + 0.8 * s)) { TREES20.splice(i, 1); D24.treesCleared++; } }
    for (const g of doorList24()) { const n = T20.cleared || 0; const [a0, a1, b0, b1] = doorRect24(g); clearTrees20(a0, a1, b0, b1); D24.treesCleared += (T20.cleared || 0) - n; } } catch (e) { err24(e); }
}

// ---------- rooms: the furniture was built for the old 3.4 m people; bring it down to the 2.2 m cast ----------
const ROOMK24 = 0.76;
function fitRoom24(g, R, n0, W, D) {
  // pieces that touch form one piece of furniture (a van's body, cab and wheels; a toilet's bowl and tank) and shrink
  // together; furniture against a wall keeps its back to the wall
  g.updateMatrixWorld(true);
  const pup = new Set(R.puppets.map(p => p.r && p.r.root)), rings = new Set(R.rings), items = [], K = ROOMK24;
  for (const o of g.children.slice(n0)) {
    if (pup.has(o) || rings.has(o) || o.isLight || o.isSprite || o.userData.fit24) continue;
    _b24.setFromObject(o); if (_b24.isEmpty()) continue;
    const bb = [_b24.min.x - g.position.x, _b24.max.x - g.position.x, _b24.min.y, _b24.max.y, _b24.min.z - g.position.z, _b24.max.z - g.position.z];
    const back = bb[4] + D / 2, right = W / 2 - bb[1], left = bb[0] + W / 2, near = Math.min(back, right, left);
    // signs, frames and shelves hung high on a wall stay where they are: they read as the room, not as furniture
    if ((bb[2] > 2.4 && near < 1.0) || (back < 0.5 && bb[5] - bb[4] < 0.3) || ((right < 0.5 || left < 0.5) && bb[1] - bb[0] < 0.3)) { D24.kept++; continue; }
    items.push({ o, bb, flat: bb[3] - bb[2] < 0.08 && bb[2] < 0.1, c: -1 });
  }
  const par = items.map((_, i) => i), find = i => par[i] === i ? i : (par[i] = find(par[i]));
  const touch = (a, b) => a[0] < b[1] + 0.03 && b[0] < a[1] + 0.03 && a[2] < b[3] + 0.03 && b[2] < a[3] + 0.03 && a[4] < b[5] + 0.03 && b[4] < a[5] + 0.03;
  for (let i = 0; i < items.length; i++) if (!items[i].flat) for (let j = i + 1; j < items.length; j++) if (!items[j].flat && touch(items[i].bb, items[j].bb)) par[find(i)] = find(j);
  const cl = new Map(); items.forEach((it, i) => { const r = find(i); if (!cl.has(r)) cl.set(r, { bb: it.bb.slice(), list: [] }); const c = cl.get(r); c.list.push(it); for (let k = 0; k < 6; k += 2) { c.bb[k] = Math.min(c.bb[k], it.bb[k]); c.bb[k + 1] = Math.max(c.bb[k + 1], it.bb[k + 1]); } });
  const maps = [];
  for (const c of cl.values()) {
    const b = c.bb; let px = (b[0] + b[1]) / 2, pz = (b[4] + b[5]) / 2;
    if (b[4] + D / 2 < 0.7) pz = b[4]; else if (D / 2 - b[5] < 0.7) pz = b[5];
    if (W / 2 - b[1] < 0.7) px = b[1]; else if (b[0] + W / 2 < 0.7) px = b[0];
    for (const it of c.list) { const o = it.o; o.position.x = px + (o.position.x - px) * K; o.position.z = pz + (o.position.z - pz) * K; o.position.y *= K; o.scale.multiplyScalar(K); o.userData.fit24 = 1; o.userData.y24 = o.position.y; D24.fitted++; }
    maps.push({ b, px, pz });
  }
  // collision boxes follow the furniture they sit on
  R.solids.forEach((s, i) => { let best = null, ba = 0; for (const m of maps) { const ox = Math.min(s[1], m.b[1]) - Math.max(s[0], m.b[0]), oz = Math.min(s[3], m.b[5]) - Math.max(s[2], m.b[4]); if (ox > 0 && oz > 0 && ox * oz > ba) { ba = ox * oz; best = m; } }
    if (best) R.solids[i] = [best.px + (s[0] - best.px) * K, best.px + (s[1] - best.px) * K, best.pz + (s[2] - best.pz) * K, best.pz + (s[3] - best.pz) * K]; });
  D24.rooms = (D24.rooms || 0) + 1;
}
for (const key of Object.keys(BUILD7)) {
  const _b = BUILD7[key];
  BUILD7[key] = function (g, R, K, W, D) { const n0 = g.children.length; _b.apply(this, arguments); try { fitRoom24(g, R, n0, W, D); } catch (e) { err24(e); } };
}

// ---------- faces: lids, a second catch-light, nostrils, mouth corners and a lower lip ----------
const G24 = { lid: new THREE.TorusGeometry(0.1, 0.017, 4, 12, Math.PI * 0.72) };
function faceDetail24(r, look) {
  if (!r || r.kind !== 'human' || !r.head || look.noEyes) return;
  const skin = look.skin || 0xf0c8a4, L = P23(), lash = tone23(look.hc ?? 0x3a2a20, 0.5), H = look.hair || 'short';
  for (const x of [-0.25, 0.25]) {
    if (!look.shades) {
      L.add(G24.lid, lash, [x, 0.612, 0.549], [0.92, 1.18, 1], [0, 0, Math.PI * 0.14]);
      if (H === 'long' || H === 'bow') L.box(0.07, 0.02, 0.02, lash, x + Math.sign(x) * 0.1, 0.715, 0.54, 0, 0, Math.sign(x) * 0.55);
      L.ball(0.017, 0.017, 0.01, 0xffffff, x + 0.04, 0.53, 0.55, true);
    }
  }
  const nose = tone23(skin, 0.55); for (const x of [-0.034, 0.034]) L.ball(0.02, 0.013, 0.012, nose, x, 0.432, 0.575, true);
  if (look.mouth !== 'none' && look.beard !== 'full') {
    const mz = 0.51, corner = tone23(skin, 0.68); for (const x of [-0.19, 0.19]) L.ball(0.024, 0.024, 0.014, corner, x, 0.31, mz - 0.035, true);
    if (look.beard !== 'short') L.ball(0.09, 0.02, 0.026, mix24(skin, 0xc85a68, 0.35), 0, 0.2, mz + 0.012, true);
  }
  merge23(r.head, L); D24.faces++;
}
function mix24(a, b, t) { return new THREE.Color(a).lerp(new THREE.Color(b), t).getHex(); }
const _mr24 = makeRig; makeRig = function (look) { const r = _mr24.apply(this, arguments); try { faceDetail24(r, look || {}); } catch (e) { err24(e); } return r; };

// ---------- billboards: footings, a stringer and knee braces, a catwalk with a rail, a ladder, lamps on arms ----------
function billboardDetail24(g, kind) {
  try {
    const post = kind === 'post', L = P23(), steel = 0x6a6e74, dark = 0x34363a, wood = 0x4a3c30, conc = 0xa8a49a;
    const by = post ? 5.5 : 4.4, ty = post ? 9.7 : 6.8, frame = post ? wood : steel; // board bottom and top
    for (const s of [-1, 1]) {
      L.box(1.0, 0.16, 1.0, conc, s * 3.5, 0.08, 0); for (const [bx, bz] of [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]]) L.cyl(0.04, 0.06, dark, s * 3.5 + bx, 0.19, bz, 0, 0, 0, true);
      L.box(0.16, 1.42, 0.16, frame, s * 2.85, by - 0.85, 0, 0, 0, s * 0.686); // knee brace post to stringer
    }
    L.box(7.6, 0.22, 0.26, frame, 0, by - 0.2, 0); // stringer under the board
    const cw = by - 0.12, cz = post ? 0.55 : 0.5; // catwalk deck in front, with grate bars and brackets
    L.box(8.6, 0.06, 0.7, steel, 0, cw, cz); for (let i = -4; i <= 4; i++) L.box(0.04, 0.03, 0.66, dark, i * 1.05, cw + 0.04, cz);
    for (const x of [-3, 0, 3]) L.box(0.07, 0.07, 0.72, dark, x, cw - 0.22, cz - 0.05, 0.5, 0, 0);
    const rz = cz + 0.33, rh = 0.36; for (let x = -4.25; x <= 4.26; x += 1.7) L.box(0.04, rh, 0.04, steel, x, cw + rh / 2, rz);
    L.box(8.6, 0.04, 0.04, steel, 0, cw + rh, rz); L.box(8.6, 0.03, 0.03, steel, 0, cw + rh / 2, rz);
    for (let y = 2.2; y < cw - 0.1; y += 0.3) L.box(0.4, 0.035, 0.035, steel, 3.5, y, 0.38); // ladder up the right post
    for (const x of [3.3, 3.7]) L.box(0.05, cw - 2.0, 0.05, steel, x, 2.0 + (cw - 2.0) / 2, 0.38);
    L.box(9.6, 0.12, 0.42, dark, 0, ty + 0.06, 0); // top cap
    for (const zs of post ? [1, -1] : [1]) for (const x of [-3, 0, 3]) { // lamps lean out over the face
      L.box(0.06, 0.06, 1.0, dark, x, ty + 0.3, zs * 0.55, zs * -0.35, 0, 0); L.box(0.12, 0.3, 0.1, dark, x, ty + 0.15, zs * 0.12);
      L.box(0.44, 0.16, 0.28, dark, x, ty + 0.46, zs * 1.08); L.box(0.38, 0.03, 0.22, 0xfff0b0, x, ty + 0.375, zs * 1.08);
    }
    merge23(g, L); D24.boards++;
  } catch (e) { err24(e); }
}

// ---------- porta-johns: tall enough to stand in, with ribs, vents, a frame, a latch and a roof pipe ----------
function portaDetail24(g, col) {
  try {
    const L = P23(), rib = tone23(col, 0.78), dark = 0x2e3034, white = 0xe6e6e6;
    L.box(1.62, 0.1, 1.62, dark, 0, 0.05, 0); // skid base
    for (const s of [-1, 1]) for (const t of [-0.45, 0.45]) { L.box(0.05, 2.2, 0.09, rib, s * 0.765, 1.2, t); L.box(0.09, 2.2, 0.05, rib, t, 1.2, -0.765); } // moulded ribs on the sides and back
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L.box(0.03, 0.06, 0.46, dark, s * 0.762, 2.05 + i * 0.09, 0); // side vents
    L.box(0.06, 1.76, 0.04, white, -0.48, 1.1, 0.8); L.box(0.06, 1.76, 0.04, white, 0.48, 1.1, 0.8); L.box(1.02, 0.06, 0.04, white, 0, 1.98, 0.8);
    L.box(0.05, 0.2, 0.06, 0x8a8a8a, 0.34, 1.1, 0.83); L.box(0.16, 0.07, 0.03, 0xd82020, 0.3, 1.42, 0.815); // pull and OCCUPIED tab
    for (const y of [0.45, 1.75]) L.box(0.06, 0.14, 0.05, 0x8a8a8a, -0.46, y, 0.82); // hinges
    L.cyl(0.07, 0.5, dark, 0.45, 2.85, -0.45, 0, 0, 0, true); L.cyl(0.11, 0.08, dark, 0.45, 3.12, -0.45, 0, 0, 0, true); // roof vent pipe
    merge23(g, L); g.scale.set(1.12, 1.38, 1.12); g.userData.p24 = 1; D24.portas++;
  } catch (e) { err24(e); }
}
const _tip24 = tipPorta; tipPorta = function (o) { const was = o.tipped; _tip24.apply(this, arguments); if (!was && o.g && o.g.userData.p24) o.g.position.y = 0.86; };

window.__oj24 = { D24, doorBlocked24, doorList24, fitRoom24, faceDetail24 };
