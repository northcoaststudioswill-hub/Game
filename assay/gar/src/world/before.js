// The places of the memories from before the Spire (game/recall.js).
//
// CANON, from the story bible: Cinderwell is Tiers 4 to 9 of rock round the Deep Array; laundry lines, hanging chains,
// steam vents, puddles and oil, falling soot; Authority screens looping GRATITUDE IS BREATH / THE SURFACE BURNS / REPORT
// AIR THEFT / THE AUTHORITY PROVIDES with the Watcher (a gold sun with an open eye) between; posters (REPORT AIR THEFT:
// 50 SCRIP, THE SURFACE BURNS, WORK IS WORSHIP with THEN WHO'S THE GOD? scrawled under it). Ashgate Square: the Lumen
// Pillar, the Watcher standard over the square, the east arch, Row K to the west, the noodle stall, Ivo's cart, paper
// lanterns at the First Fire; Lift Zero comes down into it. Bay Three: Valve Bank Seven on the north wall with the
// Authority-sealed line, the audit relay (a grey box with a red lamp) on the east wall straight across from the door,
// the seat board (three rows of hooks; 306 Seren's, 307 Kael's) between Bank Seven and the heart-furnace doors, the
// grating, the furnace vents. Pump Room Seven, under Tier Six, sealed by the Count: an Accredited child's table lengthened
// with a welded plate, three lamps off one arm, a tray, a drip of gold in oil, a spool of gold wire, a cot with his old
// boots under it, nine chalk strokes on the wall. Row K, K-7: Kael and Tavi's door, Seren's sun on it; her sun on the
// bunk wall. Everything else (shapes, sizes, colours, light, the pit) is OURS.
//
// Every set gives: group, update(dt), height(x, z) (the ground, for feet), blocks (what a walker may not enter:
// [x0, z0, x1, z1]), and reset().
import * as THREE from 'three';
import { washerGeo } from './washer.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
const glow = (color, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false });
const mesh = (geo, m, x = 0, y = 0, z = 0, shadow = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; return o; };
const box = (w, h, d, m, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, seg = 16) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y, z);
const flat = (w, h, m, x, y, z, ry = 0) => { const o = mesh(new THREE.PlaneGeometry(w, h), m, x, y, z, false); o.rotation.y = ry; return o; };
let seed = 3; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };

// ------------------------------------------------------------------ surfaces: grime over a base, drawn once
// (stains are soft and wrap at the edges: as plain rectangles they read as blocks on every wall. The draws on rnd() are the
// same in number and order as they were, because the sets are laid out from the same sequence)
let stains = null;
const stain = (k) => (stains || (stains = ['255,240,220', '0,0,0'].map((c) => [0, 1, 2].map((v) => {
  const e = document.createElement('canvas'); e.width = e.height = 48; const g = e.getContext('2d');
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + v, q = i ? 8 : 0, x = 24 + Math.cos(a) * q, y = 24 + Math.sin(a * 1.3) * q, r = i ? 9 + (i * 5 + v * 3) % 6 : 20, f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${c},.42)`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(0, 0, 48, 48); }
  return e;
}))))[k];
function grime(base, o = {}) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    let own = 7; const mine = () => { own = (own * 16807) % 2147483647; return own / 2147483647; };   // for what is new here, so the shared sequence is left alone
    const joints = []; joints.n = o.joints;
    const marks = [];
    for (let i = 0; i < (o.blots ?? 500); i++) { const k = rnd(), a = (k > 0.55 ? 0.05 : 0.13) * rnd(), x = rnd() * w, y = rnd() * h, sw = 2 + rnd() * (o.size ?? 22), sh = 1 + rnd() * (o.size ?? 22) * 0.6; marks.push([k > 0.55 ? 0 : 1, a, x, y, 6 + sw * 2.1, 9 + sh * 3.6, i % 3]); }
    const streaks = []; if (o.streaks) for (let i = 0; i < o.streaks; i++) { const x = rnd() * w; streaks.push([x, 2 + rnd() * 6, h * (0.3 + rnd() * 0.7)]); }
    if (o.joints) { const n = o.joints; for (let r = 0; r < n; r++) { const y = r * h / n; for (let x = (r % 2) * (w / n / 2); x < w; x += w / n * (0.8 + rnd() * 0.5)) joints.push([x, y]); } }
    // each stone its own shade, a lit top edge and a dark foot
    if (o.joints) joints.forEach(([x, y], i) => {
      const nx = joints[i + 1] && joints[i + 1][1] === y ? joints[i + 1][0] : w, hh = h / joints.n, v = mine();
      g.fillStyle = v > 0.5 ? `rgba(255,240,220,${(v - 0.5) * 0.12})` : `rgba(0,0,0,${(0.5 - v) * 0.3})`; g.fillRect(x, y, nx - x, hh);
      g.fillStyle = 'rgba(255,240,220,.07)'; g.fillRect(x + 1, y + 1, nx - x - 2, 2); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 1, y + hh - 3, nx - x - 2, 2);
    });
    for (const [k, a, x, y, sw, sh, v] of marks) { g.globalAlpha = a * 1.5; const e = stain(k)[v]; g.drawImage(e, x, y, sw, sh); if (x + sw > w) g.drawImage(e, x - w, y, sw, sh); if (y + sh > h) g.drawImage(e, x, y - h, sw, sh); }
    g.globalAlpha = 1;
    // fine grit, so a wall close to the camera isn't a smooth sheet
    for (let i = 0; i < 700; i++) { const v = mine(); g.fillStyle = v > 0.5 ? 'rgba(255,240,220,.05)' : 'rgba(0,0,0,.11)'; g.fillRect(mine() * w, mine() * h, 1, 1); }
    for (const [x, sw, len] of streaks) { const gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, 'rgba(0,0,0,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, 0, sw, len); g.fillRect(x + sw * 0.25, 0, sw * 0.5, len * 0.8); }
    if (o.joints) { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; const hh = h / joints.n; for (let r = 0; r < joints.n; r++) { g.beginPath(); g.moveTo(0, r * hh); g.lineTo(w, r * hh); g.stroke(); } for (const [x, y] of joints) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + hh); g.stroke(); } }
    if (o.rivets) for (let y = 8; y < h; y += o.rivets) for (let x = 8; x < w; x += o.rivets) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(x + 0.6, y + 0.9, 2.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,230,200,.2)'; g.beginPath(); g.arc(x, y, 2.1, 0, 7); g.fill(); }
  }, o.rep || [1, 1]);
}
const grimy = (base, o = {}) => std('#ffffff', { map: grime(base, o), roughness: o.rough ?? 0.85, metalness: o.metal ?? 0 });

// a soft round glow, for lamps and lanterns
let haloT = null;
function halo(color, size, op = 0.5) {
  haloT = haloT || canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  s.scale.set(size, size, 1); return s;
}
// motes in a box: soot falling, steam and embers rising, ash
let moteTex = null;
const MOTE = () => moteTex || (moteTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(0.45, '#888'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })());
function motes(n, boxMin, boxMax, o) {
  const P = new Float32Array(n * 3), V = [];
  for (let i = 0; i < n; i++) { P[i * 3] = boxMin[0] + rnd() * (boxMax[0] - boxMin[0]); P[i * 3 + 1] = boxMin[1] + rnd() * (boxMax[1] - boxMin[1]); P[i * 3 + 2] = boxMin[2] + rnd() * (boxMax[2] - boxMin[2]); V.push(0.6 + rnd() * 0.8); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: o.color, size: o.size, transparent: true, opacity: o.opacity ?? 0.6, depthWrite: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true, toneMapped: !o.add }));
  // round and soft, never bigger than a few pixels, and gone before it reaches the lens: drawn square and attenuated,
  // a mote a metre from the camera was a cream disc the size of a head
  pts.material.alphaMap = MOTE(); pts.material.alphaTest = 0.01;
  pts.material.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying float vFade;\nvoid main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\n  vFade = smoothstep(0.9, 2.6, -mvPosition.z);\n  gl_PointSize = min(gl_PointSize, 7.0);');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vFade;\nvoid main() {').replace('#include <alphatest_fragment>', 'diffuseColor.a *= vFade;\n#include <alphatest_fragment>');
  };
  pts.frustumCulled = false;
  let t = 0;
  pts.tick = (dt) => {
    t += dt; const p = geo.attributes.position.array;
    for (let i = 0; i < n; i++) {
      const k = i * 3; p[k + 1] += o.vy * V[i] * dt; p[k] += Math.sin(t * 0.7 + i) * (o.drift ?? 0.05) * dt; p[k + 2] += Math.cos(t * 0.5 + i * 1.3) * (o.drift ?? 0.05) * dt;
      if (p[k + 1] < boxMin[1]) p[k + 1] = boxMax[1]; if (p[k + 1] > boxMax[1]) { p[k + 1] = boxMin[1]; if (o.from) { p[k] = o.from[0] + (rnd() - 0.5) * o.from[3]; p[k + 2] = o.from[2] + (rnd() - 0.5) * o.from[3]; } }
    }
    geo.attributes.position.needsUpdate = true;
  };
  return pts;
}

// ------------------------------------------------------------------ the Authority's words, and its eye
function watcher(g, cx, cy, r, col = '#e0b44a') {
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = r * 0.08; g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, l = i % 2 ? 1.35 : 1.6; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 1.08, cy + Math.sin(a) * r * 1.08); g.lineTo(cx + Math.cos(a) * r * l, cy + Math.sin(a) * r * l); g.stroke(); }
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.lineWidth = r * 0.1; g.stroke();
  // the open eye
  g.beginPath(); g.moveTo(cx - r * 0.75, cy); g.quadraticCurveTo(cx, cy - r * 0.62, cx + r * 0.75, cy); g.quadraticCurveTo(cx, cy + r * 0.62, cx - r * 0.75, cy); g.lineWidth = r * 0.08; g.stroke();
  g.beginPath(); g.arc(cx, cy, r * 0.22, 0, 7); g.fill();
}
export const watcherTex = (bg = '#1a1410', col) => canvasTex(256, 256, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 256, 256); watcher(g, 128, 128, 62, col); });
function posterTex(lines, o = {}) {
  return canvasTex(256, 360, (g, w, h) => {
    g.fillStyle = o.bg || '#c8bea4'; g.fillRect(0, 0, w, h);
    g.fillStyle = o.band || '#7a1c14'; g.fillRect(0, 0, w, 46); g.fillRect(0, h - 26, w, 26);
    watcher(g, w / 2, 112, 34, o.eye || '#2a1c14');
    g.fillStyle = o.ink || '#1e1612'; g.textAlign = 'center';
    lines.forEach((l, i) => { g.font = `bold ${l.length > 12 ? 24 : 32}px Georgia, serif`; g.fillText(l, w / 2, 212 + i * 40); });
    if (o.scrawl) { g.save(); g.translate(w / 2, h - 52); g.rotate(-0.08); g.fillStyle = '#e8e4da'; g.font = 'italic 22px "Comic Sans MS", cursive'; g.fillText(o.scrawl, 0, 0); g.restore(); }
    // weather: tears, soot, a corner gone
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(20,14,10,${rnd() * 0.12})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 18, 1 + rnd() * 8); }
    g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(w, h); g.lineTo(w - 30 - rnd() * 30, h); g.lineTo(w, h - 30 - rnd() * 40); g.fill();
  });
}
// a screen that loops the Authority's messages, the Watcher between them
function authorityScreen(w, h) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const MSG = ['GRATITUDE IS BREATH', null, 'THE SURFACE BURNS', null, 'REPORT AIR THEFT', null, 'THE AUTHORITY PROVIDES', null];
  let i = -1, tt = 0;
  const draw = () => {
    g.fillStyle = '#0c1210'; g.fillRect(0, 0, 512, 256);
    const m = MSG[i];
    if (m) { g.fillStyle = '#e6d6a8'; g.font = 'bold 44px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, 256, 128); }
    else watcher(g, 256, 128, 60, '#e0b44a');
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < 256; y += 4) g.fillRect(0, y, 512, 2);   // scan lines
    t.needsUpdate = true;
  };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(1.15, 1.15, 1.15) }));
  m.tick = (dt) => { tt -= dt; if (tt <= 0) { i = (i + 1) % MSG.length; tt = MSG[i] ? 3.2 : 1.6; draw(); } };
  m.tick(0);
  return m;
}
function sunTexture(done = 14, wall = false) {   // Seren's sun: white-gold, rays all round (unfinished on the easel)
  return canvasTex(256, 256, (g) => {
    if (!wall) { g.fillStyle = '#2a2622'; g.fillRect(0, 0, 256, 256); }   /* on a wall there is no board: only the paint */
    const r = g.createRadialGradient(128, 128, 6, 128, 128, 70); r.addColorStop(0, '#fffbe8'); r.addColorStop(0.5, '#f6dc8a'); r.addColorStop(1, '#e8a840');
    g.fillStyle = r; g.beginPath(); g.arc(128, 128, 62, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f0c060'; g.lineCap = 'round';
    for (let i = 0; i < 18; i++) { if (i >= done) continue; const a = i / 18 * Math.PI * 2; g.lineWidth = 6 + (i % 2) * 4; g.beginPath(); g.moveTo(128 + Math.cos(a) * 76, 128 + Math.sin(a) * 76); g.lineTo(128 + Math.cos(a) * (104 + (i % 2) * 14), 128 + Math.sin(a) * (104 + (i % 2) * 14)); g.stroke(); }
  });
}
const flagTex = (rep) => canvasTex(512, 512, (g) => {
  g.fillStyle = '#5e564c'; g.fillRect(0, 0, 512, 512);
  const rows = 8, hh = 512 / rows;
  for (let r = 0; r < rows; r++) { let x = (r % 2) * -40; while (x < 512) { const w = 60 + rnd() * 70, k = 0.78 + rnd() * 0.3; g.fillStyle = `rgb(${102 * k | 0},${94 * k | 0},${84 * k | 0})`; g.fillRect(x + 3, r * hh + 3, w - 6, hh - 6); x += w; } }
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(20,16,12,${rnd() * 0.14})`; g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 5, 1 + rnd() * 3); }
  for (let i = 0; i < 9; i++) { const x = rnd() * 512, y = rnd() * 512, r = 20 + rnd() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(8,6,6,.5)'); gr.addColorStop(1, 'rgba(8,6,6,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }   // oil
}, rep);
const gratingTex = (rep) => canvasTex(128, 128, (g) => {
  g.fillStyle = '#0e0b09'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#4a423a'; for (let i = 0; i < 128; i += 16) { g.fillRect(i, 0, 4, 128); g.fillRect(0, i, 128, 4); }
  g.fillStyle = 'rgba(160,110,70,.22)'; for (let i = 0; i < 70; i++) g.fillRect(rnd() * 128, rnd() * 128, 2, 2);
}, rep);

// a hanging line between two points, with things on it (lanterns, laundry)
function sagLine(a, b, sag, n = 16) { const P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u)); } return P; }
const lineMesh = (P, col = '#1e1814') => new THREE.Line(new THREE.BufferGeometry().setFromPoints(P), new THREE.LineBasicMaterial({ color: col }));
// a vertical prop ring of chain links, hanging from the dark
function chain(x, y0, z, len, m) { const n = Math.ceil(len / 0.09), im = new THREE.InstancedMesh(new THREE.TorusGeometry(0.03, 0.009, 4, 8), m, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const y = i * 0.09; o.position.set(x, y0 - y, z); o.rotation.y = (y * 11) % 2 > 1 ? Math.PI / 2 : 0; o.updateMatrix(); im.setMatrixAt(i, o.matrix); } return im; }
// is a point inside any of the rectangles (with a margin)
// a seat knife (canon: "a hooked blade the length of your palm, for cutting a seized seat out of a valve body"), hung
// by the ring in its grip: the grip up, the blade down, the hook at the bottom turned in toward the edge. Shape ours.
const KNIFE_STEEL = std('#9a9ea4', { metalness: 0.85, roughness: 0.32 }), KNIFE_GRIP = std('#3a2818', { roughness: 0.7 });
function seatKnife() {
  const k = new THREE.Group();
  k.add(mesh(new THREE.TorusGeometry(0.011, 0.003, 5, 10), KNIFE_STEEL, 0, -0.012, 0, false));
  k.add(box(0.022, 0.075, 0.012, KNIFE_GRIP, 0, -0.06, 0));
  k.add(box(0.026, 0.008, 0.014, KNIFE_STEEL, 0, -0.1, 0));
  k.add(box(0.016, 0.085, 0.003, KNIFE_STEEL, 0.002, -0.146, 0));
  const hook = mesh(new THREE.TorusGeometry(0.014, 0.004, 5, 10, Math.PI), KNIFE_STEEL, -0.008, -0.188, 0, false); hook.rotation.z = Math.PI; k.add(hook);
  return k;
}
const inRect = (x, z, r, m = 0) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m;

// ============================================================================ Ashgate Square
// Tier Six's square. The Lumen Pillar at its north end, galleries of the tiers above going up into the dark, Row K
// off the west side, the east arch, the noodle stall and Ivo's cart. Lift Zero comes down north of the Pillar.
// wet stone, not a hole: dark and glossy in the middle, fading out at a ragged edge (a mirror-black disc read as a pit,
// and caught the key light as a white blot)
let puddleM = null;
const PUDDLE = () => puddleM || (puddleM = std('#231d17', { roughness: 0.16, metalness: 0.12, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
  alphaMap: canvasTex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); r.addColorStop(0, '#ddd'); r.addColorStop(0.55, '#aaa'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, d = w * (0.3 + Math.random() * 0.18); g.fillStyle = '#000'; g.beginPath(); g.arc(w / 2 + Math.cos(a) * d * 1.1, h / 2 + Math.sin(a) * d * 1.1, 4 + Math.random() * 9, 0, 6.28); g.fill(); } }) }));
export function buildSquare() {
  const g = new THREE.Group(); seed = 5;
  const rockM = grimy('#3c342e', { size: 30, streaks: 30, rep: [6, 3] }), wallM = grimy('#56493e', { joints: 6, streaks: 18, rep: [3, 1] }), ironM = grimy('#2e2a26', { rivets: 32, rough: 0.6, metal: 0.4 });
  const woodM = grimy('#4a3222', { size: 10, rough: 0.7 }), clothM = (c) => std(c, { side: THREE.DoubleSide, roughness: 0.95 });
  const floor = mesh(new THREE.CircleGeometry(16, 64), std('#ffffff', { map: flagTex([5, 5]), roughness: 0.82 }), 0, 0, 0, false); floor.rotation.x = -Math.PI / 2; g.add(floor);
  // puddles: dark, glossy
  for (const [x, z, r] of [[-3.2, 3.4, 0.7], [4.2, -1.6, 0.9], [-1.4, -2.6, 0.5], [2.8, 4.8, 0.6]]) { const p = mesh(new THREE.CircleGeometry(r, 24), PUDDLE(), x, 0.006, z, false); p.scale.set(1, 0.62 + (x * 7 % 3) * 0.12, 1); p.rotation.x = -Math.PI / 2; p.scale.y = 0.6 + rnd() * 0.3; g.add(p); }
  // the cavern and the tiers above: galleries with railings, lit doorways, chains and laundry between them
  const wall = mesh(new THREE.CylinderGeometry(15.5, 15.5, 30, 48, 1, true), rockM, 0, 14, 0, false); wall.material.side = THREE.BackSide; g.add(wall);
  const doorLit = [glow('#ffb468', 0.85), glow('#f0c890', 0.7), glow('#e0904a', 0.6)];
  for (let t = 0; t < 4; t++) {
    const y = 4.4 + t * 4.2, r = 14.6;
    const ledge = mesh(new THREE.RingGeometry(r - 1.5, r, 64), ironM, 0, y, 0); ledge.rotation.x = -Math.PI / 2; ledge.material.side = THREE.DoubleSide; ledge.castShadow = false; g.add(ledge);   /* a scene's light reaches only the corner of one, and threw that corner over the floor as a black shard */
    const rail = mesh(new THREE.TorusGeometry(r - 1.5, 0.03, 4, 96), ironM, 0, y + 0.95, 0, false); rail.rotation.x = Math.PI / 2; g.add(rail);
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * Math.PI * 2; if (rnd() < 0.35) continue;
      const d = flat(0.8, 1.7, rnd() < 0.55 ? doorLit[i % 3] : std('#14100c'), Math.cos(a) * (r + 0.4), y + 0.86, Math.sin(a) * (r + 0.4)); d.lookAt(0, y + 0.86, 0); g.add(d);
    }
    for (let i = 0; i < 7; i++) { const a = rnd() * Math.PI * 2, b = a + 0.4 + rnd() * 0.6; const P = sagLine([Math.cos(a) * (r - 1.4), y + 2.2, Math.sin(a) * (r - 1.4)], [Math.cos(b) * (r - 1.4), y + 2.0, Math.sin(b) * (r - 1.4)], 0.5); g.add(lineMesh(P)); for (let k = 2; k < P.length - 2; k += 2) { const sh = flat(0.32, 0.45, clothM(['#7a6a58', '#5a6a72', '#8a5a4a', '#c8bca4'][k % 4]), P[k].x, P[k].y - 0.25, P[k].z); sh.lookAt(0, sh.position.y, 0); g.add(sh); } }
  }
  for (let i = 0; i < 10; i++) { const a = rnd() * Math.PI * 2, r = 6 + rnd() * 7; g.add(chain(Math.cos(a) * r, 20, Math.sin(a) * r, 4 + rnd() * 9, ironM)); }
  // the square's edge at ground level: house fronts cut into the rock, with doors and shutters
  const blocks = [];
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2; if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) > 0) continue;   // the east arch
    if (Math.abs(Math.sin(a)) < 0.16 && Math.cos(a) < 0) continue;                                     // Row K's mouth, west
    const r = 14.2, h = 3.2 + rnd() * 0.8, w = 3.4;
    const f = new THREE.Group(); f.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); f.lookAt(0, 0, 0); g.add(f);
    if (i === 19 || i === 20) f.visible = false;   /* behind the lift: they would stand in the car */
    f.add(box(w, h, 0.6, wallM, 0, h / 2, -0.3));
    f.add(box(0.9, 1.9, 0.05, rnd() < 0.5 ? woodM : std('#1a1410'), -0.6, 0.95, 0.02));
    const win = flat(0.7, 0.55, rnd() < 0.6 ? doorLit[i % 3] : std('#0c0a08'), 0.8, 1.6, 0.03); f.add(win);
    f.add(box(0.8, 0.05, 0.12, woodM, 0.8, 1.3, 0.06));
  }
  // the east arch, and Row K's mouth to the west
  const arch = new THREE.Group(); arch.position.set(14.4, 0, 0); arch.rotation.y = -Math.PI / 2; g.add(arch);
  for (const x of [-2.4, 2.4]) arch.add(box(1.2, 5.4, 1.2, wallM, x, 2.7, 0));
  arch.add(box(6, 1.0, 1.2, wallM, 0, 5.9, 0));
  arch.add(flat(3.6, 5, std('#0a0807'), 0, 2.5, -0.5, 0));
  const rowK = new THREE.Group(); rowK.position.set(-14.4, 0, 0); rowK.rotation.y = Math.PI / 2; g.add(rowK);
  for (const x of [-1.9, 1.9]) rowK.add(box(1.0, 4.2, 1.0, wallM, x, 2.1, 0));
  rowK.add(flat(2.8, 3.8, std('#0a0807'), 0, 1.9, -0.4, 0));
  rowK.add(box(1.4, 0.4, 0.06, std('#c8bca4'), 0, 4.4, 0.52));   // ROW K, painted
  // the Lumen Pillar: what Cinderwell has instead of a sun
  const PX = 0, PZ = -6;
  const pillarTex = canvasTex(256, 512, (g, w, h) => {   /* glass panes in iron mullions, hottest in the middle of each pane, so it reads as a lamp and not a white slab */
    g.fillStyle = '#c89a58'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { const x0 = i * w / 8; const gr = g.createLinearGradient(x0, 0, x0 + w / 8, 0); gr.addColorStop(0, '#e6b878'); gr.addColorStop(0.5, '#fff4d8'); gr.addColorStop(1, '#e6b878'); g.fillStyle = gr; g.fillRect(x0 + 3, 0, w / 8 - 6, h); }
    g.fillStyle = 'rgba(90,60,30,.55)'; for (let y = 0; y < h; y += h / 10) g.fillRect(0, y, w, 4);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(80,50,20,${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2 + Math.random() * 18); } });
  pillarTex.repeat.set(2, 1); pillarTex.wrapS = THREE.RepeatWrapping;
  const pillar = cyl(0.62, 0.72, 16, new THREE.MeshBasicMaterial({ map: pillarTex, color: new THREE.Color('#fff6e0').multiplyScalar(1.05), toneMapped: false }), PX, 8, PZ, 32); pillar.castShadow = false; g.add(pillar);
  for (let y = 0.8; y < 16; y += 1.6) { const b = cyl(0.76, 0.76, 0.12, ironM, PX, y, PZ, 32); b.castShadow = false; g.add(b); }   /* the Pillar casts none, and its hoops alone threw black discs on the house fronts */
  g.add(cyl(1.25, 1.45, 0.6, wallM, PX, 0.3, PZ, 32)); g.add(cyl(1.0, 1.1, 0.3, ironM, PX, 0.75, PZ, 32));
  const pHalo = halo('#fff0c8', 9, 0.32); pHalo.position.set(PX, 4, PZ + 0.6); g.add(pHalo);
  const pl = new THREE.PointLight('#ffe8b8', 26, 28, 1.3); pl.position.set(PX, 4, PZ + 1.4); g.add(pl);
  blocks.push([PX - 1.5, PZ - 1.5, PX + 1.5, PZ + 1.5]);
  // the Watcher standard over the square: the same cloth that hangs over the Assay's dais
  const std1 = flat(3.2, 5.2, std('#ffffff', { map: watcherTex('#3a1410'), side: THREE.DoubleSide, roughness: 0.9 }), PX, 11.5, PZ + 1.0); g.add(std1);
  g.add(box(3.6, 0.08, 0.08, ironM, PX, 14.15, PZ + 1.0));
  // Authority screens, high on the cavern wall either side of the Pillar
  const screens = [];
  for (const [x, z] of [[-7.5, -11.8], [7.5, -11.8]]) { const s = authorityScreen(3.2, 1.6); s.position.set(x, 6.2, z); s.lookAt(0, 6.2, 0); g.add(s); g.add(box(3.4, 1.8, 0.2, ironM, x, 6.2, z - 0.15).rotateY(Math.atan2(-x, -z))); screens.push(s); }
  // posters on the house fronts nearest the square
  const POST = [[['REPORT', 'AIR THEFT', '50 SCRIP'], {}], [['THE SURFACE', 'BURNS'], { band: '#2a3a4a' }], [['WORK IS', 'WORSHIP'], { scrawl: "THEN WHO'S THE GOD?" }], [['GRATITUDE', 'IS BREATH'], { band: '#6a5a1a' }]];
  [[-0.5, 1], [0.35, 0], [2.6, 2], [3.4, 3], [-2.2, 0], [-2.9, 2]].forEach(([a, k], i) => { const r = 13.78; const p = flat(0.62, 0.88, std('#ffffff', { map: posterTex(...POST[k]), roughness: 0.95 }), Math.cos(a) * r, 1.75 + (i % 2) * 0.15, Math.sin(a) * r); p.lookAt(0, p.position.y, 0); p.rotateZ((rnd() - 0.5) * 0.08); g.add(p); });
  // the noodle stall: a counter under an awning, a pot steaming, a lamp
  const stall = new THREE.Group(); stall.position.set(6.6, 0, 3.8); stall.rotation.y = -2.1; g.add(stall);
  stall.add(box(2.2, 1.0, 0.7, woodM, 0, 0.5, 0)); stall.add(box(2.3, 0.06, 0.8, grimy('#6a4a30'), 0, 1.03, 0));
  for (const x of [-1.05, 1.05]) stall.add(box(0.07, 2.3, 0.07, woodM, x, 1.15, -0.3));
  const awn = box(2.6, 0.04, 1.3, clothM('#8a3a22'), 0, 2.3, 0.15); awn.rotation.x = 0.22; stall.add(awn);
  stall.add(cyl(0.2, 0.18, 0.28, ironM, -0.5, 1.2, 0)); stall.add(cyl(0.16, 0.16, 0.2, ironM, 0.4, 1.16, 0.05));
  for (const x of [-0.6, 0.2, 0.9]) stall.add(cyl(0.16, 0.14, 0.5, woodM, x, 0.25, 0.75, 10));
  const sLamp = mesh(new THREE.SphereGeometry(0.09, 10, 8), glow('#ffc070', 1.4), 0, 2.0, 0.3, false); stall.add(sLamp); const sh = halo('#ffb060', 1.4, 0.45); sh.position.copy(sLamp.position); stall.add(sh);
  const sL = new THREE.PointLight('#ffb060', 6, 7, 1.6); sL.position.set(0, 1.9, 0.4); stall.add(sL);
  { const w = stall.localToWorld(new THREE.Vector3(0, 0, 0)); blocks.push([w.x - 1.4, w.z - 1.4, w.x + 1.4, w.z + 1.4]); }
  const steam = motes(40, [0, 1.3, 0], [0, 3.2, 0], { color: '#d8d0c8', size: 0.16, opacity: 0.22, vy: 0.4, drift: 0.08, from: [0, 0, 0, 0.25] });
  steam.position.copy(stall.localToWorld(new THREE.Vector3(-0.5, 0, 0))); g.add(steam);
  // Ivo's cart
  const cart = new THREE.Group(); cart.position.set(-6.2, 0, 5.2); cart.rotation.y = 0.7; g.add(cart);
  cart.add(box(1.4, 0.5, 0.8, woodM, 0, 0.7, 0)); for (const s of [-1, 1]) { const wh = cyl(0.35, 0.35, 0.06, ironM, 0, 0.35, 0.44 * s, 14); wh.rotation.x = Math.PI / 2; cart.add(wh); }
  cart.add(box(0.06, 0.06, 1.4, woodM, -1.2, 0.8, 0).rotateY(Math.PI / 2));
  for (let i = 0; i < 5; i++) cart.add(cyl(0.12, 0.12, 0.3, std(['#6a7a4a', '#8a5a3a', '#4a5a6a'][i % 3]), -0.4 + i * 0.2, 1.1, (rnd() - 0.5) * 0.4, 8));
  { const w = cart.position; blocks.push([w.x - 1.0, w.z - 1.0, w.x + 1.0, w.z + 1.0]); }
  // steam from the floor vents
  const vents = [];
  for (const [x, z] of [[-4.6, -3.2], [5.4, -4.8], [-2.4, 7.2]]) { g.add(mesh(new THREE.PlaneGeometry(0.8, 0.5).rotateX(-Math.PI / 2), std('#ffffff', { map: gratingTex([2, 1]), roughness: 0.6 }), x, 0.008, z, false)); const s = motes(36, [x - 0.3, 0, z - 0.2], [x + 0.3, 2.6, z + 0.2], { color: '#cfc8c0', size: 0.18, opacity: 0.16, vy: 0.55, drift: 0.12 }); g.add(s); vents.push(s); }
  // soot, always coming down
  const soot = motes(220, [-12, 0, -12], [12, 14, 12], { color: '#1a1614', size: 0.035, opacity: 0.7, vy: -0.22, drift: 0.12 });
  g.add(soot);
  // the First Fire: paper lanterns on lines from the Pillar out to the galleries
  const fire = new THREE.Group(); g.add(fire);
  const COL = ['#e86a3a', '#f0a040', '#e85060', '#f0c060'], lanterns = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k - 4.5) * 0.36, end = [Math.cos(a) * 13.2, 6.4, Math.sin(a) * 13.2 + 0];
    const P = sagLine([PX, 9.5, PZ], [end[0], 5.6, -end[2] * -1 + 0], 1.4, 20).map(p => p);
    const Q = sagLine([PX, 9.2, PZ], [Math.sin(a) * 13 * (k % 2 ? 1 : -1) * 0 + Math.cos(a + Math.PI / 2) * 12, 5.4, 6 + Math.sin(k) * 5], 1.6, 20);
    for (const L of [k % 2 ? P : Q]) {
      fire.add(lineMesh(L, '#2a2018'));
      for (let i = 3; i < L.length - 1; i += 2) { const l = mesh(new THREE.SphereGeometry(0.13, 10, 8), glow(COL[(i + k) % 4], 1.2), L[i].x, L[i].y - 0.24, L[i].z, false); l.scale.y = 1.35; fire.add(l); lanterns.push(l); if (i % 6 === 3) { const h = halo(COL[(i + k) % 4], 1.2, 0.35); h.position.copy(l.position); fire.add(h); } }
    }
  }
  // and low, at the height of a face: strings of them along the house fronts, and more set down round the Pillar's foot, so a close
  // shot has the festival behind it and not a wall (one instanced mesh: a single draw for all of them)
  { const at = []; for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2; if (Math.abs(Math.sin(a)) < 0.17) continue; if (Math.abs(Math.cos(a)) < 0.26 && Math.sin(a) < 0) continue; at.push([Math.cos(a) * 12.7, 2.55 - Math.abs(Math.sin(i * 0.785)) * 0.34, Math.sin(a) * 12.7, 0.75 + rnd() * 0.45]); }
    for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2 + 0.2; at.push([PX + Math.cos(a) * (1.62 + (i % 3) * 0.12), 0.17, PZ + Math.sin(a) * (1.62 + (i % 3) * 0.12), 0.9]); }
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 10, 8), glow('#ffffff', 1), at.length), m4 = new THREE.Matrix4(), c = new THREE.Color();
    at.forEach(([x, y, z, k], i) => { m4.makeScale(k, k * 1.3, k).setPosition(x, y, z); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(COL[(i * 3 + (i >> 2)) % 4]).multiplyScalar(1.1)); if (i % 4 === 1) { const h = halo(COL[(i * 3 + (i >> 2)) % 4], 1.3, 0.3); h.position.set(x, y, z); fire.add(h); } });
    im.castShadow = false; im.frustumCulled = false; fire.add(im);
    for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, b = (i + 1) / 46 * Math.PI * 2, y = (q) => 2.73 - Math.abs(Math.sin(q * 0.785)) * 0.34; if (Math.abs(Math.sin(a)) < 0.17 || Math.abs(Math.sin(b)) < 0.17 || (Math.abs(Math.cos(a)) < 0.3 && Math.sin(a) < 0)) continue; fire.add(lineMesh([new THREE.Vector3(Math.cos(a) * 12.7, y(i), Math.sin(a) * 12.7), new THREE.Vector3(Math.cos(b) * 12.7, y(i + 1), Math.sin(b) * 12.7)], '#2a2018')); } }
  const warm = [];
  for (const [x, z] of [[-3, 0.5], [3.5, 2.2], [0, 5], [-5, -3]]) { const w = new THREE.PointLight('#ff9a50', 5, 10, 1.6); w.position.set(x, 4.2, z); fire.add(w); warm.push(w); }
  const hemi = new THREE.HemisphereLight('#5a4a68', '#2a1c12', 1.1); g.add(hemi);
  // Seren's board on its easel
  const easel = new THREE.Group(); easel.position.set(0.6, 0, 1.2); easel.rotation.y = -0.5; g.add(easel);
  for (const x of [-0.28, 0.28]) { const leg = box(0.04, 1.55, 0.04, woodM, x, 0.76, 0); leg.rotation.x = -0.12; easel.add(leg); }
  const back = box(0.04, 1.5, 0.04, woodM, 0, 0.72, -0.32); back.rotation.x = 0.28; easel.add(back);
  const board = flat(0.62, 0.62, std('#ffffff', { map: sunTexture(), roughness: 0.8 }), 0, 1.22, 0.06); board.rotation.x = -0.12; easel.add(board);
  easel.add(box(0.7, 0.03, 0.06, woodM, 0, 0.9, 0.08));
  blocks.push([0.3, 0.9, 0.9, 1.5]);
  // Lift Zero: the Authority's lift, north of the Pillar. Its doors open once in eleven years.
  const lift = new THREE.Group(); lift.position.set(0, 0, -13.2); g.add(lift);
  // its face: dressed stone in tall panels, grimed at the foot where the square's ash settles (a flat cream slab glared under the Pillar)
  const liftFace = canvasTex(256, 352, (x, w, h) => {
    x.fillStyle = '#9c9482'; x.fillRect(0, 0, w, h);
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,248,230,0.10)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(30,22,14,0.45)'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(40,32,24,0.55)'; x.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); }
    for (const y of [0.18, 0.62, 0.86]) { x.beginPath(); x.moveTo(0, y * h); x.lineTo(w, y * h); x.stroke(); }
    x.strokeStyle = 'rgba(255,246,226,0.18)'; x.lineWidth = 1;
    for (let i = 0; i < 4; i++) x.strokeRect(i * w / 4 + 7, 0.18 * h + 7, w / 4 - 14, 0.44 * h - 14);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '20,16,12' : '255,250,235'},${Math.random() * 0.06})`; x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 1 + Math.random() * 2); }
  });
  // a wall with a way through it, so that when the doors go back there is somewhere for the light to come from
  { const s = new THREE.Shape(); s.moveTo(-2.7, 0); s.lineTo(-1.6, 0); s.lineTo(-1.6, 4.4); s.lineTo(1.6, 4.4); s.lineTo(1.6, 0); s.lineTo(2.7, 0); s.lineTo(2.7, 7.4); s.lineTo(-2.7, 7.4); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }), p = e.attributes.position, q = e.attributes.uv; for (let i = 0; i < p.count; i++) q.setXY(i, p.getX(i) / 5.4 + 0.5, p.getY(i) / 7.4);
    lift.add(mesh(e, std('#ffffff', { map: liftFace, roughness: 0.7, metalness: 0.1 }), 0, 0, -1.0)); for (const k of [-1, 1]) lift.add(box(0.9, 3.7, 0.5, wallM, k * 3.45, 1.85, -1.1)); }
  const bronze = std('#6a5434', { roughness: 0.45, metalness: 0.8 }), giltB = std('#b89048', { roughness: 0.3, metalness: 0.9 });
  for (const s of [-1, 1]) { lift.add(box(0.46, 7.6, 1.0, bronze, s * 2.92, 3.8, -0.5)); lift.add(box(0.6, 0.3, 1.1, giltB, s * 2.92, 0.15, -0.5)); lift.add(box(0.56, 0.18, 1.06, giltB, s * 2.92, 7.0, -0.5)); }
  lift.add(box(5.4, 0.12, 0.86, giltB, 0, 4.9, -0.56));                      // a gilt band over the doors
  for (const s of [-1, 1]) lift.add(box(0.16, 4.6, 0.3, std('#2a241c', { roughness: 0.6, metalness: 0.5 }), s * 1.68, 2.3, 0.07));   // the door frame, proud of the doors: they slide behind it
  lift.add(box(3.5, 0.18, 0.3, std('#2a241c', { roughness: 0.6, metalness: 0.5 }), 0, 4.5, 0.07));
  lift.add(box(5.8, 0.4, 1.0, std('#c8a050', { roughness: 0.3, metalness: 0.9 }), 0, 7.4, -0.4));
  const liftWatch = flat(1.6, 1.6, std('#ffffff', { map: watcherTex('#9c9482', '#b08830'), roughness: 0.5 }), 0, 6.1, -0.18); lift.add(liftWatch);
  const lDoors = [-1, 1].map(s => { const d = box(1.6, 4.4, 0.12, std('#a49c88', { roughness: 0.4, metalness: 0.65 }), 0.8 * s, 2.2, -0.34); lift.add(d); return { d, s }; });
  // the car itself (OURS): white panels in gilt beads, a ceiling that is all light, a floor nobody has ever had to sweep. It is lit by
  // being drawn lit, and it is only drawn once the doors have begun to part
  const liftLight = new THREE.Group(); lift.add(liftLight);
  const lit = (w, h, f) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, f), toneMapped: false, fog: false }), grad = (x, a, b, y0, y1, w, h) => { const q = x.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); x.fillStyle = q; x.fillRect(0, 0, w, h); };
  const bead = (x, X, Y, W, H) => { x.strokeStyle = '#d9b365'; x.lineWidth = 3; x.strokeRect(X, Y, W, H); x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 1.5; x.strokeRect(X + 3, Y + 3, W - 6, H - 6); };
  liftLight.add(flat(3.2, 4.4, lit(256, 352, (x, w, h) => { grad(x, '#ffffff', '#f3dfb6', 0, h, w, h); const r = x.createRadialGradient(w / 2, h * 0.3, 10, w / 2, h * 0.3, w * 0.8); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) bead(x, 12 + i * 80, 22, 72, h - 96); x.fillStyle = '#c99c4c'; x.fillRect(0, h - 64, w, 7); x.fillStyle = 'rgba(150,110,50,0.25)'; x.fillRect(0, h - 57, w, 57); }), 0, 2.2, -2.05));
  for (const s of [-1, 1]) liftLight.add(flat(1.1, 4.4, lit(96, 352, (x, w, h) => { grad(x, '#fff6e2', '#d8bd8a', 0, h, w, h); bead(x, 12, 22, w - 24, h - 96); x.fillStyle = '#b98a3e'; x.fillRect(0, h - 64, w, 7); }), s * 1.6, 2.2, -1.5, -s * Math.PI / 2));
  { const fl = flat(3.2, 1.85, lit(64, 64, (x, w, h) => { grad(x, '#fff4da', '#e2c896', 0, h, w, h); x.strokeStyle = 'rgba(150,110,50,0.4)'; x.lineWidth = 2; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, h); x.stroke(); } }), 0, 0.012, -1.12); fl.rotation.x = -Math.PI / 2; liftLight.add(fl); const ce = flat(3.2, 1.1, glow('#ffffff', 1.25), 0, 4.39, -1.5); ce.rotation.x = Math.PI / 2; liftLight.add(ce); }
  // and the light out over the flags, like water out of a broken main: it runs ahead of the doors and spreads
  const spill = flat(8.4, 9.4, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, map: canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const d = x.getImageData(0, 0, w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = j / h, hw = 0.19 + v * 0.29, u = Math.abs(i / w - 0.5), e = Math.max(0, Math.min(1, (hw - u) / (0.02 + v * 0.2))), a = e * e * (3 - 2 * e) * Math.pow(1 - v, 1.5), k = (j * w + i) * 4; d.data[k] = 255 * a; d.data[k + 1] = 238 * a; d.data[k + 2] = 200 * a; } x.putImageData(d, 0, 0); }) }), 0, 0.014, 4.6); spill.rotation.x = -Math.PI / 2; lift.add(spill);
  const beam = mesh(new THREE.CylinderGeometry(3.4, 1.6, 12, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff6dc', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }), 0, 2.2, 5.2, false);
  beam.rotation.x = Math.PI / 2; lift.add(beam);
  const liftL = new THREE.SpotLight('#fff4dc', 0, 40, 0.7, 0.6, 1); liftL.position.set(0, 3, -12.4); liftL.target.position.set(0, 0, 0); g.add(liftL, liftL.target);
  blocks.push([-3, -14.6, -1.62, -12.8], [1.62, -14.6, 3, -12.8]);   /* and a way through between them */

  let t = 0, liftOpen = 0, liftWant = 0;
  return { group: g, blocks, light: pl,
    height: () => 0,
    // the First Fire's lanterns, or an ordinary night (the audit)
    easelAt(x, z, ry) { easel.position.set(x, 0, z); easel.rotation.y = ry; },   // carried over to the Pillar
    festival(on) { fire.visible = on; hemi.intensity = on ? 1.1 : 0.75; },
    easel(on) { easel.visible = on; const i = blocks.findIndex(b => b[0] === 0.3 && b[1] === 0.9); if (!on && i >= 0) blocks.splice(i, 1); else if (on && i < 0) blocks.push([0.3, 0.9, 0.9, 1.5]); },
    lift(open) { liftWant = open ? 1 : 0; },
    reset() { liftOpen = liftWant = 0; this.festival(true); this.easel(true); this.easelAt(0.6, 1.2, -0.5); },
    update(dt) {
      t += dt;
      for (const s of screens) s.tick(dt);
      for (const v of vents) v.tick(dt); steam.tick(dt); soot.tick(dt);
      lanterns.forEach((l, i) => { l.position.y += Math.sin(t * 1.3 + i) * 0.0005; });
      warm.forEach((w, i) => { w.intensity = 5 * (0.9 + Math.sin(t * 3 + i * 2) * 0.07); });
      liftOpen += (liftWant - liftOpen) * Math.min(1, dt * 0.9);
      lDoors.forEach(({ d, s }) => (d.position.x = 0.8 * s + s * 1.55 * liftOpen));   /* into the wall, and no further than the pillars either side of it */
      liftLight.visible = spill.visible = liftOpen > 0.02; spill.material.opacity = 0.62 * Math.min(1, liftOpen * 1.6); spill.scale.x = 0.35 + 0.65 * liftOpen; beam.material.opacity = 0.03 * liftOpen; liftL.intensity = 34 * liftOpen;   /* at 70 the pool on the walls blew out to flat cream panels */
    },
  };
}

// ============================================================================ Bay Three, and the heart-furnace
// North is -z. The heart-furnace in the north wall; Valve Bank Seven on the north wall west of it, the seat board between
// them; the audit relay on the east wall (+x), straight across from the door in the west wall.
export function buildBay() {
  const g = new THREE.Group(); seed = 9;
  const iron = grimy('#3a3430', { rivets: 28, rough: 0.55, metal: 0.5 }), rust = grimy('#5a3826', { size: 16, rough: 0.8, metal: 0.3 }), rock = grimy('#3a302a', { size: 30, streaks: 24, rep: [5, 2] });
  const dark = std('#14100d', { roughness: 0.9 });
  const floor = mesh(new THREE.PlaneGeometry(20, 18), std('#ffffff', { map: gratingTex([12, 11]), roughness: 0.65, metalness: 0.45 }), 0, 0, 1, false); floor.rotation.x = -Math.PI / 2; g.add(floor);
  // under the grating, the main: a dull glow where it runs
  const under = mesh(new THREE.PlaneGeometry(1.4, 16), glow('#401808', 0.6), 0, -0.05, 2, false); under.rotation.x = -Math.PI / 2; g.add(under);
  const W = { n: -6.2, s: 10, w: -10, e: 10 };
  // and a branch of it nobody talks about (canon, "Seren and the line"): out from under Bank Seven, along under the
  // grating to where the main splits, to a blind tee, capped, with a wheel nobody has painted a number on.
  // Where it runs is OURS.
  { const bm = glow('#3a1406', 0.45);
    const a1 = mesh(new THREE.PlaneGeometry(0.5, 2.6), bm, -6.2, 0.002, -4.25, false); a1.rotation.x = -Math.PI / 2; g.add(a1);
    const a2 = mesh(new THREE.PlaneGeometry(2.4, 0.5), bm, -7.45, 0.002, -3.0, false); a2.rotation.x = -Math.PI / 2; g.add(a2); }
  const tee = new THREE.Group(); tee.position.set(-8.6, 0, -3.0); g.add(tee);
  // a caged work lamp on the west wall over it, left burning after last bell
  { const tl = new THREE.PointLight('#ffb070', 5, 6, 1.5); tl.position.set(-9.4, 2.6, -3.2); g.add(tl);
    g.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), glow('#ffc080', 1.6), -9.62, 2.6, -3.2, false));
    g.add(box(0.06, 0.05, 0.5, iron, -9.7, 2.6, -3.2)); }
  { const hole = mesh(new THREE.PlaneGeometry(0.7, 0.7), std('#0a0706', { roughness: 1 }), 0, 0.004, 0, false); hole.rotation.x = -Math.PI / 2; tee.add(hole);
    const rimM = std('#4a4440', { metalness: 0.6, roughness: 0.5 });
    for (const [w, d, x, z] of [[0.76, 0.04, 0, -0.36], [0.76, 0.04, 0, 0.36], [0.04, 0.76, -0.36, 0], [0.04, 0.76, 0.36, 0]]) tee.add(box(w, 0.02, d, rimM, x, 0.01, z));
    const pipeM = std('#3a3430', { metalness: 0.6, roughness: 0.55 });
    const p1 = cyl(0.07, 0.07, 0.36, pipeM, 0.17, 0.05, 0, 10); p1.rotation.z = Math.PI / 2; tee.add(p1);
    tee.add(cyl(0.09, 0.09, 0.06, pipeM, -0.05, 0.05, 0, 12).rotateZ(Math.PI / 2));      // the cap
    tee.add(cyl(0.02, 0.02, 0.1, pipeM, 0.17, 0.09, 0, 6));
    const wh = mesh(new THREE.TorusGeometry(0.11, 0.016, 6, 18), std('#5a4a40', { metalness: 0.5, roughness: 0.6 }), 0.17, 0.14, 0, true); wh.rotation.x = Math.PI / 2; tee.add(wh);
    for (let k = 0; k < 3; k++) { const sp = box(0.01, 0.01, 0.2, std('#5a4a40'), 0.17, 0.14, 0); sp.rotation.y = k * Math.PI / 3; tee.add(sp); } }
  g.add(box(20.6, 13, 0.4, rock, 0, 6.5, W.n - 0.2));
  g.add(box(0.4, 13, 16.8, rock, W.w - 0.2, 6.5, 1.9)); g.add(box(0.4, 13, 16.8, rock, W.e + 0.2, 6.5, 1.9));
  // the south wall, behind the crew: rock, the ribs, a shuttered hatch and a lamp over it
  g.add(box(20.6, 13, 0.4, rock, 0, 6.5, W.s + 0.2));
  for (const x of [-6, -2, 2, 6]) g.add(box(0.5, 11, 0.4, iron, x, 5.5, W.s - 0.05));
  g.add(box(2.4, 2.6, 0.12, grimy('#26201c', { rivets: 18, rough: 0.5, metal: 0.6 }), 0, 1.3, W.s - 0.06));
  for (let i = 0; i < 3; i++) { const p = cyl(0.12, 0.12, 20, iron, 0, 8.2 + i * 0.4, W.s - 0.4, 10); p.rotation.z = Math.PI / 2; g.add(p); }
  { const L = new THREE.PointLight('#d8b890', 6, 9, 1.4); L.position.set(0, 3.4, W.s - 0.8); g.add(L); g.add(cyl(0.11, 0.15, 0.22, glow('#f0e0c0', 0.9), 0, 3.0, W.s - 0.3, 10)); const h = halo('#f0e0c0', 1.2, 0.3); h.position.set(0, 3.0, W.s - 0.3); g.add(h); }
  // iron ribs up the walls and across the roof
  for (let z = -4; z <= 8; z += 4) { for (const x of [W.w + 0.25, W.e - 0.25]) g.add(box(0.4, 11, 0.5, iron, x, 5.5, z)); const beam = box(20, 0.5, 0.5, iron, 0, 11, z); g.add(beam); }
  // pipes along the north wall, and across under the roof
  for (let i = 0; i < 9; i++) { const x = -9 + i * 2.2 + rnd() * 0.5; if (Math.abs(x) < 3.4) continue; g.add(cyl(0.12 + rnd() * 0.1, 0.12, 11, i % 3 ? iron : rust, x, 5.5, W.n + 0.3, 10)); }
  for (let i = 0; i < 4; i++) { const p = cyl(0.14, 0.14, 20, iron, 0, 7.4 + i * 0.5, W.n + 0.45, 10); p.rotation.z = Math.PI / 2; g.add(p); }
  // the door, in the west wall
  g.add(box(0.2, 3.0, 2.0, dark, W.w + 0.05, 1.5, 4.5)); g.add(box(0.3, 0.3, 2.4, iron, W.w + 0.1, 3.1, 4.5));
  // the catwalk on the east side, and the Night Tallyman's lamp hook
  g.add(box(1.4, 0.1, 14, std('#ffffff', { map: gratingTex([2, 14]), roughness: 0.6, metalness: 0.4 }), W.e - 0.9, 3.6, 2));
  for (let z = -4; z <= 8; z += 2) g.add(cyl(0.025, 0.025, 1.0, iron, W.e - 1.55, 4.1, z, 6));
  { const r = cyl(0.02, 0.02, 14, iron, W.e - 1.55, 4.6, 2, 6); r.rotation.x = Math.PI / 2; g.add(r); }
  // Valve Bank Seven: a rack of wheels and gauges, and the Authority's sealed line, fat as an arm
  const bank = new THREE.Group(); bank.position.set(-6.2, 0, W.n + 0.4); g.add(bank);
  bank.add(box(4.2, 3.4, 0.5, iron, 0, 1.7, 0));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const w = mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 18), std('#8a2a1e', { roughness: 0.5 }), -1.5 + c, 0.9 + r * 0.9, 0.42, true); bank.add(w);
    for (let s = 0; s < 3; s++) { const sp = box(0.02, 0.38, 0.02, std('#8a2a1e'), -1.5 + c, 0.9 + r * 0.9, 0.42); sp.rotation.z = s * Math.PI / 3; bank.add(sp); }
    bank.add(cyl(0.05, 0.05, 0.16, iron, -1.5 + c, 0.9 + r * 0.9, 0.32, 8).rotateX(Math.PI / 2));
    const gauge = mesh(new THREE.CircleGeometry(0.07, 14), std('#e8e0c8', { roughness: 0.4 }), -1.5 + c + 0.32, 1.12 + r * 0.9, 0.26, false); bank.add(gauge);
  }
  // the main that feeds the bank, up its face between the wheels: the pipe Seren puts her hand to, then her ear
  const mainM = std('#4c463e', { roughness: 0.5, metalness: 0.55 }); bank.add(cyl(0.1, 0.1, 3.7, mainM, 0.12, 1.85, 0.22, 16));
  for (const y of [0.35, 2.05, 3.2]) { bank.add(cyl(0.135, 0.135, 0.07, iron, 0.12, y, 0.22, 16)); for (let i = 0; i < 6; i++) bank.add(cyl(0.012, 0.012, 0.09, mainM, 0.12 + Math.cos(i * 1.047) * 0.118, y, 0.22 + Math.sin(i * 1.047) * 0.118, 6)); }
  const sealed = cyl(0.16, 0.16, 4.6, std('#4a4a50', { roughness: 0.4, metalness: 0.7 }), 0, 3.75, 0.45, 14); sealed.rotation.z = Math.PI / 2; bank.add(sealed);
  bank.add(box(0.36, 0.36, 0.06, std('#a01c14', { roughness: 0.5 }), 0.8, 3.75, 0.64)); bank.add(box(0.22, 0.22, 0.07, std('#d0a040', { metalness: 0.9, roughness: 0.3 }), 0.8, 3.75, 0.66));
  bank.add(box(0.5, 0.18, 0.04, std('#e8dcc0'), 0, 3.25, 0.27));
  // the seat board, between Bank Seven and the furnace doors: three rows of hooks, a knife on each but one
  // (canon: "the board is by the furnace doors"): on the face of the furnace's west pillar, Crew Three's three rows.
  // 306 is Seren's, empty since the furnace; 307 is his, the next one along
  const board = new THREE.Group(); board.position.set(-2.3, 1.62, -5.07); g.add(board);
  board.add(box(1.5, 1.1, 0.05, grimy('#4a3a2a', { size: 8 }), 0, 0, 0));
  board.add(box(1.56, 0.05, 0.08, iron, 0, 0.56, 0.02)); board.add(box(1.56, 0.05, 0.08, iron, 0, -0.56, 0.02));
  board.add(flat(0.9, 0.12, std('#ffffff', { map: canvasTex(256, 36, (c) => { c.fillStyle = '#d8ccb0'; c.fillRect(0, 0, 256, 36); c.fillStyle = '#2a1c14'; c.font = 'bold 20px Georgia'; c.textAlign = 'center'; c.fillText('CREW THREE', 128, 25); }) }), 0, 0.46, 0.03));
  let mine = null, hers = null, swingT = 9;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
    const x = -0.6 + c * 0.17, y = 0.3 - r * 0.32;
    board.add(cyl(0.007, 0.007, 0.05, iron, x, y, 0.04, 5).rotateX(Math.PI / 2));
    // its number under the hook, stamped in a tin tag
    board.add(box(0.05, 0.022, 0.004, std('#b8b2a4', { metalness: 0.6, roughness: 0.5 }), x, y + 0.035, 0.03));
    if (r === 1 && c === 5) { const k = seatKnife(); k.position.set(x, y, 0.05); k.visible = false; board.add(k); hers = k; continue; }
    const k = seatKnife(); k.position.set(x, y, 0.05); k.rotation.z = (rnd() - 0.5) * 0.08; board.add(k);
    if (r === 1 && c === 6) mine = k;
  }
  // the audit relay, east wall: the grey box with the red lamp
  const relay = new THREE.Group(); relay.position.set(W.e - 0.1, 1.5, 1.0); relay.rotation.y = -Math.PI / 2; g.add(relay);
  relay.add(box(0.7, 0.9, 0.3, std('#6a6c6e', { roughness: 0.5, metalness: 0.5 }), 0, 0, 0.15));
  const relayLamp = mesh(new THREE.SphereGeometry(0.06, 10, 8), glow('#ff2010', 1.6), 0, 0.3, 0.32, false); relay.add(relayLamp);
  const rH = halo('#ff3020', 0.7, 0.6); rH.position.set(0, 0.3, 0.34); relay.add(rH);
  relay.add(box(0.06, 0.4, 0.06, iron, 0.2, -0.1, 0.32));
  // the heart-furnace: an iron front with a deep mouth; two doors; the fire at the back of it
  const F = new THREE.Group(); F.position.set(0, 0, -5.4); g.add(F);
  const front = grimy('#2e2824', { rivets: 20, rough: 0.5, metal: 0.6 });
  F.add(box(2.0, 5.6, 1.0, front, -2.3, 2.8, -0.2)); F.add(box(2.0, 5.6, 1.0, front, 2.3, 2.8, -0.2));
  F.add(box(2.6, 2.2, 1.0, front, 0, 4.5, -0.2));
  F.add(box(6.8, 0.6, 1.3, rust, 0, 5.9, -0.1));
  const furnWatch = flat(1.3, 1.3, std('#ffffff', { map: watcherTex('#2e2824', '#c09040'), roughness: 0.5, metalness: 0.3 }), 0, 4.6, 0.31); F.add(furnWatch);
  // the mouth: a recess 1.4 deep, the fire on its back wall
  F.add(box(2.6, 0.24, 2.2, iron, 0, 0.12, -0.9));
  F.add(box(0.2, 3.4, 1.6, front, -1.4, 1.7, -1.2)); F.add(box(0.2, 3.4, 1.6, front, 1.4, 1.7, -1.2)); F.add(box(2.8, 0.2, 1.6, front, 0, 3.4, -1.2));
  const fire = flat(2.6, 3.2, glow('#ff7a2a', 1.6), 0, 1.84, -1.95); F.add(fire);
  const fireIn = mesh(new THREE.BoxGeometry(2.58, 3.18, 1.4), new THREE.MeshBasicMaterial({ color: '#ff5a10', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.BackSide }), 0, 1.84, -1.25, false); F.add(fireIn);
  const doorM = grimy('#26201c', { rivets: 18, rough: 0.5, metal: 0.6 });
  const doors = [-1, 1].map(s => { const pivot = new THREE.Group(); pivot.position.set(1.3 * s, 0, 0.32); F.add(pivot); pivot.add(box(1.3, 3.3, 0.14, doorM, -0.65 * s, 1.85, 0)); for (let k = 0; k < 4; k++) pivot.add(box(1.16, 0.06, 0.04, rust, -0.65 * s, 0.5 + k * 0.85, 0.09)); pivot.add(cyl(0.04, 0.04, 0.5, iron, -1.15 * s, 1.85, 0.14, 8)); return { pivot, s }; });
  // the step of grating up to the mouth, with rails
  F.add(box(3.2, 0.24, 1.6, iron, 0, 0.12, 1.15));
  for (const x of [-1.7, 1.7]) { F.add(cyl(0.03, 0.03, 1.1, iron, x, 0.75, 1.5, 6)); F.add(cyl(0.03, 0.03, 1.1, iron, x, 0.75, 0.5, 6)); const r = cyl(0.025, 0.025, 1.0, iron, x, 1.3, 1.0, 6); r.rotation.x = Math.PI / 2; F.add(r); }
  const fireL = new THREE.PointLight('#ff6a20', 0, 24, 1.2); fireL.position.set(0, 2, -4.0); g.add(fireL);
  const fireH = halo('#ff7030', 7, 0); fireH.position.set(0, 1.9, -5.0); g.add(fireH);
  // the vents above, where the ash comes down; red warning lamps either side
  for (const x of [-2.2, 2.2]) g.add(cyl(0.35, 0.45, 1.6, iron, x, 8.2, -5.4, 12));
  const warn = [];
  for (const x of [-3.6, 3.6]) { const l = mesh(new THREE.SphereGeometry(0.08, 10, 8), glow('#ff3010', 1.4), x, 5.0, -5.6, false); g.add(l); const h = halo('#ff2810', 0.9, 0.5); h.position.copy(l.position); g.add(h); warn.push([l, h]); }
  // working light: caged lamps, cold
  const lamps = [];
  // five caged lamps hang, but three lights do the work (each light costs every pixel of the bay): one either side, one at the back
  for (const [x, z] of [[-4.5, 0], [4.5, 1], [-4.5, 6], [4.5, 6], [0, 3]]) { g.add(cyl(0.12, 0.16, 0.24, glow('#f0e0c0', 0.9), x, 6.1, z, 10)); const h = halo('#f0e0c0', 1.3, 0.3); h.position.set(x, 6.0, z); g.add(h); }
  for (const [x, z] of [[-4.5, 1.6], [4.5, 2.0], [0, 6.0]]) { const L = new THREE.PointLight('#d0c0a8', 9.5, 19, 1.4); L.position.set(x, 6, z); g.add(L); lamps.push(L); }
  g.add(new THREE.HemisphereLight('#625a64', '#33200f', 1.6));
  // at night: a cold light from the vents over the whole floor, so the bay can be read from above
  const moon = new THREE.DirectionalLight('#6a7aa8', 0); moon.position.set(-3, 12, 6); g.add(moon, moon.target);
  // a caged lamp over Bank Seven
  { const L = new THREE.PointLight('#e8d0a8', 9, 7, 1.4); L.position.set(-6.2, 4.4, -4.6); g.add(L); g.add(cyl(0.11, 0.15, 0.22, glow('#f0e0c0', 0.9), -6.2, 4.55, -5.0, 10)); const h = halo('#f0e0c0', 1.1, 0.3); h.position.set(-6.2, 4.5, -5.0); g.add(h); }
  // ash: from the vents after the doors close; embers: out of the mouth while it is open
  const ash = motes(320, [-6, 0, -5], [6, 8, 5], { color: '#b8aca0', size: 0.035, opacity: 0, vy: -0.32, drift: 0.12 }); g.add(ash);
  const embers = motes(90, [-1.2, 0.3, -5.6], [1.2, 6, -3.4], { color: '#ffa040', size: 0.05, opacity: 0, vy: 0.9, drift: 0.3, add: true, from: [0, 0, -5.0, 1.8] }); g.add(embers);
  const soot = motes(160, [-9, 0, -6], [9, 10, 9], { color: '#1a1614', size: 0.03, opacity: 0.6, vy: -0.18, drift: 0.1 }); g.add(soot);
  // the Night Tallyman's lantern, for the heist
  const blocks = [[-8.4, W.n - 0.4, -4.0, W.n + 0.75], [-3.4, -6.4, -1.4, -5.0], [1.4, -6.4, 3.4, -5.0], [W.e - 0.45, 0.6, W.e, 1.4]];
  let t = 0, open = 0, want = 0, heat = 0, heatWant = 0, ashWant = 0, emberWant = 0, night = false;
  const set = { group: g, blocks, relayLamp,
    // the step up to the mouth and the mouth's floor
    height: (x, z) => ((Math.abs(x) < 1.6 && z < -3.45 && z >= -5.1) || (Math.abs(x) < 1.3 && z < -5.1 && z > -7.4)) ? 0.24 : 0,
    // a walker may go into the mouth only while the doors are open
    mouthOpen: () => open > 0.6,
    open(v) { want = v ? 1 : 0; heatWant = v ? 1 : 0.15; emberWant = v ? 0.9 : 0; },
    roar(k = 1) { heat = Math.max(heat, 1.4 * k); },
    ash(v) { ashWant = v ? 0.75 : 0; },
    // second bell: the working lamps low, the bay asleep
    night(v) { night = v; lamps.forEach(L => (L.intensity = v ? 4.4 : 9.5)); moon.intensity = v ? 1.6 : 0; },
    relay(on) { relayLamp.visible = rH.visible = on; },
    // his own knife on 307 (off until he hangs it)
    knife(on) { mine.visible = on; },
    // hers on 306, before the furnace
    hers(on) { hers.visible = on; },
    // a finger on his, so that it swings, and stopped again
    swing() { swingT = 0; },
    board,
    reset() { mine.visible = true; hers.visible = false; open = want = 0; heat = heatWant = 0; ashWant = emberWant = 0; ash.material.opacity = embers.material.opacity = 0; doors.forEach(d => (d.pivot.rotation.y = 0)); fireL.intensity = 0; set.night(false); set.relay(true); },
    update(dt) {
      t += dt; open += (want - open) * Math.min(1, dt * (want > open ? 1.4 : 3));
      doors.forEach(d => (d.pivot.rotation.y = d.s * open * 1.75));
      heat += (heatWant - heat) * Math.min(1, dt * 1.2);
      const f = 1 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
      fireL.intensity = (8 + 110 * open * heat) * f; fire.material.color.setRGB(1.8 * f, 0.55 * f, 0.16);
      fireIn.material.opacity = 0.35 * open * f; fireH.material.opacity = 0.45 * open * heat;
      ash.material.opacity += (ashWant - ash.material.opacity) * Math.min(1, dt * 0.8); if (ash.material.opacity > 0.01) ash.tick(dt);
      embers.material.opacity += (emberWant - embers.material.opacity) * Math.min(1, dt * 1.5); if (embers.material.opacity > 0.01) embers.tick(dt);
      soot.tick(dt);
      const blink = Math.sin(t * 3) > 0; warn.forEach(([l, h]) => { l.visible = h.visible = blink || !night; });
      if (relayLamp.visible) rH.material.opacity = 0.45 + Math.sin(t * 5) * 0.15;
      if (swingT < 2) { swingT += dt; mine.rotation.z = Math.sin(swingT * 9) * 0.22 * Math.max(0, 1 - swingT * 1.6); }
    },
  };
  return set;
}

// ============================================================================ Pump Room Seven, and Brand's room
// The Gilding: the lengthened table under three lamps on one arm, the tray, the drip, the spool, the cot with his old
// boots under it and nine chalk strokes over it. Brand's room ('pit'): the same kind of room, cleared to the walls, a
// chalk ring on the floor, batons in a rack, a water barrel (ours).
export function buildPumpRoom() {
  const g = new THREE.Group(); seed = 13;
  const iron = grimy('#3a3430', { rivets: 26, rough: 0.55, metal: 0.5 }), conc = grimy('#4a4440', { size: 26, streaks: 26, rep: [3, 1] }), wood = grimy('#4a3424', { size: 8, rough: 0.7 });
  const floor = mesh(new THREE.PlaneGeometry(10, 10), std('#ffffff', { map: grime('#3e3a36', { size: 30, joints: 5, rep: [3, 3] }), roughness: 0.92 }), 0, 0, 0, false); floor.rotation.x = -Math.PI / 2; g.add(floor);
  g.add(box(10, 4.4, 0.3, conc, 0, 2.2, -4.0)); g.add(box(0.3, 4.4, 10, conc, -4.4, 2.2, 0)); g.add(box(0.3, 4.4, 10, conc, 4.4, 2.2, 0));
  g.add(box(10, 0.3, 10, std('#1c1a18'), 0, 4.4, 0));
  // the old pumps along the back wall, cold: drums with flanges, wheels, pipes into the ceiling
  for (const x of [-2.6, 2.4]) {
    g.add(cyl(0.62, 0.62, 1.8, iron, x, 0.9, -3.15, 20)); for (const y of [0.1, 1.75]) g.add(cyl(0.72, 0.72, 0.1, iron, x, y, -3.15, 20));
    g.add(cyl(0.18, 0.18, 2.6, iron, x, 3.0, -3.15, 10));
    const wh = mesh(new THREE.TorusGeometry(0.28, 0.035, 6, 18), std('#6a2a1e', { roughness: 0.5 }), x + 0.75, 1.2, -3.15); wh.rotation.y = Math.PI / 2; g.add(wh);
  }
  for (let i = 0; i < 3; i++) { const p = cyl(0.1, 0.1, 10, iron, 0, 3.4 + i * 0.25, -3.7, 8); p.rotation.z = Math.PI / 2; g.add(p); }
  // the fourth wall, one-sided: a face shot from inside has a wall behind it, and the wide shots still look in through it
  g.add(flat(10, 4.4, conc, 0, 2.2, 4.75, Math.PI)); for (const x of [-3.2, -1.1, 1.0, 3.1]) g.add(flat(0.16, 4.4, iron, x, 2.2, 4.74, Math.PI)); g.add(flat(9, 0.12, iron, 0, 2.9, 4.74, Math.PI)); g.add(flat(9, 0.07, iron, 0, 3.05, 4.74, Math.PI));
  { const k = halo('#8a5228', 3.4, 0.24), m = k.material; const w = flat(3.6, 3.6, new THREE.MeshBasicMaterial({ map: m.map, color: '#9a5c2c', transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), -1.9, 2.3, 4.72, Math.PI); g.add(w); g.add(flat(0.09, 0.14, glow('#ffb46a', 0.95), -1.9, 2.35, 4.71, Math.PI)); g.add(flat(0.16, 0.26, iron, -1.9, 2.35, 4.73, Math.PI)); }
  // caged lamps on the walls, turned low: something behind a face down here besides the dark (OURS)
  for (const [x, z, ry] of [[-0.1, -3.82, 0], [-4.22, 0.4, Math.PI / 2], [4.22, -0.7, -Math.PI / 2]]) { const w = new THREE.Group(); w.position.set(x, 2.35, z); w.rotation.y = ry; g.add(w);
    w.add(box(0.16, 0.26, 0.04, iron, 0, 0, 0)); w.add(cyl(0.045, 0.045, 0.12, glow('#ffb46a', 0.95), 0, 0, 0.08, 10)); for (const y of [-0.07, 0.07]) { const r = mesh(new THREE.TorusGeometry(0.065, 0.006, 5, 14), iron, 0, y, 0.08, false); r.rotation.x = Math.PI / 2; w.add(r); }
    const h = halo('#ff9c50', 1.5, 0.34); h.position.set(0, 0, 0.12); w.add(h); const wash = halo('#8a5228', 3.6, 0.2); wash.position.set(0, -0.1, 0.05); w.add(wash); }
  { const L = new THREE.PointLight('#ff9c58', 5, 7, 1.3); L.position.set(-0.1, 2.3, -3.2); g.add(L); }
  // the sealed door, and the Count's seal on it
  const door = new THREE.Group(); door.position.set(4.24, 0, 2.2); door.rotation.y = -Math.PI / 2; g.add(door);
  door.add(box(1.4, 2.4, 0.12, grimy('#2e2a26', { rivets: 20, rough: 0.5, metal: 0.6 }), 0, 1.2, 0));
  door.add(flat(0.44, 0.44, std('#ffffff', { map: watcherTex('#7a1c14', '#e0c070') }), 0, 1.6, 0.07));
  door.add(flat(0.7, 0.16, std('#ffffff', { map: canvasTex(256, 64, (c) => { c.fillStyle = '#d8ccb0'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#2a1c14'; c.font = 'bold 22px Georgia'; c.textAlign = 'center'; c.fillText('SEALED BY THE COUNT', 128, 40); }) }), 0, 1.2, 0.07));
  // ---------------- the Gilding: the table, lengthened with a welded plate
  const gild = new THREE.Group(); g.add(gild);
  const gilt = std('#c8a050', { metalness: 0.85, roughness: 0.3 }), plate = std('#6e7278', { metalness: 0.8, roughness: 0.45 });
  gild.add(box(0.8, 0.08, 1.3, std('#a89878', { roughness: 0.72 }), 0, 0.78, -0.35));      // the child's table: pale, gilt-edged (darker than it reads: three lamps sit 1.2 m over it)
  gild.add(box(0.84, 0.03, 1.34, gilt, 0, 0.73, -0.35));
  for (const [x, z] of [[-0.34, -0.95], [0.34, -0.95], [-0.34, 0.25], [0.34, 0.25]]) gild.add(cyl(0.035, 0.025, 0.72, gilt, x, 0.36, z, 10));
  gild.add(box(0.8, 0.05, 0.8, plate, 0, 0.795, 0.7));                                    // the welded plate
  gild.add(box(0.8, 0.012, 0.03, std('#5a4a3a', { metalness: 0.7, roughness: 0.6 }), 0, 0.822, 0.3));   // the weld seam
  for (const x of [-0.34, 0.34]) gild.add(box(0.05, 0.78, 0.05, iron, x, 0.39, 1.05));
  const strapM = std('#3a2a1e', { roughness: 0.6 });
  const straps = [-0.6, 0.15, 0.85].map(z => { const s = box(0.86, 0.014, 0.07, strapM, 0, 0.83, z); gild.add(s); return s; });
  // three lamps off one arm: a standing post at the head, an arm over the table
  gild.add(cyl(0.04, 0.05, 2.4, iron, -0.85, 1.2, -1.25, 8)); gild.add(cyl(0.22, 0.26, 0.06, iron, -0.85, 0.03, -1.25, 14));
  const arm = box(0.05, 0.05, 1.9, iron, -0.42, 2.36, -0.3); arm.rotation.y = -0.42; gild.add(arm);
  const lampHeads = [], lampLights = [];
  [[-0.62, -0.95], [-0.42, -0.3], [-0.22, 0.35]].forEach(([x, z]) => {
    gild.add(cyl(0.006, 0.006, 0.3, iron, x, 2.2, z, 4));
    const sh = mesh(new THREE.ConeGeometry(0.13, 0.12, 14, 1, true), std('#2a2622', { side: THREE.DoubleSide, metalness: 0.5 }), x, 2.04, z, false); gild.add(sh);
    const b = mesh(new THREE.SphereGeometry(0.035, 10, 8), glow('#fff0d0', 1.8), x, 1.99, z, false); gild.add(b); lampHeads.push(b);
    const h = halo('#ffe8c0', 0.5, 0.5); h.position.set(x, 1.99, z); gild.add(h);
    const L = new THREE.SpotLight('#ffe8c8', 9, 6, 0.8, 0.6, 1.4); L.position.set(x, 1.98, z); L.target.position.set(x * 0.4, 0.8, z); gild.add(L, L.target); lampLights.push(L);
  });
  lampLights[1].castShadow = true; lampLights[1].shadow.mapSize.set(1024, 1024); lampLights[1].shadow.bias = -0.0004; lampLights[1].shadow.normalBias = 0.02;
  // the tray, and the spool of gold wire on it; the drip of gold in oil on its stand
  const tray = new THREE.Group(); tray.position.set(1.15, 0, -1.25); gild.add(tray);
  tray.add(box(0.6, 0.04, 0.42, plate, 0, 0.86, 0)); tray.add(cyl(0.02, 0.02, 0.84, iron, 0, 0.42, 0, 6)); tray.add(cyl(0.2, 0.22, 0.04, iron, 0, 0.02, 0, 12));
  const spool = cyl(0.06, 0.06, 0.1, std('#d8aa40', { metalness: 0.95, roughness: 0.22 }), -0.12, 0.94, 0, 16); spool.rotation.z = Math.PI / 2; tray.add(spool);
  for (let i = 0; i < 4; i++) tray.add(box(0.012, 0.006, 0.16, std('#c8ccd2', { metalness: 0.9, roughness: 0.2 }), 0.08 + i * 0.045, 0.885, 0.02));
  const drip = new THREE.Group(); drip.position.set(-0.75, 0, 0.35); gild.add(drip);
  drip.add(cyl(0.015, 0.015, 1.9, iron, 0, 0.95, 0, 6)); drip.add(cyl(0.18, 0.2, 0.04, iron, 0, 0.02, 0, 12)); drip.add(box(0.3, 0.02, 0.02, iron, 0.12, 1.9, 0));
  const bottle = cyl(0.06, 0.06, 0.2, new THREE.MeshPhysicalMaterial({ color: '#e8c060', roughness: 0.1, transmission: 0.3, transparent: true, opacity: 0.85, emissive: '#5a3a08' }), 0.24, 1.72, 0, 12); drip.add(bottle);
  const tube = lineMesh([new THREE.Vector3(0.24, 1.6, 0), new THREE.Vector3(0.26, 1.3, -0.04), new THREE.Vector3(0.34, 1.02, -0.2), new THREE.Vector3(0.45, 0.89, -0.4)], '#c0a060'); drip.add(tube);
  // the cot along the west wall, his old boots under it, nine chalk strokes over it
  const cot = new THREE.Group(); cot.position.set(-3.6, 0, 0.9); gild.add(cot);
  cot.add(box(0.75, 0.06, 1.9, iron, 0, 0.42, 0)); for (const [x, z] of [[-0.33, -0.9], [0.33, -0.9], [-0.33, 0.9], [0.33, 0.9]]) cot.add(box(0.04, 0.42, 0.04, iron, x, 0.21, z));
  cot.add(box(0.7, 0.08, 1.85, std('#6a6458', { roughness: 0.95 }), 0, 0.49, 0)); cot.add(box(0.5, 0.08, 0.3, std('#8a8478', { roughness: 0.95 }), 0, 0.56, -0.72));
  // a valve hand's boots, worn to the shape of him: a slumped shaft with its top turned down, a creased toe, a sole gone at the heel
  const oldBoots = new THREE.Group(); cot.add(oldBoots); { const lea = std('#6a5038', { roughness: 0.7 }), dk = std('#241a12', { roughness: 0.9 });
    const shaft = new THREE.CylinderGeometry(0.054, 0.046, 0.2, 14, 6, true), q = shaft.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i) + 0.1, k = 1 + Math.sin(y * 70) * 0.05; q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k - y * y * 0.5); } shaft.computeVertexNormals();
    const foot = new THREE.SphereGeometry(1, 16, 10), f = foot.attributes.position; for (let i = 0; i < f.count; i++) { let x = f.getX(i), y = f.getY(i), z = f.getZ(i); const t = (z + 1) / 2; f.setXYZ(i, x * (0.043 + 0.008 * Math.sin(t * 3)), Math.max(-0.03, y * (0.062 - 0.026 * t)) + (t > 0.55 && t < 0.72 && y > 0 ? -0.004 : 0), z * 0.135); } foot.computeVertexNormals();
    for (const [x, z, ry, lean] of [[0.2, 0.12, 1.75, 0.02], [0.17, 0.33, 1.35, 0.1]]) { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; const ft = mesh(foot, lea, 0, 0.05, 0.05), sh = new THREE.Mesh(shaft, lea.clone()); sh.material.side = THREE.DoubleSide; sh.castShadow = true; sh.position.set(0, 0.16, -0.035); sh.rotation.z = lean;
      const top = mesh(new THREE.TorusGeometry(0.056, 0.011, 6, 16), lea, 0, 0.1, -0.05); top.rotation.x = Math.PI / 2; top.scale.z = 1.8; sh.add(top); const sole = mesh(foot, dk, 0, 0.024, 0.05); sole.scale.set(1.07, 0.6, 1.04); const heel = box(0.07, 0.022, 0.06, dk, 0, 0.011, -0.05); b.add(ft, sh, sole, heel); oldBoots.add(b); } }
  const chalk = flat(0.6, 0.3, new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (c) => { c.clearRect(0, 0, 256, 128); c.strokeStyle = 'rgba(236,232,220,.85)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 20 + i * 26 + (i === 4 || i === 8 ? -8 : 0); c.beginPath(); if ((i + 1) % 5 === 0) { c.moveTo(x - 110, 40); c.lineTo(x + 6, 92); } else { c.moveTo(x, 30 + rnd() * 6); c.lineTo(x + 3, 100 + rnd() * 6); } c.stroke(); } }), transparent: true }), -4.24, 1.3, 0.9, Math.PI / 2); gild.add(chalk);
  // ---------------- Brand's room: the pit
  const pit = new THREE.Group(); g.add(pit);
  const ring = mesh(new THREE.RingGeometry(1.75, 1.82, 64), new THREE.MeshBasicMaterial({ color: '#d8d0c0', transparent: true, opacity: 0.6 }), 0, 0.006, 0.1, false); ring.rotation.x = -Math.PI / 2; pit.add(ring);
  const sand = mesh(new THREE.CircleGeometry(1.75, 48), std('#5a5044', { roughness: 1 }), 0, 0.004, 0.1, false); sand.rotation.x = -Math.PI / 2; pit.add(sand);
  const rack = new THREE.Group(); rack.position.set(-4.1, 0, -1.2); rack.rotation.y = Math.PI / 2; pit.add(rack);
  rack.add(box(1.2, 0.06, 0.2, wood, 0, 1.4, 0)); rack.add(box(1.2, 0.06, 0.2, wood, 0, 0.5, 0));
  for (let i = 0; i < 4; i++) { const b = cyl(0.025, 0.02, 0.62, wood, -0.42 + i * 0.28, 1.0, 0.05, 8); rack.add(b); }
  const barrel = cyl(0.3, 0.32, 0.8, wood, 3.4, 0.4, -2.6, 16); pit.add(barrel); pit.add(cyl(0.31, 0.31, 0.04, iron, 3.4, 0.6, -2.6, 16)); pit.add(cyl(0.29, 0.29, 0.02, std('#1a2830', { roughness: 0.1, metalness: 0.4 }), 3.4, 0.79, -2.6, 16));
  const pitLamp = new THREE.SpotLight('#ffe0b8', 46, 9, 0.9, 0.6, 1.3); pitLamp.position.set(0, 3.9, 0.1); pitLamp.target.position.set(0, 0, 0.1); pitLamp.castShadow = true; pitLamp.shadow.mapSize.set(1024, 1024); pitLamp.shadow.bias = -0.0004; pitLamp.shadow.normalBias = 0.03; pit.add(pitLamp, pitLamp.target);
  const pitBulb = mesh(new THREE.SphereGeometry(0.07, 10, 8), glow('#fff0d0', 1.6), 0, 3.95, 0.1, false); pit.add(pitBulb); const ph = halo('#ffe8c0', 0.9, 0.5); ph.position.copy(pitBulb.position); pit.add(ph);
  // what is behind Kael when Brand looks at him (OURS): the halberd Brand carried, stood in the corner of the wall under a low lamp,
  // and by it two staves and a coil of rope on a peg rail. It is over his shoulder every time he is told where not to be
  { const W = new THREE.Group(); W.position.set(-3.35, 0, 4.66); W.rotation.y = Math.PI; pit.add(W); const em = (c, e, o = {}) => std(c, { emissive: new THREE.Color(e), ...o });
    const ash = em('#6a4a2e', '#1c0f06', { roughness: 0.7 }), steel = em('#a8a49c', '#4a3220', { metalness: 0.35, roughness: 0.4 });
    const h = new THREE.Group(); h.position.set(0.5, 0, 0.1); h.rotation.z = 0.05; W.add(h);   /* in the corner: a hand's breadth further in and the blade grew out of his hair */ h.add(cyl(0.017, 0.019, 1.95, ash, 0, 0.975, 0, 10));
    const b = new THREE.Shape(); b.moveTo(0.012, 1.68); b.lineTo(0.07, 1.7); b.quadraticCurveTo(0.17, 1.64, 0.215, 1.6); b.quadraticCurveTo(0.255, 1.79, 0.2, 1.98); b.quadraticCurveTo(0.15, 1.9, 0.07, 1.87); b.lineTo(0.012, 1.89); b.closePath();
    h.add(mesh(new THREE.ExtrudeGeometry(b, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }), steel, 0, 0, -0.004)); const bk = mesh(new THREE.ConeGeometry(0.03, 0.15, 4), steel, -0.08, 1.79, 0); bk.rotation.z = Math.PI / 2 + 0.25; bk.scale.z = 0.4; h.add(bk);
    const sp = mesh(new THREE.ConeGeometry(0.02, 0.34, 4), steel, 0, 2.1, 0); sp.scale.z = 0.5; h.add(sp); h.add(cyl(0.024, 0.024, 0.3, steel, 0, 1.8, 0, 8)); for (const y of [0.8, 1.5]) { W.add(box(0.12, 0.03, 0.14, iron, 0.54 - y * 0.05, y, 0.03)); }
    W.add(box(1.0, 0.07, 0.04, ash, -1.15, 1.86, 0)); for (let i = 0; i < 4; i++) W.add(box(0.02, 0.02, 0.09, iron, -1.53 + i * 0.25, 1.85, 0.05)); for (const x of [-1.53, -1.28]) W.add(cyl(0.016, 0.02, 0.95, ash, x, 1.36, 0.06, 8));
    for (let i = 0; i < 4; i++) { const r = mesh(new THREE.TorusGeometry(0.13 + i * 0.006, 0.011, 6, 22), em('#8a7650', '#1a1208', { roughness: 1 }), -0.9 + i * 0.006, 1.7 - i * 0.008, 0.05 + i * 0.016); r.scale.y = 1.2; W.add(r); }
    const wash = halo('#8a5228', 3.2, 0.3), wl = flat(3.4, 3.2, new THREE.MeshBasicMaterial({ map: wash.material.map, color: '#a8642e', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), -0.1, 1.9, -0.05); W.add(wl); }
  // ---------------- the forge, in Brand's room, the night before the lift (canon: he "put the last hand of it in a
  // forge", "turned it over the horn", "until it was in the water"). The hearth, anvil and trough are OURS.
  const forge = new THREE.Group(); g.add(forge);
  const brick = grimy('#5a3424', { size: 10, joints: 6, rough: 0.9 });
  forge.add(box(1.1, 0.8, 1.2, brick, 3.75, 0.4, 0.6));                                        // the hearth
  forge.add(box(1.16, 0.06, 1.26, iron, 3.75, 0.82, 0.6));
  // the fire: a heap of coals in a kerb of brick, black at the edges and white-hot at the heart of it, each lump its own heat, and
  // the fire breathing over them (it was one flat lit slab). One instanced mesh
  const COALS = 190, lump = new THREE.IcosahedronGeometry(0.036, 0); { const n = lump.attributes.position.count, K = new Float32Array(n * 3); for (let i = 0; i < n; i++) K.fill([1, 0.3, 0.7, 0.1, 0.45, 0.18, 0.9][(i / 3 | 0) % 7], i * 3, i * 3 + 3); lump.setAttribute('color', new THREE.BufferAttribute(K, 3)); }   // some faces of a lump are crusted over
  const coals = new THREE.InstancedMesh(lump, new THREE.MeshBasicMaterial({ toneMapped: false, vertexColors: true }), COALS), coalH = new Float32Array(COALS), coalC = new THREE.Color();
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), R = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < COALS; i++) { const d = Math.sqrt((i + 0.5) / COALS), a = i * 2.39996, x = Math.cos(a) * d * 0.31, z = Math.sin(a) * d * 0.31, k = 0.62 + R(i, 1) * 0.75; e.set(R(i, 2) * 6, R(i, 3) * 6, R(i, 4) * 6);
      m.compose(new THREE.Vector3(3.68 + x, 0.855 + 0.085 * (1 - d * d) + (R(i, 5) - 0.5) * 0.02, 0.6 + z), q.setFromEuler(e), new THREE.Vector3(k, k * 0.8, k)); coals.setMatrixAt(i, m); coalH[i] = Math.max(0, 1.12 - d * 1.15 + (R(i, 6) - 0.5) * 0.5); }
    coals.computeBoundingSphere(); forge.add(coals);
    for (const [w, d, x, z] of [[0.86, 0.09, 3.68, 0.2], [0.86, 0.09, 3.68, 1.0], [0.09, 0.71, 4.07, 0.6]]) forge.add(box(w, 0.09, d, brick, x, 0.89, z)); }
  const stoke = (f, t) => { for (let i = 0; i < COALS; i++) { const h = Math.max(0, Math.min(1.25, coalH[i] * (0.86 + 0.14 * f) + Math.sin(t * (1.1 + i % 5 * 0.31) + i * 1.7) * 0.09)); coals.setColorAt(i, coalC.setRGB(0.012 + 2.6 * h ** 1.7, 0.006 + 0.3 * h ** 2.6, 0.005 + 0.03 * h ** 5)); } coals.instanceColor.needsUpdate = true; };
  stoke(1, 0);
  const coalsH = halo('#ff7030', 1.1, 0.3); coalsH.position.set(3.7, 0.95, 0.6); forge.add(coalsH);
  const hood = mesh(new THREE.CylinderGeometry(0.16, 0.6, 0.7, 4, 1, true), std('#2a2420', { metalness: 0.6, roughness: 0.6, side: THREE.DoubleSide }), 3.75, 1.75, 0.6); hood.rotation.y = Math.PI / 4; forge.add(hood);
  forge.add(cyl(0.14, 0.14, 2.3, iron, 3.75, 3.25, 0.6, 10));
  const bellows = box(0.5, 0.14, 0.32, std('#3a2818', { roughness: 0.8 }), 4.15, 0.95, -0.25); bellows.rotation.y = 0.3; forge.add(bellows);
  // the anvil on its stump, the horn toward the hearth
  const anvil = new THREE.Group(); anvil.position.set(2.2, 0, 0.45); forge.add(anvil);
  anvil.add(cyl(0.2, 0.24, 0.5, wood, 0, 0.25, 0, 12));
  const steelD = std('#3a3c40', { metalness: 0.8, roughness: 0.45 });
  anvil.add(box(0.2, 0.14, 0.16, steelD, 0, 0.57, 0)); anvil.add(box(0.46, 0.08, 0.2, steelD, 0, 0.68, 0));
  const horn = mesh(new THREE.ConeGeometry(0.06, 0.22, 10), steelD, 0.33, 0.68, 0); horn.rotation.z = -Math.PI / 2; anvil.add(horn);
  // the blade on the anvil: their straight blade, its last hand heated; the hook comes up out of it strike by strike
  const blade = new THREE.Group(); blade.position.set(-0.36, 0.735, 0.0); anvil.add(blade);
  blade.add(box(0.12, 0.022, 0.03, std('#2a2420', { roughness: 0.7 }), -0.05, 0, 0));
  blade.add(box(0.03, 0.03, 0.12, std('#c8a050', { metalness: 0.85, roughness: 0.3 }), 0.02, 0, 0));
  const hotM = new THREE.MeshStandardMaterial({ color: '#b8bcc2', metalness: 0.85, roughness: 0.3, emissive: new THREE.Color('#ff5a10'), emissiveIntensity: 0 });
  blade.add(box(0.6, 0.006, 0.034, std('#b8bcc2', { metalness: 0.85, roughness: 0.3 }), 0.33, 0, 0));
  // the last hand of it, one piece of steel from the straight of the blade to its point: each strike bends it further round, in the
  // blade's own plane and to the curve of the sword he carries (2.5 radians: gear.js). (It was a tip that shrank and a hook that grew,
  // and by the end there was a hand's breadth of air between them)
  const HL = 0.18, HN = 22, curl = new THREE.BufferGeometry(), hp = new Float32Array((HN + 1) * 12); { const I = []; for (let i = 0; i < HN; i++) for (let k = 0; k < 4; k++) { const q = i * 4 + k, r = i * 4 + (k + 1) % 4; I.push(q, q + 4, r, r, q + 4, r + 4); } I.push(HN * 4, HN * 4 + 1, HN * 4 + 2, HN * 4, HN * 4 + 2, HN * 4 + 3); curl.setAttribute('position', new THREE.BufferAttribute(hp, 3)); curl.setIndex(I); }
  hotM.side = THREE.DoubleSide; hotM.flatShading = true;
  const bend = (u) => { for (let i = 0; i <= HN; i++) { const f = i / HN, th = 2.5 * u, ph = th * f, r = HL / Math.max(1e-4, th), x = th > 1e-3 ? r * Math.sin(ph) : HL * f, z = th > 1e-3 ? -r * (1 - Math.cos(ph)) : 0, w = 0.017 * (1 - 0.72 * f ** 3), nx = Math.sin(ph), nz = Math.cos(ph);
    [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], k) => { hp.set([x + nx * w * a, 0.003 * b * (1 - 0.4 * f), z + nz * w * a], (i * 4 + k) * 3); }); } curl.attributes.position.needsUpdate = true; curl.computeVertexNormals(); curl.computeBoundingSphere(); };
  bend(0); blade.add(mesh(curl, hotM, 0.63, 0, 0));
  // the quenching trough, by the anvil
  forge.add(box(0.9, 0.36, 0.4, wood, 2.2, 0.18, -1.15)); const water = mesh(new THREE.PlaneGeometry(0.82, 0.32), std('#14242c', { roughness: 0.08, metalness: 0.4 }), 2.2, 0.34, -1.15, false); water.rotation.x = -Math.PI / 2; forge.add(water);
  // the fire looks one way, out into the room, and throws its shadows there (as a light that looks every way it drew the whole forge six times over,
  // more than all the rest of the scene); the brick and the hood behind it have a small light of their own
  const fireF = new THREE.SpotLight('#ff7a30', 0, 7, 1.22, 0.35, 1.5); fireF.position.set(3.0, 1.25, 0.6); fireF.target.position.set(0, 0.85, 0.1); fireF.castShadow = true; fireF.shadow.mapSize.set(1024, 1024); fireF.shadow.camera.near = 0.2; fireF.shadow.bias = -0.0008; fireF.shadow.normalBias = 0.05; fireF.shadow.radius = 2; forge.add(fireF, fireF.target);
  const hearth = new THREE.PointLight('#ff7a30', 0, 1.7, 1.5); hearth.position.set(2.8, 1.2, 0.6); forge.add(hearth);
  // sparks off the strike, and the steam off the trough
  const SP = 40, spG = new THREE.BufferGeometry(), spP = new Float32Array(SP * 3), spV = new Float32Array(SP * 3), spL = new Float32Array(SP);
  spG.setAttribute('position', new THREE.BufferAttribute(spP, 3));
  const sparks = new THREE.Points(spG, new THREE.PointsMaterial({ color: new THREE.Color('#ffb050').multiplyScalar(2), size: 0.035, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  sparks.frustumCulled = false; forge.add(sparks); spP.fill(-99);
  const steam = motes(70, [1.8, 0.35, -1.35], [2.6, 2.2, -0.95], { color: '#d8d4cc', size: 0.09, opacity: 0, vy: 0.5, drift: 0.12 }); forge.add(steam);
  let hookU = 0, heat = 0, steamW = 0;
  g.add(new THREE.HemisphereLight('#646472', '#2c2016', 1.9));
  const fill = new THREE.PointLight('#8a98b8', 6, 12, 1.4); fill.position.set(-2.5, 3.2, 3.0); g.add(fill);
  const dust = motes(120, [-3, 0.2, -3], [3, 3.8, 3], { color: '#e8dcc8', size: 0.014, opacity: 0.45, vy: 0.03, drift: 0.05 }); g.add(dust);
  const GILD_BLOCKS = [[-0.45, -1.05, 0.45, 1.1], [0.8, -1.5, 1.5, -1.0], [-1.1, -1.5, -0.6, -1.0], [-0.95, 0.15, -0.55, 0.55], [-4.2, -0.1, -3.2, 1.9], [-3.4, -4.0, -1.8, -2.4], [1.6, -4.0, 3.2, -2.4]];
  const PIT_BLOCKS = [[-4.4, -1.9, -3.8, -0.5], [3.0, -3.0, 3.8, -2.2], [-3.4, -4.0, -1.8, -2.4], [1.6, -4.0, 3.2, -2.4]];
  const FORGE_BLOCKS = [...PIT_BLOCKS, [3.15, -0.1, 4.4, 1.3], [1.96, 0.2, 2.6, 0.7], [1.72, -1.38, 2.68, -0.92]];
  let t = 0, bare = 0;
  const set = { group: g, blocks: GILD_BLOCKS, lamp: lampLights[1], lamps: lampLights,
    height: () => 0,
    // which room: 'gild' (the table) or 'pit' (Brand)
    room(name) { gild.visible = name === 'gild'; pit.visible = name === 'pit' || name === 'forge'; forge.visible = name === 'forge'; pitLamp.intensity = name === 'forge' ? 12 : 46; set.blocks = name === 'gild' ? GILD_BLOCKS : name === 'forge' ? FORGE_BLOCKS : PIT_BLOCKS; },
    // the forge: how far the hook has come up (0..1), the heat in the last hand of it, a strike, the water
    hook(u) { hookU = u; bend(Math.min(1, u)); },
    heat(v) { heat = v; },
    strike() { for (let i = 0; i < SP; i++) { spP[i * 3] = 2.63 + (Math.random() - 0.5) * 0.04; spP[i * 3 + 1] = 0.75; spP[i * 3 + 2] = 0.45 + (Math.random() - 0.5) * 0.04; const a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 1.6; spV[i * 3] = Math.cos(a) * v; spV[i * 3 + 1] = 0.8 + Math.random() * 2.2; spV[i * 3 + 2] = Math.sin(a) * v; spL[i] = 0.25 + Math.random() * 0.5; } heat = Math.min(1, heat + 0.05); },
    quench() { heat = 0; steamW = 0.8; },
    straps(v) { straps.forEach(s => (s.visible = v)); }, boots(v) { oldBoots.visible = v; }, bootsAt: [-3.4, 0, 1.12],
    dim(v) { lampLights.forEach(L => (L.userData.dim = v)); },
    bare() { bare = 1; },
    reset() { set.room('gild'); set.dim(false); set.straps(true); set.boots(false); set.hook(0); heat = 0; steamW = 0; steam.material.opacity = 0; spP.fill(-99); },
    update(dt) {
      t += dt; const f = 1 + Math.sin(t * 13) * 0.015; bare = Math.max(0, bare - dt * 0.8);
      lampLights.forEach(L => (L.intensity = (L.userData.dim ? 1.5 : 8.5) * f + bare * 80));
      dust.tick(dt);
      if (forge.visible) {
        const ff = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 27) * 0.05;
        fireF.intensity = 8 * ff; hearth.intensity = 5 * ff; stoke(ff, t);
        hotM.emissiveIntensity = heat * 2.2 * ff;
        for (let i = 0; i < SP; i++) { if (spL[i] <= 0) continue; spL[i] -= dt; spV[i * 3 + 1] -= 9.8 * dt; for (let k = 0; k < 3; k++) spP[i * 3 + k] += spV[i * 3 + k] * dt; if (spP[i * 3 + 1] < 0.02 || spL[i] <= 0) { spL[i] = 0; spP[i * 3 + 1] = -99; } }
        spG.attributes.position.needsUpdate = true;
        steam.material.opacity += (steamW - steam.material.opacity) * Math.min(1, dt * 2); steamW = Math.max(0, steamW - dt * 0.15); if (steam.material.opacity > 0.01) steam.tick(dt);
      }
    },
  };
  set.reset();
  return set;
}

// ============================================================================ K-7, Row K: Kael and Tavi's room
// Two bunks, a stove, a table, the vent grille; Seren's first sun on the bunk wall (canon: "She paints her first sun on
// your bunk wall"). The door to the row has her sun on it (canon). The layout is OURS.
export function buildK7() {
  const g = new THREE.Group(); seed = 17;
  const wallM = grimy('#5a4e44', { size: 20, streaks: 14, rep: [2, 1] }), iron = grimy('#3a3430', { rivets: 24, rough: 0.55, metal: 0.4 }), wood = grimy('#4e3826', { size: 8, rough: 0.75 });
  const floor = mesh(new THREE.PlaneGeometry(7, 6), std('#ffffff', { map: grime('#4a3e34', { size: 12, joints: 8, rep: [2, 2] }), roughness: 0.9 }), 0, 0, 0, false); floor.rotation.x = -Math.PI / 2; g.add(floor);
  g.add(box(7, 3, 0.25, wallM, 0, 1.5, -3)); g.add(box(0.25, 3, 6, wallM, -3.5, 1.5, 0)); g.add(box(0.25, 3, 6, wallM, 3.5, 1.5, 0));
  g.add(box(7, 0.2, 6, std('#24201c'), 0, 3.0, 0));
  // the fourth wall, seen only from inside: a close shot has a room behind it, and a wide one from outside still looks in
  g.add(flat(7, 3, wallM, 0, 1.5, 2.95, Math.PI)); for (const x of [-2.2, 0.2]) g.add(flat(0.1, 3, wood, x, 1.5, 2.94, Math.PI)); g.add(flat(7, 0.09, wood, 0, 1.05, 2.94, Math.PI));
  // pipes under the ceiling
  for (let i = 0; i < 2; i++) { const p = cyl(0.07, 0.07, 7, iron, 0, 2.7 - i * 0.18, -2.75, 8); p.rotation.z = Math.PI / 2; g.add(p); }
  // the bunks against the west wall: Tavi below, Kael above; her sun painted on the wall beside them
  const bunk = new THREE.Group(); bunk.position.set(-2.95, 0, -0.6); g.add(bunk);
  for (const [x, z] of [[-0.4, -1], [0.4, -1], [-0.4, 1], [0.4, 1]]) bunk.add(box(0.06, 2.0, 0.06, wood, x, 1.0, z));
  for (const y of [0.42, 1.45]) { bunk.add(box(0.86, 0.06, 2.06, wood, 0, y, 0)); bunk.add(box(0.8, 0.1, 1.96, std('#6a6458', { roughness: 0.95 }), 0, y + 0.08, 0)); }
  const flatB = box(0.8, 0.07, 1.4, std('#7a4a3a', { roughness: 0.95 }), 0, 0.56, 0.25); bunk.add(flatB);   // Tavi's blanket
  let pillow; { const pg = new THREE.BoxGeometry(0.58, 0.2, 0.4, 20, 4, 14), p = pg.attributes.position;   // a stuffed pillow, with the hollow a head makes in it
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.29, z = p.getZ(i) / 0.2, e = Math.sqrt(Math.max(0, (1 - Math.abs(x) ** 2.6) * (1 - Math.abs(z) ** 2.6))), y = p.getY(i); p.setXYZ(i, p.getX(i) * (0.9 + 0.1 * e), y * (0.16 + 0.84 * e) - (y > 0 ? 0.045 * Math.exp(-(x * x * 5 + z * z * 3)) : 0) + Math.sin(x * 9 + z * 5) * 0.003, p.getZ(i) * (0.9 + 0.1 * e)); }
    pg.computeVertexNormals(); pillow = mesh(pg, std('#8a8478', { roughness: 0.95 }), 0, 0.655, -0.68); bunk.add(pillow); }
  const sun = flat(0.74, 0.74, new THREE.MeshStandardMaterial({ map: sunTexture(18, true), transparent: true, roughness: 0.9, alphaTest: 0.02 }), -3.35, 1.03, -0.42, Math.PI / 2);   /* between the two bunks, over whoever lies in the lower one */ g.add(sun);
  // the stove and the table
  g.add(box(0.7, 0.8, 0.6, iron, 2.6, 0.4, -2.5)); g.add(cyl(0.08, 0.08, 2.2, iron, 2.8, 1.9, -2.6, 8));
  const stoveGlow = flat(0.3, 0.12, glow('#ff8030', 1.2), 2.6, 0.32, -2.19); g.add(stoveGlow);
  const sL = new THREE.PointLight('#ff9040', 2.5, 5, 1.6); sL.position.set(2.6, 0.6, -1.9); g.add(sL);
  g.add(box(1.0, 0.05, 0.7, wood, 1.4, 0.76, 0.6)); for (const [x, z] of [[1.0, 0.35], [1.8, 0.35], [1.0, 0.85], [1.8, 0.85]]) g.add(box(0.05, 0.74, 0.05, wood, x, 0.37, z));
  g.add(box(0.36, 0.45, 0.36, wood, 0.7, 0.23, 0.6));
  // a lamp on the table, and Seren's lantern frame in the corner (the paper rays not yet on it)
  const lampB = mesh(new THREE.SphereGeometry(0.05, 10, 8), glow('#ffcf90', 1.5), 1.55, 0.98, 0.6, false); g.add(lampB); g.add(cyl(0.06, 0.07, 0.14, iron, 1.55, 0.86, 0.6, 10));
  const lH = halo('#ffc080', 1.1, 0.45); lH.position.copy(lampB.position); g.add(lH);
  const tl = new THREE.PointLight('#ffc888', 12, 8, 1.4); tl.position.set(1.55, 1.2, 0.6); tl.castShadow = true; tl.shadow.mapSize.set(512, 512); tl.shadow.bias = -0.001; g.add(tl);
  const frame = new THREE.Group(); frame.position.set(3.0, 0.9, 1.6); g.add(frame);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const r = box(0.012, 0.012, 0.4, std('#8a7a5a'), Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0); r.lookAt(frame.position.x, frame.position.y, frame.position.z); frame.add(r); }
  frame.add(mesh(new THREE.TorusGeometry(0.16, 0.01, 6, 20), std('#8a7a5a'), 0, 0, 0)); frame.rotation.y = -Math.PI / 2;
  // the vent grille, and the door to the row with her sun on it
  g.add(flat(0.6, 0.4, std('#ffffff', { map: gratingTex([2, 1]) }), 0.5, 2.4, -2.86));
  const door = new THREE.Group(); door.position.set(3.36, 0, 1.8); door.rotation.y = -Math.PI / 2; g.add(door);
  door.add(box(1.0, 2.1, 0.08, wood, 0, 1.05, 0));
  door.add(flat(0.5, 0.5, new THREE.MeshStandardMaterial({ map: sunTexture(18, true), transparent: true, alphaTest: 0.02 }), 0, 1.4, 0.05));
  g.add(new THREE.HemisphereLight('#5a5068', '#2a1c12', 1.4));
  // the corridor lamp through the door's crack, and the vent's cold
  const cold = new THREE.PointLight('#7a8ab8', 3, 9, 1.4); cold.position.set(0.5, 2.3, -2.2); g.add(cold);
  // the tin (the Last Bell's end): Authority grey, a little sun stamped on the lid; inside, a cup of ash and the washer; and the invoice,
  // in a neat hand. What is in it and what it says are the memory's own words; its size and make are OURS
  const TIN = [1.16, 0.787, 0.62], tin = new THREE.Group(); tin.position.set(...TIN); tin.visible = false; g.add(tin);
  const grey = std('#54595e', { roughness: 0.5, metalness: 0.45 }), stampM = std('#8a6c34', { roughness: 0.45, metalness: 0.6 }), dark = std('#4a4d50', { roughness: 0.6, metalness: 0.4, side: THREE.DoubleSide });
  tin.add(mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.075, 32, 1, true), grey, 0, 0.0375, 0)); tin.add(mesh(new THREE.CylinderGeometry(0.0555, 0.0555, 0.074, 32, 1, true), dark, 0, 0.038, 0));
  tin.add(mesh(new THREE.TorusGeometry(0.0568, 0.0018, 6, 36).rotateX(Math.PI / 2), grey, 0, 0.075, 0));
  const heap = new THREE.PlaneGeometry(0.11, 0.11, 22, 22); heap.rotateX(-Math.PI / 2);   /* a low uneven heap, cut to the round of the tin */
  { const p = heap.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const r = Math.hypot(x, z); if (r > 0.0545) { x *= 0.0545 / r; z *= 0.0545 / r; } p.setXYZ(i, x, 0.03 + (rnd() - 0.5) * 0.0055 + 0.007 * Math.cos(r * 34 + x * 20), z); } heap.computeVertexNormals(); }
  const flecks = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#5c5955'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = rnd(); c.fillStyle = v < 0.3 ? '#3c3a38' : v < 0.8 ? '#6a6764' : '#85827e'; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 1 + rnd() * 2); } });
  tin.add(mesh(heap, std('#8ea2bd', { map: flecks, roughness: 1 }), 0, 0, 0));
  const ring = mesh(washerGeo(0.0165, 0.0078, 0.003, 56, '#080605', '#8a6230'), std('#ffffff', { vertexColors: true, roughness: 0.72, metalness: 0.2 }), 0.012, 0.0405, 0.008); ring.rotation.set(-Math.PI / 2 + 0.16, 0.12, 0); tin.add(ring);
  const lid = new THREE.Group(); tin.add(lid); lid.add(mesh(new THREE.CylinderGeometry(0.0605, 0.0605, 0.016, 32), grey, 0, 0, 0)); lid.add(mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.002, 24), stampM, 0, 0.0088, 0));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = box(i % 2 ? 0.008 : 0.013, 0.0016, 0.0024, stampM, Math.cos(a) * (i % 2 ? 0.0205 : 0.023), 0.0086, Math.sin(a) * (i % 2 ? 0.0205 : 0.023)); r.rotation.y = -a; lid.add(r); }
  let slip = null;
  const invoice = () => { const p = flat(0.17, 0.115, new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide, map: canvasTex(768, 520, (c, w, h) => {
    c.fillStyle = '#8f897b'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,105,80,0.14)'; for (let i = 0; i < 60; i++) c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 40, 1); c.fillStyle = 'rgba(60,50,40,0.16)'; c.fillRect(0, h * 0.5, w, 3);
    c.strokeStyle = '#55544f'; c.lineWidth = 3; c.strokeRect(26, 26, w - 52, h - 52); c.fillStyle = '#0c0a10'; c.textAlign = 'center';
    c.font = 'italic 60px Georgia, serif'; c.fillText('Commitment fuel', w / 2, 158); c.font = 'italic 76px Georgia, serif'; c.fillText('14 scrip', w / 2, 262);
    c.font = 'italic 32px Georgia, serif'; c.fillText('deducted from future wages', w / 2, 342); c.font = '30px Georgia, serif'; c.fillStyle = '#24221f'; c.fillText('GRATITUDE IS BREATH', w / 2, 440); }) }), 0, 0, 0); p.rotation.set(-Math.PI / 2, 0, 0.1); p.position.set(-0.17, 0.004, 0.06); return p; };
  // 0: not there; 1: shut; 2: the lid off beside it; 3: and the invoice out
  const setTin = (k) => { tin.visible = k > 0; if (k > 1) { lid.position.set(0.105, 0.009, 0.06); lid.rotation.set(0, 0.5, 0); } else { lid.position.set(0, 0.075, 0); lid.rotation.set(0, 0.2, 0); } if (k > 2 && !slip) tin.add(slip = invoice()); if (slip) slip.visible = k > 2; };
  setTin(0);
  const blocks = [[-3.45, -1.7, -2.45, 0.5], [2.2, -2.95, 3.0, -2.1], [0.85, 0.2, 1.95, 1.0], [0.48, 0.38, 0.92, 0.82], [2.6, 1.2, 3.4, 2.0]];
  let t = 0;
  return { group: g, blocks, height: () => 0, reset() { setTin(0); flatB.visible = true; }, abed() { flatB.visible = false; }, pillow, tin: setTin, tinAt: TIN,
    update(dt) { t += dt; const f = 1 + Math.sin(t * 7) * 0.05 + Math.sin(t * 17) * 0.03; sL.intensity = 2.5 * f; stoveGlow.material.color.setRGB(1.2 * f, 0.5 * f, 0.2); tl.intensity = (tin.visible ? 5 : 12) * (1 + Math.sin(t * 11) * 0.02); } };
}

export { inRect };
