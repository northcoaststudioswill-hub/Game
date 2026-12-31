// World art and rendering (Vera). See ARCHITECTURE.md for the API; shared.js explains how every material gets haze, caustics and the ring wave.
import * as THREE from 'three';
import { U, patch, PULSES, LAMPS } from './shared.js';
import { material, setPalette, setLow } from './materials.js';
import { MOODS, HOME, CLIMB } from './moods.js';
import { createSky } from './sky.js';
import { createPost } from './post.js';
import { prop, PROPS } from './props.js';
import { createDress } from './dress.js';

export default function create(G) {
  const auto = G.save.data.settings; if (!G.params.get('q') && !auto.quality && auto.qualityAuto) G.quality = auto.qualityAuto;   // what this machine settled on last time
  const Q = () => G.quality;
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: false, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.CustomToneMapping; r.toneMappingExposure = 1; r.info.autoReset = true;
  G.scene.fog = new THREE.Fog('#bfeedd', 1, 1000);
  const sun = new THREE.DirectionalLight('#ffffff', 3), hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1.5);
  sun.castShadow = true; sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; G.scene.add(sun, sun.target, hemi);
  const sky = createSky(G); G.scene.add(sky.dome);
  const pmrem = new THREE.PMREMGenerator(r), envScene = new THREE.Scene(); let env = null;
  const post = createPost(r, Q()); let W = 1, H = 1, scale = 1;
  const pulses = Array.from({ length: PULSES }, () => ({ age: 99, dur: 1, reach: 1, power: 0 })); let next = 0;
  const lamps = []; let M = MOODS.mesas, flash = 0, seaBase = 70, flood = null, climbing = false, climbY = 0, envAt = 0, end = null, swell = null, wasIn = 0; const tmp = new THREE.Vector3(), tmpQ = new THREE.Vector3();
  const dress = createDress(G);

  // colours of the haze when the camera is inside the ocean above, or back out of it
  function seaLight(inside) { if (inside) { U.skHor.value.set(M.sea); U.skHorSun.value.set(M.sea).lerp(new THREE.Color(M.bright), .35); U.skUp.value.set(M.sea); U.skDown.value.set(M.deep); U.skFog.value.set(.011, 5, -9999, .93); } else { U.skHor.value.set(M.hor); U.skHorSun.value.set(M.horSun); U.skUp.value.set(M.up); U.skDown.value.set(M.down); U.skFog.value.set(...M.fog); } }
  function setupShadow() { U.skQ.value = { low: 0, medium: 1, high: 2 }[Q()]; const s = { low: 1024, medium: 1536, high: 2048 }[Q()], e = Q() === 'low' ? 26 : 36, c = sun.shadow.camera; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; } c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = 190; c.updateProjectionMatrix(); sun.shadow.radius = 2.2; }
  // How sharp: one budget of pixels per tier instead of a fixed ratio, because fragments are the cost. A phone gets the points its screen deserves,
  // a wall of a monitor does not get eight million. Never under one pixel a point before the scaler asks for it. (Bo)
  function ratio() { const q = Q(), cap = { low: 1.5, medium: 2, high: 2 }[q], budget = { low: .8e6, medium: 1.45e6, high: 4.2e6 }[q]; return Math.min(devicePixelRatio || 1, cap, Math.max(1, Math.sqrt(budget / Math.max(1, W * H)))) * scale; }
  function applyLight(M, full) {
    const c = (u, h) => u.value.set(h);
    U.skSun.value.set(...M.sun).normalize(); c(U.skSunCol, M.sunCol); c(U.skHor, M.hor); c(U.skHorSun, M.horSun); c(U.skUp, M.up); c(U.skDown, M.down); U.skFog.value.set(...M.fog);
      if (full === true) { seaBase = M.seaY; U.skCauP.value.w = seaBase; U.skInSea.value = 0; wasIn = 0; setPalette(M.pal); } U.skCauP.value.y = M.cau; U.skDark.value = M.dark || 0; { const b = M.bounce || [0, 0, 0, 0]; U.skBounce.value.set(...b); } U.skGradeLo.value.set(...M.lo); U.skGradeHi.value.set(...M.hi); U.skSat.value = M.sat;
      sun.color.set(M.sunCol); sun.intensity = M.sunI; hemi.color.set(M.sky); hemi.groundColor.set(M.ground); hemi.intensity = M.amb;
      c(sky.u.uDeep, M.deep); c(sky.u.uSea, M.sea); c(sky.u.uBright, M.bright); sky.u.uMir.value = M.mir ?? .8; sky.u.uGlow.value = M.glow ?? 1; sky.u.uHaze.value = M.skyHaze ?? 1; G.scene.fog.color.set(M.hor); if (!full) return;
      G.scene.remove(sky.dome); envScene.add(sky.dome); const e = pmrem.fromScene(envScene, 0, .1, 10); env?.dispose(); env = e; G.scene.environment = e.texture; G.scene.environmentIntensity = M.env; G.scene.add(sky.dome); post.cu.bloom.value = M.bloom;
  }
  // blend two moods: colours and numbers alike
  const ca = new THREE.Color(), cb = new THREE.Color();
  function blend(A, B, k) { const o = { ...A }; for (const n in A) { const a = A[n], b = B[n]; if (b === undefined) continue; if (typeof a === 'string') o[n] = '#' + ca.set(a).lerp(cb.set(b), k).getHexString(); else if (typeof a === 'number') o[n] = a + (b - a) * k; else if (Array.isArray(a)) o[n] = a.map((v, i) => v + (b[i] - v) * k); } return o; }
  const art = {
    material, prop, patch, U, post, skyU: sky.u, sun, hemi, PROPS, MOODS, get seaY() { return U.skCauP.value.w; }, get ceiling() { return seaBase; },
    mood(name) {
      if (climbing && G.game?.levelId === 'peal') return;   // The Peal's light follows height by itself
      M = MOODS[name] || MOODS.mesas; applyLight(M, true);
    },
    // where the bright eye in the sea sits, so the goal can be found from anywhere
    goal(pos, radius = 26) { sky.u.uGoal.value.set(pos.x, 0, pos.z, radius); dress.beacon(pos); },
    dress(level) { dress.build(level, M); },
    pulse(pos, radius = 4, power = 1, reach) { const i = next++ % PULSES, p = pulses[i]; p.age = 0; p.power = Math.min(1.6, power); p.reach = reach || 10 + radius * 2.6 + power * 7; p.dur = .55 + p.reach * .022; U.skPulse.value[i].set(pos.x, pos.y, pos.z, 0); if (power > 1.2) flash = Math.max(flash, .06 * power); },
    // a lingering light. Any number may exist; the 11 nearest the camera are drawn. returns {off(), pos, radius, power}
    light(pos, radius = 14, seconds = 6, color = '#ffd9a0', power = 1) { const l = { pos: pos.clone ? pos : new THREE.Vector3(...pos), radius, left: seconds, c: new THREE.Color(color), power, k: 0, off() { l.left = Math.min(l.left, .8); } }; lamps.push(l); return l; },
    // 0..1.5: how lit a point is right now by lamps (for logic such as plates that exist while lit)
    litAt(p) { let v = 0; for (const l of lamps) { const a = 1 - l.pos.distanceTo(p) / (l.radius * Math.min(1, l.k * 1.4)); if (a > 0) v += a * Math.min(1, l.left); } return Math.min(1.5, v); },
    flash(a = .5) { flash = Math.max(flash, a); },
    // bring the ocean down over `seconds` to height y (default: over the camera). back() lifts it again.
    flood(seconds = 6, y = null) { flood = { from: U.skCauP.value.w, to: y, t: 0, d: seconds }; },
    // the ocean comes home (boss ending): columns of water, then the whole ceiling falls past the camera and the light clears
    ending(pos) { if (end) return; const p = pos || G.player.pos; end = { t: 0, pos: p.clone(), y: Math.min(p.y, 0) - 4, top: U.skCauP.value.w, from: { ...M } }; dress.columns(p, U.skCauP.value.w); },
    // put the ocean's surface at height y (story scenes); null returns it to the level's own height
    setSea(y) { flood = swell = null; U.skCauP.value.w = y ?? seaBase; },
    // a rising water surface seen from above; y in metres, null to remove
    water(y) { dress.water(y); },
    levelStart(level) { flood = end = swell = null; climbing = false; sky.u.uAir.value = 1e5; art.mood(level.mood || level.id); if (level.seaY) { seaBase = level.seaY; U.skCauP.value.w = seaBase; } const f = level.goal || (level.entities || []).find(e => e.type === 'finish')?.pos; if (f) art.goal(f); else sky.u.uGoal.value.set(0, 0, -9999, 1); setupShadow(); art.dress(level); climbing = level.id === 'peal'; climbY = envAt = 0; if (climbing) sky.u.uAir.value = seaBase + 32; },
    levelEnd() { dress.clear(); lamps.length = 0; },
    frame(dt, dtReal) {
      { const st = G.game?.state, see = (st === 'playing' || st === 'paused') && !G.cam?.cinematic && !G.ride?.on && !G.chars?.storyOn ? 1 : 0; U.skSee.value += (see - U.skSee.value) * Math.min(1, dtReal * 7); }
      U.skTime.value = G.time.t; const p = G.player?.pos; if (p) U.skHero.value.copy(p);
      for (let i = 0; i < PULSES; i++) { const a = pulses[i], b = U.skPulseB.value[i]; if (a.age > 4) { b.x = b.y = 0; continue; } a.age += dtReal; const k = Math.min(1, a.age / a.dur), e = 1 - (1 - k) ** 2.2; U.skPulse.value[i].w = e * a.reach; b.set(a.power * (1 - k) ** 1.2 * 1.5, a.power * Math.max(0, 1 - a.age / 3.2), a.reach, 1.1 + a.reach * .05); }
      if (lamps.length || M.dark) { for (let i = lamps.length - 1; i >= 0; i--) { const l = lamps[i]; l.left -= dt; l.k = Math.min(1, l.k + dtReal * 2.4); if (l.left <= 0) lamps.splice(i, 1); }
        const cp = G.camera.position, near = lamps.length > LAMPS - 1 ? lamps.slice().sort((a, b) => a.pos.distanceToSquared(cp) - b.pos.distanceToSquared(cp)).slice(0, LAMPS - 1) : lamps; let n = 0;
        if (M.dark && p) { const h = G.time.t; U.skLamp.value[0].set(p.x, p.y + 1.6, p.z, 11); U.skLampC.value[0].set(1, .74, .42).multiplyScalar(.85 + Math.min(.7, (G.player.chain || 0) * .08) + .06 * Math.sin(h * 7) + .04 * Math.sin(h * 11.3)); n = 1; }
        for (const l of near) { const e = 1 - (1 - l.k) ** 3, f = l.power * Math.min(1, l.left / 1.6) * 3.4; U.skLamp.value[n].set(l.pos.x, l.pos.y, l.pos.z, Math.max(.1, l.radius * e)); U.skLampC.value[n].set(l.c.r * f, l.c.g * f, l.c.b * f); n++; } U.skLampN.value = n; } else U.skLampN.value = 0;
      flash = Math.max(0, flash - dtReal * 1.8);
      if (end) { end.t += dtReal; const k = Math.min(1, end.t / 6.2), e = Math.max(0, (end.t - .9) / 4.6), y = end.y + (end.top - end.y) * (1 - Math.min(1, e) ** 2.4); U.skCauP.value.w = y; if (k < 1 || !end.done) { end.done = k >= 1; M = blend(end.from, HOME, k * k * (3 - 2 * k)); applyLight(M, end.done && 'env'); if (wasIn) seaLight(true); } if (!end.hit && end.t > 1.1) { end.hit = true; art.pulse(end.pos, 30, 1.6, 90); } if (!end.home && e >= 1) { end.home = true; art.pulse(end.pos, 30, 1.2, 140); } }
      if (swell) { swell.t += dtReal; const k = Math.min(1, swell.t / 5); U.skCauP.value.w = seaBase - Math.sin(k * Math.PI) ** 2 * 16; if (k >= 1) swell = null; }
      if (flood) { flood.t += dtReal; const k = Math.min(1, flood.t / flood.d), s = k * k * (3 - 2 * k), y = flood.to ?? G.camera.position.y - 3; U.skCauP.value.w = flood.from + (y - flood.from) * s; }
      if (climbing && p) { climbY += (Math.max(0, p.y) - climbY) * Math.min(1, dtReal * 1.6); let i = 0; while (i < CLIMB.length - 2 && CLIMB[i + 1].h < climbY) i++; const a = CLIMB[i], b = CLIMB[i + 1], k = Math.min(1, Math.max(0, (climbY - a.h) / (b.h - a.h))); M = blend(a, b, k); const env2 = Math.abs(climbY - envAt) > 45; if (env2) envAt = climbY; applyLight(M, env2 && 'env'); if (wasIn === 1) seaLight(true); if (wasIn === 2) U.skFog.value.set(M.fog[0], M.fog[1], sky.u.uAir.value - 2, .92); }
      dress.frame(dt, dtReal);
    },
    resize(w, h) { W = w; H = h; r.setPixelRatio(ratio()); r.setSize(w, h, false); post.resize(r.domElement.width, r.domElement.height, Q() === 'low' ? 2 : 4, Q() !== 'low', G.params.get('shade') === '0' ? 0 : Q() === 'high' ? 11 : matchMedia('(pointer:coarse)').matches ? 0 : 7); post.shadeOn = scale > .72; },
    setQuality(q) { G.quality = q; scale = 1; setLow(q === 'low'); setupShadow(); G.scene.traverse(o => { if (o.material?.name && o.material.userData.sk) o.material.needsUpdate = true; }); art.resize(W, H); if (G.game?.level) art.dress(G.game.level); },
    render(dt) {
      const cam = G.camera, p = G.player?.pos || tmp.set(0, 0, 0); cam.updateMatrixWorld();
      const inSea = cam.position.y > sky.u.uAir.value ? 2 : cam.position.y > U.skCauP.value.w ? 1 : 0; if (inSea !== wasIn) { const was = wasIn; wasIn = inSea; U.skInSea.value = inSea; if ((was === 1) !== (inSea === 1)) G.events.emit('art:sea', { inside: inSea === 1 }); seaLight(inSea === 1); }
      // shadow box follows the hero, snapped to texels so edges do not crawl
      const c = sun.shadow.camera, step = (c.right - c.left) / sun.shadow.mapSize.x * 4; tmpQ.copy(p); tmpQ.x = Math.round(tmpQ.x / step) * step; tmpQ.y = Math.round(tmpQ.y / step) * step; tmpQ.z = Math.round(tmpQ.z / step) * step;
      cam.getWorldDirection(tmp); tmpQ.x += Math.round(tmp.x * 12 / step) * step; tmpQ.z += Math.round(tmp.z * 12 / step) * step; sun.target.position.copy(tmpQ); sun.position.copy(U.skSun.value).multiplyScalar(90).add(tmpQ); sun.target.updateMatrixWorld();
      { const a = tmp.set(p.x, p.y + .85, p.z).sub(cam.position), L2 = Math.max(.01, a.lengthSq()), L = Math.sqrt(L2); U.skSA.value.set(a.x / L2, a.y / L2, a.z / L2, L2); U.skSL.value.set(1 - 1 / L, 1 - 1.9 / L); }
      dress.cull(cam);
      {
        tmp.copy(U.skSun.value).multiplyScalar(100).add(cam.position).project(cam); cam.getWorldDirection(tmpQ); const f = tmpQ.dot(U.skSun.value), on = Q() === 'high' && f > .1; post.cu.uSun.value.set(tmp.x * .5 + .5, tmp.y * .5 + .5, on ? Math.min(1, f * 1.6) : 0); post.cu.flash.value = flash;
        post.render(G.scene, cam);
      }
      art.info = post.info;
      if (!G.TEST) { adapt(lastReal ? (performance.now() - lastReal) / 1000 : 1 / 60); lastReal = performance.now(); if (G.booted) { if (warm === undefined) art.prewarm(); art.warmStep(); } }
    },
  };
  // Drop resolution when the machine cannot keep up, climb back when it can. If two drops in a row do not make frames
  // shorter, pixels are not the problem (a 30 Hz screen, a slow CPU), so go back to full sharpness and leave it alone for a while.
  // If the floor is reached and it is still slow for 4 s, the quality tier itself steps down once per tier and stays there.
  const TIER = { high: 'medium', medium: 'low' }; let floorT = 0;
  function stepTier() { const set = G.save.data.settings, to = TIER[Q()]; floorT = 0; if (!to || set.quality || G.params.get('q')) return false; set.qualityAuto = to; G.save.write(); art.setQuality(to); A.ema = 1 / 60; A.slow = 0; A.settle = 2; A.before = 0; A.useless = 0; A.hold = 0; A.roof = 1; A.tried = 0; G.events.emit('quality:auto', { quality: to }); return true; }
  const A = { ema: 1 / 60, slow: 0, fast: 0, before: 0, settle: 0, useless: 0, hold: 0, roof: 1, tried: 0, since: 9 };   // roof: a sharpness this machine has already failed at is not tried again
  function adapt(dt) {
    if (dt > .2 || (typeof document !== 'undefined' && document.hidden && !G.TEST)) return; A.ema += (dt - A.ema) * .08;
    const locked = Math.abs(A.ema - 1 / 30) < .0012;   // steady 30 Hz is a screen or battery setting, not a weak machine
    if (A.ema > 1 / 45 && !locked && (scale <= .56 || A.hold > 0)) { if ((floorT += dt) > 4 && stepTier()) return; } else floorT = Math.max(0, floorT - dt);
    A.since += dt; if (A.hold > 0) { A.hold -= dt; return; }
    if (A.settle > 0) { if ((A.settle -= dt) > 0) return; if (A.before) { if (A.ema > A.before * .93) A.useless++; else A.useless = 0; A.before = 0; if (A.useless >= 2) { A.useless = 0; A.hold = 40; scale = 1; art.resize(W, H); return; } } }
    if (A.ema > 1 / 50) { A.slow += dt; A.fast = 0; } else { A.slow = Math.max(0, A.slow - dt); if (A.ema < 1 / 57) A.fast += dt; else A.fast = 0; }
    if (A.slow > 1 && scale > .56) { if (A.tried && A.since < 25) A.roof = A.tried; A.tried = 0; A.before = A.ema; scale = Math.max(.55, scale * (A.ema > 1 / 32 ? .72 : .85)); A.slow = 0; A.settle = 1; art.resize(W, H); }
    else if (A.fast > 20 && scale < A.roof - .01) { A.tried = scale; A.since = 0; scale = Math.min(A.roof, scale * 1.12); A.fast = 0; A.settle = 1; art.resize(W, H); }
  }
  // ---- shader compiling, never in one block
  let warm, lastReal = 0, warming = false; const tick = () => new Promise(res => { const c = new MessageChannel(); c.port1.onmessage = () => res(); c.port2.postMessage(0); }), parallel = r.extensions.has('KHR_parallel_shader_compile');
  // one object per distinct material use found under `root`
  function jobsIn(root) { const seen = new Map(); root.traverse(o => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { const k = m.uuid + (o.isInstancedMesh ? 'i' : '') + (o.instanceColor ? 'c' : '') + (o.isSkinnedMesh ? 's' : ''); if (!seen.has(k)) { const c = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, m, 1) : o.isPoints ? new THREE.Points(o.geometry, m) : new THREE.Mesh(o.geometry, m); if (o.instanceColor) c.instanceColor = o.instanceColor; c.receiveShadow = o.receiveShadow; seen.set(k, c); } } }); return [...seen.values()]; }
  const bare = new THREE.Scene(); function start(o, target) { const rt = r.getRenderTarget(), tm = r.toneMapping; if (target !== undefined) { r.setRenderTarget(target); r.toneMapping = THREE.NoToneMapping; } else { r.setRenderTarget(post.target); r.toneMapping = THREE.NoToneMapping; } try { r.compile(o, G.camera, target !== undefined ? bare : G.scene); } catch (e) { console.warn('compile', e); } r.setRenderTarget(rt); r.toneMapping = tm; }
  // wait until the driver has linked everything; without the parallel extension each link is forced alone, with the page free in between
  const done = new WeakSet(), gl = r.getContext();
  async function linked(limit = 15000, progress) { const t0 = performance.now(); let left = r.info.programs.filter(p => !done.has(p)); const all = left.length || 1; while (left.length && performance.now() - t0 < limit) { if (parallel) { left = left.filter(p => !(p.isReady() && done.add(p))); await new Promise(res => setTimeout(res, 12)); } else { const p = left.pop(); gl.getProgramParameter(p.program, gl.LINK_STATUS); done.add(p); await tick(); } progress?.(1 - left.length / all); } }
  Object.assign(art, {
    adapt,
    // resolves when everything in the current scene can be drawn without compiling. progress(0..1) is optional
    async compile(cb) {
      if (G.twins) { for (const e of G.entities) try { e.frame?.(0, 0); } catch (x) { console.warn('first frame', e.type, x); } G.twins.frame(); G.crowd?.build(); }   // light of the windows, mist, water, twins are only made in their first frame: let that be now, while no time passes, or their shaders are built when he already wants to run (Rae)
      const progress = p => { cb?.(p); if (!G.booted) G.events.emit('boot:progress', { p: .4 + .55 * p, what: 'shaders' }); };
      const jobs = jobsIn(G.scene); let t = performance.now(); G.scene.updateMatrixWorld(true);
      for (let i = 0; i < jobs.length; i++) { start(jobs[i]); if (performance.now() - t > 10) { progress(.4 * i / jobs.length); await tick(); t = performance.now(); } }
      for (const [m, target] of post.passes()) { start(m, target); await tick(); }
      await linked(15000, p => progress(.4 + .6 * p));
    },
    // variants other levels will need, one at a time, only when the driver is idle
    prewarm() { const b = new THREE.BoxGeometry(.01, .01, .01), D = THREE.DoubleSide; warm = [new THREE.Mesh(b, material('shell', { side: D })), new THREE.InstancedMesh(b, material('stone'), 1), new THREE.Mesh(b, material('brass')), ...dress.warmList()]; return warm.length; },
    warmStep() { if (!warm?.length || warming) return !!warm?.length; warming = true; const o = warm.pop(); start(o); linked(8000).then(() => { warming = false; }); return true; },
  });
  Object.defineProperty(art, 'scale', { get: () => scale });
  G.events.on('ring', e => { if (M.dark) art.light(e.pos.clone(), 15 + (e.power || 1) * 7 + Math.min(8, e.chain || 0), 5 + Math.min(4, (e.chain || 0) * .5), e.kind === 'air' ? '#7fd8ff' : '#ffdca0', .9); art.pulse(e.pos, e.radius || 3, (e.power || 1) * (e.kind === 'slam' ? 1.15 : 1)); });
  G.events.on('ending', e => art.ending(e?.pos));
  G.events.on('flood', () => { swell = { t: 0 }; art.pulse(G.player.pos, 20, 1.4, 110); });
  setLow(Q() === 'low'); setupShadow(); art.mood('mesas'); return art;
}
