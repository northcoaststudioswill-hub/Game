/**
 * Small moving things that make the air visible. All of it is drawn by the graphics card from fixed
 * seeds: nothing is simulated or uploaded per frame, and each kind is one draw.
 *
 *   leaves      drift down over the plaza, more as the season turns
 *   motes       dust that catches a low sun, and sparks that hang around the Heartwell at night
 *   smoke       from the chimneys, thicker in the cold ends of the day
 *   contact     a soft dark spot under every pair of feet, for overcast light and Low quality
 */
import * as THREE from 'three';
import { SHARED, HAZE } from './look.js';
import { STILL_VERT } from './still/glsl.js';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** One set of values for every particle shader: the light of the moment. */
export const AIR = {
  uTime: { value: 0 }, uSunCol: { value: new THREE.Color() }, uAmbient: { value: new THREE.Color() }, uHeart: { value: 0 }, uPx: { value: 800 },
};
export const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const airMaterial = (o) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, ...o, uniforms: { ...SHARED, ...AIR, ...o.uniforms } });

/** A quad drawn n times, with one vec4 seed each. */
function quads(n, seed = () => Math.random()) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => seed(i)), 4));
  g.instanceCount = n;
  return g;
}
const eye = new THREE.Vector3();
const put = (scene, geo, mat, order) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m; };

export class Ambience {
  constructor(scene, world) {
    this.world = world;
    this.leaves = put(scene, quads(90), airMaterial({
      side: THREE.DoubleSide, uniforms: { uAmount: { value: 1 } },
      vertexShader: /* glsl */`attribute vec4 seed; uniform float uTime, uAmount; varying vec2 vP; varying vec3 vC, vRay; varying float vL;
        void main() {
          vec3 box = vec3(30.0, 7.0, 30.0);
          float t = uTime * (0.8 + seed.w * 0.5), sway = seed.x * 40.0 + t;
          vec3 p = seed.xyz * box + vec3(uTime * 0.55 + sin(sway) * 0.7, -t * 0.42, uTime * 0.2 + cos(sway * 0.8) * 0.6);
          p.xz = mod(p.xz - cameraPosition.xz, box.xz) - box.xz * 0.5 + cameraPosition.xz;
          p.y = mod(p.y, box.y); float down = smoothstep(0.35, 0.0, p.y - 0.02); p.y = max(p.y - 0.3, 0.018); // rests a moment on the stones
          float a = sway * 1.6 * (1.0 - down) + seed.w * 6.0, b = mix(sin(sway * 1.3) * 1.2, 1.5708, down);
          vec2 q = position.xy * (0.045 + 0.035 * seed.w) * step(seed.w * 0.999, uAmount) * smoothstep(7.0, 6.2, p.y);
          vec3 u = vec3(cos(a), 0.0, sin(a)), w = vec3(-sin(a) * sin(b), cos(b), cos(a) * sin(b));
          vec3 pos = p + u * q.x + w * q.y; vRay = pos - cameraPosition; vP = position.xy;
          vL = 0.45 + 0.55 * abs(dot(normalize(cross(u, w)), uHazeC.xyz));
          vC = mix(mix(vec3(0.50, 0.20, 0.05), vec3(0.55, 0.36, 0.08), seed.z), vec3(0.28, 0.09, 0.04), step(0.75, seed.x));
          if (stopped(pos.xz)) pos.y = -50.0; // nothing falls in the Stillness
          gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.0);
        }`.replace('void main', STILL_VERT + '\nvoid main').replace('varying float vL;', 'varying float vL; uniform vec4 uHazeC;'),
      fragmentShader: /* glsl */`uniform vec3 uSunCol, uAmbient; varying vec2 vP; varying vec3 vC, vRay; varying float vL; ${HAZE}
        void main() { float w = (1.0 - vP.y * vP.y) * (0.62 + 0.2 * vP.y); if (abs(vP.x) > w) discard;
          vec3 c = vC * (1.0 - 0.35 * smoothstep(0.08, 0.0, abs(vP.x))) * (uSunCol * vL + uAmbient);
          gl_FragColor = vec4(mix(c, hazeColor(normalize(vRay)), hazeAmount(vRay)), 1.0); ${OUT} }`,
    }), 1);

    const mg = quads(150);
    this.motes = put(scene, mg, airMaterial({
      blending: THREE.AdditiveBlending, uniforms: { uAmount: { value: 0 }, uSpark: { value: 0 } },
      vertexShader: /* glsl */`attribute vec4 seed; uniform float uTime, uAmount, uSpark; uniform vec3 uSunCol; uniform vec4 uHazeC; varying vec2 vP; varying vec3 vC;
        void main() {
          vec3 pos, c; float size, t = uTime;
          if (seed.w > 0.55) { // dust, near the camera
            vec3 box = vec3(11.0, 4.0, 11.0);
            pos = seed.xyz * box + vec3(t * 0.10 + sin(t * 0.5 + seed.x * 30.0) * 0.3, t * 0.03 + sin(t * 0.37 + seed.z * 30.0) * 0.2, cos(t * 0.41 + seed.y * 30.0) * 0.3);
            pos = mod(pos - cameraPosition, box) - box * 0.5 + cameraPosition;
            vec3 r = pos - cameraPosition; float l = length(r), s = max(dot(r / l, uHazeC.xyz), 0.0);
            c = uSunCol * uAmount * (0.05 + 0.9 * s * s * s) * smoothstep(5.5, 3.0, l) * smoothstep(0.5, 1.2, l); size = 0.0075;
          } else { // sparks rising off the core
            float life = fract(t * (0.035 + seed.x * 0.03) + seed.y), a = seed.z * 6.283 + life * 2.5 * (seed.x - 0.5) + t * 0.05, r = 1.2 + 3.6 * life * (0.3 + seed.x);
            pos = vec3(cos(a) * r, 2.2 + life * 6.0, sin(a) * r) + vec3(sin(t + seed.x * 40.0), 0.0, cos(t * 0.9 + seed.z * 40.0)) * 0.15;
            c = vec3(1.0, 0.46, 0.13) * uSpark * 2.4 * smoothstep(0.0, 0.1, life) * smoothstep(1.0, 0.5, life) * (0.6 + 0.4 * sin(t * 5.0 + seed.x * 90.0)); size = 0.02;
          }
          vP = position.xy; vC = c; vec4 v = viewMatrix * vec4(pos, 1.0); v.xy += position.xy * max(size, -v.z * 0.0011); gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: `varying vec2 vP; varying vec3 vC; void main() { float a = max(0.0, 1.0 - dot(vP, vP)); gl_FragColor = vec4(vC * a * a, 1.0); ${OUT} }`,
    }), 4);

    // chimneys: the world says where they are, or else a guess at the ridge of each house
    const ch = world.chimneys?.length ? world.chimneys : world.buildings.filter((b) => b.pos).map((b, i) => {
      const lx = ((i * 0.37) % 1 - 0.5) * (b.width - 3); return { x: b.pos.x + Math.cos(b.yaw) * lx - Math.sin(b.yaw) * 4.5, y: b.floors * 3.3 + 4, z: b.pos.z - Math.sin(b.yaw) * lx - Math.cos(b.yaw) * 4.5 };
    });
    const PUFFS = 7, list = ch.slice(0, 48), sg = quads(list.length * PUFFS, (i) => { const k = i >> 2, c = list[Math.floor(k / PUFFS)]; return [c.x, c.y, c.z, (k % PUFFS) / PUFFS + Math.floor(k / PUFFS)][i & 3]; });
    this.smoke = put(scene, sg, airMaterial({
      uniforms: { uAmount: { value: 0 } },
      vertexShader: /* glsl */`attribute vec4 seed; uniform float uTime, uAmount; varying vec2 vP; varying vec3 vRay; varying float vA, vS; ${STILL_VERT}
        void main() {
          bool st = stopped(seed.xz); float T = st ? 90.0 : uTime; // smoke that has stopped stands there
          float id = floor(seed.w), r = fract(sin(id * 78.23) * 43758.5), life = fract(seed.w + T * 0.055 + r);
          float on = step(r, 0.3 + 0.6 * uAmount), h = life * (3.8 + 2.0 * r);
          vec3 p = seed.xyz + vec3(h * h * 0.10 + sin(T * 0.4 + life * 6.0 + r * 9.0) * 0.25 * life, h, h * h * 0.035);
          float s = (0.28 + 1.25 * life) * on; vS = life * 7.0 + r * 20.0; vP = position.xy;
          vA = smoothstep(0.0, 0.12, life) * pow(1.0 - life, 1.4) * (0.22 + 0.3 * uAmount) * (st ? 1.7 : 1.0);
          vec4 v = viewMatrix * vec4(p, 1.0); v.xy += position.xy * s; vRay = p - cameraPosition; gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: /* glsl */`uniform vec3 uSunCol, uAmbient; varying vec2 vP; varying vec3 vRay; varying float vA, vS; ${HAZE}
        void main() { float a = atan(vP.y, vP.x), l = length(vP) * (1.0 + 0.12 * sin(a * 3.0 + vS) + 0.08 * sin(a * 5.0 - vS * 1.7));
          float k = smoothstep(1.0, 0.15, l) * vA; vec3 c = 0.6 * (uAmbient * 1.1 + uSunCol * (0.45 + 0.35 * clamp(dot(vec3(vP, 0.3), vec3(0.2, 0.9, 0.3)), -0.5, 1.0)));
          gl_FragColor = vec4(mix(c, hazeColor(normalize(vRay)), hazeAmount(vRay)), k); ${OUT} }`,
    }), 3);

    // contact spots
    this.max = 26;
    const cg = new THREE.InstancedBufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 1, 1, 0, 1, 1, 0, -1, -1, 0, -1]), 3)); cg.setIndex([0, 1, 2, 0, 2, 3]);
    this.spot = new THREE.InstancedBufferAttribute(new Float32Array(this.max * 4), 4); this.spot.setUsage(THREE.DynamicDrawUsage); cg.setAttribute('spot', this.spot); cg.instanceCount = 0;
    this.contact = put(scene, cg, airMaterial({
      uniforms: { uAmount: { value: 0.4 }, uCast: { value: new THREE.Vector4() } }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      // uCast: which way shadows fall, how long, how dark (Low quality, where people aren't in the shadow map). vQ: metres along and across that way
      vertexShader: `attribute vec4 spot; uniform vec4 uCast; varying vec2 vQ; varying float vA, vR; void main() { float s = sign(spot.w) * 0.5 + 0.5; vR = spot.z; vA = s;
        vQ = vec2(position.x > 0.0 ? max(spot.z, uCast.z * s + 0.35) : -spot.z, position.z * spot.z); vec2 d = uCast.xy, q = d * vQ.x + vec2(-d.y, d.x) * vQ.y;
        gl_Position = projectionMatrix * viewMatrix * vec4(q.x + spot.x, abs(spot.w) - 10.0 + 0.014, q.y + spot.y, 1.0); }`,
      fragmentShader: `uniform float uAmount; uniform vec4 uCast; varying vec2 vQ; varying float vA, vR; void main() { float l = max(0.0, 1.0 - dot(vQ, vQ) / (vR * vR)), t = clamp(vQ.x / max(uCast.z, 0.1), 0.0, 1.0);
        float d = length(vec2(vQ.x - clamp(vQ.x, 0.0, uCast.z), vQ.y)), w = mix(0.17, 0.24, smoothstep(0.0, 0.5, t)) * mix(1.0, 0.62, smoothstep(0.72, 0.86, t));
        float k = max(l * l * uAmount, uCast.w * vA * (1.0 - smoothstep(w * 0.45, w * 1.35, d)) * (1.0 - 0.45 * t)); if (k < 0.004) discard; gl_FragColor = vec4(0.012, 0.012, 0.028, k); }`,
    }), 0);
  }

  /** sky, camera, bodies: [Player, ...Citizens]; day, hour, rain, snow; low: no shadow map this frame. */
  update({ sky, camera, bodies, day, hour, rain, snow, reserve, low, indoors = false, px = 800 }) {
    AIR.uPx.value = px;
    const D = sky.sunDir, flat = Math.hypot(D.x, D.z) || 1, cast = low && !indoors ? Math.min(0.42, sky.sun.intensity * 0.16) : 0;
    this.contact.material.uniforms.uCast.value.set(-D.x / flat, -D.z / flat, cast > 0.01 ? Math.min(3.6, 1.6 * flat / D.y) : 0, cast); this._n = (this._n || 0) + 1;
    AIR.uTime.value = (performance.now() / 1000) % 3600;
    const k = 1 / Math.PI;
    AIR.uSunCol.value.copy(sky.sun.color).multiplyScalar(sky.sun.intensity * k);
    AIR.uAmbient.value.copy(sky.uniforms.zenith.value).multiplyScalar(sky._skyGain * 0.55).add(sky.hemi.color.clone().multiplyScalar(sky.hemi.intensity * 0.35)).addScalar(0.01);
    this.leaves.material.uniforms.uAmount.value = (0.25 + 0.75 * smooth(5, 60, day)) * (1 - 0.8 * smooth(80, 95, day)) * (1 - snow * 0.7);
    const L = sky.sunDir.y, golden = smooth(0.62, 0.2, L) * (1 - sky.night) * (1 - rain);
    const M = this.motes.material.uniforms; M.uAmount.value = golden * 0.9 + 0.12 * (1 - rain) * (1 - sky.night); M.uSpark.value = (low ? 0.6 : 1) * (0.15 + 0.85 * sky.night) * Math.min(1, reserve * 1.2 + 0.08);
    const cold = Math.max(smooth(10, 6, hour), smooth(16, 19.5, hour)) * (1 - smooth(23, 24, hour)); this.smoke.material.uniforms.uAmount.value = Math.min(1, 0.25 + 0.6 * cold + 0.3 * smooth(60, 95, day));
    const a = this.spot.array, cp = camera.position; let n = 0;
    for (const b of bodies) {
      if (n >= this.max) break;
      const B = b.body; if (!B || b.awake === false || B.visible === false) continue;
      const d = Math.hypot(b.pos.x - cp.x, b.pos.z - cp.z); if (d > 40) continue;
      a[n * 4] = b.pos.x; a[n * 4 + 1] = b.pos.z; a[n * 4 + 2] = 0.46;
      // someone standing in a house's shade throws no shadow of their own; looked up twice a second
      if (cast && (b._sunny === undefined || (this._n + n * 7) % 30 === 0)) b._sunny = this.world.rayLimit(eye.set(b.pos.x, b.pos.y + 1.1, b.pos.z), D.x, D.y, D.z, 40, 0) > 39;
      a[n * 4 + 3] = (cast && b._sunny ? 1 : -1) * (10 + b.pos.y); n++;
    }
    this.contact.geometry.instanceCount = n; this.spot.needsUpdate = true;
    this.contact.material.uniforms.uAmount.value = low ? 0.62 : 0.34 + 0.2 * rain;
  }
}
