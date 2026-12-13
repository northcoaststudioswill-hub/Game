// Interiors live far from the map as enclosed rooms. Entering moves a player's location;
// the other player keeps playing outdoors with their own split view.
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus, bakeStatic, lathe } from '../gen/geo.js';
import { createProp } from '../gen/props.js';
import { INTERIOR_ORIGIN, BUILDINGS } from './layout.js';

// Interior definitions: size, palette and furniture [type, x, z, rot, cfg]. Slots are filled by construction/decor.
export const INTERIORS = {
  home: { name: 'Brightwater House', w: 14, d: 11, h: 4.4, wall: 'cream', floor: 'clay', trim: 'teal',
    furniture: [['bed', -5, -3.6, 0, { color: 'teal' }], ['bed', -2.6, -3.6, 0, { color: 'terracotta' }], ['sofa', 3.5, 1.5, Math.PI, { color: 'mustard' }], ['rug', 3.5, 0, 0, {}], ['table', 3.5, -1.2, 0, {}], ['shelf', 6.2, -4.6, 0, {}], ['stove', -6, 2.6, Math.PI / 2, {}], ['lamp', 6, 2.8, 0, {}], ['plant', -6.2, 4.4, 0, {}], ['cabinet', 0.5, -4.9, 0, { color: 'midnight' }], ['chair', 2.6, -1.8, 0.5, {}], ['chair', 4.4, -1.8, -0.5, {}], ['painting', -4, -5.35, 0, { color: 'sky' }], ['cabinet', -6.3, -1.0, Math.PI / 2, { color: 'teal' }], ['chest', -6.3, 0.85, Math.PI / 2, { color: 'mustard' }]],
    decorSlots: [[6.2, 1.85, -4.5], [5.7, 1.35, -4.5], [6.6, 0.85, -4.5], [-6.6, 1.2, 0], [0.9, 1.9, -4.8], [-0.2, 1.9, -4.8], [3.2, 0.84, -1.2], [3.8, 0.84, -1.2], [-6.3, 1.82, -1.35], [-6.3, 1.82, -0.65]],
    spots: { desk: [0.5, -3.8], bed: [-3.8, -2.2], mantel: [6, -3.4], stove: [-4.8, 2.6], wardrobe: [-5.2, -1.0], pantry: [-5.3, 0.85] } },
  workshop: { name: 'Brightwater Workshop', w: 16, d: 12, h: 5, wall: 'butter', floor: 'slate', trim: 'midnight',
    furniture: [['workbench', -4.5, -4.8, 0, {}], ['shelf', 6.5, -5.2, 0, {}], ['crate', 6.8, 4.2, 0.3, {}], ['crate', 6.2, 4.9, 0, { label: 'mustard' }], ['barrel', -7, 4.8, 0, {}], ['board', 0, -5.4, 0, {}]],
    slots: { researchDesk: [4, -1.5, 0], fabricator: [-5.5, 1.5, Math.PI / 2], forge: [0, 2, 0] },
    spots: { bench: [-4.5, -3.4], board: [0, -4.2], researchDesk: [4, -0.2], fabricator: [-4.1, 1.5], forge: [0, 3.6], staff: [2, 1] } },
  cafe: { name: 'The Teacup Café', w: 12, d: 9, h: 4, wall: 'cream', floor: 'teal', trim: 'terracotta',
    furniture: [['counter', 0, -3, 0, { top: 'teal' }], ['table', -3.5, 1.5, 0, { color: 'cream' }], ['table', 3.5, 1.5, 0, { color: 'cream' }], ['chair', -4.5, 1.8, 1.2, {}], ['chair', -2.5, 1.8, -1.2, {}], ['chair', 4.5, 1.8, -1.2, {}], ['chair', 2.5, 1.8, 1.2, {}], ['shelf', 0, -4.2, 0, {}], ['plant', 5.2, -3.6, 0, {}], ['lamp', -5.2, -3.6, 0, {}]],
    spots: { counter: [0, -1.8] } },
  store: { name: 'Fennel & Co.', w: 12, d: 9, h: 4, wall: 'butter', floor: 'clay', trim: 'moss',
    furniture: [['counter', 0, -2.6, 0, { top: 'moss' }], ['shelf', -4, -4.2, 0, { seed: 4 }], ['shelf', 4, -4.2, 0, { seed: 9 }], ['shelf', -5.5, 1, Math.PI / 2, { seed: 5 }], ['crate', 4.5, 2.5, 0.4, {}], ['barrel', 5.2, 3.6, 0, {}], ['plant', -5, 3.5, 0, {}]],
    spots: { counter: [0, -1.4] } },
  hall: { name: 'Town Hall', w: 14, d: 10, h: 5, wall: 'ivory', floor: 'midnight', trim: 'mustard',
    furniture: [['counter', 0, -3.2, 0, { top: 'midnight', color: 'cream' }], ['painting', -4, -4.85, 0, { color: 'mustard' }], ['painting', 4, -4.85, 0, { color: 'moss' }], ['bench', -5, 2, Math.PI / 2, {}], ['bench', 5, 2, -Math.PI / 2, {}], ['plant', -6, -4, 0, {}], ['plant', 6, -4, 0, {}]],
    spots: { desk: [0, -2] } },
  seaview: { name: 'Seaview Cottage', w: 16, d: 12, h: 4.4, wall: 'sky', floor: 'sand', trim: 'teal', house: true, wallPat: 'stripes', floorPat: 'planks',
    furniture: [['bed', -6, -4.3, 0, { color: 'sky' }], ['bed', -3.4, -4.3, 0, { color: 'coral' }], ['sofa', 3.5, 1.5, Math.PI, { color: 'teal' }], ['rug', 3.5, 0, 0, { color: 'teal' }], ['lamp', 6.8, 4.6, 0, {}], ['plant', -7.1, 5.2, 0, {}]],
    spots: { bed: [-4.7, -2.9] } },
  meadow: { name: 'Meadowlark Farmhouse', w: 19, d: 14, h: 5, wall: 'butter', floor: 'honey', trim: 'moss', house: true, wallPat: 'wainscot', floorPat: 'planks',
    furniture: [['bed', -7.5, -5.3, 0, { color: 'moss' }], ['bed', -4.9, -5.3, 0, { color: 'mustard' }], ['stove', -8.6, 3.5, Math.PI / 2, {}], ['table', 3, -1, 0, { color: 'honey' }], ['chair', 2, -1.8, 0.4, {}], ['chair', 4, -1.8, -0.4, {}], ['sofa', 5, 3, Math.PI, { color: 'sage' }], ['rug', 5, 1.6, 0, { color: 'moss' }], ['lamp', 8.6, 5.8, 0, {}], ['plant', -8.6, 6.2, 0, {}]],
    spots: { bed: [-6.2, -3.9], stove: [-7.4, 3.5] } },
  manor: { name: 'Hilltop Manor', w: 24, d: 16, h: 5.6, wall: 'ivory', floor: 'rust', trim: 'mustard', house: true, wallPat: 'damask', floorPat: 'herringbone',
    furniture: [['bed', -10, -6.3, 0, { color: 'plum' }], ['bed', -7.4, -6.3, 0, { color: 'midnight' }], ['shelf', 9, -7.6, 0, {}], ['painting', 0, -7.85, 0, { color: 'plum' }], ['sofa', 4, 2, Math.PI, { color: 'plum' }], ['rug', 4, 0.5, 0, { color: 'plum' }], ['table', 4, -2, 0, { color: 'cream' }], ['lamp', 11, 7, 0, {}], ['lamp', -11, 7, 0, {}], ['plant', 11, -6.8, 0, {}]],
    spots: { bed: [-8.7, -4.9] } },
  diner: { name: 'Tidewater Kitchen', w: 16, d: 12, h: 4.4, wall: 'cream', floor: 'sand', trim: 'teal',
    furniture: [['plant', -7.2, 5.2, 0, { color: 'teal' }], ['plant', 7.2, 5.2, 0, {}], ['lamp', -7.2, 2.2, 0, {}]],
    spots: {} },
  museum: { name: 'Marrow Archive', w: 14, d: 11, h: 5, wall: 'lilac', floor: 'midnight', trim: 'mustard',
    furniture: [['researchDesk', 0, -4, 0, {}], ['shelf', -5.5, -4.6, 0, {}], ['shelf', 5.5, -4.6, 0, {}], ['tablet', -3.3, -4.5, 0, {}], ['column', 3.3, -4.5, 0, { h: 2 }], ['lamp', -6, 4.5, 0, {}], ['rug', 0, 1, 0, { color: 'plum', color2: 'mustard' }]],
    spots: { desk: [0, -2.8], display: [5, 3.4] } },
};

export class Interiors {
  constructor(game) {
    this.game = game; this.list = {};
    let i = 0;
    for (const [id, def] of Object.entries(INTERIORS)) this.build(id, def, i++);
    // doors from the outside world
    for (const b of BUILDINGS) {
      const ent = game.world.buildings[b.id];
      game.interactions.add({ id: 'door_' + b.id, pos: () => ({ x: ent.door.x, y: ent.y, z: ent.door.z }), r: 2.6,
        label: (p) => (b.interior ? (this.isOpen(b.interior) ? `Enter ${b.name}` : `${b.name} – closed`) : (p.knocked === b.id ? null : `Knock – ${b.name}`)),
        act: (p) => { if (b.interior) { if (this.isOpen(b.interior)) this.enter(p, b.interior); else game.toast(p, `${b.name} opens at ${this.list[b.interior].open[0]}:00.`); } else { p.knocked = b.id; game.npcs.knock(p, b.id); setTimeout(() => (p.knocked = null), 4000); } } });
    }
  }
  get(id) { return this.list[id]; }
  isOpen(id) { const it = this.list[id]; if (!it) return false; const h = this.game.state.hour; return it.always || it.def.house || (h >= it.open[0] && h < it.open[1]); }
  baseGround(loc) { const it = this.list[loc]; if (it) return it.floorY; return this.game.dungeon.baseGround(loc); }
  build(id, def, index) {
    const g = this.game;
    const ox = INTERIOR_ORIGIN[0] + index * 40, oz = INTERIOR_ORIGIN[2];
    const root = group(g.scene, { p: [ox, 0, oz], name: 'interior_' + id });
    const { w, d, h } = def;
    const surf = { wall: [], floor: [], trim: [], lines: [] };
    surf.floor.push(part(root, roundedBox(w, 0.4, d, 0.1), M('wood', def.floor), { p: [0, -0.2, 0] }));
    surf.lines = [];
    for (let k = 0; k < 6; k++) surf.lines.push(part(root, roundedBox(w - 0.4, 0.02, 0.06, 0.01), M('wood', 'clay'), { p: [0, 0.005, -d / 2 + (k + 0.5) * d / 6], cast: false }));
    const wallM = M('porcelain', def.wall), trimM = M('enamel', def.trim);
    const sides = { back: [], left: [], right: [], front: [], top: [] };
    const wall = (x, z, ww, dd, side) => { const m = part(root, roundedBox(ww, h, dd, 0.12), wallM, { p: [x, h / 2, z] }); m.castShadow = false; surf.wall.push(m); sides[side].push(m); };
    wall(0, -d / 2 - 0.2, w + 0.8, 0.4, 'back'); wall(-w / 2 - 0.2, 0, 0.4, d, 'left'); wall(w / 2 + 0.2, 0, 0.4, d, 'right');
    wall(-w / 4 - 0.6, d / 2 + 0.2, w / 2 - 1.2, 0.4, 'front'); wall(w / 4 + 0.6, d / 2 + 0.2, w / 2 - 1.2, 0.4, 'front');
    const lintel = part(root, roundedBox(2.6, h - 2.8, 0.4, 0.1), wallM, { p: [0, 2.8 + (h - 2.8) / 2, d / 2 + 0.2] }); lintel.castShadow = false; surf.wall.push(lintel); sides.front.push(lintel);
    const ceil = part(root, roundedBox(w + 0.8, 0.3, d + 0.8, 0.1), M('porcelain', 'cream'), { p: [0, h + 0.15, 0] }); ceil.castShadow = false; sides.top.push(ceil);
    for (const [x, z, ww, dd] of [[0, -d / 2 + 0.02, w, 0.1], [0, d / 2 - 0.02, w, 0.1], [-w / 2 + 0.02, 0, 0.1, d], [w / 2 - 0.02, 0, 0.1, d]]) surf.trim.push(part(root, roundedBox(ww, 0.3, dd, 0.05), trimM, { p: [x, 0.15, z], cast: false }));
    for (const s of [-1, 1]) for (const z of [-d / 4, d / 4]) { // glowing windows (sky/lamplight)
      sides[s < 0 ? 'left' : 'right'].push(part(root, roundedBox(0.12, 1.6, 1.4, 0.1), glowM('#CFE6EC', 'window'), { p: [s * (w / 2 - 0.02), 2.0, z], cast: false }));
      sides[s < 0 ? 'left' : 'right'].push(part(root, roundedBox(0.16, 1.8, 1.6, 0.1), M('brass'), { p: [s * (w / 2 + 0.01), 2.0, z], cast: false }));
    }
    for (const x of [-w / 4, w / 4]) { part(root, sphere(0.35, 16, 12), glowM('butter', 'ilamp'), { p: [x, h - 0.5, 0], cast: false }); part(root, cyl(0.02, 0.02, 0.4, 6), M('brass'), { p: [x, h - 0.15, 0], cast: false }); }
    // door frame
    const frame = part(root, roundedBox(2.6, 2.9, 0.2, 0.08), trimM, { p: [0, 1.45, d / 2 + 0.45], cast: false }); surf.trim.push(frame); sides.front.push(frame);
    sides.front.push(part(root, roundedBox(2.0, 2.6, 0.1, 0.08), M('glass', 'butter'), { p: [0, 1.3, d / 2 + 0.5], cast: false }));
    const col = g.world.col;
    const add = (c) => col.add({ ...c, x: c.x + ox, z: c.z + oz, loc: id });
    add({ type: 'box', x: 0, z: -d / 2 - 0.6, hx: w, hz: 0.6, y0: -2, y1: h + 1 });
    add({ type: 'box', x: -w / 2 - 0.6, z: 0, hx: 0.6, hz: d, y0: -2, y1: h + 1 });
    add({ type: 'box', x: w / 2 + 0.6, z: 0, hx: 0.6, hz: d, y0: -2, y1: h + 1 });
    add({ type: 'box', x: -w / 4 - 0.6, z: d / 2 + 0.6, hx: w / 4, hz: 0.6, y0: -2, y1: h + 1 });
    add({ type: 'box', x: w / 4 + 0.6, z: d / 2 + 0.6, hx: w / 4, hz: 0.6, y0: -2, y1: h + 1 });
    add({ type: 'box', x: 0, z: d / 2 + 1.4, hx: 1.6, hz: 0.6, y0: -2, y1: h + 1 });
    const fx = new THREE.Group(); root.add(fx);
    for (const [type, x, z, rot, cfg] of def.furniture) {
      if ((id === 'home' || def.house) && ['sofa', 'rug', 'table', 'lamp', 'plant', 'chair'].includes(type)) continue; // arranged by HomeDecor
      const p = createProp(type, cfg); p.position.set(x, 0, z); p.rotation.y = rot; fx.add(p);
      const r = { bed: [0.85, 1.15, 0.7], sofa: [1.05, 0.5, 0.9], table: [0.75, 0.75, 0.85], shelf: [0.75, 0.25, 2], stove: [0.55, 0.4, 1], cabinet: [0.65, 0.35, 1.9], counter: [1.25, 0.4, 1.1], workbench: [1.15, 0.55, 1.1], board: [1.1, 0.3, 2.5], crate: [0.45, 0.45, 0.75], barrel: [0.45, 0.45, 0.95], researchDesk: [0.95, 0.5, 1.2], tablet: [0.8, 0.3, 2.3], column: [0.55, 0.55, 3] }[type];
      if (r) add({ type: 'box', x, z, hx: r[0], hz: r[1], rot, y0: -1, y1: r[2], walkable: type === 'crate' || type === 'bed' || type === 'table' });
    }
    bakeStatic(fx);
    const it = { id, def, root, origin: new THREE.Vector3(ox, 0, oz), floorY: 0, ceiling: h, spawn: { x: ox, z: oz + d / 2 - 2.2 }, slots: {}, open: [7, 22], always: ['home', 'workshop', 'diner'].includes(id), surf, sides };
    if (id === 'museum') it.open = [8, 21]; if (id === 'hall') it.open = [7, 18]; if (id === 'cafe') it.open = [6, 22]; if (id === 'store') it.open = [8, 20];
    this.list[id] = it;
    g.interactions.add({ id: 'exit_' + id, loc: id, pos: { x: ox, y: 0, z: oz + d / 2 - 0.2 }, r: 1.7, label: () => 'Go outside', act: (p) => this.exit(p) });
    const spot = (k) => { const s = def.spots && def.spots[k]; return s ? { x: ox + s[0], y: 0, z: oz + s[1] } : null; };
    it.spot = spot;
    return it;
  }
  /** Place a constructed module (research desk, fabricator, forge) into the workshop. */
  setModule(type, on = true) {
    const it = this.list.workshop, s = it.def.slots[type];
    if (!s) return;
    if (it.slots[type]) { it.root.remove(it.slots[type]); it.slots[type] = null; }
    if (!on) return;
    const p = createProp(type, {}); p.position.set(s[0], 0, s[1]); p.rotation.y = s[2]; it.root.add(p); it.slots[type] = p;
    this.game.world.col.add({ type: 'box', x: it.origin.x + s[0], z: it.origin.z + s[1], hx: 1.0, hz: 0.7, rot: s[2], y0: -1, y1: 1.8, loc: 'workshop' });
  }
  /** Show collected decor on the home's shelves. */
  setDecor(list) {
    const it = this.list.home;
    if (it.decorG) it.root.remove(it.decorG);
    it.decorG = group(it.root);
    list.slice(0, it.def.decorSlots.length).forEach((d, i) => {
      let [x, y, z] = it.def.decorSlots[i];
      if (i === 6 || i === 7) { const tb = this.game.homeDecor && this.game.homeDecor.tableAt(); if (!tb) return; x = tb.x + (i === 6 ? -0.3 : 0.3); z = tb.z; }
      const type = { shell: 'shell', lamp: 'lamp', cog: 'cog', plant: 'plant', painting: 'painting' }[d];
      let o;
      if (type === 'shell') { o = new THREE.Group(); part(o, sphere(0.16, 14, 10), M('ceramic', 'cream'), { s: [1, 0.8, 1.3] }); part(o, torus(0.1, 0.04, 6, 14), M('ceramic', 'coral'), { p: [0, 0.08, 0] }); }
      else if (type === 'cog') { o = new THREE.Group(); const cg = part(o, torus(0.16, 0.06, 8, 20), M('brass'), { r: [0, 0, 0] }); cg.userData.spin = true; part(o, sphere(0.07), glowM('glow', 'ancient')); }
      else if (type === 'lamp') { o = new THREE.Group(); part(o, cyl(0.12, 0.14, 0.3, 12), M('brass')); part(o, sphere(0.1), glowM('ember', 'lamp'), { p: [0, 0.05, 0] }); }
      else if (d === 'feather') { o = new THREE.Group(); part(o, cyl(0.1, 0.12, 0.05, 12), M('brass')); const f = part(o, sphere(0.16, 12, 10), M('ceramic', 'ivory'), { p: [0, 0.32, 0], s: [0.35, 1.6, 0.12], r: [0, 0, 0.25] }); part(o, sphere(0.05, 8, 6), glowM('glow', 'feather'), { p: [0, 0.12, 0] }); }
      else if (d === 'rosette') { o = new THREE.Group(); part(o, cyl(0.16, 0.16, 0.04, 16), M('enamel', 'terracotta'), { p: [0, 0.2, 0], r: [Math.PI / 2, 0, 0] }); part(o, cyl(0.09, 0.09, 0.05, 14), M('brass'), { p: [0, 0.2, 0.01], r: [Math.PI / 2, 0, 0] }); for (const sx of [-1, 1]) part(o, roundedBox(0.07, 0.2, 0.02, 0.01), M('enamel', 'teal'), { p: [sx * 0.05, 0.05, 0], r: [0, 0, sx * 0.25] }); }
      else if (d === 'orrery') { o = new THREE.Group(); part(o, cyl(0.12, 0.15, 0.05, 16), M('brass')); part(o, cyl(0.015, 0.015, 0.3, 6), M('brass'), { p: [0, 0.17, 0] }); part(o, sphere(0.07, 14, 10), glowM('#E8B84B', 'orrsun'), { p: [0, 0.32, 0] }); const ring = new THREE.Group(); ring.position.y = 0.32; ring.userData.spin = true; o.add(ring); part(ring, torus(0.2, 0.008, 6, 28), M('brass'), { r: [Math.PI / 2, 0, 0] }); part(ring, sphere(0.04, 10, 8), M('enamel', 'teal'), { p: [0.2, 0, 0] }); part(ring, sphere(0.03, 10, 8), M('enamel', 'terracotta'), { p: [-0.13, 0, 0.15] }); }
      else if (d === 'globe') { o = new THREE.Group(); part(o, cyl(0.1, 0.13, 0.05, 14), M('brass')); part(o, sphere(0.17, 18, 14), M('ceramic', 'sky'), { p: [0, 0.24, 0] }); part(o, torus(0.2, 0.012, 6, 28), M('brass'), { p: [0, 0.24, 0], r: [0.4, 0, 0] }).userData.spin = true; part(o, sphere(0.06, 10, 8), M('ceramic', 'moss'), { p: [0.1, 0.32, 0.08] }); }
      else if (d === 'trophy') { o = new THREE.Group(); part(o, lathe([[0.12, 0], [0.12, 0.05], [0.04, 0.08], [0.03, 0.2], [0.14, 0.32], [0.16, 0.42], [0.001, 0.42]], 18, 'trophy'), M('brass')); for (const sx of [-1, 1]) part(o, torus(0.06, 0.014, 6, 12), M('brass'), { p: [sx * 0.16, 0.34, 0], r: [0, Math.PI / 2, 0] }); }
      else if (d === 'crest') { o = new THREE.Group(); part(o, roundedBox(0.36, 0.42, 0.05, 0.08), M('enamel', 'midnight'), { p: [0, 0.24, 0] }); part(o, torus(0.11, 0.025, 8, 20), M('brass'), { p: [0, 0.27, 0.03] }); part(o, sphere(0.05, 10, 8), glowM('glow', 'ancient'), { p: [0, 0.27, 0.04] }); }
      else o = createProp(type, {}), o.scale.setScalar(type === 'painting' ? 0.7 : 0.6);
      o.position.set(x, y, z); it.decorG.add(o);
    });
  }
  /** Dollhouse cutaway: hide the walls (and ceiling) standing between this view's camera and the room. */
  cutaway(loc, cp) {
    const it = this.list[loc]; if (!it) return;
    const { w, d, h } = it.def, lx = cp.x - it.origin.x, lz = cp.z - it.origin.z;
    const vis = { back: lz > -d / 2, left: lx > -w / 2, right: lx < w / 2, front: lz < d / 2, top: cp.y < h };
    for (const k in vis) for (const m of it.sides[k]) m.visible = vis[k];
  }
  enter(p, id) {
    const it = this.list[id];
    if (p.carry && id !== 'workshop') { this.game.toast(p, 'Put the cargo down first.'); return; }
    p.outside = { x: p.pos.x, z: p.pos.z, yaw: p.yaw };
    p.teleport(it.spawn.x, it.floorY, it.spawn.z, id, Math.PI);
    this.game.audio.sfx('door', p.pos);
    this.game.toast(p, it.def.name);
    this.game.bus.emit('enter', { p, id });
  }
  exit(p) {
    const b = Object.values(this.game.world.buildings).find((e) => e.def.interior === p.loc);
    const d = b ? b.door : { x: 0, z: 0 };
    const yaw = b ? b.doorFace : 0;
    p.teleport(d.x + Math.sin(yaw) * 0.8, this.game.world.height(d.x, d.z) + 0.3, d.z + Math.cos(yaw) * 0.8, 'world', yaw);
    this.game.audio.sfx('door', p.pos);
  }
  update(dt) {
    const deco = this.list.home.decorG; if (!deco) return;
    // the spinning pieces are gathered once a second rather than walking the whole room every frame
    this._spinT = (this._spinT || 0) - dt;
    if (this._spinT <= 0 || !this._spin) { this._spinT = 1; const L = (this._spin = []); deco.traverse((o) => { if (o.userData.spin) L.push(o); }); }
    for (const o of this._spin) o.rotation.z += dt * 0.5;
  }
}
