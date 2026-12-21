/**
 * Time of day: sun and moon, sky dome, fog, ambient light, all driven by the clock hour.
 * The sun light's shadow camera follows the player so shadows stay sharp in a big district.
 */
import * as THREE from 'three';
import { SHADOW_LAYER } from './world.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const C = (h) => new THREE.Color(h);
// keyframes over the hour of day: zenith, horizon, sun colour, sun intensity, hemi sky, hemi ground, hemi intensity, env
const KEYS = [
  [0, '#05070f', '#141a2a', '#8fa6d8', 0.32, '#30406a', '#0c0a0a', 0.32, 0.08],
  [4.6, '#070a16', '#1a2033', '#8fa6d8', 0.3, '#30406a', '#0c0a0a', 0.3, 0.08],
  [5.6, '#243457', '#c87a5a', '#ff9a60', 0.9, '#6a6a8a', '#2a1e18', 0.45, 0.2],
  [7, '#5f8fc4', '#f1c99a', '#ffc890', 2.4, '#a9c3e4', '#5a4434', 0.7, 0.45],
  [10, '#5d93cf', '#dcd6c4', '#fff1dc', 3.1, '#bcd4ef', '#6b5038', 0.8, 0.55],
  [15, '#5a8fcc', '#e2d6bd', '#ffeacc', 3.0, '#bcd4ef', '#6b5038', 0.8, 0.55],
  [18, '#4f78b0', '#f0b47c', '#ffb070', 2.3, '#a6b4d0', '#5a4030', 0.65, 0.4],
  [19.6, '#2a3360', '#e0784a', '#ff7a40', 1.0, '#6a5a7a', '#2a1e18', 0.45, 0.22],
  [20.8, '#0b1022', '#3a2c3a', '#8fa6d8', 0.35, '#3a4670', '#0c0a0a', 0.32, 0.1],
  [24, '#05070f', '#141a2a', '#8fa6d8', 0.32, '#30406a', '#0c0a0a', 0.32, 0.08],
];

const PARSED = KEYS.map((k) => k.map((v) => (typeof v === 'string' ? C(v) : v)));
const MIX = { zenith: C(0), horizon: C(0), sun: C(0), hemiSky: C(0), hemiGround: C(0), sunI: 0, hemiI: 0, env: 0 };
const GREY = C('#6f7780'), grey = C(0), dir = new THREE.Vector3();

/** Interpolated keyframe for an hour (shared result object). */
function sample(h) {
  let k = 0;
  while (k < PARSED.length - 2 && PARSED[k + 1][0] <= h) k++;
  const a = PARSED[k], b = PARSED[k + 1], u = (h - a[0]) / (b[0] - a[0]);
  const s = u * u * (3 - 2 * u);
  MIX.zenith.lerpColors(a[1], b[1], s); MIX.horizon.lerpColors(a[2], b[2], s); MIX.sun.lerpColors(a[3], b[3], s);
  MIX.hemiSky.lerpColors(a[5], b[5], s); MIX.hemiGround.lerpColors(a[6], b[6], s);
  MIX.sunI = a[4] + (b[4] - a[4]) * s; MIX.hemiI = a[7] + (b[7] - a[7]) * s; MIX.env = a[8] + (b[8] - a[8]) * s;
  return MIX;
}

export class Sky {
  constructor(renderer, scene, { shadowSize = 2048 } = {}) {
    this.scene = scene;
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.uniforms = { zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, stars: { value: 0 } };
    const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.uniforms,
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }',
      fragmentShader: `uniform vec3 zenith, horizon, sunCol, sunDir; uniform float stars; varying vec3 vD;
        float h(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        void main(){
          float y = max(vD.y, 0.0);
          vec3 c = mix(horizon, zenith, pow(y, 0.55));
          float sd = max(dot(normalize(vD), sunDir), 0.0);
          c += sunCol * (pow(sd, 900.0) * 6.0 + pow(sd, 12.0) * 0.25) * step(-0.05, sunDir.y);
          vec3 q = floor(vD * 260.0);
          float st = step(0.9965, h(q)) * stars * smoothstep(0.05, 0.3, vD.y);
          c += vec3(st);
          if (vD.y < 0.0) c = mix(horizon, horizon * 0.6, min(1.0, -vD.y * 4.0));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }));
    dome.frustumCulled = false; dome.renderOrder = -1;
    scene.add(dome);
    this.dome = dome;
    this.hemi = new THREE.HemisphereLight();
    this.sun = new THREE.DirectionalLight();
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(shadowSize, shadowSize);
    const s = this.sun.shadow.camera; s.left = -15; s.right = 15; s.top = 15; s.bottom = -15; s.near = 1; s.far = 80;
    s.layers.enable(SHADOW_LAYER); // merged shadow-only copies live there
    this.sun.shadow.bias = -0.0005; this.sun.shadow.normalBias = 0.03;
    scene.add(this.hemi, this.sun, this.sun.target);
    scene.fog = new THREE.Fog('#fff', 30, 110);
    this.night = 0;
    this.sunDir = new THREE.Vector3();
  }

  /** hour 0..24, focus: point the shadow camera centres on, dim: 0..1 extra gloom (failing reserve). */
  update(hour, focus, dim = 0, rain = 0) {
    const k = sample(hour);
    // sun path: rises in the east (+x) at 5.8, sets in the west at 20.0, peaks at 52 degrees
    const u = (hour - 5.8) / (20.0 - 5.8);
    const up = u > 0 && u < 1;
    const az = Math.PI * u, el = up ? Math.sin(Math.PI * u) * 0.9 : 0;
    if (up) dir.set(Math.cos(az), Math.sin(el) + 0.04, Math.sin(az) * 0.55).normalize();
    else dir.set(-0.3, 0.75, 0.45).normalize(); // moon
    this.sunDir.copy(dir);
    grey.copy(GREY).multiplyScalar(0.3 + 0.7 * (1 - (this.night ?? 0)));
    this.uniforms.zenith.value.copy(k.zenith).lerp(grey, rain * 0.75).multiplyScalar(1 - dim * 0.35);
    this.uniforms.horizon.value.copy(k.horizon).lerp(grey, rain * 0.6).multiplyScalar(1 - dim * 0.25);
    if (up) this.uniforms.sunDir.value.copy(dir); else this.uniforms.sunDir.value.set(0, -1, 0);
    this.uniforms.sunCol.value.copy(k.sun);
    this.night = 1 - Math.min(1, Math.max(0, (k.sunI - 0.35) / 1.6));
    this.uniforms.stars.value = Math.max(0, this.night - 0.5) * 2;
    this.sun.color.copy(k.sun);
    this.sun.intensity = k.sunI * (1 - dim * 0.3) * (1 - rain * 0.7);
    this.hemi.color.copy(k.hemiSky); this.hemi.groundColor.copy(k.hemiGround); this.hemi.intensity = k.hemiI * (1 - dim * 0.3);
    this.scene.environmentIntensity = k.env;
    this.scene.fog.color.copy(this.uniforms.horizon.value);
    this.scene.fog.near = 28 - dim * 10 - rain * 14; this.scene.fog.far = 105 - dim * 45 - rain * 40;
    // shadow camera follows the focus, snapped to texels so shadows don't shimmer
    const texel = 30 / this.sun.shadow.mapSize.x;
    const f = this.sun.target.position.copy(focus); f.x = Math.round(f.x / texel) * texel; f.z = Math.round(f.z / texel) * texel;
    this.sun.position.copy(f).addScaledVector(dir, 40);
    this.dome.position.copy(focus);
  }
}
