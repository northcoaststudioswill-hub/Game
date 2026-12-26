// STUB. Owner: hollis. Everything pooled, nothing allocated per frame.
import { G } from './state.js';
export function init() {}
export function update(dt) { G.shake = Math.max(0, G.shake - dt * 2.5); }
export function burst(x, y, z, o = {}) {}                    // o: {n,color,speed,size,life,dirX,dirZ}  sparks, dust, salt
export function ring(x, z, r, o = {}) {}                     // ground shock ring
export function thread(id, ax, ay, az, bx, by, bz, a = 1) {} // amber cord; call each frame, fades when you stop
export function shake(amount) { G.shake = Math.min(1, G.shake + amount); }
export function telegraph(x, z, r, secs) {}                  // ground warning disc that fills over secs
