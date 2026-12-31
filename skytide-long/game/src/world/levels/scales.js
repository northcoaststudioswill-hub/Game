// THE SCALES (Kit; ESME's floor: scales/weight.js). ?level=scales    A weighing house, cut open to the south like a doll's house, so that from the quay one sees all of it. Every floor one coloured rope and one thought. Grey: bare boxes.
//   0  HALL     it happens to him: he leaves his bell in one pan, crawls through a hole into the other, and in one picture it goes down while he goes up
//  13  RED      the same in the open, now he does it himself
//  25  BLUE     the bell lifts a gong out of his reach; he falls back into the pan, it throws him up, and what hung high comes down to him
//  40  VIOLET   ESME: he pulls a weight over himself and gets heavier
//  55  GOLD     others weigh as well, and his bell calls them
//      THE GREAT ROPE along the open front, from the gold floor down to the quay: what he loads above moves what hangs below, and somebody rides home with him past all rooms
// WHY A HOUSE: with room to run his bell alone throws him 14 m up, and no scales are needed. Under a ceiling one may run as one likes, and there is a floor everywhere.  In front lies a cloth: whoever falls out is thrown back to where he stood last.
import * as THREE from 'three'; import { rope, W, DIP } from '../../scales/rope.js'; import { parts, SEE } from '../../scales/parts.js'; import weights from '../../scales/weights.js'; import { great } from '../../scales/great.js';
export const RED = 0xff6a55, BLUE = 0x46c8ff, VIOLET = 0xb07bff, GOLD = 0xffc23d, Y = [0, 13, 25, 40, 55], TOP = 68, X = 12, N = -20;
export default function (K, G) {
  const Q = parts(K, G), { M, box, span, wall, grate, floor, frame, leg, glass, ramp, pile, cyl, toy } = Q, [, Y1, Y2, Y3, Y4] = Y; Object.assign(G.save.data.settings.learned ??= {}, { move: true, jump: true, throw: true, slam: true });   // whoever is here has 1.0's lessons behind him
  // ---- the cloth out there: a second and a half, no damage, back through the open side to where he last had firm ground all round him
  const NET = -28, home = new THREE.Vector3(0, 0, 7); box(0, NET, -14, 170, .4, 170, 'coral_b'); let back = null, falls = 0, look = 0;
  K.updaters.push((t, dt) => { if (!dt) return; const P = G.player; if ((look -= dt) < 0 && P.grounded && !P.groundMover && P.pos.y > -2) { look = .2; if ([[2, 0], [-2, 0], [0, 2], [0, -2]].every(([x, z]) => { const g = G.physics.groundAt(P.pos.x + x, P.pos.y + 1, P.pos.z + z, 2); return g && !g.mover; })) home.copy(P.pos); }
    if (!back && P.pos.y < NET + 5 && P.vel.y < 0 && P.state !== 'zip') { falls++; back = { t: 0, c: new THREE.CubicBezierCurve3(P.pos.clone(), new THREE.Vector3(0, NET - 6, 19), new THREE.Vector3(0, home.y + 7, 19), home.clone().setY(home.y + .4)), v: new THREE.Vector3() }; G.events.emit('player:bounce', { pos: P.pos.clone() }); }
    if (back) { if (P.state === 'zip') { back = null; return; } back.t = Math.min(1.5, back.t + dt); const k = back.t / 1.5, e = k * (1.35 - .35 * k); back.c.getPoint(e, back.v); P.vel.copy(back.v).sub(P.pos).divideScalar(dt).clampLength(0, 60); P.pos.copy(back.v); if (k >= 1 || k > .8 && P.grounded) { back = null; P.vel.set(0, -2, 0); } } });

  // ---- 40 VIOLET is ESME's, scales/weights.js; she says where her ways out go through the ceiling
  const up2 = [4.4, -14.2, 4.6, 5.2], own = weights(K, G, { y: Y3, H: Y4 - Y3, shell: false, hole: up2 });

  // ---- the shell: walls, floors with their holes, sills in front
  const r = 2.5, S0 = 6.75, A = [-3.1, -15.4], B = [3.1, -15.4], C1 = [-3.4, -6.4], C2 = [3.4, -6.4], F = [4, -13], GX = 5, GZ = 10.2, W1 = [9, -3.6], W2 = [9, -9.4], PY = 3.6, pair = [[C1[0], C1[1], 2.75], [C2[0], C2[1], 2.75]];
  floor(0, 6, -9.5, 9.5, 2, 14, [[-GX, GZ, 2.7], [GX, GZ, 2.7]], 'sand'); for (const x of [-GX, GX]) box(x, -.25, GZ, 5.4, 1, 5.4, 'rock');   /* no deeper than a step: nobody gets stuck in the empty bed */   // the quay with the two beds of the great rope
  span(-2.6, 2.6, -1.2, 0, 14, 46, 'sand'); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) leg(s * 2.3, 17 + i * 5.6, NET, 1.1); for (let i = 0; i < 8; i++) K.pearl(0, .9, 40 - i * 3.4);   // a pier, long enough that from its end one sees the whole house, up to who sits on top
  floor(0, 2, -X, X, N, 2, [[A[0], A[1], r + .1]], 'sand'); box(A[0], -.9, A[1], 2 * r + .2, .8, 2 * r + .2, 'rock');
  floor(Y1, 1, -X, X, N, 2, [[B[0], B[1], r + .15], ...pair], 'stone', SEE); floor(Y2, 1, -X, X, N, 2, [...pair, [W2[0], W2[1], 2.75]], 'stone', SEE); floor(Y3, 1, -X, X, N, 2, [up2, [W1[0], W1[1], 2.75]], 'stone', SEE); floor(Y4, 1, -X, X, N, 7.4, [...own.holes, [F[0], F[1], 2.8]], 'stone', SEE); box(0, TOP, -9, 2 * X, 1, 22, 'stone', SEE);
  for (let i = 0; i < 5; i++) { const a = Y[i], b = Y[i + 1] ?? TOP; for (const s of [-1, 1]) wall(s > 0 ? X : -X - .8, s > 0 ? X + .8 : -X, a, b, N, 2, [-s, 0]); wall(-X, X, a, b, N - .8, N, [0, 1]); if (i && i < 4) box(0, a + 1, 1.8, 2 * X, 1, .4, 'stone'); }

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
  // it forgives: after his DONG the gong comes down only so far and waits there until he has it, or has given up and stands on the floor again
  let waits = 0; const gong = r2.items[1]; K.ears.push(['rope:kick', e => { if (Math.hypot(e.pos.x - C[0], e.pos.z - C[1]) < 1 && Math.abs(e.pos.y - r2.items[0].y) < 2) waits = .01; }], ['gong', e => { if (e.id === 'sc_gong') waits = 0; }]);
  K.updaters.push((t, dt) => { if (!dt) return; if (waits) { waits = G.player.grounded ? waits + dt : .01; if (waits > .8) waits = 0; } gong.lo = waits && gong.y > gUp - 3.3 ? gUp - 3.2 : Y2 + 2; });

  // the other way up, for whoever would rather build than be thrown: two red pans once more, on a step by the east wall. He knows them
  floor(Y2 + PY, PY, 6, X, -12.3, -.8, [[W1[0], W1[1], 2.7], [W2[0], W2[1], 2.75]], 'stone'); box(W1[0], Y2 + PY - .5, W1[1], 5.4, PY - .5, 5.4, 'rock'); box(5, Y2 + 1.8, -6.5, 2, 1.8, 4, 'stone');
  const r1c = rope(K, G, { color: RED, top: Y3 + 6.4, k: 5, pull: 4, items: [{ kind: 'pan', at: W2, home: Y2 + PY, lo: Y2 + PY - (Y3 - Y2 - PY), hi: Y2 + PY }, { kind: 'pan', at: W1, home: Y2 + PY, lo: Y2 + PY, hi: Y3, lid: Y3 }] });

  // ---- 55 GOLD. A pan flush in the ground, three who like the hum, a door heavier than he and his bell. They come, sit down beside it and listen; they do nothing to anybody
  const E = [5, 1.4]; for (const [a, b] of [[-X, E[0] - 2.5], [E[0] + 2.5, X]]) span(a, b, Y4, TOP - 1, E[1] - .6, E[1] + .6, 'rock', SEE); span(E[0] - 2.5, E[0] + 2.5, Y4 + 4.6, TOP - 1, E[1] - .6, E[1] + .6, 'rock', SEE);
  const r3 = rope(K, G, { color: GOLD, top: TOP - 2.6, items: [{ kind: 'pan', at: F, home: Y4, lo: Y4 - 4.4, hi: Y4, r: 2.7, yoke: 4.6 }, { kind: 'door', at: [E[0], E[1] - .8], size: [4.9, 4.5, .3], home: Y4, lo: Y4, hi: Y4 + 4.4, w: 4.5 }] });
  for (const [x, z] of [[-3, -17], [-6, -8], [9.5, -8]]) K.entity({ type: 'snapper', pos: [x, Y4, z], see: 40, leash: 60, respawn: 4, calm: true });
  K.updaters.push((t, dt) => { if (!dt || G.player.pos.y < Y4 - 8) return; let i = 0; for (const e of G.combat?.enemies || []) { const n = i++; if (e.dead || !e.pos) continue; const b = G.move?.lure?.(e.pos); if (!b) continue; const a = n * 2.1 + .6, x = b.x + Math.cos(a) * 1.25, z = b.z + Math.sin(a) * 1.25, dx = x - e.pos.x, dz = z - e.pos.z, d = Math.hypot(dx, dz); if (d < 5 && d > .08) { const s = Math.min(1, 3.4 * dt / d) * (Math.sin(t * 9 + n) > -.3 ? 1 : .25); e.pos.x += dx * s; e.pos.z += dz * s; } } });   // the last steps they go themselves, each to its own place beside the bell
  let through = false; K.updaters.push(() => { const P = G.player.pos; if (!through && P.y > Y4 - 1 && P.z > E[1] + 1) { through = true; r3.items[1].w = -9; } });   // he has been through: the door stays up, and whoever likes the hum can come after him

  // ---- a post on every floor: who goes away and comes back stands there again
  for (const [x, y, z] of [[-8.5, Y1, -16.5], [9, Y2, -16.5], [-2.5, Y3, -16.5], [9.5, Y4, -16.5]]) K.entity({ type: 'checkpoint', pos: [x, y, z], face: y === Y1 ? 0 : Math.PI });

  // ---- THE GREAT ROPE
  const big = great(K, G, Q, { x: GX, z: GZ, y0: 0, y1: Y4, top: TOP + 1.5, floors: () => [r1, r1b, r1c.moved ? r1c : r2, ...own.ropes, r3] });

  // ---- what his call does where he cannot have the bell with him: it answers, and stays (or goes) where it is needed. See moves/bell.js, snug
  const mouth = [0, 0, 0], boxOf = (x0, x1, y0, y1, z0, z1, at) => ({ x0, x1, y0, y1, z0, z1, at }), inCase = boxOf(-.5, B[0] + r + .2, S0 - 1, Y1 - .6, N, za + .1, mouth), room = boxOf(-X, L0 + .2, -1, 3.2, N, za, [L0 + 1.4, 0, A[1]]), snug = [inCase, room], inside = (z, p) => p.x > z.x0 && p.x < z.x1 && p.y > z.y0 && p.y < z.y1 && p.z > z.z0 && p.z < z.z1; let alone = 0;
  K.updaters.push((t, dt) => { if (!dt) return; mouth[0] = A[0] + 1.4; mouth[1] = r1.items[0].y; mouth[2] = A[1]; const B0 = G.move, I = G.input, z = B0?.off && snug.find(z => inside(z, G.player.pos)); if (!z) { alone = 0; return; }
    if (I.throw.buffer > 0) { I.throw.buffer = 0; I.slam.buffer = .12; }   /* in there throwing does the same as every other button (Ada) */
    if (z === inCase && B0.mode === 'put' && B0.mover !== r1.items[0].mover) { if ((alone += dt) > 2) { alone = 0; I.slam.buffer = .12; } } else alone = 0; });   /* left it too early: after two seconds it comes to pan A by itself */

  // ---- the lens
  const mid = new THREE.Vector3(0, S0 + .6, A[1]), him = new THREE.Vector3(); let hold = null; const keep = (id, o) => { if (hold !== id) { hold = id; o ? G.cam.focus?.(o) : G.cam.release?.(); } };
  K.zone({ min: K.V(-8.4, S0 - 1.5, N), max: K.V(6, Y1 - .4, za + .6), yaw: Math.PI, dist: 13, pitch: .2 }); K.zone({ min: K.V(-X, Y1 - .4, N), max: K.V(X, Y2 - .5, 2), yaw: 0, dist: 12.5, pitch: .2 });
  K.zone({ min: K.V(-X, Y4 - 1, 2.2), max: K.V(X, Y4 + 9, 14), yaw: Math.PI, dist: 12, pitch: .16 });   // out on the ledge one looks at the house, and into Ounce's face
  const whole = new THREE.Vector3(0, 31, -4);
  K.updaters.push((t, dt) => { if (!dt) return; const P = G.player, b = r1.items[1]; if (t < 4.2 && P.pos.z > 20 && P.pos.y > -2) return keep('whole', { pos: whole, dist: 66, height: -6, time: 0, yaw: Math.PI }); him.copy(P.pos); him.y += 1; if (b.him && b.y > S0 + .15 && b.y < Y1 - 1.6 && r1.items[0].bell) keep('hole', { pos: mid, dist: 15, height: 2.6, time: 0, yaw: Math.PI }); else if (big.riding) keep('great', { pos: him, dist: 15, height: 2.4, time: 0, yaw: Math.PI }); else keep(null); });

  // ---- the one line of words, only for who stands before the hole and does not know: until this rope has moved once, and again every twenty seconds
  let lost = 0; const knows = !!G.town?.met?.('hole'); K.updaters.push((t, dt) => { if (!dt || r1.moved || G.game.state !== 'playing') return; const p = G.player.pos; if (!G.move?.off && p.x > L0 && p.x < -.3 && p.z < za && Math.abs(p.y - S0) < 1.5) { lost += dt; if (lost > (knows ? 9 : 2.5)) { lost = (knows ? 9 : 2.5) - 18; G.ui.prompt('slam', 'Hold: leave your bell'); } } });
  G.weights = own; G.scales = { ropes: [r1, r1b, r2, ...own.ropes, r3, big.rope, r1c], r1, r1b, r1c, r2, own, r3, big, Y, F, E, get home() { return home; }, get falls() { return falls; } };
  return { name: 'THE SCALES', spawn: { pos: [0, .1, 43], yaw: Math.PI }, killY: -60, mood: 'mesas', cell: 40, bounds: 400, move: 'town', snug };
}
