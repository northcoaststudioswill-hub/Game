// ---- the cast as 3D toys, built from rounded parts in code ----
// A toy faces +z. Its feet are at y = 0. Height is about 1.5 units.
const CAST = [
  { id: 'battery', name: 'AA Battery' }, { id: 'charger', name: 'Dead Charger' }, { id: 'remote', name: 'Old Remote' },
  { id: 'earbud', name: 'Lone Earbud' }, { id: 'doodle', name: 'Doodle' }, { id: 'crayon', name: 'Crayon Stub' },
  { id: 'receipt', name: 'Receipt' }, { id: 'bug', name: 'Bug' }, { id: 'moth', name: 'Lint Moth' },
  { id: 'seed', name: 'Sprouted Seed' }, { id: 'coin', name: 'Coin' }, { id: 'clip', name: 'Paperclip' },
];
const CASTI = Object.fromEntries(CAST.map(c => [c.id, c]));
const LIMB = () => mat('#3b2a20', { r: 0.6, cc: 0.1 });

function addLegs(t, hipY, spread, len = 0.22, r = 0.065) {
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * spread, hipY, 0); t.body.add(pivot);
    mk(GEO.capsule(r, len), LIMB(), 0, -len / 2 - r * 0.3, 0, pivot);
    const foot = mk(GEO.sphere, LIMB(), 0, -len - r * 0.8, 0.04, pivot); foot.scale.set(r * 1.5, r * 1.0, r * 1.9);
    t.legs.push(pivot);
  }
}
function addArms(t, y, half, len = 0.26, r = 0.055) {
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * half, y, 0); t.body.add(pivot);
    const arm = mk(GEO.capsule(r, len), LIMB(), 0, -len / 2, 0, pivot);
    const hand = mk(GEO.sphere, LIMB(), 0, -len - r * 0.4, 0, pivot); hand.scale.setScalar(r * 1.45);
    pivot.rotation.z = sx * 0.5; pivot.userData.sx = sx;
    t.arms.push(pivot);
  }
}
function addFace(t, y, z, s = 1, o = {}) {
  const face = new THREE.Group(); face.position.set(0, y, z); t.body.add(face);
  const white = mat('#ffffff', { r: 0.15, cc: 1 }), black = mat('#16110d', { r: 0.1, cc: 1 }), glint = mat('#ffffff', { em: '#ffffff' });
  const gap = (o.gap || 0.15) * s, er = (o.eye || 0.12) * s;
  for (const sx of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(sx * gap, 0, 0); face.add(eye);
    const ball = mk(GEO.sphere, white, 0, 0, 0, eye, false); ball.scale.set(er, er * 1.18, er * 0.55);
    const pupil = mk(GEO.sphere, black, 0, 0, er * 0.42, eye, false); pupil.scale.set(er * 0.55, er * 0.62, er * 0.3);
    const g1 = mk(GEO.sphere, glint, -er * 0.2, er * 0.25, er * 0.6, eye, false); g1.scale.setScalar(er * 0.17);
    const xs = new THREE.Group(); eye.add(xs); xs.visible = false;
    for (const a of [0.8, -0.8]) { const b = mk(new THREE.BoxGeometry(er * 1.6, er * 0.3, er * 0.2), black, 0, 0, er * 0.5, xs, false); b.rotation.z = a; }
    t.eyes.push({ eye, ball, pupil, g1, xs, er });
  }
  const mouth = new THREE.Group(); mouth.position.set(0, -(o.mouthY || 0.19) * s, 0.02); face.add(mouth);
  const dark = mat('#6e2424', { r: 0.4, double: true }), line = o.mouthCol ? mat(o.mouthCol, { r: 0.5 }) : black;
  const smile = mk(new THREE.TorusGeometry(0.075 * s, 0.017 * s, 6, 16, Math.PI), line, 0, 0.03 * s, 0, mouth, false); smile.rotation.z = Math.PI;
  const frown = mk(new THREE.TorusGeometry(0.06 * s, 0.017 * s, 6, 16, Math.PI), line, 0, -0.04 * s, 0, mouth, false);
  const big = mk(new THREE.CircleGeometry(0.085 * s, 20, Math.PI, Math.PI), dark, 0, 0.03 * s, 0, mouth, false);
  const oh = mk(new THREE.CircleGeometry(0.045 * s, 16), dark, 0, -0.01 * s, 0, mouth, false); oh.scale.y = 1.3;
  t.mouths = { happy: smile, sad: frown, big, shock: oh, ko: frown, flat: smile };
  for (const k in t.mouths) t.mouths[k].visible = false;
  smile.visible = true; t.face = face;
}

const BUILD = {
  battery(t) {
    addLegs(t, 0.32, 0.13); addArms(t, 0.82, 0.31);
    mk(new THREE.CylinderGeometry(0.3, 0.3, 0.68, 32), mat('#1e1e22', { r: 0.3, cc: 0.9 }), 0, 0.66, 0, t.body);
    mk(new THREE.CylinderGeometry(0.3, 0.3, 0.34, 32), mat('#e0a12a', { r: 0.25, m: 0.3, cc: 1 }), 0, 1.17, 0, t.body);
    mk(new THREE.SphereGeometry(0.3, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e0a12a', { r: 0.25, m: 0.3, cc: 1 }), 0, 1.34, 0, t.body).scale.y = 0.18;
    mk(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 20), mat('#c9ccd1', { m: 0.9, r: 0.25 }), 0, 1.42, 0, t.body);
    addFace(t, 0.7, 0.29, 1, { mouthCol: '#f3e6c8' });
  },
  charger(t) {
    addLegs(t, 0.3, 0.16); addArms(t, 0.75, 0.42);
    mk(roundedBox(0.8, 0.8, 0.6, 0.16), mat('#f2f1ec', { r: 0.35 }), 0, 0.72, 0, t.body);
    for (const sx of [-1, 1]) mk(roundedBox(0.09, 0.3, 0.04, 0.015), mat('#b9bcc2', { m: 0.9, r: 0.25 }), sx * 0.17, 1.24, 0, t.body);
    mk(GEO.sphere, mat('#ff3b30', { em: '#ff2a1a', ei: 1.2 }), 0.27, 1.0, 0.3, t.body).scale.setScalar(0.035);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.45, -0.28), new THREE.Vector3(0.1, 0.25, -0.6), new THREE.Vector3(0.45, 0.06, -0.8), new THREE.Vector3(0.8, 0.05, -0.55)]);
    t.cord = mk(new THREE.TubeGeometry(curve, 24, 0.045, 8), mat('#ecebe6', { r: 0.4 }), 0, 0, 0, t.body);
    addFace(t, 0.78, 0.3, 1.05);
  },
  remote(t) {
    addLegs(t, 0.3, 0.12); addArms(t, 0.85, 0.27);
    mk(roundedBox(0.48, 1.2, 0.26, 0.11), mat('#3a3e47', { r: 0.5 }), 0, 0.9, 0, t.body);
    mk(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), mat('#e0453b', { r: 0.3 }), 0, 1.36, 0.13, t.body).rotation.x = Math.PI / 2;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      if (r === 1 && c === 2) continue;   // the missing button
      mk(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 14), mat('#9aa1ad', { r: 0.4 }), -0.13 + c * 0.13, 0.62 - r * 0.12, 0.13, t.body).rotation.x = Math.PI / 2;
    }
    addFace(t, 1.06, 0.14, 0.9, { mouthCol: '#e8e8e8' });
  },
  earbud(t) {
    addLegs(t, 0.3, 0.07); addArms(t, 0.6, 0.13);
    mk(GEO.capsule(0.11, 0.38), mat('#f6f6f4', { r: 0.2, cc: 1 }), 0, 0.5, 0, t.body);
    const bud = mk(GEO.sphere, mat('#fafaf8', { r: 0.15, cc: 1 }), 0, 1.0, 0, t.body); bud.scale.set(0.42, 0.4, 0.38);
    const mesh = mk(GEO.sphere, mat('#7d828b', { r: 0.7 }), -0.36, 1.03, 0, t.body); mesh.scale.set(0.06, 0.15, 0.13);
    addFace(t, 1.02, 0.36, 0.95);
  },
  doodle(t) {
    const ink = mat('#2a55d0', { r: 0.4, cc: 0.2 });
    // a stick figure that walked off a notebook page: pen-stroke limbs and a paper head
    for (const sx of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(sx * 0.1, 0.5, 0); t.body.add(pivot);
      mk(GEO.capsule(0.035, 0.42), ink, 0, -0.24, 0, pivot); t.legs.push(pivot);
    }
    mk(GEO.capsule(0.035, 0.45), ink, 0, 0.72, 0, t.body);
    for (const sx of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(0, 0.88, 0); t.body.add(pivot);
      mk(GEO.capsule(0.032, 0.38), ink, 0, -0.2, 0, pivot); pivot.rotation.z = sx * 0.9; pivot.userData.sx = sx; t.arms.push(pivot);
    }
    const head = mk(GEO.sphere, mat('#fffdf4', { r: 0.8, cc: 0 }), 0, 1.22, 0, t.body); head.scale.set(0.34, 0.34, 0.14);
    mk(new THREE.TorusGeometry(0.335, 0.03, 8, 40), ink, 0, 1.22, 0, t.body);
    for (let k = 0; k < 3; k++) { const h = mk(GEO.capsule(0.022, 0.12), ink, -0.08 + k * 0.08, 1.6, 0, t.body); h.rotation.z = (k - 1) * 0.4; }
    addFace(t, 1.24, 0.1, 0.95, { mouthCol: '#2a55d0' });
  },
  crayon(t) {
    addLegs(t, 0.3, 0.13); addArms(t, 0.7, 0.3);
    mk(new THREE.CylinderGeometry(0.28, 0.28, 0.72, 32), mat('#ee7a24', { r: 0.6, cc: 0.1 }), 0, 0.68, 0, t.body);
    for (const y of [0.42, 0.94]) mk(new THREE.CylinderGeometry(0.29, 0.29, 0.06, 32), mat('#a94e12', { r: 0.6 }), 0, y, 0, t.body);
    mk(new THREE.CylinderGeometry(0.12, 0.28, 0.34, 32), mat('#f59a4c', { r: 0.55, cc: 0.2 }), 0, 1.21, 0, t.body);
    mk(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 20), mat('#e88a3c', { r: 0.6 }), 0, 1.39, 0, t.body);
    addFace(t, 0.7, 0.28, 0.95);
  },
  receipt(t) {
    addLegs(t, 0.3, 0.12); addArms(t, 0.85, 0.33);
    const tex = canvasTex(128, 256, (x, w, h) => {
      x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#a8a091'; for (let i = 0; i < 9; i++) x.fillRect(20, 120 + i * 13, 30 + ((i * 37) % 60), 4);
      x.fillRect(20, 240, 88, 5); x.font = 'bold 14px monospace'; x.fillText('TOTAL', 20, 236);
    });
    const g = new THREE.BoxGeometry(0.62, 1.3, 0.05, 1, 12, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + Math.sin(p.getY(i) * 2.2) * 0.06);
    g.computeVertexNormals();
    mk(g, [mat('#f4efe0', { r: 0.8 }), mat('#f4efe0', { r: 0.8 }), mat('#f4efe0', { r: 0.8 }), mat('#f4efe0', { r: 0.8 }), mat('#ffffff', { r: 0.85, cc: 0, map: tex }), mat('#f4efe0', { r: 0.8 })], 0, 0.98, 0, t.body);
    addFace(t, 1.36, 0.1, 0.9);
  },
  bug(t) {
    const leg = mat('#2a1f18', { r: 0.6 });
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) {
      const pivot = new THREE.Group(); pivot.position.set(sx * 0.3, 0.38, -0.2 + k * 0.2); t.body.add(pivot);
      const l = mk(GEO.capsule(0.035, 0.3), leg, sx * 0.12, -0.16, 0, pivot); l.rotation.z = sx * 0.7;
      if (k !== 1) t.legs.push(pivot);
    }
    const shell = mk(GEO.sphere, mat('#3c8a45', { r: 0.18, cc: 1, m: 0.15 }), 0, 0.58, -0.05, t.body); shell.scale.set(0.44, 0.4, 0.5);
    mk(new THREE.BoxGeometry(0.012, 0.42, 0.6), mat('#1f4a26', { r: 0.4 }), 0, 0.72, -0.08, t.body).rotation.x = -0.2;
    const head = mk(GEO.sphere, mat('#24452b', { r: 0.3, cc: 0.8 }), 0, 0.78, 0.36, t.body); head.scale.set(0.27, 0.25, 0.22);
    for (const sx of [-1, 1]) { const a = mk(GEO.capsule(0.018, 0.3), leg, sx * 0.1, 1.08, 0.38, t.body); a.rotation.z = -sx * 0.5; mk(GEO.sphere, leg, sx * 0.18, 1.22, 0.38, t.body).scale.setScalar(0.04); }
    t.arms = [];
    addFace(t, 0.8, 0.55, 0.9, { mouthCol: '#d9e8c8' });
  },
  moth(t) {
    addLegs(t, 0.32, 0.1); addArms(t, 0.75, 0.22, 0.2);
    const fuzz = mat('#b7b0c2', { r: 0.9, cc: 0, sheen: 1, sheenColor: '#ffffff' });
    const body = mk(GEO.sphere, fuzz, 0, 0.78, 0, t.body); body.scale.set(0.3, 0.5, 0.28);
    const tuft = mk(GEO.sphere, fuzz, 0, 1.2, 0, t.body); tuft.scale.set(0.2, 0.12, 0.18);
    const wingM = mat('#e4dcef', { r: 0.7, cc: 0, double: true, sheen: 0.6 });
    t.wings = [];
    for (const sx of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(sx * 0.12, 0.9, -0.18); t.body.add(pivot);
      const wg = mk(new THREE.CircleGeometry(0.42, 24), wingM, sx * 0.38, 0.1, 0, pivot); wg.scale.set(1, 0.75, 1); wg.rotation.y = sx * 0.3;
      const spot = mk(new THREE.CircleGeometry(0.1, 16), mat('#9f92b5', { double: true }), sx * 0.45, 0.12, sx * 0.02, pivot); spot.rotation.y = sx * 0.3;
      t.wings.push(pivot);
    }
    for (const sx of [-1, 1]) { const a = mk(GEO.capsule(0.015, 0.32), mat('#5b5068'), sx * 0.12, 1.36, 0.05, t.body); a.rotation.z = -sx * 0.5; }
    addFace(t, 0.86, 0.27, 0.95);
  },
  seed(t) {
    addLegs(t, 0.3, 0.13); addArms(t, 0.72, 0.36);
    const s = mk(GEO.sphere, mat('#a8743f', { r: 0.45, cc: 0.5 }), 0, 0.78, 0, t.body); s.scale.set(0.38, 0.48, 0.34);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.2, 0), new THREE.Vector3(-0.04, 1.4, 0), new THREE.Vector3(0.05, 1.6, 0)]);
    mk(new THREE.TubeGeometry(curve, 10, 0.035, 8), mat('#4c9a3c', { r: 0.5 }), 0, 0, 0, t.body);
    t.leaves = [];
    for (const sx of [-1, 1]) { const l = mk(GEO.sphere, mat('#69c053', { r: 0.4, cc: 0.6 }), sx * 0.14 + 0.03, 1.62, 0, t.body); l.scale.set(0.15, 0.05, 0.08); l.rotation.z = sx * 0.4; t.leaves.push(l); }
    addFace(t, 0.82, 0.33, 0.95);
  },
  coin(t) {
    addLegs(t, 0.28, 0.16); addArms(t, 0.75, 0.48);
    const c = mk(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 48), mat('#c98242', { m: 0.85, r: 0.3, cc: 0.6 }), 0, 0.78, 0, t.body); c.rotation.x = Math.PI / 2;
    const rim = mk(new THREE.TorusGeometry(0.45, 0.035, 10, 48), mat('#a8642a', { m: 0.85, r: 0.35 }), 0, 0.78, 0.075, t.body);
    addFace(t, 0.82, 0.08, 1.05);
  },
  clip(t) {
    addLegs(t, 0.25, 0.12); addArms(t, 0.8, 0.26);
    const path = new THREE.CurvePath(), V = (x, y) => new THREE.Vector3(x, y, 0);
    const line = (a, b) => path.add(new THREE.LineCurve3(V(...a), V(...b)));
    const arc = (cx, cy, r, a0, a1) => { const pts = []; for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; pts.push(V(cx + Math.cos(a) * r, cy + Math.sin(a) * r)); } path.add(new THREE.CatmullRomCurve3(pts)); };
    line([0.12, 0.85], [0.12, 0.45]); arc(0, 0.45, 0.12, 0, -Math.PI); line([-0.12, 0.45], [-0.12, 1.3]);
    arc(0.04, 1.3, 0.16, Math.PI, 0); line([0.2, 1.3], [0.2, 0.38]); arc(-0.02, 0.38, 0.22, 0, -Math.PI); line([-0.24, 0.38], [-0.24, 1.0]);
    mk(new THREE.TubeGeometry(path, 160, 0.045, 10), mat('#cdd4dc', { m: 1, r: 0.22, cc: 0.4 }), 0, 0, 0, t.body);
    addFace(t, 0.95, 0.1, 1.15, { eye: 0.13 });
  },
};

// ---- making and animating a toy ----
function makeToy(id) {
  const root = new THREE.Group(), wob = new THREE.Group(), body = new THREE.Group();
  root.add(wob); wob.add(body);
  const t = { id, root, wob, body, legs: [], arms: [], eyes: [], mouths: {}, mood: 'happy',
    tilt: { x: 0, z: 0, vx: 0, vz: 0 }, sq: 1, sqv: 0, phase: Math.random() * 6, blink: rand(1, 4), yaw: 0, spin: 0, seed: Math.random() * 10 };
  BUILD[id](t);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return t;
}
function setMood(t, m) {
  if (t.mood === m) return; t.mood = m;
  for (const k in t.mouths) t.mouths[k].visible = false;
  (t.mouths[m] || t.mouths.happy).visible = true;
  for (const e of t.eyes) { e.xs.visible = m === 'ko'; e.pupil.visible = e.g1.visible = m !== 'ko'; }
}
function toyHit(t, dx, dz, p = 1) {             // a knock from direction (dx, dz) in world space
  const c = Math.cos(-t.yaw), s = Math.sin(-t.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c;
  t.tilt.vx += lz * 9 * p; t.tilt.vz -= lx * 9 * p; t.sqv -= 3 * p;
}
function toySquash(t, a = 1) { t.sqv -= 4 * a; }
// s: {moving, speed (0..1), look [x,y], cheer, face (yaw radians, optional), air}
function toyTick(t, dt, s = {}) {
  const sp = s.speed ?? (s.moving ? 1 : 0);
  t.phase += dt * (6 + 10 * sp) * (s.moving ? 1 : 0);
  const sw = Math.sin(t.phase) * 0.75 * sp;
  t.legs.forEach((l, i) => l.rotation.x = (i % 2 ? sw : -sw));
  if (s.face != null) {
    let d = s.face - t.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); t.yaw += d * Math.min(1, dt * 10);
  }
  t.root.rotation.y = t.yaw + t.spin;
  for (const a of t.arms) {
    const sx = a.userData.sx;
    if (s.cheer) { a.rotation.z = sx * (2.5 + Math.sin(T * 16 + sx) * 0.25); a.rotation.x = 0; }
    else if (s.flail) { a.rotation.z = sx * (1.6 + Math.sin(T * 25 + sx * 2) * 0.8); a.rotation.x = Math.sin(T * 20) * 0.5; }
    else { a.rotation.z = sx * (0.45 + Math.sin(T * 2 + t.seed) * 0.05); a.rotation.x = -sw * 0.8 * sx * sx; }
  }
  if (t.wings) t.wings.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * (0.3 + Math.sin(T * (s.moving ? 22 : 5) + t.seed) * (s.moving ? 0.6 : 0.2)));
  if (t.leaves) t.leaves.forEach((l, i) => l.rotation.z = (i ? 1 : -1) * 0.4 + Math.sin(T * 3 + i) * 0.15);
  // springy lean: into the run, wobble after hits
  const lean = s.moving ? 0.16 * sp : 0, k = 90, d = 8;
  t.tilt.vx += (-k * (t.tilt.x - lean) - d * t.tilt.vx) * dt; t.tilt.vz += (-k * t.tilt.z - d * t.tilt.vz) * dt;
  t.tilt.x = clamp(t.tilt.x + t.tilt.vx * dt, -1.3, 1.3); t.tilt.z = clamp(t.tilt.z + t.tilt.vz * dt, -1.3, 1.3);
  t.wob.rotation.x = t.tilt.x; t.wob.rotation.z = t.tilt.z;
  // squash and stretch, plus a little bounce in the step
  t.sqv += (-140 * (t.sq - 1) - 9 * t.sqv) * dt; t.sq += t.sqv * dt;
  const step = s.moving ? Math.abs(Math.sin(t.phase)) * 0.05 * sp : Math.sin(T * 2.2 + t.seed) * 0.012;
  const q = clamp(t.sq + step, 0.6, 1.5); t.wob.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q));
  // eyes: look and blink
  t.blink -= dt; const closed = t.blink < 0.1 && t.mood !== 'ko';
  if (t.blink < 0) t.blink = rand(1.5, 4.5);
  const lk = s.look || [0, 0];
  for (const e of t.eyes) {
    e.ball.scale.y = e.er * 1.18 * (closed ? 0.12 : 1); e.pupil.visible = !closed && t.mood !== 'ko'; e.g1.visible = e.pupil.visible;
    const big = t.mood === 'shock' ? 0.7 : 1;
    e.pupil.position.x = lk[0] * e.er * 0.35; e.pupil.position.y = lk[1] * e.er * 0.35;
    e.pupil.scale.set(e.er * 0.55 * big, e.er * 0.62 * big, e.er * 0.3);
  }
}

// ---- portraits for the flat HUD: each toy rendered once to a small picture ----
const PORTRAIT = {};
function makePortraits() {
  const pr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  pr.setSize(160, 160); pr.toneMapping = THREE.ACESFilmicToneMapping;
  const sc = new THREE.Scene(); sc.environment = getEnv();
  sc.add(new THREE.HemisphereLight('#fff1d8', '#6b4426', 1.8));
  const sun = new THREE.DirectionalLight('#fff0d6', 2.4); sun.position.set(2, 4, 5); sc.add(sun);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 1.1, 4.2); cam.lookAt(0, 0.85, 0);
  for (const c of CAST) {
    const t = makeToy(c.id); t.root.rotation.y = -0.35; sc.add(t.root);
    toyTick(t, 0.016, {}); pr.render(sc, cam);
    const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 160; cv2.getContext('2d').drawImage(pr.domElement, 0, 0);
    PORTRAIT[c.id] = cv2; sc.remove(t.root);
  }
  pr.dispose();
}
function drawPortrait(id, x, y, size) { const p = PORTRAIT[id]; if (p) ctx.drawImage(p, x - size / 2, y - size / 2, size, size); }
