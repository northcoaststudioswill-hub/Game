// TWO WITHOUT A HOUSE (Vera). He took the bell because he is too big for every shell; Tolly sits under a bell that is too big for him. They are the same person, and one sees it in one frame shown twice.
// bareHermit(G, rig): takes the great bell off a hermit and shows what nobody was meant to see. createLook(G, base, parts): the scene after the last blow, 9 s, used by combat/finale.js.
import * as THREE from 'three';
import { part, merge, sph, taper, charMaterial, clamp, lerp } from '../chars/build.js';
import { act, pose as calm, slip } from './acting.js';
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ss = k => { k = clamp(k); return k * k * (3 - 2 * k); }, seg = (t, a, b) => clamp((t - a) / (b - a)), bump = (t, a, b) => Math.sin(seg(t, a, b) * PI);
// the soft part: a pale curled tail, rosy where it bends, with a few freckles
const tailGeo = () => merge([part(taper([[0, 2.5, -1.2], [0, 2.9, -4], [.3, 4.4, -6.6], [.9, 7.0, -6.9], [1.5, 9.4, -5.2], [.6, 10.3, -3.4], [-.6, 9.4, -3.0], [-.2, 8.5, -3.6]], u => 2.75 * Math.pow(1 - u * .93, .8) + .12, 40, 18), (c, x, y, z) => { const r = Math.sin(y * 2.1 + z * 1.5); c.set(r > .72 ? 0xf0a08c : Math.sin(x * 5 + 1) * Math.sin(y * 4.3) * Math.sin(z * 4.9) > .55 ? 0xe88a78 : 0xffdcc4); }),
  ...[-1, 1].flatMap(s => [0, 1].map(i => part(sph(.42, 10, 8), 0xf0a08c, { p: [s * (2.1 - i * .5), 1.6 + i * .5, -3 - i * 1.7], s: [.7, 1.5, .7], r: [.5, 0, s * .5] })))]);
export function bareHermit(G, rig) {
  const pose = rig.object.children[0], shell = pose.children[1], mat = charMaterial(G, { rough: .5, env: .5, rim: .8, rimColor: 0xffe0c8 }), tail = new THREE.Mesh(tailGeo(), mat); tail.castShadow = true; pose.add(tail);
  return { pose, shell, tail, tick(t, shy = 0) { tail.rotation.set(Math.sin(t * 1.9) * .03 - shy * .1, Math.sin(t * 1.3) * .05, Math.sin(t * 2.3) * .02); tail.scale.setScalar(1 - shy * .07 + Math.sin(t * 2.1) * .01); }, dispose() { pose.remove(tail); tail.geometry.dispose(); mat.dispose(); } };
}
// a copy of Tolly's own bell, for when somebody else holds it
export function littleBell(G) {
  const T = G.chars.tolly; let b = null; T.root.traverse(o => { if (!b && o.isMesh && o.geometry === T.geos.bg) b = o.parent; }); const g = new THREE.Group(); if (!b) return g; const c = b.clone(true); c.visible = true; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); g.add(c); return g;
}
export const LOOK = { big: 1.8, small: 3.35, reach: 4.75, take: 5.85, over: 6.8, tock: 7.05, again: 8.1, end: 9 };
export function createLook(G, base, parts) {
  const rig = { object: parts[0], parts: parts.slice(1) }, bare = bareHermit(G, rig), B = littleBell(G), K = LOOK, T = () => G.chars.tolly, P = G.player, a = V(), b = V(), d = V(), at = V(), mark = {}; let t = 0, done = false, yaw = 0, light = 0; G.scene.add(B); T().root.updateMatrixWorld(true);
  const L = (x, y, z, o = V()) => o.set(base.x + Math.cos(yaw) * x + Math.sin(yaw) * z, base.y + y, base.z - Math.sin(yaw) * x + Math.cos(yaw) * z);
  // he looks where the ground is free: between two footings, as near as possible to where he looked before
  { const y0 = rig.object.rotation.y, clear = (x0, y1, z0, x2, y2, z2) => { L(x0, y1, z0, a); L(x2, y2, z2, b); d.subVectors(b, a); const l = d.length(), h = G.physics.raycast(a, d.divideScalar(l), l); return h ? h.distance / l : 1; }; let best = -9, by = y0; for (let i = -8; i <= 8; i++) { yaw = y0 + i * PI / 8 * .5; const f = Math.min(clear(0, 1.2, 7.5, 1.6, 1.2, 16.4), clear(-1.6, 1.4, 7.5, -1.6, 1.4, 14), clear(1.6, 3.4, 7.5, 0, 3.6, 17), clear(-.9, 1.9, 11.9, -7.7, 1.5, 8.6), clear(-1.2, 2.2, 9, -7.7, 1.5, 8.6)) - Math.abs(i) * .02; if (f > best) { best = f; by = yaw; } } yaw = by; }
  const gr = G.physics.groundAt(...L(0, 4, 12, a).toArray(), 12), gy = gr ? gr.point.y - base.y : 0, say = (step, s) => { if (t >= s && !mark[step]) { mark[step] = 1; G.events.emit('cine', { name: 'look', step }); return true; } return false; };
  const claw = (x, y, z, open = 0) => ({ pos: L(x, y, z).clone(), open }), mixC = (p, q, k) => claw(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k), lerp(p[3] || 0, q[3] || 0, k));
  const pose = { yaw, anim: 'idle', t: 0, k: 0, open: 0, crack: 0, look: V(), clawL: claw(-6.6, 1.5, 5), clawR: claw(6.6, 1.5, 5) };
  // what the big one does, and what the small one does: the same thing
  const LIE = [2.0, .34, 9.7];
  function big(t) {
    pose.yaw = yaw; pose.t = t; const e = t - K.big, pat = ss(seg(e, .05, .32)) * (1 - ss(seg(e, 1.0, 1.25))), tap = Math.abs(Math.sin((e - .32) * 8)) * .8 * (e > .32 && e < 1.05 ? 1 : 0), shy = ss(seg(e, 1.05, 1.4)) * (1 - ss(seg(t, K.reach - .2, K.reach + .5)));
    const shyL = ss(seg(e, 1.05, 1.4)) * (1 - ss(seg(t, K.reach - .9, K.reach - .15)));   /* the left one is back in its place before the lens moves to that side: it used to go right through the lens (Bo, Knox) */ const home = [6.6, 1.5, 5], top = [3.0, 8.4 - tap, 1.6, .08], hide = [2.6, 3.0, 6.4, 0]; const w = (s, h) => { const y = s < 0 ? shyL : shy, p = [lerp(lerp(h[0], top[0], pat), hide[0], y), lerp(lerp(h[1], top[1], pat), hide[1], y), lerp(lerp(h[2], top[2], pat), hide[2], y), lerp(0, .08, pat)]; return claw(s * p[0], p[1], p[2], p[3]); };
    pose.clawL = w(-1, home); pose.clawR = w(1, home);
    if (t > K.reach) { // slowly, with two tips, as one takes something that breaks
      const out = ss(seg(t, K.reach, K.take - .15)), up = ss(seg(t, K.take + .1, K.over)), back = ss(seg(t, K.tock + .15, K.tock + 1.1)), P0 = [6.2, 1.6, 5.2, 0], P1 = [3.5, 1.5, 6.0, .07], P2 = [1.5, 3.0, 8.2, .07]; const p = P0.map((v, i) => lerp(lerp(lerp(v, P1[i], out), P2[i], up), [6.0, 1.5, 5.4, 0][i], back)); p[1] += Math.sin(up * PI) * .8; pose.clawR = claw(...p);
    }
    const eye = t < K.big ? L(0, 10 + seg(t, .2, 1.7) * 34, 9) : e < 1.1 ? L(0, 11, 6) : L(0, gy + .7, 12); pose.look.lerp(eye, t < .05 ? 1 : .14); bare.tick(t, shy);
  }
  function small(t) {
    const S = calm(); S.bare = 1; S.wide = 1.15; const s = t - K.small, pat = ss(seg(s, .08, .32)) * (1 - ss(seg(s, .95, 1.15))), tap = Math.abs(Math.sin((s - .32) * 10)) * .1 * (s > .32 && s < .95 ? 1 : 0), shy = ss(seg(s, .98, 1.25));
    if (pat > 0 || shy > 0) S.mitts = [-1, 1].map(q => [q * lerp(lerp(.5, .24, pat), .2, shy), lerp(lerp(.55, 1.42 - tap, pat), .62, shy), lerp(lerp(.2, .06, pat), .42, shy)]);
    if (t < K.small) S.look = .08; else S.look = pat * .09 - shy * .03; S.lookX = shy * Math.sin(s * 5) * .03; S.sq = 1 - tap * .3 - shy * .05; S.y = .88 - shy * .04;
    if (t > K.reach) { const f = ss(seg(t, K.take + .3, K.over - .2)), o = seg(t, K.tock, K.tock + .1); S.look = .06; S.wide = 1.3; S.pitch = -.22 * f * (1 - o); S.sq = 1 - .13 * f * (1 - o); S.roll = Math.sin(t * 52) * .02 * f * (1 - o); if (f > .6 && t < K.tock + .12) S.eyes = 0; const c = 1 - seg(t, K.over + .02, K.tock); if (t > K.over) S.bare = c >= 1 ? .99 : c * .99; }
    if (t > K.tock) { S.bare = 0; S.mitts = null; const q = t - K.tock; S.sq = 1 - .16 * bump(q, 0, .16); S.pitch = 0; S.roll = 0; slip(S, q, 0, .24); if (q > .8) { const h = ss(seg(q, .8, .95)); S.look = .085 * h; S.pitch = -.2 * h; S.wide = 1.25; if (q > .86) S.happy = 1; S.bell = Math.max(S.bell, .08 * h); } }
    T().story = S; P.pos.copy(L(0, gy, 12, a)); P.pos.y += .02; P.vel.set(0, 0, 0); P.yaw = yaw + PI; P.facing.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)); P.grounded = true;
  }
  function bell(t) { // it lies where it fell; then it hangs between two tips
    if (t > K.over + .02) { B.visible = false; return; } B.visible = true; if (t < K.take) { const r = Math.exp(-t * 1.6); L(LIE[0], gy + LIE[1], LIE[2], B.position); B.rotation.set(1.42, yaw + .7, Math.sin(t * 9) * .22 * r, 'YXZ'); return; }
    const g = rig.parts[4]; if (!g) return; g.updateWorldMatrix(true, false); a.set(0, -.1, 3.3).applyMatrix4(g.matrixWorld); const k = ss(seg(t, K.take, K.take + .35)), e = ss(seg(t, K.over - .45, K.over)); L(LIE[0], gy + LIE[1], LIE[2], b).lerp(a, k); b.lerp(L(0, gy + 1.42, 12, a), e); B.position.copy(b); B.rotation.set(lerp(1.42, Math.sin(t * 6) * .12, k), lerp(yaw + .7, yaw + PI, k), 0, 'YXZ');
  }
  function lens(t) {
    const C = G.camera, cut = (p, q, fov) => { C.position.copy(L(...p, a)); C.up.set(0, 1, 0); C.lookAt(L(...q, b)); if (C.aspect < 1.25) fov = Math.min(84, 2 * Math.atan(Math.tan(fov * PI / 360) * Math.max(1, .98 / C.aspect)) * 180 / PI); if (Math.abs(C.fov - fov) > .01) { C.fov = fov; C.updateProjectionMatrix(); } }, m = (p, q, k) => p.map((v, i) => lerp(v, q[i], k)), y = gy, up = C.aspect < .8, off = (p, q, k) => up ? p.map((v, i) => i === 1 ? v + .5 * (k - 1) : q[i] + (v - q[i]) * k) : p;   // upright two of them do not fit side by side: a step back, and look a little more at the small one (Kit)
    // the two faces have ONE frame, only the measure is different: that is the whole scene
    const F = k => cut(m([.5, 3.5, 17.2], [.35, 3.7, 16.2], k), [0, 4.9, 3], 40), f = k => cut(m([.09, y + .62, 8.95], [.06, y + .66, 9.15], k), [0, y + .86, 12], 34);
    if (t < K.big) { const k = ss(seg(t, 0, K.big)); cut(off(m([1.55, y + .85, 15.3], [1.35, y + .7, 14.9], k), [.2, 0, 12], 1.75), m([.2, 4.2, 0], [.1, 7.4, 0], ss(seg(t, .4, 1.6))), 58); }
    else if (t < K.small) F(seg(t, K.big, K.small)); else if (t < K.reach) f(seg(t, K.small, K.reach)); else if (t < K.tock + .22) cut(off(m([-7.9, y + 1.35, 8.5], [-7.1, y + 1.25, 8.9], ss(seg(t, K.reach, K.tock))), [.4, 0, 10], 1.12), m([.4, 3.0, up ? 10.4 : 9.0], [.4, 2.5, up ? 11 : 9.7], ss(seg(t, K.reach, K.tock))), 48); else if (t < K.again) f(seg(t, K.tock, K.again)); else F(seg(t, K.again, K.end));
  }
  P.setCine?.(true);
  return {
    get pose() { return pose; }, get t() { return t; }, get done() { return done; }, K, bare, _seek(s) { t = s; },
    step(dt) {
      if (done) return; t += dt; say('lift', 0); if (say('big', K.big + .15) || say('small', K.small + .1) || say('reach', K.reach) || say('take', K.take) || say('eyes', K.tock + .62)) { /* only for the ear */ }
      if (say('tock', K.tock)) { G.fx.ringWave?.(L(0, gy + 1.1, 12).clone(), 3.2, 0xffe7a0, { life: .6, face: 1 }); }
      const r = seg(t, .15, 2.0), rise = Math.pow(r, 2) * 40; bare.shell.position.y = rise; bare.shell.position.z = -r * 2; bare.shell.visible = rise < 39.5; if (rise < 39.5 && t > .1 && (light -= dt) < 0) { light = .07; G.fx.burst('bubbles', L((Math.random() - .5) * 6, rise + 1, (Math.random() - .5) * 6, a), { n: 3 }); }
      big(t); small(t); if (t >= K.end || ((G.input.any || G.input.skip) && t > .1)) { done = true; bare.shell.visible = false; B.visible = false; T().story = null; T().bare = 0; T().clapper.visible = T().rope.visible = true; }
    },
    frame() { if (done) return; T().clapper.visible = T().rope.visible = false; /* the clapper would hang before his face */ bell(t); lens(t); },
    dispose() { G.scene.remove(B); bare.dispose(); if (!done) { T().story = null; } },
  };
}

// THE HOUSE THAT IS BIG ENOUGH: one of the ships that hung over the town, keel up, a chimney, lamps along the rim. It is put where his bell was, so it moves with him.
export function shipHouse(G, bare) {
  const g = new THREE.Group(), ship = G.art.prop('ship', { length: 18, seed: 4, broken: .03, masts: 1 }), hull = ship.children[0], glow = new THREE.MeshBasicMaterial({ color: 0x5a3a1a }), stone = G.art.material('stone'), parts = []; hull.removeFromParent(); hull.rotation.set(0, 0, PI); hull.scale.set(1.66, 1.7, 1); hull.castShadow = true; g.add(hull);
  const lampG = new THREE.SphereGeometry(.42, 12, 9), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); parts.push(geo); return o; }; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = 5.6 - i * 3.6; add(lampG, glow, s * (4.95 - Math.max(0, Math.abs(z) - 2) * .22), -.5, z); } add(new THREE.SphereGeometry(.6, 14, 10), glow, 0, -2.3, 9.3);
  const chim = add(new THREE.BoxGeometry(1.7, 3.2, 1.7), stone, .5, 5.6, -3.5), cap = add(new THREE.BoxGeometry(2.2, .45, 2.2), stone, .5, 7.3, -3.5); chim.castShadow = cap.castShadow = true; g.position.set(0, 5.6, -6.4); g.rotation.x = -.2; g.visible = false; bare.pose.add(g);
  return { g, y0: 5.6, light(k) { glow.color.setRGB(lerp(.25, 1.5, k), lerp(.14, .95, k), lerp(.06, .42, k)); }, smoke: v => v.set(.5, 8, -3.5).applyMatrix4(g.matrixWorld), dispose() { bare.pose.remove(g); for (const p of new Set(parts)) p.dispose(); glow.dispose(); } };
}
