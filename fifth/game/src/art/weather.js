// Weather one can touch: clouds with a body that lift you, rain, lightning, and what the storm does to the light. (Vera)
import * as THREE from 'three';

export function createWeather(G, U, no) {
  const root = new THREE.Group();
  root.name = 'weather';
  G.scene.add(root);
  // ---- a cloud: a flat dark floor and heaped white heads, one shape, turned and stretched for each
  const parts = [], rnd = k => { const x = Math.sin(k * 91.17) * 4375.85; return x - Math.floor(x); };
  for (let i = 0; i < 15; i++) {
    const a = rnd(i) * 6.283, d = Math.sqrt(rnd(i + 40)) * .78, r = .20 + .22 * rnd(i + 80) * (1.2 - d), g = new THREE.IcosahedronGeometry(r, G.quality === 'low' ? 1 : 2);
    g.translate(Math.cos(a) * d, r * .45 + (1 - d) * .22 * rnd(i + 120), Math.sin(a) * d);
    parts.push(g);
  }
  const P = [], N = [];
  for (const g of parts) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), Math.max(p.getY(i), 0), p.getZ(i)); N.push(n.getX(i), p.getY(i) <= 0 ? -1 : n.getY(i), n.getZ(i)); } }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide });
  mat.name = 'cumulus';
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vL;\nvoid main() {\nvL = position;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vL;\nvoid main() {').replace('#include <normal_fragment_maps>', `
vec4 k1 = texture2D(uNoise, vW.xz / 210. + vW.y / 170.), k2 = texture2D(uNoise, (vW.xy + vW.zz * .7) / 61.);
vec3 vv = normalize(cameraPosition - vW), nn = normalize(transpose(mat3(viewMatrix)) * normal);
if (abs(dot(nn, vv)) < .30 + (k2.r - .5) * .55) discard;      // frayed, not cut
nn = normalize(nn + (vec3(k1.r, k2.g, k1.a) - .5) * 1.1);
diffuseColor.rgb = mix(vec3(.30, .33, .38), vec3(1.), smoothstep(.02, .30, vL.y + (k1.r - .5) * .16));
gThin = .55;
normal = normalize(mat3(viewMatrix) * nn);`);
  };
  mat.customProgramCacheKey = () => 'cumulus';
  const MAX = 10, clouds = new THREE.InstancedMesh(geo, mat, MAX), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), T = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  clouds.frustumCulled = false;
  clouds.count = 0;
  clouds.name = 'cumulus';
  // ---- rain: strokes in a box round the lens, falling and swept back by our own speed
  const R = 420, rg = new THREE.InstancedBufferGeometry(), seed = new Float32Array(R * 3).map((_, i) => rnd(i + 300)), ru = { ...U, uFall: { value: new THREE.Vector3() }, uSpeed: { value: new THREE.Vector3() } };
  rg.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 0, 1, 0], 3));
  rg.setAttribute('aS', new THREE.InstancedBufferAttribute(seed, 3));
  rg.instanceCount = R;
  const rain = new THREE.Mesh(rg, new THREE.ShaderMaterial({
    fog: false, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: ru,
    vertexShader: `attribute vec3 aS;
uniform vec3 uFall, uSpeed;
varying float k;
void main() {
  vec3 box = vec3(34., 22., 34.), p = cameraPosition + (fract(aS + (uFall - cameraPosition) / box) - .5) * box;
  vec3 d = vec3(0., -26., 0.) - uSpeed, e = p + d * .030 * position.y;
  vec4 a = viewMatrix * vec4(p, 1.), b = viewMatrix * vec4(e, 1.);
  vec2 s = normalize(b.xy / max(.1, -b.z) - a.xy / max(.1, -a.z) + 1e-5);
  vec4 q = mix(a, b, position.y);
  q.xy += vec2(-s.y, s.x) * position.x * .012;
  k = smoothstep(1.5, 5., -a.z) * (1. - smoothstep(12., 17., -a.z));
  gl_Position = projectionMatrix * q;
}`,
    fragmentShader: `varying float k;
uniform vec4 uStorm;
uniform vec3 uSkyLow;
void main() {
  gl_FragColor = vec4(uSkyLow * .8 + .25 + uStorm.w, k * .34 * uStorm.z);
  #include <colorspace_fragment>
}`,
  }));
  rain.frustumCulled = false;
  rain.visible = false;
  rain.renderOrder = 20;
  // ---- lightning: a torn white line from the cloud to the ground, a tenth of a second
  const L = 26, bp = new Float32Array(L * 2 * 3), bi = [];
  for (let i = 0; i < L - 1; i++) { const a = i * 2; bi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  bg.setIndex(bi);
  const bolt = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: '#f4f6ff', fog: false, side: THREE.DoubleSide }));
  bolt.frustumCulled = false;
  bolt.visible = false;
  let left = 0;
  G.events.on('strike', e => {
    const p = e.pos || T.set(0, 0, G.flight.pos.z + 900), top = U.uCloudY.value - 200, c = G.camera.position, wx = -(p.z - c.z), wz = p.x - c.x, l = Math.hypot(wx, wz) || 1, wide = Math.max(1.5, l * .0022);
    let x = p.x + (Math.random() - .5) * 500, z = p.z + (Math.random() - .5) * 200;
    const y0 = G.land.height(p.x, p.z);
    for (let i = 0; i < L; i++) {
      const k = i / (L - 1), y = top + (y0 - top) * k;
      x += (Math.random() - .5) * 90 + (p.x - x) * k * .4;
      z += (p.z - z) * k * .4;
      const w = wide * (1 - k * .6);
      bp.set([x - wx / l * w, y, z - wz / l * w, x + wx / l * w, y, z + wz / l * w], i * 6);
    }
    bg.attributes.position.needsUpdate = true;
    left = .16;
  });
  root.add(clouds, rain, bolt);
  const base = { sun: new THREE.Color(), up: new THREE.Color(), low: new THREE.Color(), air: new THREE.Color(), airS: new THREE.Color() }, COLD = new THREE.Color();
  let dark = 0;
  return {
    root,
    tint() { base.sun.copy(U.uSunC.value); base.up.copy(U.uSkyUp.value); base.low.copy(U.uSkyLow.value); base.air.copy(U.uAirC.value); base.airS.copy(U.uAirS.value); this.apply(); },
    apply() { // under the storm: no sun, a cold green-grey light from the side where the sky is still open
      const k = dark, f = no.storm ? 0 : G.air?.storm?.flash || 0, l = base.up.r * .3 + base.up.g * .5 + base.up.b * .2;
      U.uSunC.value.copy(base.sun).multiplyScalar(1 - k * .90);
      const sx = U.uSun.value.x, sz = U.uSun.value.z, h = Math.hypot(sx, sz) || 1, ox = sx / h * .95, oz = Math.min(0, sz / h) - 1, q = Math.hypot(ox, oz);      // ahead, on the side of the sun, so that one flies towards the light
      U.uOpen.value.x = ox / q; U.uOpen.value.y = oz / q; U.uOpen.value.z = .35 + .9 * l;
      U.uSkyUp.value.copy(base.up).lerp(COLD.setRGB(.62, .90, 1.25).multiplyScalar(l * 1.45), k).addScalar(f * .9);
      U.uSkyLow.value.copy(base.low).lerp(COLD.setRGB(.50, .66, .82).multiplyScalar(l * 1.45), k).addScalar(f * .7);
      U.uAirC.value.copy(base.air).lerp(COLD.setRGB(.17, .22, .24).multiplyScalar(l), k).addScalar(f * .35);
      U.uAirS.value.copy(base.airS).lerp(COLD, k).addScalar(f * .35);
    },
    move(dt) {
      const st = no.storm ? null : G.air?.storm, on = st?.on;
      // the lid lies over the whole third country, before the storm itself has caught up with you: slate and a strip of gold from the first metre
      const s = -(G.flight?.pos?.z ?? 0), sm = (a, b) => { const q = Math.min(1, Math.max(0, (s - a) / (b - a))); return q * q * (3 - 2 * q); }, lid = no.storm ? 0 : .88 * sm(20050, 20650) * (1 - sm(27350, 27900));
      const gloom = Math.max(lid, on ? st.dark : 0);
      U.uStorm.value.set(on ? st.z : 1e6, gloom, on ? st.rain : 0, on ? st.flash : 0);
      dark = gloom;
      this.apply();
      rain.visible = !!on && st.rain > .02;
      if (rain.visible) { ru.uFall.value.y -= dt * 26; ru.uSpeed.value.copy(G.flight.vel); }
      bolt.visible = (left -= dt) > 0 && Math.sin(left * 90) > -.4;
      let n = 0;
      if (!no.puffs) for (const e of G.air?.list || []) {
        if (e.kind !== 'cloud' || n >= MAX) continue;
        const r = (e.r || 90) * 1.7, k = (.35 + .65 * (e.born ?? 1)) * (1 - .55 * (e.spent || 0));
        M.compose(T.set(e.pos.x, e.pos.y + (e.top || 300), e.pos.z), Q.setFromAxisAngle(UP, (e.id || n) * 2.4), S.set(r * k, r * .95 * k, r * k));
        clouds.setMatrixAt(n++, M);
      }
      clouds.count = n;
      clouds.visible = n > 0;
      if (n) clouds.instanceMatrix.needsUpdate = true;
    },
  };
}
