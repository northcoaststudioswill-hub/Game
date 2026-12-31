/* FIGURES: one person, from bones to coat. people.makeFigure(spec, id) comes here; everybody in the game is one of these.
   The order of a step: what the pose says -> a change of pose is carried through, not cut (inertia) -> lean, landing, looking -> joints -> feet and hands
   find what they stand on and hold -> skin -> cloth. Nothing in live() makes garbage.
   See install.js for what a Figure promises, and README.md here for how to give somebody a body of their own. */
import * as THREE from 'three'; import { Mover, turnTo } from '../../core/game.js';
import { J, NJ, PARENT, Joints, makeRest } from './skeleton.js'; import { POSES, HANDS, NP, Y, GL, GR, finish } from './poses.js'; import { Feet, Hands, cadence } from './feet.js'; import { Fingers } from './hands.js'; import { Face } from './face.js'; import { Cloth } from './cloth.js'; import { Body } from './body.js'; import { kitBody } from './kit.js';
const { sin, cos, max, min, abs, PI, sqrt, exp } = Math, cl = (x, a, b) => x < a ? a : x > b ? b : x, ID = new THREE.Matrix4(), TAU = PI * 2;
const JOINTS = { hips: J.hips, chest: J.chest, head: J.head, handL: J.haL, handR: J.haR, footL: J.ftL, footR: J.ftR }, SIDE = { L: 0, R: 1, handL: 0, handR: 1 }, EASY = { edge: 1, idle: 1, still: 1, sit: 1, lean: 1, talk: 1, look_down: 1, look_up: 1, crouch: 1, down_sit: 1 };
/* the fifty-odd joints of a skinned mesh without fifty-odd objects in the scene: the matrices are ours */
class Bones extends THREE.Skeleton { constructor(S) { const b = new THREE.Bone(); super(Array.from({ length: NJ }, () => b), Array.from({ length: NJ }, () => ID)); this.from = S; } update() { this.boneMatrices.set(this.from.m); if (this.boneTexture) this.boneTexture.needsUpdate = true; } }
class Skin extends THREE.SkinnedMesh {
  constructor(g, m, S, B) { super(g || NONE, m || undefined); this.bindMode = 'detached'; this.S = S; this.bind(B, ID); this.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.1); }
  /* for anybody who asks where a point is: outlines, tests, a figure that is stopped */
  applyBoneTransform(i, v) { const g = this.geometry.attributes, m = this.S.m, x = v.x, y = v.y, z = v.z; let X = 0, Yy = 0, Z = 0; for (let k = 0; k < 4; k++) { const w = g.skinWeight.getComponent(i, k); if (!w) continue; const o = g.skinIndex.getComponent(i, k) * 16; X += w * (m[o] * x + m[o + 4] * y + m[o + 8] * z + m[o + 12]); Yy += w * (m[o + 1] * x + m[o + 5] * y + m[o + 9] * z + m[o + 13]); Z += w * (m[o + 2] * x + m[o + 6] * y + m[o + 10] * z + m[o + 14]); } return v.set(X, Yy, Z); }
  computeBoundingSphere() { } raycast() { }
}
/* render.mat, with the colour in the points. "vertex" is asked of the rendering department; until it is there the switch is thrown here, on a material only we have asked for */
export const paint = (render, spec) => { const m = render.mat({ ...spec, vertex: true }); if (m && m.isMaterial && !m.vertexColors) { m.vertexColors = true; m.needsUpdate = true; } return m; };

/* what a figure remembers of its own movement, in one row of numbers */
const PX = 0, PZ = 1, PYAW = 2, PF = 3, VX = 4, VZ = 5, TURN = 6, ACC = 7, FV = 8, SV = 9, SX = 10, SZ = 11, SVX = 12, SVZ = 13, BANK = 14, TIP = 15, DIP = 16, DIPV = 17, LYW = 18, LPT = 19, TYW = 20, TPT = 21;
/* how he is really moving, read off where he was. True if he was picked up and put down somewhere else */
function moving(c, Z, M, say, snap, fresh, dt) {
  let dx = M.x - Z[PX], dz = M.z - Z[PZ], dy = M.yaw - Z[PYAW]; dy -= TAU * Math.round(dy / TAU); const far = dx * dx + dz * dz > 1; if (far || snap) dx = dz = dy = 0; Z[PX] = M.x; Z[PZ] = M.z; Z[PYAW] = M.yaw; const vx = Z[VX] = dx / dt, vz = Z[VZ] = dz / dt, real = sqrt(vx * vx + vz * vz), sp = real > 0.08 ? min(real, 9) : say, sy = sin(M.yaw), cy = cos(M.yaw); c.tread = real < 0.02 && say > 0.2; let v = snap ? sp : c.v + (sp - c.v) * (1 - exp(-22 * dt)); if (v < 0.02) v = 0; c.v = v; let f = v, a = 0;
  if (real > 0.08) { c.wx = vx; c.wz = vz; f = vx * sy + vz * cy; a = vx * cy - vz * sy; c.rel = Math.atan2(a, f); if (abs(c.rel) > 0.4) c.side = c.rel > 0 ? 1 : -1; } else { c.wx = sy * v; c.wz = cy * v; c.rel = 0; } Z[TURN] = max(-10, min(10, dy / dt)); Z[ACC] = max(-50, min(50, (f - Z[PF]) / dt)); Z[PF] = Z[FV] = f; Z[SV] = a; return far || fresh;
}
/* lean into a turn, sit back from a stop, give at the knees on landing; and cloth and hair on joints, for people without real cloth: a sprung weight that lags */
function springs(e, Z, dt, snap) {
  if (snap) { for (let i = SX; i <= DIPV; i++) Z[i] = 0; return; } const turn = Z[TURN], tx = max(-0.55, min(0.55, Z[ACC] * 0.02)), tz = max(-0.6, min(0.6, -turn * 0.085 - Z[SV] * 0.05)); Z[SVX] += ((tx - Z[SX]) * 70 - Z[SVX] * 7.5) * dt; const sx = Z[SX] += Z[SVX] * dt; Z[SVZ] += ((tz - Z[SZ]) * 70 - Z[SVZ] * 7.5) * dt; const sz = Z[SZ] += Z[SVZ] * dt;
  const bank = Z[BANK] += (max(-0.3, min(0.3, -turn * Z[FV] * 0.017)) - Z[BANK]) * (1 - exp(-7 * dt)), tip = Z[TIP] += (max(-0.16, min(0.2, Z[ACC] * 0.007)) - Z[TIP]) * (1 - exp(-5 * dt)); Z[DIPV] += (-Z[DIP] * 150 - Z[DIPV] * 15) * dt; const dp = Z[DIP] = max(-0.2, min(1.1, Z[DIP] + Z[DIPV] * dt));
  e[J.hips * 3 + 2] += bank; e[J.spine * 3] += tip; e[J.spine2 * 3 + 2] += bank * 0.4; e[J.head * 3] -= tip * 0.6; e[J.head * 3 + 2] -= bank * 0.8; if (dp > 0.001) { for (let i = 0; i < 6; i += 3) { e[LEGS[i] * 3] -= dp * 0.9; e[LEGS[i + 1] * 3] += dp * 1.7; e[LEGS[i + 2] * 3] -= dp * 0.8; } e[J.spine * 3] += dp * 0.35; e[J.clL * 3 + 2] += dp * 0.3; e[J.clR * 3 + 2] -= dp * 0.3; }
  for (let i = 0; i < 6; i++) { const a = TAILS[i] * 3, k = i % 2 ? 1.25 : i > 3 ? 1 : 0.8; e[a] += sx * k; e[a + 2] += sz * k; } e[J.sc1 * 3 + 1] += sz * 1.1; e[J.sc2 * 3 + 1] += sz * 1.4; e[J.sc3 * 3] -= sx * 0.5; e[J.sc3 * 3 + 1] += sz * 1.6; e[J.hair * 3] += sx * 0.5; e[J.hair * 3 + 2] += sz * 0.6;
}
function looking(e, Z, M, eye, up, w, eyes, q, may) {
  let ty = 0, tp = 0; if (w > 0) { const x = eye.x - M.x, z = eye.z - M.z, d = sqrt(x * x + z * z); let a = Math.atan2(x, z) - M.yaw; a -= TAU * Math.round(a / TAU); if (d > 0.2 && abs(a) < 2.3) { ty = max(-1.5, min(1.5, a)) * w; tp = max(-0.7, min(0.75, -Math.atan2((eye.y || 0) + up - (M.y + eyes), d))) * w; } }
  Z[TYW] = ty; Z[TPT] = tp; const ly = Z[LYW] += (ty * 0.86 - Z[LYW]) * q, lp = Z[LPT] += (tp * 0.8 - Z[LPT]) * q; if (!may) return; const h = J.head * 3, n = J.neck * 3, c = J.chest * 3; if (w > 0) { e[h + 1] *= 0.4; e[n + 1] *= 0.4; } e[h] += lp * 0.55; e[h + 1] += ly * 0.5; e[n] += lp * 0.3; e[n + 1] += ly * 0.28; e[c] += lp * 0.15; e[c + 1] += ly * 0.16; e[J.spine2 * 3 + 1] += ly * 0.06;
}
/* a change of pose starts from how he was moving, and lets go of it: off is how far he still is from the new pose, ov how fast that is changing.
   Out here, and not inside each figure, so that the script engine learns them once for everybody */
function lead(T, out, off, vel, ov) { for (let i = 0; i < NP; i++) { let d = out[i] - T[i]; if (i < Y && (d > PI || d < -PI)) d -= TAU * Math.round(d / TAU); off[i] = d; ov[i] = max(-14, min(14, vel[i])); } }
function follow(T, out, off, vel, ov, half, dt) { const y = 1.3862944 / half, e = exp(-y * dt); for (let i = 0; i < NP; i++) { const x = off[i], w = ov[i], j1 = w + x * y, o = e * (x + j1 * dt); off[i] = o; ov[i] = e * (w - j1 * y * dt); const v = T[i] + o; vel[i] = (v - out[i]) / dt; out[i] = v; } }

export function makeFigure(game, bodies, spec, id = 'someone', castId = id) {
  const { render, layers, world } = game, root = new THREE.Group(), H = spec.height || 1.75; let body = bodies.of(castId, spec), S = new Joints(makeRest(body.rest), H / body.height), feet = new Feet(S), hold = new Hands(S), bones = new Bones(S), skins = [], cloths = [], lod = 1, solid = null, black = null, dark = false; const fingers = new Fingers(), face = new Face(game.rng('people.face.' + id)), hung = new Map(), worn = [], swap = new Map();
  const T = new Float32Array(NP), out = new Float32Array(NP), was = new Float32Array(NP), off = new Float32Array(NP), ov = new Float32Array(NP), vel = new Float32Array(NP), Z = new Float64Array(24);
  let def = POSES.idle, t = 0, left = 0, then = null, jump = true, half = 0.09, hand = 'none', eye = null, eyeAt = false, lookW = 1, far = 0, mark = 0, markTo = 0, markRate = 1, shown = -1, mood = null, quiet = 0, still = 0, fresh = true;
  const c = { t: 0, k: 0, T: game.rng('people.' + id).range(0, 40), v: 0, ph: 0, rel: 0, wx: 0, wz: 0, tread: false, fx: -1, sx: 0, y: 0, gap: 0.3, reach: 0.32, on: 1, side: 1 };
  const gnd = (x, z, y) => world && world.map && world.ground ? world.ground(x, z, y + 0.02) : y;
  const F = {
    id, root, spec, height: H, mover: new Mover(), speed: 0, get phase() { return feet.phase * TAU; }, set phase(v) { feet.phase = (((v / TAU) % 1) + 1) % 1; }, get t() { return c.T; }, set t(v) { c.T = v; }, frozen: false, layer: null, joints: S, fingers,
    get poseName() { return def.name; }, get handsName() { return hand; }, get faceName() { return face.name; }, get body() { return body; }, get marked() { return mark; }, get shapes() { return face.w; },
    /* where he is in something that happens once: 0 to 1, and 1 for anything else */
    get done() { return def.dur ? min(1, t / (left0 || def.dur)) : 1; },
    pose(n, o) {
      const d = POSES[n]; if (!d) throw new Error(`no pose "${n}". There are: ${Object.keys(POSES).join(' ')}`); if (d === def && !(o && (o.hold || o.again)) && !d.dur) return F;
      /* out of a run into nothing: he has to stop first. Asked for by name so that it can be refused */
      if (n === 'idle' && def === POSES.run && c.v > 3.2 && !(o && o.cut)) return F.pose('stop', { then: 'idle', over: 0.12 });
      def = d; t = 0; left = left0 = o && o.hold || d.dur || 0; then = o && o.then || d.next || 'idle'; half = 0.32 * (o && o.over || (d.quick ? 0.16 : 0.28)); jump = true; still = 0; c.fx = o && o.fx !== undefined ? o.fx : -1; c.sx = o && o.sx || 0; if (o && o.from !== undefined) { const a = o.from - F.mover.yaw; c.fx = -cos(a); c.sx = -sin(a); } const q = o && o.face || d.face; if (mood !== null && !q) { face.set(mood); mood = null; } else if (q) { if (mood === null) mood = face.name; face.set(q, { over: d.quick ? 0.12 : 0.3 }); } return F;
    },
    hands(n) { if (!HANDS[n]) throw new Error(`no hands "${n}". There are: ${Object.keys(HANDS).join(' ')}`); if (n !== hand) { hand = n; jump = true; half = 0.1; } return F; },
    fingersAs(side, shape) { fingers.set(SIDE[side], shape); return F; },
    lookAt(p, o) { eyeAt = !!(p && p.mover); eye = p && p.mover ? p.mover : p; lookW = o && o.weight !== undefined ? o.weight : 1; F.looking = p && p.height ? p.height * 0.93 : 0; return F; },
    face(n, o) { mood = null; face.set(n, o); return F; },
    /* a line of text, and how long it lasts. speak(0..1) alone moves the jaw; after say() it is how loud */
    say(text, seconds) { return face.say(text, seconds); }, speak(v) { if (v === null || v === undefined) face.hush(); else face.level = v; }, hush() { face.hush(); },
    /* a hand on something in the world. at: { x, y, z } (read every step, so it may move), or null. o: { over: seconds, weight, palm: { x, z } which way the palm looks, shape: fingers } */
    touch(side, at, o) { const i = SIDE[side]; hold.touch(i, at, o); fingers.set(i, at && o && o.shape ? o.shape : at ? 'flat' : ''); return F; },
    ladder(o) { c.gap = o.gap || 0.3; c.reach = o.reach || 0.32; c.base = o.base || 0; return F; },
    /* what somebody has about him, for the departments that would otherwise hang one on him. Dez has nothing of his own but the coat */
    holds: [], carries: () => false, prop: () => false, thing: () => null,
    dip(v) { Z[DIPV] += v; }, shove(x, z) { Z[SX] += x; Z[SZ] += z; },
    freeze(on) { on = !!on; if (on === !!solid) { F.frozen = on; return F; } F.frozen = false; if (on) { if (still < 3) F.settle(); solid = stone(); root.add(solid); F.frozen = true; show(false); } else { if (solid) { for (const o of solid.children) o.geometry.dispose(); solid.removeFromParent(); solid = null; } show(true); } dress(); return F; },
    /* get there now: no blend, feet under him, coat hanging as it would */
    settle() { F.live(1); for (let i = 0; i < 30; i++) F.live(1 / 60); return F; },
    silhouette(on) { dark = on; dress(); return F; },
    /* the mark on his left hand. Nothing shows until this is called with more than 0, and then it comes up over some seconds */
    mark(v, over = 0) { markTo = cl(v, 0, 1); markRate = over ? 1 / over : 1e9; return F; },
    detail(n) { if (n !== lod) { lod = n; build(); } return F; }, get lod() { return lod; },
    place(x, y, z, yaw) { F.mover.place(x, y, z, yaw); root.position.set(x, y, z); root.rotation.y = F.mover.yaw; far = 9; return F; },
    joint(n) { const j = JOINTS[n] ?? J[n]; if (j === undefined) throw new Error('no joint ' + n); let o = hung.get(j); if (!o) { o = new THREE.Group(); o.name = 'joint ' + n; hung.set(j, o); worn.push([j, o]); root.add(o); carry(j, o); shy(); } return o; },
    hang(n, o) { F.joint(n).add(o); dress(); return o; },
    /* something in his hand: o.shape is how the fingers go round it, and it sits in the palm, its own y along the fist (thumb end up) */
    give(side, o, how) { const i = SIDE[side], g = F.joint(i ? 'handR' : 'handL'); o.position.set((i ? 1 : -1) * 0.034 * S.k, -0.080 * S.k, 0.004 * S.k); o.rotation.set(PI / 2, 0, 0); if (how && how.at) o.position.add(how.at); if (how && how.turn) o.rotation.set(how.turn[0] + PI / 2, how.turn[1], how.turn[2]); g.add(o); fingers.set(i, how && how.shape || 'grip'); dress(); return o; },
    take(side) { const i = SIDE[side], g = hung.get(i ? J.haR : J.haL); if (g) while (g.children.length) g.children[0].removeFromParent(); fingers.set(i, ''); return F; },
    dispose() { game.untrack(F.mover); root.removeFromParent(); for (const q of cloths) q.dispose(); if (solid) for (const o of solid.children) o.geometry.dispose(); bones.dispose(); bodies.leave(F); },
    /* somebody has sculpted him since */
    wear(b) { if (b === body) return; body = b; S = F.joints = new Joints(makeRest(b.rest), H / b.height); feet = new Feet(S); hold = new Hands(S); bones.dispose(); bones = new Bones(S); for (const q of cloths) q.dispose(); cloths = []; build(true); far = 9; F.live(1); },
    live
  };
  let left0 = 0;
  /* what he is made of at this detail */
  function build(all) {
    if (all) { for (const m of skins) m.removeFromParent(); skins = []; for (const [i, g] of body.groups.entries()) { const m = new Skin(null, null, S, bones); m.name = g.name; m.userData.group = i; m.castShadow = g.shadow !== false; m.receiveShadow = true; m.morphTargetInfluences = []; root.add(m); skins.push(m); } cloths = body.cloth.map(q => { const o = new Cloth(q, paint(render, q.mat), S); root.add(o.mesh); return o; }); for (const q of cloths) if (q.def.over) q.under = cloths.find(u => u.def.name === q.def.over) || null; }
    for (const m of skins) { const i = m.userData.group, q = body.geo(i, lod); m.geometry = q || NONE; m.userData.none = !q; const n = q && q.userData.morph; m.userData.morph = n ? n.map(k => SHAPES.indexOf(k)) : null; if (n && m.morphTargetInfluences.length !== n.length) { m.morphTargetInfluences.length = 0; for (const k of n) m.morphTargetInfluences.push(0); } } show(!F.frozen); dress(); shy();
  }
  function show(on) { for (const m of skins) m.visible = on && !m.userData.none && (body.groups[m.userData.group].when !== 'marked' || shown > 0); for (const q of cloths) q.mesh.visible = on; }
  /* the right paint on everything: his own, or black, and the marked hand as it is now */
  function dress() {
    const lit = (g, spec) => { if (g.when !== 'mark' && g.when !== 'marked') return spec; if (shown <= 0) { const { glow, ...cold } = spec; return cold; } const k = shown / 8; return g.when === 'marked' ? { ...spec, keep: 'mark', glow: +(spec.glow * k).toFixed(2) } : { ...spec, color: g.name === 'iris' ? '#ffa04a' : '#a8563a', keep: 'mark', glow: +((spec.glow || 0.10) * k).toFixed(3) }; };
    const flat = dark ? black ??= render.mat({ kind: 'flat', tone: 0 }) : null; for (const m of skins) { const g = body.groups[m.userData.group]; m.material = flat || paint(render, lit(g, g.mat)); } for (const q of cloths) q.mesh.material = flat || paint(render, q.def.mat); if (solid) for (const o of solid.children) o.material = flat || paint(render, lit(o.userData.g, o.userData.g.mat));
    for (const o of hung.values()) o.traverse(m => { if (!m.isMesh) return; if (dark && !swap.has(m)) { swap.set(m, m.material); m.material = flat; } else if (!dark && swap.has(m)) { m.material = swap.get(m); swap.delete(m); } }); shy();
  }
  function shy() { if (root.userData.noReflection) layers.bit(root, 'NO_MIRROR'); }
  /* somebody who does not move: every point where it is now, one plain shape for each paint */
  function stone() { const o = new THREE.Group(), v = new THREE.Vector3(); for (const m of skins) { if (!m.visible) continue; const g = m.geometry, n = g.attributes.position.count, p = new Float32Array(n * 3), r = new Float32Array(n * 3), a = g.attributes; for (let i = 0; i < n; i++) { m.getVertexPosition(i, v); p[i * 3] = v.x; p[i * 3 + 1] = v.y; p[i * 3 + 2] = v.z; let X = 0, Yy = 0, Z = 0; const x = a.normal.getX(i), y = a.normal.getY(i), z = a.normal.getZ(i); for (let k = 0; k < 4; k++) { const w = a.skinWeight.getComponent(i, k); if (!w) continue; const q = a.skinIndex.getComponent(i, k) * 16, M = S.m; X += w * (M[q] * x + M[q + 4] * y + M[q + 8] * z); Yy += w * (M[q + 1] * x + M[q + 5] * y + M[q + 9] * z); Z += w * (M[q + 2] * x + M[q + 6] * y + M[q + 10] * z); } const l = sqrt(X * X + Yy * Yy + Z * Z) || 1; r[i * 3] = X / l; r[i * 3 + 1] = Yy / l; r[i * 3 + 2] = Z / l; } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(r, 3)); b.setAttribute('color', a.color.clone()); b.setIndex(g.index.clone()); add(b, m, body.groups[m.userData.group]); }
    for (const q of cloths) { const g = q.mesh.geometry.clone(); add(g, q.mesh, { mat: q.def.mat, name: q.def.name }); } function add(g, m, d) { const e = new THREE.Mesh(g, m.material); e.userData.g = d; e.castShadow = m.castShadow; e.receiveShadow = true; o.add(e); } return o; }
  function carry(j, o) { const a = j * 3, b = j * 4; o.position.set(S.p[a], S.p[a + 1], S.p[a + 2]); o.quaternion.set(S.q[b], S.q[b + 1], S.q[b + 2], S.q[b + 3]); }

  /* one step of life. w is world time, so everybody hangs when the rain does; a whole second or more means: be there already */
  function live(w) {
    if (F.frozen || w <= 0) return; const M = F.mover, snap = w >= 0.5 || fresh, dt = snap ? 1 / 60 : w; c.T += dt; t += dt; still++;
    if (def.dur && t >= left || !def.dur && left > 0 && t >= left) { const n = then || 'idle'; left = 0; const d = POSES[n]; if (d) { F.pose(n, { over: 0.24, cut: true }); } }
    /* how he is really moving, read off where he was */
    if (moving(c, Z, M, F.speed, snap, fresh, dt)) { feet.reset(); for (let i = 0; i < cloths.length; i++) cloths[i].fresh = true; }
    c.t = t; c.k = def.dur ? min(1, t / left0) : 1; c.ph = feet.phase * TAU + PI / 2; c.y = (M.y - (c.base || 0)) / c.gap;
    T.fill(NaN); def.fn(T, c); const L = HANDS[hand], easy = L !== HANDS.none && EASY[def.name]; if (easy) L.fn(T, c); finish(T);
    /* a change of pose starts from how he was moving, and lets go of it */
    if (snap) { off.fill(0); ov.fill(0); out.set(T); jump = false; } else { if (jump) { jump = false; lead(T, out, off, vel, ov); } follow(T, out, off, vel, ov, half, dt); }
    S.take(out);
    /* cloth and hair on joints, for people without real cloth: a sprung weight that lags every start, stop and turn */
    springs(S.e, Z, dt, snap);
    /* looking: the eyes are there at once, the head a moment later, the chest comes round last */
    const n0 = def.name; looking(S.e, Z, M, eye, eyeAt ? F.looking || 1.62 : eye && eye.eyes || 0, eye ? lookW : 0, H * 0.93, snap ? 1 : 1 - exp(-7.5 * dt), def.legs !== 'free' || n0 === 'sit' || n0 === 'lean' || n0 === 'down_sit');
    face.tx = Z[TYW] - Z[LYW]; face.ty = Z[TPT] - Z[LPT]; face.step(dt, hand === 'still'); face.eyes(S.e); fingers.step(S.e, 0, def.legs === 'rungs' ? 'hook' : easy ? L.L : '', out[GL], dt, c.T); fingers.step(S.e, 1, def.legs === 'rungs' ? 'hook' : easy ? L.R : '', out[GR], dt, c.T);
    S.hipY = (out[Y] - max(0, Z[DIP]) * 0.3) * S.k; S.run(); const came = feet.step(M, c, def, dt, gnd); if (came && (def.legs === 'gait') && c.v > 0.4) { STEP = def === POSES.run ? 'run' : 'walk'; game.bus.emit('people.step', F, STEP); } hold.step(M, c, def, dt); S.skin();
    for (let i = 0; i < worn.length; i++) carry(worn[i][0], worn[i][1]); if (cloths.length && lod < 3) { const wx = -Z[VX] * 0.9, wz = -Z[VZ] * 0.9, fl = gnd(M.x, M.z, M.y); const g = fl > M.y - 3 ? fl : M.y - 3; quiet = c.v < 0.05 && abs(Z[TURN]) < 0.3 && def.legs === 'stand' && !def.quick ? min(1, quiet + dt * 1.2) : 0; const rest = def.legs === 'rungs' ? 0.02 : quiet * quiet * 0.012; for (let i = 0; i < cloths.length; i++) { if (snap) cloths[i].fresh = true; cloths[i].front = def.legs === 'rungs' ? c.reach - 0.05 : 0; cloths[i].step(M, dt, wx, wz, g, rest); if (snap) for (let k = 0; k < 24; k++) cloths[i].step(M, dt, 0, 0, g); } }
    for (let i = 0; i < skins.length; i++) { const m = skins[i], n = m.userData.morph; if (n) for (let k = 0; k < n.length; k++) m.morphTargetInfluences[k] = face.w[n[k]]; }
    if (mark !== markTo) mark = mark < markTo ? min(markTo, mark + markRate * dt) : max(markTo, mark - markRate * dt); const q = Math.ceil(mark * 8); if (q !== shown) { shown = q; show(true); dress(); } fresh = false;
  }
  if (castId === 'dez') root.userData.noReflection = true; root.name = 'figure ' + id; build(true); live(1); c.T = game.rng('people.' + id).range(0, 40); bodies.join(F, castId); return F;
}
let STEP = ''; const LEGS = [J.thL, J.shnL, J.ftL, J.thR, J.shnR, J.ftR], TAILS = [J.tailL, J.tailL2, J.tailR, J.tailR2, J.tailB, J.tailB2], NONE = new THREE.BufferGeometry(); NONE.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
import { SHAPE as SHAPES } from './face.js';

/* who has a sculpted body, and who is still in the kit. assets/people/<cast id>/body.json is a body; close.json beside it is the rest of its points */
export class Bodies {
  constructor(game) { this.game = game; this.kit = new Map(); this.made = new Map(); this.busy = new Map(); this.worn = new Set(); this.who = new WeakMap(); }
  file(castId, spec) { return 'people/' + (spec && spec.body || castId) + '/body.json'; }
  has(castId, spec) { return !!this.game.assets.manifest[this.file(castId, spec)]; }
  of(castId, spec) { const f = this.file(castId, spec), m = this.made.get(f); if (m) return m; const src = this.game.assets.get(f); if (src) { const b = new Body(src, castId); this.made.set(f, b); this.game.assets.drop(f); return b; } if (!this.game.headless && this.has(castId, spec)) this.load(castId, spec); const k = kitBody(spec); let b = this.kit.get(k); if (!b) this.kit.set(k, b = new Body(k, 'kit')); return b; }
  /* fetch somebody's body; everybody already standing there in the kit changes into it */
  load(castId, spec) { const f = this.file(castId, spec); if (!this.game.assets.manifest[f]) return Promise.resolve(null); if (!this.busy.has(f)) this.busy.set(f, this.game.assets.load(f).then(() => { const b = this.of(castId, spec); for (const w of this.worn) if (this.file(this.who.get(w), w.spec) === f && !w.frozen) w.wear(b); return b; })); return this.busy.get(f); }
  near(F) { const f = this.file(this.who.get(F), F.spec), c = f.replace('body.json', 'close.json'), b = this.made.get(f); if (!b || b.close || !this.game.assets.manifest[c] || this.busy.has(c)) return; this.busy.set(c, this.game.assets.load(c).then(m => { b.detail(m); this.game.assets.drop(c); for (const w of this.worn) if (w.body === b && w.lod === 0) { w.detail(1); w.detail(0); } })); }
  join(F, castId) { this.worn.add(F); this.who.set(F, castId); } leave(F) { this.worn.delete(F); }
}
