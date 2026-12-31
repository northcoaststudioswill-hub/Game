// GRANNY TOLL (Pip). The bell Tolly wears is hers, and on her it FITS: it covers her to the shoulders and no further. Without it she is what he is without it, only grown: a mop that has seen every wind there is, white, tied up in a knot with a clapper stuck through it, and a scarf as red as his.
// createGranny(G) -> { group, frame(dt), pose(name, k?), bell, wear(k), look(x, y), dispose() }   the soles stand at y 0, her face looks to +z, 1.4 times as tall as he.
//   pose: 'stand' · 'lean' (behind him, both hands on the rim) · 'grab' (hands on the rim of her own bell) · 'lift' (she holds it over her head) · 'drop' (down in front of her, over somebody) · 'call' (hands round her mouth) · 'wave' · 'fly' (the sea takes her: up, coat and arms, eyes still down on him)
//   wear(1) it sits on her head, wear(0) it is gone from her (then Tolly's own is there); in 'grab', 'lift' and 'drop' it goes with her hands by itself.
import * as THREE from 'three';
import { part, merge, sph, cyl, tor, lathe, tube, taper, charMaterial, clamp, lerp, damp } from './build.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, UP = V(0, 1, 0), SCARLET = 0xe2342a, NAVY = 0x2b3a78, CREAM = 0xfff0d2, HEAD = 1.66, SH = [.33, 1.27, .02];
const POSE = { //      body: pitch, up   head: nod     right hand, left hand (from the middle, her own height)            bell: y over the head's place, z, tilt
  stand: { p: .02, h: 0, a: [[.56, .72, .12], [-.56, .72, .12]] },
  lean: { p: .3, h: -.28, a: [[.42, 1.0, .72], [-.42, 1.0, .72]] },
  grab: { p: .05, h: .05, a: [[.66, 1.5, .2], [-.66, 1.5, .2]], b: [.0, 0, 0] },
  lift: { p: -.06, h: -.3, a: [[.6, 2.32, .22], [-.6, 2.32, .22]], b: [.82, .08, -.08] },
  drop: { p: .5, h: .1, a: [[.58, .98, .98], [-.58, .98, .98]], b: [-.52, .98, .1] },
  call: { p: .14, h: -.08, a: [[.2, 1.56, .52], [-.2, 1.56, .52]] },
  hold: { p: 0, h: .12, a: [[.92, 1.62, .16], [-.56, .74, .14]] },      // somebody hangs from her hand (Gil)
  wave: { p: 0, h: -.05, a: [[.86, 2.08, .16], [-.52, .8, .2]] },
  fly: { p: .34, h: .5, a: [[.92, 1.86, .1], [-.72, 1.62, .5]] },
};
export function createGranny(G) {
  const group = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(); group.name = 'granny'; group.add(body); body.add(head); head.position.y = HEAD;
  const T = G.chars?.tolly?.parts, mats = [], M = o => { const m = charMaterial(G, o); mats.push(m); return m; }, wool = M({ rough: .82, env: .35, rim: .5, rimColor: 0xffd9b0, edge: .45 }), hairM = M({ rough: .85, env: .4, rim: .65, rimColor: 0xfff2d8, edge: .5 }), brass = M({ rough: .26, metal: .85, env: .95, rim: .5, rimColor: 0xffe2a8, edge: .8 });
  const add = (p, g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; p.add(o); return o; };
  // the coat: navy like his boots, buttoned once, one button missing; patched where one sits
  const coat = lathe([[.001, 1.42], [.16, 1.41], [.27, 1.35], [.33, 1.24], [.35, 1.05], [.37, .85], [.43, .6], [.52, .34], [.57, .2], [.55, .16], [.50, .18], [.001, .3]].reverse(), 26);
  { const q = coat.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), a = Math.atan2(q.getX(i), q.getZ(i)), k = clamp((.8 - y) / .6), w = 1 + Math.sin(a * 7 + .6) * .05 * k; q.setX(i, q.getX(i) * w); q.setZ(i, q.getZ(i) * w * (.92 + .08 * k)); } coat.computeVertexNormals(); }
  const geos = [part(coat, (c, x, y) => c.set(y < .235 ? 0xcdb594 : y > .9 ? 0x33448a : NAVY)), part(tor(.352, .035, 7, 26), 0x9c5a2a, { p: [0, .93, 0], r: [PI / 2, 0, 0], s: [1, .94, 1] }), part(new THREE.BoxGeometry(.13, .1, .05), 0xffc552, { p: [0, .93, .35] }),
    ...[1.18, 1.06, .78].map(y => part(cyl(.032, .032, .03, 10), 0xffc552, { p: [.0, y, .352 + (y < .9 ? .03 : 0)], r: [PI / 2, 0, 0] })), part(tube([[0, .69, .40], [.02, .66, .43]], .008, 4, 4), CREAM), part(new THREE.BoxGeometry(.2, .22, .03), 0xc2502c, { p: [.24, .5, .4], r: [-.2, .55, .12] }), part(new THREE.BoxGeometry(.17, .19, .035), 0x3f9c88, { p: [-.22, .45, -.43], r: [.2, PI + .5, -.1] })];
  add(body, merge(geos), wool);
  // the scarf, his red: twice round, a knot at the side
  const scarf = add(body, merge([part(tor(.27, .1, 9, 24), SCARLET, { p: [0, 1.36, .02], r: [PI / 2 - .1, 0, 0], s: [1.06, 1, 1] }), part(tor(.25, .085, 9, 24), 0xcc2a22, { p: [0, 1.46, .03], r: [PI / 2 + .1, 0, 0] }), part(sph(.1, 10, 8), 0xb5241e, { p: [-.2, 1.36, .24] })]), wool); void scarf;
  const ends = [0, 1].map(i => { const g = new THREE.Group(); g.position.set(-.2 + i * .05, 1.33, .27); body.add(g); const L = .62 - i * .14, q = new THREE.BoxGeometry(.17 - i * .02, L, .035, 1, 5, 1).translate(0, -L / 2, 0); add(g, part(q, (c, x, y) => c.set(Math.floor((y + L) * 9) === 0 ? CREAM : i ? 0xb5241e : SCARLET)), wool); return g; });
  // face, exactly his: the same dark, the same two lights
  const src = T?.kid.children.find(o => o.material?.uniforms?.uBlink), eye = src ? src.material.clone() : new THREE.MeshBasicMaterial({ color: 0x1b1026 }); mats.push(eye); const face = add(head, new THREE.SphereGeometry(.41, 24, 16), eye); face.castShadow = false; face.scale.set(1, .95, .98); const U = eye.uniforms || {};
  // two half moons of brass wire before the eyes, on the end of a nose nobody sees
  add(head, merge([-1, 1].map(s => part(tor(.125, .013, 5, 22), 0xffcf6a, { p: [s * .145, -.06, .405], r: [-.1, s * .3, 0] })).concat(part(tor(.05, .012, 5, 10, PI), 0xffcf6a, { p: [0, -.05, .432] }))), brass);
  // the hair: white, up into a knot, a clapper through it, and what never stays where it belongs
  const mop = new THREE.Group(); head.add(mop); const W = [0xfff6ea, 0xe9dff0, 0xffffff], hg = [part(new THREE.SphereGeometry(.44, 22, 13, 0, 2 * PI, 0, PI * .55).rotateX(-.62), W[0])];
  const lock = (a, e, r, l, c, out = .37) => { const g = new THREE.SphereGeometry(1, 9, 7), q = g.attributes.position; for (let k = 0; k < q.count; k++) { const y = (q.getY(k) + 1) / 2, w = Math.sin(Math.min(1, y * 1.2 + .14) * PI * .62) * (1 - y * y * .5); q.setXYZ(k, q.getX(k) * r * 1.5 * w + y * y * .05, y * l, q.getZ(k) * r * 1.5 * w); } g.computeVertexNormals(); const d = V(Math.sin(a) * Math.cos(e), Math.sin(e) + .55, Math.cos(a) * Math.cos(e) - .3).normalize(); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d)).translate(Math.sin(a) * Math.cos(e) * out, Math.sin(e) * out, Math.cos(a) * Math.cos(e) * out); hg.push(part(g, c)); };
  const cap = hg.splice(0); for (let i = 0; i < 18; i++) { const a = PI + (i / 18 - .5) * 2 * PI * .8, e = -.1 + (i * .618 % 1) * 1.0; if (Math.cos(a) * Math.cos(e) < .3 || e > .8) lock(a, e, .13, .27 + (i * .37 % 1) * .08, W[i % 3]); }
  for (const s of [-1, 1]) { lock(s * 1.25, .15, .06, .3, W[2], .4); lock(s * .5, 1.05, .1, .2, W[1]); }
  const locks = add(mop, merge(hg), hairM); hg.length = 0; hg.push(...cap, part(sph(.215, 14, 10), W[0], { p: [0, .56, -.1], s: [1.08, .86, 1] }), part(tor(.13, .06, 7, 16), W[1], { p: [0, .6, -.09], r: [PI / 2 - .3, 0, 0] }), part(tor(.17, .028, 6, 18), SCARLET, { p: [0, .455, -.1], r: [PI / 2, 0, 0] })); add(mop, merge(hg), hairM);
  const pin = add(mop, merge([part(cyl(.02, .02, .74, 7), 0xd08c30, { r: [0, 0, 1.15] }), part(sph(.075, 12, 9), 0xffc348, { p: [.36, .16, 0], s: [1, 1.1, 1] })]), brass); pin.position.set(0, .56, -.08);
  // boots and arms: his mittens, his sleeves, longer
  const boots = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .19, .2, .03); body.add(g); add(g, merge([part(cyl(.1, .1, .2, 12), 0xe2473c, { p: [0, .04, 0] }), part(sph(.16, 14, 10), 0x6a3a2a, { p: [0, -.09, .08], s: [1, .72, 1.3] }), part(cyl(.16, .165, .05, 16), 0x3a2018, { p: [0, -.17, .07], s: [1, 1, 1.32] })]), wool); return g; });
  const mittG = merge([part(sph(.115, 14, 10), CREAM, { s: [.95, 1.05, .8] }), part(sph(.054, 10, 8), CREAM, { p: [.085, .03, .04] }), part(tor(.082, .034, 7, 14), SCARLET, { p: [0, -.095, 0], r: [PI / 2, 0, 0] })]), sleeveG = part(cyl(.062, .088, 1, 10).translate(0, .5, 0), 0x33448a);
  const arms = [1, -1].map(s => ({ s, up: add(body, sleeveG, wool), lo: add(body, sleeveG, wool), hand: add(body, mittG, wool), at: V(s * .56, .72, .12), v: V() }));
  // her bell IS his bell
  const bell = new THREE.Group(); if (T) { const c = T.bell.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); c.traverse(o => { o.visible = true; }); const lost = []; c.traverse(o => { if (o.name === 'reef') lost.push(o); }); for (const o of lost) o.parent.remove(o); bell.add(c); } head.parent.add(bell);
  let name = 'stand', t = 0, blink = 2.4, bt = 9, worn = 1, b = V(0, 0, 0), swing = 0, pt = 0; const cur = { p: .02, h: 0, tilt: 0, lx: 0, ly: 0, wx: 0, wy: 0, off: 0 }, S = V(), E = V(), d = V(), q = new THREE.Quaternion();
  const seg = (m, p, r) => { d.subVectors(r, p); const l = d.length() || 1e-4; m.position.copy(p); m.quaternion.copy(q.setFromUnitVectors(UP, d.divideScalar(l))); m.scale.set(1, l, 1); };
  const api = { group, bell, head, get name() { return name; }, look(x, y) { cur.wx = x; cur.wy = y; }, wear(k) { worn = k; }, pose(n) { if (POSE[n] && n !== name) { name = n; pt = 0; } return api; },
    snap() { const P = POSE[name]; cur.p = P.p; cur.h = P.h; for (const [i, A] of arms.entries()) A.at.set(...P.a[i]); if (P.b) b.set(0, P.b[0], P.b[1]); return api; },
    frame(dt) {
      t += dt; pt += dt; const P = POSE[name], fly = name === 'fly', k = fly ? 6 : name === 'drop' ? 11 : 8, br = Math.sin(t * 2.1) * .012; cur.p = damp(cur.p, P.p, k, dt); cur.h = damp(cur.h, P.h, k, dt); cur.off = damp(cur.off, fly ? 1 : 0, 5, dt); cur.lx = damp(cur.lx, cur.wx, 9, dt); cur.ly = damp(cur.ly, cur.wy, 9, dt);
      body.rotation.set(cur.p, 0, Math.sin(t * 1.3) * .012 + cur.off * Math.sin(t * 5) * .07); body.scale.set(1 - br * .5, 1 + br, 1 - br * .5); head.rotation.set(cur.h - cur.p * .75, cur.lx * .5, Math.sin(t * .9) * .03); head.position.y = HEAD + br;
      const H = P.b; b.lerp(S.set(0, H ? H[0] : 0, H ? H[1] : 0), 1 - Math.exp(-(name === 'drop' ? 13 : 9) * dt)); cur.tilt = damp(cur.tilt, H ? H[2] : 0, 9, dt); bell.visible = worn > .02; bell.position.set(0, HEAD - .22 + b.y, .02 + b.z); bell.rotation.set(head.rotation.x * (H ? 0 : 1) + cur.tilt + (name === 'drop' ? -cur.p : 0), 0, 0); bell.scale.setScalar(clamp(worn, .001, 1));
      { const under = worn > .02 && b.y < .4 && Math.abs(b.z) < .4; if (under) mop.scale.set(.86, .74, .84); else { mop.scale.y = damp(mop.scale.y, 1 + cur.off * .12, 7, dt); mop.scale.x = mop.scale.z = damp(mop.scale.x, 1, 7, dt); } locks.visible = !under; } mop.rotation.z = Math.sin(t * 6.5) * (.012 + cur.off * .05); pin.visible = mop.scale.y > .8;
      for (const [i, A] of arms.entries()) { E.set(...P.a[i]); if (name === 'wave' && !i) { E.x += Math.sin(t * 8) * .2; } if (fly) { E.x += Math.sin(t * 7 + i * 2) * .1; E.y += Math.cos(t * 6 + i) * .1; } if (name === 'stand') E.y += br; A.at.lerp(E, 1 - Math.exp(-k * dt)); S.set(A.s * SH[0], SH[1], SH[2]); const L = S.distanceTo(A.at), bend = Math.sqrt(Math.max(0, .52 - L * L * .26)) * .55; E.lerpVectors(S, A.at, .5); E.x += A.s * bend * .7; E.y -= bend * .5; seg(A.up, S, E); seg(A.lo, E, A.at); A.hand.position.copy(A.at); d.subVectors(A.at, E).normalize(); A.hand.quaternion.setFromUnitVectors(UP, d); A.hand.scale.x = -A.s; }
      for (const [i, g] of ends.entries()) g.rotation.set(-cur.p + .06 + Math.sin(t * (2.2 + cur.off * 9) + i) * (.04 + cur.off * .2) - cur.off * .9, 0, .1 * (i ? 1 : -1) - cur.off * (1.2 + i * .35) + Math.sin(t * 1.7 + i) * .03);
      for (const [i, g] of boots.entries()) g.rotation.x = cur.off * (.7 + Math.sin(t * 8 + i * PI) * .5); group.updateMatrixWorld(true);
      if ((blink -= dt) < 0) { blink = 2 + (t * 7.3 % 1) * 3; bt = 0; } bt += dt; if (U.uBlink) { U.uBlink.value = bt < .16 ? Math.sin(bt / .16 * PI) : 0; U.uLook.value.set(cur.lx * .07, -cur.ly * .06 - .012); if (U.uWide) U.uWide.value = damp(U.uWide.value, fly ? 1.18 : .94, 8, dt); if (U.uGlow) U.uGlow.value = 1; if (U.uHappy) U.uHappy.value = name === 'wave' ? 1 : 0; }
      void swing; void lerp; void taper;
    },
    dispose() { group.removeFromParent(); group.traverse(o => { if (o.isMesh && !bell.children[0]?.getObjectById(o.id)) o.geometry.dispose(); }); for (const m of mats) m.dispose(); } };
  return api.snap();
}
export default createGranny;
