// whitcomb. Five doors that open only from their far side, and the gate a dead boss opens. Open = the slab falls flat toward the near side.
import * as THREE from 'three';
import { G, emit, dist } from './state.js';
import { DOORS, farSideOf } from './mapdata.js';
import { addSolid, removeSolid, pushOut } from './collide.js';
import { pool } from './shrines.js';
import { sfx } from './audio.js';
import { toast } from './hud.js';

const looks = new Map(); let view = null;

function slab(d) { // a pressure bulkhead hinged at the floor
  const L = Math.hypot(d.x2 - d.x1, d.z2 - d.z1), root = new THREE.Group(), hinge = new THREE.Group(), w = L - .1, H = 2.9;
  const P = (shape, mat, x, y, z, sx, sy, sz, o = {}) => ({ shape, mat, x, y, z, sx, sy, sz, ...o }), group = (list, to) => { const m = view.addStatic(list).mesh; to.add(m); return m; }; // built at the origin, then hung
  root.position.set(d.x, 0, d.z); root.rotation.y = d.yaw; root.add(hinge); view.scene.add(root); // local +z = far side
  const post = []; for (const s of [-1, 1]) post.push(P('box', 'hull', s * (L / 2 + .3), .8, 0, .85, 1.58, 1.4), P('box', 'bone', s * (L / 2 + .3), 2.4, 0, .75, 1.5, 1.2), P('box', 'hazard', s * (L / 2 + .3), 1.62, 0, .9, .16, 1.46), P('cyl', 'steel', s * (L / 2 - .2), 1.4, .4, .2, 2.6, .2)); group(post, root);
  const s = [P('box', d.gate ? 'black' : 'hull', 0, H * .25, 0, w, H * .49, .3), P('box', d.gate ? 'black' : 'hull', 0, H * .75, 0, w, H * .49, .3)]; for (let i = 0; i < 4; i++) s.push(P('box', 'steel', 0, .4 + i * .7, 0, w * .97, .12, .44));
  for (let i = 0; i < 7; i++) s.push(P('box', i % 2 ? 'black' : 'hazard', (i - 3) * w / 7.4, .16, 0, w / 7.6, .26, .5)); // hazard kick-plate, both faces
  s.push(P('box', 'black', 0, H * .62, -.2, 1.5, .8, .1), P('box', 'bone', 0, H * .62, -.26, 1.2, .1, .06)); // near face: a dead panel, no handle
  s.push(P('cyl', 'steel', 0, 1.45, .26, 1.3, .16, 1.3, { rx: Math.PI / 2 }), P('box', 'hazard', 0, 1.45, .38, 1.9, .24, .16), P('box', 'hazard', 0, 1.45, .38, .24, 1.5, .16)); group(s, hinge); // far face: the manual release
  const glow = new THREE.Mesh(new THREE.BoxGeometry(w * .94, .07, .3), new THREE.MeshBasicMaterial({ color: '#ffe3b4' })); glow.position.set(0, .04, -.12); root.add(glow);
  const spill = pool(view.scene, d.near.x, d.near.z, 3.6, .3), light = view.addLight?.({ x: d.x - d.nx * .8, z: d.z - d.nz * .8, y: .5, power: 9, dist: 8, color: '#ffdca6' });
  return { hinge, glow, spill, light, k: 0, v: 0 };
}

function apply(id, instant) {
  const s = G.doors.get(id), d = DOORS.find(q => q.id === id), l = looks.get(id); if (!s || !d) return;
  if (s.open) { removeSolid('door:' + id); G.hittables.delete(id); } else {
    addSolid('door:' + id, d);
    if (G.player) pushOut(G.player); for (const e of G.enemies) if (Math.abs(e.x - d.x) + Math.abs(e.z - d.z) < 8) pushOut(e);
    G.hittables.set(id, { id, x: d.x, z: d.z, r: 1.6, faction: 'world', hit() { sfx('clank', { x: d.x, z: d.z }); toast(d.gate ? 'It does not even ring.' : 'Solid. The release is on the other side.'); } });
  }
  if (l) { l.glow.visible = l.spill.visible = !s.open; l.light?.set({ off: s.open }); if (instant) { l.k = s.open ? 1 : 0; l.v = 0; } }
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
  view = v;
  for (const d of DOORS) {
    let was = G.doors.get(d.id) || {}; // the store may have got here first
    if (d.id === 'd1') try { was = { open: localStorage.getItem('nsl.cradle') === '1' }; } catch { was = {}; }
    G.doors.set(d.id, { id: d.id, name: d.name, x: d.x, z: d.z, gate: d.gate, open: !!was.open, by: was.by || '', v: was.v || 0 });
    looks.set(d.id, slab(d)); apply(d.id, true);
    G.interact.set(d.id, { id: d.id, x: d.x, z: d.z, r: 3.4, hold: 0,
      label: () => { const s = G.doors.get(d.id); if (s.open || !G.player) return ''; if (d.gate) return G.bossesDead[d.gate] ? 'Open the ' + d.name : 'Shut while the Splicer lives'; return farSideOf(d, G.player) ? 'Kick the release' : 'Opens from the other side'; },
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
