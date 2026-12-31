// sea.js: one sheet of water at y 0 for the whole game. The mirror camera in post.js fills it; on Low it reflects the sky alone. Owner: abara.
import * as THREE from 'three';
import { G } from './state.js';
import { SEA, SUN, trip } from './light.js';
import { SKYF, cur } from './sky.js';
import { U as MU } from './post.js';

let m = null, flow = 0, speed = 0, last = 0;
export function init() {
  const mat = new THREE.ShaderMaterial({ transparent: true, fog: false, uniforms: { ...MU, uFlow: { value: 0 }, uSpeed: { value: 0 }, night: { value: 0 }, uFog: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 p; void main(){ p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: `varying vec3 p; uniform sampler2D tM; uniform mat4 uMV; uniform float uMir, uTime, uFlow, uSpeed, night; uniform vec4 uR[6]; uniform vec3 uFog; ${SKYF}
vec2 wv(vec2 q, float f, float s){ float a = n(q * f + uTime * s), b = n(q.yx * f * 1.07 - uTime * s * .8 + 9.); return vec2(a, b) - .5; }
void main(){ vec3 d = p - cameraPosition; float ds = length(d), far = smoothstep(10., 260., ds); vec3 V = -d / ds; vec2 q = p.xz + vec2(0., uFlow);
vec2 sl = wv(q, .11, .22) * .050 + wv(q, .43, .5) * .040 * (1. - far * .5) + wv(q * vec2(1., 1.6), 1.7, 1.1) * .035 * (1. - far) + wv(q, 5.3, 1.9) * .022 * (1. - smoothstep(4., 60., ds));
sl *= .55 + .9 * smoothstep(.35, .75, n(q * .021)) + uSpeed * .5;
for (int i = 0; i < 6; i++) { vec2 e = p.xz - uR[i].xy; float r = length(e) + .02; sl += e / r * uR[i].w * .06 * sin(r * 13. - uR[i].z * 7.) * exp(-r * 1.1) * smoothstep(.1, .4, r); }
// the hull: x -15..15, z 0..66. Water piles against it and peels off astern while she is under way
vec2 hb = abs(p.xz - vec2(0., 33.)) - vec2(15., 33.); float hd = length(max(hb, 0.)) + min(max(hb.x, hb.y), 0.); float lace = n(q * 1.9 + sl * 9.) * .6 + n(q * 5.1 - uTime * .4) * .4;
float foam = smoothstep(.95, .0, hd / (.55 + uSpeed * 2.6 * lace)) * smoothstep(.40, .62, lace + uSpeed * .16); float wk = uSpeed * smoothstep(60., 70., p.z) * exp(-(p.z - 66.) * .012) * smoothstep(1., .2, abs(p.x) / (13. + (p.z - 66.) * .16)); foam = max(foam, wk * smoothstep(.48, .72, lace)); float bow = uSpeed * step(p.z, 40.) * smoothstep(2.6, 0., abs(abs(p.x) - 15.6 - max(0., p.z) * .11)); foam = max(foam, bow * smoothstep(.42, .7, lace));
vec3 N = normalize(vec3(-sl.x, 1., -sl.y)); float F = .035 + .965 * pow(1. - clamp(dot(V, N), 0., 1.), 4.2); vec3 r = reflect(-V, N); r.y = abs(r.y) + .004; vec3 sk = skyAt(r, 0., uTime, night), rc = sk;
if (uMir > .5) { vec4 m = uMV * vec4(p, 1.); vec2 uv = m.xy / m.w; vec3 f = normalize(vec3(-V.x, 0., -V.z)); vec2 o = vec2(dot(sl, vec2(-f.z, f.x)), dot(sl, f.xz) * 2.4) * (.55 - .3 * far); vec3 a = vec3(0.); float ws = 0., sp = .0014 + .008 * far; for (int i = -3; i <= 3; i++) { float k = float(i) / 3., g = exp(-k * k * 2.2); a += min(textureLod(tM, clamp(uv + o + vec2(0., k * sp), .001, .999), abs(k) * 1.2 + far * .8).rgb, vec3(24.)) * g; ws += g; } rc = a / ws; }
vec3 S = normalize(vec3(${SUN.x.toFixed(4)}, ${SUN.y.toFixed(4)}, ${SUN.z.toFixed(4)})); float gl = pow(max(dot(r, S), 0.), 420.) * 26. + pow(max(dot(r, S), 0.), 60.) * .7; vec3 body = mix(vec3(.016, .046, .052), vec3(.05, .085, .08), clamp(1. - V.y * 1.4, 0., 1.)) * .5;
vec3 c = mix(body, rc, F) + vec3(.62, .76, 1.) * gl * .35 * (.25 + .75 * F); float live = 0.; for (int i = 0; i < 6; i++) { vec2 e = p.xz - uR[i].xy; float r = length(e) + .02; live += uR[i].w * exp(-r * 1.25) * (.35 + .65 * smoothstep(.2, .9, .5 + .5 * sin(r * 13. - uR[i].z * 7.))); } live = max(live * .8, smoothstep(.62, .8, n(q * .13 + uTime * .02)) * smoothstep(.60, .85, lace) * .35); // the sea is alive: whatever stirs it, it answers
c = mix(c, vec3(.05, .09, .11) * (.7 + .5 * lace), foam * .5); c += vec3(.03, .62, .95) * (foam * (.35 + 1.1 * uSpeed) * smoothstep(.45, .8, lace) + live * smoothstep(.35, .75, lace)) * 1.15;
c = mix(c, skyAt(vec3(-V.x, .012, -V.z), 0., uTime, night), smoothstep(180., 620., ds)); gl_FragColor = vec4(c, mix(.90, 1., max(F, max(foam, far))));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const g = new THREE.CircleGeometry(1500, 48); g.rotateX(-Math.PI / 2); m = new THREE.Mesh(g, mat); m.position.y = SEA; m.renderOrder = 1; m.frustumCulled = false; m.name = 'sea'; G.scene.add(m);
}
export function update(dt) {
  if (!m) return; const T = trip(), v = Math.abs(T.gap - last) / Math.max(dt, .001); last = T.gap; const want = T.phase === 'sea' ? 1 : Math.min(1, v / 9); speed += (want - speed) * Math.min(1, dt * .8); flow += dt * speed * 9; const u = m.material.uniforms; u.uFlow.value = -flow; u.uSpeed.value = speed; u.night.value = cur.night; if (dt) MU.uTime.value = G.t;
}
