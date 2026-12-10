// Humanoid generator: porcelain faces, sculpted hair, enamel bodies, visible brass articulation.
// createCharacter(config) builds a fully articulated figure from a compact definition.
// See docs/GENERATORS.md for every accepted parameter.
import * as THREE from 'three';
import { M } from '../render/materials.js';
import { part, group, sphere, capsule, cyl, torus, lathe, dome, roundedBox, cone, mergeGeometries } from './geo.js';
import { rng } from '../core/util.js';

export const BODY_TYPES = {
  //        thigh shin  ankle hipW  shW   torso uArm  fArm  head  limb  chest belly
  slender: [0.42, 0.40, 0.075, 0.21, 0.40, 0.50, 0.29, 0.26, 0.170, 0.060, 0.17, 0.95],
  sturdy: [0.40, 0.38, 0.08, 0.25, 0.48, 0.52, 0.30, 0.27, 0.175, 0.076, 0.215, 1.05],
  petite: [0.34, 0.33, 0.07, 0.20, 0.36, 0.43, 0.25, 0.22, 0.168, 0.056, 0.155, 0.95],
  tall: [0.47, 0.45, 0.08, 0.23, 0.44, 0.56, 0.33, 0.29, 0.170, 0.064, 0.185, 0.95],
  round: [0.36, 0.35, 0.075, 0.27, 0.46, 0.50, 0.28, 0.25, 0.180, 0.074, 0.205, 1.25],
  child: [0.26, 0.25, 0.06, 0.17, 0.30, 0.34, 0.20, 0.18, 0.165, 0.05, 0.13, 1.0],
};
export const FACE_TYPES = { oval: [0.9, 1.06, 0.95], round: [1, 1, 0.97], heart: [0.95, 1.02, 0.94], square: [0.98, 0.98, 0.95], long: [0.86, 1.12, 0.93] };
export const HAIR_STYLES = ['crop', 'swept', 'bob', 'bun', 'ponytail', 'curly', 'spiky', 'long', 'bald', 'tuft'];
// part → which colour slot: p=primary s=secondary a=accent k=skin d=dark
export const OUTFITS = {
  explorer: { chest: 'p', belly: 'p', uArm: 'p', fArm: 'p', cuff: 'a', thigh: 's', shin: 's', boot: 'clay', glove: 'a', hem: 'p', collar: 's', belt: 'brass' },
  worker: { chest: 's', belly: 's', uArm: 'p', fArm: 'k', cuff: 'p', thigh: 's', shin: 's', boot: 'charcoal', glove: 'a', hem: null, collar: 'p', belt: 'darkMetal', bib: 's' },
  merchant: { chest: 'p', belly: 'p', uArm: 'p', fArm: 'p', cuff: 'a', thigh: 's', shin: 's', boot: 'rust', glove: 'k', hem: 'p', collar: 'a', belt: 'brass' },
  scholar: { chest: 'p', belly: 'p', uArm: 'p', fArm: 'p', cuff: 's', thigh: 's', shin: 's', boot: 'ink', glove: 'k', hem: 'p', longHem: true, collar: 's', belt: null },
  casual: { chest: 'p', belly: 'p', uArm: 'p', fArm: 'k', cuff: 's', thigh: 's', shin: 's', boot: 'white', glove: 'k', hem: null, collar: 's', belt: null },
  chef: { chest: 'white', belly: 'white', uArm: 'white', fArm: 'k', cuff: 'p', thigh: 's', shin: 's', boot: 'charcoal', glove: 'k', hem: null, collar: 'p', belt: null, bib: 'p' },
  mechanic: { chest: 'p', belly: 'p', uArm: 'p', fArm: 'p', cuff: 'a', thigh: 'p', shin: 'p', boot: 'charcoal', glove: 'charcoal', hem: null, collar: 'a', belt: 'darkMetal' },
  formal: { chest: 'p', belly: 'p', uArm: 'p', fArm: 'p', cuff: 'white', thigh: 'p', shin: 'p', boot: 'ink', glove: 'k', hem: 'p', collar: 'white', belt: null, tie: 'a' },
  ranger: { chest: 'p', belly: 's', uArm: 'p', fArm: 'p', cuff: 'a', thigh: 's', shin: 'clay', boot: 'rust', glove: 'clay', hem: null, collar: 'a', belt: 'brass' },
};
export const PERSONALITIES = {
  //          tempo bounce sway  arm  posture elbow stride headBob fidget
  energetic: [1.15, 1.3, 0.8, 1.25, 0.05, 0.45, 1.05, 1.2, 1.3],
  calm: [0.92, 0.7, 0.6, 0.8, 0.0, 0.3, 0.95, 0.6, 0.5],
  shy: [0.95, 0.6, 0.4, 0.55, 0.16, 0.45, 0.85, 0.5, 0.9],
  bold: [1.0, 0.9, 1.1, 1.1, -0.08, 0.25, 1.1, 0.8, 0.7],
  elderly: [0.75, 0.4, 0.5, 0.6, 0.22, 0.5, 0.75, 0.4, 0.4],
  sly: [0.95, 0.8, 1.35, 0.7, 0.02, 0.4, 1.0, 0.9, 1.0],
  bouncy: [1.1, 1.7, 0.9, 1.15, -0.02, 0.5, 1.0, 1.4, 1.2],
};

const slot = (code, c) => {
  if (code === 'p') return c.primaryColor; if (code === 's') return c.secondaryColor; if (code === 'a') return c.accentColor;
  if (code === 'k') return c.skinTone; return code;
};
const mat = (code, c, kind = 'enamel') => {
  const color = slot(code, c);
  if (color === 'brass') return M('brass');
  if (color === 'darkMetal') return M('darkMetal');
  if (code === 'k') return M('porcelain', c.skinTone);
  return M(kind, color);
};

/** Merge static meshes that are direct children of a joint into one mesh per material. */
function mergeJoint(j) {
  const byMat = new Map(); const rm = [];
  for (const o of j.children) {
    if (!o.isMesh || o.userData.keep) continue;
    o.updateMatrix();
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(o.matrix);
    if (!byMat.has(o.material)) byMat.set(o.material, []);
    byMat.get(o.material).push(g); rm.push(o);
  }
  for (const o of rm) j.remove(o);
  for (const [m, gs] of byMat) { const mesh = new THREE.Mesh(mergeGeometries(gs), m); mesh.castShadow = true; mesh.receiveShadow = true; j.add(mesh); }
}

export function createCharacter(cfg = {}) {
  const c = Object.assign({
    name: 'Resident', bodyType: 'slender', faceType: 'oval', skinTone: 'porcelain', hairStyle: 'crop', hairColor: 'ink',
    outfit: 'casual', primaryColor: 'teal', secondaryColor: 'ivory', accentColor: 'mustard', jointMaterial: 'brass',
    accessory: [], hat: null, animationPersonality: 'calm', height: 1, seed: 1, eyeColor: '#1C2230', blush: true,
  }, cfg);
  if (!Array.isArray(c.accessory)) c.accessory = c.accessory && c.accessory !== 'none' ? [c.accessory] : [];
  const r = rng(c.seed);
  const B = BODY_TYPES[c.bodyType] || BODY_TYPES.slender;
  const [thigh, shin, ankleH, hipW, shW, torsoL, uArm, fArm, headR0, limbR, chestR, belly] = B;
  const headR = headR0 * 1.14;
  // per-garment colour overrides (wardrobe): jacket/top, trousers, boots, gloves, pack (backpack, scarf, belt pouches)
  const O = Object.assign({}, OUTFITS[c.outfit] || OUTFITS.casual);
  if (c.topColor) for (const k of ['chest', 'belly', 'uArm', 'fArm', 'hem']) if (O[k] && O[k] !== 'k' && O[k] !== 'white') O[k] = c.topColor;
  if (c.legColor) { O.thigh = c.legColor; O.shin = c.legColor; }
  if (c.bootColor) O.boot = c.bootColor;
  if (c.gloveColor && O.glove !== 'k') O.glove = c.gloveColor;
  if (c.trimColor) { if (O.cuff !== 'k') O.cuff = c.trimColor; O.collar = c.trimColor; }
  const packC = c.packColor || null;
  const jointM = c.jointMaterial === 'brass' ? M('brass') : c.jointMaterial === 'darkMetal' ? M('darkMetal') : M('ceramic', c.jointMaterial);
  const skin = M('porcelain', c.skinTone);
  const hairM = M('ceramic', c.hairColor);
  const dsHair = M('ceramic', c.hairColor, 'ds'); dsHair.side = THREE.DoubleSide;
  const dsMat = (code, cc) => { const m = M('enamel', slot(code, cc), 'ds'); m.side = THREE.DoubleSide; return m; };

  const root = new THREE.Group(); root.name = c.name;
  const rig = group(root, { name: 'rig' });          // tilt/lean layer
  const legLen = thigh + shin + ankleH;
  const J = {};
  J.hips = group(rig, { p: [0, legLen, 0], name: 'hips' });
  J.spine = group(J.hips, { p: [0, 0.05, 0], name: 'spine' });
  J.chest = group(J.spine, { p: [0, torsoL * 0.42, 0], name: 'chest' });
  const chestTop = torsoL * 0.58;
  J.neck = group(J.chest, { p: [0, chestTop, 0], name: 'neck' });
  J.head = group(J.neck, { p: [0, 0.05, 0], name: 'head' });

  // --- Pelvis + abdomen + chest (three sculpted pieces with a visible waist band) -----
  const pelvisW = hipW / 2 + limbR * 0.9;
  part(J.hips, lathe([[0.001, 0.07], [0.78, 0.07], [0.98, 0.02], [1.0, -0.04], [0.82, -0.11], [0.35, -0.15], [0.001, -0.155]], 22, 'pelvis'),
    mat(O.thigh, c, 'ceramic'), { s: [pelvisW, 1, pelvisW * 0.72] });
  const bellyR = chestR * 0.86 * belly;
  part(J.spine, lathe([[0.001, -0.02], [0.86, -0.02], [1.0, 0.08], [0.98, torsoL * 0.3], [0.9, torsoL * 0.42], [0.001, torsoL * 0.44]], 22, 'belly' + torsoL),
    mat(O.belly, c), { s: [bellyR, 1, bellyR * 0.78] });
  // waist band – intentional seam between moving torso pieces
  part(J.chest, torus(1, 0.09, 8, 28), O.belt === 'brass' ? M('brass') : O.belt === 'darkMetal' ? M('darkMetal') : mat(O.collar || 'a', c, 'ceramic'),
    { p: [0, 0, 0], r: [Math.PI / 2, 0, 0], s: [bellyR * 0.97, bellyR * 0.76, 0.35], name: 'band' });
  const chestProfile = [[0.001, -0.02], [0.92, -0.02], [1.0, chestTop * 0.35], [1.02, chestTop * 0.7], [0.88, chestTop * 0.92], [0.5, chestTop * 1.02], [0.001, chestTop * 1.04]];
  part(J.chest, lathe(chestProfile, 24, 'chest' + chestTop), mat(O.chest, c), { s: [chestR, 1, chestR * 0.74] });
  if (O.bib) part(J.chest, roundedBox(chestR * 1.2, chestTop * 0.78, 0.04, 0.018, 2), mat(O.bib, c, 'ceramic'), { p: [0, chestTop * 0.42, chestR * 0.7] });
  if (O.tie) part(J.chest, roundedBox(0.045, chestTop * 0.6, 0.02, 0.01, 2), mat(O.tie, c), { p: [0, chestTop * 0.55, chestR * 0.76], r: [-0.12, 0, 0] });
  if (O.hem) { // short flared jacket hem: ends above the hip joints so thighs never cut through it
    const len = O.longHem ? 0.22 : 0.11;
    part(J.spine, lathe([[1.0, 0.06], [1.08, -0.02], [1.16, -len]], 22, 'hem' + len), mat(O.hem, c), { s: [bellyR * 1.0, 1, bellyR * 0.8] }).material = dsMat(O.hem, c);
  }
  // collar
  part(J.chest, torus(0.072, 0.024, 8, 20), mat(O.collar || 's', c, 'ceramic'), { p: [0, chestTop * 1.0, 0], r: [Math.PI / 2, 0, 0], s: [1.1, 0.95, 1] });
  // neck
  part(J.neck, capsule(0.042, 0.03), skin, { p: [0, 0.025, 0] });

  // --- Head ------------------------------------------------------------------------------
  const fs = FACE_TYPES[c.faceType] || FACE_TYPES.oval;
  const hc = [0, headR * 0.98, 0.0];
  const headMesh = part(J.head, sphere(headR, 28, 20), skin, { p: hc, s: fs, name: 'skull' });
  if (c.faceType === 'square') part(J.head, roundedBox(headR * 1.5, headR * 0.6, headR * 1.3, headR * 0.28), skin, { p: [0, hc[1] - headR * 0.45, -0.005] });
  if (c.faceType === 'heart') part(J.head, sphere(headR * 0.55), skin, { p: [0, hc[1] - headR * 0.55, headR * 0.28], s: [1, 0.9, 0.9] });
  const onHead = (x, y, z, inset = 0) => { const d = new THREE.Vector3(x, y, z).normalize(); return [d.x * headR * fs[0] * (1 - inset) + hc[0], d.y * headR * fs[1] * (1 - inset) + hc[1], d.z * headR * fs[2] * (1 - inset) + hc[2]]; };
  const faceAlong = (o, x, y, z) => { const n = new THREE.Vector3(x / fs[0], y / fs[1], z / fs[2]).normalize(); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); };
  // ears
  for (const sx of [-1, 1]) part(J.head, sphere(headR * 0.2), skin, { p: onHead(sx, -0.05, 0.02, 0.05), s: [0.55, 1, 0.8] });
  // eyes (animated – kept separate)
  const face = { eyes: [], brows: [], mouth: null, mouthOpen: null, blink: 0, expression: 'neutral', look: new THREE.Vector2() };
  const eyeM = M('ink', c.eyeColor), hiM = M('unlit', '#FFFFFF');
  for (const sx of [-1, 1]) {
    const eg = group(J.head, { p: onHead(sx * 0.36, 0.0, 0.93, 0.03), name: 'eye' }); eg.userData.keep = true;
    faceAlong(eg, sx * 0.36, 0, 0.93);
    const e = part(eg, sphere(headR * 0.21, 16, 12), eyeM, { s: [0.82, 1.15, 0.42], cast: false });
    part(e, sphere(headR * 0.055, 8, 6), hiM, { p: [headR * 0.07, headR * 0.09, headR * 0.17], cast: false });
    eg.userData.base = eg.position.clone();
    face.eyes.push(eg);
    const brow = part(J.head, capsule(headR * 0.045, headR * 0.22, 3, 8), hairM, { p: onHead(sx * 0.37, 0.3, 0.9, -0.02), r: [0, 0, Math.PI / 2 + sx * 0.12], cast: false });
    brow.userData.keep = true; brow.userData.base = brow.position.clone(); brow.userData.side = sx; face.brows.push(brow);
    if (c.blush) part(J.head, sphere(headR * 0.13, 10, 8), M('ceramic', 'blush'), { p: onHead(sx * 0.58, -0.26, 0.78, 0.02), s: [1, 0.6, 0.3], cast: false });
  }
  // nose (tiny sculpted button)
  part(J.head, sphere(headR * 0.085, 10, 8), skin, { p: onHead(0, -0.14, 1, 0.02), s: [1, 0.8, 0.8], cast: false });
  // mouth: smile arc + open mouth
  const mg = group(J.head, { p: onHead(0, -0.4, 0.92, 0.01), name: 'mouth' }); mg.userData.keep = true;
  faceAlong(mg, 0, -0.4, 0.92);
  const arc = Math.PI * 0.62;
  face.mouth = part(mg, torus(headR * 0.24, headR * 0.03, 6, 16, arc), M('ceramic', '#7A2E2E'), { r: [0, 0, -Math.PI / 2 - arc / 2], cast: false });
  face.mouthOpen = part(mg, sphere(headR * 0.14, 12, 8), M('ceramic', '#5A1E24'), { s: [1, 0.75, 0.35], cast: false });
  face.mouthOpen.visible = false; face.mouthGroup = mg;

  // --- Hair --------------------------------------------------------------------------------
  const hs = fs.map((v) => v * 1.07);
  const capTilt = (thLen, tilt = -0.35) => part(J.head, dome(headR, 0, Math.PI * 2, 0, thLen), hairM, { p: hc, r: [tilt, 0, 0], s: hs });
  const H = c.hairStyle;
  if (H !== 'bald' && !(c.hat && H === 'crop')) {
    if (['crop', 'swept', 'bun', 'ponytail', 'curly', 'spiky', 'tuft'].includes(H)) capTilt(Math.PI * 0.44);
    if (H === 'swept') part(J.head, sphere(headR * 0.62, 18, 12), hairM, { p: [headR * 0.25, hc[1] + headR * 0.62, headR * 0.42], r: [0.5, 0.2, -0.5], s: [1.15, 0.42, 0.78] });
    if (H === 'tuft') part(J.head, cone(headR * 0.28, headR * 0.5, 12), hairM, { p: [0, hc[1] + headR * 1.1, headR * 0.2], r: [0.5, 0, 0] });
    if (H === 'bob' || H === 'long') {
      capTilt(Math.PI * 0.4, -0.2);
      const th = H === 'long' ? 0.8 : 0.62;
      part(J.head, dome(headR, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, 0, Math.PI * th), dsHair, { p: hc, s: hs.map((v, i) => (i === 1 ? v * 1.02 : v * 1.04)) });
      if (H === 'long') part(J.head, roundedBox(headR * 1.6, headR * 1.4, headR * 0.35, headR * 0.15), hairM, { p: [0, hc[1] - headR * 0.75, -headR * 0.72] });
    }
    if (H === 'bun') part(J.head, sphere(headR * 0.42, 16, 12), hairM, { p: [0, hc[1] + headR * 0.85, -headR * 0.55] });
    if (H === 'curly') for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; part(J.head, sphere(headR * 0.3, 12, 10), hairM, { p: [Math.cos(a) * headR * 0.82 * fs[0], hc[1] + headR * (0.55 + 0.25 * Math.sin(a * 2)), Math.sin(a) * headR * 0.8 - headR * 0.12] }); }
    if (H === 'spiky') for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; part(J.head, cone(headR * 0.22, headR * 0.55, 10), hairM, { p: [Math.cos(a) * headR * 0.45, hc[1] + headR * 0.95, Math.sin(a) * headR * 0.45 - headR * 0.1], r: [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6] }); }
    if (H === 'ponytail') {
      const pt = group(J.head, { p: [0, hc[1] + headR * 0.45, -headR * 0.95], name: 'ponytail' }); pt.userData.keep = true;
      part(pt, torus(headR * 0.12, headR * 0.05, 6, 12), M('ceramic', c.accentColor), { r: [0.4, 0, 0] });
      part(pt, capsule(headR * 0.2, headR * 0.9, 6, 12), hairM, { p: [0, -headR * 0.55, -headR * 0.15], r: [0.35, 0, 0] });
      face.ponytail = pt;
    }
  }
  if (c.hat) buildHat(J.head, c, hc, headR, fs);

  // --- Arms -------------------------------------------------------------------------------
  const shoulderX = chestR * 0.98 + limbR * 1.0 + 0.012; // clearance from torso surface
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const sh = J['sh' + side] = group(J.chest, { p: [sx * shoulderX, chestTop * 0.84, 0], name: 'shoulder' + side });
    part(sh, sphere(limbR * 1.18, 14, 10), mat(O.uArm, c), { s: [1.05, 1, 1] }); // sculpted shoulder cap
    part(sh, capsule(limbR, uArm - limbR * 1.4, 4, 12), mat(O.uArm, c), { p: [0, -uArm / 2, 0] });
    const el = J['el' + side] = group(sh, { p: [0, -uArm, 0], name: 'elbow' + side });
    part(el, sphere(limbR * 0.82, 12, 8), jointM);
    part(el, capsule(limbR * 0.9, fArm - limbR * 1.6, 4, 12), mat(O.fArm, c), { p: [0, -fArm / 2, 0] });
    part(el, cyl(limbR * 1.05, limbR * 1.05, 0.04, 14), mat(O.cuff, c, 'ceramic'), { p: [0, -fArm + 0.03, 0] });
    const wr = J['wr' + side] = group(el, { p: [0, -fArm, 0], name: 'wrist' + side });
    const gM = mat(O.glove, c, 'ceramic');
    part(wr, sphere(limbR * 1.25, 14, 10), gM, { p: [0, -limbR * 1.15, 0], s: [0.85, 1.15, 0.62] });
    part(wr, capsule(limbR * 0.38, limbR * 0.6, 3, 8), gM, { p: [sx * -limbR * 0.15, -limbR * 0.75, limbR * 0.62], r: [0.6, 0, sx * 0.3] }); // thumb
    const sock = group(wr, { p: [0, -limbR * 1.3, limbR * 0.1], name: 'grip' + side }); sock.userData.keep = true;
    J['grip' + side] = sock;
  }
  // --- Legs -------------------------------------------------------------------------------
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const hp = J['hip' + side] = group(J.hips, { p: [sx * hipW / 2, -0.07, 0], name: 'hip' + side });
    part(hp, capsule(limbR * 1.15, thigh - limbR * 1.6, 4, 12), mat(O.thigh, c, 'ceramic'), { p: [0, -thigh / 2, 0] });
    const kn = J['kn' + side] = group(hp, { p: [0, -thigh, 0], name: 'knee' + side });
    part(kn, sphere(limbR * 0.95, 12, 8), jointM);
    part(kn, capsule(limbR * 0.98, shin - limbR * 1.7, 4, 12), mat(O.shin, c, 'ceramic'), { p: [0, -shin / 2, 0] });
    const an = J['an' + side] = group(kn, { p: [0, -shin, 0], name: 'ankle' + side });
    const bootM = M('ceramic', O.boot);
    part(an, cyl(limbR * 1.1, limbR * 1.2, ankleH * 1.1, 14), bootM, { p: [0, -ankleH * 0.35, 0] });
    part(an, roundedBox(limbR * 2.3, ankleH * 1.05, limbR * 4.2, limbR * 0.6), bootM, { p: [0, -ankleH * 0.48, limbR * 1.05] });
    part(an, roundedBox(limbR * 2.4, 0.022, limbR * 4.35, 0.01), M('darkMetal', '#3A302A'), { p: [0, -ankleH + 0.011, limbR * 1.05] });
  }

  // --- Accessories -------------------------------------------------------------------------
  for (const acc of c.accessory) {
    if (acc === 'backpack') {
      const bp = group(J.chest, { p: [0, chestTop * 0.5, -chestR * 0.74 - 0.07] });
      part(bp, roundedBox(chestR * 1.4, chestTop * 0.8, 0.16, 0.05), M('ceramic', packC || (c.accentColor === 'mustard' ? 'clay' : 'mustard')));
      part(bp, roundedBox(chestR * 1.0, chestTop * 0.32, 0.06, 0.025), M('ceramic', 'rust'), { p: [0, -chestTop * 0.12, -0.09] });
      part(bp, cyl(0.035, 0.035, chestR * 1.45, 10), M('ceramic', 'ivory'), { p: [0, chestTop * 0.45, -0.02], r: [0, 0, Math.PI / 2] });
      part(bp, sphere(0.025), M('brass'), { p: [0, chestTop * 0.08, -0.11] });
    }
    if (acc === 'scarf') {
      part(J.chest, torus(0.085, 0.04, 8, 20), M('ceramic', c.scarfColor || c.accentColor), { p: [0, chestTop * 0.98, 0.0], r: [Math.PI / 2 - 0.15, 0, 0], s: [1.15, 1, 1] });
      part(J.chest, roundedBox(0.07, 0.2, 0.035, 0.015), M('ceramic', c.scarfColor || c.accentColor), { p: [chestR * 0.35, chestTop * 0.82, chestR * 0.78], r: [-0.12, 0, 0.15] });
    }
    if (acc === 'glasses') {
      for (const sx of [-1, 1]) part(J.head, torus(headR * 0.22, headR * 0.03, 6, 18), M('brass'), { p: onHead(sx * 0.36, 0.0, 0.99, -0.06), cast: false }).userData.keep = false;
      part(J.head, cyl(headR * 0.025, headR * 0.025, headR * 0.25, 6), M('brass'), { p: onHead(0, 0.02, 1, -0.07), r: [0, 0, Math.PI / 2], cast: false });
    }
    if (acc === 'toolbelt') {
      for (const sx of [-1, 1]) part(J.hips, roundedBox(0.09, 0.11, 0.07, 0.025), M('ceramic', packC || 'clay'), { p: [sx * pelvisW * 0.95, 0.0, 0.06] });
    }
    if (acc === 'satchel') part(J.hips, roundedBox(0.16, 0.13, 0.07, 0.03), M('ceramic', c.accentColor), { p: [-pelvisW * 1.05, -0.02, 0.0] });
    if (acc === 'pendant') part(J.chest, sphere(0.03, 10, 8), M('glowGlass', 'glow'), { p: [0, chestTop * 0.72, chestR * 0.78] });
  }

  // Merge per joint for performance (animated face parts stay separate).
  for (const k of Object.keys(J)) if (!k.startsWith('grip')) mergeJoint(J[k]);
  root.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow !== false; } });

  const height = legLen + 0.05 + torsoL + 0.05 + headR * 2;
  const P = PERSONALITIES[c.animationPersonality] || PERSONALITIES.calm;
  const ch = {
    root, rig, J, face, cfg: c, dims: { thigh, shin, ankleH, legLen, uArm, fArm, hipW, shW, torsoL, headR, limbR, chestR, shoulderX, height },
    personality: { tempo: P[0], bounce: P[1], sway: P[2], arm: P[3], posture: P[4], elbow: P[5], stride: P[6], headBob: P[7], fidget: P[8] },
    held: null,
  };
  root.userData.character = ch;
  if (c.height !== 1) root.scale.setScalar(c.height);
  return ch;
}

function buildHat(head, c, hc, headR, fs) {
  const hatM = M('ceramic', c.hatColor || c.accentColor);
  const y = hc[1] + headR * 0.72;
  const hg = group(head, { p: [0, y, -headR * 0.05], r: [-0.12, 0, 0] });
  if (c.hat === 'explorer') {
    part(hg, cyl(headR * 1.75, headR * 1.75, 0.03, 28), hatM);
    part(hg, lathe([[0.001, 0.0], [headR * 0.98, 0.0], [headR * 0.95, headR * 0.45], [headR * 0.7, headR * 0.6], [0.001, headR * 0.58]], 22, 'hatcrown' + headR), hatM);
    part(hg, cyl(headR * 0.99, headR * 0.99, 0.045, 22, true), M('ceramic', 'rust'), { p: [0, 0.04, 0] });
  } else if (c.hat === 'cap') {
    part(hg, dome(headR * 1.08, 0, Math.PI * 2, 0, Math.PI * 0.5), hatM, { s: [fs[0], 0.8, fs[2]] });
    part(hg, roundedBox(headR * 1.3, 0.025, headR * 0.9, 0.012), hatM, { p: [0, 0.0, headR * 1.05] });
  } else if (c.hat === 'beret') {
    part(hg, sphere(headR * 1.05, 20, 12), hatM, { p: [headR * 0.1, headR * 0.12, 0], s: [1.1, 0.38, 1.05], r: [0, 0, -0.2] });
  } else if (c.hat === 'chef') {
    part(hg, cyl(headR * 0.95, headR * 0.95, headR * 0.5, 22), M('ceramic', 'white'), { p: [0, headR * 0.2, 0] });
    part(hg, sphere(headR * 1.05, 18, 12), M('ceramic', 'white'), { p: [0, headR * 0.65, 0], s: [1, 0.55, 1] });
  } else if (c.hat === 'beanie') {
    part(hg, dome(headR * 1.1, 0, Math.PI * 2, 0, Math.PI * 0.52), hatM, { s: [fs[0], 1, fs[2]] });
    part(hg, sphere(headR * 0.22), M('ceramic', 'ivory'), { p: [0, headR * 1.1, 0] });
  } else if (c.hat === 'sunhat') {
    part(hg, cyl(headR * 2.2, headR * 2.0, 0.025, 30), hatM);
    part(hg, dome(headR * 1.0, 0, Math.PI * 2, 0, Math.PI * 0.5), hatM, { s: [fs[0], 0.75, fs[2]] });
    part(hg, cyl(headR * 1.01, headR * 1.01, 0.05, 22, true), M('ceramic', 'coral'), { p: [0, 0.035, 0] });
  }
}

/** Attach a held prop to a grip socket. Prop origin = handle centre, +Y along the handle. */
export function holdProp(ch, prop, side = 'R') {
  const sock = ch.J['grip' + side];
  if (ch.held && ch.held.parent) ch.held.parent.remove(ch.held);
  ch.held = prop || null;
  if (prop) { prop.position.set(0, 0, 0); prop.rotation.set(Math.PI / 2, 0, 0); sock.add(prop); }
}

export function setExpression(ch, name) { ch.face.expression = name; }
