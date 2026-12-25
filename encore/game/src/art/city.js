// What you see through the shop windows: a gold morning over a city, cut from four flat inks.
import * as THREE from 'three';
import { U } from './ink.js';
export function createCity() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { csSun: U.csSun, csDown: U.csDown }, vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 csSun; uniform float csDown; float h(float x) { return fract(sin(x * 127.1) * 437.58); }
    float S(float e, float x) { float w = max(fwidth(x), 1e-5) * .75; return smoothstep(e - w, e + w, x); }
    void main() { vec3 n = normalize(d); float az = atan(n.x, n.z), el = n.y / max(length(n.xz), 1e-3);
      vec3 c = mix(vec3(1., .83, .47), vec3(1., .90, .62), S(.10, el)); c = mix(c, vec3(1., .955, .78), S(.26, el)); c = mix(c, vec3(.90, .94, .84), S(.62, el)); c = mix(c, vec3(.62, .80, .84), S(1.5, el));
      float s = acos(clamp(dot(n, csSun), -1., 1.)); c = mix(c, vec3(1., .93, .74), 1. - S(.20, s)); c = mix(c, vec3(1., .985, .93), 1. - S(.105, s));
      for (int k = 0; k < 3; k++) { float K = float(k), N = 34. - K * 9., x = az / 6.2832 * N + K * 7.3, i = floor(x), f = x - i, r = h(i + K * 31.), top = (.32 - K * .095) * (.45 + .75 * r) + .015; float roof = r > .72 ? max(0., .5 - abs(f - .5)) * .16 : r < .25 ? .035 * step(abs(f - .5), .22) : 0.; float in_ = 1. - S(top + roof, el);
        vec3 b = k == 0 ? vec3(1., .84, .56) : k == 1 ? vec3(.98, .74, .48) : vec3(.93, .62, .42); vec2 g = vec2(f * 7., el * 62. / (1. + K * .15)); float w = step(.28, fract(g.x)) * step(fract(g.x), .72) * step(.30, fract(g.y)) * step(fract(g.y), .74) * step(.52, h(floor(g.x) + floor(g.y) * 17. + i * 5.)); b = mix(b, k == 2 ? b * .72 : b * .86, w * step(el, top - .012)); c = mix(c, b, in_); }
      c = mix(vec3(.30, .15, .20), c, S(-.02, el)); c = mix(c, mix(vec3(.62, .24, .30), vec3(1., .66, .26), clamp(dot(c, vec3(.33)) * 1.5 - .5, 0., 1.)), csDown * .8); c = pow(c, vec3(2.2)); gl_FragColor = vec4(c, .5); }` });
  const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), m); dome.frustumCulled = false; dome.renderOrder = 50; dome.name = 'city'; return { dome };
}
