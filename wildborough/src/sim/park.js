// Wildborough Community Park: a levelled green east of the harbour road.
//  • Tennis and pickleball courts with a coach each (sim/courts.js).
//  • The animal park: a paddock of sheep, goats, a pig, hens and rabbits. Pet them, feed them from the dispenser,
//    and friends give little gifts (eggs, milk, wool, clover, truffles).
//  • A swing set (jump to leap off), an ice-cream kiosk, benches and a gate.
import * as THREE from 'three';
import { COMMONS } from '../world/layout.js';
import { Court } from './courts.js';
import { Golf } from './golf.js';
import { Balloon } from './balloon.js';
import { Busk } from './busk.js';
import { Agility } from './agility.js';
import { Bandstand } from './bandstand.js';
import { createProp } from '../gen/props.js';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus, cone } from '../gen/geo.js';
import { clamp, dampAngle, fmtMoney } from '../core/util.js';
import { ITEMS } from '../data/items.js';

// kind → [names, gift item, gift word]
const KINDS = {
  sheep: { icon: '🐑', gift: 'wool', speed: 0.9, r: 0.55 },
  goat: { icon: '🐐', gift: 'milk', speed: 1.2, r: 0.5 },
  pig: { icon: '🐖', gift: 'truffle', speed: 0.9, r: 0.55 },
  hen: { icon: '🐔', gift: 'egg', speed: 1.1, r: 0.28 },
  rabbit: { icon: '🐇', gift: 'clover', speed: 1.6, r: 0.25 },
};
const ROSTER = [['sheep', 'Dumpling'], ['sheep', 'Marshmallow'], ['goat', 'Biscuit'], ['goat', 'Nettle'], ['pig', 'Truffle'], ['hen', 'Henrietta'], ['hen', 'Pepper'], ['hen', 'Custard'], ['rabbit', 'Thimble'], ['rabbit', 'Clove']];
const FLAVOURS = ['sea-salt caramel', 'glowberry ripple', 'honey and clover', 'mint leaf', 'strawbell swirl', 'toasted chestnut'];

function legs(g, pts, h, r, color) { const out = []; for (const [x, z] of pts) { const piv = group(g, { p: [x, h, z] }); part(piv, cyl(r, r * 0.85, h, 8), M('ceramic', color), { p: [0, -h / 2, 0] }); out.push(piv); } return out; }
function makeAnimal(kind, i) {
  const g = new THREE.Group(), a = { g, legs: [], head: null };
  if (kind === 'sheep') {
    const wool = M('porcelain', i % 2 ? 'cream' : 'white');
    part(g, sphere(0.42, 16, 12), wool, { p: [0, 0.62, 0], s: [1, 0.9, 1.3] });
    for (let k = 0; k < 7; k++) { const an = k * 0.9; part(g, sphere(0.2, 10, 8), wool, { p: [Math.cos(an) * 0.3, 0.72 + Math.sin(k * 2.1) * 0.12, Math.sin(an) * 0.42] }); }
    a.head = group(g, { p: [0, 0.74, 0.58] }); part(a.head, sphere(0.17, 12, 10), M('ceramic', 'charcoal'), { s: [0.9, 1, 1.2] });
    for (const s of [-1, 1]) { part(a.head, sphere(0.07, 8, 6), M('ceramic', 'charcoal'), { p: [s * 0.17, 0.04, -0.03], s: [1.4, 0.5, 0.8] }); part(a.head, sphere(0.025, 6, 5), M('porcelain', 'white'), { p: [s * 0.08, 0.05, 0.16] }); }
    part(a.head, sphere(0.12, 10, 8), wool, { p: [0, 0.14, -0.04] });
    a.legs = legs(g, [[-0.2, 0.32], [0.2, 0.32], [-0.2, -0.32], [0.2, -0.32]], 0.36, 0.05, 'charcoal');
  } else if (kind === 'goat') {
    const m = M('ceramic', i % 2 ? 'bone' : 'clay');
    part(g, sphere(0.34, 16, 12), m, { p: [0, 0.62, 0], s: [0.9, 0.85, 1.45] });
    a.head = group(g, { p: [0, 0.92, 0.5] }); part(a.head, sphere(0.15, 12, 10), m, { s: [0.85, 1, 1.25] });
    part(a.head, sphere(0.07, 8, 6), M('porcelain', 'cream'), { p: [0, -0.05, 0.17] });
    for (const s of [-1, 1]) { part(a.head, cone(0.035, 0.2, 8), M('brass'), { p: [s * 0.07, 0.19, -0.05], r: [-0.5, 0, s * 0.2] }); part(a.head, sphere(0.06, 8, 6), m, { p: [s * 0.16, 0.03, -0.04], s: [1.5, 0.4, 0.8] }); part(a.head, sphere(0.025, 6, 5), M('ink'), { p: [s * 0.09, 0.05, 0.12] }); }
    part(a.head, cone(0.03, 0.14, 6), M('porcelain', 'cream'), { p: [0, -0.2, 0.1], r: [Math.PI, 0, 0] });
    part(g, sphere(0.06, 8, 6), m, { p: [0, 0.78, -0.5], s: [0.6, 1.4, 0.6] });
    a.legs = legs(g, [[-0.16, 0.34], [0.16, 0.34], [-0.16, -0.34], [0.16, -0.34]], 0.42, 0.04, 'charcoal');
  } else if (kind === 'pig') {
    const m = M('porcelain', 'rose');
    part(g, sphere(0.42, 16, 12), m, { p: [0, 0.52, 0], s: [1, 0.88, 1.35] });
    a.head = group(g, { p: [0, 0.58, 0.55] }); part(a.head, sphere(0.2, 12, 10), m);
    part(a.head, cyl(0.09, 0.1, 0.1, 12), M('ceramic', 'coral'), { p: [0, -0.03, 0.2], r: [Math.PI / 2, 0, 0] });
    for (const s of [-1, 1]) { part(a.head, cone(0.07, 0.12, 6), m, { p: [s * 0.12, 0.2, -0.02], r: [0.3, 0, s * -0.4] }); part(a.head, sphere(0.025, 6, 5), M('ink'), { p: [s * 0.09, 0.07, 0.17] }); }
    part(g, torus(0.06, 0.02, 6, 12), m, { p: [0, 0.62, -0.58], r: [0, Math.PI / 2, 0] });
    a.legs = legs(g, [[-0.2, 0.32], [0.2, 0.32], [-0.2, -0.32], [0.2, -0.32]], 0.24, 0.06, 'coral');
  } else if (kind === 'hen') {
    const m = M('porcelain', ['white', 'rust', 'butter'][i % 3]);
    part(g, sphere(0.2, 14, 10), m, { p: [0, 0.3, 0], s: [1, 0.95, 1.25] });
    part(g, sphere(0.12, 8, 6), m, { p: [0, 0.4, -0.22], s: [0.5, 1.2, 0.9], r: [0.5, 0, 0] });
    a.head = group(g, { p: [0, 0.5, 0.17] }); part(a.head, sphere(0.1, 10, 8), m);
    part(a.head, cone(0.035, 0.09, 6), M('enamel', 'mustard'), { p: [0, -0.01, 0.12], r: [Math.PI / 2, 0, 0] });
    part(a.head, sphere(0.05, 8, 6), M('enamel', 'terracotta'), { p: [0, 0.1, 0.01], s: [0.5, 1, 1.3] });
    for (const s of [-1, 1]) part(a.head, sphere(0.018, 6, 5), M('ink'), { p: [s * 0.06, 0.03, 0.07] });
    a.legs = legs(g, [[-0.07, 0], [0.07, 0]], 0.16, 0.014, 'mustard');
  } else {
    const m = M('porcelain', i % 2 ? 'stone' : 'bone');
    part(g, sphere(0.19, 14, 10), m, { p: [0, 0.2, 0], s: [1, 0.95, 1.3] });
    a.head = group(g, { p: [0, 0.34, 0.2] }); part(a.head, sphere(0.11, 10, 8), m);
    for (const s of [-1, 1]) { part(a.head, sphere(0.045, 8, 6), m, { p: [s * 0.05, 0.19, -0.03], s: [0.6, 2.6, 0.4], r: [-0.2, 0, s * 0.15] }); part(a.head, sphere(0.018, 6, 5), M('ink'), { p: [s * 0.07, 0.03, 0.08] }); }
    part(a.head, sphere(0.02, 6, 5), M('ceramic', 'rose'), { p: [0, 0, 0.11] });
    part(g, sphere(0.07, 8, 6), M('porcelain', 'white'), { p: [0, 0.2, -0.26] });
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return a;
}

export class Park {
  constructor(game) {
    this.game = game;
    const W = game.world, H = (x, z) => W.height(x, z), C = COMMONS, col = W.col;
    this.courts = { tennis: new Court(game, 'tennis', C.tennis), pickle: new Court(game, 'pickle', C.pickle) };
    this.golf = new Golf(game); this.balloon = new Balloon(game); this.busk = new Busk(game); this.agility = new Agility(game); this.band = new Bandstand(game);
    // ---- gate with a painted sign
    const [gx, gz] = C.gate, gy = H(gx, gz), gate = group(game.scene, { p: [gx, gy, gz], r: [0, Math.atan2(C.hub[0] - gx, C.hub[1] - gz), 0] });
    for (const s of [-1, 1]) { part(gate, cyl(0.16, 0.2, 3.6, 12), M('enamel', 'cream'), { p: [s * 2.6, 1.8, 0] }); part(gate, sphere(0.24, 12, 10), M('brass'), { p: [s * 2.6, 3.7, 0] }); col.add({ type: 'circle', x: gx + Math.cos(gate.rotation.y) * s * 2.6, z: gz - Math.sin(gate.rotation.y) * s * 2.6, r: 0.25, y0: gy - 1, y1: gy + 4 }); }
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 384; const x2 = cv.getContext('2d'); x2.scale(4, 4);
    x2.fillStyle = '#2F6F62'; x2.fillRect(0, 0, 512, 96); x2.strokeStyle = '#E8C56A'; x2.lineWidth = 6; x2.strokeRect(6, 6, 500, 84);
    x2.fillStyle = '#FAF6EE'; x2.font = '700 44px Georgia, serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText('COMMUNITY PARK', 256, 50);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const board = new THREE.Mesh(roundedBox(5.4, 0.95, 0.12, 0.05), [M('enamel', 'pine'), M('enamel', 'pine'), M('enamel', 'pine'), M('enamel', 'pine'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })]);
    board.position.set(0, 3.25, 0); gate.add(board);
    // ---- ice-cream kiosk
    const [kx, kz] = C.kiosk, ky = H(kx, kz), kiosk = createProp('stall', { goods: [['rose', 0.095], ['mint', 0.095], ['butter', 0.095]] }); kiosk.position.set(kx, ky, kz); kiosk.rotation.y = Math.PI / 2; game.scene.add(kiosk);
    part(kiosk, cone(0.22, 0.6, 12), M('ceramic', 'honey'), { p: [0, 3.18, 0], r: [Math.PI, 0, 0] });
    for (const [dy, c2] of [[3.56, 'rose'], [3.81, 'mint'], [4.02, 'butter']]) part(kiosk, sphere(0.24 - (dy - 3.56) * 0.12, 16, 12), M('porcelain', c2), { p: [0, dy, 0] });
    col.add({ type: 'box', x: kx, z: kz, hx: 0.7, hz: 1.3, y0: ky - 1, y1: ky + 1.1 });
    game.interactions.add({ id: 'icecream', pos: { x: kx + 1.5, y: ky, z: kz }, r: 2.2, prio: 0.3, label: () => `🍦 Buy an ice cream · ${fmtMoney(6)}`, act: (p) => this.iceCream(p) });
    // ---- animal park
    const P = C.paddock, py = H((P.x0 + P.x1) / 2, (P.z0 + P.z1) / 2); this.py = py;
    const fence = (x, z, rot) => { const f = createProp('fence', { color: 'cream' }); f.position.set(x, py - 0.05, z); f.rotation.y = rot; game.scene.add(f); };
    for (let x = P.x0 + 1.5; x < P.x1; x += 3) { fence(x, P.z0, 0); fence(x, P.z1, 0); }
    for (let z = P.z0 + 1.5; z < P.z1; z += 3) { fence(P.x1, z, Math.PI / 2); if (Math.abs(z - 85) > 2) fence(P.x0, z, Math.PI / 2); }
    const wall = (x, z, hx, hz) => col.add({ type: 'box', x, z, hx, hz, y0: py - 1, y1: py + 1.1 });
    wall((P.x0 + P.x1) / 2, P.z0, (P.x1 - P.x0) / 2, 0.12); wall((P.x0 + P.x1) / 2, P.z1, (P.x1 - P.x0) / 2, 0.12); wall(P.x1, (P.z0 + P.z1) / 2, 0.12, (P.z1 - P.z0) / 2);
    wall(P.x0, (P.z0 + 83.4) / 2, 0.12, (83.4 - P.z0) / 2); wall(P.x0, (P.z1 + 86.6) / 2, 0.12, (P.z1 - 86.6) / 2);
    const barn = group(game.scene, { p: [P.x1 - 3.2, py, P.z0 + 2.6] });
    part(barn, roundedBox(4.4, 2.4, 3.2, 0.12), M('enamel', 'terracotta'), { p: [0, 1.2, 0] });
    part(barn, roundedBox(4.3, 0.9, 1.7, 0.1), M('enamel', 'terracotta'), { p: [0, 2.75, 0] });
    for (const sd of [-1, 1]) part(barn, roundedBox(4.9, 0.14, 2.35, 0.05), M('roof', 'midnight'), { p: [0, 2.95, sd * 0.92], r: [sd * 0.62, 0, 0] });
    part(barn, roundedBox(5.0, 0.16, 0.3, 0.06), M('brass'), { p: [0, 3.62, 0] });
    part(barn, roundedBox(1.3, 1.6, 0.1, 0.3), M('ink'), { p: [-0.6, 0.8, 1.6] });
    for (const s of [-1, 1]) part(barn, roundedBox(0.1, 1.7, 0.12, 0.03), M('porcelain', 'cream'), { p: [-0.6 + s * 0.7, 0.85, 1.62] });
    part(barn, roundedBox(0.8, 0.6, 0.08, 0.08), M('porcelain', 'cream'), { p: [1.2, 1.5, 1.62] });
    col.add({ type: 'box', x: P.x1 - 3.2, z: P.z0 + 2.6, hx: 2.2, hz: 1.6, y0: py - 1, y1: py + 3 });
    const trough = group(game.scene, { p: [P.x0 + 7, py, P.z1 - 2] }); part(trough, roundedBox(2.2, 0.4, 0.7, 0.1), M('wood', 'clay'), { p: [0, 0.3, 0] }); part(trough, roundedBox(1.9, 0.06, 0.5, 0.02), M('glass', '#7FB8C4'), { p: [0, 0.48, 0], cast: false });
    col.add({ type: 'box', x: P.x0 + 7, z: P.z1 - 2, hx: 1.1, hz: 0.35, y0: py - 1, y1: py + 0.55 });
    for (const [hx, hz] of [[P.x1 - 7.5, P.z0 + 1.6], [P.x1 - 8.6, P.z0 + 1.9]]) { part(game.scene, roundedBox(1.0, 0.7, 0.7, 0.12), M('ceramic', 'honey'), { p: [hx, py + 0.33, hz], r: [0, 0.3, 0] }); col.add({ type: 'box', x: hx, z: hz, hx: 0.5, hz: 0.35, y0: py - 1, y1: py + 0.7 }); }
    // feed dispenser by the gate
    const dx = P.x0 - 1.2, dz = 87.6, disp = group(game.scene, { p: [dx, py, dz] });
    part(disp, cyl(0.12, 0.2, 1.0, 10), M('enamel', 'midnight'), { p: [0, 0.5, 0] }); part(disp, sphere(0.36, 16, 12), M('glass', 'butter'), { p: [0, 1.3, 0] });
    part(disp, sphere(0.28, 12, 10), M('ceramic', 'honey'), { p: [0, 1.2, 0], s: [1, 0.7, 1] }); part(disp, cyl(0.22, 0.26, 0.2, 14), M('enamel', 'terracotta'), { p: [0, 1.0, 0] }); part(disp, cyl(0.2, 0.1, 0.12, 14), M('brass'), { p: [0, 1.68, 0] });
    col.add({ type: 'circle', x: dx, z: dz, r: 0.3, y0: py - 1, y1: py + 1.7 });
    game.interactions.add({ id: 'feedDisp', pos: { x: dx - 0.9, y: py, z: dz }, r: 1.9, prio: 0.35, label: () => `🌾 Animal feed · ${fmtMoney(3)} for 5 handfuls`, act: (p) => this.buyFeed(p) });
    // the animals
    this.animals = ROSTER.map(([kind, name], i) => {
      const a = makeAnimal(kind, i); game.scene.add(a.g);
      const an = { id: kind + i, kind, name, K: KINDS[kind], ...a, x: P.x0 + 3 + (i * 3.7) % (P.x1 - P.x0 - 6), z: P.z0 + 3 + (i * 5.3) % (P.z1 - P.z0 - 6), yaw: i * 1.3, t: i * 0.7, state: 'idle', wait: 1 + i * 0.4, tx: 0, tz: 0, hop: 0, sp: 0 };
      game.interactions.add({ id: 'animal_' + an.id, pos: () => ({ x: an.x, y: py, z: an.z }), r: 1.9, prio: 0.45,
        label: (p) => { const r = this.rec(an), hearts = '♥'.repeat(Math.min(5, Math.floor(r.love / 2))); return (p.rec.inv.feed ? `Feed ${name}` : `Pet ${name}`) + ` ${an.K.icon}${hearts ? ' ' + hearts : ''}`; }, act: (p) => this.pet(p, an) });
      return an;
    });
    // ---- swings
    const [sx, sz] = C.swings, sy = H(sx, sz); this.swingY = sy;
    const frame = group(game.scene, { p: [sx, sy, sz] });
    for (const s of [-1, 1]) for (const f of [-1, 1]) part(frame, cyl(0.07, 0.08, 3.4, 10), M('enamel', 'teal'), { p: [f * 0.75, 1.6, s * 2.1], r: [0, 0, f * 0.42] });
    part(frame, cyl(0.07, 0.07, 4.4, 10), M('enamel', 'teal'), { p: [0, 3.1, 0], r: [Math.PI / 2, 0, 0] });
    for (const s of [-1, 1]) col.add({ type: 'circle', x: sx, z: sz + s * 2.1, r: 0.3, y0: sy - 1, y1: sy + 3.2 });
    this.seats = [-0.9, 0.9].map((oz, i) => {
      const piv = group(frame, { p: [0, 3.1, oz] });
      for (const s of [-1, 1]) part(piv, cyl(0.015, 0.015, 2.5, 5), M('brass'), { p: [0, -1.25, s * 0.35], cast: false });
      part(piv, roundedBox(0.36, 0.06, 0.82, 0.03), M('wood', i ? 'coral' : 'mustard'), { p: [0, -2.52, 0] });
      const seat = { i, piv, z: sz + oz, rider: null, th: 0, t: 0, amp: 0 };
      game.interactions.add({ id: 'swing' + i, pos: { x: sx, y: sy, z: sz + oz }, r: 1.7, prio: 0.3, label: (p) => (seat.rider || p.emote === 'swing' ? null : 'Have a go on the swing'), act: (p) => this.mount(p, seat) });
      return seat;
    });
    // ---- slide + roundabout
    const SLX = 33, SLZ = 92, sly = H(SLX, SLZ); this.slide = { x: SLX, z: SLZ, y: sly, riders: [] };
    const sl = group(game.scene, { p: [SLX, sly, SLZ] });
    for (const sd of [-1, 1]) { part(sl, cyl(0.06, 0.07, 2.5, 8), M('enamel', 'coral'), { p: [-0.25, 1.25, sd * 0.42] }); part(sl, cyl(0.05, 0.05, 2.7, 8), M('enamel', 'coral'), { p: [-1.0, 1.2, sd * 0.42], r: [0, 0, -0.42] }); part(sl, roundedBox(4.1, 0.34, 0.06, 0.03), M('enamel', 'mustard'), { p: [1.85, 1.3, sd * 0.42], r: [0, 0, -0.52] }); }
    for (let i = 0; i < 6; i++) part(sl, roundedBox(0.3, 0.05, 0.8, 0.02), M('wood', 'honey'), { p: [-1.5 + i * 0.2, 0.35 + i * 0.36, 0] });
    part(sl, roundedBox(0.9, 0.08, 0.9, 0.03), M('wood', 'honey'), { p: [0.0, 2.3, 0] });
    part(sl, roundedBox(4.1, 0.06, 0.8, 0.02), M('enamel', 'butter'), { p: [1.85, 1.2, 0], r: [0, 0, -0.52], cast: false });
    part(sl, roundedBox(0.8, 0.06, 0.8, 0.02), M('enamel', 'butter'), { p: [3.95, 0.17, 0], cast: false });
    col.add({ type: 'box', x: SLX + 1.2, z: SLZ, hx: 2.6, hz: 0.5, y0: sly - 1, y1: sly + 1.0 });
    game.interactions.add({ id: 'slide', pos: { x: SLX - 2.2, y: sly, z: SLZ }, r: 2.0, prio: 0.3, label: (p) => (p.emote === 'slide' ? null : 'Go down the slide'), act: (p) => { if (game.emotes) game.emotes.stop(p); p.emote = 'slide'; p.slideT = 0; this.slide.riders.push(p); p.ch.face.expression = 'laugh'; p.exprT = 3; game.audio.sfx('boing', p.pos); } });
    const RX = 46.5, RZ = 87.5, ry = H(RX, RZ); this.round = { x: RX, z: RZ, y: ry, a: 0, w: 0, riders: [null, null] };
    const rb = this.round.g = group(game.scene, { p: [RX, ry, RZ] });
    part(rb, cyl(1.5, 1.5, 0.12, 28), M('enamel', 'teal'), { p: [0, 0.32, 0] }); part(rb, cyl(0.12, 0.16, 0.9, 10), M('brass'), { p: [0, 0.75, 0] });
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; part(rb, roundedBox(0.55, 0.13, 1.3, 0.04), M('enamel', i % 2 ? 'mustard' : 'coral'), { p: [Math.sin(a + 0.52) * 0.8, 0.326, Math.cos(a + 0.52) * 0.8], r: [0, a + 0.52, 0], cast: false }); if (i % 2 === 0) { part(rb, cyl(0.03, 0.03, 0.8, 6), M('brass'), { p: [Math.sin(a) * 1.35, 0.78, Math.cos(a) * 1.35] }); part(rb, cyl(0.025, 0.025, 1.35, 6), M('brass'), { p: [Math.sin(a) * 0.68, 1.16, Math.cos(a) * 0.68], r: [Math.PI / 2, 0, -a] }); } }
    part(game.scene, cyl(0.2, 0.3, 0.3, 10), M('darkMetal'), { p: [RX, ry + 0.13, RZ] });
    col.add({ type: 'circle', x: RX, z: RZ, r: 1.55, y0: ry - 1, y1: ry + 0.4 });
    game.interactions.add({ id: 'roundabout', pos: { x: RX, y: ry, z: RZ }, r: 2.9, prio: 0.3, label: (p) => (p.emote === 'spin' || this.round.riders.every(Boolean) ? null : 'Hop on the roundabout'), act: (p) => { if (game.emotes) game.emotes.stop(p); const k = this.round.riders[0] ? 1 : 0; this.round.riders[k] = p; p.emote = 'spin'; p.spinT = 0; p.ch.face.expression = 'laugh'; p.exprT = 4; } });
    game.bus.on('newDay', () => { for (const an of this.animals) { const r = this.rec(an); if (r.love >= 3) r.ready = true; } });
  }
  get data() { const st = this.game.state; const d = st.park || (st.park = {}); d.animals = d.animals || {}; d.wins = d.wins || {}; d.played = d.played || {}; d.paid = d.paid || {}; return d; }
  rec(an) { const A = this.data.animals; return A[an.id] || (A[an.id] = { love: 0, pet: -1, fed: -1, ready: false }); }

  // ------------------------------------------------------------ kiosk + feed
  iceCream(p) {
    const g = this.game; if (g.state.funds < 6) { g.toast(p, `An ice cream is ${fmtMoney(6)}.`); return; }
    g.state.funds -= 6; p.rec.health = Math.min(p.rec.maxHealth, p.rec.health + 2);
    p.ch.face.expression = 'happy'; p.exprT = 3; p.anim.play('celebrate', 1.2); g.audio.sfx('pickup', p.pos);
    g.toast(p, `🍦 One scoop of ${FLAVOURS[Math.floor(Math.random() * FLAVOURS.length)]}. Lovely.`);
    if (g.cozy) g.cozy.tick('icecream');
  }
  buyFeed(p) {
    const g = this.game; if (g.state.funds < 3) { g.toast(p, `Feed is ${fmtMoney(3)}.`); return; }
    g.state.funds -= 3; p.give('feed', 5); g.audio.sfx('coin', p.pos); g.toast(p, '🌾 Five handfuls of feed. The animals have noticed.');
  }
  // ------------------------------------------------------------ animals
  pet(p, an) {
    const g = this.game, r = this.rec(an), day = g.state.day; let msg;
    an.state = 'happy'; an.wait = 1.6; an.hop = 1; an.yaw = Math.atan2(p.pos.x - an.x, p.pos.z - an.z);
    if (p.rec.inv.feed) {
      p.give('feed', -1); p.anim.play('interact', 0.6);
      if (r.fed !== day) { r.fed = day; r.love = Math.min(10, r.love + 1); msg = `${an.name} eats from your hand. ${an.K.icon}`; } else msg = `${an.name} is full, but takes it anyway.`;
    } else {
      p.anim.play('interact', 0.6);
      if (r.pet !== day) { r.pet = day; r.love = Math.min(10, r.love + 1); msg = `${an.name} leans into the fuss. ${an.K.icon}`; g.cozy && g.cozy.tick('animals'); } else msg = `${an.name} is very happy to see you again.`;
    }
    if (r.love >= 3 && (r.ready || r.gift === undefined)) { r.ready = false; r.gift = day; p.give(an.K.gift, 1); msg += ` A gift: ${ITEMS[an.K.gift].name.toLowerCase()}!`; g.audio.sfx('discover'); }
    else g.audio.sfx('pickup', p.pos);
    g.toast(p, msg);
    if (g.tools && g.tools.ring) g.tools.ring({ pos: new THREE.Vector3(an.x, this.py + 0.6, an.z) }, '#E89A8A', 1.1);
    if (r.love === 3 && !r.told) { r.told = true; g.toast(p, `${an.name} is your friend now and will have a little gift for you each morning.`, 'big'); }
  }
  // ------------------------------------------------------------ swings
  mount(p, seat) {
    const g = this.game; if (g.emotes) g.emotes.stop(p);
    seat.rider = p; seat.t = 0; seat.amp = 0.15; p.emote = 'swing'; p.swingSeat = seat; p.vel.set(0, 0, 0);
    p.ch.root.rotation.order = 'YXZ'; p.ch.face.expression = 'happy'; p.exprT = 4;
  }
  dismount(p, seat) {
    seat.rider = null; p.swingSeat = null; p.ch.root.rotation.x = 0;
    const v = Math.cos(seat.t * 2) * seat.amp * 2 * 2.5; // tangential speed along +x
    p.pos.set(COMMONS.swings[0] + Math.sin(seat.th) * 2.5 + Math.sign(v || 1) * 0.5, this.swingY + 0.7 + (1 - Math.cos(seat.th)) * 2.5, seat.z);
    p.vel.set(v * 1.2, 3 + Math.abs(v) * 0.6, 0); p.grounded = false;
    if (seat.counted) seat.counted = false;
  }

  update(dt) {
    const g = this.game, C = COMMONS, P = C.paddock;
    for (const c of Object.values(this.courts)) c.update(dt);
    this.golf.update(dt); this.balloon.update(dt); this.busk.update(dt); this.band.update(dt);
    const near = g.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - C.x, p.pos.z - C.z) < 110);
    // swings
    for (const seat of this.seats) {
      const p = seat.rider;
      if (p && p.emote !== 'swing') { this.dismount(p, seat); continue; }
      if (p) {
        seat.t += dt; seat.amp = Math.min(0.8, seat.amp + dt * 0.14); seat.th = Math.sin(seat.t * 2) * seat.amp;
        const x = C.swings[0] + Math.sin(seat.th) * 2.52, y = this.swingY + 3.1 - Math.cos(seat.th) * 2.49 - 0.46;
        p.pos.set(x, y, seat.z); p.vel.set(0, 0, 0); p.yaw = Math.PI / 2;
        p.ch.root.position.set(x, y, seat.z); p.ch.root.rotation.order = 'YXZ'; p.ch.root.rotation.set(-seat.th, Math.PI / 2, 0); // lean back and forth with the ropes, not side to side
        if (seat.t > 6 && !seat.counted) { seat.counted = true; g.cozy && g.cozy.tick('swing'); }
      } else { seat.th *= Math.max(0, 1 - dt * 0.8); }
      seat.piv.rotation.z = seat.th;
    }
    // slide: up the ladder, a breath at the top, then down
    const SL = this.slide;
    for (const p of SL.riders.slice()) {
      if (p.emote !== 'slide') { SL.riders = SL.riders.filter((q) => q !== p); continue; }
      p.slideT += dt; const t = p.slideT; let x, y, tilt = 0;
      if (t < 1.0) { x = SL.x - 1.5 + t * 1.3; y = SL.y + 0.3 + t * 2.0; } else if (t < 1.5) { x = SL.x; y = SL.y + 2.34; } else { const k = Math.min(1, (t - 1.5) / 1.1), e = k * k * (2 - k); x = SL.x + 0.1 + e * 3.7; y = SL.y + Math.max(0.2, 1.235 - Math.tan(0.52) * (x - SL.x - 1.85)) - 0.05; tilt = x > SL.x + 3.55 ? 0.1 : 0.45; }
      p.pos.set(x, y, SL.z); p.vel.set(0, 0, 0); p.yaw = Math.PI / 2; p.ch.root.position.set(x, y, SL.z); p.slideTilt = (p.slideTilt || 0) + (tilt - (p.slideTilt || 0)) * Math.min(1, dt * 12); p.ch.root.rotation.order = 'YXZ'; p.ch.root.rotation.set(p.slideTilt, Math.PI / 2, 0); // lie along the chute
      if (t > 2.7) { p.slideTilt = 0; p.ch.root.rotation.x = 0; p.emote = null; SL.riders = SL.riders.filter((q) => q !== p); p.pos.set(SL.x + 4.6, SL.y + 0.2, SL.z); p.anim.play('celebrate', 1.2); g.cozy && g.cozy.tick('slide'); }
    }
    // roundabout: spins up while anyone is aboard
    const R = this.round, aboard = R.riders.some(Boolean);
    R.w += ((aboard ? 2.6 : 0) - R.w) * Math.min(1, dt * (aboard ? 0.5 : 0.7)); R.a += R.w * dt; R.g.rotation.y = R.a;
    R.riders.forEach((p, k) => {
      if (!p) return;
      if (p.emote !== 'spin') { R.riders[k] = null; p.pos.set(R.x + Math.sin(R.a + k * Math.PI) * 2.3, R.y + 0.2, R.z + Math.cos(R.a + k * Math.PI) * 2.3); return; }
      p.spinT += dt; const a = R.a + (k ? Math.PI : Math.PI / 3), x = R.x + Math.sin(a) * 1.02, z = R.z + Math.cos(a) * 1.02, y = R.y + 0.392 - 0.46; // on the deck's edge, between the poles
      p.pos.set(x, y, z); p.vel.set(0, 0, 0); p.yaw = a; p.ch.root.position.set(x, y, z); p.ch.root.rotation.y = a;
      if (p.spinT > 6 && !p.spinDone) { p.spinDone = true; g.cozy && g.cozy.tick('swing'); }
    });
    if (!near) return;
    // animals
    for (const an of this.animals) {
      an.t += dt; an.wait -= dt; an.hop = Math.max(0, an.hop - dt * 1.4);
      let fol = null, fd = 7;
      for (const p of g.players) if (p && p.loc === 'world' && p.rec.inv.feed) { const d = Math.hypot(p.pos.x - an.x, p.pos.z - an.z); if (d < fd) { fd = d; fol = p; } }
      let moving = false;
      if (an.state === 'happy') { if (an.wait < 0) an.state = 'idle', an.wait = 1; }
      else if (fol) { an.tx = fol.pos.x; an.tz = fol.pos.z; an.state = 'follow'; }
      else if (an.state === 'follow') { an.state = 'idle'; an.wait = 1; }
      else if (an.state === 'idle' && an.wait < 0) { an.state = 'walk'; an.tx = P.x0 + 1.5 + Math.random() * (P.x1 - P.x0 - 3); an.tz = P.z0 + 1.5 + Math.random() * (P.z1 - P.z0 - 3); }
      if (an.state === 'walk' || an.state === 'follow') {
        const dx = an.tx - an.x, dz = an.tz - an.z, d = Math.hypot(dx, dz), stop = an.state === 'follow' ? 1.3 : 0.3;
        if (d > stop) {
          moving = true; an.yaw = dampAngle(an.yaw, Math.atan2(dx, dz), 5, dt);
          const sp = an.K.speed * (an.state === 'follow' ? 1.5 : 1); an.x += Math.sin(an.yaw) * sp * dt; an.z += Math.cos(an.yaw) * sp * dt;
        } else if (an.state === 'walk') { an.state = 'idle'; an.wait = 2 + Math.random() * 5; }
        else an.yaw = dampAngle(an.yaw, Math.atan2(dx, dz), 5, dt);
      }
      // stay in the paddock, off the barn, and don't stand inside each other
      an.x = clamp(an.x, P.x0 + 0.8, P.x1 - 0.8); an.z = clamp(an.z, P.z0 + 0.8, P.z1 - 0.8);
      if (an.x > P.x1 - 6.2 && an.z < P.z0 + 5) { if (P.x1 - 6.2 - an.x > an.z - (P.z0 + 5)) an.x = P.x1 - 6.2; else an.z = P.z0 + 5; }
      for (const o of this.animals) if (o !== an) { const ex = an.x - o.x, ez = an.z - o.z, ed = Math.hypot(ex, ez), mn = an.K.r + o.K.r; if (ed < mn && ed > 0.001) { an.x += ex / ed * (mn - ed) * 0.5; an.z += ez / ed * (mn - ed) * 0.5; } }
      const small = an.kind === 'rabbit', ph = an.t * (small ? 9 : an.kind === 'hen' ? 12 : 7);
      const bob = moving ? (small ? Math.abs(Math.sin(ph * 0.6)) * 0.16 : Math.abs(Math.sin(ph)) * 0.03) : 0;
      an.g.position.set(an.x, this.py + bob + Math.sin(an.hop * Math.PI) * 0.3 * (an.hop > 0 ? 1 : 0), an.z); an.g.rotation.y = an.yaw;
      an.legs.forEach((l, k) => { l.rotation.x = moving ? Math.sin(ph + (k % 2 ? Math.PI : 0) + (k > 1 ? Math.PI : 0)) * 0.5 : 0; });
      if (an.head) an.head.rotation.x = !moving && an.state === 'idle' && (an.kind === 'hen' || an.kind === 'sheep' || an.kind === 'goat') && Math.sin(an.t * 0.7 + an.x) > 0.3 ? 0.7 + Math.max(0, Math.sin(an.t * (an.kind === 'hen' ? 10 : 3))) * 0.3 : Math.sin(an.t * 1.3) * 0.08;
    }
  }
  hud(p) { return p.court ? p.court.hud(p) : this.golf.hud(p) || this.busk.hud(p) || this.agility.hud(p) || (this.game.pastimes ? this.game.pastimes.hud(p) : '') || (this.game.cottage ? this.game.cottage.hud(p) : ''); }
  rows() {
    const d = this.data, friends = this.animals.filter((an) => this.rec(an).love >= 3).length;
    return [
      { head: 'Community park', label: `🎾 Tennis ${d.wins.tennis || 0} wins · 🏓 Pickleball ${d.wins.pickle || 0} wins`, sub: 'East of the harbour road. Talk to Rafe or Dot at the courts for a match.', fn: () => { for (const p of this.game.players) if (p) p.rec.pin = { x: COMMONS.hub[0], z: COMMONS.hub[1], name: 'Community Park' }; this.game.toast(null, '📍 Community Park pinned on your compass.'); } },
      { label: `⛳ Mini-golf ${d.golf && d.golf.best ? `best ${d.golf.best}` : 'not played yet'} · 🎵 Busking ${d.busk && d.busk.best ? `best ${d.busk.best}%` : 'not played yet'} · 🎈 ${d.flights || 0} balloon flights`, sub: 'The putting green is east of the animal park; the balloon is by the gate; the music stand is at the hub.' },
      { label: `🐾 Pet agility ${d.agility && d.agility.runs ? `${d.agility.runs} runs · ${d.agility.ribbons} rosettes` : 'not run yet'}`, sub: 'South of the paddock. Bring a companion along and cheer them round the course.' },
      { label: `🐑 Animal park · ${friends}/${this.animals.length} friends`, sub: this.animals.map((an) => `${an.name} ${'♥'.repeat(Math.floor(this.rec(an).love / 2)) || '·'}`).join('  ') },
    ];
  }
}
