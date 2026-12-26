// The sky of the poster: flat bands from turquoise to cream, broad rays round the sun, a few paper clouds.
import * as THREE from 'three';
import { U } from './light.js';
export function createSky() {
  const u = { ...U, uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uDisc: { value: new THREE.Color() }, uSet: { value: 0 }, uPhoto: { value: 0 }, uTorn: { value: 0 }, uRainbow: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: /* glsl */`
varying vec3 d;
void main() {
  d = position;
  vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.);
  gl_Position = p.xyww;
}`,
    fragmentShader: /* glsl */`
varying vec3 d;
uniform vec3 uSky, uTop, uMid, uLow, uDisc;
uniform float uTime, uSet, uPhoto, uTorn, uRainbow;
float h2(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
float soft(float e, float x, float w) { return smoothstep(e - w, e + w, x); }
float edge(float e, float x) { float w = max(fwidth(x), 1e-4); return smoothstep(e - w, e + w, x); }
void main() {
  vec3 n = normalize(d);
  float e = n.y, az = atan(n.x, n.z);
  float s = acos(clamp(dot(n, uSky), -1., 1.));
  // five flat bands
  float b = clamp(e * 1.25 + .035 * sin(az * 3. + 1.), 0., 1.) * 5.;
  float f = (floor(b) + soft(.5, fract(b), max(fwidth(b), 1e-4))) / 5.;
  vec3 c = f < .4 ? mix(uLow, uMid, f / .4) : mix(uMid, uTop, (f - .4) / .6);
  // rays
  vec3 side = normalize(cross(uSky, vec3(0., 1., 0.))), up = cross(side, uSky);
  float ang = atan(dot(n, up), dot(n, side)) / 6.2832 * 18. + uTime * .012;
  c = mix(c, mix(c, uLow, .30), soft(.5, abs(fract(ang) - .5) * 2., clamp(.02 / max(sin(s), .04), .004, .5)) * smoothstep(1.7, .3, s));
  // sun: disc and one ring
  float R = mix(mix(.055, .115, uSet), .150, uPhoto);
  c = mix(c, uDisc, (1. - edge(R * 1.55, s)) * .45);
  c = mix(c, uDisc, 1. - edge(R, s));
  // after the rain: seven flat bands, opposite the sun
  if (uRainbow > .01) {
    float rb = (acos(clamp(dot(n, normalize(vec3(-uSky.x, -.10, -uSky.z))), -1., 1.)) - .62) / .15;
    if (rb > 0. && rb < 1. && e > 0.) {
      float i = floor(rb * 6.);
      vec3 band = i < 1. ? vec3(.36, .30, .72) : i < 2. ? vec3(.16, .50, .80) : i < 3. ? vec3(.30, .72, .52) : i < 4. ? vec3(1., .82, .28) : i < 5. ? vec3(.98, .55, .22) : vec3(.90, .28, .22);
      c = mix(c, band, .8 * uRainbow);
    }
  }
  // the mistral tears the clouds into long flat strokes
  if (uTorn > .01) {
    float s1 = n2(vec2(az * 3. - uTime * .06, e * 34.)), s2 = n2(vec2(az * 9. - uTime * .11, e * 60.));
    c = mix(c, vec3(1., .98, .93), edge(.74, s1 * .75 + s2 * .25) * smoothstep(.03, .12, e) * smoothstep(.75, .4, e) * uTorn);
  }
  // paper clouds, flat underneath
  for (int i = 0; i < 2; i++) {
    float k = float(i), y0 = .10 + k * .13 + uPhoto * .16, x = az * (2.2 + k) + k * 7. + uTime * .004;
    float top = (n2(vec2(x * 1.4, k * 9.)) - .52) * .34 + (n2(vec2(x * 6., k * 5.)) - .5) * .05;
    float in_ = (1. - uTorn) * edge(0., e - y0) * (1. - edge(top, e - y0));
    c = mix(c, mix(vec3(1., .97, .90), uLow, uSet * .6), in_);
    c = mix(c, mix(uMid, vec3(1.), .55), in_ * (1. - edge(top * .32, e - y0)));
  }
  c = mix(uLow, c, step(0., e));
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), m);
  mesh.frustumCulled = false; mesh.renderOrder = -10; mesh.name = 'sky';
  return { mesh, u };
}
