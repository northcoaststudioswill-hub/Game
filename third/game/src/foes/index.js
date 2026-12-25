// What lives on the salt. (Knox)  Nobody here can be struck. They are led across the line at the moment it closes.
import * as THREE from 'three';
import { installSmall } from './small.js';
import { installWalkers } from './walkers.js';
export const vec = p => Array.isArray(p) ? new THREE.Vector3(...p) : new THREE.Vector3(p.x, p.y, p.z);
export const inside = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j], ax = a.x ?? a[0], az = a.z ?? a[1], bx = b.x ?? b[0], bz = b.z ?? b[1]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } return c; };
export default function create(G) {
  const F = { list: new Set(), walkers: [], G };
  installWalkers(G, F); installSmall(G, F);
  // a loop fell: ask everyone standing on it. on(event) shapes come from Juno: loop:down {shape, h}, shape.poly
  G.events.on('loop:down', e => { const poly = e.shape?.poly || e.poly; if (!poly) return; for (const f of [...F.list]) if (!f.caught && f.grounded !== false && inside(poly, f.pos.x, f.pos.z)) { f.fall?.(e); G.events.emit('foe:caught', { type: f.type, pos: f.pos.clone() }); G.game.stats.caught[f.type] = (G.game.stats.caught[f.type] || 0) + 1; } for (const w of F.walkers) w.loop?.(poly, e); });
  F.levelEnd = () => { F.list.clear(); for (const w of F.walkers) w.dispose?.(); F.walkers.length = 0; };
  F.levelStart = l => F.startWalkers(l); F.step = dt => { for (const w of F.walkers) w.step(dt); }; F.fell = i => F.walkers[i]?.fell?.();
  return F;
}
