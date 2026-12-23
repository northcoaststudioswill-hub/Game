// The Ford, day nineteen: terrain, river, forest, landmarks, light and air, assembled.
import * as THREE from 'three';
import { buildTerrain, ISLE, GROUND, height, waterDepth, RIVER, riverDist, inFord } from './terrain.js';
import { buildWater } from './water.js';
import { buildForest, FADE } from './forest.js';
import { still, settle } from '../render/lean.js';
import { buildProps } from './props.js';
import { makeDaylight } from '../render/stage.js';
import { NOISE, GLOBAL } from '../render/materials.js';
import { buildChamber, CHAMBER } from './chamber.js';
import { buildKeep, KEEP } from './keep.js';
import { buildStackSet, STACK } from './stack.js';
import { BOUNCE } from './surfaces.js';
import { farKeep, cloudSea, crag, KEEP_AT, HAZE, HAZE_SH } from './country.js';

// breathe: awaited between one part and the next, so that whoever is at the desk while it is built gets a picture in between (main.js, boot)
export async function buildFord(renderer, scene, q = {}, breathe = () => {}) {
  const quality = q.world ?? 1;
  const light = makeDaylight(renderer, scene, { sun: [0.42, 0.72, 0.55], shadowSize: q.shadowSize ?? 13, shadowMap: q.shadow ?? 2048, fogNear: 28, fogFar: 120, sunIntensity: 3.0, hemi: 0.3 });
  await breathe();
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
    thunder:  { sun: [0.2, 0.9, 0.3], col: '#a9b4c6', I: 0.7, hemi: 0.7, sky: '#7d8794', zen: '#3b4450', hor: '#6f7a82', fog: '#5f6a72', near: 9, far: 50, env: 0.42, cloud: '#6e7680', glow: '#a2abb6', river: '#5f6d78', glint: '#c9d2dc', spread: 0.12, air: 'petals', thin: 0.1 },
    night:    { sun: [-0.45, 0.62, 0.4], col: '#8ea4d6', I: 0.5, hemi: 0.26, sky: '#5c6c9c', zen: '#0c1430', hor: '#27345a', fog: '#161d34', near: 9, far: 58, env: 0.1, cloud: '#2c3658', glow: '#5a6a9a', river: '#2a3658', glint: '#aab8e0', spread: 0.2, air: 'embers', fire: 10 },
  };
  // how much of the sky is cloud, and how dark the cloud's shadows on the ground (ours). None where there is no sun to throw them.
  const SKYC = { dawn: [0.4, 0.18], morning: [0.36, 0.32], noon: [0.42, 0.34], overcast: [0.9, 0], dusk: [0.45, 0.16], ford: [0.5, 0.18], golden: [0.36, 0.3], mist: [0.7, 0], rain: [0.95, 0], thunder: [1, 0], night: [0.3, 0] };
  let water = null, hour = TIMES.noon, hourName = 'noon';
  const smokeC = new THREE.Color('#c9c4ba'); let vista = null;
  let campLit = null, smokeOn = 1;   // day three: the fire is cold until he lights it
  const fireLight = new THREE.PointLight('#ff9a4a', 0, 18, 1.2)   /* carries to the faces round it, not only to the stones */;
  let moonK = 1;   // how high the moon is: on the island he has only that to see his own feet by
  function setTime(name) {
    hourName = name; if (inside === 'pairing') return;
    const t = hour = name === 'night' && moonK !== 1 ? { ...TIMES.night, I: TIMES.night.I * moonK, hemi: TIMES.night.hemi * (1 + (moonK - 1) * 0.7) } : TIMES[name] || TIMES.noon;
    light.sunDir.set(...t.sun).normalize();
    light.sun.color.set(t.col); light.sun.intensity = t.I; light.hemi.intensity = t.hemi; light.hemi.color.set(t.sky);
    const u = light.sky.material.uniforms; u.uSun.value.copy(light.sunDir); u.uZen.value.set(t.zen); u.uHor.value.set(t.hor); u.uCloud.value.set(t.cloud); u.uGlow.value.set(t.glow);
    scene.fog.color.set(t.fog); scene.fog.near = t.near; scene.fog.far = t.far;
    scene.environmentIntensity = t.env; props?.camp.night(name === 'night');
    water?.setSun(light.sunDir); water?.setSky(t.river, t.glint, t.spread);
    setAir(t.air, t.thin ?? 1); tintRidges(t);
    forest?.light(t, light.sunDir);
    u.uCover.value = SKYC[name]?.[0] ?? 0.4; u.uStars.value = name === 'night' && !stormOn ? 1 : 0; if (stormOn) u.uCover.value = 0.95;   /* no stars in a storm */
    { const thick = Math.max(0, Math.min(1, (112 - t.far) / 74)), night = name === 'night';   /* mist 1, rain 0.8, a clear noon next to nothing */
      HAZE.uHazeC.value.set(t.fog); HAZE.uHazeK.value = thick; u.uHazeC.value.set(t.fog); u.uHazeK.value = night ? 0.55 : 0.3 + thick * 0.7; u.uHazeH.value = 0.035 + thick * (0.1 + thick * 0.2);
      BOUNCE.uBounce.value.set(t.col).lerp(new THREE.Color('#c8b088'), 0.5).multiplyScalar(night ? 0.012 : 0.03 + t.I * 0.028 + t.hemi * 0.04); smokeC.set(t.fog).lerp(new THREE.Color('#c9c4ba'), 0.4).multiplyScalar(night ? 0.22 : 0.95); }
    if (vista) vistaAir(t);
    GLOBAL.uCloudSh.value = inside ? 0 : SKYC[name]?.[1] ?? 0;
    birds.visible = (!inside || !!vista) && !!BIRD_DAY[name];
  }
  // The far country (ours): two rings of ridges beyond the valley's slopes, the near one wooded and ragged at the
  // top, the far one higher and paler, both going into the haze at the foot. Coloured from the hour.
  const ridgeMat = (seed, R, lo, hi, rough) => {
    const N = 160, P = [], H = [], I = [];
    for (let i = 0; i <= N; i++) {
      const a = i / N * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
      let h = 0; for (let o = 0, f = 1, w = 1; o < 4; o++, f *= 2.1, w *= 0.5) h += Math.sin(a * Math.round(3 * f) + seed * (o + 1) * 1.7) * Math.cos(a * Math.round(2 * f) - seed * 0.9 * (o + 1)) * w;
      h = lo + (h * 0.5 + 0.5) * (hi - lo) + (rough ? (Math.sin(a * 211 + seed) * 0.5 + Math.sin(a * 397) * 0.5) * rough : 0);
      P.push(x * R, -14, z * R, x * R, h, z * R); H.push(0, 1, 0, 1);
      if (i < N) { const k = i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('h', new THREE.Float32BufferAttribute(H, 1)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: true, fog: false, uniforms: { uTop: { value: new THREE.Color() }, uBase: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uSunD: { value: new THREE.Vector3(0, 1, 0) }, uLit: { value: 1 }, uSnow: { value: 0 }, ...HAZE },
      vertexShader: 'attribute float h; varying float vH; varying vec3 vP; void main(){ vH = h; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      // folds in the hillside (noise on the ring), the faces turned toward the sun lighter, and on the hills with the sun
      // behind them a bright edge along the crest. One pass, no textures.
      fragmentShader: `uniform vec3 uTop, uBase, uGlow, uSunD; uniform float uLit, uSnow; varying float vH; varying vec3 vP; ${NOISE}${HAZE_SH}
        void main(){ vec3 c = mix(uBase, uTop, smoothstep(0.35, 1.0, vH));
          vec2 r = normalize(vP.xz); vec2 sd = normalize(uSunD.xz + vec2(1e-4));
          float fold = gn(vec3(vP.x * 0.045, vP.y * 0.07, vP.z * 0.045)) * 0.6 + gn(vec3(vP.x * 0.13, vP.y * 0.2, vP.z * 0.13)) * 0.4;
          float face = max(dot(-r, sd), 0.0), back = max(dot(r, sd), 0.0), up = smoothstep(0.3, 1.0, vH);
          c *= 1.0 + ((fold - 0.5) * 0.34 + face * (fold * 0.5 + 0.1) * 0.5) * uLit * up;
          if (uSnow > 0.0) { float sn = smoothstep(56.0, 74.0, vP.y + (fold - 0.5) * 30.0); c = mix(c, mix(c * 1.35, vec3(0.93, 0.95, 0.98), 0.3 + 0.55 * uLit * (0.4 + face * 0.6)), sn * (0.45 + fold * 0.55)); }
          c = mix(c, uGlow, smoothstep(0.93, 1.0, vH) * pow(back, 3.0) * 0.55 * uLit);
          c = mix(c, hazeCol(), mix(uHazeK * 0.75 + (1.0 - uHazeK) * 0.4 * (1.0 - smoothstep(0.3, 0.85, vH)), 0.94 - 0.14 * vH, smoothstep(0.28, 0.6, uHazeK)));   // thick air takes the far country; clear air lies in the feet of the hills
          gl_FragColor = vec4(c, 1.0); }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -1; return mesh;
  };
  const ridges = [ridgeMat(4.1, 330, 30, 95, 0), ridgeMat(1.3, 200, 14, 42, 2.2)];
  // the near wood's edge against the sky (ours): a cut-out line of crowns on low ground between the valley and the hills,
  // pointed and round by turns. One ring, one draw, the same shader as the hills.
  {
    const R = 128, P = [], H = [], I = [], rnd = (n) => ((Math.sin(n * 12.9898 + 4.1) * 43758.5453) % 1 + 1) % 1;
    let a = 0, n = 0;
    while (a < Math.PI * 2) {   /* crown by crown, each its own width and height, some in clumps */
      const fir = rnd(n + 0.7) < 0.66, w = (fir ? 1.7 + rnd(n) * 1.7 : 4 + rnd(n) * 4) / R, tall = (3 + rnd(n + 0.5) * 5 + (rnd(n * 0.13 | 0) > 0.6 ? 2 : 0)) * (fir ? 1 : 0.42);
      const steps = fir ? 4 : 6;
      for (let j = 0; j < steps; j++) {
        const k = j / steps, aa = Math.min(a + k * w, Math.PI * 2), x = Math.cos(aa), z = Math.sin(aa);
        const ground = 2 + Math.sin(aa * 5 + 1.3) * 2.5 + Math.sin(aa * 13 + 0.4) * 1.2;
        const crown = (fir ? 1 - Math.abs(k - 0.5) * 2 : Math.sqrt(Math.max(0, 1 - (k * 2 - 1) ** 2))) * tall;
        P.push(x * R, -10, z * R, x * R, ground + 3 + crown, z * R); H.push(0, 0.75 + crown / tall * 0.25);
      }
      a += w; n++;
    }
    P.push(R, -10, 0, R, 2 + Math.sin(1.3) * 2.5 + Math.sin(0.4) * 1.2 + 3, 0); H.push(0, 0.75);
    for (let i = 0, M = P.length / 6 - 1; i < M; i++) { const j = i * 2; I.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('h', new THREE.Float32BufferAttribute(H, 1)); g.setIndex(I);
    const m = ridges[1].material.clone(); for (const k in m.uniforms) m.uniforms[k] = { value: m.uniforms[k].value.clone?.() ?? m.uniforms[k].value };
    Object.assign(m.uniforms, HAZE);   /* the one haze, shared, not a copy of it */
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -1; ridges.push(mesh);
  }
  for (const r of ridges) scene.add(r);
  ridges[0].material.uniforms.uSnow.value = 1;   /* canon: snow peaks behind the hills */
  const keepFar = farKeep(); scene.add(keepFar);
  // a few birds wheeling high over the valley by day (ours): two thin wings each, flapping and gliding, one draw for the lot
  const BIRD_N = 7, birdP = new Float32Array(BIRD_N * 9), birdSeed = Array.from({ length: BIRD_N }, (_, i) => [i * 0.83 + 0.2, 0.7 + (i * 0.37) % 0.6, (i * 1.7) % 3]);
  const birdG = new THREE.BufferGeometry(); birdG.setAttribute('position', new THREE.BufferAttribute(birdP, 3));
  const birds = new THREE.Mesh(birdG, new THREE.MeshBasicMaterial({ color: '#2b2f36', side: THREE.DoubleSide }));
  birds.frustumCulled = false; scene.add(birds);
  const BIRD_DAY = { dawn: 1, morning: 1, noon: 1, golden: 1, dusk: 1, ford: 1, overcast: 1 };
  function flock(t) {
    if (!birds.visible) return;
    const cx = Math.sin(t * 0.013) * 30, cz = -24 + Math.cos(t * 0.011) * 18;   /* the flock's middle wanders slowly */
    for (let i = 0; i < BIRD_N; i++) {
      const [ph, sp, off] = birdSeed[i], a = t * 0.09 * sp + ph * 2.4, r = 14 + off * 4;
      const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * 0.7, y = 30 + off * 3 + Math.sin(t * 0.3 + ph * 5) * 1.5;
      const hx = -Math.sin(a), hz = Math.cos(a) * 0.7, hl = Math.hypot(hx, hz), fx = hx / hl, fz = hz / hl;   /* heading */
      const glide = Math.sin(t * 0.5 + ph * 7) > 0.2, flap = glide ? 0.12 : Math.sin(t * 9 * sp + ph * 11) * 0.5;
      const sx = -fz * 0.75, sz = fx * 0.75, k = i * 9;
      birdP.set([x - sx, y + flap, z - sz, x + fx * 0.3, y, z + fz * 0.3, x + sx, y + flap, z + sz], k);
    }
    birdG.attributes.position.needsUpdate = true;
  }
  function tintRidges(t) {
    const fog = new THREE.Color(t.fog), hor = new THREE.Color(t.hor), zen = new THREE.Color(t.zen), wood = new THREE.Color('#2c3f2c');
    const [far, near, line] = ridges, night = t === TIMES.night;
    line.material.uniforms.uTop.value.copy(fog).lerp(wood, night ? 0.4 : t.near < 12 ? 0.3 : 0.6); line.material.uniforms.uBase.value.copy(fog).lerp(wood, night ? 0.15 : 0.25);
    for (const r of ridges) { const u = r.material.uniforms; u.uGlow.value.set(t.glow); u.uSunD.value.copy(light.sunDir); u.uLit.value = night ? 0.25 : Math.max(0, Math.min(1, (t.I - 0.9) / 1.6)); }
    far.material.uniforms.uTop.value.copy(hor).lerp(zen, 0.28).lerp(fog, 0.25); far.material.uniforms.uBase.value.copy(hor).lerp(fog, 0.6);
    near.material.uniforms.uTop.value.copy(fog).lerp(wood, t === TIMES.night ? 0.3 : t.near < 12 ? 0.18 : 0.42); near.material.uniforms.uBase.value.copy(fog);
    const k = Math.min(1, Math.max(0, (t.far - 40) / 50));   /* where the air is thick (mist, rain) the far country goes into it */
    for (const r of ridges) { r.material.uniforms.uTop.value.lerp(fog, 1 - k); r.material.uniforms.uBase.value.lerp(fog, 1 - k); r.visible = k > 0.02 && (!inside || !!vista); }
    keepFar.userData.hour(t, light.sunDir, k, night); keepFar.visible = k > 0.3 && !inside;
  }
  await breathe(); const terrain = buildTerrain({ res: quality < 1 ? 0.8 : 0.55 });
  scene.add(terrain); await breathe();
  water = buildWater({ seg: quality < 1 ? 160 : 300 });
  water.setSun(light.sunDir);
  scene.add(water.mesh);
  await breathe(); const forest = await buildForest({ quality }, breathe);
  scene.add(forest.group); still(forest.group);
  await breathe(); const props = buildProps(); await breathe();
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
  let stormOn = false, boltT = 3, boltA = 0, bolts = true, heat = false;
  // Lightning: a forked channel drawn as a ribbon turned to the camera, a glow in the cloud it came out of,
  // three or four strokes down the same channel, and the light of it on the whole valley. Ours.
  const BMAX = 420, bPos = new Float32Array(BMAX * 12), bUv = new Float32Array(BMAX * 8), bA = new Float32Array(BMAX * 4), bIdx = [];
  for (let i = 0; i < BMAX; i++) { const o = i * 4; bIdx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
  const boltGeo = new THREE.BufferGeometry();
  boltGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3)); boltGeo.setAttribute('uv', new THREE.BufferAttribute(bUv, 2)); boltGeo.setAttribute('a', new THREE.BufferAttribute(bA, 1)); boltGeo.setIndex(bIdx);
  const boltTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 4; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 64, 0);
    [[0, 'rgba(110,140,255,0)'], [0.25, 'rgba(130,160,255,.12)'], [0.4, 'rgba(170,195,255,.35)'], [0.47, 'rgba(235,242,255,.95)'], [0.5, 'rgba(255,255,255,1)'], [0.53, 'rgba(235,242,255,.95)'], [0.6, 'rgba(170,195,255,.35)'], [0.75, 'rgba(130,160,255,.12)'], [1, 'rgba(110,140,255,0)']].forEach(([k, v]) => gr.addColorStop(k, v));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 4); return new THREE.CanvasTexture(c); })();
  const boltMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide,
    uniforms: { map: { value: boltTex }, uI: { value: 0 } },
    vertexShader: 'attribute float a; varying vec2 vUv; varying float vA; void main(){ vUv = uv; vA = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D map; uniform float uI; varying vec2 vUv; varying float vA; void main(){ vec4 c = texture2D(map, vUv); gl_FragColor = vec4(c.rgb * c.a * uI * vA * 1.6, 1.0); }' });
  const boltMesh = new THREE.Mesh(boltGeo, boltMat); boltMesh.frustumCulled = false; boltMesh.renderOrder = 4; boltMesh.visible = false; scene.add(boltMesh);
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(235,240,255,1)'); gr.addColorStop(0.35, 'rgba(170,190,255,.45)'); gr.addColorStop(1, 'rgba(120,140,220,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const cloudGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#dfe6ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }));
  cloudGlow.renderOrder = 4; cloudGlow.visible = false; scene.add(cloudGlow);
  const groundGlow = new THREE.PointLight('#c8d4ff', 0, 40, 1.6); scene.add(groundGlow);
  // on the island's night, when there is no lightning, the light that is the lightning's glow is one of the pump's two lamps
  let lentTo = false; const lend = () => { const l = props.island.lent, on = l.intensity > 0; if (on !== lentTo) { lentTo = on; groundGlow.color.set(on ? '#ffd890' : '#c8d4ff'); groundGlow.distance = on ? 15 : 40; groundGlow.decay = on ? 1.55 : 1.6; if (!on) groundGlow.intensity = 0; } if (on) { groundGlow.position.copy(l.position); groundGlow.intensity = l.intensity; } };
  // the channel: a jagged walk down from the cloud, and a few forks that die out on the way
  const strokes = [];   // [[a, b, w]] segments in world space
  function channel(a, b, w, depth, fork) {
    const pts = [a.clone()], n = Math.max(4, Math.round(a.distanceTo(b) / (depth ? 2.2 : 3.4)));
    for (let i = 1; i < n; i++) { const t = i / n, p = a.clone().lerp(b, t), j = a.distanceTo(b) * 0.055; p.x += (Math.random() - 0.5) * j * 2; p.z += (Math.random() - 0.5) * j * 2; p.y += (Math.random() - 0.5) * j * 0.6; pts.push(p); }
    pts.push(b.clone());
    for (let i = 0; i < pts.length - 1; i++) {
      const ww = w * (depth ? 1 - i / pts.length * 0.8 : 1);
      strokes.push([pts[i], pts[i + 1], ww]);
      if (fork && depth < 2 && Math.random() < (depth ? 0.12 : 0.3) && i > 0 && i < pts.length - 2) {
        const from = pts[i], len = a.distanceTo(b) * (0.18 + Math.random() * 0.22), dir = pts[i + 1].clone().sub(from).normalize();
        dir.x += (Math.random() - 0.5) * 1.6; dir.z += (Math.random() - 0.5) * 1.6; dir.y -= 0.2; dir.normalize();
        channel(from, from.clone().addScaledVector(dir, len), ww * 0.5, depth + 1, true);
      }
    }
  }
  const _v = new THREE.Vector3(), _d = new THREE.Vector3(), _s = new THREE.Vector3();
  function layBolt() {
    const cam = FADE.uCamPos.value; let q = 0;
    for (const [a, b, w] of strokes) {
      if (q >= BMAX) break;
      _d.subVectors(b, a); _v.subVectors(a, cam); _s.crossVectors(_d, _v).normalize().multiplyScalar(w);
      const o = q * 12;
      bPos.set([a.x - _s.x, a.y - _s.y, a.z - _s.z, a.x + _s.x, a.y + _s.y, a.z + _s.z, b.x - _s.x, b.y - _s.y, b.z - _s.z, b.x + _s.x, b.y + _s.y, b.z + _s.z], o);
      bUv.set([0, 0, 1, 0, 0, 1, 1, 1], q * 8); const al = Math.min(1, w / 0.9) * 0.65 + 0.35; bA.set([al, al, al, al], q * 4); q++;
    }
    boltGeo.setDrawRange(0, q * 6);
    for (const k of ['position', 'uv', 'a']) boltGeo.attributes[k].needsUpdate = true;
  }
  // one strike. near: on the field's edge, with its own light on the ground. Returns where it came down and how far off.
  let strike = null, onBolt = null;
  function lightning(o = {}) {
    if (inside) return null;
    const near = o.near ?? Math.random() < 0.16;
    const fwd = Math.atan2(airC.x - FADE.uCamPos.value.x, airC.z - FADE.uCamPos.value.z), ang = o.ang ?? fwd + (Math.random() - 0.5) * (near ? 2.2 : 1.8);   /* the far side of the field, as the camera sees it */
    const R = o.r ?? (near ? 7 + Math.random() * 3 : 12 + Math.random() * 22);
    const gx = airC.x + Math.sin(ang) * R, gz = airC.z + Math.cos(ang) * R;
    const to = o.at ? new THREE.Vector3(...o.at) : new THREE.Vector3(gx, height(gx, gz), gz);
    const top = to.clone().add(new THREE.Vector3((Math.random() - 0.5) * 18, 52 + Math.random() * 22, (Math.random() - 0.5) * 18));
    strokes.length = 0; channel(top, to, near ? 0.9 : 1.1 + R * 0.025, 0, true); layBolt();
    // the strokes down the one channel: the first, then two or three return strokes, the last the longest
    const n = 2 + (Math.random() * 3 | 0), at = [0]; for (let i = 1; i < n; i++) at.push(at[i - 1] + 0.05 + Math.random() * 0.11);
    strike = { t: 0, at, end: o.hold ? 1e9 : at[n - 1] + 0.32, near, to, dist: R, hold: !!o.hold };
    cloudGlow.position.copy(top); cloudGlow.scale.setScalar(near ? 36 : 46); cloudGlow.visible = true; boltMesh.visible = true;
    groundGlow.position.copy(to).setY(to.y + 3);
    light.sky.material.uniforms.uFlashDir.value.copy(top).sub(FADE.uCamPos.value).normalize();
    onBolt?.({ near, dist: R, at: to });
    return strike;
  }
  // heat lightning: far off in the cloud, no channel to see and nothing to hear
  let heatT = 6, heatA = 0;
  function stormTick(dt) {
    if (stormOn) {
      for (let i = 0; i < RAIN_N; i++) {
        let y = rainP[i * 3 + 1] - dt * 15, x = rainP[i * 3] + dt * 3.2;
        if (y < 0) { y += RBOX[1]; x = (Math.random() - 0.5) * 2 * RBOX[0]; rainP[i * 3 + 2] = (Math.random() - 0.5) * 2 * RBOX[2]; }
        rainP[i * 3] = x; rainP[i * 3 + 1] = y;
        const o = i * 6, wx = airC.x + x, wz = airC.z + rainP[i * 3 + 2];
        rainV[o] = wx; rainV[o + 1] = airC.y + y; rainV[o + 2] = wz; rainV[o + 3] = wx - 0.1; rainV[o + 4] = airC.y + y + 0.46; rainV[o + 5] = wz;
      }
      rain.geometry.attributes.position.needsUpdate = true;
    }
    let I = 0;
    if (stormOn && bolts) { boltT -= dt; if (boltT < 0 && !strike) { boltT = 3.5 + Math.random() * 7; lightning(); } }
    if (strike) {
      const S = strike; S.t += dt;
      let k = S.hold ? 1 : 0; if (!S.hold) for (const a of S.at) { const u = S.t - a; if (u >= 0) k = Math.max(k, u < 0.02 ? 1 : Math.exp(-(u - 0.02) * 26)); }
      const tail = Math.max(0, 1 - S.t / S.end);
      boltMat.uniforms.uI.value = k; cloudGlow.material.opacity = Math.min(1, k * 0.9 + tail * 0.25);
      const flick = (1 + Math.sin(S.t * 95) * 0.25);
      I = (k * (S.near ? 0.8 : 0.6) + tail * 0.1) * flick;   /* kept low: the crowd's plate goes to chalk under a strong ambient */
      groundGlow.intensity = S.near ? k * 28 : 0;
      if (S.t > S.end) { strike = null; boltMesh.visible = false; cloudGlow.visible = false; groundGlow.intensity = 0; }
    }
    if (heat) {
      heatT -= dt; if (heatT < 0) { heatT = 2.5 + Math.random() * 6; heatA = 0.5 + Math.random() * 0.5; }
      heatA *= Math.exp(-dt * 9); I = Math.max(I, heatA * 0.45 * (1 + Math.sin(heatT * 70) * 0.5));
    }
    bolt.intensity = I > 0.02 ? I : 0;
    light.sky.material.uniforms.uFlash.value = I;
  }
  // smoke from the camp fire: soft sprites
  const smoke = [];
  const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: '#c9c4ba', transparent: true, depthWrite: false, opacity: 0 })); s.userData.t = i / 14; scene.add(s); smoke.push(s); }
  const fireAt = new THREE.Vector3(3.3, height(3.3, 9.6) + 0.2, 9.6);
  fireLight.position.copy(fireAt).setY(fireAt.y + 0.55);
  setAir('petals');
  function smokeUp(t) { const hi = vista ? 2.2 : 1;   /* seen from a height, a taller thread of it: it is how he finds his own fire */
    for (const s of smoke) {
      const u = (s.userData.t + t * 0.08) % 1;
      s.position.set(fireAt.x + (Math.sin(u * 5 + s.userData.t * 9) * 0.3 * u + u * 0.8) * hi, fireAt.y + u * 4.5 * hi, fireAt.z - u * 0.4 * hi).add(vO);
      s.scale.setScalar((0.4 + u * 2.4) * (vista ? 1.4 : 1)); s.material.opacity = Math.sin(u * Math.PI) * 0.32 * smokeOn; s.material.color.copy(smokeC);
    } }

  const blockers = [...forest.trees, ...props.blockers];
  // Indoors: the sealed room of the Pairing. While he is in it the valley is put away and the ground is the room's floor.
  await breathe(); const chamber = buildChamber(); scene.add(chamber.group); await breathe();
  const keep = buildKeep(); scene.add(keep.group); await breathe();
  const stack = buildStackSet(); scene.add(stack.group);   /* the vent stack, climbed (day thirty-one) */
  let inside = false;   // false | 'pairing' (the sealed room) | 'keep' (the top of the keep, under the sky)
  const outdoor = [terrain, water.mesh, forest.group, props.group, light.sky, air, ...smoke, ...ridges, birds, keepFar];
  // Looking down on it. The valley is not built again: the same one is set down where it lies from the stack or the keep, and put back.
  // From the stack (12, 24 and 36 metres over the island) it is all there but the grass. From the keep, a hundred metres off, the trees are cards.
  const fogBase = [light.sky, terrain, water.mesh, forest.group, props.group, birds], vO = new THREE.Vector3(), camV = new THREE.Vector3(); let land = null, farWater = null, sea = null, rockUnder = null, level = 1;
  function vistaAir(t) { const night = hourName === 'night', k = vista === 'keep' ? 1 : 0.62; scene.fog.near = vista === 'keep' ? 18 : 26 + t.near * 1.4; scene.fog.far = Math.min(250, Math.max(150, t.far * 3.4)) * k; light.sky.material.uniforms.uGround.value.copy(scene.fog.color); sea?.userData.hour(t, light.sunDir, night);
    HAZE.uHazeK.value *= 0.45; for (const r of ridges) r.visible = r !== ridges[2]; }
  function setVista(on, n = 1) {
    GROUND.uHigh.value = on ? 1 : 0;
    vista = on || null; level = n; forest.high = !!on;
    if (on && !land) { land = buildTerrain({ size: 400, res: 5, far: 0.7 }); land.receiveShadow = false; farWater = buildWater({ len: 400, seg: 130 }); scene.add(land, farWater.mesh); sea = cloudSea(); scene.add(sea);
      rockUnder = new THREE.Mesh(crag(11.5, 40, 25), new THREE.MeshStandardMaterial({ color: '#8d897c', roughness: 0.95, flatShading: true })); scene.add(rockUnder); }
    if (on === 'keep') vO.set(KEEP.x - KEEP_AT.x, -KEEP_AT.y, KEEP.z - KEEP_AT.z);
    else if (on === 'stack') vO.set(STACK.x - ISLE.x, -12 * n - height(ISLE.x, ISLE.z), STACK.z - (n < 3 ? 6.7 : 0) - ISLE.z);
    else vO.set(0, 0, 0);
    for (const o of [terrain, water.mesh, forest.group, props.group, birds]) o.position.copy(vO); settle(forest.group);
    forest.cards.material.uniforms.uShift.value.copy(vO); props.vent.visible = on !== 'stack';   /* the stack he is standing on is the set's own */
    ridges.forEach((r) => on ? r.position.set(on === 'keep' ? KEEP.x : STACK.x, vO.y * (on === 'keep' ? 0.62 : 0.8), on === 'keep' ? KEEP.z : STACK.z) : r.position.set(0, 0, 0));
    if (land) { land.visible = farWater.mesh.visible = !!on; land.position.copy(vO); farWater.mesh.position.copy(vO).setY(vO.y - 0.04); sea.visible = rockUnder.visible = on === 'keep'; sea.position.set(KEEP.x, -15.5, KEEP.z); rockUnder.position.set(KEEP.x, -4.5, KEEP.z - 2.5); }
    if (on) { const w = forest.country(); if (!w.parent) scene.add(w); w.visible = true; w.userData.only(on === 'stack'); w.material.uniforms.uShift.value.copy(vO); } else if (land) forest.country().visible = false;
    if (!on) return;
    light.sky.visible = true; for (const r of ridges) r.visible = r !== ridges[2];   /* the painted tree line is for looking at from the ground */
    birds.visible = on === 'stack' || !!BIRD_DAY[hourName]; if (on === 'stack') { terrain.visible = water.mesh.visible = forest.group.visible = props.group.visible = true; for (const s of smoke) s.visible = true; }
  }
  const skyU = () => light.sky.material.uniforms;   /* storm's own 'light' is the lightning */
  const storm = (on, light = true, warm = false) => { if (stormOn !== !!on) { stormOn = !!on; const u = skyU(); u.uStars.value = hourName === 'night' && !on ? 1 : 0; u.uCover.value = on ? 0.95 : SKYC[hourName]?.[0] ?? 0.4; } bolts = light; heat = !on && !!warm; rain.visible = stormOn && !inside; if (!stormOn || !bolts) { bolt.intensity = 0; } if (!stormOn && !heat) { strike = null; boltMesh.visible = false; cloudGlow.visible = false; groundGlow.intensity = 0; } };   /* light false: rain without the lightning; warm: heat lightning on a dry evening */   /* light false: rain without the lightning */
  { const lv0 = stack.level; stack.level = (n) => { lv0.call(stack, n); level = n; if (inside === 'stack') { setVista('stack', n); setTime(hourName); } }; }   /* each turn of the stair, the valley lies twelve metres lower */
  function setInterior(on) {
    inside = on === 'keep' || on === 'stack' ? on : on ? 'pairing' : false; chamber.group.visible = inside === 'pairing'; keep.group.visible = inside === 'keep'; stack.group.visible = inside === 'stack';
    for (const o of outdoor) o.visible = !inside;
    setVista(inside === 'keep' || inside === 'stack' ? inside : null, level);
    light.sky.material.uniforms.uGround.value.set('#56604a');
    light.sun.shadow.autoUpdate = inside !== 'pairing'; light.sun.shadow.intensity = inside === 'pairing' ? 0 : 1;   /* a sealed room: the sun's shadows are not drawn there */
    if (inside === 'keep' || inside === 'stack') { scene.background = null; light.sky.visible = true; setTime(hourName); fireLight.intensity = 0;
    }
    else if (inside) {
      light.sun.intensity = 0.12; light.sun.color.set('#9fb0d8'); light.hemi.intensity = 0.2; light.hemi.color.set('#74768c'); BOUNCE.uBounce.value.set(0.022, 0.018, 0.014);   /* what comes back up off a pale floor */
      scene.fog.color.set('#0b0a0c'); scene.fog.near = 10; scene.fog.far = 34; scene.environmentIntensity = 0.16; fireLight.intensity = 0;
      scene.background = new THREE.Color('#0b0a0c');
    } else { scene.background = null; setTime(hourName); }
  }
  return {
    chamber, keep, stack, setInterior, get inside() { return inside; },
    light, water, terrain, forest, props,
    ground: height,
    height: (x, z) => (inside ? (inside === 'stack' ? stack.step(x, z) : 0) : height(x, z)),
    waterDepth: (x, z) => (inside ? 0 : waterDepth(x, z)),
    riverDist: (x, z) => (inside ? 99 : riverDist(x, z)), inFord,
    // where a fighter may stand: not in the deep channel, not in the trees
    arena: null, setTime, storm, lightning: (o) => lightning(o), _bolt: () => ({ boltMesh, cloudGlow, strokes }), set onBolt(f) { onBolt = f; },
    // 'cold' | 'laid' | 'lit' | null (as it always is: a fire somebody keeps)
    campFire(state) { props.camp.fire(state || 'kept'); campLit = state === 'lit' ? (hourName === 'night' ? 13 : 9) : state ? 0 : null; smokeOn = !state || state === 'lit' ? 1 : 0; },
    camp: props.camp, island: props.island, moon(k = 1) { if (moonK === k) return; moonK = k; if (hourName === 'night' && !inside) setTime('night'); },
    walkable(x, z) {
      if (inside === 'stack') { const a = this.arena; return !a || Math.hypot(x - a.x, z - a.z) < a.r; }
      if (inside === 'keep') return Math.abs(x - KEEP.x) < KEEP.hw && Math.abs(z - KEEP.z) < KEEP.hd;
      if (inside) return Math.hypot(x - CHAMBER.x, z - CHAMBER.z) < CHAMBER.r;
      if (waterDepth(x, z) > 0.45) return false;
      const a = this.arena;
      if (a) return a.rx ? ((x - a.x) / a.rx) ** 2 + ((z - a.z) / a.rz) ** 2 < 1 : Math.hypot(x - a.x, z - a.z) < a.r;
      if (Math.abs(x) > 22 || z < -16 || z > 16) return false;
      return true;
    },
    blockers, trees: forest.trees, bushes: forest.bushes,
    focus(cam, target) { FADE.uCamPos.value.copy(cam); FADE.uFocus.value.copy(target).setY(target.y + 1.0); light.follow(target); airC.copy(target); },
    // more in the air when nobody is fighting under it
    airy(v) { airDense = v ? 1 : 0; },
    get hour() { return hour; }, get fire() { return inside ? null : { x: fireLight.position.x, z: fireLight.position.z, I: campLit ?? hour.fire ?? 0 }; },
    update(t, dt) {
      if (inside === 'keep') { keep.update(t); sea.userData.tick(t); light.sky.material.uniforms.uDrift.value = t * 0.004; if (birds.visible) flock(t); return; }
      if (inside === 'stack') { stack.update(t); light.sky.material.uniforms.uDrift.value = t * 0.004; if (birds.visible) flock(t); forest.update(camV.copy(FADE.uCamPos.value).sub(vO)); smokeUp(t); return; }
      if (inside) { chamber.update(t, airC, dt, FADE.uCamPos.value); return; }
      if (stormOn || heat || strike) stormTick(dt);
      forest.update(FADE.uCamPos.value);
      props.update(t); lend();
      light.sky.material.uniforms.uDrift.value = t * 0.004; flock(t);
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
      smokeUp(t);
    },
  };
}
