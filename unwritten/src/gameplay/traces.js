// Traces of the Makers: what is still physically here of them. The rows (the rims of listening jars,
// broken off at the sand, in numbered rows across the valley with a marker post at one end), the
// ruin of the low kiln where the Hollow is now, and the Makers' writing: stone tablets cut in their
// script, which he can read without knowing how (WORLD.md, "The Makers").
//
// Their script is written the way they wrote land: in beds. Each sign is a short level stroke (a
// bed) with ticks above or below it and sometimes a dot; a line of writing is a stack of beds.

import * as THREE from 'three';
import { glowSprite } from './lightLines.js';

const STORE = 'unwritten.inscriptions';

/** Rows of jar rims. x0..x1 across the valley at z; n rims; marker post at x0 unless `post` says. */
export const ROWS = [
  { id: 'row4', label: 'Row 4', z: -28.6, x0: 19.0, x1: 27.0, n: 9 },
  { id: 'row7', label: 'Row 7', z: -1.2, x0: -8.0, x1: 4.0, n: 12 },
  { id: 'row9', label: 'Row 9', z: -13.4, x0: 3.5, x1: 11.0, n: 8 },
  { id: 'row12', label: 'Row 12', z: -45.2, x0: -4.5, x1: 3.5, n: 8 },
  { id: 'lowland', label: 'Lowland row', z: -51.6, x0: -6.0, x1: -0.5, n: 6 },
  // down Kolu's Way, on the lowest shelf: every rim of this one opened, and the sand round it fused to glass
  { id: 'row18', label: 'Row 18', z: -7.6, x0: 88.6, x1: 101.4, n: 14, dry: true, broken: 1 },
];

/**
 * The Makers' writing. kind: 'tablet' (a standing cut slab) or 'scratch' (a low stone with a child's
 * marks). at: [x, z]; yaw: the way its face looks.
 */
export const INSCRIPTIONS = [
  { id: 'door', kind: 'tablet', at: [-2.7, 48.2], yaw: Math.PI * 0.85, title: 'Over the chamber',
    text: 'To whatever wakes here. The valley is yours to finish. Listen before you write. Whatever answers you is not broken.', sign: 'Chert' },
  { id: 'ledger', kind: 'tablet', at: [21.6, -26.4], yaw: -1.75, title: 'The ledger stone',
    text: 'Row 4, settled. Row 7, settled. Row 9, still sounding: build nothing there yet. Row 12, blank. Row 15, blank. Lowland rows: settled, settled, settled, settl' },
  { id: 'mica', kind: 'scratch', at: [2.0, -5.0], yaw: Math.PI * 0.9, title: 'Scratched low on a stone',
    text: 'A wavy line for the water, a little figure beside it, and a name, cut by a small hand: MICA. Under it, smaller, in a steadier one: Tufa was here too.' },
  { id: 'kiln', kind: 'tablet', at: [-22.4, 2.4], yaw: 0.9, title: 'At the low kiln',
    text: 'Low kiln, this season. Fired: 1,140. Cracked in the cooling: 63, ground back to clay and fired again. Set out in rows: 1,140.', sign: 'Kaolin' },
  { id: 'boundary', kind: 'tablet', at: [-3.6, -41.6], yaw: Math.PI, title: 'The last line',
    text: 'The writing ends at this line. Past it nothing has been laid down: no beds, no ground that will hold a name. Set no more jars out there. They only hear the quiet.' },
  { id: 'roll', kind: 'tablet', at: [-3.4, -49.4], yaw: Math.PI * 0.92, title: 'The roll of the First Stratum',
    text: 'We wrote the First Stratum. Chert. Loess. Ashlar. Kaolin. Marl. Scree. Shale. Tufa. And Mica, who was born in it. Read us, when you need to know how it was done.' },
  { id: 'gate', kind: 'tablet', at: [41.6, 2.1], yaw: -1.2, title: 'At the Low Gate',
    text: 'Here the river leaves the First Stratum, and here the road goes with it. Whoever goes down: carry nothing loud.', sign: 'Ashlar' },
  { id: 'stair', kind: 'tablet', at: [117.4, 1.6], yaw: -1.45, title: 'At the head of the stair',
    text: 'The stair to the low country, and the rows below. Whoever comes down: listen before you open anything.', sign: 'Chert' },
];

/** Where the low kiln stood (now a broken ring of fired brick behind Kaolin's echo). */
export const KILN = { x: -21.3, z: 0.9, r: 1.3 };

// ---------------------------------------------------------------- the script
function scriptTexture(seed, lines = 7, w = 512, h = 640, stone = '#cdb894') {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  let s = seed * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  // stone face: banded, like everything here
  g.fillStyle = stone; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6 + r() * 18) { g.fillStyle = `rgba(${90 + r() * 60},${70 + r() * 40},${50 + r() * 30},${0.05 + r() * 0.09})`; g.fillRect(0, y, w, 3 + r() * 10); }
  // a cut border
  const cut = (f) => { g.strokeStyle = 'rgba(40,26,14,0.75)'; g.lineWidth = 5; f(); g.stroke(); g.save(); g.translate(1.5, 2.5); g.strokeStyle = 'rgba(255,240,210,0.35)'; g.lineWidth = 2; f(); g.stroke(); g.restore(); };
  cut(() => { g.beginPath(); g.rect(26, 26, w - 52, h - 52); });
  const top = 70, step = (h - 130) / lines;
  for (let L = 0; L < lines; L++) {
    let x = 52 + r() * 10; const y = top + L * step + step * 0.5;
    while (x < w - 90) {
      const bw = 28 + r() * 44;
      cut(() => {
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + bw, y);                                       // the bed
        const ticks = 1 + Math.floor(r() * 3);
        for (let t = 0; t < ticks; t++) { const tx = x + 6 + r() * (bw - 12), up = r() < 0.5 ? -1 : 1; g.moveTo(tx, y); g.lineTo(tx + (r() - 0.5) * 6, y + up * (9 + r() * 12)); }
      });
      if (r() < 0.3) { g.fillStyle = 'rgba(40,26,14,0.7)'; g.beginPath(); g.arc(x + bw * r(), y - 18, 3.2, 0, 7); g.fill(); }
      x += bw + 14 + r() * 16;
      if (r() < 0.12) x += 26;                                                                    // a word break
    }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

function scratchTexture(w = 512, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#b79a77'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 9) { g.fillStyle = `rgba(80,55,35,${0.04 + 0.05 * Math.sin(y)})`; g.fillRect(0, y, w, 4); }
  g.lineCap = 'round';
  const sc = (f, wd = 4) => { g.strokeStyle = 'rgba(55,35,20,0.8)'; g.lineWidth = wd; g.beginPath(); f(); g.stroke(); };
  sc(() => { g.moveTo(30, 170); for (let x = 30; x < 300; x += 6) g.lineTo(x, 170 + Math.sin(x * 0.08) * 12); }, 5);        // the water
  sc(() => { g.arc(350, 80, 14, 0, 7); g.moveTo(350, 94); g.lineTo(350, 140); g.moveTo(330, 112); g.lineTo(370, 108); g.moveTo(350, 140); g.lineTo(336, 168); g.moveTo(350, 140); g.lineTo(364, 168); }, 5);
  // M I C A in a child's hand: just strokes
  sc(() => { const x = 50, y = 60; g.moveTo(x, y + 50); g.lineTo(x + 8, y); g.lineTo(x + 22, y + 34); g.lineTo(x + 36, y + 2); g.lineTo(x + 42, y + 52);
    g.moveTo(x + 64, y + 2); g.lineTo(x + 62, y + 52); g.moveTo(x + 112, y + 8); g.quadraticCurveTo(x + 76, y - 4, x + 82, y + 30); g.quadraticCurveTo(x + 86, y + 58, x + 114, y + 46);
    g.moveTo(x + 128, y + 54); g.lineTo(x + 146, y); g.lineTo(x + 166, y + 52); g.moveTo(x + 136, y + 32); g.lineTo(x + 158, y + 30); }, 6);
  sc(() => { g.moveTo(400, 210); g.lineTo(470, 210); g.moveTo(412, 210); g.lineTo(410, 198); g.moveTo(440, 210); g.lineTo(444, 222); g.moveTo(458, 210); g.lineTo(456, 200); }, 3); // Tufa, in the script
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------- pieces
/** The beds down the sides and back of a split stone: [from, to] up it, and the colour of each. One picture for them all. */
const BEDS = (() => {
  const cols = ['#c9ad80', '#b98d58', '#d8c29a', '#a4603c', '#cbb083', '#8f6a45', '#d3ba90', '#b7884f', '#c5a67a', '#5f8f86', '#cdb286', '#a8683f', '#d6bf98'];
  const out = []; let y = 0, k = 0;
  while (y < 1) { const h = cols[k % cols.length] === '#5f8f86' ? 0.022 : 0.035 + 0.075 * Math.abs(Math.sin(k * 5.3 + 1.1)); out.push({ y0: y, y1: Math.min(1, y + h), c: cols[k % cols.length], out: Math.sin(k * 7.7 + 0.6) }); y += h; k++; }
  return out;
})();
const bedAt = (v) => BEDS.find((b) => v < b.y1) || BEDS[BEDS.length - 1];
let bedTex = null;
function bedTexture() {
  if (bedTex) return bedTex;
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d');
  for (const b of BEDS) {
    const y = (1 - b.y1) * 512, h = (b.y1 - b.y0) * 512; g.fillStyle = b.c; g.fillRect(0, y, 128, h + 1);
    for (let k = 0; k < h; k += 3) { g.fillStyle = `rgba(60,36,18,${(0.03 + 0.07 * Math.abs(Math.sin(k * 3.1 + y))).toFixed(3)})`; g.fillRect(0, y + k, 128, 1); }
    g.fillStyle = 'rgba(45,26,14,0.4)'; g.fillRect(0, y + h - 2, 128, 2);                          // the shadow under each bed's edge
  }
  for (let k = 0; k < 260; k++) { const a = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, b = Math.abs(Math.sin(k * 78.233) * 12543.123) % 1; g.fillStyle = k % 3 ? 'rgba(50,30,16,0.13)' : 'rgba(255,240,210,0.16)'; g.fillRect(a * 128, b * 512, 2 + 7 * b, 1 + a); }
  bedTex = new THREE.CanvasTexture(c); bedTex.colorSpace = THREE.SRGBColorSpace; bedTex.anisotropy = 4;
  return bedTex;
}

/** A stone split out of the beds and stood up: rough back and sides whose beds stand out or are worn in, chipped
 *  corners; with `dressed`, its front (+z) is cut flat to be written on. W, H, D: across, up, through. */
function slab(W, H, D, seed, dressed = true) {
  const geo = new THREE.BoxGeometry(W, H, D, 6, Math.round(H * 26), 2), P = geo.attributes.position;
  const n = (a, b) => Math.sin(a * 5.1 + seed * 2.3) * Math.cos(b * 4.3 - seed) * 0.6 + Math.sin(a * 11.7 - b * 9.1 + seed * 4.1) * 0.4;
  for (let k = 0; k < P.count; k++) {
    const x0 = P.getX(k), y0 = P.getY(k), z0 = P.getZ(k), v = y0 / H + 0.5, ex = (2 * x0) / W, ez = (2 * z0) / D, b = bedAt(v), front = dressed && ez > 0.99;
    const jut = 0.014 * b.out + 0.012 * n(v * 6 + ex, ez * 2);                                      // this bed, out or worn in
    let x = x0 * (1 - 0.1 * v) + (Math.abs(ex) > 0.99 ? Math.sign(ex) * jut * (front ? 0.45 : 1) : 0);
    let z = z0 + (front ? 0 : (ez < -0.99 ? -1 : ez > 0.99 ? 1 : 0) * (jut * 1.3 + 0.02 * n(ex * 1.7, v * 5)));
    const top = Math.max(0, v - 0.86) / 0.14, side = Math.max(0, Math.abs(ex) - 0.45) / 0.55, chip = seed % 2 ? ex > 0 : ex < 0;
    const y = y0 + H / 2 - top * (0.03 + 0.03 * n(ex * 2.2, ez) + (chip ? 0.13 : 0.05) * side * side + (front ? 0 : 0.02 * (1 - ez)));
    if (Math.abs(ex) > 0.99 && Math.abs(ez) > 0.99 && !front) { x *= 0.965; z *= 0.93; }            // its corners are gone
    P.setXYZ(k, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function tablet(def, i) {
  const H = 1.32, geo = slab(0.86, H, 0.2, 3 + i);
  const side = new THREE.MeshStandardMaterial({ map: bedTexture(), roughness: 0.95 });
  const face = new THREE.MeshStandardMaterial({ map: scriptTexture(11 + i * 7, def.id === 'roll' ? 9 : 7), roughness: 0.9 });
  const m = new THREE.Mesh(geo, [side, side, side, side, face, side]);
  m.castShadow = true; m.receiveShadow = true;
  m.rotation.z = (i % 2 ? 1 : -1) * 0.035;                                                       // not quite plumb any more
  return { mesh: m, h: H };
}

function scratchStone() {
  const geo = new THREE.SphereGeometry(0.5, 14, 8);
  const P = geo.attributes.position;
  for (let k = 0; k < P.count; k++) { P.setY(k, Math.max(-0.1, P.getY(k)) * 0.7); P.setX(k, P.getX(k) * 1.25); }
  geo.computeVertexNormals();
  const tex = scratchTexture();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
  m.castShadow = true; m.receiveShadow = true;
  // the marks face the stream (+z of the stone's own frame), so the texture's centre goes there
  tex.offset.set(0.25, 0); tex.wrapS = THREE.RepeatWrapping;
  return { mesh: m, h: 0.35 };
}

/** A jar rim: a glazed ring, the jar broken off at the sand. Broken ones are an open arc. */
function rimGeometry(broken) { const g = new THREE.TorusGeometry(0.18, 0.03, 6, 18, broken ? Math.PI * 1.35 : Math.PI * 2); g.rotateX(Math.PI / 2); return g; }

// ---------------------------------------------------------------- the whole
export class Traces {
  constructor(world, scene) {
    this.scene = scene; this.group = new THREE.Group(); this.group.name = 'traces';
    const W = world.collision, ground = (x, z) => W.groundHeight(x, z, W.terrain(x, z) + 2.2);
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(STORE) || '[]'); } catch (e) { /* */ }
    this.read = new Set(saved);

    // the rows
    const glaze = new THREE.MeshStandardMaterial({ color: '#86aaa2', roughness: 0.55 });
    const slots = [[], []];
    let seed = 7; const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    this.rowPosts = [];
    for (const R of ROWS) {
      for (let i = 0; i < R.n; i++) {
        const x = R.x0 + (R.x1 - R.x0) * (i / Math.max(1, R.n - 1)) + (r() - 0.5) * 0.12, z = R.z + (r() - 0.5) * 0.14;
        const t = W.terrain(x, z), y = ground(x, z);
        if (Math.abs(y - t) > 0.12 || (t < 0.9 && !R.dry)) continue;                               // on a rock, or in the water: that one is gone
        const broken = r() < (R.broken ?? 0.45), s = 0.85 + r() * 0.35;
        slots[broken ? 1 : 0].push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + 0.004 + r() * 0.02, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.16, r() * 6.28, (r() - 0.5) * 0.16)), new THREE.Vector3(s, s, s)));
      }
      // the marker post: a short squared stone with its row cut into it
      const px = R.x0 - 0.9, pz = R.z, py = ground(px, pz);
      if (Math.abs(py - W.terrain(px, pz)) < 0.15) {
        const post = new THREE.Mesh(slab(0.2, 0.62, 0.2, 5 + this.rowPosts.length, false), new THREE.MeshStandardMaterial({ map: bedTexture(), roughness: 0.95 }));
        post.position.set(px, py - 0.04, pz); post.rotation.set(0.05, 0.3, -0.06); post.castShadow = true;
        this.group.add(post); this.rowPosts.push(post);
        W.addCylinder({ x: px, z: pz, r: 0.16, y1: py + 0.55, walkable: false, climbable: false, tag: 'trace' });
      }
    }
    [false, true].forEach((broken, k) => {
      if (!slots[k].length) return;
      const im = new THREE.InstancedMesh(rimGeometry(broken), glaze, slots[k].length);
      slots[k].forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = true; im.receiveShadow = true; this.group.add(im);
    });
    this.rims = slots[0].length + slots[1].length;

    // the low kiln: a broken ring of fired brick, tallest at the back, the mouth facing the Hollow
    const brick = new THREE.MeshStandardMaterial({ color: '#a8603f', roughness: 0.9 });
    const bricks = [], ky = ground(KILN.x, KILN.z);
    const mouth = Math.atan2(-12.7 - KILN.x, 9.3 - KILN.z);                                        // toward the Hollow's centre
    for (let a = 0; a < 26; a++) {
      const th = (a / 26) * Math.PI * 2, rel = Math.atan2(Math.sin(th - mouth), Math.cos(th - mouth));
      if (Math.abs(rel) < 0.42) continue;                                                         // the firing mouth
      const courses = Math.max(1, Math.round(2 + 5 * Math.pow(Math.abs(rel) / Math.PI, 1.6) * (0.7 + r() * 0.5)));
      for (let c = 0; c < courses; c++) {
        const rr = KILN.r - c * 0.035, x = KILN.x + Math.sin(th) * rr, z = KILN.z + Math.cos(th) * rr;
        bricks.push(new THREE.Matrix4().compose(new THREE.Vector3(x, ky + 0.06 + c * 0.13, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.08, th + (r() - 0.5) * 0.1, (r() - 0.5) * 0.08)), new THREE.Vector3(1, 1, 1)));
      }
    }
    // fallen bricks around the outside
    for (let k = 0; k < 14; k++) {
      const th = r() * 6.28, rr = KILN.r + 0.3 + r() * 0.9, x = KILN.x + Math.sin(th) * rr, z = KILN.z + Math.cos(th) * rr;
      bricks.push(new THREE.Matrix4().compose(new THREE.Vector3(x, ground(x, z) + 0.05, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 0.6, r() * 6.28, r() * 0.6)), new THREE.Vector3(1, 1, 1)));
    }
    const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.12, 0.17), brick, bricks.length);
    bricks.forEach((m, i) => bm.setMatrixAt(i, m)); bm.castShadow = true; bm.receiveShadow = true; this.group.add(bm);
    const ash = new THREE.Mesh(new THREE.CircleGeometry(KILN.r - 0.12, 24).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#3d3129', roughness: 1 }));
    ash.position.set(KILN.x, ky + 0.015, KILN.z); ash.receiveShadow = true; this.group.add(ash);
    W.addCylinder({ x: KILN.x, z: KILN.z, r: KILN.r + 0.08, y1: ky + 0.9, walkable: false, climbable: false, tag: 'trace' });

    // the writing
    this.stones = INSCRIPTIONS.map((def, i) => {
      const [x, z] = def.at, y = ground(x, z);
      const { mesh, h } = def.kind === 'scratch' ? scratchStone() : tablet(def, i);
      mesh.position.set(x, y - 0.06, z); mesh.rotation.y = def.yaw;
      this.group.add(mesh);
      W.addCylinder({ x, z, r: def.kind === 'scratch' ? 0.5 : 0.42, y1: y + h - 0.1, walkable: def.kind === 'scratch', climbable: false, tag: 'trace' });
      const fx = Math.sin(def.yaw), fz = Math.cos(def.yaw);
      const focus = new THREE.Vector3(x + fx * 0.3, y + (def.kind === 'scratch' ? 0.25 : 0.95), z + fz * 0.3);
      const glow = glowSprite('#fff4d8', '#f2c56b'); glow.scale.setScalar(0.55); glow.position.copy(focus); this.group.add(glow);
      return { def, mesh, focus, glow, stand: new THREE.Vector3(x + fx * 1.2, y, z + fz * 1.2), t: Math.random() * 5 };
    });
    scene.add(this.group);
    this.onRead = null;
  }

  register(interactions, game) {
    for (const s of this.stones) {
      s.item = interactions.add({ id: 'inscription-' + s.def.id, position: s.focus, radius: 1.9, prompt: s.def.kind === 'scratch' ? 'Look at the marks' : 'Read the Makers\' writing',
        onInteract: () => game.controller.startInteract(s.focus, 1.1, () => {
          const first = !this.read.has(s.def.id);
          this.read.add(s.def.id); this.save();
          if (this.onRead) this.onRead(s.def, first, this.read.size);
        }) });
    }
  }

  save() { try { localStorage.setItem(STORE, JSON.stringify([...this.read])); } catch (e) { /* */ } }
  update(dt, player) {
    for (const s of this.stones) {
      s.t += dt;
      const d = Math.hypot(player.x - s.focus.x, player.z - s.focus.z), unread = !this.read.has(s.def.id);
      // a faint warmth in the cuts when he is near and has not read it yet
      s.glow.material.uniforms.uA.value = unread ? Math.max(0, Math.min(1, (9 - d) / 6)) * (0.18 + 0.1 * Math.sin(s.t * 1.4)) : 0;
      s.glow.visible = unread && d < 9.5;
    }
  }
  dispose() { this.scene.remove(this.group); this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); }); bedTex = null; }
}
