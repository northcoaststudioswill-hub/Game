// Everything with a body (Pip): Ansa, her sister, the statues, walkers and small foes. Others decide where things are; this draws them.
import * as THREE from 'three';
import { createSister } from './ansa.js';
import createLast from './last.js';
import { FOES } from './small.js';
import { damp, figure } from './kit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const kinds = { table: () => import('./table.js'), heron: () => import('./heron.js'), rib: () => import('./rib.js') };
export default async function create(G) {
  const ansa = createSister(G), sis = createSister(G, { ghost: true }), made = new Set(), makers = {}; ansa.add(G.scene); sis.add(G.scene); sis.show(false);
  for (const k in kinds) try { makers[k] = (await kinds[k]()).default; } catch (e) { console.warn('chars: no', k, e.message); }
  // ---- statues: she stays where she died. Six poses are frozen once, every statue is an instance of one of them.
  const POSES = ['skate', 'carve', 'jump', 'fall', 'land', 'idle'], stat = {}, dummy = new THREE.Object3D();
  function poses() { const s = createSister(G), o = { pos: V(), vel: V(0, 0, 11), yaw: 0, speed: 11, time: .1, grounded: true, coat: 4, floor: 0 }; for (const p of POSES) { s.reset(); const air = p === 'jump' || p === 'fall'; o.state = p; o.grounded = !air; o.speed = p === 'idle' ? 0 : 11; o.vel.set(0, p === 'jump' ? 5 : p === 'fall' ? -6 : 0, o.speed); o.yaw = 0; for (let i = 0; i < 50; i++) { o.yaw += p === 'carve' ? .9 / 60 : 0; if (p === 'carve') o.vel.set(Math.sin(o.yaw) * 11, 0, Math.cos(o.yaw) * 11); s.pose(1 / 60, o); } const m = stat[p] = new THREE.InstancedMesh(s.bake(), figure(G), 24); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; G.scene.add(m); } }
  const poseOf = s => POSES.includes(s) ? s : /slide|rise|hurt/.test(s) ? 'land' : s === 'lifted' ? 'skate' : 'idle';
  function statues() { if (!stat.idle) return; for (const p of POSES) stat[p].count = 0; const all = G.save.data.statues || [], keep = new Set(); all.slice(-EXACT).forEach(s => { if (!s.k) return; const id = idOf(s); keep.add(id); if (!exact.has(id)) exact.set(id, carve(s)); }); for (const [id, m] of exact) if (!keep.has(id)) { G.scene.remove(m); m.geometry.dispose(); exact.delete(id); }
    for (const s of all) { if (keep.has(idOf(s))) continue; const m = stat[poseOf(s.state)]; if (m.count >= 24) continue; dummy.position.set(s.x, s.y, s.z); dummy.rotation.set(0, s.yaw, 0); dummy.updateMatrix(); m.setMatrixAt(m.count++, dummy.matrix); m.instanceMatrix.needsUpdate = true; } for (const p of POSES) stat[p].visible = stat[p].count > 0; }
  // the newest ones keep the very pose she died in: twenty-odd numbers in the save, sewn into stone when needed
  const exact = new Map(), EXACT = 8; let mould = null; const idOf = s => s.x.toFixed(2) + s.z.toFixed(2);
  function carve(s) { mould ??= createSister(G); const sp = s.state === 'idle' ? 0 : 9, o = { pos: V(), yaw: s.yaw, vel: V(Math.sin(s.yaw) * sp, s.state === 'fall' ? -6 : 0, Math.cos(s.yaw) * sp), speed: sp, state: s.state, time: .1, grounded: true, coat: 4, floor: 0, keys: s.k }; mould.reset(); for (let i = 0; i < (s.c ? 1 : 40); i++) mould.pose(1 / 60, o); if (s.c) { mould.coat.p.forEach((p, i) => p.set(s.c[i * 3] / 100, s.c[i * 3 + 1] / 100, s.c[i * 3 + 2] / 100)); mould.coat.draw(); } const m = new THREE.Mesh(mould.bake(), figure(G)); m.geometry.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; m.position.set(s.x, s.y, s.z); m.rotation.y = s.yaw; G.scene.add(m); return m; }
  poses(); G.events.on('player:respawn', () => { ansa.reset(); statues(); }); G.events.on('statue', e => { if (e.s) { e.s.k = ansa.snapshot(); e.s.c = ansa.coat.p.flatMap(p => [Math.round(p.x * 100), Math.round(p.y * 100), Math.round(p.z * 100)]); const L = G.save.data.statues; if (L.length > EXACT) delete L[L.length - 1 - EXACT].c; G.save.write(); } });
  const o = { vel: V(), pos: V() }, h = { vel: V(), pos: V(), last: V(), reach: V(), pt: V(), yaw: 0, speed: 0, seen: false, air: 0 }; let salted = 0, side = 0; const last = createLast(G, ansa, sis);
  // what her sister left behind: Ansa carries it, until the last circle. Then the one it belongs to is wearing it
  function carry(lastAct = false) { const L = G.game?.stats?.left || []; for (const k of ['scarf', 'glove']) { const has = L.includes(k); ansa.wear(k, has && !lastAct); sis.wear(k, has && lastAct); } } G.events.on('left', () => carry()); G.events.on('last', e => { if (e.step === 'begin' || e.step === 'circle' || e.step === 'hand') carry(true); }); G.events.on('level:start', () => carry());
  const api = {
    ansa, sister: sis, statues, last, drawsSister: true, exact,
    walker(kind, at = {}) { const f = makers[kind]; if (!f) return null; const w = f(G, at); made.add(w); if (w.object) G.scene.add(w.object); return w; },
    foe(type) { return FOES[type]?.(G) || null; },
    drop(w) { if (made.delete(w)) { G.scene.remove(w.object); w.dispose?.(); } },
    levelStart() { last.levelStart(); ansa.reset(); sis.reset(); h.seen = false; statues(); }, levelEnd() { for (const w of [...made]) api.drop(w); },
    frame(dt) {
      if (last.active) { last.frame(dt); for (const w of made) w.frame?.(dt); return; } const P = G.player, dead = G.game.state === 'dead'; salted = dead ? salted + dt : 0;
      const c = P.cine; o.pos.copy(P.pos); o.pos.y += P.visualOffset || 0; o.vel.copy(P.vel); o.yaw = P.yaw; o.speed = P.speed; o.state = P.state; o.time = P.stateTime || 0; o.grounded = P.grounded !== false; o.coat = Math.ceil(4 * (P.coat ?? 4) / (P.maxCoat || 4)); o.time = P.stateTime || 0; const rk = last.offer(dt); if (rk > .02) { const q = G.hunter.pos || P.pos, yw = Math.atan2(q.x - P.pos.x, q.z - P.pos.z); o.gaze = yw; o.hold = { side: 'L', pos: h.reach.set(P.pos.x + Math.sin(P.yaw) * .4 + Math.cos(P.yaw) * .12, P.pos.y + 1.08, P.pos.z + Math.cos(P.yaw) * .4 - Math.sin(P.yaw) * .12), k: rk, point: h.pt.set(Math.sin(P.yaw), .1, Math.cos(P.yaw)) }; } else o.gaze = o.hold = null; o.freeze = dead; if (dead && !ansa.dying) { ansa.dying = true; o.freeze = false; } if (!dead) ansa.dying = false; if (dead) { o.state = poseOf(P.lastState || 'idle'); o.vel.set(0, 0, 0); } o.floor = G.ground.height(o.pos.x, o.pos.z); if (o.floor > o.pos.y + .3) o.floor = o.pos.y - 3;
      if (dt > 0) ansa.pose(dt, o);
      const H = G.hunter; if (H?.pos && H.mode && H.mode !== 'sleep') {
        if (!h.seen) { h.seen = true; h.last.copy(H.pos); sis.reset(); h.yaw = H.yaw || 0; sis.show(true); }
        if (dt > 0) { h.vel.subVectors(H.pos, h.last).divideScalar(dt); if (h.vel.length() > 60) { h.vel.set(0, 0, 0); sis.reset(); } h.last.copy(H.pos); const s = Math.hypot(h.vel.x, h.vel.z); h.speed = damp(h.speed, s, 14, dt); if (H.yaw != null) h.yaw = H.yaw; else if (s > .5) h.yaw = Math.atan2(h.vel.x, h.vel.z);
          const fl = G.ground.height(H.pos.x, H.pos.z), air = H.pos.y > fl + .35; sis.pose(dt, { pos: H.pos, vel: h.vel, yaw: h.yaw, speed: h.speed, state: H.mode === 'climb' ? 'climb' : air ? (h.vel.y > 0 ? 'jump' : 'fall') : H.mode === 'touch' ? 'palm' : h.speed > 3.4 ? 'skate' : h.speed > .25 ? 'walk' : 'still', time: (h.mt = H.mode === h.mode ? (h.mt || 0) + dt : 0), gaze: /wait|fire|walk|hand/.test(H.mode) ? Math.atan2(G.player.pos.x - H.pos.x, G.player.pos.z - H.pos.z) : null, grounded: !air, floor: fl, look: H.look }); h.mode = H.mode; }
      } else if (h.seen) { h.seen = false; sis.show(false); }
      for (const w of made) w.frame?.(dt);
    },
  };
  return api;
}
