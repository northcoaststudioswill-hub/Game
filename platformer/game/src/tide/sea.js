// HIGH TIDE, the water (Otto). A round sheet that follows the bell and is lifted by exactly the numbers of waves.js; the light is worked out per point, so a coarse sheet still shows every wave.
// Where the water meets land it knows from a picture taken from above, cut at the height of the sea: arches stay open, walls and shoals are exact.
import * as THREE from 'three';
import { U, COMMON } from '../art/shared.js';
import { GLSL, SLOPE, RINGS } from './waves.js';
import { TIDE } from './places.js';

const MAP = 512, SPAN = 128, LO = 14;   // map: points, metres across, metres of depth it can tell
const INK = { cathedral: ['#0a9a92', '#064a66', '#c4fff0'] }; for (const k in INK) INK[k] = INK[k].map(c => new THREE.Color(c));   // where the mood's own water would look dull from above
export default function createSea(G) {
  const low = G.quality === 'low', group = new THREE.Group(); group.name = 'tidesea';
  // ---- the picture from above. red: tops over the water, green: undersides over the water (their difference is 'inside rock'), alpha: the highest ground under it
  const map = new THREE.WebGLRenderTarget(MAP, MAP, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, type: THREE.UnsignedByteType });
  const cam = new THREE.OrthographicCamera(-SPAN / 2, SPAN / 2, SPAN / 2, -SPAN / 2, 0, 600); cam.up.set(0, 0, -1); cam.rotation.set(-Math.PI / 2, 0, 0);
  const cut = { value: 0 }, mm = new THREE.ShaderMaterial({ uniforms: { uCut: cut }, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, fog: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquationAlpha: THREE.MaxEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `varying float vY; void main() { mat4 m = modelMatrix;
      #ifdef USE_INSTANCING
        m = m * instanceMatrix;
      #endif
      vec4 w = m * vec4(position, 1.); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying float vY; uniform float uCut; void main() { float up = gl_FrontFacing ? 1. : 0.; if (vY > uCut) gl_FragColor = vec4(up / 16., (1. - up) / 16., 0., 0.); else gl_FragColor = vec4(0., 0., 0., up * clamp((vY - uCut + ${LO.toFixed(1)}) / ${LO.toFixed(1)}, 0., 1.)); }` });
  const top = new THREE.Scene(); top.matrixWorldAutoUpdate = false; const mapAt = new THREE.Vector3(0, -999, 0);
  for (const c of G.game.level.colliders) { if (!c.geometry?.attributes?.position) continue; const o = c.isInstancedMesh ? new THREE.InstancedMesh(c.geometry, mm, c.count) : new THREE.Mesh(c.geometry, mm); if (c.isInstancedMesh) o.instanceMatrix = c.instanceMatrix; c.updateWorldMatrix(true, false); o.matrixAutoUpdate = false; o.matrix.copy(c.matrixWorld); o.matrixWorld.copy(c.matrixWorld); top.add(o); }
  const clear = new THREE.Color();
  function photograph(x, y, z) {
    const r = G.renderer, rt = r.getRenderTarget(), ac = r.autoClear, sh = r.shadowMap.enabled, ca = r.getClearAlpha(); r.getClearColor(clear); mapAt.set(Math.round(x / 8) * 8, y, Math.round(z / 8) * 8); cut.value = y;
    cam.position.set(mapAt.x, 400, mapAt.z); cam.updateMatrixWorld(true); r.shadowMap.enabled = false; r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(map); r.clear(); r.render(top, cam); r.setRenderTarget(rt); r.autoClear = ac; r.shadowMap.enabled = sh; r.setClearColor(clear, ca); api.photos++;
  }
  // ---- the sheet: rings of points, half a metre apart at the bell, wide far out
  const NA = low ? 88 : 120, NR = low ? 92 : 116, P = new Float32Array((NR + 1) * NA * 3), I = []; let r0 = 0; for (let i = 0; i <= NR; i++) { for (let j = 0; j < NA; j++) { const a = j / NA * Math.PI * 2, o = (i * NA + j) * 3; P[o] = Math.cos(a) * r0; P[o + 1] = 0; P[o + 2] = Math.sin(a) * r0; if (i < NR) { const n = (j + 1) % NA, k = i * NA; I.push(k + j, k + n, k + NA + n, k + j, k + NA + n, k + NA + j); } } r0 += Math.max(.5, Math.min(60, .42 + (r0 / (low ? 22 : 26)) ** 1.6 * .55)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setIndex(I);
  const un = { ...U, uTime: { value: 0 }, uLevel: { value: 0 }, uRing: { value: Array.from({ length: RINGS }, () => new THREE.Vector4()) }, uBoat: { value: new THREE.Vector4() }, uMap: { value: map.texture }, uMapC: { value: mapAt }, uSea: { value: new THREE.Color() }, uDeep: { value: new THREE.Color() }, uBright: { value: new THREE.Color() } };
  const mat = new THREE.ShaderMaterial({ uniforms: un, side: THREE.DoubleSide, transparent: true, depthWrite: true, fog: false, defines: low ? { SK_LOW: 1 } : {},
    vertexShader: `varying vec3 vW; ${GLSL} void main() { vec4 w = modelMatrix * vec4(position, 1.); float k; w.y = mix(seaHeight(w.xz, k), uLevel, smoothstep(120., 300., length(position.xz))); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW; uniform sampler2D uMap, skSlope; uniform vec4 skTide; uniform vec3 uMapC, uSea, uDeep, uBright; uniform vec4 uBoat; ${COMMON} ${GLSL} ${SLOPE}
void main() {
  vec2 p = vW.xz; vec3 to = cameraPosition - vW, v = normalize(to); float dist = length(to), near = 1. - smoothstep(25., 110., dist);
  float cr; vec3 w = vec3(seaHeight(p, cr) - uLevel, seaSlope(p) * (1. - smoothstep(90., 260., dist))); vec2 rip = (texture2D(skSlope, p * .055 + uTime * vec2(.013, .009)).xy - .5) + (texture2D(skSlope, p.yx * .13 - uTime * vec2(.021, .016)).xy - .5) * .7;
  vec3 n = normalize(vec3(-w.y * 1.5 - rip.x * .55, 1., -w.z * 1.5 - rip.y * .55)); float ndv = clamp(dot(n, v), 0., 1.), fr = pow(1. - ndv, 3.2);
  // land under and around this point
  vec2 q = vec2(p.x - uMapC.x, uMapC.z - p.y) / ${SPAN.toFixed(1)} + .5; vec2 qe = min(q, 1. - q); float in_ = smoothstep(0., .06, min(qe.x, qe.y));
  vec4 m0 = texture2D(uMap, q), m1 = textureLod(uMap, q, 3.1), m2 = textureLod(uMap, q, 4.4); float rock = max(clamp((m1.r - m1.g) * 16., 0., 1.), 0.) * in_, rock2 = clamp((m2.r - m2.g) * 16., 0., 1.) * in_;
  float deep = mix(${LO.toFixed(1)}, (1. - m1.a) * ${LO.toFixed(1)} + vW.y - uMapC.y, in_); deep = max(deep, 0.);
  // colour of the body: deep plum-teal troughs, turquoise shoulders, bright where thin
  vec4 cl = texture2D(skNoise, p * .021 + uTime * .006); float tilt = dot(n.xz, normalize(skSun.xz)) * .5 + .5, thin = clamp(.20 + w.x * .60 + (cl.r - .5) * 1.1 + (tilt - .5) * 1.2, 0., 1.);
  float open_ = smoothstep(.10, .0, rock2) * smoothstep(9., 14., deep); vec3 abyss = mix(uDeep, vec3(.015, .16, .42), .75); float far = smoothstep(35., 260., dist);
  float shoal = exp(-deep * .42); vec3 c = mix(uDeep, uSea, thin * mix(1., .72, smoothstep(4., 13., deep))); c = mix(c, mix(abyss, uSea, .12 + thin * .45), open_ * (.35 + .50 * far) * smoothstep(.25, .75, cl.r * .6 + texture2D(skNoise, p * .0055).r * .5 + far * .35)); c = mix(c, uSea * 1.12 + uBright * .16, shoal * .65);
  // light: the horizon mirrored, a net of light in the skin, the sun broken into sparks
  vec3 rf = reflect(-v, n); rf.y = abs(rf.y); vec3 mir = skHaze(normalize(vec3(rf.x, rf.y * .55, rf.z))); mir = mix(mir, vec3(dot(mir, vec3(.3, .6, .1))) * vec3(.80, 1.08, 1.05), .62);   // a warm haze on green water would turn brown
  c = mix(c, mix(mir, mix(vec3(.62, .86, .95), vec3(.22, .52, .95), smoothstep(.0, .5, rf.y)), smoothstep(.3, 1., skTide.z) * .85), clamp(fr * .58, 0., .62));
  float ca = min(texture2D(skCau, p * .07 + rip * .10 + uTime * .012).r, texture2D(skCau, p.yx * .083 - rip * .08 - uTime * .010).r) * 4.; c += uBright * ca * ca * (.10 + .22 * shoal) * (.35 + .65 * near);
  float sp = max(dot(rf, skSun), 0.); c += skSunCol * (pow(sp, 260.) * 4. + pow(sp, 34.) * min(ca * ca, 3.) * .34);
  // drawn lines on the skin, as on the wave that carried you down
  float ln = abs(texture2D(skNoise, vec2(p.x * .031 + p.y * .012, p.y * .045 - p.x * .01) + rip * .05 + uTime * vec2(.004, .007)).r - .5) * 2.; float line = smoothstep(.050, .010, ln) * (.22 + .5 * thin) * near * smoothstep(.44, .62, texture2D(skNoise, p * .013 - uTime * .003).r + w.x * .10);
  // foam: at rock and sand, breathing in and out, a second thin line further off; on the crest of a ring; round and behind the bell
  float g = texture2D(skNoise, p * .11 + rip * .06 + uTime * .01).r * .62 + texture2D(skNoise, p.yx * .31 - uTime * .013).r * .38, breathe = sin(uTime * 1.25 + cl.r * 9.) * .5 + .5;
  float edge = max(smoothstep(.03, .42, rock), smoothstep(.42, .0, deep) * in_ * (.45 + .4 * smoothstep(.02, .25, rock2))), off = smoothstep(.030, .0, abs(rock2 - .16 - .12 * breathe)) * smoothstep(.40, .55, g) * .8;
  float foam = smoothstep(.62, .74, g * .62 + edge * (.62 + .18 * breathe)) + off;
  float lace = smoothstep(.90, .985, cr) * smoothstep(.36, .52, g) + smoothstep(.70, .95, cr) * smoothstep(.055, .012, abs(g - .47)) * .8; foam = max(foam, lace);   // a thin hem on the crest, the wave itself is green glass with the light behind it
  float glass = smoothstep(.05, .75, cr) * (1. - foam); c = mix(c, mix(uSea * 1.25, vec3(.42, 1.0, .72), .42 + .45 * smoothstep(.3, 1., cr)), glass * .72); c += vec3(.75, 1., .55) * glass * pow(clamp(dot(-v, normalize(skSun * vec3(1., .4, 1.))) * .5 + .5, 0., 1.), 3.) * .34;
  vec2 b = p - uBoat.xy; float sv = length(uBoat.zw), bl = length(b); vec2 h = sv > .3 ? uBoat.zw / sv : vec2(0., 1.); float s = -dot(b, h), x = abs(dot(b, vec2(-h.y, h.x))), k = clamp(sv / 9., 0., 1.);
  float wake = (smoothstep(.55, .0, abs(x - .75 - s * .30) / (1. + s * .10)) + smoothstep(1.2, .2, x) * smoothstep(7., 1., s) * .8) * step(0., s) * smoothstep(17., 2., s) * k + smoothstep(.55, .1, abs(bl - 1.15 - .12 * sin(uTime * 3.))) * .75;
  foam = max(foam, smoothstep(.52, .72, g * .5 + wake * .55)); foam = clamp(max(foam, line), 0., 1.);
  vec3 white = mix(mix(uSea, vec3(.86, .98, .95), .80), vec3(1.05, 1.04, 1.), smoothstep(.35, .62, g)) * (.80 + .32 * clamp(dot(n, skSun), 0., 1.)); if (skDark > .01) { // Lantern Deep: no sun, the water shows only what a lamp reaches, and glows where a ring runs
    vec3 lp = skLampAt(vW, n); white *= mix(vec3(1.), vec3(.10, .20, .28) + lp * .8, skDark); c = mix(c, c * .42 + (uSea * .8 + .05) * lp, skDark); c += uBright * (glass * .26 + foam * cr * .5 + ca * ca * .05) * skDark; }
  if (skGlassOn > .5) { vec3 sg = skGlass(vW, true); float in2 = step(.001, abs(sg.r - 1.) + abs(sg.b - 1.)); c = mix(c, c * .55 + sg * (.10 + .30 * thin + .2 * ca), in2); white = mix(white, white * (.45 + .5 * sg), in2); }   // the windows of the cathedral lie on the water
  c = mix(c, white, foam * .94);
  float a = clamp(1. - exp(-deep * .34 / max(ndv, .25)) + .16 + fr * .5 + foam, 0., 1.); a = mix(a, 1., smoothstep(60., 130., dist) + (1. - in_)); a = min(a, .985); a *= 1. - .34 * glass;
  float f = skFogAmt(vW) * mix(1., .55, smoothstep(120., 420., dist)); c = mix(c, skHaze(-v), f); gl_FragColor = vec4(c, clamp(a, 0., 1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const sheet = new THREE.Mesh(geo, mat); sheet.frustumCulled = false; sheet.renderOrder = 4; group.add(sheet);
  let wet = -999, open = 0, top0 = U.skCauP.value.w, day = 0; const keep = ['skHor', 'skHorSun', 'skUp', 'skDown'].map(k => [k, U[k].value.clone()]), DAY = ['#ffd8c4', '#ffe0a8', '#6fa8f0', '#2f7fb0'].map(c => new THREE.Color(c)), sl = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // THE TWO SEAS MEET: the last water overhead sinks to meet ours, and where they touch it tears open from the great bell to the horizon. e = seconds since the top was reached, null before
  function finale(e) { const k = e == null ? 0 : sl(.9, 3.6, e); U.skCauP.value.w = e == null ? top0 : top0 - 11 * sl(0, 1.1, e); day = k; keep.forEach(([n, c], i) => U[n].value.copy(c).lerp(DAY[i], k * .85)); return k; }
  const api = {
    object: group, un, map, photos: 0, set wet(v) { wet = v; }, get wet() { return wet; }, set open(v) { open = v; },
    // st = { level, t, boat: {x, y, z, vx, vz}, rings: [{x, z, r, a}] }
    frame(dt, real, st) {
      const b = st.boat, S = G.art.skyU; un.uTime.value = st.t ?? un.uTime.value + dt; un.uLevel.value = st.level; un.uBoat.value.set(b.x, b.z, b.vx || 0, b.vz || 0); sheet.position.set(b.x, 0, b.z);
      const n = Math.min(RINGS, st.rings?.length || 0); for (let i = 0; i < RINGS; i++) { const r = i < n && st.rings[i]; if (r) un.uRing.value[i].set(r.x, r.z, r.r, r.a); else un.uRing.value[i].w = 0; }
      const I = INK[G.game.levelId]; if (I) { un.uSea.value.copy(I[0]); un.uDeep.value.copy(I[1]); un.uBright.value.copy(I[2]); } else { un.uSea.value.copy(S.uSea.value); un.uDeep.value.copy(S.uDeep.value).lerp(S.uSea.value, .10); un.uBright.value.copy(S.uBright.value); }
      wet = Math.max(st.level + .25, wet - dt * .22 - Math.max(0, wet - st.level - 3) * dt * .5); const T = TIDE[G.game.levelId], goal = st.open ?? (T ? Math.min(1, Math.max(0, ((st.level - T.low) / (T.top - T.low) - .28) * .78)) : 0); const fk = finale(st.over); const want = goal * (1 - .8 * (st.pull || 0)); open += (want - open) * Math.min(1, real * (st.pull > .3 ? 1.6 : .8)); open = Math.max(open, fk); U.skTide?.value.set(st.level, wet, open, 0);   // rock dries from the top down
      if (Math.abs(st.level - mapAt.y) > .45 || Math.abs(b.x - mapAt.x) > 20 || Math.abs(b.z - mapAt.z) > 20) photograph(b.x, st.level, b.z);
    },
    stop() { finale(null); U.skTide?.value.set(-999, -999, 0, 0); map.dispose(); geo.dispose(); mat.dispose(); mm.dispose(); group.removeFromParent(); },
  };
  return api;
}
