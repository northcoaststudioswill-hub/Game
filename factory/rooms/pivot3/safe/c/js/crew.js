// crew.js (whitcomb): what a bot does about the sea. Run home before the wall, ride, cut lines off its own rail, throw a line at yours, jump, rob, get home again.
// bots.js calls step() first; true means the sea has decided and the ordinary jobs wait. Same line, same doors, same loot as the player.
import { G, W, on, clamp, dist, yawTo, angDiff } from './state.js';
import { phase, eta, flooded, waterAt } from './tide.js';
import * as H from './house.js';
import * as line from './line.js';
import { locomote, attack, moveset, timed, nearPlayer } from './combat.js';
import { act } from './links.js';
import { heightAt } from './nav.js';
import * as people from './people.js';
import { sfx } from './audio.js';

const rnd = (a, b) => a + Math.random() * (b - a);
/** Wherever the house is now. Old code keeps reading b.home.x and b.home.z. */
export const homeOf = (plot, x, z) => { const last = { x, z }; const at = () => { const h = H.house(plot); if (h) { const b = H.bounds(h); last.x = b.cx; last.z = b.cz; } return last; }; return { get x() { return at().x; }, get z() { return at().z; } }; };
export const afloat = plot => plot != null && H.house(plot)?.state === 'afloat';
/** Two people can only come to blows on the same boards once the sea is up */
export const apart = (a, b) => (afloat(a.deck) || afloat(b.deck) || a.swim || b.swim) && (a.deck ?? null) !== (b.deck ?? null);

// ---------- walking about on a house that floats: its own little map, one node per floor cell
const near = (h, x, z) => { let b = null, bd = 1e9; for (const c of h._list || []) { const d = Math.hypot(h.x + c[0] - x, h.z + c[1] - z); if (d < bd) { bd = d; b = c; } } return b; };
function wallBetween(h, ax, az, bx, bz) { let door = null; for (const s of h._walls || []) { if (s.y0 > 1.5) continue; const odd = Math.abs(Math.sin(s.yaw || 0)) > .5, hx = (s.r || (odd ? s.hz : s.hx)) + .3, hz = (s.r || (odd ? s.hx : s.hz)) + .3; for (let i = 1; i < 8; i++) { const x = ax + (bx - ax) * i / 8, z = az + (bz - az) * i / 8; if (Math.abs(x - s.x) < hx && Math.abs(z - s.z) < hz) { if (!s.door) return { wall: s }; door = s.door; } } } return door ? { door } : null; }
/** Next point (world) from a towards x,z over the floor of h: {x, z, door?} or null when walls shut it off */
export function aboard(h, a, x, z) {
  const S = near(h, a.x, a.z), T = near(h, x, z); if (!S || !T) return null; const lx = a.x - h.x, lz = a.z - h.z; if (S === T) return { x, z }; const st = wallBetween(h, lx, lz, x - h.x, z - h.z); if (!st) return { x, z };
  const from = new Map([[S, null]]), q = [S]; for (let i = 0; i < q.length && !from.has(T); i++) for (const c of h._list) { if (from.has(c) || Math.abs(c[0] - q[i][0]) + Math.abs(c[1] - q[i][1]) > 3.1) continue; const w = wallBetween(h, q[i][0], q[i][1], c[0], c[1]); if (w?.wall) continue; from.set(c, q[i]); if (w) c._door = w.door; else delete c._door; q.push(c); }
  if (!from.has(T)) return null; let c = T; while (from.get(c) !== S && from.get(c)) c = from.get(c); const atS = Math.hypot(lx - S[0], lz - S[1]) < .5 || !wallBetween(h, lx, lz, c[0], c[1])?.wall; return atS ? { x: h.x + c[0], z: h.z + c[1], door: c._door } : { x: h.x + S[0], z: h.z + S[1] };
}
function walk(b, h, x, z, dt, sp = 3) { // returns the distance left, or -1 when walls are in the way
  const p = aboard(h, b, x, z), d = Math.hypot(x - b.x, z - b.z); if (!p) { stand(b, dt); return -1; } if (p.door) b.onDoor?.(p.door); const dx = p.x - b.x, dz = p.z - b.z, l = Math.hypot(dx, dz) || 1; if (d < .3) { stand(b, dt); return d; }
  b.yaw += clamp(angDiff(b.yaw, Math.atan2(dx, dz)), -9 * dt, 9 * dt); const s = Math.min(sp, l / dt); locomote(b, dx / l * s, dz / l * s, dt); return d;
}
const stand = (b, dt) => locomote(b, 0, 0, dt), face = (b, t, dt) => { b.yaw += clamp(angDiff(b.yaw, yawTo(b, t)), -7 * dt, 7 * dt); };
/** nearest point of h's floor to x,z, a little inside the edge */
const rail = (h, x, z) => { const c = near(h, x, z); const p = { x: clamp(x, h.x + c[0] - 1.05, h.x + c[0] + 1.05), z: clamp(z, h.z + c[1] - 1.05, h.z + c[1] + 1.05), y: h.y + H.TOP }; H.pushOut(p, .5); return H.houseAt(p.x, p.z) === h && !inWall(h, p) ? { x: p.x, z: p.z } : { x: h.x + c[0], z: h.z + c[1] }; };
const inWall = (h, p) => (h._walls || []).some(s => { if (s.y0 > 1.5) return false; const odd = Math.abs(Math.sin(s.yaw || 0)) > .5; return Math.abs(p.x - h.x - s.x) < (s.r || (odd ? s.hz : s.hx)) + .3 && Math.abs(p.z - h.z - s.z) < (s.r || (odd ? s.hx : s.hz)) + .3; });
const gap = (a, b) => { const p = rail(a, b.x, b.z), q = rail(b, p.x, p.z), p2 = rail(a, q.x, q.z); return Math.hypot(p2.x - q.x, p2.z - q.z) - .8; };

function leap(b, T) { const q = rail(T, b.x, b.z); b.leap = { plot: T.plot, x: q.x - T.x, z: q.z - T.z, t: 0, d: Math.hypot(q.x - b.x, q.z - b.z) }; b.vy = 5.6; b.y += .1; b.pose = 'run'; if (nearPlayer(b, 40)) sfx('jump', { x: b.x, z: b.z }); }
function flying(b, dt) {
  const j = b.leap, T = H.house(j.plot); j.t += dt; if (!T || j.t > 1.5 || b.swim || (j.t > .3 && b.deck === j.plot && b.y <= heightAt(b.x, b.z) + .4)) { b.leap = null; return; }
  const x = T.x + j.x - b.x, z = T.z + j.z - b.z, d = Math.hypot(x, z); b.yaw = Math.atan2(x, z); const s = Math.min(Math.max(5, j.d / .55), d / dt); if (d > .05) { b.x += x / d * s * dt; b.z += z / d * s * dt; } b._cx = undefined; b.pose = 'run'; b.p = (b.p + dt * 1.6) % 1;
}
/** Send the hook at a point. The hook drops a little on the way. */
export function throwAt(b, x, y, z) { act.equip(b, 'line'); const dx = x - b.x, dz = z - b.z, dy = y - b.y - 1.3, d = Math.hypot(dx, dy, dz) || 1, t = d / line.LINE.speed, up = dy + .5 * line.LINE.drop * t * t, L = Math.hypot(dx, up, dz); b.yaw = Math.atan2(dx, dz); return line.fire(b, dx / L, up / L, dz / L); }

const others = b => H.list().filter(h => h.plot !== b.plot);
const chest = (plot, any) => Object.values(W.boxes).find(x => x.on === plot && (x.k === 'crate' || x.k === 'claim' || any && x.k === 'pack') && Object.keys(x.inv || {}).length);
function victim(b) { // whose house? the nearest worth having, sooner somebody you owe
  let best = null, bs = .35; for (const h of others(b)) { const g = gap(H.house(b.plot), h); if (g > 30 || h.state !== 'afloat' || !chest(h.plot)) continue; const mine = h.plot === G.player.plot; if (mine && (phase().n < 2 && phase().k < .45 || G.mode !== 'play')) continue; const s = (1 - g / 34) * (.5 + b.cast.raid + 2 * people.raidWish(b.plot, h.plot)) * (mine ? 1.3 : 1) * rnd(.7, 1.3); if (s > bs) { bs = s; best = h; } } return best;
}
const flotsam = b => { let o = null, bd = 30; for (const id in W.boxes) { const x = W.boxes[id]; if (x.on != null || !(x.float || x.k === 'pack') || !Object.keys(x.inv || {}).length) continue; const d = dist(x, b); if (d < bd && !(b.skip?.[id] > G.t)) { bd = d; o = x; } } return o; };

function ride(b, dt, h) {
  const s = b.sea ||= { k: 'idle', t: 0, next: rnd(6, 16) }; s.t += dt; const p = phase(), go = k => { b.sea = { k, t: 0, next: rnd(9, 24) }; }, mine = line.lineOf(b);
  // a hook on my own rail comes before everything
  const l = line.linesOn(b.plot).find(q => q.by !== b && q.by?.plot !== b.plot);
  if (l && b.deck === b.plot) { b.fret = (b.fret || 0) + dt; if (b.fret > 2.4 + (1 - b.cast.nerve) * 3 + b.seed * 2) { const r = rail(h, l.b.x, l.b.z); if (walk(b, h, r.x, r.z, dt, 4.4) < .7) { face(b, l.b, dt); if (!b.act && (s.chop = (s.chop || 0) - dt) <= 0) { s.chop = .9; const m = moveset(b.weapon === 'line' ? 'hatchet' : b.weapon).light1; attack(b, 'light1', m); line.cut(l, b); } } return true; } } else b.fret = 0;
  if (b.deck !== b.plot) return abroad(b, dt, H.house(b.deck));
  if (s.k === 'idle') {
    if (s.t > s.next && p.name === 'high' && p.left > 14) { const box = Math.random() < .55 && flotsam(b), v = !box && p.left > 32 && Math.random() < .35 + b.cast.raid ? victim(b) : null; if (box) { b.sea = { k: 'fish', t: 0, box }; } else if (v) { b.sea = { k: 'hook', t: 0, plot: v.plot }; } else go('idle'); return true; }
    if (!s.to || s.t > (s.move || 0)) { const c = h._list[Math.random() * h._list.length | 0]; s.to = { x: c[0] + rnd(-.8, .8), z: c[1] + rnd(-.8, .8) }; s.move = s.t + rnd(4, 9); } if (walk(b, h, h.x + s.to.x, h.z + s.to.z, dt, 1.4) < .4) b.yaw += Math.sin(G.t * .6 + b.seed * 9) * .4 * dt; return true;
  }
  if (s.k === 'fish') { const x = s.box, r = rail(h, x.x, x.z); if (!W.boxes[x.id] || s.t > 14) { line.letGo(b, true); (b.skip ||= {})[x.id] = G.t + 60; go('idle'); return true; } if (dist(b, x) < 2.8) { act.loot(b, x); line.letGo(b, true); act.equip(b, best(b)); go('idle'); return true; }
    if (walk(b, h, r.x, r.z, dt) < .6) { face(b, x, dt); if (!mine && s.t > .8 && (s.shot || -9) < s.t - 2.2) { s.shot = s.t; throwAt(b, x.x, (x.y || 0) + .5, x.z); } else if (mine?.state === 'bit') line.haul(b, true); } return true; }
  if (s.k === 'hook') { const T = H.house(s.plot); if (!T || s.t > 26 || p.left < 8 || s.miss > 2) { line.letGo(b); act.equip(b, best(b)); go('idle'); return true; } const r = rail(h, T.x, T.z), g = gap(h, T);
    if (walk(b, h, r.x, r.z, dt, 3.6) < .7) { face(b, T, dt); if (g < 2.2) { line.letGo(b, true); act.equip(b, best(b)); leap(b, T); b.sea = { k: 'rob', t: 0, plot: T.plot, took: 0 }; people.speak?.(b, 'raid'); return true; } if (!mine && (s.shot || -9) < s.t - 2.5) { s.shot = s.t; const B = H.bounds(T); throwAt(b, B.cx, T.y + 1.3, B.cz); } else if (mine?.state === 'bit') { if (mine.to.plot !== T.plot) { line.letGo(b); s.miss = (s.miss || 0) + 1; } else line.haul(b, true); } } return true; }
  go('idle'); return true;
}
function abroad(b, dt, T) { // on somebody else's boards
  const s = b.sea ||= { k: 'rob', t: 0, took: 0 }, own = H.house(b.plot); if (!T) return false; if (s.k !== 'rob' && s.k !== 'back') b.sea = { k: b.deck === b.plot ? 'idle' : 'back', t: 0, took: 0, next: 9 };
  if (s.k === 'rob') { const x = chest(T.plot, true); if (!x || s.took > 1 || s.t > 48) { G.onRob?.(b, !x ? 'nothing there' : s.took > 1 ? 'done' : 'too long'); b.sea = { k: 'back', t: 0 }; return true; } const d = walk(b, T, x.x, x.z, dt, 3.8);
    if (d >= 0 && d < 1.7) { if (nearPlayer(b, 40)) sfx('scrap', { x: b.x, z: b.z }); act.loot(b, x); s.took++; return true; }
    if (d < 0) { const w = Object.values(W.pieces).filter(p => p.plot === T.plot && (p.k === 'door' && !p.open || p.k === 'wall')).sort((p, q) => dist(b, p) + (p.k === 'door' ? 0 : 5) - dist(b, q) - (q.k === 'door' ? 0 : 5))[0]; if (!w) { s.t = 99; return true; } const r = rail(T, w.x, w.z), far = Math.hypot(w.x - b.x, w.z - b.z); if (far > 1.7) { const dx = w.x - b.x, dz = w.z - b.z; locomote(b, dx / far * 3, dz / far * 3, dt); face(b, w, dt); if ((s.jam = (s.jam || 0) + dt) > 6) s.t = 99; } else { s.jam = 0; face(b, w, dt); stand(b, dt); if (!b.act && (s.hit = (s.hit || 0) - dt) <= 0) { s.hit = rnd(.2, .5); attack(b, 'light1', moveset(b.weapon).light1); } } } return true; }
  if (s.k === 'back') { if (!own || own.state !== 'afloat') { stand(b, dt); return !!T && T.state === 'afloat'; } const g = gap(T, own), r = rail(T, own.x, own.z), l = line.lineOf(b); if (walk(b, T, r.x, r.z, dt, 4) < .8 || s.t > 6) { face(b, own, dt); if (g < 2.4) { line.letGo(b, true); act.equip(b, best(b)); leap(b, own); b.sea = null; } else if (!l && (s.shot || -9) < s.t - 2.5) { s.shot = s.t; const B = H.bounds(own); throwAt(b, B.cx, own.y + 1.3, B.cz); } else if (l?.state === 'bit') line.haul(b, true); } if (s.t > 40) { leap(b, own); s.t = 0; } return true; }
  return true;
}
const best = b => ['maul', 'cutter', 'spear', 'hatchet', 'pick', 'rock'].find(w => b.inv[w] > 0) || 'none';

function swim(b, dt) { // home if it is close, anybody's boards if it isn't, a line if there is one
  const own = H.house(b.plot); let T = own?.state === 'afloat' && Math.hypot(own.x - b.x, own.z - b.z) < 60 ? own : null; if (!T) { let bd = 1e9; for (const h of H.list()) { const d = Math.hypot(h.x - b.x, h.z - b.z); if (d < bd) { bd = d; T = h; } } }
  if (!T) { stand(b, dt); return true; } const q = rail(T, b.x, b.z), dx = q.x - b.x, dz = q.z - b.z, d = Math.hypot(dx, dz) || 1, l = line.lineOf(b);
  if (d < 2 && Math.abs(T.y - b.y) < 3) { b.x = q.x; b.z = q.z; b.y = T.y + H.TOP; b._cx = undefined; b.swim = false; b.vy = 0; b.deck = T.plot; line.letGo(b, true); act.equip(b, best(b)); timed(b, 'rise', .7, {}); b.sea = null; return true; }
  if (l?.state === 'bit') line.haul(b, true); else if (!l && d < 34 && (b.cast_t ?? -9) < G.t - 4) { b.cast_t = G.t; if (Math.random() < .6) { const B = H.bounds(T); throwAt(b, B.cx, T.y + 1, B.cz); } }
  b.yaw += clamp(angDiff(b.yaw, Math.atan2(dx, dz)), -5 * dt, 5 * dt); locomote(b, dx / d * 2.5, dz / d * 2.5, dt); return true;
}
/** How long this one thinks it needs. Greedy people think they are quick. */
const needs = b => dist(b, b.home) * 1.3 / 5.6 + 3.5 + (1 - b.cast.greed) * 9 + (1 - b.cast.nerve) * 7 - (b.cast.greed > .75 ? 2.5 : 0);

/** First thing every tick. api = {go(b,x,z,dt), say(b,moment)} from bots.js */
export function step(b, dt, api) {
  if (b.leap) { flying(b, dt); return true; }
  if (b.swim) { b.job = null; b.state = 'calm'; b.foe = null; return swim(b, dt); }
  if (b.roped > G.t) return true; const h = H.house(b.plot);
  if (b.deck != null && afloat(b.deck)) { if (b.state === 'fight') return false; b.job = null; return ride(b, dt, H.house(b.deck)); }
  if (b.sea && !flooded()) { b.sea = null; line.letGo(b, true); if (b.weapon === 'line') act.equip(b, best(b)); }
  if (!h) return false; const p = phase(), left = eta(b.z); if (p.name === 'high' || p.name === 'ebb') return false; if (left > needs(b)) { b.running = false; return false; }
  if (b.deck === b.plot) { b.running = false; if (b.state === 'fight') return false; b.job = null; stand(b, dt); b.yaw += clamp(angDiff(b.yaw, 0), -2 * dt, 2 * dt); return true; }   // aboard, facing south, watching it come
  if (!b.running) { b.running = true; b.job = null; api.say(b, 'ferry'); } b.state = 'calm'; b.foe = null; b.hurry = true; const c = near(h, b.x, b.z); api.go(b, dist(b, b.home) > 7 ? b.home.x : h.x + c[0], dist(b, b.home) > 7 ? b.home.z : h.z + c[1], dt); return true;
}
/** Nobody strolls off the edge of a house at sea. Blows still knock people in. */
export function keepAboard(b, x0, z0) { if (b.leap || b.swim || b.roped > G.t || Math.hypot(b.kx, b.kz) > 1.2) return; const h = H.houseAt(x0, z0); if (!h || h.state !== 'afloat' || Math.abs(b.y - h.y - H.TOP) > 1.2 || H.houseAt(b.x, b.z)) return; const q = rail(h, x0, z0); b.x = q.x; b.z = q.z; b._cx = undefined; }
on('yanked', ({ actor }) => { if (actor.kind === 'bot') { actor.leap = null; actor.sea = null; } });
/** Your own rail gets hooked: twice in the first high water, so you learn the sound, then once or twice in most of the others. Whoever is nearest and idle does it. */
let dares = [];
on('high', ({ n }) => { dares = n === 1 ? [.26, .6] : Math.random() < .75 ? [rnd(.2, .45), ...(Math.random() < .4 ? [rnd(.5, .68)] : [])] : []; });
export function dare() {
  const p = phase(); if (!dares.length || p.name !== 'high' || p.k < dares[0] || G.mode !== 'play') return; const me = H.house(G.player.plot); if (me?.state !== 'afloat') return; if (line.linesOn(me.plot).length) return;
  let who = null, bd = 38; for (const b of G.bots) { const h = H.house(b.plot); if (b.dead || b.deck !== b.plot || h?.state !== 'afloat' || b.state !== 'calm' || (b.sea && b.sea.k !== 'idle' && b.sea.k !== 'fish') || b.dared === p.n) continue; const g = gap(h, me) + (b.cast.raid < .2 ? 14 : 0); if (g > 4 && g < bd) { bd = g; who = b; } }
  if (who) { dares.shift(); line.letGo(who, true); who.dared = p.n; who.sea = { k: 'hook', t: 0, plot: me.plot }; } else if (p.k > .82) dares.length = 0;
}
/** When the houses come down everybody steps out next door to everybody. For a while people look at each other and get on with it, unless somebody hits them. */
let calm = 0; on('low', ({ n }) => { calm = G.t + (n <= 2 ? 45 : 28); for (const b of G.bots) if (!b.dead && b.foe) { b.foe = null; b.state = 'calm'; b.job = null; b.think = rnd(.5, 2); } }); export const truce = () => G.t < calm;
/** The seabed's animals don't ride it out: they go under and come back with the sand. */
on('wave', () => { gone = false; }); let gone = true;
export function creatures(despawn) { if (gone || phase().name !== 'high') return; gone = true; for (const e of [...G.enemies]) if (e.placed && (e.team === 'wild' || e.team === 'herd') && waterAt(e.x, e.z) - heightAt(e.x, e.z) > 1) despawn(e); }
