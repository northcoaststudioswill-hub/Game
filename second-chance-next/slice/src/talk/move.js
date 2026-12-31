/* TALK, while the street stays in the player's hands: Nell in the handset, and somebody walking beside you.
   Lines go by themselves at reading speed, slower for somebody who is running. Then it is the player's turn: RB answers; about four seconds of not answering is
   an answer too, and she takes it as one. Stand still at a railing, a wall or a bench and he leans on it, and then it waits for ever.
   One at a time, never within ten seconds of the last. A call that is cut off by a fight or a talk is dropped: that is what radios are like.
     M.now        null, or { id, who, walk, line, choosing, left 0..1 (1 at first; 0 is silence), waits, model }
     M.begin(id, { now: true })   M.answer('press' | 'letlie')   M.drop()   M.asking   M.ask()   */
import { makeTalk } from './model.js';
export const READ = { first: 0.9, letter: 0.052, least: 1.25, silence: 4, gap: 10 };
export function makeMove(game, props) {
  const { bus, input, content, player, people, world, settings } = game; let T = null, t = 0, dur = 0, left = 0, since = 99, early = 0, down = 0, armed = false, rest = null, stood = 0, held = false, brisk = 1; const heard = new Set();
  const now = { id: '', who: '', walk: false, line: null, choosing: false, left: 0, waits: false, apart: false, model: null }, Q = [];
  const figure = id => id === 'dez' ? player.figure : id ? people.get(id) : null;
  const M = {
    get now() { return T ? now : null; }, asking: null, get since() { return since; }, get resting() { return rest; }, heard, queue: Q,
    /* now: at once, over anything (he is on the ground, and she is telling him the one about the goat). Otherwise it takes its turn */
    begin(id, o = {}) { const d = typeof id === 'string' ? content.talks[id] : id; if (!d) throw new Error('no talk ' + id); if (T) { if (!o.now) return false; M.drop(); } Q.length = 0; brisk = o.brisk || 1; start(d.id || id, d, !!o.now); return true; },
    /* it waits for a quiet moment. A thing already waiting is not asked for twice */
    want(id) { if (!Q.includes(id) && !(T && T.id === id)) Q.push(id); },
    answer(v) { if (!T) return false; if (!T.choosing) { if (v === 'press') early = 1.2; return false; } if (!T.answer(v)) return false; bus.emit('radio.answer', T.id, v); show(); return true; },
    drop() { if (T) end(true); }, busy: () => !!T,
    fixed(dt) {
      since += dt; early -= dt; leanOn(dt); const street = game.mode.is('street'); if (T && !held && !street) { if (!game.mode.is('menu')) M.drop(); return; }
      if (!T) { if (Q.length && street && since > (content.talks[Q[0]].walk ? 2.5 : READ.gap) && !M.asking) { const id = Q.shift(), p = content.talks[id].play; if (!p || game.rules.test(p.when)) M.begin(id); } hands(dt, street); return; }
      if (now.walk) { const f = figure(now.who); now.apart = !f || Math.hypot(f.mover.x - player.body.x, f.mover.z - player.body.z) > 4.5 || Math.abs(f.mover.y - player.body.y) > 2.2; if (now.apart) return; }
      if (T.line) {
        const run = player.figure && player.figure.speed > 3.2, l = T.line, f = figure(l.who); t += run ? dt * 0.8 : dt; if (f && f.speak) f.speak(l.say && t < dur - 0.5 ? 0.35 + 0.65 * Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3 + 1)) : 0);
        if (input.take(held ? 'ok' : 'nell') || (held && input.take('nell'))) { if (t > 0.35) { if (held) t = dur; else early = 1.2; } } if (t >= dur) { T.next(); show(); } return;
      }
      if (!T.choosing) return; now.waits = settings.get('wait') === 'ever' || !!rest || held && settings.get('holds') === 'tap'; if (!now.waits) left -= dt; now.left = Math.max(0, left / silence());
      if (early > 0 || input.take('nell') || (held && input.take('ok'))) { early = 0; M.answer('press'); } else if (left <= 0) M.answer('letlie');
    },
    /* RB held: three things she can be asked. The stick stops for as long as it takes to ask */
    ask() { if (M.asking || T || !M.where() || !game.mode.is('street')) return false; M.asking = { at: 0, items: [{ verb: 'press', id: 'where', say: 'ask_where' }, { verb: 'show', id: 'have', say: 'ask_have' }, { verb: 'joke', id: 'apart', say: 'ask_apart' }] }; game.mode.push('talk'); player.hold('ask'); bus.emit('radio.ask', M.asking); return true; },
    asked(id) { if (!M.asking) return; M.asking = null; game.mode.pop('talk'); player.release('ask'); bus.emit('radio.ask', null); if (!id) return; since = 99; const d = id === 'where' ? M.where() : content.talks['nell_' + id]; if (d) M.begin(id === 'where' ? d : 'nell_' + id, { now: true }); },
    where: () => null,
    reset() { if (T) { T = null; ear(false); } held = false; M.asking = null; Q.length = 0; since = 99; rest = null; stood = 0; down = 0; armed = false; early = 0; heard.clear(); }
  };
  /* the handset, to his ear, for as long as she is on it. With both hands on a ladder he talks with it under his chin */
  function ear(on) { const f = player.figure, has = people.HANDS && people.HANDS.includes('radio'); if (!f) return; if (on && player.body.state === 'climb') return; if (on) { if (has) { f.hands('radio'); props.give(f, 'handR', 'handset', 'radio'); } } else { if (f.handsName === 'radio') f.hands('none'); props.take('radio'); } }
  const silence = () => T.def.silence || READ.silence;
  function start(id, d, over) { T = makeTalk(game, id, d); held = over && !!(d.play && d.play.now); now.id = id; now.model = T; now.walk = !!d.walk; now.who = d.who.find(w => w !== 'dez') || ''; heard.add(id); if (d.radio && !held) ear(true); bus.emit('radio.begin', id); T.start(); show(); }
  function show() {
    if (!T) return; if (T.over) { end(false); return; } now.line = T.line; now.choosing = T.choosing; now.left = 1; const l = T.line;
    if (l) { t = 0; dur = (l.say ? Math.max(READ.least, READ.first + l.say.length * READ.letter) : l.wait || 1) * brisk; const f = figure(l.who); if (f) { if (l.hands) f.hands(l.hands); if (l.pose) f.pose(l.pose); if (l.look) { const o = figure(l.look); if (o) f.lookAt(o); } } bus.emit('radio.line', l); } else { left = silence(); bus.emit('radio.choose', T.options); }
  }
  function end(cut) { ear(false); const id = T.id, w = now.walk ? figure(now.who) : null; if (w && w.speak) w.speak(null); T = null; held = false; since = 0; early = 0; now.model = now.line = null; now.choosing = false; bus.emit('radio.end', id, !!cut); }
  /* RB when nobody is calling: tap for where, hold for the three questions */
  function hands(dt, street) {
    if (M.asking) { if (input.take('press')) M.asked('where'); else if (input.take('show')) M.asked('have'); else if (input.take('joke')) M.asked('apart'); else if (input.take('back')) M.asked(null); return; }
    if (!street) { armed = false; return; } if (input.take('nell')) { armed = true; down = 0; }
    if (armed) { down += dt; if (input.amount('nell') > 0.35) { if (down > 0.38) { armed = false; M.ask(); } } else { armed = false; M.quick(); } }
  }
  /* rails and walls to lean on: content/rests/<map>.json. Only while somebody is talking: that is what they are for */
  function leanOn(dt) {
    const b = player.body, moving = Math.abs(input.x) + Math.abs(input.y) > 0.15, L = world.map && content.rests && content.rests[world.map.id]; stood = moving ? 0 : stood + dt;
    if (rest) { if (moving || !T || !game.mode.is('street')) { if (player.figure && rest.pose) player.figure.pose('idle'); bus.emit('radio.rest', null); rest = null; } else if (rest.pose && player.figure && player.figure.poseName !== rest.pose) player.figure.pose(rest.pose); return; }
    if (!T || held || stood < 0.8 || !L || !game.mode.is('street') || b.state !== 'walk') return;
    for (let i = 0; i < L.spots.length; i++) { const s = L.spots[i]; if (Math.abs(s.a[1] - b.y) < 0.6 && along(s.a, s.b || s.a, b) < (s.r || 0.8)) { rest = s; b.yaw = (s.yaw || 0) * Math.PI / 180; bus.emit('radio.rest', s); return; } }
  }
  const along = (a, c, b) => { const dx = c[0] - a[0], dz = c[2] - a[2], l = dx * dx + dz * dz, k = l ? Math.max(0, Math.min(1, ((b.x - a[0]) * dx + (b.z - a[2]) * dz) / l)) : 0; return Math.hypot(a[0] + dx * k - b.x, a[2] + dz * k - b.z); };
  M.quick = () => { const d = M.where(); if (d) { since = 99; M.begin(d, { now: true }); } else bus.emit('flow.ask_nell', game.flow.goal()); };
  return M;
}
