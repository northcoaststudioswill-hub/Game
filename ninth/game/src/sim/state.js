// S: everything that is true, plain numbers, no three.js (Hana). Order in every step: her.step(S, dt), body.step(S, dt).
import { height, normal } from '../land/land.js';
export function createState(o = {}) {   // createState(), createState(land) or createState({ land, x })
  const land = o.land || (o.height ? o : { height, normal }), x0 = o.x || 0, L = {}, S = { t: 0, hold: false, wish: { x: 0, z: 0 }, land, good: 0, sum: 0, gain: 0,
    body: { p: { x: x0, y: land.height(x0, 0), z: 0 }, v: { x: 0, y: 0, z: 0 }, ground: true, air: 0, slide: 0, tumble: 0, speed: 0, face: Math.PI, foot: 0 },
    her: { p: { x: x0, y: land.height(x0, 0) + 14, z: -6 }, v: { x: 0, y: 0, z: 0 }, planted: false, L: 14, T: 0 },
    on(n, f) { (L[n] ||= []).push(f); return () => { L[n] = L[n].filter(g => g !== f); }; }, emit(n, d = {}) { for (const f of L[n] || []) f(d); } };
  return S;
}
