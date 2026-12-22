// The Pairing, the first night. Canon: "They seal the ones nobody paid for in by twos." Two go in; one comes
// out a cadet; the other is carried out by the other door, and nobody says where it goes. The room as the old game
// builds it: a sealed marble drum, its floor laid in squares and palest in the middle, a broken ring of gold let into it, columns,
// one shaft of light, two doors (the one they came in by, and the other, standing dark), and a gallery in the dark edged
// in gold, with lamps on it, where three of them are keeping score. Half a loaf lies on a lift ticket. Fifteen Assayers
// watch, and an Assayer's boots burn blue, because he does not stand on the ground the cadets bleed on.
// Ours: how each thing is made, the seal on the near door, and where the loaf lies.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOISE } from '../render/materials.js';
import { marble, timber, bakeStill } from './surfaces.js';

export const CHAMBER = { x: 0, z: 90, r: 5.6 };   // well outside the valley; the valley is hidden while he is here
const R = 7.4, H = 6.4, BY = 2.5, ARC = Math.PI * 0.72;   /* the drum; the gallery's floor, and how far round it goes */

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const lathe = (pts, seg = 20, a = 0, l = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg, a, l);
const join = (gs) => { gs = gs.map(g => g.index ? g.toNonIndexed() : g); return mergeGeometries(gs, false); };

// the floor, one picture of all of it
function floorTexture() {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), S = N / (2 * (R + 0.2)), mid = N / 2;
  let s = 97; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#6d675d'; g.fillRect(0, 0, N, N); const T = 0.86, n = 9;
  for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const x = mid + i * T * S, y = mid + j * T * S, w = T * S, d = Math.hypot(i + 0.5, j + 0.5) * T, k = 0.95 + r() * 0.1, b = d < 2.5 ? [188, 180, 165] : (i + j) & 1 ? [146, 140, 131] : [96, 91, 88];
    g.fillStyle = `rgb(${b.map(v => v * k | 0).join()})`; g.fillRect(x + 0.8, y + 0.8, w - 1.6, w - 1.6); g.save(); g.beginPath(); g.rect(x + 1, y + 1, w - 2, w - 2); g.clip();
    for (let v = 0; v < 3; v++) { g.strokeStyle = r() < 0.55 ? `rgba(74,70,72,${0.1 + r() * 0.2})` : `rgba(255,250,240,${0.1 + r() * 0.18})`; g.lineWidth = 0.5 + r() * 1.4; let a = x + r() * w, q = y - 2; g.beginPath(); g.moveTo(a, q); while (q < y + w) { a += (r() - 0.42) * 16; q += 3 + r() * 9; g.lineTo(a, q); } g.stroke(); }
    g.restore(); }
  g.lineWidth = 0.13 * S; g.strokeStyle = '#b98c38'; for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; g.beginPath(); g.arc(mid, mid, 5.15 * S, a, a + 0.105); g.stroke(); }   /* canon: the ring of gold, in forty-four pieces */
  g.lineWidth = 0.025 * S; for (const q of [5.0, 5.3]) { g.beginPath(); g.arc(mid, mid, q * S, 0, 7); g.stroke(); }
  // scrubbed after every pair of them, and it has not all come out
  for (let i = 0; i < 26; i++) { const a = r() * 7, d = Math.sqrt(r()) * 3.8 * S, x = mid + Math.cos(a) * d, y = mid + Math.sin(a) * d, q = (0.1 + r() * 0.42) * S, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, `rgba(96,44,32,${0.08 + r() * 0.16})`); gr.addColorStop(1, 'rgba(96,44,32,0)'); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
  for (let i = 0; i < 900; i++) { const a = r() * 7, d = Math.sqrt(r()) * 4.6 * S; g.strokeStyle = `rgba(${r() < 0.5 ? '40,34,30' : '250,244,232'},${0.05 + r() * 0.13})`; g.lineWidth = 0.6 + r(); const x = mid + Math.cos(a) * d, y = mid + Math.sin(a) * d, t = r() * 7, l = 3 + r() * 22; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); g.stroke(); }
  const edge = g.createRadialGradient(mid, mid, 5.4 * S, mid, mid, R * S); edge.addColorStop(0, 'rgba(24,20,18,0)'); edge.addColorStop(1, 'rgba(24,20,18,.62)'); g.fillStyle = edge; g.fillRect(0, 0, N, N);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
let softT = null;
const soft = () => { if (softT) return softT; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,255,255,.42)'); q.addColorStop(0.6, 'rgba(255,255,255,.1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return softT = new THREE.CanvasTexture(c); };

// Fifteen Assayers, made once and drawn fifteen times: a robe in folds with the hands put away in its sleeves, a tall round hood with a
// gilt band and a dark opening, gold eyes in it, a stole in each man's own colour, and under the hem no feet, but fire.
function assayers(n) {
  const V = THREE.Vector3;
  const body = lathe([[0.3, 0], [0.37, 0.02], [0.335, 0.25], [0.28, 0.62], [0.25, 0.95], [0.255, 1.18], [0.235, 1.34]], 40); { const p = body.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + (Math.sin(a * 11) * 0.6 + Math.sin(a * 17 + 1) * 0.4) * 0.075 * Math.max(0, 1 - y / 1.2); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 0.92); } body.computeVertexNormals(); }
  const cape = lathe([[0.335, 1.1], [0.325, 1.16], [0.29, 1.32], [0.2, 1.45], [0.12, 1.51]], 24); cape.scale(1, 1, 0.86);
  const limb = (a, b, r0, r1) => { const A = new V(...a), B = new V(...b), g = new THREE.CylinderGeometry(r1, r0, A.distanceTo(B), 10, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), B.clone().sub(A).normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return g; };
  const arms = [-1, 1].flatMap(s => [limb([s * 0.27, 1.3, 0.0], [s * 0.31, 1.0, 0.1], 0.085, 0.105), limb([s * 0.3, 1.02, 0.08], [s * -0.03, 0.98, 0.27], 0.1, 0.12)]);
  const gap = 0.62, hoodLow = lathe([[0.17, 1.44], [0.168, 1.56], [0.162, 1.7], [0.15, 1.82]], 22, gap, Math.PI * 2 - gap * 2), hoodTop = lathe([[0.15, 1.82], [0.15, 1.89], [0.136, 1.965], [0.104, 2.025], [0.055, 2.06], [0.001, 2.07]], 20);
  const robe = join([body, cape, ...arms, hoodLow, hoodTop]);
  const tor = (r, t, y, sz = 1) => { const g = new THREE.TorusGeometry(r, t, 5, 26); g.rotateX(Math.PI / 2); g.scale(1, 1, sz); return g.translate(0, y, 0); };
  const gilt = join([tor(0.362, 0.014, 0.025, 0.92), tor(0.152, 0.013, 1.82), tor(0.332, 0.01, 1.105, 0.86), new THREE.CylinderGeometry(0.042, 0.042, 0.012, 16).rotateX(Math.PI / 2).translate(0, 1.2, 0.29)]);
  const face = new THREE.SphereGeometry(0.13, 14, 10); face.scale(1, 1.5, 0.92); face.translate(0, 1.62, 0.008);
  const eyes = join([-0.036, 0.036].map(x => new THREE.SphereGeometry(0.0105, 6, 5).scale(1.3, 0.7, 0.6).translate(x, 1.655, 0.125)));
  const strip = (s) => { const g = new THREE.BoxGeometry(0.07, 0.86, 0.012, 1, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + 0.43) / 0.86; p.setXYZ(i, p.getX(i) + s * (0.085 + 0.02 * (1 - t)), 0.18 + t * 0.78, p.getZ(i) + 0.345 - t * 0.085); } g.computeVertexNormals(); return g; };
  const stole = join([strip(-1), strip(1), new THREE.OctahedronGeometry(0.026).translate(0, 1.83, 0.16)]);
  const mats = [std('#a9a395', { roughness: 0.92, side: THREE.DoubleSide }), std('#c2933c', { metalness: 0.75, roughness: 0.35 }), new THREE.MeshBasicMaterial({ color: '#07060a' }), new THREE.MeshBasicMaterial({ color: '#f0c65c' }), std('#ffffff', { roughness: 0.85 })];
  const parts = [robe, gilt, face, eyes, stole].map((g, i) => { const m = new THREE.InstancedMesh(g, mats[i], n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; return m; });
  // what they stand on: blue fire, one draw for all of them
  const fg = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); fg.index = q.index; fg.attributes.position = q.attributes.position; fg.attributes.uv = q.attributes.uv; const at = new Float32Array(n * 4); fg.setAttribute('at', new THREE.InstancedBufferAttribute(at, 4)); fg.instanceCount = n;
  const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } },
    vertexShader: 'attribute vec4 at; varying vec2 vU; varying float vP; void main(){ vU = uv * 2.0 - 1.0; vP = at.w; vec4 m = modelViewMatrix * vec4(at.xyz, 1.0); m.xy += position.xy * vec2(0.95, 0.5); gl_Position = projectionMatrix * m; }',
    fragmentShader: `varying vec2 vU; varying float vP; uniform float uT; ${NOISE} void main(){ float f = 0.75 + 0.25 * sin(uT * 11.0 + vP) + 0.12 * sin(uT * 23.0 + vP * 2.0), t = gn(vec3(vU.x * 4.0 + vP, vU.y * 2.0 - uT * 2.2, vP)); float g = exp(-dot(vU, vU) * (3.4 + t * 1.8)); float core = exp(-dot(vU * vec2(1.5, 3.4), vU * vec2(1.5, 3.4)) * 3.0); gl_FragColor = vec4((vec3(0.16, 0.36, 1.0) * g * 0.75 + vec3(0.65, 0.82, 1.0) * core * 0.8) * f, 1.0); }` });
  const flames = new THREE.Mesh(fg, fm); flames.frustumCulled = false;
  return { parts, flames, at, fm };
}

export function buildChamber() {
  const group = new THREE.Group(); group.position.set(CHAMBER.x, 0, CHAMBER.z);
  const M = { wall: marble({ color: '#7c7468', drum: R, grime: 0.8, side: THREE.BackSide }), stone: marble({ color: '#aaa294', grime: 0.5 }), rail: marble({ color: '#8b8376', side: THREE.DoubleSide }), shade: std('#2e2a27', { roughness: 0.95, side: THREE.DoubleSide }),
    wood: timber({ color: '#54402e' }), black: timber({ color: '#17141a' }), iron: std('#33312f', { metalness: 0.7, roughness: 0.5 }), gilt: std('#bd8f3b', { metalness: 0.7, roughness: 0.36 }), glow: new THREE.MeshBasicMaterial({ color: '#ffe2a8' }), void: new THREE.MeshBasicMaterial({ color: '#030203' }) };
  M.stoneF = null; M.cloth = std('#d8d0bf'); M.page = std('#d9cfb4'); M.tallow = std('#e2d8c0');
  const still = new THREE.Group(), high = new THREE.Group(); group.add(still, high);   /* high: what stands between the fight and whoever watches it from above */ const put = (g, m, into = still) => { const q = new THREE.Mesh(g, m); q.receiveShadow = true; into.add(q); return q; };
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R + 0.2, 48), std('#ffffff', { map: floorTexture(), roughness: 0.42, envMapIntensity: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; group.add(floor);
  put(new THREE.CylinderGeometry(R, R, H, 56, 1, true).translate(0, H / 2, 0), M.wall);
  put(new THREE.CircleGeometry(R, 40).rotateX(Math.PI / 2).translate(0, H, 0), std('#2e2a27', { roughness: 0.95 }), high);   /* seen from below only: the fight is watched from above it */
  // a plinth round the foot of the wall, a gilt line on it, and a cornice. Everything on the south side has its face to the room and no back: the camera may stand behind it
  const ringOf = (pts) => { const g = lathe(pts, 64); g.computeVertexNormals(); return g; };
  const face = (m) => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.side = THREE.FrontSide; return c; }; M.stoneF = face(M.stone); M.railF = face(M.rail);
  put(ringOf([[R, 0.4], [R - 0.12, 0.38], [R - 0.14, 0.05], [R - 0.2, 0]]), M.stoneF); put(ringOf([[R - 0.115, 0.415], [R - 0.15, 0.385]]), M.gilt);
  put(ringOf([[R - 0.02, H - 0.05], [R - 0.34, H - 0.12], [R - 0.3, H - 0.3], [R - 0.12, H - 0.42], [R - 0.02, H - 0.55]]), M.stoneF, high); put(ringOf([[R - 0.29, H - 0.3], [R - 0.27, H - 0.36]]), M.gilt, high);
  // half columns against it: base, shaft with a little swell, capital
  const shaftP = [[0.36, 0], [0.36, 0.16], [0.3, 0.2], [0.31, 0.27], [0.245, 0.33], [0.25, 1.9], [0.235, 3.6], [0.21, H - 0.98], [0.24, H - 0.95], [0.24, H - 0.9], [0.21, H - 0.87], [0.23, H - 0.78], [0.36, H - 0.62], [0.36, H - 0.5]];
  const cols = [[], []], near = (a) => Math.cos(a) > 0.1 ? 1 : 0; for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * Math.PI * 2; const g = lathe(shaftP, 14, -Math.PI / 2, Math.PI); g.rotateY(a + Math.PI); g.translate(Math.sin(a) * (R - 0.05), 0, Math.cos(a) * (R - 0.05)); cols[near(a)].push(g); } put(join(cols[0]), M.stoneF); put(join(cols[1]), M.stoneF, high);
  const bands = [[], []]; for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * Math.PI * 2; const g = lathe([[0.245, H - 0.9], [0.245, H - 0.95]], 12, -Math.PI / 2, Math.PI); g.rotateY(a + Math.PI); g.translate(Math.sin(a) * (R - 0.05), 0, Math.cos(a) * (R - 0.05)); bands[near(a)].push(g); } put(join(bands[0]), M.gilt); put(join(bands[1]), M.gilt, high);

  // the two doors. South, the one they came in by: oak and iron, and sealed behind them. North, the other
  let under = null; const hinge = new THREE.Group(), leaf = new THREE.Group(), hung = new THREE.Group();
  for (const s of [1, -1]) { const d = new THREE.Group(); d.rotation.y = s > 0 ? 0 : Math.PI; still.add(d); const w = s > 0 ? M.wood : M.black, z = R - 0.14;   /* built at +z, facing in */
    if (s < 0) { hinge.rotation.y = Math.PI; hinge.add(leaf); leaf.position.set(-0.75, 0, z); group.add(hinge); hung.position.set(0.75, 0, -z); leaf.add(hung); put(box(1.5, 2.55, 0.02, 0, 1.275, R - 0.075), M.void, d); }   /* the other door is hung on a hinge, with nothing behind it but the dark */
    const on = s > 0 ? d : hung;
    put(box(1.5, 2.55, 0.1, 0, 1.275, z), w, on); for (const x of [-0.5, -0.25, 0, 0.25, 0.5]) put(box(0.02, 2.5, 0.012, x, 1.26, z - 0.055), M.shade, on);
    for (const x of [-0.9, 0.9]) { put(box(0.3, 2.75, 0.34, x, 1.375, z), M.stone, d); put(box(0.36, 0.14, 0.4, x, 2.7, z), M.stone, d); }
    put(box(2.3, 0.34, 0.4, 0, 2.94, z), M.stone, d); put(box(2.36, 0.05, 0.44, 0, 3.12, z), M.gilt, d); put(box(2.12, 0.035, 0.42, 0, 2.79, z), M.gilt, d);
    for (const y of [0.45, 1.25, 2.1]) { put(box(1.46, 0.075, 0.03, 0, y, z - 0.07), M.iron, on); for (let k = -3; k <= 3; k++) put(new THREE.SphereGeometry(0.022, 6, 4).translate(k * 0.22, y, z - 0.088), M.iron, on); }
    const ring = new THREE.TorusGeometry(0.075, 0.012, 6, 16); ring.translate(0.52, 1.02, z - 0.1); put(ring, M.iron, on);
    if (s > 0) { put(box(1.5, 0.075, 0.008, 0, 1.55, z - 0.09).rotateZ(0.0), M.cloth, d); put(box(0.075, 0.5, 0.008, 0.02, 1.32, z - 0.094), M.cloth, d); put(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 14).rotateX(Math.PI / 2).translate(0, 1.55, z - 0.105), std('#8f2323', { roughness: 0.45 }), d); }   /* a ribbon and wax over the join */
  }
  { const g = new THREE.PlaneGeometry(1.5, 0.75); g.translate(0, 0.38, -(R - 0.27)); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 v; void main(){ float a = exp(-v.y * 5.0) * smoothstep(0.0, 0.25, v.x) * smoothstep(1.0, 0.75, v.x); gl_FragColor = vec4(vec3(0.2, 0.34, 0.6) * a * 0.55, 1.0); }' })); under = m; group.add(m); }   /* under the other door, a cold light: canon */

  // the gallery
  const a0 = -ARC / 2, wedge = (r, y0, y1) => new THREE.CylinderGeometry(r, r, y1 - y0, 44, 1, true, Math.PI + a0, ARC).translate(0, (y0 + y1) / 2, 0), E = R - 1.55;
  { const sl = new THREE.RingGeometry(E - 0.08, R, 44, 1, Math.PI / 2 + a0, ARC); put(sl.clone().rotateX(-Math.PI / 2).translate(0, BY + 0.12, 0), M.shade); put(sl.rotateX(-Math.PI / 2).translate(0, BY - 0.14, 0), M.shade); }
  put(wedge(E - 0.08, BY - 0.14, BY + 0.14), M.rail);
  for (const t of [0, 1]) { const a = Math.PI + a0 + t * ARC, L = R - E + 0.08; put(box(0.06, 0.29, L, 0, BY, E - 0.08 + L / 2).rotateY(a), M.rail); }   /* its two ends, closed */ put(wedge(E - 0.1, BY + 0.1, BY + 0.145), M.gilt); put(wedge(E - 0.09, BY - 0.13, BY - 0.1), M.gilt);
  const arcAt = (t, r) => { const a = Math.PI + a0 + t * ARC; return [Math.sin(a) * r, Math.cos(a) * r, a]; };
  { const b = [], pr = [[0.045, 0], [0.045, 0.04], [0.026, 0.07], [0.05, 0.2], [0.05, 0.27], [0.022, 0.42], [0.022, 0.5], [0.042, 0.56], [0.042, 0.62]]; for (let i = 0; i < 46; i++) { const [x, z] = arcAt((i + 0.5) / 46, E); b.push(lathe(pr, 7).translate(x, BY + 0.14, z)); } put(join(b), M.railF); }
  { const cap = new THREE.TorusGeometry(E, 0.055, 6, 48, ARC); cap.rotateX(Math.PI / 2); cap.rotateY(Math.PI / 2 + a0 + ARC - Math.PI + Math.PI); cap.translate(0, BY + 0.8, 0); put(cap, M.gilt); }
  for (const t of [0.0, 0.2, 0.37, 0.63, 0.8, 1.0]) { const [x, z] = arcAt(t, E + 0.02); put(lathe([[0.2, 0], [0.2, 0.1], [0.14, 0.16], [0.125, BY - 0.42], [0.14, BY - 0.38], [0.21, BY - 0.24], [0.21, BY - 0.14]], 14).translate(x, 0, z), M.stoneF); }   /* clear of the other door */
  // canon: three of them keep the score. A slope on the rail, the open book, a lamp
  const lampsAt = [], deskG = [];
  for (const t of [0.24, 0.5, 0.76]) { const [x, z, a] = arcAt(t, E + 0.12), d = new THREE.Group(); d.position.set(x, BY + 0.86, z); d.rotation.y = a + Math.PI; still.add(d);
    put(new THREE.BoxGeometry(0.62, 0.03, 0.36).rotateX(-0.42), M.wood, d); for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.24, 0.018, 0.27).rotateZ(s * -0.06).rotateX(-0.42).translate(s * 0.122, 0.028, 0), M.page, d);
    put(new THREE.CylinderGeometry(0.03, 0.05, 0.03, 10).translate(0.38, 0.02, 0), M.gilt, d); put(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8).translate(0.38, 0.09, 0), M.tallow, d); put(new THREE.SphereGeometry(0.026, 8, 6).scale(1, 1.7, 1).translate(0.38, 0.19, 0), M.glow, d); lampsAt.push([x + Math.cos(a) * -0.38, BY + 1.06, z + Math.sin(a) * 0.38]); }
  // fifteen of them
  const N = 15, STOLES = ['#54427e', '#7c3428', '#30497e', '#266a66', '#94803f', '#44703a', '#7a3f62', '#5c5c62'], who = [], A = assayers(N), col = new THREE.Color();
  for (let i = 0; i < N; i++) { const [x, z] = arcAt((i + 0.5) / N, R - 0.7 - (i % 2) * 0.32); who.push({ x, z, base: Math.atan2(-x, -z), ry: Math.atan2(-x, -z), ph: i * 1.7, lag: 0.6 + (i * 1.7 % 1) * 1.4, s: 0.97 + ((i * 7) % 5) * 0.022, tip: ((i * 5) % 7 - 3) * 0.012 }); A.parts[4].setColorAt(i, col.set(STOLES[(i * 3) % STOLES.length])); }
  group.add(...A.parts, A.flames);

  // the light: a ring of lamps hung over the floor, and what it throws
  const lamp = new THREE.Group(); lamp.position.y = H - 1.4; group.add(lamp);
  { const L = new THREE.Group(); lamp.add(L); for (const [r, y, t] of [[0.72, 0, 0.045], [0.66, -0.07, 0.02], [0.34, 0.5, 0.025]]) put(new THREE.TorusGeometry(r, t, 6, 36).rotateX(Math.PI / 2).translate(0, y, 0), M.gilt, L);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4, g = new THREE.CylinderGeometry(0.009, 0.009, 0.63, 4); g.rotateZ(0.645); g.translate(0.53, 0.25, 0); g.rotateY(a); put(g, M.iron, L); } put(new THREE.CylinderGeometry(0.014, 0.014, 0.92, 5).translate(0, 0.94, 0), M.iron, L); for (let i = 0; i < 2; i++) put(new THREE.BoxGeometry(0.68, 0.02, 0.02).rotateY(i * Math.PI / 2).translate(0, 0.5, 0), M.gilt, L);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = Math.cos(a) * 0.72, z = Math.sin(a) * 0.72; put(new THREE.CylinderGeometry(0.05, 0.03, 0.05, 8).translate(x, 0.05, z), M.gilt, L); put(new THREE.SphereGeometry(0.042, 8, 6).scale(1, 1.5, 1).translate(x, 0.12, z), M.glow, L); } bakeStill(L); }
  const spot = new THREE.SpotLight('#ffe7c2', 44, 15, 0.8, 0.85, 1.5); spot.position.set(0, H - 1.3, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; spot.shadow.camera.near = 0.5; spot.shadow.camera.far = 12;
  spot.target.position.set(0, 0, 0); group.add(spot, spot.target);
  const south = new THREE.PointLight('#ffb070', 4.5, 8, 1.7); south.position.set(0, 2.9, R - 1.3); const scoreL = new THREE.PointLight('#ffc07a', 3.2, 7, 1.7); scoreL.position.set(0, BY + 1.75, -(E - 0.55)); const small = [south, scoreL]; group.add(...small);
  const blue = new THREE.PointLight('#6f9cff', 6, 7, 1.7); blue.position.set(0, BY + 0.35, -(R - 1.0)); group.add(blue);
  // the shaft of it (canon), and the dust in it
  const shaftM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } },
    vertexShader: 'varying vec3 vN, vE, vP; void main(){ vP = position; vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vE = -m.xyz; gl_Position = projectionMatrix * m; }',
    fragmentShader: `varying vec3 vN, vE, vP; uniform float uT; ${NOISE} void main(){ float f = pow(abs(dot(normalize(vN), normalize(vE))), 1.7), y = vP.y / 5.0 + 0.5, a = atan(vP.x, vP.z); float st = 0.7 + 0.45 * gn(vec3(cos(a) * 3.0, sin(a) * 3.0, uT * 0.07)); gl_FragColor = vec4(vec3(1.0, 0.84, 0.6) * f * st * (0.02 + 0.13 * y * y) * smoothstep(0.0, 0.2, y), 1.0); }` });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 4.7, 5, 36, 1, true).translate(0, 2.5 + 0.02, 0), shaftM); shaft.geometry.translate(0, -2.52, 0); shaft.position.y = 2.52; shaft.renderOrder = 4; group.add(shaft);
  const DN = 90, dp = new Float32Array(DN * 3); for (let i = 0; i < DN; i++) { const y = (i * 0.618 % 1) * 4.6 + 0.2, a = i * 2.4, r = Math.sqrt(i / DN) * (4.2 - y * 0.72); dp.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); }
  const dustG = new THREE.BufferGeometry(); dustG.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dustM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } }, vertexShader: 'uniform float uT; varying float vA; void main(){ vec3 p = position; float h = fract(sin(dot(p, vec3(12.98, 78.2, 37.7))) * 43758.5); p.x += sin(uT * 0.11 + h * 40.0) * 0.4; p.z += cos(uT * 0.09 + h * 60.0) * 0.4; p.y += sin(uT * 0.07 + h * 20.0) * 0.5; vA = (0.35 + 0.65 * h) * (0.6 + 0.4 * sin(uT * (0.5 + h) + h * 30.0)); vec4 m = modelViewMatrix * vec4(p, 1.0); gl_PointSize = clamp(16.0 / -m.z, 1.0, 5.0); gl_Position = projectionMatrix * m; }', fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.88, 0.66) * vA * 0.5 * smoothstep(0.5, 0.1, d), 1.0); }' });
  const dust = new THREE.Points(dustG, dustM); dust.frustumCulled = false; group.add(dust);
  const halo = (x, y, z, s, c, o) => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: c, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: o })); h.position.set(x, y, z); h.scale.setScalar(s); group.add(h); return h; };
  const halos = [halo(0, H - 1.25, 0, 3.4, '#ffd9a0', 0.55), ...lampsAt.map(p => halo(...p, 1.0, '#ffc27a', 0.6))];
  // brackets between the columns on the bare south side
  for (const a of [Math.PI * 2 / 14, Math.PI * 4 / 14]) for (const s of [-1, 1]) { const b = new THREE.Group(); b.rotation.y = s * a; still.add(b);
    put(box(0.12, 0.42, 0.04, 0, 2.05, R - 0.04), M.gilt, b); put(box(0.03, 0.03, 0.2, 0, 2.0, R - 0.14), M.iron, b); put(new THREE.CylinderGeometry(0.075, 0.04, 0.09, 10).translate(0, 2.06, R - 0.24), M.iron, b); put(new THREE.SphereGeometry(0.045, 8, 6).scale(1, 1.8, 1).translate(0, 2.17, R - 0.24), M.glow, b); halos.push(halo(Math.sin(s * a) * (R - 0.3), 2.17, Math.cos(s * a) * (R - 0.3), 1.3, '#ffb566', 0.5)); }
  // canon: half a loaf, torn, on a lift ticket. By the door they came in at
  { const L = new THREE.Group(); L.position.set(1.62, 0, 6.15); L.rotation.y = 0.7; still.add(L); put(new THREE.BoxGeometry(0.3, 0.004, 0.15).rotateY(0.2).translate(0.03, 0.004, 0.03), std('#e4d8b8'), L);
    const cr = new THREE.SphereGeometry(0.115, 18, 12, 0, Math.PI); { const p = cr.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * 1.05, Math.max(0, y * 0.72 + 0.03), p.getZ(i) * 1.15); } } cr.computeVertexNormals(); put(cr, std('#a8743a', { roughness: 0.95 }), L);
    const cb = new THREE.CircleGeometry(0.112, 18), p = cb.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 1.03, Math.max(0, p.getY(i) * 0.72 + 0.03), (Math.sin(i * 7.7) * 0.5) * 0.02 - 0.003); cb.rotateY(Math.PI); cb.computeVertexNormals(); put(cb, std('#ecdcb4', { roughness: 1, side: THREE.DoubleSide }), L); }
  bakeStill(still); bakeStill(high); bakeStill(hung);
  // "They carried him out by the other door." Two of them come down for it, a litter slung between them (OURS: the litter; the words say
  // only that he was carried). Built with the room, shown for the one line.
  const bier = new THREE.Group(), two = assayers(2); two.fm.uniforms.uT = A.fm.uniforms.uT; bier.visible = false; group.add(bier); bier.add(...two.parts, two.flames);
  for (let i = 0; i < 2; i++) two.parts[4].setColorAt(i, col.set('#5c5c62'));
  const slung = new THREE.Group(); bier.add(slung);
  { for (const x of [-0.3, 0.3]) put(new THREE.CylinderGeometry(0.022, 0.022, 2.7, 8).rotateX(Math.PI / 2).translate(x, 0, 0), M.wood, slung);
    const cl = new THREE.PlaneGeometry(0.62, 1.95, 8, 12).rotateX(-Math.PI / 2), q = cl.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) / 0.31; q.setY(i, -0.085 * (1 - u * u) - 0.01 * Math.sin(q.getZ(i) * 5)); } cl.computeVertexNormals(); put(cl, std('#b9ad95', { roughness: 1, side: THREE.DoubleSide }), slung);
    for (const z of [-0.98, 0.98]) put(new THREE.BoxGeometry(0.66, 0.03, 0.04).translate(0, 0, z), M.wood, slung); bakeStill(slung); }
  const way = new THREE.CatmullRomCurve3([[3.3, -1.9], [1.9, -2.75], [0.55, -3.9], [0, -5.4], [0, -7.2], [0, -9.4]].map(([x, z]) => new THREE.Vector3(x, 0, z))), wayL = way.getLength(), bp = new THREE.Vector3(), bt = new THREE.Vector3(); let bear = null;
  const carryTick = (t) => { const b = bear, k = Math.max(0, t - b.t0), d = Math.min(wayL - 0.01, 0.3 + k * b.v), at = (q, o) => way.getPointAt(Math.max(0, Math.min(1, q / wayL)), o);
    at(d + 0.6, bt); at(d - 0.6, bp); const ry = Math.atan2(bt.x - bp.x, bt.z - bp.z); at(d, bp); const y = 1.02 + Math.sin(k * 1.9) * 0.012;
    slung.position.set(bp.x, y, bp.z); slung.rotation.y = ry;
    for (const [i, o] of [[0, 1.36], [1, -1.52]]) { const x = bp.x + Math.sin(ry) * o, z = bp.z + Math.cos(ry) * o, h = 0.16 + Math.sin(k * 1.9 + i) * 0.015; m4.compose(ps.set(x, h, z), qu.setFromEuler(eu.set(0.05, ry, 0)), sc.setScalar(1)); for (const p of two.parts) { p.setMatrixAt(i, m4); p.instanceMatrix.needsUpdate = true; } two.at.set([x, h - 0.03, z, i * 2], i * 4); }
    two.flames.geometry.attributes.at.needsUpdate = true;
    if (b.body) { b.body.position.set(CHAMBER.x + bp.x - Math.sin(ry) * b.off, y + b.lift, CHAMBER.z + bp.z - Math.cos(ry) * b.off); b.body.rotation.y = ry; b.body.visible = d < 8.1; }
    leaf.rotation.y = 1.75 * (t < b.shut ? 1 : Math.max(0, 1 - ((t - b.shut) / 0.75) ** 2)); };
  group.visible = false;
  const m4 = new THREE.Matrix4(), qu = new THREE.Quaternion(), eu = new THREE.Euler(), ps = new THREE.Vector3(), sc = new THREE.Vector3();
  return {
    group, spot, floorY: 0,
    // carried out: { t0, v: metres a second, shut: when the door goes to, body, lift, off }; nothing puts it all away again
    carry(o) { bear = o || null; bier.visible = !!o; under.visible = !o; if (!o) leaf.rotation.y = 0; else carryTick(o.t0); },
    update(t, focus, dt = 0.016, eye = null) {
      const over = !!eye && eye.y > H - 2.4; high.visible = lamp.visible = halos[0].visible = shaft.visible = !over;   /* the fight is watched from up beside the lamp: it would hang across the lens */
      // the hoods follow the fight below, each a little late and not all the way: men watching, not statues (OURS)
      const fx = focus ? focus.x - CHAMBER.x : 0, fz = focus ? focus.z - CHAMBER.z : 0;
      for (let i = 0; i < N; i++) { const w = who[i]; let d = Math.atan2(fx - w.x, fz - w.z) - w.base; d = Math.max(-0.55, Math.min(0.55, Math.atan2(Math.sin(d), Math.cos(d))));
        w.ry += (w.base + d + Math.sin(t * 0.23 + w.ph) * 0.06 - w.ry) * Math.min(1, dt * w.lag); const y = BY + 0.22 + Math.sin(t * 0.9 + w.ph) * 0.03;
        m4.compose(ps.set(w.x, y, w.z), qu.setFromEuler(eu.set(0.03, w.ry, w.tip)), sc.setScalar(w.s)); for (const p of A.parts) p.setMatrixAt(i, m4); A.at.set([w.x, y - 0.03, w.z, w.ph], i * 4); }
      if (bear) carryTick(t);
      for (const p of A.parts) p.instanceMatrix.needsUpdate = true; A.flames.geometry.attributes.at.needsUpdate = true;
      A.fm.uniforms.uT.value = shaftM.uniforms.uT.value = dustM.uniforms.uT.value = t;
      south.intensity = 4.5 * (1 + Math.sin(t * 7) * 0.05); scoreL.intensity = 3.2 * (1 + Math.sin(t * 6.1 + 2) * 0.05 + Math.sin(t * 17) * 0.03);
      for (let i = 0; i < halos.length; i++) halos[i].material.opacity = (i ? 0.5 : 0.55) * (1 + Math.sin(t * 8 + i * 2.1) * 0.08);
      lamp.rotation.y = Math.sin(t * 0.3) * 0.05;
    },
  };
}
