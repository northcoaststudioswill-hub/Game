// World art and rendering (Vera). See ARCHITECTURE.md for the API; shared.js explains how every material gets haze, caustics and the ring wave.
import * as THREE from 'three';
import { U, patch, PULSES } from './shared.js';
import { material, setPalette, setLow } from './materials.js';
import { MOODS, HOME } from './moods.js';
import { createSky } from './sky.js';
import { createPost } from './post.js';
import { prop, PROPS } from './props.js';
import { createDress } from './dress.js';

export default function create(G) {
  const Q = () => G.quality;
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: Q() === 'low', powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.CustomToneMapping; r.toneMappingExposure = 1; r.info.autoReset = true;
  G.scene.fog = new THREE.Fog('#bfeedd', 1, 1000);
  const sun = new THREE.DirectionalLight('#ffffff', 3), hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1.5);
  sun.castShadow = true; sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; G.scene.add(sun, sun.target, hemi);
  const sky = createSky(G); G.scene.add(sky.dome);
  const pmrem = new THREE.PMREMGenerator(r), envScene = new THREE.Scene(); let env = null;
  const post = createPost(r, Q()); let W = 1, H = 1, scale = 1, slow = 0, fast = 0;
  const pulses = Array.from({ length: PULSES }, () => ({ age: 99, dur: 1, reach: 1, power: 0 })); let next = 0;
  let M = MOODS.mesas, flash = 0, seaBase = 70, flood = null, end = null, swell = null, wasIn = false; const tmp = new THREE.Vector3(), tmpQ = new THREE.Vector3();
  const dress = createDress(G);

  // colours of the haze when the camera is inside the ocean above, or back out of it
  function seaLight(inside) { if (inside) { U.skHor.value.set(M.sea); U.skHorSun.value.set(M.sea).lerp(new THREE.Color(M.bright), .35); U.skUp.value.set(M.sea); U.skDown.value.set(M.deep); U.skFog.value.set(.011, 5, -9999, .93); } else { U.skHor.value.set(M.hor); U.skHorSun.value.set(M.horSun); U.skUp.value.set(M.up); U.skDown.value.set(M.down); U.skFog.value.set(...M.fog); } }
  function setupShadow() { const s = { low: 1024, medium: 1536, high: 2048 }[Q()], e = Q() === 'low' ? 26 : 36, c = sun.shadow.camera; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; } c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = 190; c.updateProjectionMatrix(); sun.shadow.radius = 2.2; }
  function ratio() { return Math.min(devicePixelRatio || 1, { low: 1, medium: 1.35, high: 2 }[Q()]) * scale; }
  function applyLight(M, full) {
    const c = (u, h) => u.value.set(h);
    U.skSun.value.set(...M.sun).normalize(); c(U.skSunCol, M.sunCol); c(U.skHor, M.hor); c(U.skHorSun, M.horSun); c(U.skUp, M.up); c(U.skDown, M.down); U.skFog.value.set(...M.fog);
      if (full === true) { seaBase = M.seaY; U.skCauP.value.w = seaBase; U.skInSea.value = 0; wasIn = false; setPalette(M.pal); } U.skCauP.value.y = M.cau; U.skGradeLo.value.set(...M.lo); U.skGradeHi.value.set(...M.hi); U.skSat.value = M.sat;
      sun.color.set(M.sunCol); sun.intensity = M.sunI; hemi.color.set(M.sky); hemi.groundColor.set(M.ground); hemi.intensity = M.amb;
      c(sky.u.uDeep, M.deep); c(sky.u.uSea, M.sea); c(sky.u.uBright, M.bright); sky.u.uMir.value = M.mir ?? .8; sky.u.uGlow.value = M.glow ?? 1; sky.u.uHaze.value = M.skyHaze ?? 1; G.scene.fog.color.set(M.hor); if (!full) return;
      G.scene.remove(sky.dome); envScene.add(sky.dome); const e = pmrem.fromScene(envScene, 0, .1, 10); env?.dispose(); env = e; G.scene.environment = e.texture; G.scene.environmentIntensity = M.env; G.scene.add(sky.dome); post.cu.bloom.value = M.bloom;
  }
  // blend two moods: colours and numbers alike
  const ca = new THREE.Color(), cb = new THREE.Color();
  function blend(A, B, k) { const o = { ...A }; for (const n in A) { const a = A[n], b = B[n]; if (b === undefined) continue; if (typeof a === 'string') o[n] = '#' + ca.set(a).lerp(cb.set(b), k).getHexString(); else if (typeof a === 'number') o[n] = a + (b - a) * k; else if (Array.isArray(a)) o[n] = a.map((v, i) => v + (b[i] - v) * k); } return o; }
  const art = {
    material, prop, patch, U, skyU: sky.u, sun, hemi, PROPS, MOODS, get seaY() { return U.skCauP.value.w; }, get ceiling() { return seaBase; },
    mood(name) {
      M = MOODS[name] || MOODS.mesas; applyLight(M, true);
    },
    // where the bright eye in the sea sits, so the goal can be found from anywhere
    goal(pos, radius = 26) { sky.u.uGoal.value.set(pos.x, 0, pos.z, radius); dress.beacon(pos); },
    dress(level) { dress.build(level, M); },
    pulse(pos, radius = 4, power = 1, reach) { const i = next++ % PULSES, p = pulses[i]; p.age = 0; p.power = Math.min(1.6, power); p.reach = reach || 10 + radius * 2.6 + power * 7; p.dur = .55 + p.reach * .022; U.skPulse.value[i].set(pos.x, pos.y, pos.z, 0); if (power > 1.2) flash = Math.max(flash, .06 * power); },
    flash(a = .5) { flash = Math.max(flash, a); },
    // bring the ocean down over `seconds` to height y (default: over the camera). back() lifts it again.
    flood(seconds = 6, y = null) { flood = { from: U.skCauP.value.w, to: y, t: 0, d: seconds }; },
    // the ocean comes home (boss ending): columns of water, then the whole ceiling falls past the camera and the light clears
    ending(pos) { if (end) return; const p = pos || G.player.pos; end = { t: 0, pos: p.clone(), y: Math.min(p.y, 0) - 4, top: U.skCauP.value.w, from: { ...M } }; dress.columns(p, U.skCauP.value.w); },
    // a rising water surface seen from above; y in metres, null to remove
    water(y) { dress.water(y); },
    levelStart(level) { flood = end = swell = null; art.mood(level.mood || level.id); if (level.seaY) { seaBase = level.seaY; U.skCauP.value.w = seaBase; } const f = level.goal || (level.entities || []).find(e => e.type === 'finish')?.pos; if (f) art.goal(f); else sky.u.uGoal.value.set(0, 0, -9999, 1); setupShadow(); art.dress(level); },
    levelEnd() { dress.clear(); },
    frame(dt, dtReal) {
      U.skTime.value = G.time.t; const p = G.player?.pos; if (p) U.skHero.value.copy(p);
      for (let i = 0; i < PULSES; i++) { const a = pulses[i], b = U.skPulseB.value[i]; if (a.age > 4) { b.x = b.y = 0; continue; } a.age += dtReal; const k = Math.min(1, a.age / a.dur), e = 1 - (1 - k) ** 2.2; U.skPulse.value[i].w = e * a.reach; b.set(a.power * (1 - k) ** 1.2 * 1.5, a.power * Math.max(0, 1 - a.age / 3.2), a.reach, 1.1 + a.reach * .05); }
      flash = Math.max(0, flash - dtReal * 1.8);
      if (end) { end.t += dtReal; const k = Math.min(1, end.t / 6.2), e = Math.max(0, (end.t - .9) / 4.6), y = end.y + (end.top - end.y) * (1 - Math.min(1, e) ** 2.4); U.skCauP.value.w = y; if (k < 1 || !end.done) { end.done = k >= 1; M = blend(end.from, HOME, k * k * (3 - 2 * k)); applyLight(M, end.done && 'env'); if (wasIn) seaLight(true); } if (!end.hit && end.t > 1.1) { end.hit = true; art.pulse(end.pos, 30, 1.6, 90); } if (!end.home && e >= 1) { end.home = true; art.pulse(end.pos, 30, 1.2, 140); } }
      if (swell) { swell.t += dtReal; const k = Math.min(1, swell.t / 5); U.skCauP.value.w = seaBase - Math.sin(k * Math.PI) ** 2 * 16; if (k >= 1) swell = null; }
      if (flood) { flood.t += dtReal; const k = Math.min(1, flood.t / flood.d), s = k * k * (3 - 2 * k), y = flood.to ?? G.camera.position.y - 3; U.skCauP.value.w = flood.from + (y - flood.from) * s; }
      dress.frame(dt, dtReal);
    },
    resize(w, h) { W = w; H = h; r.setPixelRatio(ratio()); r.setSize(w, h, false); if (Q() !== 'low') post.resize(r.domElement.width, r.domElement.height, 4); },
    setQuality(q) { G.quality = q; scale = 1; setLow(q === 'low'); setupShadow(); G.scene.traverse(o => { if (o.material?.name && o.material.userData.sk) o.material.needsUpdate = true; }); art.resize(W, H); if (G.game?.level) art.dress(G.game.level); },
    render(dt) {
      const cam = G.camera, p = G.player?.pos || tmp.set(0, 0, 0); cam.updateMatrixWorld();
      const inSea = cam.position.y > U.skCauP.value.w; if (inSea !== wasIn) { wasIn = inSea; U.skInSea.value = inSea ? 1 : 0; G.events.emit('art:sea', { inside: inSea }); seaLight(inSea); }
      // shadow box follows the hero, snapped to texels so edges do not crawl
      const c = sun.shadow.camera, step = (c.right - c.left) / sun.shadow.mapSize.x * 4; tmpQ.copy(p); tmpQ.x = Math.round(tmpQ.x / step) * step; tmpQ.y = Math.round(tmpQ.y / step) * step; tmpQ.z = Math.round(tmpQ.z / step) * step;
      cam.getWorldDirection(tmp); tmpQ.x += Math.round(tmp.x * 12 / step) * step; tmpQ.z += Math.round(tmp.z * 12 / step) * step; sun.target.position.copy(tmpQ); sun.position.copy(U.skSun.value).multiplyScalar(90).add(tmpQ); sun.target.updateMatrixWorld();
      dress.cull(cam);
      if (Q() === 'low') { r.setRenderTarget(null); r.render(G.scene, cam); }
      else {
        tmp.copy(U.skSun.value).multiplyScalar(100).add(cam.position).project(cam); cam.getWorldDirection(tmpQ); const f = tmpQ.dot(U.skSun.value), on = Q() === 'high' && f > .1; post.cu.uSun.value.set(tmp.x * .5 + .5, tmp.y * .5 + .5, on ? Math.min(1, f * 1.6) : 0); post.cu.flash.value = flash;
        post.render(G.scene, cam);
      }
      art.info = post.info && Q() !== 'low' ? post.info : { calls: r.info.render.calls, triangles: r.info.render.triangles };
      if (!G.TEST) adapt(dt);
    },
  };
  // drop resolution when the machine cannot keep up, climb back when it can
  function adapt(dt) { if (document.hidden) return; if (dt > 1 / 48) { slow++; fast = 0; } else { slow = Math.max(0, slow - .5); if (dt < 1 / 57) fast++; } if (slow > 50 && scale > .56) { scale = Math.max(.55, scale * .85); slow = 0; art.resize(W, H); } else if (fast > 1500 && scale < 1) { scale = Math.min(1, scale * 1.1); fast = 0; art.resize(W, H); } }
  G.events.on('ring', e => art.pulse(e.pos, e.radius || 3, (e.power || 1) * (e.kind === 'slam' ? 1.15 : 1)));
  G.events.on('ending', e => art.ending(e?.pos));
  G.events.on('flood', () => { swell = { t: 0 }; art.pulse(G.player.pos, 20, 1.4, 110); });
  setLow(Q() === 'low'); setupShadow(); art.mood('mesas'); return art;
}
