// Bare sky: one gradient, a few razor-thin strata, and a red sun with a hard edge. Stars only at the very end.
import * as THREE from 'three';
import { U } from './light.js';
export function createSky() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...U }, vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }', fragmentShader: `varying vec3 d; uniform vec3 uSun, uRed; uniform float uDusk, uNight, uTime; uniform sampler2D uCrust;
    void main() { vec3 n = normalize(d); float e = n.y; vec3 lo = mix(vec3(.80, .715, .675), vec3(.62, .30, .255), uDusk * .75), mid = mix(vec3(.56, .515, .50), vec3(.27, .20, .205), uDusk), hi = mix(vec3(.30, .275, .285), vec3(.055, .045, .055), uDusk);
      vec3 c = mix(lo, mid, smoothstep(0., .22, e)); c = mix(c, hi, smoothstep(.16, .85, e)); float az = atan(n.x, n.z);
      for (int i = 0; i < 4; i++) { float f = float(i), h = .035 + f * .034 + f * f * .004, w = texture2D(uCrust, vec2(az * (.55 + f * .2) + f * .37 + uTime * .0007, f * .21)).a - .5; float b = smoothstep(.0035 + .010 * max(0., w), 0., abs(e - h - w * .010)) * smoothstep(-.02, .10, w); c = mix(c, i == 1 ? mix(uRed, c, .55) : hi, b * (.55 - f * .08)); }
      float s = acos(clamp(dot(n, uSun), -1., 1.)), R = .082 + .03 * uDusk, a = fwidth(s) + 1e-5; c = mix(uRed * mix(1.12, .95, uDusk), c, smoothstep(R - a, R + a, s)); c = mix(c, lo * .72, smoothstep(.002, -.001, e));
      if (uNight > .001) { vec3 nc = mix(vec3(.018, .018, .026), vec3(.004, .004, .008), smoothstep(0., .7, e)); vec2 q = n.xz / (e + .35) * 130.; vec2 id = floor(q); float h = fract(sin(dot(id, vec2(12.9, 78.2))) * 43758.5), r = length(fract(q) - .5); nc += step(.986, h) * smoothstep(.32, .05, r) * smoothstep(.02, .2, e) * (.4 + .6 * fract(h * 91.)); c = mix(c, nc, uNight); }
      gl_FragColor = vec4(c * .985 + .015 * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) * c, 1.);\n#include <colorspace_fragment>\n}` });
  const o = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), m); o.frustumCulled = false; o.renderOrder = 50; o.name = 'sky'; return o;
}
