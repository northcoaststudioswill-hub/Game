/* FIGHT: few, and each one a scene. Owner: combat designer.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     fight.start(id)      content/fights/<id>, below. Effect: "fight satchel". People already standing there under the same ids are used, not made again
     fight.stop()
     fight.on, fight.men  [{ id, figure, body, state, sees, know, nerve, hurt }]
     fight.dez            { hp 0..100, stage 0 1 2 (whole, sore, hardly standing), quiet, counter, bottle, state }
     fight.rest           true while he has walked away from it: the street is his again until he goes back
     fight.time           seconds of fighting so far
     fight.state()        all of that as plain data
   ONE IDEA: LIGHT AND DARK. A man sees you when there is a clear line and you are lit (world.lit over 0.3), or you are under his nose. In the light they
   tell each other, stand either side of you, take turns half a beat apart, and keep their hands up while they can see yours. In the dark they have the
   last place they saw you and whatever they can hear: running feet, a blow, glass. They feel about, strike matches, and hit each other.
     hit      three blows. They land on anybody who has swung and missed, cannot see you, or is off his feet. A man who can see your hands blocks them
     step     under the arm he has drawn back: his blow goes past and the next one you land is worth six. Any other way is only out of the way
     use      his coat in your hands. He stands where you turn him. Then hit, with the stick: into a wall, a crate, his friend, or over your hip
     power    the bottle, if you have it: at the lamp while it burns, otherwise away into the dark, for the noise. (hit, with a bottle: over his head)
     attend   square up: nobody hears you walk, you go slowly, and you face the nearest
   A FILE  { "map", "bounds": { "x": [a, b], "z": [a, b] }, "lamp": id, "men": [{ "id", "cast", "kind": "big quick easy", "at": mark, "wait": s, "nerve": n }],
             "bottle": [x, y, z], "satchel": [x, y, z], "prize": { "label": line, "verb": line, "effects": [] }, "last": { manId: talk }, "leave": [x, z],
             "won": [effects], "lost": [effects, each time he is knocked flat] }      or { "kind": "grip", ... }: see grip.js
   Danger is told by which arm goes back, by a pale ring in the wet that starts at his foot and reaches yours when his fist does, and by sound. Never by colour.
   Knocked flat: black, Nell if she has the call "nell_up", and he gets up where he fell. The men have gone back to the satchel with their backs to him, having
   looked at him twice now. It costs them more than it costs him.
   While it runs: mode 'fight', camera rig 'fight'. When one man is left with no nerve he stops, and talks ("last"). Then the won effects, and they go home.
   Emits: fight.begin(id), fight.sees(man, yes), fight.windup(man, move, arm 1 right -1 left), fight.swing(man), fight.hit(man, '' unseen counter bottle, 1..3), fight.block(man), fight.missed,
          fight.under(man), fight.struck(by, how much), fight.grab(man), fight.shove(man, over), fight.wall(man, what), fight.crash(man, man), fight.friend(by, whom), fight.pulled(man),
          fight.grabbed(by), fight.elbow(by, n), fight.loose(man), fight.bottle(taken thrown), fight.glass(where), fight.lamp(id), fight.match(man), fight.hat(man), fight.bark(line, figure),
          fight.down(man), fight.fell(times), fight.up, fight.last(man), fight.rest(on), fight.end(id, won)
   Saves: only that a satchel is still lying there to be picked up. A fight begins again from the checkpoint before it.
   Sounds are its own cues in content/cues/fight.json, by name: whoever makes better ones changes the file and nothing here. */
import { DEZ as T, MEN } from './tune.js'; import { addPoses } from './poses.js'; import { makeProps } from './props.js'; import { makeMen } from './men.js'; import { makeDez } from './dez.js'; import { makeRig } from './rig.js'; import { makeBarks } from './barks.js'; import { makeGrip } from './grip.js'; import { makeWords } from './words.js'; import { makeEar } from './ear.js';
export function install(game) {
  const { bus, world, people, player, input, content, cam } = game, p = player.body; addPoses(people);
  const F = {
    on: null, men: [], def: null, time: 0, falls: 0, slips: 0, rest: false, near: true, flying: null, grip: null, dez: null, M: null, prize: null,
    start(id) {
      const d = content.fights[id]; if (!d) throw new Error('no fight ' + id); F.stop(true); F.def = d; F.on = id; F.time = F.falls = F.slips = 0; F.rest = false; F.near = true; F.ending = null; D.reset(); if (d.kind === 'grip') { grip.start(d); return; }
      F.men = d.men.map((m, i) => F.M.make(m, i)); if (d.satchel) F.bag = F.props.satchel(...d.satchel); if (d.bottle) stand(d.bottle); F.M.begin(); game.mode.push('fight'); cam.use('fight', 0.8); if (game.mode.now === 'scene') player.release('beat'); bus.emit('fight.begin', id);
    },
    stop(quiet) { if (!F.on) return; const id = F.on; end(); for (const m of F.men) people.remove(m.id); F.men = []; F.props.clear(); if (!quiet) bus.emit('fight.end', id, false); },
    state: () => F.on ? { id: F.on, time: +F.time.toFixed(2), rest: F.rest, falls: F.falls, hp: Math.round(D.hp), lost: Math.round(D.lost), stage: D.stage, dez: D.state, bottle: !!D.bottle, men: F.men.map(m => ({ id: m.id, state: m.state, move: m.state === 'windup' ? m.kind : '', nerve: +m.nerve.toFixed(1), hurt: +m.hurt.toFixed(1), sees: m.sees, know: m.know, x: +m.body.x.toFixed(2), z: +m.body.z.toFixed(2) })) } : null,
    lamp: () => F.def && F.def.lamp ? world.lamp(F.def.lamp) : null, say: (on, f) => barks.say(on, f),
    loseHat(m, x, z) { const h = m.hat; if (!h) return; m.hat = null; const l = Math.hypot(x, z) || 1, b = F.props.fly(h, x / l * 1.7, 2.6, z / l * 1.7, 7, 0); bus.emit('fight.hat', m, b); m.lostHat = h; },
    /* he has nothing left. The last one keeps his hands up and wants to say something */
    finish(m) {
      F.M.drop(m); const left = F.men.filter(o => o !== m && o.state !== 'down').length; if (D.held === m) D.letGo(); m.sees = m.know = false; m.figure.speed = 0; m.nerve = 0; m.stop = 12; D.stop = Math.max(D.stop, left ? 8 : 14); cam.shake(0.4);
      if (left) { m.state = 'down'; m.t = 0; m.figure.pose('m_reel', DROP); m.drop = 0.42; m.figure.lookAt(null); bus.emit('fight.down', m); for (const o of F.men) if (o !== m && o.state !== 'down') { o.nerve = Math.max(1.5, o.nerve - MEN.friendDown); o.hurt = o.full - o.nerve; F.say('the first man is down', o); } }
      else { m.spent = true; m.state = 'down'; m.t = 0; m.drop = 0.34; m.figure.pose('m_reel', DROP); F.ending = { m, t: 0, said: false }; bus.emit('fight.down', m); }
    },
    fall(m) { F.falls++; D.lost = D.lost; D.bottle && dropBottle(); if (D.by) D.by = null; D.take('fallen'); player.figure.pose('hurt_head', DROP); F.down = { t: 0, by: m, up: false, called: false }; for (const o of F.men) if (o.state !== 'down') { F.M.drop(o); o.state = 'watch'; o.t = 0; o.figure.pose('idle', EASE); o.figure.speed = 0; o.ring.o.visible = false; } bus.emit('fight.fell', F.falls); },
    reset() { grip.reset(); end(true); F.men = []; gone.length = 0; F.props.clear(); F.prize = null; F.bag = null; words.clear(); barks.reset(); },
    fixed(dt, w) {
      words.fixed(dt); barks.fixed(dt); F.props.fixed(w); flight(w); leaving(w); grip.fixed(dt, w); if (F.grip) return; if (!F.on || !player.figure) return;
      if (F.ending) { ending(dt, w); return; } if (F.down) { fallen(dt, w); return; } if (!F.rest) F.time += dt; range(dt); F.M.perceive(w); F.M.direct(w); D.fixed(dt); if (F.down || F.ending) return; for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; F.M.think(m, w); if (m.state === 'down' && m.drop > 0 && m.stop <= 0 && (m.drop -= w) <= 0) settle(m); if (F.ending) return; } apart();
    },
    frame() { for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m.shake > 0 && m.stop > 0) { const r = m.figure.root, s = m.shake * 0.028 * (m.stop & 1 ? 1 : -1); r.position.x += Math.cos(m.body.yaw) * s; r.position.z -= Math.sin(m.body.yaw) * s; } } if (D.shake > 0 && D.stop > 0 && player.figure) player.figure.root.position.x += D.shake * 0.025 * (D.stop & 1 ? 1 : -1); words.frame(); }
  };
  const DROP = { over: 0.1 }, EASE = { over: 0.5 }, SLOW = { over: 0.34 }, gone = []; F.props = makeProps(game); const D = makeDez(game, F); F.M = makeMen(game, F); const barks = makeBarks(game, F), words = makeWords(game, F), grip = makeGrip(game, F); makeEar(game, F); cam.register('fight', makeRig(game, F));
  function end(quiet) { if (F.on && F.def) { game.mode.pop('fight'); if (!quiet || player.figure) player.release('fight'); } F.on = null; F.ending = F.down = F.flying = null; F.rest = false; game.act.remove('fight:bottle'); for (const m of F.men) { m.ring.o.visible = false; m.figure.frozen = false; } if (player.figure) player.figure.frozen = false; if (game.render.look.fade && F.dark) game.render.look.fade = 0; F.dark = false; }
  /* ---------- the bottle, standing where somebody left it */
  function stand(at) { const o = F.props.bottle(); o.position.set(...at); game.layers.groups.tonight.add(o); game.act.add({ id: 'fight:bottle', at, r: 1.5, label: game.data.line('fight_bottle'), verb: game.data.line('fight_take'), mode: 'fight', run() { game.act.remove('fight:bottle'); D.arm(o); } }); }
  function dropBottle() { const o = D.bottle; D.bottle = null; o.removeFromParent(); stand([p.x, 0, p.z]); }
  function flight(w) { const L = F.flying; if (!L || !L.l) return; L.t -= w; if (L.t > 0) return; const l = L.l, a = l.at; F.flying = null; L.b.done = true; L.b.o.removeFromParent(); F.props.glass(a[0], a[1], a[2], 0.6, 0.6, 22); world.setLamp(l.id, 0); bus.emit('fight.lamp', l.id); bus.emit('fight.glass', 'lamp', a); F.M.noise(a[0], a[2], MEN.noise.glass, 'thing'); for (const m of F.men) if (m.state !== 'down') { m.jumpy = 4; if (m.state === 'windup' && m.t / m.T < 0.6) F.M.free(m); } F.say('the lamp goes out', F.men[0].figure); cam.shake(0.2); }
  /* bodies do not share a place */
  function apart() { const L = F.men; for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.state === 'down') continue; if (a !== D.held && a !== D.by) push(a.body, p, a.state === 'hugging' ? 0.45 : 0.62, 0.8); for (let k = i + 1; k < L.length; k++) { const b = L[k]; if (b.state !== 'down' && a.state !== 'shoved' && b.state !== 'shoved') push(a.body, b.body, 0.7, 0.5); } } }
  function push(a, b, r, share) { const dx = a.x - b.x, dz = a.z - b.z, d = Math.sqrt(dx * dx + dz * dz); if (d >= r) return; const k = (r - d) / (d || 1), nx = d ? dx * k : r, nz = d ? dz * k : 0; world.move(a, nx * share, nz * share); if (share < 1) world.move(b, -nx * (1 - share), -nz * (1 - share)); }
  /* he can walk away. They do not follow him to the old man's door */
  function range(dt) { const B = F.def.bounds; if (!B) return; let d = 99; for (let i = 0; i < F.men.length; i++) { const m = F.men[i]; if (m.state !== 'down') d = Math.min(d, Math.hypot(m.body.x - p.x, m.body.z - p.z)); } F.near = p.z > B.z[0] - 1.5 && p.z < B.z[1] + 1 && p.x > B.x[0] - 1.5 && p.x < B.x[1] + 1.5; F.away = F.near ? 0 : (F.away || 0) + dt; const rest = !F.near && d > 4.5 && F.away > 1.5; if (rest !== F.rest && !D.state) { F.rest = rest; if (rest) { game.mode.pop('fight'); cam.use('street', 0.8); } else { game.mode.push('fight'); cam.use('fight', 0.8); } bus.emit('fight.rest', rest); } }
  /* down, in the wet, sitting. If your hat is anywhere near, he sits on it */
  function settle(m) { m.drop = 0; const h = m.lostHat || m.hat, b = m.body; if (m.hat) { const o = m.hat; m.hat = null; game.layers.groups.tonight.attach(o); m.lostHat = o; } m.figure.pose(m.spent ? 'm_spent' : 'm_sit', SLOW); if (h && m.def.sits) { h.position.set(b.x - Math.sin(b.yaw) * 0.16 + Math.cos(b.yaw) * 0.2, b.y + 0.02, b.z - Math.cos(b.yaw) * 0.16 - Math.sin(b.yaw) * 0.2); h.rotation.set(0.1, 0.4, 0.05); h.scale.y *= 0.4; m.sat = h; } bus.emit('fight.sat', m); }
  /* ---------- knocked flat */
  function fallen(dt, w) {
    const L = F.down, f = player.figure, look = game.render.look; for (const m of F.men) { if (m.stop > 0) { m.stop--; m.figure.frozen = m.stop > 0; } else if (m.state === 'watch') m.t += w; } if (D.stop > 0) { D.stop--; f.frozen = D.stop > 0; return; } L.t += dt; if (L.t < 0.5) { world.move(p, D.dx * dt * (1 - L.t * 2), D.dz * dt * (1 - L.t * 2)); if (L.t > 0.16) f.pose('down_flat', SLOW); }
    if (!L.up) { F.dark = true; look.fade = Math.min(1, Math.max(0, (L.t - 1.1) / 0.5)); if (L.t < 1.7) return; if (!L.called) { L.called = true; lay(); game.rules.run(F.def.lost); const C = content.talks || {}; if (game.store.decl.falls) game.store.add('falls'); if (C.nell_up && F.falls <= 3) { game.talk.start('nell_up'); } } if (game.talk.now) { look.fade = 1; return; } if (L.t < T.down) return; L.up = true; L.t = 0; f.pose('crouch_knee', EASE); bus.emit('fight.up'); return; }
    look.fade = Math.max(0, 1 - L.t / 0.8); if (L.t > 1.25) { look.fade = 0; F.dark = false; F.down = null; D.hp = 60; D.mercy = 1; D.hidden = 9; D.free(); for (const m of F.men) if (m.state === 'watch') F.M.turn(m, 'rummage', 9); }
  }
  /* while it is black they go back to what they were doing. Whichever end of the alley he is not in */
  function lay() { const B = F.def.bounds, s = F.def.satchel || [p.x, 0, p.z + 4]; let z = s[2]; if (Math.abs(z - p.z) < 3.4) z = p.z + 4.2 < B.z[1] ? p.z + 4.2 : p.z - 4.2; let i = 0; for (const m of F.men) { if (m.state === 'down') continue; const b = m.body, away = Math.sign(z - p.z) || 1; m.nerve = Math.max(1, m.nerve - MEN.upAgain); m.hurt = m.full - m.nerve; b.place(s[0] + (i ? 1.3 : -0.3), 0, z + away * (i ? 0.2 : 0.7), away > 0 ? 0.25 - i * 0.5 : Math.PI + 0.25 - i * 0.5); m.hx = b.x; m.hz = b.z; m.lx = b.x; m.lz = b.z; m.sees = m.know = false; m.ear = 9; m.blocks = 0; m.figure.pose(m.i ? 'm_hold_up' : 'm_rummage'); i++; } if (F.bag) F.bag.position.set(s[0], 0, z); }
  /* ---------- the last man, and the end */
  function ending(dt, w) {
    const E = F.ending, m = E.m, f = m.figure; if (D.stop > 0) { D.stop--; if (player.figure) player.figure.frozen = D.stop > 0; } else if (D.state) { D.state = ''; player.release('fight'); player.figure.pose('guard'); } if (m.stop > 0) { m.stop--; f.frozen = m.stop > 0; return; } E.t += w; m.ring.o.visible = false; if (m.drop > 0 && (m.drop -= w) <= 0) settle(m);
    const talk = F.def.last && F.def.last[m.id]; if (!talk || !content.talks[talk]) { if (E.t > 1.1) over(); return; } if (E.t < 1.3) return; if (!E.said) { E.said = true; F.men.forEach(o => f !== o.figure && o.figure.hands('none')); game.mode.pop('fight'); m.b0 = m.body.yaw; game.talk.start(talk, { with: m.id }); f.pose('m_spent'); return; } if (!game.talk.now) over();
  }
  function over() { const id = F.on, d = F.def, men = F.men; if (!F.ending.said) game.mode.pop('fight'); player.release('fight'); game.act.remove('fight:bottle'); F.on = null; F.ending = null; D.held = D.by = null; if (d.leave) for (const m of men) gone.push({ m, t: m.spent ? 0 : 1.1, to: d.leave }); F.men = []; if (d.prize) prize(id); cam.use('street', 0.9); game.rules.run(d.won); bus.emit('fight.end', id, true); }
  function prize(id) { const d = content.fights[id], P = d.prize, at = F.bag ? F.bag.position : { x: d.satchel[0], y: 0, z: d.satchel[2] }; F.prize = { id, x: at.x, z: at.z }; if (!F.bag) F.bag = F.props.satchel(at.x, 0, at.z); const bag = F.bag; game.act.add({ id: 'fight:satchel', at: [at.x, 0, at.z], r: 1.7, label: game.data.line(P.label), verb: game.data.line(P.verb), run() { game.act.remove('fight:satchel'); bag.removeFromParent(); F.bag = null; F.prize = null; if (player.figure) player.figure.pose('crouch_knee', { over: 0.2, hold: 0.5, then: 'idle' }); game.rules.run(P.effects); bus.emit('fight.prize', id); } }); }
  /* they get each other up, and go */
  function leaving(w) {
    for (let i = gone.length - 1; i >= 0; i--) { const g = gone[i], m = g.m, b = m.body, f = m.figure; g.t += w; if (g.t < 1.6) continue; if (g.t - w < 1.6) { f.hands('none'); f.lookAt(null); f.pose('m_knee', EASE); continue; } if (g.t < 2.3) { f.pose('m_knee', EASE); continue; } const dx = g.to[0] - b.x, dz = g.to[1] - b.z, d = Math.hypot(dx, dz), v = 1.35 - (m.i % 2) * 0.12; b.yaw = Math.atan2(dx, dz) + Math.sin(g.t * 2) * 0.05; const ox = b.x, oz = b.z; world.move(b, dx / d * v * w, dz / d * v * w); b.y = world.ground(b.x, b.z, b.y); f.speed = Math.hypot(b.x - ox, b.z - oz) / (w || 1); f.pose('walk', EASE); if (d < 0.6 || g.t > 40) { people.remove(m.id); gone.splice(i, 1); } }
  }
  game.rules.effect('fight', ['fights'], id => F.start(id)); game.rules.fact('fight', id => F.on === id, 'fights'); bus.on('scene.satchel_fight', () => F.start('satchel'));
  game.saves.part('fight', { save: () => F.prize ? { prize: F.prize.id } : {}, load(o) { if (o.prize && content.fights[o.prize]) prize(o.prize); }, reset() { F.reset(); } });
  return F;
}
