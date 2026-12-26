// MINE!, the look (Vera): a travel poster of 1962 that moves. Drawn straight to the screen, nothing afterwards.
import * as THREE from 'three';
import { U } from './light.js';
import { createSky } from './sky.js';
import { createMerge } from './merge.js';
import { createMarks } from './marks.js';
import { createRiviera } from './riviera.js';
import { createAir } from './air.js';
import { PLAYER as PAIR, ALT, TOWN, NAMED, KIND, HOURS, DAYS } from './palette.js';

const DEG = Math.PI / 180;

export default function create(G) {
  const r = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  const gl = r.getContext();
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NoToneMapping;
  r.info.autoReset = false;
  G.scene.fog = new THREE.Fog('#ffffff', 1, 1e5);     // only there to give every material its world position
  G.scene.background = null;
  G.camera.near = .3;
  G.camera.far = 3200;
  const Q = () => G.quality;
  const PLAYER = G.save.data.settings.colours === 'alt' ? ALT : PAIR;      // read once at the start; changing it means loading the page again
  [NAMED.p0, NAMED.p1] = PLAYER;
  U.uP0.value.set(PLAYER[0]);
  U.uP1.value.set(PLAYER[1]);
  const hours = PLAYER === ALT ? HOURS.map((h, i) => i ? { ...h, shade: i > 1 ? '#6f97dc' : '#7a92e2', deep: i > 1 ? '#2a56ae' : '#2a49b0' } : h) : HOURS;      // lilac would drown in violet evening shade

  // ---- materials ----------------------------------------------------------------------------------------------------
  const cache = new Map();
  function material(name, o = {}) {
    const key = name + JSON.stringify(o);
    let m = cache.get(key);
    if (m) return m;
    if (!NAMED[name] && !o.color) console.warn('art.material: unknown', name);
    const figure = name === 'figure', own = name === 'p0' || name === 'p1' || o.own;
    m = new THREE.MeshLambertMaterial({ color: o.color ?? NAMED[name] ?? '#ff00ff', vertexColors: o.vertexColors ?? figure, side: o.town ? o.side : THREE.DoubleSide });      // one side less to compile: every material of ours is drawn from both sides
    m.name = name;
    m.shadowSide = THREE.DoubleSide;
    const axis = o.axis === 'z' ? [0, 0, 1] : o.axis === 'y' ? [0, 1, 0] : [1, 0, 0];
    const u = {
      mKind: { value: o.kind ?? KIND[name] ?? 0 },
      mB: { value: new THREE.Color(NAMED[o.b] ?? o.b ?? NAMED.white) },
      mPar: { value: new THREE.Vector4(...axis, o.width ?? .55) },
      mOwn: { value: o.bright ?? (own ? 1 : 0) },
      mFlat: { value: o.flat ? 1 : 0 },
      mThin: { value: o.thin ? 1 : 0 },
      mGlow: { value: o.glow ? 1 : 0 },
    };
    if (name === 'awning' && o.a) m.color.set(NAMED[o.a] ?? o.a);
    m.userData.u = u;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      if (o.town) { // pattern and second colour come with the vertices, see merge.js
        s.vertexShader = s.vertexShader
          .replace('void main() {', 'attribute vec3 aB;\nattribute vec4 aPar;\nattribute float aKind;\nvarying vec3 vB;\nvarying vec4 vPar;\nvarying float vKind;\nvoid main() {\nvB = aB;\nvPar = aPar;\nvKind = aKind;');
        s.fragmentShader = s.fragmentShader
          .replace('void main() {', 'uniform float mOwn, mFlat;\nvarying vec3 vB;\nvarying vec4 vPar;\nvarying float vKind;\nvoid main() {')
          .replace('#include <color_fragment>', `#include <color_fragment>
int k = int(vKind + .5);
pWindow(k, vW);
if (k > 0) diffuseColor.rgb = pPattern(k, diffuseColor.rgb, vB, vW, normalize(transpose(mat3(viewMatrix)) * normalize(vNormal)), vPar);`);
        return;
      }
      s.fragmentShader = s.fragmentShader
        .replace('void main() {', 'uniform int mKind;\nuniform vec3 mB;\nuniform vec4 mPar;\nuniform float mOwn, mFlat, mThin, mGlow;\nvoid main() {')
        .replace('#include <color_fragment>', `#include <color_fragment>
sOwn = mOwn;
sFlat = mFlat;
sThin = mThin;
sGlow = mGlow;
pWindow(mKind, vW);
#ifdef USE_INSTANCING
if (mOwn < .5 && mFlat < .5 && mKind == 0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .72, .50), uHush);
#endif
if (mKind == 6) { diffuseColor.rgb = pSea(vW, normalize(cameraPosition - vW)); sFlat = 1.; }
else if (mKind > 0) diffuseColor.rgb = pPattern(mKind, diffuseColor.rgb, mB, vW, normalize(transpose(mat3(viewMatrix)) * normalize(vNormal)), mPar);`);
    };
    m.customProgramCacheKey = () => o.town ? 'postertown' : 'poster';
    cache.set(key, m);
    return m;
  }

  // ---- the sea ------------------------------------------------------------------------------------------------------
  const sky = createSky();
  G.scene.add(sky.mesh);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(3000, 64).rotateX(-Math.PI / 2), material('sea'));
  sea.receiveShadow = true;
  sea.name = 'sea';
  sea.visible = false;
  G.scene.add(sea);

  const merged = createMerge(G, material), marks = createMarks(G), riviera = createRiviera(G, material), air = createAir(G);
  G.scene.add(marks.mesh);

  // ---- three shadow pictures ------------------------------------------------------------------------------------------
  const near = new THREE.DirectionalLight('#fff', 1), town = new THREE.DirectionalLight('#fff', 1), duo = new THREE.DirectionalLight('#fff', 1);
  for (const l of [near, town, duo]) {
    l.castShadow = true;
    G.scene.add(l, l.target);
  }
  town.shadow.autoUpdate = false;
  const lists = { duo: [], town: [], rest: [] };
  let listT = 0;
  function sort() {
    if (listT-- > 0) return;
    listT = 24;
    lists.duo.length = lists.town.length = lists.rest.length = 0;
    const root = G.game?.level?.root;
    const walk = (o, where) => {
      if (o.userData.duo != null) where = 'duo';
      if (o.isMesh && !o.receiveShadow && o.material?.userData?.u) o.receiveShadow = true;      // again one variant less
      if (o.isMesh && o.castShadow && o.visible) lists[where].push(o);
      for (const c of o.children) walk(c, o === root ? 'town' : where);
    };
    for (const c of G.scene.children) walk(c, c === merged.root ? 'town' : 'rest');
  }
  G.scene.addEventListener('childadded', e => { // whoever joins later uses the shaders that are already there
    e.child.traverse(o => { if (o.isMesh && o.material?.userData?.u) o.receiveShadow = true; });
  });
  // plain painted dots, stars and balls of the others: made alike, so that they share one shader
  function alike() {
    G.scene.traverse(o => {
      if (!o.isInstancedMesh || o.material.type !== 'MeshBasicMaterial' || o.userData.alike) return;
      o.userData.alike = true;
      if (!o.instanceColor) o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(o.instanceMatrix.count * 3).fill(1), 3);
    });
  }
  const cast = (list, on) => { for (const o of list) o.castShadow = on; };
  const hook = (light, a, b, c) => {
    const um = light.shadow.updateMatrices;
    light.shadow.updateMatrices = function (l) {
      um.call(this, l);
      cast(lists.duo, a);
      cast(lists.town, b);
      cast(lists.rest, c);
    };
  };
  hook(near, false, true, true);
  hook(town, false, true, false);
  hook(duo, true, false, false);
  G.scene.onAfterRender = () => { cast(lists.duo, true); cast(lists.town, true); cast(lists.rest, true); };

  function size(light, px, half, depth) {
    const s = light.shadow, c = s.camera;
    if (s.mapSize.x !== px) {
      s.mapSize.set(px, px);
      s.map?.dispose();
      s.map = null;
    }
    if (c.right !== half || c.far !== depth) {
      c.left = c.bottom = -half;
      c.right = c.top = half;
      c.near = 1;
      c.far = depth;
      c.updateProjectionMatrix();
    }
    const texel = half * 2 / px;
    s.normalBias = texel * 1.1;
    s.bias = -.0004;
    s.radius = 1;
    return texel;
  }
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), t = new THREE.Vector3();
  function aim(light, x, y, z, texel, back) { // snapped to its own pixels, so edges do not crawl when the camera moves
    const L = U.uSun.value;
    X.crossVectors(UP, L).normalize();
    Y.crossVectors(L, X);
    t.set(x, y, z);
    const a = Math.round(t.dot(X) / texel) * texel, b = Math.round(t.dot(Y) / texel) * texel, c = t.dot(L);
    light.target.position.set(0, 0, 0).addScaledVector(X, a).addScaledVector(Y, b).addScaledVector(L, c);
    light.position.copy(light.target.position).addScaledVector(L, back);
    light.target.updateMatrixWorld();
    light.updateMatrixWorld();
  }

  // ---- never hidden: behind a wall the two are drawn as flat shapes in their own colour ------------------------------------
  // Order: town and people (0), the flat shape only where something is in front (1), then the body itself (2).
  const ghosts = new Map(), flat = {};
  const flatMat = (vc, own) => flat[vc + own] ??= new THREE.MeshBasicMaterial({ color: own, vertexColors: vc, fog: false, side: THREE.DoubleSide, depthFunc: THREE.GreaterDepth, depthWrite: false });
  function ghost() {
    for (const o of lists.duo) { // what the two are and wear never turns blue
      if (o.material.userData?.u && !o.material.userData.u.mOwn.value) {
        const was = o.material;
        o.material = material(was.name, { color: '#' + was.color.getHexString(), vertexColors: was.vertexColors, side: was.side, own: true });
      }
    }
    for (const o of lists.rest) { // Pip's washing: the sun shines through it
      if (!o.userData.sheet || !o.material.userData?.u || o.material.userData.u.mThin.value) continue;
      const was = o.material;
      o.material = material(was.name, { color: '#' + was.color.getHexString(), vertexColors: was.vertexColors, side: was.side, thin: true });
    }
    for (const o of lists.rest) { // OURS on the arm: bright in the shade like the two, but its shadow is blue
      if (!o.userData.ours || !o.material.userData?.u || o.material.userData.u.mOwn.value) continue;
      const was = o.material;
      o.material = material(was.name, { color: '#' + was.color.getHexString(), vertexColors: was.vertexColors, side: was.side, bright: .75 });
    }
    for (const o of lists.duo) {
      if (ghosts.has(o) || o.isInstancedMesh || o.isBatchedMesh || o.userData.noGhost) continue;      // a batch has no shape of its own: its raw geometry is the whole wardrobe in one heap
      const m = flatMat(!!o.material.vertexColors, o.material.vertexColors ? '#ffffff' : '#' + new THREE.Color(PLAYER[o.userData.duo === 1 ? 1 : 0]).getHexString());
      const g = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, m) : new THREE.Mesh(o.geometry, m);
      if (o.isSkinnedMesh) g.bind(o.skeleton, o.bindMatrix);
      g.name = 'ghost';
      g.frustumCulled = o.frustumCulled;
      g.renderOrder = 1;
      g.onBeforeRender = () => { };
      o.renderOrder = 2;
      o.add(g);
      ghosts.set(o, g);
    }
    for (const o of lists.rest) { // others who ask for it, mesh.userData.show = a colour: the Baron and the Baroness, in gold
      if (!o.userData.show || ghosts.has(o) || o.isInstancedMesh || o.isBatchedMesh) continue;
      const m = flatMat(true, o.userData.show), g = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, m) : new THREE.Mesh(o.geometry, m);
      if (o.isSkinnedMesh) g.bind(o.skeleton, o.bindMatrix);
      g.name = 'ghost';
      g.frustumCulled = false;
      g.renderOrder = 1;
      o.renderOrder = 2;
      o.add(g);
      ghosts.set(o, g);
    }
    for (const [o, g] of ghosts) {
      if (g.geometry !== o.geometry) g.geometry = o.geometry;
    }
  }

  // ---- the hour -------------------------------------------------------------------------------------------------------
  let day = {}, dayName = '', hour = -1, photo = 0, drawn = new THREE.Vector3();
  const A = new THREE.Color(), B = new THREE.Color();
  function sun(v) {
    v = Math.min(1, Math.max(0, v));
    if (Math.abs(v - hour) < 1e-5) return;
    hour = v;
    v = (day.from || 0) + v * (1 - (day.from || 0));
    let i = 0;
    while (i < hours.length - 2 && v > hours[i + 1].v) i++;
    const a = hours[i], b = hours[i + 1], k = (v - a.v) / (b.v - a.v);
    const pick = (h, name) => h.v < .7 && day[name] ? day[name] : h[name];      // a day has its own noon; sunset is the same for all
    const put = (to, name) => to.value.copy(A.set(pick(a, name))).lerp(B.set(pick(b, name)), k);
    put(U.uLit, 'lit'); put(U.uShade, 'shade'); put(U.uDeep, 'deep'); put(U.uSea, 'sea'); put(U.uGlint, 'sun');
    put(sky.u.uTop, 'top'); put(sky.u.uMid, 'mid'); put(sky.u.uLow, 'low'); put(sky.u.uDisc, 'sun');
    U.uSkyMid.value.copy(sky.u.uMid.value);
    U.uSkyLow.value.copy(sky.u.uLow.value);
    sky.u.uSet.value = v * v;
    // from high over the harbour, front right, down to the sea on the left
    const high = (58 - 33 * Math.pow(v, 1.35)) * DEG, round = (38 - 96 * v) * DEG;
    U.uSun.value.set(Math.sin(round) * Math.cos(high), Math.sin(high), Math.cos(round) * Math.cos(high)).normalize();
    const low = (58 - 51 * Math.pow(v, 1.35)) * DEG;      // the painted sun goes down a little further than the light
    U.uSky.value.set(Math.sin(round) * Math.cos(low), Math.sin(low), Math.cos(round) * Math.cos(low)).normalize();
    U.uPaper.value.set('#ffffff').lerp(A.set('#ffd9a8'), v * v);
    U.uCalm.value = photo ? .15 : .62 * v * v;
    if (photo > 0) pose();
  }
  // the photograph: the sun stays painted behind them, low, between the two; the light comes warm from the front, as on every poster
  const S = new THREE.Vector3(-.85, 0, .53).normalize(), front = new THREE.Vector3(), side = new THREE.Vector3(-S.z, 0, S.x);
  function pose() {
    front.copy(S).multiplyScalar(-.80).addScaledVector(side, -.52).setY(.62).normalize();
    U.uSun.value.lerp(front, photo).normalize();
    front.copy(S).setY(.135).normalize();
    U.uSky.value.lerp(front, photo).normalize();
    U.uLit.value.lerp(A.set('#fff0c8'), photo);
    U.uShade.value.lerp(A.set('#a99ae8'), photo);
    sky.u.uPhoto.value = photo;
  }
  function photograph(on) {
    photo = on ? 1 : 0;
    sky.u.uPhoto.value = photo;
    U.uDuoUp.value = photo;
    const v = on ? 1 : G.game?.sun ?? 0;
    hour = -1;
    sun(v);
  }
  G.events.on('photograph', e => { if (e.step === 'begin') photograph(true); });
  G.events.on('state', e => { if (e.from === 'photograph') photograph(false); });
  sun(0);

  // ---- a frame ----------------------------------------------------------------------------------------------------------
  let W = 1, H = 1, scale = 1, stale = false, info = { calls: 0, triangles: 0 }, lastReal = 0, townT = 0;
  function light() {
    const cam = G.camera, D = G.duo, mid = D?.mid || t.set(0, 0, 0), q = Q(), level = G.game?.level;
    const away = cam.position.distanceTo(mid), half = Math.min(80, Math.max(24, Math.ceil(away * 1.05 / 8) * 8));
    U.uHush.value = Math.max(.46 * Math.min(1, Math.max(0, (away - 15) / 10)), G.game?.levelId === 'town' ? .55 * Math.min(1, Math.max(0, (mid.z - 26) / 4)) : 0);      // out on the water the quay grows quiet
    cam.getWorldDirection(t);
    const fx = mid.x + t.x * half * .25, fz = mid.z + t.z * half * .25;
    aim(near, fx, mid.y, fz, size(near, { low: 1024, medium: 2048, high: 2048 }[q], half, 420), 240);
    if (D?.a) {
      U.uAt0.value.copy(D.a.pos).y += .9;
      U.uAt1.value.copy(D.b.pos).y += 1.1;
      const span = Math.min(40, Math.max(12, Math.ceil(D.a.pos.distanceTo(D.b.pos) * .75 / 4) * 4 + 6));
      aim(duo, mid.x, mid.y, mid.z, size(duo, { low: 512, medium: 1024, high: 1024 }[q], span, 300), 120);
    }
    const bound = Math.min(260, (level?.bounds && +level.bounds || 90) * 1.15), c = level?.center;
    aim(town, c?.x ?? 0, c?.y ?? 10, c?.z ?? 0, size(town, { low: 1024, medium: 2048, high: 2048 }[q], bound, 900), 450);
    if (drawn.distanceToSquared(U.uSun.value) > 6e-6 || townT-- <= 0) {
      drawn.copy(U.uSun.value);
      townT = 240;
      town.shadow.needsUpdate = true;
    }
  }
  // is there a puddle here? The same sum as pPuddle in light.js, in the same single precision
  const f32 = Math.fround, fr = x => f32(x - Math.floor(x));
  function hash(x, y) { let a = fr(f32(x * f32(123.34))), b = fr(f32(y * f32(345.45))); const d = f32(f32(a * f32(a + f32(34.345))) + f32(b * f32(b + f32(34.345)))); a = f32(a + d); b = f32(b + d); return fr(f32(a * b)); }
  function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; }
  function puddle(x, z) { return !!day.wet && noise(x * .17 + 3.7, z * .17 + 3.7) * .72 + noise(x * .61 + 9.1, z * .61 + 9.1) * .28 > .635; }
  // one wind for everybody: G.day.wind if somebody writes it, else mine on the day of the mistral
  const blow = new THREE.Vector3();
  function breeze() {
    const w = G.day?.wind;
    if (w?.isVector3 && w.lengthSq() > .01) blow.copy(w);
    else if (dayName === 'wind') { const t = G.time.t; blow.set(9, 0, -2).multiplyScalar(.72 + .28 * Math.sin(t * .7) * Math.sin(t * .31 + 1)); }
    else blow.set(0, 0, 0);
    const n = Math.hypot(blow.x, blow.z);
    if (n > .01) U.uWind.value.set(blow.x / n, blow.z / n, Math.min(1, n / 9), Math.min(1, n / 12));
    else U.uWind.value.z = U.uWind.value.w = 0;
  }
  const art = {
    PLAYER, TOWN, NAMED, U, material, sun, adapt,
    has: n => !!NAMED[n],
    prop() { return new THREE.Group(); },
    puddle,
    get hour() { return hour; }, get day() { return dayName; }, wind: blow, get info() { return info; }, get scale() { return scale; },
    levelStart(level) {
      sea.visible = level.sea !== false;
      sea.position.y = (level.sea ?? 0) - .02;
      listT = townT = 0;
      dayName = level.day || G.params.get('day') || '';
      day = DAYS[dayName] || {};
      hour = -1;
      U.uCaps.value = day.caps || 0;
      U.uWet.value = day.wet || 0;
      U.uDim.value = day.dim || 0;
      sky.u.uTorn.value = day.torn || 0;
      sky.u.uRainbow.value = day.rainbow || 0;
      air.levelStart(dayName);
      U.uCarpet.value.forEach((v, i, all) => { const P = level.slide; if (P?.length) { const q = P[Math.round(i / (all.length - 1) * (P.length - 1))]; v.set(q.x, q.z); } });
      merged.build(level);
      alike();
      riviera.levelStart(level, dayName);
      sun(G.game?.sun ?? 0);
    },
    frame(dt = 0) {
      U.uTime.value = G.time.t;
      breeze(dt);
      riviera.frame(G.time.t, blow);
      air.frame(dt, blow);
      if (G.game && !photo && G.game.sun !== hour) sun(G.game.sun);
    },
    resize(w, h) {
      W = w; H = h;
      // a budget of pixels, not a fixed ratio: a phone may be sharp, a big screen is never below its own pixels
      const q = Q(), budget = { low: .72e6, medium: 1.5e6, high: 4.2e6 }[q], cap = { low: 1.5, medium: 2, high: 2 }[q];
      const ratio = Math.min(devicePixelRatio || 1, cap, Math.max(1, Math.sqrt(budget / Math.max(1, w * h))));
      r.setPixelRatio(ratio * scale);
      r.setSize(w, h, false);
    },
    setQuality(q) {
      G.quality = q;
      scale = 1;
      Object.assign(P, { ema: 1 / 60, slow: 0, fast: 0, before: 0, settle: 1, useless: 0, hold: 0, floor: 0, roof: 1, climbed: 0 });
      art.resize(W, H);
    },
    render() {
      const cam = G.camera;
      if (innerWidth !== W || innerHeight !== H) { if (innerWidth > 0 && innerHeight > 0) dispatchEvent(new Event('resize')); }      // turned, or a bar slid away, and nobody told us
      if (stale) { stale = false; art.resize(W, H); }
      if (cam.far < 3200) { cam.far = 3200; cam.updateProjectionMatrix(); }
      cam.updateMatrixWorld();
      sky.mesh.position.copy(cam.position);
      sort();
      ghost();
      marks.frame();
      light();
      r.info.reset();
      r.render(G.scene, cam);
      info = { calls: r.info.render.calls, triangles: r.info.render.triangles };
      if (!G.TEST) {
        const k = performance.now();
        adapt(lastReal ? (k - lastReal) / 1000 : 1 / 60);
        lastReal = k;
      }
    },
    compile,
  };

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
    if (P.ema > 1 / 50) { P.slow += dt; P.fast = 0; } else { P.slow = Math.max(0, P.slow - dt); P.fast = P.ema < 1 / 57 ? P.fast + dt : 0; }
    if (P.slow > 1 && scale > .56) { if (P.climbed && P.since < 25) P.roof = P.climbed; P.climbed = 0; P.before = P.ema; P.slow = 0; rescale(Math.max(.55, scale * (P.ema > 1 / 32 ? .72 : .85))); }
    else if (P.fast > 20 && scale < P.roof - .01) { P.fast = 0; P.climbed = scale; P.since = 0; rescale(Math.min(P.roof, scale * 1.12)); }      // up again, carefully
  }

  // ---- every shader before the first picture, in small bites, so the page stays alive ---------------------------------------
  const tick = () => new Promise(res => { const c = new MessageChannel(); c.port1.onmessage = () => res(); c.port2.postMessage(0); });
  const parallel = r.extensions.has('KHR_parallel_shader_compile'), done = new WeakSet();
  async function compile() {
    const tell = p => { if (!G.booted) G.events.emit('boot:progress', { p: .4 + .55 * p, what: 'colours' }); };
    const seen = new Map();
    listT = 0;
    sort();
    ghost();
    alike();
    G.scene.updateMatrixWorld(true);
    G.scene.traverse(o => {
      if (!o.material || (o.parent === air.root && !o.visible)) return;      // the air of another day is not needed today
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        const k = [m.customProgramCacheKey() === 'poster' ? 'poster' : m.uuid, m.side, m.transparent, m.vertexColors, !!o.isInstancedMesh, !!o.instanceColor, !!o.isSkinnedMesh, !!o.isBatchedMesh, !!o._colorsTexture, o.receiveShadow].join();
        if (!seen.has(k)) seen.set(k, o);
      }
    });
    const jobs = [...seen.values()];
    for (let i = 0; i < jobs.length; i++) {
      const was = jobs[i].visible;
      jobs[i].visible = true;
      try { r.compile(jobs[i], G.camera, G.scene); } catch (e) { console.warn('compile', e); }
      jobs[i].visible = was;
      tell(.4 * i / jobs.length);
      await tick();
    }
    const t0 = performance.now();
    let left = r.info.programs.filter(p => !done.has(p));
    const all = left.length || 1;
    while (left.length && performance.now() - t0 < 15000) {
      if (parallel) {
        left = left.filter(p => !(p.isReady() && done.add(p)));
        await new Promise(res => setTimeout(res, 12));
      } else {
        const p = left.pop();
        gl.getProgramParameter(p.program, gl.LINK_STATUS);
        done.add(p);
        await tick();
      }
      tell(.4 + .6 * (1 - left.length / all));
    }
    try { G.chars?.contessa?.(120); } catch { }      // her clapping on the postcard has a scene of its own; better now than at the first wish
    // one picture with nothing left out, small, so that the shadow shaders and every buffer are there too
    const was = [];
    G.scene.traverse(o => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; was.push(o); } });
    const w = W, h = H, k = scale;
    try { scale = .12; art.resize(w, h); townT = 0; art.render(); } catch (e) { console.warn('warm', e); }
    scale = k;
    art.resize(w, h);
    for (const o of was) o.frustumCulled = true;
    lastReal = 0;
    measure();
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
  // some phones tell the new size only a while after the turn
  addEventListener('orientationchange', () => { for (const t of [80, 300, 800]) setTimeout(() => dispatchEvent(new Event('resize')), t); });
  // a phone that was put away may come back without its pictures
  G.canvas.addEventListener('webglcontextrestored', () => { listT = townT = 0; town.shadow.needsUpdate = true; });
  G.events.on('sun', e => sun(e.v));
  return art;
}
