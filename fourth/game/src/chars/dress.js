// Dressing (Pip): what they took, they wear. Hats pile up and sway, cloth streams, the big things hang on the arm.
import * as THREE from 'three';
import { THINGS, Batch } from './things.js';
import { clamp, lerp, ease, outBack } from './kit.js';
import { windOf } from './cloth.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), FLOW = new Set(['veil', 'cape', 'bedsheet', 'windsock']);
const OVER = (list, n = 3) => { const h = list.filter(x => (THINGS[x.kind] || [])[0] === 'head'); return h.length > n ? h.slice(0, h.length - n) : []; };
const FIT = [{ head: 1.08, sit: -.17, face: [-.2, .27, 1.12], neck: 1.12, belly: 1.08, back: 1.05, hand: 1.05 }, { head: .82, sit: -.12, face: [-.2, .15, .8], neck: .66, belly: .72, back: .95, hand: 1.1 }];
export function createDress(G, pair, mat) {
  const loose = new Batch(mat, 420), own = [0, 1].map(i => new Batch(mat, 60, i, pair.colors[i])), big = new Batch(mat, 24), cordGeo = new THREE.CylinderGeometry(.02, .02, 1, 5).translate(0, .5, 0), cords = new THREE.InstancedMesh(cordGeo, G.art.material?.('rope') || mat, 24); cords.count = 0; cords.frustumCulled = false; G.scene.add(loose.mesh, own[0].mesh, own[1].mesh, big.mesh, cords);
  big.mesh.userData.ours = true; const worn = [new Map(), new Map()], hung = new Map(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), p = V(), a = V(), b = V(), c = V(), m = new THREE.Matrix4(), X = V(), Y = V(), Z = V();
  const lag = [0, 1].map(() => ({ v: V(), last: V(), acc: V(), x: V(), dx: V(), spin: 0 }));
  const look = (y, z, o) => { Y.copy(y).normalize(); X.crossVectors(Y, z); if (X.lengthSq() < 1e-6) X.set(1, 0, 0); X.normalize(); Z.crossVectors(X, Y); return o.setFromRotationMatrix(m.makeBasis(X, Y, Z)); };
  const old = [[], []];
  const D = {
    prop(o, front, k = 1) { if (!o) { if (D.pid != null) big.drop(D.pid); D.pid = null; return; } if (D.pid == null) D.pid = big.make(o.kind); big.put(D.pid, o.pos, look(UP, front, q), 1.15 * Math.max(.05, k)); },
    // handles for whatever lies about in town; Knox moves them
    thing(kind) { const t = THINGS[kind], i = t && loose.make(kind); if (i == null) return null; let live = i; return { kind, slot: t[0], h: t[1], set(pos, quat, s = 1) { if (live == null) live = loose.make(kind); loose.put(live, pos, quat, s); }, hide() { if (live != null) loose.drop(live); live = null; } }; },
    levelEnd() { for (const i of [0, 1]) { for (const o of worn[i].values()) own[i].drop(o.id); worn[i].clear(); } for (const o of hung.values()) big.drop(o.id); hung.clear(); cords.count = 0; },
    big: big.mesh, pile: [0, 0],
    frame(dt) {
      const L = G.loot; if (!L?.wear) return; for (const i of [0, 1]) { const over = OVER(L.wear[i]); wear(i, over.length ? L.wear[i].filter(x => !over.includes(x)) : L.wear[i], dt); old[i] = over; } hang(L.ours || [], dt);
    },
  };
  function wear(i, list, dt) {
    const w = pair.who[i], B = own[i], z = w.s, F = FIT[z], mine = worn[i], pl = i ? G.duo.b : G.duo.a, S = lag[i]; if (list.length < mine.size || !list.every((x, k) => k >= mine.size || mine.has(x))) for (const [x, o] of [...mine]) if (!list.includes(x)) { B.drop(o.id); mine.delete(x); }
    // the pile answers to every jerk of the head, a little late
    a.copy(pl.vel).sub(S.last).divideScalar(Math.max(dt, 1e-3)).clampLength(0, 90); S.last.copy(pl.vel); S.acc.lerp(a, 1 - Math.exp(-14 * dt)); S.dx.addScaledVector(a.copy(S.acc).multiplyScalar(-.022).addScaledVector(pl.vel, -.006).addScaledVector(windOf(G), .018).sub(S.x), 130 * dt).multiplyScalar(Math.exp(-7 * dt)); S.x.addScaledVector(S.dx, dt).clampLength(0, .55);
    const n = { head: 0, face: 0, neck: 0, belly: 0, back: 0, hand: 0 }, pt = V().copy(w.headTop), up = V().copy(w.headU), side = V().crossVectors(w.U, w.F).normalize(); pt.addScaledVector(up, F.sit + .05).addScaledVector(w.headF, z ? -.05 : -.09); up.addScaledVector(w.headF, -.3).normalize(); let pile = 0; const lastHead = list.reduce((s, x) => s + ((THINGS[x.kind] || [])[0] === 'head' ? 1 : 0), 0);
    for (const x of list) {
      const T = THINGS[x.kind]; if (!T) continue; let o = mine.get(x); if (!o) { x.handle?.hide?.(); o = { id: B.make(x.kind), t: 0, d: V(0, 1, 0), f: V() }; o.f.copy(w.F); mine.set(x, o); } o.t += dt; const pop = o.t < .45 ? Math.max(.05, outBack(o.t / .45)) : 1, slot = T[0], k = n[slot]++; let s = 1;
      if (slot === 'head') { const sm = lastHead > 7 ? Math.max(.62, 7 / lastHead) : 1; s = F.head * sm * (1 - Math.min(.25, k * .03)); a.copy(S.x).addScaledVector(w.headU, -S.x.dot(w.headU)); up.addScaledVector(a, .34).addScaledVector(w.headF, .05).normalize(); p.copy(pt); if (FLOW.has(x.kind)) flow(o, w, pl, dt, .7); else look(up, w.headF, o.q ??= new THREE.Quaternion()); q.copy(o.q); if (!FLOW.has(x.kind)) q.multiply(q2.setFromAxisAngle(UP, k * .7)); pt.addScaledVector(up, T[1] * s * .92); pile += T[1] * s; }
      else if (slot === 'face') { s = F.face[2]; p.set(0, F.face[0] + k * .16, F.face[1] + k * .02).applyQuaternion(w.headQ).add(w.headTop); q.copy(w.headQ); if (k) q.multiply(q2.setFromAxisAngle(V(1, 0, 0), -.35 * k)); }
      else if (slot === 'neck') { s = F.neck * (1 + k * .13); p.copy(w.top).addScaledVector(w.U, .02 - k * .05); a.copy(w.U).addScaledVector(S.x, .25).normalize(); look(a, w.F, q); }
      else if (slot === 'belly') { s = F.belly * (1 + (k % 2) * .06); const r = z ? .42 + k * .17 : .36 + (k % 3) * .2 - (k > 0 ? .1 : 0); p.copy(w.hip).lerp(w.top, clamp(r, .1, .95)); a.copy(w.U).addScaledVector(S.x, z ? .7 : .22); if (z) a.addScaledVector(side, Math.sin(w.ph * 6.28) * .1); look(a.normalize(), w.F, q); q.multiply(q2.setFromAxisAngle(UP, k * .9)); }
      else if (slot === 'back') { s = F.back; p.copy(w.top).addScaledVector(w.F, z ? -.1 : -.3).addScaledVector(side, k * .16 * (k % 2 ? 1 : -1)); if (FLOW.has(x.kind)) { flow(o, w, pl, dt, 1); q.copy(o.q); } else { p.addScaledVector(w.U, -.5); a.copy(w.U).addScaledVector(S.x, .5).addScaledVector(side, (k % 2 ? 1 : -1) * .3).addScaledVector(w.F, -.15); look(a.normalize(), w.F, q); } }
      else { s = F.hand * (1 - Math.min(.3, k * .08)); p.copy(w.hand).addScaledVector(w.side, -k * .12); a.copy(UP).addScaledVector(S.x, 1.3).addScaledVector(side, (k - (n.hand > 1 ? .5 : 0)) * .5); look(a.normalize(), w.F, q); }
      B.put(o.id, p, q, s * pop);
    }
    D.pile[i] = pile;
  }
  // cloth hangs where the wind lets it: down when they stand, straight back when they fly
  function flow(o, w, pl, dt, k) { b.set(0, 1, 0).multiplyScalar(4.5).addScaledVector(pl.vel, .8 * k).addScaledVector(windOf(G), -.75 * k); b.addScaledVector(w.F, Math.sin(G.time.t * 9 + o.id) * .05 * pl.vel.length()); if (pl.vel.length() > 6 || windOf(G).lengthSq() > 9) b.addScaledVector(w.U, Math.sin(G.time.t * 15) * .6); b.normalize(); const e = 1 - Math.exp(-9 * dt); o.d.lerp(b, e).normalize(); const back = o.d.dot(w.F); c.copy(w.F); if (back < -.2 && pl.grounded) o.d.addScaledVector(w.F, -back * .8).normalize(); o.f.lerp(c, e).normalize(); look(o.d, o.f, o.q ??= new THREE.Quaternion()); }
  function hang(list, dt) {
    for (const [x, o] of [...hung]) if (!list.includes(x) && !old[0].includes(x) && !old[1].includes(x)) { big.drop(o.id); hung.delete(x); } let n = 0; const A = G.duo.a.pos, C = G.duo.b.pos; a.set(C.x - A.x, 0, C.z - A.z); if (a.lengthSq() < .04) a.set(1, 0, 0); const front = V(-a.z, 0, a.x).normalize(); if (front.z < 0) front.negate();
    if (pair.photo) return line(list);
    const tail = [...old[0], ...old[1], ...list.slice(0, Math.max(0, list.length - 3))]; list = list.slice(-3); list.forEach((x, j) => { x.u = (j + 1) / (list.length + 1); });
    for (const x of list) { const T = THINGS[x.kind]; if (!T || !x.pos) continue; let o = hung.get(x); if (!o) { x.handle?.hide?.(); o = { id: big.make(x.kind), t: 0, f: front.clone(), a: V(), da: V(), v: V(), lv: V(), sp: 0, dsp: 0, k: hung.size }; hung.set(x, o); } o.t += dt; const pop = o.t < .5 ? Math.max(.05, outBack(o.t / .5)) : 1, s = .78, hook = x.hook || G.duo.mid; b.copy(hook).sub(x.pos); if (b.lengthSq() < .01) b.copy(UP); b.normalize(); o.f.lerp(front, 1 - Math.exp(-5 * dt)).normalize(); swing(x, o, dt); b.addScaledVector(o.a, .9).normalize(); look(b, o.f, q); q.multiply(q2.setFromAxisAngle(UP, o.sp)); p.copy(x.pos).addScaledVector(b, -.9 - (T[1] - 1) * .35); big.put(o.id, p, q, s * pop); c.copy(p).addScaledVector(b, T[1] * s * .97); const len = c.distanceTo(hook); if (n < 24 && b.dot(a.copy(hook).sub(c)) > .05) { q2.setFromUnitVectors(UP, a.normalize()); cords.setMatrixAt(n++, m.compose(c, q2, X.set(1.6, len, 1.6))); } }
    n = train(tail, dt, n); cords.count = n; cords.instanceMatrix.needsUpdate = true;
  }
  // more than three: the older ones trail behind the two on a string, like tin cans behind a wedding car
  function train(tail, dt, n) {
    let prev = c.copy(pair.mid), first = true; const h = Math.min(dt, 1 / 30); for (let i = tail.length; i--;) {
      const x = tail[i], T = THINGS[x.kind]; if (!T) continue; let o = hung.get(x); if (!o) { x.handle?.hide?.(); o = { id: big.make(x.kind), t: 9, f: V(0, 0, 1) }; hung.set(x, o); } if (!o.p) { o.p = V().copy(x.pos || prev); o.vv = V(); o.roll = 0; o.up = V(0, 1, 0); o.gd = 0; }
      const len = first ? 2.6 : 1.75; o.vv.y -= 22 * h; o.p.addScaledVector(o.vv, h); a.subVectors(o.p, prev); const l = a.length() || 1; if (l > 30) { o.p.copy(prev); o.vv.set(0, 0, 0); } else if (l > len) { a.divideScalar(l); o.p.copy(prev).addScaledVector(a, len); const out = o.vv.dot(a); if (out > 0) o.vv.addScaledVector(a, -out); o.vv.addScaledVector(a, -(l - len) / Math.max(h, 1e-3) * .55); o.vv.clampLength(0, 34); }
      const g = G.physics.groundAt(o.p.x, o.p.y + 1.6, o.p.z, 3.2), on = g?.point && o.p.y <= g.point.y + .02; if (on) { o.p.y = g.point.y; const sp = Math.hypot(o.vv.x, o.vv.z); if (o.vv.y < -5) { G.fx.dust?.(o.p, 4, .6); if (o.vv.y < -9) knock(x, o.p); } o.vv.y = sp > 3 && (o.gd -= dt) < 0 ? (o.gd = .3 + Math.random() * .5, 2.4 + sp * .16) : Math.max(0, -o.vv.y * .22); const fr = Math.exp(-3 * h); o.vv.x *= fr; o.vv.z *= fr; }
      b.subVectors(prev, o.p).normalize(); const tilt = on ? .28 : .85; o.up.lerp(p.copy(UP).lerp(b, tilt).addScaledVector(o.f, on ? Math.sin(G.time.t * 13 + i) * Math.min(.3, o.vv.length() * .03) : 0).normalize(), 1 - Math.exp(-10 * dt)).normalize(); p.set(b.x, 0, b.z); if (p.lengthSq() > .02) o.f.lerp(p.normalize(), 1 - Math.exp(-6 * dt)).normalize(); look(o.up, o.f, q); big.put(o.id, o.p, q, T[0] === 'ours' ? .58 : 1.05); a.copy(o.p).addScaledVector(o.up, T[1] * .3); if (n < 24) { const L2 = a.distanceTo(prev); q2.setFromUnitVectors(UP, p.subVectors(prev, a).normalize()); cords.setMatrixAt(n++, m.compose(a, q2, X.set(1.5, L2, 1.5))); } prev = (o.top ??= V()).copy(a); first = false; }
    return n;
  }
  // each hangs like a thing with weight: it lags, overshoots, turns on its string, and knocks into the next one
  let bang = 0; function swing(x, o, dt) {
    o.v.copy(x.vel || o.v); a.copy(o.v).sub(o.lv).divideScalar(Math.max(dt, 1e-3)).clampLength(0, 80); o.lv.copy(o.v); const jerk = a.length(); o.da.addScaledVector(c.copy(a).multiplyScalar(-.012).addScaledVector(o.v, -.03).sub(o.a), 42 * dt).multiplyScalar(Math.exp(-1.6 * dt)); o.da.x += Math.sin(G.time.t * 1.7 + o.k * 2) * .25 * dt; o.a.addScaledVector(o.da, dt).clampLength(0, .75); o.dsp += ((o.v.x * .02 * (o.k % 2 ? 1 : -1)) - o.sp * 9) * dt; o.dsp *= Math.exp(-.8 * dt); o.sp += o.dsp * dt * 3; bang -= dt / Math.max(1, hung.size);
    for (const [y, r] of hung) if (r.k > o.k && y.pos && bang < 0) { const d = y.pos.distanceTo(x.pos); if (d < 1.5 && (o.v.distanceTo(r.v) > 2.5 || jerk > 45)) { bang = .35; o.dsp += 5; r.dsp -= 5; c.copy(x.pos).sub(y.pos).setY(0).normalize(); o.da.addScaledVector(c, 3); r.da.addScaledVector(c, -3); knock(x, c.copy(x.pos).lerp(y.pos, .5)); break; } } if (jerk > 60 && bang < 0) { bang = .45; o.dsp += (Math.random() < .5 ? -4 : 4); knock(x, x.pos); }
  }
  function knock(x, at) { const p2 = V().copy(at); G.events.emit('ours:bang', { kind: x.kind, pos: p2 }); if (!G.fx?.add) return; if (x.kind === 'piano') for (let i = 0; i < 7; i++) G.fx.add('bit', p2, V((Math.random() - .5) * 6, 3 + Math.random() * 4, (Math.random() - .5) * 6), .22, i % 3 ? 0xfff4de : 0x241a2c, .9, { g: 16, d: .6, flip: true, w: 12 }); else if (x.kind === 'bath') G.fx.splash(p2, 9); else G.fx.stars(p2, 4, .6); }
  // for the photograph everything that is OURS stands between them, big things behind, nobody hidden
  function line(list) { const P = D.photo; cords.count = 0; if (!P) return; const l = list.filter(x => THINGS[x.kind]).sort((x, y) => THINGS[y.kind][1] - THINGS[x.kind][1]), n = l.length; l.forEach((x, i) => { let o = hung.get(x); if (!o) { o = { id: big.make(x.kind), t: 9, f: V(0, 0, 1) }; hung.set(x, o); } const back = i < Math.ceil(n / 2) && n > 2, row = back ? Math.ceil(n / 2) : n > 2 ? n - Math.ceil(n / 2) : n, j = back ? i : n > 2 ? i - Math.ceil(n / 2) : i, off = row > 1 ? (j / (row - 1) - .5) * (P.spread - (back ? .4 : 1.9)) : 0; p.copy(P.centre).addScaledVector(P.side, off).addScaledVector(P.dir, back ? 1.9 : .15); a.copy(P.dir).negate(); look(UP, a.applyAxisAngle(UP, (j % 2 ? .3 : -.3)), q); big.put(o.id, p, q, back ? .95 : .72); }); }
  return D;
}
