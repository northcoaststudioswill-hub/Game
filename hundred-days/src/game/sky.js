/**
 * Sun, moon, sky and the light they throw, all read from the table in look.js by the clock hour.
 *
 *   dome     two moving cloud layers, a sun with a glow, a cratered moon with a phase, round
 *            twinkling stars, sunset colour around the sun; the horizon is exactly the haze colour,
 *            so distant streets melt into the sky
 *   key      one directional light, sun by day and moon by night (it swaps while it is at zero), with
 *            two shadow cascades fitted to the view, so shadows are fine underfoot and reach the end of a street
 *   ambient  a reflection map taken from this very sky and a stand-in for the ring of houses, refreshed
 *            a slice per frame every few seconds, so brass and porcelain carry the hour's colours
 *   lamps    a fixed handful of point lights carried by the nearest working lamps. Each fades to nothing
 *            before it changes owner, so nothing pops; a dead lamp never gets one
 */
import * as THREE from 'three';
import { SunLight } from 'three/examples/jsm/lights/SunLight.js';
import { SHADOW_LAYER, BODY_SHADOW } from './world.js';
import { STILL } from './still/glsl.js';
import { LOOK, SHARED, HAZE, lookAt, setRGB, set4 } from './look.js';

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const OVERCAST = new THREE.Color('#8b98a8'), RAINSHADE = new THREE.Color('#5d6878'), WHITE = new THREE.Color(1, 1, 1);
const dir = new THREE.Vector3(), moon = new THREE.Vector3(), sunV = new THREE.Vector3(), col = new THREE.Color(), col2 = new THREE.Color();

/** Tiling cloud noise: R billowy, G fine, B streaky. */
function cloudTexture(n = 256) {
  const layer = (seed, oct, base, sx = 1) => {
    const out = new Float32Array(n * n);
    const hash = (x, y, o) => { let h = Math.imul(x * 374761393 + y * 668265263 + (seed + o * 101) * 1274126177, 1103515245); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
    let amp = 1, sum = 0;
    for (let o = 0; o < oct; o++, amp *= 0.52) {
      const fy = base << o, fx = Math.max(1, fy / sx | 0); sum += amp;
      for (let y = 0; y < n; y++) {
        const v = (y / n) * fy, y0 = Math.floor(v), ty = v - y0, wy = ty * ty * (3 - 2 * ty), y1 = (y0 + 1) % fy;
        for (let x = 0; x < n; x++) {
          const u = (x / n) * fx, x0 = Math.floor(u), tx = u - x0, wx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % fx;
          const a = hash(x0, y0, o), b = hash(x1, y0, o), c = hash(x0, y1, o), d = hash(x1, y1, o);
          out[y * n + x] += amp * (a + (b - a) * wx + (c - a) * wy + (a - b - c + d) * wx * wy);
        }
      }
    }
    for (let i = 0; i < out.length; i++) out[i] /= sum;
    return out;
  };
  const r = layer(3, 6, 4), g = layer(17, 5, 11), b = layer(29, 5, 6, 3), data = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) { data[i * 4] = r[i] * 255; data[i * 4 + 1] = g[i] * 255; data[i * 4 + 2] = b[i] * 255; data[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(data, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

const SKY_FRAG = /* glsl */`
uniform vec3 zenith, sunDir, moonDir, sunCol, cloudLit, cloudDim; uniform vec4 uSky; // stars, clouds, time, env
uniform float moonPhase, skyGain; uniform sampler2D cloudMap;
varying vec3 vD;
${HAZE}${STILL}
float hash3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 stars(vec3 d, float n, float keep) {
  vec3 q = d * n, c = floor(q);
  float r = hash3(c); if (r > keep) return vec3(0.0);
  vec3 o = c + 0.3 + 0.4 * vec3(hash3(c + 11.0), hash3(c + 23.0), hash3(c + 37.0));
  float l = length(normalize(o) - d) * n;
  float big = hash3(c + 51.0), size = 0.045 + 0.075 * big * big;
  float tw = 0.72 + 0.28 * sin(uSky.z * (1.2 + 3.0 * r / keep) + big * 40.0);
  vec3 tint = mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.86, 0.68), hash3(c + 71.0));
  return tint * (smoothstep(size, size * 0.15, l) * (0.35 + 1.6 * big * big * big) * tw);
}
float cloudAt(vec2 uv) { vec4 a = texture2D(cloudMap, uv), b = texture2D(cloudMap, uv * 2.7 + 0.31); return a.r * 0.68 + b.g * 0.32; }
void main() {
  vec3 d = normalize(vD);
  float y = max(d.y, 0.0), sd = max(dot(d, sunDir), 0.0);
  vec3 low = hazeColor(d);
  vec3 c = skyBehind(d);
  float veil = 0.0;
  if (d.y > 0.0) {
    vec2 p = d.xz / (d.y + 0.16);
    float t = uSky.z, edge = smoothstep(0.02, 0.2, d.y);
    // high streaks
    float s = texture2D(cloudMap, p * vec2(0.055, 0.16) + t * vec2(0.0011, 0.0004)).b;
    s = smoothstep(0.52 - uSky.y * 0.2, 0.86, s) * 0.55 * edge;
    c = mix(c, mix(cloudDim, cloudLit, 0.75), s);
    // low heaps, shaded by looking a step toward the sun
    vec2 u = p * 0.075 + t * vec2(0.0028, 0.0012);
    float n = cloudAt(u), cut = mix(0.66, 0.3, uSky.y);
    float dens = smoothstep(cut, cut + 0.16, n);
    float toward = cloudAt(u + normalize(sunDir.xz + 1e-4) * 0.012 * (1.2 - sunDir.y));
    float lit = clamp(0.62 + (n - toward) * 5.5 - (n - cut) * 0.9, 0.0, 1.0);
    vec3 cc = mix(cloudDim, cloudLit, lit) * (1.0 + 0.6 * pow(sd, 8.0) * (1.0 - dens * 0.6));
    veil = dens * edge;
    c = mix(c, mix(cc, low, exp(-y * 7.0)), veil * 0.94);
    veil = max(veil, s * 0.6);
  }
  if (uSky.w < 0.5) {
    if (uSky.x > 0.01 && d.y > 0.0) {
      vec3 st = stars(d, 46.0, 0.13) + stars(d.zxy, 71.0, 0.2) * 0.55;
      float band = texture2D(cloudMap, d.xz * 0.6 + d.y * 0.35).r;
      st += vec3(0.30, 0.36, 0.55) * 0.16 * smoothstep(0.42, 0.75, band) * exp(-pow(dot(d, vec3(0.55, 0.35, -0.76)) * 3.4, 2.0));
      c += st * uSky.x * smoothstep(0.02, 0.3, d.y) * (1.0 - veil);
    }
    float md = dot(d, moonDir);
    if (md > 0.99 && moonDir.y > -0.1) {
      vec3 mx = normalize(cross(vec3(0, 1, 0), moonDir)), my = cross(moonDir, mx);
      vec2 q = vec2(dot(d, mx), dot(d, my)) / 0.034; float r2 = dot(q, q);
      if (r2 < 1.1) {
        vec3 mn = vec3(q, sqrt(max(0.0, 1.0 - r2)));
        float sea = texture2D(cloudMap, q * 0.11 + 0.4).r;
        float face = smoothstep(-0.12, 0.25, dot(mn, vec3(sin(moonPhase), 0.12, cos(moonPhase))));
        float disc = smoothstep(1.06, 0.92, r2) * uSky.x * (1.0 - veil * 0.7);
        c = mix(c, vec3(1.0, 0.95, 0.84) * (0.55 + 0.75 * smoothstep(0.3, 0.62, sea)) * (0.05 + 0.95 * face) * 1.1, disc);
      }
    }
    c += vec3(0.55, 0.66, 1.0) * 0.14 * pow(max(md, 0.0), 90.0) * uSky.x * (1.0 - veil * 0.5);
    float disc = smoothstep(0.99925, 0.99965, sd) * step(-0.04, sunDir.y);
    c += sunCol * disc * 9.0 * (1.0 - veil * 0.75);
  }
  c = stillSky(c, d); // unpainted, over what the Stillness has
  c *= 1.0 + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) * 0.02; // hides the steps of the smaller float format
  c += sunCol * (pow(sd, 220.0) * 0.6 + pow(sd, 24.0) * 0.08) * (1.0 - veil * 0.7) * smoothstep(-0.08, 0.02, sunDir.y);
  if (d.y < 0.0) c = stillSky(low, d) * mix(1.0, 0.72, smoothstep(0.0, 0.5, -d.y));
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/**
 * The cheap shadow map of Low quality: laid over the ground instead of fitted to the view, a fine square round the
 * player and a coarse one over the district. It holds still when the camera turns, so it is redrawn about twice a
 * second instead of sixty times. Only the city casts into it; people get a soft streak each (ambience.js).
 */
const FINE = 20, WIDE = 46, _q = new THREE.Matrix4(), _o = new THREE.Vector3(), _d = new THREE.Vector3(), _c = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function layShadow(shadow, light, at) {
  _d.setFromMatrixPosition(light.matrixWorld).negate().normalize(); _q.lookAt(_o, _d, UP);
  shadow._viewports[0].set(0.004, 0.004, 0.992, 0.992); shadow._viewports[1].set(1.004, 0.004, 0.992, 0.992);
  [[FINE, at.x, at.z], [WIDE, 0, 0]].forEach(([r, x, z], i) => {
    const cam = shadow._cameras[i]; cam.quaternion.setFromRotationMatrix(_q); cam.position.set(x, 0, z).addScaledVector(_d, -70);
    cam.left = cam.bottom = -r; cam.right = cam.top = r; cam.near = 1; cam.far = 140; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    shadow._updateMatrix(cam, shadow._matrices[i], shadow._frustums[i], shadow._viewports[i]);
  });
}

export class Sky {
  constructor(renderer, scene, { shadowSize = 2048 } = {}) {
    this.scene = scene; this.renderer = renderer;
    this.uniforms = {
      zenith: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, moonDir: { value: new THREE.Vector3(0, -1, 0) }, sunCol: { value: new THREE.Color() },
      cloudLit: { value: new THREE.Color() }, cloudDim: { value: new THREE.Color() }, uSky: { value: new THREE.Vector4() },
      moonPhase: { value: 0 }, skyGain: { value: 1 }, cloudMap: { value: cloudTexture() }, ...SHARED,
    };
    const skyMat = (extra = {}) => new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...this.uniforms, ...extra },
      vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: SKY_FRAG,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMat());
    dome.frustumCulled = false; dome.renderOrder = 5; // after everything solid: only the open sky is shaded
    dome.name = 'sky'; scene.add(dome);
    this.dome = dome;
    this.hemi = new THREE.HemisphereLight();
    this.sun = new SunLight();
    this.sun.castShadow = true;
    const sh = this.sun.shadow;
    sh.mapSize.set(shadowSize, shadowSize); sh.camera.near = 1; sh.camera.far = 62;
    sh.camera.layers.enable(SHADOW_LAYER); // merged shadow-only copies live there
    sh.bias = -0.0004; sh.normalBias = 0.035; sh.radius = 2.2;
    const fit = sh.updateMatrices; sh.updateMatrices = (light, cam) => (this.still ? layShadow(sh, light, this._laid) : fit.call(sh, light, cam));
    this._laid = new THREE.Vector3(0, 0, 1e4); this._seen = new THREE.Vector4(); this.still = false;
    scene.add(this.hemi, this.sun);
    scene.fog = new THREE.Fog('#fff', 30, 110); // switches the shared haze on; its own numbers are unused
    this.night = 0; this.lampOn = 0;
    this.sunDir = new THREE.Vector3();
    this.lampLights = []; this.near = [];
    this._setLamps(4);
    this._envScene(skyMat);
    renderer.domElement.addEventListener?.('webglcontextrestored', () => { this.env = null; this._envHour = undefined; });
  }

  /** Quality: how many lamps are real lights, and whether the Heartwell casts shadows. */
  setQuality({ lamps = 4, heartShadows = false, shadow = 2048, still = false, turns = false }) {
    this._setLamps(lamps);
    this.heartShadows = heartShadows; this.still = still; this.turns = turns; this._laid.z = 1e4; this._laidHour = undefined;
    const sh = this.sun.shadow; sh.normalBias = still ? 0.09 : 0.035; sh.radius = still ? 0.5 : 2.2; sh.intensity = 1;
    if (still) sh.camera.layers.disable(BODY_SHADOW); else sh.camera.layers.enable(BODY_SHADOW);
    if (shadow && sh.mapSize.x !== shadow) { sh.mapSize.set(shadow, shadow); sh.map?.dispose(); sh.map = null; }
  }
  _setLamps(n) {
    while (this.lampLights.length > n) { const l = this.lampLights.pop(); this.scene.remove(l); l.dispose(); }
    while (this.lampLights.length < n) {
      const l = new THREE.PointLight(LOOK.lamp.color, 0, LOOK.lamp.reach, LOOK.lamp.decay); l.position.set(0, -50, 0);
      this.scene.add(l); this.lampLights.push(l);
    }
  }

  /* ------------------------------------------------------------ reflection map */

  _envScene(skyMat) {
    const s = this.envScene = new THREE.Scene();
    this.envSky = new THREE.Vector4();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 12), skyMat({ uSky: { value: this.envSky } }));
    const B = (o = {}) => new THREE.MeshBasicMaterial({ fog: false, toneMapped: false, ...o });
    this.envGround = new THREE.Mesh(new THREE.CircleGeometry(80, 24).rotateX(-Math.PI / 2), B()); this.envGround.position.y = -1.5;
    // the ring of houses with its uneven roofline, seen from the plaza
    const w = new THREE.CylinderGeometry(19, 19, 1, 48, 1, true); w.translate(0, 0.5, 0);
    const p = w.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.5) p.setY(i, 6.5 + 2.6 * Math.abs(Math.sin(i * 12.9898) * 43758.5 % 1)); else p.setY(i, -1.5);
    w.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3));
    this.envWall = new THREE.Mesh(w, B({ vertexColors: true, side: THREE.BackSide }));
    this.envLamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 8, 6), B(), 10);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.2, r = i % 2 ? 9 : 14; this.envLamps.setMatrixAt(i, m.makeTranslation(Math.cos(a) * r, 2.3, Math.sin(a) * r)); }
    s.add(dome, this.envGround, this.envWall, this.envLamps);
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.env = null; this._envStep = -1;
  }

  /** Paint the stand-in city for the current light, then take the picture. */
  _envPaint() {
    const k = lookAt(this._hour), sun = this.sun, L = this.sunDir, amb = col2.copy(k.zenith).lerp(k.haze, 0.5).multiplyScalar(this._skyGain);
    const direct = sun.intensity / Math.PI;
    this.envGround.material.color.setRGB(0.32 + 0.38 * this._snow, 0.29 + 0.44 * this._snow, 0.26 + 0.52 * this._snow).multiply(col.copy(sun.color).multiplyScalar(direct * Math.max(0, L.y) * 0.75).add(amb));
    if (this.lampOn) this.envGround.material.color.add(col.set('#ff9a48').multiplyScalar(0.035 * this.lampOn * this._strength));
    const p = this.envWall.geometry.attributes.position, c = this.envWall.geometry.attributes.color;
    for (let i = 0; i < p.count; i++) {
      const n = Math.hypot(p.getX(i), p.getZ(i)), f = Math.max(0, -(p.getX(i) * L.x + p.getZ(i) * L.z) / n);
      c.setXYZ(i, 0.42 * (sun.color.r * direct * f + amb.r * 0.6), 0.36 * (sun.color.g * direct * f + amb.g * 0.6), 0.29 * (sun.color.b * direct * f + amb.b * 0.6));
    }
    c.needsUpdate = true;
    this.envLamps.material.color.set('#ffa04c').multiplyScalar(14 * this.lampOn * this._strength + 1e-4);
    this.envSky.copy(this.uniforms.uSky.value); this.envSky.w = 1;
  }

  /**
   * One slice of the reflection map: the capture first, then one blur level per frame, straight into the
   * live texture (the levels are close enough in time that no seam shows).
   */
  _envSlice(all) {
    const pm = this.pmrem;
    if (!this.env) {
      this._envPaint();
      this.env = pm.fromScene(this.envScene, 0, 0.1, 200); this.scene.environment = this.env.texture; this._envStep = -1;
      return;
    }
    const lods = this.env.texture.mipmaps.length;
    const r = this.renderer, target = r.getRenderTarget();
    do {
      if (this._envStep === 0) {
        this._envPaint();
        const cam = this._envCam ||= new THREE.CubeCamera(0.1, 200, pm._getSourceTarget(true));
        const clear = r.autoClear; r.autoClear = true; cam.update(r, this.envScene); r.autoClear = clear;
      } else this._envLevel(this._envStep - 1, lods - 1);
      if (++this._envStep > lods) this._envStep = -1;
    } while (all && this._envStep >= 0);
    r.setRenderTarget(target);
  }
  /** PMREMGenerator's own filter, one level at a time (it only offers all of them at once). */
  _envLevel(lod, max) {
    const pm = this.pmrem, size = pm._cubeSize, rough = THREE.PMREMGenerator.lodToRoughness(lod, max);
    if (lod > max - 3) {
      const u = pm._integrationMaterial.uniforms; u.envMap.value = pm._sourceTarget.texture; u.sourceLod.value = Math.log2(size / 16); u.roughness.value = rough;
      pm._renderCube(this.env, lod, pm._integrationMaterial);
    } else {
      const u = pm._ggxMaterial.uniforms; u.envMap.value = pm._sourceTarget.texture; u.roughness.value = rough;
      u.lodBias.value = rough > 0 ? Math.log2(size) + 0.5 * Math.log2(6 / (256 * rough ** 4)) + 0.5 : 0;
      pm._renderCube(this.env, lod, pm._ggxMaterial);
    }
  }

  /* ------------------------------------------------------------ per frame */

  /**
   * hour 0..24; focus: the player; dim: extra gloom of the failing reserve (0..0.72); rain 0..1.
   * extra: { world, reserve, day, wet, puddles, snow, overcast }
   */
  update(hour, focus, dim = 0, rain = 0, extra = {}) {
    const k = lookAt(hour), S = SHARED, u = this.uniforms, R = extra.reserve ?? 1, fail = clamp01(dim / 0.72);
    const gloom = Math.max(rain, extra.overcast || 0), t = performance.now() / 1000;
    this._hour = hour; this._snow = extra.snow || 0;
    // sun: rises in the east (+x), sets in the west; the moon follows the same road at night
    const a = (hour - LOOK.sunrise) / (LOOK.sunset - LOOK.sunrise), up = a > 0 && a < 1;
    const arc = (v, p, high, z) => { const e = Math.sin(Math.PI * p) * high; return v.set(Math.cos(Math.PI * p) * Math.cos(e), Math.sin(e) + 0.045, Math.sin(Math.PI * Math.min(1, Math.max(0, p))) * z).normalize(); };
    arc(sunV, a, LOOK.sunHigh, 0.55);
    const hm = hour < 12 ? hour + 24 : hour; arc(moon, (hm - LOOK.moonrise) / (LOOK.moonset - LOOK.moonrise), LOOK.moonHigh, 0.7);
    dir.copy(up ? sunV : moon);
    if (dir.y < 0.07) { dir.y = 0.07; dir.normalize(); }
    this.sunDir.copy(dir);
    this.night = hour > 12 ? smooth(18.3, 20.5, hour) : 1 - smooth(4.9, 6.9, hour);
    this.lampOn = Math.max(clamp01((this.night - 0.15) * 3), Math.max(0, gloom - 0.3) * 0.85); // and in the gloom of a wet day
    const strength = this._strength = 0.25 * Math.min(1, R * 100) + 0.75 * R;
    this._skyGain = k.sky * (1 - fail * 0.25) * (1 - gloom * 0.12);

    // sky colours; rain draws a grey lid over them, darker the later it is
    const light = Math.max(k.haze.r, k.haze.g, k.haze.b) * 0.9;
    col.copy(OVERCAST).multiplyScalar(light / 0.55 * LOOK.rain.sky);
    u.zenith.value.copy(k.zenith).lerp(col, gloom * 0.85);
    u.skyGain.value = this._skyGain;
    u.cloudLit.value.copy(k.cloudLit).multiplyScalar(k.sky).lerp(col, gloom * 0.8);
    col2.copy(RAINSHADE).multiplyScalar(light / 0.5 * LOOK.rain.sky);
    u.cloudDim.value.copy(k.cloudDim).multiplyScalar(k.sky).lerp(col2, gloom * 0.85);
    u.sunCol.value.copy(k.light).multiplyScalar(up ? smooth(0, 0.035, Math.min(a, 1 - a)) * (1 - gloom) * 1.6 : 0);
    u.sunDir.value.copy(sunV); u.moonDir.value.copy(moon); u.moonPhase.value = (((extra.day || 1) % 28) / 28 - 0.5) * 4.4;
    // clear, fair and heavy days take turns, steadily within a day
    const d = extra.day || 1, cover = (d < 3 ? -0.3 : 0) + 0.34 + 0.3 * Math.sin(d * 2.4) * Math.sin(d * 0.9 + 1) + 0.08 * Math.sin(hour * 0.7 + d); // the first mornings are clear: the edge of the bare sky has to be seen for what it is
    u.uSky.value.set(smooth(0.45, 1, this.night) * (1 - gloom), Math.max(0, Math.min(1, cover + gloom * 0.9)), t + hour * 220, 0);

    // haze
    col.copy(OVERCAST).multiplyScalar(light / 0.55 * LOOK.rain.sky);
    const gainH = k.sky * (1 - fail * 0.22);
    col2.copy(k.haze).multiplyScalar(gainH).lerp(col, gloom * 0.8);
    setRGB(S.uHazeA.value, col2, 1, k.mist * (1 + fail * 0.6) + gloom * LOOK.rain.mist);
    this.scene.fog.color.copy(col2);
    col2.copy(k.glow).multiplyScalar(gainH).lerp(col, gloom * 0.92);
    setRGB(S.uHazeB.value, col2, 1, 0.09 + 0.1 * smooth(0.012, 0.024, k.mist));
    set4(S.uHazeC.value, (up ? sunV : moon).x, (up ? sunV : moon).y, (up ? sunV : moon).z, LOOK.glow.day + (LOOK.glow.night - LOOK.glow.day) * this.night);
    setRGB(S.uHazeD.value, u.zenith.value, this._skyGain, 1 - smooth(0.12, 0.6, sunV.y));
    set4(S.uSurface.value, extra.wet ?? rain, extra.puddles ?? rain, t % 1000, extra.snow || 0);

    // light
    this.sun.position.copy(dir); this.sun.color.copy(k.light).lerp(WHITE, gloom * 0.4);
    this.sun.intensity = k.lightI * (1 - fail * 0.22) * (1 - gloom * (1 - LOOK.rain.sun));
    this.hemi.color.copy(k.fill); this.hemi.groundColor.copy(k.ground).lerp(col.copy(k.fill).lerp(WHITE, 0.25), this._snow * 0.75); // snow lights things from below
    this.hemi.intensity = k.fillI * (1 + fail * (0.45 * this.night - 0.12)) * (1 + gloom * 0.9 + this._snow * 0.7);
    this.scene.environmentIntensity = 1;

    // grade
    this.exposure = this.renderer.toneMappingExposure = k.exposure * (1 + gloom * 0.12) * (1 - fail * LOOK.fail.dim * (1 - this.night * 0.6));
    const cool = fail * LOOK.fail.cool;
    setRGB(S.uGradeA.value, col.setRGB(k.shade.r * (1 - cool), k.shade.g * (1 - cool * 0.3), k.shade.b).multiplyScalar(1 / Math.max(0.2, 0.2126 * k.shade.r + 0.7152 * k.shade.g + 0.0722 * k.shade.b)).lerp(WHITE, 0.52), 1, k.sat * (1 - fail * LOOK.fail.sat) * (1 - gloom * (1 - LOOK.rain.sat)));
    setRGB(S.uGradeB.value, col.setRGB(k.high.r * (1 - cool), k.high.g, k.high.b * (1 + cool * 0.5)), 1, k.contrast);
    set4(S.uGradeC.value, fail, 0, 0, 0);

    this.dome.position.copy(focus);
    if (extra.world) this._lamps(extra.world, focus, strength);

    // reflections follow every so often, a slice a frame
    const wetness = gloom + (extra.snow || 0);
    const since = Math.abs(hour - this._envHour), moved = Math.min(since, 24 - since);
    if (this._envHour === undefined || moved > 1.2 || !this.env) { this._envStep = 0; this._envSlice(true); this._envHour = hour; this._envRain = wetness; } else {
      if (this._envStep < 0 && (moved > LOOK.env.every || Math.abs(wetness - this._envRain) > 0.12)) { this._envStep = 0; this._envHour = hour; this._envRain = wetness; }
      if (this._envStep >= 0) this._envSlice(false);
    }
  }

  /** Back from somewhere else: the shadows are drawn afresh, whatever their timetable. */
  relight() { this._laidHour = undefined; this._odd = false; this.sun.shadow.needsUpdate = true; }
  /** Low: redraw when the sun has moved half a second's worth, or the player nears the edge of the fine square. */
  _relay(sh, focus) {
    const far = Math.hypot(focus.x - this._laid.x, focus.z - this._laid.z) > 3, late = this._laidHour === undefined || Math.abs(this._hour - this._laidHour) > 0.022;
    if ((far || late) && this.sun.intensity > 0.02 || !sh.map) { this._laid.set(Math.round(focus.x), 0, Math.round(focus.z)); this._laidHour = this._hour; sh.needsUpdate = true; }
    // near the player the fine square, beyond it the wide one (view depths; the player is at most 9 m from the lens)
    sh._cascadeData[0].set(-1e10, 11, 9, 0); sh._cascadeData[1].set(9, 90, 70, 0);
  }
  /** High and Balanced: the sun's shadows every other frame, unless the view swings fast enough to leave them behind. */
  _everyOther(sh) {
    const e = this.camera?.matrixWorld.elements; this._odd = !this._odd;
    const swing = e ? Math.abs(e[8] - this._seen.x) + Math.abs(e[10] - this._seen.y) + 0.1 * (Math.abs(e[12] - this._seen.z) + Math.abs(e[14] - this._seen.w)) : 1;
    if (this._odd || swing > 0.025 || !sh.map) { sh.needsUpdate = true; if (e) this._seen.set(e[8], e[10], e[12], e[14]); }
  }

  _lamps(world, focus, strength) {
    // the Heartwell is the main light at night, and throws the plaza's shadows outward from the core
    const h = world.heart?.light;
    if (h) {
      if (h.parent !== this.scene) this.scene.add(h); // not the district's: that is hidden while someone is indoors, and one light fewer would rebuild every shader
      h.color.set(LOOK.heart.color);
      h.intensity *= LOOK.heart.boost;
      // it always owns a shadow map, or the shaders would have to be rebuilt for the qualities that don't use one; low has its own set anyway
      if (h.castShadow === !!this.still) {
        h.castShadow = !this.still;
        const s = h.shadow; s.mapSize.set(512, 512); s.camera.near = 1.25; s.bias = -0.002; s.normalBias = 0.06; s.radius = 3;
        s.camera.layers.enable(SHADOW_LAYER); s.camera.layers.enable(BODY_SHADOW);
      }
      const on = !!this.heartShadows && !world.away && h.castShadow && this.night > 0.04, sun = this.sun.shadow;
      sun.autoUpdate = !on && !this.still && !this.turns;
      if (this.still) this._relay(sun, focus);
      else if (this.turns && !on) this._everyOther(sun);
      if (h.castShadow) {
        h.shadow.intensity = this.heartShadows && !world.away ? smooth(0.04, 0.4, this.night) * 0.85 : 0; h.shadow.autoUpdate = false;
        // at night the moon's shadows and the Heartwell's are redrawn on alternate frames, so neither costs a full frame
        if (on) { this._tick = !this._tick; if (this._tick) h.shadow.needsUpdate = true; else sun.needsUpdate = true; }
        if (!h.shadow.map) h.shadow.needsUpdate = true;
        if (!sun.map) sun.needsUpdate = true;
      }
    }
    if (world.poolMat) world.poolMat.opacity *= 0.4; // painted pools: only a hint, for the lamps too far to be real lights
    const near = this.near, L = LOOK.lamp, n = this.lampLights.length;
    if (near.length !== world.lamps.length) { near.length = 0; for (const l of world.lamps) near.push({ l, d: 0 }); }
    for (const e of near) e.d = Math.hypot(e.l.x - focus.x, e.l.z - focus.z) + (e.l.lit > 0 ? 0 : 1000);
    near.sort((p, q) => p.d - q.d);
    const edge = Math.min(near[n]?.d ?? 26, 26);
    for (let i = 0; i < n; i++) {
      const e = near[i], g = this.lampLights[i], w = e && e.d < 900 ? smooth(edge, edge * 0.7, e.d) : 0;
      g.intensity = L.intensity * w * (e?.l.lit || 0) * this.lampOn * (0.35 + 0.65 * strength);
      if (w > 0) { const b = e.l.bulb?.position; g.position.set(e.l.x, (b ? b.y : e.l.h + 0.3) - L.drop, e.l.z); }
    }
  }
}
