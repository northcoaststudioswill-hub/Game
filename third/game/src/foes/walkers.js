// The three walkers: what they want, what brings them down. Bodies and gaits are Pip's (bus #41, #66). (Knox)
//   TABLE: loop its feet, one after another or all in one great ring. It kneels, its neck is the road up, the seam is the way through.
//   HERON: never still long enough. Raise the ground in its path and leap on as it passes, or catch a foot to hold it for a while. The seam is open all the time.
//   RIB:   it draws circles round YOU. Be outside when one closes and it brings itself down, three times. Be inside and it lifts you, high enough to land on its back.
import * as THREE from 'three';
import { inside } from './index.js';
const RANGE = { table: { x: -130, z: 60, r: 80 }, heron: { x: 170, z: -70, a: 65, b: 40 }, rib: { x: 0, z: -260, r: 90 } }, ORDER = ['table', 'heron', 'rib'];
const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function installWalkers(G, F) {
  F.startWalkers = level => { if (!G.chars.walker || level.noWalkers) return; for (const n of level.walkers || (level.id === 'plain' ? ORDER : [])) { const w = make(n, level); if (w) F.walkers.push(w); } };
  function make(name, level) {
    const R = level.ranges?.[name] || RANGE[name], at = name === 'table' ? { x: R.x + R.r * .7, z: R.z, yaw: 0 } : name === 'heron' ? { x: R.x + (R.a || 65), z: R.z, yaw: Math.PI } : { x: R.x + R.r * .5, z: R.z, yaw: 0 }, W = G.chars.walker(name, at); if (!W) return null;
    if (W.object && !W.object.parent) G.scene.add(W.object); for (const m of W.movers || []) { const on = m.enabled; G.physics.addMover(m); if (on === false) m.enabled = false; }
    const S = { name, W, phase: 'walk', get state() { return S.phase; }, get feet() { return W.feet; }, get seam() { return W.seam; }, down: false, cut: new Set(), along: 0, step() { }, loop() { },
      fell() { S.phase = 'down'; S.down = true; W.lie(true); if (!G.game.stats.walkers.includes(name)) G.game.stats.walkers.push(name); S.gone?.(); },
      startle(poly) { if (S.phase === 'walk' && W.feet?.some(f => f.planted && inside(poly, f.pos.x, f.pos.z))) S.freeze = .85; },   // a ring closed round a standing foot: it feels the crust shake and does not lift it in time
      freeze: 0,
      dispose() { S.gone?.(); for (const m of W.movers || []) G.physics.removeMover(m); if (W.object) G.scene.remove(W.object); W.dispose?.(); } };
    // The seam opens where her blade runs over it. Every stretch once, in any order, and it is done.
    S.skate = () => { const s = W.seam, P = G.player; if (S.phase === 'down' || !s || s.length < 2 || P.state === 'lifted' || !P.grounded) return; for (let i = 0; i < s.length; i++) if (!S.cut.has(i) && s[i].distanceToSquared(P.pos) < 9) { S.cut.add(i); S.along = S.cut.size; G.events.emit('walker:seam', { name, k: S.cut.size / s.length, pos: P.pos.clone() }); } if (S.cut.size >= Math.ceil(s.length * .8)) finish(); };
    // What you have won cannot be taken away by your own land (Echo #125, Leader #126). From the kneel until it is down, every shape that touches back, neck or run-up closes again, also one drawn there later.
    // The Heron does not use this: there your pillar IS the way up.
    let sweep = 0; const way = [], RUNUP = name === 'table' ? 64 : 14, HALF = name === 'table' ? 9 : 7;
    S.clearWay = dt => { if ((sweep -= dt) > 0) return; sweep = .4; const s = W.seam, n = s.length; way.length = 0; const add = (x, z, dx, dz) => { for (let k = -HALF; k <= HALF; k += 3) way.push([x - dz * k, z + dx * k]); }; for (let i = 0; i < n; i++) { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; add(s[i].x, s[i].z, (b.x - a.x) / l, (b.z - a.z) / l); }
      for (const [end, from] of name === 'table' ? [[s[0], s[n - 1]]] : [[s[0], s[2]], [s[n - 1], s[n - 3]]]) { const l = Math.hypot(end.x - from.x, end.z - from.z) || 1, dx = (end.x - from.x) / l, dz = (end.z - from.z) / l; for (let k = 3; k <= RUNUP; k += 3) add(end.x + dx * k, end.z + dz * k, dx, dz); }
      for (const q of [...G.ground.shapes]) if ((q.kind === 'pit' || q.kind === 'pillar') && !q.healing && way.some(w => inside(q.poly, w[0], w[1]) || q.poly.some(c => (c.x - w[0]) ** 2 + (c.z - w[1]) ** 2 < 4))) { if (G.ground.heal(q, 3)) G.events.emit('walker:heal', { name, pos: { x: q.centre.x, y: G.ground.height(q.centre.x, q.centre.z), z: q.centre.z } }); } };
    function finish() { S.phase = 'down'; S.down = true; W.lie(false); S.gone?.(); G.game.down(name); }
    ({ table, heron, rib })[name](S, W, R, level); return S;
  }

  function table(S, W, R) {
    const FREE = 1e9, /* caught is caught, whatever happens in between: the clock in this fight is the sister, not the foot (Echo #94) */ stuck = S.stuck = [0, 0, 0, 0], kneel = () => { S.phase = 'kneel'; W.kneel(); }, take = i => { stuck[i] = FREE; W.sink(i, 4); };
    S.loop = (poly, e) => { if (S.phase !== 'walk') return; let got = 0; const wide = (e?.area || e?.shape?.area || 0) > 1800; /* the great ring takes the foot in the air as well */ W.feet.forEach((f, i) => { if (!(stuck[i] > 0) && (f.planted || wide) && inside(poly, f.pos.x, f.pos.z)) { take(i); got++; } }); if (got >= 3) stuck.forEach((s, i) => { if (s <= 0) take(i); }); /* three legs at once: the fourth cannot hold it */ if (stuck.every(s => s > 0)) kneel(); };
    // IT KNOWS YOU TOO (Kit). Its head follows you, it comes slowly your way, and whoever stays under it is sat upon: a red frame closes on the ground as wide as its belly, its shadow comes down, two seconds,
    // and then the slab hits the salt and throws you out. It sits there for four seconds with all four feet standing still: the danger is the opening.
    const sit = S.sit = { step: 'walk', t: 0, cool: 3, under: 0 }, N = 64, rp = new Float32Array((N + 1) * 6), rgeo = new THREE.BufferGeometry(), rat = new THREE.BufferAttribute(rp, 3), rix = []; for (let i = 0; i < N; i++) rix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); rgeo.setAttribute('position', rat); rgeo.setIndex(rix);
    const mark = new THREE.Mesh(rgeo, new THREE.MeshBasicMaterial({ color: 0xd01a10, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); mark.frustumCulled = false; mark.visible = false; G.scene.add(mark); S.gone = () => { G.scene.remove(mark); W.sit = W.gaze = 0; };
    const frame = (grow, w) => { const s = Math.sin(W.yaw), c = Math.cos(W.yaw); for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, ca = Math.cos(a), sa = Math.sin(a), k = Math.max(Math.abs(ca), Math.abs(sa)) ** .8; for (const [o, d] of [[0, -w], [3, 0]]) { const lx = ca / k * (15 * grow + d), lz = sa / k * (24 * grow + d), x = W.pos.x + lx * c + lz * s, z = W.pos.z - lx * s + lz * c, q = i * 6 + o; rp[q] = x; rp[q + 1] = G.ground.height(x, z) + .1; rp[q + 2] = z; } } rat.needsUpdate = true; mark.visible = true; };
    function sitting(dt, n) {
      const P = G.player, dx = P.pos.x - W.pos.x, dz = P.pos.z - W.pos.z, s = Math.sin(W.yaw), c = Math.cos(W.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c, below = Math.abs(lx) < 15 && Math.abs(lz) < 24 && P.pos.y < W.pos.y - 14 && !P.onProp && G.game.state === 'playing'; sit.t += dt; sit.cool -= dt;
      W.gaze = Math.hypot(dx, dz) < 120 && G.game.state === 'playing' ? clamp(wrap(Math.atan2(dx - s * 25, dz - c * 25) - W.yaw), -1.1, 1.1) : 0;
      if (sit.step === 'walk') { W.sit = Math.max(0, (W.sit || 0) - dt / 3); sit.under = below ? sit.under + dt : Math.max(0, sit.under - dt); if (sit.under > 1.5 && sit.cool <= 0 && n < 3) { sit.step = 'warn'; sit.t = 0; G.events.emit('walker:aim', { name: 'table', pos: W.pos.clone() }); } return false; }
      if (sit.step === 'warn') { const k = sit.t / 2; frame(1 + Math.max(0, 1 - k) * .5, .3 + .7 * Math.min(1, k)); W.sit = k < .35 ? 0 : ((k - .35) / .65) ** 2; if (k >= 1) { sit.step = 'sit'; sit.t = 0; W.sit = 1; G.events.emit('walker:strike', { name: 'table', hit: below, pos: W.pos.clone().setY(G.ground.height(W.pos.x, W.pos.z)) }); G.events.emit('walker:step', { name: 'table', pos: W.pos.clone().setY(G.ground.height(W.pos.x, W.pos.z)), w: 1.6 }); G.hitstop(.05); const d = Math.hypot(dx, dz); G.cam?.shake?.(clamp(1 - d / 90, 0, .8), .6); if (Math.abs(lx) < 17 && Math.abs(lz) < 26 && P.pos.y < W.pos.y && !P.onProp) { const side = 15 - Math.abs(lx) < 24 - Math.abs(lz), ox = side ? Math.sign(lx || 1) : 0, oz = side ? 0 : Math.sign(lz || 1), x = ox * c + oz * s, z = -ox * s + oz * c; P.launch(new THREE.Vector3(x * 24, 11, z * 24)); } } return true; }
      if (sit.step === 'sit') { W.sit = 1; if (sit.t < .8) frame(1, 1 - sit.t); else mark.visible = false; if (sit.t > 4.2) { sit.step = 'walk'; sit.t = 0; sit.cool = 10; sit.under = 0; G.events.emit('walker:free', { name: 'table', pos: W.pos.clone() }); } return true; }
    }
    S.step = dt => {
      if (S.phase === 'walk') {
        const low = sitting(dt, stuck.filter(s => s > 0).length); if (stuck.some(s => s > 0) && !low) mark.visible = false;
        for (let i = 0; i < 4; i++) { const f = W.feet[i]; if (f.planted && !f.was && !(stuck[i] > 0) && G.ground.height(f.pos.x, f.pos.z) < (G.game.level.base?.(f.pos.x, f.pos.z) || 0) - 3.5) { take(i); if (stuck.every(s => s > 0)) kneel(); } f.was = f.planted; } /* it can also simply step into a pit you left for it */
        const n = stuck.filter(s => s > 0).length, a = Math.atan2(W.pos.x - R.x, W.pos.z - R.z), P = G.player, pd = Math.hypot(P.pos.x - W.pos.x, P.pos.z - W.pos.z), seen = G.game.state === 'playing' && !P.onProp && pd > 12 && pd < 100 && Math.hypot(P.pos.x - R.x, P.pos.z - R.z) < R.r + 25, tx = seen ? P.pos.x : R.x + Math.sin(a + .5) * R.r * .7, tz = seen ? P.pos.z : R.z + Math.cos(a + .5) * R.r * .7; if (S.phase !== 'walk') return;
        S.freeze -= dt; W.drive(dt, { speed: n || low || S.freeze > 0 ? 0 : seen ? 2.4 : 1.7, turn: clamp(wrap(Math.atan2(tx - W.pos.x, tz - W.pos.z) - W.yaw), -.12, .12) }); for (let i = 0; i < 4; i++) if (stuck[i] > 0 && (stuck[i] -= dt) <= 0) { stuck[i] = 0; W.unsink?.(i); G.events.emit('walker:free', { name: 'table', foot: i, pos: W.feet[i].pos }); }
      } else { if (mark.visible) mark.visible = false; W.sit = W.gaze = 0; if (S.phase !== 'down') S.clearWay(dt); W.drive(dt, { speed: 0, turn: 0 }); if (S.phase === 'kneel' && W.kneelT >= 1) { S.phase = 'climb'; G.events.emit('walker:open', { name: 'table', pos: W.seam[0].clone() }); } if (S.phase === 'climb') S.skate(); }
    };
  }

  function heron(S, W, R) {
    const HOLD = 24, held = S.stuck = [0, 0]; let th = 0; const A = R.a || 65, B = R.b || 40;
    const take = i => { held[i] = HOLD; W.sink(i, 14); /* the leg goes through the crust to the knee: the deck comes down to about 17 m, in reach of a good first pillar and a jump off it */ G.events.emit('walker:held', { name: 'heron', foot: i }); };
    S.loop = poly => { if (S.phase !== 'walk') return; W.feet.forEach((f, i) => { if (!(held[i] > 0) && f.planted && inside(poly, f.pos.x, f.pos.z)) take(i); }); };
    // IT FISHES FOR YOU (Esme's idea, Kit). On the open salt it knows you are there. It comes, stops, lifts its head; where you are GOING a red ring closes on the ground, and then the needle comes down in it.
    // Whoever stands there is thrown. And it is stuck: bowed low, both feet standing, for five seconds: ring a foot, or take the neck itself, it is a road up to its back.
    const fish = S.fish = { step: 'walk', t: 0, cool: 1.5, d: 99, at: V(), n: 0 }, tmp = V(), N = 48, rp = new Float32Array((N + 1) * 6), rgeo = new THREE.BufferGeometry(), rat = new THREE.BufferAttribute(rp, 3), rix = []; for (let i = 0; i < N; i++) rix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); rgeo.setAttribute('position', rat); rgeo.setIndex(rix);
    const mark = new THREE.Mesh(rgeo, new THREE.MeshBasicMaterial({ color: 0xd01a10, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); mark.frustumCulled = false; mark.visible = false; G.scene.add(mark); S.gone = () => { G.scene.remove(mark); W.hook(false); W.aim(null); };
    const paint = (r, w) => { for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, s = Math.sin(a), c = Math.cos(a); for (const [k, q] of [[0, r - w], [3, r]]) { const x = fish.at.x + s * q, z = fish.at.z + c * q, o = i * 6 + k; rp[o] = x; rp[o + 1] = G.ground.height(x, z) + .1; rp[o + 2] = z; } } rat.needsUpdate = true; mark.visible = true; };
    const say = (n, d = {}) => G.events.emit('walker:' + n, { name: 'heron', pos: fish.at.clone(), ...d }), go = s => { fish.step = s; fish.t = 0; };
    function fishing(dt, busy) {
      const P = G.player; fish.t += dt; W.root(tmp); fish.d = Math.hypot(P.pos.x - tmp.x, P.pos.z - tmp.z); const dx = P.pos.x - tmp.x, dz = P.pos.z - tmp.z, d = Math.hypot(dx, dz), off = Math.abs(wrap(Math.atan2(dx, dz) - W.yaw)), up = fish.up = P.onProp && P.pos.y > W.pos.y - 12 && Math.hypot(P.pos.x - W.pos.x, P.pos.z - W.pos.z) < 62;
      if (up && P.grounded && (fish.buck = (fish.buck ?? 1.2) - dt) <= 0) { fish.buck = 1.9; fish.side = -(fish.side || 1); W.buck(fish.side * .62); say('buck', { pos: W.pos.clone() }); }   /* it feels her on its back */
      if (fish.step === 'walk') { mark.visible = false; if ((fish.cool -= dt) <= 0 && !busy && !up && !P.onProp && G.game.state === 'playing' && d < 48 && (off < 1.45 || d < 34)) { go('aim'); fish.n++; fish.at.copy(P.pos); say('aim'); if (P.speed < 9) G.cam?.vista?.(1.8, Math.atan2(W.pos.x - P.pos.x, W.pos.z - P.pos.z), 2.2, .06, 6); } return; }
      if (fish.step === 'aim') { const left = 1.7 - fish.t; if (busy || G.game.state !== 'playing') { W.aim(null); go('walk'); fish.cool = 3; return; }
        if (left > .8) { tmp.set(P.pos.x + P.vel.x * left * .9, 0, P.pos.z + P.vel.z * left * .9); W.root(way0); let x = tmp.x - way0.x, z = tmp.z - way0.z; const l0 = Math.hypot(x, z), b = W.yaw + clamp(wrap(Math.atan2(x, z) - W.yaw), -1.25, 1.25), l = 1, m = clamp(l0, 18, 39); x = Math.sin(b); z = Math.cos(b);   /* under its belly or behind it: it strikes in front of itself, and there the road begins */ fish.at.x += (way0.x + x / l * m - fish.at.x) * Math.min(1, dt * 9); fish.at.z += (way0.z + z / l * m - fish.at.z) * Math.min(1, dt * 9); fish.at.y = G.ground.height(fish.at.x, fish.at.z) - .9; }
        W.aim(fish.at); paint(3.4 + Math.max(0, left - .1) * 3.2, .22 + .35 * clamp(fish.t / 1.7, 0, 1)); if (left <= .12) { W.hook(true); go('strike'); } return; }
      if (fish.step === 'strike') { if (fish.t < .16) return; go('stuck'); const c = Array.from({ length: 14 }, (_, i) => ({ x: fish.at.x + Math.sin(i / 14 * 6.283) * 1.7, z: fish.at.z + Math.cos(i / 14 * 6.283) * 1.7 })); if (!P.onProp && G.ground.cutable(fish.at.x, fish.at.z)) { const s = G.ground.loose(c, { speed: 12, by: 'heron', on: false }); fish.pit = s; } say('strike', { hit: Math.hypot(P.pos.x - fish.at.x, P.pos.z - fish.at.z) < 3.6 && P.grounded }); G.hitstop(.04);
        const x = P.pos.x - fish.at.x, z = P.pos.z - fish.at.z, l = Math.hypot(x, z) || 1; if (l < 3.6 && P.pos.y < fish.at.y + 4 && G.game.state === 'playing') { tmp.set(x / l * 9 + P.vel.x * .3, 17, z / l * 9 + P.vel.z * .3); P.launch(tmp); G.cam?.shake?.(.7, .5); } else if (l < 40) G.cam?.shake?.(.5 * (1 - l / 50), .4); return; }
      if (fish.step === 'stuck') { if (fish.t < 1) paint(3.4, .57 * (1 - fish.t)); else mark.visible = false; const on = up || (P.onProp && l0(P)); if (fish.t > (on ? 15 : 9.5) && (fish.t > 26 || !held.some(h => h > 0))) { /* with a foot caught it cannot pull the needle out either: the road stays open */ W.hook(false); mark.visible = false; go('walk'); fish.cool = 2; say('free'); if (fish.pit && fish.pit.kind !== 'loose') G.ground.heal(fish.pit, 3); fish.pit = null; } }
    }
    const way0 = V(), l0 = P => { const m = W.plank; return m.enabled && Math.hypot(P.pos.x - m.object.position.x, P.pos.z - m.object.position.z) < 25; };
    S.step = dt => {
      if (S.phase === 'walk') { fishing(dt, false); W.feet.forEach((f, i) => { if (f.planted && !f.was && !(held[i] > 0) && G.ground.height(f.pos.x, f.pos.z) < (G.game.level.base?.(f.pos.x, f.pos.z) || 0) - 3.5) take(i); f.was = f.planted; });
        th = Math.atan2((W.pos.x - R.x) / A, (W.pos.z - R.z) / B); let tx = R.x + Math.sin(th + .6) * A, tz = R.z + Math.cos(th + .6) * B; const any = held.some(h => h > 0); S.freeze -= dt; const P = G.player, pd = Math.hypot(P.pos.x - W.pos.x, P.pos.z - W.pos.z), home = Math.hypot((P.pos.x - R.x) / (A + 55), (P.pos.z - R.z) / (B + 55)), seen = G.game.state === 'playing' && pd < 130 && home < 1 && !P.onProp; W.hunts = seen; if (seen && fish.d > 14) { tx = P.pos.x; tz = P.pos.z; }
        const busy = fish.step !== 'walk', stop = any || S.freeze > 0 || busy, near = wrap(Math.atan2(tx - W.pos.x, tz - W.pos.z) - W.yaw); W.drive(dt, { speed: stop ? 0 : seen && fish.d > 14 && fish.d < 32 ? 1.5 : 8, turn: stop ? (fish.step === 'aim' ? clamp(near, -.18, .18) : 0) : clamp(near * .8, -(seen ? .26 : .22), seen ? .26 : .22) }); for (let i = 0; i < 2; i++) if (held[i] > 0 && (held[i] -= dt) <= 0) { held[i] = 0; W.unsink?.(i); G.events.emit('walker:free', { name: 'heron', foot: i, pos: W.feet[i].pos }); }
        S.skate(); } else W.drive(dt, { speed: 0, turn: 0 });
    };
  }

  function rib(S, W, R) {
    // its own line: a red blade behind the plough, like yours, but you did not draw it
    const MAX = 520, pts = [], pos = new Float32Array(MAX * 6), geo = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(pos, 3), idx = []; at.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < MAX - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); geo.setAttribute('position', at); geo.setIndex(idx); geo.setDrawRange(0, 0);
    const blade = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xc4160e, side: THREE.DoubleSide })); blade.frustumCulled = false; G.scene.add(blade); S.line = pts; S.gone = () => { G.scene.remove(blade); pts.length = 0; geo.setDrawRange(0, 0); };
    const c = V(); let mood = 'roam', t = 0, dir = 1, falls = S.falls = 0, turned = 0, last = 0, a0 = 0; const RAD = 15, NEED = 3; S.need = NEED;
    const cutLine = () => { const q = W.plough || W.pos, l = pts[pts.length - 1]; if (l && Math.hypot(q.x - l.x, q.z - l.z) < .8) return; pts.push({ x: q.x, z: q.z, y: G.ground.height(q.x, q.z), t: G.time.t }); if (pts.length > 170) pts.shift(); };
    const shapeOf = () => { const h = pts[pts.length - 1]; for (let i = 0; i < pts.length - 60; i++) if (Math.hypot(pts[i].x - h.x, pts[i].z - h.z) < 3.2) return i; return -1; };
    function hit(why) { falls = ++S.falls; W.sink(); G.events.emit('walker:hit', { name: 'rib', n: falls, why }); pts.length = 0; mood = 'hurt'; t = 0; if (falls >= NEED) { S.phase = 'kneel'; W.kneel(); } }
    S.loop = (poly, e) => { if (S.phase !== 'walk' || e?.shape?.by === 'rib') return; let n = 0; for (const s of W.segs) if (inside(poly, s.position.x, s.position.z)) n++; if (n >= 3) hit('loop'); };
    S.pull = 0;
    S.step = dt => {
      if (S.phase !== 'walk') { if (S.phase !== 'down') S.clearWay(dt); W.drive(dt, { speed: 0, turn: 0 }); if (S.phase === 'kneel' && W.kneelT >= 1) { S.phase = 'climb'; G.events.emit('walker:open', { name: 'rib', pos: W.seam[0].clone() }); } if (S.phase === 'climb') S.skate(); return; }
      t += dt; const P = G.player, near = Math.hypot(P.pos.x - R.x, P.pos.z - R.z) < R.r + 45, d = Math.hypot(P.pos.x - W.pos.x, P.pos.z - W.pos.z); let tx, tz, sp = 9;
      if (mood === 'hurt') { sp = 0; if (t > 3) { mood = 'roam'; t = 0; } tx = R.x; tz = R.z; }
      else if (mood === 'roam') { const a = Math.atan2(W.pos.x - R.x, W.pos.z - R.z) + .45; tx = R.x + Math.sin(a) * R.r * .55; tz = R.z + Math.cos(a) * R.r * .55; if (near && t > 5 && d < 80 && G.game.state === 'playing') { mood = 'circle'; t = turned = 0; c.copy(P.pos); a0 = Math.atan2(W.pos.x - c.x, W.pos.z - c.z); last = a0; dir = Math.sin(W.yaw - a0) > 0 ? 1 : -1; pts.length = 0; G.events.emit('walker:circle', { name: 'rib', centre: c.clone(), r: RAD }); } }
      if (mood === 'circle') { // round you, a little ahead of where you go, at your own speed. The way out is through the gap in front of its head, or over its line before it closes
        const k = Math.min(1, dt * .45); c.x += clamp(P.pos.x - c.x, -4, 4) * k; c.z += clamp(P.pos.z - c.z, -4, 4) * k; const a = Math.atan2(W.pos.x - c.x, W.pos.z - c.z); turned += wrap(a - last) * dir; last = a; const q = a + dir * .55; tx = c.x + Math.sin(q) * RAD; tz = c.z + Math.cos(q) * RAD; sp = 16.5; cutLine(); S.pull = clamp(turned / 6.28, 0, 1);
        const i = turned > 4.6 ? shapeOf() : -1; if (i >= 0) { const poly = pts.slice(i).map(p => ({ x: p.x, z: p.z })); G.ground.loose(poly, { speed: 16, by: 'rib' }); G.events.emit('rib:close', { centre: c.clone(), inside: inside(poly, P.pos.x, P.pos.z) }); mood = 'wait'; t = 0; S.poly = poly; pts.length = 0; } else if (t > 16) { mood = 'roam'; t = 0; pts.length = 0; } }
      if (mood === 'wait') { sp = 5; const a = W.yaw + dir * .4; tx = W.pos.x + Math.sin(a) * 20; tz = W.pos.z + Math.cos(a) * 20; if (t > 6) { mood = 'roam'; t = 0; } }
      W.drive(dt, { speed: sp, turn: sp ? clamp(wrap(Math.atan2(tx - W.pos.x, tz - W.pos.z) - W.yaw) * 3, -1.35, 1.35) : 0 });
      let n = 0; if (mood === 'circle') for (const p of pts) { pos[n * 6] = pos[n * 6 + 3] = p.x; pos[n * 6 + 1] = p.y - .1; pos[n * 6 + 4] = p.y + .55; pos[n * 6 + 2] = pos[n * 6 + 5] = p.z; n++; } geo.setDrawRange(0, Math.max(0, n - 1) * 6); at.needsUpdate = n > 0;
    };
    // its own circle fell in and you were not in it: that is a blow. You were in it: up you go, and it comes round to look.
    S.own = (e, up) => { if (S.phase !== 'walk' || e.shape?.by !== 'rib') return; if (!up) hit('own'); }; Object.defineProperty(S, 'mood', { get: () => mood });
  }
  G.events.on('loop', e => { if (e.shape?.by !== 'rib') for (const w of F.walkers) if (w.name !== 'rib') w.startle(e.poly); });
  G.events.on('loop:down', e => { for (const w of F.walkers) w.own?.(e, false); }); G.events.on('loop:up', e => { const poly = e.shape?.poly || e.poly; for (const w of F.walkers) { w.own?.(e, true); if (w.name !== 'rib' && e.shape?.by !== 'rib' && poly) w.loop(poly, e); } });   // a ring round a foot catches it, whether the ground falls or rises: she stood inside her own great ring and four feet in it meant nothing
}
