// Ghost racing: remembers your best run of each level and replays it beside you. Owned by Juno. Look: G.chars.ghost() (Pip).
import * as THREE from 'three';
const HZ = 12, MAX = 12 * 60 * 12, STATES = ['idle', 'run', 'skid', 'jump', 'air', 'flutter', 'throw', 'zip', 'ring', 'slam', 'bounce', 'slide', 'longjump', 'wall', 'hurt', 'dead', 'swim', 'cine'], N = 6;
const who = (() => { try { return +localStorage.getItem(globalThis.__SAVEKEY ? globalThis.__SAVEKEY + '-who' : 'skytide-who') || 1; } catch { return 1; } })(), key = id => (globalThis.__SAVEKEY || 'skytide') + '-ghost-' + (who > 1 ? who + '-' : '') + id;   /* every player races his own ghost (Dov) */
// Each sample is six integers, stored as differences: time (ms), x, y, z (cm), yaw (centi-rad), state.
const pack = a => { const p = [0, 0, 0, 0, 0, 0], out = []; for (let i = 0; i < a.length; i++) { const k = i % N; out.push(k === 5 ? a[i] : a[i] - p[k]); p[k] = a[i]; } return out; };
const unpack = a => { const p = [0, 0, 0, 0, 0, 0], out = new Array(a.length); for (let i = 0; i < a.length; i++) { const k = i % N; out[i] = p[k] = k === 5 ? a[i] : p[k] + a[i]; } return out; };
function standIn() { const m = new THREE.Mesh(new THREE.LatheGeometry([[.02, 1.5], [.3, 1.4], [.42, 1], [.5, .55], [.72, .25]].map(p => new THREE.Vector2(...p)), 14), new THREE.MeshBasicMaterial({ color: 0xbff5ff, transparent: true, opacity: .35, depthWrite: false, side: THREE.DoubleSide })); return { object: m, set({ pos, yaw }) { m.position.copy(pos); m.rotation.y = yaw; }, dispose() { m.geometry.dispose(); m.material.dispose(); } }; }
export function createGhost(G) {
  let rec = null, run = null, rig = null, i = 0, id = null, next = 0; const pos = new THREE.Vector3(), vel = new THREE.Vector3(), tail = [];
  const load = l => { try { const s = JSON.parse(localStorage.getItem(key(l)) || 'null'); return s?.d ? { time: s.time, d: unpack(s.d) } : null; } catch { return null; } };
  const drop = () => { if (!rig) return; G.scene.remove(rig.object); rig.dispose?.(); rig = null; };
  const on = () => G.save.data.settings.ghost !== false;
  const at = (k, j) => run.d[k * N + j];
  const E = {
    get time() { return run ? run.time : null; }, get active() { return !!rig; }, get samples() { return run ? run.d.length / N : 0; }, pos, load,
    best(l) { return load(l)?.time ?? null; },
    levelStart(l) { drop(); id = l.id; rec = []; next = 0; i = 0; run = load(id); },
    levelEnd() { drop(); rec = null; run = null; },
    step() {
      if (!rec || G.game.state !== 'playing') return; const t = G.game.stats.time; if (t < next) return; next = t + 1 / HZ; if (rec.length >= MAX * N) { rec = null; return; }
      const P = G.player; rec.push(Math.round(t * 1000), Math.round(P.pos.x * 100), Math.round(P.pos.y * 100), Math.round(P.pos.z * 100), Math.round(P.yaw * 100), Math.max(0, STATES.indexOf(P.state)));
    },
    frame() {
      const st = G.game.state; if (!run || !on() || (st !== 'playing' && st !== 'dead' && st !== 'cutscene' && st !== 'paused')) { if (rig) rig.object.visible = false; return; }
      if (!rig) { rig = G.chars.ghost?.() || standIn(); G.scene.add(rig.object); }
      const t = G.game.stats.time * 1000, n = run.d.length / N; if (i > 0 && at(i, 0) > t) i = 0; while (i < n - 2 && at(i + 1, 0) <= t) i++;
      const j = Math.min(n - 1, i + 1), a = at(i, 0), b = at(j, 0), u = Math.min(1, Math.max(0, (t - a) / Math.max(1, b - a))), dt = Math.max(.02, (b - a) / 1000);
      vel.set((at(j, 1) - at(i, 1)) / 100 / dt, (at(j, 2) - at(i, 2)) / 100 / dt, (at(j, 3) - at(i, 3)) / 100 / dt); const cut = vel.length() * dt > 14, k = cut ? 0 : u;
      pos.set(at(i, 1) + (at(j, 1) - at(i, 1)) * k, at(i, 2) + (at(j, 2) - at(i, 2)) * k, at(i, 3) + (at(j, 3) - at(i, 3)) * k).multiplyScalar(.01); let dy = (at(j, 4) - at(i, 4)) / 100; dy -= Math.PI * 2 * Math.round(dy / (Math.PI * 2));
      const state = STATES[at(i, 5)], since = (() => { let q = i; while (q > 0 && at(q - 1, 5) === at(i, 5) && i - q < 30) q--; return (t - at(q, 0)) / 1000; })();
      rig.set({ pos, yaw: at(i, 4) / 100 + dy * k, state, stateTime: since, vel, grounded: ['idle', 'run', 'skid', 'slide'].includes(state) }, G.time.dt);
      rig.object.visible = t <= run.time * 1000 + 400 && G.game.stats.time > .3 && pos.distanceTo(G.player.pos) > 1.3 && pos.distanceTo(G.camera.position) > 2.5;
    },
  };
  // How far ahead or behind you are when you reach a checkpoint. delta < 0 = faster than your best.
  G.events.on('checkpoint', ({ pos: p }) => { if (!run || !on() || !rec) return; let bi = -1, bd = 49; for (let k = 0; k < run.d.length / N; k++) { const dx = at(k, 1) / 100 - p.x, dy = at(k, 2) / 100 - p.y, dz = at(k, 3) / 100 - p.z, d = dx * dx + dy * dy + dz * dz; if (d < bd - .01) { bd = d; bi = k; if (d < 12) break; } } if (bi >= 0) G.events.emit('ghost:split', { delta: G.game.stats.time - at(bi, 0) / 1000 }); });
  G.events.on('level:clear', ({ id: l, stats }) => {
    const old = run?.time ?? null, beat = old === null || stats.time < old; if (!rec || !rec.length || l !== id) return;
    if (beat) { try { localStorage.setItem(key(l), JSON.stringify({ time: stats.time, d: pack(rec) })); } catch { } }
    G.events.emit('ghost:result', { time: stats.time, best: beat ? stats.time : old, previous: old, record: beat && old !== null }); rec = null;
  });
  return E;
}
