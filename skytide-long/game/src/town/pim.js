// PIM RUNS AHEAD (Gil; PIP's idea, NOOR's words). The first ten seconds of the town: he sits on a bollard at the quay, says 'Bet you can't', and is gone, not up the street but to the left, by the fishers and up into the gardens.
// Nobody is held, nothing is locked: he is always just ahead, never faster than one still sees him; at every corner he stops, turns round and hops until one comes. Whoever does not follow finds him at the next corner some time.
// It ends at THE HOLE in the garden wall: he slips in, sticks his head out again and says what one is too fat for. Then the bell comes off (G.town.meet('hole')), and that is the way into the den.
// chase(people, G, plan, words) -> { on, step(p, s, dt, turn) }.   moves.js asks it before Pim's own life; afterwards he runs round the well.
const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = k => { k = clamp(k); return k * k * (3 - 2 * k); }, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
// [x, z]; stop: here he waits. The heights come from the ground
const WAY = [{ at: [-12.6, 57.4], stop: 1, sit: .56 }, { at: [-12.4, 43], stop: 1 }, { at: [-18.6, 40] }, { at: [-19.6, 34], stop: 1 }, { at: [-19.6, 17.2], stop: 1 }, { at: [-22.8, 13] }, { at: [-22.9, 6], stop: 1 }, { at: [-31.3, 5.25], stop: 1, hole: 1 }];
const SAY = { call: ['Hey! Over here!'], before: ["I've got a short cut.", "It's only for thin people."], fat: ["You're too fat with that thing on.", 'Leave it outside. Nobody steals it.'], through: ['See? There IS somebody in there.', "Don't tell the others I said hello."] };
export default function chase(people, G, plan, words = {}) {
  const H = plan.DEN.hole, T = { ...SAY, ...words.HOLE }, Y = i => { const [x, z] = WAY[i].at; return G.physics.groundAt(x, [2, 2, 2, 2, 10, 10, 10, 10][i] + 1.2, z, 3)?.point.y ?? [2, 2, 2, 2, 10, 10, 10, 10][i]; };
  let i = 0, going = 0, big = 0, t = 0, idle = 0, v = 0, step = 0, hop = 0, phase = 'way', crouch = 0, y = null, on = !G.town?.met('hole'), told = 0, clock = 0, called = 0, beside = 0, fat = 0;
  const say = (p, l, sec) => { if (!l) return; people.say('pim', l, sec, words.PEOPLE?.pim?.name || 'Pim'); G.events.emit('town:talk', { id: 'pim', lines: l }); };
  const to = (p, x, z, speed, dt) => { const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); v = damp(v, d > .05 ? speed * clamp(d / .5, .35, 1) : 0, 9, dt); const m = Math.min(d, v * dt); if (d > 1e-4) { p.pos.x += dx / d * m; p.pos.z += dz / d * m; } if (d > .12) dir = Math.atan2(dx, dz); step += v * dt * .62; return d < .08; };
  let dir = 0;
  // MARL stands 13 m beside the way and spoke at second 5, and there everybody lost him (TESS). She is silent until he is over his first two corners, or 20 s are over, or somebody stops beside her on purpose: then she would only seem broken
  function hush(dt) { const m = people.get('marl'); if (!m) return; if (G.game.state === 'playing') clock += dt; const P = G.player; beside = Math.hypot(P.pos.x - m.pos.x, P.pos.z - m.pos.z) < m.r + 6 ? beside + dt : 0; if (beside > .15) clock = 99;   /* she says the rule of the flags: whoever comes near hears it at once, also in passing (guest 9: 'after 215 seconds') */ m.quiet = on && phase === 'way' && i <= 3 && clock < 20; }
  // SHUT IN: a throw from beside the line of the hole brings the bell through the wall onto his head, and he is too fat to get out (TESS). Two seconds with the bell on in there, and he reads how it comes off, as often as it happens
  function den(dt) { const D = plan.DEN, P = G.player.pos, inside = P.x > D.x0 - .5 && P.x < D.x1 + .4 && P.z > D.z0 - .3 && P.z < D.z1 + .3 && P.y > D.floor - 1 && P.y < D.ceil; if (!inside || G.game.state !== 'playing' || G.move?.small || G.move?.off) { if (fat > 2) G.ui?.prompt?.(null); fat = 0; return; } const was = fat; fat += dt; if (fat > 2 && (was <= 2 || Math.floor((fat - 2) / 6) !== Math.floor((was - 2) / 6))) { if (!G.town?.met('hole')) G.town?.meet('hole'); G.ui?.prompt?.('slam', 'Hold: leave your bell', 6.5); } }
  const api = { always(dt) { hush(dt); den(dt); }, get on() { return on; }, get at() { return i; }, get phase() { return phase; }, step(p, s, dt, turn) {
    const P = G.player.pos, play = G.game.state === 'playing', d = Math.hypot(P.x - p.pos.x, P.z - p.pos.z), him = Math.atan2(P.x - p.pos.x, P.z - p.pos.z); p.quiet = true; t += dt; let look = him, run = 0, low = 0, sit = 0;
    if (y === null) { p.pos.set(WAY[0].at[0], Y(0), WAY[0].at[1]); y = p.pos.y; p.yaw = 0; }
    if (phase === 'way') {
      const W = WAY[i];
      if (going) { // running: the nearer one is, the faster; if one falls behind he waits for one in the middle of the way
        const speed = clamp(10.5 + (7.5 - d) * 1.0, 0, 14.5); if (speed < .6) v = damp(v, 0, 8, dt); if (speed >= .6 && to(p, W.at[0], W.at[1], speed, dt)) { if (W.stop) { going = 0; idle = 0; hop = 0; } else i++; } run = clamp(v / 6); look = v > 1 ? dir : him;
      } else {
        idle += dt; sit = W.sit || 0; hop += dt; const shout = !i && !told, near = play && d < (i ? 6.8 : 11) && Math.abs(P.y - p.pos.y) < 6, later = idle > 24 && d > 30;
        if (shout && play && !called && clock > .35) { called = 1; hop = 0; say(p, T.call, 2.4); }      // from the raft one hears and sees him, as soon as one may move
        if (i === 0 && near && !told) { told = 1; t = 0; const l = words.talk?.('pim', words.stateOf(G), 'come')?.say || words.PEOPLE?.pim?.first; G.town?.meet('pim'); say(p, l, 2.6); }
        if (W.hole) { if (near && d < 6) { phase = 'before'; t = 0; say(p, T.before, 2.6); } }
        else if ((i === 0 ? told && t > 1.5 : near && idle > .25) || later) { going = 1; i++; }
        // somebody who knows a shorter way is not sent back
        for (let k = i + 1; k < WAY.length && play && i; k++) { const [x, z] = WAY[k].at; if (WAY[k].stop && Math.hypot(P.x - x, P.z - z) < 5 && Math.abs(P.y - Y(k)) < 3 && d > 9) { i = k; going = 1; } }
      }
    } else if (phase === 'before') { if (t > 1.2) { phase = 'in'; t = 0; } }
    else if (phase === 'in') { low = 1; look = -PI / 2; if (t > .25) { const a = to(p, H.x - 2.6, H.z, 5.4, dt); run = clamp(v / 6); if (a && t > 1.0) { phase = 'out'; t = 0; } } }
    else if (phase === 'out') { low = 1; const a = to(p, H.x - .30, H.z, 4.2, dt); look = a || t > .4 ? him : PI / 2; if (a && t > .6) { phase = 'fat'; t = 0; say(p, T.fat, 3.8); G.town?.meet('hole'); } }
    else if (phase === 'fat') { low = 1; if (t > .8 && told < 2) { told = 2; G.ui?.prompt?.('slam', 'Hold: leave your bell', 9); } if (play && G.move?.small && d < 5) { phase = 'den'; t = 0; } else if (t > 6 && d > 26) end(p); else if (t > 9 && d < 4 && t % 12 < dt && !G.move?.small) G.ui?.prompt?.('slam', 'Hold: leave your bell', 6); }
    else if (phase === 'den') { low = p.pos.x > H.x - 3.2 ? 1 : 0; const a = to(p, H.x - 5.6, H.z - 2.1, 5, dt); run = clamp(v / 6); look = a ? him : dir; if (a && told < 3 && P.x < H.x - 2.6 && P.y < 12.5) { told = 3; t = 0; G.ui?.prompt?.(null); say(p, T.through, 3.8); } if (t > 5 && d > 18) end(p); }
    if (!on) return;
    // the ground under him; up on the bollard he sits
    const up = phase === 'way' ? 1.9 : .6, g = G.physics.groundAt(p.pos.x, y + up, p.pos.z, up + 1.3); if (g && !sit) y = damp(y, g.point.y, 30, dt); p.pos.y = y; big = damp(big, phase === 'way' && !i && !told && called && d > 9 ? 1 : 0, 6, dt); const jump = big > .02 ? big * .85 * Math.abs(Math.sin(hop * 5.2)) * (hop < 3.2 || hop % 3 < 1.2 ? 1 : .12) : phase === 'way' && !going && !sit ? Math.max(0, Math.sin(hop * 8.6)) * (hop % 2.2 < .73 ? .42 : 0) : 0; crouch = damp(crouch, low, 10, dt);
    p.pose.position.y = jump + Math.abs(Math.sin(step * PI)) * .13 * run; p.pose.rotation.set(run * .20 + crouch * .30, 0, Math.sin(step * PI) * .10 * run + (sit ? Math.sin(t * 2.4) * .06 : 0)); const q = (1 - .34 * crouch) * (1 + jump * .22 - .05 * Math.abs(Math.cos(step * PI)) * run); p.pose.scale.set(1 / Math.sqrt(Math.max(q, .8)), q, 1 / Math.sqrt(Math.max(q, .8)));
    p.look = damp(p.look, clamp(Math.atan2(Math.sin(him - p.yaw), Math.cos(him - p.yaw)), -1, 1) * (1 - run * .8), 9, dt); p.head.rotation.set(-.12 - crouch * .28 + run * .1, p.look, -p.pose.rotation.z * .6, 'YXZ'); p.head.position.y = p.W.neck[1] + big * (.05 + jump * .10); p.arm.rotation.set(0, 0, big * (-.5 + .45 * Math.sin(hop * 13)) + jump * .8 * (1 - big) + run * Math.sin(step * PI) * .1); p.tail.rotation.x = -.6 * run + Math.sin(t * 3.1) * .12; p.extra.rotation.z -= dt * (12 * run + big * 16 + jump * 30);
    turn(p, look, run > .3 ? 12 : 9, dt, 10);
  } };
  function end(p) { on = false; p.quiet = false; p.head.position.y = p.W.neck[1]; }
  return api;
}
