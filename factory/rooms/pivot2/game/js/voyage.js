// voyage.js (doyle): the clock everybody lives by. Docked, horn, leaving, sea, arriving. Nothing in the world moves; only what you see does.
// Time here is game time (dt), not the wall clock: a season you leave is a season that waits, and away.js says what happened meanwhile.
import { G, W, emit, on, clamp, aboard, dist, note } from './state.js';
import * as map from './map.js';
import * as nav from './nav.js';
import * as actions from './actions.js';
import { sfx } from './audio.js';
export { aboard, apart } from './state.js';
export const CORD = map.CORD;

export const T = { docked: 130, horn: 20, leaving: 7, sea: 70, arriving: 9, early: 45, stops: 8, far: 300 };
const trip = G.trip; let stops = null, hull = null, solids = [], opening = false, wet = new WeakMap(), blast = 0;
const people = () => [G.player, ...G.bots].filter((a) => a && !a.dead);
const go = (phase, left = T[phase]) => { trip.phase = phase; trip.left = left; trip.total = left; };

/** Swap the beach. Everything that lay on the old one is gone. */
export function dress(stop, place, keep = false) {   // keep: the same beach again, after loading a save
  trip.stop = stop; trip.place = place; for (const s of solids) nav.removeSolid(s);
  solids = (stops?.SOLIDS?.[place] || []).map((s) => ({ ...s })); map.dress(stop, place, solids, stops?.LOOT?.[place]?.length ? stops.LOOT[place] : null); for (const s of solids) nav.addSolid(s);
  if (!keep) for (const id in W.boxes) { const b = W.boxes[id]; if (b.z < -5) { delete W.boxes[id]; emit('boxGone', { box: b }); } }
  actions.init(); try { stops?.show?.(place); } catch (e) { console.error('stops', e); } emit('dressed', { place, stop });
}
const setRamp = (k) => {
  const was = trip.ramp > .5; trip.ramp = clamp(k); hull?.setRamp?.(trip.ramp); const is = trip.ramp > .5; if (was === is) return;
  if (is) nav.removeSolid(map.GATE); else { nav.addSolid(map.GATE); for (const a of [G.player, ...G.enemies]) if (a && a.z < .8 && a.z > -10.2) { a.z = a.z > -5 ? 1.2 : -10.8; a._cx = a.x; a._cz = a.z; a.y = nav.heightAt(a.x, a.z); } } nav.redeck();
};
function part() { trip.apart = true; for (const a of [G.player, ...G.enemies]) if (a) a.sand = !aboard(a); const missed = people().filter((a) => !aboard(a)); trip.missed = missed.map((a) => a.id); emit('left', { missed }); }

/** Pull the cord. By hand once the Captain is gone; the clock calls it with nobody. */
export function pullHorn(a = null) {
  if (trip.phase !== 'docked') return trip.phase === 'horn' ? 'It has already gone' : 'Nobody to leave behind out here';
  if (a) { if (trip.captain) return 'The Captain has his hand on it'; if (dist(a, CORD) > 2.6 || a.y < map.BRIDGE - 1) return 'You need to be in the wheelhouse'; if (T.docked - trip.left < T.early) return `Boiler's still coming up. ${Math.ceil(T.early - (T.docked - trip.left))} s`; }
  trip.by = a; go('horn'); emit('horn', { by: a }); blast = 0; return true;
}
export const holder = () => people().find((a) => a.y > map.BRIDGE - .6 && a.z > 53.5) || null;

export async function init() {
  opening = !G.flags.sailed; const old = W.trip?.place ? { ...W.trip } : null, mid = old && T[old.phase] && Number.isFinite(old.left);
  if (old) { Object.assign(trip, old, { by: null }); if (!mid) Object.assign(trip, { apart: false, gap: 0, night: 0, phase: 'docked', left: T.docked, total: T.docked }); } else { go('horn', T.horn); trip.captain = true; }
  // a save from the middle of a crossing: same water between, ramp up and gated, and whoever was on the sand still is
  on('loaded', () => { opening = !G.flags.sailed; if (old?.by) trip.by = [G.player, ...G.bots].find((a) => a?.id === old.by) || null; if (trip.apart) for (const a of [G.player, ...G.enemies]) if (a) a.sand = !aboard(a); });
  on('bossDied', ({ id }) => { if (id === 'captain') { trip.captain = false; note('The Captain is down. The horn is anybody\'s'); } });
  dress(trip.stop, trip.place, !!old);
  [stops, hull] = await Promise.all(['stops', 'hull'].map((n) => import(`./${n}.js`).catch(() => null))); if (stops) dress(trip.stop, trip.place, !!old); const k = mid ? trip.ramp ?? 1 : 1; trip.ramp = 1; hull?.setRamp?.(1); if (k <= .5) setRamp(k);
}
export function update(dt) {
  const p = G.player, me = p && aboard(p); trip.left -= dt; W.trip = { stop: trip.stop, place: trip.place, captain: trip.captain, n: trip.n || 0, season: trip.season || 1, phase: trip.phase, left: trip.left, total: trip.total, gap: trip.gap, ramp: trip.ramp, night: trip.night, apart: !!trip.apart, missed: trip.missed || [], by: trip.by?.id || null };
  if (trip.phase === 'horn') { if ((blast -= dt) <= 0) { blast = trip.left < 8 ? 2.6 : 5; sfx('ferryHorn', { x: 0, z: 30, far: true }); hull?.setHorn?.(true); } }
  switch (trip.phase) {
    case 'docked': setRamp(1); trip.gap = 0; if (trip.left <= 0) pullHorn(null); break;
    case 'horn': if (opening && trip.left < 3 && !me && !p.dead && (trip.wait = (trip.wait || 0) + dt) < 25) trip.left = Math.max(trip.left, 1.5 + Math.min(1.5, dist(p, { x: 0, z: -8 }) / 30)); if (trip.left < 2.4) setRamp(.51 + Math.max(0, trip.left) / 4.9); if (trip.left <= 0) { setRamp(.49); go('leaving'); part(); if (me) { opening = false; G.flags.sailed = true; } } break;
    case 'leaving': { setRamp(trip.ramp - dt * .4); const t = trip.total - trip.left; trip.gap = t * t * 1.1; if (trip.left <= 0) { go('sea', me ? T.sea : T.sea * .8); emit('sea', { place: trip.place }); } break; }
    case 'sea': trip.gap = Math.min(T.far, trip.gap + dt * 16); if (trip.left <= 0) arrive(me); break;
    case 'arriving': { const k = clamp(trip.left / trip.total); trip.gap = 150 * k * k; setRamp(trip.left < 1.6 ? 1 - Math.max(0, trip.left) / 1.6 : 0); if (trip.left <= 0) dock(); break; }
  }
  if (!me && trip.apart) trip.night = Math.min(1, trip.night + dt / 14); else trip.night = Math.max(0, trip.night - dt / 6);
  if (trip.apart) for (const a of [p, ...G.enemies]) if (a?.sand && a.z > -7) { if (a.z > .5) a.sand = false; else { a.z = -7; a._cz = a.z; } }      // you can wade after it. You can't catch it
  const z = trip.gap; G.boat.position.z = me ? 0 : z; G.shore.position.z = me ? -z : 0; G.shore.visible = !me || z < T.far - 5; G.boat.visible = me || z < T.far - 5;
  if (trip.apart) for (const a of people()) if (aboard(a) && a.y < .6 && !(Math.abs(a.x) < 14.6 && a.z > 0 && a.z < 66)) swim(a, dt); else wet.delete(a);
}
function swim(a, dt) { // over the side out here: the current has you, and it is going the other way
  const t = (wet.get(a) || 0) + dt; if (t === dt) { sfx('splash', { x: a.x, z: a.z }); emit('splash', { actor: a }); } wet.set(a, t); if (t < 1.6) return; wet.delete(a);
  a.x = (Math.random() - .5) * 24; a.z = -13; a.sand = true; a._cx = a.x; a._cz = a.z; a.y = nav.heightAt(a.x, a.z); a.act = null; a.hp = Math.max(1, a.hp - 15); trip.missed?.push(a.id); emit('overboard', { actor: a });
}
function arrive(me) { // you stayed behind: it comes back for you. Otherwise: the next place
  if (me) { trip.n = (trip.n || 0) + 1; const stop = trip.stop + 1; if (stop >= T.stops) { emit('lastStop', {}); trip.captain = true; trip.season = (trip.season || 1) + 1; } /* a new season has a new Captain */ dress(stop % T.stops, map.STOPS[stop % map.STOPS.length]); for (const b of G.bots) if (!aboard(b)) { b.sand = true; b.x = (Math.random() < .5 ? -1 : 1) * (16 + Math.random() * 20); b.z = -16 - Math.random() * 8; b._cx = b.x; b._cz = b.z; b.y = nav.heightAt(b.x, b.z); b.job = null; b.foe = null; b.state = 'calm'; } }
  go('arriving'); emit('arriving', { place: trip.place });
}
function dock() { trip.gap = 0; trip.apart = false; setRamp(1); trip.by = null; go('docked'); emit('docked', { place: trip.place, stop: trip.stop }); sfx('slam', { x: 0, z: 0 }); sfx('chain', { x: 0, z: -4 }); }
/** testers */
export const skip = (s = 0) => { trip.left = s; };
