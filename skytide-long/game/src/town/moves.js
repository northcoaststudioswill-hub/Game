// WHAT THEY ARE AT WHEN NOBODY LOOKS (Gil). NOOR: 'If nobody ever turns his back on him, it is not a town, it is a counter.'
// BO's people.js calls move(p, dt, t) for each of the seven, after his small life at rest and before the matrices are taken over. Only joints are turned here, nothing is built.
// THE RULE: nobody ENDS his work when Tolly comes, he INTERRUPTS it, a little late, and afterwards goes on where he was.
//   b    1 = busy, 0 = with him. It falls late (each has his own patience) and comes back later still.   T = the clock of his work; it only runs while he is busy
import * as THREE from 'three';
import chase from './pim.js';
const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = k => { k = clamp(k); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), wrap = x => Math.atan2(Math.sin(x), Math.cos(x));
// key(u, [t, v], [t, v] ...): from one value to the next, soft at both ends
const key = (u, ...K) => { if (u <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (u < K[i][0]) return lerp(K[i - 1][1], K[i][1], ss((u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K.at(-1)[1]; };
// in(u, a, b, s): 1 between a and b, s seconds of rise and fall
const span = (u, a, b, s = .3) => ss((u - a) / s) * (1 - ss((u - b) / s));
// late = seconds until he lets himself be disturbed, back = seconds until he goes on when Tolly has left
const PATIENCE = { hermit: { late: .1, back: 2.4 }, bru: { late: .5, back: .9 }, pim: { late: .1, back: .6 }, odd: { late: .6, back: 1.6 }, marl: { late: .45, back: 1.8 }, quill: { late: .35, back: .8 }, nod: { late: .8, back: 2 } };

// BRU's board under the awning and the little table with the two buns (JORIS, town/dress.js)
const BOARD = [29.3, -6.9], TABLE = [30.4, -5.3];
export default function moves(people, G, plan, words) {
  const pim = chase(people, G, plan, words); people.pim = pim;
  const S = new Map(), v = new THREE.Vector3(), w = new THREE.Vector3(), get = id => people.get(id);
  // how far can he walk from his place in this direction, on level ground and with nothing in the way? Asked once, when the place stands
  function free(p, yaw, want) { const y = p.pos.y; let d = 0; for (let k = .4; k <= want + .01; k += .4) { const x = p.pos.x + Math.sin(yaw) * k, z = p.pos.z + Math.cos(yaw) * k, g = G.physics.groundAt(x, y + 1, z, 2.5); if (!g || Math.abs(g.point.y - y) > .12) break; v.set(p.pos.x, y + .7, p.pos.z); w.set(Math.sin(yaw), 0, Math.cos(yaw)); if (G.physics.raycast(v, w, k + p.r)) break; d = k; } return Math.max(0, d - .3); }
  // the longest free way sideways of him: { yaw, a, b } he goes between -a and +b
  function lane(p, want) { let best = { yaw: 0, a: 0, b: 0 }; for (let i = 0; i < 6; i++) { const yaw = i * PI / 6, b = free(p, yaw, want), a = free(p, yaw + PI, want); if (a + b > best.a + best.b) best = { yaw, a, b }; } return best; }
  const begin = p => { const s = { b: 1, T: p.id === 'bru' || p.id === 'hermit' ? 0 : p.seed * 2.3, wait: 0, home0: p.home, x: p.pos.x, y: p.pos.y, z: p.pos.z, n: 0, at: 0, step: 0, ex: p.extra?.position.clone(), hand: null, hz: 0, hx: 0, sy: 1 }; if (p.id === 'odd') s.hand = p.extra.position.clone().sub(p.arm.position); return s; };
  // he walks to (x, z), slows down before it, follows the ground. Legs are painted on, so the walk lies in the body: up on every step, over to the other side. true = there
  function go(p, s, x, z, speed, dt, rate, bob, sway) {
    const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz), far = d > .04; s.sp = damp(s.sp || 0, far ? speed * clamp(d / .5, .2, 1) * s.b : 0, 8, dt); const m = Math.min(d, s.sp * dt); if (d > 1e-4) { p.pos.x += dx / d * m; p.pos.z += dz / d * m; }
    s.go = damp(s.go || 0, far ? clamp(s.sp / speed * 1.4) : 0, 10, dt); s.step += dt * rate * s.sp / speed; if (m > 1e-4) { const g = G.physics.groundAt(p.pos.x, p.pos.y + .6, p.pos.z, 1.6); if (g) p.pos.y = damp(p.pos.y, g.point.y, 14, dt); }
    p.pose.position.y += Math.abs(Math.sin(s.step * PI)) * bob * s.go; p.pose.rotation.z += Math.sin(s.step * PI) * sway * s.go; if (far && d > .15) s.to = Math.atan2(dx, dz); return !far;
  }
  // he turns with a run-up and never faster than a body can: max in radians a second
  const turn = (p, yaw, k, dt, max = 4.2) => { const s = S.get(p.id), d = wrap(yaw - p.yaw), want = clamp(d * k, -max, max); s.w = damp(s.w || 0, want, max > 5 ? 22 : 12, dt); p.yaw += s.w * dt; };

  const DO = {
    // ODD: winds up a clock that does not go. Winds, listens, looks up at the big one, and sinks a little. He knows how to mend it
    odd(p, s, dt) {
      const u = s.T % 13.5, b = s.b, wind = span(u, .3, 3.7, .5), ear = span(u, 4.0, 5.8, .35), tap = span(u, 6.0, 7.0, .25), up = span(u, 7.4, 10.4, .55), sad = span(u, 10.4, 12.8, .9), hold = Math.max(wind, ear, tap);
      p.arm.rotation.x += b * (-.62 * wind - 1.02 * ear - .60 * tap); p.arm.rotation.z += b * (wind * Math.sin(s.T * 11) * .09 + ear * .16 - hold * .30); p.arm.rotation.y += b * wind * Math.cos(s.T * 11) * .07;
      // the watch hangs from his hand: where the hand goes, it goes, and while he winds it hangs still
      v.copy(s.hand).applyEuler(p.arm.rotation).add(p.arm.position); p.extra.position.copy(v); p.extra.rotation.z *= 1 - .85 * b * hold; p.extra.rotation.y = b * wind * Math.sin(s.T * 11) * .5; p.extra.scale.y = 1 - .34 * b * hold;
      const down = Math.max(wind, tap * .9, sad * .8), knock = tap * Math.max(0, Math.sin((u - 6) * PI * 5)) * .12;
      p.head.rotation.x = lerp(p.head.rotation.x, down * .52 + ear * .10 - up * .50 + knock, b); p.head.rotation.y = lerp(p.head.rotation.y, hold * .34, b * Math.max(hold, up, sad)); p.head.rotation.z += b * (-.46 * ear);
      p.pose.rotation.x += b * (.05 * wind + .10 * sad - .05 * up); p.pose.scale.y *= 1 - .055 * b * sad + .02 * b * up; p.pose.rotation.z += b * -.05 * ear;
    },
    // BRU: in with the shovel, a push, out, over to the board under the awning, tips it off, back. Every third time she carries nothing: she stands at the little table with the two buns and looks down the street
    bru(p, s, dt) {
      const L = 13.2, n = Math.floor(s.T / L), u = s.T % L, b = s.b, look = n % 3 === 2, near = Math.hypot(BOARD[0] - s.x, BOARD[1] - s.z) < 12; s.home0 = PI; p.home = PI;
      const deep = look ? 0 : span(u, .15, 1.9, .5), push = look ? 0 : span(u, .7, 1.8, .2) * Math.sin((u - .7) * PI * 3.6), tip = look ? 0 : span(u, 6.5, 7.5, .3), carry = look ? 0 : span(u, 2.4, 6.4, .4), watch = look ? span(u, 3.6, 8.6, .8) : 0, sigh = look ? span(u, 6.4, 8.4, .7) : 0;
      const out = u > 2.7 && u < (look ? 8.8 : 7.9), [x, z] = !near || !out ? [s.x, s.z] : look ? TABLE : BOARD, there = go(p, s, x, z, 1.75, dt, 2.1, .045, .06); if (there && out) s.to = look ? (s.street ??= Math.atan2(4 - p.pos.x, 62 - p.pos.z)) : PI;
      const low = look ? 0 : span(u, 4.2, 9.0, .9); p.arm.rotation.x += b * (1.16 * deep + .30 * carry * (1 - low) + low + .12 * tip);   /* under the awning she carries it level */ p.arm.rotation.z += b * tip * Math.sin((u - 6.5) * 22) * .04; p.arm.rotation.y += b * tip * -.25;
      // the loaf: dough goes in, bread comes out, slides off the plate, and there is new dough. It lies ON the shovel: upright in front of the plate, level on top of it
      if (p.extra) { const gone = look ? 0 : ss((u - 7.0) / .34), fresh = ss((u - 11.4) / .5), done = look ? 0 : ss((u - 1.2) / .5); s.side = damp(s.side ?? 1, p.arm.rotation.x > .45 ? -1 : 1, 18, dt); const big = gone < 1 ? lerp(.62, 1, done) * (1 - ss((gone - .75) * 4)) : .62 * fresh; s.big = damp(s.big ?? 1, lerp(1, big, b), 30, dt); p.extra.scale.setScalar(Math.max(.001, s.big)); p.extra.position.set(s.ex.x, s.ex.y + b * .42 * (gone < 1 ? gone : 0), s.ex.z + s.side * .10); }
      p.pose.rotation.x += b * (.26 * deep + .12 * tip + .03 * watch); p.pose.position.z = b * (.10 * deep + push * .10); p.pose.scale.y *= 1 - b * (.05 * deep + .04 * sigh);
      p.head.rotation.x = lerp(p.head.rotation.x, .34 * deep + .28 * tip + .05 * watch + .22 * sigh, b * Math.max(deep, tip, watch)); p.head.rotation.y = lerp(p.head.rotation.y, 0, b * Math.max(deep, tip, watch, s.go));
    },
    // THE HERMIT: eyes up, towards her; draws breath; good mor-ning, three small nods, very quietly; and is gone. She only has to look his way, and he is gone at once, and stays gone as long as she looks
    hermit(p, s, dt) {
      const bru = get('bru'), to = bru ? Math.atan2(bru.pos.x - p.pos.x, bru.pos.z - p.pos.z) : s.home0, b = s.b, L = 8.8, seen = bru && Math.cos(wrap(bru.yaw - (to + PI))) > .55; let u = s.T % L;
      if (seen && b > .5) { if (u > .5 && u < 5.2) { s.T += 5.2 - u; u = 5.2; } else if (u > 6.1 && u < 6.4) { s.T -= dt; u -= dt; } }
      const rise = span(u, .2, 5.0, .8), say = span(u, 2.0, 3.9, .25), duck = Math.max(span(u, 5.2, 6.5, .17), .55 * span(u, 6.5, 8.0, .6)), nod = say * Math.max(0, Math.sin((u - 2.0) * PI * 1.55)), peek = span(u, 7.0, 8.4, .4);
      if (rise > .15 || duck > .4) s.to = to + .1;
      const sy = 1 + b * (.16 * rise - .44 * duck) + .02 * Math.sin(s.T * 2); s.sy = damp(s.sy, sy, 14, dt); p.head.scale.y = s.sy; for (const q of p.balls) { q.e.scale.y = q.lid.scale.y = 1 / s.sy; } p.head.rotation.z += b * peek * .10;
      p.pose.position.y += b * (.05 * rise - .13 * duck) + nod * .05 * b; p.pose.rotation.x += b * (nod * .07 - .05 * rise); const lift = b * say * .55 + b * rise * .10;
      p.arm.rotation.x += b * .10 * duck - lift; p.arm.rotation.z += b * say * Math.sin(s.T * 7) * .06; p.arm2.rotation.x += b * .10 * duck - b * rise * .06; p.arm.rotation.y += b * duck * -.12; p.arm2.rotation.y += b * duck * .12;
    },
    // MARL: leans over the water and holds her breath. Then the other ear. Then from one foot to the other, because there is nothing to row
    marl(p, s, dt) {
      const u = s.T % 16, b = s.b, a = span(u, .5, 5.0, 1.1), c = span(u, 6.4, 9.6, 1.0), still = Math.max(a, c), rock = span(u, 10.8, 15.6, .8);
      p.pose.rotation.x += b * (.30 * a + .20 * c); p.pose.rotation.z = lerp(p.pose.rotation.z, a * .05 - c * .07 + rock * Math.sin((u - 10.8) * PI * .85) * .085, b * Math.max(still, rock)); p.pose.scale.y = lerp(p.pose.scale.y, 1 + .012 * still, b * still); p.pose.scale.x = p.pose.scale.z = 1 / Math.sqrt(p.pose.scale.y);
      p.head.rotation.x = lerp(p.head.rotation.x, .16, b * still); p.head.rotation.y = lerp(p.head.rotation.y, a * .55 - c * .55, b * still); p.head.rotation.z += b * (-.42 * a + .42 * c); if (rock > .01) p.pose.position.y += b * rock * Math.abs(Math.sin((u - 10.8) * PI * .85)) * .035;
    },
    // QUILL: counts roofs, like a bird: the head is there and then it is somewhere else. At nine he has lost count. Looks into the bag. Begins again, two steps further on
    quill(p, s, dt) {
      s.lane ??= lane(p, 2.6); const N = 9, per = .58, L = 12, u = s.T % L, n = Math.floor(s.T / L), b = s.b, i = Math.floor(u / per), count = u < N * per, lost = span(u, 5.6, 7.0, .16), bag = span(u, 7.4, 9.4, .4); s.nick = count ? ss((u / per % 1) / .22) * (1 - ss((u / per % 1 - .3) / .5)) : 0;
      const yaw = Math.sin(i * 2.4 + n) * .95, pit = -.28 - .30 * Math.abs(Math.sin(i * 1.7)); s.hy = damp(s.hy || 0, count ? yaw : bag * -.75 + lost * Math.sin(u * 21) * .42, 24, dt); s.hp = damp(s.hp || 0, count ? pit : bag * .62 - .05, count ? 24 : 9, dt);
      p.head.rotation.y = lerp(p.head.rotation.y, s.hy, b); p.head.rotation.x = lerp(p.head.rotation.x, s.hp, b); p.head.rotation.z = lerp(p.head.rotation.z, 0, b); s.pt = damp(s.pt || 0, count ? 1 : 0, 9, dt); p.arm.rotation.x += b * (s.pt * (-.55 - .28 * s.nick) - .12 * bag); p.arm.rotation.y += b * s.pt * s.hy * .55; p.pose.scale.y *= 1 + .018 * b * s.nick; p.pose.rotation.z += b * bag * .07;
const w0 = s.lane.a + s.lane.b > .8 ? (n % 2 ? s.lane.b : -s.lane.a) : 0; if (u > 9.6) s.w0 = w0; const q = s.w0 || 0; go(p, s, s.x + Math.sin(s.lane.yaw) * q, s.z + Math.cos(s.lane.yaw) * q, 1.25, dt, 2.3, .085, .05); p.head.rotation.x += Math.sin(s.step * PI * 2) * .10 * s.go;
    },
    // NOD: from bell to bell, forehead against it, a small push, and waits for whether it says something. JORIS hung them for him: G.town.bells, twelve in a row
    nod(p, s, dt) {
      const B = G.town?.bells, L = 8.2, u = s.T % L, n = Math.floor(s.T / L), b = s.b, lean = span(u, 2.0, 5.6, .8), ring = span(u, 2.9, 3.5, .2), glad = span(u, 5.8, 6.9, .3);
      if (B?.length > 1) { const N = B.length - 1, k = n % (2 * N), i = k > N ? 2 * N - k : k, q = B[i]; s.home0 = p.home = Math.sign(q.x - s.x) * PI / 2; go(p, s, q.x - Math.sign(q.x - s.x) * .98, q.z + .06, .7, dt, 1.4, .03, .075); if (u > 3.1 && s.rung !== n) { s.rung = n; if (b > .8) G.events.emit('town:bell', { i, by: 'nod' }); } }
      p.pose.rotation.x += b * .20 * lean; p.pose.position.z = b * (.10 * lean + .05 * ring); p.head.rotation.x = lerp(p.head.rotation.x, .10 + .26 * lean - .20 * glad, b); p.head.rotation.y = lerp(p.head.rotation.y, 0, b * Math.max(lean, glad, s.go || 0)); p.head.rotation.z += b * lean * .16; p.pose.scale.y *= 1 + b * glad * .03 * Math.sin((u - 5.8) * 9); p.arm.rotation.z += b * (-.10 * lean + .10 * glad); p.arm.rotation.x += b * -.10 * glad;
    },
    // PIM: runs round the edge of the well. Nobody has told him to. When Tolly comes he stops, and it nearly goes wrong
    pim(p, s, dt) {
      const W = s.well ??= { way: 1, ...(plan?.PEOPLE?.find(q => q.id === 'pim')?.ring || rim() || { r: 0 }) }; if (!W.r) return; const b = s.b; s.v = damp(s.v || 0, b > .5 ? 2.5 + .8 * Math.sin(s.T * .7) : 0, b > .5 ? 2.2 : 7, dt); s.sg = damp(s.sg ?? 1, W.way, 9, dt); s.a = (s.a ?? Math.atan2(s.x - W.x, s.z - W.z)) + s.v * dt / W.r * s.sg; s.step += dt * s.v * 1.9;
      if (b > .5 && s.T % 11 < dt * 1.5) { s.flip = 1; } if (s.flip > 0) { s.flip -= dt * 2.4; if (s.flip < .5 && !s.turned) { W.way *= -1; s.turned = true; } if (s.flip <= 0) { s.flip = 0; s.turned = false; } }
      p.pos.set(W.x + Math.sin(s.a) * W.r, W.y, W.z + Math.cos(s.a) * W.r); const run = clamp(s.v / 2.5), tan = s.a + W.way * PI / 2; if (b > .5) { s.to = tan; s.fast = 1; } else s.fast = 0;
      if (s.was > .5 && b <= .5) s.wob = 1; s.was = b; s.wob = Math.max(0, (s.wob || 0) - dt / 1.1); const wb = s.wob * Math.sin((1 - s.wob) * PI * 6) * .34;
      p.pose.position.y += run * Math.abs(Math.sin(s.step * PI)) * .13 + (s.flip > 0 ? Math.sin((1 - s.flip) * PI) * .42 : 0); p.pose.rotation.z += run * (-s.sg * .16 + Math.sin(s.step * PI) * .09) + wb; p.pose.rotation.x += run * .16 - Math.abs(wb) * .3; p.head.rotation.y = lerp(p.head.rotation.y, 0, b); p.head.rotation.x = lerp(p.head.rotation.x, -.05, b); p.head.rotation.z -= wb * .7;
      p.tail.rotation.x += -.55 * run; p.arm.rotation.z += run * Math.sin(s.step * PI) * .10 + Math.abs(wb) * .7; p.extra.rotation.z -= dt * 14 * run;
    },
  };
  function rim() { const c = plan?.CISTERN?.well; if (!c) return null; const [x, z, r] = c, y = (plan.CISTERN.top ?? 0), R = [r + .15, r + .3, r + .45, r]; for (const q of R) { let ok = 0, h = 0; for (let i = 0; i < 12; i++) { const g = G.physics.groundAt(x + Math.sin(i * PI / 6) * q, y + 3, z + Math.cos(i * PI / 6) * q, 4); if (g && g.point.y > y + .2) { ok++; h += g.point.y; } } if (ok === 12) return { x, z, r: q, y: h / 12, way: 1 }; } return null; }

  return (p, dt) => {
    let s = S.get(p.id); if (!s) { S.set(p.id, s = begin(p)); p.still = true; if (p.id === 'pim') { s.x = plan.CISTERN.well[0]; s.z = plan.CISTERN.well[1] + 2.8; } } if (p.id === 'pim') pim.always(dt); if (p.id === 'pim' && pim.on) return pim.step(p, s, dt, turn); const W = PATIENCE[p.id], f = DO[p.id], him = G.player.pos; if (!f) return;
    // disturbed or not: he comes near, or somebody speaks. Until patience is at an end the head stays where the work is: BO's look and his little start of surprise wait for that moment
    const called = p.near || p.talk > .3; s.wait = called ? Math.min(0, s.wait) - dt : Math.max(0, s.wait) + dt; const want = called ? (-s.wait > W.late ? 0 : s.busy ?? 1) : (s.wait > W.back ? 1 : s.busy ?? 1);
    if (called && want) { p.head.rotation.y -= p.look - s.look; p.head.rotation.x += (p.tilt - s.tilt) * .8; p.look = s.look; p.tilt = s.tilt; p.hop = 9; } else { if (called && s.busy) p.hop = 0; s.look = p.look; s.tilt = p.tilt; }
    s.busy = want; s.k = clamp((s.k ?? 1) + (want ? dt / .9 : -dt / .45)); s.b = ss(s.k); s.T += dt * s.b; p.home = s.home0; s.to = s.home0; f(p, s, dt);
    // the body turns after the head, with a run-up: to him, to the work, or on the way
    const dx = him.x - p.pos.x, dz = him.z - p.pos.z, near = !want && called && dx * dx + dz * dz < 72; turn(p, near ? Math.atan2(dx, dz) : s.to, p.W.slow ? 2 : 4.2, dt, s.fast ? 9 : p.W.slow ? 1.7 : 4.6);
  };
}
