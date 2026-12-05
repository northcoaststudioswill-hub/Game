// TIME OF DAY: Scrap City at dusk (the slice's look) or at night. Night is the reward for beating Grimlamp:
// the moment it falls, the sky fades to a starry night over a few seconds while every street lamp comes back
// on at full strength. After that, Pause → Style & Records picks Dusk or Night.
// Until Grimlamp is beaten its drain shows: the street lamps run dim and brown out now and then.
// Everything here is a blend between two presets, so a transition is one number going from 0 to 1.
import * as THREE from 'three';
import { rimUniform } from './materials.js';
import * as TX from './textures.js';

const C = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);
// dusk is the look the slice has always had; night is new
const PRESET = {
  dusk: { fog: C(0xd99a8a), fogNear: 60, fogFar: 260, hemiSky: C(0xffd9c4), hemiGround: C(0x5a4a78), hemi: 1.25, sun: C(0xffd2a0), sunI: 2.4, fill: C(0x8ab0ff), fillI: 0.45,
    rim: C(0xffc89a), exposure: 1.05, lamp: 3.2, pool: 0.55, windows: 1.7, neon: 1, far: C(0xffffff), mall: 40 },
  night: { fog: C(0x2a2440), fogNear: 45, fogFar: 230, hemiSky: C(0xa4a6c8), hemiGround: C(0x3a2e40), hemi: 0.62, sun: C(0xc4ccf0), sunI: 0.75, fill: C(0x8a70b0), fillI: 0.22,
    rim: C(0xb0b8ff), exposure: 1.3, lamp: 4.6, pool: 1.6, windows: 2.6, neon: 1.35, far: C(0xffffff, 1.25), mall: 55 },
};

export function makeSky() {
  return new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { t: { value: 0 }, night: { value: 0 }, sunDir: { value: new THREE.Vector3(-0.6, 0.28, -0.5).normalize() }, moonDir: { value: new THREE.Vector3(0.45, 0.42, -0.6).normalize() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float t; uniform float night; uniform vec3 sunDir; uniform vec3 moonDir; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){
        float y = vP.y;
        // dusk: purple zenith, orange horizon, a low hot sun
        vec3 zen = vec3(0.13,0.13,0.42), mid = vec3(0.5,0.3,0.68), hor = vec3(1.35,0.62,0.3), low = vec3(0.9,0.5,0.42);
        vec3 c = y > 0.0 ? mix(hor, mix(mid, zen, smoothstep(0.25,0.8,y)), smoothstep(0.0,0.3,y)) : low;
        float sd = max(dot(vP, sunDir), 0.0);
        c += vec3(1.0,0.42,0.14) * pow(sd, 6.0) * 0.4 + vec3(1.0,0.55,0.2) * pow(sd, 28.0) * 0.8 + vec3(1.0,0.85,0.6) * pow(sd, 500.0) * 8.0;
        vec2 uv = vP.xz / max(0.12, y + 0.18) * 1.6 + vec2(t*0.01, 0.0);
        float cl = smoothstep(0.55, 0.85, n(uv) * 0.6 + n(uv*2.3) * 0.3 + n(uv*5.0)*0.1) * smoothstep(0.02, 0.25, y);
        c = mix(c, mix(vec3(1.5,0.95,0.62), vec3(0.8,0.42,0.55), 1.0 - pow(sd, 3.0)), cl * 0.8);
        // night: deep blue sky, the city's sodium glow on the horizon, stars, a moon, moonlit clouds
        vec3 nz = vec3(0.012,0.016,0.06), nm = vec3(0.04,0.04,0.12), nh = vec3(0.32,0.16,0.26), nl = vec3(0.14,0.09,0.16);
        vec3 nc = y > 0.0 ? mix(nh, mix(nm, nz, smoothstep(0.2,0.75,y)), smoothstep(0.0,0.22,y)) : nl;
        vec3 sp = vP / max(abs(vP.x), max(abs(vP.y), abs(vP.z))) * 180.0;
        vec2 cell = floor(sp.xz + sp.y * 0.37); float sh = h(cell + floor(sp.y));
        float star = step(0.985, sh) * smoothstep(0.08, 0.3, y) * (0.6 + 0.4 * sin(t * (1.5 + sh * 4.0) + sh * 40.0));
        nc += vec3(0.9,0.95,1.0) * star * 1.6;
        float md = max(dot(vP, moonDir), 0.0);
        nc += vec3(0.55,0.65,1.0) * pow(md, 40.0) * 0.35 + vec3(1.0,0.97,0.88) * smoothstep(0.9993, 0.9996, md) * 3.0;
        nc = mix(nc, vec3(0.16,0.15,0.28) + vec3(0.3,0.33,0.5) * pow(md, 8.0), cl * 0.7);
        c = mix(c, nc, night);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
}

export class TimeOfDay {
  // lights: { hemi, sun, fill, mall }; world: the lights buildWorld returned
  constructor(game, lights, world) {
    this.g = game; this.L = lights; this.W = world;
    this.k = 0; this.target = 0; this.speed = 0.25; // night amount 0..1 and how fast it moves (per second)
    this.mode = 'dusk'; this.drain = 0; this.flick = 0; this.flickT = 0;
    this.farDay = world.far[0].map; this.farNight = TX.get('farwinNight');
    this.farTint = world.far.map((m) => m.color.clone());
    this.apply();
  }
  get unlocked() { return !!this.g.boss?.s.beaten; }
  // pick a mode; instant on load, eased otherwise
  set(mode, instant = false) {
    if (mode === 'night' && !this.unlocked) mode = 'dusk';
    this.mode = mode; this.target = mode === 'night' ? 1 : 0;
    if (instant) { this.k = this.target; this.apply(); }
  }
  // Grimlamp is down: the lights come back on and the sky goes dark, slowly
  lightsBack() { this.speed = 0.16; this.set('night'); }

  update(dt) {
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
    const a = PRESET.dusk, b = PRESET.night, k = this.k * this.k * (3 - 2 * this.k), L = this.L, W = this.W, s = this.g.scene;
    const lerp = (x, y) => x + (y - x) * k;
    this.g.sky.material.uniforms.night.value = this.k;
    s.fog.color.copy(a.fog).lerp(b.fog, k); s.fog.near = lerp(a.fogNear, b.fogNear); s.fog.far = lerp(a.fogFar, b.fogFar);
    if (s.background?.isColor) s.background.copy(s.fog.color);
    L.hemi.color.copy(a.hemiSky).lerp(b.hemiSky, k); L.hemi.groundColor.copy(a.hemiGround).lerp(b.hemiGround, k); L.hemi.intensity = lerp(a.hemi, b.hemi);
    L.sun.color.copy(a.sun).lerp(b.sun, k); L.sun.intensity = lerp(a.sunI, b.sunI);
    L.fill.color.copy(a.fill).lerp(b.fill, k); L.fill.intensity = lerp(a.fillI, b.fillI);
    L.mall.intensity = lerp(a.mall, b.mall);
    rimUniform.value.copy(a.rim).lerp(b.rim, k);
    this.g.renderer.toneMappingExposure = lerp(a.exposure, b.exposure);
    // lamps: full strength, less what Grimlamp drains (a dim 35%, dipping lower in a brownout)
    const power = 1 - this.drain * (0.65 + this.flick * 0.3);
    W.lamp.color.setRGB(1, 0.878, 0.627).multiplyScalar(Math.max(0.25, lerp(a.lamp, b.lamp) * power));
    W.pool.color.setRGB(1, 0.72, 0.4).multiplyScalar(lerp(a.pool, b.pool) * power);
    for (const m of W.facades) m.emissiveIntensity = lerp(a.windows, b.windows);
    const nk = lerp(a.neon, b.neon);
    W.neon.forEach((m, i) => { if (!m.userData.base) m.userData.base = m.color.clone(); m.color.copy(m.userData.base).multiplyScalar(nk); });
    // the skyline swaps to its night texture halfway through a fade
    const nightFar = k > 0.5;
    W.far.forEach((m, i) => {
      const map = nightFar ? this.farNight : this.farDay;
      if (m.map !== map) { m.map = map; m.needsUpdate = true; }
      if (nightFar) m.color.copy(b.far); else m.color.copy(this.farTint[i]);
    });
  }
}
