// line.js (okafor): the verb. A hook on a line, from a hand to a house, a crate, a man or a wall. You never steer a house; you pull.
// Player and bots call the same four functions: fire, haul, letGo, cut. Houses move only through house.push().
import { G, W, emit, on, clamp, dist } from './state.js';
import { heightAt, collide } from './nav.js';
import { sfx } from './audio.js';
import * as fx from './fx.js';
import { act } from './links.js';

let H = null; import('./house.js').then((m) => { H = m; }).catch(() => {});
export const LINE = { reach: 42, speed: 58, drop: 5, reel: 6.5, pull: 3.2, snap: 60, hp: 3, manPull: 9.5, boxPull: 12, yank: 6, door: 95 };
/** {id, by, state:'fly'|'bit'|'back', from: plot|null, to:{plot}|{box}|{actor}|{fixed}, a, b, off, len, taut, slack, hauling, hp} */
export const lines = []; let seq = 1;
const own = (a) => lines.find((l) => l.by === a && l.state !== 'back');
export const lineOf = own;
export const linesOn = (plot) => lines.filter((l) => l.state === 'bit' && l.to.plot === plot);
const hand = (a) => ({ x: a.x + Math.sin(a.yaw) * .5 - Math.cos(a.yaw) * .26, y: (a.y || 0) + 1.3, z: a.z + Math.cos(a.yaw) * .5 + Math.sin(a.yaw) * .26 });
const water = (x, z) => G.waterAt?.(x, z) ?? -99;

/** Send the hook along a unit direction. One line per person: a new shot drops the old one. */
export function fire(a, dx, dy, dz) {
  if (a.dead || a.lineT > G.t) return null; letGo(a, true); a.lineT = G.t + .55; const h = hand(a);
  const l = { id: 'l' + seq++, by: a, state: 'fly', from: a.deck ?? null, to: null, a: h, b: { ...h }, v: { x: dx * LINE.speed, y: dy * LINE.speed, z: dz * LINE.speed }, run: 0, len: 0, taut: 0, slack: 1, hauling: false, hp: LINE.hp };
  lines.push(l); sfx('lineFire', { x: a.x, z: a.z }); fx.muzzle?.(h.x, h.y, h.z, dx, dy, dz, 'glint'); emit('lineFired', { by: a, line: l }); return l;
}
export function haul(a, yes) { const l = own(a); if (l && l.state === 'bit') { if (yes && !l.hauling) sfx('haul', { x: a.x, z: a.z }); l.hauling = !!yes; } }
export function letGo(a, quiet = false) { const l = own(a); if (!l) return false; l.state = 'back'; l.hauling = false; if (!quiet) sfx('lineBack', { x: a.x, z: a.z }); emit('lineOff', { line: l }); return true; }
/** One blow or one press at the hook end. True when it parts. */
export function cut(l, by) {
  if (!l || l.state !== 'bit') return false; l.hp -= 1.5; fx.chips?.('metal', l.b.x, l.b.y, l.b.z, 0, 1, true, 0); sfx('clank', { x: l.b.x, z: l.b.z }); if (l.hp > 0) return false;
  l.state = 'back'; l.hauling = false; sfx('lineCut', { x: l.b.x, z: l.b.z, far: true }); emit('lineCut', { line: l, by }); return true;
}
/** The hook of somebody else's line within reach of a: what E and a bot's cutter work on. */
export const nearCut = (a) => lines.find((l) => l.state === 'bit' && l.by !== a && l.to.plot !== undefined && Math.hypot(l.b.x - a.x, l.b.z - a.z) < 2.6 && Math.abs(l.b.y - (a.y || 0) - 1) < 2.6) || null;

/** Once over the rail: the first wall or shut door in the hook's way. */
function ahead(h, b, v, o, far) {
  const L = Math.hypot(v.x, v.y, v.z) || 1, P = Object.values(W.pieces).filter((p) => p.plot === h.plot && (p.k === 'wall' || p.k === 'doorway' || (p.k === 'door' && !p.open)));
  for (let d = 0; d < far; d += .15) { const x = b.x + v.x / L * d, y = b.y + v.y / L * d, z = b.z + v.z / L * d; if (x < o.x0 - .4 || x > o.x1 + .4 || z < o.z0 - .4 || z > o.z1 + .4) { if (d > .5) return null; continue; } if (y < o.y0) return null;
    let hit = null; for (const p of P) { const dx = x - p.x, dz = z - p.z, along = Math.abs(p.r & 1 ? dz : dx), across = Math.abs(p.r & 1 ? dx : dz), up = y - p.y; if (across > .24 || up < -.2 || up > 3.1 || along > 1.5) continue; if (p.k === 'door' ? along < .8 : p.k === 'wall' || along > .7) { hit = p; if (p.k === 'door') break; } }
    if (hit) { if (hit.k === 'doorway') hit = P.find((p) => p.k === 'door' && Math.hypot(p.x - hit.x, p.z - hit.z) < .5) || hit; return { p: hit, x, y, z }; } }   // the frame counts as its door
  return null;
}
/** Is there a wall or a shut door between a hand and a crate? Then the hook has to deal with that first. */
export function walled(a, o) { if (o.on == null) return false; const q = act.pieceHit(a.x, a.y, a.z, o.x, (o.y || 0) + .5, o.z), p = q?.piece || q; return !!p && p.id !== undefined && p.id !== o.id && p.k !== 'crate' && p.k !== 'box'; }
const everybody = () => [G.player, ...G.enemies];
function bite(l, to, x, y, z) {
  l.to = to; l.b = { x, y, z }; l.state = 'bit'; l.len = Math.hypot(x - l.a.x, y - l.a.y, z - l.a.z); const h = to.plot !== undefined && H?.house(to.plot);
  if (h) l.off = { x: x - h.x, y: y - (h.y || 0), z: z - h.z }; fx.chips?.(h || to.fixed ? 'metal' : 'dust', x, y, z, -l.v.x / LINE.speed, -l.v.z / LINE.speed, true, 1);
  sfx(h ? 'hookHouse' : 'hookSmall', { x, z, far: true }); if (l.by === G.player) fx.shake(.18); emit('lineBit', { line: l });
}
function flying(l, dt) {
  const n = Math.ceil(LINE.speed * dt / .8); for (let i = 0; i < n; i++) {
    const q = dt / n; l.v.y -= LINE.drop * q; const b = l.b; b.x += l.v.x * q; b.y += l.v.y * q; b.z += l.v.z * q; l.run += LINE.speed * q;
    for (const e of everybody()) { if (!e || e === l.by || e.dead || e.hidden || (e.big && !e.deckless)) continue; if (Math.hypot(e.x - b.x, e.z - b.z) < (e.r || .4) + .35 && b.y > (e.y || 0) && b.y < (e.y || 0) + 2) return bite(l, { actor: e }, b.x, b.y, b.z); }
    for (const id in W.boxes) { const o = W.boxes[id]; if (o.k === 'claim' || (o.k === 'crate' && o.plot === l.by.deck)) continue; if (Math.hypot(o.x - b.x, o.z - b.z) < .95 && Math.abs((o.y || 0) + .5 - b.y) < 1.1 && !walled(l.a, o)) return bite(l, { box: o }, b.x, b.y, b.z); }
    for (const h of H?.list?.() || []) { const here = h.plot === l.from; if (here && l.by.plot === h.plot) continue; const o = H.bounds(h); if (b.x > o.x0 - .2 && b.x < o.x1 + .2 && b.z > o.z0 - .2 && b.z < o.z1 + .2 && b.y > o.y0 - .8 && b.y < o.y1 + .3) { const w = ahead(h, b, l.v, o, here ? .9 : 12); if (here && !w) continue; return w ? bite(l, { plot: h.plot, piece: w.p }, w.x, w.y, w.z) : bite(l, { plot: h.plot }, clamp(b.x, o.x0, o.x1), Math.max(b.y, o.y0 + .1), clamp(b.z, o.z0, o.z1)); } }
    const own = l.from !== null && H?.house(l.from), ob = own && H.bounds(own), inside = ob && b.x > ob.x0 - .5 && b.x < ob.x1 + .5 && b.z > ob.z0 - .5 && b.z < ob.z1 + .5;
    if (!inside) { const g = heightAt(b.x, b.z); if (b.y < g) return bite(l, { fixed: true }, b.x, g + .1, b.z); const p = { x: b.x, z: b.z }; collide(p, .05); if (Math.abs(p.x - b.x) + Math.abs(p.z - b.z) > .02 && b.y < g + 7) return bite(l, { fixed: true }, b.x, b.y, b.z); }
    if (b.y < water(b.x, b.z)) { fx.splash?.(b.x, b.z, .4); sfx('plop', { x: b.x, z: b.z }); l.state = 'back'; return; }
    if (l.run > LINE.reach) { l.state = 'back'; if (l.by === G.player) sfx('empty'); return; }
  }
}
function pullActor(a, x, y, z, speed, dt) {                              // towards a point, through air and water, stopping an arm short
  const dx = x - a.x, dy = y - 1 - (a.y || 0), dz = z - a.z, d = Math.hypot(dx, dz); if (d < 1.1 && Math.abs(dy) < 1.2) return true;
  const L = Math.hypot(dx, dy, dz) || 1, s = Math.min(speed, L / dt); a.x += dx / L * s * dt; a.z += dz / L * s * dt; a.y = (a.y || 0) + Math.max(dy / L * s, dy > .2 ? 2.4 : -9) * dt; a.vy = 0; a.roped = G.t + .12; a._cx = undefined; return false;
}
function holding(l, dt) {
  const a = l.by, deck = a.deck ?? null, A = deck !== null ? H?.house(deck) : null, to = l.to, B = to.plot !== undefined ? H?.house(to.plot) : null;
  if (to.plot !== undefined && !B) { l.state = 'back'; return; } if (B) { l.b.x = B.x + l.off.x; l.b.y = (B.y || 0) + l.off.y; l.b.z = B.z + l.off.z; }
  if (to.actor) { if (to.actor.dead) { l.state = 'back'; return; } l.b.x = to.actor.x; l.b.y = (to.actor.y || 0) + 1.1; l.b.z = to.actor.z; }
  if (to.box) { if (!W.boxes[to.box.id]) { l.state = 'back'; return; } l.b.x = to.box.x; l.b.y = (to.box.y || 0) + .5; l.b.z = to.box.z; }
  const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y, dz = l.b.z - l.a.z, d = Math.hypot(dx, dy, dz), f = Math.hypot(dx, dz) || 1; if (l.hauling) l.len = Math.max(1.2, Math.min(l.len, d + .4) - LINE.reel * dt);
  if (l.hauling && a === G.player && (l.tick = (l.tick || 0) - dt) < 0) { l.tick = .34; sfx('haul', { gain: .55, pitch: .85 + l.taut * .4 }); emit('lineTaut', { line: l }); }
  const over = d - l.len; l.taut = clamp(over / 3); l.slack = over < 0 ? clamp(-over / 8, .05, 1) : 0;
  if (l.taut > .3 && !l.sang) { l.sang = true; sfx('taut', { x: l.a.x, z: l.a.z }); emit('lineTaut', { line: l }); } if (l.taut < .1) l.sang = false;
  if (d > LINE.snap) { l.state = 'back'; sfx('lineCut', { x: l.a.x, z: l.a.z }); emit('lineCut', { line: l, by: null }); return; } if (over <= 0) { l.strain = 0; return; }
  const q = to.piece; if (q && !W.pieces[q.id]) { to.piece = null; l.state = 'back'; return; }
  if (q && q.k === 'door' && l.hauling && l.taut > .1 && (!A || A === B)) {   // a door comes off if you pull from its own deck or from the sand; from another house the same pull brings you there
    l.strain = (l.strain || 0) + dt; if ((l.creak = (l.creak || 0) - dt) < 0) { l.creak = .42; sfx('strain', { x: l.b.x, z: l.b.z, far: true, pitch: .8 + Math.min(.7, l.strain * .2) }); fx.chips?.('metal', l.b.x, l.b.y, l.b.z, -dx / f, -dz / f, false, 0); act.damagePiece(a, q, LINE.door * .42, 'hull'); }
    if (!W.pieces[q.id]) { sfx('doorOff', { x: l.b.x, z: l.b.z, far: true }); fx.shake(.4); emit('doorOff', { by: a, piece: q, line: l }); if (a.inv) act.give(a, { wood: 15, scrap: 2 }); l.state = 'back'; l.hauling = false; return; }
    if (!A) return;
  }
  if (B && B === A) return;                                              // standing on what you hooked: only its door can give
  if (to.box) { const o = to.box, s = Math.min(LINE.boxPull, over / dt); o.x -= dx / f * s * dt; o.z -= dz / f * s * dt; o.y = Math.max(heightAt(o.x, o.z), water(o.x, o.z) - .25); o.on = null; delete o.l; emit('boxMoved', { box: o }); if (f < 1.9) { l.state = 'back'; sfx('scrap', { x: o.x, z: o.z }); emit('lineGot', { line: l, box: o }); } return; }
  if (to.actor) {                                                        // off his feet and towards you, over the rail if there is one
    const e = to.actor, s = LINE.yank * (l.hauling ? 1 : .25); e.kx = -dx / f * s; e.kz = -dz / f * s; if (l.hauling && !e.yanked) { e.yanked = true; e.onLine = l; emit('yanked', { actor: e, by: a }); } if (f < 1.7) { e.yanked = false; l.state = 'back'; } return;
  }
  if (A && A.state === 'afloat' && B && B !== A) {                       // two houses: each gives way by its weight
    const ma = H.mass?.(A) || 1, mb = (B.state === 'afloat' ? H.mass?.(B) : 1e6) || 1, acc = LINE.pull * clamp(over / 2.5) * (l.hauling ? 1 : .45), F = acc * ma * mb / (ma + mb), ux = dx / f, uz = dz / f; H.push(A, ux * F, uz * F); if (B.state === 'afloat') H.push(B, -ux * F, -uz * F);
    // hulls together and still hauling: the line takes you across
    const o = H.bounds(A), q = H.bounds(B), gap = Math.hypot(Math.max(0, q.x0 - o.x1, o.x0 - q.x1), Math.max(0, q.z0 - o.z1, o.z0 - q.z1)); l.near = l.hauling && gap < 1.1 ? (l.near || 0) + dt : 0;
    if (l.near > .45 && !a.act?.type?.startsWith?.('atk')) { if (pullActor(a, l.b.x, Math.max(l.b.y, B.y + 2.1), l.b.z, 8.5, dt) || (H.houseAt(a.x, a.z) === B && Math.hypot(l.b.x - a.x, l.b.z - a.z) < 2.6)) { H.board?.(a, B, l.b); l.state = 'back'; l.hauling = false; emit('lineArrived', { line: l }); } else if (l.near > 3) { H.board?.(a, B, l.b); l.state = 'back'; l.hauling = false; } }
    return;
  }
  if (A && A.state === 'afloat' && to.fixed) { const F = LINE.pull * clamp(over / 2.5) * (H.mass?.(A) || 1); H.push(A, dx / f * F, dz / f * F); return; }
  if (l.hauling || a.swim) { if (pullActor(a, l.b.x, l.b.y, l.b.z, LINE.manPull * (l.hauling ? 1 : .3), dt)) { if (B && H.board) H.board(a, B, l.b); l.state = 'back'; l.hauling = false; emit('lineArrived', { line: l }); } }
}
export function update(dt) {
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i], a = l.by; Object.assign(l.a, hand(a)); if (a.dead && l.state !== 'back') l.state = 'back';
    if (l.state === 'fly') flying(l, dt); else if (l.state === 'bit') holding(l, dt);
    else { if (l.to?.actor) l.to.actor.yanked = false; const dx = l.a.x - l.b.x, dy = l.a.y - l.b.y, dz = l.a.z - l.b.z, d = Math.hypot(dx, dy, dz), s = 46 * dt; if (d < s + .3 || !Number.isFinite(d)) { lines.splice(i, 1); continue; } l.b.x += dx / d * s; l.b.y += dy / d * s; l.b.z += dz / d * s; l.slack = .5; l.taut = 0; }
  }
}
export function init() { on('playerDied', () => letGo(G.player, true)); }
