// world-sky.js (hollis): shared fog, sky dome with the broken orbital ring, and the brine water.
import * as THREE from 'three';
import { SUN, WATER } from './world-ground.js';

// One fog for every material: thinner with height, warmer towards the sun. fog.near carries the sun glow, fog.far the distance scale.
// It mixes before tone mapping, so it lands on exactly the colour the sky uses at the horizon.
const sv = `vec3(${SUN.x.toFixed(3)}, ${SUN.y.toFixed(3)}, ${SUN.z.toFixed(3)})`, C = THREE.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\nvFogW = transpose(mat3(viewMatrix)) * mvPosition.xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor; varying vec3 vFogW; uniform float fogNear, fogFar;\n#endif';
C.fog_fragment = '';
C.tonemapping_fragment = `#ifdef USE_FOG
float fD = length(vFogW), fY = max(0., vFogW.y + cameraPosition.y); vec3 fV = vFogW / max(fD, .001);
float fA = 1. - exp(-max(0., fD - 8.) / fogFar * (.24 + .76 * exp(-fY / 46.)));
vec3 fC = fogColor * (1. + fogNear * vec3(1.05, .72, .36) * pow(max(0., dot(fV, normalize(${sv} * vec3(1., .5, 1.)))), 5.)); gl_FragColor.rgb = mix(gl_FragColor.rgb, fC, fA);
#endif
` + C.tonemapping_fragment;
const NOISE = 'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }';

export function makeSky(scene, cur) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { zen: { value: cur.zen }, hor: { value: cur.hor }, sc: { value: cur.sun }, glow: { value: 0 }, night: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 zen, hor, sc; uniform float glow, night, t; ${NOISE}
void main(){ vec3 v = normalize(d), S = ${sv}; float y = max(v.y, 0.), a = atan(v.x, v.z); vec3 c = mix(hor, zen, pow(1. - exp(-y * 3.1), 1.15)); float s = max(0., dot(v, normalize(S * vec3(1., .5, 1.))));
c *= 1. + glow * vec3(1.05, .72, .36) * pow(s, 5.) * exp(-y * 2.2); float cl = n(vec2(a * 5. + t * .004, y * 34.)) * .6 + n(vec2(a * 13. - t * .006, y * 80.)) * .4; c = mix(c, c * 1.22 + sc * .07, smoothstep(.5, .8, cl) * smoothstep(.02, .1, y) * smoothstep(.62, .16, y) * .5); c = mix(c, c * .85, smoothstep(.45, .12, cl) * smoothstep(.02, .14, y) * .4);
float k = dot(v, S); c += sc * glow * (smoothstep(.99935, .9996, k) * 5. + pow(max(k, 0.), 420.) * .8);
// the ring: a segmented band with a gap where it broke
vec3 ax = normalize(vec3(.46, .5, -.73)); float r = dot(v, ax) - .2, w = .016 * (.75 + .25 * n(vec2(a * 9., 1.))); float band = smoothstep(w, w * .8, abs(r)); vec3 e = normalize(cross(ax, vec3(0., 1., 0.))); float th = atan(dot(v, cross(ax, e)), dot(v, e)); float gap = smoothstep(.0, .012, abs(th + 1.32) - .1 - .03 * n(vec2(r * 500., 3.))) * smoothstep(.0, .008, abs(th + .62) - .02); float seg = .72 + .28 * step(.12, fract(th * 26.)); vec3 rc = mix(vec3(.80, .84, .78), vec3(.6, .8, .85), night) * (.45 + .55 * smoothstep(-w, w, r)) * seg;
c = mix(c, mix(c, rc, .5 + .3 * night), band * gap * smoothstep(.03, .3, y)); c += band * gap * step(.93, h(floor(vec2(th * 160., r * 260.)))) * night * vec3(.5, .9, .95);
if (night > .01) { vec2 g = vec2(a * 90., v.y * 120.); float st = h(floor(g)); c += step(.9965, st) * smoothstep(.5, .1, length(fract(g) - .5)) * night * smoothstep(.05, .3, y) * (.5 + .5 * sin(t * 2. + st * 900.)); }
gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 24), m); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky); return sky;
}
export function makeWater(scene, cur) {
  const m = new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), t: { value: 0 }, hor: { value: cur.hor }, zen: { value: cur.zen }, sc: { value: cur.sun }, glow: { value: 0 } },
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 p; void main(){ p = position; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>
varying vec3 p; uniform float t, glow; uniform vec3 hor, zen, sc; ${NOISE}
void main(){ vec3 V = normalize(cameraPosition - p); vec2 q = p.xz; float a = n(q * .9 + t * .3) + n(q * 2.3 - t * .4) * .5, b = n(q.yx * .9 - t * .25 + 9.) + n(q.yx * 2.1 + t * .35) * .5; vec3 N = normalize(vec3((a - .75) * .13, 1., (b - .75) * .13)); float f = .06 + .94 * pow(1. - max(dot(V, N), 0.), 4.); vec3 r = reflect(-V, N); vec3 s = mix(hor, zen, 1. - exp(-max(r.y, 0.) * 3.)); float sp = pow(max(dot(r, ${sv}), 0.), 260.); gl_FragColor = vec4(mix(vec3(.012, .035, .038), s, f) + sc * sp * glow * 3., .8 + .2 * f);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const g = new THREE.PlaneGeometry(420, 420); g.rotateX(-Math.PI / 2); g.translate(0, WATER, 0); const water = new THREE.Mesh(g, m); scene.add(water); return water;
}
