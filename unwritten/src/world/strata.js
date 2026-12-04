// Sedimentary Reality — core.
//
// The world is described by stratigraphic columns: ordered stacks of beds, each
// with a thickness, a hardness and a colour. A column drives BOTH
//   - geometry: `stratify()` pushes every vertex in or out according to the bed
//     it sits in (hard beds stand proud as ledges, soft beds weather back,
//     bedding planes cut creases, joints fracture hard beds into blocks), and
//   - shading: the same column is baked into one row of a small atlas texture
//     that the sediment shader samples with the same layer coordinate.
// Because both come from one record, colour bands always sit exactly on the
// physical ledges. Stone and terrain share one master column in world space, so
// a band can be followed from the ground up into a cliff.

import * as THREE from 'three';
import { makeRng, fbm3, fbm2, noise3, noise2, clamp, clamp01, lerp, smoothstep } from '../core/math.js';

export const PALETTES = {
  'First Stratum': {
    cream: '#e6dac1', ochre: '#c6a468', terracotta: '#b0705a', rose: '#c9a199', turquoise: '#62a09a',
    green: '#839b7b', umber: '#66503f', shadow: '#3a2c25', sand: '#d9c7a4', bone: '#eee6d4',
  },
  'Verdigris Dusk': {
    cream: '#dcd6c2', ochre: '#b98a52', terracotta: '#96564a', rose: '#b98f9a', turquoise: '#4c9a9c',
    green: '#6a9480', umber: '#4b3d3a', shadow: '#2a2426', sand: '#c9bb9d', bone: '#e6e1d0',
  },
  'Salt and Ember': {
    cream: '#f0e4cf', ochre: '#d6a054', terracotta: '#c26243', rose: '#d6a79a', turquoise: '#74aaa0',
    green: '#93a57c', umber: '#6a4a35', shadow: '#3b2a20', sand: '#e3cda6', bone: '#f6eedd',
  },
};

// Material rows of the atlas.
export const ROW = { STONE: 0, ARCH: 1, WOOD: 2, LEAF: 3, FLOOR: 4 };
const ROWS = 5, ATLAS_W = 2048, ROW_PX = 16;     // each row is repeated ROW_PX texels tall so mipmaps do not bleed between materials

/** A stack of beds covering [y0, y0 + span). `repeat` columns wrap around. */
export class StrataColumn {
  constructor({ y0 = 0, span, repeat = false, beds }) {
    this.y0 = y0; this.span = span; this.repeat = repeat;
    this.beds = beds;                         // [{t (thickness), hard 0..1, color key, tone, glow}]
    let y = 0;
    for (const b of beds) { b.a = y; y += b.t; b.b = y; }
    // normalise to the span exactly
    const k = span / y;
    for (const b of beds) { b.a *= k; b.b *= k; b.t *= k; }
    this._i = 0;
  }

  bedAt(h) {
    let u = h - this.y0;
    if (this.repeat) u = ((u % this.span) + this.span) % this.span; else u = clamp(u, 0, this.span - 1e-5);
    const beds = this.beds;
    let i = this._i;
    if (!(u >= beds[i].a && u < beds[i].b)) {
      let lo = 0, hi = beds.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (beds[m].b <= u) lo = m + 1; else hi = m; }
      i = this._i = lo;
    }
    _bed.bed = beds[i]; _bed.t = (u - beds[i].a) / beds[i].t; _bed.index = i;
    return _bed;
  }

  /**
   * Relief at layer coordinate h: -1 (deep recess) .. +1 (proud ledge).
   * Beds thinner than `minT` are too fine for the mesh and are left to the shader.
   */
  relief(h, minT = 0) {
    const { bed, t } = this.bedAt(h);
    if (bed.t < minT) return 0;
    const s = 2 * t - 1, s2 = s * s;
    const plateau = 1 - s2 * s2 * s2;                       // flat face, rounded toward the bedding planes
    return (2 * bed.hard - 1) * plateau - 0.35 * (1 - plateau);
  }
}
const _bed = { bed: null, t: 0, index: 0 };

// ------------------------------------------------------------------ column recipes
function stoneColumn(seed, density, thickness) {
  // Master column for terrain and rock: members of thick resistant sandstone
  // separated by packets of thin soft shale, with rare mineral marker beds.
  const r = makeRng(seed), beds = [];
  let y = 0;
  const span = 96;
  while (y < span) {
    const member = r();
    if (member < 0.34) {             // thick resistant bed
      const t = r.range(0.55, 1.5) * thickness / density;
      beds.push({ t, hard: r.range(0.78, 1), color: r.pick(['cream', 'sand', 'ochre', 'cream', 'bone']), tone: r.range(-0.06, 0.06) });
      y += t;
    } else if (member < 0.80) {      // packet of thin beds
      const n = r.int(3, 8);
      const family = r.pick([['terracotta', 'umber', 'ochre'], ['rose', 'terracotta', 'cream'], ['ochre', 'sand', 'umber'], ['terracotta', 'rose', 'sand']]);
      for (let i = 0; i < n && y < span; i++) {
        const t = r.range(0.07, 0.24) / density;
        beds.push({ t, hard: r.range(0.12, 0.62), color: r.pick(family), tone: r.range(-0.10, 0.08) });
        y += t;
      }
    } else if (member < 0.92) {      // mineral marker: turquoise / green seam between two pale partings
      const c = r.pick(['turquoise', 'green', 'turquoise', 'rose']);
      const t = r.range(0.08, 0.2) / density;
      beds.push({ t: t * 0.5, hard: 0.7, color: 'bone', tone: 0 });
      beds.push({ t, hard: 0.35, color: c, tone: r.range(-0.05, 0.05) });
      beds.push({ t: t * 0.5, hard: 0.7, color: 'bone', tone: 0 });
      y += t * 2;
    } else {                         // dark recessive mudstone
      const t = r.range(0.2, 0.5) / density;
      beds.push({ t, hard: r.range(0.0, 0.2), color: r.pick(['umber', 'shadow', 'umber']), tone: r.range(-0.04, 0.06) });
      y += t;
    }
  }
  return new StrataColumn({ y0: -24, span, beds });
}

function archColumn(seed, density) {
  // Architecture: precise, compressed courses with inlaid marker bands.
  const r = makeRng(seed), beds = [];
  const fam = ['cream', 'bone', 'sand', 'cream', 'bone', 'sand', 'ochre'];
  for (let i = 0; i < 60; i++) {
    const k = i % 12;
    if (k === 5) { beds.push({ t: 0.035 / density, hard: 0.2, color: 'turquoise', tone: 0, glow: 1 }); continue; }
    if (k === 10) { beds.push({ t: 0.05 / density, hard: 0.3, color: r.pick(['terracotta', 'rose']), tone: 0 }); continue; }
    const thick = (k % 3 === 0) ? 0.20 : 0.105;
    beds.push({ t: thick * r.range(0.92, 1.08) / density, hard: k % 2 ? 0.86 : 0.58, color: r.pick(fam), tone: r.range(-0.05, 0.04) });
  }
  return new StrataColumn({ span: beds.reduce((s, b) => s + b.t, 0), repeat: true, beds });
}

function woodColumn(seed, density) {
  const r = makeRng(seed), beds = [];
  for (let i = 0; i < 48; i++) {
    const t = r.range(0.05, 0.22) / density;
    const c = r() < 0.16 ? r.pick(['green', 'turquoise']) : r.pick(['umber', 'terracotta', 'umber', 'ochre', 'shadow', 'terracotta']);
    beds.push({ t, hard: r.range(0.2, 0.95), color: c, tone: r.range(-0.1, 0.08) });
  }
  return new StrataColumn({ span: beds.reduce((s, b) => s + b.t, 0), repeat: true, beds });
}

function leafColumn(seed, density) {
  const r = makeRng(seed), beds = [];
  for (let i = 0; i < 40; i++) {
    const t = r.range(0.035, 0.11) / density;
    const c = r.pick(['green', 'turquoise', 'green', 'turquoise', 'green', 'rose', 'cream', 'green']);
    beds.push({ t, hard: r.range(0.25, 0.95), color: c, tone: r.range(-0.12, 0.10) });
  }
  return new StrataColumn({ span: beds.reduce((s, b) => s + b.t, 0), repeat: true, beds });
}

function floorColumn(seed, density) {
  // Radial/planar banding for floors, pavings and inlays (layer coordinate = distance).
  const r = makeRng(seed), beds = [];
  for (let i = 0; i < 36; i++) {
    const k = i % 9;
    if (k === 4) { beds.push({ t: 0.05, hard: 0.3, color: 'turquoise', tone: 0, glow: 1 }); continue; }
    if (k === 8) { beds.push({ t: 0.07, hard: 0.3, color: 'terracotta', tone: 0 }); continue; }
    beds.push({ t: r.range(0.16, 0.42) / density, hard: 0.7, color: r.pick(['cream', 'sand', 'bone', 'rose', 'sand']), tone: r.range(-0.06, 0.04) });
  }
  return new StrataColumn({ span: beds.reduce((s, b) => s + b.t, 0), repeat: true, beds });
}

/** All columns + the atlas texture. One instance is shared by the whole world. */
export class Strata {
  constructor({ seed = 7, density = 1, thickness = 1, palette = 'First Stratum' } = {}) {
    this.seed = seed; this.density = density; this.thickness = thickness;
    this.columns = [];
    this.columns[ROW.STONE] = stoneColumn(seed, density, thickness);
    this.columns[ROW.ARCH] = archColumn(seed + 1, density);
    this.columns[ROW.WOOD] = woodColumn(seed + 2, density);
    this.columns[ROW.LEAF] = leafColumn(seed + 3, density);
    this.columns[ROW.FLOOR] = floorColumn(seed + 4, density);
    this.data = new Uint8Array(ATLAS_W * ROWS * ROW_PX * 4);
    this.texture = new THREE.DataTexture(this.data, ATLAS_W, ROWS * ROW_PX, THREE.RGBAFormat);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.magFilter = THREE.LinearFilter; this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.texture.wrapS = THREE.RepeatWrapping; this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.texture.generateMipmaps = true;
    // per-row mapping for the shader: coordinate -> u is (h - y0) / span
    this.rowParams = this.columns.map((c) => new THREE.Vector2(c.y0, c.span));
    this.setPalette(palette);
  }

  /** Re-bakes colours only; geometry is untouched. */
  setPalette(name) {
    this.paletteName = name;
    const pal = PALETTES[name] || PALETTES['First Stratum'];
    const col = {}; for (const k in pal) col[k] = new THREE.Color(pal[k]);
    this.colors = col;
    const c = new THREE.Color(), d = this.data;
    for (let row = 0; row < ROWS; row++) {
      const column = this.columns[row];
      for (let x = 0; x < ATLAS_W; x++) {
        const h = column.y0 + ((x + 0.5) / ATLAS_W) * column.span;
        const { bed, t } = column.bedAt(h);
        c.copy(col[bed.color] || col.cream);
        // each bed fines upward: slightly darker and richer at its base
        const grade = (0.90 + 0.16 * t) * (1 + bed.tone);
        c.multiplyScalar(grade);
        const edge = Math.min(t, 1 - t) * bed.t;                 // metres to the nearest bedding plane
        const crease = smoothstep(0.0, 0.018, edge);
        c.convertLinearToSRGB();
        // alpha packs crease (0..0.5 range) and glow flag (upper half)
        const al = Math.round(crease * 120) + (bed.glow ? 128 : 0);
        for (let k = 0; k < ROW_PX; k++) {
          const o = ((row * ROW_PX + k) * ATLAS_W + x) * 4;
          d[o] = clamp(c.r * 255, 0, 255); d[o + 1] = clamp(c.g * 255, 0, 255); d[o + 2] = clamp(c.b * 255, 0, 255); d[o + 3] = al;
        }
      }
    }
    this.texture.needsUpdate = true;
  }

  /** Regional bedding warp shared by all world-space stone, so beds stay continuous between meshes. */
  warp(x, y, z) {
    return (fbm2(x * 0.017 + 3.1, z * 0.017 - 1.7, 3) - 0.5) * 3.4 + 0.022 * x - 0.012 * z + (noise3(x * 0.22, y * 0.22, z * 0.22) - 0.5) * 0.22;
  }
}

const _n = new THREE.Vector3(), _p = new THREE.Vector3();

/**
 * Displaces a geometry by its strata and writes the `aSed` attribute (layer coordinate, cavity, mask).
 *
 * opts:
 *   row        atlas row / column to use
 *   coord      (p, i) => layer coordinate; default = world y + regional warp
 *   amp        ledge relief in metres
 *   erosion    random weathering in metres (soft beds lose more)
 *   erosionFreq
 *   fracture   depth of vertical joints cutting hard beds
 *   minBed     beds thinner than this are not modelled (shader only)
 *   matrix     optional world matrix of the mesh (geometry is in local space)
 *   mask       (p) => 0..1 written to aSed.z (path wear, wetness...)
 *   pin        (p, n) => 0..1 scales displacement (keep walkable tops flat, etc.)
 *   axisFree   displace along the full normal instead of its horizontal part
 *   fullH      keep full horizontal relief even on shallow faces (corbelled domes)
 */
export function stratify(geo, strata, opts = {}) {
  const row = opts.row ?? ROW.STONE, column = strata.columns[row];
  const amp = (opts.amp ?? 0.1) * strata.thickness, eros = opts.erosion ?? 0.04, ef = opts.erosionFreq ?? 1.3;
  const frac = opts.fracture ?? 0, minBed = opts.minBed ?? 0;
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const n = pos.count;
  const sed = new Float32Array(n * 3);
  const m = opts.matrix || null;
  const seedOff = (opts.seed ?? 0) * 13.37;
  for (let i = 0; i < n; i++) {
    _p.fromBufferAttribute(pos, i); _n.fromBufferAttribute(nor, i);
    let wx = _p.x, wy = _p.y, wz = _p.z;
    _w.copy(_p);
    if (m) { _w.applyMatrix4(m); wx = _w.x; wy = _w.y; wz = _w.z; }
    const h = opts.coord ? opts.coord(_p, i, _w) : wy + strata.warp(wx, wy, wz);
    const rel = column.relief(h, minBed);
    const hard = _bed.bed.hard;
    let dx = _n.x, dy = opts.axisFree ? _n.y : 0, dz = _n.z;
    const hl = Math.hypot(dx, dy, dz);
    const steep = (opts.axisFree || opts.fullH) ? 1 : Math.sqrt(clamp01(hl));
    if (hl > 1e-4) { dx /= hl; dy /= hl; dz /= hl; }
    let d = rel * amp;
    if (eros > 0) {
      const e = fbm3(wx * ef + seedOff, wy * ef * 1.7, wz * ef - seedOff, 3) - 0.5;
      d += e * eros * 2 * (1.25 - hard);
    }
    let crack = 0;
    if (frac > 0 && hard > 0.5) {
      // joints: thin vertical clefts whose spacing changes from bed to bed
      const ph = _bed.index * 7.31;
      const a = Math.abs(noise2(wx * 0.9 + ph, wz * 0.9 - ph) - 0.5), b = Math.abs(noise2(wx * 0.55 - ph * 0.5, wz * 0.55 + ph) - 0.5);
      crack = smoothstep(0.035, 0.0, Math.min(a, b));
      d -= crack * frac;
    }
    const pin = opts.pin ? opts.pin(_p, _n) : 1;
    d *= steep * pin;
    pos.setXYZ(i, _p.x + dx * d, _p.y + dy * d, _p.z + dz * d);
    sed[i * 3] = h;
    sed[i * 3 + 1] = clamp01(0.62 + 0.5 * (d / (amp + eros + 1e-4)) - crack * 0.4);
    sed[i * 3 + 2] = opts.mask ? opts.mask(_p, _w) : 0;
  }
  geo.setAttribute('aSed', new THREE.BufferAttribute(sed, 3));
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}
const _w = new THREE.Vector3();

/**
 * Indexed parametric grid. fn(u, v, out) with u,v in [0,1]. `wrapU` welds the seam.
 * skip(u, v) can leave openings (doors, windows, oculus).
 */
export function gridSurface(nu, nv, fn, { wrapU = false, skip = null, flip = false } = {}) {
  const cols = wrapU ? nu : nu + 1, rows = nv + 1;
  const pos = new Float32Array(cols * rows * 3);
  const p = new THREE.Vector3();
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      fn(i / nu, j / nv, p);
      const o = (j * cols + i) * 3; pos[o] = p.x; pos[o + 1] = p.y; pos[o + 2] = p.z;
    }
  }
  const idx = [];
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      if (skip && skip((i + 0.5) / nu, (j + 0.5) / nv)) continue;
      const a = j * cols + i, b = j * cols + ((i + 1) % cols), c = a + cols, d = b + cols;
      if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(cols * rows > 65535 ? new THREE.BufferAttribute(new Uint32Array(idx), 1) : new THREE.BufferAttribute(new Uint16Array(idx), 1));
  g.computeVertexNormals();
  return g;
}

/** Merges geometries that all carry position / normal / aSed (indices are rebased). */
export function mergeSed(geos) {
  let nv = 0, ni = 0;
  for (const g of geos) { nv += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), sed = new Float32Array(nv * 3);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  for (const g of geos) {
    pos.set(g.attributes.position.array, vo * 3); nor.set(g.attributes.normal.array, vo * 3); sed.set(g.attributes.aSed.array, vo * 3);
    const src = g.index.array;
    for (let k = 0; k < src.length; k++) idx[io + k] = src[k] + vo;
    vo += g.attributes.position.count; io += src.length;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('aSed', new THREE.BufferAttribute(sed, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere(); out.computeBoundingBox();
  return out;
}
