/**
 * What is seen of the plaza from indoors: the panes of a room show a picture of it, taken from where
 * the window really is, and looked up by direction, so it moves behind the glass as one walks about.
 * On High the picture is taken again several times a second while someone looks; on Low the panes show
 * the sky of the hour over a row of roofs instead. Also the light that falls in through them.
 */
import * as THREE from 'three';
import { OUT } from '../ambience.js';
import { SHARED } from '../look.js'; // Low draws straight to the screen: the grade runs in every shader

const TAN_Y = 1.1, ASPECT = 1.85, H = 480;
const AWAY = 24; // metres to the houses across the way: what makes the view shift as it should

export class View {
  constructor(renderer, float) {
    this.cam = new THREE.PerspectiveCamera(Math.atan(TAN_Y) * 360 / Math.PI, ASPECT, 0.3, 500);
    this.target = new THREE.WebGLRenderTarget(Math.round(H * ASPECT), H, { type: float ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: 0, generateMipmaps: false });
    this.u = {
      ...SHARED,
      tView: { value: this.target.texture }, uOn: { value: 0 }, uGain: { value: 1 }, uSky: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uTown: { value: 0 }, uSnow: { value: 0 }, uO: { value: new THREE.Vector3() }, uTilt: { value: new THREE.Vector2(1, 0) }, uWide: { value: 1 },
    };
    this.glass = new THREE.ShaderMaterial({
      uniforms: this.u, fog: false,
      vertexShader: 'varying vec3 vP; varying vec2 vUv; void main() { vUv = uv; vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }',
      fragmentShader: /* glsl */`uniform sampler2D tView; uniform float uOn, uWide, uGain, uTown, uSnow; uniform vec3 uSky, uLow, uO; uniform vec2 uTilt; varying vec3 vP; varying vec2 vUv;
        float h1(float n) { return fract(sin(n * 91.7) * 43758.5); }
        void main() {
          vec3 d = normalize(vP - cameraPosition); d = normalize(cameraPosition - uO + d * ${AWAY.toFixed(1)}); d = vec3(d.x, uTilt.x * d.y - uTilt.y * d.z, uTilt.x * d.z + uTilt.y * d.y); d.z = max(d.z, 0.12);
          vec2 t = vec2(-d.x, d.y) / d.z; // the plaza lies toward +z of every room
          t += 0.0012 * vec2(sin(vP.y * 17.0 + vP.x * 5.0), sin(vP.x * 13.0 - vP.y * 5.0)); // old glass
          vec3 c;
          if (uOn > 0.5) { vec2 q = t * uWide / vec2(${(TAN_Y * ASPECT).toFixed(3)}, ${TAN_Y.toFixed(3)}); c = texture2D(tView, clamp(q * 0.5 + 0.5, 0.004, 0.996)).rgb; }
          else {
            c = mix(uLow, uSky, smoothstep(-0.05, 0.35, t.y));
            float x = t.x * 7.0, n = floor(x), f = fract(x), top = -0.02 + 0.10 * h1(n) + 0.07 * (1.0 - abs(f - 0.5) * 2.0) * step(0.4, h1(n + 7.0));
            if (t.y < top) { c = mix(uLow * vec3(0.62, 0.5, 0.45), uLow * vec3(0.8, 0.72, 0.6), h1(n + 3.0)); vec2 w = fract(vec2(f * 3.0, t.y * 13.0)); if (w.x > 0.32 && w.x < 0.68 && w.y > 0.25 && w.y < 0.75 && h1(n * 3.0 + floor(f * 3.0) + floor(t.y * 13.0) * 5.0) > 0.45) c += vec3(1.3, 0.62, 0.2) * uTown; }
          }
          vec2 e = min(vUv, 1.0 - vUv); float dirt = smoothstep(0.0, 0.10, min(e.x, e.y));
          c = c * uGain * mix(0.62, 1.0, dirt) + 0.02 * (1.0 - dirt);
          c = mix(c, vec3(0.75, 0.82, 0.9) * (0.25 + dot(uSky, vec3(0.4))), uSnow * (1.0 - smoothstep(0.0, 0.07, e.y + 0.02 * sin(vUv.x * 20.0))) * step(vUv.y, 0.5));
          gl_FragColor = vec4(min(c, vec3(9.0)), 1.0);${OUT}
        }`,
    });
    this.beam = new THREE.ShaderMaterial({
      uniforms: { ...SHARED, uCol: { value: new THREE.Color() } }, fog: false, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float a; varying float vA; varying vec2 vUv; void main() { vA = a; vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uCol; varying float vA; varying vec2 vUv; void main() { vec2 e = smoothstep(0.0, 0.16, min(vUv, 1.0 - vUv)); gl_FragColor = vec4(uCol * vA * e.x * e.y, 1.0);${OUT} }`,
    });
  }

  /** Panes facing into the room (-z) at depth z: rects [cx, y0, w, h]. */
  panes(space, rects, z) {
    const pos = [], uv = [], idx = [], n = [];
    rects.forEach(([cx, y, w, h], i) => { for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push(space.o.x + cx + w / 2 - u * w, y + v * h, space.o.z + z); uv.push(u, v); n.push(0, 0, -1); } const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, this.glass); m.name = 'glass'; m.matrixAutoUpdate = false; return m;
  }
  /** Daylight through the same panes: a patch on the floor and a faint shaft down to it. */
  beams(space, rects, z, { drop = 1.0, side = 0.35 } = {}) {
    const pos = [], uv = [], a = [], idx = [];
    const quad = (p, al) => { const b = pos.length / 3; p.forEach((q, i) => { pos.push(space.o.x + q[0], q[1], space.o.z + q[2]); a.push(al[i]); }); uv.push(0, 0, 1, 0, 1, 1, 0, 1); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    for (const [cx, y, w, h] of rects) {
      const F = (x, yy) => { const t = yy / drop; return [x + side * t, 0.02, z - t]; }, x0 = cx - w / 2, x1 = cx + w / 2;
      quad([F(x0, y), F(x1, y), F(x1, y + h), F(x0, y + h)], [1, 1, 0.8, 0.8]);
      for (let i = 0; i < 5; i++) { const x = x0 + ((i + 0.5) / 5) * w, f0 = F(x, y), f1 = F(x, y + h); quad([[x, y, z], [x, y + h, z], f1, f0], [0.16, 0.16, 0.03, 0.03]); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 1)); g.setIndex(idx);
    const m = new THREE.Mesh(g, this.beam); m.name = 'daylight'; m.renderOrder = 2; m.matrixAutoUpdate = false; return m;
  }

  /** Photograph the plaza from a point, looking the way a building faces. The scene must be lit for outdoors. */
  take(renderer, scene, at, yaw, tilt = -0.05) {
    const c = this.cam, was = renderer.getRenderTarget(), sh = renderer.shadowMap.autoUpdate;
    c.position.copy(at); c.rotation.set(tilt, yaw + Math.PI, 0, 'YXZ'); c.updateMatrixWorld();
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(this.target); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(was);
    renderer.shadowMap.autoUpdate = sh; this.u.uOn.value = 1;
  }
}

/** Flames: one card that turns to the camera. */
export function fire(space, x, y, z, w, h) {
  const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...SHARED, uAt: { value: space.p(x, z, y) }, uSize: { value: new THREE.Vector2(w, h) }, uHeat: { value: 0 }, uT: { value: 0 } }, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'uniform vec3 uAt; uniform vec2 uSize; varying vec2 vUv; void main() { vUv = uv; vec2 d = normalize(cameraPosition.xz - uAt.xz); vec3 r = vec3(d.y, 0.0, -d.x); vec3 p = uAt + r * position.x * uSize.x + vec3(d.x, 0.0, d.y) * 0.08; p.y += position.y * uSize.y; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
    fragmentShader: /* glsl */`uniform float uHeat, uT; varying vec2 vUv;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec2 p = vec2(vUv.x * 2.0 - 1.0, vUv.y); float q = n(vec2(p.x * 2.6, p.y * 2.2 - uT * 2.3)) * 0.65 + n(vec2(p.x * 6.0, p.y * 4.5 - uT * 4.1)) * 0.35;
        p.x += (q - 0.5) * 0.7 * p.y; float tongues = 0.55 + 0.45 * sin(p.x * 7.0 + sin(uT * 1.3) * 1.5);
        float f = (1.0 - abs(p.x) * 1.12) - p.y * (1.55 - 0.75 * tongues) - (q - 0.4) * 1.1 * p.y; f = smoothstep(0.0, 0.55, f) * smoothstep(0.0, 0.05, p.y);
        gl_FragColor = vec4(mix(vec3(1.5, 0.30, 0.03), vec3(2.6, 1.35, 0.36), f * f) * f * 1.5 * uHeat, 1.0);${OUT} }`,
  }));
  m.name = 'fire'; m.frustumCulled = false; m.renderOrder = 3; return m;
}
