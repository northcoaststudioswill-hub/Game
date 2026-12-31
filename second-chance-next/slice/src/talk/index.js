/* TALK: what is said, by whom, who the camera is on, what their hands do, and the four things you can do about it.
   Owner: the writer and the engineer of conversations.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     talk.start(id, { with: figureId })      content/talks/<id>; the format is CONTRACTS.md section 7. Effect: "talk otis_door"
     talk.stop()
     talk.now         null, or the model: { node, line, choosing, options: ['press','show','joke','letlie'] }. The interface reads this, never writes it
     talk.answer(verb, card)                 one press, one answer. Talk waits for ever
     talk.next()                             go on to the next line
     talk.picking     null, or { i, cards } while a card is being chosen for "show"
     talk.state()
   While it runs: mode 'talk', the player's body is held, rig 'talk' has the camera.
   Cameras are by name: "cam": a person's id (over the other one's shoulder), "two", "hands", or a mark. A line without "cam" keeps the last one.
   Reading time: a line shows whole at once; the mouth moves for as long as it would take to say. Nothing goes on by itself.
   Emits: talk.begin(id), talk.line(line), talk.choose(options), talk.answer(id, verb, card), talk.end(id)
   Saves nothing: a talk is either finished or starts again.
   TODAY: works end to end. Staging is plain, no faces, no voice. */
import { makeTalk } from './model.js';
export function install(game) {
  const { input, bus, cam, player, people, world } = game; let T = null, met = null, said = 0, len = 0, wait = 0, guard = 0, on = 'two';
  const at = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, fov: 34 };
  const K = {
    get now() { return T; }, picking: null,
    start(id, o = {}) { const def = game.content.talks[id]; if (!def) throw new Error('no talk ' + id); if (T) K.stop(); T = makeTalk(game, id, def); met = people.get(o.with || (def.who || []).find(w => w !== 'dez')); game.mode.push('talk'); player.hold('talk'); face(); on = 'two'; frame(); cam.use('talk', 0.5, true); bus.emit('talk.begin', id); T.start(); show(); },
    stop() { if (!T) return; const id = T.id; T = null; K.picking = null; if (met) { met.lookAt(null); met.speak(null); met.hands(met.spec.hands || 'none'); } if (player.figure) player.figure.lookAt(null); game.mode.pop('talk'); player.release('talk'); cam.use('street', 0.5); bus.emit('talk.end', id); },
    next() { if (!T || T.choosing) return; T.next(); show(); }, answer(v, c) { if (T && T.answer(v, c)) { K.picking = null; input.calm(0.1); show(); } },
    state: () => T ? { id: T.id, node: T.node, line: T.line && (T.line.say || T.line.do), choosing: T.choosing, options: T.options.slice() } : null,
    fixed(dt) {
      if (!T || !game.mode.is('talk')) return; said += dt; guard -= dt; const l = T.line;
      if (l) { const who = figure(l.who), k = said < len ? 0.35 + 0.65 * Math.abs(Math.sin(said * 11) * Math.sin(said * 4.3 + 1)) : 0; if (who) who.speak(l.say ? k : 0); if (l.wait && !l.say) { if (said >= l.wait) K.next(); return; } if (input.take('ok')) K.next(); return; }
      if (guard > 0) { input.take('press'); input.take('show'); input.take('joke'); input.take('letlie'); return; }
      const P = K.picking; if (P) { if (input.navX) P.i = (P.i + input.navX + P.cards.length) % P.cards.length; if (input.take('ok') || input.take('show')) K.answer('show', P.cards[P.i]); else if (input.take('back')) { K.picking = null; input.calm(0.1); } return; }
      if (T.options.includes('press') && input.take('press')) K.answer('press'); else if (T.options.includes('joke') && input.take('joke')) K.answer('joke'); else if (T.options.includes('show') && input.take('show')) K.picking = { i: 0, cards: game.store.cards() }; else if (T.options.includes('letlie') && input.hold('letlie', 0.45) >= 1) { input.done('letlie'); K.answer('letlie'); }
    },
    reset() { T = null; met = null; K.picking = null; }
  };
  const figure = id => id === 'dez' ? player.figure : id ? people.get(id) : null;
  function show() {
    if (!T) return; if (T.over) { K.stop(); return; } const l = T.line; if (!l) { guard = 0.35; bus.emit('talk.choose', T.options); return; } said = 0; len = l.say ? 0.4 + l.say.length * 0.052 : 0; if (l.cam) { on = l.cam; frame(); } const f = figure(l.who); if (f) { if (l.hands) f.hands(l.hands); if (l.pose) f.pose(l.pose); if (l.look) f.lookAt(l.look === 'away' ? { x: f.mover.x + 3, y: 0, z: f.mover.z } : figure(l.look)); } bus.emit('talk.line', l);
  }
  function face() { const b = player.body, f = player.figure; if (!met || !f) return; const m = met.mover; b.yaw = Math.atan2(m.x - b.x, m.z - b.z); m.yaw = Math.atan2(b.x - m.x, b.z - m.z); met.lookAt(f); f.lookAt(met); f.speed = 0; f.pose('idle'); }
  /* a shot by name. The face goes on the left; the words have the right */
  function frame() {
    const b = player.body; if (!met || !player.figure) return; const m = met.mover, him = on === 'dez' ? b : m, me = on === 'dez' ? m : b, dx = him.x - me.x, dz = him.z - me.z, d = Math.hypot(dx, dz) || 1, fx = dx / d, fz = dz / d, rx = -fz, rz = fx;
    if (on === 'two') { const cx = (b.x + m.x) / 2, cz = (b.z + m.z) / 2; let s = 1; if (world.ray(cx, 1.5 + b.y, cz, rx, 0, rz, 3.4) < 3) s = -1; const k = Math.min(3.1, world.ray(cx, 1.5 + b.y, cz, rx * s, 0, rz * s, 3.4) - 0.3); set(cx + rx * s * k, b.y + 1.45, cz + rz * s * k, cx, b.y + 1.2, cz, 42); }
    else if (on === 'hands') set(me.x + rx * 0.5 + fx * 0.3, m.y + 1.45, me.z + rz * 0.5 + fz * 0.3, him.x, m.y + 0.98, him.z, 24);
    else if (game.world.marks()[on]) { const k = world.mark(on); set(k.x, k.y + 1.5, k.z, (b.x + m.x) / 2, b.y + 1.3, (b.z + m.z) / 2, 40); }
    else { const back = 0.75, k = Math.max(0.2, Math.min(back, world.ray(me.x, me.y + 1.55, me.z, -fx, 0, -fz, 1.2) - 0.2)); set(me.x - fx * k + rx * 0.42, me.y + 1.62, me.z - fz * k + rz * 0.42, him.x + rx * 0.35, him.y + 1.5, him.z + rz * 0.35, 34); }
  }
  function set(x, y, z, tx, ty, tz, fov) { at.x = x; at.y = y; at.z = z; at.tx = tx; at.ty = ty; at.tz = tz; at.fov = fov; }
  cam.register('talk', { enter: frame, view(o) { o.x = at.x; o.y = at.y; o.z = at.z; o.tx = at.tx; o.ty = at.ty; o.tz = at.tz; o.fov = at.fov; } });
  game.rules.effect('talk', ['talks', '?'], (id, w) => K.start(id, { with: w }));
  return K;
}
