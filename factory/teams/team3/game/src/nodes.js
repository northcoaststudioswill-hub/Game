// whitcomb. Things you break for scrap and coolant. Hit them like you mean it; they grow back in five minutes.
import * as THREE from 'three';
import { G, emit } from './state.js';
import { NODES } from './mapdata.js';
import { addSolid, removeSolid, clearAt } from './collide.js';
import { Builder, litMaterial } from './shapes.js';
import { give } from './player.js';
import { sfx } from './audio.js';

const HP = 60, BACK = 300, live = [];
// yield for the whole node, by tier
const PAY = { scrap: [0, 12, 22, 36], coolant: [0, 5, 8, 14] };
function look(kind, v) {
  const B = new Builder(), r = i => { const x = Math.sin(v * 37.7 + i * 12.9) * 4375.5; return x - Math.floor(x); };
  if (kind === 'scrap') { // a machine that died sitting down: ribs, plates, one long strut so it reads from far off
    B.block(1.5, .5, 1.1, '#5a5751', { p: [0, .25, 0], r: [0, r(1), .06] }).block(1, .7, .8, '#8b8474', { p: [-.2, .75, .05], r: [.1, r(2) * 2, -.12] });
    for (let i = 0; i < 4; i++) B.block(.12, 1.1 + r(i) * .5, .3, '#3c3e42', { p: [-.55 + i * .36, .9, -.35 + r(i + 5) * .2], r: [-.35, 0, (r(i + 9) - .5) * .5] });
    B.cyl(.07, 2.3, 6, '#c9c2b0', { p: [.55, 1.2, .2], r: [.25, 0, -.42] }).cyl(.3, .24, 8, '#8d7750', { p: [.35, .72, .45], r: [1.2, 0, .3] }).block(.9, .06, .7, '#c9c2b0', { p: [.6, .12, .8], r: [.12, r(3) * 3, .1] });
  } else { // coolant: a split tank with frost growing out of it
    B.cyl(.52, 1.1, 10, '#6f747c', { p: [0, .5, 0], r: [0, 0, 1.35] }).hoop(.54, .06, .12, 10, '#34363a', { p: [0, .5, 0] });
    for (let i = 0; i < 9; i++) { const a = i * .7 + r(i), d = .3 + r(i + 3) * .55, h = .5 + r(i + 6) * .9; B.loft([[0, .13, .13], [h * .7, .09, .09], [h, .01, .01]], 5, '#dfe6ee', { p: [Math.sin(a) * d, .05, Math.cos(a) * d], r: [Math.cos(a) * .4, 0, -Math.sin(a) * .4], glow: .16 }); }
    B.cyl(1.25, .03, 12, '#aab2ba', { p: [0, .02, 0] });
  }
  return B.geometry();
}
export function initNodes(view) {
  const mat = litMaterial(), geo = {};
  for (const n of NODES) {
    const v = n.id.length * 7 + Math.abs(Math.round(n.x)) % 3, key = n.kind + v % 3, g = geo[key] || (geo[key] = look(n.kind, v % 3));
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; const s = .85 + n.amt * .12; m.scale.setScalar(s); m.position.set(n.x, 0, n.z); m.rotation.y = n.x * 3.1 + n.z; view.scene.add(m);
    const o = { ...n, hp: HP, left: 0, paid: 0, m, s, shake: 0, off: 0 }; live.push(o); arm(o);
  }
}
function arm(o) {
  o.hp = HP; o.paid = 0; o.m.visible = true; addSolid('node:' + o.id, { x: o.x, z: o.z, r: o.r * .72, h: 1 });
  G.hittables.set(o.id, { id: o.id, x: o.x, z: o.z, r: o.r, faction: 'world', hit: (dmg) => hit(o, dmg) });
}
function hit(o, dmg) {
  if (o.off > 0) return; o.hp -= Math.max(16, Math.min(60, dmg)); o.shake = 1;
  const all = PAY[o.kind][o.amt], due = Math.round(all * Math.min(1, 1 - o.hp / HP)) - o.paid; o.paid += due; give({ [o.kind]: due }); sfx(o.kind === 'scrap' ? 'clank' : 'ice', { x: o.x, z: o.z });
  emit('node:hit', { id: o.id, kind: o.kind, got: due });
  if (o.hp <= 0) { o.off = BACK; o.m.visible = false; removeSolid('node:' + o.id); G.hittables.delete(o.id); G.fx.dust(o.x, o.z, 12); sfx('break', { x: o.x, z: o.z }); }
}
let slow = 0;
export function updateNodes(dt) {
  for (const o of live) if (o.shake > 0) { o.shake = Math.max(0, o.shake - dt * 5); const k = o.shake, d = .55 + .45 * Math.max(0, o.hp / HP); o.m.scale.set(o.s * (1 + k * .08), o.s * d * (1 - k * .16), o.s * (1 + k * .08)); o.m.rotation.z = Math.sin(k * 20) * .06 * k; }
  if ((slow += dt) < 1) return; const e = slow; slow = 0;
  for (const o of live) if (o.off > 0 && (o.off -= e) <= 0) { // never grow back under somebody or inside their wall
    if (Math.hypot(G.player.x - o.x, G.player.z - o.z) < 12 || !clearAt(o.x, o.z, .8)) o.off = 5; else { o.off = 0; o.m.scale.setScalar(o.s); o.m.rotation.z = 0; arm(o); }
  }
}
