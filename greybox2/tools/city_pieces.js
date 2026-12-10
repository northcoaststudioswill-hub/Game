#!/usr/bin/env node
/* Turns the city's fixed set pieces and building types (src/content/city/10-build.js) into placeable data for the
   catalogue: it runs the city's build code with stand-ins that record each box, ramp and building, then writes
   src/kits/setpieces.js with every piece moved to its own centre. Run it after changing the city. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = fs.readFileSync(path.join(root, 'src/content/city/10-build.js'), 'utf8');
const body = src.slice(src.indexOf('(function buildCity() {') + '(function buildCity() {'.length, src.lastIndexOf('})();'));
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const C = { GREY: 0x9aa0a7, LIGHT: 0xbcc1c7, DARK: 0x7b8189, WARM: 0xc7ab8a, COOL: 0x8fa6ba, CLIMB: 0x86a873, PAVE: 0xb0b5bb, ASPHALT_PAINT: 0xe6e2d3, PARK: 0xa7ad9b, DIRT: 0x9e978a, CANOPY: 0xb4baa8 };
const PIECES = [], BUILDINGS = [], ESCAPES = [];
let cur = null;
const r2 = (v) => Math.round(v * 100) / 100;
const S = {
  piece: (kind, name, fn) => { cur = { kind, name, parts: [] }; fn(); PIECES.push(cur); cur = null; },
  box: (x, y, z, w, h, d, col, climb) => cur && cur.parts.push(Object.assign({ type: 'box', at: [x, y, z], size: [w, h, d], color: hex(col === undefined ? C.GREY : col) }, climb ? { climb: true } : {})),
  climbBox: (x, y, z, w, h, d) => S.box(x, y, z, w, h, d, C.CLIMB, true),
  ramp: (x, y, z, w, h, run, dir, col) => cur && cur.parts.push({ type: 'ramp', at: [x, y, z], size: [w, h, run], dir, color: hex(col === undefined ? C.GREY : col) }),
  deco: () => {}, paint: () => {}, car: () => {}, lamp: () => {}, trafficLight: () => {}, bench: () => {},
  tree: (x, z, y) => cur && cur.parts.push({ type: 'tree', at: y ? [x, y, z] : [x, z] }),
  building: (name, x0, z0, x1, z1, h, o) => BUILDINGS.push({ name, x0, z0, x1, z1, h, o: o || {} }),
  fireEscape: (name, x, z, face, floors) => ESCAPES.push({ x, z, face, floors })
};
const names = Object.keys(S).concat(Object.keys(C), ['CITY', 'TL_MAT', 'CAR_COLS']);
new Function(...names, body)(...Object.values(S), ...Object.values(C), { pieces: [], districts: [] }, null, [0]);
// each set piece about its own centre, standing on y 0 (the city's pavement is 0.15)
const KEEP = { 'bus stop': ['bus-shelter', 'Bus shelter', 'Posts, a jumpable roof and a seat.', ['city', 'street', 'seat', 'climb']],
  awning: ['shop-awnings', 'Row of shop awnings', 'Four awning slabs at 3 m: a jumping route along a shop row.', ['city', 'shop', 'traversal', 'parkour']],
  plaza: ['plaza-statue', 'Plaza with a statue', 'A statue on a plinth between two planters.', ['city', 'town', 'square', 'landmark']],
  'subway entrance': ['station-entrance', 'Station entrance', 'Low walls and a canopy over stairs going down.', ['city', 'underground', 'transit']],
  'loading dock': ['loading-dock', 'Loading dock', 'A raised dock along a warehouse wall.', ['industrial', 'warehouse', 'dock']],
  alley: ['alley-clutter', 'Back alley clutter', 'Dumpsters, bins, wall units to climb on and a chain-link fence.', ['city', 'alley', 'parkour', 'clutter']],
  fountain: ['fountain', 'Fountain', 'A low basin with a centre piece to climb.', ['park', 'town', 'square', 'water', 'landmark']],
  'skate plaza': ['skate-plaza', 'Skate plaza', 'Steps, a rail, a quarter pipe, a fun box and a ledge.', ['park', 'parkour', 'ramps', 'fun']],
  playground: ['playground', 'Playground', 'A climbing frame, a slide and a hanging bar.', ['park', 'climb', 'fun', 'kids']],
  bandstand: ['bandstand', 'Bandstand', 'A raised platform with posts and a roof to climb onto.', ['park', 'town', 'square', 'landmark']],
  fence: ['site-fence', 'Chain-link fence run', 'Climbable fence lines with a gap for a gate.', ['construction', 'fence', 'climb', 'boundary']],
  'building site': ['unfinished-building', 'Unfinished building', 'Columns, three open floors with ladder holes and climbable scaffolding.', ['construction', 'vertical', 'climb', 'parkour']],
  crane: ['tower-crane', 'Tower crane', 'A climbable mast, a jib 24 m up to walk along and a hook block to jump to.', ['construction', 'vertical', 'climb', 'landmark']],
  containers: ['containers', 'Shipping containers', 'Three containers, one stacked on the others.', ['industrial', 'dock', 'cover', 'climb']],
  materials: ['site-materials', 'Girders, sand heap and site toilet', 'Building-site clutter: a girder pile, a sand heap with ramps and a portable toilet.', ['construction', 'clutter', 'cover']] };
const out = [];
for (const p of PIECES) {
  const k = KEEP[p.kind]; if (!k || !p.parts.length) continue;
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const q of p.parts) { const x = q.at[0], z = q.at.length === 2 ? q.at[1] : q.at[2], w = q.size ? q.size[0] / 2 : 1, d = q.size ? (q.type === 'ramp' ? q.size[2] : q.size[2]) / 2 : 1; x0 = Math.min(x0, x - w); x1 = Math.max(x1, x + w); z0 = Math.min(z0, z - d); z1 = Math.max(z1, z + d); }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const parts = p.parts.map((q) => Object.assign({}, q, { at: q.at.length === 2 ? [r2(q.at[0] - cx), r2(q.at[1] - cz)] : [r2(q.at[0] - cx), r2(Math.max(0, q.at[1] - 0.15)), r2(q.at[2] - cz)] }));
  out.push({ id: k[0], label: k[1], what: k[2], tags: k[3], size: [r2(x1 - x0), r2(z1 - z0)], parts });
}
// building types: their own size, height, climbing pipes, balconies, roof props and fire escape
const TYPES = { 'Office tower': ['office-tower', 'Office tower', ['city', 'tall', 'downtown', 'rooftop', 'helipad']], Apartments: ['apartment-block', 'Apartment block', ['city', 'home', 'climb', 'balconies']],
  'Corner cafe': ['small-cafe', 'Small cafe', ['city', 'town', 'shop', 'low']], 'Book shop': ['shop-building', 'Shop building', ['city', 'town', 'shop']],
  'Corner shop': ['corner-shop', 'Corner shop', ['city', 'town', 'shop', 'low']], Laundromat: ['low-shop', 'Low shop', ['city', 'town', 'shop', 'low']],
  Warehouse: ['warehouse', 'Warehouse', ['industrial', 'warehouse', 'dock', 'climb']], 'Walk-up flats': ['walkup-flats', 'Walk-up flats', ['city', 'home', 'climb', 'rooftop']],
  'Glass tower': ['glass-tower', 'Glass tower', ['city', 'tall', 'skyline']], Hotel: ['hotel', 'Hotel', ['city', 'tall', 'climb', 'balconies']],
  Bank: ['tallest-tower', 'Tallest tower', ['city', 'tall', 'skyline', 'helipad', 'heist']], 'Parking garage': ['parking-garage', 'Parking garage', ['city', 'climb', 'rooftop']] };
const bt = [];
for (const b of BUILDINGS) {
  const t = TYPES[b.name]; if (!t) continue;
  const w = r2(b.x1 - b.x0), d = r2(b.z1 - b.z0), o = Object.assign({}, b.o);
  if (o.color !== undefined) o.color = hex(o.color);
  const esc = ESCAPES.filter((e) => e.x >= b.x0 - 0.5 && e.x <= b.x1 + 0.5 && e.z >= b.z0 - 0.5 && e.z <= b.z1 + 0.5).map((e) => ({ at: [r2(e.x - b.x0), r2(e.z - b.z0)], face: e.face, floors: e.floors }));
  const floors = Math.max(1, Math.round(b.h / 3.5));
  bt.push({ id: t[0], label: t[1], what: w + ' x ' + d + ' m, ' + b.h + ' m tall' + (o.pipes ? ', a climbing pipe' : '') + (o.balconies ? ', balconies' : '') + (o.roof ? ', roof ' + [...new Set(o.roof.map((q) => q[2]))].join(', ') : '') + (esc.length ? ', a fire escape' : '') + '.',
    tags: t[2].concat(floors > 4 ? ['tall'] : []).filter((v, i, a) => a.indexOf(v) === i), size: [w, d], height: b.h, opts: o, escapes: esc });
}
const js = '/* SETPIECES: made by tools/city_pieces.js from the city (src/content/city/10-build.js); do not edit by hand.\n' +
  '   The city\'s set pieces (playground, crane, skate plaza ...) as boxes and ramps about their own centre, and its building\n' +
  '   types (size, height, climbing pipes, balconies, roof props, fire escape). The catalogue makes them placeable. */\n' +
  "GB.module('setpieces', { needs: [] }, (gb) => {\n  const SETS = " + JSON.stringify(out) + ';\n  const TYPES = ' + JSON.stringify(bt) + ';\n  return { SETS, TYPES, kit: {} };\n});\n';
fs.writeFileSync(path.join(root, 'src/kits/setpieces.js'), js);
console.log('set pieces:', out.map((q) => q.id).join(', '));
console.log('building types:', bt.map((q) => q.id).join(', '));
