// ---- the cast as 3D toys, built from rounded parts in code, with a small ragdoll in each ----
// A toy faces +z. Its feet are at y = 0. Height is about 1.4 units.
// Physics: the body is a pendulum held upright by "muscles"; when knocked down the muscles let go and it falls
// over for real, then stands back up. Arms and legs are verlet chains (points + lengths + gravity + inertia).
const CAST = [
  { id: 'battery', name: 'AA Battery' }, { id: 'charger', name: 'Dead Charger' }, { id: 'remote', name: 'Old Remote' },
  { id: 'earbud', name: 'Lone Earbud' }, { id: 'doodle', name: 'Doodle' }, { id: 'crayon', name: 'Crayon Stub' },
  { id: 'receipt', name: 'Receipt' }, { id: 'bug', name: 'Bug' }, { id: 'moth', name: 'Lint Moth' },
  { id: 'seed', name: 'Sprouted Seed' }, { id: 'coin', name: 'Coin' }, { id: 'clip', name: 'Paperclip' },
];
const CASTI = Object.fromEntries(CAST.map(c => [c.id, c]));

// a cylinder with rounded top and bottom edges
function roundCyl(r, h, b = 0.08, seg = 40) {
  const pts = [new THREE.Vector2(0, -h / 2)], n = 6;
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, -h / 2 + b + Math.sin(a) * b)); }
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b)); }
  pts.push(new THREE.Vector2(0, h / 2));
  return new THREE.LatheGeometry(pts, seg);
}

// ---- limbs: a 2-segment verlet chain hanging from a point on the body ----
// Every toy's arms and legs are built in its own style (LIMBSTYLE): what the segments are made of, and its hands and feet.
// Hands are built pointing along +y (they turn to follow the forearm); feet point along +z (forward).
const LIMBSTYLE = {
  battery: { seg: 'rubber', band: '#c9a23a', hand: 'glove', foot: 'sneaker', footCol: '#e8473f' },   // classic cartoon gloves, red kicks
  charger: { seg: 'cable', hand: 'plug', foot: 'pad' },                                                // power-cord arms, plug-prong hands
  remote: { seg: 'capsule', hand: 'button', foot: 'block', handCol: '#e8473f' },                         // rubber-button hands, boxy feet
  earbud: { seg: 'wire', hand: 'bud', foot: 'tip' },                                                     // thin white wires, earbud-tip hands and feet
  doodle: { seg: 'ink', hand: 'scribble', foot: 'scribble' },                                            // pen-line limbs, scribbled loops
  crayon: { seg: 'wax', band: '#2a1d14', hand: 'mitten', foot: 'stub' },                                  // chunky wax with a paper band
  receipt: { seg: 'strip', hand: 'curl', foot: 'flat' },                                                 // flat paper strips, rolled-up hands
  bug: { seg: 'insect', hand: 'pincer', foot: 'claw', extraLegs: true },                                  // jointed insect legs, pincers, plus a middle pair
  moth: { seg: 'fuzzy', hand: 'paw', foot: 'paw' },                                                      // fuzzy, soft paws
  seed: { seg: 'twig', hand: 'leaf', foot: 'roots' },                                                    // twiggy limbs, leaf hands, root toes
  coin: { seg: 'metal', hand: 'mitten', foot: 'sneaker', footCol: '#ffffff' },                            // shiny copper, very new white shoes
  clip: { seg: 'wireMetal', hand: 'loop', foot: 'hook' },                                                // bent wire, loop hands, hooked feet
};
function limbSeg(st, len, r, m, t) {
  const g = new THREE.Group(); t.root.add(g);
  switch (st.seg) {
    case 'cable': mk(new THREE.CapsuleGeometry(r * 0.55, len, 6, 10), m, 0, 0, 0, g); for (const y of [-len / 2 + 0.02, len / 2 - 0.02]) mk(new THREE.CylinderGeometry(r * 0.85, r * 0.85, 0.05, 12), m, 0, y, 0, g); break;
    case 'wire': mk(new THREE.CapsuleGeometry(r * 0.38, len, 4, 8), m, 0, 0, 0, g); break;
    case 'wireMetal': mk(new THREE.CapsuleGeometry(r * 0.42, len, 4, 10), mat('#c9ced6', { m: 0.95, r: 0.2 }), 0, 0, 0, g); break;
    case 'metal': mk(new THREE.CapsuleGeometry(r, len, 6, 12), mat('#c87a3c', { m: 0.85, r: 0.28 }), 0, 0, 0, g); break;
    case 'wax': mk(new THREE.CapsuleGeometry(r * 1.2, len, 6, 12), m, 0, 0, 0, g); mk(new THREE.CylinderGeometry(r * 1.25, r * 1.25, len * 0.35, 14), mat(st.band || '#2a1d14', { r: 0.8 }), 0, 0, 0, g); break;
    case 'strip': mk(roundedBox(r * 2.6, len + r, r * 0.45, r * 0.2), m, 0, 0, 0, g); mk(new THREE.BoxGeometry(r * 2.65, 0.012, r * 0.5), mat('#a89f88'), 0, 0, 0, g); break;
    case 'insect': mk(new THREE.CapsuleGeometry(r * 0.55, len, 4, 8), m, 0, 0, 0, g); mk(GEO.sphere, m, 0, len / 2, 0, g).scale.setScalar(r * 1.1); break;
    case 'fuzzy': mk(new THREE.CapsuleGeometry(r * 1.05, len, 6, 10), m, 0, 0, 0, g); for (let k = 0; k < 5; k++) { const a = k * 2.1; mk(GEO.sphereLo, m, Math.cos(a) * r, -len / 2 + k / 4 * len, Math.sin(a) * r, g).scale.setScalar(r * 0.55); } break;
    case 'twig': mk(new THREE.CylinderGeometry(r * 0.55, r * 1.05, len + r, 8), m, 0, 0, 0, g); mk(GEO.sphereLo, m, r * 0.5, len * 0.1, 0, g).scale.setScalar(r * 0.5); break;
    case 'ink': mk(new THREE.CapsuleGeometry(r, len, 4, 8), m, 0, 0, 0, g); break;
    case 'rubber': mk(new THREE.CapsuleGeometry(r, len, 6, 12), m, 0, 0, 0, g); break;
    default: mk(new THREE.CapsuleGeometry(r, len, 6, 12), m, 0, 0, 0, g);
  }
  return { g };
}
function limbEnd(kind, isLeg, st, r, m, t, o) {
  const e = new THREE.Group(); t.root.add(e);
  const w = mat('#ffffff', { r: 0.4, cc: 0.6 }), k = r * (o.mitten || 1.55);
  switch (isLeg ? st.foot : st.hand) {
    case 'glove': { const pal = mk(GEO.sphere, w, 0, k * 0.4, 0, e); pal.scale.set(k * 1.25, k * 1.1, k * 0.95); mk(GEO.sphere, w, k * 0.75, k * 0.3, 0.02, e).scale.set(k * 0.42, k * 0.6, k * 0.42); mk(new THREE.TorusGeometry(k * 0.75, k * 0.22, 6, 16), w, 0, -k * 0.2, 0, e).rotation.x = Math.PI / 2; break; }
    case 'plug': { mk(roundedBox(k * 1.6, k * 1.2, k * 1.1, k * 0.25), m, 0, k * 0.4, 0, e); for (const x of [-0.4, 0.4]) mk(new THREE.BoxGeometry(k * 0.22, k * 1.1, k * 0.12), mat('#c9ccd1', { m: 0.9, r: 0.3 }), x * k, k * 1.3, 0, e); break; }
    case 'button': { const b = mk(new THREE.CylinderGeometry(k * 0.95, k * 0.95, k * 0.6, 18), mat(st.handCol || '#e8473f', { r: 0.6, cc: 0.4 }), 0, k * 0.3, 0, e); break; }
    case 'bud': { mk(GEO.sphere, m, 0, k * 0.4, 0, e).scale.set(k * 0.9, k * 1.1, k * 0.9); mk(new THREE.CylinderGeometry(k * 0.55, k * 0.55, 0.02, 16), mat('#8a8f98', { m: 0.6, r: 0.5 }), 0, k * 1.35, 0, e); break; }
    case 'scribble': { const s = mk(new THREE.TorusGeometry(k * 0.75, r * 0.45, 6, 18), m, 0, k * 0.5, 0, e); if (isLeg) { s.rotation.x = Math.PI / 2; s.position.set(0, 0, 0.03); } break; }
    case 'curl': { mk(new THREE.CylinderGeometry(k * 0.7, k * 0.7, k * 1.4, 14, 1, true), mat('#f4efe0', { r: 0.8, double: true }), 0, k * 0.5, 0, e).rotation.z = Math.PI / 2; break; }
    case 'pincer': { for (const sx of [-1, 1]) { const c = mk(new THREE.ConeGeometry(k * 0.35, k * 1.5, 8), m, sx * k * 0.3, k * 0.75, 0, e); c.rotation.z = -sx * 0.35; } break; }
    case 'paw': { mk(GEO.sphere, m, 0, isLeg ? 0 : k * 0.3, isLeg ? 0.02 : 0, e).scale.set(k * 1.2, k * (isLeg ? 0.8 : 1.1), k * (isLeg ? 1.5 : 1.1)); for (let j = 0; j < 4; j++) mk(GEO.sphereLo, m, Math.cos(j * 1.6) * k, (isLeg ? 0 : k * 0.3) + Math.sin(j * 2.2) * k * 0.6, Math.sin(j * 1.6) * k * 0.6, e).scale.setScalar(k * 0.45); break; }
    case 'leaf': { const l = mk(GEO.sphere, mat('#6fd157', { r: 0.6, cc: 0.3 }), 0, k * 0.75, 0, e); l.scale.set(k * 0.6, k * 1.2, k * 0.22); break; }
    case 'loop': { mk(new THREE.TorusGeometry(k * 0.7, r * 0.42, 6, 18), mat('#c9ced6', { m: 0.95, r: 0.2 }), 0, k * 0.7, 0, e); break; }
    case 'sneaker': { const c = mat(st.footCol || '#ffffff', { r: 0.5, cc: 0.5 }); mk(roundedBox(k * 1.5, k * 0.9, k * 2.6, k * 0.4), c, 0, 0, 0.05, e); mk(roundedBox(k * 1.6, k * 0.32, k * 2.7, k * 0.15), mat('#f4f1e8', { r: 0.7 }), 0, -k * 0.42, 0.05, e); break; }
    case 'pad': { mk(GEO.sphere, m, 0, 0, 0.03, e).scale.set(k * 1.35, k * 0.7, k * 1.8); break; }
    case 'block': { mk(roundedBox(k * 1.6, k * 1.0, k * 2.3, k * 0.3), m, 0, 0, 0.04, e); break; }
    case 'tip': { mk(new THREE.SphereGeometry(k * 1.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d9d9d4', { r: 0.6 }), 0, -k * 0.5, 0.02, e); break; }
    case 'stub': { mk(new THREE.CylinderGeometry(k * 1.05, k * 1.15, k * 1.0, 14), m, 0, -k * 0.1, 0.02, e); break; }
    case 'flat': { mk(roundedBox(k * 1.6, k * 0.3, k * 2.4, k * 0.12), m, 0, -k * 0.3, 0.05, e); break; }
    case 'claw': { for (const sx of [-1, 0, 1]) { const c = mk(new THREE.ConeGeometry(k * 0.25, k * 1.6, 6), m, sx * k * 0.45, -k * 0.3, k * 0.6, e); c.rotation.x = Math.PI / 2 + 0.3; } break; }
    case 'roots': { for (const a of [-0.7, 0, 0.7]) { const c = mk(new THREE.ConeGeometry(k * 0.3, k * 1.8, 6), m, Math.sin(a) * k * 0.8, -k * 0.4, Math.cos(a) * k * 0.8, e); c.rotation.set(Math.PI / 2 * Math.cos(a), 0, -Math.PI / 2 * Math.sin(a)); } mk(GEO.sphere, m, 0, 0, 0, e).scale.setScalar(k * 0.9); break; }
    case 'hook': { const h = mk(new THREE.TorusGeometry(k * 0.7, r * 0.42, 6, 14, Math.PI * 1.3), mat('#c9ced6', { m: 0.95, r: 0.2 }), 0, -k * 0.2, 0.04, e); h.rotation.y = Math.PI / 2; break; }
    case 'mitten': default: { const s = mk(GEO.sphere, st.seg === 'metal' ? mat('#c87a3c', { m: 0.85, r: 0.28 }) : m, 0, isLeg ? 0 : k * 0.2, isLeg ? 0.03 : 0, e); if (isLeg) s.scale.set(r * 1.65, r * 1.15, r * 2.1); else s.scale.setScalar(k); }
  }
  if (isLeg) {   // every foot rests with its lowest point on the sole line, so no foot sinks into what it stands on
    e.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(e), lift = -r * 0.8 - (box.min.y - e.position.y);
    for (const c of e.children) c.position.y += lift;
  }
  return e;
}
function addLimb(t, kind, side, ax, ay, az, l1, l2, o = {}) {
  const col = o.col || t.limbCol || '#3b2a20', m = mat(col, { r: 0.35, cc: 0.7 }), r = o.r || 0.085;
  const st = LIMBSTYLE[t.id] || {};
  const s1 = limbSeg(st, l1, r, m, t), s2 = limbSeg(st, l2, r, m, t);
  const end = limbEnd(kind, kind === 'leg', st, r, m, t, o);
  const A = new THREE.Vector3(ax, ay, az);
  const p1 = new THREE.Vector3(ax + side * 0.05, ay - l1, az), p2 = new THREE.Vector3(ax + side * 0.05, ay - l1 - l2, az + 0.03);
  t.limbs.push({ kind, side, A, l1, l2, r, p1, p2, o1: p1.clone(), o2: p2.clone(), s1, s2, end, Aw: new THREE.Vector3() });
}
// the bug's middle pair of legs: little jointed legs on its sides that scuttle with its walk
function addExtraLegs(t, y, half) {
  t.extraLegs = [];
  const m = mat(t.limbCol || '#1f4a26', { r: 0.35, cc: 0.7 });
  for (const sd of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sd * half, y, 0.02); t.wob.add(g);
    const a = mk(new THREE.CapsuleGeometry(0.03, 0.16, 4, 8), m, sd * 0.08, -0.02, 0, g); a.rotation.z = sd * 1.1;
    const b = mk(new THREE.CapsuleGeometry(0.025, 0.14, 4, 8), m, sd * 0.17, -0.12, 0, g); b.rotation.z = sd * 0.2;
    t.extraLegs.push({ g, sd });
  }
}
const addLegs = (t, hipY, spread, len = 0.26, o = {}) => { for (const sd of [-1, 1]) addLimb(t, 'leg', sd, sd * spread, hipY, 0, len * 0.5, len * 0.5, o); };
const addArms = (t, y, half, len = 0.34, o = {}) => { for (const sd of [-1, 1]) addLimb(t, 'arm', sd, sd * half, y, 0.02, len * 0.5, len * 0.5, o); };

// ---- faces: big glossy eyes, brows, blush, lots of mouths ----
function addFace(t, y, z, s = 1, o = {}) {
  const face = new THREE.Group(); face.position.set(0, y, z); t.body.add(face);
  const white = mat('#ffffff', { r: 0.12, cc: 1 }), black = mat('#120d0a', { r: 0.08, cc: 1 }), glint = mat('#ffffff', { em: '#ffffff' });
  const ink = mat(o.ink || '#2a1a12', { r: 0.4 });
  const gap = (o.gap || 0.17) * s, er = (o.eye || 0.135) * s;
  for (const sx of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(sx * gap, 0, 0); face.add(eye);
    const ball = mk(GEO.sphere, white, 0, 0, 0, eye, false); ball.scale.set(er, er * 1.12, er * 0.5);
    const pupil = new THREE.Group(); pupil.position.z = er * 0.38; eye.add(pupil);
    mk(GEO.sphere, black, 0, 0, 0, pupil, false).scale.set(er * 0.68, er * 0.76, er * 0.25);
    mk(GEO.sphere, glint, -er * 0.24, er * 0.3, er * 0.18, pupil, false).scale.setScalar(er * 0.22);
    mk(GEO.sphere, glint, er * 0.22, -er * 0.22, er * 0.18, pupil, false).scale.setScalar(er * 0.1);
    const joy = mk(new THREE.TorusGeometry(er * 0.62, er * 0.13, 6, 16, Math.PI), ink, 0, -er * 0.2, er * 0.45, eye, false); joy.visible = false;
    const xs = new THREE.Group(); eye.add(xs); xs.visible = false;
    for (const a of [0.8, -0.8]) mk(new THREE.BoxGeometry(er * 1.5, er * 0.28, er * 0.2), ink, 0, 0, er * 0.5, xs, false).rotation.z = a;
    const brow = new THREE.Group(); brow.position.set(0, er * 1.45, er * 0.3); eye.add(brow);
    const bm = mk(new THREE.CapsuleGeometry(er * 0.14, er * 0.7, 4, 8), ink, 0, 0, 0, brow, false); bm.rotation.z = Math.PI / 2;
    t.eyes.push({ eye, ball, pupil, joy, xs, brow, er, sx });
  }
  if (!o.noBlush) for (const sx of [-1, 1]) { const b = mk(new THREE.CircleGeometry(0.075 * s, 20), mat('#ff7aa0', { op: 0.32, r: 0.6 }), sx * gap * 1.55, -0.13 * s, 0.025, face, false); b.scale.y = 0.6; }
  const mouth = new THREE.Group(); mouth.position.set(0, -(o.mouthY || 0.2) * s, 0.02); face.add(mouth);
  const dark = mat('#5e1b1b', { r: 0.4, double: true }), tongue = mat('#ff7f8e', { r: 0.4, double: true }), line = o.mouthCol ? mat(o.mouthCol, { r: 0.5 }) : ink;
  const M = {};
  M.happy = new THREE.Group(); mouth.add(M.happy);
  mk(new THREE.CircleGeometry(0.08 * s, 20, Math.PI, Math.PI), dark, 0, 0.02 * s, 0, M.happy, false);
  mk(new THREE.CircleGeometry(0.045 * s, 16, Math.PI, Math.PI), tongue, 0, -0.025 * s, 0.003, M.happy, false);
  M.big = new THREE.Group(); mouth.add(M.big);
  mk(new THREE.CircleGeometry(0.115 * s, 24, Math.PI, Math.PI), dark, 0, 0.03 * s, 0, M.big, false);
  mk(new THREE.CircleGeometry(0.065 * s, 16, Math.PI, Math.PI), tongue, 0, -0.035 * s, 0.003, M.big, false);
  M.cat = new THREE.Group(); mouth.add(M.cat);
  for (const sx of [-1, 1]) mk(new THREE.TorusGeometry(0.035 * s, 0.013 * s, 6, 12, Math.PI), line, sx * 0.035 * s, 0.02 * s, 0, M.cat, false).rotation.z = Math.PI;
  M.sad = mk(new THREE.TorusGeometry(0.06 * s, 0.015 * s, 6, 16, Math.PI), line, 0, -0.04 * s, 0, mouth, false);
  M.shock = mk(new THREE.CircleGeometry(0.05 * s, 18), dark, 0, -0.01 * s, 0, mouth, false); M.shock.scale.y = 1.35;
  M.grit = mk(new THREE.CapsuleGeometry(0.016 * s, 0.09 * s, 4, 8), line, 0, 0, 0, mouth, false); M.grit.rotation.z = Math.PI / 2;
  M.ko = M.sad;
  t.mouths = M; for (const k in M) M[k].visible = false; M.happy.visible = true; t.face = face;
}

const LIMB = '#3b2a20';
function band(t, r, y, h, draw, w = 512) {
  const tex = canvasTex(w, 64, (x, W2, H2) => { x.clearRect(0, 0, W2, H2); draw(x, W2, H2); });
  const m = new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.4, clearcoat: 0.6, depthWrite: false });
  return mk(new THREE.CylinderGeometry(r, r, h, 48, 1, true), m, 0, y, 0, t.body, false);
}
const LIMBCOL = {"battery": "#2b2b33", "charger": "#c9c7bf", "remote": "#262a31", "earbud": "#d9d9d4", "crayon": "#b8561a", "receipt": "#bfb7a2", "bug": "#1f4a26", "moth": "#8e86a0", "seed": "#7a5128", "coin": "#9a5a24", "clip": "#8f98a3"};
const BUILD = {
  battery(t) {
    addLegs(t, 0.3, 0.14); addArms(t, 0.68, 0.36);
    mk(roundCyl(0.37, 0.62, 0.1), mat('#1c1c22', { r: 0.25, cc: 1 }), 0, 0.6, 0, t.body);
    mk(roundCyl(0.37, 0.34, 0.1), mat('#f0aa22', { r: 0.2, m: 0.35, cc: 1 }), 0, 1.04, 0, t.body);
    mk(roundCyl(0.13, 0.12, 0.04), mat('#d6d9de', { m: 0.9, r: 0.2 }), 0, 1.24, 0, t.body);
    mk(new THREE.TorusGeometry(0.37, 0.02, 8, 40), mat('#c27d12', { m: 0.5 }), 0, 0.9, 0, t.body).rotation.x = Math.PI / 2;
    for (const r of [0, Math.PI / 2]) mk(roundedBox(0.16, 0.035, 0.045, 0.015), mat('#7a4a08', { r: 0.4 }), 0.16, 1.215, 0.16, t.body).rotation.y = r;
    band(t, 0.376, 1.06, 0.2, (x, w, h) => { x.fillStyle = '#7a4a08'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; for (const u of [0.25, 0.75]) x.fillText('AA', u * w, 46); x.fillText('+', 0.0 * w + 14, 46); x.fillText('+', 0.5 * w, 46); });
    band(t, 0.376, 0.4, 0.1, (x, w, h) => { x.fillStyle = '#f0aa22'; x.fillRect(0, 26, w, 12); x.fillStyle = '#ffffff'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.fillText('1.5V', 0.5 * w, 40); });
    addFace(t, 0.66, 0.36, 1.265, { mouthCol: '#f3e6c8', ink: '#f3e6c8' });
  },
  charger(t) {
    addLegs(t, 0.28, 0.17); addArms(t, 0.62, 0.45);
    mk(roundedBox(0.92, 0.82, 0.72, 0.28, 4), mat('#f4f3ee', { r: 0.28, cc: 1 }), 0, 0.68, 0, t.body);
    for (const sx of [-1, 1]) mk(roundedBox(0.1, 0.26, 0.05, 0.025), mat('#c3c7cd', { m: 0.9, r: 0.2 }), sx * 0.17, 1.17, 0, t.body);
    mk(GEO.sphere, mat('#ff3b30', { em: '#ff2a1a', ei: 1.4 }), 0.3, 0.98, 0.36, t.body).scale.setScalar(0.035);
    mk(roundedBox(0.04, 0.12, 0.26, 0.02), mat('#2a2c31', { r: 0.4 }), 0.46, 0.62, 0, t.body);
    mk(roundedBox(0.045, 0.05, 0.18, 0.01), mat('#c3c7cd', { m: 0.9 }), 0.465, 0.62, 0, t.body);
    mk(new THREE.TorusGeometry(0.3, 0.012, 6, 32), mat('#d4d2ca'), 0, 1.06, 0, t.body).rotation.x = Math.PI / 2;
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.4, -0.34), new THREE.Vector3(0.1, 0.22, -0.62), new THREE.Vector3(0.45, 0.06, -0.8), new THREE.Vector3(0.8, 0.05, -0.55)]);
    mk(new THREE.TubeGeometry(curve, 24, 0.05, 8), mat('#ecebe6', { r: 0.3, cc: 0.6 }), 0, 0, 0, t.body);
    addFace(t, 0.7, 0.37, 1.265);
  },
  remote(t) {
    addLegs(t, 0.28, 0.13); addArms(t, 0.72, 0.31);
    mk(roundedBox(0.62, 1.12, 0.38, 0.18, 4), mat('#353a44', { r: 0.35, cc: 0.9 }), 0, 0.82, 0, t.body);
    const cols = ['#ff5a4d', '#4fd27a', '#ffd23f', '#4f9dff'];
    for (let k = 0; k < 4; k++) mk(GEO.sphere, mat(cols[k], { r: 0.25, cc: 1 }), -0.15 + (k % 2) * 0.3, 0.5 - Math.floor(k / 2) * 0.13, 0.18, t.body).scale.set(0.055, 0.055, 0.035);
    mk(GEO.sphere, mat('#ff3b30', { r: 0.25, cc: 1 }), 0, 1.25, 0.17, t.body).scale.set(0.06, 0.06, 0.035);
    mk(roundedBox(0.36, 0.06, 0.2, 0.03), mat('#5a0f12', { r: 0.05, cc: 1, op: 0.9 }), 0, 1.38, 0, t.body);
    for (const r of [0, Math.PI / 2]) mk(roundedBox(0.2, 0.065, 0.04, 0.02), mat('#6a707c', { r: 0.4 }), 0, 0.3, 0.18, t.body).rotation.z = r;
    mk(roundedBox(0.04, 0.3, 0.1, 0.02), mat('#6a707c', { r: 0.4 }), 0.315, 0.9, 0, t.body);
    addFace(t, 0.95, 0.2, 1.155, { mouthCol: '#e8e8e8', ink: '#e8e8e8' });
  },
  earbud(t) {
    addLegs(t, 0.26, 0.1, 0.28); addArms(t, 0.6, 0.38, 0.3);
    mk(GEO.capsule(0.12, 0.28), mat('#f8f8f6', { r: 0.15, cc: 1 }), 0, 0.42, 0, t.body);
    const bud = mk(GEO.sphere, mat('#fbfbf9', { r: 0.12, cc: 1 }), 0, 0.92, 0, t.body); bud.scale.set(0.5, 0.47, 0.45);
    mk(GEO.sphere, mat('#7d828b', { r: 0.6 }), -0.44, 0.96, 0, t.body).scale.set(0.06, 0.16, 0.15);
    for (let a = 0; a < 6; a++) for (let r2 = 0; r2 < 2; r2++) mk(GEO.sphereLo, mat('#3a3d42'), -0.475, 0.96 + Math.sin(a) * 0.06 * (r2 + 1), Math.cos(a) * 0.06 * (r2 + 1), t.body, false).scale.setScalar(0.012);
    mk(new THREE.CylinderGeometry(0.125, 0.125, 0.07, 20), mat('#c9ccd1', { m: 1, r: 0.2 }), 0, 0.27, 0, t.body);
    addFace(t, 0.92, 0.42, 1.265);
  },
  doodle(t) {
    const ink = '#2a55d0';
    addLegs(t, 0.4, 0.09, 0.4, { col: ink, r: 0.04 }); addArms(t, 0.78, 0.05, 0.4, { col: ink, r: 0.04, mitten: 1.6 });
    mk(GEO.capsule(0.045, 0.36), mat(ink, { r: 0.35 }), 0, 0.6, 0, t.body);
    const head = mk(roundCyl(0.42, 0.1, 0.04), mat('#fffdf4', { r: 0.7, cc: 0.1 }), 0, 1.12, 0, t.body); head.rotation.x = Math.PI / 2;
    mk(new THREE.TorusGeometry(0.42, 0.035, 8, 48), mat(ink, { r: 0.35 }), 0, 1.12, 0.0, t.body);
    for (let k = 0; k < 3; k++) mk(GEO.capsule(0.025, 0.12), mat(ink), -0.09 + k * 0.09, 1.6, 0, t.body).rotation.z = (k - 1) * 0.45;
    addFace(t, 1.14, 0.07, 1.21, { mouthCol: ink, ink, noBlush: false });
  },
  crayon(t) {
    addLegs(t, 0.28, 0.14); addArms(t, 0.62, 0.36);
    mk(roundCyl(0.34, 0.66, 0.08), mat('#f07a20', { r: 0.35, cc: 0.8 }), 0, 0.62, 0, t.body);
    band(t, 0.346, 0.62, 0.62, (x, w, h) => { x.fillStyle = 'rgba(80,30,0,0.55)'; for (let i = 0; i < w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 8, 7); x.lineTo(i + 16, 0); x.fill(); x.beginPath(); x.moveTo(i, h); x.lineTo(i + 8, h - 7); x.lineTo(i + 16, h); x.fill(); } x.fillStyle = 'rgba(80,30,0,0.75)'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText('CRAYON', 0.5 * w, 40); x.fillText('ORANGE', 0.28 * w, 40); x.fillText('ORANGE', 0.72 * w, 40); });
    for (const y of [0.38, 0.86]) mk(new THREE.TorusGeometry(0.345, 0.03, 8, 40), mat('#a94e12', { r: 0.4 }), 0, y, 0, t.body).rotation.x = Math.PI / 2;
    const tip = new THREE.LatheGeometry([new THREE.Vector2(0.34, 0), new THREE.Vector2(0.3, 0.12), new THREE.Vector2(0.17, 0.32), new THREE.Vector2(0.12, 0.36), new THREE.Vector2(0, 0.38)], 40);
    mk(tip, mat('#f8a050', { r: 0.4, cc: 0.6 }), 0, 0.95, 0, t.body);
    addFace(t, 0.62, 0.34, 1.232);
  },
  receipt(t) {
    addLegs(t, 0.28, 0.13); addArms(t, 0.75, 0.38);
    const tex = canvasTex(128, 200, (x, w, h) => {
      x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#9d9587'; for (let i = 0; i < 5; i++) { x.fillRect(18, 118 + i * 11, 36 + ((i * 37) % 40), 4); x.fillRect(96, 118 + i * 11, 14, 4); }
      x.fillRect(18, 176, 92, 2); x.font = 'bold 13px monospace'; x.fillText('TOTAL  9.99', 18, 190);
      for (let i = 0; i < 40; i++) if ((i * 7) % 3) x.fillRect(22 + i * 2, 194, 1 + (i % 2), 6);
    });
    const g = new THREE.BoxGeometry(0.76, 1.12, 0.07, 1, 12, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + Math.sin(p.getY(i) * 2.2) * 0.07);
    g.computeVertexNormals();
    const pm = mat('#f4efe0', { r: 0.6, cc: 0.3 });
    mk(g, [pm, pm, pm, pm, mat('#ffffff', { r: 0.6, cc: 0.3, map: tex }), pm], 0, 0.86, 0, t.body);
    addFace(t, 1.12, 0.1, 1.155);
  },
  bug(t) {
    addLegs(t, 0.3, 0.17, 0.28, {}); addArms(t, 0.62, 0.36, 0.3, {});
    addExtraLegs(t, 0.42, 0.4);
    for (const sx of [-1, 1]) { const sh2 = mk(GEO.sphere, mat('#9be08a', { r: 0.1, cc: 1, op: 0.45 }), sx * 0.2, 0.8, 0.05, t.body, false); sh2.scale.set(0.05, 0.2, 0.18); sh2.rotation.z = -sx * 0.3; }
    const shell = mk(GEO.sphere, mat('#3aa64a', { r: 0.12, cc: 1, m: 0.1 }), 0, 0.62, -0.08, t.body); shell.scale.set(0.48, 0.44, 0.5);
    mk(new THREE.BoxGeometry(0.014, 0.5, 0.62), mat('#1f5a28', { r: 0.4 }), 0, 0.74, -0.12, t.body).rotation.x = -0.25;
    const head = mk(GEO.sphere, mat('#265c30', { r: 0.2, cc: 1 }), 0, 0.82, 0.3, t.body); head.scale.set(0.36, 0.33, 0.3);
    for (const sx of [-1, 1]) { const a = mk(GEO.capsule(0.02, 0.32), mat('#2a1f18'), sx * 0.12, 1.22, 0.32, t.body); a.rotation.z = -sx * 0.5; mk(GEO.sphere, mat('#ffd23f', { cc: 1 }), sx * 0.21, 1.38, 0.32, t.body).scale.setScalar(0.055); }
    addFace(t, 0.84, 0.58, 1.155, { mouthCol: '#e4f2d4', ink: '#e4f2d4' });
  },
  moth(t) {
    addLegs(t, 0.3, 0.11); addArms(t, 0.68, 0.3, 0.3);
    const fuzz = mat('#c3bccf', { r: 0.7, cc: 0.3, sheen: 1, sheenColor: '#ffffff' });
    const body = mk(GEO.sphere, fuzz, 0, 0.74, 0, t.body); body.scale.set(0.38, 0.5, 0.34);
    const tuft = mk(GEO.sphere, mat('#f2eefa', { r: 0.9, sheen: 1 }), 0, 0.5, 0.18, t.body); tuft.scale.set(0.24, 0.16, 0.18);
    const wingM = mat('#ece4f7', { r: 0.4, cc: 0.6, double: true, sheen: 0.6 });
    t.wings = [];
    for (const sx of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(sx * 0.14, 0.88, -0.2); t.body.add(pivot);
      const wg = mk(new THREE.CircleGeometry(0.44, 28), wingM, sx * 0.4, 0.1, 0, pivot); wg.scale.set(1, 0.78, 1); wg.rotation.y = sx * 0.3;
      mk(new THREE.CircleGeometry(0.12, 16), mat('#b9a6d6', { double: true }), sx * 0.47, 0.13, sx * 0.02, pivot).rotation.y = sx * 0.3;
      t.wings.push(pivot);
    }
    for (const sx of [-1, 1]) { const a = mk(GEO.capsule(0.018, 0.32), mat('#5b5068'), sx * 0.13, 1.33, 0.05, t.body); a.rotation.z = -sx * 0.5; mk(GEO.sphere, fuzz, sx * 0.22, 1.49, 0.05, t.body).scale.setScalar(0.06); }
    addFace(t, 0.8, 0.33, 1.232);
  },
  seed(t) {
    addLegs(t, 0.28, 0.14); addArms(t, 0.62, 0.42);
    const s = mk(GEO.sphere, mat('#b07a42', { r: 0.3, cc: 0.9 }), 0, 0.72, 0, t.body); s.scale.set(0.45, 0.5, 0.4);
    mk(GEO.sphere, mat('#d9a066', { r: 0.4, cc: 0.6 }), -0.12, 0.85, 0.22, t.body).scale.set(0.12, 0.25, 0.1);
    for (const a of [-1.75, 1.75, 2.4, -2.4, Math.PI]) { const st = mk(GEO.sphere, mat('#5e3b1a', { r: 0.5 }), Math.sin(a) * 0.43, 0.72, Math.cos(a) * 0.38, t.body, false); st.scale.set(0.025, 0.4, 0.03); st.rotation.y = a; }
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.15, 0), new THREE.Vector3(-0.05, 1.35, 0), new THREE.Vector3(0.06, 1.52, 0)]);
    mk(new THREE.TubeGeometry(curve, 10, 0.04, 8), mat('#4c9a3c', { r: 0.4, cc: 0.6 }), 0, 0, 0, t.body);
    t.leaves = [];
    for (const sx of [-1, 1]) { const l = mk(GEO.sphere, mat('#6fd157', { r: 0.25, cc: 1 }), sx * 0.15 + 0.04, 1.55, 0, t.body); l.scale.set(0.17, 0.055, 0.09); l.rotation.z = sx * 0.4; t.leaves.push(l); }
    addFace(t, 0.74, 0.4, 1.232);
  },
  coin(t) {
    addLegs(t, 0.24, 0.17); addArms(t, 0.68, 0.5);
    const cg = new THREE.CylinderGeometry(0.56, 0.56, 0.2, 180, 1), cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), z = cp.getZ(i), d = Math.hypot(x, z); if (d > 0.5) { const a = Math.atan2(z, x), k = 1 + 0.02 * Math.cos(a * 70); cp.setX(i, x * k); cp.setZ(i, z * k); } }
    cg.computeVertexNormals();
    const c = mk(cg, mat('#d98c43', { m: 0.85, r: 0.25, cc: 0.8 }), 0, 0.76, 0, t.body); c.rotation.x = Math.PI / 2;
    const one = mk(new THREE.PlaneGeometry(0.5, 0.5), mat('#ffffff', { op: 0.6, map: canvasTex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#9a5a24'; x.font = 'bold 90px serif'; x.textAlign = 'center'; x.fillText('1', 64, 98); }) }), 0, 0.76, -0.105, t.body, false); one.rotation.y = Math.PI;
    mk(new THREE.TorusGeometry(0.48, 0.03, 10, 56), mat('#b56d2b', { m: 0.85, r: 0.3 }), 0, 0.76, 0.1, t.body);
    addFace(t, 0.8, 0.11, 1.32);
  },
  clip(t) {
    addLegs(t, 0.25, 0.13); addArms(t, 0.72, 0.3);
    const path = new THREE.CurvePath(), V = (x, y) => new THREE.Vector3(x, y, 0);
    const line = (a, b) => path.add(new THREE.LineCurve3(V(...a), V(...b)));
    const arc = (cx, cy, r, a0, a1) => { const pts = []; for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; pts.push(V(cx + Math.cos(a) * r, cy + Math.sin(a) * r)); } path.add(new THREE.CatmullRomCurve3(pts)); };
    line([0.13, 0.8], [0.13, 0.45]); arc(0, 0.45, 0.13, 0, -Math.PI); line([-0.13, 0.45], [-0.13, 1.2]);
    arc(0.045, 1.2, 0.175, Math.PI, 0); line([0.22, 1.2], [0.22, 0.38]); arc(-0.02, 0.38, 0.24, 0, -Math.PI); line([-0.26, 0.38], [-0.26, 0.95]);
    mk(new THREE.TubeGeometry(path, 160, 0.06, 12), mat('#d3dae2', { m: 1, r: 0.18, cc: 0.6 }), 0, 0, 0, t.body);
    addFace(t, 0.9, 0.12, 1.375, { eye: 0.145 });
  },
};

// ---- making a toy ----
function makeToy(id, look) {
  const root = new THREE.Group(), wob = new THREE.Group(), body = new THREE.Group();
  root.add(wob); wob.add(body);
  const t = { id, root, wob, body, limbs: [], eyes: [], mouths: {}, mood: 'happy',
    tilt: { x: 0, z: 0, vx: 0, vz: 0 }, sq: 1, sqv: 0, phase: Math.random() * 6, blink: rand(1, 4), yaw: 0, spin: 0, seed: Math.random() * 10,
    down: 0, lastPos: null, vel: new THREE.Vector3(), acc: new THREE.Vector3() };
  t.limbCol = LIMBCOL[id];
  BUILD[id](t);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  if (look) applyLook(t, look);
  root.traverse(o => { if (!o.isMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (m.isMeshPhysicalMaterial && !m.transparent && !m.userData.shiny) { m.clearcoat = Math.max(m.clearcoat, 0.75); m.clearcoatRoughness = 0.12; m.roughness = Math.min(m.roughness, 0.55); m.userData.shiny = true; } } });
  for (let i = 0; i < 40; i++) toyTick(t, 1 / 60, {});
  return t;
}
const EYES_FOR = { big: 'joy' };
const BROWS = { happy: [0, 0], big: [0.1, 0.1], cat: [0, 0], sad: [-0.05, 0.45], shock: [0.18, 0], grit: [-0.06, -0.5], ko: [0, 0] };
function setMood(t, m) {
  if (t.mood === m) return; t.mood = m;
  for (const k in t.mouths) t.mouths[k].visible = false;
  (t.mouths[m] || t.mouths.happy).visible = true;
  for (const e of t.eyes) {
    const ko = m === 'ko', joy = EYES_FOR[m] === 'joy';
    e.xs.visible = ko; e.joy.visible = joy && !ko; e.ball.visible = e.pupil.visible = !ko && !joy;
    const [lift, tilt] = BROWS[m] || BROWS.happy;
    e.brow.position.y = e.er * (1.45 + lift * 3); e.brow.rotation.z = -e.sx * tilt; e.brow.visible = !['happy', 'cat'].includes(m);
  }
}
function toyHit(t, dx, dz, p = 1) {             // a knock from direction (dx, dz) in world space
  const c = Math.cos(-t.yaw), s = Math.sin(-t.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c;
  t.tilt.vx += lz * 12 * p; t.tilt.vz -= lx * 12 * p; t.sqv -= 3.6 * p;   // v4.13: hits flop the body further
  hitStyle(t, p);
  for (const L of t.limbs) { L.o2.x -= lx * 0.06 * p; L.o2.z -= lz * 0.06 * p; L.o1.x -= lx * 0.03 * p; L.o1.z -= lz * 0.03 * p; }
}
function toySquash(t, a = 1) { t.sqv -= 4 * a; }
function knockDown(t, dx, dz, secs = 0.9) { t.down = Math.max(t.down, secs); toyHit(t, dx || rand(-1, 1), dz || rand(-1, 1), 1.4); }

// s: {moving, speed (0..1), look [x,y], cheer, flail, carry, face (yaw), limp (0..1)}
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _tg1 = new THREE.Vector3(), _tg2 = new THREE.Vector3(), _tgS = new THREE.Vector3();
function toyTick(t, dt, s = {}) {
  dt = Math.min(dt, 1 / 30);
  if (dt <= 0) return;
  const sp = s.speed ?? (s.moving ? 1 : 0);
  t.spd = s.moving ? sp : 0;                  // for outfits that react (the cape)
  if (s.face != null) { let d = s.face - t.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); t.yaw += d * Math.min(1, dt * 16); }   // snappier turning
  t.root.rotation.y = t.yaw + t.spin;
  // how the toy itself is moving in the world (for inertia on the limbs)
  const wp = t.root.getWorldPosition(_d);
  if (t.lastPos) { const nv = wp.clone().sub(t.lastPos).divideScalar(dt); t.acc.copy(nv).sub(t.vel).divideScalar(dt); t.vel.copy(nv); }
  else t.lastPos = new THREE.Vector3();
  t.lastPos.copy(wp);
  const sc = t.root.scale.x || 1;
  // body: a pendulum held up by muscles; when down, gravity tips it over
  t.down = Math.max(0, t.down - dt);
  const limp = Math.max(s.limp || 0, t.down > 0 ? 1 : 0);
  let lean = s.moving && !limp ? 0.16 * sp : 0; const k = limp ? 0 : 62, damp = limp ? 2.5 : 5.2;   // v4.13: a softer, bouncier spring (party-brawler wobble)
  // momentum pushes on the spring itself, so starts, stops and turns overshoot and wobble back (like a stuffed toy)
  let pushX = 0, pushZ = 0;
  if (!limp && t.acc) { t.accS = t.accS || new THREE.Vector3(); t.accS.lerp(t.acc, 0.15); const ca = Math.cos(t.yaw), sa = Math.sin(t.yaw), fw = t.accS.x * sa + t.accS.z * ca, sd = t.accS.x * ca - t.accS.z * sa;
    pushX = clamp(-fw * 0.45, -20, 20); pushZ = clamp(sd * 0.45, -16, 16); }
  if (!limp) { if (s.dash) lean = 0.45; else if (s.brace) lean = -0.28; else if (s.air) lean = 0.12; else if (s.punch) lean = 0.22; }
  const G = 14;
  for (const ax of ['x', 'z']) {
    const v = ax + '', vv = 'v' + ax, target = ax === 'x' ? lean : 0;
    let acc = -k * (t.tilt[v] - target) - damp * t.tilt[vv] + (ax === 'x' ? pushX : pushZ);
    if (limp) { acc += G * Math.sin(t.tilt[v]) + (Math.abs(t.tilt[v]) < 0.05 ? (Math.random() - 0.5) * 20 : 0); }
    t.tilt[vv] += acc * dt; t.tilt[v] += t.tilt[vv] * dt;
    if (Math.abs(t.tilt[v]) > 1.45) { t.tilt[v] = Math.sign(t.tilt[v]) * 1.45; t.tilt[vv] *= -0.25; }
  }
  t.wob.rotation.set(t.tilt.x, 0, t.tilt.z);
  // each toy's own walk and idle, and a woozy circle when dizzy
  { const gp = limp ? [0, 0, 0, 0] : gaitPose(t, s.moving, sp); t.wob.rotation.x += gp[0]; t.wob.rotation.z += gp[1]; t.wob.position.set(0, gp[2], 0); t.root.rotation.y += gp[3]; }
  if (s.dizzy) { t.wob.rotation.x += Math.cos(T * 7) * 0.22; t.wob.rotation.z += Math.sin(T * 7) * 0.22; }
  if (s.shiver && !limp) { t.wob.rotation.z += Math.sin(T * 61) * 0.05; t.wob.position.x += Math.sin(T * 47) * 0.02; }    // shivering in the fan's wind
  if (s.struggle && !limp) { t.wob.rotation.z += Math.sin(T * 13) * 0.2; t.wob.rotation.x += Math.abs(Math.sin(T * 6.5)) * 0.15; }   // feet stuck in glue: tugging side to side
  if (t.emote && ['wave', 'cheer'].includes(t.emote.kind)) s = Object.assign({}, s, { cheer: true });
  s = Object.assign({}, s);
  t.sqv += (-140 * (t.sq - 1) - 9 * t.sqv) * dt; t.sq += t.sqv * dt;
  t.phase += dt * (6 + 10 * sp) * (s.moving && !limp ? 1 : 0);
  const step = s.moving && !limp ? Math.abs(Math.sin(t.phase)) * 0.05 * sp : Math.sin(T * 2.2 + t.seed) * 0.012;
  const vy = t.vel ? t.vel.y / sc : 0, stretch = clamp(Math.abs(vy) * 0.035, 0, 0.28);
  const q = clamp(t.sq + step + stretch, 0.55, 1.55); t.wob.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q));
  // every body move happens HERE, before the arms and legs are attached, so they can never lag behind the body
  moveStyle(t, s, sp, dt, limp); quirkTick(t, s, dt, limp); moodPose(t, s, dt, limp); stanceTick(t, s, dt, limp);
  if (t.rolling) s.air = true;
  // momentum: the body tips with how it's speeding up, braking and turning (smoothed), so starts and stops have weight
  if (!limp && t.acc) { const ca = Math.cos(t.yaw), sa = Math.sin(t.yaw), fw = t.accS.x * sa + t.accS.z * ca, sd = t.accS.x * ca - t.accS.z * sa; t.wob.rotation.x += clamp(-fw * 0.004, -0.12, 0.12); t.wob.rotation.z += clamp(sd * 0.004, -0.1, 0.1); }
  actTick(t, dt); hitFxTick(t, dt); coinRollFinal(t);
  if (t.emote && t.emote.kind === 'taunt' && t.emoteArm) s.quirkArm = t.emoteArm;
  if (s.dance) danceTick(t, s.dance);
  if (s.lose) loseTick(t);
  if (t.extraLegs) for (const X of t.extraLegs) X.g.rotation.x = s.moving && !limp ? Math.sin(t.phase * 2 + X.sd) * 0.6 : Math.sin(T * 2 + X.sd) * 0.08;
  if (t.aura && t.aura.sleepy && !limp) { t.wob.rotation.x += 0.18 + Math.sin(T * 1.5) * 0.04; t.wob.position.y -= 0.03; }   // nodding off
  t.wob.updateMatrix();
  // swings, flips and lean-backs turn the body around its feet: lift it so no part of the body goes below the ground
  if (!limp && !(t.coinR && t.coinR.r > 0.05)) {      // (a rolling coin is placed on his edge exactly, by coinRollFinal)
    if (!t.bodyBox) { t.wob.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(t.wob.matrixWorld).invert(), bb = new THREE.Box3(); t.body.traverse(o => { if (o.isMesh && o.geometry) { o.geometry.computeBoundingBox(); bb.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld))); } }); t.bodyBox = bb; }
    let low = 0; const b = t.bodyBox;
    for (let i = 0; i < 8; i++) { _d.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(t.wob.matrix); low = Math.min(low, _d.y); }
    if (low < -0.02) { t.wob.position.y -= low + 0.02; t.wob.updateMatrix(); }
  }
  // limbs: verlet chains with gravity, inertia, and muscles pulling toward a pose
  const cy = Math.cos(-t.yaw), sy = Math.sin(-t.yaw);
  const ax = (t.acc.x * cy - t.acc.z * sy) / sc, az = (t.acc.x * sy + t.acc.z * cy) / sc, ay = t.acc.y / sc;
  const grav = -9.8 / sc, mus = limp ? 0.015 : s.flail ? 0.12 : 0.32;
  const sub = 2, h = dt / sub;
  for (const L of t.limbs) {
    L.Aw.copy(L.A).applyMatrix4(t.wob.matrix);
    const A = L.Aw, sd = L.side, ph = t.phase + (sd > 0 ? Math.PI : 0), sw = Math.sin(ph) * sp * (s.moving ? 1 : 0);
    const arm = L.kind !== 'leg';
    L.tgt = arm && !limp && !!(t.holdTo || (t.strikeTo && sd === (t.strikeSide || 1)) || t.grabFwd);
    if (L.tgt) {
      // hands on a real target: both hands hold the toy being carried, the striking arm reaches the toy it hits,
      // and a grab at nothing still lunges both arms out (targets are in the root's space; limbs are rubbery, so a bit of stretch is fine)
      const P = t.holdTo ? _tg2.copy(t.holdTo).add(_tgS.set(sd * 0.36, 0, -0.1)) : t.strikeTo && sd === (t.strikeSide || 1) ? _tg2.copy(t.strikeTo) : _tg2.set(A.x - sd * 0.06, A.y + 0.05, A.z + (L.l1 + L.l2) * 1.25);
      const hit = !t.holdTo && !!t.strikeTo; L.cap = hit ? 4.6 : t.holdTo ? 2.5 : 3.2;   // v4.15: carrying stays a softer stretch, even while reeling someone in   // noodle arms: they stretch to reach (a punch snaps out further)
      _tgS.subVectors(P, A); const reach = (L.l1 + L.l2) * (hit ? 3.6 : t.holdTo ? 2.3 : 2.4), d = _tgS.length(); if (d > reach) P.copy(A).addScaledVector(_tgS, reach / d);
      _tg1.copy(A).lerp(P, 0.5); _tg1.y += 0.06; _tg1.x += sd * 0.06;
    } else if (!arm && s.air && !limp) {                       // in the air: knees tucked up
      _tg1.set(A.x + sd * 0.05, A.y - L.l1 * 0.55, A.z + L.l1 * 0.7); _tg2.set(A.x + sd * 0.05, A.y - L.l1 * 0.6 - L.l2 * 0.55, A.z + 0.08);
    } else if (!arm && s.hang) {                         // hanging off a ledge: legs kick
      const kk = Math.sin(T * 14 + sd * 2) * 0.12;
      _tg1.set(A.x + sd * 0.04, A.y - L.l1, A.z + kk); _tg2.set(A.x + sd * 0.05, A.y - L.l1 - L.l2, A.z - kk * 1.5);
    } else if (arm && s.punch && !limp && sd === (t.punchSide || 1)) {   // the jabbing arm shoots forward
      _tg1.set(A.x + sd * 0.02, A.y + 0.06, A.z + L.l1); _tg2.set(A.x - sd * 0.04, A.y + 0.1, A.z + L.l1 + L.l2);
    } else if (arm && s.punch && !limp) {                // the other arm guards the face
      _tg1.set(A.x + sd * 0.1, A.y - 0.04, A.z + 0.08); _tg2.set(A.x + sd * 0.02, A.y + 0.16, A.z + 0.22);
    } else if (arm && s.dash && !limp) {                 // dashing: arms swept back
      _tg1.set(A.x + sd * 0.1, A.y - 0.04, A.z - L.l1 * 0.8); _tg2.set(A.x + sd * 0.16, A.y + 0.06, A.z - L.l1 - L.l2 * 0.9);
    } else if (arm && s.air && !limp && !s.carry) {      // jumping: arms thrown up and out
      _tg1.set(A.x + sd * L.l1 * 0.7, A.y + L.l1 * 0.6, A.z); _tg2.set(A.x + sd * (L.l1 * 0.7 + L.l2 * 0.5), A.y + L.l1 * 0.6 + L.l2 * 0.7, A.z + 0.05);
    } else if (arm && s.think && !s.moving && sd === 1) {   // thinking: one hand scratching the head
      const sc2 = Math.sin(T * 9) * 0.03;
      _tg1.set(A.x + sd * 0.18, A.y + 0.05, A.z + 0.1); _tg2.set(A.x - sd * 0.05 + sc2, A.y + 0.38, A.z + 0.12);
    } else if (arm && s.brace && !limp) {                // bracing against wind or a tilt: arms forward, gripping
      _tg1.set(A.x + sd * 0.06, A.y - 0.1, A.z + L.l1 * 0.85); _tg2.set(A.x + sd * 0.02, A.y - 0.05, A.z + L.l1 + L.l2 * 0.9);
    } else if (arm && s.quirkArm && !limp && (quirkArm(s.quirkArm, L, A, sd, _tg1, _tg2) || stanceArm(s.quirkArm, L, A, sd, _tg1, _tg2))) {
      // an idle routine or taunt is posing this arm
    } else if (L.kind === 'leg') {
      _tg1.set(A.x + sd * (s.wideLegs ? 0.1 : 0.02), A.y - L.l1, A.z + sw * 0.12);
      _tg2.set(A.x + sd * 0.03, Math.max(0.02, A.y - L.l1 - L.l2) + Math.max(0, Math.cos(ph)) * 0.09 * sp * (s.moving ? 1 : 0), A.z + sw * 0.22 + 0.04);
    } else if (s.cheer) {
      const wv = Math.sin(T * 14 + sd) * 0.08;
      _tg1.set(A.x + sd * 0.14, A.y + L.l1 * 0.8, A.z); _tg2.set(A.x + sd * (0.2 + wv), A.y + L.l1 * 0.8 + L.l2, A.z + 0.05);
    } else if (s.carry) {
      _tg1.set(A.x + sd * 0.02, A.y + 0.08, A.z + L.l1); _tg2.set(A.x - sd * 0.04, A.y + 0.22, A.z + L.l1 + L.l2);
    } else if (s.flail) {
      const f = Math.sin(T * 22 + sd * 2 + t.seed), g = Math.cos(T * 19 + sd);
      _tg1.set(A.x + sd * (0.2 + f * 0.1), A.y + 0.1 + g * 0.1, A.z + f * 0.1); _tg2.set(A.x + sd * (0.35 + g * 0.1), A.y + 0.25 + f * 0.15, A.z + g * 0.15);
    } else {
      _tg1.set(A.x + sd * 0.07, A.y - L.l1 * 0.95, A.z - sw * 0.1); _tg2.set(A.x + sd * 0.1, A.y - L.l1 * 0.95 - L.l2, A.z - sw * 0.2 + 0.05);
    }
    for (let i = 0; i < sub; i++) {
      for (const [p, o, tg, w] of [[L.p1, L.o1, _tg1, 0.6], [L.p2, L.o2, _tg2, 1]]) {
        const vx = (p.x - o.x) * 0.97, vy = (p.y - o.y) * 0.97, vz = (p.z - o.z) * 0.97;
        o.copy(p);
        p.x += vx - ax * h * h * w; p.y += vy + (grav - ay) * h * h; p.z += vz - az * h * h * w;
        p.lerp(tg, mus);
      }
      for (let it = 0; it < 3; it++) {
        // keep the lengths
        _d.subVectors(L.p1, A); let d = _d.length() || 1e-4; L.p1.copy(A).addScaledVector(_d, L.l1 / d);
        _d.subVectors(L.p2, L.p1); d = _d.length() || 1e-4; L.p2.copy(L.p1).addScaledVector(_d, L.l2 / d);
      }
      const floor = (s.ground != null ? s.ground : -(t.root.position.y / sc)) + L.r * 0.8;   // s.ground: where the toy stands (the tile top on the board)
      if (L.p2.y < floor) L.p2.y = floor; if (L.p1.y < floor) L.p1.y = floor;
    }
    if (L.tgt) { L.p1.lerp(_tg1, 0.6); L.p2.lerp(_tg2, 0.6); }          // aimed at something: the hand goes there (the arm stretches)
    // place the meshes
    const seg = (S, a, b) => { _d.subVectors(b, a); S.g.position.copy(a).add(b).multiplyScalar(0.5); _q.setFromUnitVectors(_up, _d.normalize()); S.g.quaternion.copy(_q); S.g.scale.y = 1; };
    seg(L.s1, A, L.p1); seg(L.s2, L.p1, L.p2);
    L.end.position.copy(L.p2);
    if (L.kind === 'leg') { L.end.rotation.set(0, 0, 0); L.end.position.z += 0.03; } else L.end.quaternion.copy(L.s2.g.quaternion);   // hands turn with the forearm
  }
  tuckLimbs(t);                                                   // Coin rolling: arms and legs tucked in
  auraTick(t, s, dt);
  if (t.wings) t.wings.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * (0.3 + Math.sin(T * (s.moving ? 22 : 5) + t.seed) * (s.moving ? 0.6 : 0.2)));
  if (t.leaves) t.leaves.forEach((l, i) => l.rotation.z = (i ? 1 : -1) * 0.4 + Math.sin(T * 3 + i) * 0.15);
  // eyes: look and blink
  const EP = EYEPERS[t.id] || { lid: 1, blink: 1, pupil: 1 };
  t.blink -= dt; const closed = t.blink < 0.1;
  if (t.blink < 0) t.blink = rand(1.5, 4.5) * EP.blink;
  if (!s.look && !s.moving) { t.glanceT = (t.glanceT || 0) - dt; if (t.glanceT <= 0) { t.glanceT = rand(1.2, 3.5); t.glance = Math.random() < 0.55 ? [0, 0] : [rand(-1, 1), rand(-0.4, 0.5)]; } }
  const lk = s.look || (s.moving ? [0, 0] : t.glance || [0, 0]);
  for (const e of t.eyes) {
    if (!e.ball.visible) continue;
    const lid = ['shock', 'big'].includes(t.mood) ? Math.max(EP.lid, 1) : EP.lid;   // sleepy lids open wide when surprised
    e.ball.scale.y = e.er * 1.12 * (closed ? 0.1 : lid); e.ball.position.y = -(1 - lid) * e.er * 0.35; e.pupil.visible = !closed;
    const big = t.mood === 'shock' ? 0.7 : 1;
    e.pupil.position.x = lk[0] * e.er * 0.3; e.pupil.position.y = lk[1] * e.er * 0.3 - (1 - lid) * e.er * 0.3; e.pupil.scale.set(big * EP.pupil, big * EP.pupil * Math.min(1, lid + 0.15), big * EP.pupil);
  }
}

// ---- looks: colour variants, hats, victory dances ----
const TINTS = [null, '#3fb3a6', '#ff7fae', '#9b7bff', '#f2c230', '#5fa8ff', '#6fd157', '#d42a48', '#2a2f66', '#dfe5ee', '#8fe3c4', '#b0753a', '#e8b84a'];
const TINTNAME = ['Classic', 'Teal', 'Pink', 'Purple', 'Gold', 'Blue', 'Lime', 'Ruby', 'Midnight', 'Chrome', 'Mint', 'Bronze', 'Gold Leaf'];
const METAL_TINTS = { Chrome: [1, 0.18], Bronze: [0.7, 0.32], 'Gold Leaf': [0.75, 0.25] };   // shiny metal paints: [metalness, roughness] (less than full metal keeps the colour readable)
const FREE_TINTS = 7;                    // the rest are sold in the toy shop (shop.js)
const MAINCOL = { battery: '1c1c22', charger: 'f4f3ee', remote: '353a44', earbud: 'fbfbf9', doodle: '2a55d0', crayon: 'f07a20', receipt: 'f4efe0', bug: '3aa64a', moth: 'c3bccf', seed: 'b07a42', coin: 'd98c43', clip: 'd3dae2' };
const HATS = ['none', 'party', 'bow', 'crown', 'chef', 'tophat', 'beanie', 'flower', 'cap', 'cowboy', 'pirate', 'propeller', 'viking', 'wizard', 'halo', 'grad', 'bunny', 'antenna', 'unicorn', 'rainbow'];
const HATNAME = { none: 'No hat', party: 'Party hat', bow: 'Bow', crown: 'Crown', chef: 'Chef hat', tophat: 'Top hat', beanie: 'Beanie', flower: 'Flower', cap: 'Cap',
  cowboy: 'Cowboy hat', pirate: 'Pirate hat', propeller: 'Propeller cap', viking: 'Viking helmet', wizard: 'Wizard hat', halo: 'Halo', grad: 'Graduation cap', bunny: 'Bunny ears', antenna: 'Bobble antennae', unicorn: 'Unicorn horn', rainbow: 'Rainbow' };
const FREE_HATS = 9;
// v4.12 outfits: a second slot, worn on the body
const FITS = ['none', 'scarf', 'bowtie', 'backpack', 'cape', 'medal', 'wings', 'jetpack'];
const FITNAME = { none: 'No outfit', scarf: 'Scarf', bowtie: 'Bow tie', backpack: 'Backpack', cape: 'Hero cape', medal: 'Gold medal', wings: 'Fairy wings', jetpack: 'Jetpack' };
const FREE_FITS = 2;
const HEADTOP = { battery: 1.29, charger: 1.1, remote: 1.4, earbud: 1.38, doodle: 1.55, crayon: 1.34, receipt: 1.44, bug: 1.14, moth: 1.25, seed: 1.22, coin: 1.33, clip: 1.42 };
const DANCE = { battery: 'hop', charger: 'wiggle', remote: 'spin', earbud: 'flip', doodle: 'twirl', crayon: 'hop', receipt: 'wiggle', bug: 'spin', moth: 'twirl', seed: 'flip', coin: 'spin', clip: 'wiggle' };
function randomLook() { return { hat: Math.random() < 0.5 ? 'none' : pick(HATS.slice(1)), tint: Math.random() < 0.6 ? 0 : randi(1, TINTS.length - 1), fit: Math.random() < 0.6 ? 'none' : pick(FITS.slice(1)) }; }
function applyLook(t, look) {
  const tint = TINTS[look.tint || 0];
  if (tint) {
    const main = MAINCOL[t.id], limb = (LIMBCOL[t.id] || '').replace('#', '').toLowerCase();
    const dark = new THREE.Color(tint).multiplyScalar(0.55);
    t.root.traverse(o => {
      if (!o.isMesh) return;
      const mc = new THREE.Color('#' + main), lc = limb ? new THREE.Color('#' + limb) : null;
      const near = (a, b) => b && Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 0.02;
      const swap = m => { if (!m.color) return m; if (near(m.color, mc)) { m = m.clone(); m.color.set(tint); const mr = METAL_TINTS[TINTNAME[look.tint]]; if (mr) { m.metalness = mr[0]; m.roughness = mr[1]; } } else if (near(m.color, lc)) { m = m.clone(); m.color.copy(dark); } return m; };
      o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
    });
  }
  if (look.hat && look.hat !== 'none') { const h = makeHat(look.hat); h.position.y = HEADTOP[t.id] || 1.3; if (t.id === 'seed') h.position.z = 0.12; t.body.add(h); h.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
  if (look.fit && look.fit !== 'none') { const f = makeFit(t, look.fit); if (f) { t.body.add(f); f.traverse(o => { if (o.isMesh) o.castShadow = true; }); } }
}
// an outfit, fitted to this toy's body: rays find the body's surface at the right heights
function makeFit(t, kind) {
  t.root.updateMatrixWorld(true);
  const skip = new Set(); for (const L of t.limbs) for (const o of [L.s1, L.s2, L.end]) o && o.traverse && o.traverse(m => skip.add(m));   // arms and legs don't count
  (t.extraLegs || []).forEach(o => o && o.traverse && o.traverse(m => skip.add(m)));
  const meshes = []; t.body.traverse(o => { if (o.isMesh && !skip.has(o) && !(o.material && o.material.transparent)) meshes.push(o); });
  const inv = new THREE.Matrix4().copy(t.body.matrixWorld).invert(), bb = new THREE.Box3();
  for (const o of meshes) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld))); }
  const top = HEADTOP[t.id] || 1.3, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, rc = new THREE.Raycaster();
  // distance from the body's middle to its skin at height y, looking along (dx, dz)
  const skin = (y, dx, dz) => {
    const o = new THREE.Vector3(cx + dx * 4, y, cz + dz * 4).applyMatrix4(t.body.matrixWorld), d = new THREE.Vector3(-dx, 0, -dz).transformDirection(t.body.matrixWorld);
    rc.set(o, d); const h = rc.intersectObjects(meshes, false)[0];
    if (!h) return dx ? (bb.max.x - bb.min.x) / 2 : (bb.max.z - bb.min.z) / 2;
    const p = h.point.applyMatrix4(inv); return Math.hypot(p.x - cx, p.z - cz);
  };
  const g = new THREE.Group(); g.position.set(cx, 0, cz);
  if (kind === 'scarf') {
    const y = top * 0.66, rx = Math.min(skin(y, 1, 0), skin(y, -1, 0)) + 0.03, rz = Math.max(skin(y, 0, 1), skin(y, 0, -1)) + 0.03;
    const red = mat('#e8473f', { r: 0.85, sheen: 1, sheenColor: '#ffb0a0' }), wht = mat('#f4f1e8', { r: 0.9, sheen: 1 });
    const ring = mk(new THREE.TorusGeometry(1, 0.075, 10, 32), red, 0, y, 0, g); ring.rotation.x = Math.PI / 2; ring.scale.set(rx, rz, 1.4);
    for (const [k, c] of [[0, red], [1, wht], [2, red]]) { const tail = mk(roundedBox(0.14, 0.12, 0.05, 0.02), c, rx * 0.45 + k * 0.01, y - 0.1 - k * 0.11, rz + 0.02, g); tail.rotation.z = 0.12; }
  }
  if (kind === 'bowtie') {
    const y = top * 0.6, z = skin(y, 0, 1) + 0.03, red = mat('#e8473f', { r: 0.35, cc: 0.9 });
    for (const sx of [-1, 1]) { const w = mk(new THREE.ConeGeometry(0.09, 0.16, 4), red, sx * 0.08, y, z, g); w.rotation.z = sx * Math.PI / 2; w.scale.set(1, 1, 0.45); }
    mk(GEO.sphere, mat('#b8302a', { cc: 0.9 }), 0, y, z + 0.01, g).scale.setScalar(0.045);
  }
  if (kind === 'backpack') {
    const y = top * 0.48, z = skin(y, 0, -1), w = clamp((bb.max.x - bb.min.x) * 0.55, 0.32, 0.55), h = top * 0.38;
    const bag = mat('#3d7be0', { r: 0.7, sheen: 0.6 }), trim = mat('#f2c230', { r: 0.5 });
    mk(roundedBox(w, h, 0.22, 0.07), bag, 0, y, -z - 0.1, g);
    mk(roundedBox(w * 0.75, h * 0.42, 0.08, 0.04), bag, 0, y - h * 0.18, -z - 0.24, g);            // the front pocket
    mk(roundedBox(w * 0.8, 0.03, 0.05, 0.01), trim, 0, y - h * 0.02, -z - 0.27, g);                 // its zip
    mk(roundedBox(w * 1.02, h * 0.28, 0.24, 0.06), mat('#2c5fb8', { r: 0.7, sheen: 0.6 }), 0, y + h * 0.4, -z - 0.1, g);   // the flap
  }
  if (kind === 'cape') {
    const yt = top * 0.72, z = skin(yt, 0, -1), w = clamp((bb.max.x - bb.min.x) * 0.95, 0.45, 0.9), len = Math.max(0.5, yt - 0.12);
    const geo = new THREE.PlaneGeometry(1, 1, 6, 8), pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) { const u = pos.getX(k), v = pos.getY(k) + 0.5; pos.setX(k, u * (0.75 + 0.5 * (1 - v))); pos.setZ(k, -Math.cos(u * Math.PI) * 0.12 - (1 - v) * 0.18); }   // flared at the bottom, curved round the back
    geo.computeVertexNormals();
    const cape = new THREE.Group(); cape.position.set(0, yt, -z - 0.03); g.add(cape);
    const c = mk(geo, mat('#c8243a', { r: 0.6, sheen: 1, sheenColor: '#ff8090', double: true }), 0, -len / 2, 0, cape); c.scale.set(w, len, 1);
    mk(new THREE.TorusGeometry(Math.max(skin(yt, 1, 0), 0.15) + 0.02, 0.035, 8, 24), mat('#f2c230', { m: 0.8, r: 0.3 }), 0, 0, z + 0.03, cape).rotation.x = Math.PI / 2;   // the collar
    c.onBeforeRender = () => { cape.rotation.x = 0.18 + Math.sin(T * 3 + t.seed) * 0.06 + Math.min(0.5, (t.spd || 0) * 0.35); };   // flaps, more when running
  }
  // v4.16 shop outfits
  if (kind === 'medal') {
    const y = top * 0.5, z = skin(y, 0, 1) + 0.03;
    for (const sx of [-1, 1]) { const r = mk(roundedBox(0.05, 0.2, 0.02, 0.008), mat(sx < 0 ? '#3d7be0' : '#e8473f', { r: 0.7 }), sx * 0.04, y + 0.12, z - 0.005, g); r.rotation.z = sx * 0.35; }
    mk(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 24), mat('#f2c230', { m: 0.9, r: 0.25 }), 0, y, z, g).rotation.x = Math.PI / 2;
    mk(GEO.sphere, mat('#fff3b0', { em: '#ffd23f', ei: 0.5 }), 0, y, z + 0.015, g).scale.set(0.03, 0.03, 0.01);
  }
  if (kind === 'wings') {
    const y = top * 0.55, z = skin(y, 0, -1) + 0.02, wm = mat('#bfe6ff', { r: 0.2, cc: 1, op: 0.85, double: true, em: '#9fd8ff', ei: 0.2 });
    for (const sx of [-1, 1]) {
      const w = new THREE.Group(); w.position.set(sx * 0.05, y, -z); g.add(w);
      const a = mk(GEO.sphere, wm, sx * 0.2, 0.08, 0, w); a.scale.set(0.2, 0.15, 0.02);
      mk(GEO.sphere, wm, sx * 0.15, -0.1, 0, w).scale.set(0.13, 0.1, 0.02);
      a.onBeforeRender = () => { w.rotation.y = sx * (0.35 + Math.sin(T * 7 + t.seed) * 0.3); };   // flutter
    }
  }
  if (kind === 'jetpack') {
    const y = top * 0.45, z = skin(y, 0, -1), sv = mat('#c9ccd1', { m: 0.85, r: 0.3 });
    mk(roundedBox(0.3, 0.1, 0.08, 0.03), mat('#e8473f', { r: 0.4, cc: 0.8 }), 0, y + 0.05, -z - 0.04, g);
    for (const sx of [-1, 1]) {
      mk(new THREE.CylinderGeometry(0.075, 0.075, 0.32, 16), sv, sx * 0.1, y, -z - 0.11, g);
      mk(GEO.sphere, sv, sx * 0.1, y + 0.16, -z - 0.11, g).scale.setScalar(0.075);
      mk(new THREE.ConeGeometry(0.06, 0.07, 12), mat('#3a3f48', { m: 0.6 }), sx * 0.1, y - 0.19, -z - 0.11, g).rotation.x = Math.PI;
      const fl = mk(new THREE.ConeGeometry(0.05, 0.18, 10), mat('#ffb020', { em: '#ff7a00', ei: 1.2, op: 0.9 }), sx * 0.1, y - 0.3, -z - 0.11, g); fl.rotation.x = Math.PI;
      fl.onBeforeRender = () => { const k = 0.7 + Math.random() * 0.5 + Math.min(0.6, (t.spd || 0) * 0.4); fl.scale.set(1, k, 1); fl.position.y = y - 0.22 - 0.09 * k; };   // flickers, longer when running
    }
  }
  return g;
}
function makeHat(kind) {
  const g = new THREE.Group();
  if (kind === 'party') { const c = mk(new THREE.ConeGeometry(0.2, 0.46, 24), mat('#ff5d8f', { r: 0.4, cc: 0.8 }), 0, 0.23, 0, g); for (let k = 0; k < 3; k++) mk(new THREE.TorusGeometry(0.2 - k * 0.06 - 0.03, 0.02, 6, 20), mat('#ffd23f'), 0, 0.06 + k * 0.13, 0, g).rotation.x = Math.PI / 2; mk(GEO.sphere, mat('#5fd3e0', { sheen: 1 }), 0, 0.48, 0, g).scale.setScalar(0.07); g.rotation.z = 0.15; }
  if (kind === 'bow') { for (const sx of [-1, 1]) { const l = mk(GEO.sphere, mat('#e8473f', { r: 0.3, cc: 0.8 }), sx * 0.13, 0.02, 0, g); l.scale.set(0.13, 0.09, 0.06); l.rotation.z = sx * 0.4; } mk(GEO.sphere, mat('#b8302a'), 0, 0.02, 0, g).scale.setScalar(0.05); g.position.x = 0.12; g.rotation.z = -0.3; }
  if (kind === 'crown') { mk(new THREE.CylinderGeometry(0.2, 0.18, 0.14, 24, 1, true), mat('#f2c230', { m: 0.9, r: 0.25, double: true }), 0, 0.07, 0, g); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; mk(new THREE.ConeGeometry(0.045, 0.12, 8), mat('#f2c230', { m: 0.9, r: 0.25 }), Math.cos(a) * 0.19, 0.19, Math.sin(a) * 0.19, g); mk(GEO.sphere, mat(['#e8473f', '#3d7be0', '#3fb35a', '#e8473f', '#3d7be0'][k], { cc: 1 }), Math.cos(a) * 0.2, 0.07, Math.sin(a) * 0.2, g).scale.setScalar(0.025); } }
  if (kind === 'chef') { mk(new THREE.CylinderGeometry(0.17, 0.18, 0.22, 24), mat('#fbfbf6', { r: 0.7 }), 0, 0.11, 0, g); mk(GEO.sphere, mat('#fbfbf6', { r: 0.8, sheen: 0.6 }), 0, 0.3, 0, g).scale.set(0.24, 0.16, 0.24); }
  if (kind === 'tophat') { mk(new THREE.CylinderGeometry(0.28, 0.28, 0.025, 28), mat('#1c1c22', { cc: 0.6 }), 0, 0.01, 0, g); mk(new THREE.CylinderGeometry(0.17, 0.17, 0.36, 24), mat('#1c1c22', { cc: 0.6 }), 0, 0.19, 0, g); mk(new THREE.CylinderGeometry(0.175, 0.175, 0.06, 24), mat('#e8473f'), 0, 0.06, 0, g); g.rotation.z = -0.12; }
  if (kind === 'beanie') { const b = mk(GEO.sphere, mat('#3d7be0', { r: 0.9, sheen: 1 }), 0, 0, 0, g); b.scale.set(0.27, 0.2, 0.27); mk(new THREE.TorusGeometry(0.25, 0.05, 8, 24), mat('#f4f1e8', { r: 0.9, sheen: 1 }), 0, 0.01, 0, g).rotation.x = Math.PI / 2; mk(GEO.sphere, mat('#f4f1e8', { r: 0.9, sheen: 1 }), 0, 0.22, 0, g).scale.setScalar(0.08); }
  if (kind === 'flower') { mk(GEO.sphere, mat('#ffd23f', { cc: 1 }), 0, 0.05, 0, g).scale.setScalar(0.06); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, pt = mk(GEO.sphere, mat('#ff8fb3', { r: 0.4 }), Math.cos(a) * 0.09, 0.05, Math.sin(a) * 0.09, g); pt.scale.set(0.07, 0.03, 0.07); } g.position.x = 0.15; g.rotation.z = -0.4; }
  if (kind === 'cap') { const c = mk(GEO.sphere, mat('#e8473f', { r: 0.5, cc: 0.4 }), 0, 0, 0, g); c.scale.set(0.24, 0.17, 0.24); mk(roundedBox(0.3, 0.03, 0.22, 0.01), mat('#e8473f', { r: 0.5 }), 0, 0.0, 0.25, g); }
  if (kind === 'cowboy') { const br = mat('#9a6232', { r: 0.6 }); const b = mk(new THREE.CylinderGeometry(0.36, 0.36, 0.025, 28), br, 0, 0.01, 0, g); b.scale.set(1, 1, 0.8); for (const sx of [-1, 1]) { const e = mk(new THREE.TorusGeometry(0.08, 0.025, 6, 12, Math.PI), br, sx * 0.33, 0.07, 0, g); e.rotation.y = Math.PI / 2; e.rotation.z = sx > 0 ? -0.2 : Math.PI + 0.2; } mk(new THREE.CylinderGeometry(0.15, 0.19, 0.26, 20), br, 0, 0.14, 0, g).scale.set(1, 1, 0.8); mk(new THREE.CylinderGeometry(0.192, 0.192, 0.05, 20), mat('#3a2414'), 0, 0.05, 0, g).scale.set(1, 1, 0.8); }
  if (kind === 'pirate') { const bk = mat('#1c1c22', { r: 0.5, cc: 0.4 }); mk(GEO.sphere, bk, 0, 0.02, 0, g).scale.set(0.24, 0.17, 0.22); const b = mk(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 3), bk, 0, 0.04, 0, g); b.rotation.y = Math.PI / 6; for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + Math.PI / 2; const f = mk(roundedBox(0.3, 0.12, 0.025, 0.01), bk, Math.cos(a) * 0.19, 0.1, Math.sin(a) * 0.19, g); f.rotation.y = -a + Math.PI / 2; f.rotation.x = 0.35; } mk(GEO.sphere, mat('#f4f1e8'), 0, 0.12, 0.25, g).scale.set(0.05, 0.05, 0.02); mk(roundedBox(0.12, 0.02, 0.01, 0.005), mat('#f4f1e8'), 0, 0.07, 0.255, g).rotation.z = 0.5; mk(roundedBox(0.12, 0.02, 0.01, 0.005), mat('#f4f1e8'), 0, 0.07, 0.255, g).rotation.z = -0.5; }
  if (kind === 'propeller') { const cp = mk(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3d7be0', { r: 0.5, cc: 0.6 }), 0, -0.02, 0, g); cp.scale.set(0.23, 0.17, 0.23); for (let k = 0; k < 4; k++) { const s2 = mk(new THREE.SphereGeometry(1.01, 8, 10, k * Math.PI / 2, Math.PI / 4, 0, Math.PI / 2), mat(k % 2 ? '#f2c230' : '#e8473f', { r: 0.5, cc: 0.6 }), 0, -0.02, 0, g); s2.scale.set(0.23, 0.17, 0.23); }
    mk(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6), mat('#c9ccd1', { m: 0.9, r: 0.3 }), 0, 0.2, 0, g); const pr = new THREE.Group(); pr.position.y = 0.26; g.add(pr); for (const [sx, c] of [[1, '#e8473f'], [-1, '#3fb35a']]) { const bl = mk(roundedBox(0.2, 0.012, 0.06, 0.006), mat(c, { cc: 0.8 }), sx * 0.11, 0, 0, pr); bl.rotation.x = sx * 0.3; }
    mk(GEO.sphere, mat('#f2c230'), 0, 0.26, 0, g).scale.setScalar(0.025); pr.children[0].onBeforeRender = () => { pr.rotation.y = T * 14; }; }
  if (kind === 'viking') { const mt = mat('#aab2bd', { m: 0.85, r: 0.3 }); const d = mk(new THREE.SphereGeometry(1, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), mt, 0, -0.03, 0, g); d.scale.set(0.25, 0.22, 0.25); mk(new THREE.TorusGeometry(0.25, 0.025, 6, 28), mat('#c89a3a', { m: 0.8, r: 0.35 }), 0, -0.02, 0, g).rotation.x = Math.PI / 2; mk(roundedBox(0.03, 0.2, 0.03, 0.01), mat('#c89a3a', { m: 0.8, r: 0.35 }), 0, 0.07, 0.22, g).rotation.x = -0.5;
    for (const sx of [-1, 1]) { const h = new THREE.Group(); h.position.set(sx * 0.22, 0.06, 0); h.rotation.z = -sx * 0.9; g.add(h); mk(new THREE.ConeGeometry(0.06, 0.26, 12), mat('#f4ecd8', { r: 0.4, cc: 0.5 }), 0, 0.13, 0, h).rotation.z = sx * 0.35; } }
  if (kind === 'wizard') { const pu = mat('#5b3db0', { r: 0.55, sheen: 0.6, sheenColor: '#b9a2ff' }); mk(new THREE.CylinderGeometry(0.34, 0.34, 0.025, 28), pu, 0, 0.01, 0, g); const c = mk(new THREE.ConeGeometry(0.2, 0.55, 24), pu, 0, 0.28, 0, g); c.rotation.z = 0.12;
    for (let k = 0; k < 6; k++) { const a = k * 2.4, yy = 0.08 + (k % 3) * 0.12; mk(GEO.sphere, mat('#ffe066', { em: '#ffd23f', ei: 0.6 }), Math.cos(a) * (0.19 - yy * 0.3), yy + 0.02, Math.sin(a) * (0.19 - yy * 0.3), g).scale.setScalar(0.025); } mk(GEO.sphere, mat('#ffe066', { em: '#ffd23f', ei: 0.8 }), 0.035, 0.56, 0, g).scale.setScalar(0.04); }
  // v4.16 shop hats
  if (kind === 'grad') { const bk = mat('#22232b', { r: 0.6 }); mk(new THREE.CylinderGeometry(0.19, 0.2, 0.12, 20), bk, 0, 0.06, 0, g); mk(roundedBox(0.5, 0.03, 0.5, 0.01), bk, 0, 0.14, 0, g).rotation.y = Math.PI / 4;
    mk(GEO.sphere, mat('#f2c230'), 0, 0.165, 0, g).scale.setScalar(0.03); const ts = mk(roundedBox(0.02, 0.18, 0.02, 0.005), mat('#f2c230', { r: 0.6 }), 0.33, 0.06, 0, g); ts.rotation.z = 0.1; }
  if (kind === 'bunny') { for (const sx of [-1, 1]) { const e = new THREE.Group(); e.position.set(sx * 0.1, 0, 0); e.rotation.z = -sx * 0.18; g.add(e);
    const o = mk(GEO.sphere, mat('#f7f3ee', { r: 0.9, sheen: 1 }), 0, 0.2, 0, e); o.scale.set(0.07, 0.22, 0.04); mk(GEO.sphere, mat('#ffb3c7', { r: 0.8 }), 0, 0.2, 0.025, e).scale.set(0.04, 0.16, 0.02);
    o.onBeforeRender = () => { e.rotation.x = Math.sin(T * 3 + sx) * 0.12; }; } }
  if (kind === 'antenna') { mk(new THREE.TorusGeometry(0.21, 0.022, 8, 24, Math.PI), mat('#3fb35a', { r: 0.4, cc: 0.8 }), 0, -0.02, 0, g);
    for (const sx of [-1, 1]) { const st = new THREE.Group(); st.position.set(sx * 0.15, 0.13, 0); st.rotation.z = -sx * 0.35; g.add(st); mk(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), mat('#2a2f3a', { r: 0.5 }), 0, 0.12, 0, st);
      const ball = mk(GEO.sphere, mat('#ffe066', { em: '#ffd23f', ei: 0.7 }), 0, 0.26, 0, st); ball.scale.setScalar(0.05); ball.onBeforeRender = () => { st.rotation.z = -sx * 0.35 + Math.sin(T * 5 + sx) * 0.12; }; } }
  if (kind === 'unicorn') { const hg = new THREE.Group(); hg.position.set(0, 0.02, 0.08); hg.rotation.x = 0.3; g.add(hg); mk(new THREE.ConeGeometry(0.065, 0.36, 18), mat('#fff6fb', { r: 0.3, cc: 1, sheen: 1, sheenColor: '#ffc0e8' }), 0, 0.18, 0, hg);
    for (let k = 0; k < 3; k++) { const yy = 0.06 + k * 0.08; mk(new THREE.TorusGeometry(0.065 * (1 - yy / 0.36), 0.011, 6, 16), mat('#f2c230', { m: 0.8, r: 0.3 }), 0, yy, 0, hg).rotation.x = Math.PI / 2; } }
  if (kind === 'rainbow') { ['#ff5d5d', '#ffa23a', '#ffe066', '#6fd157', '#5fa8ff', '#9b7bff'].forEach((c, k) => mk(new THREE.TorusGeometry(0.34 - k * 0.035, 0.018, 8, 28, Math.PI), mat(c, { r: 0.4, cc: 0.8, em: c, ei: 0.25 }), 0, 0.06, 0, g));
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) mk(GEO.sphere, mat('#ffffff', { r: 0.9, sheen: 1 }), sx * (0.27 + k * 0.05), 0.05 + (k === 1 ? 0.04 : 0), 0, g).scale.setScalar(0.065); }
  if (kind === 'halo') { const h = mk(new THREE.TorusGeometry(0.2, 0.03, 10, 32), mat('#ffe680', { m: 0.6, r: 0.25, em: '#ffd23f', ei: 0.9 }), 0, 0.26, 0, g); h.rotation.x = Math.PI / 2; h.onBeforeRender = () => { h.position.y = 0.26 + Math.sin(T * 2.5) * 0.03; }; }
  return g;
}
// a little celebration; call after toyTick
function danceTick(t, style) {
  const ph = T * 4 + t.seed;
  t.setDance = true;
  if (style === 'spin') t.root.rotation.y += (T * 9) % (Math.PI * 2);
  if (style === 'hop') { t.root.position.y += Math.abs(Math.sin(ph * 1.6)) * 0.5; }
  if (style === 'wiggle') { t.wob.rotation.z = Math.sin(ph * 3) * 0.35; t.root.position.y += Math.abs(Math.sin(ph * 3)) * 0.1; }
  if (style === 'flip') { const k = (ph * 0.5) % 2; if (k < 1) { t.root.position.y += Math.sin(k * Math.PI) * 0.9; t.wob.rotation.x = k * Math.PI * 2; } }
  if (style === 'twirl') { t.root.rotation.y += (T * 6) % (Math.PI * 2); t.root.position.y += Math.abs(Math.sin(ph * 2)) * 0.3; }
}

// ---- portraits for the flat HUD: each toy rendered once to a small picture ----
const PORTRAIT = {};
let PR = null;
function portraitFor(id, look) {
  const key = id + '|' + (look ? (look.hat || 'none') + '|' + (look.tint || 0) + '|' + (look.fit || 'none') : 'none|0|none');
  if (PORTRAIT[key]) return PORTRAIT[key];
  if (!PR) {
    const pr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    pr.setSize(160, 160); pr.toneMapping = THREE.ACESFilmicToneMapping; pr.toneMappingExposure = 0.95;
    const sc = new THREE.Scene(); sc.environment = getEnv();
    sc.add(new THREE.HemisphereLight('#fff1d8', '#6b4426', 0.9));
    const sun = new THREE.DirectionalLight('#fff0d6', 2.0); sun.position.set(2, 4, 5); sc.add(sun);
    const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50); cam.position.set(0, 1.05, 4.2); cam.lookAt(0, 0.82, 0);
    PR = { pr, sc, cam };
  }
  const t = makeToy(id, look); t.yaw = -0.35; PR.sc.add(t.root);
  for (let i = 0; i < 30; i++) toyTick(t, 1 / 60, {});
  PR.pr.render(PR.sc, PR.cam);
  const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 160; cv2.getContext('2d').drawImage(PR.pr.domElement, 0, 0);
  PR.sc.remove(t.root);
  return (PORTRAIT[key] = cv2);
}
function makePortraits() { for (const c of CAST) portraitFor(c.id); }
function drawPortrait(id, x, y, size, look) { const p = portraitFor(id, look); if (p) ctx.drawImage(p, x - size / 2, y - size / 2, size, size); }
