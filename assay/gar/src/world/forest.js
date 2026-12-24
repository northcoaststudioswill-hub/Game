// A procedural forest round the Ford: firs on the slopes, broadleaf at the tree line, birch by the water,
// undergrowth, river stones, grass. Everything is instanced; wind is in the vertex shader; any tree
// between the camera and the fighters dissolves (dithered) so the fight always reads.
import * as THREE from 'three';
import { NOISE, GLOBAL, CLOUD_SH } from '../render/materials.js';
import { height, riverDist, RIVER, pathMask, fbm, vnoise, inGlade, ISLE, isleAt, isleWorn } from './terrain.js';
import { ISLAND, islandSolids, bedSolids } from './isle.js';
import { campBare, fellBare } from './campsite.js';
import { TREAD } from './trample.js';

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// Shared wind and canopy-fade patch for MeshStandardMaterial
export const FADE = { uFocus: { value: new THREE.Vector3() }, uCamPos: { value: new THREE.Vector3(0, 10, 10) }, uFadeR: { value: 3.2 } };
// the light on leaves (set from the hour): where the sun is, its colour, the sky's; and how far out the grass is drawn
export const LEAF = { uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.5).normalize() }, uSunCol: { value: new THREE.Color('#fff2d2') }, uSkyCol: { value: new THREE.Color('#cfdcee') }, uGrassFar: { value: 36 } };
function patch(mat, { wind = 0, fade = true, grass = false, leaf = false } = {}) {
  const blow = { value: new THREE.Vector2(wind, +(wind * 0.6).toFixed(3)) };   /* how far it bends is a number handed to the shader, not written in it: four kinds of tree were four shaders to build */
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, GLOBAL, FADE, LEAF, TREAD, { uWindK: blow });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float sway; uniform float uTime; uniform vec2 uWindK; uniform vec3 uFocus, uCamPos; uniform float uFadeR, uGrassFar; ${grass ? 'uniform sampler2D uTread; uniform vec3 uTreadAt;' : ''} varying float vFade; varying vec3 vWp;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          vec3 org = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float ph = org.x * 0.37 + org.z * 0.23;
          float w = sin(uTime * 1.3 + ph) * 0.6 + sin(uTime * 2.7 + ph * 1.7) * 0.25 + sin(uTime * 0.4 + ph * 0.3) * 0.5;
          ${grass ? '{ float gd = distance(org.xz, uCamPos.xz), keep = fract(sin(dot(org.xz, vec2(12.9898, 78.233))) * 43758.5453); transformed *= smoothstep(uGrassFar, uGrassFar * 0.72, gd) * step(keep, 0.3 + 0.7 * smoothstep(uGrassFar * 0.85, uGrassFar * 0.3, gd)); } transformed.x += w * sway * 0.12; transformed.z += w * sway * 0.05; { vec2 tu = (org.xz - uTreadAt.xy) * uTreadAt.z + 0.5; if (tu.x > 0.0 && tu.y > 0.0 && tu.x < 1.0 && tu.y < 1.0) { vec4 tr = texture2D(uTread, tu); mat3 im = mat3(instanceMatrix); vec3 pd = vec3(tr.r * 2.0 - 1.0, 0.0, tr.g * 2.0 - 1.0) * im / dot(im[0], im[0]); transformed.xz += pd.xz * tr.b * sway * 0.26; transformed.y *= 1.0 - 0.78 * tr.b; } }' : `transformed.x += w * sway * uWindK.x; transformed.z += cos(uTime * 1.1 + ph) * sway * uWindK.y;`}
          // canopy fade: how close this tree stands to the line from the camera to the fighters (and right up to the glass when the
          // camera stands back, as in a fight: a crown half gone in front of the lens was a dark screen over a corner)
          vec3 a = uCamPos, b = uFocus; vec3 ab = b - a; vec3 wp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
          float t = clamp(dot(wp - a, ab) / dot(ab, ab), 0.0, 1.0);
          float d = length(wp - (a + ab * t));
          vFade = ${fade ? 'smoothstep(uFadeR, uFadeR * 0.6, d) * step(t, 0.93) * max(smoothstep(0.0, 0.25, t), step(6.0, length(ab)))' : '0.0'};
          vWp = wp;
        }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vFade; varying vec3 vWp; uniform vec3 uSunDir, uSunCol, uSkyCol, uCamPos; uniform float uTime;\n${NOISE}${CLOUD_SH}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        { // ordered dither at the edge of it; what is right in the way goes altogether (a last seventh of it left was a dark screen over the fight)
          vec2 c = mod(gl_FragCoord.xy, 4.0);
          float th = (mod(c.x + c.y * 2.0, 4.0) + mod(c.y, 2.0) * 0.5 + 0.25) / 4.5;
          if (vFade * 1.1 > th) discard;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= (0.88 + gn(vWp * 3.1) * 0.24) * cloudShade(vWp);`);
    // a blade is lit as the ground it stands in is, whichever side of it is seen (its back was turned to the earth, and half the grass came out black)
    if (mat.side === THREE.DoubleSide) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal); if (!gl_FrontFacing) diffuseColor.rgb *= 0.74;');
    if (leaf) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
        { // leaves: the sun through them when it is behind, and the sky along the edge of a crown. Two terms, no extra pass
          vec3 V = normalize(uCamPos - vWp);
          float through = pow(max(dot(-V, uSunDir), 0.0), 3.0) * (0.55 + 0.45 * (1.0 - abs(dot(normal, normalize(vViewPosition)))));
          float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
          outgoingLight += diffuseColor.rgb * (uSunCol * through * 0.55 + uSkyCol * rim * 0.32);
        }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'forest' + fade + grass + leaf + mat.side;
  return mat;
}

// ---- geometry builders: each returns a non-indexed-free BufferGeometry with color + sway
function finalize(parts) {
  const P = [], N = [], C = [], S = [], I = [];
  let off = 0;
  for (const { g, col, sway } of parts) {
    const gg = g.index ? g : g;
    const p = gg.attributes.position.array, n = gg.attributes.normal.array;
    for (let i = 0; i < p.length / 3; i++) {
      P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); N.push(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]);
      const c = col(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], i); C.push(c.r, c.g, c.b);
      S.push(sway(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]));
    }
    const idx = gg.index ? gg.index.array : [...Array(p.length / 3).keys()];
    for (const v of idx) I.push(v + off);
    off += p.length / 3;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute('sway', new THREE.Float32BufferAttribute(S, 1));
  g.setIndex(I);
  return g;
}
function blob(r, detail, rnd, squash = 0.8, rough = 0.28) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const p = g.attributes.position.array, o = rnd() * 100;
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i], y = p[i + 1], z = p[i + 2];
    const k = 1 + (fbm(x * 2.2 / r + o, z * 2.2 / r + y * 1.3 / r) - 0.5) * rough * 2;
    p[i] = x * k; p[i + 1] = y * k * (y < 0 ? squash * 0.7 : squash); p[i + 2] = z * k;
  }
  // merge seams so the normals are smooth
  const m = mergeVerts(g); m.computeVertexNormals(); return m;
}
function mergeVerts(g) {
  const p = g.attributes.position.array, map = new Map(), P = [], idx = [];
  const order = g.index ? g.index.array : null, n = order ? order.length : p.length / 3;   /* an indexed geometry (a cone) is read through its index, not vertex by vertex */
  for (let j = 0; j < n; j++) {
    const i = order ? order[j] : j;
    const key = `${p[i * 3].toFixed(4)},${p[i * 3 + 1].toFixed(4)},${p[i * 3 + 2].toFixed(4)}`;
    let v = map.get(key); if (v === undefined) { v = P.length / 3; map.set(key, v); P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); }
    idx.push(v);
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setIndex(idx); return out;
}
const C = (h) => new THREE.Color(h);

function broadleaf(rnd, birch = false, det = 2) {
  const parts = [], H = birch ? 6.5 : 6;
  const bark = birch ? C('#d8d2c4') : C('#5e4a38'), bark2 = birch ? C('#2a2420') : C('#33281f');
  const trunk = new THREE.CylinderGeometry(birch ? 0.1 : 0.2, birch ? 0.16 : 0.34, H, 9, 6); trunk.translate(0, H / 2, 0);
  { const p = trunk.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const t = p[i + 1] / H; p[i] += Math.sin(t * 3 + rnd()) * 0.08 * t; } trunk.computeVertexNormals(); }
  parts.push({ g: trunk, col: (x, y, z) => birch && fbm(y * 3, x * 9 + z * 9) > 0.62 ? bark2 : bark.clone().multiplyScalar(0.85 + fbm(y * 2, x * 5) * 0.3), sway: (x, y) => (y / H) ** 2 * 0.15 });
  const nb = birch ? 3 : 4;
  for (let i = 0; i < nb; i++) {
    const a = i / nb * Math.PI * 2 + rnd(), y0 = H * (0.45 + rnd() * 0.25), L = 1.6 + rnd() * 1.2;
    const br = new THREE.CylinderGeometry(0.05, birch ? 0.07 : 0.13, L, 6); br.translate(0, L / 2, 0);
    br.rotateZ(-0.9 - rnd() * 0.3); br.rotateY(a); br.translate(0, y0, 0);
    parts.push({ g: br, col: () => bark, sway: (x, y) => (y / H) ** 2 * 0.3 });
  }
  const leafA = birch ? C('#5d7a32') : C('#2f4a1e'), leafB = birch ? C('#8a9a4e') : C('#55692c');
  // a crown of many rough lobes, hanging lower at the rim, so the silhouette is ragged rather than a ball
  const nc = birch ? 11 : 18, cy = H * (birch ? 0.72 : 0.68), CR = birch ? 1.5 : 2.5;
  for (let i = 0; i < nc; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()), r = CR * rr;
    const y = cy + (1 - rr) * (birch ? 1.8 : 2.6) + (rnd() - 0.6) * 1.2;
    const s = (birch ? 0.6 : 0.85) + rnd() * (birch ? 0.45 : 0.7);
    const g = blob(s, det, rnd, 0.92, 0.5); g.translate(Math.cos(a) * r, y, Math.sin(a) * r);
    parts.push({ g, col: (x, yy, z) => { const t = Math.min(1, Math.max(0, (yy - cy + 1.2) / 4.5)); const side = fbm(x * 1.3, z * 1.3 + yy * 0.7); return leafA.clone().lerp(leafB, t * 0.6 + side * 0.45).multiplyScalar(0.62 + t * 0.45); }, sway: (x, yy) => 0.4 + (yy / H) * 0.6 });
  }
  return finalize(parts);
}
function fir(rnd) {
  const parts = [], H = 11;
  const trunk = new THREE.CylinderGeometry(0.1, 0.32, H, 8); trunk.translate(0, H / 2, 0);
  parts.push({ g: trunk, col: (x, y, z) => C('#5c4835').multiplyScalar(0.8 + vnoise(y * 4, x * 9 + z * 9) * 0.4), sway: (x, y) => (y / H) ** 2 * 0.15 });
  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1), r = 2.6 * (1 - t * 0.82), h = 2.4 - t * 0.6, y = 1.8 + t * (H - 2.6);
    const g = new THREE.ConeGeometry(r, h, 11, 3, true);
    const p = g.attributes.position.array;
    for (let k = 0; k < p.length; k += 3) {
      const yy = p[k + 1], rim = yy < -h * 0.4 ? 1 : 0;
      const a = Math.atan2(p[k + 2], p[k]);
      const j = 1 + (Math.sin(a * 11 + i) * 0.12 + (rnd() - 0.5) * 0.12) * rim;
      p[k] *= j; p[k + 2] *= j; p[k + 1] -= rim * (0.25 + rnd() * 0.2);
    }
    g.translate(0, y + h / 2, 0);
    const m = mergeVerts(g); m.computeVertexNormals();
    parts.push({ g: m, col: (x, yy, z) => { const out = Math.hypot(x, z) / Math.max(0.3, r); return C('#1f3a24').lerp(C('#3f6234'), Math.min(1, out * 0.8) * (0.6 + t * 0.4)).multiplyScalar(0.8 + vnoise(x * 3, z * 3 + yy) * 0.35); }, sway: (x, yy) => 0.2 + (yy / H) * 0.8 });
  }
  return finalize(parts);
}
function bush(rnd) {
  const parts = [];
  for (let i = 0; i < 4; i++) {
    const g = blob(0.5 + rnd() * 0.4, 1, rnd, 0.75, 0.35); g.translate((rnd() - 0.5) * 0.9, 0.35 + rnd() * 0.3, (rnd() - 0.5) * 0.9);
    parts.push({ g, col: (x, y, z) => C('#33502a').lerp(C('#6a7a34'), Math.min(1, y * 0.8) * 0.6 + vnoise(x * 4, z * 4) * 0.3), sway: (x, y) => y * 0.5 });
  }
  return finalize(parts);
}
function stone(rnd) {
  const g = blob(0.5, 2, rnd, 0.6, 0.18);
  return finalize([{ g, col: (x, y, z) => C('#6d6a62').lerp(C('#8d8a7f'), fbm(x * 3, z * 3 + y)).lerp(C('#4f5a3a'), Math.max(0, y) * 0.5 * (fbm(x * 5, z * 5) > 0.55 ? 1 : 0)), sway: () => 0 }]);
}
function blade(far = false) {   /* far: what is left of a tuft at a dozen paces, three broader blades of one piece each */
  // a tuft: five thin blades that lean out from one root, bent at the tip; dry olive at the ends
  const P = [], N = [], S = [], I = [], col = [];
  // four blades of two segments: 16 triangles a tuft. At five blades of three it was 30, and ninety thousand tufts
  // made 2.7 million triangles of grass, most of the valley's cost, for a difference nobody can see at a tuft's size
  const segs = far ? 1 : 2, NB = far ? 3 : 4, base = C('#3e5220'), tipA = C('#8a9845'), tipB = C('#a9a060');
  for (let b = 0; b < NB; b++) {
    const a = b / NB * Math.PI * 2 + b * 0.7, lean = 0.12 + (b % 3) * 0.07, h = 0.22 + ((b * 37) % 10) / 10 * 0.16;
    const dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, o = P.length / 3;
    const tip = (b % 2 ? tipA : tipB);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, w = (far ? 0.021 : 0.0125) * (1 - t * 0.9), y = t * h, out = t * t * lean;
      P.push(dx * out - px * w, y, dz * out - pz * w, dx * out + px * w, y, dz * out + pz * w);
      N.push(dx * 0.3, 0.9, dz * 0.3, dx * 0.3, 0.9, dz * 0.3); S.push(t * t, t * t);
      const c = base.clone().lerp(tip, Math.pow(t, 0.8)); col.push(c.r, c.g, c.b, c.r, c.g, c.b);
    }
    for (let i = 0; i < segs; i++) { const k = o + i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('sway', new THREE.Float32BufferAttribute(S, 1));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(I);
  return g;
}

// The far forest: a card per tree, painted once on a canvas (two firs and a broadleaf, dark side and lit side),
// alpha-tested, standing on the ground round the edge of the valley and always facing the camera about its own axis.
function farCards(rnd, list) {   /* list: [x, z, height, kind] of trees to stand in for; none: the ring round the edge */
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 128; const g = cv.getContext('2d');
  // red is how much light a leaf has: each tier of a fir pale at its edge and dark where the one above shades it, each lobe of a crown lit from over the left
  g.clearRect(0, 0, 192, 128); let sd = 11; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const grey = (v) => { const k = Math.round(255 * Math.max(0, Math.min(1, v))); return `rgb(${k},${k},${k})`; };
  const fir = (x0, w, h, lean) => { g.fillStyle = grey(0.25); g.fillRect(x0 - 1.5, 112, 3, 12);
    for (let t = 0; t < 9; t++) { const y = 121 - t * h / 10.2, ww = w * (1 - t / 10), top = y - h / 4.6, q = g.createLinearGradient(x0 - ww / 2, top, x0 + ww * 0.3, y); q.addColorStop(0, grey(1)); q.addColorStop(0.55, grey(0.7)); q.addColorStop(1, grey(0.4)); g.fillStyle = q;
      g.beginPath(); g.moveTo(x0 + lean * t / 9, top); const n = 7; for (let k = 0; k <= n; k++) { const u = k / n; g.lineTo(x0 + ww / 2 - ww * u, y + (k % 2 ? -2.6 : 0) + rr() * 1.6 - Math.abs(u - 0.5) * 3); } g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 - ww * 0.4, y - 1.4); g.lineTo(x0 + ww * 0.4, y - 1.4); g.stroke(); } };
  const oak = (x0) => { g.fillStyle = grey(0.25); g.fillRect(x0 - 3, 74, 6, 50); const L = []; for (let i = 0; i < 16; i++) { const a = i * 2.4, d = Math.sqrt(i / 16) * 19; L.push([x0 + Math.cos(a) * d, 54 + Math.sin(a) * d * 0.85, 9 + rr() * 5]); } L.sort((p, q) => q[1] - p[1]);
    for (const [x, y, r] of L) { const q = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r); q.addColorStop(0, grey(1.05 - (y - 34) / 90)); q.addColorStop(1, grey(0.55 - (y - 34) / 130)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } };
  fir(32, 46, 116, 0); fir(96, 40, 104, 2); oak(160);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const N = list ? list.length : 340, quad = new THREE.PlaneGeometry(1, 1); quad.translate(0, 0.5, 0);
  const geo = new THREE.InstancedBufferGeometry(); geo.index = quad.index; geo.attributes.position = quad.attributes.position; geo.attributes.uv = quad.attributes.uv;
  const off = new Float32Array(N * 4), kind = new Float32Array(N * 2); let n = 0;
  if (list) for (const [x, z, s, k] of list) { off.set([x, height(x, z) - 0.4, z, s], n * 4); kind.set([k, 0.72 + rnd() * 0.45], n * 2); n++; }
  else for (let i = 0; i < N * 4 && n < N; i++) {
    const a = rnd() * Math.PI * 2, r = 64 + rnd() * 16, x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r;
    if (Math.abs(x) > 74 || Math.abs(z) > 74) continue;   /* on the ground, which ends at the valley's edge */
    if (riverDist(x, z) < RIVER.half(x) + 2) continue;
    const s = 9 + rnd() * 7, k = rnd() < 0.62 ? (rnd() < 0.5 ? 0 : 1) : 2;
    off.set([x, height(x, z) - 0.6, z, s], n * 4); kind.set([k, 0.8 + rnd() * 0.35], n * 2); n++;
  }
  geo.setAttribute('off', new THREE.InstancedBufferAttribute(off, 4)); geo.setAttribute('kind', new THREE.InstancedBufferAttribute(kind, 2)); geo.instanceCount = n;
  const mat = new THREE.ShaderMaterial({ fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: null }, uShift: { value: new THREE.Vector3() }, uDark: { value: new THREE.Color('#24361f') }, uLit: { value: new THREE.Color('#58703c') } }]),
    vertexShader: `attribute vec4 off; attribute vec2 kind; uniform vec3 uShift; varying vec2 vUv; varying float vK; varying float vT;
      #include <fog_pars_vertex>
      void main(){
        float w = kind.x < 1.5 ? 0.42 : 0.62;   /* a fir is narrow, a broadleaf broad */
        vec3 at = off.xyz + uShift, toC = cameraPosition - at; toC.y = 0.0; toC = normalize(toC); vec3 side = vec3(toC.z, 0.0, -toC.x);
        vec3 p = at + side * position.x * off.w * w + vec3(0.0, position.y * off.w * (kind.x < 1.5 ? 1.0 : 0.8), 0.0);
        vUv = vec2((kind.x + uv.x) / 3.0, uv.y); vK = kind.y; vT = position.y;
        vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 uDark, uLit; varying vec2 vUv; varying float vK; varying float vT;
      #include <fog_pars_fragment>
      void main(){ vec4 t = texture2D(map, vUv); if (t.a < 0.5) discard;
        gl_FragColor = vec4(mix(uDark, uLit, t.r * (0.35 + 0.65 * vT)) * vK, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  mat.uniforms.map.value = tex;
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = -0.5;
  return mesh;
}

// What grows low: all from the same bent blade. o: n blades, h tall, w wide, lean out, base and tip colours, serrated (a fern's leaflets)
function strands(o) {
  const P = [], N = [], S = [], I = [], K = [], base = C(o.base), tip = C(o.tip), c = new THREE.Color();
  const v = (x, y, z, nx, nz, t, k) => { P.push(x, y, z); N.push(nx * 0.35, 0.88, nz * 0.35); S.push(t * t * (o.sway ?? 1)); K.push(k.r, k.g, k.b); return P.length / 3 - 1; };
  for (let b = 0; b < o.n; b++) {
    const a = b / o.n * 6.283 + (b * 37 % 10) * 0.08, h = o.h * (0.68 + (b * 53 % 10) / 10 * 0.42), out = o.lean * (0.6 + (b * 29 % 10) / 10 * 0.7), dx = Math.cos(a), dz = Math.sin(a), r0 = (o.root ?? 0) * (0.3 + (b * 71 % 10) / 14);
    const at = (t) => [dx * (r0 + out * t * t), h * (o.arch ? Math.sin(t * o.arch) / Math.sin(Math.min(1.57, o.arch)) : t), dz * (r0 + out * t * t)];
    for (let i = 0; i <= o.segs; i++) { const t = i / o.segs, w = o.w * (1 - t * 0.92), [x, y, z] = at(t); c.copy(base).lerp(tip, t); v(x + dz * w, y, z - dx * w, dx, dz, t, c); v(x - dz * w, y, z + dx * w, dx, dz, t, c); if (i) { const k = P.length / 3 - 4; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    if (o.serrated) for (let i = 1; i <= o.serrated; i++) { const t = i / (o.serrated + 1), L = o.leaf * Math.sin(Math.PI * Math.pow(t, 0.62)), [x, y, z] = at(t), [x1, y1, z1] = at(t + 0.09); c.copy(base).lerp(tip, 0.25 + t * 0.6);
      for (const s of [-1, 1]) { const p = v(x, y, z, dx, dz, t, c), q = v(x1, y1, z1, dx, dz, t, c), e = v(x1 + dz * s * L, y1 - L * 0.22, z1 - dx * s * L, dx + dz * s * 0.5, dz - dx * s * 0.5, t, tip); s > 0 ? I.push(p, q, e) : I.push(p, e, q); } }
    if (o.head && b % o.head.every === 0) { const [x, y, z] = at(1), H = o.head, hc = C(H.col), cc = C(H.eye || H.col);
      if (H.kind === 'club') { for (let i = 0; i < 5; i++) { const q = i / 5 * 6.283, w = v(x + Math.cos(q) * H.r, y - H.l, z + Math.sin(q) * H.r, Math.cos(q) * 2, Math.sin(q) * 2, 1, hc); v(x + Math.cos(q) * H.r, y, z + Math.sin(q) * H.r, Math.cos(q) * 2, Math.sin(q) * 2, 1, hc); const nx = w - i * 2 + ((i + 1) % 5) * 2; I.push(w, w + 1, nx, w + 1, nx + 1, nx); } }
      else { const m = v(x, y + 0.004, z, 0, 0, 1, cc); for (let i = 0; i < 6; i++) { const q = i / 6 * 6.283; v(x + Math.cos(q) * H.r, y + H.r * 0.3, z + Math.sin(q) * H.r, 0, 0, 1, hc); v(x + Math.cos(q + 0.75) * H.r * 0.9, y + H.r * 0.24, z + Math.sin(q + 0.75) * H.r * 0.9, 0, 0, 1, hc); I.push(m, m + 2 + i * 2, m + 1 + i * 2); } } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('sway', new THREE.Float32BufferAttribute(S, 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g;
}
// a tree that came down some winters ago: bark, a pale broken end, moss along the top of it
function fallen(rnd) {
  const L = 3.6, g = new THREE.CylinderGeometry(0.2, 0.3, L, 11, 9), p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const k = 1 + (fbm(p[i] * 5 + 3, p[i + 1] * 1.6 + p[i + 2] * 5) - 0.5) * 0.35; p[i] *= k; p[i + 2] *= k; if (Math.abs(p[i + 1]) > L / 2 - 0.01) p[i + 1] += (rnd() - 0.5) * 0.35; } g.rotateZ(Math.PI / 2); g.computeVertexNormals();
  const parts = [{ g, col: (x, y, z) => Math.abs(x) > L / 2 - 0.2 && Math.hypot(y, z) < 0.24 ? C('#a88d62') : C('#5a4735').multiplyScalar(0.7 + fbm(x * 1.5, y * 9 + z * 9) * 0.6).lerp(C('#6a7a30'), Math.max(0, Math.min(1, (y - 0.04) * 6)) * (fbm(x * 2.2, z * 3) > 0.42 ? 0.85 : 0.15)), sway: () => 0 }];
  for (const [x, a, l] of [[-0.7, 0.5, 0.7], [0.4, -0.9, 0.5], [1.1, 1.2, 0.85]]) { const b = new THREE.CylinderGeometry(0.025, 0.06, l, 6); b.translate(0, l / 2 + 0.15, 0); b.rotateX(a); b.translate(x, 0, 0); parts.push({ g: b, col: () => C('#54432f'), sway: () => 0 }); }
  return finalize(parts);
}

// Where the field of play is: no trees there.
// One InstancedMesh over the whole valley can never be culled: it is always in view. Instances are gathered here
// and handed out by ground cell, so what is behind the camera (or outside the shadow box) is not drawn.
class Cells {
  constructor(geo, mat, cast, recv, size = 14) { this.geo = geo; this.mat = mat; this.cast = cast; this.recv = recv; this.size = size; this.m = []; this.c = []; this.count = 0; this.instanceMatrix = {}; this.meshes = []; }
  setMatrixAt(i, m) { this.m[i] = m.clone(); }
  setColorAt(i, c) { this.c[i] = c.clone(); }
  drop(i) { this.m[i] = null; }
  into(group) {
    const cells = new Map(), v = new THREE.Vector3();
    for (let i = 0; i < this.count; i++) { if (!this.m[i]) continue; v.setFromMatrixPosition(this.m[i]); const k = Math.floor(v.x / this.size) + ',' + Math.floor(v.z / this.size); (cells.get(k) || cells.set(k, []).get(k)).push(i); }
    for (const list of cells.values()) {
      const im = new THREE.InstancedMesh(this.geo, this.mat, list.length); im.castShadow = this.cast; im.receiveShadow = this.recv;
      list.forEach((i, j) => { im.setMatrixAt(j, this.m[i]); if (this.c[i]) im.setColorAt(j, this.c[i]); });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.computeBoundingBox(); group.add(im);
      this.meshes.push(im);
    }
    this.m = this.c = null; return this.meshes;
  }
}
export function inClearing(x, z) {
  const e = (x / 17) ** 2 + ((z - 1) / 14) ** 2;
  return e < 1 || inGlade(x, z);
}

export async function buildForest(opts = {}, breathe = () => {}) {
  const q = opts.quality ?? 1, rnd = rng(1913);
  const group = new THREE.Group(), SOWN = RIVER.sown, sownDist = (x, z) => Math.abs(z - SOWN.center(x));
  const lit = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, ...o });
  // a broadleaf drawn twice from the same numbers: whole near the camera, its lobes a quarter of the faces far off
  const twice = (birch) => { const rec = []; const hi = broadleaf(() => { const v = rnd(); rec.push(v); return v; }, birch); let k = 0; return [hi, broadleaf(() => rec[k++], birch, 1)]; };
  const [oakHi, oakLo] = twice(false), [birHi, birLo] = twice(true);
  const species = [
    { geo: fir(rnd), mat: patch(lit(), { wind: 0.05, leaf: true }), n: Math.round(260 * q), place: (x, z, d) => d > 9 && !inClearing(x, z) && height(x, z) > 0.8, s: [0.8, 1.45] },
    { geo: oakHi, lo: oakLo, mat: patch(lit(), { wind: 0.09, leaf: true }), n: Math.round(150 * q), place: (x, z, d) => d > 6 && !inClearing(x, z), s: [0.85, 1.3] },
    { geo: birHi, lo: birLo, mat: patch(lit(), { wind: 0.12, leaf: true }), n: Math.round(60 * q), place: (x, z, d) => d > SOWN.half(x) + 1.5 && d < 14 && !inClearing(x, z), s: [0.8, 1.2] },
    { geo: bush(rnd), mat: patch(lit(), { wind: 0.06, leaf: true }), n: Math.round(220 * q), place: (x, z, d) => d > SOWN.half(x) + 0.8 && Math.abs(Math.sqrt((x / 17) ** 2 + ((z - 1) / 14) ** 2) - 1.08) < 0.35 || (d > 7 && !inClearing(x, z)), s: [0.7, 1.6] },
  ];
  const trees = [], bushes = [];  // for collision; and what a lens has to look round
  const lods = [], grassCells = [];
  const tint = new THREE.Color();
  for (const sp of species) {
    const im = new Cells(sp.geo, sp.mat, true, true, 20);
    let made = 0, tries = 0;
    const m = new THREE.Matrix4(), qu = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
    while (made < sp.n && tries < sp.n * 60) {
      tries++;
      const a = rnd() * Math.PI * 2, r = 12 + Math.pow(rnd(), 0.7) * 58;
      const x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r;
      const d = sownDist(x, z);
      if (d < SOWN.half(x) + 0.6 || !sp.place(x, z, d) || pathMask(x, z) > 0.3) continue;
      if (Math.hypot(x - 3, z - 9.5) < 5 || Math.hypot(x + 26, z - SOWN.center(-26)) < 3) continue;
      // thin near the camera side (south) so the view stays open
      if (z > 10 && rnd() < 0.55) continue;
      if (fbm(x * 0.06, z * 0.06) < 0.36 && sp !== species[3]) continue; // glades
      const s = sp.s[0] + rnd() * (sp.s[1] - sp.s[0]);
      ps.set(x, height(x, z) - 0.1, z); qu.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6.28); sc.set(s, s * (0.9 + rnd() * 0.2), s);
      im.setColorAt(made, tint.setHSL(0.2 + (rnd() - 0.5) * 0.08, 0.2 + rnd() * 0.25, 0.4 + rnd() * 0.14).multiplyScalar(1.75));
      im.setMatrixAt(made++, m.compose(ps, qu, sc));
      if (riverDist(x, z) < RIVER.half(x) + 0.8 || Math.hypot(x - ISLE.x - 4.4, z - ISLE.z - 18) < 6.5 || campBare(x, z, 0.7) || fellBare(x, z, 0.8)) { im.drop(made - 1); continue; }   /* (see RIVER.sown) */
      if (sp !== species[3]) trees.push([x, z, 0.4 * s]); else bushes.push([x, z, 0.95 * s]);
    }
    im.count = made; const ms = im.into(group); if (sp.lo) for (const m of ms) lods.push({ m, hi: sp.geo, lo: sp.lo, c: m.boundingSphere.center.clone(), r: m.boundingSphere.radius });
  }
  await breathe();
  // stones: on the banks and in the ford
  {
    const geo = stone(rnd), mat = patch(lit({ roughness: 0.75 }), { fade: false });
    const n = Math.round(160 * q), im = new Cells(geo, mat, true, true, 20);
    const m = new THREE.Matrix4(), qu = new THREE.Quaternion(), ps = new THREE.Vector3(), sc = new THREE.Vector3();
    let made = 0;
    for (let t = 0; t < n * 20 && made < n; t++) {
      const x = (rnd() - 0.5) * 80, c = SOWN.center(x), z = c + (rnd() - 0.5) * (SOWN.half(x) * 2 + 6);
      const d = sownDist(x, z), inPlay = Math.abs(x) < 9 && d < SOWN.half(x) - 0.5;
      const s = inPlay ? 0.2 + rnd() * 0.3 : 0.35 + rnd() * rnd() * 1.6;
      if (inPlay && rnd() < 0.6) continue;
      ps.set(x, height(x, z) - s * 0.15, z); qu.setFromEuler(new THREE.Euler(rnd() * 0.4, rnd() * 6.28, rnd() * 0.4)); sc.set(s * (0.8 + rnd() * 0.5), s, s * (0.8 + rnd() * 0.5));
      im.setMatrixAt(made++, m.compose(ps, qu, sc)); if (isleAt(x, z) < 5.3 || Math.hypot(x - 3.3, z - 5) < 2.9 || (Math.abs(x + 26) < 19 && z < RIVER.center(x) + RIVER.half(x) - 5 && z > RIVER.center(x) - RIVER.half(x) + 1)) im.drop(made - 1);   /* no boulder in a tent, nor on the ground where the two of them fight on day three */
    }
    im.count = made; im.into(group);
  }
  await breathe();
  // grass
  {
    const geo = blade(), geoFar = blade(true), mat = patch(lit({ side: THREE.DoubleSide, roughness: 0.9 }), { grass: true, fade: false });
    const n = Math.round(78000 * q), im = new Cells(geo, mat, false, true, 12);
    const m = new THREE.Matrix4(), qu = new THREE.Quaternion(), ps = new THREE.Vector3(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    let made = 0;
    for (let t = 0; t < n * 6 && made < n; t++) {
      const x = (rnd() - 0.5) * 70, z = (rnd() - 0.5) * 56 + 1;
      const d = sownDist(x, z);
      if (d < SOWN.half(x) + 0.9 + vnoise(x, z) * 1.2) continue;
      if (pathMask(x, z) > 0.45 || Math.hypot(x - 3, z - 9.5) < 3.2) continue;
      const dens = fbm(x * 0.2, z * 0.2);
      if (rnd() > dens * 1.8) continue;
      const s = 0.55 + dens * 1.3 + rnd() * 0.5;
      ps.set(x, height(x, z) - 0.02, z); qu.setFromAxisAngle(up, rnd() * 6.28); sc.set(0.8 + s * 0.4, s, 0.8 + s * 0.4);
      im.setColorAt(made, tint.setHSL(0.2 + (rnd() - 0.5) * 0.05, 0.3, 0.45 + rnd() * 0.12).multiplyScalar(1.9));
      im.setMatrixAt(made++, m.compose(ps, qu, sc)); if (riverDist(x, z) < RIVER.half(x) + 0.6 || campBare(x, z) || fellBare(x, z)) im.drop(made - 1);
    }
    im.count = made; for (const m of im.into(group)) grassCells.push({ m, c: m.boundingSphere.center.clone(), r: m.boundingSphere.radius, hi: geo, lo: geoFar });
  }
  await breathe();
  // What grows between: reeds standing in the shallows (canon: the reeds by the ford), ferns under the trees, small flowers in the
  // open grass, and a few trees that have come down. None of it stands where the fights are but the flowers, which are short.
  {
    const r2 = rng(4242), m = new THREE.Matrix4(), qu = new THREE.Quaternion(), ps = new THREE.Vector3(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), HSL = new THREE.Color();
    const sow = (geo, mat, n, size, tries, put, far, cast = false) => { const im = new Cells(geo, mat, cast, true, size); let made = 0;
      for (let t = 0; t < n * tries && made < n; t++) { const o = put(); if (!o) continue; ps.set(o[0], height(o[0], o[1]) + (o[4] || 0), o[1]); qu.setFromAxisAngle(up, o[3] ?? r2() * 6.283); sc.setScalar(o[2]); im.setColorAt(made, o[5] || HSL.setHSL(0.19 + (r2() - 0.5) * 0.05, 0.22, 0.5 + r2() * 0.1).multiplyScalar(1.7)); im.setMatrixAt(made++, m.compose(ps, qu, sc)); }
      im.count = made; for (const q of im.into(group)) if (far) grassCells.push({ m: q, c: q.boundingSphere.center.clone(), r: q.boundingSphere.radius }); };
    const near = lit({ side: THREE.DoubleSide, roughness: 0.9 }), low = patch(near, { grass: true, fade: false }), stalk = patch(lit({ side: THREE.DoubleSide, roughness: 0.85 }), { wind: 0.09, fade: true });
    const onField = (x, z, k = 1) => (x / 17) ** 2 + ((z - 1) / 14) ** 2 < k;
    const reed = strands({ n: 9, h: 1.35, w: 0.014, lean: 0.34, root: 0.2, segs: 3, base: '#4a5a26', tip: '#a3a45a', head: { kind: 'club', every: 4, col: '#4e2f1a', r: 0.02, l: 0.16 } });
    sow(reed, stalk, Math.round(520 * q), 14, 60, () => {
      const x = (r2() - 0.5) * 104, side = r2() < 0.5 ? -1 : 1, z = RIVER.center(x) + side * (RIVER.half(x) - 0.5 + r2() * 1.1); if (onField(x, z, 1.05) || pathMask(x, z) > 0.2 || isleAt(x, z) < 5.4) return null;
      if (fbm(x * 0.17 + 40, side * 3) < 0.5) return null; return [x, z, 0.75 + r2() * 0.55, undefined, -0.05]; }, false);
    if (trees.length) sow(strands({ n: 8, h: 0.56, w: 0.009, lean: 0.66, segs: 3, arch: 2.1, base: '#3d5a24', tip: '#8fa648', serrated: 8, leaf: 0.17, sway: 0.5 }), low, Math.round(900 * q), 12, 12, () => {
      const t = trees[r2() * trees.length | 0], a = r2() * 6.283, d = 0.6 + r2() * 2.4, x = t[0] + Math.cos(a) * d, z = t[1] + Math.sin(a) * d; if (riverDist(x, z) < RIVER.half(x) + 1.4 || pathMask(x, z) > 0.25 || onField(x, z, 0.92)) return null; return [x, z, 0.8 + r2() * 0.9]; }, true);
    const petals = ['#f4f0e2', '#f4f0e2', '#e9cf5c', '#a9a4d8'].map(h => C(h));
    petals.forEach((pc, i) => sow(strands({ n: 5, h: 0.52, w: 0.004, lean: 0.2, root: 0.22, segs: 2, base: '#4a6326', tip: '#6f8a3a', head: { kind: 'flower', every: 1, col: '#' + pc.getHexString(), eye: i === 2 ? '#c98f22' : '#d8b23c', r: i === 2 ? 0.028 : 0.034 } }), low, Math.round(420 * q), 12, 30, () => {
      const x = (r2() - 0.5) * 64, z = (r2() - 0.5) * 50 + 1; if (riverDist(x, z) < RIVER.half(x) + 1.6 || pathMask(x, z) > 0.35 || Math.hypot(x - 3, z - 9.5) < 3.4 || campBare(x, z) || Math.hypot(x + 26, z - RIVER.center(-26)) < 7 || fbm(x * 0.23 + i * 31, z * 0.23) < 0.6) return null; return [x, z, 0.8 + r2() * 0.6, undefined, 0, C('#ffffff')]; }, true));
    island(q, { sow, reed, stalk, blade, patch, lit, C });
    sow(fallen(r2), patch(lit({ roughness: 0.95 }), { fade: true }), Math.max(6, Math.round(14 * q)), 20, 400, () => {
      const a = r2() * 6.283, r = 21 + r2() * 26, x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r; if (onField(x, z, 1.5) || inClearing(x, z) || riverDist(x, z) < RIVER.half(x) + 2.6 || pathMask(x, z) > 0.05 || Math.abs(height(x + 1, z) - height(x - 1, z)) > 0.5 || trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 2)) return null; return [x, z, 0.85 + r2() * 0.4, (r2() - 0.5) * 0.9, 0.16]; }, false, true);
  }
  // Teal's island: turf between the paths, longer against the tents and the stack where no boot goes, and reeds round the shore but not at the landing
  function island(q, k) {
    const r3 = rng(2525), solid = [...islandSolids(), [...ISLAND.cook, 0.75], ...bedSolids().map(b => [b[0], b[1], 0.5])], out = (x, z) => { let d = 9; for (const [a, b, r] of solid) d = Math.min(d, Math.hypot(x - ISLE.x - a, z - ISLE.z - b) - r); return d; };
    const at = () => [ISLE.x + (r3() - 0.5) * 30, ISLE.z + (r3() - 0.5) * 18], tuft = new THREE.Color();
    k.sow(k.blade(true), k.patch(k.lit({ side: THREE.DoubleSide, roughness: 0.9 }), { grass: true, fade: false }), Math.round(7000 * q), 12, 8, () => { const [x, z] = at(), e = isleAt(x, z); if (e > 4.75) return null; const w = isleWorn(x, z), o = out(x, z); if (w > 0.35 || o < -0.02 || r3() > fbm(x * 0.4, z * 0.4) * 1.7 + (o < 0.3 ? 0.5 : 0)) return null;
      return [x, z, (o < 0.35 ? 1.15 : 0.62) * (0.7 + r3() * 0.6) * (1 - w), undefined, -0.02, tuft.setHSL(0.2 + (r3() - 0.5) * 0.05, 0.3, 0.45 + r3() * 0.12).multiplyScalar(1.9).clone()]; }, true);
    k.sow(k.reed, k.stalk, Math.round(170 * q), 14, 40, () => { const a = r3() * 6.283, x = ISLE.x + Math.cos(a) * 14.6, z = ISLE.z + Math.sin(a) * 8.6, e = isleAt(x, z); if (e < 4.75 || e > 5.75 || fbm(x * 0.3 + 11, z * 0.3) < 0.47 || (z > ISLE.z && Math.abs(x - ISLE.ford[2]) < 2.6)) return null; return [x + (r3() - 0.5) * 0.8, z + (r3() - 0.5) * 0.8, 0.7 + r3() * 0.5, undefined, -0.05]; }, false);
  }
  await breathe();
  // far off, past the last trees: one ring of painted cards, a fir or a broadleaf on each, turned to the camera in the
  // vertex shader. A few hundred quads stand in for a forest that would cost a million triangles.
  const cards = farCards(rnd); group.add(cards);
  // for looking down on the valley from the keep: a card for every tree in it, and for the wood that goes on beyond it. Made when first wanted
  let wide = null;
  const country = () => { if (wide) return wide; const L = [], rr = rng(77);
    for (let i = 0; i < 2600 && L.length < 1300; i++) { const a = rr() * Math.PI * 2, r = 70 + Math.pow(rr(), 0.8) * 118, x = Math.cos(a) * r, z = Math.sin(a) * r; if (riverDist(x, z) < RIVER.half(x) + 3 || fbm(x * 0.03, z * 0.03) < 0.4) continue; L.push([x, z, 8 + rr() * 8, rr() < 0.66 ? (rr() < 0.5 ? 0 : 1) : 2]); }
    const beyond = L.length; trees.forEach(([x, z, r], i) => L.push([x, z, (Math.abs(z - RIVER.center(x)) > 9 ? 11.5 : 7.5) * (r / 0.4), i % 3 === 0 ? 2 : i % 2]));
    wide = farCards(rr, L); wide.userData.only = (far) => { wide.geometry.instanceCount = far ? beyond : L.length; };   /* the wood beyond, first; the valley's own trees after */ for (const k of ['uDark', 'uLit']) wide.material.uniforms[k].value.copy(cards.material.uniforms[k].value); return wide; };
  // each frame: whole crowns near the camera, light ones far off; grass only where it can be seen
  const LOD = 30, GF = LEAF.uGrassFar;
  let high = false;   /* seen from the stack: no blade of grass can be made out, so none is drawn */
  function update(cam) {
    for (const L of lods) { const d = Math.hypot(L.c.x - cam.x, L.c.z - cam.z) - L.r * 0.6; const g = d > LOD ? L.lo : L.hi; if (L.m.geometry !== g) L.m.geometry = g; }
    for (const G of grassCells) { const d = Math.hypot(G.c.x - cam.x, G.c.z - cam.z) - G.r; G.m.visible = !high && d < GF.value; if (G.lo) { const g = Math.hypot(Math.max(0, d), cam.y - G.c.y - 1) > 7 ? G.lo : G.hi;   /* as far as it is, up as well as along: a fight is looked down on from eight metres */
       if (G.m.geometry !== g) G.m.geometry = g; } }
  }
  function light(t, sunDir) {
    LEAF.uSunDir.value.copy(sunDir); LEAF.uSunCol.value.set(t.col).multiplyScalar(Math.min(1.2, t.I / 2.6)); LEAF.uSkyCol.value.set(t.sky).multiplyScalar(0.4 + t.hemi * 0.5);
    const k = Math.max(0.16, Math.min(1.1, t.I / 3 * 0.75 + t.hemi * 0.45));
    for (const c of [cards, wide]) { if (!c) continue; c.material.uniforms.uDark.value.set('#24361f').multiplyScalar(k); c.material.uniforms.uLit.value.set('#58703c').multiplyScalar(k).multiply(new THREE.Color(t.col).lerp(new THREE.Color('#ffffff'), 0.5)); }
  }
  return { group, trees, bushes, update, light, cards, country, set high(v) { high = v; } };
}
