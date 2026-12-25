// SALT, the look (Vera). Three colours, one low sun, hard shadows a hundred metres long. Drawn straight to the screen, no passes afterwards.
import * as THREE from 'three';
import { U } from './light.js';
import { createCrust, createStones, setLow } from './crust.js';
import { createLine } from './line.js';
import { createSky } from './sky.js';
const COL = { salt: '#e9e2db', red: '#b8191a', black: '#0b0a0b', coat: '#0b0a0b', wood: '#1a1615', iron: '#191617', rock: '#33302f', bone: '#d8cfc6', cloth: '#5c5452', ember: '#e2301c', skin: '#cbbdb2', steel: '#b9b3b0', figure: '#ffffff' };

export default function create(G) {
  const S0 = G.save.data.settings; if (!G.params.get('q') && !S0.quality && S0.qualityAuto) G.quality = S0.qualityAuto; const Q = () => G.quality;
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: true, powerPreference: 'high-performance' }), gl = r.getContext(); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; G.scene.fog = new THREE.Fog('#ffffff', 1, 1e5); G.scene.background = null; G.camera.near = .2; G.camera.far = 6000; G.camera.updateProjectionMatrix();
  const near = new THREE.DirectionalLight('#fff', 1), far = new THREE.DirectionalLight('#fff', 1); for (const l of [near, far]) { l.castShadow = true; G.scene.add(l, l.target); } far.shadow.autoUpdate = false;
  const crust = createCrust(G, r), stones = createStones(1500), cut = createLine(G), sky = createSky(); G.scene.add(crust.root, stones, cut.mesh, cut.preview, sky);
  let W = 1, H = 1, scale = 1, n = 0, sunT = 1, sunV = 1, night = 0, nightT = 0; const t = new THREE.Vector3(), rx = new THREE.Vector3(), uy = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), A0 = new THREE.Color(), B0 = new THREE.Color();
  function shadows() { const q = Q(), a = { low: [1024, 1024], medium: [2048, 1024], high: [3072, 2048] }[q], w = { low: 62, medium: 78, high: 92 }[q], set = (l, x, y, hw, hh) => { if (l.shadow.mapSize.x !== x || l.shadow.mapSize.y !== y) { l.shadow.mapSize.set(x, y); l.shadow.map?.dispose(); l.shadow.map = null; } const c = l.shadow.camera; c.left = -hw; c.right = hw; c.top = hh; c.bottom = -hh; c.near = 1; c.far = 1500; c.updateProjectionMatrix(); }; set(near, a[0], a[1], w, 30); set(far, q === 'low' ? 1024 : 2048, 512, 520, 130); near.shadow.bias = -.0005; near.shadow.normalBias = .10; far.shadow.bias = -.002; far.shadow.normalBias = .6; near.shadow.radius = 1; far.shadow.radius = 1; far.shadow.needsUpdate = true; stones.geometry.instanceCount = { low: 900, medium: 1200, high: 1500 }[q]; setLow(q === 'low'); }
  const mix = (u, a, b, k) => u.value.copy(A0.set(a)).lerp(B0.set(b), k);
  function light() { const k = 1 - sunV, el = (7.2 - 5.7 * k) * Math.PI / 180, c = Math.cos(el); U.uSun.value.set(-.451 * c, Math.sin(el), -.892 * c); U.uDusk.value = k; U.uNight.value = night; const d = Math.max(k, night); mix(U.uLit, '#fff3ea', '#e3c4b9', k); mix(U.uHot, '#fffaf4', '#f6d5c8', k); mix(U.uShade, '#a9a2a5', '#6d6268', k); mix(U.uRed, '#c81d15', '#c01410', k); if (night > 0) { for (const u of [U.uLit, U.uHot]) u.value.lerp(A0.set('#5f6474'), night); U.uShade.value.lerp(A0.set('#494d5c'), night); U.uRed.value.lerp(A0.set('#5a0f12'), night); } void d; }
  // ---- materials: one shader, plain colours; `coat` can turn to salt by quarters
  const cache = new Map();
  function material(name, o = {}) {
    if (crust.mat[name]) return crust.mat[name]; const key = name + JSON.stringify(o); let m = cache.get(key); if (m) return m; if (!COL[name]) console.warn('art.material: unknown', name); m = new THREE.MeshLambertMaterial({ color: o.color ?? COL[name] ?? '#f0f', vertexColors: o.vertexColors ?? name === 'figure', side: o.side ?? (name === 'figure' ? THREE.DoubleSide : THREE.FrontSide) }); m.name = name; const salt = { value: 0 }, glow = { value: o.glow ?? (name === 'ember' ? 1 : 0) }, grain = { value: { wood: 1, rock: 1.2, iron: .5, bone: .7, salt: .6 }[name] ?? 0 }; m.userData.salt = salt; m.userData.glow = glow;
    m.onBeforeCompile = s => { s.uniforms.mSalt = salt; s.uniforms.mGlow = glow; s.uniforms.mGrain = grain; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vL; uniform float mSalt, mGlow, mGrain;\nvoid main() {').replace('#include <color_fragment>', `#include <color_fragment>
      sGlow = mGlow; if (mGrain > .01) { vec4 t = texture2D(uCrust, vec2(vL.x + vL.z, vL.y * .22) * .37), t2 = texture2D(uCrust, vec2(vL.x - vL.z, vL.y) * .09); diffuseColor.rgb *= 1. + mGrain * ((t.b - .5) * .55 + (t2.a - .5) * .5); }
      if (mSalt > .01) { float h = texture2D(uCrust, vL.xy * .31 + vL.z * .17).a * .55 + texture2D(uCrust, vL.zy * .9).b * .25 + (1. - clamp(vL.y / 1.7, 0., 1.)) * .45; float k = smoothstep(-.02, .03, mSalt * .30 - h); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .90, .87) * (.86 + .28 * texture2D(uCrust, vL.xy * 2.3).b), k); }`); }; m.customProgramCacheKey = () => 'plainmat'; cache.set(key, m); return m;
  }
  const art = { material, shape: s => crust.shape(s), has: n => !!crust.mat[n] || n in COL, prop() { return new THREE.Group(); }, U, near, far, crust, get info() { return info; },
    sun(v, now) { sunT = v; if (now) { sunV = v; light(); } }, night(v = 1) { nightT = v; },
    levelStart(level) { crust.level(level); art.sun(G.game.sun, true); night = nightT = 0; light(); shadows(); },
    frame(dt, real) { U.uTime.value = G.time.t; if (sunV !== sunT || night !== nightT) { sunV += Math.max(-real * .06, Math.min(real * .06, sunT - sunV)); night += Math.max(-real * .2, Math.min(real * .2, nightT - night)); light(); } crust.frame(); cut.frame(); },
    resize(w, h) { W = w; H = h; r.setPixelRatio(Math.min(devicePixelRatio || 1, { low: 1, medium: 1.35, high: 2 }[Q()]) * scale); r.setSize(w, h, false); },
    setQuality(q) { G.quality = q; scale = 1; shadows(); art.resize(W, H); },
    render() {
      const cam = G.camera, p = G.player?.pos || t.set(0, 0, 0), L = U.uSun.value; cam.updateMatrixWorld(); rx.crossVectors(UP, L).normalize(); uy.crossVectors(L, rx);
      // the near box follows her, a little ahead of the camera, snapped to whole texels
      const c = near.shadow.camera, sx = (c.right - c.left) / near.shadow.mapSize.x, sy = (c.top - c.bottom) / near.shadow.mapSize.y; cam.getWorldDirection(t); const cx = p.x + t.x * 30, cz = p.z + t.z * 30, cy = Math.max(0, p.y * .6) + 9; let a = cx * rx.x + cz * rx.z, b = cx * uy.x + cy * uy.y + cz * uy.z, d = cx * L.x + cy * L.y + cz * L.z; a = Math.round(a / sx) * sx; b = Math.round(b / sy) * sy; near.target.position.copy(rx).multiplyScalar(a).addScaledVector(uy, b).addScaledVector(L, d); near.position.copy(near.target.position).addScaledVector(L, 900); near.target.updateMatrixWorld();
      far.target.position.set(0, 60, 0); far.position.copy(far.target.position).addScaledVector(L, 750); far.target.updateMatrixWorld(); if (n++ % 4 === 0) far.shadow.needsUpdate = true;
      r.setRenderTarget(null); r.render(G.scene, cam); info = { calls: r.info.render.calls, triangles: r.info.render.triangles }; if (!G.TEST) { const k = performance.now(); adapt(lastReal ? (k - lastReal) / 1000 : 1 / 60); lastReal = k; }
    } };
  let info = { calls: 0, triangles: 0 }, lastReal = 0, floorT = 0; const TIER = { high: 'medium', medium: 'low' }, A = { ema: 1 / 60, slow: 0, fast: 0, before: 0, settle: 0, useless: 0, hold: 0 };
  function stepTier() { const set = G.save.data.settings, to = TIER[Q()]; floorT = 0; if (!to || set.quality || G.params.get('q')) return false; set.qualityAuto = to; G.save.write(); art.setQuality(to); Object.assign(A, { ema: 1 / 60, slow: 0, before: 0, settle: 2, useless: 0, hold: 0 }); G.events.emit('quality:auto', { quality: to }); return true; }
  function adapt(dt) {
    if (dt > .2 || (document.hidden && !G.TEST)) return; A.ema += (dt - A.ema) * .08; const locked = Math.abs(A.ema - 1 / 30) < .0012;
    if (A.ema > 1 / 45 && !locked && (scale <= .56 || A.hold > 0)) { if ((floorT += dt) > 4 && stepTier()) return; } else floorT = Math.max(0, floorT - dt);
    if (A.hold > 0) { A.hold -= dt; return; }
    if (A.settle > 0) { if ((A.settle -= dt) > 0) return; if (A.before) { if (A.ema > A.before * .93) A.useless++; else A.useless = 0; A.before = 0; if (A.useless >= 2) { A.useless = 0; A.hold = 40; scale = 1; art.resize(W, H); return; } } }
    if (A.ema > 1 / 50) { A.slow += dt; A.fast = 0; } else { A.slow = Math.max(0, A.slow - dt); if (A.ema < 1 / 57) A.fast += dt; else A.fast = 0; }
    if (A.slow > 1 && scale > .56) { A.before = A.ema; scale = Math.max(.55, scale * (A.ema > 1 / 32 ? .72 : .85)); A.slow = 0; A.settle = 1; art.resize(W, H); } else if (A.fast > 20 && scale < 1) { scale = Math.min(1, scale * 1.12); A.fast = 0; A.settle = 1; art.resize(W, H); }
  }
  art.adapt = adapt; Object.defineProperty(art, 'scale', { get: () => scale });
  const tick = () => new Promise(res => { const c = new MessageChannel(); c.port1.onmessage = () => res(); c.port2.postMessage(0); }), parallel = r.extensions.has('KHR_parallel_shader_compile'), done = new WeakSet();
  art.compile = async function () {
    const seen = new Map(), P = p => { if (!G.booted) G.events.emit('boot:progress', { p: .4 + .55 * p, what: 'shaders' }); }; G.scene.updateMatrixWorld(true);
    G.scene.traverse(o => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { const key = m.customProgramCacheKey(), k = (key === 'plainmat' ? 'p' + m.side + m.transparent + m.vertexColors : m.uuid) + (o.isInstancedMesh ? 'i' : '') + (o.instanceColor ? 'c' : '') + (o.isSkinnedMesh ? 's' : '') + o.receiveShadow; if (seen.has(k)) continue; seen.set(k, o); } });
    const jobs = [...seen.values()]; for (let i = 0; i < jobs.length; i++) { const par = jobs[i].parent, vis = jobs[i].visible; try { jobs[i].visible = true; r.compile(jobs[i], G.camera, G.scene); } catch (e) { console.warn('compile', e); } jobs[i].visible = vis; void par; P(.4 * i / jobs.length); await tick(); }
    const t0 = performance.now(); let left = r.info.programs.filter(p => !done.has(p)); const all = left.length || 1; while (left.length && performance.now() - t0 < 15000) { if (parallel) { left = left.filter(p => !(p.isReady() && done.add(p))); await new Promise(res => setTimeout(res, 12)); } else { const p = left.pop(); gl.getProgramParameter(p.program, gl.LINK_STATUS); done.add(p); await tick(); } P(.4 + .6 * (1 - left.length / all)); }
  };
  G.events.on('sun', e => art.sun(e.v)); light(); shadows(); return art;
}
