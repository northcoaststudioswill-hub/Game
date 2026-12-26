// The bookends (Pip). prologue(): the day the sea fell up. epilogue(): the same town under water again, every bell answering. No words.
// Builds a small town far from the level while it runs. Writes the camera after cam.frame. G.chars.storyOn tells others to keep still.
import * as THREE from 'three';
import { part, merge, sph, cyl, cone, taper, charMaterial, clamp, lerp, damp } from './build.js';
import { fishGeo, turtleGeo } from './life.js';
import { createPeople } from '../cine/people.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, ss = k => { k = clamp(k); return k * k * (3 - 2 * k); }, seg = (t, a, b) => clamp((t - a) / (b - a));
const O = V(1400, 0, 0);
function rng(s) { return () => (s = s * 16807 % 2147483647) / 2147483647; }
function plain(list) { const p = [], n = []; for (let g of list) { g = g.index ? g.toNonIndexed() : g; p.push(g.attributes.position.array); n.push(g.attributes.normal.array); } const cat = a => { const o = new Float32Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; }; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(cat(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(cat(n), 3)); return g; }
const box = (w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d, Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(h / 2)), 1); g.rotateZ(rz); g.rotateX(rx); g.rotateY(ry); return g.translate(x, y, z); };
const gable = (w, h, d, x, y, z, ry = 0) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.quadraticCurveTo(-w * .22, h * .35, 0, h); s.quadraticCurveTo(w * .22, h * .35, w / 2, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -d / 2); g.rotateY(ry); return g.translate(x, y, z); };
const height = (x, z) => { const r = Math.max(0, Math.hypot(x, z + 20) - 46), st = Math.max(0, Math.abs(x) - 5); return Math.min(16, r * r * .012) * (.7 + .3 * Math.sin(x * .07 + z * .05)) + Math.sin(x * .21 + 1) * Math.cos(z * .17) * .35 * Math.min(1, st * .2); };

function buildTown(G) {
  const root = new THREE.Group(), stone = [], roof = [], wood = [], trim = [], glass = [], R = rng(77); root.position.copy(O); const mat = (n, o) => G.art.material(n, o), mesh = (l, m, cast = true) => { const o = new THREE.Mesh(plain(l), m); o.castShadow = cast; o.receiveShadow = true; root.add(o); return o; };
  const g = new THREE.PlaneGeometry(300, 300, 110, 110).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i))); g.computeVertexNormals(); const ground = new THREE.Mesh(g, mat('sand')); ground.receiveShadow = true; root.add(ground);
  const house = (x, z, w, h, d, ry) => { const y = height(x, z) - .4, c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; stone.push(box(w, h, d, x, y + h / 2, z, ry)); roof.push(gable(w * 1.24, w * .62, d * 1.16, x, y + h - .1, z, ry)); const [fx, fz] = at(0, d / 2 + .06); wood.push(box(1.15, 2.1, .18, fx, y + 1.35, fz, ry)); trim.push(box(w * 1.06, .28, d * 1.06, x, y + h - .12, z, ry)); for (const q of [-1, 1]) { const [a, b] = at(q * w * .3, d / 2 + .08); glass.push(box(.8, 1, .1, a, y + h * .62, b, ry)); wood.push(box(1.05, .16, .24, a, y + h * .62 - .6, b, ry)); const [e, f] = at(w / 2 + .05, q * d * .25); glass.push(box(.1, .95, .8, e, y + h * .6, f, ry)); const [e2, f2] = at(-w / 2 - .05, q * d * .25); glass.push(box(.1, .95, .8, e2, y + h * .6, f2, ry)); } if (R() > .4) { const [a, b] = at(w * .28, -d * .2); stone.push(box(.8, 2.2, .8, a, y + h + w * .38, b, ry)); } };
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const z = 12 - i * 8.4 + R() * 2, w = 4.6 + R() * 1.8, h = 3.4 + R() * 2.6; house(s * (9.2 + R() * 2.4), z, w, h, 5 + R() * 1.6, s > 0 ? -PI / 2 + (R() - .5) * .3 : PI / 2 + (R() - .5) * .3); if (i % 2) house(s * (20 + R() * 5), z - 3, w * 1.1, h * 1.2, 6, R() * 6); }
  // cathedral: tower with an open belfry, nave behind, rose window over the door
  const z = -62, T = 9; stone.push(box(T, 30, T, 0, 15, z), box(T + 1.6, 3, T + 1.6, 0, 1.2, z), box(15, 17, 34, 0, 8.5, z - 21), ...[-1, 1].flatMap(a => [-1, 1].map(b => box(1.25, 11, 1.25, a * 3.9, 35, z + b * 3.7))), ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => box(1.6, 12, 1.6, s * 8.3, 6, z - 8 - i * 8)))); trim.push(box(T + 1, .9, T + 1, 0, 30.1, z), box(T + 1, .9, T + 1, 0, 40.4, z), box(T + .7, .5, T + .7, 0, 21, z), box(T + .7, .5, T + .7, 0, 11.5, z)); roof.push(gable(17.5, 9, 36, 0, 17, z - 21), new THREE.ConeGeometry(6.6, 17, 4, 5).rotateY(PI / 4).translate(0, 49.3, z)); wood.push(box(3, 5, .4, 0, 3.6, z + 5.1), box(8, .5, .5, 0, 39.7, z)); trim.push(new THREE.TorusGeometry(2.5, .35, 8, 28).translate(0, 16.4, z + 4.6), new THREE.TorusGeometry(2, .3, 8, 20, PI).translate(0, 6.1, z + 5));
  glass.push(new THREE.CylinderGeometry(2.3, 2.3, .3, 24).rotateX(PI / 2).translate(0, 16.4, z + 4.55), ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => box(.3, 6, 2, s * 7.5, 9, z - 12 - i * 8))));
  mesh(stone, mat('stone')); mesh(roof, mat('coral_a')); mesh(wood, mat('wood_dark')); mesh(trim, mat('stone_trim')); const glow = new THREE.MeshBasicMaterial({ color: 0xffc46a }); const win = mesh(glass, glow, false);
  // a stone path, lamps, gardens
  const path = []; for (let i = 0; i < 34; i++) path.push(box(1.7 + R(), .16, 1.1, (R() - .5) * 2.2, .04, 20 - i * 2.3, (R() - .5) * .3)); mesh(path, mat('stone_trim'), false);
  for (const [n, x, zz, s, seed] of [['coral_fan', 5.6, 9, 1.6, 1], ['coral_branch', -5.4, 14, 1.5, 2], ['anemone', 4.6, 15, 1.7, 1], ['coral_tube', -6, 5, 1.6, 3], ['coral_fan', -5.6, -6, 1.8, 4], ['anemone', 5.4, -2, 1.6, 2], ['coral_branch', 6, -14, 1.7, 5], ['kelp', 24, 2, 1, 1], ['kelp', -23, -8, 1, 2], ['kelp', -17, 12, 1, 3], ['kelp', 17, 14, 1, 4], ['rock_cluster', 30, -30, 5, 1], ['rock_cluster', -34, -26, 6, 2]]) { const o = G.art.prop(n, { seed, height: 14 }); o.scale.setScalar(s); o.position.set(x, height(x, zz) - .05, zz); root.add(o); }
  const bell = G.chars.finishBell({ r: 2.6, great: true }); bell.object.position.set(0, 39.2, z); root.add(bell.object);
  G.scene.add(root); return { root, bell, glow, win, tower: z, dispose() { bell.dispose(); G.scene.remove(root); root.traverse(o => { if (o.isMesh && [ground, win].includes(o)) o.geometry.dispose(); }); glow.dispose(); } };
}
const whaleGeo = () => merge([part(taper([[0, 0, 9], [0, .3, 6], [0, .2, 0], [0, .5, -6], [0, .9, -10]], u => 2.5 * Math.sin(PI * Math.pow(clamp(u * .93 + .05), .62)) + .1, 30, 16), (c, x, y) => c.set(y < -.5 ? 0xa9c4c8 : 0x2c5a7a)), ...[-1, 1].flatMap(s => [part(sph(1, 12, 8), 0x24506e, { p: [s * 3, -1, 3], s: [2, .22, .9], r: [0, s * .5, -s * .35] }), part(sph(1, 12, 8), 0x24506e, { p: [s * 1.5, 1, -10.6], s: [1.7, .16, .9], r: [0, -s * .5, 0] }), part(sph(.16, 8, 6), 0x0c1420, { p: [s * 1.95, .1, 6.3] })])]);

export function makeStory(G) {
  let live = null; const C = () => G.camera, look = V(), eye = V(), a = V(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), sc = V();
  const sea = v => { if (G.art.setSea) G.art.setSea(v); else if (v != null) G.art.U.skCauP.value.w = v; }, say = (step, o = {}) => G.events.emit('story', { step, ...o }), T = () => G.chars.tolly;
  const cut = (t, pos, at, fov) => { eye.set(...pos).add(O); look.set(...at).add(O); const c = C(); c.position.copy(eye); c.lookAt(look); if (Math.abs(c.fov - fov) > .01) { c.fov = fov; c.updateProjectionMatrix(); } };
  const mix = (A, B, k) => A.map((v, i) => lerp(v, B[i], k));
  function begin(kind) {
    const town = buildTown(G), P = G.player, extra = new THREE.Group(), R = rng(5), mats = [], mk = o => { const m = charMaterial(G, o); mats.push(m); return m; }; town.root.add(extra);
    const fish = new THREE.InstancedMesh(fishGeo(0xe8903a, 0x2c56a8), mk({ rough: .35, env: .5, rim: .4, move: [.32, 0, 13] }), 70), F = Array.from({ length: 70 }, (_, i) => { const s = i % 5; return { c: [[-6, 6.5, -4], [6, 9, -12], [-9, 13, -26], [7, 8, 4], [0, 26, -48]][s], r: 4 + s * 1.4 + R() * 2, h: (R() - .5) * 2.6, w: (s % 2 ? 1 : -1) * (.35 + R() * .06), ph: R() * 1.6 + s, k: 1 + R() * .8, d: R() }; }); fish.frustumCulled = false; extra.add(fish);
    const whale = new THREE.Mesh(whaleGeo(), mk({ rough: .5, env: .4, rim: .5 })), turtle = new THREE.Mesh(turtleGeo(), mk({ rough: .5, env: .4, rim: .45, move: [0, .34, 2.1] })); turtle.scale.setScalar(1.2); whale.frustumCulled = turtle.frustumCulled = false; extra.add(whale, turtle);
    const ships = [[-17, 33, -20, .5, 26], [21, 36, -40, -.7, 30]].map(([x, y, z, ry, len], i) => { const s = G.art.prop('ship', { length: len, seed: 3 + i, broken: 0, masts: 2 }); s.position.set(x, y, z); s.rotation.y = ry; extra.add(s); return { s, y, ry, i }; });
    const junk = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.28, 0), G.art.material('stone'), 60), J = Array.from({ length: 60 }, () => ({ p: V((R() - .5) * 26, .1, 14 - R() * 50), d: R() * .8, w: R() * 6, k: .4 + R() * 1.2 })); junk.frustumCulled = false; extra.add(junk);
    const veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;background:#04212b;opacity:1;pointer-events:none;z-index:5'; document.body.appendChild(veil);
    const people = createPeople(G, town.root, height), shade = document.createElement('div'); shade.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(ellipse at 50% 46%,rgba(6,14,60,0) 0%,rgba(6,14,60,0) 24%,rgba(5,10,48,.86) 82%)'; document.body.appendChild(shade);
    const keep = { pos: P.pos.clone(), yaw: P.yaw, sea: G.art.U.skCauP.value.w, fov: C().fov }; P.setCine?.(true); sea(-8);
    live = { kind, people, shade, town, extra, fish, F, whale, turtle, ships, junk, J, veil, keep, mats, t: 0, flags: {}, resolve: null, done: false, hermit: null, lift: 0 };
    live.ent = G.addEntity({ frame: (dt, real) => tick(Math.min(real || dt, .05)), dispose() { } }); T().show(false); return live;
  }
  function end(L = live) { // tear the set down and put everything back
    if (!L) return; live = null; const P = G.player; G.removeEntity(L.ent); L.town.dispose(); for (const m of L.mats) m.dispose(); L.fish.dispose(); L.junk.dispose(); L.veil.remove(); L.shade.remove(); L.white?.remove?.(); if (L.b != null && T()) T().boat = null; L.people.dispose(); if (L.hermit) { G.scene.remove(...(L.hermit.parts || [])); L.hermit.dispose?.(); }
    T().story = null; T().show(true); C().fov = L.keep.fov; C().updateProjectionMatrix(); sea(null); if (!G.art.setSea) sea(L.keep.sea); P.setCine?.(false); if (L.kind === 'prologue') { P.teleport(L.keep.pos, L.keep.yaw); G.cam.snap?.(); } T().reset(); L.done = true;
  }
  const once = (L, k, at, f) => { if (L.t >= at && !L.flags[k]) { L.flags[k] = 1; f?.(); } };
  const spot = V(1.4, 0, 9);
  function animals(L, t, up) { // up = 0 at rest; grows as the sea carries them off
    L.F.forEach((f, i) => { const w = t * f.w + f.ph, u = Math.max(0, up - f.d * .5), y = f.c[1] + f.h + Math.sin(t * .8 + i) * .4 + u * u * 26, x = f.c[0] + Math.cos(w) * f.r, z = f.c[2] + Math.sin(w) * f.r; a.set(x, y, z); e.set(-Math.min(1.35, u * 1.6), Math.atan2(-Math.sin(w) * f.w, Math.cos(w) * f.w), u * 2 * (i % 3 - 1)); L.fish.setMatrixAt(i, m4.compose(a, q.setFromEuler(e), sc.setScalar(f.k))); }); L.fish.instanceMatrix.needsUpdate = true;
    for (const m of L.mats) m.userData.u.uTime.value = t; const wt = t * .05 + .9; L.whale.position.set(-34 + t * 3.2, 24 + Math.sin(t * .5) + up * up * 22, -44); L.whale.rotation.set(-up * .5, PI / 2, up * .7, 'YXZ'); L.turtle.position.set(Math.cos(t * .16 + 2) * 9, 7 + Math.sin(t * .5) * .8 + up * up * 28, Math.sin(t * .16 + 2) * 8 - 4); L.turtle.rotation.set(-up * .8, -(t * .16 + 2), up * 1.5, 'YXZ');
    for (const s of L.ships) { const u = Math.max(0, up - .15 * s.i); s.s.position.y = s.y + Math.sin(t * .7 + s.i) * .35 + u * u * 17; s.s.rotation.set(Math.sin(t * .6) * .02, s.ry + u * .4, Math.sin(t * .8 + s.i) * .04 + ss(u / 1.7) * PI * (s.i ? 1 : -1)); }
    L.J.forEach((j, i) => { const u = Math.max(0, up - .1 - j.d * .5); a.copy(j.p); a.y += u * u * 34; L.junk.setMatrixAt(i, m4.compose(a, q.setFromEuler(e.set(u * j.w, j.w, u * 3)), sc.setScalar(j.k))); }); L.junk.instanceMatrix.needsUpdate = true;
  }
  function tick(dt) {
    const L = live; if (!L) return; L.t += dt; const t = L.t, P = G.player, wp = V().copy(spot).add(O); P.pos.copy(wp); P.vel.set(0, 0, 0); if (L.kind === 'prologue') prologue(L, t, dt, P); else if (L.b != null) bridge(L, L.b += dt, t, dt, P); else epilogue(L, t, dt, P);
  }
  function prologue(L, t, dt, P) {
    const veil = (1 - ss(t / (G.ride?.opened ? .22 : .7))) + ss(seg(t, 17.2, 17.8)), S = {}; L.veil.style.opacity = clamp(veil).toFixed(3);
    once(L, 'calm', 0, () => { say('calm'); }); once(L, 'toll', 1.3, () => { say('toll'); L.town.bell.ring(.55, 1); });
    once(L, 'shadow', 4.6, () => say('shadow')); once(L, 'claw', 5.4, () => say('claw')); once(L, 'lamp', 10.6, () => say('lamp')); once(L, 'swing', 4.35, () => L.town.bell.ring(.5, -1)); once(L, 'crack', 5.7, () => { say('crack'); L.town.bell.ring(1.5, 1); G.art.flash?.(.22); a.set(0, 36, L.town.tower).add(O); for (let i = 0; i < 3; i++) G.fx.ringWave(a, 18 + i * 9, i % 2 ? 0xffffff : 0xffe7a0, { life: 1, delay: i * .1, face: 1, width: .1 }); });
    L.town.glow.color.setHex(0xffc46a).multiplyScalar(t < 5.7 ? 1 : lerp(1, .12, seg(t, 5.75, 6.2)));
    L.people.day(t); L.shade.style.opacity = (t < 5.7 ? .95 * ss(seg(t, 4.5, 5.25)) : .95 * Math.max(0, 1 - (t - 5.7) * 2.2)).toFixed(3); taker(L, t);
    // the lift
    const k = seg(t, 7.0, 11.4), up = k * 1.9; const w = t < 6.95 ? -8 : t < 7.3 ? lerp(-1.2, 3.4, seg(t, 6.95, 7.3)) : lerp(3.4, L.keep.sea, Math.pow(seg(t, 7.3, 11.6), 2.1)); sea(w); once(L, 'lift', 7, () => { say('lift'); }); 
    if (t > 6.9 && t < 9.4) { L.sp = (L.sp || 0) - dt; if (L.sp < 0) { L.sp = .1; const x = (Math.random() - .5) * 18, z = 12 - Math.random() * 36; a.set(x, height(x, z), z).add(O); G.fx.burst('bubbles', a, { n: 5 }); if (Math.random() < .3) G.fx.column(a.clone(), { height: 9 + Math.random() * 8, radius: .5 + Math.random() * .6, life: 1.2 }); } }
    animals(L, t, up); L.extra.visible = true;
    if (t < 4.2) { const u = ss(t / 4.6); cut(t, mix([2.3, 1.5, 20.6], [1.35, 1.25, 17.6], u), mix([-.6, 5.2, -20], [-.25, 7.6, -40], u), 47); }
    else if (t < 6.25) { const u = seg(t, 4.2, 6.25), sh = t > 5.62 ? .34 * Math.exp(-(t - 5.62) * 4) : 0; cut(t, [2.9 - u * .9 + Math.sin(t * 71) * sh, 33.4 + Math.sin(t * 83) * sh, -45], [0, 37.4 + u * .7, L.town.tower - 2], 46); }
    else if (t < 7.22) { const u = seg(t, 6.25, 7.22); cut(t, [.3 + u * .08, .7, 10.7 + u * .25], [-.95, 1.2 + u * .1, 13.7], 40); }      // their faces, looking up; then the water passes the lens
    else if (t < 11.3) { const u = seg(t, 7.0, 11.3), sh = .07 * Math.sin(PI * clamp(u * 1.2)), l = ss(seg(t, 7.8, 10.6)); cut(t, [-3.4 + Math.sin(t * 47) * sh, 2.2 + Math.cos(t * 53) * sh, 23 - u * 2], mix([0, 11, -40], [1, 58, -44], l), 58); }
    else { // dry sand and a small brass bell
      T().show(true); P.yaw = .12; P.facing.set(Math.sin(.12), 0, Math.cos(.12)); const r1 = Math.sin(seg(t, 12, 12.7) * PI * 3) * .13 * (1 - seg(t, 12, 12.7)), r2 = Math.sin(seg(t, 13.05, 13.6) * PI * 3) * .2 * (1 - seg(t, 13.05, 13.6)), eyes = ss(seg(t, 13.7, 13.85)) * (t > 14.05 && t < 14.17 ? 0 : 1), pop = seg(t, 14.55, 14.7), rise = seg(t, 14.95, 15.35), br = 1 + 2.2 * (rise - 1) ** 3 + 1.2 * (rise - 1) ** 2;
      S.roll = (1 - (rise <= 0 ? 0 : br)) * 1.5 + r1 + r2; S.boots = pop; S.boots2 = seg(t, 14.72, 14.87); S.eyes = eyes; S.wide = t > 15.3 ? 1.25 : t > 14.7 ? 1.1 : .9; S.y = lerp(.55, .88, ss(rise)) + Math.sin(rise * PI) * .5; S.kick = pop > 0 && rise < .3 ? Math.sin(t * 30) * .35 : 0; S.look = t > 15.3 ? .05 : Math.sin(seg(t, 14.2, 14.5) * PI * 2) * .05; S.lookX = t < 14.5 && t > 14.17 ? Math.sin(seg(t, 14.17, 14.5) * PI * 2) * .06 : 0; S.pitch = -.3 * ss(seg(t, 15.4, 15.9)); S.sq = 1 + (rise > 0 && rise < 1 ? .15 : 0) - .22 * Math.max(0, Math.sin(seg(t, 15.33, 15.55) * PI)); T().story = S;
      once(L, 'dry', 11.3, () => { say('dry'); }); once(L, 'r1', 12, () => { G.fx.burst('dust', P.pos, { n: 3 }); }); once(L, 'r2', 13.05, () => { G.fx.burst('dust', P.pos, { n: 4 }); }); once(L, 'eyes', 13.7, () => say('eyes')); once(L, 'boots', 14.55, () => say('boots', { n: 0 })); once(L, 'boots2', 14.72, () => say('boots', { n: 1 })); once(L, 'stand', 15.35, () => { G.fx.burst('land', P.pos, { speed: 9 }); }); once(L, 'up', 15.7, () => say('up'));
      if (t < 15.75) { const u = ss(seg(t, 11.3, 15.6)); cut(t, mix([2.9, .55, 14.6], [2.2, .8, 13], u), mix([1.35, .55, 9], [1.4, .85, 9], u), 34); } else { const u = ss(seg(t, 15.75, 17.8)); P.yaw = PI; S.pitch = -.35; S.look = .05; cut(t, mix([2.6, .5, 14.2], [3, .35, 15.4], u), mix([.6, 5.5, -10], [0, 11, -20], u), 56); }
    }
    if ((G.input.skip && t > .7) || t >= 17.85) finish(L);      // Esc and Menu at once, everything else held for 0.6 s (Ada)
  }
  // who did it: behind the tower two eyes come up, and a claw closes round the bell
  function taker(L, t) {
    if (t > 6.5) { if (L.hermit) { G.scene.remove(L.hermit.object, ...(L.hermit.parts || [])); L.hermit.dispose?.(); L.hermit = null; } return; } if (!L.hermit) { L.hermit = G.chars.hermit(); G.scene.add(L.hermit.object); }
    const h = L.hermit.object, up = ss(seg(t, 4.35, 5.3)), shut = seg(t, 5.36, 5.62), shut2 = shut * shut, on = t > 4.1; h.visible = on; for (const o of L.hermit.parts || []) o.visible = on; if (!on) return; h.position.set(1.2, 19 + up * 12.5, L.town.tower - 13).add(O); h.rotation.y = .08;
    L.hermit.set({ anim: 'idle', t, k: 0, open: 0, crack: 0, look: a.set(0, 36, L.town.tower).add(O).clone(), clawL: { pos: V(lerp(-9.5, -3.4, shut2), lerp(30 + up * 6, 36.6, shut2), L.town.tower + lerp(-3, 1.2, shut2)).add(O), open: 1 - shut2 }, clawR: { pos: V(lerp(10.5, 3.6, shut2), lerp(31 + up * 7, 37.6, shut2), L.town.tower + lerp(-2, 1.6, shut2)).add(O), open: 1 - shut2 } });
  }
  function finish(L) { const r = L.resolve; say('end'); end(L); r?.(); }
  function epilogue(L, t, dt, P) {
    L.veil.style.opacity = (1 - ss(t / 1.2)).toFixed(3); sea(-8); L.town.glow.color.setHex(0xffc46a); animals(L, t + 6, 0); L.whale.position.set(-30 + (t % 40) * 2.2, 27, -58);
    if (!L.hermit) { L.hermit = G.chars.hermit(); L.hermit.object.position.set(-6.5, 0, -46).add(O); L.hermit.object.rotation.y = .2; G.scene.add(L.hermit.object); }   // still wearing its bell, but home, and welcome
    L.people.home(t); const h = L.hermit.object, s = Math.sin(h.rotation.y), c = Math.cos(h.rotation.y), claw = (sd, y, f) => a.set(h.position.x + c * sd * 8 + s * f, y, h.position.z - s * sd * 8 + c * f).clone(); a.copy(wp0(P)); L.hermit.set({ anim: 'idle', t, k: 0, open: 0, crack: 0, look: a.clone(), clawL: { pos: claw(-1, 1.6, 6), open: 0 }, clawR: { pos: claw(1, 8.5 + Math.sin(t * 3.4) * .5, 5 + Math.cos(t * 3.4) * .3), open: .0 } });
    once(L, 'home', 0, () => { say('home'); }); T().show(true); const hop = [2.2, 3.9, 5.0, 6.0, 6.9].map(x => seg(t, x, x + .5)).find(x => x > 0 && x < 1) || 0; P.yaw = lerp(lerp(.35, 2.6, ss(seg(t, 1.5, 2.1))), .06, ss(seg(t, 7.3, 8.3))); T().story = { roll: Math.sin(t * 1.6) * .05 + Math.sin(hop * PI * 2) * .12, boots: 1, eyes: t % 3.7 < .12 ? 0 : 1, wide: 1.05, happy: t > 2.1 ? 1 : 0, y: .88 + Math.sin(hop * PI) * .75, sq: 1 + Math.sin(hop * PI) * .1, look: .02, pitch: -.08, kick: hop ? Math.sin(t * 24) * .3 : 0 };
    const bells = [[0, 37, L.town.tower], [-60, 14, -70], [64, 18, -60], [-80, 22, -20], [86, 16, -28], [30, 30, -110]]; for (let i = 0; i < 6; i++) once(L, 'b' + i, 2.2 + [0, 1.7, 2.8, 3.8, 4.7, 5.4][i], () => { a.set(...bells[i]).add(O); say('answer', { n: i, pan: clamp(bells[i][0] / 80, -1, 1) }); if (!i) L.town.bell.ring(1, 1); for (let k = 0; k < 2; k++) G.fx.ringWave(a.clone(), (i ? 15 : 22) + k * 8, 0xffe7a0, { life: 1.5, face: 1, width: .12, delay: k * .22 }); G.fx.ringWave(wp0(P), 2.5, 0xffe7a0, { life: .5 }); });
    if (t > 8.2) { L.again = (L.again ?? 4) - dt; if (L.again < 0) { L.again = 5 + Math.random() * 4; const i = Math.floor(Math.random() * 6); a.set(...bells[i]).add(O); if (!i) L.town.bell.ring(.7, 1); G.fx.ringWave(a.clone(), 20, 0xffe7a0, { life: 1.6, face: 1, width: .1 }); say('answer', { n: i, pan: clamp(bells[i][0] / 80, -1, 1), quiet: true }); } }
    const u = ss(seg(t, 1.6, 8.6)), d = Math.max(0, t - 8.6) * .06; cut(t, mix([3.4, 1.5, 13.6], [1.75 - Math.sin(d) * 1.1, 1.45 + Math.sin(d * .7) * .3, 15.7 + Math.sin(d * .5) * .7], u), mix([1.4, .95, 9], [.75, 3.9, -6], u), lerp(40, 50, u) + (C().aspect < 1 ? 14 * u : 0)); once(L, 'rest', 8.2, () => { say('rest'); const r = L.resolve; L.resolve = null; r?.(); }); if (G.input.skip && t > 2.5 && L.resolve) { const r = L.resolve; L.resolve = null; r(); }
  }
  // THE BRIDGE from the last picture into High Tide, six seconds: he turns his bell over, sits down in it, they all look up, and the sea lifts him like a cork,
  // past the great bell, which answers, into the light. The set stays standing behind a white veil until the next place is there.
  function bridge(L, b, t, dt, P) {
    if (L.fresh) L.veil.style.opacity = (1 - ss(b / .5)).toFixed(3); else L.veil.style.opacity = '0'; sea(-8); animals(L, t + 6, 0); L.whale.position.set(-30 + (t % 40) * 2.2, 27, -58); L.people.home(Math.max(t, 16), ss(seg(b, 1.3, 2.4)));
    const go = seg(b, 2.0, 5.6), rise = go * go * (1.5 - .5 * go), y = .8 + rise * 78, x = lerp(1.4, 6.5, ss(go)), z = lerp(9, -44, ss(clamp(go * 1.15))), B = T().boat ??= {}; T().show(true); T().story = null; B.k = ss(seg(b, .35, 1.05)); B.sit = ss(seg(b, 1.15, 1.7)); B.z = .7 * (1 - B.sit); B.x = 0; B.stand = 1 - B.sit > .5 ? 1 : 0; B.up = b > 2.1; B.happy = b > 1.7 ? 1 : 0; B.pitch = -.25 * seg(b, 2, 2.6); B.roll = Math.sin(b * 5) * .12 * seg(b, 2, 2.6); B.turn = 0; B.spin = 0; B.lookX = 0;
    P.pos.set(x, b < 2 ? .8 - bump(b, 1.8, 2.02) * .25 : y - (1 - seg(b, 1.9, 2.1)) * .2, z).add(O); P.yaw = .06 + go * 1.1; P.facing.set(Math.sin(P.yaw), 0, Math.cos(P.yaw));
    once(L, 'br', 0, () => say('bridge')); once(L, 'brflip', .35, () => say('flip')); once(L, 'brlift', 2, () => { say('up2'); G.fx.burst('splash', P.pos, { scale: 1.4 }); G.fx.burst('bubbles', P.pos, { n: 14 }); }); once(L, 'brbell', 4.35, () => { say('answer', { n: 0, pan: 0 }); L.town.bell.ring(1.4, 1); a.set(0, 37, L.town.tower).add(O); for (let k = 0; k < 3; k++) G.fx.ringWave(a.clone(), 16 + k * 9, 0xffe7a0, { life: 1.1, face: 1, width: .14, delay: k * .12 }); }); once(L, 'brsky', 5.35, () => say('sky'));
    if (b > 2 && (L.sp = (L.sp || 0) - dt) < 0) { L.sp = .05; a.copy(P.pos); a.y -= .8; G.fx.burst('bubbles', a, { n: 3 }); }
    // one movement: from the last picture down to his feet, then under him, and up after him
    const u = ss(seg(b, 0, 1.5)), w = ss(seg(b, 1.9, 3.1)), from = [1.75, 1.45, 15.7], near = [2.9, .95, 13.2], under = [x + 2.3, Math.max(.6, y - 3.1 - go * 1.2), z + 4.6]; const e0 = mix(mix(from, near, u), under, w), l0 = mix(mix([.75, 3.9, -6], [1.4, 1.35, 9], u), [x - .3, y + 1.6 + go * 5, z - 2], w); cut(t, e0, l0, lerp(lerp(50, 42, u), 60, w) + (C().aspect < 1 ? 12 : 0));
    L.white ??= Object.assign(document.createElement('div'), { id: 'bridgewhite' }); if (!L.white.parentNode) { L.white.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;background:radial-gradient(circle at 50% 30%,#fffdf0 0%,#dff8ee 55%,#a9ecdf 100%)'; document.body.appendChild(L.white); } L.white.style.opacity = ss(seg(b, 4.7, 5.5)).toFixed(3);
    if (((G.input.skip && b > .3) || b >= 5.7) && L.resolve) { L.white.style.opacity = '1'; const r = L.resolve; L.resolve = null; r(); }
  }
  const bump = (t, a, b) => Math.sin(seg(t, a, b) * PI);
  const wp0 = () => V().copy(spot).add(O).setY(.8);
  return {
    get on() { return !!live; },
    prologue() { if (live) end(); return new Promise(r => { begin('prologue').resolve = r; }); }, epilogue() { if (live) end(); return new Promise(r => { begin('epilogue').resolve = r; }); },
    bridge() { if (!live || live.kind !== 'epilogue') { if (live) end(); begin('epilogue'); live.t = 30; live.fresh = true; } live.b = 0; return new Promise(r => { live.resolve = r; }); },
    stop() { if (live) { const r = live.resolve; end(); r?.(); } }, _seek(t) { if (live) live.t = t; }, get t() { return live?.t; },
  };
}
