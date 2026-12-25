// The print look of China Shop (Vera). API in ARCHITECTURE.md. Everything is drawn by one pipeline at every quality level, so colours never differ.
import * as THREE from 'three';
import { U } from './ink.js';
import { material, INKS } from './materials.js';
import { createPost } from './post.js';
import { createPaint, createSplats } from './paint.js';
import { createCity } from './city.js';
import { prop, PROPS, dressShop } from './props.js';

export default function create(G) {
  const S0 = G.save.data.settings; if (!G.params.get('q') && !S0.quality && S0.qualityAuto) G.quality = S0.qualityAuto; const Q = () => G.quality;
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: false, powerPreference: 'high-performance' }), gl = r.getContext();
  { const f = gl.blendFuncSeparate.bind(gl); gl.blendFuncSeparate = (a, b, c, d) => inPaint ? f(a, b, c, d) : f(a, b, gl.ZERO, gl.ONE); } let inPaint = false;   // see-through things must not touch the outline key in alpha
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping; G.scene.fog = new THREE.Fog('#ffffff', 1, 1000); G.scene.background = null;
  const sun = new THREE.DirectionalLight('#ffffff', 1); sun.castShadow = true; sun.shadow.bias = -.0007; sun.shadow.normalBias = .03; G.scene.add(sun, sun.target);
  const post = createPost(r), paint = createPaint(r, Q()), splats = createSplats(G), city = createCity(); G.scene.add(city.dome); const dressing = new THREE.Group(); dressing.name = 'dressing'; G.scene.add(dressing, splats.mesh);
  let tickN = 0, rampOn = false, rampAt = -99, kick = 0; const stockList = []; let W = 1, H = 1, scale = 1, flash = 0; const tmp = new THREE.Vector3(), t2 = new THREE.Vector3(), fcol = new THREE.Color('#fff4d8');
  function setupShadow() { const s = { low: 1024, medium: 2048, high: 3072 }[Q()], e = { low: 24, medium: 30, high: 34 }[Q()], c = sun.shadow.camera; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; } c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = 210; c.updateProjectionMatrix(); sun.shadow.radius = 1.2; }
  const ratio = () => Math.min(devicePixelRatio || 1, { low: 1, medium: 1.35, high: 2 }[Q()]) * scale;
  const LIGHT = { up: { sun: [.58, .27, .80], tint: '#ffedb8', shade: '#d6d0e0', vig: .08 }, down: { sun: [-.66, .22, .72], tint: '#ffcf86', shade: '#b5a9cf', vig: .28 } }; let cur = LIGHT.up, from = cur, to = cur, lightK = 1; const shade0 = new THREE.Color(), tint0 = new THREE.Color(), hotA = new THREE.Color('#ffb3c0'), hotB = new THREE.Color('#fff06a'), cA = new THREE.Color(), cB = new THREE.Color(), sA = new THREE.Vector3();
  function setLight(a, b = a, k = 0) { U.csSun.value.set(...a.sun).lerp(sA.set(...b.sun), k).normalize(); U.csSunTint.value.copy(cA.set(a.tint).lerp(cB.set(b.tint), k)); U.csShade.value.copy(cA.set(a.shade).lerp(cB.set(b.shade), k)); shade0.copy(U.csShade.value); tint0.copy(U.csSunTint.value); post.u.vig.value = a.vig + (b.vig - a.vig) * k; }
  const art = {
    material, prop, INKS, PROPS, U, sun, post, info: post.info,
    paint(pos, radius = .8, color = '#e8432e') { paint.add(pos, radius, color); for (let i = 0; i < 4; i++) splats.add(pos, Math.max(.5, radius), color); }, clearPaint() { paint.clear(); splats.clear(); },
    flash(a = .4, color) { flash = Math.max(flash, a); fcol.set(color || '#fff4d8'); },
    // up = gold morning from the east; down = the light has gone round to the west and turned to honey
    mood(name, now) { const M = LIGHT[name] || LIGHT.up; if (now) { lightK = 1; setLight(M); cur = M; } else { from = cur; to = M; lightK = 0; } }, dragon: null, levelStart(level) { art.mood(G.game.phase, true); paint.clear(); splats.clear(); dressing.clear(); dressShop(level, dressing, G); setupShadow();
      if (level.id === 'store') { art.dragon = G.chars?.dragon?.() || null; if (art.dragon) dressing.add(art.dragon.object); } }, levelEnd() { art.dragon?.dispose?.(); art.dragon = null; dressing.clear(); },
    // the street and the city are only drawn when a window or the front door could show them

    frame(dt, dtReal) { U.csTime.value = G.time.t; { // Rampage: a hot flash when it catches, then only a restless print, so china stays blue and white and paint keeps its colour. It cools at once when he stands still.
        const k = Math.min(1, Math.max(0, ((G.player?.rampage || 0) - .62) / .3)) * Math.min(1, Math.max(0, ((G.player?.speed || 0) - 5) / 6)); if (k > .5 && !rampOn) { rampOn = true; if (G.time.real - rampAt > 6) { kick = 1; rampAt = G.time.real; } } else if (k < .1) rampOn = false; kick = Math.max(0, kick - dtReal * 1.6);
        U.csRamp.value += (k * (.42 + .58 * kick) - U.csRamp.value) * Math.min(1, dtReal * (k < U.csRamp.value ? 3 : 9)); post.u.ramp.value = U.csRamp.value * Math.min(1, G.save.data.settings.shake ?? 1); post.u.beat.value = Math.floor(G.time.real * 9); if (lightK >= 1) { U.csShade.value.copy(shade0).lerp(hotA, U.csRamp.value * .55); U.csSunTint.value.copy(tint0).lerp(hotB, U.csRamp.value * .5); } } if (G.player?.pos) U.csHero.value.copy(G.player.pos); flash = Math.max(0, flash - dtReal * 3); if (lightK < 1) { lightK = Math.min(1, lightK + dtReal / 4); setLight(from, to, lightK * lightK * (3 - 2 * lightK)); if (lightK === 1) cur = to; } },
    resize(w, h) { W = w; H = h; r.setPixelRatio(ratio()); r.setSize(w, h, false); post.resize(r.domElement.width, r.domElement.height, Q() === 'low' ? 2 : 4); },
    setQuality(q) { G.quality = q; scale = 1; setupShadow(); art.resize(W, H); },
    render() {
      const cam = G.camera, p = G.player?.pos || tmp.set(0, 0, 0); cam.updateMatrixWorld(); inPaint = true; paint.flush(); inPaint = false;
      const c = sun.shadow.camera, step = (c.right - c.left) / sun.shadow.mapSize.x * 4; cam.getWorldDirection(t2); const L = U.csSun.value; tmp.set(p.x + t2.x * 12, p.y + 2, p.z + t2.z * 12); tmp.set(Math.round(tmp.x / step) * step, Math.round(tmp.y / step) * step, Math.round(tmp.z / step) * step); sun.target.position.copy(tmp); sun.position.copy(L).multiplyScalar(110).add(tmp); sun.target.updateMatrixWorld();
      for (const o of dressing.children) if (o.userData.floor !== undefined) o.visible = Math.abs(o.position.y + 4 - cam.position.y) < 14;
      // goods on the storey above or below are only visible through the atrium: skip them when the camera is not near its edge
      if (++tickN % 120 === 1) { stockList.length = 0; G.scene.traverse(o => { if (o.isInstancedMesh && o.name.startsWith('stock:')) { if (!o.boundingSphere) o.computeBoundingSphere(); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const R = o.geometry.boundingSphere.radius; if (Q() !== 'high' && R < (Q() === 'low' ? .9 : .45)) o.castShadow = false; stockList.push(o); } }); }
      { const cx = Math.max(0, Math.abs(cam.position.x) - 12), cz = Math.max(0, Math.abs(cam.position.z) - 8), away = Math.hypot(cx, cz), my = Math.floor(cam.position.y / 11 + .02); for (const o of stockList) { const f = Math.floor((o.boundingSphere?.center.y ?? 0) / 11 + .02), d = f - my, show = d === 0 || (Math.abs(d) === 1 && away < (d > 0 ? 7 : 5)); if (show) o.layers.enable(0); else o.layers.disable(0); } }
      if (art.dragon && G.foes?.dragon) { art.dragon.dispose?.(); dressing.remove(art.dragon.object); art.dragon = null; }   // Juno's hunting dragon takes over
      post.u.flash.value.set(fcol.r, fcol.g, fcol.b, flash); post.render(G.scene, cam); art.info = post.info; if (!G.TEST) { const n = performance.now(); adapt(lastReal ? (n - lastReal) / 1000 : 1 / 60); lastReal = n; }
    },
  };
  // ---- weak machines: resolution first, then one quality tier down, never up; a steady 30 Hz screen is left alone (proven in Skytide)
  let lastReal = 0, floorT = 0; const TIER = { high: 'medium', medium: 'low' }, A = { ema: 1 / 60, slow: 0, fast: 0, before: 0, settle: 0, useless: 0, hold: 0 };
  function stepTier() { const set = G.save.data.settings, to = TIER[Q()]; floorT = 0; if (!to || set.quality || G.params.get('q')) return false; set.qualityAuto = to; G.save.write(); art.setQuality(to); Object.assign(A, { ema: 1 / 60, slow: 0, before: 0, settle: 2, useless: 0, hold: 0 }); G.events.emit('quality:auto', { quality: to }); return true; }
  function adapt(dt) {
    if (dt > .2 || (document.hidden && !G.TEST)) return; A.ema += (dt - A.ema) * .08; const locked = Math.abs(A.ema - 1 / 30) < .0012;
    if (A.ema > 1 / 45 && !locked && (scale <= .56 || A.hold > 0)) { if ((floorT += dt) > 4 && stepTier()) return; } else floorT = Math.max(0, floorT - dt);
    if (A.hold > 0) { A.hold -= dt; return; }
    if (A.settle > 0) { if ((A.settle -= dt) > 0) return; if (A.before) { if (A.ema > A.before * .93) A.useless++; else A.useless = 0; A.before = 0; if (A.useless >= 2) { A.useless = 0; A.hold = 40; scale = 1; art.resize(W, H); return; } } }
    if (A.ema > 1 / 50) { A.slow += dt; A.fast = 0; } else { A.slow = Math.max(0, A.slow - dt); if (A.ema < 1 / 57) A.fast += dt; else A.fast = 0; }
    if (A.slow > 1 && scale > .56) { A.before = A.ema; scale = Math.max(.55, scale * (A.ema > 1 / 32 ? .72 : .85)); A.slow = 0; A.settle = 1; art.resize(W, H); } else if (A.fast > 20 && scale < 1) { scale = Math.min(1, scale * 1.12); A.fast = 0; A.settle = 1; art.resize(W, H); }
  }
  // ---- compiling, one shader at a time, the page stays free in between
  const tick = () => new Promise(res => { const c = new MessageChannel(); c.port1.onmessage = () => res(); c.port2.postMessage(0); }), parallel = r.extensions.has('KHR_parallel_shader_compile'), bare = new THREE.Scene(), done = new WeakSet();
  function start(o, scene, target) { const rt = r.getRenderTarget(); r.setRenderTarget(target); try { r.compile(o, G.camera, scene); } catch (e) { console.warn('compile', e); } r.setRenderTarget(rt); }
  art.adapt = adapt; Object.defineProperty(art, 'scale', { get: () => scale });
  art.compile = async function () {
    const seen = new Map(), box = new THREE.BoxGeometry(.01, .01, .01), P = p => { if (!G.booted) G.events.emit('boot:progress', { p: .4 + .55 * p, what: 'shaders' }); }; G.scene.updateMatrixWorld(true);
    G.scene.traverse(o => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { const k = (m.customProgramCacheKey() === 'shop' ? 'shop' + m.side + m.transparent : m.uuid) + (o.isInstancedMesh ? 'i' : '') + (o.instanceColor ? 'c' : ''); if (!seen.has(k)) { const c = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, m, 1) : o.isPoints ? new THREE.Points(o.geometry, m) : new THREE.Mesh(o.geometry, m); if (o.instanceColor) c.instanceColor = o.instanceColor; c.receiveShadow = true; seen.set(k, c); } } });
    const jobs = [...seen.values()]; for (let i = 0; i < jobs.length; i++) { start(jobs[i], G.scene, post.target); P(.4 * i / jobs.length); await tick(); } start(post.pass, bare, null); inPaint = true; start(paint.mesh, bare, paint.target); inPaint = false; await tick();
    const t0 = performance.now(); let left = r.info.programs.filter(p => !done.has(p)); const all = left.length || 1; while (left.length && performance.now() - t0 < 15000) { if (parallel) { left = left.filter(p => !(p.isReady() && done.add(p))); await new Promise(res => setTimeout(res, 12)); } else { const p = left.pop(); gl.getProgramParameter(p.program, gl.LINK_STATUS); done.add(p); await tick(); } P(.4 + .6 * (1 - left.length / all)); } void box;
  };
  const RIOT = ['#e8321f', '#f2b21f', '#1f9a62', '#e8508a', '#f2d23a', '#2f6fd8'];
  G.events.on('centre:break', e => { const c = G.game.level?.floors?.[e.floor]?.centre; if (!c || G.game.restoring) return; for (let i = 0; i < 22; i++) { const a = i * 2.4, d = 2 + i * .42; tmp.set(c.x + Math.cos(a) * d, c.y, c.z + Math.sin(a) * d * .8); art.paint(tmp, 1 + Math.random() * 1.6, RIOT[i % 6]); } art.flash(.55, '#fff3c0'); });
  G.events.on('phase', e => art.mood(e.phase)); setLight(LIGHT.up); setupShadow(); return art;
}
