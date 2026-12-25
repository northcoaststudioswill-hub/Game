// Everything with a body (Pip): Ansa, her sister, the statues, walkers and small foes. Others decide where things are; this draws them.
import * as THREE from 'three';
import { createSister } from './ansa.js';
import { FOES } from './small.js';
import { damp, figure } from './kit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const kinds = { table: () => import('./table.js'), heron: () => import('./heron.js') };
export default async function create(G) {
  const ansa = createSister(G), sis = createSister(G, { ghost: true }), made = new Set(), makers = {}; ansa.add(G.scene); sis.add(G.scene); sis.show(false);
  for (const k in kinds) try { makers[k] = (await kinds[k]()).default; } catch (e) { console.warn('chars: no', k, e.message); }
  // ---- statues: she stays where she died. Six poses are frozen once, every statue is an instance of one of them.
  const POSES = ['skate', 'carve', 'jump', 'fall', 'land', 'idle'], stat = {}, dummy = new THREE.Object3D();
  function poses() { const s = createSister(G), o = { pos: V(), vel: V(0, 0, 11), yaw: 0, speed: 11, time: .1, grounded: true, coat: 4, floor: 0 }; for (const p of POSES) { s.reset(); const air = p === 'jump' || p === 'fall'; o.state = p; o.grounded = !air; o.speed = p === 'idle' ? 0 : 11; o.vel.set(0, p === 'jump' ? 5 : p === 'fall' ? -6 : 0, o.speed); o.yaw = 0; for (let i = 0; i < 50; i++) { o.yaw += p === 'carve' ? .9 / 60 : 0; if (p === 'carve') o.vel.set(Math.sin(o.yaw) * 11, 0, Math.cos(o.yaw) * 11); s.pose(1 / 60, o); } const m = stat[p] = new THREE.InstancedMesh(s.bake(), figure(G), 24); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; G.scene.add(m); } }
  const poseOf = s => POSES.includes(s) ? s : /slide|rise|hurt/.test(s) ? 'land' : s === 'lifted' ? 'skate' : 'idle';
  function statues() { if (!stat.idle) return; for (const p of POSES) stat[p].count = 0; for (const s of G.save.data.statues || []) { const m = stat[poseOf(s.state)]; if (m.count >= 24) continue; dummy.position.set(s.x, s.y, s.z); dummy.rotation.set(0, s.yaw, 0); dummy.updateMatrix(); m.setMatrixAt(m.count++, dummy.matrix); m.instanceMatrix.needsUpdate = true; } for (const p of POSES) stat[p].visible = stat[p].count > 0; }
  poses(); G.events.on('player:respawn', () => { ansa.reset(); statues(); });
  const o = { vel: V(), pos: V() }, h = { vel: V(), pos: V(), last: V(), yaw: 0, speed: 0, seen: false, air: 0 }; let salted = 0, side = 0;
  const api = {
    ansa, sister: sis, statues,
    walker(kind, at = {}) { const f = makers[kind]; if (!f) return null; const w = f(G, at); made.add(w); if (w.object) G.scene.add(w.object); return w; },
    foe(type) { return FOES[type]?.(G) || null; },
    drop(w) { if (made.delete(w)) { G.scene.remove(w.object); w.dispose?.(); } },
    levelStart() { ansa.reset(); sis.reset(); h.seen = false; statues(); }, levelEnd() { for (const w of [...made]) api.drop(w); },
    frame(dt) {
      const P = G.player, dead = G.game.state === 'dead'; salted = dead ? salted + dt : 0;
      const c = P.cine; o.pos.copy(P.pos); o.vel.copy(P.vel); o.yaw = P.yaw; o.speed = P.speed; o.state = P.state; o.time = P.stateTime || 0; o.grounded = P.grounded !== false; o.coat = P.coat ?? 4; o.freeze = dead && salted > .5; if (dead) { o.state = poseOf(P.lastState || 'idle'); o.vel.set(0, 0, 0); } o.floor = G.ground.height(o.pos.x, o.pos.z); if (o.floor > o.pos.y + .3) o.floor = o.pos.y - 3;
      if (dt > 0) ansa.pose(dt, o);
      const H = G.hunter; if (H?.pos && H.mode && H.mode !== 'sleep') {
        if (!h.seen) { h.seen = true; h.last.copy(H.pos); sis.reset(); h.yaw = H.yaw || 0; sis.show(true); }
        if (dt > 0) { h.vel.subVectors(H.pos, h.last).divideScalar(dt); if (h.vel.length() > 60) { h.vel.set(0, 0, 0); sis.reset(); } h.last.copy(H.pos); const s = Math.hypot(h.vel.x, h.vel.z); h.speed = damp(h.speed, s, 14, dt); if (H.yaw != null) h.yaw = H.yaw; else if (s > .5) h.yaw = Math.atan2(h.vel.x, h.vel.z);
          const fl = G.ground.height(H.pos.x, H.pos.z), air = H.pos.y > fl + .35; sis.pose(dt, { pos: H.pos, vel: h.vel, yaw: h.yaw, speed: h.speed, state: air ? (h.vel.y > 0 ? 'jump' : 'fall') : H.mode === 'wait' ? 'still' : H.mode === 'hand' || H.mode === 'touch' ? 'salt' : h.speed > .6 ? 'skate' : 'still', time: 0, grounded: !air, floor: fl, look: H.look }); }
      } else if (h.seen) { h.seen = false; sis.show(false); }
      for (const w of made) w.frame?.(dt);
    },
  };
  return api;
}
