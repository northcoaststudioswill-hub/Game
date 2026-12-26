// World (Moss): the town, its moving things, and the sea that throws you back.
import * as THREE from 'three';
import town, { SEA } from './town.js';
export default function create(G) {
  let level = null, t = 0, here = [null, null]; const wet = [0, 0], v = new THREE.Vector3();
  const flat = id => { const root = new THREE.Group(), o = new THREE.Mesh(new THREE.BoxGeometry(120, 1, 120), G.art.material('stone')); o.position.y = -.5; o.receiveShadow = true; root.add(o); const colliders = [o]; for (const [x, y, z, w, h, d] of [[-12, 0, -10, 8, 4, 8], [4, 0, -16, 8, 6, 8], [18, 0, -8, 8, 8, 8]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), G.art.material('wall')); b.position.set(x, y + h / 2, z); b.castShadow = b.receiveShadow = true; root.add(b); colliders.push(b); } return { id, root, spawn: { pos: new THREE.Vector3(0, .1, 8), yaw: Math.PI }, places: [], colliders, movers: [], entities: [], updaters: [], spots: [], paths: [], balconies: [], bounds: 60, killY: -15 }; };
  G.events.on('bounce', e => level?.honk?.(e.pos));
  // THE RED CARPET: whoever stands on it and does not hold is carried down, faster and faster, and shot off its lip onto the yacht
  const w = new THREE.Vector3(), fl = [0, 0], seg = [0, 0], sp = [0, 0], goal = new THREE.Vector3(-3, .9, 41);
  function ride(q, dt) {
    const P = level.slide, i = q.i, on = q.sliding > 0; if (fl[i] > 0) { fl[i] -= dt; if (q.grounded || q.planted || q.held) fl[i] = 0; else if (fl[i] > .12) { q.vel.x = (goal.x + (i ? 2.4 : 0) - q.pos.x) / fl[i]; q.vel.z = (goal.z - q.pos.z) / fl[i]; q.vel.y = (goal.y - q.pos.y) / fl[i] + 12 * fl[i]; } return; }
    let k = -1, bd = 9; const from = on ? Math.max(0, seg[i] - 2) : 0, to = on ? Math.min(P.length - 1, seg[i] + 6) : P.length - 1;
    if (!q.held && !q.planted && q.pos.x > 8 && G.game.state === 'playing' && (on || q.vel.y <= 1)) for (let j = from; j < to; j++) { const a = P[j], b = P[j + 1], L = b.distanceToSquared(a), t = Math.max(0, Math.min(1, ((q.pos.x - a.x) * (b.x - a.x) + (q.pos.y - a.y) * (b.y - a.y) + (q.pos.z - a.z) * (b.z - a.z)) / L)); w.lerpVectors(a, b, t); const dy = q.pos.y - w.y, d = Math.hypot(q.pos.x - w.x, q.pos.z - w.z); if (d < 1.9 && dy > -.7 && dy < (on ? 1 : .5) && d < bd) { bd = d; k = j; } }
    if (k < 0) { if (on) { q.sliding = 0; sp[i] = 0; G.events.emit('slide', { i, on: false }); } return; }
    if (!on) { sp[i] = 5; G.events.emit('slide', { i, on: true, pos: q.pos.clone() }); } seg[i] = k; sp[i] = Math.min(23, sp[i] + 9 * dt); q.sliding = sp[i];
    if (k >= P.length - 3) { q.sliding = 0; const T = 1.35; w.copy(goal); w.x += i ? 2.4 : 0; w.sub(q.pos); w.set(w.x / T, w.y / T + 12 * T, w.z / T); G.duo.launch(i, w.clone()); G.events.emit('slide', { i, on: false }); G.events.emit('slide:end', { i, pos: q.pos.clone() }); sp[i] = 0; fl[i] = T; return; }
    const a = P[k], b = P[k + 1]; w.subVectors(b, a).normalize(); q.pos.addScaledVector(w, sp[i] * dt); const cx = a.x + (b.x - a.x) * .5 - q.pos.x, cz = a.z + (b.z - a.z) * .5 - q.pos.z, side = cx * -w.z + cz * w.x; q.pos.x += -w.z * side * Math.min(1, 5 * dt); q.pos.z += w.x * side * Math.min(1, 5 * dt); q.yaw = Math.atan2(w.x, w.z); q.facing?.set(w.x, 0, w.z).normalize();
  }
  return {
    SEA, get time() { return t; },
    async build(id, seed) { if (id === 'gym') return flat(id); const K = town(G, seed); K.bake(); return { id, root: K.root, spawn: K.spawn, places: K.places, colliders: K.colliders, movers: K.movers, entities: K.entities, updaters: K.updaters, spots: K.spots, paths: K.paths, balconies: K.balconies, honk: K.honk, slide: K.slide, day: K.day || undefined, sheets: K.sheets, sails: K.sails, bounds: 150, killY: -12, sea: SEA }; },
    levelStart(l) { level = l; t = 0; here = [null, null]; wet[0] = wet[1] = fl[0] = fl[1] = 0; }, levelEnd() { level = null; },
    step(dt) {
      if (!level) return; t += dt; for (const u of level.updaters) u(t, dt);
      for (const q of G.duo.both || [G.duo.a, G.duo.b]) {
        wet[q.i] -= dt; if (level.sea != null && q.pos.y < level.sea - .5 && wet[q.i] <= 0) { // out you go: back towards the nearest dry ground, wet and laughing
          wet[q.i] = .6; const back = level.dry?.(q.pos) || v.set(Math.max(-34, Math.min(34, q.pos.x)), 0, Math.max(-70, Math.min(20, q.pos.z))); v.copy(back).sub(q.pos); const T = 1.25, sp = Math.hypot(v.x, v.z), k = sp > 26 ? 26 / sp : 1; v.set(v.x / T * k, 15, v.z / T * k); G.events.emit('splash', { i: q.i, pos: q.pos.clone() }); q.pos.y = level.sea - .3; if (G.duo.launch) G.duo.launch(q.i, v.clone()); else q.vel.copy(v); }
        if (level.slide) ride(q, dt); if (level.sea != null && q.pos.z < -114.8 && q.pos.y > 8 && !q.planted && !q.held && wet[q.i] <= 0 && G.duo.launch) { wet[q.i] = 1; G.duo.launch(q.i, v.set(-q.pos.x * .25, 19, 17)); G.events.emit('hedge', { i: q.i, pos: q.pos.clone() }); }
        let p = null; for (const c of level.places) if (Math.abs(q.pos.y - c.pos.y) < 5 && Math.hypot(q.pos.x - c.pos.x, q.pos.z - c.pos.z) < c.r) { p = c.name; break; } if (p !== here[q.i]) { here[q.i] = p; if (p) G.events.emit('place', { i: q.i, name: p }); }
      }
    },
  };
}
