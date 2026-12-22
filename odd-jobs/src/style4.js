// ===== style4.js: Will's art style. Chunky voxel chibi cast (big blocky heads, dark pixel eyes with a shine,
// rosy cheeks, toothy grins, fist hands) matched to the Pocket Lantern card portraits; portraits in dialogue. =====
const EYE = 0x1c1a2c, CHEEK = 0xf08c88, TEETH = 0xfafafa, MOUTH = 0x5a2020, FRAME = 0x18181c;
makeRig = function (look) {
  const s = look.s || 1, root = new THREE.Group(), off = new THREE.Group(); off.position.y = -0.3; root.add(off);
  const hips = new THREE.Group(); off.add(hips); hips.position.y = 1.0;
  const skin = look.skin || 0xf0c8a4, hc = look.hc ?? 0x5a3a22, W = look.wide ? 1.25 : 1;
  const torso = new THREE.Group(); hips.add(torso);
  box(1.0 * W, 0.85, 0.62, look.top, 0, 0.45, 0, torso);
  if (look.dress) box(1.08 * W, 0.4, 0.7, look.top, 0, 0.1, 0, torso);
  if (look.vest) box(1.04 * W, 0.62, 0.66, look.vest, 0, 0.55, 0, torso);
  if (look.bib) { box(0.62, 0.48, 0.05, look.bib, 0, 0.5, 0.33, torso); box(0.1, 0.3, 0.05, look.bib, -0.26, 0.82, 0.33, torso); box(0.1, 0.3, 0.05, look.bib, 0.26, 0.82, 0.33, torso); box(0.08, 0.08, 0.06, 0xf0d040, -0.24, 0.68, 0.36, torso); box(0.08, 0.08, 0.06, 0xf0d040, 0.24, 0.68, 0.36, torso); }
  if (look.tie) box(0.13, 0.5, 0.04, look.tie, 0, 0.55, 0.33, torso);
  if (look.belt) box(1.04 * W, 0.12, 0.66, look.belt, 0, 0.08, 0, torso);
  const head = new THREE.Group(); head.position.y = 0.9; torso.add(head);
  box(1.2, 1.1, 1.05, skin, 0, 0.55, 0, head);
  const fz = 0.53, hasBeard = !!look.beard;
  if (!look.noEyes) {
    if (look.glasses) [-0.25, 0.25].forEach(x => { box(0.34, 0.36, 0.03, FRAME, x, 0.6, fz + 0.005, head); box(0.26, 0.28, 0.03, 0xfff6ee, x, 0.6, fz + 0.015, head); });
    if (look.glasses) box(0.18, 0.05, 0.03, FRAME, 0, 0.66, fz + 0.01, head);
    [-0.25, 0.25].forEach(x => { box(0.17, 0.26, 0.03, look.eyeCol || EYE, x, 0.6, fz + 0.03, head, look.eyeCol ? { emissive: look.eyeCol, emissiveIntensity: 0.6 } : undefined); box(0.06, 0.07, 0.02, 0xffffff, x - 0.04, 0.68, fz + 0.045, head); });
    if (!look.glasses && look.hair !== 'bald') [-0.25, 0.25].forEach(x => box(0.22, 0.05, 0.03, look.brow ?? hc, x, 0.82, fz + 0.02, head));
  }
  if (look.shades) box(0.92, 0.24, 0.06, look.shades === true ? 0x141414 : look.shades, 0, 0.62, fz + 0.04, head);
  box(0.14, 0.1, 0.06, (skin & 0xfefefe) - 0x101010, 0, 0.47, fz + 0.03, head); // nose
  if (!hasBeard || look.beard === 'short' || look.beard === 'mustache') [-0.42, 0.42].forEach(x => box(0.16, 0.08, 0.02, CHEEK, x, 0.42, fz + 0.01, head));
  if (look.beard === 'full') { box(1.24, 0.62, 0.32, hc, 0, 0.22, 0.42, head); box(0.6, 0.14, 0.12, hc, 0, 0.42, 0.6, head); }
  if (look.beard === 'short') { box(1.22, 0.32, 0.12, look.bc ?? hc, 0, 0.14, 0.49, head); box(0.5, 0.1, 0.06, look.bc ?? hc, 0, 0.4, 0.56, head); }
  if (look.beard === 'mustache') box(0.56, 0.12, 0.08, look.bc ?? hc, 0, 0.4, 0.56, head);
  const mz = hasBeard && look.beard === 'full' ? 0.6 : fz + 0.02;
  if (look.mouth !== 'none') { box(0.36, 0.15, 0.03, MOUTH, 0, 0.29, mz, head); box(0.3, 0.07, 0.03, TEETH, 0, 0.32, mz + 0.01, head); }
  const H = look.hair || 'short';
  if (H === 'short' || H === 'long' || H === 'curly' || H === 'bow') { box(1.28, 0.3, 1.12, hc, 0, 1.18, 0, head); box(1.28, 0.75, 0.26, hc, 0, 0.78, -0.46, head); box(0.12, 0.5, 1.0, hc, -0.64, 0.86, -0.02, head); box(0.12, 0.5, 1.0, hc, 0.64, 0.86, -0.02, head); box(1.28, 0.16, 0.14, hc, 0, 1.02, 0.5, head); }
  if (H === 'long' || H === 'bow') { box(1.3, 1.25, 0.3, hc, 0, 0.42, -0.48, head); box(0.15, 1.0, 0.55, hc, -0.66, 0.5, -0.2, head); box(0.15, 1.0, 0.55, hc, 0.66, 0.5, -0.2, head); }
  if (H === 'bow') { box(0.28, 0.22, 0.12, look.bowc || 0xff70a8, 0.42, 1.28, 0.2, head); box(0.28, 0.22, 0.12, look.bowc || 0xff70a8, 0.72, 1.28, 0.2, head); box(0.12, 0.12, 0.14, look.bowc || 0xff70a8, 0.57, 1.28, 0.2, head); }
  if (H === 'curly') [[-0.5, 1.35, 0.2], [0, 1.42, 0.25], [0.5, 1.35, 0.2], [-0.62, 1.1, -0.3], [0.62, 1.1, -0.3], [0, 1.38, -0.35], [-0.66, 0.7, -0.2], [0.66, 0.7, -0.2]].forEach(([x, y, z]) => box(0.42, 0.38, 0.42, hc, x, y, z, head));
  if (H === 'fluffy') [[-0.6, 0.9, 0], [0.6, 0.9, 0], [-0.4, 1.2, 0.1], [0.2, 1.25, 0.05], [0.5, 1.15, -0.2], [-0.2, 1.2, -0.3], [0, 1.0, -0.5]].forEach(([x, y, z]) => box(0.45, 0.4, 0.45, hc, x, y, z, head));
  if (H === 'ring') { box(0.14, 0.4, 0.8, hc, -0.64, 0.75, -0.1, head); box(0.14, 0.4, 0.8, hc, 0.64, 0.75, -0.1, head); box(1.28, 0.4, 0.14, hc, 0, 0.75, -0.53, head); }
  const T = look.hat, tc = look.hatc;
  if (T === 'cap') { box(1.3, 0.42, 1.14, tc, 0, 1.24, 0, head); box(1.0, 0.08, 0.5, tc, 0, 1.06, 0.74, head); }
  if (T === 'army') { box(1.32, 0.5, 1.16, tc, 0, 1.24, 0, head); box(1.1, 0.08, 0.42, tc, 0, 1.04, 0.72, head); box(0.16, 0.16, 0.04, 0xf0c030, 0, 1.25, 0.6, head); }
  if (T === 'beanie') { box(1.32, 0.55, 1.16, tc, 0, 1.22, 0, head); box(1.36, 0.2, 1.2, tc, 0, 0.98, 0, head); }
  if (T === 'pulldown') { box(1.34, 0.92, 1.18, tc, 0, 0.98, 0, head); box(0.3, 0.3, 0.3, tc, 0, 1.55, 0, head); }
  if (T === 'sun') { cyl(1.0, 0.06, tc, 0, 1.12, 0, head); cyl(0.6, 0.36, tc, 0, 1.3, 0, head); cyl(0.62, 0.1, look.bandc || 0x8a4a2a, 0, 1.18, 0, head); }
  if (T === 'cowboy') { box(1.9, 0.08, 1.5, tc, 0, 1.1, 0, head); box(0.2, 0.25, 1.5, tc, -0.95, 1.2, 0, head); box(0.2, 0.25, 1.5, tc, 0.95, 1.2, 0, head); box(1.0, 0.5, 0.9, tc, 0, 1.38, 0, head); box(1.02, 0.1, 0.92, 0x5a3a20, 0, 1.18, 0, head); }
  if (T === 'wizard') { cyl(0.9, 0.06, tc, 0, 1.1, 0, head); cone(0.58, 1.4, tc, 0, 1.82, 0, head); sph(0.12, 0xf0d040, 0.2, 1.5, 0.45, head); }
  if (T === 'crown') { cyl(0.5, 0.3, 0xf0c030, 0, 1.25, 0, head); for (let i = 0; i < 5; i++) cone(0.09, 0.26, 0xf0c030, Math.cos(i * 1.26) * 0.42, 1.5, Math.sin(i * 1.26) * 0.42, head); sph(0.08, 0xd02040, 0, 1.3, 0.5, head); }
  const limb = (x, y, len, w, color, parent, hand) => { const p = new THREE.Group(); p.position.set(x, y, 0); parent.add(p); box(w, len, w, color, 0, -len / 2, 0, p); if (hand) box(w * 1.15, 0.32, w * 1.15, look.glove || skin, 0, -len - 0.14, 0, p); return p; };
  const armL = limb(-0.66 * W, 0.8, 0.55, 0.3, look.sleeve || look.top, torso, true), armR = limb(0.66 * W, 0.8, 0.55, 0.3, look.sleeve || look.top, torso, true);
  const legL = limb(-0.26, 0.02, 0.92, 0.38, look.bot, hips), legR = limb(0.26, 0.02, 0.92, 0.38, look.bot, hips);
  box(0.42, 0.18, 0.56, look.shoe || 0x2a2a2a, 0, -0.95, 0.08, legL); box(0.42, 0.18, 0.56, look.shoe || 0x2a2a2a, 0, -0.95, 0.08, legR);
  const acc = Array.isArray(look.acc) ? look.acc : look.acc ? [look.acc] : [];
  for (const k of acc) addAcc(k, { torso, head, armL, armR, hips, look });
  root.scale.setScalar(s);
  const rig = { kind: 'human', root, hips, torso, head, armL, armR, legL, legR, phase: Math.random() * 6, act: null, actT: 0, idleK: Math.random() * 10 };
  addOutlines(root, true); return rig;
};
const _addAcc = addAcc;
addAcc = function (k, R) {
  const { head, torso } = R;
  if (k === 'abs') { const W = 1.25; [-0.22, 0.22].forEach(x => box(0.38, 0.2, 0.06, 0xe86a50, x, 0.68, 0.32, torso)); for (let r = 0; r < 3; r++) [-0.13, 0.13].forEach(x => box(0.2, 0.13, 0.05, 0xe86a50, x, 0.42 - r * 0.16, 0.32, torso)); return; }
  if (k === 'shades' || k === 'flower') return; // handled by look.shades / hair bows
  if (k === 'crown') return; // look.hat = 'crown'
  if (k === 'scepter') { cyl(0.06, 1.4, 0xf0c030, 0, -0.9, 0.15, R.armR); sph(0.18, 0xd02040, 0, -0.2, 0.15, R.armR); return; }
  if (k === 'mic2') { cyl(0.07, 0.35, 0x222222, 0, -0.8, 0.2, R.armR); sph(0.13, 0x888888, 0, -0.6, 0.2, R.armR); return; }
  if (k === 'phone') { box(0.22, 0.36, 0.05, 0x111111, 0, -0.85, 0.2, R.armL); return; }
  if (k === 'cigar') { box(0.3, 0.07, 0.07, 0x7a4a2a, 0.22, 0.3, 0.6, head); box(0.06, 0.07, 0.07, 0xff6020, 0.38, 0.3, 0.6, head, { emissive: 0xff4000, emissiveIntensity: 0.8 }); return; }
  _addAcc(k, R);
};
// --- dogs: blocky Shiba (Louie: orange, cream face, red collar, curly tail) and Beef ---
makeDog = function (c, c2, wide) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.position.y = 0.6;
  const bw = wide ? 0.85 : 0.7;
  box(bw, 0.6, 1.1, c, 0, 0.1, 0, body); box(bw * 0.8, 0.32, 0.8, c2, 0, -0.12, 0.12, body);
  const head = new THREE.Group(); head.position.set(0, 0.6, 0.62); body.add(head);
  box(0.95, 0.85, 0.8, c, 0, 0, 0, head); box(0.62, 0.38, 0.32, c2, 0, -0.2, 0.48, head); box(0.18, 0.12, 0.06, 0x1a1a1a, 0, -0.08, 0.66, head);
  box(0.3, 0.2, 0.04, c2, -0.3, -0.05, 0.41, head); box(0.3, 0.2, 0.04, c2, 0.3, -0.05, 0.41, head);
  [-0.22, 0.22].forEach(x => { box(0.13, 0.2, 0.03, EYE, x, 0.12, 0.42, head); box(0.05, 0.05, 0.02, 0xffffff, x - 0.03, 0.18, 0.44, head); });
  box(0.24, 0.06, 0.03, MOUTH, 0, -0.3, 0.65, head); box(0.12, 0.12, 0.03, 0xff7088, 0, -0.38, 0.64, head);
  if (!wide) { box(0.24, 0.32, 0.14, c, -0.3, 0.55, -0.05, head); box(0.24, 0.32, 0.14, c, 0.3, 0.55, -0.05, head); box(0.12, 0.18, 0.05, c2, -0.3, 0.52, 0.03, head); box(0.12, 0.18, 0.05, c2, 0.3, 0.52, 0.03, head); }
  else { box(0.28, 0.16, 0.2, c, -0.45, 0.35, 0, head); box(0.28, 0.16, 0.2, c, 0.45, 0.35, 0, head); box(0.3, 0.06, 0.03, 0x8a5a3a, -0.22, 0.28, 0.41, head); box(0.3, 0.06, 0.03, 0x8a5a3a, 0.22, 0.28, 0.41, head); }
  box(bw + 0.06, 0.12, 0.3, 0xd02a2a, 0, 0.42, 0.45, body); box(0.12, 0.12, 0.05, 0xf0c030, 0, 0.36, 0.6, body);
  const tail = new THREE.Group(); tail.position.set(0, 0.45, -0.55); body.add(tail); box(0.3, 0.3, 0.3, c, 0, 0.15, 0, tail); box(0.26, 0.26, 0.26, c2, 0, 0.35, 0.12, tail);
  const leg = (x, z) => { const p = new THREE.Group(); p.position.set(x, -0.15, z); body.add(p); box(0.2, 0.45, 0.2, c, 0, -0.22, 0, p); box(0.22, 0.1, 0.24, c2, 0, -0.42, 0.03, p); return p; };
  const r = { kind: 'dog', root, body, head, tail, legs: [leg(-0.22, 0.38), leg(0.22, 0.38), leg(-0.22, -0.38), leg(0.22, -0.38)], phase: 0 };
  addOutlines(root, true); return r;
};
// --- bots: Lil Bottie (white shell, black face screen, blue pixel eyes) and Lil Cache (teal block, purple trim, yellow eyes) ---
makeBot = function (kind) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.position.y = 1.2;
  if (kind === 'cache') {
    box(1.1, 0.9, 0.9, 0x50d8c0, 0, 0.6, 0, body); box(1.14, 0.12, 0.94, 0x7040c0, 0, 1.0, 0, body); box(0.86, 0.5, 0.04, 0x183838, 0, 0.6, 0.46, body);
    [-0.22, 0.22].forEach(x => box(0.18, 0.18, 0.03, 0xf0e040, x, 0.68, 0.49, body, { emissive: 0xf0e040, emissiveIntensity: 0.8 })); for (let i = 0; i < 4; i++) box(0.08, 0.06, 0.03, 0x50d8c0, -0.18 + i * 0.12, 0.46, 0.49, body);
    box(0.8, 0.6, 0.6, 0x40b8a8, 0, -0.15, 0, body); box(0.82, 0.14, 0.62, 0x7040c0, 0, -0.35, 0, body); box(0.22, 0.5, 0.22, 0x7040c0, -0.55, -0.1, 0, body); box(0.22, 0.5, 0.22, 0x7040c0, 0.55, -0.1, 0, body);
    box(0.25, 0.55, 0.25, 0x40b8a8, -0.22, -0.7, 0, body); box(0.25, 0.55, 0.25, 0x40b8a8, 0.22, -0.7, 0, body); cyl(0.04, 0.35, 0x888888, 0, 1.2, 0, body); sph(0.09, 0xf0e040, 0, 1.4, 0, body, { emissive: 0xf0e040, emissiveIntensity: 0.6 });
  } else {
    box(1.2, 0.95, 1.0, 0xf2f2f2, 0, 0.65, 0, body); box(0.95, 0.6, 0.04, 0x141418, 0, 0.66, 0.51, body);
    [-0.24, 0.24].forEach(x => box(0.2, 0.16, 0.03, 0x40b0ff, x, 0.74, 0.54, body, { emissive: 0x40b0ff, emissiveIntensity: 1 })); for (let i = 0; i < 5; i++) box(0.07, 0.05, 0.03, 0x40b0ff, -0.2 + i * 0.1, 0.5 - (i === 0 || i === 4 ? 0 : 0.04), 0.54, body, { emissive: 0x40b0ff, emissiveIntensity: 0.8 });
    box(0.9, 0.7, 0.65, 0xf2f2f2, 0, -0.15, 0, body); box(0.5, 0.06, 0.05, 0xf0c030, 0, 0.0, 0.34, body); box(0.28, 0.6, 0.28, 0x1a1a1e, -0.62, -0.15, 0, body); box(0.28, 0.6, 0.28, 0x1a1a1e, 0.62, -0.15, 0, body);
    box(0.34, 0.3, 0.34, 0x1a1a1e, -0.62, -0.55, 0, body); box(0.34, 0.3, 0.34, 0x1a1a1e, 0.62, -0.55, 0, body); box(0.28, 0.5, 0.28, 0x1a1a1e, -0.22, -0.72, 0, body); box(0.28, 0.5, 0.28, 0x1a1a1e, 0.22, -0.72, 0, body); cyl(0.09, 0.3, 0xf0c030, 0.62, -0.75, 0.15, body);
  }
  addOutlines(root, true); return { kind: 'bot', root, body, phase: 0 };
};
// --- the cast, matched to the card portraits ---
const LOOKS4 = {
  zeke: { hair: 'short', hc: 0xf2ecd0, glasses: 1, top: 0xf2c420, bot: 0x3a4a6a, acc: ['laptop'] },
  june: { hair: 'long', hc: 0x3a2418, hat: 'sun', hatc: 0xe8c878, bandc: 0xa0402a, top: 0xf08870, bot: 0x4a7ac8, bib: 0x4a7ac8, acc: ['clipboard'] },
  vern: { hair: 'fluffy', hc: 0xd0d0d4, top: 0xd83a3a, vest: 0x8a9ab8, bot: 0x3a3a48, acc: ['nametag', 'receipt'], tagText: 'VERN' },
  gary: { hat: 'pulldown', hatc: 0xd8382a, noEyes: 1, mouth: 'none', top: 0xf0c040, bot: 0x6a5030, acc: ['mop'] },
  brick: { hat: 'beanie', hatc: 0xe8641e, beard: 'short', hc: 0xc8541e, bc: 0xc8541e, top: 0x30c4c4, bot: 0x3a3a48, acc: ['chain', 'clipboard'] },
  glenn: { hair: 'fluffy', hc: 0xf4f4f4, glasses: 1, top: 0xcbb4ec, tie: 0xf0c030, bot: 0x4a4060, acc: ['sash'] },
  mort: { hat: 'wizard', hatc: 0x5a3aa8, glasses: 1, beard: 'full', hc: 0xf4f4f4, top: 0x5a3aa8, bot: 0x5a3aa8, dress: 1, belt: 0xf0c030, acc: ['clock'] },
  kael: { hair: 'short', hc: 0xf0d050, top: 0xf2e6a8, vest: 0xe8d070, bot: 0x5a4a30, acc: ['sash', 'clipboard'] },
  trish: { hair: 'curly', hc: 0xe85a20, top: 0xe85a8a, bot: 0x3a3a5a, acc: ['baby'] },
  todd: { hat: 'army', hatc: 0x4a7a2a, hair: 'short', hc: 0x5a3a22, top: 0x5a9a3a, bot: 0x3a5a2a, belt: 0x2a2a2a, acc: ['flashlight', 'nametag'], tagText: 'TODD' },
  will: { hair: 'short', hc: 0xd8823a, top: 0x38c4b0, bot: 0x2a6a7c, belt: 0x583828, acc: ['selfie'] },
  erin: { hair: 'bow', hc: 0xe0662e, bowc: 0xff70a8, top: 0xc8a4e4, bot: 0xf8dcb0, dress: 1, acc: ['rake', 'apron'], apc: 0xf4f0e0 },
  marcus: { hat: 'cap', hatc: 0x2f62c8, beard: 'short', hc: 0x241a14, bc: 0x241a14, skin: 0xb88660, top: 0xf08a30, bot: 0x3a3a48, acc: ['wrench', 'toolbelt'] },
  derek: { hat: 'beanie', hatc: 0xf09a20, shades: true, top: 0xf0a030, bot: 0x28324a, acc: ['hivis'] },
  hank: { hat: 'cowboy', hatc: 0xb08a50, beard: 'full', hc: 0xf2f2f2, hair: 'ring', top: 0xe8702a, bot: 0x584838, skin: 0xd8a070, acc: ['stopsign'] },
  pappy: { hair: 'ring', hc: 0xf4f4f4, beard: 'mustache', bc: 0xf4f4f4, top: 0xeee8f4, bot: 0x605850, s: 0.9, acc: ['walker'] },
  merv: { hair: 'bald', skin: 0xd8503a, top: 0xc8382a, bot: 0xa82a20, wide: 1, s: 1.7, mouth: 'grin', glove: 0xf4ece0, shoe: 0xf4ece0, acc: ['abs'] },
  soggy: { hair: 'long', hc: 0x5a8a50, hat: 'crown', skin: 0xa8c8a0, top: 0x3a7a70, bot: 0x2a4a48, acc: ['seaweed'] },
  hal: { hair: 'bald', glasses: 1, top: 0xd83a3a, sleeve: 0x2f52b8, bot: 0x2a2a3a, acc: ['mic2'] },
  nigel: { hair: 'bald', beard: 'short', hc: 0x141414, bc: 0x141414, skin: 0xd8a070, top: 0xf0c020, bot: 0x2a2a3a, acc: ['clipboard'] },
};
for (const k in LOOKS4) if (CAST[k]) { CAST[k].look = LOOKS4[k]; delete CAST[k].shell; }
CAST.louie.dog = [0xe8902a, 0xfff2dc, false]; CAST.beef.dog = [0xf4ead8, 0xffffff, true];
// pedestrians in the same style
if (typeof PED_LOOKS !== 'undefined') PED_LOOKS.forEach(p => { if (p.look) { p.look.hair = p.look.hair || pick(['short', 'long', 'curly', 'fluffy']); } });
// --- portraits from Will's card art in dialogue boxes ---
(function () { const st = document.createElement('style'); st.textContent = '#talk .box{display:grid;grid-template-columns:auto 1fr;column-gap:12px}#talk .pt{grid-row:1/4;width:72px;height:72px;border-radius:12px;border:3px solid #222;image-rendering:auto;object-fit:cover;display:none}#talk .pt.on{display:block}#talk .who,#talk .txt,#talk .tap{grid-column:2}'; document.head.appendChild(st);
  const img = document.createElement('img'); img.className = 'pt'; img.alt = ''; const bx = document.querySelector('#talk .box'); bx.insertBefore(img, bx.firstChild); })();
const _showTalk = showTalk;
showTalk = function (w, t) { _showTalk(w, t); const id = typeof w === 'string' ? w : null, img = document.querySelector('#talk .pt'); const src = id && PORTRAITS[id]; if (src) { img.src = src; img.classList.add('on'); } else img.classList.remove('on'); };
// close-up camera for portrait comparison shots
let CAMSHOT = null;
const _ucam4 = updateCamera;
updateCamera = function (dt) { _ucam4(dt); if (CAMSHOT) { camera.position.set(...CAMSHOT.p); camera.lookAt(...CAMSHOT.t); } };
function shotNPC(id, dist = 4.6) { const n = NPCS[id]; if (!n) { CAMSHOT = null; return false; } n.label.visible = false; n.rig.root.updateMatrixWorld(true); const h = n.rig.head || n.rig.body; const hp = h.getWorldPosition(new THREE.Vector3()), d = h.getWorldDirection(new THREE.Vector3()); const s = n.rig.root.scale.x; if (n.rig.kind === 'human') hp.y += 0.55 * s; CAMSHOT = { p: [hp.x + d.x * dist * s, hp.y + 0.25 * s, hp.z + d.z * dist * s], t: [hp.x, hp.y, hp.z] }; return true; }
