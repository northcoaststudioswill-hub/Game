// ===== actors.js: skeleton rigs, cars, pedestrians, traffic =====
const HEAD_MAT = new THREE.MeshLambertMaterial({ color: 0xfffbe0, emissive: 0xfff4c0, emissiveIntensity: 0.2 });
const TAIL_MAT = new THREE.MeshLambertMaterial({ color: 0xff3030, emissive: 0xff0000, emissiveIntensity: 0.4 });
// ---- Odd Jobs jointed rig: hips > torso > head, shoulders > arms, hips > legs ----
function makeRig(look) {
  const s = look.s || 1, root = new THREE.Group(), hips = new THREE.Group(); root.add(hips); hips.position.y = 1.0;
  const skin = look.skin || 0xe8c0a0;
  const torso = new THREE.Group(); hips.add(torso);
  box(0.9, 1.0, 0.5, look.top, 0, 0.55, 0, torso);
  if (look.dress) box(1.0, 0.6, 0.6, look.top, 0, -0.1, 0, torso);
  if (look.vest) box(0.95, 0.7, 0.55, look.vest, 0, 0.65, 0, torso);
  if (look.belt) box(0.95, 0.15, 0.55, look.belt, 0, 0.08, 0, torso);
  const head = new THREE.Group(); head.position.y = 1.3; torso.add(head);
  box(0.62, 0.62, 0.6, skin, 0, 0.2, 0, head);
  box(0.1, 0.1, 0.05, 0x111111, -0.14, 0.27, 0.31, head); box(0.1, 0.1, 0.05, 0x111111, 0.14, 0.27, 0.31, head);
  if (look.shades) box(0.5, 0.12, 0.06, 0x111111, 0, 0.27, 0.32, head);
  if (look.beard) box(0.62, 0.25, 0.1, look.hc || 0xd0d0d0, 0, 0.0, 0.3, head);
  if (look.hair !== 'bald') { box(0.66, 0.18, 0.64, look.hc || 0x4a3020, 0, 0.55, 0, head); if (look.hair === 'long') box(0.66, 0.6, 0.15, look.hc, 0, 0.15, -0.3, head); }
  if (look.hat === 'cap') { box(0.68, 0.18, 0.66, look.hatc, 0, 0.6, 0, head); box(0.6, 0.06, 0.35, look.hatc, 0, 0.52, 0.45, head); }
  if (look.hat === 'wide') { box(1.2, 0.06, 1.2, look.hatc, 0, 0.55, 0, head); box(0.62, 0.35, 0.62, look.hatc, 0, 0.72, 0, head); }
  if (look.hat === 'helmet') box(0.72, 0.3, 0.7, look.hatc, 0, 0.62, 0, head);
  if (look.hat === 'sun') { const b = cyl(0.75, 0.05, look.hatc, 0, 0.55, 0, head); cyl(0.33, 0.3, look.hatc, 0, 0.7, 0, head); }
  const limb = (x, y, len, w, color, parent, hand) => { const p = new THREE.Group(); p.position.set(x, y, 0); parent.add(p); box(w, len, w, color, 0, -len / 2, 0, p); if (hand) box(w * 0.9, 0.2, w * 0.9, skin, 0, -len - 0.08, 0, p); return p; };
  const armL = limb(-0.6, 0.98, 0.85, 0.26, look.sleeve || look.top, torso, true), armR = limb(0.6, 0.98, 0.85, 0.26, look.sleeve || look.top, torso, true);
  const legL = limb(-0.24, 0.02, 0.95, 0.32, look.bot, hips), legR = limb(0.24, 0.02, 0.95, 0.32, look.bot, hips);
  box(0.34, 0.15, 0.5, 0x2a2a2a, 0, -0.98, 0.08, legL); box(0.34, 0.15, 0.5, 0x2a2a2a, 0, -0.98, 0.08, legR);
  const acc = Array.isArray(look.acc) ? look.acc : look.acc ? [look.acc] : [];
  for (const k of acc) addAcc(k, { torso, head, armL, armR, hips, look });
  root.scale.setScalar(s);
  const rig = { kind: 'human', root, hips, torso, head, armL, armR, legL, legR, phase: Math.random() * 6, act: null, actT: 0, idleK: Math.random() * 10 };
  addOutlines(root, true);
  return rig;
}
// signature props per cast member
function addAcc(k, R) {
  const { torso, head, armL, armR, look } = R;
  switch (k) {
    case 'laptop': { const l = box(0.7, 0.06, 0.5, 0x404850, 0.05, -0.85, 0.25, armL); const sc = box(0.66, 0.45, 0.04, 0x9fd8ff, 0.05, -0.65, 0.02, armL, { emissive: 0x3080c0, emissiveIntensity: 0.5 }); break; }
    case 'apron': box(0.8, 0.9, 0.06, look.apc || 0xf4f0e0, 0, 0.35, 0.28, torso); break;
    case 'nametag': { const s = signMesh([look.tagText || 'HI'], 0.34, 0.14, { bg: '#fff', border: false }); s.position.set(0.22, 0.85, 0.27); torso.add(s); break; }
    case 'shades': box(0.5, 0.12, 0.06, 0x111111, 0, 0.27, 0.32, head); break;
    case 'chain': box(0.5, 0.06, 0.05, 0xf0c030, 0, 0.95, 0.27, torso); break;
    case 'sash': { const s = box(0.18, 1.2, 0.04, 0xd02040, 0, 0.55, 0.28, torso); s.rotation.z = 0.6; break; }
    case 'clock': { const c = cyl(0.16, 0.05, 0xf0e8c0, 0, 0.75, 0.3, torso); c.rotation.x = Math.PI / 2; break; }
    case 'baby': { const b = new THREE.Group(); b.position.set(-0.55, 0.45, 0.15); torso.add(b); box(0.3, 0.35, 0.25, 0xffb0d0, 0, 0, 0, b); box(0.28, 0.28, 0.26, 0xf0c8a0, 0, 0.32, 0, b); break; }
    case 'flashlight': { cyl(0.07, 0.4, 0x333333, 0, -1.0, 0.12, armR).rotation.x = Math.PI / 2; break; }
    case 'selfie': { const s = cyl(0.03, 1.4, 0x222222, 0, -1.3, 0.3, armR); s.rotation.x = 0.5; box(0.12, 0.2, 0.03, 0x111111, 0, -1.95, 0.62, armR); break; }
    case 'rake': { const r = cyl(0.04, 1.8, 0x8a6a40, 0, -0.9, 0.1, armR); box(0.5, 0.06, 0.1, 0x777777, 0, -1.8, 0.1, armR); break; }
    case 'flower': sph(0.1, 0xff70a0, 0.25, 0.6, 0.1, head); break;
    case 'wrench': { const w = box(0.08, 0.7, 0.08, 0x9aa0a8, 0, -1.2, 0.1, armR); box(0.22, 0.1, 0.08, 0x9aa0a8, 0, -1.55, 0.1, armR); break; }
    case 'toolbelt': box(0.95, 0.18, 0.56, 0x5a3a20, 0, 0.1, 0, torso); box(0.15, 0.25, 0.1, 0x777777, 0.3, 0.0, 0.3, torso); break;
    case 'hivis': box(0.96, 0.12, 0.54, 0xf0f040, 0, 0.75, 0, torso); box(0.96, 0.12, 0.54, 0xf0f040, 0, 0.45, 0, torso); break;
    case 'stopsign': { cyl(0.04, 1.6, 0x888888, 0, -1.0, 0.1, armR); const s = signMesh(['STOP'], 0.6, 0.6, { bg: '#d02020', fg: '#fff' }); s.position.set(0, -1.85, 0.12); armR.add(s); break; }
    case 'walker': { box(0.8, 0.06, 0.06, 0xaaaaaa, 0, -0.4, 0.6, R.hips); box(0.06, 0.9, 0.06, 0xaaaaaa, -0.4, -0.85, 0.6, R.hips); box(0.06, 0.9, 0.06, 0xaaaaaa, 0.4, -0.85, 0.6, R.hips); break; }
    case 'mop': { cyl(0.04, 1.8, 0x8a6a40, 0, -0.9, 0.1, armR); box(0.3, 0.25, 0.3, 0xe0e0d0, 0, -1.85, 0.1, armR); break; }
    case 'crown': { cyl(0.32, 0.25, 0xf0c030, 0, 0.72, 0, head); for (let i = 0; i < 5; i++) cone(0.06, 0.18, 0xf0c030, Math.cos(i * 1.26) * 0.28, 0.92, Math.sin(i * 1.26) * 0.28, head); break; }
    case 'seaweed': box(0.1, 0.6, 0.1, 0x3a8a3a, 0.3, 0.3, 0.27, torso); break;
    case 'receipt': { box(0.18, 0.3, 0.02, 0xffffff, 0, -1.0, 0.18, armL); break; }
    case 'mic': cyl(0.08, 0.4, 0xf0c030, 0, -0.95, 0.15, armR); break;
    case 'clipboard': box(0.35, 0.45, 0.04, 0xa07850, 0, -0.95, 0.2, armL); break;
  }
}
function rigAct(r, type, dur = 1.5) { if (!r) return; r.act = type; r.actT = dur; }
function makeDog(c, c2, wide) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.position.y = 0.55;
  const bw = wide ? 0.75 : 0.55;
  box(bw, 0.5, 1.1, c, 0, 0.1, 0, body); box(bw * 0.8, 0.3, 0.7, c2, 0, -0.08, 0.1, body);
  const head = new THREE.Group(); head.position.set(0, 0.45, 0.6); body.add(head);
  box(wide ? 0.62 : 0.5, 0.45, 0.45, c, 0, 0, 0, head); box(0.3, 0.22, 0.25, c2, 0, -0.08, 0.3, head); box(0.1, 0.08, 0.06, 0x111111, 0, 0, 0.44, head);
  if (!wide) { cone(0.1, 0.25, c, -0.16, 0.32, -0.05, head); cone(0.1, 0.25, c, 0.16, 0.32, -0.05, head); } else { box(0.15, 0.1, 0.1, c, -0.25, 0.22, 0, head); box(0.15, 0.1, 0.1, c, 0.25, 0.22, 0, head); }
  const tail = new THREE.Group(); tail.position.set(0, 0.35, -0.55); body.add(tail); sph(0.15, c2, 0, 0.12, 0, tail);
  const leg = (x, z) => { const p = new THREE.Group(); p.position.set(x, -0.1, z); body.add(p); box(0.15, 0.45, 0.15, c, 0, -0.22, 0, p); return p; };
  return { kind: 'dog', root, body, head, tail, legs: [leg(-0.18, 0.4), leg(0.18, 0.4), leg(-0.18, -0.4), leg(0.18, -0.4)], phase: 0 };
}
function makeBot(kind) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  if (kind === 'cache') { body.position.y = 1.4; sph(0.55, 0x58d8b0, 0, 0, 0, body); box(0.5, 0.18, 0.1, 0x102a20, 0, 0.1, 0.5, body); box(0.12, 0.08, 0.05, 0x80ffd0, 0, 0.1, 0.56, body, { emissive: 0x40ffb0, emissiveIntensity: 1 }); cone(0.2, 0.4, 0x707a80, -0.35, -0.55, 0, body).rotation.x = Math.PI; cone(0.2, 0.4, 0x707a80, 0.35, -0.55, 0, body).rotation.x = Math.PI; }
  else { body.position.y = 1.2; box(1.0, 1.1, 0.7, 0xb8c0cc, 0, 0, 0, body); box(0.8, 0.6, 0.7, 0x3a4050, 0, 0.95, 0, body); box(0.6, 0.15, 0.05, 0x40a0ff, 0, 1.0, 0.36, body, { emissive: 0x40a0ff, emissiveIntensity: 1 }); box(0.25, 0.9, 0.25, 0xb8c0cc, -0.65, -0.1, 0, body); box(0.25, 0.9, 0.25, 0xb8c0cc, 0.65, -0.1, 0, body); cyl(0.1, 0.45, 0xf0c030, 0.65, -0.55, 0.2, body); box(0.3, 0.7, 0.3, 0x3a4050, -0.25, -0.85, 0, body); box(0.3, 0.7, 0.3, 0x3a4050, 0.25, -0.85, 0, body); }
  return { kind: 'bot', root, body, phase: 0 };
}
function makeShell() {
  const root = new THREE.Group(); const sh = sph(2.2, 0xc84838, 0, 1.6, 0, root); sh.scale.y = 1.3; sph(0.9, 0x8aa070, 0, 1.2, 2.2, root); sph(1.9, 0xf0c838, 0, 0.9, 0, root).scale.y = 0.5;
  return { kind: 'shell', root, phase: 0 };
}
function animRig(r, dt, speed, t) {
  if (!r) return;
  if (r.kind === 'human') {
    r.phase += dt * (2 + speed * 2.2); const a = Math.min(1, speed / 3) * 0.8, sw = Math.sin(r.phase) * a;
    r.legL.rotation.x = sw; r.legR.rotation.x = -sw; r.armL.rotation.x = -sw * 0.9; r.armR.rotation.x = sw * 0.9;
    r.hips.position.y = 1.0 + Math.abs(Math.cos(r.phase)) * 0.08 * a + (speed < 0.2 ? Math.sin(t * 2 + r.phase) * 0.015 : 0);
    r.torso.rotation.y = Math.sin(r.phase) * 0.1 * a; r.head.rotation.y = speed < 0.2 ? Math.sin(t * 0.7 + r.phase) * 0.3 : 0;
    r.armL.rotation.z = 0; r.armR.rotation.z = 0; r.torso.rotation.x = 0;
    if (speed < 0.2 && !r.act) { // idle variety: look around, weight shift, arms-crossed, stretch
      const k = Math.floor((t + r.idleK) / 4) % 4, s = Math.sin(t * 1.5 + r.phase);
      if (k === 1) { r.hips.rotation.z = s * 0.04; r.armL.rotation.x = r.armR.rotation.x = 0; }
      else if (k === 2) { r.armL.rotation.x = r.armR.rotation.x = -1.2; r.armL.rotation.z = -0.9; r.armR.rotation.z = 0.9; }
      else if (k === 3) { r.armL.rotation.z = -0.25 - Math.abs(s) * 0.2; r.armR.rotation.z = 0.25 + Math.abs(s) * 0.2; r.head.rotation.x = s * 0.15; }
    }
    if (r.act) { r.actT -= dt; const q = t * 10;
      if (r.act === 'talk') { r.armR.rotation.x = -0.6 - Math.sin(q * 0.6) * 0.5; r.armR.rotation.z = 0.3; r.armL.rotation.x = -0.3 - Math.cos(q * 0.5) * 0.3; r.head.rotation.y = Math.sin(q * 0.3) * 0.2; }
      else if (r.act === 'angry') { r.armR.rotation.x = -2.6; r.armR.rotation.z = Math.sin(q * 2) * 0.35; r.torso.rotation.x = 0.15; r.hips.position.y = 1.0 + Math.abs(Math.sin(q)) * 0.05; }
      else if (r.act === 'cheer') { r.armL.rotation.x = r.armR.rotation.x = -2.9; r.armL.rotation.z = -0.4; r.armR.rotation.z = 0.4; r.hips.position.y = 1.0 + Math.abs(Math.sin(q * 0.8)) * 0.5; }
      else if (r.act === 'dance') { r.hips.rotation.y = Math.sin(q * 0.8) * 0.6; r.armL.rotation.x = -1.5 + Math.sin(q) * 0.8; r.armR.rotation.x = -1.5 - Math.sin(q) * 0.8; r.hips.position.y = 1.0 + Math.abs(Math.sin(q * 0.8)) * 0.15; }
      else if (r.act === 'shrug') { r.armL.rotation.z = -0.8; r.armR.rotation.z = 0.8; r.armL.rotation.x = r.armR.rotation.x = -0.6; r.head.rotation.z = 0.2; }
      if (r.actT <= 0) { r.act = null; r.hips.rotation.y = 0; r.head.rotation.z = 0; }
    }
    if (r.wave && !r.act) { r.armR.rotation.z = 2.6 + Math.sin(t * 8) * 0.3; }
  } else if (r.kind === 'dog') {
    r.phase += dt * (3 + speed * 3); const a = Math.min(1, speed / 3) * 0.9;
    r.legs.forEach((l, i) => l.rotation.x = Math.sin(r.phase + (i % 3 ? Math.PI : 0)) * a);
    r.tail.rotation.z = Math.sin(t * 12) * 0.6; r.body.position.y = 0.55 + Math.abs(Math.sin(r.phase)) * 0.06 * a;
  } else if (r.kind === 'bot') { r.body.position.y = (r.body.position.y > 1.3 ? 1.4 : 1.2) + Math.sin(t * 3 + r.phase) * 0.08; r.body.rotation.y = Math.sin(t * 0.8) * 0.2; }
  else if (r.kind === 'shell') { r.root.children[1].position.z = 2.2 + Math.sin(t) * 0.1; }
}
// ---- cast ----
const CAST = {
  zeke: { name: 'ZEKE', col: '#e0a820', look: { acc: 'laptop', top: 0xe0a820, bot: 0x3a4a6a, hc: 0x5a3a20 } },
  beef: { name: 'BEEF', col: '#f4ead8', dog: [0xf4ead8, 0xffffff, true] },
  june: { name: 'JUNE', col: '#e86a5a', look: { acc: ['apron','clipboard'], top: 0xe86a5a, bot: 0x6a4a3a, hair: 'long', hc: 0x8a5a30, hat: 'sun', hatc: 0xf0d890 } },
  vern: { name: 'VERN', col: '#8898a8', look: { acc: ['nametag','receipt'], tagText: 'VERN', top: 0x8898a8, bot: 0x3a3a48, hat: 'cap', hatc: 0x3a4a5a } },
  gary: { name: 'GARY', col: '#b08850', look: { acc: ['mop','flashlight'], top: 0xb08850, bot: 0xa07840, hat: 'cap', hatc: 0x6a5030 } },
  brick: { name: 'BRICK', col: '#20a0a8', look: { acc: ['shades','chain','clipboard'], top: 0x20a0a8, bot: 0x3a3a48, hc: 0x2a1a10 } },
  glenn: { name: 'MAYOR GLENN', col: '#b8a8e8', look: { acc: ['sash'], top: 0xb8a8e8, bot: 0x4a4060, hc: 0xc0c0c0, vest: 0x8a78c0 } },
  mort: { name: 'MORT', col: '#6a58a8', look: { acc: ['clock'], top: 0x6a58a8, bot: 0x6a58a8, dress: 1, hat: 'wide', hatc: 0x3a2a5a, hc: 0xaaaaaa, beard: 1 } },
  kael: { name: 'KAEL (THE CLERK)', col: '#c9a040', look: { acc: ['clipboard','nametag'], tagText: 'CLERK', top: 0xf0e8d0, vest: 0xc9a040, bot: 0x3a3020, hc: 0x6a4a2a } },
  cache: { name: 'LIL CACHE', col: '#58d8b0', bot: 'cache' },
  trish: { name: 'TRISH', col: '#d84878', look: { acc: ['baby'], top: 0xd84878, bot: 0x3a3a5a, hair: 'long', hc: 0xe8c050 } },
  todd: { name: 'OFFICER TODD', col: '#7aa850', look: { acc: ['flashlight','nametag'], tagText: 'TODD', top: 0x58783a, bot: 0x58783a, hat: 'helmet', hatc: 0x486830, belt: 0x2a2a2a } },
  will: { name: 'WILL', col: '#30a898', look: { acc: ['selfie'], top: 0x30a898, bot: 0x2a8a7c, hc: 0x5a3a20, belt: 0x583828 } },
  erin: { name: 'ERIN', col: '#9070d0', look: { acc: ['rake','flower','apron'], top: 0x9070d0, bot: 0xf8dcb0, dress: 1, hair: 'long', hc: 0x7a4a2a } },
  marcus: { name: 'MARCUS', col: '#e88020', look: { acc: ['wrench','toolbelt'], top: 0xe88020, bot: 0x3a3a48, sleeve: 0xe8e0d0, hc: 0x2a1a10, belt: 0x5a3a20 } },
  derek: { name: 'DEREK', col: '#c86818', look: { acc: ['hivis'], top: 0xe88020, bot: 0x28324a, hat: 'cap', hatc: 0xe88020, shades: 1, skin: 0xd8a880 } },
  louie: { name: 'LOUIE', col: '#e89040', dog: [0xe89040, 0xfff0d8, false] },
  bottie: { name: 'LIL BOTTIE', col: '#40a0ff', bot: 'bottie' },
  merv: { name: 'BIG MERV', col: '#c84838', shell: 1 },
  hank: { name: 'HANK', col: '#b06038', look: { acc: ['stopsign'], top: 0xb06038, bot: 0x584838, hair: 'bald', hc: 0xd0d0d0, hat: 'wide', hatc: 0x786048, beard: 1, skin: 0xc89870 } },
  pappy: { name: 'PAPPY', col: '#a0a0b0', look: { acc: ['walker'], top: 0xa0a0b0, bot: 0x605850, hair: 'bald', hc: 0xf0f0f0, beard: 1, s: 0.88 } },
  hal: { name: 'HAL', col: '#ffd000' }, nigel: { name: 'NIGEL', col: '#ffd000' }, diane: { name: 'A NOTE FROM DIANE', col: '#ff88cc' },
  you: { name: 'YOU', col: '#ffffff' }, radio: { name: 'RADIO', col: '#9fd8ff' },
};
function rigFor(id) {
  const c = CAST[id];
  if (c.dog) return makeDog(...c.dog);
  if (c.bot) return makeBot(c.bot);
  if (c.shell) return makeShell();
  return makeRig(Object.assign({}, c.look));
}
// NPC that stands at a landmark (gig givers)
const NPCS = {};
function placeNPC(id, x, z, yaw = 0) {
  const r = rigFor(id); r.root.position.set(x, 0, z); r.root.rotation.y = yaw; world.add(r.root);
  const lab = labelSprite(CAST[id].name, CAST[id].col, 5); lab.position.set(0, 3.6, 0); r.root.add(lab);
  NPCS[id] = { id, rig: r, x, z, home: [x, z], yaw, label: lab, moving: 0 };
  return NPCS[id];
}

// ===== vehicles =====
const VEH = {
  hatch: { name: "Zeke's Hatchback", col: 0xe0a820, max: 33, acc: 20, grip: 7, mass: 1, price: 0, blurb: 'Ships it broken. Drives fine.' },
  yukon: { name: "Trish's Yukon", col: 0xd84878, max: 31, acc: 17, grip: 6.5, mass: 1.6, price: 650, blurb: "Don't make it turn around." },
  van: { name: 'Flow Pros Van', col: 0xe88020, max: 30, acc: 16, grip: 6, mass: 1.8, price: 900, blurb: 'I drive the van. (Now you do.)' },
  tow: { name: "Vern's Tow Truck", col: 0x8898a8, max: 30, acc: 18, grip: 7, mass: 2.2, price: 1300, blurb: 'Two stars. Tows anything.' },
  float: { name: "Glenn's Campaign Float", col: 0xb8a8e8, max: 27, acc: 15, grip: 6, mass: 2.4, price: 1600, blurb: 'Re-elect it. Again.' },
  kart: { name: "Bottie's Clank Kart", col: 0x40a0ff, max: 42, acc: 30, grip: 8.5, mass: 0.8, price: 2400, blurb: 'Rate limit: none.' },
  brickvan: { name: "Brick's Market Van", col: 0x20a0a8, max: 32, acc: 18, grip: 6.5, mass: 1.8, price: -1, mesh: 'van', blurb: 'See one. Send one. Half up front.' },
  cart: { name: "Lil Cache's Hover Cart", col: 0x58d8b0, max: 40, acc: 28, grip: 8, mass: 0.8, price: -1, mesh: 'kart', blurb: 'It is not stealing. It is training.' },
  cruiser: { name: 'Dome Guard Cruiser', col: 0x58783a, max: 34, acc: 22, grip: 7.5, mass: 1.5, price: -1 },
  traffic: { name: 'Car', col: 0x888888, max: 18, acc: 10, grip: 7, mass: 1.2, price: -1 },
};
function buildCarMesh(otype, color) {
  const type = VEH[otype].mesh || otype;
  const g = new THREE.Group(), c = color ?? VEH[otype].col, body = new THREE.Group(); g.add(body);
  const wheel = (x, z, r = 0.55) => { const w = cyl(r, 0.4, 0x1e1e22, x, r, z, g); w.rotation.z = Math.PI / 2; return w; };
  let wheels;
  if (type === 'van' || type === 'yukon' || type === 'tow') {
    const L = type === 'van' ? 5.6 : 5;
    box(2.3, type === 'van' ? 2.2 : 1.3, L, c, 0, type === 'van' ? 1.7 : 1.2, 0, body);
    if (type !== 'van') box(2.1, 1.0, type === 'tow' ? 1.8 : 3, type === 'yukon' ? 0x222833 : c, 0, 2.3, type === 'tow' ? 1.2 : -0.2, body);
    box(2.0, 0.8, 0.1, 0x223040, 0, type === 'van' ? 2.2 : 2.3, type === 'tow' ? 2.15 : type === 'van' ? 2.81 : 1.31, body);
    if (type === 'tow') { const arm = box(0.3, 0.3, 3, 0x333333, 0, 2.4, -2.2, body); arm.rotation.x = -0.4; box(0.4, 0.8, 0.4, 0xffa020, 0, 3.0, 1.2, body); }
    if (otype === 'van' || otype === 'brickvan') { const s = signMesh([otype === 'van' ? 'FLOW PROS' : "BRICK'S MARKET"], 3.4, 0.8, { bg: '#3a3a48', fg: '#f8c060', border: false }); s.position.set(1.16, 1.9, 0); s.rotation.y = Math.PI / 2; body.add(s); const s2 = s.clone(); s2.position.x = -1.16; s2.rotation.y = -Math.PI / 2; body.add(s2); }
    wheels = [wheel(-1.15, 1.7, 0.6), wheel(1.15, 1.7, 0.6), wheel(-1.15, -1.7, 0.6), wheel(1.15, -1.7, 0.6)];
    box(0.4, 0.3, 0.1, HEAD_MAT, -0.7, 1.3, L / 2 + 0.02, body); box(0.4, 0.3, 0.1, HEAD_MAT, 0.7, 1.3, L / 2 + 0.02, body);
    box(0.4, 0.3, 0.1, TAIL_MAT, -0.8, 1.3, -L / 2 - 0.02, body); box(0.4, 0.3, 0.1, TAIL_MAT, 0.8, 1.3, -L / 2 - 0.02, body);
  } else if (type === 'kart') {
    box(1.8, 0.5, 3.4, c, 0, 0.6, 0, body); box(1.2, 0.3, 1, 0x222833, 0, 0.95, 1.2, body); const b = makeBot(otype === 'cart' ? 'cache' : 'bottie'); if (otype === 'cart') b.body.position.y = 0.9; b.root.scale.setScalar(0.55); b.root.position.set(0, 0.3, -0.3); body.add(b.root);
    wheels = [wheel(-1, 1.2, 0.45), wheel(1, 1.2, 0.45), wheel(-1, -1.2, 0.5), wheel(1, -1.2, 0.5)];
    box(0.3, 0.2, 0.1, HEAD_MAT, 0, 0.7, 1.72, body);
  } else if (type === 'float') {
    box(2.6, 0.8, 5.6, c, 0, 1.1, 0, body); box(2.8, 0.2, 5.8, 0xffd866, 0, 1.55, 0, body); const head = sph(1.1, 0xf0c8a0, 0, 3.4, -0.8, body); box(1.2, 0.4, 1.2, 0xc0c0c0, 0, 4.3, -0.8, body);
    const s = signMesh(['GLENN', 'AGAIN.'], 2.4, 1.2, { bg: '#b8a8e8' }); s.position.set(0, 2.4, 1.6); body.add(s);
    wheels = [wheel(-1.2, 1.9), wheel(1.2, 1.9), wheel(-1.2, -1.9), wheel(1.2, -1.9)];
    box(0.4, 0.3, 0.1, HEAD_MAT, 0, 1.2, 2.82, body);
  } else { // hatch, cruiser, traffic
    box(2.1, 1.0, 4.2, c, 0, 1.0, 0, body); box(1.8, 0.85, 2.2, type === 'cruiser' ? 0xf0f0e8 : 0x2a3444, 0, 1.9, -0.3, body);
    if (type === 'cruiser') { const lb = new THREE.Group(); lb.position.set(0, 2.45, -0.3); body.add(lb); g.userData.lightR = box(0.6, 0.25, 0.4, 0xff2020, -0.35, 0, 0, lb, { emissive: 0xff0000, emissiveIntensity: 1 }); g.userData.lightB = box(0.6, 0.25, 0.4, 0x2040ff, 0.35, 0, 0, lb, { emissive: 0x0030ff, emissiveIntensity: 1 }); const s = signMesh(['DOME GUARD'], 3, 0.6, { bg: '#58783a', fg: '#fff', border: false }); s.position.set(1.06, 1.0, 0); s.rotation.y = Math.PI / 2; body.add(s); }
    if (type === 'hatch') { const s = signMesh(['WORKS ON MY MACHINE'], 1.6, 0.3, { bg: '#fff', border: false }); s.position.set(0, 1.3, -2.11); s.rotation.y = Math.PI; body.add(s); }
    wheels = [wheel(-1.05, 1.35), wheel(1.05, 1.35), wheel(-1.05, -1.35), wheel(1.05, -1.35)];
    box(0.4, 0.25, 0.1, HEAD_MAT, -0.65, 1.1, 2.12, body); box(0.4, 0.25, 0.1, HEAD_MAT, 0.65, 1.1, 2.12, body);
    box(0.4, 0.25, 0.1, TAIL_MAT, -0.7, 1.1, -2.12, body); box(0.4, 0.25, 0.1, TAIL_MAT, 0.7, 1.1, -2.12, body);
  }
  g.userData.body = body; g.userData.wheels = wheels; return g;
}
function makeCar(type, x, z, yaw = 0, color) {
  const mesh = buildCarMesh(type, color); mesh.position.set(x, 0, z); mesh.rotation.y = yaw; world.add(mesh); addOutlines(mesh, false);
  const mt = VEH[type].mesh || type;
  return { type, def: VEH[type], mesh, x, z, yaw, vx: 0, vz: 0, steer: 0, hp: 100, bounce: 0, bv: 0, r: mt === 'kart' ? 1.6 : mt === 'hatch' || mt === 'cruiser' || mt === 'traffic' ? 2.0 : 2.4, roll: 0, pitch: 0, hitT: 0, dents: 0 };
}
function carFwd(c) { return [Math.sin(c.yaw), Math.cos(c.yaw)]; }
function carSpeed(c) { const [fx, fz] = carFwd(c); return c.vx * fx + c.vz * fz; }
// generic circle vs static world collision. returns max impact speed
function collideStatic(o, r, velObj) {
  let impact = 0, nx = 0, nz = 0;
  const push = (px, pz) => { const l = Math.hypot(px, pz) || 1; const n0 = px / l, n1 = pz / l; o.x += px; o.z += pz; if (velObj) { const vn = velObj.vx * n0 + velObj.vz * n1; if (vn < 0) { impact = Math.max(impact, -vn); velObj.vx -= 1.25 * vn * n0; velObj.vz -= 1.25 * vn * n1; nx = n0; nz = n1; } } };
  for (const c of COLL) {
    if (o.x + r < c.x0 || o.x - r > c.x1 || o.z + r < c.z0 || o.z - r > c.z1) continue;
    const cx = clamp(o.x, c.x0, c.x1), cz = clamp(o.z, c.z0, c.z1); let dx = o.x - cx, dz = o.z - cz; const d = Math.hypot(dx, dz);
    if (d > 0.0001) { if (d < r) push(dx / d * (r - d), dz / d * (r - d)); }
    else { // inside box: push out shortest axis
      const l = o.x - c.x0, rr = c.x1 - o.x, t = o.z - c.z0, b = c.z1 - o.z, m = Math.min(l, rr, t, b);
      if (m === l) push(-(l + r), 0); else if (m === rr) push(rr + r, 0); else if (m === t) push(0, -(t + r)); else push(0, b + r);
    }
  }
  for (const c of CIRC) { const dx = o.x - c.x, dz = o.z - c.z; if (Math.abs(dx) > r + c.r || Math.abs(dz) > r + c.r) continue; const d = Math.hypot(dx, dz); if (d < r + c.r && d > 0.0001) push(dx / d * (r + c.r - d), dz / d * (r + c.r - d)); }
  // the Dome wall (gate gap on the east side)
  const ddx = o.x - DC.x, ddz = o.z - DC.z, dd = Math.hypot(ddx, ddz);
  if (Math.abs(dd - DR) < r + 0.8 && !(Math.abs(o.z) < 8 && o.x > 0) && !(Math.abs(o.x - SOUTH_GATE.x) < 7 && o.z > 0)) { const target = dd < DR ? DR - r - 0.8 : DR + r + 0.8; push(ddx / dd * (target - dd), ddz / dd * (target - dd)); }
  if (o.x < -325) push(-325 - o.x, 0); if (o.x > 325) push(325 - o.x, 0); if (o.z < -225) push(0, -225 - o.z); if (o.z > 225) push(0, 225 - o.z);
  return impact;
}
function driveCar(c, dt, ctl, mods = {}) {
  const d = c.def, up = mods.up || {};
  const maxS = d.max * (1 + 0.09 * (up.engine || 0)) * (mods.maxMul || 1), acc = d.acc * (1 + 0.12 * (up.engine || 0));
  const [fx, fz] = carFwd(c), rx = -fz, rz = fx; // right-hand side vector (screen-right is -x when facing +z)
  let vF = c.vx * fx + c.vz * fz, vS = c.vx * -Math.cos(c.yaw) + c.vz * Math.sin(c.yaw);
  let thr = ctl.throttle, brk = ctl.brake;
  if (mods.reverseOnly) { const t = thr; thr = brk; brk = t; }
  if (thr > 0) vF += thr * acc * Math.max(0, 1 - vF / maxS) * dt * (vF < 0 ? 2.5 : 1);
  if (brk > 0) { if (vF > 0.8) vF -= brk * 34 * dt; else vF -= brk * acc * 0.7 * Math.max(0, 1 + vF / (maxS * 0.4)) * dt; }
  if (!thr && !brk) vF -= vF * 0.6 * dt + Math.sign(vF) * Math.min(Math.abs(vF), 2 * dt);
  if (ctl.hand) vF -= vF * 0.9 * dt;
  vF -= vF * 0.04 * dt;
  c.steer = lerp(c.steer, ctl.steer, Math.min(1, dt * 8));
  const steerAmt = c.steer * (0.62 / (1 + Math.abs(vF) * 0.035)) * (1 + 0.1 * (up.grip || 0));
  const yawRate = -steerAmt * vF / 2.6 * (ctl.hand ? 1.35 : 1);
  c.yaw += yawRate * dt;
  const grip = (ctl.hand ? 1.3 : d.grip * (1 + 0.15 * (up.grip || 0)));
  vS *= Math.exp(-grip * dt);
  c.drift = Math.abs(vS);
  const nfx = Math.sin(c.yaw), nfz = Math.cos(c.yaw), nrx = -Math.cos(c.yaw), nrz = Math.sin(c.yaw);
  c.vx = nfx * vF + nrx * vS; c.vz = nfz * vF + nrz * vS;
  c.x += c.vx * dt; c.z += c.vz * dt;
  const imp = collideStatic(c, c.r, c);
  if (c.y === undefined) { c.y = 0; c.vy = 0; c.air = 0; }
  const ra = rampAt(c.x, c.z), gh = ra ? ra[0] : 0;
  if (c.y <= gh + 0.05 || (ra && c.y < gh + 0.7 && c.vy <= 1)) {
    if (c.air > 0.3) { c.landed = c.air; c.bv += Math.min(7, c.air * 7); }
    c.air = 0; const vAlong = ra ? c.vx * Math.sin(ra[2]) + c.vz * Math.cos(ra[2]) : 0; c.y = gh; c.vy = ra ? vAlong * ra[1] : 0; c.ramp = ra;
  } else { c.vy -= 24 * dt; c.y = Math.max(gh, c.y + c.vy * dt); c.air += dt; c.ramp = null; }
  // visual
  c.roll = lerp(c.roll, clamp(yawRate * vF * 0.004, -0.12, 0.12) + vS * 0.01, dt * 6);
  c.pitch = lerp(c.pitch, clamp(-(thr - brk) * 0.03, -0.05, 0.05), dt * 5);
  c.mesh.position.set(c.x, c.y, c.z); c.mesh.rotation.y = c.yaw;
  const B = c.mesh.userData.body; B.rotation.z = c.roll; B.rotation.x = c.pitch + (c.ramp ? -Math.atan(c.ramp[1]) * Math.cos(c.yaw - c.ramp[2]) : c.air > 0 ? clamp(-c.vy * 0.03, -0.4, 0.4) : 0);
  const W = c.mesh.userData.wheels; if (W) { W[0].rotation.y = W[1].rotation.y = c.steer * 0.5 * 0; }
  c.accelMag = Math.abs((vF - (c.lastVF || 0)) / Math.max(dt, 0.001)); c.lastVF = vF; c.yawRate = yawRate;
  return imp;
}
function syncCarMesh(c) { c.mesh.position.set(c.x, c.y || 0, c.z); c.mesh.rotation.y = c.yaw; }

// ===== pedestrians =====
const PED_LOOKS = [
  { name: 'TRISTON', line: '*sniff* Allergies. I\'m fine.', look: { top: 0x7a5aa0, bot: 0x2a2a3a, hc: 0x1a1a1a } },
  { name: 'KYRON STRAINS', line: 'Source? That is not a real speed.', look: { top: 0x3a7a5a, bot: 0x3a3a3a, hc: 0x2a1a10 } },
  { name: 'BIG KEITH', line: 'Sorry. It is live. Sorry.', look: { top: 0x404a6a, bot: 0x2a2a2a, hc: 0x5a3a20, s: 1.15 } },
  { name: 'SCAPULA', line: 'Your driving is a four.', look: { top: 0xf0f0f0, bot: 0x2a2a6a, hc: 0xe8c050 } },
  { name: 'VOLT', line: 'Chat saw that. Chat is air free.', look: { top: 0xf06828, bot: 0x2a2a2a, hat: 'cap', hatc: 0x111111 } },
  { name: 'NEIGHBOR', line: 'I\'m fine. I\'m great.', look: { top: 0x5080c0, bot: 0x4a4a4a, hc: 0x6a4a2a } },
  { name: 'NEIGHBOR', line: 'Is that allowed? That can\'t be allowed.', look: { top: 0xc0a040, bot: 0x3a5a3a, hc: 0x2a1a10, hair: 'long' } },
  { name: 'NEIGHBOR', line: 'Woo. Okay. Walking it off.', look: { top: 0xa04050, bot: 0x2a2a3a, hc: 0xa06030 } },
];
const PEDS = [];
function spawnPeds(n) {
  seedS = 4242;
  for (let i = 0; i < n; i++) {
    const R = ROADS[(srand() * ROADS.length) | 0], [x1, z1, x2, z2] = R, vert = x1 === x2, sd = srand() < 0.5 ? -1 : 1, t = srand();
    const P = PED_LOOKS[i % PED_LOOKS.length];
    const rig = makeRig(Object.assign({}, P.look)); world.add(rig.root);
    const ped = { rig, P, road: R, vert, sd, t, dir: srand() < 0.5 ? -1 : 1, x: 0, z: 0, down: 0, vy: 0, fly: null, sp: 1.2 + srand() * 0.8, flee: 0 };
    pedPos(ped); PEDS.push(ped);
  }
}
function pedPos(p) {
  const [x1, z1, x2, z2] = p.road, off = ROAD_W / 2 + 3.6;
  if (p.vert) { p.x = x1 + p.sd * off; p.z = lerp(z1, z2, p.t); } else { p.x = lerp(x1, x2, p.t); p.z = z1 + p.sd * off; }
}
// ===== traffic =====
const LOOPS = [
  [[-260, -90], [-60, -90], [-60, 90], [-260, 90]],
  [[70, -110], [270, -110], [270, 110], [70, 110]],
  [[-240, 0], [300, 0]],
  [[-160, -140], [-160, 140]],
  [[170, -160], [170, 160]],
];
const TRAFFIC = [];
