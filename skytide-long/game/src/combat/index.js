// Combat: enemies, projectiles, hazards, encounters, boss, and the rules that tie them to Tolly's ring. (Knox)
import * as THREE from 'three';
import { installEnemies } from './enemies.js';
import { installHazards } from './hazards.js';
import { installBoss } from './boss.js';
import { installFlood } from './flood.js';

export const TELL = 0xff2e9a;   // reserved: only ever means "this is about to hit you, and it is open"
const _v = new THREE.Vector3();

export default function create(G) {
  const C = {
    enemies: new Set(),          // live enemy controllers
    encounters: new Set(),
    stings: 0, anger: 0, lastSting: -9, lastTell: -9, tokens: 0, maxTokens: 2,     // how many enemies may wind up at the same time. Two is a fight, three is noise.
    playerCenter: new THREE.Vector3(),
    hittable() { const s = G.player.state; return G.game.state === 'playing' && s !== 'zip' && s !== 'ring' && s !== 'dead' && s !== 'cine' && s !== 'swim'; },
    // Every source of damage goes through here so a committed ring always wins the trade.
    hurt(from, { damage = 1, knock = 9 } = {}) { if (!C.hittable()) return false; const hp = G.player.health, r = G.player.hurt({ damage, from: _v.copy(from).clone(), knock }) !== false; if (r && G.player.health < hp) C.whence(from); return r; },
    // where did that come from? Cleo draws the streaks (burst 'from'), Finn sets the sound on that side
    whence(from) { const P = G.player.pos; G.events.emit('player:struck', { from: from.clone(), angle: Math.atan2(from.x - P.x, from.z - P.z) }); },
    // said once in a game, at the first chance after n stings, and not to somebody who dies in that moment: it asked for exactly n and could be missed for ever (Tess)
    told: false, tell(n) { if (C.told || C.stings < n || G.player.health <= 0) return; C.told = true; G.ui?.prompt?.('throw', 'Wait until it opens'); },
    // Spines: a hit you take WHILE keeping your bounce, so a chain is never cut. player.hurt() refuses during a ring by design, hence its own path.
    sting(from, type) {
      const P = G.player; if (G.game.state !== 'playing' || G.time.t - C.lastSting < 5) return false;
      if (G.game.levelId === 'mesas') { C.lastSting = G.time.t - 2; C.stings++; C.tell(3); return false; }   // the first place only ever shoves you back
      C.lastSting = G.time.t; C.stings++;
      P.hurt({ damage: 1, from: from.clone(), knock: 0, force: true }); G.events.emit('enemy:sting', { type, pos: from.clone() });
      C.tell(2); return true;
    },
    // spherical test against Tolly's bell (centre .75 m above the feet)
    touches(pos, r) { return C.playerCenter.distanceToSquared(pos) < (r + .5) ** 2; },
    // what one feels stays here; what one SEES is Cleo's (chars/shatter.js, fx.hit), and it comes while the shell still stands
    feel(kind, pos, x = {}) {
      if (G.fx.hit && x.ctl) { if (kind === 'crack') { G.hitstop(.035); G.cam?.shake?.(.12, .12); } else if (kind === 'break') { G.hitstop(.055); G.cam?.shake?.(.22, .18); } else if (kind === 'perfect') { G.hitstop(.11); G.cam?.shake?.(.4, .28); G.cam?.kick?.(7); } else if (kind === 'slam') G.cam?.shake?.(.5, .35); G.fx.hit(kind, { pos, ...x }); return; }
      if (kind === 'crack') { G.hitstop(.035); G.cam?.shake?.(.12, .12); G.fx.burst('spark', pos, { count: 8 }); }
      else if (kind === 'break') { G.hitstop(.055); G.cam?.shake?.(.22, .18); G.fx.burst('shell', pos, { count: 16 }); }
      else if (kind === 'perfect') { G.hitstop(.11); G.cam?.shake?.(.4, .28); G.cam?.kick?.(7); G.fx.burst('ringPerfect', pos, { count: 26 }); G.fx.ringWave?.(pos, 9, 0xffe7a0); G.art.pulse?.(pos, 18, 1.4); }
      else if (kind === 'slam') { G.cam?.shake?.(.5, .35); G.fx.burst('slam', pos, { count: 24 }); }
    },
    step(dt) {
      C.playerCenter.copy(G.player.pos).y += .75;
      for (const e of C.encounters) e.tick(dt);
    },
    // the fight that is going on right now, for anyone who should keep out of it: {pos, radius} or null
    get fight() { for (const e of C.encounters) if (e.state === 'fight') return { pos: e.pos, radius: e.radius }; const B = C.boss; return B && B.phase && !B.dead ? { pos: B.base, radius: 30 } : null; },
    levelEnd() { C.enemies.clear(); C.encounters.clear(); C.tokens = 0; C.lastTell = -9; },
  };
  installHazards(G, C); installEnemies(G, C); installBoss(G, C); installFlood(G, C);

  // A slam rings everything around it; the struck target itself is handled by the player's own onRing call.
  G.events.on('ring', info => {
    if (info.kind !== 'slam') return;
    for (const t of G.targets.near(info.pos, info.radius ?? 4)) if (t !== info.target && t.onSlam) t.onSlam(info);
  });
  G.events.on('player:respawn', ev => { C.tokens = 0; for (const e of C.enemies) e.reset(); for (const e of C.encounters) e.reset(ev); });

  // encounter: foes sleep until Tolly walks in; clears when all are broken (def.foes, or def.waves = [[defs], [defs]]); then opens a gate and/or drops a reward.
  G.spawners.encounter = def => {
    const pos = vec(def.pos), r = def.radius ?? 12, foes = [], waves = def.waves || [def.foes]; let state = 'wait', wave = 0, pause = 0, fails = 0;
    const send = () => waves[wave].forEach((f, i) => { const e = G.spawn({ ...f, respawn: 0, awake: true, order: i, ease: fails >= 2 ? 1 : 0 }); if (e) { foes.push(e); G.fx.burst('dust', e.object.position, { count: 14 }); } });
    const E = {
      get state() { return state; }, id: def.id, pos, radius: r + 4, foes, get fails() { return fails; },
      get wave() { return wave; },
      tick(dt) {
        if (state === 'wait' && G.game.state === 'playing' && Math.hypot(G.player.pos.x - pos.x, G.player.pos.z - pos.z) < r && Math.abs(G.player.pos.y - pos.y) < (def.height ?? 6)) {
          state = 'fight'; wave = 0; send();
          G.events.emit('encounter:start', { id: def.id, pos });
        } else if (state === 'fight' && foes.length && foes.every(f => f.ctl.dead)) {
          if (wave < waves.length - 1) { if ((pause += dt) > .8) { pause = 0; wave++; send(); G.events.emit('encounter:wave', { id: def.id, wave, pos }); } return; }
          /* the last one of a fight is a moment: everything stands for a breath, then the bell of the place answers */ G.hitstop(.1); G.events.emit('encounter:last', { pos: foes.at(-1)?.ctl.pos.clone() || pos, slow: .1, n: foes.length });
          state = 'clear'; G.events.emit('encounter:clear', { id: def.id, gate: def.gate, pos }); def.onClear?.();
          if (def.reward) G.spawn(def.reward);
        }
      },
      reset(e) { if (state !== 'fight') return; if (!e?.soft) fails++; state = 'wait'; wave = 0; pause = 0; for (const f of foes) G.removeEntity(f); foes.length = 0; },
    };
    C.encounters.add(E);
    return { encounter: E, dispose() { C.encounters.delete(E); } };
  };
  return C;
}
export function vec(p) { return Array.isArray(p) ? new THREE.Vector3(...p) : new THREE.Vector3(p.x, p.y, p.z); }
