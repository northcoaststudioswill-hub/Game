/* TALK: what is said, by whom, who the camera is on, what their hands do, and the four things you can do about it.
   Owner: the engineer of conversations. The words are in src/data/script (the links in content/ are how the loader finds them today).
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
   FACE TO FACE. Mode 'talk'; the player's body is held; rig 'talk' has the camera. Talk waits for ever.
     talk.start(id, { with: figureId })      content/talks/<id>; the format is CONTRACTS.md section 7. Effect: "talk otis_door"
     talk.stop()
     talk.now         null, or the model: { id, node, line, choosing, options: ['press','show','joke','letlie'], label(verb), stop }. Read it, never write it
                        label(verb)   the word on that button here ("Sign", "Stop", "About Nell"), or '' for the usual one
                        stop          null, or { on, late, said }: STOP is on the screen from the first word to the last. on: it still changes something.
                                      late: still on the screen, and it does not. said: he said it, take it off
     talk.next()                             the next line (or on, out of a silence, once it has been long enough to be one)
     talk.answer(verb, card)                 one press, one answer. 'letlie' is always held: talk.holding is 0..1, how far
     talk.halt()                             STOP, in the middle of anything
     talk.picking     null, or { i, cards } while a card is being chosen for "show"
     A line shows whole at once and the mouth moves for as long as it would take to say. A line with "do" is a silence: nothing is printed, hands do it, it passes by
     itself, and it lasts as long as he goes on holding the button that began it.
     content/scenes/<talk>.json (all of it optional): { "stand": mark for Dez, "stay": ids who do not turn round, "walk": { teddy: { at: mark | [x,y,z,yaw], pose } },
       "shots": { two: { at, look, fov } }, "props": { otis: { handR: "cloth" } }, "moves": [{ node, line, who, pose, hands, joint, give | take }], "quiet": hands while he holds, "gives": {} }
   ON THE MOVE. The street stays in the player's hands (move.js). Nell on the radio, or somebody walking beside you.
     talk.radio.now   null, or { id, who, walk, line, choosing, left (1 to 0: silence is an answer), waits (he is leaning on something: it waits for ever), apart, model }
     talk.radio.asking   null, or { items: [{ verb, id, say }] } while RB is held: say is a line id. radio.asked(id | null)
     talk.radio.answer('press' | 'letlie'), radio.drop()
     talk.call(id, { now, brisk })           begin a call: now, or when it is quiet. brisk 0.7: she is talking fast. Effect: "call nell_wake"
     talk.said        null, or { who, say, t }: something said in passing, on the screen for as long as it takes to read
     talk.say(who, text, seconds)            the same, from anybody. talk.hushed = true: nothing is said in passing and nobody calls (a staged moment)
   Emits: talk.begin(id), talk.node(id, node), talk.line(line), talk.choose(options), talk.hold(on), talk.answer(id, verb, card), talk.end(id)
          radio.begin(id), radio.line(line), radio.choose(options), radio.answer(id, verb), radio.end(id, cut), radio.ask(asking | null), radio.rest(spot | null), talk.bark(who, text, line)
   Draws its own words (panel.js) until the interface says it does: ui.draws = { talk: true, radio: true }.
   Saves: which passing remarks have been made tonight. A talk is either finished or starts again. */
import { makeTalk } from './model.js'; import { makeShots } from './shots.js'; import { makeProps } from './props.js'; import { makeMove } from './move.js'; import { makeWhere } from './where.js'; import { makeMoments } from './moments.js'; import { makePanel } from './panel.js'; import { turnTo } from '../core/game.js';
export const HOLD = 0.75, GUARD = 0.35, ENOUGH = 0.55;
export function install(game) {
  const { input, bus, cam, player, people, content } = game, shots = makeShots(game), props = makeProps(game), move = makeMove(game, props), where = makeWhere(game); move.where = where.talk;
  let T = null, met = null, cast = {}, scene = {}, said = 0, len = 0, guard = 0, on = 'two', over = null, mouth = null, holding = 0, walkers = [], since = 9, arriving = 0; const remarks = new Set(), passing = { who: '', say: '', t: 0, line: null };
  const K = {
    get now() { return T; }, picking: null, get holding() { return holding; }, radio: move, shots, props, where, hushed: false, get said() { return passing.t > 0 ? passing : null; }, get met() { return met; },
    start(id, o = {}) {
      const def = content.talks[id]; if (!def) throw new Error('no talk ' + id); if (T) K.stop(); if (move.asking) move.asked(null); move.drop(); passing.t = 0;
      scene = content.scenes && content.scenes[id] || {}; cast = {}; const other = (def.who || []).filter(w => w !== 'dez'); for (const w of other) cast[w] = people.get(w); if (o.with && other[0]) cast[other[0]] = people.get(o.with); met = cast[other[0]] || null; over = met; mouth = null; holding = 0;
      T = makeTalk(game, id, def); game.mode.push('talk'); player.hold('talk'); if (player.figure) player.figure.speed = 0; arriving = 0; if (scene.stand) { player.go(scene.stand, 1.4); arriving = 1.5; } walkers = Object.entries(scene.walk || {}).map(([who, w]) => ({ f: cast[who], w, done: false })).filter(q => q.f);
      for (const w in scene.props || {}) for (const j in scene.props[w]) props.give(who(w), j, scene.props[w][j], w); for (const w in cast) if (cast[w]) { cast[w].stood = cast[w].mover.yaw; cast[w].lookAt(player.figure); } if (met && player.figure) player.figure.lookAt(met); face(1);
      { const to = new Map(), at = (f, a, pose) => { const m = placeOf(a); if (f) to.set(f, { x: m.x, y: m.y, z: m.z, yaw: m.yaw, pose }); }; if (scene.stand) at(player.figure, scene.stand); for (const q of walkers) at(q.f, q.w.at, q.w.pose); shots.begin(player.figure, met, scene.shots, to); } on = 'two'; frame(null); cam.use('talk', 0.5, true); bus.emit('talk.begin', id); T.start(); show();
    },
    stop() {
      if (!T) return; const id = T.id; T = null; K.picking = null; holding = 0; props.clear(); for (const w in cast) { const f = cast[w]; if (f && f.root.parent) { f.lookAt(null); f.speak(null); f.hands(f.rest || f.spec.hands || 'none'); if (f.stood !== undefined && !walkers.some(q => q.f === f)) f.mover.yaw = f.stood; } } walkers.length = 0;
      if (player.figure) { player.figure.lookAt(null); player.figure.speak(null); player.figure.hands('none'); } met = null; cast = {}; game.mode.pop('talk'); player.release('talk'); if (cam.id === 'talk') cam.back(0.5); bus.emit('talk.end', id);
    },
    next() { if (!T || T.choosing) return; const l = T.line; if (l && l.wait && !l.say && said < Math.min(ENOUGH, l.wait)) return; T.next(); show(); },
    answer(v, c) { if (T && T.answer(v, c)) { K.picking = null; holding = 0; input.calm(0.1); show(); return true; } return false; },
    halt() { if (T && T.halt()) { K.picking = null; holding = 0; input.calm(0.15); show(); return true; } return false; },
    call(id, o) { if (o && o.now) return move.begin(id, o); move.want(id); return true; },
    say(who, text, secs = 0, line = null) { passing.who = who; passing.say = text; passing.t = secs || Math.max(1.4, 0.9 + text.length * 0.05); passing.line = line; since = 0; moments.said(); bus.emit('talk.bark', who, text, line); },
    load(night) { moments.load(night); }, get remarks() { return remarks; },
    state: () => T ? { id: T.id, node: T.node, line: T.line && (T.line.say || T.line.do), choosing: T.choosing, options: T.options.slice() } : move.now ? { id: move.now.id, radio: true, line: move.now.line && (move.now.line.say || move.now.line.do), choosing: move.now.choosing } : null,
    fixed(dt) {
      since += dt; if (passing.t > 0) passing.t -= dt; if (!K.hushed) moments.fixed(dt); move.fixed(dt); if (!T || !game.mode.is('talk')) return;
      said += dt; guard -= dt; arriving -= dt; shots.fixed(dt, input.held('lean')); step(dt); face(1 - Math.exp(-7 * dt)); const l = T.line;
      if (T.stop && T.stop.on && !T.choosing && input.take('press')) { K.halt(); return; }
      if (l) {
        if (mouth) mouth.speak(l.say && said < len ? 0.35 + 0.65 * Math.abs(Math.sin(said * 11) * Math.sin(said * 4.3 + 1)) : 0);
        if (l.wait && !l.say) { const more = input.amount('letlie') > 0.35 ? 3 : 0; if (said >= l.wait + more || (said >= Math.min(ENOUGH, l.wait) && input.take('ok'))) K.next(); return; } if (input.take('ok')) K.next(); return;
      }
      if (guard > 0) { input.take('press'); input.take('show'); input.take('joke'); return; }
      const P = K.picking; if (P) { const d = input.navX || input.navY; if (d) { P.i = (P.i + d + P.cards.length) % P.cards.length; bus.emit('talk.pick', P.i); } if (input.take('ok') || input.take('show') || input.take('press')) K.answer('show', P.cards[P.i]); else if (input.take('back')) { K.picking = null; input.done('back'); bus.emit('talk.pick', -1); } return; }
      const O = T.options; if (O.includes('press') && input.take('press')) { K.answer('press'); return; } if (O.includes('joke') && input.take('joke')) { K.answer('joke'); return; } if (O.includes('show') && input.take('show')) { K.pick(); return; }
      if (O.includes('letlie')) { const h = input.hold('letlie', HOLD); if (h > 0.12 && holding <= 0.12) quiet(true); else if (h <= 0.12 && holding > 0.12) quiet(false); holding = h; if (h >= 1) { input.done('letlie'); K.answer('letlie'); } }
    },
    /* choose a card for "show" */
    pick() { if (T && T.choosing && T.options.includes('show')) { K.picking = { i: 0, cards: game.store.cards() }; bus.emit('talk.pick', 0); } },
    frame() { if (panel) panel.frame(); },
    reset() { T = null; met = null; cast = {}; walkers = []; K.picking = null; holding = 0; passing.t = 0; K.hushed = false; props.clear(); move.reset(); remarks.clear(); moments.reset(); if (panel) panel.reset(); }
  };
  const who = id => id === 'dez' ? player.figure : id ? cast[id] || people.get(id) : null;
  const moments = makeMoments(game, q => {
    if (where.hush()) return false;
    if (q.kind === 'call') { if (T || move.busy() || !game.mode.is('street')) return false; move.want(q.id); return true; }
    const m = game.mode.now, l = q.line; if (T || move.busy() && m !== 'fight' || passing.t > 0 || since < (m === 'fight' ? 2.2 : 3) || remarks.has(q.id)) return m === 'fight' || q.m.ev ? true : remarks.has(q.id); remarks.add(q.id); if (!q.m.ev) game.rules.run(l.effects); K.say(l.who, l.say, 0, l); return true;
  });
  /* he is holding his tongue: his hands find something to do, and the other one waits */
  function quiet(yes) { const f = player.figure; if (f) f.hands(yes ? scene.quiet || 'pockets' : 'none'); bus.emit('talk.hold', yes); if (yes) input.rumble(0, 0.15, 60); }
  function show() {
    if (!T) return; if (T.over) { K.stop(); return; } const l = T.line; if (mouth) { mouth.speak(null); mouth = null; } if (!l) { guard = GUARD; holding = 0; bus.emit('talk.choose', T.options); return; }
    said = 0; len = l.say ? 0.4 + l.say.length * 0.052 : 0; const f = who(l.who); if (f && l.say) { mouth = f; if (l.who !== 'dez') over = f; } if (l.cam) on = l.cam; if (l.cam || l.hands) frame(f);
    if (f) { if (l.hands) f.hands(l.hands); if (l.pose) f.pose(l.pose); if (l.look) f.lookAt(l.look === 'away' ? AWAY(f) : who(l.look)); } const dez = player.figure; if (dez && f && f !== dez) dez.lookAt(f);
    const L = scene.moves; if (L) { const i = content.talks[T.id].nodes[T.node].lines.indexOf(l); for (const m of L) if (m.node === T.node && m.line === i) { const o = who(m.who); if (m.pose && o) first(m.pose, n => o.pose(n)); if (m.hands && o) first(m.hands, n => o.hands(n)); if (m.take) props.take(m.who, m.joint); else if (m.give) props.give(o, m.joint, m.give, m.who); } }
    bus.emit('talk.line', l);
  }
  /* "box|sit": the first of these that this body knows how to do */
  const first = (names, go) => { for (const n of names.split('|')) { try { go(n); return; } catch (e) { /* not this one */ } } };
  const AWAY = f => ({ x: f.mover.x + Math.sin(f.mover.yaw + 0.9) * 4, y: 0, z: f.mover.z + Math.cos(f.mover.yaw + 0.9) * 4 });
  /* whoever is named; "two" and "hands" are about Dez and whoever he is talking to */
  function frame(f) { const him = on === 'dez' ? player.figure : who(on) || over || met, me = on === 'dez' ? over || met || player.figure : player.figure; shots.take(on, me, him, f); }
  /* bodies turn to each other, except somebody who has a reason not to */
  function face(k) { const f = player.figure, b = player.body; if (!f) return; const stay = scene.stay || NONE, o = over || met; if (o && arriving <= 0) b.yaw += turnTo(b.yaw, Math.atan2(o.mover.x - b.x, o.mover.z - b.z)) * k; for (const w in cast) { const q = cast[w]; if (!q || q.frozen || stay.includes(w) || q.poseName === 'sit' || walkers.length && walkers.some(z => z.f === q)) continue; const m = q.mover; m.yaw += turnTo(m.yaw, Math.atan2(b.x - m.x, b.z - m.z)) * k; } }
  const NONE = [], placeOf = a => { if (typeof a === 'string') return game.world.mark(a); return { x: a[0], y: a[1], z: a[2], yaw: (a[3] || 0) * Math.PI / 180 }; };
  bus.on('player.arrived', () => { arriving = 0; });
  /* people who cross the room as it begins: Teddy finds somewhere to sit */
  function step(dt) { for (let i = 0; i < walkers.length; i++) { const q = walkers[i]; if (q.done) continue; const m = placeOf(q.w.at), b = q.f.mover, dx = m.x - b.x, dz = m.z - b.z, d = Math.hypot(dx, dz), v = 2.7; if (d < 0.06) { q.done = true; b.x = m.x; b.z = m.z; b.y = m.y; b.yaw = m.yaw; q.f.speed = 0; first(q.w.pose || 'idle', n => q.f.pose(n)); continue; } const s = Math.min(d, v * dt); b.x += dx / d * s; b.z += dz / d * s; b.y += (m.y - b.y) * Math.min(1, dt * 8); b.yaw += turnTo(b.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 10); q.f.speed = v; q.f.pose('walk'); } }
  const panel = game.headless ? null : makePanel(game, K);
  game.rules.effect('talk', ['talks', '?'], (id, w) => K.start(id, { with: w })); game.rules.effect('call', ['talks', '?'], (id, n) => K.call(id, { now: n === 'now' })); game.rules.effect('hush', ['?'], v => { K.hushed = v !== '0'; });
  game.saves.part('talk', { save: () => [...remarks], load(o) { for (const v of o || []) remarks.add(v); }, reset() {} });
  return K;
}
