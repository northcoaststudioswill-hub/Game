// A fire, drawn: one upright card that turns to whoever looks, with the tongues, their colours and a few sparks worked out in the
// shader. It moves on the same twelve steps a second as everybody. The camp's fire and the braziers on the keep burn with it. OURS.
import * as THREE from 'three';
import { GLOBAL } from '../render/materials.js';

const card = new THREE.PlaneGeometry(1, 1); card.translate(0, 0.5, 0);
// w, h: how wide and how high the tongues may reach (metres); seed: so no two burn alike
export function flame({ w = 0.8, h = 0.95, seed = 0 } = {}) {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uTime: GLOBAL.uTime, uSize: { value: new THREE.Vector2(w, h) }, uSeed: { value: seed } },
    vertexShader: `uniform vec2 uSize; varying vec2 vP;
      void main() { float uK = length(modelMatrix[1].xyz); vP = vec2(position.x * 2.0, position.y); vec4 o = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec3 f = cameraPosition - o.xyz; f.y = 0.0; vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), normalize(f + vec3(1e-4))));
        gl_Position = projectionMatrix * viewMatrix * vec4(o.xyz + r * position.x * uSize.x * uK + vec3(0.0, position.y * uSize.y * uK, 0.0), 1.0); }`,
    fragmentShader: `uniform float uTime, uSeed; varying vec2 vP;
      float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float t = floor(uTime * 12.0) / 12.0 + uSeed * 7.3; vec2 p = vP;
        float sway = (n2(vec2(p.y * 1.6 - t * 1.7, uSeed)) - 0.5) * 0.7 * p.y; p.x += sway;
        float top = 0.36 + 0.62 * n2(vec2(p.x * 2.6 + uSeed * 3.0, t * 1.5)) * (1.0 - 0.55 * p.x * p.x);            // each tongue its own height, always changing
        float lick = n2(vec2(p.x * 4.2, p.y * 3.4 - t * 3.4)) * 0.65 + n2(vec2(p.x * 8.5, p.y * 6.5 - t * 5.2)) * 0.35;
        float y = p.y / top, wide = 0.74 * sqrt(max(0.0, 1.0 - y * 0.92)) * smoothstep(-0.12, 0.1, p.y);
        float d = (1.0 - abs(p.x) / max(wide, 0.02)) * 0.9 + 0.12 - max(0.0, y - 0.55) * 0.5 + (lick - 0.5) * (0.5 + y * 0.75);
        d *= step(p.y, top * 1.08); float aa = fwidth(d) + 0.02;
        float a = smoothstep(0.1, 0.1 + aa, d), mid = smoothstep(0.34, 0.34 + aa, d - y * 0.12), core = smoothstep(0.62, 0.62 + aa * 1.5, d - y * 0.32);
        vec3 c = mix(vec3(0.95, 0.2, 0.03), vec3(1.0, 0.47, 0.08), mid); c = mix(c, vec3(1.0, 0.86, 0.5), core);
        a *= mix(0.72, 0.96, mid); vec3 col = c * a * 1.15;
        for (int i = 0; i < 4; i++) { float k = float(i), u = fract(t * (0.35 + k * 0.07) + k * 0.37), s = floor(t * (0.35 + k * 0.07) + k * 0.37); vec2 q = vec2((h1(vec2(s, k)) - 0.5) * 0.8 + sin(u * 7.0 + k * 2.0) * 0.12, 0.25 + u * 0.75);
          float e = (1.0 - smoothstep(0.008, 0.02, length((vP - q) * vec2(0.42, 1.0)))) * (1.0 - u); col += vec3(1.0, 0.55, 0.16) * e; a = max(a, e * 0.8); }
        gl_FragColor = vec4(col, a * 0.8);   /* a little of what is behind it comes through and is lit */
        #include <colorspace_fragment>
      }`,
  });
  const f = new THREE.Mesh(card, m); f.name = 'flame'; f.castShadow = f.receiveShadow = false; f.renderOrder = 2; f.frustumCulled = false; return f;
}
