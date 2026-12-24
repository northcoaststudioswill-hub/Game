// Ground cover: a dense carpet of grass tufts and wildflowers around every player, rebuilt as they move.
// Tufts take their tint from the ground beneath, sway in the wind, and part around players, creatures and
// vehicles. Patches of tall grass grow out in the wilds; town lawns get a short, tidy cut.
import * as THREE from 'three';
import { noise2, smoothstep } from '../core/util.js';
import { col, seasonUniforms, SEASON_GLSL } from '../render/materials.js';
import { LAMP, LAMP_GLSL } from '../render/groundmaps.js';

const CELL = 0.95, MAX_TUFTS = 12000, MAX_FLOWERS = 900, PUSHERS = 6;
const FLOWER_COLS = ['coral', 'butter', 'lilac', 'white', 'sky'];

function hash2(i, j, s = 0) {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function rnd(seed) { let r = seed; return () => (r = (r * 16807) % 2147483647) / 2147483647; }

/** A tuft of tapered blades. Vertex colour is a shade ramp (dark root → bright tip); normals point up so the
 *  carpet is lit like the ground it grows from. */
function tuftGeo(blades, hMin, hMax, seed) {
  const pos = [], cl = [], nor = [], idx = [], r = rnd(seed);
  for (let b = 0; b < blades; b++) {
    const a = r() * Math.PI * 2, off = r() * 0.17, ox = Math.cos(a) * off, oz = Math.sin(a) * off;
    const h = hMin + r() * (hMax - hMin), w = 0.045 + r() * 0.03, face = r() * Math.PI, lean = 0.12 + r() * 0.3;
    const fx = Math.cos(face), fz = Math.sin(face), lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
    const o = pos.length / 3, tone = 0.92 + r() * 0.16;
    for (const [t, ww] of [[0, w], [0.5, w * 0.75], [1, 0]]) {
      const cx = ox + lx * t * t * h, cz = oz + lz * t * t * h, y = t * h, sh = (0.62 + 0.62 * t) * tone;
      const n = ww > 0 ? 2 : 1;
      if (ww > 0) pos.push(cx - fx * ww, y, cz - fz * ww, cx + fx * ww, y, cz + fz * ww); else pos.push(cx, y, cz);
      for (let k = 0; k < n; k++) { cl.push(sh, sh, sh * 0.96); nor.push(0, 1, 0); }
    }
    idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}
/** A little clump of stems with glazed flower heads, colours baked into the vertices. */
function flowerGeo(colour, seed) {
  const r = rnd(seed), parts = [];
  const stem = new THREE.Color('#5E8450'), head = col(colour), eye = col('butter');
  const paint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); const nn = new Float32Array(n * 3); for (let i = 0; i < n; i++) nn[i * 3 + 1] = 1; g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); return g; };
  const count = 3 + Math.floor(r() * 3);
  for (let i = 0; i < count; i++) {
    const x = (r() - 0.5) * 0.45, z = (r() - 0.5) * 0.45, h = 0.22 + r() * 0.26;
    const s = new THREE.CylinderGeometry(0.008, 0.012, h, 3, 1, true); s.translate(x, h / 2, z); parts.push(paint(s.toNonIndexed(), stem));
    const p = new THREE.IcosahedronGeometry(0.06, 0); p.scale(1, 0.45, 1); p.translate(x, h, z); parts.push(paint(p.index ? p.toNonIndexed() : p, head));
    const e = new THREE.IcosahedronGeometry(0.024, 0); e.translate(x, h + 0.024, z); parts.push(paint(e.index ? e.toNonIndexed() : e, eye));
  }
  let n = 0; for (const p of parts) n += p.attributes.position.count;
  const P = new Float32Array(n * 3), C = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
  for (const p of parts) { P.set(p.attributes.position.array, o * 3); C.set(p.attributes.color.array, o * 3); N.set(p.attributes.normal.array, o * 3); o += p.attributes.position.count; p.dispose(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.computeBoundingSphere();
  return g;
}

export class GroundCover {
  /** blocked(x, z) → true where nothing should grow (buildings, props, plaza). */
  constructor(parent, terrain, blocked, version) {
    this.terrain = terrain; this.blocked = blocked; this.version = version || (() => 0); this.ver = this.version(); this.radius = 30; this.last = []; this.dirty = true;
    this.u = { time: { value: 0 }, wind: { value: 1 }, push: { value: Array.from({ length: PUSHERS }, () => new THREE.Vector3(0, 0, 0)) } };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.u, LAMP); seasonUniforms(sh.uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        uniform float time, wind; uniform vec3 push[${PUSHERS}]; ${SEASON_GLSL}`)
        .replace('#include <project_vertex>', `
        transformed.y *= 1.0 - seasonSnow * 0.45;
        vec4 mvPosition = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
          vec3 base = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        #else
          vec3 base = vec3(0.0);
        #endif
        mvPosition.xyz = mix(base, mvPosition.xyz, smoothstep(0.7, 2.4, distance(base, cameraPosition))); // (no blade fills the lens)
        float k = transformed.y * transformed.y * 2.2;
        float gust = sin(time * 0.55 + base.x * 0.045 + base.z * 0.03) * 0.5 + 0.5;
        vec2 sway = vec2(sin(time * 1.9 + base.x * 0.4 + base.z * 0.23), cos(time * 1.5 + base.z * 0.37)) * 0.09
                  + vec2(0.16, 0.06) * gust;
        vec2 bend = sway * wind;
        for (int i = 0; i < ${PUSHERS}; i++) {
          vec2 d = base.xz - push[i].xy; float dd = length(d);
          bend += d / max(dd, 0.05) * (1.0 - smoothstep(push[i].z * 0.35, push[i].z, dd)) * step(0.01, push[i].z) * 1.1;
        }
        float bl = length(bend); if (bl > 1.3) bend *= 1.3 / bl;
        mvPosition.xz += bend * k; mvPosition.y -= dot(bend, bend) * k * 0.35;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`);
      // lit like the ground: ignore which face of the blade is showing
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + SEASON_GLSL + LAMP_GLSL)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 c = diffuseColor.rgb; float gr = clamp((c.g - max(c.r, c.b)) * 5.0, 0.0, 1.0);
          { float lum = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(c, vec3(lum * 1.8, lum * 1.25, lum * 0.45), gr * seasonAutumn * 0.85); }
          c = mix(c, c * vec3(1.15, 1.06, 0.78), gr * seasonDry * 0.5);
          c = mix(c, mix(c, vec3(0.85, 0.9, 0.93), 0.55), seasonSnow);
          diffuseColor.rgb = wbMoon(c); }`)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <opaque_fragment>', 'outgoingLight += wbLit(diffuseColor.rgb, cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz) * 1.6;\n#include <opaque_fragment>');
    };
    mat.customProgramCacheKey = () => 'wbGrass';
    this.mat = mat;
    this.root = new THREE.Group(); this.root.name = 'groundcover'; parent.add(this.root);
    const mk = (geo, n, colour) => {
      const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true;
      if (colour) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.root.add(m); return m;
    };
    this.tufts = [mk(tuftGeo(7, 0.26, 0.48, 11), MAX_TUFTS, true), mk(tuftGeo(6, 0.34, 0.62, 29), MAX_TUFTS, true)];
    this.flowers = FLOWER_COLS.map((c, i) => mk(flowerGeo(c, 5 + i * 13), Math.ceil(MAX_FLOWERS / FLOWER_COLS.length), false));
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(); this._c = new THREE.Color(); this._up = new THREE.Vector3(0, 1, 0);
  }
  setRadius(r) { if (r !== this.radius) { this.radius = r; this.dirty = true; } }
  /** points: [{x,z}] of viewers in the world. Rebuilds when any of them moved a few metres. */
  update(points, dt, pushers, windK = 1) {
    this.u.time.value += dt; this.u.wind.value += (windK - this.u.wind.value) * Math.min(1, dt * 0.5);
    const pv = this.u.push.value;
    for (let i = 0; i < PUSHERS; i++) { const p = pushers[i]; if (p) pv[i].set(p.x, p.z, p.r); else pv[i].set(0, 0, 0); }
    this.root.visible = points.length > 0; if (!points.length) return;
    const ver = this.version(); if (ver !== this.ver) { this.ver = ver; this.dirty = true; }
    let move = this.dirty || points.length !== this.last.length;
    if (!move) for (let i = 0; i < points.length; i++) if (Math.hypot(points[i].x - this.last[i].x, points[i].z - this.last[i].z) > 3.2) { move = true; break; }
    if (!move) return;
    this.dirty = false; this.last = points.map((p) => ({ x: p.x, z: p.z }));
    this.rebuild(this.last);
  }
  rebuild(points) {
    const T = this.terrain, R = this.radius, seen = new Set(), counts = [0, 0], fc = this.flowers.map(() => 0);
    const fmax = Math.ceil(MAX_FLOWERS / FLOWER_COLS.length);
    const { _m: m, _q: q, _v: v, _s: s, _c: c, _up: up } = this;
    for (const pt of points) {
      const i0 = Math.floor((pt.x - R) / CELL), i1 = Math.floor((pt.x + R) / CELL), j0 = Math.floor((pt.z - R) / CELL), j1 = Math.floor((pt.z + R) / CELL);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const key = i * 100003 + j; if (seen.has(key)) continue; seen.add(key);
        const x = (i + hash2(i, j, 1)) * CELL, z = (j + hash2(i, j, 2)) * CELL;
        const d = Math.hypot(x - pt.x, z - pt.z); if (d > R) continue;
        const gw = T.grassAt(x, z); if (gw < 0.45) continue;
        const roll = hash2(i, j, 3);
        if (roll > 0.35 + gw * 0.6) continue;
        const h = T.height(x, z); if (h < 1.0) continue;
        if (this.blocked(x, z)) continue;
        const edge = smoothstep(R, R - 7, d);
        // tall grass grows in drifts out in the wilds (never in town)
        const town = Math.hypot(x - 6, z - 10) < 82 || Math.hypot(x - 124, z - 44) < 34;
        const wild = town ? 0 : smoothstep(0.15, 0.45, noise2(x * 0.045, z * 0.045, 31));
        const meadow = x < -80 ? 1 : 0;
        // wildflowers: sprinkled everywhere, thick in the western meadows and in tall-grass drifts
        const fr = hash2(i, j, 4);
        if (fr < (town ? 0.022 : 0.03 + meadow * 0.07 + wild * 0.05) * gw) {
          const k = Math.floor(hash2(i, j, 5) * FLOWER_COLS.length);
          if (fc[k] < fmax) {
            const sc = (0.8 + hash2(i, j, 6) * 0.6) * edge;
            m.compose(v.set(x, h - 0.03, z), q.setFromAxisAngle(up, hash2(i, j, 7) * 6.283), s.set(sc, sc, sc));
            this.flowers[k].setMatrixAt(fc[k]++, m);
            continue;
          }
        }
        const kind = hash2(i, j, 8) < 0.5 ? 0 : 1; if (counts[kind] >= MAX_TUFTS) continue;
        const tall = 1 + wild * (0.55 + hash2(i, j, 9) * 0.55);
        const sc = (0.75 + hash2(i, j, 10) * 0.55) * edge * (town ? 0.85 : 1);
        m.compose(v.set(x, h - 0.04, z), q.setFromAxisAngle(up, hash2(i, j, 11) * 6.283), s.set(sc * (1 + wild * 0.25), sc * tall, sc * (1 + wild * 0.25)));
        const mesh = this.tufts[kind]; mesh.setMatrixAt(counts[kind], m);
        T.tintAt(x, z, c); const jit = 0.94 + hash2(i, j, 12) * 0.14;
        c.setRGB(c.r * 1.12 * jit, c.g * 1.2 * jit, c.b * 1.02 * jit);
        if (wild > 0.3) c.lerp(this._c2 || (this._c2 = new THREE.Color('#B7B565')), (wild - 0.3) * 0.35);
        mesh.setColorAt(counts[kind], c); counts[kind]++;
      }
    }
    this.tufts.forEach((t, k) => { t.count = counts[k]; t.instanceMatrix.needsUpdate = true; if (t.instanceColor) t.instanceColor.needsUpdate = true; });
    this.flowers.forEach((f, k) => { f.count = fc[k]; f.instanceMatrix.needsUpdate = true; });
    this.stats = { tufts: counts[0] + counts[1], flowers: fc.reduce((a, b) => a + b, 0) };
  }
}
