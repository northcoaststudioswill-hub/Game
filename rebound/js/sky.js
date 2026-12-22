// SKY, AIR AND TIME OF DAY. Every district has its own hour and weather (SCENES below): the city's magic hour,
// the pier's sunset over the sea, the dam's hard blue afternoon, the hill's pastel morning, the yard under a
// storm with fire on the horizon, the flats in a dust haze. Night is the reward for beating Grimlamp: the sky
// fades to stars over a few seconds while every street lamp comes back on at full strength. After that,
// Pause → Style & Records picks Dusk or Night.
// Until Grimlamp is beaten its drain shows: the street lamps run dim and brown out now and then.
// Everything here is a set of numbers and colours, so a change of place or time is one number going 0 to 1.
import THREE from './three.js';
import { rimUniform } from './materials.js';
import { LOOK, SKY_GLSL, attachLook } from './look.js';
import * as TX from './textures.js';

const C = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);
const D = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
// zen/mid/hor/low: the sky from top to under the horizon. sunC: glow round the sun. shadow: the colour of sun
// shadows (over 0 = lighter). bounce: light off the ground. near/far: where haze starts and fills. haze: how
// much lies on the ground. cover: cloud amount. wet: puddles. cloudSh: how dark the drifting cloud shadows are.
const base = { hemiSky: C(0xffe4d2), hemiGround: C(0x6a5aa0), hemi: 1.75, sun: C(0xffc588), sunI: 3.1, fill: C(0x7aa4ff), fillI: 0.4, rim: C(0xffc89a), exposure: 1.0,
  near: 90, far: 430, haze: 0.16, max: 0.93, wet: 0, cloudSh: 0.34, macro: 0.3, cover: 0.5, cloudLit: C(0xffe2bc, 1.15), cloudDark: C(0xb56a9c), star: 0,
  lamp: 4.2, pool: 0.55, windows: 1.7, neon: 1, mall: 40 };
export const SCENES = {
  city: { ...base, horB: C(0xf0a8c4), zen: C(0x3f56b8), mid: C(0xa57ccc), hor: C(0xffb080, 1.1), low: C(0xd88a80), sunC: C(0xffa850), sunD: D(-0.62, 0.42, -0.5), shadow: C(0x6a4aa8), bounce: C(0xff9a70, 0.55), wet: 1 },
  pier: { ...base, horB: C(0xd8e6ea), zen: C(0x1c86c4), mid: C(0x86d2d8), hor: C(0xffdca6, 1.12), low: C(0xa8d8d0), sunC: C(0xffc470), sunD: D(0.66, 0.40, 0.46), sun: C(0xffd9a0), sunI: 3.2, hemiSky: C(0xe2f2ff), hemiGround: C(0xb89a86), shadow: C(0x4a72b0), bounce: C(0xffd9a0, 0.6),
    near: 90, far: 460, haze: 0.14, cover: 0.46, cloudLit: C(0xfff4e2, 1.25), cloudDark: C(0xe7a7a8), wet: 0.35, rim: C(0xffe2b0) },
  canyon: { ...base, horB: C(0xe2e4ee), zen: C(0x1f63bc), mid: C(0x62b2e2), hor: C(0xffe8c0, 1.1), low: C(0xe8b888), sunC: C(0xfff0c0, 0.8), sunD: D(-0.5, 0.72, -0.42), sun: C(0xfff0d2), sunI: 3.6, hemiSky: C(0xd2e8ff), hemiGround: C(0xc87a50), hemi: 1.7, shadow: C(0x5a5ab0), bounce: C(0xff9a58, 0.7),
    near: 90, far: 480, haze: 0.16, cover: 0.34, cloudLit: C(0xffffff, 1.2), cloudDark: C(0xb9c6e6), cloudSh: 0.4, rim: C(0xffe8c0) },
  hill: { ...base, horB: C(0xd6d6fa), zen: C(0x4a86e0), mid: C(0xb4c6f6), hor: C(0xffd9cc, 1.1), low: C(0xd8c4d0), sunC: C(0xffd0b0), sunD: D(-0.34, 0.6, 0.62), sun: C(0xffe6cc), sunI: 3.1, hemiSky: C(0xe6ecff), hemiGround: C(0xb48a9a), hemi: 1.85, shadow: C(0x7a74c4), bounce: C(0xffc0a8, 0.55),
    near: 80, far: 430, haze: 0.2, cover: 0.52, cloudLit: C(0xffffff, 1.22), cloudDark: C(0xd2b4dc), wet: 0.4, rim: C(0xffe0d0) },
  yard: { ...base, horB: C(0x8a86b4), zen: C(0x2a3660), mid: C(0x66709c), hor: C(0xff9a58, 1.1), low: C(0x8a6a70), sunC: C(0xff7a30, 1.1), sunD: D(-0.74, 0.3, 0.36), sun: C(0xffa868), sunI: 3.0, hemiSky: C(0xc4d2f0), hemiGround: C(0x5a5a80), hemi: 1.75, shadow: C(0x3a5a98), bounce: C(0xff8a50, 0.45),
    near: 70, far: 400, haze: 0.2, cover: 0.78, cloudLit: C(0xffa878, 1.05), cloudDark: C(0x4a4e78), wet: 1, rim: C(0xffb080), cloudSh: 0.45 },
  flats: { ...base, horB: C(0xd8b494), zen: C(0x5a7a94), mid: C(0xe0a868), hor: C(0xffd48a, 1.1), low: C(0xd89a5a), sunC: C(0xffd890, 1.1), sunD: D(0.56, 0.46, -0.52), sun: C(0xffdca0), sunI: 3.3, hemiSky: C(0xfff0d0), hemiGround: C(0xa06a50), hemi: 1.6, shadow: C(0x7a5a8c), bounce: C(0xffb060, 0.6),
    near: 50, far: 400, haze: 0.26, cover: 0.42, cloudLit: C(0xffeec8, 1.1), cloudDark: C(0xd89a78), rim: C(0xffe0a0), cloudSh: 0.2 },
};
// the Ironworks under a furnace sky
SCENES.works = { ...base, horB: C(0x8a5a78), zen: C(0x2c2248), mid: C(0x8a4a62), hor: C(0xff9a50, 1.15), low: C(0x8a5048), sunC: C(0xff7a28, 1.2), sunD: D(-0.5, 0.4, 0.62), sun: C(0xffc890), sunI: 3.0, hemiSky: C(0xe0c8dc), hemiGround: C(0x906070), hemi: 1.95, shadow: C(0x4a4a90), bounce: C(0xff7a38, 0.7), near: 60, far: 380, haze: 0.26, cover: 0.66, cloudLit: C(0xff9a68, 1.1), cloudDark: C(0x4a3050), rim: C(0xffa060), cloudSh: 0.3 };
// THE MORNING AFTER: what the ending gives back. Clear air, blue shadows, wide sky, everywhere (Pause → Style picks it)
const dawnBase = { horB: C(0xe6eefa), zen: C(0x2f7fdc), mid: C(0x8fcaf4), hor: C(0xffe6be, 1.12), low: C(0xd8d4d0), sunC: C(0xfff0c8, 0.9), shadow: C(0x6a7cd0), bounce: C(0xffd8a8, 0.6), hemiSky: C(0xe2f0ff), hemiGround: C(0xb89a8a), hemi: 1.9, sun: C(0xfff0d4), sunI: 3.4, rim: C(0xfff0d0), near: 100, far: 520, haze: 0.12, cover: 0.44, cloudLit: C(0xffffff, 1.24), cloudDark: C(0xb6c6ea), cloudSh: 0.3 };
export const DAWN = Object.fromEntries(Object.entries(SCENES).map(([k, s]) => [k, { ...s, ...dawnBase, sunD: s.sunD, wet: s.wet * 0.6 }]));
Object.assign(DAWN.canyon, { hor: C(0xffd8c0, 1.12), mid: C(0x9ab8f0) }); Object.assign(DAWN.flats, { zen: C(0x4a96d8), mid: C(0xb8dcec) }); Object.assign(DAWN.works, { near: 80, far: 440, bounce: C(0xffb070, 0.7), cover: 0.5 }); Object.assign(DAWN.hill, { mid: C(0xb8d2fa), hor: C(0xffdccc, 1.1) });
const nightBase = { horB: C(0x3e3878), zen: C(0x0b0f34), mid: C(0x23255e), hor: C(0x7a4a86, 0.75), low: C(0x2c2348), sunC: C(0x6a7ad8, 0.35), sunD: D(0.45, 0.55, -0.6), shadow: C(0x3a3a80), bounce: C(0x8a5aa8, 0.3),
  hemiSky: C(0x9aa4e4), hemiGround: C(0x5a4478), hemi: 1.25, sun: C(0xb4c4ff), sunI: 1.15, fill: C(0x8a70b0), fillI: 0.25, rim: C(0xb0b8ff), exposure: 1.12, near: 45, far: 300, haze: 0.34, max: 0.94,
  cloudSh: 0.25, macro: 0.3, cover: 0.42, cloudLit: C(0x5a62a8, 0.8), cloudDark: C(0x1c1c48), star: 1, lamp: 4.6, pool: 1.6, windows: 2.6, neon: 1.35, mall: 55 };
// each district keeps a little of itself after dark
const NIGHT = Object.fromEntries(Object.entries({ city: {}, pier: { hor: C(0x2f7a90, 0.7), mid: C(0x1a3a6a) }, canyon: { hor: C(0x9a5a50, 0.6) }, hill: { hor: C(0x8a6aa8, 0.7) }, yard: { hor: C(0xa8502c, 0.6) }, flats: { hor: C(0xa87a40, 0.55) }, works: { hor: C(0xe0601c, 0.95), mid: C(0x5a2038), low: C(0x5a2a28), bounce: C(0xff6a28, 0.95), shadow: C(0x3c2c68), sun: C(0xff9a5c), sunI: 2.5, hemiSky: C(0xa890c8), hemiGround: C(0xb85a3c), hemi: 1.75, cloudLit: C(0xc85a38), cloudDark: C(0x2c1830) } /* lit from below by the slag */ }).map(([k, o]) => [k, { ...nightBase, wet: SCENES[k].wet, ...o }]));

// out = a blended toward b by k, field by field
function mix(out, a, b, k) {
  for (const f in a) { const x = a[f], y = b[f];
    if (x.isColor) (out[f] ||= new THREE.Color()).copy(x).lerp(y, k);
    else if (x.isVector3) (out[f] ||= new THREE.Vector3()).copy(x).lerp(y, k).normalize();
    else out[f] = x + (y - x) * k; }
  return out;
}

export const skyU = { t: { value: 0 }, night: { value: 0 }, cover: { value: 0.5 }, lit: { value: C(0xffffff) }, dark: { value: C(0x888888) }, moonDir: { value: D(0.45, 0.42, -0.6) } };
// full: two banks of cloud with their own shading; otherwise (Medium, Low) one bank and the high streaks
export function makeSky(full = true) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU, defines: full ? { FULL: '' } : {},
    // drawn round the eye wherever it is, and always behind everything
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); vec4 q = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = q.xyww; }',
    fragmentShader: `uniform float t, night, cover; uniform vec3 lit, dark, moonDir; varying vec3 vP;
      ${SKY_GLSL}
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5); }
      // one bank of painted cumulus: u runs round the horizon, e is height above it
      float bank(vec2 u, float e, float lo, float hi){
        float n = texture2D(lkNoise, u).r * 0.55 + texture2D(lkNoise, u * 1.5 + 0.31).b * 0.30 + texture2D(lkNoise, u * 4.0).b * 0.15;
        return n - mix(1.02 - cover * 0.95, 1.25, smoothstep(lo, hi, e)) + 0.10 * (1.0 - smoothstep(0.0, lo, e)) * cover;
      }
      vec4 cloud(vec3 d, float turn, float squash, float lo, float hi, float sp){
        float az = atan(d.z, d.x) / 6.2831853, saz = atan(lkSunD.z, lkSunD.x) / 6.2831853;
        vec2 u = vec2(az * 2.0 + turn + t * sp, d.y * squash);
        float a = bank(u, d.y, lo, hi);
        float side = fract(saz - az + 0.5) - 0.5; // which way round the sun lies
        float b = bank(u + vec2(sign(side) * min(abs(side), 0.02) * 1.2, 0.05), d.y + 0.03, lo, hi);
        float shade = clamp(0.55 + (a - b) * 3.4, 0.0, 1.0); shade = mix(shade, smoothstep(0.34, 0.66, shade), 0.7); // two painted tones with a soft step
        return vec4(mix(dark, lit, shade), smoothstep(0.0, 0.045, a));
      }
      void main(){
        vec3 d = normalize(vP); vec3 c = lookSky(d);
        float up = smoothstep(0.0, 0.05, d.y), sd = max(dot(d, lkSunD), 0.0);
        // stars, twinkling, and a milky band
        if (night > 0.01) {
          vec3 sp = d / max(abs(d.x), max(abs(d.y), abs(d.z))) * 210.0; vec2 cell = floor(sp.xz + sp.y * 0.37); float sh = h(cell + floor(sp.y));
          vec2 f = fract(sp.xz + sp.y * 0.37) - 0.5; float st = step(0.986, sh) * smoothstep(0.30 * fract(sh * 731.0) + 0.10, 0.0, length(f)) * smoothstep(0.05, 0.3, d.y) * (0.55 + 0.45 * sin(t * (1.5 + sh * 4.0) + sh * 40.0));
          float band = exp(-pow(dot(d, normalize(vec3(0.5, 0.35, 0.8))) * 3.2, 2.0)) * texture2D(lkNoise, d.xz * 0.6).r;
          c += night * (vec3(0.95, 0.97, 1.0) * st * 2.6 + vec3(0.12, 0.10, 0.24) * band * smoothstep(0.1, 0.5, d.y));
          float md = dot(d, moonDir), face = smoothstep(0.9982, 0.9985, md), bite = smoothstep(0.9982, 0.9986, dot(d, normalize(moonDir + vec3(0.018, 0.014, 0.0))));
          c += night * (vec3(0.45, 0.55, 1.0) * pow(max(md, 0.0), 60.0) * 0.30); c = mix(c, vec3(2.2, 2.1, 1.8) * (0.86 + 0.14 * texture2D(lkNoise, d.xy * 3.0).r), night * face * (1.0 - bite * 0.86));
        }
        // the sun: a hot disc inside a tight glow
        c += lkSunC * (pow(sd, 180.0) * 0.9 + smoothstep(0.99925, 0.9995, sd) * 7.0) * (1.0 - night);
        // high streaks, then two banks of cumulus sliding at different speeds
        vec2 q = d.xz / (d.y + 0.22); float ci = texture2D(lkNoise, vec2(q.x * 0.05 + q.y * 0.02, q.y * 0.23) + t * 0.0006).g;
        c = mix(c, mix(lit, lkHor, 0.35), smoothstep(0.56, 0.86, ci) * smoothstep(0.12, 0.45, d.y) * 0.42);
        vec4 a = vec4(0.0);
        #ifdef FULL
          a = cloud(d, 0.13, 0.62, 0.10, 0.62, 0.0004); c = mix(c, mix(a.rgb, lkMid, 0.18), a.a * up * 0.9);
        #endif
        #ifdef FULL
          vec4 b = cloud(d, 0.57, 0.9, 0.02, 0.32, 0.0009);
        #else
          vec4 b = cloud(d, 0.13, 0.66, 0.06, 0.55, 0.0007); // one bank that fills the space of two
        #endif
        c = mix(c, mix(b.rgb, lkHor, 0.30 * (1.0 - smoothstep(0.0, 0.16, d.y))), b.a * up);
        c += lit * lkSunC * pow(sd, 22.0) * (a.a + b.a) * 0.35 * (1.0 - night); // silver lining
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  m.onBeforeCompile = attachLook;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), m); mesh.frustumCulled = false; mesh.renderOrder = 90; // after everything solid: only the sky you can see is painted
  return mesh;
}

export class TimeOfDay {
  // lights: { hemi, sun, fill, mall }; world: the lights buildWorld returned
  constructor(game, lights, world) {
    this.g = game; this.L = lights; this.W = world;
    this.k = 0; this.target = 0; this.speed = 0.25; // night amount 0..1 and how fast it moves (per second)
    this.mode = 'dusk'; this.drain = 0; this.flick = 0; this.flickT = 0;
    this.dawn = false; this.table = SCENES; this.place = 'city'; this.now = mix({}, SCENES.city, SCENES.city, 0); this.nowN = mix({}, NIGHT.city, NIGHT.city, 0); this.out = {}; this.move = 1; // which district's sky is up
    this.farDay = world.far[0].map; this.farNight = TX.get('farwinNight');
    this.farTint = world.far.map((m) => m.color.clone());
    this.apply();
  }
  get unlocked() { return !!this.g.boss?.s.beaten; }
  // pick a mode; instant on load, eased otherwise
  set(mode, instant = false) {
    if (mode === 'night' && !this.unlocked) mode = 'dusk'; if (mode === 'dawn' && !this.dawn) mode = 'dusk';
    const T = mode === 'dawn' ? DAWN : mode === 'dusk' ? SCENES : this.table; if (T !== this.table) { this.table = T; this.from = mix({}, this.now, this.now, 0); this.fromN = mix({}, this.nowN, this.nowN, 0); this.move = 0; if (instant) { this.move = 1; mix(this.now, T[this.place], T[this.place], 0); } }
    this.mode = mode; this.target = mode === 'night' ? 1 : 0;
    if (instant) { this.k = this.target; this.speed = 0.25; this.apply(); }
  }
  // cutscenes only: hold the sky at night amount k with the city's power at p (1 = full); film(null) lets go
  film(k, p = 1) { const was = this._film; this._film = k === null ? null : { k, p }; if (was || this._film) this.apply(); }
  // Grimlamp is down: the lights come back on and the sky goes dark, slowly
  lightsBack() { this.speed = 0.16; this.set('night'); }

  // a new district brings its own sky: walk in through a tunnel and it blends while you're inside; arrive any
  // other way (the map, a load) and it's simply there
  goto(id, blend) {
    if (!SCENES[id] || id === this.place) return;
    this.place = id; this.from = mix({}, this.now, this.now, 0); this.fromN = mix({}, this.nowN, this.nowN, 0); this.move = blend ? 0 : 1;
    if (!blend) { mix(this.now, this.table[id], this.table[id], 0); mix(this.nowN, NIGHT[id], NIGHT[id], 0); }
  }
  update(dt) {
    const cam = this.g.credits, D = cam ? this.g.districts?.at(this.g.camera.position.x) : this.g.districts?.current; if (D) { const lx = Math.abs(this.g.player.pos.x - D.ox); this.goto(D.id, !cam && lx > 116 && lx < 160 && !!this.g.camera && this.g.state === 'play'); }
    if (this.move < 1) { this.move = Math.min(1, this.move + dt / 1.6); const k = this.move * this.move * (3 - 2 * this.move); mix(this.now, this.from, this.table[this.place], k); mix(this.nowN, this.fromN, NIGHT[this.place], k); }
    LOOK.lkMisc.value.x += dt; // clouds, their shadows and ripples move
    if (this.k !== this.target) { const d = this.target - this.k, st = this.speed * dt; this.k = Math.abs(d) <= st ? this.target : this.k + Math.sign(d) * st; if (this.k === this.target) this.speed = 0.25; }
    // Grimlamp drinking the power: the lamps sag to a dim glow, with a stutter every few seconds
    const drained = !this.unlocked;
    this.drain = drained ? 1 : Math.max(0, this.drain - dt * 0.5);
    if (drained) {
      this.flickT -= dt;
      if (this.flickT <= 0) { this.flickT = 2 + Math.random() * 5; this.flick = 0.6 + Math.random() * 0.4; }
      this.flick = Math.max(0, this.flick - dt * 2.2);
    } else this.flick = 0;
    this.apply();
  }

  apply() {
    const fl = this._film, kk = fl ? fl.k : this.k, k = kk * kk * (3 - 2 * kk), a = this.now, b = this.nowN, o = mix(this.out, a, b, k), L = this.L, W = this.W, s = this.g.scene;
    const lerp = (x, y) => x + (y - x) * k;
    LOOK.lkZen.value.copy(o.zen); LOOK.lkMid.value.copy(o.mid); LOOK.lkHor.value.copy(o.hor); LOOK.lkHorB.value.copy(o.horB); LOOK.lkLow.value.copy(o.low);
    LOOK.lkSunC.value.copy(o.sunC); LOOK.lkSunD.value.copy(o.sunD); LOOK.lkShadow.value.copy(o.shadow); LOOK.lkBounce.value.copy(o.bounce);
    if (this._film) LOOK.lkFog.value.set(o.near * 2, o.far * 1.7, o.haze * 0.3, o.max * 0.9); else LOOK.lkFog.value.set(o.near, o.far, o.haze, o.max); const M = LOOK.lkMisc.value; M.y = o.wet; M.z = o.cloudSh; M.w = o.macro;
    skyU.night.value = kk; skyU.cover.value = o.cover; skyU.lit.value.copy(o.cloudLit); skyU.dark.value.copy(o.cloudDark);
    s.fog.color.copy(o.hor); if (k > 0) s.fog.color.lerp(o.mid, k * 0.8); s.fog.near = o.near; s.fog.far = o.far;
    if (s.background?.isColor) s.background.copy(s.fog.color);
    L.hemi.color.copy(o.hemiSky); L.hemi.groundColor.copy(o.hemiGround); L.hemi.intensity = o.hemi;
    L.sun.color.copy(o.sun); L.sun.intensity = o.sunI; this.g.sunOff.copy(o.sunD).multiplyScalar(95);
    L.fill.color.copy(o.fill); L.fill.intensity = o.fillI; L.fill.position.set(-o.sunD.x * 60, 30, -o.sunD.z * 60);
    L.mall.intensity = o.mall * (1 + (this.shops || 0) * 2.2); // the Galleria brightens as its shops open (js/mall.js)
    rimUniform.value.copy(o.rim);
    this.g.renderer.toneMappingExposure = o.exposure; if (this.g.post) this.g.post.shafts = 0.6 * (1 - kk);
    // lamps: full strength, less what Grimlamp drains (a dim 35%, dipping lower in a brownout)
    const power = fl ? fl.p : 1 - this.drain * (0.65 + this.flick * 0.3), lit = fl ? Math.max(0.04, fl.p) : 1; // (a blackout takes the windows and the neon too)
    W.lamp.color.setRGB(1, 0.878, 0.627).multiplyScalar(Math.max(fl ? 0.05 : 0.25, lerp(a.lamp, b.lamp) * power));
    W.pool.color.setRGB(1, 0.72, 0.4).multiplyScalar(lerp(a.pool, b.pool) * power);
    for (const m of W.facades) m.emissiveIntensity = lerp(a.windows, b.windows) * lit;
    const nk = lerp(a.neon, b.neon) * lit;
    W.neon.forEach((m, i) => { if (!m.userData.base) m.userData.base = m.color.clone(); m.color.copy(m.userData.base).multiplyScalar(nk); });
    // the skyline swaps to its night texture halfway through a fade
    const nightFar = k > 0.5;
    W.far.forEach((m, i) => {
      const map = nightFar ? this.farNight : this.farDay;
      if (m.map !== map) { m.map = map; m.needsUpdate = true; }
      if (nightFar) m.color.setScalar(1.25 * (0.02 + 0.98 * Math.min(1, lit))); else m.color.copy(this.farTint[i]);
    });
  }
}
