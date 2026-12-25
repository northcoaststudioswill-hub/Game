// The three walkers: what they want, what brings them down. Bodies and gaits are Pip's (bus #41). (Knox)
import * as THREE from 'three';
import { inside } from './index.js';
const RANGE = { table: { x: -130, z: 60, r: 80 }, heron: { x: 170, z: -70, r: 100 }, rib: { x: 0, z: -260, r: 90 } };
export function installWalkers(G, F) {
  F.startWalkers = level => { if (!G.chars.walker || level.noWalkers) return; for (const n of level.walkers || (level.id === 'plain' ? ['table'] : [])) { const w = n === 'table' ? table(level) : null; if (w) F.walkers.push(w); } };
  // THE TABLE. It walks its round and does not mind you. A planted foot inside a loop that falls: it sinks and the Table stumbles. All four, one after another or in one great ring: it kneels.
  // A foot works itself free after FREE seconds, so four small loops need purpose, not luck. Then up the neck, and along the red seam from end to end.
  function table(level) {
    const R = level.ranges?.table || RANGE.table, W = G.chars.walker('table', { x: R.x + R.r * .7, z: R.z, yaw: 0 }), FREE = 55, stuck = [0, 0, 0, 0]; if (!W) return null; let phase = 'walk', a = 0, along = 0, kneelAt = 0, best = 0;
    if (W.object && !W.object.parent) G.scene.add(W.object); for (const m of W.movers || []) { const on = m.enabled; G.physics.addMover(m); if (on === false) m.enabled = false; }
    const S = { name: 'table', W, get state() { return phase; }, get feet() { return W.feet; }, get seam() { return W.seam; }, get along() { return along; }, stuck, down: false,
      loop(poly) { if (phase !== 'walk') return; W.feet.forEach((f, i) => { if (!stuck[i] && f.planted && inside(poly, f.pos.x, f.pos.z)) { stuck[i] = FREE; W.sink(i, 4); } }); if (stuck.every(s => s > 0)) kneel(); },
      fell() { phase = 'down'; S.down = true; stuck.fill(1e9); W.lie(true); G.game.stats.walkers.push('table'); },
      step(dt) {
        if (phase === 'walk') {
          const n = stuck.filter(s => s > 0).length, px = W.pos.x, pz = W.pos.z; a = Math.atan2(px - R.x, pz - R.z); const tx = R.x + Math.sin(a + .5) * R.r * .7, tz = R.z + Math.cos(a + .5) * R.r * .7, yaw = W.yaw; let e = (Math.atan2(tx - px, tz - pz) - yaw) % 6.28318; if (e > Math.PI) e -= 6.28318; if (e < -Math.PI) e += 6.28318;
          W.drive(dt, { speed: n ? 0 : 1.7, /* a planted foot must stand about 8 s: a full-speed ring round it takes 5 */ turn: THREE.MathUtils.clamp(e, -.12, .12) }); for (let i = 0; i < 4; i++) if (stuck[i] > 0 && (stuck[i] -= dt) <= 0) { stuck[i] = 0; W.unsink?.(i); G.events.emit('walker:free', { name: 'table', foot: i, pos: W.feet[i].pos }); }
        } else if (phase === 'kneel') { W.drive(dt, { speed: 0, turn: 0 }); if (W.kneelT >= 1) { phase = 'climb'; G.events.emit('walker:open', { name: 'table', pos: W.seam[0].clone() }); } }
        else if (phase === 'climb') { W.drive(dt, { speed: 0, turn: 0 }); seam(); }
        else W.drive(dt, { speed: 0, turn: 0 });
      },
      dispose() { for (const m of W.movers || []) G.physics.removeMover(m); if (W.object) G.scene.remove(W.object); W.dispose?.(); } };
    function kneel() { phase = 'kneel'; W.kneel(); kneelAt = G.time.t; void kneelAt; }
    // skate the seam: within 2.5 m of it, forward only, blade down. It opens behind you.
    function seam() { const s = W.seam, P = G.player; if (!s || s.length < 2) return; const k = Math.min(s.length - 1, Math.floor(along)); for (let i = k; i < Math.min(s.length, k + 4); i++) if (s[i].distanceTo(P.pos) < 3 && P.state !== 'lifted' && P.grounded) best = Math.max(best, i + 1); if (best > along) { along = best; G.events.emit('walker:seam', { name: 'table', k: along / s.length, pos: P.pos.clone() }); } if (along >= s.length) { phase = 'down'; S.down = true; W.lie(false); G.game.down('table'); } }
    return S;
  }
}
