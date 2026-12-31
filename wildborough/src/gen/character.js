// Humanoid generator: porcelain faces, sculpted hair, enamel bodies, visible brass articulation.
// createCharacter(config) builds a fully articulated figure from a compact definition.
// See docs/GENERATORS.md for every accepted parameter.
import * as THREE from 'three';
import { M } from '../render/materials.js';
import { part, group, sphere, capsule, cyl, torus, lathe, dome, roundedBox, cone, mergeGeometries, lowPoly } from './geo.js';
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
  return M(kind === 'enamel' || kind === 'ceramic' ? 'weave' : kind, color); // (clothes)
};

/** Merge static meshes that are direct children of a joint into one mesh per material. */
function mergeJoint(j) {
  const byMat = new Map(); const rm = [];
  for (const o of j.children) {
    if (!o.isMesh || o.userData.keep) continue;
    o.updateMatrix();
    let g = o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(o.matrix);
    if (!byMat.has(o.material)) byMat.set(o.material, []);
    byMat.get(o.material).push(g); rm.push(o);
  }
  for (const o of rm) j.remove(o);
  for (const [m, gs] of byMat) { const mesh = new THREE.Mesh(mergeGeometries(gs), m); mesh.castShadow = true; mesh.receiveShadow = true; j.add(mesh); }
}

/** A tapered limb hanging down from its joint (0 → -len): radius r0 at the top, r1 at the bottom, an optional
 * muscle/calf bulge at fraction bf, and rounded ends so joints never show a cut edge. Profile is lathed (smooth). */
function limbGeo(r0, r1, len, bulge = 0, bf = 0.35) {
  const key = `limb${r0.toFixed(4)},${r1.toFixed(4)},${len.toFixed(3)},${bulge.toFixed(4)},${bf}`;
  const pts = [];
  const c1 = r1 * 0.85, c0 = r0 * 0.85;
  for (let i = 0; i <= 4; i++) { const a = (i / 4) * Math.PI / 2; pts.push([Math.sin(a) * r1, -len + c1 * (1 - Math.cos(a))]); }
  for (let i = 1; i < 8; i++) { const t = 1 - i / 8, y = -len + c1 + (len - c1 - c0) * (1 - t); const u = 1 - t; pts.push([r1 + (r0 - r1) * u + bulge * Math.exp(-Math.pow((1 - u - bf) / 0.22, 2)), y]); }
  for (let i = 0; i <= 4; i++) { const a = Math.PI / 2 - (i / 4) * Math.PI / 2; pts.push([Math.sin(a) * r0, -c0 * (1 - Math.cos(a))]); }
  return lathe(pts.map(([x, y]) => [Math.max(x, 0.001), y]), 18, key);
}

/** A resident. With { far: true } a second, lighter set of shapes is built as well (fewer segments, same joints and
 *  materials), so setFar() can swap a resident seen across the square onto it: about a third of the triangles,
 *  for someone a phone shows a few dozen pixels tall. */
export function createCharacter(cfg = {}, opt = {}) {
  const ch = buildCharacter(cfg);
  if (opt.far) {
    const lo = lowPoly(() => buildCharacter(cfg), 0.5), a = [], b = [];
    ch.root.traverse((o) => { if (o.isMesh) a.push(o); }); lo.root.traverse((o) => { if (o.isMesh) b.push(o); });
    if (a.length === b.length && a.every((m, i) => m.material === b[i].material)) {
      a.forEach((m, i) => { m.userData.geoHi = m.geometry; m.userData.geoLo = b[i].geometry; });
      ch.lods = a; ch.far = false;
    }
  }
  return ch;
}
/** Draw this resident from the lighter shapes (true) or the full ones (false). A no-op without { far: true }. */
export function setFar(ch, on) {
  if (!ch.lods || ch.far === on) return;
  ch.far = on; if (ch.J.toeL) ch.J.toeL.visible = ch.J.toeR.visible = !on; /* (toe caps: a few pixels from here) */ for (const m of ch.lods) m.geometry = on ? m.userData.geoLo : m.userData.geoHi;
}
function buildCharacter(cfg = {}) {
  const c = Object.assign({
    name: 'Resident', bodyType: 'slender', faceType: 'oval', skinTone: 'porcelain', hairStyle: 'crop', hairColor: 'ink',
    outfit: 'casual', primaryColor: 'teal', secondaryColor: 'ivory', accentColor: 'mustard', jointMaterial: 'brass',
    accessory: [], hat: null, animationPersonality: 'calm', height: 1, seed: 1, eyeColor: '#1C2230', blush: true,
  }, cfg);
  if (!Array.isArray(c.accessory)) c.accessory = c.accessory && c.accessory !== 'none' ? [c.accessory] : [];
  const r = rng(c.seed);
  const B = BODY_TYPES[c.bodyType] || BODY_TYPES.slender;
  const [thigh, shin, ankleH, hipW, shW, torsoL, uArm, fArm, headR0, limbR, chestR, belly] = B;
  const headR = headR0 * 1.22;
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
  const dsMat = (code, cc) => { const m = M('weave', slot(code, cc), 'ds'); m.side = THREE.DoubleSide; return m; };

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

  // --- Pelvis + abdomen + chest: one continuous sculpted figure with a pinched waist and a shoulder line ---------
  const pelvisW = hipW / 2 + limbR * 1.0;
  part(J.hips, lathe([[0.001, -0.165], [0.4, -0.16], [0.86, -0.115], [1.0, -0.045], [1.0, 0.02], [0.9, 0.075], [0.001, 0.08]], 24, 'pelvis2'),
    mat(O.thigh, c, 'ceramic'), { s: [pelvisW, 1, pelvisW * 0.74] });
  const bellyR = chestR * 0.86 * belly;
  part(J.spine, lathe([[0.001, -0.03], [0.92, -0.03], [1.0, 0.05], [0.93, torsoL * 0.2], [0.9, torsoL * 0.33], [0.96, torsoL * 0.43], [0.001, torsoL * 0.45]], 24, 'belly2' + torsoL),
    mat(O.belly, c), { s: [bellyR, 1, bellyR * 0.78] });
  // waist band – an intentional seam between moving torso pieces, with a buckle when there is a belt
  const beltM = O.belt === 'brass' ? M('brass') : O.belt === 'darkMetal' ? M('darkMetal') : mat(O.collar || 'a', c, 'ceramic');
  // (it stands proud of both the belly and the chest: it used to lie in the same surface and tear into a ragged line)
  const bandX = Math.max(bellyR, chestR * 0.945) + 0.006, bandZ = Math.max(bellyR * 0.78, chestR * 0.945 * 0.74) + 0.006, bandH = O.belt ? 0.024 : 0.015;
  part(J.chest, lathe([[0.93, -bandH - 0.004], [0.985, -bandH], [1.0, -bandH * 0.55], [1.0, bandH * 0.55], [0.985, bandH], [0.93, bandH + 0.004]], 32, 'band' + bandH), O.belt ? mat(O.belt === 'brass' ? 'rust' : 'charcoal', c, 'ceramic') : beltM,
    { s: [bandX, 1, bandZ], name: 'band' });
  if (O.belt) { part(J.chest, roundedBox(0.07, 0.056, 0.016, 0.007), beltM, { p: [0, 0, bandZ + 0.003] }); part(J.chest, roundedBox(0.044, 0.03, 0.012, 0.005, 1), mat('charcoal', c, 'ceramic'), { p: [0, 0, bandZ + 0.0085], cast: false }); }
  const chestProfile = [[0.001, -0.02], [0.9, -0.02], [0.96, chestTop * 0.28], [1.03, chestTop * 0.6], [1.06, chestTop * 0.8], [0.97, chestTop * 0.93], [0.62, chestTop * 1.02], [0.001, chestTop * 1.05]];
  part(J.chest, lathe(chestProfile, 28, 'chest2' + chestTop), mat(O.chest, c), { s: [chestR, 1, chestR * 0.74] });
  const front = (y, f = 1) => chestR * 0.74 * f; // chest surface depth at the front
  if (O.bib) part(J.chest, roundedBox(chestR * 1.15, chestTop * 0.72, 0.035, 0.016, 2), mat(O.bib, c, 'ceramic'), { p: [0, chestTop * 0.4, front() * 0.97] });
  if (O.tie) part(J.chest, roundedBox(0.045, chestTop * 0.62, 0.02, 0.01, 2), mat(O.tie, c), { p: [0, chestTop * 0.55, front() * 1.02], r: [-0.14, 0, 0] });
  if (O.hem) { // jacket: flared hem, a placket with brass buttons and a pair of patch pockets
    const len = O.longHem ? 0.24 : 0.1;
    const hr = Math.max(bellyR * 1.17, pelvisW * 1.1);
    part(J.spine, lathe([[1.08, -len], [0.97, -0.03], [0.88, 0.06]], 24, 'hem4' + len), dsMat(O.hem, c), { s: [hr, 1, hr * 0.8] });
    if (!O.bib && !O.tie) {
      part(J.chest, roundedBox(0.03, chestTop * 0.86, 0.016, 0.008, 2), mat(O.collar || 's', c, 'ceramic'), { p: [0, chestTop * 0.46, front() * 0.985], r: [-0.06, 0, 0] });
      for (let i = 0; i < 3; i++) part(J.chest, sphere(0.014, 8, 6), M('brass'), { p: [0, chestTop * (0.2 + i * 0.25), front() * (1.0 + i * 0.02) + 0.01], cast: false });
    }
    if (c.outfit === 'explorer' || c.outfit === 'ranger') for (const sx of [-1, 1]) {
      part(J.chest, roundedBox(chestR * 0.34, chestTop * 0.2, 0.02, 0.01, 2), mat(O.collar || 's', c, 'ceramic'), { p: [sx * chestR * 0.45, chestTop * 0.52, front() * 0.93], r: [-0.08, sx * 0.32, 0] });
      part(J.chest, sphere(0.01, 6, 4), M('brass'), { p: [sx * chestR * 0.45, chestTop * 0.62, front() * 0.93 + 0.016], cast: false });
    }
  }
  // folded collar: a soft roll with two lapel points at the front
  const colM = mat(O.collar || 's', c, 'ceramic');
  part(J.chest, torus(0.078, 0.03, 10, 24), colM, { p: [0, chestTop * 1.0, -0.005], r: [Math.PI / 2 + 0.12, 0, 0], s: [1.15, 1.0, 1.1] });
  for (const sx of [-1, 1]) part(J.chest, sphere(0.034, 10, 8), colM, { p: [sx * 0.038, chestTop * 0.94, front() * 0.82 + 0.02], s: [0.9, 1.2, 0.35], r: [-0.3, sx * 0.4, sx * 0.55] });
  // neck: a visible porcelain column so the head sits on the body, not on the collar
  part(J.neck, cyl(headR * 0.26, headR * 0.3, 0.1, 14), skin, { p: [0, 0.02, 0] });

  // --- Head ------------------------------------------------------------------------------
  const fs = FACE_TYPES[c.faceType] || FACE_TYPES.oval;
  const hc = [0, headR * 0.96, 0.0];
  part(J.head, sphere(headR, 32, 24), skin, { p: hc, s: fs, name: 'skull' });
  // cheeks and jaw: soft volumes that give the face a sculpted, figurine shape
  part(J.head, sphere(headR * 0.8, 24, 16), skin, { p: [0, hc[1] - headR * 0.2, headR * 0.1], s: [fs[0] * 1.04, 0.7, fs[2] * 0.95] });
  if (c.faceType === 'square') part(J.head, roundedBox(headR * 1.55, headR * 0.6, headR * 1.3, headR * 0.28), skin, { p: [0, hc[1] - headR * 0.45, -0.005] });
  if (c.faceType === 'heart') part(J.head, sphere(headR * 0.5), skin, { p: [0, hc[1] - headR * 0.62, headR * 0.32], s: [1, 0.85, 0.9] });
  const onHead = (x, y, z, inset = 0) => { const d = new THREE.Vector3(x, y, z).normalize(); return [d.x * headR * fs[0] * (1 - inset) + hc[0], d.y * headR * fs[1] * (1 - inset) + hc[1], d.z * headR * fs[2] * (1 - inset) + hc[2]]; };
  const faceAlong = (o, x, y, z) => { const n = new THREE.Vector3(x / fs[0], y / fs[1], z / fs[2]).normalize(); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); };
  // ears: small sculpted shells
  for (const sx of [-1, 1]) { part(J.head, sphere(headR * 0.18, 12, 10), skin, { p: onHead(sx, -0.08, 0.0, 0.08), s: [0.5, 1, 0.78] }); part(J.head, sphere(headR * 0.09, 8, 6), M('porcelain', 'blush'), { p: onHead(sx, -0.08, 0.04, 0.0), s: [0.4, 0.9, 0.6], cast: false }); }
  // eyes (animated – kept separate): big glossy enamel ovals with two catch-lights
  const face = { eyes: [], brows: [], mouth: null, mouthOpen: null, blink: 0, expression: 'neutral', look: new THREE.Vector2() };
  const eyeM = M('ink', c.eyeColor), hiM = M('unlit', '#FFFFFF');
  const eyeS = c.eyeSize || 1, eyeX = 0.37 * (c.eyeSpacing || 1);
  for (const sx of [-1, 1]) {
    const eg = group(J.head, { p: onHead(sx * eyeX, -0.02, 0.93, 0.03), name: 'eye' }); eg.userData.keep = true;
    faceAlong(eg, sx * eyeX, -0.02, 0.93);
    const e = part(eg, sphere(headR * 0.235 * eyeS, 18, 14), eyeM, { s: [0.8, 1.15, 0.42], cast: false });
    part(e, sphere(headR * 0.065, 8, 6), hiM, { p: [headR * 0.075, headR * 0.1, headR * 0.18], cast: false });
    part(e, sphere(headR * 0.03, 6, 4), hiM, { p: [-headR * 0.06, -headR * 0.09, headR * 0.17], cast: false });
    eg.userData.base = eg.position.clone();
    face.eyes.push(eg);
    if (c.lashes) part(J.head, capsule(headR * 0.022, headR * 0.12, 2, 6), eyeM, { p: onHead(sx * (eyeX + 0.2), 0.12, 0.86, -0.02), r: [0, 0, sx * -0.9], cast: false });
    const brow = part(J.head, capsule(headR * 0.05, headR * 0.24, 3, 8), hairM, { p: onHead(sx * 0.38, 0.33, 0.88, -0.02), r: [0, 0, Math.PI / 2 + sx * 0.12], cast: false });
    brow.userData.keep = true; brow.userData.base = brow.position.clone(); brow.userData.side = sx; face.brows.push(brow);
    if (c.blush) part(J.head, sphere(headR * 0.15, 12, 8), M('ceramic', 'blush'), { p: onHead(sx * 0.6, -0.3, 0.76, 0.0), s: [1, 0.62, 0.3], cast: false });
    if (c.freckles) for (let k = 0; k < 3; k++) part(J.head, sphere(headR * 0.022, 6, 4), M('ceramic', 'clay'), { p: onHead(sx * (0.45 + k * 0.08), -0.2 - (k % 2) * 0.06, 0.86, -0.01), cast: false });
  }
  // nose: a sculpted button whose shape follows the character's seed
  const noseK = c.nose || ['button', 'round', 'point'][Math.floor(r() * 3)];
  part(J.head, sphere(headR * (noseK === 'round' ? 0.11 : 0.085), 12, 10), skin, { p: onHead(0, -0.16, 1, -0.02), s: noseK === 'point' ? [0.8, 0.9, 1.25] : [1.1, 0.85, 0.85], cast: false });
  // mouth: smile arc + open mouth
  const mg = group(J.head, { p: onHead(0, -0.42, 0.9, 0.0), name: 'mouth' }); mg.userData.keep = true;
  faceAlong(mg, 0, -0.42, 0.9);
  const arc = Math.PI * 0.62;
  face.mouth = part(mg, torus(headR * 0.22, headR * 0.032, 6, 16, arc), M('ceramic', '#7A2E2E'), { r: [0, 0, -Math.PI / 2 - arc / 2], cast: false });
  face.mouthOpen = part(mg, sphere(headR * 0.14, 12, 8), M('ceramic', '#5A1E24'), { s: [1, 0.75, 0.35], cast: false });
  face.mouthOpen.visible = false; face.mouthGroup = mg;

  // --- Hair: sculpted volumes – a cap that sits proud of the skull, a fringe that frames the face, then the style ---
  const hs = fs.map((v) => v * 1.1);
  // a hair cap with real thickness: the outer shell rolls over a rounded lip at the hairline, so it reads as sculpted
  const capTilt = (thLen, tilt = -0.42, sc = fs.map((v) => v * 1.0)) => {
    const R = headR * 1.1, Ri = headR * 0.97, pts = [];
    pts.push([Ri * Math.sin(thLen), Ri * Math.cos(thLen)]);
    for (let i = 1; i <= 3; i++) { const a = (i / 3) * Math.PI; const m = (R + Ri) / 2, w = (R - Ri) / 2; const rr = m - Math.cos(a) * w; const th = thLen + Math.sin(a) * 0.05; pts.push([rr * Math.sin(th), rr * Math.cos(th)]); }
    for (let i = 1; i <= 10; i++) { const th = thLen * (1 - i / 10); pts.push([R * Math.sin(th), R * Math.cos(th)]); }
    return part(J.head, lathe(pts, 32, 'hcap' + R.toFixed(4) + thLen.toFixed(3)), hairM, { p: hc, r: [tilt, 0, 0], s: sc });
  };
  const fringe = (side = 0, h = 1) => { // a soft sculpted fringe across the hairline; side sweeps it left/right
    part(J.head, sphere(headR * 0.6, 18, 12), hairM, { p: [side * headR * 0.25, hc[1] + headR * 0.58 * fs[1], headR * 0.62 * fs[2]], r: [1.0, side * 0.3, -side * 0.45], s: [1.35, 0.5 * h, 0.62] });
    part(J.head, sphere(headR * 0.34, 14, 10), hairM, { p: [side * headR * 0.62 + (side ? 0 : headR * 0.45), hc[1] + headR * 0.5 * fs[1], headR * 0.6 * fs[2]], r: [1.1, 0, -0.6 * (side || 1)], s: [1, 0.55 * h, 0.6] });
  };
  const H = c.hairStyle;
  if (H !== 'bald') {
    if (H === 'crop') { capTilt(Math.PI * 0.45); fringe(0, 0.8); }
    if (H === 'swept') {
      capTilt(Math.PI * 0.45);
      part(J.head, sphere(headR * 0.78, 20, 14), hairM, { p: [headR * 0.18, hc[1] + headR * 0.68, headR * 0.3], r: [0.5, 0.25, -0.45], s: [1.3, 0.48, 0.9] });
      part(J.head, sphere(headR * 0.4, 14, 10), hairM, { p: [headR * 0.62, hc[1] + headR * 0.82, headR * 0.42], r: [0.3, 0, -0.9], s: [1, 0.55, 0.8] });
    }
    if (H === 'tuft') { capTilt(Math.PI * 0.44); fringe(0.3, 0.8); part(J.head, torus(headR * 0.22, headR * 0.09, 8, 16, Math.PI * 1.4), hairM, { p: [0, hc[1] + headR * 1.08, headR * 0.15], r: [0, Math.PI / 2, 0.4] }); }
    if (H === 'bob' || H === 'long') {
      capTilt(Math.PI * 0.42, -0.25);
      const th = H === 'long' ? 0.8 : 0.64;
      part(J.head, dome(headR, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7, 0, Math.PI * th, 28, 14), dsHair, { p: hc, s: hs.map((v, i) => (i === 1 ? v * 1.02 : v * 1.06)) });
      // blunt fringe
      part(J.head, dome(headR, Math.PI / 2 - 1.05, 2.1, Math.PI * 0.16, Math.PI * 0.17, 20, 4), dsHair, { p: hc, s: hs.map((v) => v * 1.04) });
      if (H === 'long') part(J.head, sphere(headR * 0.95, 20, 14), hairM, { p: [0, hc[1] - headR * 0.72, -headR * 0.55], s: [1.5, 1.6, 0.5] });
    }
    if (H === 'bun') { capTilt(Math.PI * 0.46); fringe(-0.25, 0.7); part(J.head, sphere(headR * 0.44, 18, 14), hairM, { p: [0, hc[1] + headR * 0.9, -headR * 0.5] }); part(J.head, torus(headR * 0.3, headR * 0.06, 6, 16), M('ceramic', c.accentColor), { p: [0, hc[1] + headR * 0.72, -headR * 0.42], r: [Math.PI / 2 - 0.6, 0, 0] }); }
    if (H === 'curly') { // a full cloud of sculpted curls, kept clear of the face
      capTilt(Math.PI * 0.47, -0.3, fs.map((v) => v * 0.97));
      const n = 26;
      for (let i = 0; i < n; i++) {
        const y = 1 - (i + 0.5) / n * 1.15, rad = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399963;
        const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
        if (y < -0.12 || (z > 0.45 && y < 0.62)) continue;
        const s = 0.3 + ((i * 7) % 5) * 0.025;
        part(J.head, sphere(headR * s, 12, 10), hairM, { p: [x * headR * 1.1 * fs[0], hc[1] + y * headR * 1.08 * fs[1] + headR * 0.06, z * headR * 1.06 * fs[2] - headR * 0.06] });
      }
      for (let k = 0; k < 9; k++) { const a = -1.25 + k * (2.5 / 8), yy = 0.5 + Math.cos(a * 1.3) * 0.12; part(J.head, sphere(headR * (0.21 + (k % 2) * 0.04), 10, 8), hairM, { p: [Math.sin(a) * headR * 1.0 * fs[0], hc[1] + yy * headR * fs[1], Math.cos(a) * headR * 0.9 * fs[2]] }); }
    }
    if (H === 'spiky') { capTilt(Math.PI * 0.45); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.3, rr = i < 6 ? 0.45 : 0.15; part(J.head, cone(headR * 0.24, headR * 0.6, 10), hairM, { p: [Math.cos(a) * headR * rr, hc[1] + headR * 0.95, Math.sin(a) * headR * rr - headR * 0.05], r: [Math.sin(a) * 0.65, 0, -Math.cos(a) * 0.65] }); } }
    if (H === 'ponytail') {
      capTilt(Math.PI * 0.46); fringe(0.35, 0.85);
      // side-swept lock over one temple
      part(J.head, sphere(headR * 0.38, 14, 10), hairM, { p: [headR * 0.78, hc[1] + headR * 0.28, headR * 0.38], s: [0.5, 1.1, 0.6], r: [0.2, 0, 0.15] });
      const pt = group(J.head, { p: [0, hc[1] + headR * 0.62, -headR * 0.92], name: 'ponytail' }); pt.userData.keep = true;
      part(pt, torus(headR * 0.15, headR * 0.06, 8, 16), M('ceramic', c.accentColor), { r: [0.5, 0, 0] });
      // a tapered, swinging tail with a soft S-curve
      part(pt, lathe([[0.001, -headR * 1.45], [headR * 0.1, -headR * 1.35], [headR * 0.24, -headR * 1.0], [headR * 0.27, -headR * 0.55], [headR * 0.2, -headR * 0.1], [headR * 0.14, 0.0], [0.001, headR * 0.05]], 16, 'pony' + headR.toFixed(3)), hairM, { p: [0, 0, -headR * 0.12], r: [0.42, 0, 0] });
      face.ponytail = pt;
    }
  }
  // --- Facial hair: sculpted, never stranded. beard: 'short' | 'full' | 'goatee'; mustache: 'walrus' | 'curled' | 'thin'
  const fhM = M('ceramic', c.beardColor || c.hairColor);
  if (c.beard === 'short' || c.beard === 'full') { // a soft roll along the jaw from ear to ear, fuller at the chin
    const full = c.beard === 'full';
    part(J.head, torus(headR * 0.86, headR * (full ? 0.2 : 0.13), 10, 28, Math.PI), fhM, { p: [0, hc[1] - headR * 0.3, headR * 0.02], r: [Math.PI / 2 + 0.55, 0, 0], s: [fs[0] * 1.0, fs[2] * 0.98, fs[1]] });
    part(J.head, sphere(headR * (full ? 0.34 : 0.22), 14, 10), fhM, { p: [0, hc[1] - headR * 0.8 * fs[1], headR * 0.62 * fs[2]], s: [1.3, full ? 1.0 : 0.7, 0.8] });
  }
  if (c.beard === 'goatee') part(J.head, sphere(headR * 0.13, 12, 10), fhM, { p: onHead(0, -0.68, 0.72, 0.02), s: [1, 1.25, 0.55] });
  if (c.mustache) {
    for (const sx of [-1, 1]) {
      if (c.mustache === 'walrus') part(J.head, sphere(headR * 0.17, 12, 10), fhM, { p: onHead(sx * 0.13, -0.28, 0.95, -0.06), s: [1.35, 0.62, 0.6], r: [0, 0, sx * 0.35], cast: false });
      if (c.mustache === 'curled') { part(J.head, capsule(headR * 0.05, headR * 0.16, 3, 8), fhM, { p: onHead(sx * 0.12, -0.29, 0.96, -0.05), r: [0, 0, sx * 1.25], cast: false }); part(J.head, torus(headR * 0.06, headR * 0.025, 6, 10, Math.PI * 1.3), fhM, { p: onHead(sx * 0.27, -0.24, 0.92, -0.04), r: [0, sx * 0.4, sx > 0 ? 2.2 : 0.9], cast: false }); }
      if (c.mustache === 'thin') part(J.head, capsule(headR * 0.03, headR * 0.15, 3, 6), fhM, { p: onHead(sx * 0.11, -0.29, 0.97, -0.04), r: [0, 0, sx * 1.35], cast: false });
    }
  }
  if (c.hat) buildHat(J.head, c, hc, headR, fs);

  // --- Arms: sleeves taper from a rounded shoulder to the elbow; brass rings mark the joints ---------------
  const shoulderX = chestR * 0.96 + limbR * 0.78;
  const ringM = jointM;
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const sh = J['sh' + side] = group(J.chest, { p: [sx * shoulderX, chestTop * 0.8, 0], name: 'shoulder' + side });
    part(sh, sphere(limbR * 1.08, 16, 12), mat(O.uArm, c), { p: [sx * -limbR * 0.3, limbR * 0.02, 0], s: [1.2, 0.85, 1.0] }); // rounded shoulder that meets the chest
    part(sh, limbGeo(limbR * 1.08, limbR * 0.86, uArm, limbR * 0.05), mat(O.uArm, c));
    const el = J['el' + side] = group(sh, { p: [0, -uArm, 0], name: 'elbow' + side });
    part(el, sphere(limbR * 0.8, 12, 8), M('darkMetal'));
    part(el, torus(limbR * 0.84, limbR * 0.16, 6, 18), ringM, { r: [Math.PI / 2, 0, 0], cast: false });
    part(el, limbGeo(limbR * 0.9, limbR * 0.72, fArm - 0.02, limbR * 0.08, 0.3), mat(O.fArm, c));
    part(el, lathe([[limbR * 0.82, -0.045], [limbR * 1.08, -0.01], [limbR * 0.98, 0.012]], 16, 'cuff2' + limbR.toFixed(3)), mat(O.cuff, c, 'ceramic'), { p: [0, -fArm + 0.03, 0] });
    const wr = J['wr' + side] = group(el, { p: [0, -fArm, 0], name: 'wrist' + side });
    const gM = mat(O.glove, c, 'ceramic');
    // mitten hand: palm, a hint of knuckles and a separate thumb
    part(wr, sphere(limbR * 1.22, 16, 12), gM, { p: [0, -limbR * 1.15, 0], s: [0.85, 1.12, 0.6] });
    part(wr, sphere(limbR * 0.75, 12, 8), gM, { p: [0, -limbR * 2.0, limbR * 0.1], s: [1.05, 0.8, 0.7] });
    part(wr, capsule(limbR * 0.36, limbR * 0.62, 3, 8), gM, { p: [sx * -limbR * 0.15, -limbR * 0.8, limbR * 0.6], r: [0.6, 0, sx * 0.3] }); // thumb
    const sock = group(wr, { p: [0, -limbR * 1.3, limbR * 0.1], name: 'grip' + side }); sock.userData.keep = true;
    J['grip' + side] = sock;
  }
  // --- Legs: full thighs, a calf curve, trouser cuffs breaking over chunky boots ------------------------------
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const hp = J['hip' + side] = group(J.hips, { p: [sx * hipW / 2, -0.07, 0], name: 'hip' + side });
    part(hp, limbGeo(limbR * 1.32, limbR * 1.0, thigh, limbR * 0.06, 0.3), mat(O.thigh, c, 'ceramic'));
    const kn = J['kn' + side] = group(hp, { p: [0, -thigh, 0], name: 'knee' + side });
    part(kn, sphere(limbR * 0.95, 12, 8), M('darkMetal'));
    part(kn, torus(limbR * 0.98, limbR * 0.15, 6, 18), ringM, { r: [Math.PI / 2, 0, 0], cast: false });
    part(kn, limbGeo(limbR * 1.04, limbR * 0.86, shin - ankleH * 0.2, limbR * 0.16, 0.32), mat(O.shin, c, 'ceramic'));
    if (O.shin !== 'k') part(kn, lathe([[limbR * 0.98, -0.05], [limbR * 1.18, -0.005], [limbR * 1.04, 0.015]], 16, 'tcuff' + limbR.toFixed(3)), mat(O.shin, c, 'ceramic'), { p: [0, -shin + ankleH * 0.35, 0] });
    const an = J['an' + side] = group(kn, { p: [0, -shin, 0], name: 'ankle' + side });
    const bootM = M('ceramic', O.boot), soleM = M('porcelain', O.boot === 'white' || O.boot === 'cream' ? 'clay' : 'cream');
    part(an, lathe([[limbR * 1.16, -ankleH * 0.85], [limbR * 1.12, -ankleH * 0.2], [limbR * 1.0, ankleH * 0.35], [limbR * 0.9, ankleH * 0.4]], 16, 'bootshaft' + limbR.toFixed(3) + ankleH), bootM);
    part(an, roundedBox(limbR * 2.25, ankleH * 0.9, limbR * 3.2, limbR * 0.7), bootM, { p: [0, -ankleH * 0.55, limbR * 0.55] });
    // the shoe bends at the ball of the foot: the rounded toe cap and the front of the sole hang on their own joint
    const te = J['toe' + side] = group(an, { p: [0, -ankleH, limbR * 2.0], name: 'toe' + side });
    part(te, sphere(limbR * 1.2, 14, 10), bootM, { p: [0, ankleH * 0.4, 0], s: [0.98, 0.62, 1.05], cast: false });
    part(an, roundedBox(limbR * 2.4, 0.03, limbR * 3.5, 0.012), soleM, { p: [0, 0.015 - ankleH, limbR * 0.4] });
    part(te, roundedBox(limbR * 2.36, 0.028, limbR * 1.32, 0.012), soleM, { p: [0, 0.015, limbR * 0.49], cast: false });
    part(an, roundedBox(limbR * 0.6, 0.012, limbR * 0.9, 0.005), M('ceramic', 'cream'), { p: [0, -ankleH * 0.14, limbR * 1.2], r: [-0.5, 0, 0], cast: false }); // laces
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
    if (acc === 'sash') part(J.chest, torus(1, 0.13, 8, 36), M('ceramic', c.sashColor || c.accentColor), { p: [0, chestTop * 0.5, 0.0], r: [Math.PI / 2, 0.0, 0.62], s: [chestR * 1.14, chestR * 0.86, 0.6] });
    if (acc === 'apron') {
      const am = M('ceramic', c.apronColor || 'cream');
      part(J.chest, roundedBox(chestR * 1.1, chestTop * 0.62, 0.025, 0.012, 2), am, { p: [0, chestTop * 0.42, chestR * 0.74 + 0.005] });
      part(J.spine, lathe([[1.12, -0.2], [1.06, -0.05], [1.0, torsoL * 0.4]], 18, 'apron' + torsoL), Object.assign(M('ceramic', c.apronColor || 'cream', 'apr'), { side: THREE.DoubleSide }), { s: [bellyR, 1, bellyR * 0.82], r: [0, 0, 0] });
      part(J.chest, torus(0.03, 0.008, 6, 10), M('brass'), { p: [0, chestTop * 0.72, chestR * 0.77], cast: false });
    }
    if (acc === 'goggles') {
      part(J.head, torus(headR, headR * 0.05, 8, 32), M('ceramic', 'charcoal'), { p: [0, hc[1] + headR * 0.5, -headR * 0.02], r: [Math.PI / 2 - 0.3, 0, 0], s: [fs[0] * 1.1, fs[2] * 1.12, 1] });
      for (const sx of [-1, 1]) { const gp = onHead(sx * 0.32, 0.62, 0.72, -0.12); part(J.head, cyl(headR * 0.24, headR * 0.26, headR * 0.16, 16), M('brass'), { p: gp, r: [Math.PI / 2 - 0.75, 0, 0] }); part(J.head, sphere(headR * 0.2, 12, 8), M('glass', 'sky'), { p: onHead(sx * 0.32, 0.64, 0.76, -0.2), s: [1, 1, 0.4], r: [-0.75, 0, 0], cast: false }); }
    }
    if (acc === 'bowtie') for (const sx of [-1, 1]) part(J.chest, cone(0.035, 0.06, 10), M('ceramic', c.accentColor), { p: [sx * 0.03, chestTop * 0.96, chestR * 0.72], r: [0, 0, sx * Math.PI / 2] });
    if (acc === 'earrings') for (const sx of [-1, 1]) part(J.head, sphere(headR * 0.06, 8, 6), M('brass'), { p: onHead(sx, -0.32, 0.05, -0.02), cast: false });
    if (acc === 'monocle') { part(J.head, torus(headR * 0.25, headR * 0.035, 6, 18), M('brass'), { p: onHead(0.37, -0.02, 0.98, -0.08), cast: false }); part(J.head, sphere(headR * 0.22, 10, 8), M('glass', 'white'), { p: onHead(0.37, -0.02, 0.98, -0.07), s: [1, 1, 0.2], cast: false }); }
    if (acc === 'flower') { const fp = c.hat ? [headR * 0.95, hc[1] + headR * 0.72, headR * 0.35] : onHead(0.75, 0.55, 0.35, -0.1); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; part(J.head, sphere(headR * 0.1, 8, 6), M('ceramic', c.flowerColor || 'butter'), { p: [fp[0], fp[1] + Math.sin(a) * headR * 0.1, fp[2] + Math.cos(a) * headR * 0.1], cast: false }); } part(J.head, sphere(headR * 0.07, 8, 6), M('ceramic', 'rust'), { p: [fp[0] + headR * 0.04, fp[1], fp[2]], cast: false }); }
    if (acc === 'binoculars') { for (const sx of [-1, 1]) part(J.chest, cyl(0.026, 0.03, 0.09, 12), M('darkMetal'), { p: [sx * 0.032, chestTop * 0.42, chestR * 0.8 + 0.03], r: [Math.PI / 2, 0, 0] }); part(J.chest, torus(0.105, 0.006, 4, 24), M('ceramic', 'rust'), { p: [0, chestTop * 0.72, 0.02], r: [Math.PI / 2 + 0.6, 0, 0], s: [1.3, 1, 1] }); }
    if (acc === 'headband') part(J.head, torus(headR * 1.01, headR * 0.075, 8, 32), M('ceramic', c.bandColor || 'white'), { p: [0, hc[1] + headR * 0.45, 0.0], r: [Math.PI / 2 + 0.18, 0, 0], s: [fs[0] * 1.05, fs[2] * 1.06, 1] });
    if (acc === 'messenger') { part(J.chest, torus(1, 0.1, 6, 36), M('ceramic', c.bagColor || 'rust'), { p: [0, chestTop * 0.48, 0], r: [Math.PI / 2, 0, -0.62], s: [chestR * 1.14, chestR * 0.86, 0.5] }); part(J.hips, roundedBox(0.2, 0.15, 0.08, 0.035), M('ceramic', c.bagColor || 'rust'), { p: [pelvisW * 1.15, 0.03, 0.02] }); part(J.hips, roundedBox(0.2, 0.06, 0.084, 0.02), M('ceramic', c.accentColor), { p: [pelvisW * 1.15, 0.08, 0.02] }); }
    if (acc === 'mapcase') { const mc = group(J.chest, { p: [0, chestTop * 0.48, -chestR * 0.8 - 0.05], r: [0, 0, 0.7] }); part(mc, cyl(0.045, 0.045, 0.5, 14), M('ceramic', c.accentColor), {}); for (const y of [-0.25, 0.25]) part(mc, cyl(0.05, 0.05, 0.04, 14), M('brass'), { p: [0, y, 0] }); }
    if (acc === 'vest') for (const sx of [-1, 1]) for (const y of [0.3, 0.6]) part(J.chest, roundedBox(chestR * 0.36, chestTop * 0.2, 0.03, 0.012, 2), M('ceramic', c.vestColor || c.secondaryColor), { p: [sx * chestR * 0.45, chestTop * y, chestR * 0.72], r: [-0.06, sx * 0.3, 0] });
    if (acc === 'bandana') { part(J.chest, cone(0.07, 0.1, 3), M('ceramic', c.bandanaColor || c.accentColor), { p: [0, chestTop * 0.88, chestR * 0.72], r: [Math.PI, 0, 0], s: [1.3, 1, 0.4] }); }
    if (acc === 'pendant') part(J.chest, sphere(0.03, 10, 8), M('glowGlass', 'glow'), { p: [0, chestTop * 0.72, chestR * 0.78] });
    // ---- round 45: the small things each resident carries for their trade. Low-step shapes; all of it merges into
    // the joint it hangs from, so it adds triangles (a few hundred each) but no draw calls. ----
    const cz = chestR * 0.76, hipS = pelvisW * 1.02;
    if (acc === 'pocketwatch') { // a chain looped across the waistcoat and the watch it ends in
      part(J.chest, torus(chestR * 0.5, 0.006, 4, 12, Math.PI), M('brass'), { p: [0, chestTop * 0.3, cz + 0.012], r: [0, 0, Math.PI], s: [1, 0.45, 1], cast: false });
      part(J.chest, cyl(0.028, 0.028, 0.012, 10), M('brass'), { p: [-chestR * 0.5, chestTop * 0.24, cz + 0.014], r: [Math.PI / 2, 0, 0] }); part(J.chest, cyl(0.02, 0.02, 0.014, 10), M('porcelain', 'white'), { p: [-chestR * 0.5, chestTop * 0.24, cz + 0.016], r: [Math.PI / 2, 0, 0], cast: false });
    }
    if (acc === 'rosette') { const rp = [chestR * 0.5, chestTop * 0.72, cz - 0.005]; part(J.chest, cyl(0.04, 0.04, 0.012, 8), M('ceramic', c.accentColor), { p: rp, r: [Math.PI / 2, 0, 0] }); part(J.chest, sphere(0.018, 6, 4), M('brass'), { p: [rp[0], rp[1], rp[2] + 0.01] }); for (const sx of [-1, 1]) part(J.chest, roundedBox(0.022, 0.07, 0.008, 0.003, 1), M('ceramic', c.accentColor), { p: [rp[0] + sx * 0.015, rp[1] - 0.06, rp[2]], r: [0, 0, sx * 0.25] }); }
    if (acc === 'brooch') { part(J.chest, sphere(0.022, 8, 6), M('glowGlass', c.broochColor || 'glow'), { p: [-chestR * 0.42, chestTop * 0.8, cz], s: [1, 1.2, 0.5] }); part(J.chest, torus(0.024, 0.006, 4, 10), M('brass'), { p: [-chestR * 0.42, chestTop * 0.8, cz], s: [1, 1.2, 1], cast: false }); }
    if (acc === 'rag') { part(J.hips, roundedBox(0.07, 0.17, 0.02, 0.008, 1), M('ceramic', c.ragColor || 'terracotta'), { p: [-hipS * 0.7, -0.07, -pelvisW * 0.75], r: [0.12, 0, 0.12] }); part(J.hips, roundedBox(0.05, 0.1, 0.02, 0.008, 1), M('ceramic', c.ragColor || 'terracotta'), { p: [-hipS * 0.5, -0.1, -pelvisW * 0.78], r: [0.1, 0, -0.2] }); }
    if (acc === 'spanner') { const sp = group(J.hips, { p: [hipS, -0.05, 0.06], r: [0.1, 0, -0.1] }); part(sp, roundedBox(0.018, 0.2, 0.012, 0.004, 1), M('darkMetal')); part(sp, torus(0.022, 0.008, 4, 8, 4.6), M('darkMetal'), { p: [0, 0.115, 0], r: [0, Math.PI / 2, -0.8] }); }
    if (acc === 'pencil') { const pp = onHead(0.98, 0.18, 0.12, -0.06); part(J.head, cyl(0.008, 0.008, 0.13, 5), M('ceramic', 'mustard'), { p: pp, r: [Math.PI / 2 - 0.25, 0, 0], cast: false }); part(J.head, cone(0.008, 0.022, 5), M('ceramic', 'bone'), { p: [pp[0], pp[1] + 0.018, pp[2] + 0.072], r: [Math.PI / 2 - 0.25, 0, 0], cast: false }); }
    if (acc === 'teatowel') { part(J.chest, roundedBox(0.1, 0.035, chestR * 1.5, 0.012, 1), M('ceramic', c.towelColor || 'cream'), { p: [-chestR * 0.55, chestTop * 1.0, 0] }); for (const sz of [-1, 1]) part(J.chest, roundedBox(0.1, 0.2, 0.02, 0.008, 1), M('ceramic', c.towelColor || 'cream'), { p: [-chestR * 0.55, chestTop * 0.82, sz * chestR * 0.74] }); part(J.chest, roundedBox(0.102, 0.03, 0.022, 0.006, 1), M('ceramic', c.accentColor), { p: [-chestR * 0.55, chestTop * 0.76, chestR * 0.74] }); }
    if (acc === 'bookstrap') { const bk = group(J.hips, { p: [hipS + 0.02, -0.06, 0.0] }); part(bk, roundedBox(0.06, 0.16, 0.12, 0.012, 1), M('ceramic', c.bookColor || 'rust')); part(bk, roundedBox(0.045, 0.14, 0.124, 0.004, 1), M('porcelain', 'cream'), { p: [0.004, 0, 0] }); part(bk, roundedBox(0.066, 0.02, 0.126, 0.004, 1), M('brass')); }
    if (acc === 'badge') { part(J.chest, cyl(0.032, 0.032, 0.012, 6), M('brass'), { p: [-chestR * 0.45, chestTop * 0.72, cz], r: [Math.PI / 2, 0, 0] }); part(J.chest, sphere(0.014, 6, 4), M('ceramic', c.accentColor), { p: [-chestR * 0.45, chestTop * 0.72, cz + 0.008], cast: false }); }
    if (acc === 'whistle') { part(J.chest, torus(0.1, 0.005, 4, 16), M('ceramic', 'cream'), { p: [0, chestTop * 0.78, 0.03], r: [Math.PI / 2 + 0.7, 0, 0], s: [1.1, 1, 1], cast: false }); part(J.chest, cyl(0.012, 0.012, 0.05, 6), M('brass'), { p: [0, chestTop * 0.48, cz + 0.02], r: [0, 0, Math.PI / 2] }); }
    if (acc === 'feather' && c.hat) { part(J.head, cone(0.022, 0.2, 5), M('ceramic', c.featherColor || 'coral'), { p: [headR * 0.88, hc[1] + headR * 1.02, -headR * 0.1], r: [-0.35, 0, -0.3], s: [1, 1, 0.3] }); }
    if (acc === 'mitt') { const mt = group(J.hips, { p: [-hipS - 0.01, -0.07, 0.03], r: [0, 0, 0.1] }); part(mt, sphere(0.055, 8, 6), M('ceramic', c.mittColor || 'terracotta'), { s: [0.55, 1.35, 1] }); part(mt, sphere(0.025, 6, 4), M('ceramic', c.mittColor || 'terracotta'), { p: [0, -0.01, 0.055], s: [0.55, 1.4, 1] }); part(mt, roundedBox(0.04, 0.03, 0.09, 0.008, 1), M('ceramic', 'cream'), { p: [0, 0.07, 0] }); }
    if (acc === 'rollingpin') { part(J.spine, cyl(0.02, 0.02, 0.2, 8), M('wood', 'honey'), { p: [bellyR * 0.45, torsoL * 0.2, bellyR * 0.9], r: [0, 0, 0.25] }); part(J.spine, cyl(0.009, 0.009, 0.28, 5), M('wood', 'clay'), { p: [bellyR * 0.45, torsoL * 0.2, bellyR * 0.9], r: [0, 0, 0.25] }); }
    if (acc === 'keyring') { const kr = group(J.hips, { p: [hipS, 0.0, 0.07] }); part(kr, torus(0.03, 0.005, 4, 10), M('brass'), { r: [0, Math.PI / 2, 0], cast: false }); for (let k = 0; k < 3; k++) part(kr, roundedBox(0.008, 0.07, 0.014, 0.003, 1), M('brass'), { p: [0.004, -0.06, (k - 1) * 0.018], r: [(k - 1) * 0.3, 0, 0], cast: false }); }
    if (acc === 'gadget') { const gd = group(J.hips, { p: [-hipS, 0.0, 0.05] }); part(gd, roundedBox(0.07, 0.09, 0.05, 0.012, 1), M('enamel', c.accentColor)); part(gd, cyl(0.004, 0.004, 0.12, 4), M('brass'), { p: [0, 0.1, 0], cast: false }); part(gd, sphere(0.012, 6, 4), M('glowGlass', 'glow'), { p: [0, 0.165, 0], cast: false }); part(gd, sphere(0.012, 6, 4), M('ceramic', 'coral'), { p: [-0.036, 0.015, 0.012], cast: false }); }
    if (acc === 'creel') { const cr = group(J.hips, { p: [-hipS - 0.03, -0.02, 0.0] }); part(cr, roundedBox(0.1, 0.13, 0.19, 0.03, 1), M('wood', 'honey')); part(cr, roundedBox(0.11, 0.03, 0.2, 0.01, 1), M('wood', 'rust'), { p: [0, 0.07, 0] }); part(cr, sphere(0.014, 6, 4), M('brass'), { p: [-0.055, 0.03, 0] });
      part(J.chest, torus(1, 0.05, 4, 24), M('ceramic', 'rust'), { p: [0, chestTop * 0.48, 0], r: [Math.PI / 2, 0, 0.62], s: [chestR * 1.13, chestR * 0.85, 0.45] }); }
    if (acc === 'lures' && c.hat) for (let k = 0; k < 3; k++) { const a = -0.6 + k * 0.6; part(J.head, sphere(0.016, 6, 4), M('ceramic', ['coral', 'mustard', 'white'][k]), { p: [Math.sin(a) * headR * 1.02, hc[1] + headR * 0.62, Math.cos(a) * headR * 0.98], s: [1, 1.7, 1], cast: false }); }
    if (acc === 'number') { for (const sz of [1, -1]) { part(J.chest, cyl(0.075, 0.075, 0.012, 12), M('porcelain', 'white'), { p: [0, chestTop * 0.45, sz * (cz + 0.004)], r: [Math.PI / 2, 0, 0], cast: false }); part(J.chest, roundedBox(0.022, 0.085, 0.01, 0.004, 1), M('darkMetal'), { p: [0.008, chestTop * 0.45, sz * (cz + 0.012)], cast: false }); part(J.chest, roundedBox(0.03, 0.02, 0.01, 0.004, 1), M('darkMetal'), { p: [-0.01, chestTop * 0.45 + 0.03, sz * (cz + 0.012)], r: [0, 0, sz * 0.5], cast: false }); } }
    if (acc === 'shawl') { part(J.chest, torus(1, 0.2, 5, 20), M('ceramic', c.shawlColor || c.accentColor), { p: [0, chestTop * 0.86, -0.01], r: [Math.PI / 2 - 0.12, 0, 0], s: [shoulderX * 0.95, chestR * 0.92, 0.5] }); part(J.chest, cone(0.07, 0.13, 4), M('ceramic', c.shawlColor || c.accentColor), { p: [0, chestTop * 0.62, cz + 0.01], r: [Math.PI, 0, 0], s: [1.2, 1, 0.3] }); }
    if (acc === 'pouch') { const po = group(J.hips, { p: [hipS, -0.03, 0.05] }); part(po, sphere(0.06, 8, 6), M('ceramic', c.pouchColor || 'sand'), { s: [0.7, 1, 0.9] }); part(po, torus(0.03, 0.008, 4, 8), M('wood', 'rust'), { p: [0, 0.05, 0], r: [Math.PI / 2, 0, 0], cast: false }); part(po, sphere(0.02, 6, 4), M('vegetation', 'fern'), { p: [0, 0.07, 0], cast: false }); }
    if (acc === 'trowel') { const tw = group(J.hips, { p: [-hipS, -0.05, 0.05], r: [0, 0, 0.12] }); part(tw, cyl(0.014, 0.012, 0.09, 6), M('wood', 'clay'), { p: [0, 0.05, 0] }); part(tw, cone(0.035, 0.13, 4), M('darkMetal'), { p: [0, -0.06, 0], r: [Math.PI, 0, 0], s: [0.35, 1, 1] }); }
    if (acc === 'patches') { part(J.chest, roundedBox(0.07, 0.07, 0.012, 0.005, 1), M('ceramic', c.patchColor || c.accentColor), { p: [chestR * 0.42, chestTop * 0.28, cz - 0.008], r: [0, 0.25, 0.2] }); part(J.spine, roundedBox(0.06, 0.06, 0.012, 0.005, 1), M('ceramic', c.patchColor || c.accentColor), { p: [-bellyR * 0.5, torsoL * 0.1, bellyR * 0.72], r: [0, -0.4, -0.15] }); }
  }

  // Merge per joint for performance (animated face parts stay separate).
  for (const k of Object.keys(J)) if (!k.startsWith('grip')) mergeJoint(J[k]);
  // tiny pieces (eyes, brows, buttons) cast shadows nobody can see: skip them in the shadow pass
  root.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow !== false; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const sc = Math.max(o.scale.x, o.scale.y, o.scale.z); if (o.geometry.boundingSphere.radius * sc < 0.045) o.castShadow = false; } });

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
  } else if (c.hat === 'tophat') {
    part(hg, cyl(headR * 1.45, headR * 1.45, 0.025, 28), hatM);
    part(hg, lathe([[0.001, 0], [headR * 0.92, 0], [headR * 0.86, headR * 0.7], [headR * 0.95, headR * 1.25], [0.001, headR * 1.25]], 24, 'tophat' + headR.toFixed(3)), hatM);
    part(hg, cyl(headR * 0.9, headR * 0.89, 0.07, 24, true), M('ceramic', c.hatBand || c.accentColor), { p: [0, 0.05, 0] });
  } else if (c.hat === 'bucket') {
    part(hg, lathe([[headR * 1.55, -headR * 0.2], [headR * 1.15, 0.0], [headR * 1.0, headR * 0.35], [headR * 0.82, headR * 0.58], [0.001, headR * 0.62]], 24, 'bucket' + headR.toFixed(3)), Object.assign(M('ceramic', c.hatColor || c.accentColor, 'dsh'), { side: THREE.DoubleSide }));
    for (let k = 0; k < 4; k++) part(hg, sphere(headR * 0.06, 8, 6), M('brass'), { p: [Math.cos(k * 1.57 + 0.6) * headR * 0.98, headR * 0.3, Math.sin(k * 1.57 + 0.6) * headR * 0.98], cast: false });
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
