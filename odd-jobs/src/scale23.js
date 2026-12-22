// ===== Pass 25 (round 19): true scale, and more detail on what already exists. No new content. =====
// William (Dec 15): "The doors are too low the scale is off. All existing items and characters need more detail like the cars weapons etc"
//  - people were drawn about 3.4 m tall with their shoes 0.37 m under the ground, as tall as the 3 m doors. They are now
//    about 2.2 m (the chunky cartoon heads stay), stand on the ground, and step up onto the 0.14 m sidewalk slabs
//  - dogs come down with them; name tags, dialogue close-ups, the freeze block and the on-foot camera follow
//  - people get ears, collars, buttons, a chest pocket, trouser cuffs, shoe soles and laces (merged into a few meshes)
//  - cars get lamp lenses with chrome rings, indicators, a grille, number plates, mirrors, door seams and handles,
//    wipers, an exhaust and hubcaps with lug nuts and tyre walls (merged, and hidden when far away)
//  - the tools on the belt are rebuilt with real shapes: a bell plunger, a pipe wrench with teeth and a knurled nut,
//    a lathe-turned skillet, a tined rake, a drum drain snake, a pistol-grip hydro jet with its tank, a prize zucchini,
//    a domed slushie, a telescoping selfie stick with a phone and a lidded cooler
const SC23 = { K: 0.66, KD: 0.62, rigs: 0, dogs: 0, det: 0, cars: 0, tools: 0, err: 0, firstErr: '', walk: null, lift: 0, vcm: null };
function err23(e) { SC23.err++; if (!SC23.firstErr) SC23.firstErr = String(e && e.stack || e).slice(0, 300); }

// ---------- merge small parts into one vertex-coloured toon mesh ----------
function vcm23() { return SC23.vcm || (SC23.vcm = new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true, gradientMap: TOON_RAMP })); }
const _m23 = new THREE.Matrix4(), _q23 = new THREE.Quaternion(), _e23 = new THREE.Euler(), _v23 = new THREE.Vector3(), _s23 = new THREE.Vector3();
const G23 = { box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(0.5, 10, 7), sphS: new THREE.SphereGeometry(0.5, 7, 5), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12), cylS: new THREE.CylinderGeometry(0.5, 0.5, 1, 7) };
// a part list: [geometry, colour, position, scale, rotation]
function P23() { const L = []; L.add = (geo, col, p, s, r) => { L.push([geo, col, p || [0, 0, 0], s || [1, 1, 1], r || [0, 0, 0]]); return L; };
  L.box = (w, h, d, col, x, y, z, rx, ry, rz) => L.add(G23.box, col, [x, y, z], [w, h, d], [rx || 0, ry || 0, rz || 0]);
  L.ball = (rx, ry, rz, col, x, y, z, small) => L.add(small ? G23.sphS : G23.sph, col, [x, y, z], [rx * 2, ry * 2, rz * 2]);
  L.cyl = (r, h, col, x, y, z, rx, ry, rz, small) => L.add(small ? G23.cylS : G23.cyl, col, [x, y, z], [r * 2, h, r * 2], [rx || 0, ry || 0, rz || 0]);
  return L; }
function merge23(parent, L, mat) {
  if (!L.length) return null;
  const parts = []; let n = 0;
  for (const [geo, col, p, s, r] of L) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    _m23.compose(_v23.set(p[0], p[1], p[2]), _q23.setFromEuler(_e23.set(r[0], r[1], r[2])), _s23.set(s[0], s[1], s[2])); g.applyMatrix4(_m23);
    parts.push([g, new THREE.Color(col), _m23.determinant() < 0]); n += g.attributes.position.count;
  }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), cc = new Float32Array(n * 3); let off = 0;
  for (const [g, c, flip] of parts) {
    const a = g.attributes.position.array, b = g.attributes.normal.array, cnt = g.attributes.position.count;
    for (let t = 0; t < cnt; t += 3) for (let k = 0; k < 3; k++) { const src = (t + (flip ? [0, 2, 1][k] : k)) * 3, d = (off + t + k) * 3; pos[d] = a[src]; pos[d + 1] = a[src + 1]; pos[d + 2] = a[src + 2]; nor[d] = b[src]; nor[d + 1] = b[src + 1]; nor[d + 2] = b[src + 2]; cc[d] = c.r; cc[d + 1] = c.g; cc[d + 2] = c.b; }
    off += cnt; g.dispose();
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, mat || vcm23()); m.castShadow = false; m.receiveShadow = true; m.userData.noOutline = true; m.userData.det23 = true; parent.add(m); SC23.det++; return m;
}
function tone23(c, k) { const x = new THREE.Color(c); x.multiplyScalar(k); return x.getHex(); }
function lift23(c, k) { const x = new THREE.Color(c); x.lerp(new THREE.Color(0xffffff), k); return x.getHex(); }

// ---------- 1. scale: a group under each rig root carries the size, so the old code that sets root scale still works ----------
function wrapScale23(r, k, lift) {
  if (!r || !r.root || r.root.userData.sc23) return r;
  const g = new THREE.Group(); g.name = 'sc23';
  while (r.root.children.length) g.add(r.root.children[0]);
  r.root.add(g); g.scale.setScalar(k); g.position.y = lift * k; r.root.userData.sc23 = g; r.sc23 = k; return r;
}
// people: ears, collar, buttons, pocket, trouser cuffs, soles and laces
function rigDetail23(r, look) {
  if (!r || r.kind !== 'human' || !r.head || !r.torso) return;
  const skin = look.skin || 0xf0c8a4, top = look.top ?? 0x6a8ac0, bot = look.bot ?? 0x3a4a6a, shoe = look.shoe || 0x2a2a2a, W = look.wide ? 1.25 : 1;
  const H = look.hair || 'short';
  const hd = P23();
  if (H !== 'long' && H !== 'bow' && look.hat !== 'helmet' && look.hat !== 'pulldown' && !look.noEars) for (const x of [-1, 1]) { hd.ball(0.08, 0.15, 0.12, skin, x * 0.68, 0.46, 0.04, true); hd.ball(0.035, 0.08, 0.05, tone23(skin, 0.82), x * 0.74, 0.46, 0.07, true); }
  merge23(r.head, hd);
  const ts = P23(), dark = tone23(top, 0.72), light = lift23(top, 0.35);
  if (!look.dress) { ts.box(0.24, 0.07, 0.16, light, -0.13 * W, 0.865, 0.21, 0.5, 0.45, 0.35); ts.box(0.24, 0.07, 0.16, light, 0.13 * W, 0.865, 0.21, 0.5, -0.45, -0.35); }
  if (!look.tie && !look.bib && !look.vest && !look.dress) { for (const y of [0.66, 0.52, 0.38]) ts.cyl(0.028, 0.02, dark, 0, y, 0.322, Math.PI / 2, 0, 0, true); ts.box(0.012, 0.42, 0.012, dark, 0.04, 0.52, 0.318); }
  if (!look.bib && !look.vest) { ts.box(0.17, 0.15, 0.02, tone23(top, 0.86), 0.21 * W, 0.62, 0.3, 0, -0.18, 0); ts.box(0.17, 0.03, 0.025, dark, 0.21 * W, 0.69, 0.305, 0, -0.18, 0); }
  merge23(r.torso, ts);
  for (const leg of [r.legL, r.legR]) { if (!leg) continue; const ls = P23(), sole = (new THREE.Color(shoe)).getHSL({}).l > 0.55 ? 0x5a4a3a : 0xece6da;
    ls.ball(0.235, 0.05, 0.325, sole, 0, -1.04, 0.1, true);
    ls.box(0.12, 0.025, 0.12, lift23(shoe, 0.75), 0, -0.86, 0.21, -0.35, 0, 0); ls.box(0.1, 0.02, 0.02, lift23(shoe, 0.75), 0, -0.875, 0.17, -0.35, 0, 0);
    if (!look.dress) ls.add(new THREE.TorusGeometry(0.17, 0.03, 5, 12), tone23(bot, 0.78), [0, -0.78, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    merge23(leg, ls); }
}
{
  const _mr = makeRig;
  makeRig = function (look) {
    const r = _mr(look);
    try { wrapScale23(r, SC23.K, 0.375); SC23.rigs++; rigDetail23(r, look || {}); } catch (e) { err23(e); }
    return r;
  };
  const _md = makeDog;
  makeDog = function () { const r = _md.apply(this, arguments); try { wrapScale23(r, SC23.KD, 0.075); SC23.dogs++; } catch (e) { err23(e); } return r; };
  const _pn = placeNPC;
  placeNPC = function (id, x, z, yaw) {
    const n = _pn(id, x, z, yaw);
    try { if (n && n.label) { const k = n.rig.kind; n.label.position.y = k === 'human' ? 2.75 : k === 'dog' ? 1.55 : n.label.position.y; } } catch (e) { err23(e); }
    return n;
  };
  if (typeof shotNPC === 'function') {
    const _sn = shotNPC;
    shotNPC = function (id, d) {
      const ok = _sn(id, d); try { const n = NPCS[id]; if (ok && CAMSHOT && n && n.rig.sc23) { const k = 0.72, t = CAMSHOT.t, p = CAMSHOT.p; const dy = 0.55 * (n.rig.root.scale.x || 1) * (1 - SC23.K); t[1] -= dy; p[1] -= dy; for (let i = 0; i < 3; i++) p[i] = t[i] + (p[i] - t[i]) * k; } } catch (e) { err23(e); }
      return ok;
    };
  }
  if (typeof freezePed7 === 'function') {
    const _fz = freezePed7;
    freezePed7 = function (p, secs, kind) { _fz(p, secs, kind); try { if (p.ice7 && !p.ice7.userData.k23) { p.ice7.userData.k23 = true; p.ice7.scale.setScalar(SC23.K); } } catch (e) { err23(e); } };
  }
}

// ---------- 2. sidewalks: a 1 m grid of where the 0.14 m slabs are, so people stand on them instead of in them ----------
function buildWalk23() {
  const x0 = -380, z0 = -280, nx = 760, nz = 560, A = new Uint8Array(nx * nz), h = ROAD_W / 2, SW = 4.6, SO = h + 0.2 + SW / 2;
  const fill = (ax0, ax1, az0, az1) => { const i0 = Math.max(0, Math.ceil(ax0 - x0)), i1 = Math.min(nx - 1, Math.floor(ax1 - x0)), j0 = Math.max(0, Math.ceil(az0 - z0)), j1 = Math.min(nz - 1, Math.floor(az1 - z0)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) A[j * nx + i] = 1; };
  for (const R of ROADS) {
    const vert = R[0] === R[2]; if (!vert && R[1] !== R[3]) continue;
    const a0 = vert ? Math.min(R[1], R[3]) : Math.min(R[0], R[2]), a1 = vert ? Math.max(R[1], R[3]) : Math.max(R[0], R[2]);
    for (const sd of [-1, 1]) {
      const lane = (vert ? R[0] : R[1]) + sd * SO; let segs = [[a0 - h - SW, a1 + h + SW]];
      for (const O of ROADS) { if (O === R) continue; const ov = O[0] === O[2]; if (ov === vert) continue;
        const oc = ov ? O[0] : O[1], ob0 = (ov ? Math.min(O[1], O[3]) : Math.min(O[0], O[2])) - h, ob1 = (ov ? Math.max(O[1], O[3]) : Math.max(O[0], O[2])) + h;
        if (lane + SW / 2 < ob0 || lane - SW / 2 > ob1) continue; const c0 = oc - h, c1 = oc + h;
        segs = segs.flatMap(([u, v]) => (c1 <= u || c0 >= v) ? [[u, v]] : [[u, c0], [c1, v]].filter(([p, q]) => q - p > 0.5)); }
      for (const [u, v] of segs) { if (vert) fill(lane - SW / 2 + 0.3, lane + SW / 2 - 0.3, u + 0.3, v - 0.3); else fill(u + 0.3, v - 0.3, lane - SW / 2 + 0.3, lane + SW / 2 - 0.3); }
    }
  }
  SC23.walk = { x0, z0, nx, nz, A };
}
function walkH23(x, z) { const W = SC23.walk; if (!W) return 0; const i = Math.round(x - W.x0), j = Math.round(z - W.z0); if (i < 0 || j < 0 || i >= W.nx || j >= W.nz) return 0; return W.A[j * W.nx + i] ? 0.14 : 0; }
{
  const _bc = buildCollectibles;
  // street props were sized for the old giant people: bring the worst ones down, and stand them on the slabs
  const PROPK23 = { hydrant: 0.72, mailbox: 0.84, trash: 0.86, gnome: 0.78, crate: 0.9, cone: 0.9 };
  buildCollectibles = function () { _bc.apply(this, arguments); try { buildWalk23(); for (const p of PROPS) { const m = p.mesh, k = PROPK23[p.type]; if (!m) continue; if (k && !m.userData.k23) { m.userData.k23 = 1; m.scale.multiplyScalar(k); SC23.props = (SC23.props || 0) + 1; } const w = walkH23(m.position.x, m.position.z); if (w > m.position.y) m.position.y = w; } } catch (e) { err23(e); } };
  const _uhr = updateHR;
  updateHR = function (dt) {
    _uhr(dt);
    try {
      if (!SC23.walk) return;
      const up = (root, x, z) => { if (!root || !root.visible) return; const w = walkH23(x, z); if (w > root.position.y) { root.position.y = w; SC23.lift++; } };
      if (P.rig && P.onFoot && P.ground !== false) up(P.rig.root, P.x, P.z);
      for (const p of PEDS) if (p.rig && !(p.down > 0) && !p.fly) up(p.rig.root, p.rig.root.position.x, p.rig.root.position.z);
      for (const id in NPCS) { const n = NPCS[id], r = n.rig && n.rig.root; if (!r || !r.visible || r.parent !== world) continue; const y = r.position.y; if (y === 0 || y === 0.14) r.position.y = walkH23(r.position.x, r.position.z); }
    } catch (e) { err23(e); }
  };
}

// ---------- 3. cars: lamps, grille, plates, mirrors, seams, handles, wipers, exhaust, hubcaps ----------
const AMB23 = new THREE.MeshLambertMaterial({ color: 0xffa020, emissive: 0xff8000, emissiveIntensity: 0.35 });
const PLATE23 = {};
function plateMat23(txt, bg, fg) {
  const k = txt + bg; if (PLATE23[k]) return PLATE23[k];
  const c = document.createElement('canvas'); c.width = 128; c.height = 44; const g = c.getContext && c.getContext('2d');
  if (g) { g.fillStyle = bg; g.fillRect(0, 0, 128, 44); g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(3, 3, 122, 38); g.fillStyle = fg; g.font = 'bold 24px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 25); g.font = 'bold 7px sans-serif'; g.fillText('MISTAKE BAY', 64, 9); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return (PLATE23[k] = new THREE.MeshLambertMaterial({ map: t }));
}
const PLATES23 = ['MB 4721', 'PL 0098', 'MB 1313', 'PL 7742', 'MB 0451', 'OOPS 2', 'PL 5150', 'MB 8008'];
function plateFor23(otype) { if (otype === 'hatch') return ['SHIP IT', '#fff8e8', '#2a3a8a']; if (otype === 'cruiser') return ['DOME 1', '#e8f0d8', '#3a5a2a']; if (otype === 'van') return ['FLOW 1', '#fff8e8', '#2a3a8a']; if (otype === 'brickvan') return ['DRAIN 1', '#fff0e0', '#8a2a2a'];
  return [PLATES23[(SC23.cars * 5 + 3) % PLATES23.length], '#fff8e8', '#2a3a8a']; }
function carDetail23(g, otype, color) {
  const type = (VEH[otype] && VEH[otype].mesh) || otype, body = g.userData.body; if (!body) return;
  const kind = (type === 'hatch' || type === 'cruiser' || type === 'traffic') ? 'sedan' : type === 'van' ? 'van' : (type === 'yukon' || type === 'tow') ? 'truck' : null; if (!kind) return;
  const c = color ?? VEH[otype].col, heads = [], tails = [];
  body.children.forEach(o => { if (o.isMesh && o.material === HEAD_MAT) heads.push(o); else if (o.isMesh && (o.material === TAIL_MAT || o.material === g.userData.tail13)) tails.push(o); });
  if (!heads.length || !tails.length) return;
  const hw = kind === 'sedan' ? 1.05 : 1.15, zf = heads[0].position.z, zr = tails[0].position.z, hy = heads[0].position.y, ty = tails[0].position.y;
  const CH = 0xd8dce2, DK = 0x1c1e22, RB = 0x2a2a2e, det = [];
  const L = P23(), head = P23(), tail = P23(), amb = P23();
  // lamps: round lenses in chrome rings, amber indicators, a white reverse light in each tail lamp
  for (const h of heads) { const x = h.position.x, sx = Math.sign(x) || 1;
    head.ball(0.2, 0.15, 0.06, 0xffffff, x, hy, zf + 0.06);
    L.add(new THREE.TorusGeometry(0.19, 0.035, 5, 14), CH, [x, hy, zf + 0.06], [1.05, 0.8, 1]);
    amb.box(0.16, 0.1, 0.06, 0, x + sx * 0.34, hy - 0.04, zf + 0.03); }
  for (const t of tails) { const x = t.position.x, sx = Math.sign(x) || 1;
    tail.ball(0.21, 0.14, 0.06, 0, x, ty, zr - 0.06);
    L.box(0.12, 0.09, 0.05, 0xf4f4f0, x - sx * 0.3, ty - 0.02, zr - 0.04);
    amb.box(0.12, 0.09, 0.05, 0, x + sx * 0.3, ty - 0.02, zr - 0.04); }
  // grille with chrome slats and a badge
  const gw = Math.max(0.6, Math.abs(heads[0].position.x) * 2 - 0.55);
  L.box(gw, 0.32, 0.05, DK, 0, hy - 0.05, zf + 0.03);
  for (const k of [-1, 0, 1]) L.box(gw - 0.06, 0.035, 0.03, CH, 0, hy - 0.05 + k * 0.09, zf + 0.06);
  L.cyl(0.07, 0.03, CH, 0, hy - 0.05, zf + 0.08, Math.PI / 2, 0, 0, true);
  // side: door seams, chrome handles, a rubber rub strip; mirrors on the cabin corners
  const sideY = kind === 'van' ? 1.6 : kind === 'truck' ? 1.25 : 1.05, sideH = kind === 'van' ? 1.9 : kind === 'truck' ? 1.15 : 0.85;
  const seams = kind === 'sedan' ? [0.8, -0.42, -1.5] : kind === 'van' ? [zf - 1.0, zf - 2.3, zr + 1.6] : [zf - 1.5, zf - 3.0];
  const mz = kind === 'sedan' ? 0.62 : kind === 'van' ? zf - 1.1 : (type === 'tow' ? 2.0 : 1.2), my = kind === 'sedan' ? 1.62 : kind === 'van' ? 2.0 : 2.05;
  for (const sx of [-1, 1]) {
    for (const z of seams) L.box(0.02, sideH, 0.025, DK, sx * (hw + 0.012), sideY, z);
    for (let i = 0; i < seams.length - 1; i++) L.box(0.05, 0.05, 0.2, CH, sx * (hw + 0.03), sideY + sideH * 0.3, seams[i] - 0.28);
    L.box(0.035, 0.07, Math.abs(zf - zr) * 0.72, RB, sx * (hw + 0.02), sideY - sideH * 0.18, (zf + zr) / 2);
    L.box(0.22, 0.05, 0.05, DK, sx * (hw + 0.09), my - 0.08, mz);
    L.box(0.08, 0.17, 0.27, c, sx * (hw + 0.2), my, mz);
    L.box(0.02, 0.13, 0.22, 0x9ab8d0, sx * (hw + 0.16), my, mz - 0.01);
  }
  // wipers, exhaust, antenna, fuel flap
  if (kind === 'sedan') { for (const x of [-0.35, 0.35]) L.box(0.6, 0.03, 0.04, DK, x, 1.52, 0.86, 0, 0, x < 0 ? 0.12 : -0.12); L.cyl(0.015, 0.85, DK, -0.7, 2.15, -1.6, 0, 0, 0, true); }
  else for (const x of [-0.4, 0.4]) L.box(0.7, 0.03, 0.04, DK, x, kind === 'van' ? 1.8 : 1.82, zf - (kind === 'van' ? 0.05 : 0.4), 0, 0, x < 0 ? 0.12 : -0.12);
  L.cyl(0.075, 0.34, CH, 0.55, 0.42, zr - 0.08, Math.PI / 2, 0, 0, true); L.cyl(0.05, 0.36, DK, 0.55, 0.42, zr - 0.09, Math.PI / 2, 0, 0, true);
  L.cyl(0.11, 0.02, tone23(c, 0.85), -(hw + 0.01), sideY + 0.15, zr + 0.75, 0, 0, Math.PI / 2, true);
  det.push(merge23(body, L));
  det.push(merge23(body, head, HEAD_MAT)); det.push(merge23(body, tail, g.userData.tail13 || TAIL_MAT)); det.push(merge23(body, amb, AMB23));
  // number plates
  const [txt, bg, fg] = plateFor23(otype), pm = plateMat23(txt, bg, fg);
  for (const [z, rot, y] of [[zf + 0.09, 0, hy - 0.42], [zr - 0.09, Math.PI, otype === 'hatch' ? 0.8 : ty - 0.32]]) { const p = new THREE.Mesh(G23.box, pm); p.scale.set(0.66, 0.22, 0.02); p.position.set(0, y, z); p.rotation.y = rot; p.userData.noOutline = true; body.add(p); det.push(p); }
  // hubcaps, lug nuts and tyre walls on the spinning wheel groups
  (g.userData.wheels || []).forEach(p => { const sp = p.userData && p.userData.spin, r = p.userData && p.userData.r; if (!sp || !r) return; const side = Math.sign(p.position.x) || 1, H = P23();
    H.add(new THREE.TorusGeometry(r * 0.8, r * 0.13, 5, 16), 0x34343a, [side * 0.18, 0, 0], [1, 1, 1], [0, Math.PI / 2, 0]);
    H.cyl(r * 0.58, 0.05, CH, side * 0.2, 0, 0, 0, 0, Math.PI / 2);
    H.cyl(r * 0.2, 0.08, 0xb8bcc4, side * 0.23, 0, 0, 0, 0, Math.PI / 2, true);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; H.ball(0.035, 0.035, 0.035, 0x7a7e86, side * 0.24, Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, true); }
    det.push(merge23(sp, H)); });
  g.userData.det23 = det.filter(Boolean); SC23.cars++;
}
{
  const _bcm = buildCarMesh;
  buildCarMesh = function (otype, color) { const g = _bcm(otype, color); try { carDetail23(g, otype, color); } catch (e) { err23(e); } return g; };
  // far away cars drop the small parts (they are a few pixels there anyway)
  let lodT = 0;
  const _uhr2 = updateHR;
  updateHR = function (dt) {
    _uhr2(dt);
    lodT -= dt; if (lodT > 0) return; lodT = 0.3;
    try {
      const cx = camera.position.x, cz = camera.position.z;
      const vis = c => { const d = c && c.mesh && c.mesh.userData.det23; if (!d) return; const on = Math.hypot(c.mesh.position.x - cx, c.mesh.position.z - cz) < 60; if (d.on23 === on) return; d.on23 = on; for (const m of d) m.visible = on; };
      TRAFFIC.forEach(vis); vis(car); if (HR && HR.cops) HR.cops.forEach(vis);
    } catch (e) { err23(e); }
  };
}

// ---------- 4. the tool belt, rebuilt with real shapes ----------
const LATHE23 = {};
function lathe23(key, prof, seg = 14) { return LATHE23[key] || (LATHE23[key] = new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(q[0], q[1])), seg)); }
function toolParts23(k) {
  const L = P23(), WOOD = 0xb07840, STEEL = 0x9aa4b0;
  switch (k) {
    case 'plunger':
      L.add(lathe23('plH', [[0, 0.06], [0.06, 0.05], [0.055, -0.1], [0.05, -1.0], [0, -1.0]]), WOOD);
      L.cyl(0.056, 0.06, 0xf0ece0, 0, -0.35, 0, 0, 0, 0, true); L.cyl(0.056, 0.06, 0xd83030, 0, -0.45, 0, 0, 0, 0, true);
      L.cyl(0.07, 0.08, 0xc8c8cc, 0, -1.0, 0);
      L.add(lathe23('plC', [[0.06, -0.98], [0.14, -1.02], [0.24, -1.12], [0.29, -1.26], [0.3, -1.34], [0.27, -1.36], [0.22, -1.3], [0, -1.3]], 18), 0xd83030);
      L.add(new THREE.TorusGeometry(0.285, 0.025, 5, 18), 0xa82020, [0, -1.35, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
      break;
    case 'wrench':
      L.box(0.07, 0.86, 0.06, STEEL, 0, -0.5, 0); L.box(0.13, 0.86, 0.02, STEEL, 0, -0.5, 0.035); L.box(0.13, 0.86, 0.02, STEEL, 0, -0.5, -0.035);
      L.box(0.17, 0.38, 0.12, 0xc03028, 0, -0.18, 0); for (let i = 0; i < 4; i++) L.box(0.18, 0.025, 0.13, 0x8a2018, 0, -0.06 - i * 0.08, 0);
      L.box(0.16, 0.2, 0.1, STEEL, 0.02, -0.98, 0); L.box(0.36, 0.1, 0.1, 0x8a949e, 0.12, -1.12, 0);
      L.box(0.1, 0.22, 0.1, 0x8a949e, 0.25, -1.02, 0); L.box(0.3, 0.08, 0.1, 0x8a949e, 0.14, -1.25, 0);
      for (let i = 0; i < 4; i++) { L.box(0.04, 0.04, 0.1, 0x6a727c, 0.05 + i * 0.065, -1.18, 0, 0, 0, Math.PI / 4); L.box(0.04, 0.04, 0.1, 0x6a727c, 0.05 + i * 0.065, -1.205, 0, 0, 0, Math.PI / 4); }
      L.cyl(0.07, 0.14, 0x7a828c, 0.03, -1.36, 0); for (let i = 0; i < 6; i++) L.box(0.015, 0.14, 0.02, 0x5a626c, 0.03 + Math.cos(i) * 0.07, -1.36, Math.sin(i) * 0.07);
      break;
    case 'skillet':
      L.add(lathe23('skH', [[0, 0.03], [0.05, 0.02], [0.045, -0.5], [0, -0.5]], 8), 0x2a2a2a, [0, 0, 0], [1, 1, 0.7]);
      L.add(new THREE.TorusGeometry(0.035, 0.012, 5, 10), 0x1a1a1a, [0, -0.04, 0], [1, 1, 1], [0, Math.PI / 2, 0]);
      L.add(lathe23('skP', [[0, 0.05], [0.33, 0.05], [0.4, 0.0], [0.42, -0.05], [0.36, -0.06], [0.3, -0.02], [0, -0.02]], 20), 0x262626, [0, -0.88, 0], [1, 1, 1], [0, 0, Math.PI / 2]);
      L.cyl(0.3, 0.02, 0x3a3a3a, 0.025, -0.88, 0, 0, 0, Math.PI / 2);
      L.box(0.05, 0.1, 0.12, 0x262626, 0, -1.3, 0); L.box(0.07, 0.04, 0.06, 0x3a3a3a, 0, -0.5, 0.06);
      break;
    case 'rake':
      L.add(lathe23('rkH', [[0, 0.04], [0.045, 0.03], [0.045, -1.5], [0, -1.5]], 8), WOOD);
      for (let i = 0; i < 5; i++) L.cyl(0.047, 0.012, 0x8a5a30, 0, -0.2 - i * 0.28, 0, 0, 0, 0, true);
      L.cyl(0.055, 0.12, 0xc8c8cc, 0, -1.5, 0, 0, 0, 0, true);
      L.box(0.76, 0.06, 0.07, 0x5aa040, 0, -1.58, 0);
      for (let i = 0; i < 10; i++) { const x = -0.34 + i * 0.0755; L.box(0.025, 0.2, 0.03, 0x4a8a34, x, -1.68, 0.03, 0.25, 0, 0); L.box(0.025, 0.05, 0.03, 0x4a8a34, x, -1.78, 0.08, 0.9, 0, 0); }
      break;
    case 'snake':
      L.box(0.14, 0.32, 0.14, 0xffc020, 0, -0.12, 0); L.box(0.06, 0.12, 0.05, 0x2a2a2a, 0, -0.18, 0.09);
      L.cyl(0.25, 0.22, 0x3a3a40, 0, -0.42, 0.1, 0, 0, Math.PI / 2); L.cyl(0.26, 0.03, 0xffc020, 0.11, -0.42, 0.1, 0, 0, Math.PI / 2); L.cyl(0.26, 0.03, 0xffc020, -0.11, -0.42, 0.1, 0, 0, Math.PI / 2);
      L.box(0.04, 0.2, 0.04, 0xc8c8cc, 0.15, -0.5, 0.18); L.cyl(0.03, 0.1, 0x2a2a2a, 0.2, -0.58, 0.18, 0, 0, Math.PI / 2, true);
      L.add(new THREE.TorusGeometry(0.2, 0.03, 5, 16), 0x2e2e2e, [0, -0.42, 0.1], [1, 1, 1], [0, Math.PI / 2, 0]);
      L.cyl(0.03, 0.55, 0x3a3a3a, 0, -0.85, 0.1, 0, 0, 0, true);
      for (let i = 0; i < 4; i++) L.add(new THREE.TorusGeometry(0.045, 0.014, 4, 8), 0xc0c0c0, [0, -1.14 - i * 0.04, 0.1], [1, 1, 1], [Math.PI / 2, 0, 0]);
      L.ball(0.04, 0.05, 0.04, 0xc0c0c0, 0, -1.3, 0.1, true);
      break;
    case 'jet':
      L.box(0.16, 0.3, 0.16, 0xffd030, 0, -0.14, 0); L.box(0.12, 0.08, 0.06, 0x2a2a2a, 0, -0.26, 0.11);
      L.box(0.16, 0.14, 0.22, 0xffd030, 0, -0.32, 0.06);
      L.cyl(0.05, 0.72, 0xc8ccd2, 0, -0.68, 0.06, 0, 0, 0, true); L.cyl(0.07, 0.1, 0x30a0e0, 0, -0.4, 0.06, 0, 0, 0, true);
      L.cyl(0.085, 0.14, 0x404040, 0, -1.08, 0.06); L.cyl(0.04, 0.06, 0xffd030, 0, -1.17, 0.06, 0, 0, 0, true);
      L.cyl(0.06, 0.02, 0xf4f4f0, 0.1, -0.2, 0.06, 0, 0, Math.PI / 2, true); L.cyl(0.045, 0.025, 0xd04040, 0.11, -0.2, 0.06, 0, 0, Math.PI / 2, true);
      L.add(new THREE.TorusGeometry(0.22, 0.03, 5, 12, Math.PI), 0x30a0e0, [0, 0.0, -0.22], [1, 1, 1], [0, Math.PI / 2, 0]);
      L.add(lathe23('jtT', [[0, 0.32], [0.12, 0.3], [0.2, 0.22], [0.2, -0.22], [0.12, -0.3], [0, -0.32]], 14), 0x30a0e0, [0, 0.22, -0.46], [1, 1, 1], [0.2, 0, 0]);
      L.cyl(0.205, 0.05, 0xf0f0f0, 0, 0.32, -0.44, 0.2, 0, 0); L.cyl(0.05, 0.06, 0x2a2a2a, 0, 0.56, -0.41, 0.2, 0, 0, true);
      break;
    case 'zucchini':
      L.add(lathe23('zu', [[0, 0.04], [0.08, 0.0], [0.15, -0.12], [0.17, -0.35], [0.16, -0.58], [0.11, -0.72], [0, -0.76]], 12), 0x3a8a30);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; L.box(0.02, 0.48, 0.02, 0x7ac060, Math.cos(a) * 0.162, -0.38, Math.sin(a) * 0.162, 0, -a, 0); }
      L.cyl(0.035, 0.1, 0x8a6a30, 0, 0.07, 0, 0, 0, 0, true);
      L.cyl(0.12, 0.02, 0x2a5ad0, 0, -0.3, 0.17, Math.PI / 2, 0, 0); L.cyl(0.07, 0.025, 0xf0c020, 0, -0.3, 0.18, Math.PI / 2, 0, 0, true);
      L.box(0.05, 0.16, 0.01, 0x2a5ad0, -0.03, -0.44, 0.17, 0, 0, 0.2); L.box(0.05, 0.16, 0.01, 0x2a5ad0, 0.03, -0.44, 0.17, 0, 0, -0.2);
      break;
    case 'slushie':
      L.add(lathe23('slC', [[0, -0.42], [0.13, -0.42], [0.18, 0.0], [0, 0.0]], 16), 0xf4f4f0, [0, 0.0, 0]);
      L.cyl(0.165, 0.12, 0x3080ff, 0, -0.16, 0, 0, 0, 0); L.cyl(0.152, 0.03, 0xe03040, 0, -0.27, 0, 0, 0, 0);
      L.add(lathe23('slL', [[0, 0.14], [0.08, 0.13], [0.16, 0.06], [0.19, 0.01], [0, 0.01]], 16), 0xd8eaff);
      L.ball(0.14, 0.08, 0.14, 0x3a8aff, 0, 0.05, 0);
      L.cyl(0.018, 0.34, 0xff3050, 0.04, 0.27, 0, 0, 0, 0, true); L.cyl(0.018, 0.12, 0xff3050, 0.08, 0.45, 0, 0, 0, -0.9, true);
      break;
    case 'selfie':
      L.cyl(0.045, 0.3, 0x2a2a2a, 0, -0.1, 0); for (let i = 0; i < 5; i++) L.cyl(0.048, 0.015, 0x1a1a1a, 0, -0.0 - i * 0.05, 0, 0, 0, 0, true);
      L.cyl(0.032, 0.45, 0x3a3a3a, 0, -0.45, 0, 0, 0, 0, true); L.cyl(0.026, 0.45, 0x4a4a4a, 0, -0.88, 0, 0, 0, 0, true); L.cyl(0.02, 0.2, 0x5a5a5a, 0, -1.18, 0, 0, 0, 0, true);
      L.box(0.08, 0.08, 0.06, 0x2a2a2a, 0, -1.29, 0); L.box(0.4, 0.04, 0.04, 0x2a2a2a, 0, -1.35, 0.02);
      L.box(0.36, 0.2, 0.03, 0x40d0c0, 0, -1.43, 0.04); L.cyl(0.03, 0.01, 0x101010, 0.12, -1.4, 0.025, Math.PI / 2, 0, 0, true);
      L.add(new THREE.TorusGeometry(0.06, 0.012, 4, 12), 0xf8f8f8, [-0.12, -1.4, 0.02], [1, 1, 1]);
      L.cyl(0.015, 0.12, 0xffffff, 0.06, -0.32, 0.05, 0, 0, 0, true);
      break;
    case 'cooler':
      L.box(0.6, 0.36, 0.4, 0xe03030, 0, -0.27, 0.1); L.box(0.58, 0.04, 0.38, 0xf0f0f0, 0, -0.44, 0.1);
      L.box(0.64, 0.1, 0.44, 0xffffff, 0, -0.04, 0.1); for (const z of [0.0, 0.1, 0.2]) L.box(0.6, 0.02, 0.04, 0xe8e8e8, 0, 0.015, z);
      L.box(0.04, 0.06, 0.06, 0xd0d0d0, -0.3, 0.05, 0.1); L.box(0.04, 0.06, 0.06, 0xd0d0d0, 0.3, 0.05, 0.1); L.box(0.6, 0.04, 0.05, 0xd0d0d0, 0, 0.1, 0.1);
      for (const x of [-0.32, 0.32]) L.box(0.03, 0.06, 0.18, 0xb02020, x, -0.18, 0.1);
      L.cyl(0.03, 0.03, 0xf0f0f0, 0.2, -0.38, 0.31, Math.PI / 2, 0, 0, true); L.box(0.36, 0.1, 0.01, 0xffffff, 0, -0.22, 0.305);
      break;
    default: return null;
  }
  return L;
}
if (typeof wMesh7 === 'function') {
  const _wm = wMesh7;
  wMesh7 = function (k) {
    try { const L = toolParts23(k); if (!L) return _wm(k); const g = new THREE.Group(), m = merge23(g, L); if (m) { m.castShadow = true; m.userData.det23 = false; } SC23.tools++;
      if (k === 'selfie') { const s = new THREE.Mesh(G23.box, M(0x9ff8ff, { emissive: 0x40d0c0, emissiveIntensity: 0.6 })); s.scale.set(0.3, 0.15, 0.01); s.position.set(0, -1.43, 0.06); g.add(s); }
      return g;
    } catch (e) { err23(e); return _wm(k); }
  };
}
window.__oj23 = { SC23, walkH23, merge23, toolParts23 };
