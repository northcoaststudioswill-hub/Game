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
  const mat = new THREE.ShaderMaterial({ uniforms: un, side: THREE.DoubleSide, transparent: true, depthWrite: true, fog: false, defines: { ...(low ? { SK_LOW: 1 } : {}), ...(G.quality === 'high' ? {} : { SK_VTX: 1 }) },   // waves per point only on high
    vertexShader: `varying vec3 vW;
#ifdef SK_VTX
varying vec4 vS;
#endif
${GLSL} ${SLOPE} void main() { vec4 w = modelMatrix * vec4(position, 1.); float k; w.y = mix(seaHeight(w.xz, k), uLevel, smoothstep(120., 300., length(position.xz)));
#ifdef SK_VTX
vS = vec4(w.y - uLevel, seaSlope(w.xz), k);
#endif
vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW;
#ifdef SK_VTX
varying vec4 vS;
#endif
 uniform sampler2D uMap, skSlope; uniform vec4 skTide; uniform vec3 uMapC, uSea, uDeep, uBright; uniform vec4 uBoat; ${COMMON} ${GLSL} ${SLOPE}
#ifdef SK_LOW
#define RIPPLE (texture2D(skSlope, p * .075 + uTime * vec2(.013, .009)).xy - .5) * 1.3
#else
#define RIPPLE (texture2D(skSlope, p * .055 + uTime * vec2(.013, .009)).xy - .5) + (texture2D(skSlope, p.yx * .13 - uTime * vec2(.021, .016)).xy - .5) * .7
#endif
#ifdef SK_LOW
#define WIDE cl.r
#else
#define WIDE texture2D(skNoise, p * .0055).r
#endif
#ifdef SK_LOW
#define NET texture2D(skCau, p * .07 + rip * .14 + uTime * .012).r * .64
#else
#define NET min(texture2D(skCau, p * .07 + rip * .10 + uTime * .012).r, texture2D(skCau, p.yx * .083 - rip * .08 - uTime * .010).r)
#endif
#ifdef SK_LOW
#define PATCH cl.r
#else
#define PATCH texture2D(skNoise, p * .013 - uTime * .003).r
#endif
#ifdef SK_LOW
#define FOAM texture2D(skNoise, p * .17 + rip * .06 + uTime * .01).r
#else
#define FOAM texture2D(skNoise, p * .11 + rip * .06 + uTime * .01).r * .62 + texture2D(skNoise, p.yx * .31 - uTime * .013).r * .38
#endif
void main() {
  vec2 p = vW.xz; vec3 to = cameraPosition - vW, v = normalize(to); float dist = length(to), near = 1. - smoothstep(25., 110., dist);
  float cr;
#ifdef SK_VTX
  vec3 w = vS.xyz; cr = vS.w;   // worked out per vertex, a phone and a laptop have better things to do
#else
  vec3 w = vec3(seaHeight(p, cr) - uLevel, seaSlope(p) * (1. - smoothstep(90., 260., dist)));
#endif
  vec2 rip = RIPPLE;
  vec3 n = normalize(vec3(-w.y * 1.5 - rip.x * .55, 1., -w.z * 1.5 - rip.y * .55)); float ndv = clamp(dot(n, v), 0., 1.), fr = pow(1. - ndv, 3.2);
  // land under and around this point
  vec2 q = vec2(p.x - uMapC.x, uMapC.z - p.y) / ${SPAN.toFixed(1)} + .5; vec2 qe = min(q, 1. - q); float in_ = smoothstep(0., .06, min(qe.x, qe.y));
  vec4 m1 = textureLod(uMap, q, 3.1), m2 = textureLod(uMap, q, 4.4); float rock = max(clamp((m1.r - m1.g) * 16., 0., 1.), 0.) * in_, rock2 = clamp((m2.r - m2.g) * 16., 0., 1.) * in_;
  float deep = mix(${LO.toFixed(1)}, (1. - m1.a) * ${LO.toFixed(1)} + vW.y - uMapC.y, in_); deep = max(deep, 0.);
  // colour of the body: deep plum-teal troughs, turquoise shoulders, bright where thin
  vec4 cl = texture2D(skNoise, p * .021 + uTime * .006); float tilt = dot(n.xz, normalize(skSun.xz)) * .5 + .5, thin = clamp(.20 + w.x * .60 + (cl.r - .5) * 1.1 + (tilt - .5) * 1.2, 0., 1.);
  float open_ = smoothstep(.10, .0, rock2) * smoothstep(9., 14., deep); vec3 abyss = mix(uDeep, vec3(.015, .16, .42), .75); float far = smoothstep(35., 260., dist);
  float shoal = exp(-deep * .42); vec3 c = mix(uDeep, uSea, thin * mix(1., .72, smoothstep(4., 13., deep))); c = mix(c, mix(abyss, uSea, .12 + thin * .45), open_ * (.35 + .50 * far) * smoothstep(.25, .75, cl.r * .6 + WIDE * .5 + far * .35)); c = mix(c, uSea * 1.12 + uBright * .16, shoal * .65);
  // light: the horizon mirrored, a net of light in the skin, the sun broken into sparks
  vec3 rf = reflect(-v, n); rf.y = abs(rf.y); vec3 mir = skHaze(normalize(vec3(rf.x, rf.y * .55, rf.z))); mir = mix(mir, dot(mir, vec3(.3, .6, .1)) * mix(vec3(1.), min(uSea / max(dot(uSea, vec3(.3, .6, .1)), .04), vec3(2.2)), .42), .62);   // a warm haze on green water would turn brown
  c = mix(c, mix(mir, mix(vec3(.62, .86, .95), vec3(.22, .52, .95), smoothstep(.0, .5, rf.y)), smoothstep(.3, 1., skTide.z) * .85), clamp(fr * .58, 0., .62));
  float ca = NET * 4.; c += uBright * ca * ca * (.10 + .22 * shoal) * (.35 + .65 * near);
  float sp = max(dot(rf, skSun), 0.); float gr = smoothstep(.66, .80, texture2D(skNoise, p * .029 + rip * .02 + uTime * vec2(.0016, .0011)).a); c += skSunCol * (pow(sp, 36.) * gr * 1.15 + pow(sp, 200.) * (.25 + min(ca * ca, 2.) * .35) + pow(sp, 12.) * .05);   // sparks, never one white patch
  // drawn lines on the skin, as on the wave that carried you down
  float ln = abs(texture2D(skNoise, vec2(p.x * .031 + p.y * .012, p.y * .045 - p.x * .01) + rip * .05 + uTime * vec2(.004, .007)).r - .5) * 2.; float line = smoothstep(.050, .010, ln) * (.22 + .5 * thin) * near * smoothstep(.44, .62, PATCH + w.x * .10);
  // foam: at rock and sand, breathing in and out, a second thin line further off; on the crest of a ring; round and behind the bell
  float g = FOAM, breathe = sin(uTime * 1.25 + cl.r * 9.) * .5 + .5;
  float edge = max(smoothstep(.03, .42, rock), smoothstep(.42, .0, deep) * in_ * (.45 + .4 * smoothstep(.02, .25, rock2))), off = smoothstep(.030, .0, abs(rock2 - .16 - .12 * breathe)) * smoothstep(.40, .55, g) * .8;
  float foam = smoothstep(.62, .74, g * .62 + edge * (.62 + .18 * breathe)) + off;
  float lace = smoothstep(.985, 1.045, cr * .85 + g * .36) + smoothstep(.70, .95, cr) * smoothstep(.055, .012, abs(g - .47)) * .8; lace *= .25 + .75 * smoothstep(2., 6.5, distance(p, uBoat.xy)); foam = max(foam, lace);   // a thin hem on the crest, the wave itself is green glass with the light behind it
  float glass = smoothstep(.05, .75, cr) * (1. - foam); c = mix(c, mix(uSea * 1.25, vec3(.42, 1.0, .72), .42 + .45 * smoothstep(.3, 1., cr)), glass * .72); c += vec3(.75, 1., .55) * glass * pow(clamp(dot(-v, normalize(skSun * vec3(1., .4, 1.))) * .5 + .5, 0., 1.), 3.) * .34;
  vec2 b = p - uBoat.xy; float sv = length(uBoat.zw), bl = length(b); vec2 h = sv > .3 ? uBoat.zw / sv : vec2(0., 1.); float s = -dot(b, h), x = abs(dot(b, vec2(-h.y, h.x))), k = clamp(sv / 9., 0., 1.);
  float wake = (smoothstep(.44, .0, abs(x - .70 - s * .30) / (1. + s * .10)) + smoothstep(1.2, .2, x) * smoothstep(7., 1., s) * .8) * smoothstep(-.7, 1.1, s) * smoothstep(14., 2., s) * k * .92 + smoothstep(.55, .1, abs(bl - 1.15 - .12 * sin(uTime * 3.))) * .75;
  foam = max(foam, smoothstep(.52, .72, g * .5 + wake * .55)); foam = clamp(max(foam, line), 0., 1.);
  vec3 white = mix(mix(uSea, vec3(.86, .98, .95), .80), vec3(1.05, 1.04, 1.), smoothstep(.35, .62, g)) * (.80 + .32 * clamp(dot(n, skSun), 0., 1.)); if (skDark > .01) { // Lantern Deep: no sun, the water shows only what a lamp reaches, and glows where a ring runs
    vec3 lp = min(skLampAt(vW, n), vec3(.85)); white *= mix(vec3(1.), vec3(.10, .20, .28) + lp * vec3(.52, .60, .58), skDark); c = mix(c, c * .42 + (uSea * .8 + .05) * lp, skDark); c += uBright * (glass * .26 + foam * cr * .5 + ca * ca * .05) * skDark; }
  if (skGlassOn > .5) { vec3 sg = skGlass(vW, true); float in2 = step(.001, abs(sg.r - 1.) + abs(sg.b - 1.)); c = mix(c, c * .55 + sg * (.10 + .30 * thin + .2 * ca), in2); white = mix(white, white * (.45 + .5 * sg), in2); }   // the windows of the cathedral lie on the water
  c = mix(c, white, foam * .94);
  float a = clamp(1. - exp(-deep * .34 / max(ndv, .25)) + .16 + fr * .5 + foam, 0., 1.); a = mix(a, 1., smoothstep(60., 130., dist) + (1. - in_)); a = min(a, .985); a *= 1. - .34 * glass;
  float f = skFogAmt(vW) * mix(1., .55, smoothstep(120., 420., dist)); c = mix(c, skHaze(-v), f); gl_FragColor = vec4(c, clamp(a, 0., 1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const sheet = new THREE.Mesh(geo, mat); sheet.frustumCulled = false; sheet.renderOrder = 4; group.add(sheet);
  // below 12 m nothing can be seen through the water, so nothing down there is painted: a dark floor, drawn before everything else, keeps the seabed from being worked out for nothing
  const floor = new THREE.Mesh(new THREE.CircleGeometry(700, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ fog: false })); floor.name = 'tidefloor'; floor.frustumCulled = false; floor.renderOrder = -20; group.add(floor);
  // the hole opens over the great bell; a place that does not tell the sky where it hangs (Cathedral) is asked for it
  const eye = G.art.skyU.uGoal.value; if (eye.z < -5000) { const b = [...G.targets.list].filter(t => t.kind === 'bell' && t.radius > 1.5).sort((a, b) => b.pos.y - a.pos.y)[0]; if (b) eye.set(b.pos.x, 0, b.pos.z, 26); }
  let drop = null, wet = -999, open = 0, top0 = U.skCauP.value.w, day = 0; const keep = ['skHor', 'skHorSun', 'skUp', 'skDown'].map(k => [k, U[k].value.clone()]), DAY = ['#ffd8c4', '#ffe0a8', '#6fa8f0', '#2f7fb0'].map(c => new THREE.Color(c)), sl = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const dark0 = U.skDark.value, lit = [G.art.sun.intensity, G.art.sun.color.clone(), G.art.hemi.intensity, G.art.hemi.color.clone(), G.art.hemi.groundColor.clone()], DAYSUN = new THREE.Color('#ffeccb');
  // THE TWO SEAS MEET: the last water overhead sinks to meet ours, and where they touch it tears open from the great bell to the horizon. e = seconds since the top was reached, null before
  function finale(e, lv) { const k = e == null ? 0 : sl(.9, 3.6, e); if (e == null) U.skCauP.value.w = top0; else { const from = Math.max(top0, lv + 14); U.skCauP.value.w = from + (Math.max(top0 - 11, lv + 8) - from) * sl(0, 1.1, e); } day = k; keep.forEach(([n, c], i) => U[n].value.copy(c).lerp(DAY[i], k * .85));
    const m = (dark0 ? 1 : .55) * k, { sun, hemi } = G.art; sun.intensity = lit[0] + (3.7 - lit[0]) * m; sun.color.copy(lit[1]).lerp(DAYSUN, m); hemi.intensity = lit[2] + (1.7 - lit[2]) * m; hemi.color.copy(lit[3]).lerp(DAY[2], m * .6); hemi.groundColor.copy(lit[4]).lerp(DAY[0], m * .45); U.skDark.value = dark0 * (1 - k * .92); return k; }   // in the Deep it is day for the first time
  const api = {
    object: group, un, map, photos: 0, set wet(v) { wet = v; }, get wet() { return wet; }, set open(v) { open = v; },
    // st = { level, t, boat: {x, y, z, vx, vz}, rings: [{x, z, r, a}] }
    frame(dt, real, st) {
      const b = st.boat, S = G.art.skyU; un.uTime.value = st.t ?? un.uTime.value + dt; un.uLevel.value = st.level; un.uBoat.value.set(b.x, b.z, b.vx || 0, b.vz || 0); sheet.position.set(b.x, 0, b.z); floor.position.set(b.x, st.level - 12, b.z);
      const n = Math.min(RINGS, st.rings?.length || 0); for (let i = 0; i < RINGS; i++) { const r = i < n && st.rings[i]; if (r) un.uRing.value[i].set(r.x, r.z, r.r, r.a); else un.uRing.value[i].w = 0; }
      const I = INK[G.game.levelId]; if (I) { un.uSea.value.copy(I[0]); un.uDeep.value.copy(I[1]); un.uBright.value.copy(I[2]); } else { un.uSea.value.copy(S.uSea.value); un.uDeep.value.copy(S.uDeep.value).lerp(S.uSea.value, .10); un.uBright.value.copy(S.uBright.value); } floor.material.color.copy(un.uDeep.value).lerp(un.uSea.value, .25).multiplyScalar(1 - .7 * U.skDark.value);
      wet = Math.max(st.level + .25, wet - dt * .22 - Math.max(0, wet - st.level - 3) * dt * .5); const T = TIDE[G.game.levelId], goal = st.open ?? (T ? Math.min(1, Math.max(0, ((st.level - T.low) / (T.top - T.low) - .28) * .78)) : 0); if (st.over == null) U.skCauP.value.w = Math.max(top0, st.level + 14);   // the lens must never come up through the sea overhead (Wrecks, where the two are close)
      const fk = st.over == null && !day ? 0 : finale(st.over, st.level); const want = goal * (1 - .8 * (st.pull || 0)); open += (want - open) * Math.min(1, real * (st.pull > .3 ? 1.6 : .8)); open = Math.max(open, fk);
      if (fk > .25) { // gongs that hung from the sea overhead fall with their chains; what floated above it is gone with it
        drop ??= [...G.entities].filter(e => e.object?.position.y > st.level + 2.5 && (e.target?.kind === 'gong' || e.object.position.y > top0 - 2)).map((e, i) => ({ o: e.object, v: 0, wait: (i % 5) * .13, up: e.object.position.y > top0 - 2 }));
        for (const d of drop) if (d.up) d.o.visible = false; else if ((d.wait -= dt) < 0 && d.o.position.y > st.level - 6) { const y = d.o.position.y; d.v += (y > st.level ? 20 : -d.v * 4) * dt; d.o.position.y -= Math.max(1, d.v) * dt; if (y > st.level && d.o.position.y <= st.level) G.fx?.burst?.('splash', new THREE.Vector3(d.o.position.x, st.level, d.o.position.z), { scale: 1.4 }); } } U.skTide?.value.set(st.level, wet, open, 0);   // rock dries from the top down
      if (Math.abs(st.level - mapAt.y) > .45 || Math.abs(b.x - mapAt.x) > 20 || Math.abs(b.z - mapAt.z) > 20) photograph(b.x, st.level, b.z);
    },
    stop() { finale(null); U.skTide?.value.set(-999, -999, 0, 0); map.dispose(); geo.dispose(); mat.dispose(); floor.geometry.dispose(); floor.material.dispose(); mm.dispose(); group.removeFromParent(); },
  };
  return api;
}
