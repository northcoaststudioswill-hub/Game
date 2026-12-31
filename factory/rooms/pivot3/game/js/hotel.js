// hotel.js (whitcomb): the Grand Hotel comes off its foundations. On every third tide it lifts with the wall and comes south, front door first, through whoever is gathered there,
// and at the ebb it sits down on the seabed. In between it floats where it stands. Saved as W.hotel {x, y, z, loose, trip}: an offset from where it was built. It never turns.
import { G, W, emit, clamp } from './state.js';
import { HOTEL, HY, GUARDS, BOSS, LOOT, overHotel } from './map.js';
import { groundAt } from './world-ground.js';
import { heightAt, hotelSettled } from './nav.js';
import { hotelPose } from './landmarks.js';
import * as line from './line.js';

const O = HOTEL.off, LOBBY = HY + HOTEL.decks[0].y, DECK = .55;    // DECK: lobby floor over the water
const STOPS = [{ x: -15, z: 225 }, { x: -50, z: 230 }];            // flat sand without wrecks, checked with test/hotel.test.mjs
const inn = LOOT.filter(l => overHotel(l.x, l.z)), G0 = [...GUARDS], isOurs = new Set(inn.map(l => l.id));
let houses = null, ready = false, lean = 0; import('./house.js').then(m => { houses = m; }).catch(() => {});
const st = () => W.hotel ||= { x: 0, y: 0, z: 0, loose: false, trip: 0 };
/** Is this body standing in the hotel? */
export const aboard = a => overHotel(a.x, a.z, -1) && a.y > HY + O.y - .6 && !a.hidden;

/** Everything that belongs to the hotel goes where it goes. Exactly, before anybody walks. */
function carry(dx, dy, dz, live = true) {
  if (!dx && !dy && !dz) return; const on = live ? [G.player, ...G.enemies].filter(a => a && a.deck == null && !a.swim && !a.leap && (aboard(a) || a.team === 'staff' && a.placed)) : [];
  const rope = live ? line.lines.filter(l => l.state === 'bit' && l.to?.fixed && overHotel(l.b.x, l.b.z, 1)) : [], packs = live ? Object.values(W.boxes).filter(b => b.on == null && !b.float && !isOurs.has(b.id) && overHotel(b.x, b.z, -1) && b.y > HY + O.y - .6) : [];
  O.x += dx; O.y += dy; O.z += dz;
  for (const a of on) { a.x += dx; a.y += dy; a.z += dz; if (a._cx !== undefined) { a._cx += dx; a._cz += dz; } }
  for (const a of G.enemies) if (a.team === 'staff' && a.hx !== undefined) { a.hx += dx; a.hz += dz; }
  for (const g of G0) { g.x += dx; g.z += dz; for (const q of g.patrol || []) { q.x += dx; q.z += dz; } } BOSS.x += dx; BOSS.z += dz; BOSS.hx = BOSS.x; const A = BOSS.area; A.x0 += dx; A.x1 += dx; A.z0 += dz; A.z1 += dz;
  for (const l of inn) { l.x += dx; l.z += dz; const b = W.boxes[l.id]; if (b) { b.x = l.x; b.z = l.z; b.y = heightAt(b.x, b.z); } }
  for (const b of packs) { b.x += dx; b.y += dy; b.z += dz; } for (const l of rope) { l.b.x += dx; l.b.y += dy; l.b.z += dz; }
}
/** A house in the way is shoved aside, not driven over */
function shove(vz) {
  for (const h of houses?.list() || []) { const b = houses.bounds(h), x0 = 33 + O.x, x1 = 77 + O.x, z0 = -164 + O.z, z1 = -97 + O.z, l = b.x1 - x0, r = x1 - b.x0, s = z1 - b.z0, n = b.z1 - z0; if (l <= 0 || r <= 0 || s <= 0 || n <= 0) continue;
    const m = Math.min(l, r, s, n), nx = m === l ? -1 : m === r ? 1 : 0, nz = nx ? 0 : m === s ? 1 : -1, hit = (h.vx || 0) * nx + (h.vz || 0) * nz; h.x += nx * m; h.z += nz * m; if (nx) h.vx = nx * Math.max(1.4, Math.abs(h.vx) * .5); else h.vz = nz * Math.max(Math.abs(vz) + .5, 1.2); if (nz && !nx) h.vx += (h.x > 55 + O.x ? 1 : -1) * .12;   // and they slip off to the sides, not along in front of the door
    if ((h._hotelT ?? -9) < G.t - 3 && hit < -.2) { h._hotelT = G.t; emit('bump', { a: h, b: null, speed: 1.9, x: h.x, z: h.z, hotel: true }); } }
}
const flatten = () => { for (const n of Object.values(W.nodes)) if (n.hp > 0 && overHotel(n.x, n.z, 1)) { n.hp = 0; n.hitT = 1; n.back = Date.now() + 1e9; } };

/** From tide.js, every frame, before houses. name = phase, k = 0..1 through it, level = water height here, spring = a third tide */
export function update(dt, name, k, waterAt, spring) {
  const s = st(); if (!ready) { ready = true; if (s.x || s.y || s.z) { carry(s.x, s.y, s.z, false); flatten(); hotelSettled(); pose(0); } }
  const wet = name === 'wave' || name === 'high' || name === 'ebb'; if (!s.loose && !(spring && wet)) return;
  const cx = HOTEL.x + O.x, cz = HOTEL.z + O.z, bed = sit(O.x, O.z), sea = name === 'low' || name === 'horn' ? -99 : waterAt(cx, cz + 20), want = Math.max(sea + DECK - LOBBY, bed), moving = O.y > bed + .02 || want > bed + .02;
  if (!moving) { if (s.down !== false) return; s.down = true; flatten(); s.x = O.x; s.y = O.y; s.z = O.z; hotelSettled(); pose(0); emit('hotelLanded', { x: cx, z: cz + 21 }); return; }
  if (s.down !== false) { s.down = false; if (!s.loose) { s.loose = true; emit('hotelLoose', {}); } }
  s.vy = (s.vy || 0) + ((want - O.y) * 3 - (s.vy || 0) * 3) * dt; s.vy = clamp(s.vy, -2.5, 3.5); let dy = s.vy * dt; if (O.y + dy < bed) { dy = bed - O.y; s.vy = 0; }
  let dx = 0, dz = 0; if (spring && name === 'high') { if (s.from === undefined || s.n !== W.tide.n) { s.n = W.tide.n; s.from = { x: O.x, z: O.z }; s.to = STOPS[s.trip++ % STOPS.length]; } const u = clamp((k - .03) / .88), e = u < .1 ? u * u * 5 : u > .9 ? 1 - (1 - u) * (1 - u) * 5 : u - .05, q = clamp(e / .9 * .9 + (u >= 1 ? 0 : 0)); const f = u >= 1 ? 1 : clamp(q / .9 * 1); dx = s.from.x + (s.to.x - s.from.x) * f - O.x; dz = s.from.z + (s.to.z - s.from.z) * f - O.z; const lim = 4.2 * dt, d = Math.hypot(dx, dz); if (d > lim) { dx *= lim / d; dz *= lim / d; } }
  carry(dx, dy, dz); s.x = O.x; s.y = O.y; s.z = O.z; if (name !== 'low') shove(dt > 0 ? dz / dt : 0); pose(dt, dz / Math.max(dt, .001));
}
/** How high the hotel stands at an offset: level with the sand at its own door */
const sit = (x, z) => x || z ? Math.max(groundAt(55 + x, -101 + z), groundAt(50 + x, -100 + z), groundAt(60 + x, -100 + z)) - HY - .05 : 0;
function pose(dt, v = 0) { lean += (v * .006 - lean) * Math.min(1, dt); const a = O.y > -90 && st().down === false ? 1 : 0; hotelPose(O.x, O.y, O.z, a * (lean + Math.sin(G.t * .5) * .006), a * Math.sin(G.t * .37) * .008); }
