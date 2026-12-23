// A sounding post: a foot of two steps, a stem, and two tall prongs with a slot of air between them, like a fork for
// tuning by. Fired clay, a line of teal round it above the hand, and a pale hollow at one side where it was struck.
// All six are one geometry; the light that stands in the slot of a woken one is one more.

import * as THREE from 'three';
import { TAU, lerp, smoothstep } from '../../core/math.js';
import { ROW, stratify, gridSurface, mergeSed } from '../../world/strata.js';
import { prism, rect } from '../../world/sedgen.js';
import { bedOf } from '../sites/house/roof.js';

export const TALL = 6.7, SLOT = [2.35, 6.45], HAND = 1.18, FOOT = 0.42;
const sg = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);

export function postGeometry(strata) {
  const out = [], teal = bedOf(strata, ROW.ARCH, 'turquoise');
  out.push(prism(strata, { row: ROW.ARCH, outline: rect(0, 0, 0.92, 0.8, 0), y0: -1.1, y1: 0.2, rowH: 0.12, maxSeg: 0.3, amp: 0.02, erosion: 0.03, fracture: 0.04, seed: 9101, coord: (p) => p.y * 0.9 + 4.2 }));
  out.push(prism(strata, { row: ROW.ARCH, outline: rect(0, 0, 0.62, 0.55, 0), y0: 0.1, y1: FOOT, rowH: 0.1, maxSeg: 0.25, amp: 0.016, erosion: 0.024, seed: 9102, coord: (p) => p.y * 0.9 + 2.4 }));
  const coord = (p) => (p.y > 1.86 && p.y < 2.02 ? teal : p.y * 0.52 + 1.1);
  // (u runs clockwise from above, so that the faces look outward)
  // the stem, worn hollow at the hand's height on the road's side (+z)
  { const nu = 20, nv = 26, g = gridSurface(nu, nv, (u, v, o) => { const y = lerp(FOOT - 0.06, 2.62, v), a = -u * TAU, w = lerp(0.36, 0.33, v) + 0.05 * smoothstep(0.7, 1, v), d = lerp(0.31, 0.27, v), c = Math.cos(a), s = Math.sin(a), worn = 0.075 * Math.exp(-(((y - HAND) / 0.2) ** 2)) * Math.pow(Math.max(0, s), 2.5); return o.set(sg(c, 0.62) * w, y, sg(s, 0.62) * d - worn); }, { wrapU: true });
    out.push(stratify(g, strata, { row: ROW.ARCH, amp: 0.016, erosion: 0.022, fullH: true, seed: 9103, coord: (p) => { const k = Math.exp(-(((p.y - HAND) / 0.17) ** 2)) * smoothstep(0.02, 0.2, p.z); return k > 0.45 ? bedOf(strata, ROW.ARCH, 'cream', 1) : coord(p); } })); }
  // the prongs: they leave the stem together, part, and stand straight; cut on a slant at the top, one longer
  for (const s of [-1, 1]) {
    const top = s < 0 ? TALL : TALL - 0.34, nu = 14, nv = 22;
    const g = gridSurface(nu, nv, (u, v, o) => {
      const f = Math.min(1, v / 0.94), cap = v > 0.94 ? 1 - (v - 0.94) / 0.06 : 1, a = -u * TAU, y0 = lerp(2.3, top, f), part = smoothstep(2.3, 2.95, y0), w = lerp(0.135, 0.12, f) * cap, d = lerp(0.25, 0.2, f) * cap, x = s * lerp(0.17, 0.262, part);
      const px = sg(Math.cos(a), 0.55) * w; return o.set(x + px, y0 + (f >= 0.999 ? px * s * -0.9 * 1 : 0), sg(Math.sin(a), 0.55) * d);
    }, { wrapU: true });
    out.push(stratify(g, strata, { row: ROW.ARCH, amp: 0.01, erosion: 0.016, fullH: true, seed: 9104 + s, coord }));
  }
  return mergeSed(out);
}

/** The light in the slot, and what it does to the air when the post sounds: a note standing in it, so many swells to
 *  its height (aN). One quad a post, turned to the eye about the upright; uL its light, uK how hard it is sounding. */
export function slotLight(posts) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const n = posts.length, at = new Float32Array(n * 3), aN = new Float32Array(n), aK = new Float32Array(n * 2); posts.forEach((p, i) => { at.set([p.x, p.y, p.z], i * 3); aN[i] = p.nodes; });
  g.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 3)); g.setAttribute('aN', new THREE.InstancedBufferAttribute(aN, 1)); const k = new THREE.InstancedBufferAttribute(aK, 2); k.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aK', k); g.instanceCount = n;
  const mat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uNight: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aAt; attribute float aN; attribute vec2 aK; varying vec2 vP; varying float vN; varying vec2 vK; varying float vW;
      void main() { vec3 e = cameraPosition - aAt; float d = length(e.xz); vec2 r = vec2(e.z, -e.x) / max(d, 0.01); float w = 0.75 + 0.9 * aK.y + d * 0.009; vW = w;
        vec3 p = aAt + vec3(r.x * position.x * w, ${SLOT[0].toFixed(2)} - 0.5 + position.y * ${(SLOT[1] - SLOT[0] + 1.3).toFixed(2)}, r.y * position.x * w); vP = vec2(position.x * w, (position.y * ${(SLOT[1] - SLOT[0] + 1.3).toFixed(2)} - 0.5) / ${(SLOT[1] - SLOT[0]).toFixed(2)}); vN = aN; vK = aK; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uT; uniform float uNight; varying vec2 vP; varying float vN; varying vec2 vK; varying float vW;
      void main() { float h = vP.y, in01 = smoothstep(-0.12, 0.04, h) * (1.0 - smoothstep(0.96, 1.16, h)), x = abs(vP.x), s = sin(3.14159 * vN * clamp(h, 0.0, 1.0));
        float swing = s * (0.05 + 0.34 * vK.y) * sin(uT * 9.0), wd = 0.035 + vW * 0.03, core = exp(-pow((vP.x - swing) / wd, 2.0)) + 0.6 * exp(-pow((vP.x + swing) / wd, 2.0)), halo = exp(-x * x / (vW * vW * 0.16)) * (0.3 + 0.25 * s * s);
        float a = in01 * ((core * (0.5 + 0.5 * s * s) + halo * (0.35 + 0.65 * uNight)) * (vK.x * (0.5 + 0.5 * uNight) + vK.y)); a *= 1.0 - smoothstep(0.8, 1.0, x / vW); if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(1.0, 0.66, 0.28), vec3(1.0, 0.9, 0.66), clamp(core * 0.6, 0.0, 1.0)) * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 8; m.name = 'low-post-light'; m.visible = false; return { m, k, u: mat.uniforms };
}
