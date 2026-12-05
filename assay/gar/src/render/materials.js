// GAR material library. Physically based materials from three.js, extended in the shader with:
// - illustrated surface detail computed in the rest pose (so it sticks to the body as it moves)
// - baked occlusion from the sculpt
// - per-character deterioration: dirt, mud, wet, soot, scratches, dents, blood, cloth wear
// - skin light transport and a cool sky rim
import * as THREE from 'three';

export const NOISE = /* glsl */`
float gh(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(gh(i), gh(i+vec3(1,0,0)), f.x), mix(gh(i+vec3(0,1,0)), gh(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(gh(i+vec3(0,0,1)), gh(i+vec3(1,0,1)), f.x), mix(gh(i+vec3(0,1,1)), gh(i+vec3(1,1,1)), f.x), f.y), f.z); }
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
export const GLOBAL = { uTime: { value: 0 }, uRim: { value: new THREE.Color(0.55, 0.68, 0.9) }, uPaint: { value: 1 } };

// kinds: plate gilt bronze steel skin lip cloth leather hair glove boot eye
const KIND = {
  plate:   { color: '#dccfb4', rough: 0.36, metal: 0.0, clearcoat: 0.35, ccRough: 0.22 },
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
  if (kind === 'cloth' || kind === 'skin') m.envMapIntensity = 0.55;
  const W = wear || wearState();
  const KD = { plate: 1, gilt: 2, bronze: 3, steel: 4, skin: 5, lip: 5, cloth: 6, leather: 7, glove: 7, boot: 7, hair: 8, eye: 9, dark: 7 }[kind] || 0;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, W, GLOBAL);
    sh.defines = sh.defines || {};
    sh.defines.GK = KD;
    if (k.ao !== false) sh.defines.GAO = 1;
    if (k.strand) sh.defines.GSTRAND = 1;
    if (k.cape) { sh.defines.GCAPE = 1; sh.uniforms.uHem = { value: new THREE.Color(k.hem || k.color) }; }
    if (k.trim) { sh.defines.GTRIM = 1; sh.uniforms.uTrimCol = { value: new THREE.Color(k.trim) }; }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vRest; varying vec3 vRestN; varying float vAO; varying vec3 vWorld; varying float vAlong; varying vec3 vStrand; varying vec2 vGuv;
        attribute float ao; attribute float along; attribute vec3 strand;
        uniform vec3 uSway;
        #ifdef GTRIM
        attribute float tw; varying float vTw;
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRest = position; vRestN = normal; vGuv = uv;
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
        float gWet = 0.0; float gMud = 0.0;
        #ifdef GTRIM
        varying float vTw; uniform vec3 uTrimCol;
        #endif
        #ifdef GCAPE
        uniform vec3 uHem;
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
            col *= 0.86 + gh(floor(rp * 70.0)) * 0.22; col = mix(col * 0.75, col, leaf);
            roughnessFactor = mix(0.55, roughnessFactor, leaf) + (n3 - 0.5) * 0.1;
          #elif GK == 3
            float lines = 0.5 + 0.5 * sin(dot(rp, vec3(0.0, 900.0, 0.0)) + n2 * 6.0);
            col *= 0.82 + lines * 0.12 + n1 * 0.12;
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
              // the hem: a woven gilt band, a clean line along the bottom edge
              float hemB = 1.0 - smoothstep(0.028, 0.034, vGuv.y);
              col = mix(col, uHem * (0.85 + 0.15 * sin(vGuv.x * 180.0)), hemB);
            #else
              vec2 wv = vec2(dot(rp, vec3(1.0, 0.3, 0.0)), dot(rp, vec3(0.0, 1.0, 0.4))) * 420.0;
            #endif
            float weave = 0.5 + 0.25 * (sin(wv.x) * sin(wv.y) + sin(wv.x + wv.y * 0.5));
            col *= 0.86 + weave * 0.16 + n1 * 0.08;
          #elif GK == 7
            col *= 0.86 + n1 * 0.2; roughnessFactor += (n2 - 0.5) * 0.2;
            col = mix(col, col * 1.35, smoothstep(0.62, 0.85, n2) * 0.4); // scuffed highlights
          #endif
          #ifdef GTRIM
          {
            vec2 c2 = gcell(rp * 70.0); float leaf = smoothstep(0.0, 0.08, c2.y - c2.x);
            vec3 gc = uTrimCol * (0.86 + gh(floor(rp * 70.0)) * 0.22); gc = mix(gc * 0.75, gc, leaf);
            col = mix(col, gc, vTw); roughnessFactor = mix(roughnessFactor, 0.3, vTw); metalnessFactor = mix(metalnessFactor, 1.0, vTw);
          }
          #endif
          // ---- deterioration
          float h = vRest.y;
          // dirt: settles in recesses and low on the body
          float dirtM = uDirt * smoothstep(0.35, 0.75, n1 + (1.0 - vAO) * 0.6 + (1.0 - smoothstep(0.0, 1.0, h)) * 0.3);
          vec3 dirtC = vec3(0.24, 0.19, 0.14);
          // mud: climbs from the feet, splashed edge
          gMud = uMud * (1.0 - smoothstep(uMudLine - 0.06, uMudLine + 0.06, h + (n2 - 0.5) * 0.16));
          gMud = max(gMud, uMud * 0.6 * smoothstep(0.72, 0.9, gf(rp * 22.0 + 3.0)) * (1.0 - smoothstep(0.0, uMudLine + 0.5, h)));
          vec3 mudC = vec3(0.2, 0.15, 0.1);
          // soot: smears where hands and blades pass
          float sootM = uSoot * smoothstep(0.6, 0.85, gf(rp * 6.0 + 9.0));
          #if GK == 9
            dirtM = 0.0; gMud = 0.0; sootM = 0.0;
          #endif
          #if GK == 5 || GK == 8
            gMud *= 0.4; dirtM *= 0.6;
          #endif
          col = mix(col, col * 0.45 + dirtC * 0.4, dirtM * 0.55);
          col = mix(col, vec3(0.07, 0.06, 0.055), sootM * 0.6);
          col = mix(col, mudC, gMud * 0.85);
          roughnessFactor = mix(roughnessFactor, 0.9, max(gMud * 0.7, dirtM * 0.4));
          metalnessFactor *= 1.0 - max(gMud, dirtM * 0.4);
          // scratches on hard surfaces
          #if GK == 1 || GK == 2 || GK == 3 || GK == 4
            float sc = smoothstep(0.985, 1.0, abs(sin(dot(rp, normalize(vec3(3.0, 1.0, 2.0))) * 240.0 + gn(rp * 30.0) * 8.0)));
            sc *= step(1.0 - uScratch, gn(rp * 12.0));
            col = mix(col, vec3(0.92, 0.88, 0.8) * (GK == 2 ? 1.2 : 0.7), sc * 0.7);
            roughnessFactor = mix(roughnessFactor, 0.6, sc);
            // dents
            float dent = uDamage * smoothstep(0.62, 0.8, gf(rp * 14.0 + 21.0));
            col *= 1.0 - dent * 0.25;
          #endif
          // cloth wear: frayed, faded patches
          #if GK == 6
            col = mix(col, col * vec3(1.15, 1.1, 1.05) + 0.03, uFray * smoothstep(0.55, 0.8, n2));
          #endif
          // blood: splats at recorded hit points
          float bl = 0.0;
          for (int i = 0; i < 8; i++) {
            vec4 b = uBloodPts[i];
            float d = length(vRest - b.xyz) / max(b.w, 1e-3);
            bl = max(bl, (1.0 - smoothstep(0.3, 1.0, d + (gn(vRest * 90.0) - 0.5) * 0.7)) * step(0.0001, b.w));
          }
          col = mix(col, vec3(0.28, 0.035, 0.03), bl * uBlood * 0.85);
          roughnessFactor = mix(roughnessFactor, 0.25, bl * uBlood * 0.6);
          // wet: darker and glossier below the water line, drying from the top
          gWet = uWet * (1.0 - smoothstep(uWetLine - 0.05, uWetLine + 0.05, h + (n1 - 0.5) * 0.1));
          #if GK != 9
            col *= mix(1.0, GK == 1 || GK == 2 || GK == 3 || GK == 4 ? 0.92 : 0.6, gWet);
            roughnessFactor = mix(roughnessFactor, 0.12, gWet * 0.85);
          #endif
          // canonical soot smudge (Kael's cheek), independent of procedural dirt
          #if GK == 5
            vec3 sd = (vRest - uSmudge.xyz) / max(uSmudge.w, 1e-4);
            vec2 st = vec2(dot(sd.xy, vec2(0.83, -0.55)), dot(sd.xy, vec2(0.55, 0.83)));   // along and across the stroke
            float sm = length(vec3(st.x * 0.62, st.y * 1.9, sd.z * 1.4));
            float streak = 0.55 + 0.45 * gn(vec3(st.y * 9.0, st.x * 1.2, 0.0));
            float smm = (1.0 - smoothstep(0.3, 1.0, sm + (gn(vRest * 300.0) - 0.5) * 0.35)) * streak * step(0.0001, uSmudge.w);
            col = mix(col, vec3(0.085, 0.075, 0.07), clamp(smm, 0.0, 1.0) * 0.68);
          #endif
          diffuseColor.rgb = col;
          roughnessFactor = clamp(roughnessFactor, 0.04, 1.0);
        }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        reflectedLight.indirectDiffuse *= vAO; reflectedLight.indirectSpecular *= mix(0.35, 1.0, vAO);
        reflectedLight.directDiffuse *= mix(0.72, 1.0, vAO);`)
      .replace('#include <opaque_fragment>', `
        {
          vec3 V = normalize(vViewPosition);
          float nv = clamp(dot(normal, -V), 0.0, 1.0);
          // cool sky rim, art-directed
          outgoingLight += uRim * pow(1.0 - nv, 3.0) * 0.16 * (GK == 9 ? 0.0 : 1.0) * mix(1.0, 0.4, gMud);
          // painted light: the side turned from the key leans cool, the terminator runs warm
          #if NUM_DIR_LIGHTS > 0 && GK != 9
          {
            float ndk = dot(normal, directionalLights[0].direction);
            float lit = smoothstep(-0.08, 0.4, ndk), term = exp(-pow((ndk - 0.1) / 0.17, 2.0));
            vec3 paint = mix(vec3(0.84, 0.92, 1.1), vec3(1.0), lit) * mix(vec3(1.0), vec3(1.1, 0.98, 0.86), term);
            outgoingLight *= mix(vec3(1.0), paint, uPaint);
          }
          #endif
          #if GK == 5
            #if NUM_DIR_LIGHTS > 0
              vec3 L = directionalLights[0].direction;
              float ndl = dot(normal, L);
              float wrap = clamp(ndl * 0.5 + 0.5, 0.0, 1.0);
              outgoingLight += diffuseColor.rgb * vec3(0.62, 0.26, 0.12) * (wrap * (1.0 - clamp(ndl, 0.0, 1.0))) * 0.22 * directionalLights[0].color;
            #endif
          #endif
          #if GK == 8 && defined(GSTRAND)
            #if NUM_DIR_LIGHTS > 0
              vec3 Hh = normalize(directionalLights[0].direction - V);
              float th = dot(vStrand, Hh);
              float sp = pow(sqrt(max(0.0, 1.0 - th * th)), 70.0);
              float sp2 = pow(sqrt(max(0.0, 1.0 - (th - 0.2) * (th - 0.2))), 18.0);
              float shadeF = clamp(dot(normal, directionalLights[0].direction) * 0.5 + 0.5, 0.0, 1.0);
              outgoingLight += directionalLights[0].color * (sp * 0.18 * vec3(1.0, 0.95, 0.8) + sp2 * 0.1 * diffuseColor.rgb) * shadeF;
            #endif
            outgoingLight *= mix(0.55, 1.0, smoothstep(0.0, 0.35, vAlong + 0.15));
          #endif
          // hit flash and attack telegraph
          outgoingLight = mix(outgoingLight, vec3(1.0, 0.96, 0.9), uHit * 0.55);
          outgoingLight += uTeleCol * pow(1.0 - nv, 2.0) * uTele * 0.9;
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'gar' + KD + (k.vcol ? 'v' : '') + (k.trim ? 't' : '') + (k.strand ? 's' : '') + (k.cape ? 'c' : '') + (k.ao === false ? 'n' : '');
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
export function irisTextures(hex = '#d9a43c', sclera = '#f2ece4') {
  const col = canvasTex('iris' + hex, 256, 256, (g, w, h) => {
    g.fillStyle = sclera; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = w * 0.3;
    // sclera shading toward the edge of the visible ball
    const sg = g.createRadialGradient(cx, cy, R, cx, cy, w * 0.5);
    sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(150,110,100,0.14)');
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    const ig = g.createRadialGradient(cx, cy, R * 0.2, cx, cy, R);
    ig.addColorStop(0, '#a8701e'); ig.addColorStop(0.4, hex); ig.addColorStop(0.8, '#f0c860'); ig.addColorStop(0.93, '#9a6a1c'); ig.addColorStop(1, '#2a1a0c');
    g.fillStyle = ig; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    // leaf flecks
    for (let i = 0; i < 160; i++) {
      const a = Math.random() * Math.PI * 2, r = R * (0.35 + Math.random() * 0.55);
      g.fillStyle = `rgba(${240 + Math.random() * 15},${200 + Math.random() * 40},${90 + Math.random() * 60},${0.5 + Math.random() * 0.5})`;
      g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a);
      g.fillRect(-2, -0.8, 3 + Math.random() * 5, 1.6); g.restore();
    }
    g.strokeStyle = 'rgba(30,18,8,0.9)'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R - 2, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#0d0907'; g.beginPath(); g.arc(cx, cy, R * 0.3, 0, Math.PI * 2); g.fill();
  });
  const met = canvasTex('irism' + hex, 128, 128, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = w * 0.3;
    g.fillStyle = '#8a8a8a'; g.beginPath(); g.arc(cx, cy, R * 0.95, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, R * 0.32, 0, Math.PI * 2); g.fill();
  }, false);
  // the whites lifted a little (anime eyes read bright); the gold-leaf iris is masked out: it never emits
  const lift = canvasTex('irisl' + hex, 128, 128, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = w * 0.3;
    const gr = g.createRadialGradient(cx, cy, R * 0.98, cx, cy, w * 0.5); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, R * 1.04, 0, Math.PI * 2); g.fill();
  });
  return { col, met, lift };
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
