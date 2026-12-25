// ---------------------------------------------------------------- level: the Patient Ox
// Rooms run toward -Z. Corridors overlap rooms by 1 m in the walk test so junctions are seamless.
const ROOMS = OX ? {
  airlock: { x0: -2.2, x1: 2.2, z0: -4, z1: 0, h: 3.0, strip: 'cold', name: 'Dorsal airlock' },
  c1: { x0: -1.3, x1: 1.3, z0: -12, z1: -4, h: 2.8, corr: true },
  hold1: { x0: -7, x1: 7, z0: -24, z1: -12, h: 6.5, strip: 'amber', name: 'Ore hold one', window: { side: 'x1', a0: -21.5, a1: -14.5, y0: 1.4, y1: 5 }, holes: { x0: [{ a0: -17.2, a1: -15.6 }] } },
  // the galley, off hold one: where the hijackers are keeping the Ox's crew
  galley: { x0: -13, x1: -7, z0: -18.6, z1: -12.6, h: 3, strip: 'amber', name: 'Galley', holes: { x1: [{ a0: -17.2, a1: -15.6 }] } },
  // the Ox's back, outside: the long way round when the way aft is welded shut (not joined to the inside: she goes out by the EVA lock)
  hull: { x0: 40, x1: 48, z0: -62, z1: -22, h: 40, open: true, floor: 'wall' },
  c2: { x0: -1.3, x1: 1.3, z0: -30, z1: -24, h: 2.8, corr: true },
  hold2: { x0: -6.5, x1: 6.5, z0: -42, z1: -30, h: 5.2, strip: 'amber', name: 'Ore hold two' },
  c3: { x0: -1.3, x1: 1.3, z0: -46, z1: -42, h: 2.8, corr: true },
  engine: { x0: -7.5, x1: 7.5, z0: -59, z1: -46, h: 8, strip: 'red', name: 'Engine hall', window: { side: 'x0', a0: -56, a1: -49, y0: 2, y1: 6 } },
  c4: { x0: -1.3, x1: 1.3, z0: -65, z1: -59, h: 2.8, corr: true },
  bridge: { x0: -5, x1: 5, z0: -73, z1: -65, h: 4.2, strip: 'cold', name: 'Bridge', window: { side: 'z0', a0: -4.2, a1: 4.2, y0: .9, y1: 3.7 } },
} : ST ? {
  // the Vaults under the forward cap (the Roll on the walls, 06e's room, where Chapter Two stands), her cell, and a spoke lift car. Not connected: she is moved between them
  roll: { x0: 54, x1: 66, z0: -14, z1: 0, h: 5, strip: 'amber', name: 'The Vaults' },
  chamber: { x0: 88, x1: 112, z0: -24, z1: 5, h: 9, strip: 'amber', name: 'The Assembly chamber' }, // the inquiry: four days of it, before the Vaults
  cell: { x0: 28, x1: 32, z0: -5, z1: 0, h: 3, strip: 'cold', name: 'Cordon cells' },
  car: { x0: -4, x1: 4, z0: -34, z1: -23, h: 4.2, noFloor: false, strip: 'amber', name: 'Spoke lift car', window: { side: 'x1', a0: -32.5, a1: -24.5, y0: .9, y1: 3.2 } },
} : BH ? {
  // the Berth Hall: the old bridge of the Patience in the forward cap, a great round window holding Harbor steady
  hall: { x0: -11, x1: 11, z0: -24, z1: 0, h: 10, strip: 'amber', name: 'The Berth Hall', window: { side: 'z0', a0: -5, a1: 5, y0: .1, y1: 9.95 } },
  roll: { x0: 54, x1: 66, z0: -14, z1: 0, h: 5, strip: 'amber', name: 'The Vaults · the Roll' },
} : LD ? {
  // the Landing: a rock shelf, the old causeway over the drowned port, the dome forecourt, the archive
  shelf: { x0: -6, x1: 6, z0: -6, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  causeway: { x0: -2.2, x1: 2.2, z0: -34, z1: -6, h: 40, open: true, link: true, floor: 'cobble' },
  plaza: { x0: -10, x1: 10, z0: -50, z1: -34, h: 40, open: true, link: true, floor: 'cobble' },
  archive: { x0: -6, x1: 6, z0: -68, z1: -50, h: 6, link: true, strip: 'cold', name: 'The archive', window: { side: 'z0', a0: -2.2, a1: 2.2, y0: 2.5, y1: 5.4 }, holes: { z1: [{ a0: -1.5, a1: 1.5, y1: 3 }] } },
} : RN ? {
  // a contract site: pad, an open site, a bunker at the back
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  site: { x0: -18, x1: 18, z0: -44, z1: -8, h: 40, open: true, floor: 'ground' },
  bunker: { x0: -5, x1: 5, z0: -60, z1: -44, h: 4, link: true, strip: 'red', name: 'Bunker', holes: { z1: [{ a0: -1.4, a1: 1.4, y1: 2.8 }] } },
  lower: { x0: 200, x1: 216, z0: -66, z1: -44, h: 3.4, strip: 'red', name: 'Lower level' },
  beyond: { x0: -40, x1: -18, z0: -44, z1: -8, h: 40, open: true, floor: 'ground' },
} : DP ? {
  dock: { x0: -1.4, x1: 1.4, z0: -1, z1: 1, h: 2.8, corr: true },
  depot: { x0: -9, x1: 9, z0: -22, z1: -1, h: 6, strip: 'amber', name: 'League depot' },
} : OR ? {
  deck: { x0: -6, x1: 6, z0: -6, z1: 6, h: 40, open: true, noFloor: true },
} : TG ? {
  // the Second Opinion: a mess with the crew and a gear bench, a short passage, the drop bay
  mess: { x0: -4.5, x1: 4.5, z0: -8, z1: 0, h: 3.2, strip: 'amber', name: 'Mess', window: { side: 'x1', a0: -6.5, a1: -1.5, y0: 1, y1: 2.6 } },
  pass: { x0: -1.3, x1: 1.3, z0: -10, z1: -8, h: 2.8, corr: true },
  bay: { x0: -5.5, x1: 5.5, z0: -21, z1: -10, h: 5, strip: 'cold', name: 'Drop bay', window: { side: 'z0', a0: -4.5, a1: 4.5, y0: 1, y1: 4.2 }, holes: { x0: [{ a0: -11.8, a1: -10.2, y1: 2.4 }] } },
  fwd: { x0: -1.1, x1: 1.1, z0: 0, z1: 2, h: 2.6, corr: true },
  quarters: { x0: -5, x1: 5, z0: 2, z1: 10, h: 2.8, strip: 'amber', name: 'Quarters' },
  fwd2: { x0: -1.1, x1: 1.1, z0: 10, z1: 12, h: 2.6, corr: true },
  cockpit: { x0: -3.2, x1: 3.2, z0: 12, z1: 17.2, h: 2.9, strip: 'cold', name: 'Cockpit', window: { side: 'z1', a0: -2.8, a1: 2.8, y0: 1.2, y1: 2.6 } },
  hold: { x0: -14, x1: -5.5, z0: -20, z1: -10, h: 4.5, strip: 'amber', name: 'Hold', holes: { x1: [{ a0: -11.8, a1: -10.2, y1: 2.4 }] } },
} : CO ? {
  // the cold open: a shelf, a wreck lying across the way, the yard behind it, a bridge of rock over a cut in the land, and the edge the storm comes over
  shelf: { x0: -8, x1: 8, z0: -12, z1: 5, h: 40, open: true, link: true, floor: 'ground' },
  wreck: { x0: -4, x1: 4, z0: -34, z1: -12, h: 6.6, open: true, link: true, floor: 'ground' },
  yard: { x0: -14, x1: 14, z0: -56, z1: -34, h: 40, open: true, floor: 'ground' },
  spur: { x0: -3.6, x1: 3.6, z0: -74, z1: -56, h: 40, open: true, link: true, floor: 'ground' },
  edge: { x0: -12, x1: 12, z0: -98, z1: -74, h: 40, open: true, floor: 'ground' },
} : FF ? {
  // a flash-forward site: a shelf for the skiff and open ground beyond it
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  yard: { x0: -15, x1: 15, z0: -38, z1: -8, h: 40, open: true, floor: 'ground' },
} : ES ? {
  // the coast in a storm: a shelf for the skiff, the beach, and the old lander wreck where the transponder goes
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  beach: { x0: -16, x1: 16, z0: -40, z1: -8, h: 40, open: true, floor: 'ground' },
} : OP ? {
  // Survey Station Fourteen: a ridge pad, the yard, and three half-buried Structure modules
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  yard: { x0: -16, x1: 16, z0: -30, z1: -8, h: 40, open: true, floor: 'ground' },
  dorm: { x0: -13, x1: -5, z0: -40, z1: -30, h: 3, link: true, strip: 'amber', name: 'Bunk module', window: { side: 'z1', a0: -7.5, a1: -5.8, y0: 1.2, y1: 2.1 }, holes: { z1: [{ a0: -10, a1: -8, y1: 2.4 }] } },
  lab: { x0: -4, x1: 4, z0: -42, z1: -30, h: 3.2, link: true, strip: 'cold', name: 'Survey module', window: { side: 'z1', a0: 1.7, a1: 3.4, y0: 1.2, y1: 2.1 }, holes: { z1: [{ a0: -1, a1: 1, y1: 2.4 }] } },
  core: { x0: 5, x1: 13, z0: -40, z1: -30, h: 3, link: true, strip: 'red', name: 'Core module', window: { side: 'z1', a0: 5.8, a1: 7.2, y0: 1.5, y1: 2.1 }, holes: { z1: [{ a0: 8, a1: 10, y1: 2.4 }] } },
} : TF ? {
  // Terraforming Station Six: landing pad, machine yard, and the processor hall
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  yard: { x0: -14, x1: 14, z0: -28, z1: -8, h: 40, open: true, floor: 'ground' },
  hall: { x0: -8, x1: 8, z0: -48, z1: -28, h: 10, link: true, strip: 'red', name: 'Processor hall', window: { side: 'x1', a0: -46.6, a1: -29.4, y0: 6.2, y1: 9 }, holes: { z1: [{ a0: -1.6, a1: 1.6, y1: 3.4 }], z0: [] } },
} : SP ? {
  lift: { x0: -3, x1: 3, z0: -3, z1: 3, h: 4.2, strip: 'amber', name: 'Spoke Seven car', link: true, window: { side: 'x1', a0: -2.2, a1: 2.2, y0: .8, y1: 3.4 }, holes: { z0: [{ a0: -1.2, a1: 1.2, y1: 2.6 }] } },
  hub: { x0: -14, x1: 14, z0: -40, z1: -3, h: 20, strip: 'cold', name: 'Spoke Seven hub', link: true, window: { side: 'x0', a0: -36, a1: -7, y0: 2, y1: 18 }, holes: { z1: [{ a0: -1.2, a1: 1.2, y1: 2.6 }], z0: [{ a0: -5, a1: 5, y1: 14 }] } },
  docks: { x0: -18, x1: 18, z0: -92, z1: -40, h: 22, strip: 'cold', name: 'Cordon docks', link: true, window: { side: 'x0', a0: -88, a1: -44, y0: 3, y1: 19 }, holes: { z1: [{ a0: -5, a1: 5, y1: 14 }], z0: [{ a0: -5, a1: 5, y1: 14 }] } },
  foundry: { x0: -14, x1: 14, z0: -130, z1: -92, h: 20, strip: 'red', name: 'Spine foundry', link: true, holes: { z1: [{ a0: -5, a1: 5, y1: 14 }], z0: [{ a0: -13, a1: -4.6, y1: 13 }] } },
  // out of the back of the foundry: the open truss, the line car, the lock in the aft cap, the end of a boom (game/levels/spine.js builds what's seen of them)
  yard: { x0: -60, x1: 34, z0: -254, z1: -130, h: 60, name: 'The open truss', link: true, open: true, noFloor: true },
  linecar: { x0: -12, x1: 30, z0: -300, z1: -254, h: 21, name: 'Line car', link: true, open: true, noFloor: true },
  lock: { x0: -12, x1: 30, z0: -340, z1: -300, h: 21, name: 'Aft cap lock', link: true, open: true, noFloor: true, noWall: true, wallH: 21 },
  outside: { x0: -44, x1: 62, z0: -470, z1: -340, h: 60, name: 'The end of the boom', link: true, open: true, noFloor: true },
} : HU ? {
  gallery: { x0: -8, x1: 8, z0: -60, z1: 0, h: 5, strip: 'amber', name: 'Port gallery', noFloor: true, window: { side: 'z0', a0: -6, a1: 6, y0: .8, y1: 4.4 }, ...(KL ? { nowalk: true } : {}) },
  ...(KL ? { walk: { x0: -16, x1: 16, z0: -246, z1: -61.5, h: 40, open: true, noFloor: true, nowalk: true, name: 'The rigger\'s walk' } } : {}),
} : VA ? {
  structure: { x0: -9, x1: 9, z0: -22, z1: 0, h: 4.2, strip: 'amber', name: 'Structure' },
  c1: { x0: -1.3, x1: 1.3, z0: -30, z1: -22, h: 2.8, corr: true },
  records: { x0: -6, x1: 6, z0: -46, z1: -30, h: 3.6, strip: 'amber', name: 'Records' },
  c2: { x0: -1.3, x1: 1.3, z0: -54, z1: -46, h: 2.8, corr: true },
  vaults: { x0: -12, x1: 12, z0: -100, z1: -54, h: 9, strip: 'cold', name: 'The Vaults' },
} : MF ? {
  // the promenade: a street that runs along the drum's length, so it stays flat while the Floor curves away either side
  prom: { x0: -14, x1: 14, z0: -440, z1: 30, h: 60, open: true, floor: 'cobble', noFloor: true },
} : LM ? {
  // Lowmarket by day: the same streets, the yard floor whole
  square: { x0: -10, x1: 10, z0: -14, z1: 0, h: 40, open: true, floor: 'cobble', noFloor: true, noWall: true, wallH: 4.5, holes: { z0: [{ a0: -3.5, a1: 3.5 }] } },
  lane: { x0: -3.5, x1: 3.5, z0: -30, z1: -14, h: 40, open: true, link: true, floor: 'cobble', noFloor: true, noWall: true, wallH: 4.5, sides: true },
  yard: { x0: -9, x1: 9, z0: -46, z1: -30, h: 40, open: true, floor: 'cobble', noFloor: true, noWall: true, wallH: 9, holes: { z1: [{ a0: -3.5, a1: 3.5 }] } },
} : MW ? {
  // Lowmarket on the Floor of Meridian: open sky (the drum overhead), storefront walls, Bulkhead Eight at z = -14
  square: { x0: -10, x1: 10, z0: -14, z1: 0, h: 40, open: true, floor: 'cobble', noFloor: true, noWall: true, wallH: 4.5, holes: { z0: [{ a0: -3.5, a1: 3.5 }] } },
  lane: { x0: -3.5, x1: 3.5, z0: -30, z1: -14, h: 40, open: true, link: true, floor: 'cobble', noFloor: true, noWall: true, wallH: 4.5, sides: true },
  yard: { x0: -9, x1: 9, z0: -46, z1: -30, h: 40, open: true, floor: 'cobble', noFloor: true, noWall: true, wallH: 9, holes: { z1: [{ a0: -3.5, a1: 3.5 }] } },
} : {
  // Harbor: a landing pad, a dead shore of wreckage, and the inside of the crashed lander
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  shore: { x0: -15, x1: 15, z0: -34, z1: -8, h: 40, open: true, floor: 'ground' },
  hull: { x0: -3.2, x1: 3.2, z0: -50, z1: -34, h: 3.2, link: true, strip: 'cold', name: 'Lander', holes: { z1: [{ a0: -1.3, a1: 1.3, y1: 2.8 }] } },
};
const WALK = Object.values(ROOMS).filter(r => !r.nowalk).map(r => r.corr || r.link ? { x0: r.x0, x1: r.x1, z0: r.z0 - 1, z1: r.z1 + 1, h: r.h } : r);
if (TG) WALK.push({ x0: -6.6, x1: -4.4, z0: -11.8, z1: -10.2, h: 2.4 }); // the hold's side door
if (OX) WALK.push({ x0: -7.9, x1: -6.1, z0: -17.2, z1: -15.6, h: 2.6 }); // hold one to the galley
// where there's plank under her, outside (game/levels/keel.js): they overlap where one meets the next, and there are two places where they don't
const KWALK = KL ? [[-2.6, 2.6, -68.4, -62.6], [-1.4, 1.4, -92.8, -67.4], [-8, 8, -110, -92], [3.9, 6.7, -121.9, -109], [3.9, 6.7, -136.9, -128.1], [-2, 8, -146, -136], [-1.4, 1.4, -163.9, -145], [-1.4, 1.4, -182.8, -170.1], [-8, 8, -200, -182], [-5.4, -2.6, -226.9, -199], [-8, 3, -238, -226]].map(([x0, x1, z0, z1]) => ({ x0, x1, z0, z1, h: 5.4 })) : [];
// (underfoot they run on into each other, so nobody has to thread the join)
WALK.push(...KWALK.map(r => { const on = z => KWALK.some(q => q !== r && q.x1 - q.x0 >= r.x1 - r.x0 - .1 && z > q.z0 && z < q.z1 && (r.x0 + r.x1) / 2 > q.x0 && (r.x0 + r.x1) / 2 < q.x1); return { ...r, z0: r.z0 - (on(r.z0 - .1) ? 1 : 0), z1: r.z1 + (on(r.z1 + .1) ? 1 : 0) }; }));
const blockers = []; // static AABBs {x0,x1,z0,z1,on}
// a room that links to the next has its floor run on a metre under the end wall, so the two meet in the doorway. Everywhere else along that wall it's
// still a wall: without these she could back half a metre into it, or out through it, and take the camera with her (holes: z0 / z1 say where the doors are)
for (const r of Object.values(ROOMS)) if (r.link && !r.open && r.holes) for (const [k, z0, z1] of [['z0', r.z0 - .3, r.z0], ['z1', r.z1, r.z1 + .3]]) { if (!r.holes[k]) continue;
  let x = r.x0 - .4; for (const h of [...r.holes[k]].sort((a, b) => a.a0 - b.a0).concat({ a0: r.x1 + .5, a1: r.x1 + .5 })) { if (h.a0 - .1 > x) blockers.push({ x0: x, x1: h.a0 - .1, z0, z1, wall: true }); x = h.a1 + .1; } }
function inWalk(x, z, r) {
  let ok = false;
  for (const a of WALK) if (x > a.x0 + r && x < a.x1 - r && z > a.z0 + r && z < a.z1 - r) { ok = true; break; }
  if (!ok) return false;
  for (const b of blockers) if (b.on !== false && x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return false;
  if (SOLID.map && !SOLID.off && !ZG.on && (r < .2 ? SOLID.tall(x, z) : SOLID.low(x, z))) return false; // everything else that can be seen (05b): a shot goes over a bench, she doesn't
  return true;
}
function ceilingAt(x, z) { let h = 2.6; for (const a of WALK) if (x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1) h = Math.max(h, a.h); return h; }

const level = new THREE.Group(); scene.add(level);
function wallRun(axis, fixed, from, to, h, holes, outward, mtl = M.wall) {
  // axis 'x': wall runs along X at z=fixed; 'z': runs along Z at x=fixed. holes: [{a0,a1,y0,y1}]
  const T = .3, cuts = [from, to];
  holes.forEach(o => cuts.push(o.a0, o.a1)); cuts.sort((a, b) => a - b);
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i], b = cuts[i + 1]; if (b - a < .01) continue; const mid = (a + b) / 2, len = b - a;
    const hole = holes.find(o => mid > o.a0 && mid < o.a1);
    const segs = hole ? [[0, hole.y0], [hole.y1, h]] : [[0, h]];
    for (const [y0, y1] of segs) {
      if (y1 - y0 < .01) continue;
      if (axis === 'x') box(len, y1 - y0, T, mtl, mid, (y0 + y1) / 2, fixed + outward * T / 2, level, mtl === M.shop ? 4.5 : 4);
      else box(T, y1 - y0, len, mtl, fixed + outward * T / 2, (y0 + y1) / 2, mid, level, mtl === M.shop ? 4.5 : 4);
    }
    if (hole && hole.glass) {
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(len, hole.y1 - hole.y0), M.glass);
      gl.position.set(axis === 'x' ? mid : fixed, (hole.y0 + hole.y1) / 2, axis === 'x' ? fixed : mid); if (axis === 'z') gl.rotation.y = Math.PI / 2; level.add(gl);
      // frame
      const fr = (w, hh, x, y, z) => box(axis === 'x' ? w : .12, hh, axis === 'x' ? .12 : w, M.hazard, x, y, z, level, .5);
      if (axis === 'x') { fr(len + .2, .14, mid, hole.y0, fixed); fr(len + .2, .14, mid, hole.y1, fixed); }
      else { fr(len + .2, .14, fixed, hole.y0, mid); fr(len + .2, .14, fixed, hole.y1, mid); }
    }
  }
}
const DOOR_W = 2.6, DOOR_H = 2.8;
function buildRoom(key) {
  const r = ROOMS[key], w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  if (!r.noFloor) box(w, .2, d, M[r.floor || 'floor'], cx, -.1, cz, level, r.floor ? 3 : 2);
  if (r.open) { // open-air rooms: optional storefront walls, no ceiling
    if (!r.wallH || r.noWall) return; const ex = sd => (r.holes && r.holes[sd] || []).map(o => ({ a0: o.a0, a1: o.a1, y0: 0, y1: o.y1 || r.wallH + 1 }));
    if (!r.sides) { wallRun('x', r.z1, r.x0, r.x1, r.wallH, ex('z1'), 1, M.shop); wallRun('x', r.z0, r.x0, r.x1, r.wallH, ex('z0'), -1, M.shop); }
    wallRun('z', r.x0, r.z0, r.z1, r.wallH, [], -1, M.shop); wallRun('z', r.x1, r.z0, r.z1, r.wallH, [], 1, M.shop);
    return;
  }
  box(w, .2, d, M.ceil, cx, r.h + .1, cz, level, 3);
  if (r.corr) {
    wallRun('z', r.x0, r.z0, r.z1, r.h, [], -1); wallRun('z', r.x1, r.z0, r.z1, r.h, [], 1);
    for (let z = r.z1 - 1; z > r.z0; z -= 2) { box(w, .12, .12, M.beam, cx, r.h - .1, z, level); box(.06, .05, 1.2, M.stripAmber, r.x0 + .18, r.h - .25, z - 1, level); }
    return;
  }
  const win = r.window, doorHole = { a0: -DOOR_W / 2, a1: DOOR_W / 2, y0: 0, y1: DOOR_H };
  const zHoles = side => { const hs = []; const z = side === 'z1' ? r.z1 : r.z0;
    for (const o of Object.values(ROOMS)) if (o.corr && (Math.abs(o.z0 - z) < .01 || Math.abs(o.z1 - z) < .01)) hs.push(doorHole);
    if (win && win.side === side) hs.push({ ...win, glass: true });
    for (const o of (r.holes && r.holes[side]) || []) hs.push({ a0: o.a0, a1: o.a1, y0: 0, y1: o.y1 || DOOR_H }); return hs; };
  wallRun('x', r.z1, r.x0, r.x1, r.h, zHoles('z1'), 1);
  wallRun('x', r.z0, r.x0, r.x1, r.h, zHoles('z0'), -1);
  const xHoles = side => [...(win && win.side === side ? [{ ...win, glass: true }] : []), ...((r.holes && r.holes[side]) || []).map(o => ({ a0: o.a0, a1: o.a1, y0: 0, y1: o.y1 || DOOR_H }))];
  wallRun('z', r.x0, r.z0, r.z1, r.h, xHoles('x0'), -1);
  wallRun('z', r.x1, r.z0, r.z1, r.h, xHoles('x1'), 1);
  // ribs and light strips: industrial, old, patched
  const sm = r.strip === 'red' ? M.stripRed : r.strip === 'cold' ? M.stripCold : M.stripAmber;
  for (let z = r.z1 - 2; z > r.z0 + .5; z -= 3) {
    box(.35, r.h, .35, M.beam, r.x0 + .18, r.h / 2, z, level); box(.35, r.h, .35, M.beam, r.x1 - .18, r.h / 2, z, level);
    box(w, .3, .3, M.beam, cx, r.h - .15, z, level);
  }
  box(.08, .08, d - 1, sm, r.x0 + .4, r.h - .5, cz, level); box(.08, .08, d - 1, sm, r.x1 - .4, r.h - .5, cz, level);
  box(w - 1, .02, .25, M.hazard, cx, .01, r.z1 - .5, level, .5);
}
Object.keys(ROOMS).forEach(buildRoom);
// ---- ceiling fixtures: a lamp housing over every room with a soft cone of light under it. Some are broken and
// stutter. A small pool of real point lights hops to whichever fixtures are nearest Tender, so the flicker lights the room.
const FIX = [], FIXCOL = { amber: 0xffc68a, cold: 0xdcecff, red: 0xff5a40 };
const CONE_GEO = new THREE.ConeGeometry(1, 1, 24, 1, true).translate(0, -.5, 0);
const CONE_VS = 'varying float vY; varying vec3 vN, vV; void main(){ vY = position.y; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }';
const CONE_FS = `uniform vec3 c; uniform float o; varying float vY; varying vec3 vN, vV;
  void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = o * pow(1. + vY, 1.6) * f * f; gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`;
function lightCone(col, x, y, z, r, h, o = .09, parent = level) {
  const m = new THREE.Mesh(CONE_GEO, new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(col) }, o: { value: o } }, vertexShader: CONE_VS, fragmentShader: CONE_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.scale.set(r, h, r); m.position.set(x, y, z); m.renderOrder = 5; parent.add(m); return m;
}
const FIXH = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(MISSION.length * 977 + 13);
for (const [key, r] of Object.entries(ROOMS)) {
  if (r.corr || r.open || !r.strip) continue;
  const w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, n = Math.max(1, Math.round(d / 7)), col = FIXCOL[r.strip];
  for (let i = 0; i < n; i++) {
    const z = r.z1 - d * (i + .5) / n, y = r.h - .32;
    box(Math.min(1.1, w * .3), .14, .55, M.beam, cx, y + .1, z, level);
    const pm = new THREE.MeshBasicMaterial({ color: col }); const panel = box(Math.min(.9, w * .25), .04, .4, pm, cx, y, z, level);
    const cone = lightCone(col, cx, y - .02, z, Math.min(2.4, w * .22 + .6), y, r.h > 7 ? .045 : .06);
    const broken = FIXH() < (key === 'engine' || key === 'bunker' || key === 'hull' ? .7 : .28);
    FIX.push({ x: cx, y, z, col: new THREE.Color(col), pm, cone, o0: cone.material.uniforms.o.value, broken, f: 1, next: FIXH() * 3, on: true, room: key });
  }
}
const FIXL = []; for (let i = 0; i < (GFXQ === 'high' ? 2 : GFXQ === 'med' ? 1 : 0); i++) { const l = new THREE.PointLight(0xffffff, 0, 9, 1.6); scene.add(l); FIXL.push(l); }
function fixTick(dt) {
  for (const f of FIX) {
    if (f.broken) { // a dying tube: long stretches on, then a stammer of dropouts
      f.next -= dt; if (f.next <= 0) { f.on = !f.on; f.next = f.on ? (Math.random() < .3 ? rnd(.04, .12) : rnd(.6, 3.5)) : rnd(.03, .18); if (!f.on && Math.random() < .25) f.next = rnd(.5, 1.4); }
      f.f = f.on ? .85 + Math.random() * .15 : .05 + Math.random() * .05;
    } else f.f = .97 + Math.sin(G.t * 31 + f.z) * .03;
    f.pm.color.copy(f.col).multiplyScalar(f.f * 1.6); f.cone.material.uniforms.o.value = f.o0 * f.f;
  }
  if (!FIXL.length) return;
  const near = FIX.filter(f => Math.abs(f.z - player.z) < 16 && Math.abs(f.x - player.x) < 16).sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z));
  FIXL.forEach((l, i) => { const f = near[i]; if (!f) { l.intensity = 0; return; } l.position.set(f.x, f.y - .5, f.z); l.color.copy(f.col); l.intensity = 9 * f.f; });
}
// the room's own light leaks into the ambient: amber holds are warm, cold rooms are blue, red rooms run hot
const ROOMTINT = { amber: new THREE.Color(0xe8c49a), cold: new THREE.Color(0xa8c4ea), red: new THREE.Color(0xe89a88) };
const HEMI0 = { c: null }, _tint = new THREE.Color();
function roomTint(dt) {
  if (!HEMI0.c) HEMI0.c = hemi.color.clone();
  const k = roomKey(player.x, player.z), r = ROOMS[k];
  _tint.copy(HEMI0.c); if (r && r.strip && !(HB && player.z > (HBS.insideZ ?? 0))) _tint.lerp(ROOMTINT[r.strip], .35);
  hemi.color.lerp(_tint, Math.min(1, dt * 2.5));
}
// airlock outer door (the cutter is docked on the other side)
if (OX) box(4.4, 3, .3, M.dark, 0, 1.5, .15, level); if (OX) box(2.2, 2.4, .1, M.hazard, 0, 1.2, -.02, level, .6);

// doors: hatches the hijackers welded, cut open when a room is clear; plus the manual pressure door in c2
const doors = {};
function makeDoor(id, z, open = false, mesh = M.dark) {
  const g = new THREE.Group(); g.position.set(0, 0, z); level.add(g);
  const slab = box(DOOR_W, DOOR_H, .25, mesh, 0, DOOR_H / 2, 0, g); box(DOOR_W, .25, .27, M.hazard, 0, .4, 0, g, .5);
  const glow = box(.5, .06, .28, M.stripRed, 0, 1.9, 0, g);
  const b = { x0: -1.3, x1: 1.3, z0: z - .2, z1: z + .2, on: !open }; blockers.push(b);
  const d = { id, z, g, slab, glow, b, open, y: open ? DOOR_H - .1 : 0, t: open ? DOOR_H - .1 : 0 };
  slab.position.y = DOOR_H / 2 + d.y; doors[id] = d; return d;
}
if (OX) { makeDoor('lock', -4.15); /* the airlock's inner hatch: it cycles open when the briefing ends */ makeDoor('hatch1', -24.2); makeDoor('press', -27, true, mat(null, 0x4b545c, .5, .7)); makeDoor('hatch2', -42.2); makeDoor('hatch3', -59.2); }
function setDoor(id, open) { const d = doors[id]; if (d.open === open) return; d.open = open; d.t = open ? DOOR_H - .1 : 0; d.b.on = !open; d.glow.material = open ? M.screen : M.stripRed; SFX.door(); }
// the galley's door: a slab in hold one's side wall that rises when the hijackers inside come out
const galleyDoor = OX ? (() => { const g = new THREE.Group(); g.position.set(-7, 0, -16.4); level.add(g); const slab = box(.25, 2.6, 1.6, M.dark, 0, 1.3, 0, g); box(.27, .25, 1.6, M.hazard, 0, .4, 0, g, .5);
  const b = { x0: -7.3, x1: -6.7, z0: -17.2, z1: -15.6, on: true }; blockers.push(b); return { open: false, slab, b, set(o) { this.open = o; b.on = !o; this.ty = o ? 2.5 : 0; SFX.door(); }, ty: 0 }; })() : null;
// the hull: plating, ribs, masts, running lights, a long handrail to the aft lock
if (OX) { const hullM = mat(TEX.hull || TEX.wall, 0x8b8f93, .7, .5);
  for (let z = -24; z > -61; z -= 3.2) { box(9.2, .22, .4, M.beam, 44, .11, z, level); }
  for (const x of [39.6, 48.4]) { for (let z = -23; z > -62; z -= 2.4) box(.08, 1, .08, M.beam, x, .5, z, level); box(.06, .06, 40, M.stripAmber, x, 1, -42, level); }
  for (const [x, z, h] of [[41, -30, 5], [47, -44, 7], [40.6, -55, 4]]) { box(.25, h, .25, M.beam, x, h / 2, z, level); box(1.4, .08, .08, M.beam, x, h - .3, z, level); }
  for (const z of [-26, -38, -50]) { const l = box(.25, .25, .25, M.stripRed, 44, .3, z, level); l.userData.blink = true; }
  box(2.4, 2.4, .5, M.dark, 44, 1.2, -23, level); box(1.4, 2, .1, M.stripCold, 44, 1, -22.7, level); // the lock she comes out of
  box(2.4, 2.4, .5, M.dark, 44, 1.2, -61.2, level); box(1.4, 2, .1, M.stripCold, 44, 1, -61.5, level); // the aft lock
  blockers.push({ x0: 42.8, x1: 45.2, z0: -23.3, z1: -22.6 }, { x0: 42.8, x1: 45.2, z0: -61.5, z1: -60.9 }); }
// pressure-door panel
if (OX) { box(.25, .5, .35, M.dark, 1.15, 1.3, -25.6, level); box(.05, .3, .22, M.screen, 1.02, 1.32, -25.6, level); }

// props: crates (loose mass) and static cover
const crates = [];
function crate(x, z, s = 1, stat = false) {
  const m = box(s, s, s, M.crate, x, s / 2, z, level, 1); m.material = M.crate;
  if (stat) { blockers.push({ x0: x - s / 2, x1: x + s / 2, z0: z - s / 2, z1: z + s / 2, y1: s }); return m; }
  const c = { m, s, x, z, y: 0, vx: 0, vy: 0, vz: 0, rot: 0 }; crates.push(c); return c;
}
if (OX) {
[[-4.5, -15], [-3.4, -15.2], [4.8, -20.5], [3.2, -17.5], [-5.5, -21.5]].forEach(([x, z]) => crate(x, z));
crate(-6, -13.2, 1.4, true); crate(6, -23, 1.4, true); crate(6.1, -21.6, 1.4, true);
[[-3, -33], [3.5, -35], [-4.5, -39.5]].forEach(([x, z]) => crate(x, z));
crate(-1.5, -37, 1.3, true); crate(2.2, -38.6, 1.3, true); crate(-4.2, -36.8, 1.6, true); // mid-hold cover for the gunfight (it used to sit in the doorway aft and seal it shut)
[[-5, -48.5], [5.5, -56.5], [-5.8, -57]].forEach(([x, z]) => crate(x, z, .9));

}
// engine core: an obstacle and a set piece
var engine, core, rings = [], consoleM, consoleScr, helm;
if (OX) {
engine = new THREE.Group(); engine.position.set(0, 0, -53); level.add(engine);
// what's burning: a rope of fire turning in the middle of her, seen through the slots in the vessel (the vessel's in 06c)
core = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.28, 7.6, 40, 1, true), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, hot: { value: 0 }, cold: { value: 0 } },
  vertexShader: 'varying vec3 p; varying vec3 n; varying vec3 v; void main(){ p = position; n = normalize(normalMatrix * normal); vec4 q = modelViewMatrix * vec4(position, 1.); v = normalize(-q.xyz); gl_Position = projectionMatrix * q; }',
  fragmentShader: `varying vec3 p; varying vec3 n; varying vec3 v; uniform float t, hot, cold;
    float h(vec3 a){ return fract(sin(dot(a, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
    float s(vec3 a){ vec3 i = floor(a), f = fract(a); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
    void main(){ float w = p.y * .9 + t * .35, c = cos(w), q = sin(w); vec3 a = vec3(c * p.x - q * p.z, p.y * .55 - t * (1.1 + hot * 2.), q * p.x + c * p.z);
      float f = s(a * vec3(2.6, 1.2, 2.6)) * .62 + s(a * vec3(6.5, 2.4, 6.5) + t) * .38, e = abs(dot(n, v)); f = smoothstep(.26, .82, f * (.62 + .5 * e));
      vec3 lo = mix(vec3(.5, .045, .008), vec3(.01, .1, .2), cold), mi = mix(vec3(2.1, .55, .07), vec3(.1, .75, 1.15), cold), hi = mix(vec3(3.4, 2.1, .85), vec3(.8, 1.8, 2.3), cold);
      vec3 k = mix(mix(lo, mi, smoothstep(0., .55, f)), hi, smoothstep(.5, 1., f)); gl_FragColor = vec4(k * (.75 + hot * .9) * (1. - cold * .35), 1.); #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`.replace('1.); #include', '1.);\n      #include') })); core.position.y = 4; engine.add(core);
for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.06, .035, 6, 48), new THREE.MeshBasicMaterial({ color: 0xff6a2a })); r.rotation.x = Math.PI / 2; r.position.y = [1.42, 3.22, 5.02, 5.88][i]; engine.add(r); rings.push(r); }
blockers.push({ x0: -2.4, x1: 2.4, z0: -55.4, z1: -50.6 });
consoleM = new THREE.Group(); consoleM.position.set(6.2, 0, -50.5); level.add(consoleM);
box(.9, 1.1, 1.6, M.dark, 0, .55, 0, consoleM); consoleScr = box(.05, .55, 1.3, M.stripRed, -.47, 1.05, 0, consoleM);
blockers.push({ x0: 5.75, x1: 6.65, z0: -51.3, z1: -49.7 });
// bridge: helm and consoles
helm = new THREE.Group(); helm.position.set(0, 0, -70.4); level.add(helm);
box(3.4, .9, .8, M.dark, 0, .45, -.9, helm); box(3.2, .05, .5, M.screen, 0, .93, -.9, helm);
box(.7, .5, .7, M.beam, 0, .25, .3, helm); box(.7, .9, .15, M.beam, 0, .8, .62, helm);
blockers.push({ x0: -1.7, x1: 1.7, z0: -71.7, z1: -70.9 });
for (const sx of [-4.2, 4.2]) { box(.8, 1, 3, M.dark, sx, .5, -68.5, level); box(.05, .4, 2.4, M.screen, sx * .87, 1, -68.5, level); blockers.push({ x0: sx - .4, x1: sx + .4, z0: -70, z1: -67 }); }

}
