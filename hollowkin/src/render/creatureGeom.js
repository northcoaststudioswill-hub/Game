// Sculpted procedural geometry for Hollowkin anatomy. No primitive capsules: every part is a
// profiled, displaced surface with vertex-colour patterning derived from the genome.
import * as THREE from 'three';
import { Noise3 } from '../core/noise.js';

const N = new Noise3(77);

// Chitin limb segment along +X: tapered, with a joint knob, a mid bulge and a slight curve.
export function segmentGeometry(len, r0, r1, { bulge = 0.18, knob = 0.25, curve = 0.06, radial = 9, steps = 12, spur = 0 } = {}) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let r = r0 + (r1 - r0) * t;
    r *= 1 + bulge * Math.sin(Math.PI * Math.pow(t, 0.8));
    r *= 1 + knob * Math.exp(-Math.pow(t / 0.09, 2));
    if (t > 0.97) r *= 0.6;
    pts.push(new THREE.Vector2(Math.max(0.002, r), t * len));
  }
  const g = new THREE.LatheGeometry(pts, radial);
  // lathe is along +Y; bend, then rotate to +X
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), t = y / len;
    p.setZ(i, p.getZ(i) + Math.sin(t * Math.PI) * curve * len);
    // joints darker, mid-segment lighter, a faint ring band near the distal end
    const shade = 0.62 + 0.38 * Math.sin(Math.PI * t) - 0.18 * Math.exp(-Math.pow((t - 0.85) / 0.05, 2));
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = shade;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.rotateZ(-Math.PI / 2);
  if (spur > 0) {
    const s = new THREE.ConeGeometry(r0 * 0.35, spur, 5);
    s.rotateZ(-Math.PI * 0.62); s.translate(len * 0.55, r0 * 1.1, 0);
    const sc = new Float32Array(s.attributes.position.count * 3).fill(0.5);
    s.setAttribute('color', new THREE.BufferAttribute(sc, 3));
    return mergeSimple([g.toNonIndexed(), s.toNonIndexed()]);
  }
  g.computeVertexNormals();
  return g;
}

function mergeSimple(geos) {
  let n = 0; for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeVertexNormals();
  return out;
}

// Pattern function in body space → [0..1] darkness
function pattern(g, x, y, z) {
  const s = g.patternScale;
  switch (g.pattern) {
    case 0: return 0.5 + 0.5 * Math.sin(z * 22 * s + N.noise(x * 3, y * 3, z * 3) * 2); // transverse bands
    case 1: return N.noise(x * 9 * s, y * 9 * s, z * 9 * s) > 0.35 ? 1 : 0;           // spots
    case 2: return Math.abs(x) < 0.05 * s ? 1 : 0.2 + 0.2 * N.noise(x * 5, y * 5, z * 5); // dorsal stripe
    default: return 0.5 + 0.5 * N.noise(x * 4 * s, y * 4 * s + z * 2, z * 4 * s);   // marbled
  }
}

// Thorax: teardrop with a dorsal ridge and ventral keel, patterned.
export function thoraxGeometry(g) {
  const geo = new THREE.SphereGeometry(1, 30, 22);
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  const L = 0.5, W = 0.28 * g.girth, H = 0.22 * g.girth;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const taper = 1 - 0.35 * Math.max(0, z) - 0.15 * Math.max(0, -z);
    let px = x * W * taper, py = y * H * taper, pz = z * L;
    if (y > 0) py += Math.exp(-Math.pow(x / 0.25, 2)) * 0.05 * y; // dorsal ridge
    if (y < -0.4) py *= 0.85;                                      // flatter belly
    py += 0.02 * N.noise(x * 4, y * 4, z * 4);
    p.setXYZ(i, px, py, pz);
    const top = Math.max(0, y);
    const pat = pattern(g, px, py, pz);
    const v = (0.35 + 0.65 * top) * (1 - pat * 0.38);
    col[i * 3] = v; col[i * 3 + 1] = v; col[i * 3 + 2] = v;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

// Dorsal shell plate: a shallow curved cap with a keel ridge and an upturned trailing lip.
export function plateGeometry(g, w, l, h) {
  const geo = new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.4);
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let px = x * w, py = (y - 0.8) * h * 3, pz = z * l;
    py += Math.exp(-Math.pow(x / 0.18, 2)) * 0.03;    // central keel
    if (z < -0.5) py += (-z - 0.5) * 0.06;             // trailing lip lifts
    p.setXYZ(i, px, py, pz);
    const edge = 1 - Math.hypot(x, z);
    const pat = pattern(g, px, py, pz + 0.3);
    const v = (0.55 + edge * 0.45) * (1 - pat * 0.45);
    col[i * 3] = v; col[i * 3 + 1] = v; col[i * 3 + 2] = v;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

// Faceless prosoma: a blunt, slightly flattened wedge with a brow shield.
export function headGeometry(g) {
  const geo = new THREE.SphereGeometry(1, 24, 16);
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  const shield = g.morph === 'delver' ? 1.35 : 1;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let px = x * 0.2 * (1 + 0.15 * Math.max(0, y)), py = y * 0.15, pz = z * 0.22;
    if (z > 0.2 && y > -0.2) { pz += 0.04 * shield * y; py += 0.03 * shield * (z - 0.2); } // brow shield
    p.setXYZ(i, px, py, pz);
    const v = 0.4 + 0.6 * Math.max(0, y);
    col[i * 3] = v; col[i * 3 + 1] = v; col[i * 3 + 2] = v;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

// Communication veil: a ribbed fan membrane that flares open.
export function veilGeometry(radius = 0.32, ribs = 7) {
  const segA = 20, segR = 6;
  const pos = [], idx = [], uv = [];
  for (let r = 0; r <= segR; r++) for (let a = 0; a <= segA; a++) {
    const tA = a / segA, tR = r / segR;
    const ang = (tA - 0.5) * Math.PI * 1.15;
    const rr = radius * tR;
    const scallop = 1 - 0.18 * Math.pow(Math.abs(Math.sin(tA * Math.PI * (ribs - 1))), 0.5) * tR;
    const x = Math.sin(ang) * rr * scallop, y = Math.cos(ang) * rr * scallop, z = -tR * tR * 0.12;
    pos.push(x, y, z); uv.push(tA, tR);
  }
  for (let r = 0; r < segR; r++) for (let a = 0; a < segA; a++) {
    const i0 = r * (segA + 1) + a, i1 = i0 + 1, i2 = i0 + segA + 1, i3 = i2 + 1;
    idx.push(i0, i2, i1, i1, i2, i3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

// Raptorial spade-claw for the rasp limbs.
export function raspGeometry(size) {
  const g = new THREE.ConeGeometry(0.06 * size, 0.2 * size, 6, 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * 1.6); p.setZ(i, p.getZ(i) * 0.45); }
  g.rotateZ(-Math.PI / 2); g.translate(0.09 * size, 0, 0);
  const c = new Float32Array(p.count * 3).fill(0.35); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}

export function blobGeometry(r = 0.1, detail = 1, seed = 1) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.28 * N.noise(x * 18 + seed, y * 18, z * 18);
    p.setXYZ(i, x * k, y * k * 0.8, z * k);
  }
  g.computeVertexNormals();
  return g;
}

// Membrane material: translucent with a fresnel rim, shared by sacs, veils and structures.
export function membraneMaterial(color, emissive, opacity = 0.5) {
  const m = new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.6, transparent: true, opacity, roughness: 0.25, metalness: 0, depthWrite: false, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
      float fres = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.2);
      outgoingLight += emissive * fres * 1.6;
      diffuseColor.a = clamp(diffuseColor.a + fres * 0.45, 0.0, 1.0);
      #include <opaque_fragment>`);
  };
  return m;
}
