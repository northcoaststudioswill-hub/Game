/* CAST: everybody but Dez. Owner: character artist, cast.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     castFigure(game, spec, id, castId)   a whole Figure as CONTRACTS.md section 14 promises, or null when there is no body for that person
     castLoad(game, ids?)                 fetch the bodies (assets/people/cast/<id>.json). Called by the first castFigure; a person who is not here yet stands
                                          in the right place, unseen, and appears when he arrives
     CAST                                 who there is: poses, hands, props and the way each one moves (who/<id>.js)
   More than section 14 asks:
     f.pose(name)     anything in ../poses.js, and each person's own on top: sit kneel box hat_over_watch under_the_cloth holding_shoes ...
     f.hands(name)    each person does it his own way: Otis's 'work' is the cloth and the bowl, Iggy's is the strap. 'still' is fear, in the face as well
     f.face(name)     'plain' 'afraid' 'hard' 'warm' 'sad' 'pleased' 'shock' 'shut'. null: he looks how his hands say
     f.prop(name, on) show or hide a thing he has. Without it his pose and his hands decide
   How a body is made: sculpt/README.md. */
import { Body, S, N, pairs } from './figure.js';
import { POSES, HANDS, CH } from '../poses.js';
import { Mover } from '../../core/game.js';
import * as THREE from 'three';
import { CAST } from './who/index.js';
export { CAST };
const { sin, cos, abs, max, min, PI } = Math, frac = v => v - Math.floor(v), ease = t => t * t * (3 - 2 * t), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const JOINT = { hips: 'hips', chest: 'chest', head: 'head', handL: 'haL', handR: 'haR', footL: 'ftL', footR: 'ftR' }, WEIGHTS = [S.hLw, S.hRw, S.gLw, S.gRw];
/* the twenty shared channels, whatever order they are kept in */
const SHARED = Object.keys(CH).filter(k => S[k] !== undefined).map(k => [CH[k], S[k]]), wide = new Float32Array(Math.max(64, ...Object.values(CH)) + 1), ARMS = ['sLX', 'sLZ', 'eL', 'sRX', 'sRZ', 'eR'].map(k => [CH[k], S[k]]), OVER = { idle: 1, still: 1, sit: 1, lean: 1, kneel: 1, box: 1 };
export const FACES = { plain: {}, afraid: { bA: -0.9, bUL: 0.45, bUR: 0.45, lid: -0.3, moU: -0.25, moO: 0.2 }, hard: { bA: 1, low: 0.5, lid: 0.12, moU: -0.35 }, warm: { bUL: 0.25, bUR: 0.25, low: 0.45, moU: 0.7, moO: 0.35 }, sad: { bA: -1, lid: 0.28, moU: -0.55 }, pleased: { bUL: 0.55, bUR: 0.55, low: 0.7, moU: 1.1, moO: 0.7, jaw: 0.12 }, shock: { bUL: 1.2, bUR: 1.2, lid: -0.4, jaw: 0.7, moO: -0.3 }, shut: { lid: 1, low: 0.4 } };
const compiled = new Map(), comp = o => { let c = compiled.get(o); if (!c) { const { hold, live, face, legs, at, keep, free, ...d } = o; compiled.set(o, c = { p: pairs(d), hold: hold || null, live: live || null, face: face || null, legs }); } return c; };
for (const k in FACES) FACES[k] = pairs(FACES[k]);

let busy = false;
export function castLoad(game, ids = Object.keys(CAST)) { const L = ids.map(i => `people/cast/${CAST[i].body || i}.json`).filter(n => game.assets.manifest[n] && !game.assets.has(n)); return Promise.all([...new Set(L)].map(n => game.assets.load(n).catch(e => { game.errors.push('cast: ' + e.message); }))); }

export function castFigure(game, spec, id = 'someone', castId = id) {
  const W = CAST[castId]; if (!W || !game.assets.manifest[`people/cast/${W.body || castId}.json`]) return null; const file = `people/cast/${W.body || castId}.json`, H = spec.height || W.height, rng = game.rng('people.' + id);
  const root = new THREE.Group(), cur = new Float32Array(N), want = new Float32Array(N), out = new Float32Array(N), sway = { x: 0, z: 0 }, joints = {}; root.name = 'figure ' + id;
  let body = null, solid = null, name = 'idle', hold = 0, then = null, rate = 10, hand = 'none', eye = null, mouth = 0, mo = 0, hy = 0, hx = 0, ey = 0, ex = 0, faceName = null, black = null, dark = false, blink = 2 + rng.range(0, 3), key = '', forced = {}, first = true, foot = [0, 0], lx = 0, lz = 0, still = 0, dead = false;
  const F = {
    id, root, spec, castId, height: H, mover: new Mover(), speed: 0, phase: rng.range(0, 1), t: rng.range(0, 6), frozen: false, layer: null, cast: true, get body() { return body; }, get ready() { return !!body; },
    get poseName() { return name; }, get handsName() { return hand; },
    pose(n, o) { if (!POSES[n] && !(W.poses && W.poses[n])) throw new Error(`no pose "${n}". There are: ${Object.keys(POSES).join(' ')}`); if (n === name && !(o && o.hold)) return; name = n; hold = o && o.hold || 0; then = o && o.then || null; rate = 3 / (o && o.over || 0.28); },
    hands(n) { if (!HANDS[n] && !(W.hands && W.hands[n])) throw new Error(`no hands "${n}". There are: ${Object.keys(HANDS).join(' ')}`); hand = n; }, face(n) { if (n && !FACES[n]) throw new Error(`no face "${n}". There are: ${Object.keys(FACES).join(' ')}`); faceName = n || null; },
    prop(n, on) { forced[n] = on; key = ''; }, lookAt(t) { eye = t && t.mover ? t.mover : t; }, speak(v) { mouth = v || 0; },
    place(x, y, z, yaw) { F.mover.place(x, y, z, yaw); root.position.set(x, y, z); root.rotation.y = F.mover.yaw; lx = x; lz = z; },
    joint(n) { if (!JOINT[n]) throw new Error('no joint ' + n); if (joints[n]) return joints[n]; const o = joints[n] = new THREE.Group(); o.name = n; o.matrixAutoUpdate = false; root.add(o); if (body) link(n); return o; }, hang(n, o) { F.joint(n).add(o); return o; },
    freeze(on) { F.frozen = !!on; if (body) stop(); }, silhouette(on) { dark = !!on; paint(); },
    dispose() { dead = true; game.untrack(F.mover); root.removeFromParent(); if (solid) for (const g of body.stills) g.dispose(); if (body) body.mesh.skeleton.dispose(); }, live
  };
  const link = n => { const b = body.b[JOINT[n]], o = joints[n]; body.sockets.push({ bone: b, o }); o.matrix.copy(b.matrixWorld); };
  const paint = () => { if (!body) return; if (dark) black ??= game.render.mat({ kind: 'flat', tone: 0 }); body.mesh.material = dark ? black : body.mats; if (solid) solid.material = body.mesh.material; };
  function stop() { if (F.frozen && !solid) { solid = body.bake(); body.still = solid; body.mesh.removeFromParent(); root.add(solid); solid.layers.mask = body.mesh.layers.mask; paint(); } else if (!F.frozen && solid) { for (const g of body.stills) g.dispose(); solid.removeFromParent(); solid = body.still = null; root.add(body.mesh); body.mesh.geometry = body.d.geo[body.lod]; paint(); } }
  function arrive(d) { if (dead || body) return; body = new Body(game.render, d); body.sway = sway; for (const n in joints) link(n); root.add(body.mesh); body.mesh.layers.mask = root.layers.mask; first = true; key = ''; const fr = F.frozen; F.frozen = false; live(1); F.frozen = fr; if (fr) stop(); paint(); lod(); }
  /* near enough to see his face, or not */
  function lod() { const c = game.cam.three && game.cam.three.position, M = F.mover, q = game.quality && game.quality.tier, k = q === 'phone' ? 0.6 : q === 'high' ? 1.4 : 1; if (!c || !body) return; const d = Math.hypot(c.x - M.x, c.y - M.y - 1, c.z - M.z) / k * (40 / (game.cam.three.fov || 40) > 1.6 ? 0.6 : 1); body.setLod(F.level ?? (d < (body.lod === 0 ? 5 : 4.4) ? 0 : d < (body.lod === 2 ? 14 : 16) ? 1 : 2)); }
  /* feet that stay where they are put down */
  function walk(o, w, run) {
    const G = { ...GAIT, ...(run ? RUN : null), ...W.gait, ...(run ? W.running : null) }; F.G ||= G; return G;
  }
  let G = null, gRun = null;
  function gait(o, w) {
    const run = name === 'run'; if (!G || gRun !== run) { G = walk(o, w, run); gRun = run; } const d = body.d, k = H / 1.8, L = G.stride * k * (run ? 1 : clamp(F.speed / 1.5, 0.7, 1.25)), amp = clamp(F.speed / 0.45, 0, 1), an = d.rest[d.at.ftL], a0 = d.meta.ankle; F.phase += F.speed * w / L;
    let support = 0, low = 0; for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, bad = G.bad === (i ? 'R' : 'L'), duty = bad ? G.badDuty : G.duty, p = frac(F.phase + i * 0.5), g = i ? S.gRw : S.gLw, half = L * duty / 2; let x = s * (bad ? G.badOut : a0[0] * G.width), y = a0[1], z, r = 0, out = bad ? 0.55 : G.toe;
      if (p < duty) { const t = p / duty; z = half - L * duty * t; if (bad) r = 0; else { r = t < 0.14 ? -(1 - t / 0.14) * G.heel : t > 0.62 ? ((t - 0.62) / 0.38) ** 2 * G.off : 0; } support += s * sin(t * PI); if (!foot[i]) { foot[i] = 1; if (amp > 0.5) game.bus.emit('people.step', F, run ? 'run' : 'walk', bad ? 'scrape' : 'step'); } } else { const t = (p - duty) / (1 - duty), q = ease(t); z = -half + L * duty * q; y += bad ? 0.004 : G.lift * sin(PI * Math.pow(t, 0.8)) * k; r = bad ? 0 : G.off * (1 - t) * (1 - t) * (1 - t * 0.4) - G.heel * ease(clamp((t - 0.55) / 0.45, 0, 1)); if (bad) x += sin(PI * t) * 0.09; else x -= s * sin(PI * t) * 0.012; if (bad && foot[i]) game.bus.emit('people.step', F, 'walk', 'scrape'); foot[i] = 0; }
      if (r > 0) { y += sin(r) * 0.135 * k; z += (1 - cos(r)) * 0.1 * k; } o[g] = 1; o[g + 1] = x; o[g + 2] = y; o[g + 3] = a0[2] + z * amp + (G.lead || 0); o[g + 4] = bad ? 0.35 : G.knee; o[g + 5] = r * amp; o[g + 6] = out; o[g + 7] = 0; if (bad) low = sin(PI * clamp(p / duty, 0, 1)); }
    const u = F.phase * PI * 2, b = abs(sin(u)); o[S.hipX] += support * G.sway * amp; o[S.hipY] += (-G.drop + b * G.bob * (run ? 1 : 1)) * k * amp - (G.bad ? low * 0.02 : 0); o[S.roll] += -support * G.tilt * amp; o[S.hipRY] += cos(u) * -G.twist * amp; o[S.spineY] += cos(u) * G.twist * 1.7 * amp; o[S.spineZ] += support * G.tilt * 0.9 * amp; o[S.spineX] += G.lean * amp; if (!G.quiet) { o[S.sLX] += -cos(u) * G.arms * amp; o[S.sRX] += cos(u) * G.arms * amp; o[S.eL] += max(0, -cos(u)) * G.arms * 0.6 * amp; o[S.eR] += max(0, cos(u)) * G.arms * 0.6 * amp; } }
  function lay(d, o) { for (let i = 0; i < d.p.length; i++) o[d.p[i][0]] = d.p[i][1]; }
  function live(w) {
    if (!body) return; if (F.frozen) { lod(); return; } F.t += w; if (hold > 0 && (hold -= w) <= 0) { name = then || 'idle'; then = null; rate = 9; }
    const t = F.t, going = name === 'walk' || name === 'run', own = W.poses && W.poses[going ? 'idle' : name]; want.fill(0); let pd = null, hd = null; if (W.base) lay(comp(W.base), want);
    if (own) { pd = comp(own); lay(pd, want); if (pd.live && !(own.keep && hand === 'still')) pd.live(want, t, F, S); if (name === 'run') { want[S.eL] = max(want[S.eL], W.running && W.running.elbows || 1.3); want[S.eR] = max(want[S.eR], W.running && W.running.elbows || 1.3); } } else { wide.fill(0); POSES[name](wide, t, F); for (let i = 0; i < SHARED.length; i++) want[SHARED[i][1]] += wide[SHARED[i][0]]; if (W.fight && !going) { const c = comp(W.fight); for (let i = 0; i < c.p.length; i++) want[c.p[i][0]] += c.p[i][1]; } }
    if (going) { for (let i = 2; i < 4; i++) want[WEIGHTS[i]] = 0; gait(want, w); if (W.walks) { hd = comp(W.walks); lay(hd, want); if (hd.live) hd.live(want, t, F, S); } }
    if (hand !== 'none' && !(own && own.keep) && (OVER[name] || own && own.free || going && W.hands && W.hands[hand] && W.hands[hand].walks)) { const h = W.hands && W.hands[hand]; if (h) { hd = comp(h); lay(hd, want); if (hd.live) hd.live(want, t, F, S); } else { wide.fill(0); for (let i = 0; i < ARMS.length; i++) wide[ARMS[i][0]] = NaN; HANDS[hand](wide, t); want[S.hLw] = want[S.hRw] = 0; for (let i = 0; i < ARMS.length; i++) if (wide[ARMS[i][0]] === wide[ARMS[i][0]]) want[ARMS[i][1]] = wide[ARMS[i][0]]; } }
    const afraid = hand === 'still' && OVER[name], fn = faceName || (hd && hd.face) || (pd && pd.face) || (afraid ? 'afraid' : W.face || 'plain'), fc = FACES[fn]; for (let i = 0; i < fc.length; i++) want[fc[i][0]] += fc[i][1];
    /* numbers follow; a hand that begins to reach for something starts from where it is */
    const q = first ? 1 : 1 - Math.exp(-rate * w); for (let i = 0; i < N; i++) out[i] = cur[i]; for (let j = 0; j < 4; j++) { const k = WEIGHTS[j]; if (want[k] < 0.5) for (let i = 1; i < 8; i++) want[k + i] = cur[k + i]; else if (cur[k] < 0.03) for (let i = 1; i < 8; i++) cur[k + i] = want[k + i]; } for (let i = 0; i < N; i++) cur[i] += (want[i] - cur[i]) * q; if (going && !first) { /* feet are where the ground says, not where they were */ const z = min(1, q * 3 + (F.speed > 0.4 ? 0.35 : 0)); for (let j = 2; j < 4; j++) { const k = WEIGHTS[j]; for (let i = 1; i < 8; i++) cur[k + i] += (want[k + i] - cur[k + i]) * z; } }
    /* held things */ const nk = name + '/' + hand; if (nk !== key) { key = nk; const P = body.d.meta.props || []; for (let i = 0; i < P.length; i++) { const n = P[i], h = forced[n] === false ? null : hd && hd.hold && n in hd.hold ? hd.hold[n] : pd && pd.hold && n in pd.hold ? pd.hold[n] : W.holds && W.holds[n] || (forced[n] ? W.holds && W.holds[n + '?'] : null); if (h) body.prop(n, h[0], h[1], h[2], h[3] ?? 1, F); else body.prop(n, 'hips', ZERO, ZERO, 0, F); } }
    /* and on top: breath, a look, a word, a blink */ for (let i = 0; i < N; i++) out[i] = cur[i]; const calm = W.life ?? 1, br = sin(t * (afraid ? 3.4 : 1.55) + id.length); out[S.spineX] += br * 0.008 * calm; out[S.clL] += br * 0.014 * calm; out[S.clR] += br * 0.014 * calm; if (!going && !afraid) { out[S.headY] += sin(t * 0.43) * 0.035 * calm; out[S.headX] += sin(t * 0.61 + 1) * 0.02 * calm; out[S.hipX] += sin(t * 0.37) * 0.006 * calm; }
    let ty = 0, tx = 0; if (eye) { const M = F.mover, dx = eye.x - M.x, dz = eye.z - M.z; let a = Math.atan2(dx, dz) - M.yaw - cur[S.hipRY] - cur[S.spineY]; a = Math.atan2(sin(a), cos(a)); if (abs(a) < 2.3) { ty = clamp(a, -1.25, 1.25); tx = clamp(-((eye.y || 0) + (eye.eyes ?? 1.62) - (M.y + body.d.meta.eye + cur[S.hipY])) / max(0.6, Math.hypot(dx, dz)), -0.55, 0.65); } } const e = 1 - Math.exp(-5 * w), e2 = 1 - Math.exp(-16 * w); hy += (ty - hy) * e; hx += (tx - hx) * e; const lookX = eye ? (tx - cur[S.headX]) : 0; ey += (clamp(ty - hy * 0.72, -0.55, 0.55) - ey) * e2; ex += (clamp(lookX * 0.4, -0.3, 0.3) - ex) * e2; out[S.headY] += hy * 0.72; if (eye) out[S.headX] += (hx - cur[S.headX]) * 0.6;
    mo += (mouth - mo) * min(1, w * 22); if (mo > 0.02) { const v = mo * (0.55 + 0.45 * sin(t * 17 + sin(t * 7.3) * 2)); out[S.jaw] += v * 0.75; out[S.moP] += mo * 0.35 * sin(t * 9.1); out[S.moO] += mo * 0.3 * sin(t * 6.3 + 1); out[S.bUL] += mo * 0.25 * sin(t * 2.3); out[S.bUR] += mo * 0.25 * sin(t * 2.3 + 0.3); out[S.headX] += mo * 0.035 * sin(t * 5.1); out[S.headZ] += mo * 0.03 * sin(t * 1.9); }
    if ((blink -= w) < 0) { if (blink < -0.13) blink = 1.6 + rng.next() * 4; else out[S.lid] = max(out[S.lid], sin(-blink / 0.13 * PI) * 1.02); } out[S.lid] += max(0, ex) * 0.5;
    /* cloth lags behind him */ const M = F.mover, cy = cos(M.yaw), sy = sin(M.yaw), vx = w > 0 ? (M.x - lx) / w : 0, vz = w > 0 ? (M.z - lz) / w : 0, bx = clamp(-(vx * cy - vz * sy) * 0.13, -0.5, 0.5), bz = clamp(-(vx * sy + vz * cy) * 0.13, -0.5, 0.5); lx = M.x; lz = M.z; sway.x += (bx - sway.x) * min(1, w * 6); sway.z += (bz - sway.z) * min(1, w * 6);
    body.snap = first || w > 0.4; body.put(out); body.b.eyeL.rotation.set(ex, ey, 0); body.b.eyeR.rotation.set(ex, ey, 0); body.b.eyeL.updateMatrixWorld(true); body.b.eyeR.updateMatrixWorld(true); if (first || !(++still % 12)) lod(); first = false;
  }
  const have = game.assets.get(file); if (have) arrive(have); else { game.assets.load(file).then(arrive, e => game.errors.push('cast: ' + e.message)); if (!busy) { busy = true; castLoad(game); } } return F;
}
const ZERO = [0, 0, 0], GAIT = { stride: 1.42, duty: 0.62, lift: 0.055, width: 1, toe: 0.12, heel: 0.3, off: 0.75, drop: 0.035, bob: 0.024, sway: 0.022, tilt: 0.035, twist: 0.1, arms: 0.32, lean: 0.04, knee: 0.05 }, RUN = { stride: 2.5, duty: 0.36, lift: 0.2, heel: 0.1, off: 1.1, drop: 0.09, bob: 0.05, arms: 0.85, lean: 0.24, twist: 0.2, sway: 0.01 };
