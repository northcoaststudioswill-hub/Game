// Porcelain. Everything here can be broken from the side or behind, and says no from the front. (Knox)
import * as THREE from 'three';
import { installGuards } from './guards.js';
import { installBeasts } from './beasts.js';
import { installSale } from './sale.js';
import { installCentres } from './centres.js';
import { installDragon } from './dragon.js';
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
export const vec = p => Array.isArray(p) ? new THREE.Vector3(...p) : new THREE.Vector3(p.x, p.y, p.z);
export const TELL = 0xe8321f;

export default function create(G) {
  const F = {
    queue: [], list: new Set(), encounters: new Set(), tokens: 0, maxTokens: 2, lastTell: -9, lastHurt: -9, G,
    get fight() { for (const e of F.encounters) if (e.state === 'fight') return e; return null; },
    playing: () => G.game.state === 'playing',
    // May this foe wind up now? One at a time on floors 0 to 3, two in the gallery. Never from outside the picture or from behind a column. Never right after a hit, never while the bull is still dizzy.
    turn(E) {
      const max = G.game.levelId === 'store' && G.game.floor >= 4 ? 2 : 1, P = G.player; if (F.tokens >= max || G.time.t - F.lastTell < (max > 1 ? .9 : .5) || G.time.t - F.lastHurt < 1.6 || P.state === 'clonk' || P.state === 'hurt') return false;
      return F.sees(E);
    },
    sees(E) {
      const C = G.camera; C.updateMatrixWorld(); v1.copy(E.pos).setY(E.pos.y + 1.1); v2.copy(v1).project(C); if (Math.abs(v2.x) > .94 || Math.abs(v2.y) > .94 || v2.z > 1) return false;
      v2.copy(v1).sub(C.position); const d = v2.length(), w = G.physics.raycast(C.position, v2.divideScalar(d), d - .6); return !w || w.distance > d - .8;
    },
    grace() { let n = 0; for (const f of F.list) if (!f.dead) n++; return n > 2 ? 5 : 3.2; },
    // Shocks from the shop: stomp, kick, falling statues and chandeliers, goods landing on heads.
    // On the way down nobody is after his life any more. A mended guard goes for the cup.
    strike(E, { knock = 9 } = {}) {
      const P = G.player; if (!E.mended || !P.cup?.held) return P.hurt({ damage: 1, from: E.pos.clone(), knock }) !== false;
      if (['hurt', 'dead', 'cine'].includes(P.state)) return false; P.cup.bump(.5, 'guard'); const x = P.pos.x - E.pos.x, z = P.pos.z - E.pos.z, d = Math.hypot(x, z) || 1; P.vel.x += x / d * 5; P.vel.z += z / d * 5; F.lastHurt = G.time.t; G.cam?.shake?.(.2, .2); G.events.emit('cup:grab', { pos: E.pos.clone() }); return true;
    },
    hit({ pos, radius = 1, power = 10, dir = null, source = '' }) { for (const f of [...F.list]) { if (f.dead) continue; v1.copy(f.pos).sub(pos); if (Math.abs(v1.y) > 2.6) continue; const d = Math.hypot(v1.x, v1.z); if (d > radius + f.r) continue; f.shock({ power, source, d, dir: dir ? v2.copy(dir).clone() : v1.clone().setY(0).normalize() }); } },
    step(dt) {
      while (F.queue.length) G.removeEntity(F.queue.pop());
      G.sale?.step(dt); if (!G.sale?.active) for (const e of F.encounters) e.tick(dt);
      // they keep their distance from each other, so there is always a flank to find
      for (const a of F.list) { if (a.dead) continue; for (const b of F.list) { if (b === a || b.dead || Math.abs(a.pos.y - b.pos.y) > 2) continue; const x = a.pos.x - b.pos.x, z = a.pos.z - b.pos.z, d = Math.hypot(x, z), w = 3; if (d < w && d > .01 && (a.state === 'march' || d < a.r + b.r)) { const k = (w - d) * 1.3 * dt / d, nx = a.pos.x + x * k, nz = a.pos.z + z * k, g = G.physics.groundAt(nx, a.pos.y + .8, nz, 1.6); if (g) { a.pos.x = nx; a.pos.z = nz; } } } }
      // furniture in flight: the bull's own artillery
      for (const m of G.stock.missiles) { const sp = m.vel ? Math.hypot(m.vel.x, m.vel.z) : 0; if (sp < 5) continue; for (const f of F.list) { if (f.dead || Math.abs(f.pos.y - m.pos.y) > 1.6 || Math.hypot(f.pos.x - m.pos.x, f.pos.z - m.pos.z) > f.r + m.r * .8) continue; const dir = m.vel.clone().setY(0).normalize(); f.shock({ power: sp + 6, source: 'missile', d: 0, dir }); G.stock.smash(m, { dir, speed: sp, src: 'missile' }); break; } }
    },
    levelEnd() { F.list.clear(); F.encounters.clear(); F.tokens = 0; F.lastTell = F.lastHurt = -9; },
  };
  installGuards(G, F); installBeasts(G, F); installCentres(G, F); installSale(G, F); installDragon(G, F);
  G.events.on('player:hurt', () => { F.lastHurt = G.time.t; });   // one lesson at a time: no second counter within 3 s
  G.events.on('player:respawn', e => { F.tokens = 0; for (const f of F.list) f.reset?.(); for (const n of F.encounters) n.reset(e); });

  G.events.on('phase', e => { if (e.phase === 'down') for (const n of F.encounters) n.down(); });
  // encounter: foes come down off their shelves when the bull walks in. def {id, pos, radius, foes | waves:[[defs]], floor}
  G.spawners.encounter = def => {
    const pos = vec(def.pos), r = def.radius ?? 9, waves = def.waves || [def.foes || []], ents = []; let state = G.game.phase === 'down' ? 'mend' : 'wait', wave = 0, pause = 0, fails = 0;
    // what comes back, with gold in the cracks: at most two of the guards who fell here
    const mended = waves.flat().filter(d => ['shield', 'spear', 'guard_shield', 'guard_spear'].includes(d.type || d)).slice(0, 2);
    const rise = () => { for (const [i, d] of mended.entries()) { const e = G.spawn({ ...d, type: d.type || d, awake: true, order: i, mended: true }); if (e) { ents.push(e); e.ctl.rise?.(); G.fx.burst?.('gold', e.ctl.pos.clone(), { n: 18 }); } } if (ents.length) G.events.emit('foe:mend', { id: def.id, pos }); };
    const send = () => waves[wave].forEach((d, i) => { const e = G.spawn({ ...d, type: d.type || d, awake: true, order: i, ease: fails >= 2 ? 1 : 0 }); if (e) { ents.push(e); G.fx.burst?.('dust', e.ctl.pos.clone(), { n: 8 }); } });
    const E = { id: def.id, pos, radius: r, get state() { return state; }, get wave() { return wave; }, get fails() { return fails; }, get foes() { return ents.map(e => e.ctl); },
      tick(dt) {
        const P = G.player.pos;
        if (state === 'mend') { if (F.playing() && Math.abs(P.y - pos.y) < 3 && Math.hypot(P.x - pos.x, P.z - pos.z) < r + 3) { state = 'guarded'; rise(); } return; }
        if (state === 'guarded') return;
        if (state === 'wait') { if (F.playing() && Math.abs(P.y - pos.y) < 4 && Math.hypot(P.x - pos.x, P.z - pos.z) < r) { state = 'fight'; wave = 0; pause = 0; send(); G.events.emit('encounter:start', { id: def.id, pos }); } }
        else if (state === 'fight' && ents.every(e => e.ctl.dead)) {
          if (wave < waves.length - 1) { if ((pause += dt) > .8) { pause = 0; wave++; send(); G.events.emit('encounter:wave', { id: def.id, wave }); } return; }
          state = 'clear'; G.events.emit('encounter:clear', { id: def.id, pos });
        }
      },
      skip() { for (const x of ents) G.removeEntity(x); ents.length = 0; state = G.game.phase === 'down' ? 'mend' : 'clear'; },   // a fight won stays won after a resume
      down() { for (const x of ents) G.removeEntity(x); ents.length = 0; state = 'mend'; },
      reset(e) { if (state === 'guarded') return E.down(); if (state !== 'fight') return; if (!e?.soft) fails++; state = 'wait'; for (const x of ents) G.removeEntity(x); ents.length = 0; } };
    if (def.ring) G.stock.clearRing(pos, def.ring, i => String(i.tag || '').startsWith('centre'));   // store.js already keeps tall goods 6.5 m away from every fight
    F.encounters.add(E); return { encounter: E, dispose() { F.encounters.delete(E); } };
  };
  return F;
}
