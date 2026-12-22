// ===== core.js: renderer, utils, audio, input =====
// THREE is provided by build.py (three.module.js r160 wrapped as a local namespace)
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const dist2 = (ax, az, bx, bz) => { const dx = ax - bx, dz = az - bz; return dx * dx + dz * dz; };
const angWrap = a => { if (!isFinite(a)) return 0; if (a > Math.PI || a < -Math.PI) { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; a -= Math.PI; } return a; };
let seedS = 1234567;
const srand = () => { seedS = (seedS * 16807) % 2147483647; return (seedS - 1) / 2147483646; };

const IS_TOUCH = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const canvas = $('cv');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !IS_TOUCH, powerPreference: 'high-performance' });
const settings = { quality: IS_TOUCH ? 1 : 2, vol: 0.6, music: 0.5, shake: true, mph: true, invCam: false };
// look direction (round 21): drag, swipe or push the stick right and the view turns right; 'Inverted camera' in Settings flips it
function lookSign25() { return settings.invCam ? 1 : -1; }
function applyQuality() {
  try { setOutlinesVisible(settings.quality > 0); } catch (e) { }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.quality >= 2 ? 2 : settings.quality === 1 ? 1.25 : 0.8));
  renderer.shadowMap.enabled = settings.quality >= 2;
}
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
applyQuality();
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x9fd0ff, 140, 420);
const camera = new THREE.PerspectiveCamera(62, 1, 0.5, 900);
function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w < h ? 78 : 62; camera.updateProjectionMatrix();
  document.body.classList.toggle('phone', IS_TOUCH || Math.min(w, h) < 520);
}
window.addEventListener('resize', onResize); onResize();

const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x4a5a30, 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2d8, 1.6);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
const sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 1; sc.far = 300;
scene.add(sun); scene.add(sun.target);

const matCache = {};
// ---- toon look: 3-band cel ramp + inverted-hull outlines ----
const TOON_RAMP = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
function M(color, opts) {
  const k = color + JSON.stringify(opts || {});
  if (!matCache[k]) matCache[k] = new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: TOON_RAMP }, opts || {}));
  return matCache[k];
}
const OUTLINE_VS = 'uniform float thick;\n#include <common>\n#include <fog_pars_vertex>\nvoid main(){\n mat4 mm = modelMatrix;\n#ifdef USE_INSTANCING\n mm = modelMatrix * instanceMatrix;\n#endif\n vec4 wp = mm * vec4(position,1.0);\n vec3 wn = normalize(mat3(mm) * normal);\n vec4 vp0 = viewMatrix * wp;\n wp.xyz += wn * thick * clamp(-vp0.z * 0.012, 1.0, 4.0);\n vec4 mvPosition = viewMatrix * wp;\n gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}';
const OUTLINE_FS = 'uniform vec3 col;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ gl_FragColor = vec4(col,1.0);\n#include <fog_fragment>\n}';
function mkOutlineMat(th) { return new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { thick: { value: th }, col: { value: new THREE.Color(0x1a1420) } }]), vertexShader: OUTLINE_VS, fragmentShader: OUTLINE_FS, side: THREE.BackSide, fog: true }); }
const OUTLINE_MAT = mkOutlineMat(0.07), OUTLINE_MAT_SM = mkOutlineMat(0.035);
const OUTLINES = [];
function addOutlines(root, small, minSize = 0) {
  const list = []; root.traverse(o => { if (o.isMesh && !o.userData.noOutline && !o.userData.isOutline && o.material && !o.material.transparent && o.material.type !== 'MeshBasicMaterial' && o.material.type !== 'ShaderMaterial' && (o.geometry.type !== 'PlaneGeometry') && (!minSize || Math.max(o.scale.x, o.scale.y, o.scale.z) >= minSize || o.isInstancedMesh || o.geometry.type === 'SphereGeometry' && o.scale.x > 6)) list.push(o); });
  for (const o of list) { const m = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, small ? OUTLINE_MAT_SM : OUTLINE_MAT, o.count) : new THREE.Mesh(o.geometry, small ? OUTLINE_MAT_SM : OUTLINE_MAT); if (o.isInstancedMesh) m.instanceMatrix = o.instanceMatrix; m.userData.isOutline = true; m.castShadow = false; m.receiveShadow = false; m.visible = settings.quality > 0; o.add(m); OUTLINES.push(m); }
}
function setOutlinesVisible(v) { OUTLINES.forEach(m => m.visible = v); }
const geoBox = new THREE.BoxGeometry(1, 1, 1);
const geoCyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
const geoSph = new THREE.SphereGeometry(0.5, 12, 8);
const geoCone = new THREE.ConeGeometry(0.5, 1, 10);
function box(w, h, d, color, x = 0, y = 0, z = 0, parent, opts) {
  const m = new THREE.Mesh(geoBox, typeof color === 'object' ? color : M(color, opts));
  m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m); return m;
}
function cyl(r, h, color, x = 0, y = 0, z = 0, parent, opts) {
  const m = new THREE.Mesh(geoCyl, typeof color === 'object' ? color : M(color, opts));
  m.scale.set(r * 2, h, r * 2); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m); return m;
}
function sph(r, color, x = 0, y = 0, z = 0, parent, opts) {
  const m = new THREE.Mesh(geoSph, typeof color === 'object' ? color : M(color, opts));
  m.scale.set(r * 2, r * 2, r * 2); m.position.set(x, y, z); m.castShadow = true;
  if (parent) parent.add(m); return m;
}
function cone(r, h, color, x = 0, y = 0, z = 0, parent, opts) {
  const m = new THREE.Mesh(geoCone, typeof color === 'object' ? color : M(color, opts));
  m.scale.set(r * 2, h, r * 2); m.position.set(x, y, z); m.castShadow = true;
  if (parent) parent.add(m); return m;
}
function textTex(lines, opt = {}) {
  const c = document.createElement('canvas'); const W = opt.w || 512, H = opt.h || 128;
  c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = opt.bg || '#fff8e0'; g.fillRect(0, 0, W, H);
  if (opt.border !== false) { g.strokeStyle = opt.fg || '#222'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); }
  g.fillStyle = opt.fg || '#222'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const L = Array.isArray(lines) ? lines : [lines];
  const fs = opt.size || Math.min(72, (H - 20) / L.length * 0.8);
  g.font = '900 ' + fs + 'px "Trebuchet MS", sans-serif';
  L.forEach((s, i) => { let f = fs; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; while (g.measureText(s).width > W - 30 && f > 10) { f -= 2; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; } g.fillText(s, W / 2, H / 2 + (i - (L.length - 1) / 2) * fs * 1.1); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function signMesh(lines, w, h, opt = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textTex(lines, opt), side: THREE.FrontSide, fog: true }));
  const back = new THREE.Mesh(m.geometry, m.material); back.rotation.y = Math.PI; back.userData.signBack = true; m.add(back); // readable from both sides (no mirrored text)
  return m;
}
function labelSprite(text, color = '#ffd866', scale = 10) {
  const t = textTex(text, { bg: 'rgba(10,15,30,0.82)', fg: color, w: 512, h: 96, size: 54 });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, fog: false }));
  s.scale.set(scale, scale * 96 / 512, 1); return s;
}

// ===== AUDIO (synth only) =====
const AU = { ctx: null, master: null, eng: null, engGain: null, siren: null, sirenGain: null, mus: null, musGain: null, step: 0, nextT: 0 };
function audioInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  try {
    const C = new (window.AudioContext || window.webkitAudioContext)(); AU.ctx = C;
    AU.master = C.createGain(); AU.master.gain.value = settings.vol; AU.master.connect(C.destination);
    AU.eng = C.createOscillator(); AU.eng.type = 'sawtooth'; AU.eng.frequency.value = 50;
    const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
    AU.engGain = C.createGain(); AU.engGain.gain.value = 0;
    AU.eng.connect(lp); lp.connect(AU.engGain); AU.engGain.connect(AU.master); AU.eng.start();
    AU.siren = C.createOscillator(); AU.siren.type = 'square'; AU.siren.frequency.value = 700;
    AU.sirenGain = C.createGain(); AU.sirenGain.gain.value = 0; AU.siren.connect(AU.sirenGain); AU.sirenGain.connect(AU.master); AU.siren.start();
    AU.musGain = C.createGain(); AU.musGain.gain.value = settings.music * 0.35; AU.musGain.connect(AU.master);
    AU.nextT = C.currentTime + 0.1;
  } catch (e) { AU.ctx = null; }
}
function tone(f, d = 0.12, type = 'square', v = 0.15, when = 0, dest) {
  const C = AU.ctx; if (!C) return; const t = C.currentTime + when;
  const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(g); g.connect(dest || AU.master); o.start(t); o.stop(t + d + 0.02);
}
function noise(d = 0.25, v = 0.3, f = 1200) {
  const C = AU.ctx; if (!C) return; const n = C.sampleRate * d, b = C.createBuffer(1, n, C.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = C.createBufferSource(); s.buffer = b; const fl = C.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f;
  const g = C.createGain(); g.gain.value = v; s.connect(fl); fl.connect(g); g.connect(AU.master); s.start();
}
const SFX = {
  crash: () => { noise(0.35, 0.45, 900); tone(90, 0.2, 'sawtooth', 0.15); },
  bonk: () => { tone(300, 0.08, 'square', 0.12); tone(180, 0.15, 'square', 0.1, 0.06); },
  coin: () => { tone(988, 0.08, 'square', 0.1); tone(1318, 0.2, 'square', 0.1, 0.07); },
  win: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'square', 0.1, i * 0.1)); },
  fail: () => { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.1, i * 0.15)); },
  blip: () => tone(660, 0.05, 'square', 0.07),
  horn: () => { tone(415, 0.35, 'square', 0.12); tone(523, 0.35, 'square', 0.08); },
  door: () => { noise(0.08, 0.2, 2500); tone(140, 0.08, 'square', 0.1); },
  honk: () => { tone(330, 0.15, 'sawtooth', 0.15); tone(300, 0.2, 'sawtooth', 0.12, 0.15); },
  laugh: () => { for (let i = 0; i < 6; i++) noise(0.12, 0.08, 2000 + i * 200); },
};
// music: little sequencer, day = bouncy major, night = moody minor
const SONG = {
  day: { bpm: 112, bass: [48, 48, 55, 55, 53, 53, 55, 52], lead: [72, 0, 76, 79, 0, 76, 74, 72, 0, 71, 72, 74, 76, 0, 79, 0] },
  night: { bpm: 92, bass: [45, 45, 52, 52, 50, 50, 48, 52], lead: [69, 0, 0, 72, 0, 76, 0, 74, 0, 72, 0, 69, 0, 67, 0, 0] },
  chase: { bpm: 150, bass: [40, 40, 52, 40, 43, 43, 55, 43], lead: [76, 76, 0, 79, 0, 76, 74, 0, 76, 76, 0, 83, 0, 81, 79, 0] },
};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function musicTick(mode) {
  const C = AU.ctx; if (!C || settings.music <= 0) return;
  const S = SONG[mode] || SONG.day; const stepT = 60 / S.bpm / 2;
  if (!(AU.nextT >= C.currentTime - 0.1)) AU.nextT = C.currentTime + 0.02; // music was off or paused: rejoin now, don't replay every missed note
  let n15 = 0;
  while (AU.nextT < C.currentTime + 0.25 && n15++ < 16) {
    const i = AU.step, when = AU.nextT - C.currentTime;
    if (i % 2 === 0) tone(mtof(S.bass[(i / 2 | 0) % 8] - 12), stepT * 1.8, 'triangle', 0.5, when, AU.musGain);
    const l = S.lead[i % 16]; if (l) tone(mtof(l), stepT * 0.9, 'square', 0.12, when, AU.musGain);
    if (i % 4 === 2) { /* hat */ }
    AU.step++; AU.nextT += stepT;
  }
}

// ===== INPUT =====
const keys = {};
const inp = { steer: 0, throttle: 0, brake: 0, hand: false, act: false, actP: false, menuP: false, camP: false, hornP: false, mapP: false, ledgerP: false, photoP: false, mx: 0, mz: 0, camYaw: 0, camDrag: 0 };
let pressedOnce = {};
window.addEventListener('keydown', e => { if (!keys[e.code]) pressedOnce[e.code] = true; keys[e.code] = true; if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault(); audioInit(); });
window.addEventListener('keyup', e => { keys[e.code] = false; });
let mouseDown = false, lastMX = 0;
canvas.addEventListener('mousedown', e => { mouseDown = true; lastMX = e.clientX; audioInit(); });
window.addEventListener('mouseup', () => mouseDown = false);
window.addEventListener('mousemove', e => { if (mouseDown) { inp.camDrag += lookSign25() * (e.clientX - lastMX) * 0.006; lastMX = e.clientX; } });
// touch
const touch = { sx: 0, sy: 0, gas: false, brake: false, act: false, hand: false, menu: false, cam: false, stickId: null };
(function setupTouch() {
  const st = $('stick'), kn = $('knob');
  const setK = (x, y) => { kn.style.left = (45 + x * 45) + 'px'; kn.style.top = (45 + y * 45) + 'px'; };
  const sMove = t => { const r = st.getBoundingClientRect(); let x = (t.clientX - r.left - r.width / 2) / (r.width / 2), y = (t.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } touch.sx = x; touch.sy = y; setK(x, y); };
  st.addEventListener('touchstart', e => { e.preventDefault(); audioInit(); const t = e.changedTouches[0]; touch.stickId = t.identifier; sMove(t); }, { passive: false });
  st.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === touch.stickId) sMove(t); }, { passive: false });
  const sEnd = e => { for (const t of e.changedTouches) if (t.identifier === touch.stickId) { touch.stickId = null; touch.sx = touch.sy = 0; setK(0, 0); } };
  st.addEventListener('touchend', sEnd); st.addEventListener('touchcancel', sEnd);
  const bind = (id, k) => { const b = $(id); b.addEventListener('touchstart', e => { e.preventDefault(); audioInit(); touch[k] = true; if (k !== 'gas' && k !== 'brake' && k !== 'hand') pressedOnce['T_' + k] = true; b.classList.add('on'); }, { passive: false });
    const up = e => { e.preventDefault(); touch[k] = false; b.classList.remove('on'); }; b.addEventListener('touchend', up, { passive: false }); b.addEventListener('touchcancel', up, { passive: false });
    b.addEventListener('mousedown', e => { touch[k] = true; if (k !== 'gas' && k !== 'brake' && k !== 'hand') pressedOnce['T_' + k] = true; }); b.addEventListener('mouseup', () => touch[k] = false); };
  bind('bGas', 'gas'); bind('bBrake', 'brake'); bind('bAct', 'act'); bind('bHand', 'hand'); bind('bMenu', 'menu'); bind('bCam', 'cam');
  // camera swipe on empty canvas
  let cid = null, cx = 0;
  canvas.addEventListener('touchstart', e => { audioInit(); const t = e.changedTouches[0]; cid = t.identifier; cx = t.clientX; }, { passive: true });
  canvas.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === cid) { inp.camDrag += lookSign25() * (t.clientX - cx) * 0.008; cx = t.clientX; } }, { passive: true });
})();
let padPrev = [];
function readInput() {
  const k = keys;
  let steer = (k.KeyA || k.ArrowLeft ? -1 : 0) + (k.KeyD || k.ArrowRight ? 1 : 0);
  let thr = (k.KeyW || k.ArrowUp) ? 1 : 0, brk = (k.KeyS || k.ArrowDown) ? 1 : 0;
  let mx = steer, mz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0);
  let hand = !!(k.Space || k.ShiftLeft);
  const P = pressedOnce;
  let actP = !!(P.KeyE || P.Enter || P.T_act), menuP = !!(P.Escape || P.T_menu), camP = !!(P.KeyC || P.T_cam), hornP = !!P.KeyH, mapP = !!(P.KeyM || P.Tab), ledgerP = !!P.KeyL, photoP = !!P.KeyP;
  // touch
  if (Math.abs(touch.sx) > 0.08 || Math.abs(touch.sy) > 0.08) { steer = touch.sx; mx = touch.sx; mz = touch.sy; }
  if (touch.gas) thr = 1; if (touch.brake) brk = 1; if (touch.hand) hand = true;
  // gamepad
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = pads && [...pads].find(p => p && p.connected);
  if (gp) {
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, rx = gp.axes[2] || 0;
    if (Math.abs(ax) > 0.15) { steer = ax; mx = ax; } if (Math.abs(ay) > 0.15) mz = ay;
    if (Math.abs(rx) > 0.2) inp.camDrag += lookSign25() * rx * 0.05;
    const b = i => gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.3);
    const bp = i => b(i) && !padPrev[i];
    const rt = gp.buttons[7] ? gp.buttons[7].value : 0, lt = gp.buttons[6] ? gp.buttons[6].value : 0;
    if (rt > 0.05) thr = Math.max(thr, rt); if (lt > 0.05) brk = Math.max(brk, lt);
    if (b(1)) hand = true;
    if (bp(0) || bp(3)) actP = true; if (bp(9)) menuP = true; if (bp(5)) camP = true; if (bp(2)) hornP = true; if (bp(8)) mapP = true; if (bp(4)) ledgerP = true;
    if (b(12)) thr = 1; if (b(13)) brk = 1; if (b(14)) { steer = -1; mx = -1; } if (b(15)) { steer = 1; mx = 1; }
    padPrev = gp.buttons.map((_, i) => b(i));
  }
  Object.assign(inp, { steer: clamp(steer, -1, 1), throttle: thr, brake: brk, hand, actP, menuP, camP, hornP, mapP, ledgerP, photoP, mx, mz });
  pressedOnce = {};
}
