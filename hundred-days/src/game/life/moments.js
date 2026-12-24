/**
 * Small things that happen once. A moment borrows two or three people who have nothing better to do, puts them
 * somewhere with something to do, and lets them go. Some can be joined for a second or two with the ordinary button:
 * a hat caught, a kite shaken down. What that earns is a little trust with the person it was for; nothing is lost by
 * walking past, and nothing is ever announced.
 *
 * MOMENTS: one entry each.
 *   ch, day, h, when   chapters, days, hours, and (G, life) => anything else         w     how likely against the rest
 *   again              days before it may come round again (never, if missing)
 *   cast(M)            who it needs: return false if they aren't about               begin(R), step(R, dt), end(R)
 * R is the running moment: R.go(c, stop) sends somebody (stop: activities' trip stops), R.has(c) says they still are at
 * it (the story may have called them away, and then the moment is simply over), R.say(...) lets them speak,
 * R.thing(name, x, z, yaw) puts something down, R.offer = { pos, r, label, act } is what the courier can do about it.
 */
import * as THREE from 'three';
import { putSet } from './sets.js';

const v = new THREE.Vector3(), PI = Math.PI, V = (x, z) => new THREE.Vector3(x, 0, z);
const face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const inHours = ([a, b], h) => (a <= b ? h >= a && h < b : h >= a || h < b);

/** Somebody's thing gets away from them over the stones: the courier can stop it, or they catch it up themselves. */
function runaway(R, dt, { roll, label, got, late, owner, pts = 0.8, hold = 13 }) {
  const m = R.it, G = R.G, W = G.world, T = R.t;
  if (!R.caught && T < hold) {
    const gust = 0.45 + 0.55 * Math.max(0, Math.sin(T * 1.7)) , sp = 2.1 * gust * Math.max(0.25, 1 - T / hold); R.dir += Math.sin(T * 1.1) * dt * 0.9; m.position.x += Math.sin(R.dir) * sp * dt; m.position.z += Math.cos(R.dir) * sp * dt;
    const was = v.copy(m.position); W.resolve(m.position, 0.3); if (was.distanceTo(m.position) > 0.01) R.dir += PI * 0.6 * dt * 8; m.position.y = roll.y + Math.abs(Math.sin(T * 5.2)) * 0.16 * gust; roll.turn(m, sp * dt, T, R.dir);
    if (R.has(owner) && owner.state === 'station') { owner.eye = { at: m.position, t: 0.5 }; }
    R.offer = { pos: m.position, r: 2.1, label, act: () => { R.caught = true; R.offer = null; m.visible = false; G.sound.fx?.('cloth', { gain: 0.25 }); G.player.body.play('exchange', { fade: 0.2 }); G.later(900, () => { if (G.player.state === 'free' && G.player.body.anim.base.name === 'exchange') G.player.body.play('idle', { fade: 0.3 }); }); R.thank(owner, got, pts); R.left = 3.5; } };
  } else if (!R.caught && !R.fetch) { R.fetch = true; R.offer = null; m.position.y = roll.y; if (R.has(owner)) R.go(owner, { pos: v.copy(m.position).clone().add(V(0, 0.35)), run: 0.55, t: 1.4, clip: 'lift', then: () => { m.visible = false; if (late) R.say(owner, late, true); } }); R.left = 14; }
  if (R.left !== undefined && (R.left -= dt) <= 0) R.over = true;
}

/** Whoever was held up goes on with what they were carrying. */
function onward(R, over, slow) { const c = R.M.a, s = R.life._of('unload').filter((q) => !q.occupant && flat(q.pos, c.pos) > 4)[0]; if (!R.has(c) || c.chatWith || !s) return; R.held.delete(c); R.life.start(c, { name: 'onward', a: { say: 'carrying on', trip: [] }, over, slow, stops: [{ pos: s.pos.clone(), yaw: s.yaw, t: 1.5, clip: over === 'carryCrate' ? 'setDown' : 'idle' }] }); }

export const MOMENTS = {
  hat: {
    ch: [1, 5], h: [8, 18], w: 2, again: 30, when: (G) => !G.weather.raining && G.weather.snow < 0.2,
    cast: (M) => (M.a = M.near((c) => c.arch === 'merchant' && c.state === 'station' && c.claim?.group === 'stall', 15, true)),
    begin(R) { const c = R.M.a, y = c.body.yaw; R.it = R.thing('strawhat', c.pos.x + Math.sin(y) * 1.5, c.pos.z + Math.cos(y) * 1.5, 0); R.dir = y + (Math.random() - 0.5); R.life.noise('awning', c.pos.x, c.pos.z, { gain: 0.5, ref: 5 }); c.eye = { at: R.it.position, t: 3 }; R.say(c, 'My hat! It’s not my hat, it’s stock! Stop that hat!', true); R.keep = true; },
    step(R, dt) { runaway(R, dt, { owner: R.M.a, label: 'Catch the hat', got: 'You’re quick. I’d let you keep it, but I’ve seen it on you.', late: 'Got you. Tuppence off, now. For the dirt.', roll: { y: 0.04, turn: (m, d, t, dir) => { m.rotation.set(Math.sin(t * 5) * 0.5, m.rotation.y + d * 2.4, Math.cos(t * 4) * 0.4); } } }); if (R.fetch && !R.has(R.M.a)) R.it.visible = false; },
  },
  hoopaway: {
    ch: [1, 4], h: [9, 18.5], w: 1.5, again: 25, when: (G) => !G.weather.raining && G.weather.snow < 0.2, cast: (M) => (M.a = M.near((c) => c.arch === 'youth', 14)),
    begin(R) { const c = R.M.a; R.it = R.thing('looseHoop', c.pos.x + Math.sin(c.body.yaw) * 1.2, c.pos.z + Math.cos(c.body.yaw) * 1.2, 0); R.dir = face(c.pos, R.G.player.pos) + (Math.random() - 0.5) * 0.7; R.go(c, { pos: c.pos.clone(), t: 40, over: 'shade' }); R.say(c, 'It’s got away! Don’t let it go down the drain!', true); },
    step(R, dt) { runaway(R, dt, { owner: R.M.a, label: 'Stop the hoop', got: 'Thanks! It always does that. It’s got a favourite direction.', roll: { y: 0.36, turn: (m, d, t, dir) => { m.rotation.order = 'YXZ'; m.rotation.y = dir; m.rotation.x += d / 0.36; m.rotation.z = Math.sin(t * 3) * 0.12; } } }); if (R.it && R.fetch) R.it.visible = false; },
  },
  bun: {
    ch: [1, 6], h: [8, 18], w: 5, again: 22, when: (G) => !G.weather.raining, cast: (M) => (M.a = M.near((c) => c.state === 'seated' && c.claim?.group === 'bench' && !c.doing?.a.clip?.match?.(/darn|read|draughts/), 13, true)),
    begin(R) { const c = R.M.a; c.fid = null; c.body.overlay('eatBun', 0.4); R.it = R.thing('bun', 0, 0, 0); R.it.visible = false; R.bird = R.life.animals.thief(); R.keep = true; },
    step(R, dt) {
      const c = R.M.a, t = R.t; if (t < 5) { c.body.overlay('eatBun', 0.4); return; }
      if (!R.took) { const at = c.body.headPos(v).add(V(Math.sin(c.body.yaw) * 0.35, Math.cos(c.body.yaw) * 0.35)); at.y -= 0.16; if (!R.bird || R.bird.swoop(at)) { R.took = true; R.it.visible = true; c.body.overlay(null, 0.15); R.say(c, ['Oi! That was my bun!', 'Thief! Thief! …It’s got feathers, you can’t miss it!', 'I hadn’t even licked it!'][c.dna.seed % 3], true); R.life.manner.habit(c, 'shrug', 2.6); c.eye = { at: R.it.position, t: 5, w: 1 }; R.life.manner.glance(c.pos, 8, c, 2.5); } }
      if (R.took && R.bird) { R.it.position.copy(R.bird.p); R.it.position.y -= 0.05; if (R.bird.done) R.over = true; } if (t > 22) R.over = true;
    },
  },
  organ: { // wheeled in, played, wheeled off again
    ch: [1, 4], h: [11, 20], w: 1.4, again: 34, when: (G, L) => !L.wet && !G.projects.musicOn, cast: (M) => (M.a = M.near((c) => ['dmitri', 'penwick', 'perrin', 'tamsin', 'bastien'].includes(M.life.key(c)), 26)),
    begin(R) { const s = R.life._of('music').filter((q) => !q.occupant).sort((a, b) => a.pos.distanceTo(R.M.a.pos) - b.pos.distanceTo(R.M.a.pos))[0]; if (!s) return (R.over = true); R.at = V(s.pos.x + Math.sin(s.yaw) * 0.62, s.pos.z + Math.cos(s.yaw) * 0.62); R.go(R.M.a, { place: s, pos: s.pos, yaw: s.yaw, clip: 'crank', t: 46, then: () => { R.on = true; R.crowd(s, 4); } }, { over: 'pushOrgan', slow: 0.85 }); },
    step(R, dt) { const c = R.M.a; if (!R.has(c) || R.t > 74) return (R.over = true); if (!R.on) return; R.life.tune('organ', R.at, dt); if (!R.asked && R.G.player.pos.distanceTo(R.at) < 6) { R.asked = true; R.say(c, 'Who’ll give it a turn? My arm’s only on loan!', true); }
      R.offer = R.turned ? null : { pos: R.at, r: 2.2, label: 'Turn the handle a while', act: () => { R.turned = true; R.offer = null; R.join('crankSelf', 4.2, 'You’re a natural. It’s the wrist. Or it’s the tune.', c, 0.8); } }; },
    end(R) { const c = R.M.a, s = R.life._of('load').find((q) => !q.occupant); if (R.on && R.has(c) && s) { R.held.delete(c); R.life.start(c, { name: 'moment', a: { say: 'taking the organ home', trip: [] }, over: 'pushOrgan', slow: 0.85, stops: [{ pos: s.pos.clone(), yaw: s.yaw, t: 0 }] }); } },
  },
  birthday: {
    ch: [1, 4], h: [10, 18], w: 1.3, when: (G, L) => !L.wet && !L.cold, cast: (M) => { M.g = M.some((c) => true, 20, 4); if (!M.g) return false; M.a = M.g[0]; M.g.sort((x, y) => x.pos.distanceTo(M.a.pos) - y.pos.distanceTo(M.a.pos)); return true; },
    begin(R) { const g = R.M.g, p = R.open(1.5, g[0].pos); if (!p) return (R.over = true); R.at = p; g.forEach((c, i) => { const a = i / g.length * PI * 2 + 0.6, r = i === 1 ? 0.9 : 1.05, q = V(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r), o = i ? p : V(p.x + Math.sin(0.6 + PI / 2) * 0.9, p.z + Math.cos(0.6 + PI / 2) * 0.9); R.go(c, { pos: q, yaw: face(q, o), t: 40, over: i === 1 ? 'holdCake' : null, then: () => { R.n = (R.n || 0) + 1; } }, i === 1 ? { over: 'holdCake' } : { run: c.arch === 'elder' ? 0 : 0.5 }); }); },
    step(R, dt) {
      const [a, b] = R.M.g; if (!R.has(a) || !R.has(b)) return (R.over = true); if (R.n === undefined || a.state !== 'station' || b.state !== 'station' || (R.n < 4 && R.t < 18 && !R.k)) { if (R.t > 34) R.over = true; return; } R.k = (R.k || 0) + dt; const at = (s, f) => { if (R.k >= s && !(R.did ||= {})[s]) { R.did[s] = 1; f(); } }, all = (fn) => R.M.g.forEach((c) => c !== b && R.has(c) && c.state === 'station' && fn(c));
      at(0.2, () => R.say(b, `It’s ${R.G.campaign.first(a)}’s winding day. Say something.`)); at(4, () => R.say(a, 'I’d only like it noted that I didn’t ask for this.')); at(7.6, () => { all((c) => c !== a && c.body.overlay('clap', 0.3)); R.say(b, 'Blow, then!'); }); at(9.5, () => { a.body.overlay('blow', 0.3); });
      at(11, () => { R.life.sparks(b.pos.clone().add(V(Math.sin(b.body.yaw) * 0.42, Math.cos(b.body.yaw) * 0.42)), 1.25); all((c) => c.body.overlay(c === a ? 'laugh' : 'celebrate', 0.3)); }); at(14, () => { all((c) => c.body.overlay(null, 0.4)); R.say(a, 'All right. It’s a very good cake.'); }); at(19, () => (R.over = true));
      R.offer = R.k > 5 && R.k < 13 && !R.turned ? { pos: R.at, r: 2.6, label: 'Clap along', act: () => { R.turned = true; R.join('clap', 3.2, 'You came! …You were passing. It still counts.', a, 0.8); } } : null;
    },
  },
  waltz: {
    ch: [2, 6], h: [15, 21], w: 1.2, again: 30, when: (G, L) => !L.wet && G.day !== 50, cast: (M) => { M.g = M.pair(20); return M.g; },
    begin(R) { const [a, b] = R.M.g, p = R.open(1.3, a.pos); if (!p) return (R.over = true); R.at = p; const y = Math.random() * 6; for (const [c, s] of [[a, 1], [b, -1]]) { const q = V(p.x + Math.sin(y) * 0.36 * s, p.z + Math.cos(y) * 0.36 * s); R.go(c, { pos: q, yaw: face(q, p), t: 40, then: () => { R.n = (R.n || 0) + 1; } }); } R.y = y; },
    step(R, dt) {
      const [a, b] = R.M.g; if (!R.has(a) || !R.has(b)) return (R.over = true); if ((R.n || 0) < 2) { if (R.t > 25) R.over = true; return; } R.k = (R.k || 0) + dt;
      if (R.k < 1.5) return; if (!R.on) { R.on = true; R.say(a, 'There isn’t any music.', false, [[b, 'I’ll count.']]); a.body.play('dance', { fade: 0.5 }); b.body.play('dance', { fade: 0.5 }); }
      R.life.tune('waltz', R.at, dt, 0.5); R.y += dt * 0.5; for (const [c, s] of [[a, 1], [b, -1]]) { c.pos.set(R.at.x + Math.sin(R.y) * 0.36 * s, 0, R.at.z + Math.cos(R.y) * 0.36 * s); c.body.yaw = R.y + (s > 0 ? PI : 0); c.doing.t = 5; } if (R.k > 20) R.over = true;
    },
  },
  dispute: {
    ch: [1, 6], h: [13, 17], w: 12, again: 18, cast: (M) => { const s = M.life._of('draughts').map((q) => q.occupant); M.g = s; return s.length === 2 && s.every((c) => c?.dna && c.state === 'seated' && M.free(c, true)) && s[0].pos.distanceTo(M.G.player.pos) < 15; },
    begin(R) { const [a, b] = R.M.g; R.keep = true; R.at = a.pos.clone().lerp(b.pos, 0.5); R.say(a, 'You moved that when I blinked.', false, [[b, 'You blinked for a quarter of an hour.'], [a, 'Thinking! It’s called thinking!']]); },
    step(R, dt) {
      const [a, b] = R.M.g; if (a.state !== 'seated' || b.state !== 'seated') return (R.over = true); if (R.settled) { if ((R.k -= dt) < 0) R.over = true; return; }
      if (R.t > 8) for (const c of [a, b]) if (!c.saying) c.body.overlay(Math.sin(R.t * 0.9 + (c === a ? 0 : 3)) > 0 ? 'argue' : 'folded', 0.4);
      const calm = (l1, l2) => { R.settled = true; R.offer = null; R.k = 5; a.body.overlay(null, 0.4); b.body.overlay(null, 0.4); R.life.chatter.stop(); R.life.chatter.say({ lines: [l1, l2], who: [a, b], laugh: true }); };
      if (R.t > 24) calm('Shall we call it a draw?', 'We’ll call it Wednesday.'); else R.offer = R.t > 3 ? { pos: R.at, r: 2.6, label: 'Say whose move it was', act: () => { calm('There. The courier saw it.', 'The courier saw you cheat.'); for (const c of [a, b]) R.G.bond(c, 0.5, 'moment', true); } } : null;
    },
  },
  firstsnow: {
    day: [83, 99], h: [6, 20], w: 50, when: (G) => G.weather.snowing && Math.max(G.weather.level, G.weather.flurry) > 0.12, cast: (M) => { M.g = M.some((c) => true, 24, 5) || M.some(() => true, 24, 2); return M.g; },
    begin(R) { R.M.g.forEach((c, i) => R.go(c, { pos: c.pos.clone(), t: 15, over: 'catchSnow' })); },
    step(R, dt) { const g = R.M.g.filter((c) => R.has(c)); if (!g.length || R.t > 15) return (R.over = true); if (R.t > 1.5 && !R.s1) { R.s1 = 1; const kid = g.find((c) => c.arch === 'youth') || g[0], o = g.find((c) => c !== kid); if (o) R.say(kid, 'It’s coming to bits! The sky’s coming to bits!', false, [[o, 'It’s snow, love. It’s meant to.']]); else R.say(kid, 'Oh. There it is.'); } if (R.t > 8 && !R.s2) { R.s2 = 1; for (const c of g) if (c.arch === 'youth') c.body.overlay('celebrate', 0.4); } },
  },
  shutters: {
    day: [64, 92], h: [14, 19], w: 9, cast: (M) => { M.a = M.near((c) => M.life.key(c) === 'odile' || M.life.key(c) === 'perrin', 30, true); const s = M.life._of('stall').find((q) => !q.occupant && M.life.stallWants(q) === 0); M.s = s; return M.a && s; },
    begin(R) { const s = R.M.s, c = R.M.a, q = R.life.key(c) === 'odile'; R.go(c, { place: s, pos: s.pos, yaw: s.yaw, clip: 'drape', t: 6.5, then: () => { R.on = 1; } }); R.words = q ? ['My mother had this pitch. I only kept it on to annoy people.', 'There. Shut. It was never the takings.'] : ['Two stalls! Who needs two stalls? A man with stock, friend.', 'That’s it, then. All sold, or as good as.']; },
    step(R, dt) {
      const c = R.M.a; if (!R.has(c)) return (R.over = true); if (!R.on) return; R.k = (R.k || 0) + dt; if (R.k > 1.2 && !R.it) { R.life.shut(R.life._of('stall').indexOf(R.M.s)); R.it = true; } if (R.k > 1.2) R.life.coverStep(dt);
      if (R.k > 2 && !R.s1) { R.s1 = 1; R.say(c, R.words[0]); } if (R.k > 5.6 && !R.s2) { R.s2 = 1; c.doing.t = 11; c.body.play('idle', { fade: 0.4 }); c.body.overlay('bareHead', 0.5); R.say(c, R.words[1]); R.life.manner.glance(c.pos, 11, c, 6); }
      R.offer = R.k > 6 && !R.turned ? { pos: R.M.s.pos, r: 3, label: 'Stand with them a moment', act: () => { R.turned = true; R.join('bareHead', 3.5, null, c, 1); } } : null; if (R.k > 15) R.over = true;
    },
    end(R) { if (R.it) { R.life.S.shut = R.life.shutAt; R.life._cover(R.life._covers()[R.life.shutAt], 1); } },
  },
  queue: {
    ch: [2, 5], h: [8, 17], w: 1.5, again: 20, when: (G, L) => !L.wet, cast: (M) => { M.g = M.some((c) => c.arch !== 'merchant', 20, 4); return M.g; },
    begin(R) { const W = R.G.world, d = W.buildings.find((b) => b.type === 'mender').door, o = d.outside, y = Math.atan2(-o.x, -o.z) + 0.5; R.at = o; R.M.g.forEach((c, i) => { const p = V(o.x + Math.sin(y) * (0.2 + i * 0.85), o.z + Math.cos(y) * (0.2 + i * 0.85)); W.resolve(p, 0.3); R.go(c, { pos: p, yaw: y + PI, t: 45, over: i % 2 ? 'folded' : 'behind', then: () => { R.n = (R.n || 0) + 1; } }); }); },
    step(R, dt) { const g = R.M.g.filter((c) => R.has(c)); if (g.length < 3 || R.t > 44) return (R.over = true); if ((R.n || 0) >= 3 && !R.s1) { R.s1 = 1; R.say(g[1], 'What’s it for?', false, [[g[2], 'I don’t know. I saw a queue.'], [g[1], 'So did I.']]); } if (R.t > 30 && !R.s2) { R.s2 = 1; R.say(g[0], 'It’s just the door. I was resting on the door.'); } },
  },
  kite: {
    ch: [1, 4], h: [8.5, 18.5], w: 2, when: (G) => !G.weather.raining && G.weather.snow < 0.2, cast: (M) => (M.a = M.near((c) => c.arch === 'youth', 20)),
    begin(R) { const W = R.G.world, c = R.M.a, l = W.lamps.filter((q) => !q.fed && Math.hypot(q.x, q.z) < 17 && flat(q, R.G.player.pos) < 24 && !R.M.seen(q)).sort((a, b) => flat(a, c.pos) - flat(b, c.pos))[0]; if (!l) return (R.over = true); R.l = l; const r = Math.hypot(l.x, l.z), k = (r - 1.15) / r, p = V(l.x * k, l.z * k); W.resolve(p, 0.3); R.it = R.thing('kite', l.x * (r - 0.3) / r, l.z * (r - 0.3) / r, Math.atan2(-l.x, -l.z)); R.it.position.y = l.h + 0.5; R.it.rotation.z = 0.5; R.go(c, { pos: p, yaw: face(p, l), t: 60, over: 'shade', then: () => { R.on = true; R.say(c, 'It was going really well until it stopped.'); } }); },
    step(R, dt) {
      const c = R.M.a, m = R.it; if (!m) return; m.rotation.z = 0.5 + Math.sin(R.t * 1.8) * 0.12; if (R.fall !== undefined) { R.fall += dt; const k = Math.min(1, R.fall / 1.3); m.position.y = (R.l.h + 0.5) * (1 - k * k) + 0.05; m.rotation.x = -k * 1.4; m.rotation.y += dt * 2 * (1 - k); if (R.fall > 1.7) m.visible = false; if (R.fall > 5) R.over = true; return; }
      if (!R.has(c) || R.t > 55) return (R.over = true); if (R.on && c.state === 'station') { c.eye = { at: m.position, t: 0.4, w: 0.9 }; if (R.t % 9 < dt) c.body.overlay('shade', 0.4); }
      R.offer = { pos: V(R.l.x, R.l.z), r: 2.2, label: 'Shake the lamp', act: () => { R.offer = null; R.fall = 0; R.join('shake', 1.3, 'You didn’t even need a ladder! I’m going to tell everyone you climbed it.', c, 1); } };
    },
  },
  spill: {
    ch: [1, 5], h: [8, 18], w: 14, again: 24, cast: (M) => (M.a = M.near((c) => c.doing?.name === 'crates' && c.doing.i === 1 && c.state === 'walk', 11, true)),
    begin(R) { const c = R.M.a, p = c.pos.clone(), y = c.body.yaw; R.at = V(p.x + Math.sin(y) * 0.9, p.z + Math.cos(y) * 0.9); R.things = []; for (let i = 0; i < 9; i++) { const m = R.thing('apple', R.at.x, R.at.z, i); m.position.y = 0.9; m.v = V((Math.random() - 0.5) * 3 + Math.sin(y) * 1.4, (Math.random() - 0.5) * 3 + Math.cos(y) * 1.4); m.vy = 1; R.things.push(m); } R.go(c, { pos: p, yaw: y, t: 40, clip: 'gather' }); R.life.noise('mug', p.x, p.z, { gain: 0.4, ref: 4, rate: 0.6 }); R.say(c, 'No, no, no. Not down the drain. Not down the—', true); },
    step(R, dt) {
      const c = R.M.a; if (!R.has(c)) return (R.over = true); for (const m of R.things) { m.vy -= 9 * dt; m.position.y += m.vy * dt; if (m.position.y < 0) { m.position.y = 0; m.vy = Math.abs(m.vy) > 0.6 ? -m.vy * 0.35 : 0; } m.position.x += m.v.x * dt; m.position.z += m.v.z * dt; m.v.multiplyScalar(1 - Math.min(1, dt * 1.6)); m.rotation.x += m.v.z * dt * 20; m.rotation.z -= m.v.x * dt * 20; }
      const left = R.things.filter((m) => m.visible), rate = R.turned ? 0.3 : 2.4; if ((R.k = (R.k || 0) + dt) > rate && R.t > 2) { R.k = 0; const m = left[0]; if (m) { m.visible = false; R.G.sound.fx?.('mug', { gain: 0.05, rate: 0.8 }); } }
      R.offer = !R.turned && R.t > 0.8 && left.length > 1 ? { pos: R.at, r: 2.6, label: 'Help pick them up', act: () => { R.turned = true; R.join('gather', 2.6, 'Bless you. They’re only a bit cobbled.', c, 1); } } : null; if (!left.length && (R.z = (R.z || 0) + dt) > 1) R.over = true;
    },
    end(R) { onward(R, 'carryCrate'); },
  },
  stuck: {
    ch: [1, 5], h: [8, 18], w: 14, again: 24, cast: (M) => (M.a = M.near((c) => c.doing?.name === 'barrow' && c.doing.i === 1 && c.state === 'walk', 11, true)),
    begin(R) { const c = R.M.a; R.at = c.pos.clone(); R.go(c, { pos: c.pos.clone(), yaw: c.body.yaw, t: 40, clip: 'heave' }); R.y = c.body.yaw; R.say(c, 'It’s the drain. It’s always the drain. It waits for me.'); },
    step(R, dt) { const c = R.M.a; if (!R.has(c)) return (R.over = true); if (R.free) { if ((R.k -= dt) < 0) R.over = true; return; } if (R.t > 26) { R.free = 1; R.k = 1; }
      const side = V(R.at.x + Math.sin(R.y) * 1.0 + Math.cos(R.y) * 0.75, R.at.z + Math.cos(R.y) * 1.0 - Math.sin(R.y) * 0.75); R.offer = { pos: side, r: 2.4, label: 'Lend a hand', act: () => { R.offer = null; R.free = 1; R.k = 3.6; R.join('heaveSelf', 2.2, 'Out she comes! You’re stronger than you look. You look like a coat.', c, 1); } }; },
    end(R) { onward(R, 'pushBarrow', 0.86); },
  },
  picture: {
    ch: [3, 6], h: [9, 17], w: 1.4, when: (G, L) => !L.wet, cast: (M) => { M.a = M.near((c) => ['hollis', 'bastien', 'ulric'].includes(M.life.key(c)), 24); M.g = M.a && M.some((c) => c !== M.a, 20, 3); return M.g; },
    begin(R) { const p = R.open(1.9, R.M.a.pos); if (!p) return (R.over = true); const y = face(p, V(0, 0)) + PI, s = V(Math.cos(y), -Math.sin(y)); R.at = p; R.M.g.forEach((c, i) => { const q = V(p.x + s.x * (i - 1) * 0.74, p.z + s.z * (i - 1) * 0.74); R.go(c, { pos: q, yaw: y, t: 50, over: ['behind', 'folded', 'bareHead'][i % 3], then: () => { R.n = (R.n || 0) + 1; } }); }); const e = V(p.x + Math.sin(y) * 2.7, p.z + Math.cos(y) * 2.7); R.G.world.resolve(e, 0.3); R.go(R.M.a, { pos: e, yaw: face(e, p), t: 50, clip: 'sketch', then: () => { R.on = true; } }); R.spot = V(p.x + s.x * 1.5, p.z + s.z * 1.5); R.y = y; },
    step(R, dt) { const a = R.M.a, g = R.M.g.filter((c) => R.has(c)); if (!R.has(a) || g.length < 2 || R.t > 46) return (R.over = true); if (!R.on || (R.n || 0) < 2) return; R.k = (R.k || 0) + dt; for (const c of g) if (!c.saying) c.eye = { at: a, t: 0.5 };
      if (R.k > 1 && !R.s1) { R.s1 = 1; R.say(a, 'Hold still. Think of something nice.', false, [[g[0], 'How long for?'], [a, 'Till I say.']]); } if (R.k > 13 && !R.s2) { R.s2 = 1; R.say(a, 'There. That’s you. In case anybody asks.'); } if (R.k > 17) R.over = true;
      R.offer = R.k > 2 && R.k < 12 && !R.turned ? { pos: R.spot, r: 2.4, label: 'Stand in the picture', act: () => { R.turned = true; const P = R.G.player; P.body.yaw = R.y; R.join('behind', 4.5, 'And the courier. Good. It wanted a scarf.', a, 0.8); for (const c of g) R.G.bond(c, 0.3, 'moment', true); } } : null; },
  },
  stars: {
    ch: [2, 6], h: [20, 23.5], w: 3, again: 26, when: (G, L) => !L.wet && !G.weather.snowing, cast: (M) => (M.a = M.near((c) => ['rosamund', 'bastien', 'quill', 'corra', 'dmitri'].includes(M.life.key(c)), 26)),
    begin(R) { const p = R.open(1, R.M.a.pos); if (!p) return (R.over = true); R.at = p; R.go(R.M.a, { pos: p, yaw: Math.random() * 6, t: 34, clip: 'spy', then: () => { R.on = true; } }); },
    step(R, dt) { const c = R.M.a; if (!R.has(c) || R.t > 36) return (R.over = true); if (!R.on) return; if (!R.s1 && R.G.player.pos.distanceTo(R.at) < 7) { R.s1 = 1; R.say(c, 'It’s all still up there. I checked.'); } R.offer = !R.turned ? { pos: R.at, r: 2.2, label: 'Have a look', act: () => { R.turned = true; R.join('spySelf', 4.5, 'That bright one’s not a star. It’s Crown Hill. Somebody’s left a light on.', c, 1); } } : null; },
  },
  snowman: {
    day: [84, 99], h: [8, 18], w: 7, when: (G) => G.weather.snow > 0.3, cast: (M) => (M.a = M.near((c) => c.arch === 'youth', 30)),
    begin(R) { const p = R.open(1.2, R.M.a.pos); if (!p) return (R.over = true); R.at = p; const q = V(p.x + 0.75, p.z); R.it = R.thing('snowman', p.x, p.z, Math.atan2(-p.x, -p.z)); R.it.scale.setScalar(0.02); R.go(R.M.a, { pos: q, yaw: face(q, p), t: 60, clip: 'gather', then: () => { R.on = true; } }); R.block(p, 0.4); },
    step(R, dt) { const c = R.M.a; if (!R.has(c) && (R.k || 0) < 9) return (R.over = true); if (!R.on) return; R.k = (R.k || 0) + dt * (R.turned ? 2.4 : 1); const s = Math.min(1, 0.1 + R.k / 16); R.it.scale.set(0.5 + 0.5 * s, s, 0.5 + 0.5 * s); if (!R.s1 && R.k > 2) { R.s1 = 1; R.say(c, 'It’s Anselm. He’s the postmaster. He’s only got one button.'); }
      R.offer = R.k < 14 && !R.turned ? { pos: R.at, r: 2.4, label: 'Give him a button', act: () => { R.turned = true; R.join('gather', 2.4, 'Now he’s got two! He’s practically dressed!', c, 1.2); } } : null; if (R.k > 17 && !R.s2) { R.s2 = 1; if (R.has(c)) { c.body.play('idle', { fade: 0.4 }); c.body.overlay('celebrate', 0.3); } } if (R.k > 20) { R.stay = true; R.over = true; } },
    end(R) { if (R.stay) { R.life.S.snowman = [R.G.day, +R.at.x.toFixed(2), +R.at.z.toFixed(2)]; R.life.keepSnowman(); } },
  },
  letterread: {
    ch: [6, 6], h: [8, 20], w: 6, again: 4, cast: (M) => (M.a = M.near((c) => c.state === 'seated' && c.claim?.group === 'bench', 15, true)),
    begin(R) { const c = R.M.a; R.keep = true; c.fid = null; c.body.overlay('readLetter', 0.5); R.joy = Math.random() < 0.5; },
    step(R, dt) { const c = R.M.a; if (c.state !== 'seated') return (R.over = true); if (R.t < 9) return void c.body.overlay('readLetter', 0.5); if (!R.s1) { R.s1 = 1; R.life.manner.habit(c, R.joy ? 'laugh' : 'cry', 4); R.say(c, R.joy ? 'You daft old thing. …You daft old thing.' : 'It’s only four lines. I’ve read it nine times.'); } R.offer = R.t < 20 && !R.turned ? { pos: c.pos, r: 2.4, label: 'Stay a moment', act: () => { R.turned = true; R.join('holdKey', 2.6, 'It’s all right. It’s good news, really. It’s just late.', c, 1); } } : null; if (R.t > 20) R.over = true; },
  },
  round: { // mugs passed about at the coals
    day: [56, 99], w: 6, again: 9, h: [7, 23], when: (G, L) => L.cold && !L.wet, cast: (M) => { M.g = M.life._of('coals').map((q) => q.occupant).filter((c) => c?.dna && c.state === 'station' && M.free(c, true)); return M.g.length >= 2 && M.g[0].pos.distanceTo(M.G.player.pos) < 16; },
    begin(R) { const g = R.M.g; R.keep = true; R.at = g[0].claim.def.to ? V(...g[0].claim.def.to) : g[0].pos; for (const c of g) { c.doing.t = 24; } R.say(g[0], 'It’s only hot water. But it’s hot water in a cup.'); },
    step(R, dt) { const g = R.M.g.filter((c) => c.state === 'station'); if (g.length < 2 || R.t > 20) return (R.over = true); for (const c of g) if (!c.saying && c.body.anim.base.name !== 'idle') { c.body.play('idle', { fade: 0.4 }); c.body.overlay('drink', 0.5); } R.offer = !R.turned && R.t > 1 ? { pos: R.at, r: 2.6, label: 'Take a cup', act: () => { R.turned = true; const P = R.G.player; P.energy = Math.min(P.cap(R.G.reserveNow()), P.energy + 0.02); R.join('drink', 4.2, 'Hold it with both hands. That’s most of the good of it.', g[0], 0.6); } } : null; },
    end(R) { for (const c of R.M.g) if (c.state === 'station' && c.doing) R.life._play(c, false); },
  },
};

export class Moments {
  constructor(life) { this.life = life; this.G = life.G; this.R = null; this.wait = 25; this.today = 0; }
  newDay() { this.end(); this.today = 0; this.wait = 18 + Math.random() * 25; }
  cancel() { this.end(); this.wait = Math.max(this.wait, 12); }

  /* ------------------------------------------------------------ who is free */

  free(c, working) { const G = this.G; return c.awake && !c.low && !c.stopped && !c.busy && !c.chatWith && !c.inTalk && !c.steady && !G.world.roomAt(c.pos.x, c.pos.z) && !['spot', 'ritual', 'home', 'ward', 'recharge'].includes(c.act?.kind) && !c.doing?.a.lamps && (working ? ['station', 'seated', 'walk', 'idle', 'social'] : ['idle', 'walk', 'social', 'station']).includes(c.state) && (working || c.act?.kind !== 'stand') && !c.doing?.R; }
  near(ok, max, working) { let b = null, bd = max; const P = this.G.player.pos; for (const c of this.G.citizens) if (this.free(c, working) && ok(c)) { const d = c.pos.distanceTo(P); if (d < bd) { bd = d; b = c; } } return b; }
  some(ok, max, n) { const P = this.G.player.pos, l = this.G.citizens.filter((c) => this.free(c) && ok(c) && c.pos.distanceTo(P) < max).sort((a, b) => a.pos.distanceTo(P) - b.pos.distanceTo(P)); return l.length >= n ? l.slice(0, n) : null; }
  pair(max) { const l = this.G.citizens.filter((c) => this.free(c) && c.pos.distanceTo(this.G.player.pos) < max && c.arch !== 'soldier'); for (const a of l) for (const b of l) if (a !== b && this.life.manner.tied(a, b) && !this.life.manner.feud(a, b) && a.pos.distanceTo(b.pos) < 9) return [a, b]; return null; }

  /* ------------------------------------------------------------ running one */

  begin(id) {
    const M = MOMENTS[id], G = this.G, life = this.life, self = this; M.life = life; M.G = G; Object.assign(M, { near: this.near.bind(this), some: this.some.bind(this), pair: this.pair.bind(this), free: this.free.bind(this), seen: this.seen.bind(this) });
    if (!M.cast(M)) return false;
    const R = (this.R = { id, M, G, life, t: 0, over: false, offer: null, things: null, made: [], blocks: [], held: new Set(),
      go(c, stop, how = {}) { R.held.add(c); life.start(c, { name: 'moment', a: { say: 'in the middle of something', trip: [] }, run: stop.run, ...how, stops: [stop] }); if (c.doing) c.doing.R = R; },
      has: (c) => c.doing?.R === R && !['rundown', 'inside'].includes(c.state),
      say(c, text, loud, more = []) { const who = [c, more.find(([q]) => q !== c)?.[0]].filter(Boolean); life.chatter.stop(); if (who.length > 1) life.chatter.say({ lines: [text, ...more.map((m) => m[1])], who, loud }); else life.chatter.say({ lines: [text], who, loud }); },
      thing(name, x, z, yaw) { const m = putSet(name, life.group, x, z, yaw); R.made.push(m); return m; },
      block(p, r) { const o = { x: p.x, z: p.z, r }; G.world.obstacles.push(o); R.blocks.push(o); },
      open: (r, near) => self.open(r, near),
      crowd(s, n) { for (let i = 0, k = 0; i < n + 2 && k < n; i++) { const a = s.yaw + (i - (n + 1) / 2) * 0.55, q = V(s.pos.x + Math.sin(a) * 2.6, s.pos.z + Math.cos(a) * 2.6); if (G.world.obstacles.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < o.r + 0.3)) continue; const c = self.near((z) => !R.held.has(z), 24); if (!c) return; k++; R.go(c, { pos: q, yaw: face(q, s.pos), t: 24 + Math.random() * 14, over: life.manner.listens(c) }); } },
      thank(c, line, pts) { if (line && c && !c.chatWith && c.pos.distanceTo(G.player.pos) < 16) { R.say(c, line); c.eye = { at: G.player, t: 4, w: 0.9 }; } if (c) { G.bond(c, pts, 'moment'); G.remember(c, { kind: 'moment' }); } life.S.joined = (life.S.joined || 0) + 1; G.rumble?.(0.1, 0.25, 140); },
      /** The courier joins in for a moment: clip, seconds, what they say afterwards. */
      join(clip, secs, line, c, pts) { const P = G.player; if (P.state !== 'free') return; const to = R.offer?.pos || R.at || c.pos; R.offer = null; if (flat(P.pos, to) > 0.3 && clip !== 'behind') P.body.yaw = face(P.pos, to); P.state = 'chat'; P.moving = 0; life.ilse.perform(clip, secs, () => { if (P.state === 'chat' && !G.dialog) P.state = 'free'; R.thank(c, line, pts); }); },
    });
    this.life.S.met[id] = G.day; this.today++; M.begin(R); return true;
  }
  /** Can the courier see this spot just now? Things are only put down where she isn't looking. */
  seen(p) { v.set(p.x, 1.2, p.z).project(this.G.camera); return v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.1 && flat(p, this.G.player.pos) < 24; }
  /** An open piece of the plaza, r metres clear all round, not far from the courier (or from somebody). */
  open(r, near) { const W = this.G.world, P = near && Math.hypot(near.x, near.z) < 17 ? near : this.G.player.pos; for (let i = 0; i < 160; i++) { const a = Math.random() * PI * 2, d = (near ? 1.2 : 3.5) + Math.random() * (i / 14), x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d; if (Math.hypot(x, z) > 16.6 - r || Math.hypot(x, z) < 5.6 + r || !W.inWalkable(x, z, r) || W.obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + r) || W.gatherings.some((g) => Math.hypot(g.center.x - x, g.center.z - z) < r + 0.7) || this.life.places.some((s) => s.set && Math.hypot(s.pos.x - x, s.pos.z - z) < r + 0.8)) continue; return V(x, z); } return null; }
  end() {
    const R = this.R; if (!R) return; this.R = null; R.offer = null; R.M.end?.(R); for (const m of R.made) m.parent?.remove(m); const O = this.G.world.obstacles; for (const o of R.blocks) { const i = O.indexOf(o); if (i >= 0) O.splice(i, 1); }
    for (const c of R.held) if (R.has(c) && !c.chatWith) this.life._finish(c);
    if (R.keep) for (const c of [R.M.a, ...(R.M.g || [])]) if (c?.awake && !c.chatWith && ['seated', 'station'].includes(c.state)) { c.fid = null; c.body.overlay(c.doing?.a.over || null, 0.5); }
    this.life.quiet(); this.wait = 45 + Math.random() * 60;
  }
  ok(id) {
    const M = MOMENTS[id], G = this.G, ch = G.campaign.chapter.n, last = this.life.S.met[id];
    if (last !== undefined && G.day >= last && !(M.again && G.day - last >= M.again)) return false; if (M.ch && (ch < M.ch[0] || ch > M.ch[1])) return false; if (M.day && (G.day < M.day[0] || G.day > M.day[1])) return false; if (M.h && !inHours(M.h, G.hour)) return false; return !M.when || !!M.when(G, this.life);
  }
  update(dt, ctx) {
    const G = this.G, R = this.R;
    if (R) { R.t += dt; if (dt > 0) R.M.step(R, dt); if (R.over || R.t > 75 || G.player.pos.distanceTo(R.at || R.M.a?.pos || G.player.pos) > 34 || G.events.isRitualDay(G.day) && G.hour > 11.5 && G.hour < 12.6) this.end(); return; }
    if (dt <= 0 || (this.wait -= dt) > 0) return; this.wait = 6; if (this.today >= 3 || G.day < 2 || !this.life.chatter.open || G.player.state !== 'free' || G.room || G.player.pos.length() > 32 || G.hour < 6.5 || (G.events.isRitualDay(G.day) && G.hour > 10.8 && G.hour < 12.8) || (G.day >= 100 && G.hour > 17.5) || G.action.lamprun.run || G.strands?.on) return;
    const list = Object.keys(MOMENTS).filter((id) => this.ok(id)); let sum = 0; const w = list.map((id) => (sum += MOMENTS[id].w)); for (let n = 0; n < 4 && list.length; n++) { const r = Math.random() * sum, i = w.findIndex((x) => x >= r); if (i >= 0 && this.begin(list[i])) return; }
  }
  interactables(offer, score) { const o = this.R?.offer; if (!o || this.G.action.lamprun.run) return; const s = score(o.pos, o.r || 2); if (s > 0) offer(s + 0.5, { label: o.label, act: o.act }); }
}
