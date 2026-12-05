import * as THREE from 'three';
import { COMMON, TOON_V, TOON_F, OUT_V, OUT_F, GRASS_V, GRASS_F, WATER_V, WATER_F, SKY_V, SKY_F } from './shaders.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Shared uniforms: one place sets the light for the whole valley.
export const U = {
  uTime: { value: 0 }, uGrime: { value: 0.35 },
  uSun: { value: new THREE.Vector3(-0.45, 0.78, 0.42).normalize() },
  uSunCol: { value: new THREE.Color('#fff0d4') }, uSky: { value: new THREE.Color('#8fbbe0') },
  uGround: { value: new THREE.Color('#7a6a45') }, uShadeTint: { value: new THREE.Color('#6d6390') },
  uFogCol: { value: new THREE.Color('#e9dcc2') }, uFogNear: { value: 34 }, uFogFar: { value: 110 },
  uMud: { value: new THREE.Color('#4e3d29') },
};

export function toon(color, o = {}) {
  const defines = {};
  if (o.flat) defines.FLAT = '';
  if (o.wave) defines.WAVE = '';
  if (o.vcol) defines.VCOL = '';
  if (o.cape) defines.CAPE = '';
  return new THREE.ShaderMaterial({
    uniforms: {
      ...U,
      uColor: { value: new THREE.Color(color) }, uGold: { value: o.gold || 0 },
      uFury: o.fury || { value: 0 }, uTele: o.tele || { value: 0 },
      uRimCol: { value: new THREE.Color(o.rimCol || '#4fe3d4') },
      uGrimeK: { value: o.grime ?? 0 }, uEmit: { value: o.emit || 0 },
      uSpec: { value: o.spec || 0 }, uSkin: { value: o.skin || 0 }, uRimK: { value: o.rimK || 0 },
      uSwing: o.swing || { value: 0 }, uHem: { value: new THREE.Color(o.hem || '#e2b54a') },
    },
    vertexShader: TOON_V, fragmentShader: COMMON + TOON_F, defines,
    side: o.side || THREE.FrontSide,
  });
}

// Keep the alpha channel for the bloom mask: see-through things never write it.
export function keepAlpha(m, additive) {
  m.transparent = true; m.depthWrite = false;
  m.blending = THREE.CustomBlending;
  m.blendSrc = THREE.SrcAlphaFactor;
  m.blendDst = additive ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor;
  m.blendSrcAlpha = additive ? THREE.OneFactor : THREE.ZeroFactor;
  m.blendDstAlpha = THREE.OneFactor;
  return m;
}

// ---- Value noise in JS, for the ground and for placing things.
function hash2(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z); let fx = x - ix, fz = z - iz;
  fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}
export const fbm = (x, z) => vnoise(x, z) * 0.5 + vnoise(x * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, z * 4.3) * 0.2;

// ---- The valley: a river across the top, a ford at x = 0, a trampled patch where the fight is.
export const WATER_Y = -0.3;
export const riverZ = x => -9 + 5 * Math.sin(x * 0.055) + 1.5 * Math.sin(x * 0.13 + 1);
export function height(x, z) {
  const r = Math.hypot(x, z - 1);
  let h = (fbm(x * 0.045 + 3, z * 0.045 + 7) - 0.45) * 7 * sm(9, 22, r);
  h += sm(-22, -48, z) * 7 + sm(18, 40, z) * 3 + sm(26, 45, Math.abs(x)) * 4;
  const d = Math.abs(z - riverZ(x));
  const ford = Math.exp(-(x * x) / 10);
  const depth = 1.5 + (0.45 - 1.5) * ford;
  const carve = sm(6.5, 1.5, d);
  return h * (1 - carve) - depth * carve;
}
export function walkable(x, z) {
  if (Math.abs(x) > 26 || z < -30 || z > 20) return false;
  const h = height(x, z);
  return h > -0.22 || (Math.abs(x) < 3 && h > -0.7);
}

const C = s => new THREE.Color(s);
function groundColor(x, z, h) {
  const d = Math.abs(z - riverZ(x)), r = Math.hypot(x, z - 0.5), n = fbm(x * 0.3, z * 0.3);
  let c;
  if (h < -0.25) c = C('#7d7567').lerp(C('#5f6a60'), n);
  else if (d < 7.2) c = C('#a99470').lerp(C('#8c7656'), n);
  else c = C('#6f9a43').lerp(C('#93b350'), sm(0.3, 0.7, n));
  if (d >= 7.2 && fbm(x * 0.08 + 9, z * 0.08) > 0.62) c.lerp(C('#b8ad6c'), 0.6);
  const trample = sm(7.5, 3, r) * sm(0.25, 0.6, fbm(x * 0.5 + 4, z * 0.5));
  c.lerp(C('#7d6446'), clamp(trample * 1.1, 0, 0.85));
  if (z < -18) c.lerp(C('#4f7a3c'), sm(-18, -30, z) * 0.6);
  return c.multiplyScalar(0.94 + hash2(x * 3.1, z * 2.7) * 0.12);
}

export function buildValley(scene, outlines) {
  // Ground: faceted, one colour per triangle.
  const g = new THREE.PlaneGeometry(130, 130, 96, 96);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)));
  const flat = g.toNonIndexed();
  const fp = flat.attributes.position, cols = new Float32Array(fp.count * 3);
  for (let i = 0; i < fp.count; i += 3) {
    const cx = (fp.getX(i) + fp.getX(i + 1) + fp.getX(i + 2)) / 3, cz = (fp.getZ(i) + fp.getZ(i + 1) + fp.getZ(i + 2)) / 3;
    const cy = (fp.getY(i) + fp.getY(i + 1) + fp.getY(i + 2)) / 3;
    const c = groundColor(cx, cz, cy);
    for (let k = 0; k < 3; k++) { cols[(i + k) * 3] = c.r; cols[(i + k) * 3 + 1] = c.g; cols[(i + k) * 3 + 2] = c.b; }
  }
  flat.setAttribute('aCol', new THREE.BufferAttribute(cols, 3));
  scene.add(new THREE.Mesh(flat, toon('#ffffff', { flat: true, vcol: true })));

  // Water
  const wm = keepAlpha(new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: WATER_V, fragmentShader: COMMON + WATER_F }));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(130, 40, 1, 1).rotateX(-Math.PI / 2), wm);
  water.position.set(0, WATER_Y, -10);
  water.renderOrder = 2;
  scene.add(water);

  // Sky dome: follows the camera.
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 14), new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: SKY_V, fragmentShader: COMMON + SKY_F, side: THREE.BackSide, depthWrite: false }));
  sky.renderOrder = -1;
  scene.add(sky);

  // Grass
  const blade = new THREE.BufferGeometry();
  blade.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.05, 0, 0, 0.05, 0, 0, -0.03, 0.5, 0.01, 0.03, 0.5, 0.01, 0, 1, 0.03]), 3));
  blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  const gm = new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: GRASS_V, fragmentShader: COMMON + GRASS_F, side: THREE.DoubleSide });
  const N = 7000, grass = new THREE.InstancedMesh(blade, gm, N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  let n = 0, tries = 0;
  while (n < N && tries < 60000) {
    tries++;
    const x = (Math.random() - 0.5) * 66, z = -24 + Math.random() * 44;
    const h = height(x, z), d = Math.abs(z - riverZ(x)), r = Math.hypot(x, z - 0.5);
    if (h < -0.15 || d < 6.8) continue;
    if (r < 7.5 && Math.random() < sm(7.5, 3, r) * 0.95) continue;
    const tall = 0.32 + Math.random() * 0.45 + fbm(x * 0.2, z * 0.2) * 0.25;
    p.set(x, h - 0.02, z); e.set((Math.random() - 0.5) * 0.3, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.3); q.setFromEuler(e);
    s.set(1 + Math.random() * 0.6, tall, 1);
    grass.setMatrixAt(n, m4.compose(p, q, s));
    const c = groundColor(x, z, h).lerp(C('#a7c45c'), Math.random() * 0.35);
    grass.setColorAt(n, c);
    n++;
  }
  grass.count = n; grass.userData.full = n;
  scene.add(grass);

  // Trees: the tree line, faceted.
  const trunkG = new THREE.CylinderGeometry(0.12, 0.2, 1.8, 5).translate(0, 0.9, 0);
  const leafG = new THREE.IcosahedronGeometry(1, 0);
  const spots = [];
  for (let i = 0; i < 400 && spots.length < 70; i++) {
    const x = (Math.random() - 0.5) * 80, z = -42 + Math.random() * 64;
    const r = Math.hypot(x, z - 1), d = Math.abs(z - riverZ(x));
    if (r < 14 || d < 7 || height(x, z) < 0) continue;
    if (z > -16 && r < 22 && Math.random() < 0.7) continue;
    spots.push([x, z]);
  }
  const trunks = new THREE.InstancedMesh(trunkG, toon('#5b4330', { flat: true }), spots.length);
  const leaves = new THREE.InstancedMesh(leafG, toon('#ffffff', { flat: true }), spots.length * 3);
  spots.forEach(([x, z], i) => {
    const h = height(x, z), k = 0.8 + Math.random() * 0.7;
    trunks.setMatrixAt(i, m4.compose(p.set(x, h, z), q.identity(), s.set(k, k, k)));
    for (let j = 0; j < 3; j++) {
      e.set(Math.random(), Math.random() * 6, Math.random()); q.setFromEuler(e);
      const r = (1.25 - j * 0.28) * k;
      leaves.setMatrixAt(i * 3 + j, m4.compose(p.set(x + (Math.random() - 0.5) * 0.4 * k, h + (1.9 + j * 0.85) * k, z + (Math.random() - 0.5) * 0.4 * k), q, s.set(r, r * 0.9, r)));
      leaves.setColorAt(i * 3 + j, C('#4c7a37').lerp(C('#7aa646'), Math.random() * 0.5 + j * 0.15));
    }
  });
  scene.add(trunks, leaves);

  // The ford: stepping stones across the shallows.
  const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5, 0), toon('#9a9284', { flat: true }), 9);
  const rz = riverZ(0);
  for (let i = 0; i < 9; i++) {
    const z = rz - 4 + i, x = (i % 2 ? 0.7 : -0.6) + (Math.random() - 0.5) * 0.4, k = 0.55 + Math.random() * 0.3;
    e.set(Math.random(), Math.random() * 6, 0); q.setFromEuler(e);
    stones.setMatrixAt(i, m4.compose(p.set(x, Math.max(height(x, z), -0.62) + 0.05, z), q, s.set(k * 1.2, k * 0.55, k)));
  }
  scene.add(stones);

  // House banners: Violet on our bank, Teal across the water.
  const banner = (x, z, color, trim) => {
    const h = height(x, z), grp = new THREE.Group();
    grp.position.set(x, h, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.6, 6).translate(0, 1.8, 0), toon('#6a5136'));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), toon('#e2b54a', { gold: 1 }));
    cap.position.y = 3.65;
    const flagG = new THREE.PlaneGeometry(1.3, 0.8, 14, 4).translate(0.65, 0, 0);
    const flag = new THREE.Mesh(flagG, toon(color, { wave: true, side: THREE.DoubleSide }));
    flag.position.set(0.04, 3.1, 0);
    const hem = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.1, 14, 1).translate(0.65, 0, 0), toon(trim, { wave: true, side: THREE.DoubleSide, gold: 1 }));
    hem.position.set(0.04, 2.67, 0.002);
    grp.add(pole, cap, flag, hem);
    grp.rotation.y = Math.random() * 0.6 - 0.3;
    scene.add(grp);
  };
  banner(-6.5, 3.5, '#5a3a86', '#e2b54a');
  banner(5.5, -1.5, '#5a3a86', '#e2b54a');
  banner(-3, rz - 6, '#2b8a85', '#e8e2d0');
  banner(4.5, rz - 7.5, '#2b8a85', '#e8e2d0');

  // A cairn for the dead, tied with a Violet ribbon.
  const cairn = new THREE.Group();
  const cx = 7.2, cz = 4.2, ch = height(cx, cz);
  cairn.position.set(cx, ch, cz);
  const stoneM = toon('#a49c8c', { flat: true });
  [[0.55, 0.3], [0.45, 0.62], [0.36, 0.9], [0.27, 1.12], [0.18, 1.3]].forEach(([r, y], i) => {
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), stoneM);
    st.scale.y = 0.6; st.position.y = y; st.rotation.y = i * 1.3;
    cairn.add(st); outlines.attach(st, false);
  });
  const rib = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.09, 10, 1).translate(0.35, 0, 0), toon('#5a3a86', { wave: true, side: THREE.DoubleSide }));
  rib.position.set(0.1, 1.05, 0.22);
  cairn.add(rib);
  scene.add(cairn);

  return { sky, grass };
}

// ---- Outlines: one inverted hull per part, all switched together.
export function makeOutlines() {
  const mk = box => new THREE.ShaderMaterial({ uniforms: { uThick: { value: 0.022 }, uBox: { value: box ? 1 : 0 }, uCol: { value: new THREE.Color('#1d1611') } }, vertexShader: OUT_V, fragmentShader: OUT_F, side: THREE.BackSide });
  const mats = [mk(true), mk(false)], list = [];
  return {
    list, mats,
    attach(mesh, isBox) { const o = new THREE.Mesh(mesh.geometry, isBox ? mats[0] : mats[1]); mesh.add(o); list.push(o); },
    set(on) { for (const o of list) o.visible = on; },
  };
}

const box = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.userData.box = 1; return g; };
const sphere = (r, a = Math.PI) => new THREE.SphereGeometry(r, 9, 7, 0, Math.PI * 2, 0, a);

export function buildAssayer(scene, outlines) {
  const g = new THREE.Group();
  const white = toon('#f4f1ea', { grime: 0 }), gold = toon('#e2b54a', { gold: 1 }), teal = toon('#6ff2e0', { emit: 1 });
  const add = (geo, m, x, y, z, box) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); outlines.attach(o, box); return o; };
  add(new THREE.ConeGeometry(0.42, 1.3, 8), white, 0, 0.75, 0);
  add(sphere(0.14), toon('#d9b08c'), 0, 1.5, 0);
  add(sphere(0.16, Math.PI * 0.55), white, 0, 1.53, -0.01);
  add(box(0.2, 0.08, 0.04), gold, 0, 1.5, 0.12, true);
  add(new THREE.TorusGeometry(0.3, 0.025, 5, 20), gold, 0, 1.2, 0).rotation.x = Math.PI / 2;
  [-1, 1].forEach(s => add(box(0.12, 0.1, 0.2), teal, 0.12 * s, 0.05, 0, true));
  scene.add(g);
  return g;
}
