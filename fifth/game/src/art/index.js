// DEAD STICK, the look (Vera): real light. No passes afterwards, everything is lit where it is drawn.
import * as THREE from 'three';
import { U } from './light.js';
import { bakeNoise } from './noise.js';
import { HOURS, LIGHTS, NAMED, KINDS } from './hours.js';
import { createWeather } from './weather.js';
import { groundMaterial, G_ } from './ground.js';
import { createHill } from './hill.js';
import { createSky } from './sky.js';
import { createGrass } from './grass.js';

const DEG = Math.PI / 180;
export default function create(G) {
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: true, powerPreference: 'high-performance' }), gl = r.getContext();
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NoToneMapping;
  r.info.autoReset = false;
  G.scene.fog = new THREE.Fog('#ffffff', 1, 1e6);
  G.scene.background = null;
  G.camera.near = .25;
  G.camera.far = 30000;
  U.uNoise.value = bakeNoise(G.quality === 'high' ? 512 : 256, G.quality === 'high' ? 8 : 1);
  const Q = () => G.quality, no = {};
  for (const k of (G.params.get('no') || '').split(',')) if (k) no[k] = true;

  // ---- materials ------------------------------------------------------------------------------------------------------
  const cache = new Map(), GLOSS = { metal: .5, brass: .7, glass: 1.2, iron: .2, leather: .12, slate: .15, darkwood: .06 }, THIN = { props: .18, cloth: .45, linen: .5, leaf: .5, poplar: .5, hedge: .3, bush: .35, hay: .2 }, ROUGH = { props: 1.1, stone: 1, wall: .8, roof: 1, thatch: 1, hay: 1, hedge: 1.6, poplar: 1.7, leaf: 1.6, bush: 1.6, pine: 1.6, wood: .6, trunk: 1, bark: 1, rock: 1.2, whitewash: .4, plaster: .5, slate: .8 };
  const extra = {};
  function material(name, o = {}) {
    const key = name + JSON.stringify(o);
    let m = cache.get(key);
    if (m) return m;
    if (name === 'ground') { m = groundMaterial(); cache.set(key, m); return m; }
    if (!NAMED[name] && !o.color) console.warn('art.material: unknown', name);
    m = new THREE.MeshLambertMaterial({ color: o.color ?? NAMED[name] ?? '#ff00ff', vertexColors: o.vertexColors ?? /^(figure|craft|props)$/.test(name), side: o.side ?? THREE.DoubleSide });
    m.name = name;
    m.shadowSide = THREE.DoubleSide;
    const u = { mGloss: { value: o.gloss ?? GLOSS[name] ?? 0 }, mThin: { value: o.thin ?? THIN[name] ?? 0 }, mRough: { value: o.rough ?? ROUGH[name] ?? 0 }, mGlow: { value: o.glow ?? 0 } };
    m.userData.u = u;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      if (name === 'props') s.vertexShader = s.vertexShader.replace('void main() {', 'attribute float aWhat;\nvarying float vWhat;\nvoid main() {\nvWhat = aWhat;');
      const props = name !== 'props' ? '' : `
#define PROPS
varying float vWhat;
`;
      s.fragmentShader = s.fragmentShader
        .replace('void main() {', props + 'uniform float mGloss, mThin, mRough, mGlow;\nvoid main() {')
        .replace('#include <normal_fragment_maps>', /* glsl */`
gThin = mThin;
gGloss = mGloss;
gWet = min(1., mGloss * .5);
#ifdef PROPS
float hue = max(vColor.r, max(vColor.g, vColor.b)), grey = 1. - (hue - min(vColor.r, min(vColor.g, vColor.b))) / max(hue, .01), south = -vW.z, wall = smoothstep(9600., 10300., south) * (1. - smoothstep(19600., 20500., south));
if (abs(vWhat - 11.) < .5 && south > 9000.) { // living rock and living ice: the same hand as the cliffs beside them
  vec3 wn = normalize(transpose(mat3(viewMatrix)) * normal);
  vec2 w = abs(wn.x) > abs(wn.z) ? vW.zy : vW.xy, tilt = mat2(.94, .34, -.34, .94) * w;
  vec4 s1 = texture2D(uNoise, w / 97.), s2 = texture2D(uNoise, vec2(w.x / 31., w.y / 110.)), s3 = texture2D(uNoise, vec2(tilt.x / 210., tilt.y / 41.)), s4 = texture2D(uNoise, w / 9.);
  if (vColor.b > vColor.r * 1.08) {
    diffuseColor.rgb = mix(vec3(.10, .34, .50), vec3(.66, .80, .88), smoothstep(-.2, .8, wn.y + (s2.r - .5) * .9));
    totalEmissiveRadiance += vec3(.004, .035, .065) * uExpo;
    gThin = .3; gGloss = .25; gWet = .4;
  } else if (grey > .35) {
    float slab = smoothstep(.30, .70, s3.r), crack = smoothstep(.60, .84, s2.g * .75 + s1.g * .3);
    vec3 r = mix(mix(vec3(.120, .100, .085), vec3(.052, .062, .082), wall), mix(vec3(.330, .270, .200), vec3(.235, .245, .265), wall), clamp(slab * .62 + s1.r * .45 - .08 + (s4.r - .5) * .35, 0., 1.));
    r = mix(r, mix(vec3(.36, .25, .14), vec3(.27, .165, .095), wall), smoothstep(.58, .78, s1.b * .4 + s2.r * .6) * .55) * (1. - .55 * crack);
    diffuseColor.rgb = mix(r, vec3(.10, .115, .05), smoothstep(.72, .90, wn.y + s1.r * .25) * .8);
    wn = normalize(wn + (vec3(s2.r, s3.g, s1.g) - .5) * 1.05 + (vec3(s4.r, s4.g, s4.a) - .5) * .35);
    normal = normalize(mat3(viewMatrix) * wn);
    gThin = 0.;
  }
}
if (vColor.r > .85 && vColor.b < .30 && vColor.g > .45) totalEmissiveRadiance += vec3(1.9, .95, .30) * uLamp + vec3(1.5, .52, .055) * uStorm.y * (1. - uLamp);      // somebody is at home
#endif
if (mRough > .01) { // the hand of the material: broad stains and fine grain, no pictures of bricks
  vec3 wn = normalize(transpose(mat3(viewMatrix)) * normal), a = abs(wn);
  vec2 q = a.y > .7 ? vW.xz : a.x > a.z ? vW.zy : vW.xy;
  vec4 s1 = texture2D(uNoise, q / 7.3), s2 = texture2D(uNoise, q / 1.9);
  diffuseColor.rgb *= 1. + mRough * ((s1.r - .5) * .55 + (s2.a - .5) * .45);
  wn = normalize(wn + vec3(s2.r - .5, s1.a - .5, s2.g - .5) * .30 * mRough);
  normal = normalize(mat3(viewMatrix) * wn);
}
totalEmissiveRadiance += diffuseColor.rgb * mGlow;`);
    };
    m.customProgramCacheKey = () => name === 'props' ? 'props' : 'thing';
    cache.set(key, m);
    return m;
  }

  // ---- shadows: things near the glider, and the glider alone, two centimetres a pixel ------------------------------------
  const sky = createSky(), hill = createHill(G), grass = createGrass(G);
  G.scene.add(sky.mesh);
  G_.uZenith.value = sky.u.uZenith.value;
  G_.uHorizon.value = sky.u.uHorizon.value;
  const near = new THREE.DirectionalLight('#fff', 1), own = new THREE.DirectionalLight('#fff', 1);
  for (const l of [near, own]) { l.castShadow = true; G.scene.add(l, l.target); }
  const lists = { own: [], rest: [] };
  // on a phone a whole fair throws no shadow while you fly past it, a handful of people does
  const crowd = o => o.isInstancedMesh && o.material?.name === 'figure' && (o.userData.near ?? o.count) * o.geometry.attributes.position.count > 6000;
  let listT = 0;
  function sort() {
    if (listT-- > 0) return;
    listT = 20;
    lists.own.length = lists.rest.length = 0;
    const walk = (o, mine) => {
      if (o.userData.glider) mine = true;
      if (o.isMesh && o.castShadow) (mine ? lists.own : lists.rest).push(o);
      for (const c of o.children) walk(c, mine);
    };
    for (const c of G.scene.children) if (!c.isLight) walk(c, false);
  }
  // things of the others that differ only in a flag share one shader
  function alike(root = G.scene) {
    root.traverse(o => {
      const m = o.material;
      if (!m || Array.isArray(m) || o.userData.alike) return;
      o.userData.alike = true;
      if (m.isMeshLambertMaterial) o.receiveShadow = true;
      if (m.type === 'MeshBasicMaterial' || (m.isMeshLambertMaterial && !m.userData.u && m.name !== 'ground')) {
        m.side = THREE.DoubleSide;
        if (o.isInstancedMesh && !o.instanceColor) o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(o.instanceMatrix.count * 3).fill(1), 3);
      }
    });
  }
  G.scene.addEventListener('childadded', e => alike(e.child));
  const cast = (list, on) => { for (const o of list) o.castShadow = on; };
  // only the part of a block that is near enough to throw a shadow here: its triangles lie sorted by place, in lots of 64
  const LOT = 192, reach = G.quality === 'low' ? 75 : 0;
  function lots(g) {
    const p = g.attributes.position, ix = g.index, n = Math.ceil(ix.count / LOT), t = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let k = i * LOT; k < Math.min(ix.count, (i + 1) * LOT); k++) { const v = ix.getX(k), x = p.getX(v), z = p.getZ(v); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      t.set([x0, x1, z0, z1], i * 4);
    }
    return t;
  }
  const cut = [];
  function span(on) {
    for (const g of cut) g.setDrawRange(0, Infinity);
    cut.length = 0;
    const c = G.flight?.pos;
    if (!on || !reach || !c) return;
    let fresh = 2;
    for (const o of lists.rest) {
      const g = o.geometry;
      if (o.name !== 'props' || !g.index || o.matrixAutoUpdate || o.isInstancedMesh) continue;
      const t = g.userData.lots || (fresh-- > 0 ? g.userData.lots = lots(g) : null), e = o.matrixWorld.elements;
      if (!t) continue;
      const x = c.x - e[12], z = c.z - e[14];
      let a = -1, b = -1;
      for (let i = 0; i < t.length; i += 4) if (Math.hypot(Math.max(t[i] - x, 0, x - t[i + 1]), Math.max(t[i + 2] - z, 0, z - t[i + 3])) < reach) { if (a < 0) a = i / 4; b = i / 4; }
      g.setDrawRange(a < 0 ? 0 : a * LOT, a < 0 ? 0 : (b - a + 1) * LOT);
      cut.push(g);
    }
  }
  const hook = (l, a, b) => { const um = l.shadow.updateMatrices; l.shadow.updateMatrices = function (q) { um.call(this, q); cast(lists.own, a); cast(lists.rest, b); if (b && G.quality === 'low' && G.game?.state === 'fly') for (const o of lists.rest) if (crowd(o)) o.castShadow = false; span(b); }; };
  hook(near, false, true);
  hook(own, true, false);
  G.scene.onAfterRender = () => { cast(lists.own, true); cast(lists.rest, true); span(false); };
  function size(l, px, half, depth) {
    const s = l.shadow, c = s.camera;
    if (s.mapSize.x !== px) { s.mapSize.set(px, px); s.map?.dispose(); s.map = null; }
    if (c.right !== half || c.far !== depth) { c.left = c.bottom = -half; c.right = c.top = half; c.near = 1; c.far = depth; c.updateProjectionMatrix(); }
    const t = half * 2 / px;
    s.normalBias = t * 1.4;
    s.bias = -.6 / depth;
    return t;
  }
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), t = new THREE.Vector3(), e = new THREE.Vector3();
  function aim(l, p, texel, back) {
    const L = U.uSun.value;
    X.crossVectors(UP, L).normalize();
    Y.crossVectors(L, X);
    const a = Math.round(p.dot(X) / texel) * texel, b = Math.round(p.dot(Y) / texel) * texel;
    l.target.position.set(0, 0, 0).addScaledVector(X, a).addScaledVector(Y, b).addScaledVector(L, p.dot(L));
    l.position.copy(l.target.position).addScaledVector(L, back);
    l.target.updateMatrixWorld();
    l.updateMatrixWorld();
  }

  // ---- the hour ----------------------------------------------------------------------------------------------------------
  let hour = -1;
  const A = new THREE.Color(), B = new THREE.Color();
  const M = {}, mixed = ['sun', 'up', 'low', 'horizon', 'zenith', 'air'];
  for (const k of mixed) M[k] = new THREE.Color(1, 1, 1);
  M.cover = .47; M.power = M.expo = M.thick = 1; M.cloudY = 2300;
  const soft = (x, a, b) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
  function land(z) { // the light of the country one flies in, changing over two kilometres
    const s = -z, w = [1 - soft(s, 9200, 11000), 0, 0, soft(s, 29000, 31000)];
    w[1] = (1 - w[0]) * (1 - soft(s, 19300, 21300));
    w[2] = Math.max(0, 1 - w[0] - w[1] - w[3]);
    for (const k of mixed) { M[k].setRGB(0, 0, 0); for (let i = 0; i < 4; i++) { A.set(LIGHTS[i][k]); M[k].r += A.r * w[i]; M[k].g += A.g * w[i]; M[k].b += A.b * w[i]; } }
    for (const k of ['cover', 'power', 'expo', 'thick', 'cloudY', 'shade']) { M[k] = 0; for (let i = 0; i < 4; i++) M[k] += (LIGHTS[i][k] ?? 1) * w[i]; }
  }
  let wasZ = 1e9, expo = 1, eye = 0, eyeT = 0, dusk = 0;
  function sun(v, z = G.flight?.pos?.z ?? 0) {
    v = Math.min(1.4, Math.max(0, v));
    if (Math.abs(v - hour) < 1e-5 && Math.abs(z - wasZ) < 60) return;
    hour = v;
    wasZ = z;
    land(z);
    const calm = soft(v, .66, .92) * .8;      // the dusk is red enough by itself
    for (const q of ['sun', 'low', 'horizon', 'air']) M[q].lerp(B.setRGB(1, 1, 1), calm);
    let i = 0;
    while (i < HOURS.length - 2 && v > HOURS[i + 1].v) i++;
    const a = HOURS[i], b = HOURS[i + 1], q = Math.min(1, (v - a.v) / (b.v - a.v)), k = q * q * (3 - 2 * q), mix = n => a[n] + (b[n] - a[n]) * k, put = (to, n, m) => { to.value.copy(A.set(a[n])).lerp(B.set(b[n]), k); if (m) to.value.multiply(M[m]); };
    put(U.uSunC, 'sun', 'sun'); U.uSunC.value.multiplyScalar(mix('power') * M.power);
    put(U.uSkyUp, 'up', 'up'); put(U.uSkyLow, 'low', 'low'); put(U.uBounce, 'bounce'); for (const c of [U.uSkyUp, U.uSkyLow, U.uBounce]) c.value.multiplyScalar(M.shade);      // in the gorge the shade is read, not guessed
    put(U.uAirC, 'air', 'air'); put(U.uAirS, 'airS');
    put(sky.u.uZenith, 'zenith', 'zenith'); put(sky.u.uHorizon, 'horizon', 'horizon');
    expo = mix('expo') * M.expo;
    U.uAir.value = M.thick / 30000;
    U.uCloud.value.z = M.cover;
    U.uCloudY.value = M.cloudY;
    U.uNight.value = soft(v, 1.08, 1.4);
    U.uLamp.value = soft(v, .76, 1);
    // 180 behind, 90 left, 0 straight ahead (the sea). Never dead ahead: the shadow must stay in the picture
    let h = mix('high') * DEG, w = mix('round') * DEG;
    if (G.game?.day === 1 && !G.save?.data?.line?.length) { const k = Math.min(1, Math.max(0, 1 + (700 + (G.flight?.pos?.z ?? 0)) / 2400)), e = k * k * (3 - 2 * k); w += (Math.PI / 2 - w) * e; h += (.54 - h) * e; }      // the very first slope falls away from the morning sun and lay in its own shade: on that one morning the light comes from the side (Juno)
    U.uSun.value.set(-Math.sin(w) * Math.cos(h), Math.sin(h), -Math.cos(w) * Math.cos(h)).normalize();
    weather?.tint();
  }
  let weather = null;
  // the eye opens in the shade of a gorge, under the storm and in the evening. Nobody flies by feel because a hill is in the way
  function look(dt) {
    const p = G.flight?.pos, d = U.uSun.value;
    if (p && (eyeT -= dt) < 0) {
      eyeT = .25;
      dusk = 0;
      for (let i = 1; i < 11 && !dusk; i++) { const r = 60 * i * i ** .5, y = p.y + d.y * r; if (y < G.land.height(p.x + d.x * r, p.z + d.z * r)) dusk = 1; }
    }
    const s = no.storm ? 0 : U.uStorm.value.y, want = no.eye ? 0 : dusk * .75 + s * .70 * (1 - dusk * .35) + soft(hour, .78, 1) * .30;
    eye += (want - eye) * Math.min(1, dt * 1.1);
    U.uExpo.value = expo * (1 + eye);
  }
  sun(0);
  weather = createWeather(G, U, no);

  // ---- a picture ---------------------------------------------------------------------------------------------------------
  let W = 1, H = 1, scale = 1, stale = false, info = { calls: 0, triangles: 0 }, lastReal = 0;
  let quality = '';
  function light() {
    if (quality !== Q()) { quality = Q(); grass.make(quality); grass.reset(); }
    const F = G.flight, p = F?.pos || t.set(0, 0, 0), cam = G.camera, q = Q();
    cam.getWorldDirection(e);
    const half = { low: 90, medium: 130, high: 170 }[q];
    t.copy(p).addScaledVector(e.setY(0).normalize(), half * .55);
    aim(near, t, size(near, { low: 1024, medium: 2048, high: 2048 }[q], half, 900), 450);
    U.uSoft.value = q === 'high' ? 1 : 0;
    U.uOpen.value.w = .4 + Math.min(4, Math.max(0, (F?.agl || 0) - 1) * .16);      // the shadow under the glider: sharp when you are close, soft when you are not
    sky.u.uSteps.value = { low: 3, medium: 6, high: 11 }[q] || 6;
    aim(own, p, size(own, 1024, 10, 2400), 40);
    near.shadow.autoUpdate = !no.shadow;
    own.visible = near.visible = true;
  }
  // ---- the great wave: up through ten seconds of white, a closed sea of cloud below, black noon above, and down again ------
  let deck = 0;
  const below = [];
  function noon(dt) {
    const w = G.air?.wave, on = !no.deck && (art.deck ?? (w?.on || (deck > 0 && G.camera.position.y > U.uDeck.value.x - 60)));
    if (w?.on && w.t < .3) U.uDeck.value.x = w.y0 + 720;      // it closes high enough above us that we see it coming
    deck = Math.min(1, Math.max(0, deck + (on ? dt / 4.5 : -dt / 5)));
    const y = G.camera.position.y - U.uDeck.value.x;
    U.uDeck.value.y = deck * deck * (3 - 2 * deck);
    U.uDeck.value.z = Math.min(1, U.uDeck.value.y * Math.exp(-Math.pow(y / (y > 0 ? 170 : 300), 2)) * 1.15);
  }
  function hideLand(on) { // nobody can see it, so nobody draws it: the greatest picture is also the cheapest
    if (on === !!below.length) return;
    if (on) G.scene.traverse(o => { if (o.isMesh && o.visible && /^(ground|props)$/.test(o.material?.name || '')) { o.visible = false; below.push(o); } });
    else { for (const o of below) o.visible = true; below.length = 0; }
  }
  const art = {
    U, NAMED, KINDS, material, sun, no, extra,
    has: n => !!NAMED[n],
    prop() { return new THREE.Group(); },
    get hour() { return hour; }, get info() { return info; }, get scale() { return scale; }, grass,
    levelStart() { hill.reset(); grass.reset(); listT = 0; hour = -1; sun(G.game?.sun ?? 0); alike(); },
    frame(dt) {
      U.uTime.value = G.time.t;
      if (G.game) sun(G.game.sun);
      weather.move(dt);
      look(dt || 0);
      noon(dt || 0);
      U.uCloud.value.x += U.uWind.value.x * dt * 11;
      U.uCloud.value.y += U.uWind.value.y * dt * 11;
    },
    resize(w, h) {
      W = w; H = h;
      const q = Q(), budget = { low: .72e6, medium: 1.5e6, high: 4.2e6 }[q], cap = { low: 1.5, medium: 2, high: 2 }[q];
      r.setPixelRatio(Math.min(devicePixelRatio || 1, cap, Math.max(1, Math.sqrt(budget / Math.max(1, w * h)))) * scale);
      r.setSize(w, h, false);
    },
    setQuality(q) { G.quality = q; scale = 1; stale = true; grass.make(q); grass.reset(); Object.assign(P, { ema: 1 / 60, slow: 0, fast: 0, before: 0, settle: 1, useless: 0, hold: 0, floor: 0, roof: 1, climbed: 0 }); },
    render() {
      const cam = G.camera;
      if ((innerWidth !== W || innerHeight !== H) && innerWidth > 0 && innerHeight > 0) dispatchEvent(new Event('resize'));
      if (stale) { stale = false; art.resize(W, H); }
      if (cam.far !== 30000 || cam.near !== .25) { cam.far = 30000; cam.near = .25; cam.updateProjectionMatrix(); }
      cam.updateMatrixWorld();
      sky.mesh.position.copy(cam.position);
      sky.u.uPaint.value = no.clouds ? 0 : 1;
      U.uCloud.value.w = no.cloudshadow ? 0 : 1;
      U.uTone.value = no.tone ? 0 : 1;
      U.uWind.value.z = no.wind ? 0 : 1;
      G_.uDetail.value = no.detail || Q() === 'low' ? 0 : 1;
      r.getDrawingBufferSize(U.uRes.value);
      { const k = no.hush ? 0 : 1, a = Math.min(1, Math.max(0, G.audio?.hush || 0)) * k, b = Math.min(1, Math.max(0, G.run?.still || 0)) * k; U.uHush.value += (a - U.uHush.value) * .35; U.uStill.value += (b - U.uStill.value) * .12; }
      U.uBlack.value = no.black ? 0 : G.air?.black || art.black || 0;
      sort();
      if (no.own) cast(lists.own, false);
      r.info.reset();
      light();
      hideLand(U.uDeck.value.y > .995 && cam.position.y > U.uDeck.value.x + 60);
      hill.draw(r, G.flight?.pos || cam.position);
      grass.draw();
      r.render(G.scene, cam);
      hideLand(false);
      info = { calls: r.info.render.calls, triangles: r.info.render.triangles, stalks: grass.root.visible ? grass.count : 0 };
      if (!G.TEST) {
        const q = performance.now();
        adapt(lastReal ? (q - lastReal) / 1000 : 1 / 60);
        lastReal = q;
      }
    },
    compile, adapt,
  };
  // ---- every shader before the first picture, in small bites, so the page stays alive -----------------------------------
  const tick = () => new Promise(res => { const c = new MessageChannel(); c.port1.onmessage = () => res(); c.port2.postMessage(0); });
  const parallel = r.extensions.has('KHR_parallel_shader_compile'), done = new WeakSet();
  async function compile() {
    const tell = p => { if (!G.booted) G.events.emit('boot:progress', { p: .4 + .55 * p, what: 'light' }); }, seen = new Map();
    listT = 0;
    alike();
    sort();
    if (!grass.count) grass.make(Q());
    grass.root.visible = true;
    G.scene.updateMatrixWorld(true);
    G.scene.traverse(o => {
      if (!o.material) return;
      for (const m of [].concat(o.material)) {
        const k = [m.customProgramCacheKey() === 'thing' ? 'thing' : m.uuid, m.side, m.transparent, m.vertexColors, !!o.isInstancedMesh, !!o.instanceColor, !!o.isSkinnedMesh, !!o.isBatchedMesh, o.receiveShadow].join();
        if (!seen.has(k)) seen.set(k, o);
      }
    });
    const jobs = [...seen.values()];
    for (let i = 0; i < jobs.length; i++) {
      const was = jobs[i].visible;
      jobs[i].visible = true;
      try { r.compile(jobs[i], G.camera, G.scene); } catch (x) { console.warn('compile', x); }
      jobs[i].visible = was;
      tell(.4 * i / jobs.length);
      await tick();
    }
    const t0 = performance.now();
    let left = r.info.programs.filter(p => !done.has(p));
    const all = left.length || 1;
    while (left.length && performance.now() - t0 < 15000) {
      if (parallel) { left = left.filter(p => !(p.isReady() && done.add(p))); await new Promise(res => setTimeout(res, 12)); }
      else { const p = left.pop(); gl.getProgramParameter(p.program, gl.LINK_STATUS); done.add(p); await tick(); }
      tell(.4 + .6 * (1 - left.length / all));
    }
    const was = [], w = W, h = H, k = scale;
    const woken = [];
    G.scene.traverse(o => { // hidden things and empty crowds too: their shaders, and those of their shadows, must be there before they are needed
      if (o.isMesh && !o.geometry?.attributes?.position?.count) return;      // somebody still sews it
      if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; was.push(o); }
      if (o.visible === false) { woken.push([o, 'visible', false]); o.visible = true; }
      if (o.isInstancedMesh && o.count === 0) { woken.push([o, 'count', 0]); o.count = 1; }
    });
    try { scale = .12; art.resize(w, h); art.render(); } catch (x) { console.warn('warm', x); }
    for (const [o, n, v] of woken) o[n] = v;
    scale = k;
    art.resize(w, h);
    for (const o of was) o.frustumCulled = true;
    lastReal = 0;
    measure();
  }
  // ---- resolution first, then the quality step, never against the player's own choice -------------------------------------
  const TIER = { high: 'medium', medium: 'low' }, P = { ema: 1 / 60, slow: 0, fast: 0, before: 0, settle: 0, useless: 0, hold: 0, floor: 0, roof: 1, climbed: 0, since: 0 };      // roof: a step up that had to be taken back is never tried again
  function stepTier() {
    const set = G.save.data.settings, to = TIER[Q()];
    P.floor = 0;
    if (!to || set.quality || G.params.get('q')) return false;
    set.qualityAuto = to;
    G.save.write();
    G.quality = to;
    scale = 1;
    stale = true;
    Object.assign(P, { ema: 1 / 60, slow: 0, before: 0, settle: 2, useless: 0, hold: 0, roof: 1, climbed: 0 });
    G.events.emit('quality:auto', { quality: to });
    return true;
  }
  function rescale(to) { scale = to; P.settle = 1; stale = true; }
  function adapt(dt) {
    if (dt > .6 || (document.hidden && !G.TEST)) return;
    dt = Math.min(dt, .12);
    P.ema += (dt - P.ema) * .08;
    P.since += dt;
    const locked = Math.abs(P.ema - 1 / 30) < .0012;
    if (P.ema > 1 / 45 && !locked && (scale <= .56 || P.hold > 0)) {
      if ((P.floor += dt) > 4 && stepTier()) return;
    } else P.floor = Math.max(0, P.floor - dt);
    if (P.hold > 0) { P.hold -= dt; return; }
    if (P.settle > 0) {
      if ((P.settle -= dt) > 0) return;
      if (P.before) {
        P.useless = P.ema > P.before * .93 ? P.useless + 1 : 0;
        P.before = 0;
        if (P.useless >= 2) { P.useless = 0; P.hold = 40; rescale(1); return; }
      }
    }
    if (P.ema > (Q() === 'high' ? 1 / 55 : 1 / 50)) { P.slow += dt; P.fast = 0; } else { P.slow = Math.max(0, P.slow - dt); P.fast = P.ema < 1 / 57 ? P.fast + dt : 0; }
    if (P.slow > 1 && scale > .56) { if (P.climbed && P.since < 25) P.roof = P.climbed; P.climbed = 0; P.before = P.ema; P.slow = 0; rescale(Math.max(.55, scale * (P.ema > 1 / 32 ? .72 : .85))); }
    else if (P.fast > 20 && scale < P.roof - .01) { P.fast = 0; P.climbed = scale; P.since = 0; rescale(Math.min(P.roof, scale * 1.12)); }      // up again, carefully
  }

  // ---- which quality? Not by name of the machine: it draws the real town three times and we look at the clock.
  function measure() {
    const set = G.save.data.settings;
    if (G.TEST || set.quality || G.params.get('q') || measured) return;
    measured = true;
    const px = new Uint8Array(4), clock = () => {
      const t = [];
      for (let i = 0, sum = 0; i < 4 && (i < 2 || sum < 160); i++) { const a = performance.now(); art.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a); sum += t[i]; }
      return Math.min(...t.slice(1));
    };
    scale = 1;
    let ms = clock(), n = 0;
    const log = [[Q(), Math.round(ms)]];
    while (ms > 15 && TIER[Q()] && n++ < 2) { G.quality = TIER[Q()]; art.resize(W, H); ms = clock(); log.push([Q(), Math.round(ms)]); }
    if (ms > 17) { scale = Math.max(.6, Math.min(.85, Math.sqrt(17 / ms))); art.resize(W, H); log.push([Q(), 'scale ' + scale.toFixed(2)]); }
    set.qualityAuto = Q();
    art.chosen = log;
    lastReal = 0;
    Object.assign(P, { ema: 1 / 60, slow: 0, fast: 0, before: 0, settle: 3, useless: 0, hold: 0, floor: 0 });
  }
  let measured = false;
  addEventListener('orientationchange', () => { for (const q of [80, 300, 800]) setTimeout(() => dispatchEvent(new Event('resize')), q); });
  G.canvas.addEventListener('webglcontextrestored', () => { listT = 0; hill.reset(); });
  G.events.on('sun', q => sun(q.v));
  return art;
}
