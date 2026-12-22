// SCENERY: everything past the skateable part, and the small living things in it. None of it collides.
//   - backdrops: two or three painted layers of far land round each district (towers, mesas, hills with
//     cypresses, chimneys, turbines), each paler than the one in front, so distance reads at a glance
//   - the sea at Saltwater Pier: rolling light, sky reflection, a glitter path under the sun, foam on the beach
//   - plants: grass, flowers, scrub and stones in the bare ground, swaying a little (instanced)
//   - motes: what's in the air (pollen, petals, dust, embers; fireflies after dark), a box of points that
//     travels with the camera
// Only the district you're in is drawn.
import THREE from './three.js';
import { mergeGeos } from './builder.js';
import { SKY_GLSL, LOOK, attachLook } from './look.js';
import { skyU } from './sky.js';
import { DISTRICTS } from './districts.js';
import { rng } from './util.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;

// ------------------------------------------------------------------ foliage (also used by the district builders)
// a puff of leaves: a lumpy ball whose normals stay round, so it takes light like one soft shape
export function puffGeo(r = 1, seed = 1, squash = 0.86, detail = 2) {
  const g = new THREE.IcosahedronGeometry(1, detail), P = g.attributes.position, N = g.attributes.normal, v = V3(), s = seed * 1.7;
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).normalize();
    const k = 1 + 0.13 * Math.sin(v.x * 5.1 + s) * Math.sin(v.y * 4.3 + s * 2) + 0.10 * Math.sin(v.z * 6.7 - s) + 0.06 * Math.sin((v.x + v.y) * 13 + s);
    P.setXYZ(i, v.x * k * r, v.y * k * r * squash, v.z * k * r); N.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
// leaves: Lambert with a dark-under, light-on-top wash and a sway (LK_LEAF, js/look.js)
export function leafMat(color, opts = {}) {
  const m = new THREE.MeshLambertMaterial({ color, side: opts.side ?? THREE.FrontSide, vertexColors: !!opts.vc });
  m.defines = { LK_LEAF: '' }; return m;
}
// a palm: a curved ringed trunk and drooping two-sided fronds. Returns { trunk, fronds } geometries at the origin
export function palmGeos(h, seed = 1) {
  const r = rng(seed * 31 + 7), lean = (r() - 0.5) * 1.6, la = r() * TAU, pos = [], idx = [], S = 9, R = 7, top = V3();
  for (let i = 0; i <= S; i++) { const t = i / S, off = lean * t * t, w = (0.27 - 0.13 * t) * (i % 2 ? 1.1 : 0.94); top.set(Math.cos(la) * off, h * t, Math.sin(la) * off);
    for (let k = 0; k < R; k++) pos.push(top.x + Math.cos(k / R * TAU) * w, top.y, top.z + Math.sin(k / R * TAU) * w); }
  for (let i = 0; i < S; i++) for (let k = 0; k < R; k++) { const a = i * R + k, b = i * R + (k + 1) % R; idx.push(a, a + R, b, b, a + R, b + R); }
  const trunk = new THREE.BufferGeometry(); trunk.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); trunk.setIndex(idx); trunk.computeVertexNormals();
  trunk.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  const fp = [], fi = [], N = 11;
  for (let f = 0; f < N; f++) {
    const a = f / N * TAU + r() * 0.4, L = 2.3 + r() * 0.9, up = 0.5 + r() * 0.5, ca = Math.cos(a), sa = Math.sin(a), b0 = fp.length / 3;
    for (let i = 0; i <= 6; i++) { const t = i / 6, d = L * t, y = top.y + up * Math.sin(t * 2.2) - 1.9 * t * t, w = 0.42 * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.07)) + 0.02;
      for (const q of [-1, 0, 1]) fp.push(top.x + ca * d - sa * w * q, y - Math.abs(q) * 0.16, top.z + sa * d + ca * w * q); }
    for (let i = 0; i < 6; i++) for (const q of [0, 1]) { const n = b0 + i * 3 + q; fi.push(n, n + 1, n + 3, n + 1, n + 4, n + 3); }
  }
  const fronds = new THREE.BufferGeometry(); fronds.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fronds.setIndex(fi); fronds.computeVertexNormals();
  fronds.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(fp.length / 3 * 2), 2));
  return { trunk, fronds };
}
// uv from world position: walls get a texture at a fixed size whatever box they're cut from (roofs sample one spot)
export function wallUV(geo, w, h) {
  const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) Math.abs(N.getY(i)) > 0.6 ? U.setXY(i, 0.01, 0.99) : U.setXY(i, (Math.abs(N.getX(i)) > Math.abs(N.getZ(i)) ? P.getZ(i) : P.getX(i)) / w, P.getY(i) / h);
  return geo;
}

// ------------------------------------------------------------------ backdrops
// one layer: a strip of land round the district, height h(angle 0..1) in metres, plus cut-out shapes standing on it
function backdropMat(color, haze, foot) {
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, fog: false, uniforms: { tint: { value: new THREE.Color(color) }, haze: { value: haze }, foot: { value: foot }, night: skyU.night },
    vertexShader: 'varying vec3 vW; varying float vH; varying float vS; attribute float hf; attribute float shade; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vH = hf; vS = shade; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 tint; uniform float haze, foot, night; varying vec3 vW; varying float vH; varying float vS;
      ${SKY_GLSL}
      void main(){ vec3 d = normalize(vW - cameraPosition), a = lookSky(normalize(vec3(d.x, max(d.y, 0.0) * 0.6, d.z)));
        float sun = 0.5 + 0.5 * dot(normalize(d.xz), normalize(lkSunD.xz)); // away from the sun the land is lit, toward it it's a silhouette
        vec3 c = (vS > 2.9 ? vec3(0.66, 0.24, 0.14) : vS > 1.9 ? vec3(0.95, 0.86, 0.76) : tint * vS) * mix(vec3(1.12, 1.04, 0.96), vec3(0.62, 0.6, 0.74), sun) * mix(1.0, 0.16, night);
        c = mix(c, a, clamp(haze + (1.0 - vH) * foot, 0.0, 1.0)); // mist lies along the foot of it
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  m.onBeforeCompile = attachLook; return m;
}
class Layer {
  constructor(cx, cz, R, base = -24) { this.cx = cx; this.cz = cz; this.R = R; this.b = base; this.p = []; this.h = []; this.s = []; this.i = []; }
  at(a, y, dr = 0) { const t = a * TAU; return [this.cx + Math.cos(t) * (this.R + dr), y, this.cz + Math.sin(t) * (this.R + dr)]; }
  quad(a, b, c, d, hb, ht, s = 1) { const n = this.p.length / 3; this.p.push(...a, ...b, ...c, ...d); this.h.push(hb, hb, ht, ht); this.s.push(s, s, s, s); this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  ridge(fn, a0 = 0, a1 = 1, N = 300, top = 60) { for (let k = 0; k < N; k++) { const a = a0 + (a1 - a0) * k / N, b = a0 + (a1 - a0) * (k + 1) / N, h0 = fn(a), h1 = fn(b); if (h0 < 0.2 && h1 < 0.2) continue; const n = this.p.length / 3; this.p.push(...this.at(a, this.b), ...this.at(b, this.b), ...this.at(b, h1), ...this.at(a, h0)); this.h.push(0, 0, Math.min(1, h1 / top), Math.min(1, h0 / top)); this.s.push(1, 1, 1, 1); this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); } }
  // an upright card at angle a: width w, from y0 to y1, narrowing to w1 at the top
  card(a, y0, y1, w, w1 = w, s = 1, off = 0, top = 60) { const o = off / (TAU * this.R), k = w / (2 * TAU * this.R), k1 = w1 / (2 * TAU * this.R); this.quad(this.at(a + o - k, y0, -1), this.at(a + o + k, y0, -1), this.at(a + o + k1, y1, -1), this.at(a + o - k1, y1, -1), Math.min(1, Math.max(0, y0 / top)), Math.min(1, y1 / top), s); }
  mesh(color, haze, foot = 0.5) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('hf', new THREE.Float32BufferAttribute(this.h, 1)); g.setAttribute('shade', new THREE.Float32BufferAttribute(this.s, 1)); g.setIndex(this.i);
    const m = new THREE.Mesh(g, backdropMat(color, haze, foot)); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 80; return m;
  }
}
const wave = (seed) => { const r = rng(seed), o = Array.from({ length: 6 }, (_, k) => [2 + k * 3 + Math.floor(r() * 3), r() * TAU, 1 / (1 + k * 0.8)]); let t = 0; for (const x of o) t += x[2]; return (a) => { let s = 0; for (const [f, p, w] of o) s += Math.sin(a * TAU * f + p) * w; return s / t; }; };

const BACK = {
  city(c) {
    const out = [];
    for (const [R, seed, n, lo, hi, col, hz] of [[430, 3, 150, 60, 190, 0x8a78b8, 0.66], [330, 4, 110, 44, 130, 0x7058a0, 0.44]]) {
      const L = new Layer(...c, R), r = rng(seed); L.ridge(() => 16, 0, 1, 120, 100);
      for (let k = 0; k < n; k++) { const a = (k + r()) / n, h = lo + (hi - lo) * r() ** 2.2, w = 12 + r() * 22; L.card(a, 0, h, w, w, 0.9 + r() * 0.2, 0, 100); const t = r(); if (t < 0.3) L.card(a, h, h + 9, w * 0.55, w * 0.55, 1, 0, 100); else if (t < 0.45) L.card(a, h, h + 26, w * 0.5, 0.4, 1, 0, 100); else if (t < 0.6) L.card(a, h, h + 16, 0.8, 0.5, 1, w * 0.2, 100); }
      out.push(L.mesh(col, hz, 0.45));
    }
    return out;
  },
  pier(c) {
    const a = new Layer(...c, 470), f = wave(8), g = wave(9); a.ridge((t) => Math.max(0, 10 + f(t) * 62 - 8), 0, 1, 360, 60); // islands out at sea and the headland
    const b = new Layer(...c, 330); b.ridge((t) => (t > 0.2 && t < 0.8 ? Math.sin((t - 0.2) / 0.6 * Math.PI) ** 0.5 * (34 + g(t) * 26) : 0), 0, 1, 300, 60);
    const s = new Layer(...c, 300), r = rng(5); for (let k = 0; k < 7; k++) { const t = ((r() * 0.34 - 0.17) + 1) % 1; s.card(t, -2, 0.6, 9, 11, 0.7); s.card(t, 1, 15, 8, 0.2, 1.5, 1.5); } // sailboats
    return [a.mesh(0x4f9aa8, 0.5, 0.35), b.mesh(0x5fa088, 0.3, 0.5), s.mesh(0xf4ece0, 0.12, 0)];
  },
  canyon(c) {
    const mesa = (seed, lo, hi) => { const f = wave(seed), g = wave(seed + 1); return (t) => { const v = f(t) * 1.5 + g(t * 1) * 0.35; const st = v > 0.42 ? 1 : v > 0.32 ? (v - 0.32) * 10 : v > 0.0 ? 0.46 + g(t) * 0.05 : v > -0.12 ? 0.18 + (v + 0.12) * 2.3 : 0.16; return lo + (hi - lo) * st; }; };
    const L = [[470, 21, 18, 120, 0xa87a9c, 0.6], [360, 23, 12, 92, 0xc06a58, 0.38], [270, 25, 8, 58, 0xc85a34, 0.16]];
    return L.map(([R, s, lo, hi, col, hz]) => { const l = new Layer(...c, R); l.ridge(mesa(s, lo, hi), 0, 1, 420, hi); return l.mesh(col, hz, 0.35); });
  },
  hill(c) {
    const out = [], far = new Layer(...c, 470, -40), f = wave(31), f2 = wave(36); far.ridge((t) => 74 + f(t) * 60 + Math.abs(((t * 40) % 1) - 0.5) * 16 + f2(t * 3) * 10, 0, 1, 400, 130); out.push(far.mesh(0x8a90d0, 0.55, 0.4));
    for (const [R, s, b, k, col, hz, n] of [[370, 32, 30, 26, 0x6a9a78, 0.4, 70], [280, 33, 14, 18, 0x7aa854, 0.2, 90]]) {
      const L = new Layer(...c, R, -40), h = wave(s), r = rng(s), hh = (t) => b + h(t) * k; L.ridge(hh, 0, 1, 300, 60);
      for (let q = 0; q < n; q++) { const t = r(), y = hh(t) - 3; if (r() < 0.55) L.card(t, y, y + 9 + r() * 7, 2.6, 0.3, 0.5); else { const w = 6 + r() * 5; L.card(t, y, y + 6, w, w, 2); L.card(t, y + 6, y + 9, w + 1.4, 0.6, 3); } }
      out.push(L.mesh(col, hz, 0.35));
    }
    return out;
  },
  yard(c) {
    const out = [];
    for (const [R, s, n, col, hz] of [[430, 41, 40, 0x5a5a84, 0.6], [310, 43, 34, 0x3c3a5c, 0.32]]) {
      const L = new Layer(...c, R), r = rng(s), g = wave(s); L.ridge((t) => 14 + g(t) * 10, 0, 1, 200, 80);
      for (let k = 0; k < n; k++) { const a = (k + r()) / n, t = r(); if (t < 0.4) { const h = 46 + r() * 50; L.card(a, 0, h, 6, 3.6, 0.9, 0, 80); L.card(a, h - 7, h - 3, 4.6, 4.4, 1.7, 0, 80); } else if (t < 0.62) { const w = 26 + r() * 10; L.card(a, 0, 26, w, w * 0.62, 0.95, 0, 80); L.card(a, 26, 42, w * 0.62, w * 0.76, 0.95, 0, 80); } // chimneys, cooling towers
        else if (t < 0.82) { const w = 30 + r() * 30, h = 22 + r() * 18; L.card(a, 0, h, w, w, 0.85, 0, 80); for (let q = 0; q < 4; q++) L.card(a, h, h + 7, w / 4, 0.5, 0.95, (q - 1.5) * w / 4, 80); } else { for (const o of [-6, 6]) L.card(a, 0, 62, 1.2, 1.2, 0.7, o, 80); L.card(a, 56, 60, 46, 46, 0.7, 12, 80); } } // sawtooth sheds, gantry cranes
      out.push(L.mesh(col, hz, 0.45));
    }
    return out;
  },
  works(c) { const l = BACK.yard(c); l[0].material.uniforms.tint.value.set(0x6a4a5c); l[1].material.uniforms.tint.value.set(0x40283c); return l; },
  flats(c) {
    const a = new Layer(...c, 470), f = wave(51); a.ridge((t) => 26 + f(t) * 30, 0, 1, 260, 70);
    const L = new Layer(...c, 340), r = rng(52), g = wave(53); L.ridge((t) => 8 + g(t) * 8, 0, 1, 220, 70);
    for (let k = 0; k < 22; k++) { const t = (k + r() * 0.8) / 22; if (k % 2) { L.card(t, 0, 58, 2.6, 1.4, 1.25); const s = r() * 2; for (let b = 0; b < 3; b++) { const q = s + b * TAU / 3, k2 = 1 / (TAU * 340), y = 58; const p0 = L.at(t, y, -2), tip = L.at(t + Math.cos(q) * 24 * k2, y + Math.sin(q) * 24, -2), p1 = L.at(t + Math.cos(q + 0.13) * 7 * k2, y + Math.sin(q + 0.13) * 7, -2); L.quad(p0, p1, tip, tip, 1, 1, 1.4); } } // wind turbines, pylons
      else { L.card(t, 0, 44, 11, 1.5, 0.6); for (const y of [28, 36]) L.card(t, y, y + 1.2, 20, 20, 0.6); } }
    return [a.mesh(0xc08a5c, 0.56, 0.4), L.mesh(0x9a6248, 0.3, 0.4)];
  },
};

// ------------------------------------------------------------------ the sea
export function makeSea(x0, z, y) {
  const m = new THREE.ShaderMaterial({ fog: false, uniforms: { x0: { value: x0 }, night: skyU.night },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float x0, night; varying vec3 vW;
      ${SKY_GLSL}
      void main(){
        vec3 r = vW - cameraPosition; float d = length(r); vec3 v = r / d; float t = lkMisc.x; vec2 p = vW.xz;
        float calm = 1.0 / (1.0 + d * 0.018);
        vec4 a = texture2D(lkNoise, p * 0.021 + vec2(-t * 0.010, t * 0.004)), b = texture2D(lkNoise, p.yx * 0.057 + vec2(t * 0.013, -t * 0.008)), c = texture2D(lkNoise, p * 0.17 + vec2(-t * 0.03, t * 0.02));
        vec2 nn = (a.rg - 0.5) * 0.22 + (b.rg - 0.5) * 0.16 + (c.ra - 0.5) * 0.10; vec3 n = normalize(vec3(nn.x * (0.25 + calm), 1.0, nn.y * (0.25 + calm)));
        float shore = max(vW.x - x0, 0.0), depth = 1.0 - exp(-shore / 26.0);
        vec3 lit = mix(vec3(1.0), vec3(0.10, 0.12, 0.26), night);
        vec3 col = mix(vec3(0.20, 0.66, 0.60), vec3(0.015, 0.21, 0.34), depth) * lit;
        col += vec3(0.10, 0.22, 0.20) * lit * smoothstep(0.50, 0.62, a.r * 0.6 + b.g * 0.4) * calm; // painted light on the swell
        float f = pow(1.0 - max(dot(-v, n), 0.0), 4.0); vec3 R = reflect(v, n); R.y = abs(R.y);
        col = mix(col, lookSky(R), 0.06 + 0.72 * f);
        float g = max(dot(R, lkSunD), 0.0); col += lkSunC * (pow(g, 900.0) * 7.0 + pow(g, 60.0) * 0.28) * (1.0 - night * 0.6);
        // foam: lace that slides up the beach, and broken lines further out
        float lace = texture2D(lkNoise, p * 0.09 + vec2(t * 0.012, 0.0)).b * 0.6 + texture2D(lkNoise, p * 0.23).b * 0.4;
        float edge = shore + (a.g - 0.5) * 3.0 - 1.4 - sin(t * 0.55 + p.y * 0.05) * 1.1;
        float foam = smoothstep(1.3, 0.2, edge) + smoothstep(0.9, 0.2, abs(fract(shore * 0.11 + t * 0.055 + (a.r - 0.5) * 0.9) - 0.5) * 9.0) * exp(-shore / 13.0) * smoothstep(0.34, 0.5, lace);
        col = mix(col, vec3(1.02, 1.0, 0.96) * mix(1.0, 0.3, night), clamp(foam, 0.0, 1.0) * 0.86);
        float k = smoothstep(lkFog.x, lkFog.y * 1.25, d); col = mix(col, lookSky(normalize(vec3(v.x, 0.0, v.z))), k * 0.72);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  m.onBeforeCompile = attachLook;
  const s = new THREE.Mesh(new THREE.PlaneGeometry(600, 1400).rotateX(-Math.PI / 2), m); s.position.set(x0 + 300, y, z); // (stops short of Coyote Dam, further out along x)
   s.matrixAutoUpdate = false; s.updateMatrix(); return s;
}

// ------------------------------------------------------------------ plants
const blades = (n, h, spread, w, seed) => { // a tuft: n tapered blades leaning out from one root
  const r = rng(seed), p = [], nn = [], c = [], ix = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + r(), l = spread * (0.5 + r()), hh = h * (0.6 + r() * 0.5), ca = Math.cos(a), sa = Math.sin(a), b = p.length / 3;
    for (const [t, ww] of [[0, 1], [0.55, 0.7], [1, 0]]) for (const q of ww ? [-1, 1] : [0]) { const o = l * t * t; p.push(ca * o - sa * w * ww * q, hh * t, sa * o + ca * w * ww * q); nn.push(ca * 0.3, 1, sa * 0.3); const k = 0.55 + 0.55 * t; c.push(k, k, k); }
    ix.push(b, b + 1, b + 3, b, b + 3, b + 2, b + 2, b + 3, b + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g; };
const stone = () => { const g = new THREE.IcosahedronGeometry(0.3, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1 + 0.25 * Math.sin(P.getX(i) * 17 + P.getZ(i) * 11); P.setXYZ(i, P.getX(i) * k * 1.3, Math.max(-0.05, P.getY(i) * k * 0.7), P.getZ(i) * k); } g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(P.count * 3).fill(1), 3)); return g; };
// [district, rects x0,x1,z0,z1, floor y, how many, [grass, dry/flower, stone] colours, how close to a wall (0 = anywhere)]
const BEDS = [
  ['canyon', [[1758, 1902, -202, -139], [1758, 1902, -123, -58]], 0, 420, { grass: [0xc8b860, 0x9aa850, 0xd8a850], stone: [0xd88a5c, 0xb8644a, 0xf0b080] }, 0],
  ['pier', [[1010, 1058, 58, 122], [1010, 1058, 134, 202]], 0, 300, { grass: [0xa8c068, 0xd0c878, 0x7fae70], stone: [0xe8d8c0, 0xb8a8a0, 0xf4e8d8] }, 0],
  ['hill', [[-1102, -958, -98, -58], [-1102, -958, -202, -100]], -14, 340, { grass: [0x8ab060, 0xb8c870, 0x6a9a5a], flower: [0xff8ab0, 0xfff0d8, 0xc89af0], stone: [0xe8dcc8, 0xc8b8a8] }, 3.2],
  ['yard', [[-1902, -1758, 84, 126], [-1902, -1758, 58, 84]], 0, 300, { grass: [0x7a9a58, 0xa8a860, 0x5a7a50], stone: [0x9a90a0, 0x7a7084, 0xb8a898] }, 0],
  ['flats', [[-2816, -2560, -77, 179]], 0, 420, { grass: [0xb8a858, 0x98a050, 0xd0b468], stone: [0xb89a80, 0x8a7468, 0xd0b498] }, 2.6],
  ['city', [[-117, -69, 49, 97]], 0, 200, { grass: [0x8fae58, 0xb0c068, 0x6f9a50], flower: [0xffd23f, 0xfff3dc, 0xff9ac0] }, 0],
  ['city', [[-18, 38, 44, 94], [71, 97, 32, 56]], 0, 170, { grass: [0x8a9a58, 0xa89a58], stone: [0x9a8478, 0x7a6860] }, 2.4],
  ['city', [[-126, 126, 97, 127], [-126, 126, -127, -91]], 0, 260, { grass: [0x7f9e58, 0xa4b060, 0x62884e] }, 1.6],
];

// ------------------------------------------------------------------ motes: [colour, size, count, drift x y z, tumble (petals) 0..1, glow]
const MOTES = {
  city: [0xffd8a0, 0.035, 170, 0.5, 0.12, 0.2, 0, 1.5], pier: [0xffffff, 0.03, 120, 1.1, 0.05, 0.5, 0, 1.4], canyon: [0xffdca8, 0.035, 170, 1.4, 0.1, 0.4, 0, 1.0],
  hill: [0xffa8c0, 0.075, 190, 0.8, -0.35, 0.5, 1, 1.0], yard: [0xff8a40, 0.035, 170, 0.6, 0.7, 0.3, 0, 3.0], flats: [0xffd89a, 0.04, 260, 3.6, 0.05, 1.2, 0, 1.0], works: [0xff8a30, 0.04, 240, 0.4, 1.1, 0.2, 0, 3.4], night: [0xc8ff70, 0.05, 90, 0.2, 0.05, 0.15, 0, 3.4],
};

export class Scenery {
  constructor(game) {
    this.g = game; this.sets = {}; const scene = game.scene, low = game.low;
    for (const D of DISTRICTS) { const G = new THREE.Group(); G.matrixAutoUpdate = false; for (const m of BACK[D.id](D.centre)) G.add(m); G.visible = false; scene.add(G); this.sets[D.id] = G; }
    this.plant(low);
    // motes
    const N = 260, seed = new Float32Array(N * 3), rnd = rng(12); for (let i = 0; i < N * 3; i++) seed[i] = rnd();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(seed, 3));
    this.mu = { eye: { value: V3() }, off: { value: V3() }, col: { value: new THREE.Color() }, size: { value: 0.03 }, tum: { value: 0 }, t: { value: 0 }, ph: { value: 700 } };
    this.motes = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: this.mu,
      vertexShader: `uniform vec3 eye, off; uniform float size, t, tum, ph; varying float vA; varying float vR; const vec3 B = vec3(30.0, 13.0, 30.0);
        void main(){ vec3 w = position * B + off; w += vec3(sin(t * 0.7 + position.y * 40.0), sin(t * 0.9 + position.x * 40.0) * 0.6, cos(t * 0.6 + position.z * 40.0)) * 0.6;
          w = mod(w - eye + B * 0.5, B) - B * 0.5; vec4 v = viewMatrix * vec4(w + eye, 1.0); float d = -v.z; gl_Position = projectionMatrix * v;
          vR = t * (1.0 + position.x * 3.0) + position.y * 30.0; float flip = mix(1.0, 0.35 + 0.65 * abs(sin(vR)), tum);
          vA = smoothstep(1.0, 3.0, d) * (1.0 - smoothstep(9.0, 15.0, length(w.xz))) * (0.4 + 0.6 * abs(sin(t * (0.6 + position.z) + position.x * 50.0)));
          gl_PointSize = clamp(size * (0.6 + position.z * 0.9) * flip * ph / max(d, 0.5), 1.0, 26.0); }`,
      fragmentShader: `uniform vec3 col; uniform float tum; varying float vA; varying float vR;
        void main(){ vec2 p = gl_PointCoord - 0.5; float a;
          if (tum > 0.5) { float c = cos(vR), s = sin(vR); p = mat2(c, -s, s, c) * p; a = 1.0 - smoothstep(0.38, 0.46, length(p * vec2(1.0, 1.9)) + max(p.x, 0.0) * 0.25); } else a = smoothstep(0.5, 0.05, length(p));
          if (a * vA < 0.01) discard; gl_FragColor = vec4(col, a * vA);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }));
    this.motes.frustumCulled = false; this.motes.visible = !low; scene.add(this.motes);
    this.update(0);
  }

  // What stands near a spot: colliders and rail pieces sorted into 6 m squares once, so planting thousands of blades
  // doesn't ask every wall in the city about each one
  grid() {
    const cw = this.g.world, G = new Map(), CELL = 6, put = (x0, x1, z0, z1, k, v) => { for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++) for (let b = Math.floor(z0 / CELL); b <= Math.floor(z1 / CELL); b++) { const id = a * 100003 + b; let c = G.get(id); if (!c) G.set(id, c = { c: [], r: [] }); c[k].push(v); } };
    for (const c of cw.colliders) if (c.br < 200) put(c.x - c.br - 3.5, c.x + c.br + 3.5, c.z - c.br - 3.5, c.z + c.br + 3.5, 'c', c);
    for (const R of cw.rails) for (const q of R.segs) put(Math.min(q.a.x, q.b.x) - 1.5, Math.max(q.a.x, q.b.x) + 1.5, Math.min(q.a.z, q.b.z) - 1.5, Math.max(q.a.z, q.b.z) + 1.5, 'r', q);
    const none = { c: [], r: [] }; this._near = (x, z) => G.get(Math.floor(x / CELL) * 100003 + Math.floor(z / CELL)) || none;
  }
  // Is this a bare, level spot with nothing on it or close over it?
  free(x, z, y, r) {
    const cw = this.g.world, N = this._near(x, z);
    for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) {
      const X = x + a, Z = z + b; if (Math.abs(cw.baseGround(X, Z) - y) > 0.03) return false;
      for (const c of N.c) { if (!c.enabled || c.tags.noGround) continue; const dx = X - c.x, dz = Z - c.z; if (dx * dx + dz * dz > c.br * c.br) continue; const h = c.heightAt(X, Z); if (h !== null && h > y + 0.03 && c.y0 < y + 2.6) return false; }
    }
    for (const { a, b } of N.r) { if (Math.min(a.y, b.y) > y + 3) continue; const dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / L)); if (Math.hypot(a.x + dx * t - x, a.z + dz * t - z) < r + 0.5) return false; }
    return true;
  }
  nearWall(x, z, y, d) { for (const c of this._near(x, z).c) { if (c.y1 < y + 0.7 || c.y0 > y + 0.6) continue; const [lx, lz] = c.toLocal(x, z), dx = c.type === 'cyl' ? Math.hypot(lx, lz) - c.r : Math.max(Math.abs(lx) - c.hx, Math.abs(lz) - c.hz); if (dx < d) return true; } return false; }

  plant(low) {
    this.grid();
    const kinds = { grass: [blades(8, 0.46, 0.26, 0.035, 3), blades(6, 0.72, 0.34, 0.04, 4)], flower: [blades(5, 0.34, 0.16, 0.07, 5)], stone: [stone()] };
    const mat = { grass: leafMat(0xffffff, { vc: true, side: THREE.DoubleSide }), stone: new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }) }; mat.flower = mat.grass;
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V3(), P = V3(), Y = V3(0, 1, 0), C = new THREE.Color(); this.count = 0;
    BEDS.forEach(([id, rects, y, n, cols, wall], b) => {
      const r = rng(100 + b), spots = {}; let tries = 0, made = 0; const want = low ? n * 0.4 : n, area = rects.map((q) => (q[1] - q[0]) * (q[3] - q[2])), tot = area.reduce((s, v) => s + v, 0);
      while (made < want && tries++ < want * 14) {
        let k = r() * tot, i = 0; while (k > area[i]) k -= area[i++]; const q = rects[i], x = q[0] + r() * (q[1] - q[0]), z = q[2] + r() * (q[3] - q[2]);
        if (wall && !this.nearWall(x, z, y, wall)) continue; if (!this.free(x, z, y, 0.45)) continue;
        for (let c = 0, m = 2 + Math.floor(r() * 4); c < m; c++) { // in clumps: a few of a kind close together
          const kk = Object.keys(cols), kind = r() < 0.72 ? 'grass' : kk[Math.floor(r() * kk.length)], X = x + (r() - 0.5) * 1.5, Z = z + (r() - 0.5) * 1.5; if (!this.free(X, Z, y, 0.3)) continue;
          const v = Math.floor(r() * kinds[kind].length); (spots[kind + v] ||= { kind, v, l: [] }).l.push([X, Z, r() * TAU, 0.7 + r() * 0.8, cols[kind][Math.floor(r() * cols[kind].length)]]); made++; }
      }
      for (const s of Object.values(spots)) {
        const m = new THREE.InstancedMesh(kinds[s.kind][s.v], mat[s.kind], s.l.length); s.l.forEach(([x, z, a, k, c], i) => { M.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, a), S.setScalar(k)); m.setMatrixAt(i, M); m.setColorAt(i, C.set(c)); });
        m.receiveShadow = true; m.computeBoundingSphere(); this.sets[id].add(m); this.count += s.l.length;
      }
    });
  }

  update(dt) {
    const g = this.g, c = g.camera.position, id = g.districts.at(c.x).id;
    if (id !== this.id) { this.id = id; for (const k in this.sets) this.sets[k].visible = k === id; }
    if (!this.motes.visible) return;
    const K = g.tod.k > 0.5 && id !== 'flats' && id !== 'works' ? MOTES.night : MOTES[id], u = this.mu; u.t.value += dt; u.eye.value.copy(c); u.off.value.x += K[3] * dt; u.off.value.y += K[4] * dt; u.off.value.z += K[5] * dt;
    u.col.value.set(K[0]).multiplyScalar(K[7]); u.size.value = K[1]; u.tum.value = K[6]; u.ph.value = g.renderer.domElement.height * 0.8; this.motes.geometry.setDrawRange(0, K[2]);
  }
}
