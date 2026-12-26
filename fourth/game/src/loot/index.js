// Loot. (Knox)  Small things go to whoever is FLYING. Big things are OURS and come only when both hold on. No numbers: you wear it.
//   A small thing touched on foot does not come: it hops out of your fingers and looks up. The way to it is through the air, and somebody has to throw you.
import * as THREE from 'three';
import { SMALL, OURS, THING } from './things.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, UP = V(0, 1, 0);
export const AIR = new Set(['swung', 'fly', 'sail', 'tumble']);
export default function create(G) {
  const L = { snatch: e => take(e), wear: [[], []], total: [0, 0], ours: [], placed: [], loose: [], THING, SMALL, OURS, spawn, give, both, drop, score, fling, visible: () => vis, reach: 1.7, oursReach: 5, need: .45 }, vis = [], a = V(), b = V(), c = V(); const quiet = [0, 0]; let t = 0, seed = 1, bag = [], bagO = [];
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, shuffle = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const next = kind => { if (kind === 'ours') { if (!bagO.length) bagO = shuffle(OURS).filter(q => !L.ours.some(o => o.id === q.id) && !L.placed.some(o => o.id === q.id && !o.gone)); let q; do q = bagO.pop(); while (q && (L.ours.some(o => o.id === q.id) || L.placed.some(o => o.id === q.id))); return q; } for (let k = 0; k < 40; k++) { if (!bag.length) bag = shuffle(SMALL); const q = bag.pop(); if (k > 28 || !L.placed.some(e => e.id === q.id) && !L.wear.some(l => l.some(w => w.id === q.id))) return q; } };

  // ---- stand-ins until Pip's things are there: right size, right colour, wrong shape
  const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(.5, .5, 1, 14), col = [0xf6c945, 0xfdf6e3, 0xf08a5d, 0x7cc6a0], mats = new Map(), mat = k => mats.get(k) || mats.set(k, new THREE.MeshStandardMaterial({ color: col[k % 4], roughness: .8 })).get(k);
  const SIZE = { piano: [2.6, 1.3, 1.9], venus: [.9, 2.5, .8], bicycle: [1.9, 1.1, .3], arch: [2.6, 2.7, .5], boat: [3.2, .9, 1.4], bear: [1.4, 2.2, 1.2], drum: [1.7, 1.7, .8], bath: [2.1, 1, 1], sofa: [2.4, 1, 1] };
  function standIn(q) { const o = new THREE.Group(), s = SIZE[q.id] || (q.slot === 'head' ? [.75, .5, .75] : q.slot === 'belly' ? [1.1, .5, 1.1] : [.5, .5, .5]), i = Object.keys(THING).indexOf(q.id), m = new THREE.Mesh(q.slot === 'head' || q.slot === 'belly' ? cyl : box, mat(i)); m.scale.set(...s); m.position.y = s[1] / 2; m.castShadow = true; o.add(m); return o; }
  // Pip hands out pooled handles {set(pos, quat, scale), hide()}; without one it is a box of the right size
  function body(q) { const h = G.chars?.thing?.(q.id); if (h?.set && !h.isObject3D) return { h, show(p, r, k = 1) { h.set(p, r, k); }, hide() { h.hide(); } }; const o = h?.isObject3D ? h : standIn(q); let on = false; return { o, show(p, r, k = 1) { if (!on) { G.scene.add(o); on = true; } o.position.copy(p); o.quaternion.copy(r); o.scale.setScalar(k); }, hide() { if (on) G.scene.remove(o); on = false; } }; }

  // ---- things in the world
  // two big things never share a spot, and none sits on a fountain
  function room(pos) { const f = (G.game.level.places || []).find(p => p.name === 'fountain')?.pos, free = p => !L.placed.some(e => e.kind === 'ours' && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 7.5) && !(f && Math.hypot(f.x - p.x, f.z - p.z) < 1) ; if (free(pos)) return pos; for (const r of [8, 11, 14, 18]) for (let k = 0; k < 10; k++) { const w = k * .628 + r, x = pos.x + Math.sin(w) * r, z = pos.z + Math.cos(w) * r, g = G.physics.groundAt(x, pos.y + 3, z, 5); if (!g?.point || Math.abs(g.point.y - pos.y) > 1.2 || g.object?.userData?.bounce) continue; const q = V(x, g.point.y, z); if (free(q)) return q; } return null; }
  function spawn(def) { const q = def.id ? THING[def.id] : next(def.kind || 'small'); if (!q) return null; if (THING[q.id].kind === 'ours' && !def.vel) { const p = room(def.pos); if (!p) return null; def = { ...def, pos: p }; } const e = { ...q, kind: q.kind || THING[q.id].kind, pos: V().copy(def.pos), home: V().copy(def.pos), vel: V(), t: rnd() * 6, hopT: 0, tug: 0, gone: false, loose: !!def.vel, body: null, from: def.from || null, by: null, wait: def.wait || 0 }; if (def.vel) e.vel.copy(def.vel); e.body = body(q); L.placed.push(e); return e; }
  function take(e, keep) { e.gone = true; if (!keep) e.body.hide(); const k = L.placed.indexOf(e); if (k >= 0) L.placed.splice(k, 1); if (e.spot) e.spot.free = t + 40; }
  // a thing on its way through the air: thrown from the terrace, knocked out of a rival's arms. It lands, bounces once and stays
  function fling(id, pos, vel, from) { return spawn({ id: typeof id === 'string' ? id : undefined, kind: 'small', pos, vel, from, wait: .25 }); }

  function give(i, e) { const id = typeof e === 'string' ? e : e.id, q = THING[id], w = { id, kind: id, slot: q.slot, handle: typeof e === 'string' ? body(q) : e.body, n: L.wear[i].length, at: G.time.t }; L.wear[i].push(w); L.total[i]++; if (typeof e !== 'string') take(e, true);
    // hats pile up, five of them; everywhere else there is room for one, and the old one goes flying. Finders keepers
    const twin = L.wear[i].find(x => x.id === id && x !== w); if (twin) shed(i, twin); const same = L.wear[i].filter(x => x.slot === q.slot); if (same.length > (q.slot === 'head' ? 5 : 1)) shed(i, same[0]);
    w.h = w.handle.h || null; const p = (i ? G.duo.b : G.duo.a).pos; G.events.emit('loot', { i, thing: w, id, pos: p.clone(), n: L.wear[i].length }); return w; }
  function both(e) { const id = typeof e === 'string' ? e : e.id, q = THING[id], o = { id, kind: id, load: q.load, drop: q.drop, at: G.time.t, pos: V(), vel: V(), handle: typeof e === 'string' ? body(q) : e.body, u: .5 }; o.h = o.handle.h || null; if (typeof e !== 'string') { o.pos.copy(e.pos).y += 1; take(e, true); } else o.pos.copy(G.duo.mid); L.ours.push(o); L.ours.forEach((x, k) => { x.u = (k + 1) / (L.ours.length + 1); }); G.duo.arm.load = Math.min(1.6, L.ours.reduce((s, x) => s + x.load * .5, 0)); G.events.emit('ours', { thing: o, id, pos: o.pos.clone(), n: L.ours.length }); return o; }
  function shed(i, w) { const k = L.wear[i].indexOf(w); if (k < 0) return null; L.wear[i].splice(k, 1); w.handle.hide(); const p = (i ? G.duo.b : G.duo.a).pos, r = rnd() * 6.283, e = fling(w.id, V(p.x, p.y + 2.4, p.z), V(Math.sin(r) * 5, 8, Math.cos(r) * 5)); if (e) e.wait = 1.2; G.events.emit('loot:drop', { i, id: w.id }); return e; }
  // somebody lost his hat to a steward's friend: the last thing worn flies off, to be had again by whoever flies
  function drop(i) { return L.wear[i].length ? shed(i, L.wear[i][L.wear[i].length - 1]) : null; }

  L.levelStart = level => {
    seed = (G.game.seed || 1) % 2147483646 + 1; for (let i = 0; i < 5; i++) rnd(); bag = []; bagO = []; t = 0; since[0] = since[1] = 0; L.spots = (level.spots || []).map(s => ({ ...s, pos: V().copy(s.pos), free: 0 }));
    if (!L.spots.length) for (let i = 0; i < 18; i++) { const r = 8 + i * 1.3, w = i * 2.4, x = Math.sin(w) * r, z = Math.cos(w) * r, g = G.physics.groundAt(x, 60, z, 80), y = g?.point ? g.point.y : 0; L.spots.push({ pos: V(x, y + (i % 6 === 5 ? 0 : y > 2 ? .2 : 1.6 + (i % 3) * 1.2), z), kind: i % 6 === 5 ? 'ours' : 'small', height: y, free: 0 }); }
    const small = shuffle(L.spots.filter(s => s.kind !== 'ours')), big = shuffle(L.spots.filter(s => s.kind === 'ours')); small.filter(s => s.first).forEach(put); small.filter(s => !s.first).slice(0, Math.ceil(small.length * .55)).forEach(put); big.slice(0, 4).forEach(put);
  };
  // the Contessa wants something: it is put where you can get it, unless it is there already
  L.order = id => { const q = THING[id]; if (!q || L.placed.some(e => e.id === id) || L.ours.some(o => o.id === id) || L.wear.some(l => l.some(w => w.id === id))) return null; const m = G.duo.mid, f = L.spots.filter(s => (s.kind === 'ours') === (q.kind === 'ours') && s.free < t).map(s => ({ s, d: s.pos.distanceTo(m) })).filter(x => x.d > 14).sort((x, y) => x.d - y.d); const s = f[Math.min(f.length - 1, rnd() * 3 | 0)]?.s; if (!s) return null; const e = spawn({ id, pos: s.pos }); if (e) { e.spot = s; s.free = 1e9; e.wanted = true; } return e; };
  // presents out of the blue sky, round the two of you
  L.shower = n => { const m = G.duo.mid; for (let k = 0; k < n; k++) { const w = rnd() * 6.283, d = 2 + rnd() * 5; fling(null, V(m.x + Math.sin(w) * d, m.y + 13 + rnd() * 5, m.z + Math.cos(w) * d), V(0, -2, 0), 'wish'); } };
  // Nobody stays bare: on the first flight, and when somebody has caught nothing for a while, one of the guests throws a hat up into the path
  const since = [0, 0]; G.events.on('loot', e => { since[e.i] = t; }); G.events.on('fly', e => { const p = e.i ? G.duo.b : G.duo.a; if (G.game.state !== 'playing' || t - since[e.i] < (L.total[e.i] ? 26 : 0) || p.vel.length() < 6) return; const T = .55, x = p.pos.x + p.vel.x * T, y = p.pos.y + p.vel.y * T - 12 * T * T, z = p.pos.z + p.vel.z * T, q = fling(null, V(x, Math.max(y - 5, p.pos.y - 1), z), V(0, 0, 0), 'gift'); if (!q) return; q.vel.y = (y + .9 - q.pos.y) / T + 8 * T; q.wait = .1; q.reach = 2.9; since[e.i] = t - 14; G.events.emit('loot:gift', { i: e.i, pos: q.pos.clone(), id: q.id }); });
  const put = s => { const e = spawn({ kind: s.kind === 'ours' ? 'ours' : 'small', pos: s.pos }); if (e) { e.spot = s; s.free = 1e9; } return e; };
  L.levelEnd = () => { for (const e of L.placed) e.body.hide(); L.placed.length = 0; for (const w of [...L.wear[0], ...L.wear[1], ...L.ours]) w.handle.hide(); L.wear = [[], []]; L.total = [0, 0]; L.ours = []; vis.length = 0; if (G.duo) G.duo.arm.load = 0; };

  L.step = dt => {
    t += dt; const D = [G.duo.a, G.duo.b], play = G.game.state === 'playing';
    for (const p of D) { const I = G.input.p[p.i]; quiet[p.i] = I.hold.down || I.hop.down || Math.abs(I.move.x) + Math.abs(I.move.y) > .15 || I.world && Math.abs(I.world.x) + Math.abs(I.world.z) > .15 ? 0 : quiet[p.i] + dt; }
    for (const e of [...L.placed]) {
      e.t += dt; e.wait -= dt; if (e.loose) { e.vel.y -= 16 * dt; e.pos.addScaledVector(e.vel, dt); const g = G.physics.groundAt(e.pos.x, e.pos.y + 1, e.pos.z, 1.1 + Math.max(0, -e.vel.y * dt)); if (g?.point && e.vel.y < 0) { e.pos.y = g.point.y; if (e.vel.y < -5) { e.vel.set(e.vel.x * .5, -e.vel.y * .35, e.vel.z * .5); G.events.emit('loot:bounce', { pos: e.pos.clone(), id: e.id }); } else { e.loose = false; e.vel.set(0, 0, 0); e.home.copy(e.pos).y += 1; } } if (e.pos.y < (G.game.level.killY ?? -20)) { take(e); continue; } }
      else if (e.hopT > 0) { e.hopT -= dt; } if (!play || e.wait > 0) continue;
      if (e.kind === 'small') for (const p of D) { a.copy(p.pos).y += .9; const d = a.distanceTo(e.pos), air = AIR.has(p.state) || e.foot && !p.held; /* flowers for the runway may be picked up on foot */ if (air && d < (e.reach || L.reach) + (G.save.data.settings.assist?.[p.i] ? .8 : 0)) { give(p.i, e); break; } if (!air && !p.planted && d < 1.2 && e.hopT <= 0 && !e.loose) { e.hopT = .7; G.events.emit('loot:tease', { i: p.i, id: e.id, pos: e.pos.clone() }); } }
      else { // OURS: both near, both holding. One alone makes it rock, so the other one sees what is wanted
        // ONE of you is at the thing and holds; the OTHER holds too, wherever they are, even in mid swing: you are joined, after all. A hold lasts three seconds as a grip,
        // so nobody has to press in the same instant, and somebody who put the pad down counts as holding on.
        let near = 0, on = 0, who = -1; e.grip ||= [0, 0]; const at = D.map(p => Math.hypot(p.pos.x - e.pos.x, p.pos.z - e.pos.z) < L.oursReach && Math.abs(p.pos.y - e.pos.y) < 2.5); near = at[0] + at[1]; e.at = at;
        for (const p of D) { const down = G.input.p[p.i].hold.down, i = p.i; if (at[i] && down) e.grip[i] = 3; else if (near && !at[i] && down && e.grip[1 - i] > 0) e.grip[i] = 3; else if (quiet[i] > 5 && e.grip[1 - i] > 2.5) e.grip[i] = .2; else e.grip[i] = near ? Math.max(0, e.grip[i] - dt) : 0; if (e.grip[i] > 0) { on++; if (who < 0 || at[i]) who = i; } }
        // Whoever holds first must not sling the other one away: beside a big thing the arm waits two and a half seconds for the second pair of hands to run over, then it swings as ever.
        // Set BEFORE anybody holds, because the sling starts in the very step of the hold.
        if (near) { const h = D.find(p => p.planted); if (!h || h.stateTime < 2.6) for (const p of D) if (!p.planted && (p.grounded || p.state === 'hop') && p.state !== 'swung') p.shot = Math.max(p.shot || 0, .06); }
        const was = e.tug; e.near = near; e.on = on; e.tug = clamp(e.tug + (on === 2 ? dt / L.need : -dt * 2), 0, 1); if (on === 1 && (e.askT = (e.askT || 0) - dt) <= 0) { e.askT = 1.2; G.events.emit('ours:ask', { i: who, other: 1 - who, id: e.id, pos: e.pos.clone() }); } if (was < 1 && e.tug >= 1) both(e); }
    }
    // what is taken comes back somewhere else after a while, so nobody ever searches an empty town
    if (play && (L.refill = (L.refill || 0) - dt) <= 0) { L.refill = 3; const n = L.placed.filter(e => e.kind === 'small').length, want = Math.ceil(L.spots.filter(s => s.kind !== 'ours').length * .6); if (n < want) { const f = L.spots.filter(s => s.kind !== 'ours' && s.free < t && D.every(p => p.pos.distanceTo(s.pos) > 14)); if (f.length) put(f[rnd() * f.length | 0]); } const big = L.placed.filter(e => e.kind === 'ours').length; if (big < 5 && L.ours.length < 8) { const m = G.duo.mid, f = L.spots.filter(s => s.kind === 'ours' && s.free < t && D.every(p => p.pos.distanceTo(s.pos) > 12)).sort((x, y) => x.pos.distanceToSquared(m) - y.pos.distanceToSquared(m)); if (f.length) put(f[Math.min(f.length - 1, rnd() * 3 | 0)]); } }
    // OURS hang on the arm like washing: a weight on a short string that is always a little late
    const P = G.duo.arm.points, n = P.length - 1; for (const o of L.ours) { const x = o.u * n, k = Math.min(n - 1, Math.floor(x)); a.copy(P[k]).lerp(P[k + 1], x - k); b.set(a.x, a.y - o.drop, a.z); const w = 60 / (1 + o.load), dmp = 5; o.vel.addScaledVector(c.copy(b).sub(o.pos), w * dt).multiplyScalar(Math.exp(-dmp * dt)); o.pos.addScaledVector(o.vel, dt); if (o.pos.distanceTo(b) > 2.5) o.pos.lerp(b, .3); const g = G.physics.groundAt(o.pos.x, a.y + .5, o.pos.z, 4); if (g?.point && o.pos.y - 1 < g.point.y) o.pos.y += (g.point.y + 1 - o.pos.y) * Math.min(1, dt * 20); o.hook = (o.hook || V()).copy(a); }
  };
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), eu = new THREE.Euler();
  L.frame = () => {
    vis.length = 0; for (const e of L.placed) { vis.push(e); const small = e.kind === 'small', h = e.hopT > 0 ? Math.sin((.7 - e.hopT) / .7 * Math.PI) * 1.3 : 0; a.copy(e.pos); if (small && !e.loose) { a.y += Math.sin(e.t * 2.2) * .14 + h; eu.set(0, e.t * 1.1 + h * 5, 0); } else if (small) eu.set(e.t * 5, e.t * 3, 0); else { const s = e.on === 1 ? .12 : e.tug * .25; eu.set(Math.sin(e.t * 17) * s, 0, Math.sin(e.t * 21) * s); a.y += e.tug * .5; } e.body.show(a, q0.setFromEuler(eu), small ? 1.25 : 1); }
    if (G.chars?.wears || G.chars?.thing) return; /* from here on only stand-ins: Pip dresses the two and hangs up OURS */
    const A = G.duo.a.pos, B = G.duo.b.pos, yaw = Math.atan2(B.x - A.x, B.z - A.z) + Math.PI / 2; for (const o of L.ours) { a.copy(o.hook || o.pos).sub(o.pos).normalize(); if (a.lengthSq() < .5) a.copy(UP); q0.setFromUnitVectors(UP, a); q1.setFromAxisAngle(UP, yaw); q0.multiply(q1); o.handle.show(b.copy(o.pos).addScaledVector(a, -1), q0); }
    [G.duo.a, G.duo.b].forEach((p, i) => { let y = i ? 2.3 : 1.3; for (const w of L.wear[i]) { const hd = w.slot === 'head'; w.handle.show(a.set(p.pos.x, p.pos.y + (hd ? y : w.slot === 'belly' ? .7 : 1.2), p.pos.z), q0.setFromAxisAngle(UP, p.yaw)); if (hd) y += .42; } });
  };
  // For the photograph: OURS first and biggest, then one line each. No winner; `more` is only for those who ask
  const WORD = ['no', 'one', 'two', 'three', 'four', 'five'];
  function score() {
    const hats = L.wear.map(l => l.filter(w => w.slot === 'head').length), o = L.ours; let said = null;
    const line = i => { const l = L.wear[i]; if (!l.length) return 'did all the throwing, and looks wonderful'; if (hats[i] >= 3 && hats[i] > hats[1 - i]) return `wore ${WORD[hats[i]]} hats at once and would do it again`; const u = l.filter(w => w.id !== said && !L.wear[1 - i].some(x => x.id === w.id)), a = u.length ? u : l.filter(w => w.id !== said), b = a.length ? a : l, w = b[(G.game.seed + i * 3) % b.length]; said = w.id; return THING[w.id].line; };
    const also = o.slice(0, -1).map(x => THING[x.id].name), ours = !o.length ? 'nothing big enough for two. There is always tomorrow' : o.length > 5 ? 'a complete household, except for the house' : THING[o[o.length - 1].id].line + (also.length ? '. Also, ' + (also.length > 1 ? also.slice(0, -1).join(', ') + ' and ' : '') + also[also.length - 1] : ''), lines = [line(0), line(1)];
    return { ours: o.map(x => THING[x.id].name), wear: L.wear.map(l => [...l].reverse().map(w => THING[w.id].name)), lines: { ours, wear: lines }, ids: { ours: o.map(x => x.id), wear: L.wear.map(l => l.map(w => w.id)) }, wishes: (G.day?.wishes?.done || []).map(w => ({ ...w })), total: [...L.total], more: L.total[0] === L.total[1] ? null : L.total[0] > L.total[1] ? 0 : 1, throws: G.game.stats.throws, catches: G.game.stats.catches };
  }
  return L;
}
