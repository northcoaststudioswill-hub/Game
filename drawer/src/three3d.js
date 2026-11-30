// ---- 3D: renderer, worlds, materials, shapes, particles, camera feel ----
const glc = document.getElementById('g');
const R3 = new THREE.WebGLRenderer({ canvas: glc, antialias: true, powerPreference: 'high-performance' });
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 0.92;
function size3d() {
  const dpr = maxDpr();
  R3.setPixelRatio(dpr);
  // fill the whole window (on an upright phone, just the game area at the top)
  const w = VW * SC / dpr, h = VH * SC / dpr, l = (OX + VX0 * SC) / dpr, tp = (OY + VY0 * SC) / dpr;
  R3.setSize(w, h, false);
  glc.style.width = w + 'px'; glc.style.height = h + 'px'; glc.style.left = l + 'px'; glc.style.top = tp + 'px';
}
addEventListener('resize', size3d); size3d();

let WORLD = null;            // the 3D world on screen now: {scene, camera, tick(dt)}
let TIMESCALE = 1, SLOWMO = 0;
function slowmo(t = 0.5) { SLOWMO = Math.max(SLOWMO, t); }

// ---- materials (cached) ----
const _mats = {};
function mat(col, o = {}) {
  const key = col + JSON.stringify(o);
  if (_mats[key]) return _mats[key];
  const m = new THREE.MeshPhysicalMaterial({
    color: col, roughness: o.r ?? 0.42, metalness: o.m ?? 0, clearcoat: o.cc ?? 0.45, clearcoatRoughness: 0.3,
    sheen: o.sheen ?? 0, sheenColor: new THREE.Color(o.sheenColor || '#ffffff'), sheenRoughness: 0.5,
    emissive: new THREE.Color(o.em || '#000000'), emissiveIntensity: o.ei ?? 1,
    transparent: o.op != null, opacity: o.op ?? 1, side: o.double ? THREE.DoubleSide : THREE.FrontSide,
    flatShading: !!o.flat,
  });
  if (o.map) m.map = o.map;
  return (_mats[key] = m);
}
function mk(geo, material, x = 0, y = 0, z = 0, parent = null, shadow = true) {
  const m = new THREE.Mesh(geo, material); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  if (parent) parent.add(m); return m;
}
// a box with round edges and smooth normals
// top-down UVs for flat-topped shapes (tables, saucers) so textures aren't pinched to the middle
function planarUV(g, size) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / size + 0.5, p.getZ(i) / size + 0.5); uv.needsUpdate = true; return g; }
function roundedBox(w, h, d, r, seg = 3) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2), p = g.attributes.position, n = g.attributes.normal;
  const v = new THREE.Vector3(), c = new THREE.Vector3(), ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
  // pull grid points toward the edges so the rounding has enough of them
  const warp = (t, half, inner) => { const s = t / half; const k = Math.sign(s) * Math.pow(Math.abs(s), 0.55); return k * half; };
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.set(warp(v.x, w / 2), warp(v.y, h / 2), warp(v.z, d / 2));
    c.set(clamp(v.x, -ix, ix), clamp(v.y, -iy, iy), clamp(v.z, -iz, iz));
    const off = v.clone().sub(c);
    if (off.lengthSq() > 1e-9) { off.normalize(); n.setXYZ(i, off.x, off.y, off.z); v.copy(c).addScaledVector(off, r); }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  p.needsUpdate = true; n.needsUpdate = true;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) uv.setXY(i, x / w + 0.5, (n.getY(i) > 0 ? -z : z) / d + 0.5); else if (ax >= az) uv.setXY(i, (n.getX(i) > 0 ? -z : z) / d + 0.5, y / h + 0.5); else uv.setXY(i, (n.getZ(i) > 0 ? x : -x) / w + 0.5, y / h + 0.5);
  }
  uv.needsUpdate = true; return g;
}
const GEO = {
  sphere: new THREE.SphereGeometry(1, 28, 20),
  sphereLo: new THREE.SphereGeometry(1, 10, 8),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 32),
  capsule: (r, l) => new THREE.CapsuleGeometry(r, l, 6, 12),
};
function canvasTex(w, h, fn, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); fn(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function woodTex(base = '#c99a62', dark = 'rgba(110,70,35,0.32)', repeat = [3, 3]) {
  return canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      const y = i * 20 + Math.random() * 8;
      x.strokeStyle = dark; x.lineWidth = 1 + Math.random() * 2.5; x.beginPath(); x.moveTo(0, y);
      for (let k = 0; k <= 8; k++) x.lineTo(k * 64, y + Math.sin(k * 1.3 + i) * 5);
      x.stroke();
    }
    for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(90,55,25,0.35)'; x.lineWidth = 2; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 14, 5, 0, 0, 7); x.stroke(); }
    x.fillStyle = 'rgba(0,0,0,0.06)'; for (let i = 0; i < 300; i++) x.fillRect(Math.random() * w, Math.random() * h, 2, 1);
  }, repeat);
}

// ---- a soft warm room for shiny things to reflect (made once) ----
let ENV = null;
function getEnv() {
  if (ENV) return ENV;
  const es = new THREE.Scene();
  const sky = canvasTex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff6e6'); g.addColorStop(0.45, '#f3d9b0'); g.addColorStop(0.55, '#9a6a42'); g.addColorStop(1, '#3a2414'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  es.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide })));
  const lamp = (x, y, z, sx, sy, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  lamp(6, 14, 8, 10, 6, '#ffffff'); lamp(-12, 6, -6, 6, 8, '#cfe0ff'); lamp(10, 3, -10, 5, 5, '#ffd9a0');
  const pm = new THREE.PMREMGenerator(R3); ENV = pm.fromScene(es, 0.02).texture; pm.dispose();
  return ENV;
}

// ---- a world: scene + warm soft light + shadows + camera with shake ----
function makeWorld(o = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(o.bg || '#2c1c10');
  scene.environment = getEnv(); scene.environmentIntensity = o.env ?? 0.55;
  if (o.fog) scene.fog = new THREE.Fog(o.bg || '#2c1c10', o.fog[0], o.fog[1]);
  const hemi = new THREE.HemisphereLight(o.sky || '#fff1d8', o.ground || '#6b4426', o.hemi ?? 0.75); scene.add(hemi);
  const sun = new THREE.DirectionalLight(o.sunCol || '#fff0d6', o.sun ?? 2.1);
  sun.position.set(...(o.sunPos || [7, 16, 9])); sun.castShadow = true;
  const sb = o.shadowBox || 14;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -sb, right: sb, top: sb, bottom: -sb, near: 1, far: 60 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
  scene.add(sun); scene.add(sun.target);
  const fill = new THREE.DirectionalLight('#bcd4ff', 0.35); fill.position.set(-8, 6, -6); scene.add(fill);
  const rim = new THREE.DirectionalLight(o.rimCol || '#ffe6c4', o.rim ?? 1.5); rim.position.set(-5, 7, -14); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(o.fov || 40, W / H, 0.1, 300);
  const w = { scene, camera, sun, hemi, puffs: new Puffs(scene), cam: { pos: new THREE.Vector3(...(o.camPos || [0, 14, 12])), look: new THREE.Vector3(...(o.look || [0, 0, 0])) }, tick: null };
  camera.position.copy(w.cam.pos); camera.lookAt(w.cam.look);
  return w;
}
function roomTex(mood) {
  const M = { warm: ['#5a3a24', '#c98a4a', '#ffe0a0'], cool: ['#2c3a4a', '#6f8fae', '#dff0ff'], sink: ['#3f6a78', '#9fd0dc', '#ffffff'], sunset: ['#4a2430', '#d0704a', '#ffd08a'] }[mood] || ['#5a3a24', '#c98a4a', '#ffe0a0'];
  return canvasTex(1024, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, M[0]); g.addColorStop(0.65, M[1]); g.addColorStop(1, M[0]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.filter = 'blur(10px)';
    x.fillStyle = M[2]; x.globalAlpha = 0.85; x.fillRect(w * 0.12, h * 0.12, w * 0.14, h * 0.45); x.fillRect(w * 0.62, h * 0.1, w * 0.12, h * 0.4);
    x.globalAlpha = 0.6; const lg = x.createRadialGradient(w * 0.42, h * 0.3, 2, w * 0.42, h * 0.3, 70); lg.addColorStop(0, '#fff6d0'); lg.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = lg; x.fillRect(w * 0.3, 0, w * 0.25, h * 0.7);
    x.globalAlpha = 0.5; for (let i = 0; i < 16; i++) { x.fillStyle = ['#2a1a10', '#6a3a24', '#3d6fc0', '#c8423a', '#3f9a55', '#d9a52a'][i % 6]; const bx = (i * 97) % w, bh = 30 + (i * 37) % 60; x.fillRect(bx, h * 0.72 - bh, 18 + (i * 13) % 40, bh); }
    x.globalAlpha = 0.7; x.fillStyle = M[0]; x.fillRect(0, h * 0.72, w, h * 0.28);
    x.filter = 'none'; x.globalAlpha = 1;
  });
}
function addRoom(world, mood = 'warm') {
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(48, 48, 34, 48, 1, true), new THREE.MeshBasicMaterial({ map: roomTex(mood), side: THREE.BackSide, fog: false }));
  cyl.position.y = 6; world.scene.add(cyl);
  const tint = { warm: '#2a1a0e', cool: '#1a222c', sink: '#5d8a96', sunset: '#3a1c20' }[mood];
  world.scene.background = new THREE.Color(tint);
  if (world.scene.fog) world.scene.fog.color = new THREE.Color(tint);
  return cyl;
}
function render3d(dt) {
  if (!WORLD) { R3.setClearColor('#1a120c'); R3.clear(); return; }
  const w = WORLD;
  if (w.tick) w.tick(dt);
  if (w.followG) followCam(w, w.followG);
  if (w.phys) physStep(w, dt);
  w.puffs.tick(dt);
  // camera ease + shake
  w.camera.position.lerp(w.cam.pos, Math.min(1, dt * 4));
  if (!w._look) w._look = w.cam.look.clone();
  w._look.lerp(w.cam.look, Math.min(1, dt * 4));
  const sh = SHAKE * 0.012;
  w.camera.position.x += rand(-sh, sh); w.camera.position.y += rand(-sh, sh);
  w.camera.lookAt(w._look);
  fitCamera(w.camera);
  R3.render(w.scene, w.camera);
  if (typeof replayCapture === 'function') replayCapture();     // the instant-replay box keeps the last second
}
function setWorld(w, snap = true) { WORLD = w; if (w && snap) { w.camera.position.copy(w.cam.pos); w._look = w.cam.look.clone(); w.camera.lookAt(w._look); } }
// 3D point -> overlay coordinates (1280x720)
const _v = new THREE.Vector3();
// a wider (or taller) window shows more of the room around the same 1280x720 view: same vertical framing of the middle, wider aspect
function fitCamera(cam) {
  if (!cam || !cam.isPerspectiveCamera) return;
  if (cam.userData.fov0 == null) cam.userData.fov0 = cam.fov;
  const fov = 2 * Math.atan(Math.tan(cam.userData.fov0 * Math.PI / 360) * VH / H) * 180 / Math.PI, asp = VW / VH;
  if (Math.abs(cam.fov - fov) > 1e-4 || Math.abs(cam.aspect - asp) > 1e-4) { cam.fov = fov; cam.aspect = asp; cam.updateProjectionMatrix(); }
}
function toScreen(v, cam = WORLD && WORLD.camera) { _v.copy(v).project(cam); return [(_v.x + 1) / 2 * VW + VX0, (1 - _v.y) / 2 * VH + VY0, _v.z]; }
// the middle 1280x720 part of the 3D canvas, in its pixels (for the replay and photo snapshots)
function glcMid() { const s = glc.width / VW; return [-VX0 * s, -VY0 * s, W * s, H * s]; }
// overlay coordinates -> a point on the plane y = h
const _ray = new THREE.Raycaster();
function worldAt(sx, sy, h = 0, cam = WORLD && WORLD.camera) {
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  fitCamera(cam); _ray.setFromCamera(new THREE.Vector2((sx - VX0) / VW * 2 - 1, 1 - (sy - VY0) / VH * 2), cam);
  const t = (h - _ray.ray.origin.y) / _ray.ray.direction.y;
  return _ray.ray.origin.clone().addScaledVector(_ray.ray.direction, t);
}

// ---- particles: dust puffs, sparkles, splashes ----
class Puffs {
  constructor(scene) { this.scene = scene; this.list = []; }
  add(pos, o = {}) {
    const n = o.n || 8;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(GEO.sphereLo, new THREE.MeshStandardMaterial({ color: o.col || '#f3e6d0', transparent: true, opacity: 0.9, roughness: 1, emissive: o.glow || '#000000' }));
      const a = rand(0, Math.PI * 2), sp = rand(0.4, 1) * (o.spread || 2);
      m.position.copy(pos); const s = (o.size || 0.18) * rand(0.6, 1.3); m.scale.setScalar(s);
      const settle = o.settle ?? !o.glow;
      m.userData = { vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: rand(0.3, 1) * (o.up ?? 1.5), life: (o.life || 0.6) * (settle ? 2.2 : 1), t: 0, s, grow: o.grow ?? 1.6, grav: o.grav ?? -3, settle, floor: pos.y - 0.28, drag: settle ? 2.2 : 0 };
      this.scene.add(m); this.list.push(m);
    }
  }
  tick(dt) {
    this.list = this.list.filter(m => {
      const u = m.userData; u.t += dt;
      if (u.t >= u.life) { this.scene.remove(m); m.material.dispose(); return false; }
      const k = u.t / u.life;
      if (u.settle) {
        const dr = Math.exp(-u.drag * dt); u.vx *= dr; u.vz *= dr;
        u.vy = u.vy * dr + (u.grav < 0 ? -1.2 : u.grav) * dt;
        m.position.x += u.vx * dt; m.position.y += u.vy * dt; m.position.z += u.vz * dt;
        if (m.position.y < u.floor) { m.position.y = u.floor; u.vy = 0; u.vx *= 0.9; u.vz *= 0.9; u.landed = true; }
        const gr = 1 + Math.min(k * 3, 1) * u.grow * 0.8;
        m.scale.set(u.s * gr, u.s * gr * (u.landed ? 0.45 : 1), u.s * gr); m.material.opacity = 0.75 * (1 - k * k);
      } else {
        u.vy += u.grav * dt; m.position.x += u.vx * dt; m.position.y += u.vy * dt; m.position.z += u.vz * dt;
        m.scale.setScalar(u.s * (1 + k * u.grow)); m.material.opacity = 0.9 * (1 - k);
      }
      return true;
    });
  }
}
