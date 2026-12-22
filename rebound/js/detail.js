// DETAIL KIT: the city's props built to the same standard as Kip. Rounded, bevelled bodies instead of
// bare boxes; cars with wheel arches, a glasshouse with pillars, lathed tyres and hubcaps, a grille,
// round headlamps, wrap-round tail lamps, bumpers, plates, mirrors, door seams and handles; facade
// trim in 3D (window sills and hoods, floor bands, corner quoins, drainpipes, window AC units) that
// lines up with the windows painted on the facade textures; and signs with a body, a frame, bolts and,
// on lit signs, a neon tube round the edge. Everything here is looks only: colliders stay as they were.
import THREE from './three.js';
import { toon } from './materials.js';
import * as TX from './textures.js';

const cache = new Map();
const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
// a material only the detail kit uses, flagged so the builder doesn't render it into the shadow map:
// trim this small casts no shadow anyone could see, and skipping it saves the triangles twice over
export function trimMat(hex) { const m = toon(hex, { cache: false }); m.userData.noShadow = true; return m; }

// a box with rounded edges and corners (radius r), centred on the origin
export function rbox(w, h, d, r = 0.05, seg = 1) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.lineTo(-x, -y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: seg, curveSegments: 2 });
  g.translate(0, 0, -(d - 2 * r) / 2);
  g.computeVertexNormals();
  return g;
}

// extrude a side profile drawn in (z forward, y up) across the car's width (x), centred
function sideExtrude(pts, width, bevel, arcs = []) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (p === 'arc') { const a = arcs.shift(); s.lineTo(a[0] + a[2], a[1]); s.absarc(a[0], a[1], a[2], 0, Math.PI, false); }
    else s.lineTo(p[0], p[1]);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: width - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 6 });
  g.translate(0, 0, -(width - 2 * bevel) / 2);
  g.rotateY(-Math.PI / 2); // profile x → car z, extrusion → car x
  g.computeVertexNormals();
  return g;
}

const lineZ = (a, b, y) => a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);

// ------------------------------------------------------------------ wheels
export function wheelGeos() {
  return once('wheel', () => {
    // tyre: a lathed ring with rounded shoulders, axis along x
    const prof = [[0.2, -0.125], [0.3, -0.13], [0.34, -0.08], [0.345, 0], [0.34, 0.08], [0.3, 0.13], [0.2, 0.125]].map(([r, y]) => new THREE.Vector2(r, y));
    const tyre = new THREE.LatheGeometry(prof, 12); tyre.rotateZ(Math.PI / 2);
    // hub: a dished chrome disc each side, a centre cap and five lug nuts
    const hubs = [], nuts = [];
    for (const s of [-1, 1]) {
      const d = new THREE.CircleGeometry(0.2, 12); d.rotateY(s * Math.PI / 2); d.translate(s * 0.128, 0, 0); hubs.push(d);
      const c = new THREE.CylinderGeometry(0.06, 0.075, 0.04, 8); c.rotateZ(Math.PI / 2); c.translate(s * 0.14, 0, 0); hubs.push(c);
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, n = new THREE.CylinderGeometry(0.018, 0.018, 0.03, 4, 1, true); n.rotateZ(Math.PI / 2); n.translate(s * 0.14, Math.cos(a) * 0.12, Math.sin(a) * 0.12); nuts.push(n); }
    }
    return { tyre, hub: merge(hubs), nut: merge(nuts) };
  });
}

function merge(list) {
  // minimal merge (position/normal/uv), non-indexed
  const geos = list.map((g) => (g.index ? g.toNonIndexed() : g));
  let n = 0; for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of geos) {
    if (!g.attributes.normal) g.computeVertexNormals();
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    o += g.attributes.position.count;
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return m;
}
const T = (g, x, y, z, ry = 0, rx = 0, rz = 0) => { g = g.clone(); g.rotateX(rx); g.rotateZ(rz); g.rotateY(ry); g.translate(x, y, z); return g; };

// ------------------------------------------------------------------ cars
// Two body styles. Returned as { paint, glass, chrome, dark, head, tail, plate, tyre, hub } geometries in
// the car's own frame (front +z, origin on the ground at the centre). Colliders are the old boxes:
// body to 1.02 m, cabin to 1.64 m.
export function carGeos(style = 'sedan') {
  return once('car-' + style, () => {
    const W = 1.9, BV = 0.07;
    const hatch = style === 'hatch';
    const RA = [-1.4, 0.34, 0.47], FA = [1.4, 0.34, 0.47];
    // body side profile: rear bumper → trunk → beltline → hood → nose → under, round the wheel arches
    const body = hatch
      ? [[-2.12, 0.3], [-2.17, 0.62], [-2.1, 1.0], [1.0, 1.0], [1.95, 0.9], [2.16, 0.78], [2.17, 0.42], [2.1, 0.3], 'arc', [-0.93, 0.3], 'arc']
      : [[-2.12, 0.3], [-2.18, 0.62], [-2.12, 0.96], [-1.3, 1.02], [1.0, 1.0], [1.95, 0.9], [2.16, 0.78], [2.17, 0.42], [2.1, 0.3], 'arc', [-0.93, 0.3], 'arc'];
    const paint = [sideExtrude(body, W - 0.02, BV, [FA, RA])];
    // glasshouse: rear foot, rear top, front top, front foot
    const R0 = hatch ? [-2.05, 1.0] : [-1.25, 1.0], R1 = hatch ? [-1.75, 1.58] : [-0.85, 1.58], F1 = [0.42, 1.6], F0 = [0.98, 1.0];
    paint.push(sideExtrude([R0, R1, F1, F0], 1.56, 0.04));
    // glass band: the same slopes pushed out a touch, between the sill and the roof
    const gy0 = 1.08, gy1 = 1.5;
    const glass = [sideExtrude([[lineZ(R0, R1, gy0) - 0.035, gy0], [lineZ(R0, R1, gy1) - 0.035, gy1], [lineZ(F0, F1, gy1) + 0.035, gy1], [lineZ(F0, F1, gy0) + 0.035, gy0]], 1.62, 0)];
    // roof skin over the glass, and the pillars (A front, B middle, C rear) down each side
    paint.push(sideExtrude([[lineZ(R0, R1, gy1 - 0.02) - 0.04, gy1 - 0.02], [R1[0] - 0.02, 1.62], [F1[0] + 0.02, 1.64], [lineZ(F0, F1, gy1 - 0.02) + 0.04, gy1 - 0.02]], 1.6, 0.03));
    const pillar = (a, b, w) => { const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[0] - a[0], b[1] - a[1]); for (const s of [-1, 1]) paint.push(T(new THREE.BoxGeometry(0.04, len, w), s * 0.805, mid[1], mid[0], 0, ang)); };
    pillar([lineZ(F0, F1, 1.04), 1.04], [lineZ(F0, F1, 1.58), 1.58], 0.09);
    pillar([lineZ(R0, R1, 1.04), 1.04], [lineZ(R0, R1, 1.58), 1.58], hatch ? 0.12 : 0.1);
    const bz = hatch ? -0.55 : -0.2; for (const s of [-1, 1]) paint.push(T(new THREE.BoxGeometry(0.04, 0.5, 0.11), s * 0.805, 1.3, bz));
    if (hatch) for (const s of [-1, 1]) paint.push(T(new THREE.BoxGeometry(0.04, 0.5, 0.1), s * 0.805, 1.3, -1.15));
    // windscreen and rear-window frames across the slope ends (so the glass reads as panes)
    const chrome = [], dark = [], head = [], tail = [], plate = [];
    // bumpers: rounded, wrapping slightly round the corners
    chrome.push(T(rbox(1.98, 0.2, 0.2, 0.07), 0, 0.4, 2.2), T(rbox(1.98, 0.2, 0.2, 0.07), 0, 0.4, -2.19));
    for (const s of [-1, 1]) chrome.push(T(rbox(0.2, 0.2, 0.36, 0.07), s * 0.92, 0.4, 2.08), T(rbox(0.2, 0.2, 0.36, 0.07), s * 0.92, 0.4, -2.07));
    // grille with chrome bars, round headlamps in chrome bezels, little amber indicators
    dark.push(T(rbox(0.86, 0.22, 0.06, 0.02), 0, 0.64, 2.19));
    for (const y of [0.58, 0.64, 0.7]) chrome.push(T(new THREE.BoxGeometry(0.84, 0.018, 0.03), 0, y, 2.215));
    for (const s of [-1, 1]) {
      const bez = new THREE.CylinderGeometry(0.135, 0.145, 0.06, 12, 1, true); bez.rotateX(Math.PI / 2); chrome.push(T(bez, s * 0.66, 0.7, 2.15));
      const l = new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12); l.rotateX(Math.PI / 2); head.push(T(l, s * 0.66, 0.7, 2.17));
      // wrap-round tail lamps, a reversing lamp under each
      tail.push(T(rbox(0.36, 0.16, 0.08, 0.03), s * 0.68, 0.8, -2.15), T(rbox(0.08, 0.16, 0.24, 0.03), s * 0.9, 0.8, -2.05));
      head.push(T(rbox(0.16, 0.06, 0.05, 0.015), s * 0.68, 0.68, -2.16));
      // side mirrors on little stalks at the foot of the A pillar
      dark.push(T(new THREE.BoxGeometry(0.12, 0.04, 0.05), s * 0.86, 1.07, 0.75));
      chrome.push(T(rbox(0.06, 0.12, 0.17, 0.025), s * 0.93, 1.1, 0.75));
      // door seams and handles
      for (const z of hatch ? [0.85, -0.55] : [0.85, -0.2, -1.2]) dark.push(T(new THREE.BoxGeometry(0.02, 0.6, 0.022), s * 0.955, 0.7, z));
      for (const z of hatch ? [0.2] : [0.25, -0.75]) chrome.push(T(rbox(0.04, 0.035, 0.16, 0.012), s * 0.965, 0.9, z));
      // rubber strip along the sill
      dark.push(T(new THREE.BoxGeometry(0.03, 0.06, 1.7), s * 0.955, 0.36, 0));
    }
    // number plates front and back
    plate.push(T(new THREE.BoxGeometry(0.52, 0.12, 0.02), 0, 0.42, 2.31), T(new THREE.BoxGeometry(0.52, 0.12, 0.02), 0, 0.66, -2.19, Math.PI));
    // exhaust
    const ex = new THREE.CylinderGeometry(0.035, 0.035, 0.22, 8); ex.rotateX(Math.PI / 2); chrome.push(T(ex, 0.55, 0.26, -2.2));
    // the wheels
    const w = wheelGeos(), tyre = [], hub = [];
    for (const [x, z] of [[-0.83, 1.4], [0.83, 1.4], [-0.83, -1.4], [0.83, -1.4]]) { tyre.push(T(w.tyre, x, 0.345, z)); hub.push(T(w.hub, x, 0.345, z)); }
    return { paint: merge(paint), glass: merge(glass), chrome: merge(chrome), dark: merge(dark), head: merge(head), tail: merge(tail), plate: merge(plate), tyre: merge(tyre), hub: merge(hub) };
  });
}

// shared materials for the cars (paint comes from the caller)
export function carMats(hdr) {
  return once('carMats', () => {
    const m = {
      glass: toon(0x22324a), chrome: trimMat(0xd8dde3), dark: trimMat(0x1d1a22), tyre: toon(0x1c1b20), hub: trimMat(0xb8bec6),
      head: hdr(0xfff0c8, 2.2), tail: hdr(0xff2a2a, 1.5),
      plate: new THREE.MeshLambertMaterial({ map: TX.signTexture('SCRAP CITY', '#f4ecd0', '#2a2530', 256, 60) }),
    };
    for (const k of ['head', 'tail', 'plate']) m[k].userData.noShadow = true;
    return m;
  });
}

// ------------------------------------------------------------------ facades
// The facade textures tile every 8 m: two 4 m floors, two windows a floor, each window 2 m wide from
// 1 m to 3 m along its 4 m bay and from 0.875 m to 3.22 m up its floor, framed 0.16 m all round, with a
// dark joint at each floor line. dressWall puts 3D trim over that grid on one face of a box building.
//   o: the face's corner where the texture starts (u = 0) at ground level; t: unit vector along the face
//   (the direction u grows); n: outward normal; L: face length; H: wall height; skip: [u0, u1, y0, y1]
//   rectangles to leave bare (signs, fire escapes, awnings); seed: which windows get an AC unit.
export function dressWall(B, mats, { o, t, n, L, H, skip = [], seed = 1, ac = true, pipe = true, quoins = true, simple = false, top = H, pipeAt = null }) {
  const yaw = Math.atan2(n.x, n.z); // local +z = outward
  const P = (u, y, out) => [o.x + t.x * u + n.x * out, y, o.z + t.z * u + n.z * out];
  const add = (geo, mat, u, y, out) => { const [x, yy, z] = P(u, y, out); B.add(geo, mat, x, yy, z, yaw); };
  const blocked = (u0, u1, y0, y1) => skip.some(([a, b, c, d]) => u1 > a && u0 < b && y1 > c && y0 < d);
  let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  // far walls (simple) get plain boxes: a fraction of the triangles, and nobody gets close enough to tell
  const S = simple ? 's' : '', bx = (w, h, d, rr) => (simple ? new THREE.BoxGeometry(w, h, d) : rbox(w, h, d, rr, 1));
  const sill = once('sill' + S, () => bx(2.5, 0.1, 0.22, 0.03)), hood = once('hood' + S, () => bx(2.46, 0.16, 0.18, 0.04)), key = once('key' + S, () => bx(0.26, 0.24, 0.2, 0.03));
  for (let bay = 0; bay * 4 + 3 <= L + 0.01; bay++) for (let fl = 0; fl * 4 + 3.5 <= H; fl++) {
    const u = bay * 4 + 2, y0 = fl * 4 + 0.715, y1 = fl * 4 + 3.38;
    if (blocked(u - 1.3, u + 1.3, y0 - 0.1, y1 + 0.2)) continue;
    { const [wx, wy, wz] = P(u, fl * 4 + 2.048, 0); (B.cw.windows ||= []).push({ x: wx, y: wy, z: wz, nx: n.x, nz: n.z }); } // js/dressing.js puts people behind some of them
    add(sill, mats.sill, u, y0 - 0.05, 0.09);
    add(hood, mats.trim, u, y1 + 0.08, 0.07);
    add(key, mats.trim, u, y1 + 0.08, 0.1);
    // brackets under the sill
    if (ac && fl > 0 && rnd() < 0.22 && !blocked(u - 0.6, u + 0.6, y0 - 0.6, y0)) {
      add(once('ac', () => rbox(0.72, 0.46, 0.5, 0.04, 1)), mats.ac, u + 0.4, y0 + 0.25, 0.25);
      add(once('acg', () => new THREE.BoxGeometry(0.6, 0.34, 0.02)), mats.acGrille, u + 0.4, y0 + 0.25, 0.505);
    }
  }
  // floor bands at each floor line (where the texture has its dark joint), and a plinth at the foot
  const band = (y, h, d) => { if (y + h / 2 < H - 0.25) add(new THREE.BoxGeometry(L + 0.02, h, d * 2), mats.trim, L / 2, y, 0); };
  for (let y = 4.05; y < H - 0.4; y += 4) if (!blocked(0, L, y - 0.1, y + 0.1)) band(y, 0.16, 0.08);
  add(new THREE.BoxGeometry(L + 0.02, 0.5, 0.2), mats.plinth, L / 2, 0.25, 0);
  // corner quoins: alternate long and short stones up both edges
  if (quoins) for (let y = 0.55, k = 0; y + 0.4 < H; y += 0.5, k++) for (const [u, s] of [[0, 1], [L, -1]]) {
    const w = k % 2 ? 0.42 : 0.62; add(new THREE.BoxGeometry(w, 0.42, 0.1), mats.quoin, u + s * (w / 2 - 0.01), y + 0.21, 0.04);
  }
  // drainpipes from the gutter to the ground with a hopper head, brackets and a kicked-out shoe. Kip can
  // climb them (js/player.js): each one is listed in cw.pipes with the roof height it leads to.
  const pipes = B.cw.pipes || (B.cw.pipes = []);
  if (pipe) for (const pu of pipeAt || [L - 0.45]) {
    if (blocked(pu - 0.25, pu + 0.25, 0, H)) continue;
    const cyl = (rr, h) => new THREE.CylinderGeometry(rr, rr, h, 8);
    add(cyl(0.07, H - 0.6), mats.pipe, pu, (H - 0.6) / 2 + 0.25, 0.12);
    add(once('hopper', () => new THREE.CylinderGeometry(0.17, 0.09, 0.3, 8)), mats.pipe, pu, H - 0.2, 0.14);
    for (let y = 1.2; y < H - 0.5; y += 1.8) add(once('pbr', () => new THREE.BoxGeometry(0.2, 0.05, 0.16)), mats.pipeDark, pu, y, 0.08);
    const shoe = new THREE.CylinderGeometry(0.07, 0.07, 0.3, 8); shoe.rotateX(Math.PI / 2.6); add(shoe, mats.pipe, pu, 0.22, 0.2);
    const [px, , pz] = P(pu, 0, 0.12);
    pipes.push({ x: px, z: pz, y0: 0, y1: H, top, nx: n.x, nz: n.z });
  }
}

// ------------------------------------------------------------------ signs
// A sign's body: a framed box behind the printed face, a bolt in each corner, and on a lit sign a neon
// tube round the edge. (x, y, z, yaw) is the printed face; the body sits just behind it.
export function signBody(B, mats, x, y, z, w, h, yaw, glowMat) {
  const nx = Math.sin(yaw), nz = Math.cos(yaw), cx = Math.cos(yaw), cz = -Math.sin(yaw);
  const at = (lx, ly, out) => [x + cx * lx + nx * out, y + ly, z + cz * lx + nz * out];
  const put = (g, m, lx, ly, out) => { const [px, py, pz] = at(lx, ly, out); B.add(g, m, px, py, pz, yaw); };
  const fw = Math.min(0.14, 0.12 * Math.max(w, h) / 4 + 0.05);
  put(rbox(w + fw * 2, h + fw * 2, 0.1, Math.min(0.04, fw * 0.5)), mats.frame, 0, 0, -0.056);
  const b = new THREE.CylinderGeometry(Math.max(0.018, fw * 0.25), Math.max(0.018, fw * 0.25), 0.03, 8); b.rotateX(Math.PI / 2);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) put(b, mats.bolt, sx * (w / 2 + fw * 0.5), sy * (h / 2 + fw * 0.5), 0.0);
  if (glowMat) {
    const tr = Math.max(0.02, fw * 0.22), tube = (len) => new THREE.CylinderGeometry(tr, tr, len, 6);
    const hz = tube(w + fw); hz.rotateZ(Math.PI / 2);
    for (const sy of [-1, 1]) put(hz, glowMat, 0, sy * (h / 2 + fw * 0.5), 0.015);
    for (const sx of [-1, 1]) put(tube(h + fw), glowMat, sx * (w / 2 + fw * 0.5), 0, 0.015);
  }
}
