// The base: hearth, pieces on a 4 m grid, placing, wear. Owner: marchetti.
// base = {x, z, fuel, at, pieces: [{i, k, x, z, r, hp}]}   r = quarter turns; `at` = clock when fuel was last true
import { G, now, clamp, dist, emit, on } from './state.js';
import { addSolid, removeSolid, heightAt, setHome } from './world.js';
import { makePiece } from './props.js';
import { input, consume } from './input.js';
import { cam } from './camera.js';
import { burst, ring, shake } from './fx.js';
import { sfx } from './audio.js';
import { HP, NAMES, MAX_FUEL, fuelAt } from './away.js';
import { strike } from './combat.js';
import * as hud from './hud.js';

export const COST = { wall: 6, door: 8, floor: 4, roof: 6, spikes: 8, lantern: 6, bench: 12 };
const ORDER = Object.keys(COST), CELL = 4, REACH = 18;
export let base = null;
const placed = new Map();                       // piece -> {view, solids}
let hearthView = null, hearthSolid = null, ghost = null, ghostKind = '', pick = 0, spot = null, sinceBuild = 9;
export const dirty = { base: false };

export function mount(p, ground) {              // draws one piece; also used by net.js for other people's bases
  const view = makePiece(p.k), yaw = p.r * Math.PI / 2, solids = [];
  view.root.position.set(p.x, ground, p.z); view.root.rotation.y = yaw; G.scene.add(view.root);
  view.setDamage(1 - clamp(p.hp / HP[p.k]));
  if (p.k === 'wall') solids.push(addSolid({ x: p.x, z: p.z, hx: 2, hz: 0.25, yaw }));
  if (p.k === 'door') solids.push(...[-1.45, 1.45].map((o) => addSolid({ x: p.x + Math.cos(yaw) * o, z: p.z - Math.sin(yaw) * o, hx: 0.55, hz: 0.25, yaw })));
  if (p.k === 'bench') solids.push(addSolid({ x: p.x, z: p.z, r: 0.9 }));
  if (p.k === 'lantern') solids.push(addSolid({ x: p.x, z: p.z, r: 0.25 }));
  return { view, solids };
}
export function unmount(m) { m.view.root.removeFromParent(); m.solids.forEach(removeSolid); }

export function setBase(b) {                    // replaces everything on the ground with b
  for (const m of placed.values()) unmount(m);
  placed.clear(); hearthView?.root.removeFromParent(); if (hearthSolid) removeSolid(hearthSolid);
  base = b; hearthView = hearthSolid = null; G.hearth = null;
  if (!b) { setHome(null); return; }
  hearthView = makePiece('hearth'); hearthView.root.position.set(b.x, heightAt(b.x, b.z), b.z); G.scene.add(hearthView.root);
  hearthSolid = addSolid({ x: b.x, z: b.z, r: 0.8 });
  G.hearth = { x: b.x, z: b.z, max: MAX_FUEL, get fuel() { return fuelAt(base, now()); }, set fuel(v) { base.fuel = clamp(v, 0, MAX_FUEL); base.at = now(); dirty.base = true; } };
  hearthView.setLit(G.hearth.fuel > 0);
  for (const p of b.pieces) placed.set(p, mount(p, heightAt(b.x, b.z)));
  setHome(b.x, b.z);
}
export function setHearth(x, z) {
  setBase({ x, z, fuel: 30, at: now(), pieces: [] }); dirty.base = true;
  burst(x, heightAt(x, z) + 1, z, { n: 40, color: 0xff9a3c, speed: 5 }); ring(x, z, 6); sfx('hearth', { x, z }); emit('home', { x, z });
}
// Overdraw: burns up to n fuel and returns how much was really there. 0 means stagger.
export function burnFuel(n) {
  if (!G.hearth) return 0;
  const f = Math.min(n, G.hearth.fuel); if (f > 0) G.hearth.fuel -= f; return f;
}
export function feed() {
  if (!G.hearth || G.cells < 1 || G.hearth.fuel > MAX_FUEL - 5) return false;
  G.cells--; G.hearth.fuel += 15; sfx('feed', G.hearth); burst(base.x, heightAt(base.x, base.z) + 1.2, base.z, { n: 24, color: 0xff9a3c }); return true;
}
export const wear = () => base ? base.pieces.reduce((s, p) => s + (HP[p.k] - p.hp), 0) : 0;
export const repairCost = () => Math.ceil(wear() / 25);
export function repair() {
  const c = repairCost(); if (!c || G.scrap < c) return false;
  G.scrap -= c; for (const [p, m] of placed) { p.hp = HP[p.k]; m.view.setDamage(0); } dirty.base = true; sfx('build', base); return true;
}
export function damagePiece(p, dmg) {           // returns true when it falls
  const m = placed.get(p); if (!m) return true;
  p.hp -= dmg; dirty.base = true; const y = heightAt(base.x, base.z) + 1.3;
  burst(p.x, y, p.z, { n: 14, color: 0x8a7763, speed: 4 }); sfx('wood', p); m.view.setDamage(1 - clamp(p.hp / HP[p.k]));
  if (p.hp > 0) return false;
  burst(p.x, y, p.z, { n: 50, color: 0x8a7763, speed: 6 }); sfx('break', p); if (dist(p, G.player) < 20) shake(0.4);
  unmount(m); placed.delete(p); base.pieces.splice(base.pieces.indexOf(p), 1); emit('pieceLost', { piece: p }); return true;
}
export const hasPiece = (k) => !!base?.pieces.some((p) => p.k === k);
export const sheltered = (a) => !!base?.pieces.some((p) => p.k === 'roof' && Math.abs(p.x - a.x) < 2 && Math.abs(p.z - a.z) < 2);
export const nearHome = (a, r = REACH) => !!base && dist(a, base) < r;

// ---- placing ----
function snap(kind) {
  const p = G.player, yaw = cam.yaw, tx = p.x + Math.sin(yaw) * 3.4 - base.x, tz = p.z + Math.cos(yaw) * 3.4 - base.z;
  const i = Math.round(tx / CELL), j = Math.round(tz / CELL);
  if (kind !== 'wall' && kind !== 'door') return { x: base.x + i * CELL, z: base.z + j * CELL, r: 0, slot: `${kind === 'floor' ? 'f' : kind === 'roof' ? 'r' : 'c'}${i},${j}`, centre: !i && !j };
  const dx = tx - i * CELL, dz = tz - j * CELL, ax = Math.abs(dx) > Math.abs(dz), s = ax ? (dx < 0 ? -1 : 1) : (dz < 0 ? -1 : 1);
  const ex = i * CELL + (ax ? s * 2 : 0), ez = j * CELL + (ax ? 0 : s * 2);
  return { x: base.x + ex, z: base.z + ez, r: ax ? 1 : 0, slot: `e${ex},${ez}` };
}
const slotOf = (p) => {
  const x = Math.round(p.x - base.x), z = Math.round(p.z - base.z);
  return p.k === 'wall' || p.k === 'door' ? `e${x},${z}` : `${p.k === 'floor' ? 'f' : p.k === 'roof' ? 'r' : 'c'}${x / CELL},${z / CELL}`;
};
export function toggleBuild(onOff = !G.building) {
  G.building = onOff && !!base && G.mode === 'play';
  if (!G.building && ghost) { ghost.root.removeFromParent(); ghost = null; ghostKind = ''; }
  hud.buildBar(G.building ? { list: ORDER, cost: COST, pick, choose } : null);
}
function choose(n) { pick = (n + ORDER.length) % ORDER.length; hud.buildBar({ list: ORDER, cost: COST, pick, choose }); sfx('tick'); }

export function init() {
  on('playerDied', () => toggleBuild(false));
}
let doorT = 0;
// Shock posts: whatever hostile thing comes within reach takes a jolt, then the post recharges. They bite husks on the road too.
const JOLT = { dmg: 14, poise: 24, heavy: false, stop: 0 };
function shockPosts(dt) {
  for (const [p, m] of placed) {
    if (p.k !== 'spikes' || (m.charge = (m.charge ?? 0) - dt) > 0) continue;
    const foe = G.enemies.find((e) => !e.dead && !e.big && !e.invuln && dist(e, p) < 2.1), body = foe ? null : G.walkers.find((w) => w.kind === 'husk' && w.owner === G.uid && w.pose !== 'rise' && dist(w, p) < 2.1);
    if (!foe && !body) continue;
    m.charge = 2.5; const y = heightAt(base.x, base.z) + 1;
    burst(p.x, y, p.z, { n: 22, color: 0x9ff4ff, speed: 6, size: 0.05, life: 0.3 }); sfx('jolt', p);
    if (foe) strike({ kind: 'post', x: p.x, z: p.z }, foe, JOLT, JOLT.dmg); else emit('jolt', { id: body.huskId, dmg: JOLT.dmg });
  }
}
export function update(dt) {
  if (!base) return;
  const lit = fuelAt(base, now()) > 0; if (hearthView.lit !== lit) { hearthView.lit = lit; hearthView.setLit(lit); if (!lit) emit('hearthOut', {}); }
  sinceBuild += dt;
  if ((doorT -= dt) < 0) { doorT = 0.15; for (const [p, m] of placed) if (p.k === 'door') m.view.setOpen(dist(p, G.player) < 3.2 || G.walkers.some((w) => dist(p, w) < 3)); }
  shockPosts(dt);
  if (consume('build')) { if (!G.building && !nearHome(G.player)) hud.toast('You can only build within reach of your reactor'); else toggleBuild(); }
  if (!G.building) return;
  if (G.mode !== 'play' || !nearHome(G.player, REACH + 4)) return toggleBuild(false);
  if (consume('next')) choose(pick + 1);
  if (consume('prev')) choose(pick - 1);
  const kind = ORDER[pick];
  if (ghostKind !== kind) { ghost?.root.removeFromParent(); ghost = makePiece(kind); ghostKind = kind; G.scene.add(ghost.root); ghost.ok = null; }
  spot = snap(kind);
  const taken = base.pieces.some((p) => slotOf(p) === spot.slot), far = dist(spot, base) > REACH, steep = Math.abs(heightAt(spot.x, spot.z) - heightAt(base.x, base.z)) > 1.4;
  const why = spot.centre && kind !== 'floor' && kind !== 'roof' ? 'The reactor is here' : taken ? 'Something is already here' : far ? 'Too far from the reactor' : steep ? 'Ground is too steep' : G.scrap < COST[kind] ? `Needs ${COST[kind]} scrap` : '';
  ghost.root.position.set(spot.x, heightAt(base.x, base.z) + 0.02, spot.z); ghost.root.rotation.y = spot.r * Math.PI / 2;
  if (ghost.ok !== !why) { ghost.ok = !why; ghost.setGhost(!why); }
  if (!consume('place')) return;
  if (why) { hud.toast(why); sfx('deny'); return; }
  G.scrap -= COST[kind];
  const piece = { i: 1 + base.pieces.reduce((m, p) => Math.max(m, p.i), 0), k: kind, x: spot.x, z: spot.z, r: spot.r, hp: HP[kind] };
  base.fuel = fuelAt(base, now()); base.at = now(); base.pieces.push(piece); placed.set(piece, mount(piece, heightAt(base.x, base.z)));
  dirty.base = true; sinceBuild = 0; burst(spot.x, heightAt(spot.x, spot.z) + 0.3, spot.z, { n: 18, color: 0xd8cfbd, speed: 3 }); sfx('build', spot); emit('built', { piece });
}
export { NAMES };
