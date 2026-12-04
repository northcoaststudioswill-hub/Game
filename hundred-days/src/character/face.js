/**
 * Porcelain faces.
 *
 * The face is a sculpted parametric shell (not a sphere with a texture):
 * jaw taper, cheekbones, eye sockets, brow ridge, nose and lips are all
 * displacement terms over a head-shaped surface, driven by DNA. The shell is
 * split along a mandible seam into an upper face and a hinged lower jaw, so
 * mouths really open. Mouth-corner shapes (smile, frown, pucker, wide) are
 * morph targets produced by re-evaluating the same sculpt with expression
 * terms, so they fit every face shape automatically.
 *
 * Eyes are glass spheres with aperture irises, seated in the sockets behind
 * independently articulated upper/lower lids; brows are lacquered ceramic
 * pieces on their own bones. Paint (blush, lips, liner, cultural marks,
 * cracks and kintsugi-style repairs) is drawn into a per-character canvas.
 */
import * as THREE from 'three';
import { sphere, cyl, torus, xf, dn } from './geom.js';
import { METAL_COLORS, eyeMaterial, quality } from './materials.js';
import { makeRng } from '../core/rng.js';

const PI = Math.PI;
const g2 = (x, s) => Math.exp(-(x / s) * (x / s));
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const MORPHS = ['smile', 'frown', 'pucker', 'wide', 'sneer'];

/** Face layout constants in "unit head" coordinates (nx, ny on the base ellipsoid). */
function layout(dna, M) {
  const f = dna.face;
  return {
    W: M.headW, Hh: M.headH * 0.5 * f.length, Df: M.headD, Db: M.headD * 0.95,
    c: new THREE.Vector3(0, M.headH * 0.3, 0),
    ex: 0.37 * f.eyeSpacing, ey: -0.02, re: M.headW * 0.142 * f.eyeSize,
    browY: 0.2 + f.browHeight * 0.05,
    mouthY: -0.5, jaw: f.jaw, chin: f.chin, cheek: f.cheek, nose: f.nose, mouth: f.mouth, eyeSize: f.eyeSize,
  };
}

/**
 * Head surface. u: angle around (0 = front), v: -1 chin .. 1 crown.
 * expr: optional {smile, frown, pucker, wide, sneer} weights for morph targets.
 */
function headPoint(L, u, v, out, expr = null, noSocket = false) {
  const phi = ((1 - v) / 2) * PI;
  const s = Math.sin(phi);
  const nx = s * Math.sin(u), ny = Math.cos(phi), nz = s * Math.cos(u);
  const f = Math.max(0, nz); // front weight
  let x = nx * L.W, y = ny * L.Hh, z = nz * (nz > 0 ? L.Df : L.Db);
  const ax = Math.abs(nx), side = Math.sign(nx) || 1;
  // jaw taper and chin
  const lower = Math.pow(sstep(0.05, -0.95, ny), 1.15);
  x *= 1 - lower * (0.5 - 0.28 * (L.jaw - 1) - 0.06);
  if (nz > 0) z *= 1 - lower * (0.12 - 0.06 * (L.jaw - 1));
  z += L.chin * 0.13 * L.Df * g2(ny + 0.83, 0.17) * g2(nx, 0.32) * f;
  y -= L.chin * 0.03 * L.Hh * g2(ny + 0.9, 0.12) * g2(nx, 0.3);
  // temples flatten slightly, cranium rounds
  x *= 1 - 0.06 * g2(ny - 0.35, 0.25) * f;
  // cheekbones and hollows
  const cb = g2(ax - 0.6, 0.22) * g2(ny + 0.04, 0.2) * f;
  x += side * L.cheek * 0.07 * L.W * cb; z += L.cheek * 0.04 * L.Df * cb;
  z -= (1 - L.cheek) * 0.03 * L.Df * g2(ax - 0.55, 0.2) * g2(ny + 0.4, 0.14) * f;
  // eye sockets
  if (!noSocket) z -= 0.24 * L.Df * L.eyeSize * g2(nx - side * L.ex, 0.16 * L.eyeSize) * g2(ny - L.ey, 0.13 * L.eyeSize) * f;
  // brow ridge
  z += 0.05 * L.Df * g2(ax - 0.32, 0.3) * g2(ny - L.browY + 0.02, 0.08) * f;
  // nose: ridge from the brow to a tip, nostril wings
  {
    const t = Math.min(1, Math.max(0, (0.1 - ny) / 0.46));
    const cut = ny > -0.36 ? 1 : g2(ny + 0.36, 0.06);
    z += L.Df * L.nose * (0.03 + 0.24 * Math.pow(t, 1.6)) * cut * g2(nx, 0.07 + 0.03 * t) * f;
    z += L.Df * 0.07 * g2(ax - 0.1, 0.06) * g2(ny + 0.33, 0.05) * f;
  }
  // muzzle and lips
  z += 0.05 * L.Df * g2(nx, 0.36) * g2(ny + 0.5, 0.2) * f;
  z += 0.03 * L.Df * g2(nx, 0.2 * L.mouth) * g2(ny + 0.455, 0.035) * f;
  z += 0.035 * L.Df * g2(nx, 0.17 * L.mouth) * g2(ny + 0.565, 0.04) * f;
  if (expr) {
    const corner = g2(ax - 0.24 * L.mouth, 0.11) * g2(ny + 0.5, 0.1) * f;
    const cheekUp = g2(ax - 0.42, 0.18) * g2(ny + 0.22, 0.16) * f;
    const lips = g2(nx, 0.22 * L.mouth) * g2(ny + 0.5, 0.1) * f;
    if (expr.smile) { const k = expr.smile; y += k * (0.08 * L.Hh * corner + 0.035 * L.Hh * cheekUp); x += k * side * 0.035 * L.W * corner; z += k * (-0.025 * L.Df * corner + 0.03 * L.Df * cheekUp); }
    if (expr.frown) { const k = expr.frown; y -= k * 0.075 * L.Hh * corner; z -= k * 0.01 * L.Df * corner; y += k * 0.02 * L.Hh * g2(nx, 0.2) * g2(ny + 0.78, 0.1) * f; }
    if (expr.pucker) { const k = expr.pucker; x -= k * 0.35 * x * lips; z += k * 0.045 * L.Df * lips; }
    if (expr.wide) { const k = expr.wide; x += k * side * 0.06 * L.W * corner; y -= k * 0.015 * L.Hh * corner; z -= k * 0.012 * L.Df * corner; }
    if (expr.sneer) { const k = expr.sneer; const s2 = g2(nx + 0.17, 0.12) * g2(ny + 0.42, 0.1) * f; y += k * 0.05 * L.Hh * s2; z += k * 0.01 * L.Df * s2; }
  }
  out.set(x + L.c.x, y + L.c.y, z + L.c.z);
  return { nx, ny, nz };
}

const nyToV = (ny) => (Math.asin(Math.max(-1, Math.min(1, ny))) * 2) / PI;
/** Mandible seam: at the mouth in front, rising toward the jaw hinge at the sides. */
function seamV(u, L) { return nyToV(L.mouthY + 0.5 * sstep(0.3, 1.45, Math.abs(u))); }

function gridGeometry(L, nu, nv, uMin, uMax, vFn0, vFn1, opts = {}) {
  const pos = [], uv = [], idx = [];
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  const morphs = MORPHS.map(() => []);
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = uMin + ((uMax - uMin) * i) / nu;
      const v0 = vFn0(u), v1 = vFn1(u);
      const v = v0 + ((v1 - v0) * j) / nv;
      const n = headPoint(L, u, v, p, null);
      const finish = (q) => {
        if (opts.scale) { q.x *= opts.scale; q.y = L.c.y + (q.y - L.c.y) * opts.scale; q.z *= opts.scale; }
        if (opts.lipCurl && j === opts.lipCurl.row) { q.z -= opts.lipCurl.dz; q.y += opts.lipCurl.dy || 0; }
        return q;
      };
      finish(p);
      pos.push(p.x, p.y, p.z);
      uv.push(0.5 + 0.5 * n.nx, 0.5 + 0.5 * n.ny);
      MORPHS.forEach((m, k) => {
        headPoint(L, u, v, q, { [m]: 1 });
        finish(q);
        morphs[k].push(q.x - p.x, q.y - p.y, q.z - p.z);
      });
    }
  }
  const row = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    if (opts.flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.morphAttributes.position = morphs.map((m) => new THREE.Float32BufferAttribute(m, 3));
  g.morphTargetsRelative = true;
  g.computeVertexNormals();
  return g;
}

/** Paint the face decoration canvas. */
function paintFace(dna, L) {
  const S = 512, c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d');
  const fin = dna.finish;
  const r = makeRng(dna.seed + 5);
  const P = (tu, tv) => [tu * S, (1 - tv) * S];
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, S, S);
  // subtle glaze variation
  for (let i = 0; i < 40; i++) {
    const [x, y] = P(r.next(), r.next());
    const gr = ctx.createRadialGradient(x, y, 0, x, y, 30 + r.next() * 60);
    gr.addColorStop(0, `rgba(120,100,80,${0.03 + dna.condition.wear * 0.06})`); gr.addColorStop(1, 'rgba(120,100,80,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, S, S);
  }
  const eyeU = 0.5 + 0.5 * L.ex, eyeV = 0.5 + 0.5 * L.ey;
  const blob = (tu, tv, rad, color, a) => {
    const [x, y] = P(tu, tv); const gr = ctx.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, color.replace('A', a)); gr.addColorStop(1, color.replace('A', 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, rad, 0, PI * 2); ctx.fill();
  };
  const lip = new THREE.Color(fin.lip), pc = new THREE.Color(fin.paintColor);
  const rgbA = (col) => `rgba(${(col.r * 255) | 0},${(col.g * 255) | 0},${(col.b * 255) | 0},A)`;
  // blush
  if (fin.blush > 0) for (const sx of [-1, 1]) blob(0.5 + sx * 0.3, 0.44, 60, rgbA(lip), fin.blush * 0.55);
  if (fin.paint === 'rouge') for (const sx of [-1, 1]) blob(0.5 + sx * 0.31, 0.43, 34, rgbA(lip), 0.75);
  // lips (upper lip on the face, lower lip on the jaw share the same canvas)
  {
    ctx.fillStyle = `#${lip.getHexString()}`;
    const mw = 0.11 * L.mouth;
    const [x0, yU] = P(0.5 - mw, 0.5 + 0.5 * -0.455);
    const [x1] = P(0.5 + mw, 0);
    const [, yM] = P(0, 0.5 + 0.5 * L.mouthY);
    const [, yD] = P(0, 0.5 + 0.5 * -0.575);
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(x0, yM);
    ctx.quadraticCurveTo((x0 + S / 2) / 2, yU - 6, S / 2, yU + 2); ctx.quadraticCurveTo((x1 + S / 2) / 2, yU - 6, x1, yM);
    ctx.quadraticCurveTo(S / 2, yM + 3, x0, yM); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x0 + 4, yM + 3);
    ctx.quadraticCurveTo(S / 2, yD + 8, x1 - 4, yM + 3); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // liner and lid shadow
  for (const sx of [-1, 1]) {
    const [x, y] = P(0.5 + sx * (eyeU - 0.5), eyeV + 0.03);
    blob(0.5 + sx * (eyeU - 0.5), eyeV + 0.05, 46, rgbA(pc.clone().lerp(new THREE.Color('#302830'), 0.5)), 0.25);
    ctx.strokeStyle = 'rgba(40,30,30,0.6)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y + 8, 40 * L.eyeSize, 26 * L.eyeSize, 0, PI * 1.05, PI * 1.95); ctx.stroke();
  }
  // cultural / personal marks
  const pcs = '#' + pc.getHexString();
  if (fin.paint === 'tears') {
    ctx.fillStyle = pcs;
    for (const sx of [-1, 1]) {
      const [x, y] = P(0.5 + sx * (eyeU - 0.5), eyeV - 0.09);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 7, y + 26, x, y + 34); ctx.quadraticCurveTo(x + 7, y + 26, x, y); ctx.fill();
      ctx.fillRect(x - 1.5, y - 22, 3, 14);
    }
  } else if (fin.paint === 'filigree') {
    ctx.strokeStyle = pcs; ctx.lineWidth = 2.5;
    for (const sx of [-1, 1]) {
      const [x, y] = P(0.5 + sx * 0.42, 0.62);
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x + sx * k * 9, y - k * 18, 16 - k * 3, 0, PI * 1.6); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.bezierCurveTo(x - sx * 20, y + 50, x + sx * 10, y + 70, x - sx * 5, y + 95); ctx.stroke();
    }
    const [cx, cy] = P(0.5, 0.78);
    ctx.beginPath(); ctx.moveTo(cx, cy - 16); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx, cy + 16); ctx.lineTo(cx - 8, cy); ctx.closePath(); ctx.stroke();
  } else if (fin.paint === 'soot') {
    for (let i = 0; i < 7; i++) blob(0.3 + r.next() * 0.4, 0.2 + r.next() * 0.5, 20 + r.next() * 40, 'rgba(40,36,32,A)', 0.25 + r.next() * 0.2);
  } else if (fin.paint === 'guild') {
    ctx.fillStyle = pcs;
    const [x, y] = P(0.5, 0.86); ctx.fillRect(x - 70, y, 140, 10); ctx.fillRect(x - 5, y - 30, 10, 40);
    for (const sx of [-1, 1]) { const [qx, qy] = P(0.5 + sx * 0.33, 0.33); ctx.fillRect(qx - 14, qy, 28, 6); ctx.fillRect(qx - 14, qy + 12, 28, 6); }
  }
  // cracks and repairs
  if (fin.cracks > 0.02) {
    const n = Math.round(1 + fin.cracks * 5);
    for (let k = 0; k < n; k++) {
      let x = S * (0.2 + r.next() * 0.6), y = S * (0.15 + r.next() * 0.7);
      const pts = [[x, y]];
      let a = r.next() * PI * 2;
      const steps = 6 + Math.round(fin.cracks * 10);
      for (let i = 0; i < steps; i++) { a += r.range(-0.8, 0.8); x += Math.cos(a) * 14; y += Math.sin(a) * 14; pts.push([x, y]); }
      const path = () => { ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts) ctx.lineTo(...p); };
      const rep = fin.repairs;
      if (rep === 'gold' || rep === 'brass') {
        ctx.strokeStyle = rep === 'gold' ? '#d9b04c' : '#a8803c'; ctx.lineWidth = 4; path(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,240,190,0.6)'; ctx.lineWidth = 1.2; path(); ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(30,24,20,0.85)'; ctx.lineWidth = 1.6; path(); ctx.stroke();
        if (rep === 'staples') {
          ctx.strokeStyle = '#6a6a6a'; ctx.lineWidth = 3;
          for (let i = 1; i < pts.length; i += 2) {
            const [px, py] = pts[i]; const [qx, qy] = pts[i - 1]; const ang = Math.atan2(py - qy, px - qx) + PI / 2;
            ctx.beginPath(); ctx.moveTo(px - Math.cos(ang) * 6, py - Math.sin(ang) * 6); ctx.lineTo(px + Math.cos(ang) * 6, py + Math.sin(ang) * 6); ctx.stroke();
          }
        }
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/**
 * Build the head. Lays out facial bones on the sculpt (call before the
 * skeleton's bind inverses are computed), adds rigid parts through `pb`,
 * and returns the morph-targeted face shells and eyes as SkinnedMeshes.
 */
export function buildHead(pb, rig, dna) {
  const { M, bones, index } = rig;
  const L = layout(dna, M);
  const fin = dna.finish;
  const P = fin.porcelain, MET = METAL_COLORS[fin.metal], FR = fin.frame;
  const v3 = new THREE.Vector3();

  // ---- lay out facial bones on the sculpt ----
  const eyeRow = {};
  for (const [sd, sx] of [['L', 1], ['R', -1]]) {
    const u = Math.asin(Math.max(-1, Math.min(1, sx * L.ex / Math.cos(Math.asin(L.ey))))) ;
    headPoint(L, u, nyToV(L.ey), v3, null, true);
    const eye = new THREE.Vector3(v3.x, v3.y, v3.z - L.re * 0.9); // set deeper in the socket: reads as glass, not bulging
    eyeRow[sd] = eye;
    bones['eye_' + sd].position.copy(eye);
    bones['lidU_' + sd].position.copy(eye);
    bones['lidD_' + sd].position.copy(eye);
    const bu = Math.asin(Math.max(-1, Math.min(1, sx * L.ex * 0.98 / Math.cos(Math.asin(L.browY)))));
    headPoint(L, bu, nyToV(L.browY), v3, null, true);
    bones['brow_' + sd].position.set(v3.x, v3.y, v3.z + 0.002);
  }
  bones.jaw.position.set(0, L.c.y + L.Hh * -0.02, -0.12 * L.Df);
  bones.root.updateMatrixWorld(true);

  // ---- face shells (skinned rigid, with morph targets) ----
  const mat = makeFaceMaterial(dna, L);
  const U = 1.78;
  const upper = gridGeometry(L, dn(44, 16), dn(30, 10), -U, U, (u) => seamV(u, L), () => 1, { lipCurl: { row: 0, dz: 0.004 * M.H, dy: 0.0005 } });
  const jawG = gridGeometry(L, dn(44, 16), dn(12, 5), -U * 0.98, U * 0.98, () => -0.999, (u) => seamV(u, L) + 0.04, { scale: 0.985 });
  // jaw vertices are bound to the jaw bone: re-express in jaw-local space so they skin correctly
  const meshes = [];
  const bindRigid = (g, boneName) => {
    const head = bones.head.matrixWorld;
    g.applyMatrix4(head);
    // morph deltas are vectors: rotate only (head has identity rotation at bind)
    const n = g.attributes.position.count;
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { si[i * 4] = index[boneName]; sw[i * 4] = 1; }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    const m = new THREE.SkinnedMesh(g, mat);
    m.name = 'face:' + boneName;
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    m.morphTargetInfluences = MORPHS.map(() => 0);
    m.morphTargetDictionary = Object.fromEntries(MORPHS.map((k, i) => [k, i]));
    meshes.push(m);
  };
  bindRigid(upper, 'head');
  bindRigid(jawG, 'jaw');

  // ---- mechanical skull, mouth cavity, mechanical teeth bar ----
  pb.add(xf(sphere(1, 24, 16), [L.c.x, L.c.y, -0.012 * M.H], [0, 0, 0], [L.W * 0.95, L.Hh * 0.95, L.Db * 0.92]), 'head', 'metal', MET, { tag: 'skull' });
  pb.add(xf(torus(1, 0.035, 6, 32), [0, L.c.y + L.Hh * 0.25, -0.012 * M.H], [90, 0, 0], [L.W * 0.93, L.Db * 0.92, 1]), 'head', 'frame', FR, { tag: 'skull' });
  pb.add(xf(sphere(1, 16, 10), [0, L.c.y - L.Hh * 0.42, L.Df * 0.25], [0, 0, 0], [L.W * 0.42, L.Hh * 0.2, L.Df * 0.55]), 'head', 'dark', '#ffffff', { tag: 'mouth' });
  pb.add(xf(cyl(0.0016 * M.H, 0.0016 * M.H, L.W * 0.42, 6), [0, L.c.y + L.Hh * (L.mouthY + 0.03), L.Df * 0.74], [0, 0, 90]), 'head', 'metal', MET, { tag: 'mouth' });
  pb.add(xf(cyl(0.0016 * M.H, 0.0016 * M.H, L.W * 0.36, 6), [0, L.c.y + L.Hh * (L.mouthY - 0.05), L.Df * 0.7], [0, 0, 90]), 'jaw', 'metal', MET, { tag: 'mouth' });
  // ear rosettes (hidden under longer hair)
  if (!['bob', 'braid'].includes(dna.hair.style)) {
    for (const sx of [1, -1]) {
      pb.add(xf(cyl(L.W * 0.2, L.W * 0.22, 0.006 * M.H, 16), [sx * L.W * 0.98, L.c.y - L.Hh * 0.02, -L.Db * 0.18], [0, 0, 90]), 'head', 'metal', MET, { tag: 'ear' });
      pb.add(xf(cyl(L.W * 0.09, L.W * 0.09, 0.008 * M.H, 10), [sx * L.W * 1.0, L.c.y - L.Hh * 0.02, -L.Db * 0.18], [0, 0, 90]), 'head', 'frame', FR, { tag: 'ear' });
    }
  }

  // ---- lids (porcelain caps around the eyes) and lash lines ----
  const rl = L.re * 1.12;
  for (const sd of ['L', 'R']) {
    const up = sphere(rl, 18, 8, { thetaStart: 0, thetaLength: PI * 0.5 });
    pb.add(up, 'lidU_' + sd, 'porcelain', P, { tag: 'lid' });
    pb.add(xf(torus(rl * 0.99, 0.0011 * M.H, 4, 18, PI), [0, 0, 0], [90, 0, 0]), 'lidU_' + sd, 'lacquer', fin.brow, { tag: 'lid' });
    const dn = sphere(rl * 0.99, 18, 6, { thetaStart: PI * 0.5, thetaLength: PI * 0.5 });
    pb.add(dn, 'lidD_' + sd, 'porcelain', P, { tag: 'lid' });
    // brows: lacquered ceramic arcs
    const sx = sd === 'L' ? 1 : -1;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8 - 0.5;
      pts.push(new THREE.Vector3(t * L.W * 0.36, (0.25 - t * t) * L.Hh * 0.06 - sx * t * 0.002, -Math.abs(t) * 0.006 * M.H * (1 + sx * t * 0)));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const brow = new THREE.TubeGeometry(curve, 12, 0.0019 * M.H, 5, false);
    const bp = brow.attributes.position;
    for (let i = 0; i < bp.count; i++) { const x = bp.getX(i); bp.setY(i, bp.getY(i) * (1 + 0.6 * (0.5 - sx * x / (L.W * 0.36)))); }
    brow.computeVertexNormals();
    pb.add(brow, 'brow_' + sd, 'lacquer', fin.brow, { tag: 'brow' });
  }

  // ---- eyes: glass spheres with aperture irises (+Z pole) ----
  const eMat = eyeMaterial(dna.eyes.iris, dna.condition.energy);
  const eyes = [];
  for (const sd of ['L', 'R']) {
    const g = sphere(L.re, 24, 16);
    g.rotateX(PI / 2);
    g.applyMatrix4(bones['eye_' + sd].matrixWorld);
    const n = g.attributes.position.count;
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { si[i * 4] = index['eye_' + sd]; sw[i * 4] = 1; }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    eyes.push(g);
  }
  const eyeGeo = eyes[0];
  {
    // merge both eyes into one draw
    const a = eyes[0], b = eyes[1];
    const merged = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) {
      const A = a.attributes[k], B = b.attributes[k];
      const arr = new A.array.constructor(A.array.length + B.array.length);
      arr.set(A.array); arr.set(B.array, A.array.length);
      merged.setAttribute(k, new THREE.BufferAttribute(arr, A.itemSize, A.normalized));
    }
    const ia = a.index.array, ib = b.index.array, off = a.attributes.position.count;
    merged.setIndex([...ia, ...Array.from(ib, (i) => i + off)]);
    const m = new THREE.SkinnedMesh(merged, eMat);
    m.name = 'eyes'; m.frustumCulled = false;
    meshes.push(m);
  }
  void eyeGeo;

  // ---- hair (sculpted lacquer) ----
  buildHair(pb, L, dna, M);
  return { meshes, faceMaterial: mat, eyeMaterial: eMat, layout: L };
}

function makeFaceMaterial(dna, L) {
  const hi = quality.level === 'high';
  const Phys = hi ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const g = dna.finish.gloss;
  const col = new THREE.Color(dna.finish.porcelain);
  return new Phys({
    color: col, map: paintFace(dna, L), roughness: 0.6 - 0.42 * g, metalness: 0,
    ...(hi ? { clearcoat: 0.3 + 0.7 * g, clearcoatRoughness: 0.3 - 0.2 * g } : {}),
  });
}

/** Sculpted hair shells reuse the head surface, offset outward, over a region mask. */
function buildHair(pb, L, dna, M) {
  const st = dna.hair.style;
  if (st === 'none') {
    // bare dome: rivet line across the crown
    for (let i = -3; i <= 3; i++) {
      const v = new THREE.Vector3();
      headPoint(L, 0, nyToV(0.95 - Math.abs(i) * 0.0), v);
      const a = (i / 3) * 1.2;
      pb.add(xf(sphere(0.0022 * M.H, 6, 4), [Math.sin(a) * L.W * 0.62, L.c.y + L.Hh * (0.78 - Math.abs(i) * 0.05), Math.cos(a) * L.Df * 0.05 - 0.01 * M.H]), 'head', 'metal', METAL_COLORS[dna.finish.metal], { tag: 'hair' });
    }
    return;
  }
  if (st === 'crest') {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; const ang = -0.3 + t * 2.3; pts.push(new THREE.Vector2(Math.sin(ang) * L.Hh * 1.03, Math.cos(ang) * L.Hh * 1.03)); }
    const shape = new THREE.Shape();
    shape.moveTo(pts[0].x * 0.9, pts[0].y * 0.9);
    for (const p of pts) shape.lineTo(p.x * 1.08, p.y * 1.08);
    for (let i = pts.length - 1; i >= 0; i--) shape.lineTo(pts[i].x * 0.92, pts[i].y * 0.92);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.006 * M.H, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 });
    g.rotateY(PI / 2);
    xf(g, [-0.003 * M.H, L.c.y, -0.004 * M.H]);
    pb.add(g, 'head', 'metal', METAL_COLORS[dna.finish.metal], { tag: 'hair' });
    return;
  }
  // edge of the hair region (ny) as a function of |u|
  const prof = {
    bob: { front: 0.5, side: -0.42, back: -0.62, vol: 1.075, fringe: true },
    braid: { front: 0.58, side: 0.05, back: -0.55, vol: 1.05 },
    swept: { front: 0.6, side: 0.12, back: -0.45, vol: 1.06, lift: 0.12 },
    cropped: { front: 0.56, side: 0.18, back: -0.3, vol: 1.035 },
  }[st];
  const edge = (u) => {
    const a = Math.abs(u) / PI;
    let ny = a < 0.35 ? prof.front + (prof.side - prof.front) * sstep(0.12, 0.35, a) : prof.side + (prof.back - prof.side) * sstep(0.4, 0.9, a);
    // fringe: a soft scalloped edge that sweeps smoothly into the side curtains (no hard step)
    if (prof.fringe) { const f = 1 - sstep(0.24, 0.36, a); ny = ny * (1 - f) + (0.44 - 0.012 * Math.cos(u * 11)) * f; }
    return nyToV(ny);
  };
  const nu = dn(96, 24), nv = dn(18, 6);
  const pos = [], idx = [];
  const p = new THREE.Vector3();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = -PI + (2 * PI * i) / nu;
    const v0 = edge(u), v = v0 + ((1 - v0) * j) / nv;
    const n = headPoint(L, u, v, p, null, true);
    let k = prof.vol + 0.015 * Math.sin(u * 9 + v * 6) * (st === 'cropped' ? 0.3 : 1);
    // the skull plate bulges further back than the shell the hair follows: give the back volume
    k += 0.075 * Math.max(0, -n.nz) * (st === 'cropped' ? 0.6 : 1);
    if (j === 0) k -= 0.03; // tuck the hem toward the head so no gap shows
    let x = p.x * k, y = L.c.y + (p.y - L.c.y) * k, z = p.z * k;
    if (prof.lift) { const w = g2(n.ny - 0.75, 0.3) * (0.6 + 0.4 * Math.max(0, n.nz)); y += prof.lift * L.Hh * w; z -= 0.05 * L.Df * w; }
    if (st === 'bob' && n.ny < 0.1) { const out = sstep(0.1, -0.5, n.ny) * 0.12; x *= 1 + out; z *= 1 + out * 0.6; }
    pos.push(x, y, z);
  }
  const row = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * row + i, b = a + 1, c = a + row, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  pb.add(g, 'head', 'lacquer', dna.hair.color, { tag: 'hair', wear: 0.4 });
  if (st === 'braid') {
    for (let i = 0; i < 6; i++) pb.add(xf(sphere(0.012 * M.H * (1 - i * 0.08), 10, 8), [0, L.c.y - L.Hh * (0.3 + i * 0.22), -L.Db * (1.02 - i * 0.02)]), 'head', 'lacquer', dna.hair.color, { tag: 'hair', wear: 0.4 });
  }
}

/* ------------------------------------------------------------------------ */
/* Expressions                                                              */
/* ------------------------------------------------------------------------ */

/**
 * Facial state: brows (raise/tilt, -1..1), lid openness (0 closed .. 1 wide),
 * jaw (0..1), mouth morphs (0..1). Expressions are named presets; the
 * animator blends between them and layers blinks, speech and gaze on top.
 */
export const EXPRESSIONS = {
  neutral:  { browRaise: 0, browTilt: 0, lidU: 0.72, lidD: 0.25, jaw: 0, smile: 0.08, frown: 0, pucker: 0, wide: 0, sneer: 0 },
  content:  { browRaise: 0.1, browTilt: 0.1, lidU: 0.6, lidD: 0.4, jaw: 0, smile: 0.55, frown: 0, pucker: 0, wide: 0, sneer: 0 },
  joy:      { browRaise: 0.45, browTilt: 0.15, lidU: 0.62, lidD: 0.55, jaw: 0.45, smile: 1, frown: 0, pucker: 0, wide: 0.3, sneer: 0 },
  sorrow:   { browRaise: 0.2, browTilt: 0.9, lidU: 0.45, lidD: 0.2, jaw: 0.05, smile: 0, frown: 0.85, pucker: 0.1, wide: 0, sneer: 0 },
  anger:    { browRaise: -0.7, browTilt: -0.9, lidU: 0.6, lidD: 0.5, jaw: 0.15, smile: 0, frown: 0.5, pucker: 0, wide: 0.4, sneer: 0.6 },
  fear:     { browRaise: 0.9, browTilt: 0.7, lidU: 1, lidD: 0.05, jaw: 0.35, smile: 0, frown: 0.3, pucker: 0, wide: 0.85, sneer: 0 },
  surprise: { browRaise: 1, browTilt: 0.1, lidU: 1, lidD: 0.0, jaw: 0.55, smile: 0, frown: 0, pucker: 0.4, wide: 0, sneer: 0 },
  thinking: { browRaise: 0.15, browTilt: -0.4, lidU: 0.55, lidD: 0.35, jaw: 0, smile: 0, frown: 0.15, pucker: 0.35, wide: 0, sneer: 0.2 },
  disdain:  { browRaise: 0.3, browTilt: -0.2, lidU: 0.42, lidD: 0.3, jaw: 0, smile: 0.2, frown: 0.2, pucker: 0, wide: 0, sneer: 0.75 },
  weary:    { browRaise: 0.05, browTilt: 0.5, lidU: 0.32, lidD: 0.3, jaw: 0.04, smile: 0, frown: 0.35, pucker: 0, wide: 0, sneer: 0 },
  asleep:   { browRaise: 0, browTilt: 0.2, lidU: 0, lidD: 0.6, jaw: 0.02, smile: 0.05, frown: 0, pucker: 0, wide: 0, sneer: 0 },
  pain:     { browRaise: 0.3, browTilt: 1, lidU: 0.25, lidD: 0.6, jaw: 0.3, smile: 0, frown: 0.6, pucker: 0, wide: 1, sneer: 0.5 },
};
export const FACE_KEYS = Object.keys(EXPRESSIONS.neutral);
