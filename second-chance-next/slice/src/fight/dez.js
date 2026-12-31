/* FIGHT: Dez's side. A string of three, a step under the arm and what it earns, hands on a man's coat, a bottle.
   Nothing here is chance. A man who can see your hands keeps his up; one who has swung, cannot see, or is off his feet does not. */
import { turnTo } from '../core/game.js';
import { DEZ as T, MEN } from './tune.js';
const sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt;
export function makeDez(game, F) {
  const { bus, world, player, input, cam } = game, p = player.body, on = bus.on; const dir = { x: 0, z: 0, push: 0 }; let sound = 0;
  const D = F.dez = {
    state: '', t: 0, dx: 0, dz: 0, hp: T.health, lost: 0, quiet: false, mercy: 0, counter: 0, owes: null, held: null, by: null, bottle: null, chain: 0, chainT: 0, blow: null, foe: null, stop: 0, shake: 0, hidden: 0, buf: '', lit: false, stage: 0, best: null, breaks: 0, squash: 0,
    can: () => D.state !== 'fallen' && D.state !== 'up' && D.mercy <= 0,
    reset() { Object.assign(D, { state: '', t: 0, hp: T.health, lost: 0, quiet: false, mercy: 0, counter: 0, owes: null, held: null, by: null, bottle: null, chain: 0, chainT: 0, blow: null, foe: null, stop: 0, shake: 0, hidden: 0, buf: '', stage: 0, best: null }); },
    take(state) { D.state = state; D.t = 0; player.hold('fight'); }, free() { D.state = ''; D.t = 0; player.release('fight'); if (D.held) D.letGo(); const f = player.figure; f.pose('guard', FAST); },
    fixed(dt) {
      const f = player.figure; if (D.stop > 0) { D.stop--; f.frozen = D.stop > 0; return; } D.t += dt; D.shake = Math.max(0, D.shake - dt * 5); D.mercy -= dt; D.counter -= dt; D.chainT -= dt; if (D.chainT <= 0) D.chain = 0; stick(); D.lit = p.lit > 0.3; D.best = nearest(3.2);
      const seen = F.men.some(SEES), S = D.state; D.hidden = seen ? 0 : D.hidden + dt; if (D.hidden > T.mendAfter && D.hp < T.health && S !== 'fallen') D.hp = Math.min(D.hp <= 30 ? 60 : T.health, D.hp + T.mend * dt); D.stage = D.hp > 62 ? 0 : D.hp > 30 ? 1 : 2;
      D.quiet = !S && input.held('square'); if (S === '') idle(dt); else if (S === 'punch') punch(dt); else if (S === 'step') step(dt); else if (S === 'hurt' || S === 'blocked') { slide(dt, 5); if (D.t > (S === 'hurt' ? 0.34 : T.blocked)) D.free(); }
      else if (S === 'reach') reach(dt); else if (S === 'hold') hold(dt); else if (S === 'shove') { slide(dt, 4); if (D.t > 0.36) D.free(); } else if (S === 'hugged') hugged(dt); else if (S === 'throw') throwing(dt);
      if (F.near && !D.quiet && S === '' && player.figure.speed > 1.5) { sound -= dt; if (sound <= 0) { const run = player.figure.speed > 2.4; sound = run ? 0.27 : 0.5; F.M.noise(p.x, p.z, run ? MEN.noise.run : MEN.noise.walk, 'dez'); } }
    },
    /* ---------- what is done to him */
    struck(m, n, clip) {
      const b = m.body, dx = p.x - b.x, dz = p.z - b.z, d = sqrt(dx * dx + dz * dz) || 1; if (D.held) D.letGo(); D.hp -= n; D.lost += n; D.hidden = 0; D.stop = m.stop = clip ? 2 : 6; D.shake = clip ? 0.3 : 1; D.dx = dx / d * (clip ? 0.8 : 2.4); D.dz = dz / d * (clip ? 0.8 : 2.4); D.mercy = clip ? 0.2 : T.mercy; cam.shake(clip ? 0.25 : 0.62); input.rumble(clip ? 0.3 : 0.9, 0.5, clip ? 70 : 180); bus.emit('fight.struck', m, n); F.M.noise(p.x, p.z, MEN.noise.blow, 'dez');
      if (D.hp <= 0) { F.fall(m); return; } if (clip) return; D.take('hurt'); p.yaw = Math.atan2(-dx, -dz); player.figure.pose(m.kind === 'swing' || m.kind === 'blind' ? 'hurt_head' : 'hurt_gut', HIT); F.say('dez is hit', player.figure);
    },
    under(m) { D.counter = T.counterFor; D.owes = m; F.slips++; bus.emit('fight.under', m); cam.shake(0.12); input.rumble(0.1, 0.5, 60); },
    /* he has you round the arms. Every press loosens it. His friend knows where you are now */
    hugged(m) { D.take('hugged'); D.by = m; D.breaks = 0; player.figure.pose('hurt_held', HIT); bus.emit('fight.grabbed', m); input.calm(0.05); F.M.wake(); },
    freed() { const m = D.by; D.by = null; if (D.state === 'hugged') D.free(); if (m) bus.emit('fight.loose', m); },
    letGo() { const m = D.held; D.held = null; if (m && m.state === 'held') F.M.free(m); if (D.state === 'hold') D.free(); },
    arm(o) { D.bottle = o; player.figure.hang('handR', o); o.position.set(0, -0.05, 0.02); o.rotation.set(1.3, 0, 0); bus.emit('fight.bottle', 'taken'); }
  };
  const FAST = { over: 0.14 }, HIT = { over: 0.05 }, SNAP = { over: 0.055 }, COCK = { over: 0.09 }, EASE = { over: 0.3 }, SEES = m => m.sees, dist = (a, b) => sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2);
  function stick() { const y = player.view.yaw, ix = input.x, iy = input.y, l = sqrt(ix * ix + iy * iy); dir.push = l; if (l > 0.15) { dir.x = (sin(y) * iy - cos(y) * ix) / l; dir.z = (cos(y) * iy + sin(y) * ix) / l; } else { dir.x = sin(p.yaw); dir.z = cos(p.yaw); } }
  /* who he means: near, and where the stick or his nose is pointing */
  function nearest(far, aim = 0.5) { let best = null, bs = 1e9; for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m.state === 'down' || m.spent) continue; const dx = m.body.x - p.x, dz = m.body.z - p.z, d = sqrt(dx * dx + dz * dz); if (d > far) continue; const s = d - aim * (dx * dir.x + dz * dir.z) / (d || 1); if (s < bs) { bs = s; best = m; } } return best; }
  function face(m, k) { p.yaw += turnTo(p.yaw, Math.atan2(m.body.x - p.x, m.body.z - p.z)) * k; }
  function slide(dt, k) { world.move(p, D.dx * dt, D.dz * dt); const q = Math.max(0, 1 - k * dt); D.dx *= q; D.dz *= q; }
  function idle(dt) {
    const f = player.figure, near = D.best; if (f.speed > 0.15) { if (f.poseName.startsWith('hurt_stand')) f.pose('walk', FAST); } else if (D.stage && F.near) f.pose(D.stage > 1 ? 'hurt_stand_2' : 'hurt_stand_1', EASE); else if (!D.stage && f.poseName.startsWith('hurt_stand')) f.pose('guard', EASE);
    if (D.quiet) { const l = sqrt(input.x * input.x + input.y * input.y), top = T.quiet / 1.9 * 0.85; if (l > top) { input.x *= top / l; input.y *= top / l; } const m = nearest(6, 1); if (m) { face(m, 1 - Math.exp(-16 * dt)); if (!input.lookX) player.view.yaw += turnTo(player.view.yaw, p.yaw) * (1 - Math.exp(-3.2 * dt)); } }
    if (input.take('step', 0.25)) { startStep(); return; } if (input.take('hit', 0.25)) { startPunch(); return; }
    if (D.bottle && input.take('power', 0.2)) { startThrow(); return; } if (!game.act.best && near && dist(near.body, p) < T.grab.reach + 0.5 && input.take('use', 0.2)) { D.take('reach'); D.foe = near; player.figure.pose('punch_reach', SNAP); bus.emit('fight.reach'); }
  }
  function startStep() { D.counter = Math.min(D.counter, 0); const back = dir.push < 0.2, m = nearest(3.2, 0); D.take('step'); D.dx = back ? -dir.x : dir.x; D.dz = back ? -dir.z : dir.z; if (back && m) { const d = dist(m.body, p) || 1; D.dx = (p.x - m.body.x) / d; D.dz = (p.z - m.body.z) / d; } D.foe = m; const y = m ? Math.atan2(m.body.x - p.x, m.body.z - p.z) : p.yaw, side = -cos(y) * D.dx + sin(y) * D.dz, fore = sin(y) * D.dx + cos(y) * D.dz; player.figure.pose(fore < -0.6 ? 'crouch_back' : side > 0 ? 'crouch_slip_r' : 'crouch_slip_l', SNAP); player.figure.speed = 0; bus.emit('player.step_aside'); F.M.noise(p.x, p.z, D.hidden > 0.2 ? MEN.noise.step : MEN.noise.scuffle, 'dez'); }
  function step(dt) { const q = Math.min(1, D.t / T.step.time), v = T.step.far / T.step.time * 1.5 * (1 - q * q); world.move(p, D.dx * v * dt, D.dz * v * dt); if (D.foe && D.foe.state !== 'down') face(D.foe, 0.25); if (D.t >= T.step.time) { D.free(); return; } if (D.t > 0.16 && input.take('hit', 0.2)) startPunch(); }
  function startPunch() {
    const m = nearest(T.reachWide + 0.5, 0.7), owed = D.counter > 0 && m && (m === D.owes || !guards(m)); D.foe = m; D.landed = false; D.blow = owed ? T.counter : T.blows[D.chain % 3]; D.isCounter = !!owed; if (m) p.yaw = Math.atan2(m.body.x - p.x, m.body.z - p.z); D.take('punch'); D.chain++; D.chainT = T.string; player.figure.pose(D.blow.wind, COCK); player.figure.speed = 0;
    if (D.bottle) { D.blow = BREAK; D.chain = 0; player.figure.pose('windup_bottle', COCK); }
  }
  const BREAK = { hit: 'punch_bottle', land: 0.16, next: 0.4, over: 0.55, hurt: T.bottle.hurt, stop: 10, shake: 0.5, push: 0.5 };
  /* his hands are up and he is looking at yours */
  const guards = m => m.state === 'come' && m.sees && !m.K.open && sin(m.body.yaw) * (p.x - m.body.x) + cos(m.body.yaw) * (p.z - m.body.z) > 0;
  function punch(dt) {
    const B = D.blow, m = D.foe, d = m ? dist(m.body, p) : 9; if (m && !D.landed && m.state !== 'down') { face(m, 0.4); if (d > 0.92) { const v = Math.min(3.8, (d - 0.88) / Math.max(0.03, B.land - D.t)); if (d < T.reachWide + 0.4) world.move(p, sin(p.yaw) * v * dt, cos(p.yaw) * v * dt); } }
    if (!D.landed && D.t >= B.land - 0.035 && player.figure.poseName !== B.hit) player.figure.pose(B.hit, SNAP);
    if (!D.landed && D.t >= B.land) { D.landed = true; if (D.isCounter) D.counter = 0; if (m && d < T.reach && m.state !== 'down' && !m.spent) landed(m, B); else bus.emit('fight.missed'); if (D.state !== 'punch') return; }
    if (D.t > B.land && input.take('step', 0.2)) { startStep(); return; } if (D.t > B.next && input.take('hit', 0.25)) { startPunch(); return; } if (D.t > B.over) D.free();
  }
  function landed(m, B) {
    const s = sin(p.yaw), c = cos(p.yaw), M = F.M, b = m.body, kind = B === BREAK ? 'bottle' : D.isCounter ? 'counter' : ''; if (kind === 'bottle') { const o = D.bottle; D.bottle = null; o.removeFromParent(); F.props.glass(b.x, b.y + 1.7, b.z, s * 2, c * 2); bus.emit('fight.glass', 'man'); M.noise(b.x, b.z, MEN.noise.glass, 'dez'); }
    if (guards(m) && !kind) { m.blocks++; m.blockT = 1.6; m.stop = D.stop = 2; m.figure.pose('m_block', { over: 0.05, hold: 0.24, then: 'm_guard' }); world.move(b, s * 0.06, c * 0.06); D.take('blocked'); player.figure.pose('hurt_blocked', HIT); D.dx = -s * 1.1; D.dz = -c * 1.1; D.chain = 0; bus.emit('fight.block', m); M.noise(b.x, b.z, MEN.noise.scuffle, 'dez'); if (M.shake(m, MEN.block, 'block')) return; if (m.blocks >= MEN.blocksThen) { m.blocks = 0; M.windup(m, 'answer'); } return; }
    const unseen = !m.sees && !m.K.open, watched = F.men.some(o => o !== m && o.sees && o.state !== 'down'), worth = B.hurt * (kind && watched && !unseen ? T.watched : 1) + (unseen ? T.unseen : 0); D.stop = m.stop = B.stop; m.shake = B.shake * 2.4; cam.shake(B.shake); input.rumble(B.shake, 0.4, 60 + B.stop * 9); bus.emit('fight.hit', m, kind || (unseen ? 'unseen' : ''), D.chain); M.noise(b.x, b.z, MEN.noise.blow, 'dez'); if (unseen) { m.jumpy = 5; m.lx = p.x; m.lz = p.z; } F.say(kind || 'dez lands a blow', player.figure);
    if (kind) F.loseHat(m, s, c); const late = m.state === 'windup' && m.t / m.T > MEN.commit && m.kind !== 'hug' && !kind && !unseen; if (m.state === 'hugging') D.freed(); m.opened += kind && !unseen ? 2 : 1; if (unseen) for (let i = 0; i < F.men.length; i++) { const o = F.men[i]; if (o !== m && o.state !== 'down' && !o.sees && M.shake(o, MEN.heard, 'heard')) return; } if (M.shake(m, worth, kind || (unseen ? 'unseen' : 'blow')) || late) return;
    /* three is what an opening is worth. After that he has his feet again */
    const end = m.opened >= 3; M.stagger(m, kind ? (unseen ? 1.3 : 1.0) : end ? 0.45 : unseen ? 0.85 : 0.44, kind ? 'm_reel' : D.chain === 3 ? 'm_gut' : 'm_head', B.push * (end ? 1.4 : 1), s, c); if (end) m.opened = 0; M.cover(m);
  }
  function reach(dt) {
    const m = D.foe, d = dist(m.body, p); face(m, 0.5); if (d > 0.7) world.move(p, sin(p.yaw) * 2.6 * dt, cos(p.yaw) * 2.6 * dt); if (D.t < T.grab.time) return;
    if (D.t < T.grab.time + dt * 1.5) { const late = m.state === 'windup' && m.t / m.T > 0.55; if (d < T.grab.reach && !late && m.state !== 'down' && m.state !== 'shoved' && !m.spent) { F.M.drop(m); F.M.turn(m, 'held'); m.stop = D.stop = 3; m.figure.pose('m_held', HIT); m.figure.speed = 0; D.held = m; D.take('hold'); player.figure.pose('punch_hold', SNAP); bus.emit('fight.grab', m); F.M.noise(p.x, p.z, MEN.noise.scuffle, 'dez'); return; } bus.emit('fight.missed'); }
    if (D.t > T.grab.miss) D.free();
  }
  /* you have him by the coat. He stands where you stand him: between you and his friend, or into a wall */
  function hold(dt) {
    const m = D.held; if (!m || m.state !== 'held') { D.letGo(); if (D.state) D.free(); return; } const b = m.body; if (dir.push > 0.3) p.yaw += turnTo(p.yaw, Math.atan2(dir.x, dir.z)) * (1 - Math.exp(-5.5 * dt)); const gx = p.x + sin(p.yaw) * 0.66, gz = p.z + cos(p.yaw) * 0.66; world.move(b, (gx - b.x) * 0.4, (gz - b.z) * 0.4); b.yaw = p.yaw + Math.PI; const d = dist(b, p); if (d < 0.6) world.move(p, -sin(p.yaw) * (0.62 - d), -cos(p.yaw) * (0.62 - d));
    if (input.take('hit', 0.25) || (D.t > 0.12 && input.take('use', 0.2))) { shove(m); return; } if (input.take('step', 0.2)) { D.letGo(); startStep(); return; }
    if (D.t > T.grab.hold) { D.held = null; m.state = 'come'; F.M.turn(m, 'recover', 0.4); m.after = 'm_guard'; m.vx = m.vz = 0; D.take('blocked'); D.dx = -sin(p.yaw) * 2.6; D.dz = -cos(p.yaw) * 2.6; player.figure.pose('hurt_blocked', HIT); bus.emit('fight.loose', m); }
  }
  function shove(m) {
    let y = p.yaw; const want = dir.push > 0.3 ? Math.atan2(dir.x, dir.z) : y, turn = turnTo(y, want), over = Math.abs(turn) > 1.75; D.held = null; F.M.turn(m, 'shoved'); m.thrown = over; m.opened = 0; m.vx = sin(want) * T.shove; m.vz = cos(want) * T.shove; if (over) { m.vx *= 0.8; m.vz *= 0.8; m.body.x = p.x + sin(want) * 0.5; m.body.z = p.z + cos(want) * 0.5; world.move(m.body, 0, 0); F.M.shake(m, MEN.thrown * 0.4, 'thrown'); } m.figure.pose(over ? 'm_fly' : 'm_reel', HIT);
    p.yaw = want; D.dx = sin(want) * 1.4; D.dz = cos(want) * 1.4; D.take('shove'); player.figure.pose(over ? 'punch_throw' : 'punch_shove', SNAP); bus.emit('fight.shove', m, over); cam.shake(0.2); if (m.nerve <= 0) return;
  }
  function hugged(dt) {
    const m = D.by; if (!m || m.state !== 'hugging') { D.freed(); return; } const b = m.body, H = MEN.hug, s = sin(b.yaw), c = cos(b.yaw); world.move(p, (b.x + s * 0.5 - p.x) * 0.35, (b.z + c * 0.5 - p.z) * 0.35); p.yaw = b.yaw; D.breaks = Math.max(0, D.breaks);
    if (input.take('hit', 0.2) || input.take('step', 0.2) || input.take('use', 0.2)) { D.breaks++; m.shake = 0.6; player.figure.pose('hurt_elbow', { over: 0.05, hold: 0.13, then: 'hurt_held' }); bus.emit('fight.elbow', m, D.breaks); input.rumble(0.3, 0.3, 60); if (D.breaks >= H.blows) { D.by = null; D.mercy = 0.35; m.state = 'recover'; if (!F.M.shake(m, 2, 'elbow')) F.M.stagger(m, 1.0, 'm_gut', 0.3, -s, -c); D.counter = 0.7; D.owes = m; D.free(); bus.emit('fight.loose', m); return; } }
    if (m.t > H.time) { D.by = null; D.mercy = 0; m.kind = 'hug'; D.struck(m, H.hurt); F.M.turn(m, 'recover', 0.5); m.after = 'm_guard'; m.vx = m.vz = 0; bus.emit('fight.loose', m); }
  }
  /* the only bottle there is. At the lamp, if it is lit and he can see it; otherwise away into the dark, for the noise */
  function startThrow() { const l = F.lamp(), clear = l && l.level > 0.5 && dist3(l) < T.bottle.far && world.sees(p.x, p.y + 1.7, p.z, l.at[0], l.at[1], l.at[2]); D.aim = clear ? l : null; if (clear) p.yaw = Math.atan2(l.at[0] - p.x, l.at[2] - p.z); D.take('throw'); player.figure.pose('windup_bottle', { over: 0.16 }); D.landed = false; }
  function dist3(l) { return sqrt((l.at[0] - p.x) ** 2 + (l.at[2] - p.z) ** 2); }
  function throwing() {
    if (!D.landed && D.t > T.bottle.wind) {
      D.landed = true; player.figure.pose('punch_bottle', SNAP); const o = D.bottle, l = D.aim; D.bottle = null; if (!o) return; const s = sin(p.yaw), c = cos(p.yaw), x0 = p.x + s * 0.3, y0 = p.y + 1.85, z0 = p.z + c * 0.3; o.removeFromParent(); o.position.set(x0, y0, z0); game.layers.groups.tonight.add(o); bus.emit('fight.bottle', 'thrown');
      const t = T.bottle.fly * (l ? 0.6 + dist3(l) / 12 : 1.4), dx = l ? l.at[0] - x0 : s * 6, dy = l ? l.at[1] - y0 : 0, dz = l ? l.at[2] - z0 : c * 6, b = F.props.fly(o, dx / t, dy / t + 6.5 * t, dz / t, 15); F.flying = { b, t, l };
      b.hit = q => { F.flying = null; const at = q.position; F.props.glass(at.x, at.y, at.z, 0, 0, 18); q.removeFromParent(); bus.emit('fight.glass', 'ground', at); F.M.noise(at.x, at.z, MEN.noise.glass, 'thing'); };
    } if (D.t > 0.62) D.free();
  }
  return D;
}
