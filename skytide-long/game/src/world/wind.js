// THE WIND OF THE WOOD OF MASTS (Dov). When Tolly rings, the wind turns, and the wood turns with it. Two states, nothing else: it blows ALONG the way or ACROSS it.
// Only awake in a place whose level file says  wind: true  (and, if the way does not run to -z,  windYaw: r). Everywhere else nothing is heard, nothing moves, G.wind.on is false.
//   G.wind = { on, along: bool, k: 0 along .. 1 across (swings a little past), turn(by, pos), strike: { t, pos, by } = the last turn, at(pos, along) = how far a thing at pos stands in its wind, 0..1 }
//   event 'wind:turn' { along, pos, by: 'ring' | 'buoy' | ... }
// WHAT TURNS IT: every ring of his, once: a gong, a creature, a drop on the ground. Not a throw into the air, not a hoop, not putting the bell down. At most once in .3 s.
// IT RUNS OUTWARDS from where it rang, 90 m a second: what is near turns at once, the far masts a moment later.
// THINGS (K.entity), all grey:
//   { type: 'yard', pos: [x, y top of the beam at the mast, z], yaw: where its tip points while the wind is ALONG (0 = +z, PI/2 = +x), turn: 1 | -1, arm: [-2, 8] metres behind and before the mast, w: .9, carry: [...] }
//        ACROSS it points to yaw + turn * PI/2. One walks on it, jumps through it from below, is carried by it, never struck by it. The mast is the level's.
//        carry: { type: 'hoop' | 'gong', at: metres along the arm, down: metres below the top of the beam (hoop 2.4, gong 2.6), ...what the thing itself takes (id, r, bounce) }
//   { type: 'sail', pos: middle of the cloth, yaw: where it throws, w: 5, d: 4.5, along: true = full while the wind is ALONG, up: 7 metres up, on: 9 metres a second on }   slack one falls through it
//   { type: 'gust', pos, to, r: 3.5, along }   a lane of wind from pos to `to`; whoever flies along in it gets a third further
//   { type: 'buoy', pos: at the water line, beat: 4, reach: 45 }   strikes by itself while he is within reach; all of them on one clock
import * as THREE from 'three';
import { spars } from './spar.js';
import { launchSpeed } from '../player/metrics.js'; import { cloth } from '../art/sailcloth.js';
export const WIND = { w: 7.3, z: .7, rest: .3, run: 90, cap: 3, gust: 1.2 };   // spring: a quarter in about .45 s with 4% past; seconds between two turns; metres a second it spreads; the most a turning beam gives to a jump; what a lane adds
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), toV = p => Array.isArray(p) ? V(...p) : p.clone(), H = Math.hypot, cl = (v, a, b) => Math.min(b, Math.max(a, v)), Q = Math.PI / 2, UP = V(0, 1, 0);
export default function createWind(G) {
  const T = WIND, things = new Set(), S = G.spawners, off = [], wood_ = spars(G); let last = -9, t = 0, base = Math.PI, whole = null, streaks = null;
  const spring = pos => { const s = { k: W.along ? 0 : 1, v: 0, goal: W.along ? 0 : 1, wait: 0, to: 0, set(d) { s.to = W.along ? 0 : 1; s.wait = d; }, at: pos, step(dt) { if (s.goal !== s.to && (s.wait -= dt) <= 0) s.goal = s.to; s.v += (T.w * T.w * (s.goal - s.k) - 2 * T.z * T.w * s.v) * dt; s.k += s.v * dt; if (Math.abs(s.goal - s.k) < 1e-4 && Math.abs(s.v) < 1e-3) { s.k = s.goal; s.v = 0; } } }; s.to = s.goal; return s; };
  const W = {
    on: false, along: true, get k() { return whole ? whole.k : 0; }, strike: { t: -9, pos: V(), by: null }, things,
    get yaw() { return base - Q * W.k; },
    turn(by = 'ring', pos = G.player?.pos) {
      if (!W.on || t - last < T.rest) return false; last = t; W.along = !W.along; W.strike.t = t; W.strike.pos.copy(pos); W.strike.by = by; whole.set(0); for (const o of things) o.s?.set(Math.min(.5, o.s.at.distanceTo(pos) / T.run));
      G.events.emit('wind:turn', { along: W.along, pos: pos.clone(), by }); G.audio?.sfx?.('swish', { pos, gain: by === 'buoy' ? .5 : .9 }); return true;
    },
    start(l) { W.stop(); if (!l.wind) return; W.on = true; W.along = true; t = 0; last = -9; base = l.windYaw ?? Math.PI; whole = spring(V()); off.push(G.events.on('ring', e => { if (e.kind !== 'air' && e.kind !== 'put' && e.kind !== 'bump') W.turn('ring', e.pos); })); },
    stop() { W.on = false; for (const f of off.splice(0)) f(); things.clear(); wood_.stop(); whole = null; if (streaks) { streaks.removeFromParent(); streaks.geometry.dispose(); streaks = null; } },
    step(dt) { if (!W.on) return; t += dt; whole.step(dt); for (const o of things) { o.s?.step(dt); o.move?.(dt); } },
    frame(dt) { if (W.on) blow(dt); },
  };
  const M = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...o }), box = (g, w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const need = () => { if (!W.on) console.warn('wind: this place has no  wind: true'); };
  const gone = o => () => { things.delete(o); if (o.spar >= 0) wood_.drop(o.spar); if (o.mover) G.physics.removeMover(o.mover); if (o.kids) for (const c of o.kids) { c.e.dispose?.(); c.e.object.removeFromParent(); if (c.e.target) G.targets.remove(c.e.target); } };
  // a beam on a mast
  S.yard = d => {
    need(); const pos = toV(d.pos), arm = d.arm || [-(d.len || 12) / 2, (d.len || 12) / 2], w = d.w || .9, L = arm[1] - arm[0], sign = d.turn || 1, yaw = d.yaw || 0, g = new THREE.Group(), wood = M(0x9a8468), dark = M(0x5b4c40), s = spring(pos), kids = [];
    const beam = box(g, w, .5, L, 0, -.25, (arm[0] + arm[1]) / 2, wood), spar = wood_.add({ pos, arm, w }); beam.visible = false;   // the beam is what one stands on, plain and unseen; what one sees of it, pale tips and all, is IDA's, all yards in one draw (spar.js)
    let moving = false; beam.userData.surface = 'wood'; g.position.copy(pos);
    const flag = new THREE.Mesh(new THREE.ConeGeometry(.42, 2.6, 4).rotateX(Q).translate(0, 0, 1.3), M(0xe8705a)); flag.scale.x = .12; flag.position.copy(pos); flag.position.y += d.top ?? 3.4; const world = new THREE.Group(); world.add(g, flag);
    for (const c of d.carry || []) { const down = c.down ?? (c.type === 'gong' ? 2.6 : 2.4), p = V(pos.x, pos.y - down, pos.z), e = c.type === 'gong' ? gong({ ...c, pos: p }) : S.hoop({ ...c, pos: p, pole: [1, 0], down: 0 }); if (c.type !== 'gong') for (const m of e.object.children.slice(1)) { e.object.remove(m); m.geometry.dispose(); } const top = c.type === 'gong' ? c.r || .95 : .9; box(g, .1, down - top - .3, .1, 0, -.4 - (down - top - .4) / 2, c.at, dark); e.target.carry = V(); kids.push({ e, at: c.at, down }); world.add(e.object); }
    const o = { s, kids, pos, spar, get angle() { return yaw + sign * Q * s.k; }, mover: null, move(dt) {
      const a = o.angle; g.rotation.y = a; wood_.turn(spar, a); if (s.k !== s.goal && Math.abs(s.v) > 1.5) moving = true; else if (moving && Math.abs(s.k - s.goal) < .05) { moving = false; const l = G.player.pos.distanceTo(pos); if (l < 34) { G.audio?.sfx?.('land', { pos, gain: 1.1 }); G.cam?.shake?.(.14 * (1 - l / 34), .14); } }   // the wood comes to a stop: one hears and feels that it weighs something
      const x = Math.sin(a), z = Math.cos(a);
      for (const c of kids) { const q = c.e.target.pos, X = pos.x + x * c.at, Z = pos.z + z * c.at; if (dt > 0) c.e.target.carry.set((X - q.x) / dt, 0, (Z - q.z) / dt); q.set(X, pos.y - c.down, Z); c.e.object.position.copy(q); if (c.e.face) c.e.object.rotation.y = a + c.e.face; c.e.step?.(dt); }
    } };
    o.move(0); g.updateMatrixWorld(true); o.mover = G.physics.addMover({ object: g, colliders: [beam], velocity: V(), oneWay: true, cap: T.cap }); things.add(o); let fy = W.yaw;
    return { object: world, yard: o, mover: o.mover, frame(dt) { fy = W.yaw + Math.sin(G.time.t * 5 + pos.x) * .09; flag.rotation.y = fy; const near = Math.min(1, Math.max(0, (G.camera.position.distanceTo(flag.position) - 3.4) / 2.6)); flag.visible = near > .02; flag.scale.set(.12 * near, near, near); /* a pennant right before the glass draws itself in (Pip) */ for (const c of kids) c.e.frame?.(dt); }, dispose: gone(o) };
  };
  // the gong of 1.0 as a thing that can be carried (props.js keeps the place of its own to itself)
  function gong(d) {
    const pos = toV(d.pos), r = d.r || .95, object = new THREE.Group(), sw = new THREE.Group(), g = G.chars.gong({ r }); sw.position.y = r + .6; g.object.position.y = -(r + .6); sw.add(g.object); object.add(sw); let a = 0, v = 0;
    const target = G.targets.add({ pos, radius: r, kind: 'gong', bounce: d.bounce ?? 1, id: d.id, onRing() { g.ring(1); v += 7; G.events.emit('gong', { id: d.id, pos }); } });
    return { object, target, face: Q, dispose() { g.dispose?.(); }, step(dt) { v += (-a * 60 - v * 1.8) * dt; a += v * dt; }, frame() { sw.rotation.x = a * .8; object.visible = !G.twins?.gong(g, pos.distanceTo(G.camera.position)); } };   // from 14 m on drawn with all the others (Rae, art/thin.js)
  }
  // cloth: full it throws, slack it only hangs there
  S.sail = d => {
    need(); const pos = toV(d.pos), w = d.w || 5, D = d.d || 4.5, yaw = d.yaw ?? base, fx = Math.sin(yaw), fz = Math.cos(yaw), full = d.along === false ? 1 : 0, up = launchSpeed(d.up ?? 7), on = d.on ?? 9, tilt = .32, g = new THREE.PlaneGeometry(w, D, 12, 8).rotateX(-Q), P0 = g.attributes.position.array.slice(), web = cloth(pos.x * .31 + pos.y * .7 + pos.z * .13), mat = M(0xf2ead8, { side: THREE.DoubleSide, map: web, emissiveMap: web, emissive: 0xf4f2ff, emissiveIntensity: 0 }), mesh = new THREE.Mesh(g, mat), object = new THREE.Group(), dark = M(0x5b4c40), s = spring(pos); let cool = 0, dip = 0, dv = 0, was = 9;
    object.add(mesh); object.position.copy(pos); object.rotation.y = yaw; mesh.castShadow = mesh.receiveShadow = true; const back = tilt * D / 2; box(object, w + .8, .22, .22, 0, back + .05, -D / 2, dark);
    const o = { s, get full() { return cl(1 - Math.abs(s.k - full), 0, 1); }, move(dt) {
      cool -= dt; dv += (-dip * 260 - dv * 10) * dt; dip += dv * dt; const P = G.player, x = P.pos.x - pos.x, z = P.pos.z - pos.z, lz = x * fx + z * fz, lx = x * fz - z * fx, h = P.pos.y - (pos.y - lz * tilt), before = was; was = h;
      if (cool > 0 || o.full < .6 || Math.abs(lx) > w / 2 + .35 || Math.abs(lz) > D / 2 + .35 || P.vel.y > 1 || h > .15 || before < -.1 || !['air', 'jump', 'flutter', 'ring', 'bounce', 'slam', 'longjump', 'throw', 'wall', 'hurt'].includes(P.state)) return;
      cool = .3; dv = -8; P.pos.y = pos.y - lz * tilt + .1; const go = Math.max(on, Math.min(16, P.vel.x * fx + P.vel.z * fz)), side = (P.vel.x * fz - P.vel.z * fx) * .4; P.launch(V(fx * go + fz * side, up, fz * go - fx * side), { state: 'bounce' }); G.audio?.sfx?.('spring', { pos }); G.events.emit('sail:throw', { pos });
    } }; things.add(o);
    return { object, sail: o, target: null, frame() { const f = o.full, A = g.attributes.position.array; for (let i = 0; i < A.length; i += 3) { const x = P0[i], z = P0[i + 2], u = (z + D / 2) / D, ed = 1 - (2 * x / w) ** 2, belly = Math.sin(u * Math.PI) * ed; const n = 1 - f, T = G.time.t, pl = Math.sin(x / w * 21 + pos.x); /* FULL: one round belly that breathes, taut. SLACK: it hangs from the yard in folds that swing (Vera). Only the picture: what throws is o.move */
        A[i] = x * (1 - n * .13 * u); A[i + 1] = back - (f * tilt + n * .86) * (u * D) + f * belly * (.50 + dip * .5 + .05 * Math.sin(T * 2.1 + pos.z)) + f * .035 * u * Math.sin(u * 8 - T * 7 + x * 1.3) - n * .1 + n * u * .10 * Math.sin(x * 1.1 + T * 1.3); A[i + 2] = -D / 2 + u * D * (f * (1 - .05 * ed * u) + n * .16) + n * u * (.24 * pl + .16 * Math.sin(T * 1.6 + x * .4 + pos.x)); } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); mat.color.setRGB(.38 + .82 * f, .39 + .83 * f, .50 + .78 * f); mat.emissiveIntensity = .55 * f * f; }, dispose: gone(o) };
  };
  // a lane of wind
  S.gust = d => {
    need(); const a = toV(d.pos), b = toV(d.to), dir = b.clone().sub(a), L = dir.length(), r = d.r || 3.5, own = d.along === false ? 1 : 0, s = spring(a.clone().lerp(b, .5)); dir.normalize(); const n = Math.round(L * 1.1), mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.06, .06, 2.2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false }), n), object = new THREE.Group(), R = Array.from({ length: n }, (_, i) => [i * 2.39996, Math.sqrt((i * .618) % 1) * r, (i * .381) % 1, .8 + (i * .77) % .5]), m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), dir), e1 = V(), e2 = V(), p = V(), one = V(1, 1, 1); mesh.frustumCulled = false; object.add(mesh); e1.crossVectors(Math.abs(dir.y) > .9 ? V(1, 0, 0) : UP, dir).normalize(); e2.crossVectors(dir, e1); let goal = 0;
    const o = { s, get blows() { return cl(1 - Math.abs(s.k - own), 0, 1); }, move(dt) {
      const P = G.player; p.copy(P.pos); p.y += .75; p.sub(a); const u = p.dot(dir), inn = u > -1 && u < L && p.addScaledVector(dir, -u).length() < r && !P.grounded && o.blows > .5 && !['zip', 'swing', 'slam', 'cine', 'dead', 'swim', 'throw'].includes(P.state); if (!inn) { if (P.state !== 'throw') goal = 0; return; }
      const v = P.vel.dot(dir); if (v < 3) return; if (!goal) { goal = Math.min(30, v * T.gust); G.events.emit('gust', { pos: P.pos.clone() }); } if (v < goal) P.vel.addScaledVector(dir, Math.min(goal - v, 60 * dt)); if (P.vel.y < 0) P.vel.y += 7 * dt;
    } }; things.add(o);
    return { object, gust: o, frame() { const f = o.blows; mesh.visible = f > .05; mesh.material.opacity = .5 * f; for (let i = 0; i < n; i++) { const [an, rr, u0, sp] = R[i], u = (u0 + G.time.t * 24 * sp / L) % 1; p.copy(a).addScaledVector(dir, u * L).addScaledVector(e1, Math.cos(an) * rr).addScaledVector(e2, Math.sin(an) * rr); one.setScalar(Math.sin(u * Math.PI)); mesh.setMatrixAt(i, m.compose(p, q, one)); } mesh.instanceMatrix.needsUpdate = true; }, dispose: gone(o) };
  };
  // the sea rings as well
  S.buoy = d => {
    need(); const pos = toV(d.pos), beat = d.beat || 4, reach = d.reach || 45, object = new THREE.Group(), iron = M(0xb5533c), dark = M(0x4a4450), lamp = M(0xffe7a0, { emissive: 0xffd27a, emissiveIntensity: .3 }), body = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.55, 1.1, 14).translate(0, .35, 0), iron); body.userData.surface = 'metal'; object.position.copy(pos); object.add(body); body.castShadow = true; for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const l = box(object, .14, 3.4, .14, x * .62, 2.5, z * .62, dark); l.rotation.set(-z * .16, 0, x * .16); } const bell = new THREE.Group(); bell.position.y = 3.7; bell.add(new THREE.Mesh(new THREE.CylinderGeometry(.3, .75, 1.1, 14, 1, false).translate(0, -.7, 0), M(0xd9a03c, { metalness: .5, roughness: .35 }))); object.add(bell); const light = new THREE.Mesh(new THREE.SphereGeometry(.34, 10, 8).translate(0, 4.4, 0), lamp); object.add(light); let rang = 9, was = null;
    const o = { s: null, near: false, left: beat, move(dt) { rang += dt; o.near = H(G.player.pos.x - pos.x, G.player.pos.z - pos.z) < reach; o.left = beat - t % beat; const n = Math.floor(t / beat); if (was !== null && n !== was && o.near) { rang = 0; W.turn('buoy', pos); G.audio?.sfx?.('greatbell', { pos, gain: .3 }); } was = n; } };
    object.updateMatrixWorld(true); o.mover = G.physics.addMover({ object, colliders: [body], velocity: V() }); things.add(o);
    return { object, buoy: o, frame() { const k = o.near ? cl(1 - o.left / 1.2, 0, 1) : 0; bell.rotation.x = rang < 3 ? Math.sin(rang * 9) * .7 * Math.exp(-rang * 1.4) : -k * .35; lamp.emissiveIntensity = .25 + k * 2.2 + (rang < .4 ? 3 * (1 - rang / .4) : 0); }, dispose: gone(o) };
  };
  // streaks round the lens: one sees where it blows without a word
  function blow(dt) {
    const N = 26, m = blow.m ||= new THREE.Matrix4(), q = blow.q ||= new THREE.Quaternion(), p = blow.p ||= V(), sc = blow.s ||= V(); if (!streaks) { if (!G.scene) return; streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(.035, .035, 3), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .28, depthWrite: false }), N); streaks.frustumCulled = false; streaks.at = Array.from({ length: N }, (_, i) => V((i * 7.3) % 44 - 22, (i * 3.7) % 14 - 4, (i * 11.9) % 44 - 22)); G.scene.add(streaks); }
    const y = W.yaw, x = Math.sin(y), z = Math.cos(y), c = G.player.pos; q.setFromAxisAngle(UP, y); streaks.at.forEach((a, i) => { a.x += x * 15 * dt; a.z += z * 15 * dt; const X = ((a.x - c.x) % 44 + 66) % 44 - 22, Z = ((a.z - c.z) % 44 + 66) % 44 - 22; p.set(c.x + X, c.y + 2 + a.y, c.z + Z); const f = Math.max(0, 1 - H(X, Z) / 22); sc.set(f, f, f); streaks.setMatrixAt(i, m.compose(p, q, sc)); }); streaks.instanceMatrix.needsUpdate = true;
  }
  W.spars = wood_; return W;
}
