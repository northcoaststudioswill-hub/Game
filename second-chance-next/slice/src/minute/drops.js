/* MINUTE: the rain, stopped. Three kinds of drop, all plain little solids so they need no shader of their own:
   the dark ones that hang everywhere near you; the lit ones that draw the shape of a witness's light; and crowns, where one had just landed.
   They are in the same place every time, because it is the same minute. What you walk through is gone, so you leave a corridor behind you.
   When the minute lets go, all of it falls at once. */
import * as THREE from 'three';
import { under, nearer } from './light.js';
const CELL = 2, SPAN = 9, HIGH = 4.6, GONE = new THREE.Matrix4().makeScale(0, 0, 0);
/* one drop: a thin bright thing with a belly, longer than it is wide */
function dropShape(sides, len, r) { const P = [0, len * 0.62, 0], I = []; const ring = (y, q) => { for (let i = 0; i < sides; i++) { const a = i / sides * Math.PI * 2; P.push(Math.cos(a) * q, y, Math.sin(a) * q); } }; ring(-len * 0.12, r); if (sides > 4) ring(-len * 0.3, r * 0.72); P.push(0, -len * 0.38, 0); const last = P.length / 3 - 1, rows = sides > 4 ? 2 : 1; for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; I.push(0, 1 + j, 1 + i); if (rows > 1) I.push(1 + i, 1 + j, 1 + sides + i, 1 + j, 1 + sides + j, 1 + sides + i); const b = 1 + (rows - 1) * sides; I.push(b + i, b + j, last); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
/* a crown: beads thrown up in a ring, and the last one in the middle, still going up */
function crownShape() { const P = [], I = []; const bead = (x, y, z, r) => { const o = P.length / 3; P.push(x, y + r * 1.5, z, x + r, y, z, x, y, z + r, x - r, y, z, x, y, z - r, x, y - r, z); I.push(o, o + 2, o + 1, o, o + 3, o + 2, o, o + 4, o + 3, o, o + 1, o + 4, o + 5, o + 1, o + 2, o + 5, o + 2, o + 3, o + 5, o + 3, o + 4, o + 5, o + 4, o + 1); }; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, r = 0.05 + (i % 2) * 0.012; bead(Math.cos(a) * r, 0.024 + (i % 3) * 0.012, Math.sin(a) * r, 0.0046); } bead(0, 0.07, 0, 0.0058); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
/* render's own material for a hanging drop, if this build has it */
const bead = (render, kind) => { try { return render.mat({ kind }); } catch (e) { return render.mat({ kind: 'flat', tone: 1 }); } };
export function makeDrops(game, group) {
  const { render, layers } = game, cfg = game.quality.cfg, cover = game.world.map.cover || [], root = new THREE.Group(), m4 = new THREE.Matrix4(), col = new THREE.Color(), lights = new Map(), list = [], white = bead(render, 'bead'), ring = bead(render, 'crown'), glow = white.isMeshBasicMaterial ? 1.4 : 4; root.name = 'minute.rain'; group.add(root);
  const make = (geo, n, mat = white) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, n)); m.frustumCulled = false; m.count = n; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 3), 3); m.castShadow = m.receiveShadow = false; root.add(m); return m; };
  const paint = (m, i, b) => { m.instanceColor.array[i * 3] = m.instanceColor.array[i * 3 + 1] = b; m.instanceColor.array[i * 3 + 2] = b * 1.05; };

  /* ---- the dark ones: a square of cells that walks with you; each cell always holds the same drops */
  const per = Math.max(8, Math.round(cfg.drops / (SPAN * SPAN) * 0.9)), dark = make(dropShape(cfg.drops > 1500 ? 6 : 4, 0.05, 0.0038), per * SPAN * SPAN), at = new Float32Array(per * SPAN * SPAN * 3), slotX = new Int32Array(SPAN * SPAN).fill(9999), slotZ = new Int32Array(SPAN * SPAN).fill(9999), worn = new Map(); let cx = 1e9, cz = 1e9;
  const h = (x, z, i) => { let t = Math.imul(x * 374761393 + z * 668265263 ^ i * 1274126177, 1103515245) >>> 0; t = Math.imul(t ^ t >>> 15, 2246822519) >>> 0; return ((t ^ t >>> 13) >>> 0) / 4294967296; }, box = { x: 0, y: 0, z: 0, r: 0.02, h: 0.05 };
  function fill(gx, gz) {
    const s = ((gx % SPAN) + SPAN) % SPAN + (((gz % SPAN) + SPAN) % SPAN) * SPAN; if (slotX[s] === gx && slotZ[s] === gz) return; slotX[s] = gx; slotZ[s] = gz; const gone = worn.get(gx * 4096 + gz), o = s * per;
    for (let i = 0; i < per; i++) { const k = o + i, x = (gx + h(gx, gz, i * 4)) * CELL, z = (gz + h(gx, gz, i * 4 + 1)) * CELL, y = 0.06 + h(gx, gz, i * 4 + 2) * HIGH, w = h(gx, gz, i * 4 + 3); at[k * 3] = x; at[k * 3 + 1] = y; at[k * 3 + 2] = z; box.x = x; box.y = y; box.z = z; if ((gone && gone[i]) || under(cover, x, y, z) || game.world.solids.push(box, 0)) { dark.setMatrixAt(k, GONE); at[k * 3 + 1] = -9; continue; } const q = 0.7 + w * 0.8; m4.makeScale(q, q, q).setPosition(x, y, z); dark.setMatrixAt(k, m4); paint(dark, k, 0.03 + 0.1 * w * w); }
  }
  /* ---- the lit ones. near and splash are counted out from his eyes, so the light can run out along them and be drawn back */
  function add(id, rain) {
    const g = { d: rain.drops, s: rain.splash, far: rain.reach, front: -1, cells: new Map(), low: new Map(), a: null, b: null }; g.a = make(dropShape(cfg.drops > 1500 ? 5 : 4, 0.058, 0.0054), g.d.n); g.b = make(crownShape(), g.s.n, ring); for (const [L, m, k] of [[g.d, g.a, 0.85], [g.s, g.b, 0.9]]) for (let i = 0; i < L.n; i++) { const b = L.at[i * 4 + 3], q = k + b * 0.36; m4.makeScale(q, q, q).setPosition(L.at[i * 4], L.at[i * 4 + 1], L.at[i * 4 + 2]); m.setMatrixAt(i, m4); paint(m, i, m === g.a ? b * glow : b * glow * 0.45); }
    for (let i = 0; i < g.d.n; i++) { const k = Math.floor(g.d.at[i * 4]) * 4096 + Math.floor(g.d.at[i * 4 + 2]); if (!g.cells.has(k)) g.cells.set(k, []); g.cells.get(k).push(i); } for (let i = 0; i < g.s.n; i++) { const k = Math.floor(g.s.at[i * 4]) * 4096 + Math.floor(g.s.at[i * 4 + 2]); if (!g.low.has(k)) g.low.set(k, []); g.low.get(k).push(i); } g.a.count = g.b.count = 0; lights.set(id, g); list.push(g);
  }
  function rub(L, cells, m, x, z, lo, hi, r) {
    let n = 0; const a0 = Math.floor(x - r), a1 = Math.floor(x + r), b0 = Math.floor(z - r), b1 = Math.floor(z + r); for (let gx = a0; gx <= a1; gx++) for (let gz = b0; gz <= b1; gz++) { const c = cells.get(gx * 4096 + gz); if (!c) continue; for (let q = 0; q < c.length; q++) { const k = c[q], o = k * 4, y = L.at[o + 1]; if (y < lo || y > hi) continue; const dx = L.at[o] - x, dz = L.at[o + 2] - z; if (dx * dx + dz * dz > r * r) continue; L.at[o + 1] = -9; m.setMatrixAt(k, GONE); m.instanceMatrix.needsUpdate = true; if (k < m.count) n++; } } return n;
  }
  return {
    root, add, lights,
    remove(id) { const g = lights.get(id); if (!g) return; for (const m of [g.a, g.b]) { m.geometry.dispose(); m.dispose(); m.removeFromParent(); } lights.delete(id); list.splice(list.indexOf(g), 1); },
    /* the light has got this far from his eyes, in metres */
    front(id, d) { const g = lights.get(id); if (!g || Math.abs(g.front - d) < 0.004) return; g.front = d; g.a.count = nearer(g.d.far, g.d.n, d); g.b.count = nearer(g.s.far, g.s.n, d); },
    around(x, z, now) { const a = Math.floor(x / CELL), b = Math.floor(z / CELL); if (a === cx && b === cz && !now) return; cx = a; cz = b; const r = SPAN >> 1; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) fill(a + i, b + j); dark.instanceMatrix.needsUpdate = dark.instanceColor.needsUpdate = true; },
    /* he walks through it, and the lens after him: everything within r of the upright line from lo to hi is gone. Gives how many were taken */
    wear(x, z, lo, hi, r) {
      let n = 0; const r2 = r * r, x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), z0 = Math.floor((z - r) / CELL), z1 = Math.floor((z + r) / CELL);
      for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) { const s = ((gx % SPAN) + SPAN) % SPAN + (((gz % SPAN) + SPAN) % SPAN) * SPAN; if (slotX[s] !== gx || slotZ[s] !== gz) continue; const o = s * per; for (let q = 0; q < per; q++) { const k = (o + q) * 3; if (at[k + 1] < lo || at[k + 1] > hi) continue; const dx = at[k] - x, dz = at[k + 2] - z; if (dx * dx + dz * dz > r2) continue; at[k + 1] = -9; dark.setMatrixAt(o + q, GONE); dark.instanceMatrix.needsUpdate = true; const w = gx * 4096 + gz; if (!worn.has(w)) worn.set(w, new Uint8Array(per)); worn.get(w)[q] = 1; n++; } }
      for (let i = 0; i < list.length; i++) { const g = list[i]; n += rub(g.d, g.cells, g.a, x, z, lo, hi, r); rub(g.s, g.low, g.b, x, z, lo, hi, r); }
      return n;
    },
    /* seconds since the minute let go */
    fall(t) { const y = -4.9 * t * t; root.position.y = y; for (const g of list) { g.b.scale.y = Math.max(0.01, 1 - t * 5); g.b.position.y = -y; } },
    count() { let n = dark.count; for (const g of lights.values()) n += g.d.n + g.s.n; return n; },
    dispose() { root.traverse(o => { if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); root.removeFromParent(); lights.clear(); list.length = 0; worn.clear(); }
  };
}
