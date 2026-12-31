// THE SCALES (Kit; ESME's floor: scales/weight.js). ?level=scales    A weighing house, cut open to the south like a doll's house, so that from the quay one sees all of it. Every floor one coloured rope and one thought. Grey: bare boxes.
//   0  HALL     it happens to him: he leaves his bell in one pan, crawls through a hole into the other, and in one picture it goes down while he goes up
//  13  RED      the same in the open, now he does it himself
//  25  BLUE     the bell lifts a gong out of his reach; he falls back into the pan, it throws him up, and what hung high comes down to him
//  40  VIOLET   ESME: he pulls a weight over himself and gets heavier
//  55  THE LEDGE  open to the sky. Ounce hangs above it, too high, and now the house opens: flaps down, awnings up
//      THE TURN  (scales/turn.js) before the open front hangs HER rope from the first minute, with three loads and her in it. Now he goes down and unloads: HEAP before RED (he is the hammer), CLAMS before BLUE (the shepherd), PILE before VIOLET (the ball)
//      HOME      her end, and then the two of them down past every room
// WHY A HOUSE: with room to run his bell alone throws him 14 m up, and no scales are needed. Under a ceiling one may run as one likes, and there is a floor everywhere.  In front lies a cloth: whoever falls out is thrown back to where he stood last.
import * as THREE from 'three'; import { rope, W, DIP } from '../../scales/rope.js'; import { parts, SEE } from '../../scales/parts.js'; import weights from '../../scales/weights.js'; import { turn } from '../../scales/turn.js';
export const RED = 0xff6a55, BLUE = 0x46c8ff, Y = [0, 13, 25, 40, 55], FRONT = 3.4, X = 12, N = -20;
export default function (K, G) {
  const Q = parts(K, G), { M, box, span, wall, grate, floor, frame, leg, glass, ramp, pile, cyl, toy, heap, busy, ride, carry, awning, flap } = Q, [, Y1, Y2, Y3, Y4] = Y; Object.assign(G.save.data.settings.learned ??= {}, { move: true, jump: true, throw: true, slam: true });   // whoever is here has 1.0's lessons behind him
  // ---- the cloth out there: a second and a half, no damage, back through the open side to where he last had firm ground all round him
  const NET = -28, home = new THREE.Vector3(0, 0, 9); K.add(new THREE.BoxGeometry(170, .4, 170).translate(0, NET - .2, -14), 'coral_b', { surface: 'stone' }); let look = 0, falls = 0, opened = false;
  K.updaters.push((t, dt) => { if (!dt) return; const P = G.player; if ((look -= dt) < 0 && P.grounded && !P.groundMover && P.pos.y > -2) { look = .2; if ([[1.8, 0], [-1.8, 0], [0, 1.8], [0, -1.8]].every(([x, z]) => { const g = G.physics.groundAt(P.pos.x + x, P.pos.y + 1, P.pos.z + z, 2); return g && !g.mover; })) { if (opened && Math.abs(home.y - P.pos.y) > 5) G.game.setCheckpoint(P.pos.clone(), Math.PI);   /* no bubble that wants to carry him up again: down is the way now */ home.copy(P.pos); } }
    if (!ride.on && P.pos.y < NET + 5 && P.vel.y < 0 && P.state !== 'zip') { falls++; carry([[0, NET - 6, 21], [0, home.y + 7, 21], [home.x, home.y + .4, home.z]], 1.5, 'cloth'); } });

  // ---- 40 VIOLET is ESME's, scales/weights.js; she says where her ways out go through the ceiling
  const up2 = [4.4, -14.2, 4.6, 5.2], own = weights(K, G, { y: Y3, H: Y4 - Y3, shell: false, hole: up2, pile: [2.8, 6.1, 2.5] });

  // ---- the shell: walls, floors with their holes, sills in front
  const r = 2.5, S0 = 6.75, A = [-3.1, -15.4], B = [3.1, -15.4], C1 = [-3.4, -6.4], C2 = [3.4, -6.4], D4 = [-2, -17, 1.6], D3 = [10, -16.5, 1.5], D2 = [6.4, -17.8, 1.5], H1 = [-8.4, 5.9], H2 = [-3, 5.9], rh = 2.2, BX = 5.6, GX = 8.4, GZ = 6.1, W1 = [9, -3.6], W2 = [9, -9.4], PY = 3.6, pair = [[C1[0], C1[1], 2.75], [C2[0], C2[1], 2.75]];
  floor(0, 6, -11.5, 11.5, 2, 14, [[GX, GZ, 2.5]], 'sand'); box(GX, -.25, GZ, 5, 1, 5, 'rock');   /* the quay with the bed of her pan, no deeper than a step */
  span(-2.6, 2.6, -1.2, 0, 14, 46, 'sand'); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) leg(s * 2.3, 17 + i * 5.6, NET, 1.1); for (let i = 0; i < 8; i++) K.pearl(0, .9, 40 - i * 3.4);   // a pier, long enough that from its end one sees the whole house, up to who sits on top
  floor(0, 2, -X, X, N, 2, [[A[0], A[1], r + .1]], 'sand'); box(A[0], -.9, A[1], 2 * r + .2, .8, 2 * r + .2, 'rock');
  floor(Y1, 1, -X, X, N, FRONT, [[B[0], B[1], r + .15], ...pair], 'stone', SEE); floor(Y1, 1, -X, BX, FRONT, 8.6, [[H1[0], H1[1], rh + .15], [H2[0], H2[1], rh + .15]], 'stone', SEE);   /* the balcony before RED ends where her pan has to pass */ floor(Y2, 1, -X, X, N, FRONT, [...pair, [W2[0], W2[1], 2.75], D2], 'stone', SEE); floor(Y3, 1, -X, X, N, FRONT, [up2, [W1[0], W1[1], 2.75], D3], 'stone', SEE); floor(Y4, 1, -X, X, N, FRONT, [...own.holes, D4], 'stone', SEE);
  for (let i = 0; i < 4; i++) { const a = Y[i], b = Y[i + 1]; for (const s of [-1, 1]) wall(s > 0 ? X : -X - .8, s > 0 ? X + .8 : -X, a, b, N, FRONT, [-s, 0]); wall(-X, X, a, b, N - .8, N, [0, 1]); } wall(-X, X, Y4, Y4 + 2.4, N - .8, N, [0, 1]);
  // sills in front, with a gap where a white pan hangs flush, so nobody walks out by mistake
  const sill = (y, z, gaps) => { let x = -X; for (const [a, b] of [...gaps, [X, X]]) { if (a - x > .1) span(x, a, y, y + 1, z - .4, z, 'stone', SEE); x = b; } }; sill(Y1, 8.6, [[BX, X]]); sill(Y1, FRONT, [[-X, BX]]); for (const x of [-X, BX - .4]) span(x, x + .4, Y1, Y1 + 1, FRONT, 8.6, 'stone', SEE); sill(Y2, FRONT, [[-5.3, -.3]]); sill(Y3, FRONT, [[.3, 5.3]]); sill(Y4, FRONT, [[6.1, 10.7]]);

  // ---- 0 THE HALL. A stage: a ramp up on the left, then pan A, then the wall ACROSS with a hole that he only fits through without his bell (as at Pim's), and right of it pan B in a glass case (Pip's hole, Tess's wall across).
  const za = A[1] + r, zb = A[1] - r, T0 = Y1 - 1, L0 = A[0] - r, h = 1.15, w = .75;
  span(L0 + 5 - .1, X, 0, S0 - .9, N, za, 'stone'); span(-.6, .6, S0 - 1, S0, N, za, 'stone'); span(L0, B[0] + r, S0 - 2, S0, N, zb, 'stone'); span(L0, L0 + 5, 0, S0 - 2, zb - .6, zb, 'rock'); span(B[0] + r, X, S0 - .9, T0, N, za, 'rock');
  span(-.4, .4, S0, T0, A[1] + w, za, 'rock', SEE); span(-.4, .4, S0, T0, N, A[1] - w, 'rock', SEE); span(-.4, .4, S0 + h, T0, A[1] - w, A[1] + w, 'rock', SEE); span(L0, -.4, S0, T0, zb - .6, zb, 'rock'); span(.4, B[0] + r, S0, T0, zb - .6, zb, 'rock'); glass(.45, B[0] + r + .1, S0 - .3, T0, za, za + .2);
  const rim = (x, y, z, a) => { const o = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, 2 * w + .5), new THREE.MeshBasicMaterial({ color: RED })); o.position.set(x, y, z); if (a) o.rotation.y = a; K.root.add(o); }; for (const x of [-.45, .45]) rim(x, S0 + h + .12, A[1]); ramp(-X + 1.9, 3.6, za + 12, 0, za, S0);
  // under the left landing somebody has lived: the weigher's room. Nobody points to it; the way in is a hole like the other, beside the bed of pan A
  { const x0 = -X, x1 = L0, c = 3.1; span(x0, x1, c, S0, N, za, 'stone'); span(x0, x1, 0, c, za - .7, za, 'stone'); span(x1 - .7, x1, 0, c, A[1] + w, za - .7, 'stone'); span(x1 - .7, x1, 0, c, N, A[1] - w, 'stone'); span(x1 - .7, x1, h, c, A[1] - w, A[1] + w, 'stone');
    span(-11.6, -9.8, 0, .5, -19.6, -16.6, 'wood'); span(-9.2, -6.6, .9, 1.05, -19.8, -19.1, 'wood'); pile(Array.from({ length: 7 }, (_, i) => [cyl(.06 + i * .022, .07 + i * .026, .12 + i * .05), i % 2 ? 'dark' : 'yellow', -9 + i * .37, 1.05 + (.12 + i * .05) / 2, -19.45]), K.root, false); }
  const r1 = rope(K, G, { color: RED, top: Y1 + 6.6, k: 5, pull: 1.7, items: [{ kind: 'pan', square: true, r, at: A, home: S0, lo: S0 - (Y1 - S0), hi: S0 }, { kind: 'pan', square: true, r, at: B, home: S0, lo: S0 - DIP, hi: Y1, lid: Y1 }] });
  for (let i = 0; i < 5; i++) K.pearl(-10.1, .9 + i * 1.45, 0 - i * 2.6); for (let i = 0; i < 4; i++) K.pearl(-8.6 + i * 1.7, S0 + .9, A[1]); for (let i = 0; i < 3; i++) K.pearl(-.8 + i * .8, S0 + .5, A[1]); for (let i = 0; i < 5; i++) K.pearl(B[0], S0 + 1 + i * 1.3, B[1]);

  // ---- 13 RED. Two pans in the open, and either may be the heavy one. The lens looks south here, over both of them to the light, and between them hangs the toy
  const r1b = rope(K, G, { color: RED, top: Y2 + 6.6, k: 5, pull: 4, items: [C1, C2].map(at => ({ kind: 'pan', at, home: Y1, lo: Y1 - (Y2 - Y1), hi: Y2, lid: Y2 })) }); for (const [x] of [C1, C2]) for (let i = 0; i < 6; i++) K.pearl(x, Y1 + 2.6 + i * 1.5, C1[1]);
  toy({ at: [0, -1.6], y: Y1 + 3.2, color: RED, hung: Y2 - .8 });

  // ---- 25 BLUE. A ramp along the west wall, a loft, from its edge the pan goes down to the floor; wherever he stands then, he sees his bell. The gong throws him through the boards, right into ESME's skittles
  const L = 7, C = [-2.3, -16.6], D = [4, -16.2]; span(-X, C[0] - r, Y2, Y2 + L, N, -14, 'stone'); ramp(-10.3, 3.4, -1, Y2, -14, Y2 + L);
  const gUp = Y2 + L + 1.7, r2 = rope(K, G, { color: BLUE, top: Y3 - 2.4, k: 7, pull: 12, items: [{ kind: 'pan', at: C, home: Y2 + L, lo: Y2 + .3, hi: Y2 + L }, { kind: 'gong', id: 'sc_gong', gr: 1.35, launch: [0, 29, 1.5], yoke: 3, at: D, home: Y2 + 2, lo: Y2 + 2, hi: gUp, w: 1.5 }] }); frame(Y3 - 1.7, [-X, C[1] - .4], [X, D[1] + .4]);
  // it forgives: after his DONG the gong comes down only so far and waits there until he has it, or has given up and stands on the floor again. While it hangs low it is only a gong and throws him hardly at all: the way up is to lift it (Tess)
  let waits = 0; const gong = r2.items[1], strong = gong.def.launch, weak = [0, 11, 5]; K.ears.push(['rope:kick', e => { if (Math.hypot(e.pos.x - C[0], e.pos.z - C[1]) < 1 && Math.abs(e.pos.y - r2.items[0].y) < 2) waits = .01; }], ['gong', e => { if (e.id === 'sc_gong') waits = 0; }]);
  K.updaters.push((t, dt) => { if (!dt) return; if (waits) { waits = G.player.grounded ? waits + dt : .01; if (waits > .8) { waits = 0; miss.blue++; } } gong.lo = waits && gong.y > gUp - 3.3 ? gUp - 3.2 : Y2 + 2; gong.def.launch = gong.y > gUp - 5 ? strong : weak; });
  // the other way up, for whoever would rather build than be thrown: two red pans, but crates stand in them until he has failed three times, or for a long while
  floor(Y2 + PY, PY, 6, X, -12.3, -.8, [[W1[0], W1[1], 2.7], [W2[0], W2[1], 2.75]], 'stone'); box(W1[0], Y2 + PY - .5, W1[1], 5.4, PY - .5, 5.4, 'rock'); box(5, Y2 + 1.8, -6.5, 2, 1.8, 4, 'stone');
  const r1c = rope(K, G, { color: RED, top: Y3 + 6.4, k: 5, pull: 4, items: [{ kind: 'pan', at: W2, home: Y2 + PY, lo: Y2 + PY - (Y3 - Y2 - PY), hi: Y2 + PY }, { kind: 'pan', at: W1, home: Y2 + PY, lo: Y2 + PY, hi: Y3, lid: Y3 }] });
  const miss = { blue: 0, violet: 0, tb: 0, tv: 0 }, spare = [busy(r1c), own.ropes[1] ? busy(own.ropes[1]) : null]; K.ears.push(['weight:off', () => miss.violet++]);
  K.updaters.push((t, dt) => { if (!dt || opened) return; const y = G.player.pos.y; if (y > Y2 - .5 && y < Y3 - .5) miss.tb += dt; else if (y > Y3 - .5 && y < Y4 - .5) miss.tv += dt; if (miss.blue >= 3 || miss.tb > 80) spare[0].free(); if (miss.violet >= 3 && y < Y4 - .5 || miss.tv > 100) spare[1]?.free(); });

  // ---- THE TURN. Real from the first minute: whoever empties one early has emptied one early
  const T = turn(K, G, Q, { top: 81, z: GZ, her: { x: GX, y: Y4, up: 18 }, pans: [{ x: H1[0], y: Y1 + 4.4 + 6, up: 6, goods: 'heap', out: [0, 10, 9] }, { x: -2.8, y: Y2 + 6, up: 6, goods: 'clams' }, { x: 2.8, y: Y3 + 6, up: 6, goods: 'pile', out: [0, 9, 13] }], scene: { y0: 0, floors: () => [r1, r1b, r1c.moved ? r1c : r2, own.ropes[1]?.moved ? own.ropes[1] : own.ropes[0]] } });
  frame(81.8, [-11.5, GZ], [11.5, GZ]); for (const s of [-1, 1]) { leg(s * 11.7, 3, Y4 - 1, 82); K.beam([s * 11.7, 81.8, 3], [s * 11.5, 81.8, GZ], .4, .4, { mat: 'wood_dark', collide: false }); }
  // ESME's ball does the same to the pile, for whoever would rather pull: she says 'turn:blow' (weights.js, at.pile)
  // the hammer: two red pans on the balcony before RED, crates in them until the house opens. His own comes up under the white one and knocks out what lies in it
  const rH = rope(K, G, { color: RED, top: Y1 + 8.4, k: 5, pull: 4, items: [{ kind: 'pan', square: true, r: rh, yoke: 3.6, at: H1, home: Y1, lo: Y1 - 2.45, hi: Y1 + 2.45 }, { kind: 'pan', square: true, r: rh, yoke: 3.6, at: H2, home: Y1, lo: Y1 - 2.45, hi: Y1 + 2.45 }] }), hammer = busy(rH);
  K.updaters.push((t, dt) => { const q = rH.items[0]; if (dt && q.him && G.move?.off && q.y > Y1 + 2.2) T.empty(0); });
  // the house opens as soon as he stands on the ledge: flaps down a storey at a time, awnings that throw him up again
  const flaps = [flap(Y4, D4), flap(Y3, D3), flap(Y2, D2)], cloths = [awning({ at: [2.6, Y1 + .9, 6.4], to: [4, Y2 + .5, 0] }), awning({ at: [3.4, Y2 + .5, 5], to: [-3.4, Y3 + .5, 0] }), awning({ at: [-3.6, Y3 + .5, 5], to: [2.5, Y4 + .5, 0] })];
  function open() { if (opened) return; opened = true; for (const q of [...flaps, ...cloths]) q.open(); hammer.free(); red.yaw = Math.PI; G.events.emit('scales:open', {}); }
  K.updaters.push((t, dt) => { if (dt && !opened && G.player.grounded && G.player.pos.y > Y4 - .5) open(); });

  // ---- a post on every floor: who goes away and comes back stands there again
  for (const [x, y, z] of [[-8.5, Y1, -16.5], [1.5, Y2, -19], [-2.5, Y3, -16.5], [9.5, Y4, -16.5]]) K.entity({ type: 'checkpoint', pos: [x, y, z], face: y === Y1 ? 0 : Math.PI });

  // ---- what his call does where he cannot have the bell with him: it answers, and stays (or goes) where it is needed. See moves/bell.js, snug
  const mouth = [0, 0, 0], boxOf = (x0, x1, y0, y1, z0, z1, at) => ({ x0, x1, y0, y1, z0, z1, at }), inCase = boxOf(-.5, B[0] + r + .2, S0 - 1, Y1 - .6, N, za + .1, mouth), room = boxOf(-X, L0 + .2, -1, 3.2, N, za, [L0 + 1.4, 0, A[1]]), snug = [inCase, room], inside = (z, p) => p.x > z.x0 && p.x < z.x1 && p.y > z.y0 && p.y < z.y1 && p.z > z.z0 && p.z < z.z1; let alone = 0;
  K.updaters.push((t, dt) => { if (!dt) return; mouth[0] = A[0] + 1.4; mouth[1] = r1.items[0].y; mouth[2] = A[1]; const B0 = G.move, I = G.input, z = B0?.off && snug.find(z => inside(z, G.player.pos)); if (!z) { alone = 0; return; }
    if (I.throw.buffer > 0) { I.throw.buffer = 0; I.slam.buffer = .12; }   /* in there throwing does the same as every other button (Ada) */
    if (z === inCase && B0.mode === 'put' && B0.mover !== r1.items[0].mover) { if ((alone += dt) > 2) { alone = 0; I.slam.buffer = .12; } } else alone = 0; });   /* left it too early: after two seconds it comes to pan A by itself */

  // ---- the lens
  const mid = new THREE.Vector3(0, S0 + .6, A[1]), him = new THREE.Vector3(), eye = new THREE.Vector3(), whole = new THREE.Vector3(0, 38, 0), herself = new THREE.Vector3(); let hold = null, show = 0; const keep = (id, o) => { if (hold !== id) { hold = id; o ? G.cam.focus?.(o) : G.cam.release?.(); } };
  const zone = o => { K.zone(o); return o; }; zone({ min: K.V(-8.4, S0 - 1.5, N), max: K.V(6, Y1 - .4, za + .6), yaw: Math.PI, dist: 13, pitch: .2 }); const red = zone({ min: K.V(-X, Y1 - .4, N), max: K.V(X, Y2 - .5, 9), yaw: 0, dist: 12.5, pitch: .2 }); zone({ min: K.V(-X, Y2 - .4, N), max: K.V(X, Y3 - .5, 9), yaw: Math.PI, dist: 13, pitch: .2 }); zone({ min: K.V(-X, Y4 - .4, N), max: K.V(X, Y4 + 12, 9), yaw: Math.PI, dist: 14, pitch: .34 });   // on the ledge one looks at the house, the flap in the floor before one's feet
  // the blow in two breaths: first near enough to see the goods fly (the lens is there half a second before), then out and up, until the pan that leaps and she who comes down stand in ONE picture. The eye moves, the lens keeps its 34 m
  let far = 0, pan = 0, shown = 0; const near = i => { pan = i; far = 0; show = Math.max(show, 4); const q = T.pan(i); eye.set(q.at[0] * .45, q.y + 1, GZ - 13); }, glide = dt => { const q = T.pan(pan), a = q.lo - 5, b = Math.max(T.O.y + 6, Y4 + 8), k = far > .45 ? Math.min(1, dt * 3.2) : 0; eye.x += (0 - eye.x) * k; eye.y += ((a + b) / 2 - eye.y) * k; eye.z += (4 + Math.max(36, (b - a) / 1.12 + 4) - 34 - eye.z) * k; };
  K.ears.push(['turn:out', e => { if (show <= 0 || pan !== e.i) near(e.i); show = 4.4; far = .01; }], ['turn:go', e => { pan = e.i; if (show <= 0) near(e.i); show = Math.max(show, 3); far = Math.max(far, .5); }], ['scales:open', () => { shown = 4.6; }]);
  K.updaters.push((t, dt) => { if (!dt) return; const P = G.player, b = r1.items[1], h = rH.items[0]; him.copy(P.pos); him.y += 1; show -= dt; shown -= dt;
    if (show <= 0 && !T.gone(0) && h.him && G.move?.off && h.y > Y1 + .25) near(0); if (show <= 0 && !T.gone(2) && G.move?.flying && G.move.mover === T.pan(2).mover) { near(2); show = 1.4; }
    if (t < 4.2 && P.pos.z > 20 && P.pos.y > -2) keep('whole', { pos: whole, dist: 74, height: -6, time: 0, yaw: Math.PI }); else if (b.him && b.y > S0 + .15 && b.y < Y1 - 1.6 && r1.items[0].bell) keep('hole', { pos: mid, dist: 15, height: 2.6, time: 0, yaw: Math.PI });
    else if (show > 0) { if (far) far += dt; glide(dt); keep('both', { pos: eye, dist: 34, height: 3, time: 0, yaw: Math.PI }); } else if (shown > 0) keep('open', { pos: whole, dist: 62, height: 4, time: 0, yaw: Math.PI }); else if (T.riding) keep('home', { pos: him, dist: 15, height: 2.4, time: 0, yaw: Math.PI });
    else if (T.who === 'shut' && T.t > 1.2 && T.t < 2.7) keep('rope', { pos: whole, dist: 58, height: 4, time: 0, yaw: Math.PI }); else if (['up', 'shut', 'peek'].includes(T.who)) { herself.copy(T.pos); herself.y += .9; keep('her', { pos: herself, dist: 6.5, height: 1.1, time: 0, yaw: Math.PI * .72 }); } else keep(null); });   // to her side, so that nothing stands before her when she says it; and once down the whole rope that really holds her

  // ---- the one line of words, only for who stands before the hole and does not know: until this rope has moved once, and again every twenty seconds
  let lost = 0; const knows = !!G.town?.met?.('hole'); K.updaters.push((t, dt) => { if (!dt || r1.moved || G.game.state !== 'playing') return; const p = G.player.pos; if (!G.move?.off && p.x > L0 && p.x < -.3 && p.z < za && Math.abs(p.y - S0) < 1.5) { lost += dt; if (lost > (knows ? 9 : 2.5)) { lost = (knows ? 9 : 2.5) - 18; G.ui.prompt('slam', 'Hold: leave your bell'); } } });
  G.weights = own; G.turn = T; G.scales = { ropes: [r1, r1b, r2, ...own.ropes, r1c, rH, T.rope], r1, r1b, r1c, r2, rH, own, T, Y, cloths: [[2.6, 6.4], [3.4, 5], [-3.6, 5]], open, spare, miss, holes: { D4, D3, D2 }, H1, H2, get opened() { return opened; }, get home() { return home; }, get falls() { return falls; } };
  return { name: 'THE SCALES', spawn: { pos: [0, .1, 43], yaw: Math.PI }, killY: -60, mood: 'mesas', cell: 40, bounds: 400, ceilingY: 110, move: 'town', snug };
}
