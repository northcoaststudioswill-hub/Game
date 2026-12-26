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
  // Sparse on purpose: one alone where you first meet it, then in twos, never beside a climb. x, z on the plain
  const PLACED = [['scuffer', 26, 196], ['scuffer', -40, 150], ['hopper', 62, 120], ['scuffer', 90, 30], ['hopper', 78, 44], ['starer', 20, -40], ['hopper', -60, -70], ['scuffer', -74, -84], ['starer', -40, -180], ['starer', 95, -190], ['hopper', 60, -150]];
  const clear = (x, z, r = 11) => { for (let a = 0; a < 6.28; a += .52) for (const q of [0, r * .5, r]) if (!G.ground.cutable(x + Math.sin(a) * q, z + Math.cos(a) * q)) return false; return true; };
  // the nearest bare ground to where I wanted it: a ring of 9 m must fit round every one of them
  F.spot = (x, z) => { for (let r = 0; r <= 40; r += 5) for (let a = 0; a < 6.28; a += r ? .6 : 7) { const X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (clear(X, Z)) return [X, Z]; } return null; };
  F.levelStart = l => { F.startWalkers(l); placed = l.id !== 'plain' || G.params.has('nofoes'); }; let placed = true; F.placed = [];
  F.step = dt => { if (!placed) { placed = true; F.placed = []; if (!G.night?.on) for (const [type, x, z] of PLACED) { const s = F.spot(x, z); if (s) { G.spawn({ type, pos: { x: s[0], y: 0, z: s[1] }, yaw: x }); F.placed.push([type, ...s]); } } } for (const w of F.walkers) G.night?.on ? G.night.walk(w, dt) : w.step(dt); }; F.fell = i => F.walkers[i]?.fell?.();
  return F;
}
