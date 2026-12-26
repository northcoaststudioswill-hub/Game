// whitcomb. Five doors that open only from their far side, and the gate a dead boss opens. Open = the slab falls flat toward the near side.
import * as THREE from 'three';
import { G, emit, dist } from './state.js';
import { DOORS, farSideOf } from './mapdata.js';
import { addSolid, removeSolid, pushOut } from './collide.js';
import { sfx } from './audio.js';
import { toast } from './hud.js';

const looks = new Map(); let view = null;
const M = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });

function slab(d, mats) {
  const L = Math.hypot(d.x2 - d.x1, d.z2 - d.z1), root = new THREE.Group(), hinge = new THREE.Group();
  const add = (parent, m, x, y, z, sx, sy, sz, rz = 0) => { const q = new THREE.Mesh(mats.box, m); q.position.set(x, y, z); q.scale.set(sx, sy, sz); q.rotation.z = rz; q.castShadow = q.receiveShadow = true; parent.add(q); return q; };
  root.position.set(d.x, 0, d.z); root.rotation.y = d.yaw; root.add(hinge); // local +z = far side
  // frame stays, slab hangs on the hinge at floor level
  for (const s of [-1, 1]) { add(root, mats.bone, s * (L / 2 + .25), 2.1, 0, .8, 4.2, 1.5); add(root, mats.steel, s * (L / 2 + .25), 4.35, 0, 1.1, .4, 1.9); }
  add(root, mats.bone, 0, 4.35, 0, L + .6, .6, 1.1);
  const w = L - .16; add(hinge, d.gate ? mats.steel : mats.hull, 0, 1.75, 0, w, 3.4, .34);
  for (let i = 0; i < 4; i++) add(hinge, mats.steel, 0, .5 + i * .85, 0, w * .96, .14, .5);
  add(hinge, mats.bone, 0, 1.75, -.22, .5, 3.2, .1); // near face: one blank rib, no handle
  const bolts = [add(hinge, mats.lamp, 0, 1.6, .3, 1.9, .22, .16), add(hinge, mats.bone, 0, 1.6, .24, 1.1, 1.1, .12, .785)]; // far face: the bolt you throw
  const glow = add(root, mats.lamp, 0, .05, -.1, w * .94, .07, .3); glow.castShadow = false; // light under the door
  view.scene.add(root); return { root, hinge, glow, bolts, k: 0, v: 0 };
}

function apply(id, instant) {
  const s = G.doors.get(id), d = DOORS.find(q => q.id === id), l = looks.get(id); if (!s || !d) return;
  if (s.open) { removeSolid('door:' + id); G.hittables.delete(id); } else {
    addSolid('door:' + id, d);
    if (G.player) pushOut(G.player); for (const e of G.enemies) if (Math.abs(e.x - d.x) + Math.abs(e.z - d.z) < 8) pushOut(e);
    G.hittables.set(id, { id, x: d.x, z: d.z, r: 1.6, faction: 'world', hit() { sfx('clank', { x: d.x, z: d.z }); toast(d.gate ? 'It does not even ring.' : 'Solid. The bolt is on the other side.'); } });
  }
  if (l) { l.glow.visible = !s.open; if (instant) { l.k = s.open ? 1 : 0; l.v = 0; } }
}
/** From the store, a peer, or the away report. Higher v wins; an equal or older v is ignored. */
export function setDoor(id, { open, by = '', v } = {}, mine = false) {
  const s = G.doors.get(id); if (!s || (id === 'd1' && !mine)) return false; // the Cradle door is personal: everybody gets to kick it once
  if (v === undefined) { if (s.open === !!open) return false; v = s.v + 1; }
  if (!Number.isFinite(v) || v <= s.v) return false;
  s.open = !!open; s.by = String(by).slice(0, 24); s.v = v; apply(id, false); return true;
}
function openByHand(d) {
  const s = G.doors.get(d.id); if (s.open) return;
  setDoor(d.id, { open: true, by: G.player.name || 'you', v: s.v + 1 }, true); if (d.id === 'd1') try { localStorage.setItem('nsl.cradle', '1'); } catch {}
  sfx('door', { x: d.x, z: d.z }); G.cam.shake = Math.max(G.cam.shake, .25);
  emit('door:opened', { id: d.id, by: s.by, v: s.v, name: d.name, saves: d.saves });
}
export function initDoors(v) {
  view = v; const mats = { box: new THREE.BoxGeometry(1, 1, 1), hull: M('#6d6a62'), steel: M('#34363a'), bone: M('#c9c2b0'), lamp: M('#ffe9c4', { emissive: '#ffdca6', emissiveIntensity: 1.3 }) };
  for (const d of DOORS) {
    let was = G.doors.get(d.id) || {}; // the store may have got here first
    if (d.id === 'd1') try { was = { open: localStorage.getItem('nsl.cradle') === '1' }; } catch { was = {}; }
    G.doors.set(d.id, { id: d.id, name: d.name, x: d.x, z: d.z, gate: d.gate, open: !!was.open, by: was.by || '', v: was.v || 0 });
    looks.set(d.id, slab(d, mats)); apply(d.id, true);
    G.interact.set(d.id, { id: d.id, x: d.x, z: d.z, r: 3.4, hold: 0,
      label: () => { const s = G.doors.get(d.id); if (s.open || !G.player) return ''; if (d.gate) return G.bossesDead[d.gate] ? 'Open the ' + d.name : 'Shut while the Splicer lives'; return farSideOf(d, G.player) ? 'Kick the bolt' : 'Opens from the other side'; },
      act: () => { if (d.gate ? G.bossesDead[d.gate] : farSideOf(d, G.player)) openByHand(d); else sfx('clank', { x: d.x, z: d.z }); } });
  }
}
export function updateDoors(dt) {
  for (const [id, l] of looks) {
    const to = G.doors.get(id).open ? 1 : 0; if (l.k === to && !l.v) continue;
    if (to) { l.v += dt * (1.2 + 9 * l.k); l.k += l.v * dt; if (l.k >= 1) { l.k = 1; if (l.v > 1) { l.v *= -.16; const d = DOORS.find(q => q.id === id); sfx('slam', { x: d.x, z: d.z }); if (G.player && dist(G.player, d) < 20) G.cam.shake = Math.max(G.cam.shake, .6); emit('door:fell', { id, x: d.near.x, z: d.near.z }); } else l.v = 0; } } // falls, bounces once
    else { l.v = 0; l.k = Math.max(0, l.k - dt * .8); }
    l.hinge.rotation.x = -l.k * (Math.PI / 2 - .04); l.hinge.position.y = l.k * .16;
  }
}
