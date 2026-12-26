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
    S.step = dt => {
      if (S.phase === 'walk') {
        for (let i = 0; i < 4; i++) { const f = W.feet[i]; if (f.planted && !f.was && !(stuck[i] > 0) && G.ground.height(f.pos.x, f.pos.z) < (G.game.level.base?.(f.pos.x, f.pos.z) || 0) - 3.5) { take(i); if (stuck.every(s => s > 0)) kneel(); } f.was = f.planted; } /* it can also simply step into a pit you left for it */
        const n = stuck.filter(s => s > 0).length, a = Math.atan2(W.pos.x - R.x, W.pos.z - R.z), tx = R.x + Math.sin(a + .5) * R.r * .7, tz = R.z + Math.cos(a + .5) * R.r * .7; if (S.phase !== 'walk') return;
        S.freeze -= dt; W.drive(dt, { speed: n || S.freeze > 0 ? 0 : 1.7, turn: clamp(wrap(Math.atan2(tx - W.pos.x, tz - W.pos.z) - W.yaw), -.12, .12) }); for (let i = 0; i < 4; i++) if (stuck[i] > 0 && (stuck[i] -= dt) <= 0) { stuck[i] = 0; W.unsink?.(i); G.events.emit('walker:free', { name: 'table', foot: i, pos: W.feet[i].pos }); }
      } else { if (S.phase !== 'down') S.clearWay(dt); W.drive(dt, { speed: 0, turn: 0 }); if (S.phase === 'kneel' && W.kneelT >= 1) { S.phase = 'climb'; G.events.emit('walker:open', { name: 'table', pos: W.seam[0].clone() }); } if (S.phase === 'climb') S.skate(); }
    };
  }

  function heron(S, W, R) {
    const HOLD = 24, held = S.stuck = [0, 0]; let th = 0; const A = R.a || 65, B = R.b || 40;
    const take = i => { held[i] = HOLD; W.sink(i, 14); /* the leg goes through the crust to the knee: the deck comes down to about 17 m, in reach of a good first pillar and a jump off it */ G.events.emit('walker:held', { name: 'heron', foot: i }); };
    S.loop = poly => { if (S.phase !== 'walk') return; W.feet.forEach((f, i) => { if (!(held[i] > 0) && f.planted && inside(poly, f.pos.x, f.pos.z)) take(i); }); };
    S.step = dt => {
      if (S.phase === 'walk') { W.feet.forEach((f, i) => { if (f.planted && !f.was && !(held[i] > 0) && G.ground.height(f.pos.x, f.pos.z) < (G.game.level.base?.(f.pos.x, f.pos.z) || 0) - 3.5) take(i); f.was = f.planted; });
        th = Math.atan2((W.pos.x - R.x) / A, (W.pos.z - R.z) / B); const tx = R.x + Math.sin(th + .6) * A, tz = R.z + Math.cos(th + .6) * B, any = held.some(h => h > 0); S.freeze -= dt; const stop = any || S.freeze > 0; W.drive(dt, { speed: stop ? 0 : 8, turn: stop ? 0 : clamp(wrap(Math.atan2(tx - W.pos.x, tz - W.pos.z) - W.yaw) * .8, -.22, .22) }); for (let i = 0; i < 2; i++) if (held[i] > 0 && (held[i] -= dt) <= 0) { held[i] = 0; W.unsink?.(i); G.events.emit('walker:free', { name: 'heron', foot: i, pos: W.feet[i].pos }); }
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
