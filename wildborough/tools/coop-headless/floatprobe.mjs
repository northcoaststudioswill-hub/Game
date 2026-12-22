// Round 41: every outdoor prop checked for floating or sunk corners on slopes, for sitting in the road, and for
// overlapping a building or another prop.
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three'); const W = new URL('../../src', import.meta.url).pathname;
const { createWorld, PROP_COLLIDE, propBaseY } = await import(W + '/world/world.js'); const L = await import(W + '/world/layout.js');
const w = createWorld(new THREE.Scene()); const H = w.height;
const STREET = new Set(['lamppost', 'streetTree', 'bunting', 'mast', 'raceFlag', 'stall', 'pier', 'fountain', 'fountainWater', 'board', 'signpost', 'mailbox', 'planter', 'hedge', 'flowerbed', 'cafeTable', 'umbrella', 'washline']);
const foot = (type, cfg) => { const c = PROP_COLLIDE[type]; if (!c) return null; if (c[0] === 'circle') return { r: c[1] }; let hx = c[1], hz = c[2]; if (cfg && cfg.len && (type === 'hedge' || type === 'flowerbed')) { hx = cfg.len / 2; if (type === 'flowerbed') hz = (cfg.wid || 1.1) / 2; } return { hx, hz }; };
const out = []; const fp = [];
L.PROPS.forEach(([type, x, z, rot, cfg], i) => {
  if (type === 'pier' || type === 'fountainWater') return;
  const f = foot(type, cfg); const y = propBaseY(H, type, x, z, rot, cfg); let fl = 0, bu = 0;
  const pts = []; if (f && f.r !== undefined) { for (let k = 0; k < 8; k++) pts.push([x + Math.sin(k * 0.785) * f.r, z + Math.cos(k * 0.785) * f.r]); }
  else if (f) { const c = Math.cos(rot), s = Math.sin(rot); for (const [lx, lz] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]]) { const ax = lx * f.hx, az = lz * f.hz; pts.push([x + ax * c + az * s, z - ax * s + az * c]); } }
  for (const [px, pz] of pts) { const h = H(px, pz); fl = Math.max(fl, y - h); bu = Math.max(bu, h - y); }
  const road = !STREET.has(type) && w.terrain.isRoad(x, z);
  if (fl > 0.2 || bu > 0.35 || road) out.push(`${i} ${type} (${x},${z}) float ${fl.toFixed(2)} sunk ${bu.toFixed(2)}${road ? ' ON ROAD' : ''}`);
  fp.push({ i, type, x, z, r: f ? (f.r !== undefined ? f.r : Math.min(f.hx, f.hz)) : 0.3 });
});
// building overlap: the prop's centre against each building's own box (turned like the building), less the prop's size
const BIDS = new Set(L.BUILDINGS.map((b) => b.id));
for (const p of fp) { for (const c of w.col.near(p.x, p.z, p.r + 30, 'world')) { if (!c.id || !BIDS.has(c.id)) continue; const dx = p.x - c.x, dz = p.z - c.z, co = Math.cos(c.rot || 0), si = Math.sin(c.rot || 0); const ax = dx * co - dz * si, az = dx * si + dz * co; const d = Math.max(Math.abs(ax) - c.hx, Math.abs(az) - c.hz); if (d < p.r * 0.5) out.push(`${p.i} ${p.type} (${p.x},${p.z}) inside building ${c.id} by ${(-d).toFixed(2)}`); } }
for (let a = 0; a < fp.length; a++) for (let b = a + 1; b < fp.length; b++) { const A = fp[a], B = fp[b]; if (['bunting', 'washline', 'fountainWater', 'fountain', 'mast', 'umbrella'].includes(A.type) || ['bunting', 'washline', 'fountainWater', 'fountain', 'mast', 'umbrella'].includes(B.type)) continue; const d = Math.hypot(A.x - B.x, A.z - B.z); if (d < (A.r + B.r) * 0.8) out.push(`overlap ${A.i} ${A.type} (${A.x},${A.z}) & ${B.i} ${B.type} (${B.x},${B.z}) d ${d.toFixed(2)}`); }
{ let nb = 0; for (const c of w.col.near(0, 0, 400, "world")) if (c.id && BIDS.has(c.id)) nb++; console.log("building boxes checked", nb); }
console.log(`props ${L.PROPS.length}; issues ${out.length}`); console.log(out.join('\n')); process.exit(0);
