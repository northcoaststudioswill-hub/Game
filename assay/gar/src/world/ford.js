// The Ford, day nineteen: terrain, river, forest, landmarks, light and air, assembled.
import * as THREE from 'three';
import { buildTerrain, height, waterDepth, RIVER, riverDist, inFord } from './terrain.js';
import { buildWater } from './water.js';
import { buildForest, FADE } from './forest.js';
import { buildProps } from './props.js';
import { makeDaylight } from '../render/stage.js';
import { buildChamber, CHAMBER } from './chamber.js';
import { buildKeep, KEEP } from './keep.js';
import { buildStackSet, STACK } from './stack.js';

export function buildFord(renderer, scene, q = {}) {
  const quality = q.world ?? 1;
  const light = makeDaylight(renderer, scene, { sun: [0.42, 0.72, 0.55], shadowSize: q.shadowSize ?? 13, shadowMap: q.shadow ?? 2048, fogNear: 28, fogFar: 120, sunIntensity: 3.0, hemi: 0.3 });
  // The hour. The valley is built once; the light moves through the day.
  // Canon gives two skies for the Assay. The valley by day: deep blue overhead, pale at the horizon, a
  // warm white sun, cool air and white cloud. The Ford on day nineteen: late, the sky gone violet over
  // an orange horizon, a low amber sun behind the far bank, the cloud pink. The night is ours.
  const TIMES = {
    dawn:     { sun: [0.86, 0.24, 0.3], col: '#ffc496', I: 2.4, hemi: 0.36, sky: '#d9d3de', zen: '#5b7fc0', hor: '#f3cdb0', fog: '#dfc9bd', near: 16, far: 90, env: 0.34, cloud: '#ffe3d2', glow: '#ffcf9a', river: '#b9bcd0', glint: '#ffe2bd', spread: 0.4, air: 'petals' },
    morning:  { sun: [0.68, 0.5, 0.42], col: '#ffe9c4', I: 2.9, hemi: 0.3, sky: '#cfdcee', zen: '#3f79c9', hor: '#cfe4f2', fog: '#c6dbe8', near: 24, far: 110, env: 0.4, cloud: '#ffffff', glow: '#ffe6b4', river: '#a4c2de', glint: '#fff0d2', spread: 0.25, air: 'petals' },
    noon:     { sun: [0.42, 0.72, 0.55], col: '#fff2d2', I: 3.0, hemi: 0.3, sky: '#cfdcee', zen: '#3a74c8', hor: '#c9e2f3', fog: '#c2d8e6', near: 28, far: 120, env: 0.4, cloud: '#ffffff', glow: '#ffe6b4', river: '#a4c2de', glint: '#fff0d2', spread: 0.25, air: 'petals' },
    overcast: { sun: [0.3, 0.86, 0.32], col: '#e6eaee', I: 1.25, hemi: 0.95, sky: '#d6dbe0', zen: '#98a3ae', hor: '#c6cccf', fog: '#b6bfc3', near: 14, far: 72, env: 0.7, cloud: '#e4e7ea', glow: '#e9e9e4', river: '#aab4bb', glint: '#eef0f0', spread: 0.15, air: 'petals', thin: 0.5 },
    dusk:     { sun: [-0.84, 0.2, 0.42], col: '#ffae6c', I: 2.5, hemi: 0.32, sky: '#d9bcc4', zen: '#4a4f94', hor: '#f0aa7c', fog: '#d6ad96', near: 18, far: 95, env: 0.3, cloud: '#ffbd9e', glow: '#ffb066', river: '#b79aa6', glint: '#ffdbb3', spread: 0.5, air: 'embers' },
    ford:     { sun: [-0.62, 0.3, -0.5], col: '#ffb476', I: 2.7, hemi: 0.42, sky: '#dcbcc6', zen: '#3a3577', hor: '#e8ae8e', fog: '#d9ab92', near: 20, far: 100, env: 0.32, cloud: '#ffc4a8', glow: '#f2b07a', river: '#c39c9c', glint: '#ffdbb3', spread: 0.6, air: 'embers' },
    // more hours for the war days (ours): the low gold of late afternoon, a morning mist off the river, and rain
    golden:   { sun: [-0.66, 0.36, 0.6], col: '#ffd08a', I: 2.8, hemi: 0.34, sky: '#e2d2bc', zen: '#4c78bf', hor: '#f2d3a6', fog: '#e0cdb0', near: 22, far: 105, env: 0.36, cloud: '#fff0d8', glow: '#ffd58e', river: '#b4b8c4', glint: '#ffe6b0', spread: 0.45, air: 'petals' },
    mist:     { sun: [0.6, 0.42, 0.5], col: '#f0ece2', I: 1.5, hemi: 0.8, sky: '#dfe3e4', zen: '#b3bcc4', hor: '#dde2e3', fog: '#d3d9db', near: 4, far: 34, env: 0.6, cloud: '#eceff0', glow: '#f4f0e4', river: '#b8c2c8', glint: '#f0f0ee', spread: 0.12, air: 'petals', thin: 0.3 },
    rain:     { sun: [0.3, 0.86, 0.32], col: '#c9d0d8', I: 0.95, hemi: 0.85, sky: '#aeb6bf', zen: '#6c7680', hor: '#a3abb2', fog: '#959ea5', near: 10, far: 55, env: 0.55, cloud: '#b6bcc2', glow: '#cfd2d2', river: '#8e9aa3', glint: '#dfe4e8', spread: 0.12, air: 'petals', thin: 0.15 },
    night:    { sun: [-0.45, 0.62, 0.4], col: '#8ea4d6', I: 0.5, hemi: 0.26, sky: '#5c6c9c', zen: '#0c1430', hor: '#27345a', fog: '#161d34', near: 9, far: 58, env: 0.1, cloud: '#2c3658', glow: '#5a6a9a', river: '#2a3658', glint: '#aab8e0', spread: 0.2, air: 'embers', fire: 15 },
  };
  let water = null, hour = TIMES.noon, hourName = 'noon';
  let campLit = null, smokeOn = 1;   // day three: the fire is cold until he lights it
  const fireLight = new THREE.PointLight('#ff9a4a', 0, 18, 2);
  function setTime(name) {
    hourName = name; if (inside === 'pairing') return;
    const t = hour = TIMES[name] || TIMES.noon;
    light.sunDir.set(...t.sun).normalize();
    light.sun.color.set(t.col); light.sun.intensity = t.I; light.hemi.intensity = t.hemi; light.hemi.color.set(t.sky);
    const u = light.sky.material.uniforms; u.uSun.value.copy(light.sunDir); u.uZen.value.set(t.zen); u.uHor.value.set(t.hor); u.uCloud.value.set(t.cloud); u.uGlow.value.set(t.glow);
    scene.fog.color.set(t.fog); scene.fog.near = t.near; scene.fog.far = t.far;
    scene.environmentIntensity = t.env;
    water?.setSun(light.sunDir); water?.setSky(t.river, t.glint, t.spread);
    setAir(t.air, t.thin ?? 1);
    if (inside === 'keep') { scene.fog.near = 30; scene.fog.far = 160; }
  }
  const terrain = buildTerrain({ res: quality < 1 ? 0.8 : 0.55 });
  scene.add(terrain);
  water = buildWater({ seg: quality < 1 ? 160 : 300 });
  water.setSun(light.sunDir);
  scene.add(water.mesh);
  const forest = buildForest({ quality });
  scene.add(forest.group);
  const props = buildProps();
  scene.add(props.group);
  // What is in the air. Canon: petals in the valley by day (blossom white, gold, new leaf), falling;
  // embers at the Ford and at any fire, rising. A few during a fight, more when the camera comes in.
  const AIR_N = quality < 1 ? 100 : 160, BOX = [14, 4, 12];
  const airTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.translate(16, 16); g.rotate(0.6); g.scale(1, 0.62); const gr = g.createRadialGradient(0, 0, 1, 0, 0, 15); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })();
  const air = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: airTex, vertexColors: true, size: 0.1, transparent: true, opacity: 0.9, depthWrite: false }));
  air.frustumCulled = false; air.renderOrder = 3;
  const airSeed = new Float32Array(AIR_N), airC = new THREE.Vector3();
  { const P = new Float32Array(AIR_N * 3), C = new Float32Array(AIR_N * 3);
    for (let i = 0; i < AIR_N; i++) { P[i * 3] = (Math.random() - 0.5) * 2 * BOX[0]; P[i * 3 + 1] = 0.3 + Math.random() * BOX[1]; P[i * 3 + 2] = (Math.random() - 0.5) * 2 * BOX[2]; airSeed[i] = Math.random(); }
    air.geometry.setAttribute('position', new THREE.BufferAttribute(P, 3)); air.geometry.setAttribute('color', new THREE.BufferAttribute(C, 3)); }
  scene.add(air);
  const PETAL = [[1, 0.9, 0.95], [1, 0.9, 0.5], [0.85, 1, 0.8]], EMBER = [1, 0.62, 0.26];
  let airKind = '', airThin = 1, airDense = 0;
  function setAir(kind, thin = 1) {
    airThin = thin; if (kind === airKind) return; airKind = kind;
    const C = air.geometry.attributes.color.array;
    for (let i = 0; i < AIR_N; i++) { const c = kind === 'embers' ? EMBER : PETAL[i % 3], k = kind === 'embers' ? 0.7 + airSeed[i] * 0.9 : 1; C[i * 3] = c[0] * k; C[i * 3 + 1] = c[1] * k; C[i * 3 + 2] = c[2] * k; }
    air.geometry.attributes.color.needsUpdate = true;
    const m = air.material; m.blending = kind === 'embers' ? THREE.AdditiveBlending : THREE.NormalBlending; m.size = kind === 'embers' ? 0.07 : 0.1; m.needsUpdate = true;
  }
  scene.add(fireLight);
  // The storm (day thirty-one): rain driven on a slant round whoever the camera is on, and now and then the whole
  // valley lit white for a moment.
  const RAIN_N = quality < 1 ? 500 : 900, RBOX = [13, 9, 11];
  const rain = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#b4bed4', transparent: true, opacity: 0.34, depthWrite: false }));
  rain.frustumCulled = false; rain.renderOrder = 3; rain.visible = false;
  const rainP = new Float32Array(RAIN_N * 3), rainV = new Float32Array(RAIN_N * 6);
  for (let i = 0; i < RAIN_N; i++) { rainP[i * 3] = (Math.random() - 0.5) * 2 * RBOX[0]; rainP[i * 3 + 1] = Math.random() * RBOX[1]; rainP[i * 3 + 2] = (Math.random() - 0.5) * 2 * RBOX[2]; }
  rain.geometry.setAttribute('position', new THREE.BufferAttribute(rainV, 3)); scene.add(rain);
  const bolt = new THREE.AmbientLight('#cdd8ff', 0); scene.add(bolt);
  let stormOn = false, boltT = 3, boltA = 0, bolts = true;
  function stormTick(dt) {
    for (let i = 0; i < RAIN_N; i++) {
      let y = rainP[i * 3 + 1] - dt * 15, x = rainP[i * 3] + dt * 3.2;
      if (y < 0) { y += RBOX[1]; x = (Math.random() - 0.5) * 2 * RBOX[0]; rainP[i * 3 + 2] = (Math.random() - 0.5) * 2 * RBOX[2]; }
      rainP[i * 3] = x; rainP[i * 3 + 1] = y;
      const o = i * 6, wx = airC.x + x, wz = airC.z + rainP[i * 3 + 2];
      rainV[o] = wx; rainV[o + 1] = airC.y + y; rainV[o + 2] = wz; rainV[o + 3] = wx - 0.1; rainV[o + 4] = airC.y + y + 0.46; rainV[o + 5] = wz;
    }
    rain.geometry.attributes.position.needsUpdate = true;
    if (!bolts) return;
    boltT -= dt; if (boltT < 0) { boltT = 4 + Math.random() * 8; boltA = 1; }
    boltA *= Math.exp(-dt * 6); bolt.intensity = boltA > 0.02 ? boltA * (1.6 + Math.sin(boltT * 90) * 0.8) : 0;
  }
  // smoke from the camp fire: soft sprites
  const smoke = [];
  const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: '#c9c4ba', transparent: true, depthWrite: false, opacity: 0 })); s.userData.t = i / 14; scene.add(s); smoke.push(s); }
  const fireAt = new THREE.Vector3(3.3, height(3.3, 9.6) + 0.2, 9.6);
  fireLight.position.copy(fireAt).setY(fireAt.y + 0.55);
  setAir('petals');

  const blockers = [...forest.trees, ...props.blockers];
  // Indoors: the sealed room of the Pairing. While he is in it the valley is put away and the ground is the room's floor.
  const chamber = buildChamber(); scene.add(chamber.group);
  const keep = buildKeep(); scene.add(keep.group);
  const stack = buildStackSet(); scene.add(stack.group);   /* the vent stack, climbed (day thirty-one) */
  let inside = false;   // false | 'pairing' (the sealed room) | 'keep' (the top of the keep, under the sky)
  const outdoor = [terrain, water.mesh, forest.group, props.group, light.sky, air, ...smoke];
  const storm = (on, light = true) => { stormOn = !!on; bolts = light; rain.visible = stormOn && !inside; if (!stormOn || !bolts) bolt.intensity = 0; };   /* light false: rain without the lightning */
  function setInterior(on) {
    inside = on === 'keep' || on === 'stack' ? on : on ? 'pairing' : false; chamber.group.visible = inside === 'pairing'; keep.group.visible = inside === 'keep'; stack.group.visible = inside === 'stack';
    for (const o of outdoor) o.visible = !inside;
    light.sky.material.uniforms.uGround.value.set('#56604a');
    if (inside === 'keep' || inside === 'stack') { scene.background = null; light.sky.visible = true; setTime(hourName); fireLight.intensity = 0;
      if (inside === 'stack') light.sky.material.uniforms.uGround.value.copy(scene.fog.color); }   /* from that height the land goes off into the haze */
    else if (inside) {
      light.sun.intensity = 0.12; light.sun.color.set('#9fb0d8'); light.hemi.intensity = 0.16; light.hemi.color.set('#6a6f88');
      scene.fog.color.set('#0b0a0c'); scene.fog.near = 9; scene.fog.far = 26; scene.environmentIntensity = 0.12; fireLight.intensity = 0;
      scene.background = new THREE.Color('#0b0a0c');
    } else { scene.background = null; setTime(hourName); }
  }
  return {
    chamber, keep, stack, setInterior, get inside() { return inside; },
    light, water, terrain, forest, props,
    ground: height,
    height: (x, z) => (inside ? 0 : height(x, z)),
    waterDepth: (x, z) => (inside ? 0 : waterDepth(x, z)),
    riverDist: (x, z) => (inside ? 99 : riverDist(x, z)), inFord,
    // where a fighter may stand: not in the deep channel, not in the trees
    arena: null, setTime, storm,
    // 'cold' | 'laid' | 'lit' | null (as it always is: a fire somebody keeps)
    campFire(state) { props.camp.fire(state || 'kept'); campLit = state === 'lit' ? 9 : state ? 0 : null; smokeOn = !state || state === 'lit' ? 1 : 0; },
    camp: props.camp, island: props.island,
    walkable(x, z) {
      if (inside === 'stack') { const a = this.arena; return !!a && Math.hypot(x - a.x, z - a.z) < a.r; }
      if (inside === 'keep') return Math.abs(x - KEEP.x) < KEEP.hw && Math.abs(z - KEEP.z) < KEEP.hd;
      if (inside) return Math.hypot(x - CHAMBER.x, z - CHAMBER.z) < CHAMBER.r;
      if (waterDepth(x, z) > 0.45) return false;
      const a = this.arena;
      if (a) return a.rx ? ((x - a.x) / a.rx) ** 2 + ((z - a.z) / a.rz) ** 2 < 1 : Math.hypot(x - a.x, z - a.z) < a.r;
      if (Math.abs(x) > 22 || z < -16 || z > 16) return false;
      return true;
    },
    blockers,
    focus(cam, target) { FADE.uCamPos.value.copy(cam); FADE.uFocus.value.copy(target).setY(target.y + 1.0); light.follow(target); airC.copy(target); },
    // more in the air when nobody is fighting under it
    airy(v) { airDense = v ? 1 : 0; },
    get hour() { return hour; },
    update(t, dt) {
      if (inside === 'keep') { keep.update(t); light.sky.material.uniforms.uDrift.value = t * 0.004; return; }
      if (inside === 'stack') { stack.update(t); light.sky.material.uniforms.uDrift.value = t * 0.004; return; }
      if (inside) { chamber.update(t); return; }
      if (stormOn) stormTick(dt);
      props.update(t);
      light.sky.material.uniforms.uDrift.value = t * 0.004;
      fireLight.intensity = (campLit ?? hour.fire ?? 0) * (1 + Math.sin(t * 9) * 0.1 + Math.sin(t * 23) * 0.06);
      // the air: wrapped round whoever the camera is on, so it is there in every part of the valley
      const p = air.geometry.attributes.position.array, up = airKind === 'embers', gy = height(airC.x, airC.z);
      for (let i = 0; i < AIR_N; i++) {
        const k = i * 3, s = airSeed[i], ph = s * 40;
        if (up) { p[k] += (Math.sin(t * 1.3 + ph) * 0.25 + 0.12) * dt; p[k + 1] += (0.3 + s * 0.55) * dt; p[k + 2] += Math.cos(t * 1.1 + ph) * 0.2 * dt; }
        else { p[k] += (0.45 + Math.sin(t * 0.9 + ph) * 0.4) * dt; p[k + 1] -= (0.22 + s * 0.3 + Math.sin(t * 2.2 + ph) * 0.12) * dt; p[k + 2] += Math.cos(t * 0.7 + ph) * 0.3 * dt; }
        if (p[k] - airC.x > BOX[0]) p[k] -= BOX[0] * 2; else if (p[k] - airC.x < -BOX[0]) p[k] += BOX[0] * 2;
        if (p[k + 2] - airC.z > BOX[2]) p[k + 2] -= BOX[2] * 2; else if (p[k + 2] - airC.z < -BOX[2]) p[k + 2] += BOX[2] * 2;
        if (p[k + 1] < gy + 0.08) p[k + 1] += BOX[1]; else if (p[k + 1] > gy + BOX[1] + 0.3) p[k + 1] -= BOX[1];
      }
      air.geometry.attributes.position.needsUpdate = true;
      air.geometry.setDrawRange(0, Math.round(AIR_N * (airDense ? 1 : 0.5) * airThin));
      for (const s of smoke) {
        const u = (s.userData.t + t * 0.08) % 1;
        s.position.set(fireAt.x + Math.sin(u * 5 + s.userData.t * 9) * 0.3 * u + u * 0.8, fireAt.y + u * 4.5, fireAt.z - u * 0.4);
        s.scale.setScalar(0.4 + u * 2.4); s.material.opacity = Math.sin(u * Math.PI) * 0.32 * smokeOn;
      }
    },
  };
}
