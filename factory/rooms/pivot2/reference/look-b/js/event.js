// The freight ferry. Horn a minute before, six minutes on the pad, then gone. Clock only, so it is right after a week away. Owner: marchetti.
import { G, W, POI, now, clamp, emit, note, nid } from './state.js';
import { heightAt } from './nav.js';
import { roll } from './economy.js';

export const EVERY = 14 * 60e3, HORN = 60e3, STAY = 6 * 60e3, FLIGHT = 14;      // FLIGHT: seconds up or down
let ship = null, making = false, ramp = 0;
/** {state, left}: milliseconds until the state changes */
export function ferry(t = now()) {
  const n = W.ferry.next;
  if (t < n - HORN) return { state: 'away', left: n - HORN - t }; if (t < n) return { state: 'horn', left: n - t }; return { state: 'down', left: n + STAY - t };
}
const clear = () => { for (const id in W.boxes) if (W.boxes[id].k === 'hold') { const b = W.boxes[id]; delete W.boxes[id]; emit('boxGone', { box: b }); } };
function settle() { const t = now(); if (t > W.ferry.next + STAY) { W.ferry.next += Math.ceil((t - W.ferry.next - STAY) / EVERY) * EVERY; clear(); } }
export function init() { settle(); G.ferry = ferry().state; if (G.ferry === 'down') land(true); }
function land(quiet) {
  if (!Object.values(W.boxes).some((b) => b.k === 'hold')) for (let i = 0; i < 5; i++) {
    const inv = roll('ferry'), a = i / 5 * 6.28, x = POI.pad.x + Math.sin(a) * 5, z = POI.pad.z + Math.cos(a) * 5, b = { id: nid('b'), k: 'hold', x, y: heightAt(x, z), z, inv, owner: null, plot: 0, name: 'Ferry hold', t: now() };
    W.boxes[b.id] = b; emit('boxMade', { box: b });
  }
  if (!quiet) { emit('ferryDown', {}); note('The ferry came down'); }
}
export function update(dt) {
  settle(); const f = ferry();
  if (f.state !== G.ferry) { const was = G.ferry; G.ferry = f.state; if (f.state === 'horn') emit('horn', { at: W.ferry.next }); if (f.state === 'down') land(); if (was === 'down') emit('ferryGone', {}); }
  if (!ship && !making) { making = true; import('./landmarks.js').then((m) => { if (m.makeFerry) { ship = m.makeFerry(); G.scene.add(ship.root); } }).catch(() => {}); }
  if (!ship) return;
  const sec = (now() - W.ferry.next) / 1000, up = f.state === 'horn' ? clamp(-sec / FLIGHT) : f.state === 'down' ? clamp((sec - STAY / 1000 + FLIGHT) / FLIGHT) : 1, e = up * up * (3 - 2 * up);
  ship.root.visible = f.state !== 'away'; const far = f.state === 'horn' ? 40 * clamp((-sec - FLIGHT) / 46) : 0;
  ship.root.position.set(POI.pad.x - e * 60, heightAt(POI.pad.x, POI.pad.z) + e * 130 + far, POI.pad.z + e * 90);
  ramp = clamp(ramp + (f.state === 'down' && up === 0 ? dt : -dt) * 0.6); ship.setRamp?.(ramp); ship.setThrust?.(up > 0 && up < 1 ? 1 : 0);
}
