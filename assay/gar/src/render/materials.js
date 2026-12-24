// GAR material library. Physically based materials from three.js, extended in the shader with:
// - illustrated surface detail computed in the rest pose (so it sticks to the body as it moves)
// - baked occlusion from the sculpt
// - per-character deterioration: dirt, mud, wet, soot, scratches, dents, blood, cloth wear
// - skin light transport and a cool sky rim
import * as THREE from 'three';

export const NOISE = /* glsl */`
float gh(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
// the eight corners' numbers are gh() of each, worked out together: what the corners share is summed once (the same noise as asking eight times)
float gn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  vec3 a = fract(i * 0.3183099 + 0.1) * 17.0, b = fract((i + 1.0) * 0.3183099 + 0.1) * 17.0;
  vec4 u = vec4(a.x, b.x, a.x, b.x), v = vec4(a.y, a.y, b.y, b.y), m = u * v, s = u + v;
  vec4 h = mix(fract(m * a.z * (s + a.z)), fract(m * b.z * (s + b.z)), f.z); vec2 w = mix(h.xy, h.zw, f.y); return mix(w.x, w.y, f.x); }
float gf(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * gn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
// cellular, for gilt leaf and hammered metal
vec2 gcell(vec3 p){ vec3 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
  for (int z=-1; z<=1; z++) for (int y=-1; y<=1; y++) for (int x=-1; x<=1; x++){
    vec3 g = vec3(x,y,z); vec3 o = vec3(gh(i+g), gh(i+g+7.1), gh(i+g+3.3)); vec3 r = g + o - f; float d = dot(r,r);
    if (d < d1){ d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  return vec2(sqrt(d1), sqrt(d2)); }
`;

// One deterioration state per character; every material of that character shares it.
export function wearState() {
  const pts = []; for (let i = 0; i < 8; i++) pts.push(new THREE.Vector4(0, -10, 0, 0));
  return {
    uDirt: { value: 0.12 }, uMud: { value: 0.0 }, uMudLine: { value: 0.0 }, uWet: { value: 0.0 }, uWetLine: { value: 0.0 },
    uSoot: { value: 0.05 }, uScratch: { value: 0.08 }, uDamage: { value: 0.0 }, uBlood: { value: 1.0 }, uFray: { value: 0.1 },
    uBloodPts: { value: pts }, uSway: { value: new THREE.Vector3() }, uTele: { value: 0 }, uTeleCol: { value: new THREE.Color(1, 0.8, 0.4) },
    uHit: { value: 0 }, uSmudge: { value: new THREE.Vector4(0, -10, 0, 0) },
  };
}
export const GLOBAL = { uTime: { value: 0 }, uRim: { value: new THREE.Color(0.55, 0.68, 0.9) }, uPaint: { value: 1 }, uCloudSh: { value: 0 } };
// the shadows of the clouds going over the valley: two noise lookups on the ground's own position, drifting the way
// the sky's clouds go. uCloudSh is how dark they are (set from the hour; none in mist, rain or at night). Needs NOISE and uTime.
export const CLOUD_SH = /* glsl */`
uniform float uCloudSh;
float cloudShade(vec3 p){ if (uCloudSh <= 0.0) return 1.0;
  vec2 q = p.xz * 0.016 + vec2(uTime * 0.012, uTime * 0.0045);
  float n = gn(vec3(q, 0.0)) * 0.65 + gn(vec3(q * 2.3, 4.0)) * 0.35;
  return 1.0 - smoothstep(0.5, 0.66, n) * uCloudSh; }
`;

// kinds: plate gilt bronze steel skin lip cloth leather hair glove boot eye
const KIND = {
  plate:   { color: '#dccfb4', rough: 0.4, metal: 0.0, clearcoat: 0.22, ccRough: 0.25 },
  gilt:    { color: '#d9a94a', rough: 0.3, metal: 1.0 },
  bronze:  { color: '#9c6a3a', rough: 0.42, metal: 1.0 },
  steel:   { color: '#c9ccd0', rough: 0.22, metal: 1.0 },
  skin:    { color: '#c99a7c', rough: 0.64, metal: 0.0, sheen: 0.12, spec: 0.45 },
  lip:     { color: '#b4766a', rough: 0.45, metal: 0.0 },
  cloth:   { color: '#4b3168', rough: 0.85, metal: 0.0, sheen: 0.12 },
  leather: { color: '#3b2a1f', rough: 0.62, metal: 0.0 },
  glove:   { color: '#3a2a20', rough: 0.58, metal: 0.0 },
  boot:    { color: '#2f231b', rough: 0.55, metal: 0.0 },
  hair:    { color: '#e2b955', rough: 0.45, metal: 0.0 },
  eye:     { color: '#ffffff', rough: 0.1, metal: 0.0 },
  dark:    { color: '#1b1512', rough: 0.6, metal: 0.0 },
};

export function makeMaterial(kind, opts = {}, wear) {
  const k = { ...KIND[kind], ...opts };
  const m = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(k.color), roughness: k.rough, metalness: k.metal,
    clearcoat: k.clearcoat || 0, clearcoatRoughness: k.ccRough ?? 0.3,
    sheen: k.sheen || 0, sheenColor: new THREE.Color(k.color).lerp(new THREE.Color('#ffffff'), 0.1), sheenRoughness: 0.6,
    side: k.side || THREE.FrontSide, map: k.map || null, metalnessMap: k.metalnessMap || null, roughnessMap: k.roughnessMap || null,
    vertexColors: !!k.vcol, transparent: !!k.transparent, alphaTest: k.alphaTest || 0,
  });
  if (k.spec !== undefined) m.specularIntensity = k.spec;
  m.userData.kind = kind; m.userData.opts = opts;
  if (kind === 'skin') m.envMapIntensity = 0.55;
  if (kind === 'plate') m.envMapIntensity = 0.7;
  // gilt is leaf, laid thin: it takes the light but never mirrors the sky to white
  if (kind === 'gilt') m.envMapIntensity = 0.5;
  // hair is lit by its own painted highlight, not by a mirror of the sky
  if (kind === 'hair') { m.envMapIntensity = 0.35; m.specularIntensity = 0.3; }
  // dyed cloth and dark leather keep their colour: the sky's reflection would wash a deep violet to grey-blue
  if (kind === 'cloth') { m.envMapIntensity = 0.2; m.specularIntensity = 0.25; }
  if (kind === 'leather' || kind === 'glove' || kind === 'boot' || kind === 'dark') { m.envMapIntensity = 0.25; m.specularIntensity = 0.3; }
  const W = wear || wearState();
  const KD = { plate: 1, gilt: 2, bronze: 3, steel: 4, skin: 5, lip: 5, cloth: 6, leather: 7, glove: 7, boot: 7, hair: 8, eye: 9, dark: 7 }[kind] || 0;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, W, GLOBAL);
    sh.defines = { ...sh.defines };   // a copy: written onto the material itself they changed what three knows it by, and everybody's shaders were made twice
    sh.defines.GK = KD;
    if (k.ao !== false) sh.defines.GAO = 1;
    if (k.strand) sh.defines.GSTRAND = 1;
    if (k.cape) { sh.defines.GCAPE = 1; sh.uniforms.uHem = { value: new THREE.Color(k.hem || k.color) }; sh.uniforms.uLining = { value: new THREE.Color(k.lining || k.color).multiplyScalar(k.lining ? 1 : 0.55) }; m.userData.capeU = { hem: sh.uniforms.uHem.value, lining: sh.uniforms.uLining.value }; }
    if (k.face && m.userData.face) { sh.defines.GFACE = 1; Object.assign(sh.uniforms, m.userData.face); }
    if (m.userData.jaw) { sh.defines.GJAW = 1; Object.assign(sh.uniforms, m.userData.jaw); }
    if (k.close !== undefined) { sh.defines.GCLOSE = 1; sh.uniforms.uWorn = { value: k.close }; if (k.quilt) sh.defines.GQUILT = 1; }
    if (k.trim) { sh.defines.GTRIM = 1; sh.uniforms.uTrimCol = { value: new THREE.Color(k.trim) }; }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vRest; varying vec3 vRestN; varying float vAO; varying vec3 vWorld; varying float vAlong; varying vec3 vStrand; varying vec2 vGuv;
        attribute float ao; attribute float along; attribute vec3 strand;
        uniform vec3 uSway;
        #ifdef GTRIM
        attribute vec4 tw; varying vec4 vTw;
        #endif
        #ifdef GFACE
        attribute float fw; varying float vFw;
        #endif
        #ifdef GJAW
        uniform float uJaw; uniform vec4 uJawO; uniform vec2 uJawM;   // how far it has dropped (radians); the head's origin and scale; the mouth's height and half width
        // the jaw turns on its hinge under the ear, and takes with it everything below the line of the mouth
        vec3 jawDrop(vec3 p) {
          vec3 l = (p - uJawO.xyz) / uJawO.w; float ax = abs(l.x);
          float out1 = smoothstep(uJawM.y * 0.35, uJawM.y + 0.03, ax);
          float edge = mix(uJawM.x, 0.052, smoothstep(0.075, 0.0, l.z)), soft = mix(0.0045 + uJaw * 0.05, 0.034, out1);
          float below = 1.0 - smoothstep(edge - soft, edge + soft * mix(0.0, 0.6, out1), l.y);
          float w = below * smoothstep(-0.066, -0.018, l.y) * smoothstep(-0.005, 0.045, l.z);
          vec2 r = l.yz - vec2(0.05, -0.012);
          l.y -= uJaw * r.y * w; l.z += uJaw * r.x * w * 0.7;
          l.x *= 1.0 - uJaw * 0.22 * w * smoothstep(0.02, 0.06, ax);
          return l * uJawO.w + uJawO.xyz;
        }
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRest = position; vRestN = normal; vGuv = uv;
        #ifdef GFACE
        vFw = fw;
        #endif
        #ifdef GJAW
        if (uJaw > 0.0) transformed = jawDrop(transformed);
        #endif
        #ifdef GTRIM
        vTw = tw;
        #endif
        #ifdef GAO
        vAO = ao;
        #else
        vAO = 1.0;
        #endif
        #ifdef GSTRAND
        vAlong = along; vStrand = normalize(normalMatrix * strand);
        transformed += uSway * along * along;
        #else
        vAlong = 0.0; vStrand = vec3(0.0,1.0,0.0);
        #endif`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vRest; varying vec3 vRestN; varying float vAO; varying vec3 vWorld; varying float vAlong; varying vec3 vStrand; varying vec2 vGuv;
        uniform float uDirt, uMud, uMudLine, uWet, uWetLine, uSoot, uScratch, uDamage, uBlood, uFray, uTime, uTele, uHit;
        uniform vec4 uBloodPts[8]; uniform vec4 uSmudge; uniform vec3 uRim, uTeleCol; uniform float uPaint;
        float gWet = 0.0; float gMud = 0.0; float gEye = 0.0; float gWhite = 0.0; float gH = 0.0; float gGilt = 0.0;
        #ifdef GFACE
        varying float vFw; uniform sampler2D uFaceLine, uFaceMask, uIris; uniform vec4 uEyeC; uniform float uEyeS; uniform vec4 uHl; uniform vec2 uHlR; uniform vec3 uHlC;
        #endif
        #ifdef GTRIM
        varying vec4 vTw; uniform vec3 uTrimCol;
        #endif
        #ifdef GCLOSE
        uniform float uWorn;
        #endif
        #ifdef GCAPE
        uniform vec3 uHem, uLining;
        #endif
        ${NOISE}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        {
          vec3 rp = vRest * 1.0;
          float n1 = gf(rp * 9.0), n2 = gf(rp * 38.0), n3 = gn(rp * 140.0);
          vec3 col = diffuseColor.rgb;
          // illustrated variation: broad tonal drift and fine brush grain
          #if GK == 1
            col *= 0.94 + n1 * 0.1; col = mix(col, col * vec3(1.03, 0.99, 0.93), smoothstep(0.4, 0.7, n2));
            roughnessFactor = clamp(roughnessFactor + (n2 - 0.5) * 0.12, 0.05, 1.0);
          #elif GK == 2
            vec2 c = gcell(rp * 70.0); float leaf = smoothstep(0.0, 0.08, c.y - c.x);
            col *= 0.94 + gh(floor(rp * 70.0)) * 0.1; col = mix(col * 0.93, col, leaf);
            roughnessFactor = mix(roughnessFactor + 0.1, roughnessFactor, leaf) + (n3 - 0.5) * 0.06;
          #elif GK == 3
            // turning marks from the lathe, drawn only where they are wider than a pixel
            float la3 = rp.y * 2200.0 + n2 * 6.0;
            float lines = mix(0.5 + 0.5 * sin(la3), 0.5, smoothstep(0.5, 1.8, fwidth(la3)));
            col *= 0.85 + lines * 0.06 + n1 * 0.12;
            col = mix(col, vec3(0.32, 0.22, 0.34) * 0.7, smoothstep(0.55, 0.85, n1) * 0.35); // heat tint
            roughnessFactor = clamp(roughnessFactor + lines * 0.12 - 0.04 + (1.0 - vAO) * 0.3, 0.05, 1.0);
            col *= mix(0.55, 1.0, vAO);
          #elif GK == 4
            roughnessFactor += (n2 - 0.5) * 0.1;
          #elif GK == 5
            col *= 0.95 + n1 * 0.08; col = mix(col, col * vec3(1.06, 0.9, 0.88), smoothstep(0.55, 0.8, gf(rp * 18.0)) * 0.35);
          #elif GK == 6
            #ifdef GCAPE
              vec2 wv = vGuv * vec2(260.0, 300.0);
              // the lining is its own, deeper cloth
              if (gl_FrontFacing) col = uLining;
              // the border: a woven gilt band along the hem and up both sides, and a fine line inside it
              float bd = min(vGuv.y * 1.25, min(vGuv.x, 1.0 - vGuv.x)), ba = fwidth(bd) + 0.0005;
              float hemB = 1.0 - smoothstep(0.03, 0.03 + ba, bd);
              float hemL = (1.0 - smoothstep(0.004, 0.004 + ba, abs(bd - 0.046)));
              vec3 hemC = uHem * (0.85 + 0.15 * sin((vGuv.x + vGuv.y) * 220.0));
              col = mix(col, hemC, max(hemB, hemL * 0.9));
              // the folds: valleys deepen in the cloth's own colour (drawn in, as a painter would, not left to the sun)
              col *= mix(vec3(0.42, 0.38, 0.5), vec3(1.0), smoothstep(0.45, 1.0, vAO));
            #else
              vec2 wv = vec2(dot(rp, vec3(1.0, 0.3, 0.0)), dot(rp, vec3(0.0, 1.0, 0.4))) * 420.0;
            #endif
            float weave = 0.5 + 0.25 * (sin(wv.x) * sin(wv.y) + sin(wv.x + wv.y * 0.5));
            // the weave is only drawn where a thread is wider than a pixel: at fighting distance it is plain cloth
            float wfar = smoothstep(0.22, 0.8, max(fwidth(wv.x), fwidth(wv.y)));
            col *= 0.86 + mix(weave, 0.5, wfar) * 0.16 + n1 * 0.08;
          #elif GK == 8
            #ifdef GSTRAND
            {
              // painted hair: deeper at the root, lighter to the tip, brush strokes running along each lock
              float st = gn(vec3(vGuv.x * 30.0, vGuv.y * 1.6, 1.7)), st2 = gn(vec3(vGuv.x * 9.0, vGuv.y * 0.8, 5.1));
              col *= mix(0.72, 1.07, smoothstep(0.1, 0.95, vAlong));
              col *= 0.9 + 0.14 * st + 0.08 * st2;
              col = mix(col, col * vec3(0.7, 0.6, 0.5), smoothstep(0.6, 0.78, st2) * 0.4);
              // drawn strands: two fine lines down each lock, wandering a little, gone before the tip
              if (vGuv.x > 0.0) {
                float ux = fract(vGuv.x), sd0 = floor(vGuv.x);
                float wob = 0.035 * sin(vGuv.y * 5.0 + sd0 * 1.7), ua = fwidth(ux) + 0.004;
                float l1 = 1.0 - smoothstep(0.012, 0.012 + ua, abs(ux - 0.32 - wob));
                float l2 = 1.0 - smoothstep(0.009, 0.009 + ua, abs(ux - 0.69 + wob * 0.8));
                float fade = smoothstep(0.08, 0.3, vGuv.y) * (1.0 - smoothstep(0.62, 0.9, vGuv.y));
                col = mix(col, col * vec3(0.58, 0.48, 0.42), max(l1, l2 * 0.8) * fade * 0.75);
              }
            }
            #endif
          #elif GK == 7
            col *= 0.86 + n1 * 0.2; roughnessFactor += (n2 - 0.5) * 0.2;
            col = mix(col, col * 1.35, smoothstep(0.62, 0.85, n2) * 0.4); // scuffed highlights
          #endif
          #ifdef GFACE
          {
            // the drawn face: the eye (white and iris) shows through the lid opening, the line work lies over it
            float fwt = smoothstep(0.0, 0.6, vFw);
            vec2 ec = vGuv.x > 0.5 ? uEyeC.xy : uEyeC.zw;
            vec2 iuv = (vGuv - ec) * uEyeS + 0.5;
            vec3 eyeC = texture2D(uIris, clamp(iuv, 0.0, 1.0)).rgb;
            gEye = texture2D(uFaceMask, vGuv).r * fwt;
            gWhite = gEye * smoothstep(0.3, 0.32, length(iuv - 0.5));
            col = mix(col, eyeC, gEye);
            vec4 ln = texture2D(uFaceLine, vGuv);
            {
              // the hairline: fine short hairs running out of it onto the skin, and the shade under it, so hair grows out of a head
              vec3 hp = (vRest - uHl.xyz) / uHl.w, hr = vec3(0.073, uHlR.x, 0.1), hq = (hp - vec3(0.0, 0.07, 0.1)) / hr; float he = length(hq), hd = (1.0 - he) * 0.076 + 0.0105, hk = smoothstep(0.086, 0.108, hp.y);
              if (uHlR.y > 0.5 && hk > 0.0 && hd > -0.004 && hd < 0.02 && hp.z > 0.0) {
                float ha = atan(hq.x, hq.y) * 58.0 + gn(vec3(hp.x * 170.0, hd * 190.0, 1.0)) * 2.2, hi = floor(ha), hw = fwidth(ha);
                float ln1 = 0.003 + 0.0042 * gh(vec3(hi, 3.0, 1.0)), tp = clamp(1.0 - hd / ln1, 0.0, 1.0);
                float st = (1.0 - smoothstep(0.26 * tp, 0.26 * tp + max(hw, 0.14), abs(fract(ha) - 0.3 - 0.4 * gh(vec3(hi, 5.0, 2.0))))) * step(0.001, tp) * (0.25 + 0.75 * gh(vec3(hi, 9.0, 4.0)));
                col = mix(col, col * vec3(0.8, 0.66, 0.6), (1.0 - smoothstep(0.0, 0.011, hd)) * 0.42 * hk);
                col = mix(col, uHlC, st * hk * 0.55 * (1.0 - smoothstep(0.7, 1.6, hw)));
              }
            }
            col = mix(col, ln.rgb, ln.a * fwt);
            roughnessFactor = mix(roughnessFactor, 0.3, gEye * (1.0 - ln.a));
          }
          #endif
          #ifdef GTRIM
          {
            // Plate is drawn as well as lit. The edge distance (in trim widths) gives a gilt band with a
            // rounded bead, the line that seats it, and an incised line running parallel inside it.
            float e = vTw.x, aa = max(fwidth(e), 0.015);
            float gz = step(0.5, vTw.z), iz = step(0.9, vTw.z);
            float band = (1.0 - smoothstep(1.0 - aa, 1.0 + aa, e)) * gz;
            float ly = abs(vTw.y), la = max(fwidth(vTw.y), 0.015);
            // a designed line crosses the surface at a known slope; where its coordinate leaps (the far side of a
            // limb, where the sign turns over) there is no line to draw
            float lok = 1.0 - smoothstep(420.0, 620.0, fwidth(vTw.y) / max(fwidth(vRest.x) + fwidth(vRest.y) + fwidth(vRest.z), 1e-6));
            float line = (1.0 - smoothstep(1.0 - la, 1.0 + la, ly)) * lok;
            float seat = smoothstep(1.0 - aa, 1.0 + aa, e) * (1.0 - smoothstep(1.2, 1.2 + aa * 2.0, e)) * gz;
            seat = max(seat, smoothstep(1.0 - la, 1.0 + la, ly) * (1.0 - smoothstep(1.3, 1.3 + la * 2.0, ly)) * lok);
            float inc = 0.0, grv = 0.0, emb = 0.0, embH = 0.0;
            #if GK == 1 || GK == 3 || GK == 4
              inc = (1.0 - smoothstep(0.07, 0.07 + aa, abs(e - 1.85))) * iz;
              // flutes: incised lines at the integer values of a coordinate, stopping short of the trim
              float gcd = abs(fract(vTw.w + 0.5) - 0.5), ga = max(fwidth(vTw.w), 0.004);
              grv = (1.0 - smoothstep(0.04, 0.04 + ga, gcd)) * smoothstep(2.4, 3.4, e);
              // the plate's own form shading: a touch deeper toward its edges, as it would be painted
              col *= mix(vec3(0.84, 0.82, 0.8), vec3(1.0), smoothstep(0.6, 5.0, e));
              // the sun: twelve rays, long and short by turns, round a ring
              float er = length(vGuv), ra = max(fwidth(er), 0.004);
              if (er < 1.2 && vRestN.z > 0.0) {
                float ea = atan(vGuv.y, vGuv.x) / 6.2831853 * 12.0;
                float et = abs(fract(ea + 0.5) - 0.5) * 2.0;
                float r1 = mod(floor(ea + 0.5), 2.0) < 0.5 ? 1.0 : 0.8;
                float tpr = clamp((r1 - er) / (r1 - 0.52), 0.0, 1.0);
                float ta = ra * 12.0 / (3.14159 * max(er, 0.2));
                float ray = (1.0 - smoothstep(0.62 * tpr - ta, 0.62 * tpr + ta, et)) * smoothstep(0.52 - ra, 0.52 + ra, er) * step(er, r1);
                float ring = 1.0 - smoothstep(0.035, 0.035 + ra, abs(er - 0.47));
                emb = max(ray, ring);
                embH = max(ray * (0.62 * tpr - et) * 1.2, ring * (1.0 - abs(er - 0.47) / 0.04));
              }
            #endif
            gGilt = max(max(band, line), emb);
            float leaf = 0.0; vec3 gc = uTrimCol;   // the leaf is looked for only where there is some
            if (gGilt > 0.0) { vec2 c2 = gcell(rp * 70.0); leaf = smoothstep(0.0, 0.08, c2.y - c2.x); gc = uTrimCol * (0.94 + gh(floor(rp * 70.0)) * 0.1); gc = mix(gc * 0.93, gc, leaf); }
            col *= 1.0 - 0.55 * max(seat, max(inc, grv) * 0.85);
            col = mix(col, gc, gGilt);
            roughnessFactor = mix(roughnessFactor, 0.3 + (1.0 - leaf) * 0.08, gGilt); metalnessFactor = mix(metalnessFactor, 1.0, gGilt);
            // relief for the light: a half-round bead on the band, a raised line, cut lines
            // (the bead sits a little in from the rim, so the plate's cut edge stays flat)
            float ec = smoothstep(0.22, 0.62, e) * (1.0 - smoothstep(0.62, 1.02, e));
            gH = 0.0015 * ec * gz * mix(0.3, 1.0, iz) + 0.001 * (1.0 - ly * ly) * line + 0.0007 * clamp(embH, 0.0, 1.0)
               - 0.0005 * inc - 0.0007 * grv;
          }
          #endif
          #ifdef GCLOSE
          // Seen close: what a harness and a coat are made of. Named people only, and only within a few paces: past that it is
          // smaller than a pixel, so none of it is worked out.
          float cpx = length(fwidth(vRest)), cl = 1.0 - smoothstep(0.0032, 0.0062, cpx);
          if (cl > 0.01) {
            #ifdef GTRIM
            // along the edge: the way the edge coordinate does not change
            vec3 te = dFdx(rp) * dFdy(vTw.x) - dFdy(rp) * dFdx(vTw.x); bool up = abs(te.y) > 0.75 * length(te.xz);
            #endif
            #if GK == 1
              // planished: the hammer's faces are still in it, so the light breaks up as it slides over
              gH += (gn(rp * 44.0) * 0.00042 + gn(rp * 105.0) * 0.00009) * cl * (1.0 - gGilt);
              // what runs down out of the seams and dries there
              float run = gn(vec3(rp.x * 75.0, rp.y * 5.0, rp.z * 75.0)) * 0.65 + n2 * 0.35;
              col = mix(col, col * vec3(0.74, 0.66, 0.54), smoothstep(0.5, 0.78, run) * (0.12 + 0.5 * uWorn + 0.5 * (1.0 - vAO)) * cl * (1.0 - gGilt));
              // knocks: the ivory gone in a chip, the steel under it dull, a bright lip on its upper side
              vec3 kp = rp * 30.0, ki = floor(kp); float kr = gh(ki + 4.0);
              #ifdef GTRIM
              kr += 0.12 * uWorn * (1.0 - smoothstep(1.5, 4.0, vTw.x));
              #endif
              if (kr > 1.0 - 0.34 * uWorn) {
                vec3 kc = 0.3 + 0.4 * vec3(gh(ki + 1.0), gh(ki + 2.0), gh(ki + 3.0)), kd = fract(kp) - kc; kd.x += kd.y * (gh(ki + 6.0) - 0.5);
                float kq = length(kd * vec3(1.0, 1.7, 1.0)) + (n3 - 0.5) * 0.16, kz = 0.04 + 0.15 * gh(ki + 5.0) * gh(ki + 8.0), kw = cpx * 30.0;
                float chip = (1.0 - smoothstep(kz - kw * 0.5, kz + kw * 0.5, kq)) * cl * (1.0 - gGilt), lip = (1.0 - smoothstep(0.0, 0.03 + kw, abs(kq - kz))) * step(0.0, kd.y) * cl * (1.0 - gGilt);
                col = mix(col, vec3(0.2, 0.19, 0.185), chip * 0.8); col = mix(col, vec3(0.95, 0.92, 0.86), lip * 0.4); metalnessFactor = mix(metalnessFactor, 0.6, chip); roughnessFactor = mix(roughnessFactor, 0.5, chip); gH -= 0.0004 * chip;
              }
              // hairline scores, all roughly the way a blade slides
              float sl = dot(rp, vec3(0.75, 0.6, 0.5)) * 520.0 + gn(rp * 9.0) * 26.0, sk = abs(fract(sl) - 0.5), sw = fwidth(sl);
              col *= 1.0 - (1.0 - smoothstep(0.03, 0.05 + sw, sk)) * step(0.985 - 0.07 * uWorn, gh(vec3(floor(sl), floor(rp.y * 34.0 + rp.x * 20.0), 2.0))) * 0.2 * cl * (1.0 - smoothstep(0.5, 1.2, sw));
              #ifdef GTRIM
              // rivets, a finger apart, inside the border of the trunk's own plates
              if (vTw.z > 0.9 && abs(rp.x) < 0.17 && rp.y > 0.95) {
                float rs = (up ? rp.y : atan(rp.x, rp.z + 0.02) * 0.14) / 0.03, rd = length(vec2((fract(rs) - 0.5) * 0.03, (vTw.x - 3.0) * 0.0128)), ra = cpx * 0.6;
                float rv = (1.0 - smoothstep(0.0031 - ra, 0.0031 + ra, rd)) * cl, rh = (1.0 - smoothstep(0.003, 0.0055 + ra, rd)) * cl;
                col *= 1.0 - 0.45 * (rh - rv * rh); col = mix(col, uTrimCol * 0.92, rv); metalnessFactor = mix(metalnessFactor, 0.9, rv); roughnessFactor = mix(roughnessFactor, 0.34, rv); gH += 0.0016 * rv * (1.0 - rd / 0.0034); gGilt = max(gGilt, rv);
              }
              #endif
            #elif GK == 6 && !defined(GCAPE)
              #ifdef GTRIM
              // a hung panel: long folds down it, a line of stitching inside the border, and the hem has been through wet grass
              float fo = gn(vec3(rp.x * 27.0 + rp.y * 1.5, rp.y * 2.2, 3.0)) * 0.7 + gn(vec3(rp.x * 58.0 - rp.y * 4.0, rp.y * 5.0, 8.0)) * 0.3;
              gH += fo * 0.0062 * cl * (1.0 - gGilt); col *= mix(1.0, 0.72 + 0.5 * fo, cl * (1.0 - gGilt));
              float stS = (up ? rp.y : rp.x) / 0.0105, sta = max(fwidth(vTw.x), 0.02), stitch = (1.0 - smoothstep(0.09, 0.09 + sta, abs(vTw.x - 2.0))) * smoothstep(0.18, 0.3, abs(fract(stS) - 0.5) + 0.06) * cl * step(0.5, vTw.z);
              col = mix(col, col * 0.45 + uTrimCol * 0.4, stitch * 0.85);
              col = mix(col, vec3(0.2, 0.16, 0.11), uWorn * 0.55 * smoothstep(0.35, 0.7, n1 + 0.3 * n2) * (1.0 - smoothstep(0.55, 0.95, rp.y)) * cl);
              #elif defined(GQUILT)
              // the arming doublet: quilted on the cross, each square a little proud of its stitching
              float qa = (rp.x + rp.z + rp.y) / 0.034, qb = (rp.x + rp.z - rp.y) / 0.034, q1 = abs(fract(qa) - 0.5), q2 = abs(fract(qb) - 0.5), qe = 0.5 - max(q1, q2);
              gH += 0.0034 * smoothstep(0.0, 0.36, qe) * cl; col *= mix(1.0, 0.62 + 0.46 * smoothstep(0.0, 0.16, qe), cl);
              #else
              // worn cloth: it breaks across the body and gathers
              float cf = gn(vec3(rp.x * 13.0, rp.y * 9.0 + rp.x * 11.0, rp.z * 13.0)), cr = 1.0 - abs(cf * 2.0 - 1.0), cf2 = 1.0 - abs(gn(vec3(rp.x * 31.0 + 5.0, rp.y * 17.0 - rp.x * 20.0, rp.z * 31.0)) * 2.0 - 1.0);
              gH += (cr * cr * 0.0052 + cf2 * cf2 * 0.0014) * cl; col *= mix(1.0, 0.84 + 0.2 * cr + 0.05 * cf2, cl);
              #endif
              #ifdef GTRIM
              // the thread itself: a twill, on the cross
              float tw1 = (rp.x + rp.y * 1.1 + rp.z) * 1050.0, twf = 1.0 - smoothstep(0.7, 2.4, fwidth(tw1)); col *= 1.0 + 0.09 * sin(tw1) * twf * cl;
              #endif
            #elif GK == 7
              // hide: a fine pebble, rubbed pale on the high places
              float pb = gn(rp * 210.0); gH += (pb * 0.00022 + n2 * 0.0006) * cl; col = mix(col, col * 1.5 + 0.012, smoothstep(0.55, 0.85, n2) * (0.15 + 0.4 * uWorn) * cl);
            #elif GK == 5
              // skin is not one colour: small warm and cool under it
              float mo = gn(rp * 95.0) * 0.6 + n3 * 0.4; col *= mix(vec3(1.0), mix(vec3(0.965, 0.95, 0.955), vec3(1.03, 1.0, 0.985), mo), cl * (1.0 - gEye));
            #elif GK == 8
              if (vGuv.x <= 0.0) { float cb = gn(vec3(rp.x * 330.0, rp.y * 16.0, rp.z * 16.0)) * 0.6 + gn(vec3(rp.x * 130.0 + 9.0, rp.y * 9.0, rp.z * 9.0)) * 0.4; col *= mix(1.0, 0.56 + 0.82 * cb, cl); }   /* the scalp: combed */
              else { float fs = gn(vec3(vGuv.x * 84.0, vGuv.y * 2.4, 3.3)); col *= mix(1.0, 0.8 + 0.4 * fs, cl); }
            #endif
          }
          #endif
          // ---- deterioration. Each is worked out only where there is any of it: most of the noise in this shader is here, and on
          // clean harness it was all being summed, for every pixel of everybody, to be multiplied by nothing
          float h = vRest.y;
          // dirt: settles in recesses and low on the body
          float dirtM = uDirt * smoothstep(0.35, 0.75, n1 + (1.0 - vAO) * 0.6 + (1.0 - smoothstep(0.0, 1.0, h)) * 0.3);
          vec3 dirtC = vec3(0.24, 0.19, 0.14);
          // mud: climbs from the feet, splashed edge
          if (uMud > 0.0) {
            gMud = uMud * (1.0 - smoothstep(uMudLine - 0.06, uMudLine + 0.06, h + (n2 - 0.5) * 0.16));
            if (h < uMudLine + 0.5) gMud = max(gMud, uMud * 0.6 * smoothstep(0.72, 0.9, gf(rp * 22.0 + 3.0)) * (1.0 - smoothstep(0.0, uMudLine + 0.5, h)));
          }
          vec3 mudC = vec3(0.2, 0.15, 0.1);
          // soot: smears where hands and blades pass
          float sootM = uSoot > 0.0 ? uSoot * smoothstep(0.6, 0.85, gf(rp * 6.0 + 9.0)) : 0.0;
          #if GK == 9
            dirtM = 0.0; gMud = 0.0; sootM = 0.0;
          #endif
          #if GK == 5 || GK == 8
            gMud *= 0.4; dirtM *= 0.6;
          #endif
          dirtM *= 1.0 - gEye; sootM *= 1.0 - gEye; gMud *= 1.0 - gEye;
          col = mix(col, col * 0.45 + dirtC * 0.4, dirtM * 0.55);
          col = mix(col, vec3(0.07, 0.06, 0.055), sootM * 0.6);
          col = mix(col, mudC, gMud * 0.85);
          roughnessFactor = mix(roughnessFactor, 0.9, max(gMud * 0.7, dirtM * 0.4));
          metalnessFactor *= 1.0 - max(gMud, dirtM * 0.4);
          // scratches on hard surfaces
          #if GK == 1 || GK == 2 || GK == 3 || GK == 4
            float scf = 1.0 - smoothstep(0.002, 0.007, length(fwidth(rp)));   // a scratch finer than a pixel is not a white speck
            if (scf > 0.0 && uScratch > 0.0 && gn(rp * 12.0) >= 1.0 - uScratch) {
              float sc = smoothstep(0.985, 1.0, abs(sin(dot(rp, normalize(vec3(3.0, 1.0, 2.0))) * 240.0 + gn(rp * 30.0) * 8.0))) * scf;
              col = mix(col, vec3(0.92, 0.88, 0.8) * (GK == 2 ? 1.2 : 0.7), sc * 0.7 * smoothstep(0.02, 0.2, uScratch));
              roughnessFactor = mix(roughnessFactor, 0.6, sc);
            }
            // dents
            if (uDamage > 0.0) col *= 1.0 - uDamage * smoothstep(0.62, 0.8, gf(rp * 14.0 + 21.0)) * 0.25;
          #endif
          // cloth wear: frayed, faded patches
          #if GK == 6
            col = mix(col, col * vec3(1.15, 1.1, 1.05) + 0.03, uFray * smoothstep(0.55, 0.8, n2));
          #endif
          // blood: splats at recorded hit points
          if (uBlood > 0.0) {
            float bd = 9.0; for (int i = 0; i < 8; i++) if (uBloodPts[i].w >= 0.0001) bd = min(bd, length(vRest - uBloodPts[i].xyz) / max(uBloodPts[i].w, 1e-3));
            if (bd < 1.36) {
              float bl = 1.0 - smoothstep(0.3, 1.0, bd + (gn(vRest * 90.0) - 0.5) * 0.7);
              col = mix(col, vec3(0.28, 0.035, 0.03), bl * uBlood * 0.85);
              roughnessFactor = mix(roughnessFactor, 0.25, bl * uBlood * 0.6);
            }
          }
          // wet: darker and glossier below the water line, drying from the top
          gWet = uWet * (1.0 - smoothstep(uWetLine - 0.05, uWetLine + 0.05, h + (n1 - 0.5) * 0.1));
          #if GK != 9
            col *= mix(1.0, GK == 1 || GK == 2 || GK == 3 || GK == 4 ? 0.92 : 0.6, gWet);
            roughnessFactor = mix(roughnessFactor, 0.12, gWet * 0.85);
          #endif
          // canonical soot smudge (Kael's cheek), independent of procedural dirt
          #if GK == 5
            if (uSmudge.w > 0.0 && distance(vRest, uSmudge.xyz) < uSmudge.w * 2.6) {
            vec3 sd = (vRest - uSmudge.xyz) / max(uSmudge.w, 1e-4);
            vec2 st = vec2(dot(sd.xy, vec2(0.83, -0.55)), dot(sd.xy, vec2(0.55, 0.83)));   // along and across the stroke
            // a thumb of soot dragged across the cheek: dense where it landed, feathering along the drag
            float sm = length(vec3(st.x * 0.5, st.y * 1.7, sd.z * 1.2));
            float streak = 0.62 + 0.38 * gn(vec3(st.y * 7.0, st.x * 0.9, 0.0));
            float smm = (1.0 - smoothstep(0.25, 1.0, sm + (gn(vRest * 110.0) - 0.5) * 0.3)) * streak * step(0.0001, uSmudge.w);
            col = mix(col, vec3(0.07, 0.062, 0.06), clamp(smm, 0.0, 1.0) * 0.8 * (1.0 - gEye));
            }
          #endif
          diffuseColor.rgb = col;
          roughnessFactor = clamp(roughnessFactor, 0.04, 1.0);
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        #if defined(GTRIM) || defined(GCLOSE)
        {
          // relief drawn in the shader, lit as form
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
          float det = dot(sx, r1);
          vec3 grad = sign(det) * (dFdx(gH) * r1 + dFdy(gH) * r2);
          normal = normalize(abs(det) * normal - grad);
        }
        #endif`)
      .replace('#include <clearcoat_normal_fragment_begin>', `#include <clearcoat_normal_fragment_begin>
        #if (defined(GTRIM) || defined(GCLOSE)) && defined(USE_CLEARCOAT)
        clearcoatNormal = normal;
        #endif`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        reflectedLight.indirectDiffuse *= vAO; reflectedLight.indirectSpecular *= mix(0.35, 1.0, vAO);
        reflectedLight.directDiffuse *= mix(0.72, 1.0, vAO);`)
      .replace('#include <opaque_fragment>', `
        {
          vec3 V = normalize(vViewPosition);
          float nv = clamp(dot(normal, -V), 0.0, 1.0);
          // cool sky rim, art-directed
          #if GK == 8
          outgoingLight += mix(uRim, diffuseColor.rgb * 2.0, 0.7) * pow(1.0 - nv, 3.0) * 0.14;
          #else
          // (a dark surface takes less of it: black leather must not go milky at its edges)
          outgoingLight += uRim * pow(1.0 - nv, 3.0) * 0.16 * (GK == 9 ? 0.0 : 1.0) * mix(1.0, 0.4, gMud) * mix(0.2, 1.0, smoothstep(0.01, 0.25, dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2))));
          #endif
          // gold is gold whatever the sky is doing: a reflection keeps its strength and takes the leaf's own hue
          // (only the hottest glint is allowed to whiten)
          {
            #if GK == 2
            float gk = 1.0;
            #elif GK == 3
            float gk = 0.55;
            #else
            float gk = gGilt;
            #endif
            float gl0 = dot(outgoingLight, vec3(0.3, 0.55, 0.15));
            vec3 hue = diffuseColor.rgb / max(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)), 1e-3);
            outgoingLight = mix(outgoingLight, hue * gl0, gk * 0.74 * (1.0 - smoothstep(1.1, 2.4, gl0)));
          }
          #if GK == 4
          // steel mirrors the sky but is not painted by it: a blade is bright grey, not blue
          outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(0.3, 0.55, 0.15))) * vec3(0.99, 1.0, 1.03), 0.5);
          #endif
          // painted light: the side turned from the key leans cool, the terminator runs warm
          #if NUM_DIR_LIGHTS > 0 && GK != 9
          {
            float ndk = dot(normal, directionalLights[0].direction);
            float lit = smoothstep(-0.08, 0.4, ndk), term = exp(-pow((ndk - 0.1) / 0.17, 2.0));
            #if GK == 5
            // skin never greys in shadow: it falls toward a warm rose, and the terminator runs saturated
            vec3 paint = mix(vec3(0.97, 0.83, 0.85), vec3(1.0), lit) * mix(vec3(1.0), vec3(1.16, 0.93, 0.8), term * (1.0 - gEye));
            #elif GK == 6
            // dyed cloth: the shadow side deepens in its own hue, whatever the dye (gold stays gold, violet stays violet)
            vec3 own = diffuseColor.rgb / max(max(diffuseColor.r, diffuseColor.g), max(diffuseColor.b, 1e-3));
            vec3 paint = mix((0.72 + 0.28 * own) * 0.94, vec3(1.0), lit) * mix(vec3(1.0), vec3(1.08, 0.98, 0.92), term);
            #elif GK == 8
            // hair holds its colour in shadow and deepens: gold goes to amber, not to grey
            vec3 paint = mix(vec3(0.9, 0.76, 0.7), vec3(1.0), lit) * mix(vec3(1.0), vec3(1.1, 0.97, 0.84), term);
            #elif GK == 7
            // leather stays dark and warm in shadow
            vec3 paint = mix(vec3(0.86, 0.8, 0.82), vec3(1.0), lit) * mix(vec3(1.0), vec3(1.08, 0.98, 0.9), term);
            #elif GK == 1
            // ivory keeps its warmth: the shadow side falls to a soft mauve, never to steel blue
            vec3 paint = mix(vec3(0.9, 0.86, 0.96), vec3(1.0), lit) * mix(vec3(1.0), vec3(1.08, 0.99, 0.9), term);
            #else
            vec3 paint = mix(vec3(0.84, 0.92, 1.1), vec3(1.0), lit) * mix(vec3(1.0), vec3(1.1, 0.98, 0.86), term);
            #endif
            outgoingLight *= mix(vec3(1.0), paint, uPaint);
            // a painter's fill: the side turned from the sun is lifted in the surface's own colour, so the blue of the
            // sky never greys a dye or a head of hair
            #if GK == 5
            // an eye in the shade of the brow keeps its colour: gold leaf stays gold, it does not go to pewter
            outgoingLight += diffuseColor.rgb * (1.0 - lit) * 0.3 * uPaint * gEye;
            #endif
            #if GK == 6 || GK == 8
            outgoingLight += diffuseColor.rgb * (1.0 - lit) * 0.2 * uPaint * vAO;
            #elif GK == 1 || GK == 7
            outgoingLight += diffuseColor.rgb * (1.0 - lit) * 0.08 * uPaint * vAO;
            #endif
          }
          #endif
          #if GK == 5
            #if NUM_DIR_LIGHTS > 0
              vec3 L = directionalLights[0].direction;
              float ndl = dot(normal, L);
              float wrap = clamp(ndl * 0.5 + 0.5, 0.0, 1.0);
              outgoingLight += diffuseColor.rgb * vec3(0.62, 0.26, 0.12) * (wrap * (1.0 - clamp(ndl, 0.0, 1.0))) * 0.27 * (1.0 - gEye) * directionalLights[0].color;
            #endif
          #endif
          #if GK == 8 && defined(GSTRAND)
            #if NUM_DIR_LIGHTS > 0
              vec3 Hh = normalize(directionalLights[0].direction - V);
              float th = dot(vStrand, Hh);
              float sp = pow(sqrt(max(0.0, 1.0 - th * th)), 70.0);
              float sp2 = pow(sqrt(max(0.0, 1.0 - (th - 0.2) * (th - 0.2))), 18.0);
              float shadeF = clamp(dot(normal, directionalLights[0].direction) * 0.5 + 0.5, 0.0, 1.0);
              // the highlight is the hair's own colour, lifted: a band of light, never grey
              vec3 hl = mix(diffuseColor.rgb, vec3(1.0, 0.95, 0.82), 0.25) * (0.5 + 2.0 * dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)));
              outgoingLight += directionalLights[0].color * (sp * 0.3 * hl + sp2 * 0.12 * diffuseColor.rgb) * shadeF * smoothstep(0.2, 0.6, vAlong);
            #endif
          #endif
          // hit flash and attack telegraph
          outgoingLight = mix(outgoingLight, vec3(1.0, 0.96, 0.9), uHit * 0.55);
          outgoingLight += uTeleCol * pow(1.0 - nv, 2.0) * uTele * 0.9;
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'gar' + KD + (k.vcol ? 'v' : '') + (k.trim ? 't' : '') + (k.strand ? 's' : '') + (k.cape ? 'c' : '') + (k.ao === false ? 'n' : '') + (k.face && m.userData.face ? 'f' : '') + (m.userData.jaw ? 'j' : '') + (k.close !== undefined ? 'C' + (k.quilt ? 'q' : '') : '');
  return m;
}

// Procedural textures ---------------------------------------------------------
const cache = new Map();
function canvasTex(key, w, h, draw, srgb = true) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

// The gold-leaf eye: a dark ring, flecked gold leaf, a pupil, the white.
export function irisTextures(hex = '#d9a43c', sclera = '#f4eee6') {
  const col = canvasTex('iris2' + hex, 512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2, R = w * 0.3, base = new THREE.Color(hex);
    const css = (c, a = 1) => { const q = c.clone().convertLinearToSRGB(); return `rgba(${Math.round(q.r * 255)},${Math.round(q.g * 255)},${Math.round(q.b * 255)},${a})`; };
    const dk = (f) => css(base.clone().multiply(new THREE.Color(f, f * 0.82, f * 0.6)));
    const lt = (f) => css(base.clone().lerp(new THREE.Color('#fff2c0'), f));
    // the white, shaded toward the corners and under the lid
    g.fillStyle = sclera; g.fillRect(0, 0, w, h);
    const sg = g.createRadialGradient(cx, cy, R * 0.9, cx, cy, w * 0.52);
    sg.addColorStop(0, 'rgba(120,96,104,0)'); sg.addColorStop(1, 'rgba(120,96,104,0.3)');
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    // the iris: dark above (the lid's shade), brightest in a crescent below
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.clip();
    const ig = g.createLinearGradient(0, cy - R, 0, cy + R);
    ig.addColorStop(0, dk(0.22)); ig.addColorStop(0.3, dk(0.5)); ig.addColorStop(0.62, css(base)); ig.addColorStop(0.9, lt(0.45)); ig.addColorStop(1, lt(0.6));
    g.fillStyle = ig; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    // radial fibres, then leaf: small flat flecks that catch at different values
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2 + Math.random() * 0.05, r0 = R * (0.34 + Math.random() * 0.1), r1 = R * (0.8 + Math.random() * 0.16);
      g.strokeStyle = Math.random() < 0.5 ? `rgba(60,34,8,${0.1 + Math.random() * 0.2})` : `rgba(255,236,170,${0.08 + Math.random() * 0.2})`; g.lineWidth = 1 + Math.random() * 2.5;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke();
    }
    for (let i = 0; i < 130; i++) {
      const a = Math.random() * Math.PI * 2, r = R * (0.42 + Math.random() * 0.5), below = Math.sin(a) > -0.2 ? 1 : 0.35;
      g.fillStyle = `rgba(255,${226 + Math.random() * 26},${140 + Math.random() * 70},${(0.25 + Math.random() * 0.55) * below})`;
      g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a + (Math.random() - 0.5));
      const fw = 3 + Math.random() * 8, fh = 2 + Math.random() * 4; g.beginPath(); g.moveTo(-fw / 2, 0); g.lineTo(0, -fh / 2); g.lineTo(fw / 2, 0); g.lineTo(0, fh / 2); g.closePath(); g.fill(); g.restore();
    }
    // the bright lower crescent
    const cg = g.createRadialGradient(cx, cy + R * 0.5, 0, cx, cy + R * 0.5, R * 0.62);
    cg.addColorStop(0, 'rgba(255,240,180,0.55)'); cg.addColorStop(1, 'rgba(255,240,180,0)');
    g.fillStyle = cg; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    // the lid's shadow across the top
    const tg = g.createLinearGradient(0, cy - R, 0, cy - R * 0.1);
    tg.addColorStop(0, 'rgba(24,12,6,0.75)'); tg.addColorStop(1, 'rgba(24,12,6,0)');
    g.fillStyle = tg; g.fillRect(cx - R, cy - R, R * 2, R);
    g.restore();
    // limbal ring, heavier above
    g.strokeStyle = 'rgba(38,20,8,0.95)'; g.lineWidth = R * 0.085; g.beginPath(); g.arc(cx, cy, R * 0.955, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(20,10,4,0.9)'; g.lineWidth = R * 0.12; g.beginPath(); g.arc(cx, cy, R * 0.94, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    // pupil, soft-edged
    const pg = g.createRadialGradient(cx, cy, R * 0.24, cx, cy, R * 0.36);
    pg.addColorStop(0, 'rgba(14,8,5,1)'); pg.addColorStop(1, 'rgba(14,8,5,0)');
    g.fillStyle = pg; g.beginPath(); g.arc(cx, cy, R * 0.37, 0, Math.PI * 2); g.fill();
    // painted catchlights: one large high on the key side, one small opposite and low
    g.fillStyle = 'rgba(255,255,255,0.96)';
    g.beginPath(); g.ellipse(cx - R * 0.36, cy - R * 0.4, R * 0.2, R * 0.145, -0.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.beginPath(); g.ellipse(cx + R * 0.38, cy + R * 0.42, R * 0.075, R * 0.06, 0, 0, Math.PI * 2); g.fill();
  });
  return { col };
}

// Plates and signs: engraved lettering on a gilt-edged plate.
export function plateTexture(lines, opts = {}) {
  const key = 'plate' + lines.join('|') + JSON.stringify(opts);
  return canvasTex(key, opts.w || 1024, opts.h || 256, (g, w, h) => {
    g.fillStyle = opts.bg || '#efe8d8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = opts.edge || '#b88a33'; g.lineWidth = h * 0.06; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1);
    g.fillStyle = opts.ink || '#3a2a18'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const fs = opts.size || h * 0.28;
    g.font = `600 ${fs}px "Cinzel","Trajan Pro","Times New Roman",serif`;
    lines.forEach((ln, i) => g.fillText(ln, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.25));
  });
}
export { canvasTex };
