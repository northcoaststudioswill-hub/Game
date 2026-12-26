// The one who follows. (Knox)  She runs your line from its oldest end and it heals behind her. Rules she never breaks:
//   she is where the red ends, so you can always see her;  close to you she is slower than a skater who keeps skating;  after a touch she stands and looks at her hand.
//   LIFT takes the line away from her: she stops at its end, turns her head, and walks straight at you until she steps on a newer cut.
import * as THREE from 'three';
import { createLast } from './last.js';
import { createFirst } from './first.js';
const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, a = V(), b = V();
export const SISTER = { far: 18, near: 9.4, own: 8.6, walk: 2.5, stride: 6.4, climb: 1.7, reach: 1.15, rest: 3.2, perWalker: .9, wakeLine: 90, wakeTime: 20 };

export default function create(G) {
  const H = { pos: V(), yaw: 0, mode: 'sleep', speed: 0, gap: 99, on: 0, near: 0, away: 0, seen: 0, last: false, look: V(), awake: false, S: SISTER, wake, sleep, step, frame, levelStart, levelEnd }; let i = 0, t = 0, rest = 0, rig = null, stepAcc = 0, side = 1, stage = 0, lost = false, idleT = 0, path = 0, hush = 0, hop = 0, last = V(), prev = V();
  const L = () => G.line?.points || [], say = (n, d = {}) => G.events.emit('hunter:' + n, { pos: H.pos.clone(), ...d });
  H.scene = createLast(G, H); H.first = createFirst(G, H);
  const mode = m => { if (H.mode === m) return; H.mode = m; t = 0; };

  // Mercy at a climb (Leader #133). Learning a climb means failing at it, and she must not punish that. After a touch within 40 m of a climbing place she goes back
  // and stands 25 m off where you can see her, for 20 s; 35 s after the second touch at the same place. Leave the place and it is over.
  const CLIMB = new Set(['works', 'signal', 'trestle', 'bones', 'rock', 'towers', 'crown', 'table-view', 'heron-view', 'rib-view', 'glove', 'ribbon', 'blades', 'scarf', 'chair']), touches = new Map(); H.mercy = 0; let where = null, spot = null, blind = 0, gentle = 0;
  const climbAt = (P, r) => { let best = null, bd = r; for (const q of G.game.level?.places || []) if (CLIMB.has(q.name)) { const e = Math.hypot(q.pos.x - P.pos.x, q.pos.z - P.pos.z); if (e < bd) { bd = e; best = q; } } return best; };
  function spare() { where = climbAt(G.player, 40); if (!where) return; const n = (touches.get(where.name) || 0) + 1; touches.set(where.name, n); H.mercy = n > 1 ? 35 : 20; spot = null; say('mercy', { place: where.name, secs: H.mercy }); }
  // 25 m from you, on level open ground, in the picture if there is such a spot, and as near as possible to where she stands
  function lookout(P) { let best = null, bs = -1e9; const lv = G.game.level, h0 = lv.base?.(P.pos.x, P.pos.z) ?? 0; for (let k = 0; k < 20; k++) { const w = k / 20 * 6.283, x = P.pos.x + Math.sin(w) * 25, z = P.pos.z + Math.cos(w) * 25, g = G.ground.height(x, z); if (!G.ground.cutable(x, z) || Math.abs(g - (lv.base?.(x, z) ?? h0)) > 1.5) continue; b.set(x, g + 1, z).project(G.camera); const s = (b.z < 1 && Math.abs(b.x) < .8 && Math.abs(b.y) < .85 ? 40 : 0) - Math.hypot(x - H.pos.x, z - H.pos.z); if (s > bs) { bs = s; best = [x, z]; } } return best; }
  function watch(dt, P, d) {
    H.mercy -= dt; H.gap = 20; if (H.mercy <= 0 || Math.hypot(P.pos.x - where.pos.x, P.pos.z - where.pos.z) > 50) { H.mercy = 0; H.seen = 0; gentle = 10; mode('walk'); return; }
    blind = H.inShot ? 0 : blind + dt; if (!spot || blind > 4 || (d < 16 && H.speed < .1)) { spot = lookout(P) || spot; blind = 0; } const x = spot ? spot[0] - H.pos.x : 0, z = spot ? spot[1] - H.pos.z : 0, l = Math.hypot(x, z);
    if (l < .5) { H.speed = 0; mode('wait'); const e = Math.atan2(Math.sin(Math.atan2(P.pos.x - H.pos.x, P.pos.z - H.pos.z) - H.yaw), Math.cos(Math.atan2(P.pos.x - H.pos.x, P.pos.z - H.pos.z) - H.yaw)); H.yaw += e * Math.min(1, dt * 4); return; }
    mode('walk'); H.speed += (6 - H.speed) * Math.min(1, dt * 2); const m = Math.min(l, H.speed * dt); H.pos.x += x / l * m; H.pos.z += z / l * m; const g = G.ground.height(H.pos.x, H.pos.z); H.pos.y += clamp(g - H.pos.y, -14 * dt, 14 * dt);
  }
  function levelStart() { H.first?.levelStart(G.game.level); touches.clear(); H.mercy = gentle = 0; H.awake = false; H.mode = 'sleep'; H.gap = 99; idleT = path = hush = 0; cur = null; stage = 0; if (!rig) { rig = G.chars.drawsSister ? { object: new THREE.Group(), set() { } } : standIn(); G.scene.add(rig.object); } rig.object.visible = false; }
  function levelEnd() { H.awake = false; H.mode = 'sleep'; if (rig) rig.object.visible = false; }
  // she steps out of nothing at the oldest end of the line, never closer than 60 m of line
  function wake(at = null) { if (H.awake) return; H.first.stop(); const p = L(); H.awake = true; if (at) { H.pos.copy(at); mode('walk'); } else if (p.length && G.time.t - p[0].t > 6) { i = 0; while (i < p.length - 2 && G.time.t - p[i].t > 16) i++; cur = p[i]; part = 0; H.pos.set(cur.x, cur.y, cur.z); H.on = cur.d || 0; mode('line'); }   /* she is never more than about 20 s away once she is up */ else { a.copy(G.player.facing).multiplyScalar(-70).add(G.player.pos); H.pos.copy(a).y = G.ground.height(a.x, a.z); mode('walk'); } rig.object.visible = true; stage = 0; say('wake'); }
  function sleep() { H.awake = false; mode('sleep'); H.gap = 99; H.near = 0; if (rig) rig.object.visible = false; }

  // her pace. seconds behind -> metres per second. The whole fairness of the game is in this line.
  const soft = () => { const w = G.foes.walkers?.find(w => w.name === 'heron'); return w && !w.down && w.grace && Math.hypot(w.W.pos.x - G.player.pos.x, w.W.pos.z - G.player.pos.z) < 150 ? 1 - w.grace * .06 : 1; };   // she loses heart where you have lost enough
  function pace(behind) { const k = (G.game.stats.walkers?.length || 0) * H.S.perWalker, assist = (G.save.data.settings.assistSister ?? 1) * soft(); const v = behind > 30 ? 48 : behind > 18 ? 26 : behind > 14 ? H.S.far : behind > 10 ? 13 : behind > 6 ? 11 : behind > 3 ? 10.2 : H.S.near; /* Ansa cruises at 12 */ return (v + k) * assist; }

  function step(dt) {
    if (G.night?.on) return G.night.sister(dt);
    const P = G.player, p = L(); if (G.game.state !== 'playing' && G.game.state !== 'cutscene') return;
    if (H.first.tick(dt)) return;
    if (H.scene.tick(dt)) { t += dt; last.copy(prev); prev.copy(H.pos); mode(['hand', 'close', 'night'].includes(H.scene.step) ? 'hand' : H.speed > .3 ? 'walk' : 'wait'); return finish(dt); } prev.copy(H.pos);
    if (!H.awake) { if (G.game.state === 'playing') { path += P.speed * dt; if ((idleT += dt) > H.S.wakeTime && path > H.S.wakeLine && !G.params.has('nosister')) wake(); } return; }
    t += dt; last.copy(H.pos); const dx = P.pos.x - H.pos.x, dz = P.pos.z - H.pos.z, dy = P.pos.y - H.pos.y, d = Math.hypot(dx, dz);
    if (H.mode === 'hand') return hand(dt, d);
    if (H.mode === 'touch') { H.speed = 0; if ((rest -= dt) <= 0) { if (H.mercy > 0) mode('walk'); else attach() || mode('walk'); } return finish(dt); }
    if (H.mercy > 0) { watch(dt, P, d); return finish(dt); } gentle -= dt;
    if (H.mode !== 'touch' && lightEdge(P)) { if (H.mode !== 'fire') { mode('fire'); say('fire'); } H.speed = 0; H.gap = 9; return finish(dt); } if (H.mode === 'fire') { attach() || mode('walk'); }
    if (H.mode === 'line') follow(dt, p, d);
    else if (H.mode === 'wait') { H.speed = 0; if (attach()) { say('found'); } else if (t > 1.6) { mode('walk'); say('walk'); } }
    else if (H.mode === 'walk') walk(dt, dx, dz, d);
    else if (H.mode === 'climb') climb(dt, dx, dz, d);
    const reach = Math.hypot(P.pos.x - H.pos.x, P.pos.z - H.pos.z) < H.S.reach && Math.abs(P.pos.y - H.pos.y) < 1.7;
    if (reach && H.seen >= 3 && G.game.state === 'playing' && !['salt', 'still', 'cine'].includes(P.state)) { mode('touch'); rest = H.S.rest; H.seen = 0; H.near = 1; P.touch(H.pos); spare(); }
    finish(dt);
  }
  // She holds on to a point of the line itself, not to a number, so loops may vanish and the rest join up without her losing her place.
  let cur = null, part = 0;
  function follow(dt, p, d) {
    if (!p.length) { mode('wait'); return; }
    if (!cur || p[i] !== cur) { i = cur ? p.indexOf(cur) : 0; if (i < 0) { cur = null; if (!attach()) { end(); return; } } else { cur = p[i]; } }
    const behind = Math.max(0, G.time.t - (cur.t ?? G.time.t)), was = Math.max(4, speedAt(p, i)); let v = pace(behind); { const T = [12, 9, 7, 5][Math.min(3, G.game.stats.walkers?.length || 0)] / (G.save.data.settings.assistSister || 1); if (behind > T) v = Math.max(v, was * 1.25 + 1); } /* somebody who keeps moving has her 12 s behind, and 9, 7, 5 as the walkers fall: she skates your own strokes a quarter faster until she is there (Echo #117) */ if (behind < 9) v = Math.min(v, Math.max(H.S.own, was * 1.14 + .4)); if (d < 14 && G.player.speed > 11) v = Math.min(v, G.player.speed - .6); v = Math.min(v, manners(d)); if (gentle > 0) v = Math.min(v, 9);
    H.speed += (v - H.speed) * Math.min(1, dt * 3); if (hush > 0) { hush -= dt; H.speed *= Math.exp(-8 * dt); } let go = H.speed * dt;
    while (go > 0 && i < p.length - 1) { const n = p[i + 1]; if (n.lift && n.hard !== false && (n.hard || Math.hypot(n.x - cur.x, n.z - cur.z) > 6)) { end(); return; } const len = Math.hypot(n.x - cur.x, n.y - cur.y, n.z - cur.z) || 1e-4, left = len * (1 - part); if (go >= left) { go -= left; part = 0; cur = p[++i]; } else { part += go / len; go = 0; } }
    const c = cur, n = p[i + 1]; if (n && (!n.lift || !n.hard)) { H.pos.set(c.x + (n.x - c.x) * part, c.y + (n.y - c.y) * part, c.z + (n.z - c.z) * part); hop = c.air || n.air ? 1 : 0; } else { H.pos.set(c.x, c.y, c.z); hop = 0; }
    if (!hop) { const g = G.ground.height(H.pos.x, H.pos.z); if (g > H.pos.y + 2.5) { mode('climb'); return; } H.pos.y = g; }
    H.on = c.d ?? i; G.line.heal?.(c.d); H.gap = behind; if (i >= p.length - 1 && d > H.S.reach) mode('walk');
  }
  const speedAt = (p, k) => { const q = p[Math.max(0, k - 3)], n = p[Math.min(p.length - 1, k + 3)]; return n.t > q.t ? (n.d - q.d) / (n.t - q.t) : 0; };
  function end() { mode('wait'); lost = true; say('lost'); }
  // is there a cut within a step of her? Then she has you again, from that point on
  function attach() { const p = L(); let best = -1, bd = 1.5 * 1.5, left = 9; for (let k = p.length - 1; k >= 0; k--) { const q = p[k], n = p[k + 1]; left = n ? (n.hard ? 0 : left + Math.hypot(n.x - q.x, n.z - q.z)) : 9; if (q.air || left < 2.5) continue; const x = q.x - H.pos.x, z = q.z - H.pos.z, e = x * x + z * z; if (e < bd && Math.abs(q.y - H.pos.y) < 3) { bd = e; best = k; } } if (best < 0 || best >= p.length - 2) return false; i = best; cur = p[best]; part = 0; H.on = cur.d ?? 0; lost = false; mode('line'); return true; }
  function walk(dt, dx, dz, d) {
    if (t > .4 && attach()) { say('found'); return; } const v = Math.min((d > 110 ? 9 : d > 60 ? 5 : H.S.walk) * (G.save.data.settings.assistSister ?? 1), manners(d)); H.speed += (v - H.speed) * Math.min(1, dt * 2); if (d < .05) return;
    const nx = H.pos.x + dx / d * H.speed * dt, nz = H.pos.z + dz / d * H.speed * dt, g = G.ground.height(nx + dx / d * .6, nz + dz / d * .6); if (g > H.pos.y + 1.4) { mode('climb'); return; } H.pos.x = nx; H.pos.z = nz; const gy = G.ground.height(nx, nz); H.pos.y += clamp(gy - H.pos.y, -14 * dt, 14 * dt); H.gap = d / 9;
  }
  // a wall in her way, a pillar with you on it: hand over hand. She never hurries here.
  function climb(dt, dx, dz, d) { H.speed = 0; const ux = dx / (d || 1), uz = dz / (d || 1), g = G.ground.height(H.pos.x + ux * .9, H.pos.z + uz * .9); if (H.pos.y < g - .05) { H.pos.y = Math.min(g, H.pos.y + H.S.climb * dt); } else { H.pos.x += ux * 1.1; H.pos.z += uz * 1.1; H.pos.y = G.ground.height(H.pos.x, H.pos.z); if (!attach()) mode('walk'); } H.gap = d / 9 + Math.max(0, g - H.pos.y) / H.S.climb; }
  // the end of the game: she comes, slowly, and takes the hand that is held out. Whoever runs the ending calls hunter.hand = true.
  function hand(dt, d) { const P = G.player; if (d > .9) { const v = Math.min(2.4, d); H.pos.x += (P.pos.x - H.pos.x) / d * v * dt; H.pos.z += (P.pos.z - H.pos.z) / d * v * dt; H.pos.y = G.ground.height(H.pos.x, H.pos.z); H.speed = v; } else { H.speed = 0; if (stage !== 9) { stage = 9; say('hand'); } } finish(dt); }
  Object.defineProperty(H, 'hand', { set(v) { if (v) { if (!H.awake) wake(); mode('hand'); stage = 0; } else mode('walk'); }, get() { return H.mode === 'hand'; } });
  // A fire is safe. She stops at the edge of its light and stands there, looking, for as long as you stay.
  function lightEdge(P) { const F = G.game.level?.fires || []; for (const f of F) { const q = f.pos || f; if (Math.hypot(P.pos.x - q.x, P.pos.z - q.z) < 7 && Math.hypot(H.pos.x - q.x, H.pos.z - q.z) < 9 && Math.abs(P.pos.y - q.y) < 4) return true; } return false; }
  // The promise: nobody is touched who has not had her in the picture for three seconds. Until then she keeps her distance behind you. It is worse than running.
  const manners = d => H.seen >= 3 || d > 11 ? 99 : d < 4 ? 0 : G.player.speed + (d - 4) * .8;
  const eye = new Float32Array(100); let eyeAt = 0, eyeT = 0, eyeIn = 0;
  function look(dt, d) { b.copy(H.pos).y += 1; b.project(G.camera); const inShot = b.z < 1 && Math.abs(b.x) < .96 && Math.abs(b.y) < .96 && d < 45; H.inShot = inShot; if (H.seen === 0) { eye.fill(0); eyeAt = 0; } eyeT += dt; if (inShot) eyeIn += dt; if (eyeT >= .1) { eye[eyeAt] = eyeIn; eyeAt = (eyeAt + 1) % 100; eyeT = eyeIn = 0; let s = 0; for (const q of eye) s += q; H.seen = Math.max(1e-6, s); } }   // seconds in the picture within the last ten, nothing else counts
  function finish(dt) {
    const mx = H.pos.x - last.x, mz = H.pos.z - last.z, m = Math.hypot(mx, mz), P = G.player; const want = m > .002 ? Math.atan2(mx, mz) : Math.atan2(P.pos.x - H.pos.x, P.pos.z - H.pos.z); if (m > .002 || (H.mode !== 'wait' && H.mode !== 'touch' && H.mode !== 'fire')) { let e = (want - H.yaw) % 6.28318; if (e > Math.PI) e -= 6.28318; if (e < -Math.PI) e += 6.28318; H.yaw += e * Math.min(1, dt * 9); }
    if ((stepAcc += m) > (H.speed > 5 ? H.S.stride / 2 : .8)) { stepAcc = 0; side = -side; G.events.emit('hunter:step', { pos: H.pos.clone(), side, speed: H.speed }); }
    H.away = Math.hypot(P.pos.x - H.pos.x, P.pos.z - H.pos.z); look(dt, H.away); H.near = clamp(1 - (Math.min(H.gap * 12, H.away * 1.6) - 6) / 60, 0, 1); const s = H.near > .92 ? 3 : H.near > .75 ? 2 : H.near > .45 ? 1 : 0; if (s > stage && H.mode !== 'hand') say('near', { gap: H.gap, level: s }); if (H.mode !== 'hand') stage = s;
  }
  function frame() { H.look.copy(G.player.pos).y += 1.5; if (!rig || !H.awake) return; rig.object.position.copy(H.pos); rig.object.rotation.y = H.yaw; rig.set({ mode: hop && H.mode === 'line' ? 'jump' : H.mode, speed: H.speed, t, look: G.player.pos, near: H.near }); }
  // every closed loop takes its length out of her way. In return she stops dead for a breath, longer if she is close: the price is fear, not a trap.
  G.events.on('loop', () => { if (H.awake && H.mode === 'line') { hush = H.gap < 5 ? 2.6 : 1.5; say('hush'); } });
  G.events.on('player:respawn', () => { if (!H.awake) return; sleep(); idleT = H.S.wakeTime - 12; });   // she lets you get up and go
  function standIn() { const o = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x0b0a0c, roughness: .8 }), c = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.45, 9).translate(0, .75, 0), m), h = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8).translate(0, 1.62, .02), m); o.add(c, h); o.traverse(q => { q.castShadow = true; }); return { object: o, set(s) { h.rotation.y = 0; o.rotation.x = s.mode === 'line' ? .12 : 0; } }; }
  return H;
}
