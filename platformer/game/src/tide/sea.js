// HIGH TIDE, the water (Otto). A round sheet that follows the bell and is lifted by exactly the numbers of waves.js; the light is worked out per point, so a coarse sheet still shows every wave.
// Where the water meets land it knows from a picture taken from above, cut at the height of the sea: arches stay open, walls and shoals are exact.
import * as THREE from 'three';
import { U, COMMON } from '../art/shared.js';
import { GLSL, SLOPE, RINGS } from './waves.js';

const MAP = 512, SPAN = 128, LO = 14;   // map: points, metres across, metres of depth it can tell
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
    fragmentShader: `varying vec3 vW; uniform sampler2D uMap, skSlope; uniform vec3 uMapC, uSea, uDeep, uBright; uniform vec4 uBoat; ${COMMON} ${GLSL} ${SLOPE}
void main() {
  vec2 p = vW.xz; vec3 to = cameraPosition - vW, v = normalize(to); float dist = length(to), near = 1. - smoothstep(25., 110., dist);
  float cr; vec3 w = vec3(seaHeight(p, cr) - uLevel, seaSlope(p) * (1. - smoothstep(90., 260., dist))); vec2 rip = (texture2D(skSlope, p * .055 + uTime * vec2(.013, .009)).xy - .5) + (texture2D(skSlope, p.yx * .13 - uTime * vec2(.021, .016)).xy - .5) * .7;
  vec3 n = normalize(vec3(-w.y * 1.5 - rip.x * .55, 1., -w.z * 1.5 - rip.y * .55)); float ndv = clamp(dot(n, v), 0., 1.), fr = pow(1. - ndv, 3.2);
  // land under and around this point
  vec2 q = vec2(p.x - uMapC.x, uMapC.z - p.y) / ${SPAN.toFixed(1)} + .5; vec2 qe = min(q, 1. - q); float in_ = smoothstep(0., .06, min(qe.x, qe.y));
  vec4 m0 = texture2D(uMap, q), m1 = textureLod(uMap, q, 2.6), m2 = textureLod(uMap, q, 4.4); float rock = max(clamp((m1.r - m1.g) * 16., 0., 1.), 0.) * in_, rock2 = clamp((m2.r - m2.g) * 16., 0., 1.) * in_;
  float deep = mix(${LO.toFixed(1)}, (1. - m1.a) * ${LO.toFixed(1)} + vW.y - uMapC.y, in_); deep = max(deep, 0.);
  // colour of the body: deep plum-teal troughs, turquoise shoulders, bright where thin
  vec4 cl = texture2D(skNoise, p * .021 + uTime * .006); float tilt = dot(n.xz, normalize(skSun.xz)) * .5 + .5, thin = clamp(.30 + w.x * .75 + (cl.r - .5) * .9 + (tilt - .5) * 1.1, 0., 1.);
  float shoal = exp(-deep * .42); vec3 c = mix(uDeep, uSea, thin); c = mix(c, uSea * 1.12 + uBright * .16, shoal * .65);
  // light: the horizon mirrored, a net of light in the skin, the sun broken into sparks
  vec3 rf = reflect(-v, n); rf.y = abs(rf.y); c = mix(c, skHaze(normalize(vec3(rf.x, rf.y * .55, rf.z))), clamp(fr * .72, 0., .8));
  float ca = min(texture2D(skCau, p * .07 + rip * .10 + uTime * .012).r, texture2D(skCau, p.yx * .083 - rip * .08 - uTime * .010).r) * 4.; c += uBright * ca * ca * (.10 + .22 * shoal) * (.35 + .65 * near);
  float sp = max(dot(rf, skSun), 0.); c += skSunCol * (pow(sp, 260.) * 4. + pow(sp, 26.) * .30);
  // drawn lines on the skin, as on the wave that carried you down
  float ln = abs(texture2D(skNoise, vec2(p.x * .031 + p.y * .012, p.y * .045 - p.x * .01) + rip * .05 + uTime * vec2(.004, .007)).r - .5) * 2.; float line = smoothstep(.055, .012, ln) * (.30 + .5 * thin) * near;
  // foam: at rock and sand, breathing in and out, a second thin line further off; on the crest of a ring; round and behind the bell
  float g = texture2D(skNoise, p * .11 + rip * .06 + uTime * .01).r * .62 + texture2D(skNoise, p.yx * .31 - uTime * .013).r * .38, breathe = sin(uTime * 1.25 + cl.r * 9.) * .5 + .5;
  float edge = max(smoothstep(.06, .5, rock), smoothstep(.75, .0, deep) * in_), off = smoothstep(.030, .0, abs(rock2 - .16 - .12 * breathe)) * smoothstep(.40, .55, g) * .8;
  float foam = smoothstep(.62, .74, g * .62 + edge * (.62 + .18 * breathe)) + off;
  foam = max(foam, smoothstep(.60, .78, g * .55 + cr * .62)); c += skRingCol * cr * .22;
  vec2 b = p - uBoat.xy; float sv = length(uBoat.zw), bl = length(b); vec2 h = sv > .3 ? uBoat.zw / sv : vec2(0., 1.); float s = -dot(b, h), x = abs(dot(b, vec2(-h.y, h.x))), k = clamp(sv / 9., 0., 1.);
  float wake = (smoothstep(.55, .0, abs(x - .75 - s * .30) / (1. + s * .10)) + smoothstep(1.2, .2, x) * smoothstep(7., 1., s) * .8) * step(0., s) * smoothstep(17., 2., s) * k + smoothstep(.55, .1, abs(bl - 1.15 - .12 * sin(uTime * 3.))) * .75;
  foam = max(foam, smoothstep(.52, .72, g * .5 + wake * .55)); foam = clamp(max(foam, line), 0., 1.);
  vec3 white = mix(mix(uSea, vec3(.86, .98, .95), .80), vec3(1.05, 1.04, 1.), smoothstep(.35, .62, g)) * (.80 + .32 * clamp(dot(n, skSun), 0., 1.)); c = mix(c, white, foam * .94);
  float a = clamp(1. - exp(-deep * .34 / max(ndv, .25)) + .16 + fr * .5 + foam, 0., 1.); a = mix(a, 1., smoothstep(60., 130., dist) + (1. - in_)); a = min(a, .985);
  float f = skFogAmt(vW); c = mix(c, skHaze(-v), f); gl_FragColor = vec4(c, clamp(a, 0., 1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const sheet = new THREE.Mesh(geo, mat); sheet.frustumCulled = false; sheet.renderOrder = 4; group.add(sheet);
  let wet = -999;
  const api = {
    object: group, un, map, photos: 0, set wet(v) { wet = v; },
    // st = { level, t, boat: {x, y, z, vx, vz}, rings: [{x, z, r, a}] }
    frame(dt, real, st) {
      const b = st.boat, S = G.art.skyU; un.uTime.value = st.t ?? un.uTime.value + dt; un.uLevel.value = st.level; un.uBoat.value.set(b.x, b.z, b.vx || 0, b.vz || 0); sheet.position.set(b.x, 0, b.z);
      const n = Math.min(RINGS, st.rings?.length || 0); for (let i = 0; i < RINGS; i++) { const r = i < n && st.rings[i]; if (r) un.uRing.value[i].set(r.x, r.z, r.r, r.a); else un.uRing.value[i].w = 0; }
      un.uSea.value.copy(S.uSea.value); un.uDeep.value.copy(S.uDeep.value).lerp(S.uSea.value, .22); un.uBright.value.copy(S.uBright.value);
      wet = Math.max(st.level + .25, wet - dt * .22 - Math.max(0, wet - st.level - 3) * dt * .5); U.skTide?.value.set(st.level, wet, 0, 0);   // rock dries from the top down
      if (Math.abs(st.level - mapAt.y) > .45 || Math.abs(b.x - mapAt.x) > 20 || Math.abs(b.z - mapAt.z) > 20) photograph(b.x, st.level, b.z);
    },
    stop() { U.skTide?.value.set(-999, -999, 0, 0); map.dispose(); geo.dispose(); mat.dispose(); mm.dispose(); group.removeFromParent(); },
  };
  return api;
}
