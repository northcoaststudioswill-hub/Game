/* FIGHT: the other side. What each man can see, what he thinks he hears, and what he does about it.
   In the light they see you, tell each other, get either side of you and take turns. In the dark they have your last footstep and nothing else. */
import { turnTo } from '../core/game.js';
import { KIND, MOVE, MEN } from './tune.js';
const sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt;
const FREE = { wait: 1, come: 1, lost: 1, match: 1, rummage: 1, back: 1 }, OPEN = { recover: 1, stagger: 1, held: 1, lost: 1, match: 1, rummage: 1, windup: 1, back: 1, shoved: 1 };
export function makeMen(game, F) {
  const { bus, world, render, people, player } = game, MATCH = 'fight:match', rng = game.rng('fight'), p = player.body, D = F.dez; let next = 0, last = null, pairAt = 0, pairMan = null;
  const M = {
    FREE, OPEN,
    make(def, i) {
      const id = def.id || `f${i}`, had = people.get(id), f = F.props.person(had && had.layer === 'tonight' ? had : null, def, id), K = KIND[def.kind || 'easy'], b = Object.assign(f.mover, { r: 0.27, h: 1.8 });
      const m = { id, i, def, K, figure: f, body: b, state: 'wait', t: 0, T: def.wait || 0.5, nerve: def.nerve || K.nerve, full: def.nerve || K.nerve, hurt: 0, sees: false, know: false, blind: 0, near: 0, forgot: 0, lx: b.x, lz: b.z,
        ear: 9, ex: 0, ez: 0, move: null, moves: 0, arm: 1, aim: 0, tx: 0, tz: 0, stop: 0, shake: 0, blocks: 0, blockT: 0, opened: 0, blindCd: 0, matches: def.matches ?? K.matches, dark: 0, jumpy: 0, rush: 0, loud: 0, calm: 0, coverCd: 0, vx: 0, vz: 0, v: 0, after: '', ring: F.props.ring(), ringT: 0, ringR: 0, hat: F.props.hatFor(f), bob: 0, hx: b.x, hz: b.z, hyaw: b.yaw, spent: false, fell: false };
      f.pose('still'); return m;
    },
    begin() { next = 1.1; last = null; pairMan = null; },
    /* something made a noise. After a loud one his ears are full, and a shoe is nothing. src: 'dez', 'thing' or a man, who does not hear himself */
    noise(x, z, r, src) { for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m === src || m.state === 'down') continue; const dx = m.body.x - x, dz = m.body.z - z; if (dx * dx + dz * dz > r * r) continue; if (typeof src === 'object' && !(m.jumpy > 0)) continue; if (m.ear < 0.9 && r < m.loud * 0.7) continue; m.loud = r; m.ear = 0; m.ex = x; m.ez = z; if (r >= MEN.noise.blow - 1) m.rush = 1.5; if (m.state === 'rummage' && r > 4 && !m.def.deaf) M.turn(m, 'come'); } },
    turn(m, state, T = 0) { m.state = state; m.t = 0; m.T = T; },
    perceive(w) {
      let any = null; const match = burning();
      for (let i = 0; i < F.men.length; i++) {
        const m = F.men[i], b = m.body; m.ear += w; m.blindCd -= w; m.jumpy -= w; if (m.state === 'down') { m.sees = false; continue; }
        const dx = p.x - b.x, dz = p.z - b.z, d = sqrt(dx * dx + dz * dz) || 1e-3, front = (sin(b.yaw) * dx + cos(b.yaw) * dz) / d; let vis = false;
        if (d < MEN.far && Math.abs(p.y - b.y) < 2.4 && world.sees(b.x, b.y + 1.62, b.z, p.x, p.y + 1.2, p.z)) {
          const lit = p.lit > 0.3 || (match && match.d < MEN.match.light);
          if (lit && front > (m.state === 'rummage' ? 0.55 : MEN.front)) vis = true;
          else if (d < (D.quiet ? MEN.nearQuiet : MEN.near) && front > MEN.frontDark) { m.near += w; if (m.near > MEN.nearFor) vis = true; } else m.near = Math.max(0, m.near - w * 2);
        } else m.near = 0;
        if (m.state === 'stagger' || m.state === 'held' || m.state === 'shoved') vis = vis && m.sees;
        if (vis !== m.sees) { m.sees = vis; bus.emit('fight.sees', m, vis); } if (vis) any = m;
      }
      /* whoever has you tells the others */
      for (let i = 0; i < F.men.length; i++) {
        const m = F.men[i]; if (m.state === 'down') continue; if (any && (m.sees || (dist(m.body, any.body) < MEN.share && m.state !== 'rummage'))) { m.forgot = 0; m.lx = p.x; m.lz = p.z; if (!m.know) { m.know = true; } }
        else if (m.know && (m.forgot += w) > MEN.forget) { m.know = false; m.dark = 0; }
      }
    },
    /* who goes, and when. One goes; the other comes half a beat behind, where a step to the side would put you */
    direct(w) {
      next -= w; if (F.rest || D.state === 'hurt' || D.mercy > 0.25 || F.time < 1) return; if (pairMan) { pairAt -= w; if (pairAt <= 0) { const m = pairMan; pairMan = null; if (m.state === 'come' && m.sees && dist(m.body, p) < m.K.reach + 0.9) M.windup(m, pick(m, true)); } }
      if (next > 0) return; let a = null, bd = 9; for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m.state !== 'come' || !m.sees || m.blocks) continue; if (busy(m)) return; const d = dist(m.body, p) + (m === last ? 0.7 : 0); if (d < bd) { bd = d; a = m; } }
      if (!a || dist(a.body, p) > a.K.reach + 0.55 || D.state === 'hugged') return; last = a; const mv = pick(a, false); M.windup(a, mv); next = MOVE[mv].t + rng.range(MEN.gap[0], MEN.gap[1]) + (mv === 'hug' ? 1 : 0);
      for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m !== a && m.state === 'come' && m.know) { const n = MOVE[m.K.moves[0]]; pairMan = m; pairAt = Math.max(0.05, MOVE[mv].t + (mv === 'hug' ? 0.55 : MEN.pairLag) - n.t); next += 0.5; break; } }
    },
    /* his friend can see it happen, and comes at once. This is what the light costs you */
    cover(m) { for (let i = 0; i < F.men.length; i++) { const o = F.men[i]; if (o === m || o.state !== 'come' || !o.sees || o.blocks || o.coverCd > F.time || dist(o.body, p) > o.K.reach + 1.1) continue; o.coverCd = F.time + 2.4; M.windup(o, pick(o, true)); last = o; pairMan = null; next = Math.max(next, o.T + 0.5); bus.emit('fight.cover', o, m); return; } },
    windup(m, mv, x, z) { const V = MOVE[mv]; m.move = V; m.kind = mv; m.arm = mv === 'second' ? -m.arm : rng.next() < 0.5 ? 1 : -1; M.turn(m, 'windup', V.t); m.aim = x === undefined ? 0 : 1; if (m.aim) { m.tx = x; m.tz = z; } m.ringT = 0; m.figure.pose(V.wind.endsWith('_') ? V.wind + (m.arm > 0 ? 'r' : 'l') : V.wind, V.t > 0.5 ? SLOWIN : QUICKIN); m.figure.speed = 0; bus.emit('fight.windup', m, mv, m.arm); },
    /* he takes n off his nerve. True if that was the last of it */
    shake(m, n, why) { if (m.state === 'down' || m.spent) return false; m.nerve -= n; m.hurt = m.full - m.nerve; if (why !== 'dark' && why !== 'tired') m.calm = 0; if (m.nerve <= 0) { F.finish(m, why); return true; } return false; },
    stagger(m, T, pose, push = 0, dx = 0, dz = 0) { if (m.state === 'down' || m.spent) return; drop(m); M.turn(m, 'stagger', T); m.vx = dx * push * 6; m.vz = dz * push * 6; m.figure.pose(pose, HIT); m.figure.speed = 0; },
    think(m, w) {
      const b = m.body, f = m.figure; if (m.stop > 0) { m.stop--; f.frozen = m.stop > 0; return; } m.t += w; m.shake = Math.max(0, m.shake - w * 5); if (m.blocks && (m.blockT -= w) <= 0) m.blocks = 0; ring(m, w);
      /* two men who can see you steady each other. Nobody steadies a man in the dark */
      if ((m.calm += w) > MEN.steadyAfter && m.sees && m.nerve < m.full && F.men.some(o => o !== m && o.state !== 'down')) { m.nerve = Math.min(m.full, m.nerve + MEN.steady * w); m.hurt = m.full - m.nerve; }
      if (m.state !== 'down' && F.time > MEN.late) M.shake(m, MEN.tired * w, 'tired'); const S = m.state; let v = 0; if (m.state === 'down') { b.y = world.ground(b.x, b.z, b.y); return; }
      if (S === 'wait') { f.pose('still'); if (m.t > m.T) M.turn(m, 'come'); }
      else if (S === 'rummage') { f.pose(m.i ? 'm_hold_up' : 'm_rummage'); if (m.t > m.T || (m.sees && m.t > 0.3)) { M.turn(m, 'come'); m.know = m.sees; } }
      else if (S === 'come') v = come(m, w);
      else if (S === 'back') { v = go(m, m.hx, m.hz, m.K.walk, 0.4, w); f.pose(v ? 'walk' : 'idle'); if (!v) M.turn(m, 'rummage', 14); if (m.sees && inside(p)) M.turn(m, 'come'); }
      else if (S === 'lost') v = lost(m, w);
      else if (S === 'match') v = match(m, w);
      else if (S === 'windup') v = windup(m, w);
      else if (S === 'recover') { const q = 1 - m.t / m.T; if (m.after && m.t > 0.12) { f.pose(m.after, { over: 0.16 }); m.after = ''; } world.move(b, m.vx * w * q, m.vz * w * q); if (m.t >= m.T) free(m); }
      else if (S === 'stagger') { const q = Math.max(0, 1 - m.t * 4); world.move(b, m.vx * w * q, m.vz * w * q); if (m.t >= m.T) free(m); }
      else if (S === 'shoved') shoved(m, w);
      else if (S === 'hugging') { b.yaw += turnTo(b.yaw, Math.atan2(p.x - b.x, p.z - b.z)) * 0.3; }
      f.speed = v; m.v = v; if (S !== 'held') b.y += (world.ground(b.x, b.z, b.y) - b.y) * Math.min(1, w * 16);
    },
    /* his arm arrives */
    land(m) {
      const b = m.body, V = m.move, s = sin(b.yaw), c = cos(b.yaw), f = m.figure; f.pose(V.hit.endsWith('_') ? V.hit + (m.arm > 0 ? 'r' : 'l') : V.hit, STRIKE); m.after = V.after.endsWith('_') ? V.after + (m.arm > 0 ? 'r' : 'l') : V.after; bus.emit('fight.swing', m, m.kind); M.noise(b.x, b.z, MEN.noise.scuffle, m); m.vx = s * 1.8; m.vz = c * 1.8;
      const dx = p.x - b.x, dz = p.z - b.z, d = sqrt(dx * dx + dz * dz) || 1e-3, front = (s * dx + c * dz) / d, side = (-c * dx + s * dz) / d * m.arm; let what = 'miss';
      if (m.kind === 'hug') { if (d < m.K.reach - 0.12 && front > 0.3 && D.can()) { M.turn(m, 'hugging'); f.pose('m_hug', STRIKE); D.hugged(m); return; } }
      else if (d < m.K.reach && front > 0.12 && side < 0.8) {
        if (D.state === 'step' && D.t < 0.34 && m.kind !== 'answer') { const under = (-c * D.dx + s * D.dz) * m.arm; what = under > 0.3 ? 'under' : under < -0.3 ? 'clip' : 'miss'; }
        else if (D.state === 'hold' && between(m)) what = 'shield'; else if (D.can()) what = 'hit';
      } else if (D.state === 'step' && D.t < 0.34 && d < m.K.reach + 0.9 && (-c * D.dx + s * D.dz) * m.arm > 0.3) what = 'under';
      /* in the dark a fist does not ask whose head it is */
      let mate = null; if (!m.sees || what === 'shield') for (let i = 0; i < F.men.length; i++) { const o = F.men[i]; if (o === m || o.state === 'down') continue; const ox = o.body.x - b.x, oz = o.body.z - b.z, od = sqrt(ox * ox + oz * oz) || 1e-3; if (od < m.K.reach + 0.25 && (s * ox + c * oz) / od > 0.25 && (what !== 'hit' || od < d)) mate = o; }
      if (mate) { what = 'friend'; mate.stop = m.stop = 7; mate.shake = 1; if (mate === D.held) D.letGo(); bus.emit('fight.friend', m, mate); game.cam.shake(0.3); M.noise(mate.body.x, mate.body.z, MEN.noise.blow, m); if (!M.shake(mate, MEN.friend, 'friend')) { M.stagger(mate, 1.1, 'm_head', 0.5, s, c); mate.jumpy = 3; m.blindCd = mate.blindCd = MEN.sorry; m.rush = mate.rush = 0; } M.shake(m, MEN.whiff, 'whiff'); }
      else if (what === 'hit' || what === 'clip') D.struck(m, V.hurt * (what === 'clip' ? 0.4 : 1), what === 'clip');
      if (V.then && what !== 'under' && what !== 'friend' && m.sees) { M.windup(m, V.then); return; }
      M.turn(m, 'recover', what === 'hit' ? V.done : what === 'under' ? V.miss + 0.15 : V.miss); m.opened = 0; if (what === 'under') { D.under(m); M.shake(m, MEN.whiff, 'whiff'); }
    },
    /* a man in the way of a fist */
    between: m => between(m), wake() { for (const m of F.men) if (m.state === 'rummage') M.turn(m, 'come'); }, drop, free
  };
  const SLOWIN = { over: 0.42 }, QUICKIN = { over: 0.24 }, STRIKE = { over: 0.05 }, HIT = { over: 0.06 }, dist = (a, b) => sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2), busy = m => m.state === 'windup' || m.state === 'hugging', mm = { d: 0 };
  function pick(m, second) { const L = m.K.moves; let k = L[m.moves++ % L.length]; if (second && k === 'hug') k = L[m.moves++ % L.length]; return k; }
  function burning() { for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m.state === 'match' && m.t > MEN.match.strike) { mm.d = dist(m.body, p); return mm; } } return null; }
  function inside(q) { const B = F.def.bounds; return !B || (q.x > B.x[0] && q.x < B.x[1] && q.z > B.z[0] && q.z < B.z[1]); }
  function between(m) { const h = D.held; if (!h || h === m) return false; const ax = p.x - m.body.x, az = p.z - m.body.z, l = sqrt(ax * ax + az * az) || 1, t = ((h.body.x - m.body.x) * ax + (h.body.z - m.body.z) * az) / l; return t > 0 && t < l; }
  function drop(m) { if (m.flame) { m.flame.removeFromParent(); m.flame = null; render.setLamp(MATCH, 0); } if (D.by === m) D.freed(); }
  function free(m) { m.figure.frozen = false; m.opened = 0; if (m.know || m.sees) M.turn(m, 'come'); else { M.turn(m, 'lost'); m.dark = 0; } }
  /* walk to a place, turning as he goes. Gives back his speed */
  function go(m, x, z, v, stop, w, face = true) { const b = m.body, B = F.def.bounds; if (B) { x = Math.max(B.x[0], Math.min(B.x[1], x)); z = Math.max(B.z[0], Math.min(B.z[1], z)); } const dx = x - b.x, dz = z - b.z, d = sqrt(dx * dx + dz * dz); if (d < stop) return 0; if (face) b.yaw += turnTo(b.yaw, Math.atan2(dx, dz)) * Math.min(1, w * 6); const k = Math.min(v, d * 6); world.move(b, dx / d * k * w, dz / d * k * w); return k; }
  function look(m, x, z, rate, w) { const b = m.body; b.yaw += turnTo(b.yaw, Math.atan2(x - b.x, z - b.z)) * Math.min(1, w * rate); }
  function come(m, w) {
    const b = m.body, f = m.figure; if (!m.know) { M.turn(m, 'lost'); m.dark = 0; return 0; }
    if (!inside(p)) { look(m, p.x, p.z, 4, w); f.pose('m_guard'); if (m.t > 5) M.turn(m, 'back'); return go(m, m.lx, m.lz, m.K.walk, 0.6, w, false); }
    /* the nearest stands in front. The other walks round behind you, because he can see to */
    let front = m, bd = 1e9; for (let i = 0; i < F.men.length; i++) { const o = F.men[i]; if (o.state === 'down' || !o.know) continue; const d = dist(o.body, p); if (d < bd - 0.01) { bd = d; front = o; } }
    const d = dist(b, p); let gx, gz, stand = m.K.stand; if (front === m || m.K.open) { const k = stand / (d || 1); gx = p.x + (b.x - p.x) * k; gz = p.z + (b.z - p.z) * k; } else { const q = front.body, a = Math.atan2(q.x - p.x, q.z - p.z), mine = Math.atan2(b.x - p.x, b.z - p.z), want = a + (turnTo(a, mine) < 0 ? -2.1 : 2.1); stand += 0.35; let t = turnTo(mine, want); t = mine + Math.max(-0.8, Math.min(0.8, t)); gx = p.x + sin(t) * stand; gz = p.z + cos(t) * stand; }
    const v = go(m, gx, gz, d > 4 ? m.K.run : m.K.walk, 0.16, w, d > 3.4); if (d <= 3.4) look(m, p.x, p.z, 8, w); f.pose(v > 0.3 ? (d > 4 ? 'run' : 'walk') : m.K.open ? 'guard' : 'm_guard', WALKIN); return v;
  }
  const WALKIN = { over: 0.2 }, FEEL = { over: 0.5 };
  function lost(m, w) {
    const b = m.body, f = m.figure; m.dark += w; if (m.know) { M.turn(m, 'come'); return 0; } if (!F.near && !m.K.open) { if (m.dark > 9) M.turn(m, 'back'); } if (m.dark > MEN.darkAfter && F.near && M.shake(m, MEN.dark * w, 'dark')) return 0;
    const dx = m.ex - b.x, dz = m.ez - b.z, d = sqrt(dx * dx + dz * dz); if (m.K.open) { f.pose('guard'); return go(m, m.lx, m.lz, 0.9, 0.3, w); }
    /* a noise like that is somebody. He goes at it with his arms out, and he swings where it was */
    m.rush -= w; if ((m.ear < 0.5 || (m.rush > 0 && m.ear < 1.7)) && d < m.K.reach + (m.rush > 0 ? 0.1 : 0.7) && m.blindCd <= 0) { m.blindCd = MEN.blindEvery; m.rush = 0; M.windup(m, 'blind', m.ex, m.ez); return 0; }
    if (m.rush > 0 && m.ear < 1.7 && m.blindCd <= 0) { f.pose('m_grope', FEEL); return go(m, m.ex, m.ez, 2.3, 0.9, w); }
    /* nobody has a match while his friend already has one */
    if (m.matches > 0 && m.dark > MEN.match.after && m.ear > 1.4 && !F.men.some(lighting)) { m.matches--; M.turn(m, 'match'); f.pose('m_match', FEEL); bus.emit('fight.match', m); return 0; }
    m.bob += w; f.pose((m.bob * 0.9 | 0) % 2 ? 'm_grope' : 'm_grope_2', FEEL); let v = 0; if (m.ear < 5) { look(m, m.ex, m.ez, 3, w); if (d > 0.9) v = go(m, m.ex, m.ez, 0.8, 0.9, w); } else { v = go(m, m.lx, m.lz, 0.8, 0.7, w); if (!v) b.yaw += sin(m.bob * 0.7 + m.i * 2) * w * 1.2; }
    if (v && (m.boot = (m.boot || 0) + w) > 0.6) { m.boot = 0; M.noise(b.x, b.z, MEN.noise.boots, m); } return v;
  }
  /* one small light, in front of his face: his hands, the wall, and whoever is within three steps */
  function glow(m) { const b = m.body, s = sin(b.yaw), c = cos(b.yaw); render.addLamp({ id: MATCH, layer: 'tonight', kind: 'bulb', at: [b.x + s * 0.42, b.y + 1.38, b.z + c * 0.42], aim: [b.x + s * 1.6, b.y + 0.7, b.z + c * 1.6], angle: 78, power: 9, range: MEN.match.light + 1.4, color: '#ffdfb0' }); }
  const lighting = m => m.state === 'match';
  function match(m, w) {
    const T = MEN.match, b = m.body; if (m.t > T.strike && !m.flame) { m.flame = F.props.flame(); m.figure.hang('handR', m.flame); m.flame.position.set(0, -0.06, 0.05); m.flame.rotation.x = -0.9; glow(m, 1); }
    if (m.sees && m.t > T.strike + 0.35) { drop(m); M.turn(m, 'come'); return 0; } if (m.t > T.strike + T.burn) { drop(m); free(m); return 0; } b.yaw += w * 0.5 * (m.i % 2 ? 1 : -1); if (m.flame) render.setLamp(MATCH, 0.78 + 0.22 * sin(m.t * 23) * sin(m.t * 9.1)); return 0;
  }
  function windup(m, w) {
    const b = m.body, k = m.t / m.T, V = m.move, x = m.aim ? m.tx : m.know ? p.x : m.lx, z = m.aim ? m.tz : m.know ? p.z : m.lz; if (k < MEN.lock) { look(m, x, z, 9, w); }
    const d = sqrt((x - b.x) ** 2 + (z - b.z) ** 2); let v = 0; if (d > 0.95 && k > 0.3) { v = V.step * 1.5; world.move(b, sin(b.yaw) * v * w, cos(b.yaw) * v * w); }
    /* he can see his friend is in the way, so he keeps it */
    if (k > 0.72 && m.know && !m.aim && !V.hard && inWay(m)) { M.turn(m, 'recover', 0.35); m.after = 'm_guard'; m.vx = m.vz = 0; bus.emit('fight.pulled', m); return 0; }
    if (m.t >= m.T) M.land(m); return 0;
  }
  function inWay(m) { const b = m.body, d = dist(b, p); for (let i = 0; i < F.men.length; i++) { const o = F.men[i]; if (o === m || o.state === 'down') continue; const od = dist(b, o.body); if (od < d && od < m.K.reach && ((o.body.x - b.x) * sin(b.yaw) + (o.body.z - b.z) * cos(b.yaw)) / (od || 1) > 0.8) return true; } return false; }
  /* off his feet, more or less, until something stops him */
  function shoved(m, w) {
    const b = m.body, sp = sqrt(m.vx * m.vx + m.vz * m.vz), k = Math.max(0, 1 - 2.1 * w); let crash = null; b.yaw = Math.atan2(-m.vx, -m.vz); for (let i = 0; i < F.men.length; i++) { const o = F.men[i]; if (o !== m && o.state !== 'down' && dist(o.body, b) < 0.66) crash = o; }
    if (crash && sp > 1.6) { const nx = m.vx / sp, nz = m.vz / sp; m.stop = crash.stop = 8; m.shake = crash.shake = 1; game.cam.shake(0.45); bus.emit('fight.crash', m, crash); M.noise(b.x, b.z, MEN.noise.crash, 'dez'); if (!M.shake(crash, MEN.man, 'man')) { M.stagger(crash, 1.25, 'm_reel', 0.7, nx, nz); crash.opened = 0; } if (!M.shake(m, MEN.man, 'man')) { M.stagger(m, 1.15, 'm_gut', 0.1, nx, nz); m.opened = 0; } return; }
    const hit = world.move(b, m.vx * w, m.vz * w); m.vx *= k; m.vz *= k;
    if (hit && sp > 2.2) { const what = solidNear(b); m.stop = 9; m.shake = 1.3; game.cam.shake(0.5); bus.emit('fight.wall', m, what); M.noise(b.x, b.z, MEN.noise.crash, 'thing'); F.loseHat(m, -m.vx, -m.vz); if (!M.shake(m, what === 'wall' ? MEN.wall : MEN.thing, 'wall')) { M.stagger(m, 1.35, 'm_wall'); m.opened = 0; } return; }
    if (m.t > 0.55) { if (!M.shake(m, 0.6, 'shove')) { M.turn(m, 'recover', m.thrown ? 1.15 : 0.45); m.after = m.thrown ? 'm_knee' : ''; m.vx = m.vz = 0; m.opened = 0; } m.thrown = false; }
  }
  function solidNear(b) { const S = world.solids; let best = 'wall', bd = 0.75; for (let a = 0; a < 6; a++) { const q = b.yaw + Math.PI + (a - 2.5) * 0.45, d = world.ray(b.x, b.y + 0.7, b.z, sin(q), 0, cos(q), bd); if (d < bd) { bd = d; best = S.id[S.hit] || 'wall'; } } return /crate|bin|cart|truck|barrel/.test(best) ? best : 'wall'; }
  function ring(m, w) {
    const R = m.ring, b = m.body; if (m.state === 'windup') { const k = Math.min(1, m.t / m.T), x = m.aim ? m.tx : p.x, z = m.aim ? m.tz : p.z, d = Math.max(0.7, Math.min(m.K.reach + 0.9, sqrt((x - b.x) ** 2 + (z - b.z) ** 2) - 0.1)); m.ringR = 0.22 + (d - 0.22) * (k * (0.45 + 0.55 * k)); m.ringT = 1; R.o.visible = true; R.b.visible = m.T - m.t < 0.34; R.a.visible = !R.b.visible; }
    else if (m.ringT > 0) { m.ringT -= w * 4; m.ringR += w * 2.4; R.b.visible = false; R.a.visible = true; if (m.ringT <= 0 || m.state !== 'recover') { m.ringT = 0; R.o.visible = false; } } if (R.o.visible) { R.o.position.set(b.x, b.y + 0.025, b.z); R.o.scale.set(m.ringR, 1, m.ringR); }
  }
  return M;
}
