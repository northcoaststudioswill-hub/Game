// THE CAST: the two people a new player meets first, built to hold a close-up. Each returns its groups plus
// act(t, talk, listen): hands, brows, eyelids and mouth, driven by js/npclife.js's speaking weight.
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { bakeGroup } from './builder.js';

export const M = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
export const ol = (m, w = 0.025) => { m.add(new THREE.Mesh(m.geometry, outline(w))); return m; };
// (triangles go where the size is: a body gets a smooth sphere, a knuckle doesn't need one)
export const S = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, w = 0.022) => { const m = M(new THREE.SphereGeometry(r, r > 0.4 ? 18 : r > 0.17 ? 12 : 8, r > 0.4 ? 11 : r > 0.17 ? 7 : 5), mat, x, y, z); if (w) ol(m, w); m.scale.set(sx, sy, sz); return m; };
export const cap = (r, l, mat, x, y, z, w = 0.02) => { const m = M(new THREE.CapsuleGeometry(r, l, 2, 8), mat, x, y, z); if (w) ol(m, w); return m; };
export const shade = (root) => root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
// an eye that can blink: a white, a pupil with a glint, and a lid in the skin colour that slides down over it
export function eye(head, skin, x, y, z, r, tilt = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); head.add(g);
  g.add(S(r, toon(0xfffaf0), 0, 0, 0, 1, 1.1, 0.7, 0.012)); const pupil = new THREE.Group(); g.add(pupil); pupil.add(M(new THREE.SphereGeometry(r * 0.52, 10, 7), toon(0x1a1220), 0, 0, r * 0.45)); pupil.add(M(new THREE.SphereGeometry(r * 0.16, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), r * 0.18, r * 0.2, r * 0.9));
  const lid = M(new THREE.SphereGeometry(r * 1.12, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2), skin); lid.scale.set(1, 1.1, 0.78); lid.rotation.z = tilt; g.add(lid); return { g, pupil, lid };
}
// from across the plaza nobody sees the ink line or a fine shadow: dropping them there halves what a character costs
export function distance(root) { const ink = [], cast = []; root.traverse((o) => { if (!o.isMesh) return; if (o.material.side === THREE.BackSide) { o.castShadow = false; ink.push(o); } else if (o.castShadow) cast.push([o, (o.geometry.index?.count || o.geometry.attributes.position?.count || 0)]); }); let was = null; return (d) => { const f = d > 15 ? 2 : d > 10 ? 1 : 0; if (f === was) return; was = f; for (const o of ink) o.visible = f === 0; for (const [o, n] of cast) o.castShadow = f < 2 && (f === 0 || n > 600); }; }
export const blink = (t, ph) => { const k = (t + ph) % 3.7; return k < 0.14 ? Math.sin(k / 0.14 * Math.PI) : 0; };

// MOE GRUBBINS: a walrus in a blue bathrobe who collects doorbells, and wears the best ones like medals
export function moeModel() {
  const g = new THREE.Group(), skin = toon(0x9d7b6b), muzzle = toon(0xc3a18c), robe = toon(0x3a6ad1), robeD = toon(0x2a4c9e), shirt = toon(0xfff0d2), sash = toon(0xe0503f), tusk = toon(0xfff6e4), hair = toon(0x5a3a2a), gold = toon(0xffc93a), ink = toon(0x1a1220), fez = toon(0xd84040), slip = toon(0xe8863a);
  const body = new THREE.Group(); g.add(body);
  body.add(S(1, robe, 0, 1.15, 0, 1.12, 1.15, 1)); body.add(S(0.84, shirt, 0, 1.24, 0.36, 0.78, 1.0, 0.86, 0)); for (const y of [0.98, 1.24, 1.5]) body.add(M(new THREE.TorusGeometry(0.6, 0.012, 5, 18, 2.2).rotateX(Math.PI / 2).rotateY(Math.PI / 2 + 0.47 + Math.PI), toon(0xd9b98a), 0, y, 0.44));
  for (const s of [-1, 1]) { const l = M(new THREE.CapsuleGeometry(0.1, 1.15, 2, 6), robeD, 0.56 * s, 1.36, 0.8); l.rotation.set(-0.16, 0, 0.3 * s); l.scale.z = 0.5; body.add(ol(l, 0.015)); } // lapels
  const belt = M(new THREE.TorusGeometry(1.075, 0.1, 7, 32).rotateX(Math.PI / 2), sash, 0, 0.78, 0.0); belt.scale.set(1.03, 1.2, 0.95); body.add(ol(belt, 0.015)); body.add(S(0.14, sash, 0.2, 0.78, 1.03, 1.2, 0.9, 0.7)); for (const s of [-1, 1]) { const e = M(new THREE.BoxGeometry(0.14, 0.42, 0.05), sash, 0.2 + 0.09 * s, 0.52, 1.0); e.rotation.set(0.25, 0, 0.18 * s); body.add(e); }
  [[-0.72, 1.5, 0.63], [-0.85, 1.24, 0.6], [-0.66, 1.2, 0.8]].forEach(([x, y, z], i) => { const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.set(-0.15, -0.75, 0.12); p.add(ol(M(new THREE.BoxGeometry(0.17, 0.24, 0.05), i === 1 ? toon(0xe8e8ee) : gold), 0.01)); p.add(M(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 12).rotateX(Math.PI / 2), [sash, ink, toon(0x3ff2d6)][i], 0, 0, 0.04)); body.add(p); }); // his favourites, worn like medals
  for (const s of [-1, 1]) { body.add(S(0.3, slip, 0.45 * s, 0.14, 0.45, 1, 0.55, 1.5)); body.add(S(0.1, shirt, 0.45 * s, 0.3, 0.72, 1, 1, 1, 0.01)); }
  // arms: robe sleeves, a cream cuff, a flipper of a hand
  const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(0.98 * s, 1.72, 0.12); body.add(a); a.add(cap(0.23, 0.52, robe, 0, -0.38, 0, 0.022)); a.add(M(new THREE.TorusGeometry(0.2, 0.07, 5, 12).rotateX(Math.PI / 2), shirt, 0, -0.74, 0)); a.add(S(0.2, skin, 0, -0.95, 0.03, 1, 1.15, 0.6)); a.add(S(0.075, skin, -0.16 * s, -0.86, 0.06, 0.9, 1.5, 0.9, 0.012)); for (const k of [-1, 0, 1]) a.add(M(new THREE.CapsuleGeometry(0.012, 0.1, 2, 6), robeD, 0.06 * k, -1.06, 0.14)); return a; });
  // head
  const head = new THREE.Group(); head.position.set(0, 2.28, 0.14); body.add(head); head.add(S(0.72, skin, 0, 0.06, 0, 1.14, 0.94, 1)); head.add(S(0.5, skin, 0, -0.32, 0.05, 1.5, 0.75, 1.1, 0)); for (const s of [-1, 1]) head.add(S(0.1, skin, 0.8 * s, 0.1, -0.05, 0.6, 1, 1, 0.015));
  const snout = new THREE.Group(); snout.position.set(0, -0.2, 0.52); head.add(snout); for (const s of [-1, 1]) { snout.add(S(0.32, muzzle, 0.24 * s, 0, 0.08, 1.05, 0.85, 0.95)); const t = M(new THREE.ConeGeometry(0.085, 0.72, 10), tusk, 0.26 * s, -0.5, 0.2); t.rotation.set(Math.PI - 0.12, 0, 0.06 * s); snout.add(ol(t, 0.014)); for (let k = 0; k < 6; k++) snout.add(M(new THREE.SphereGeometry(0.014, 6, 4), hair, (0.16 + 0.09 * (k % 3)) * s, 0.04 - 0.09 * Math.floor(k / 3), 0.4 - 0.03 * (k % 3))); }
  snout.add(S(0.13, ink, 0, 0.2, 0.3, 1.35, 0.8, 0.8, 0)); snout.add(M(new THREE.SphereGeometry(0.03, 6, 4), toon(0x8a80a0), 0.05, 0.25, 0.39));
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const b = M(new THREE.CapsuleGeometry(0.075 - k * 0.006, 0.3, 2, 6), hair, (0.1 + k * 0.105) * s, 0.02 - k * 0.055, 0.36 - k * 0.035); b.rotation.set(-0.15, 0, (0.35 + k * 0.17) * s); snout.add(k % 2 ? b : ol(b, 0.012)); } // the moustache
  const mouth = S(0.16, toon(0x5a1f2c), 0, -0.34, 0.16, 1.2, 0.5, 0.6, 0); snout.add(mouth);
  const eyes = [-1, 1].map((s) => eye(head, skin, 0.29 * s, 0.2, 0.6, 0.135, -0.12 * s)), brows = [-1, 1].map((s) => { const b = new THREE.Group(); b.position.set(0.31 * s, 0.42, 0.66); head.add(b); for (let k = -1; k <= 1; k++) { const h = M(new THREE.CapsuleGeometry(0.055, 0.12, 2, 6), hair, 0.09 * k, 0.012 * (1 - Math.abs(k)), 0); h.rotation.z = Math.PI / 2 + 0.25 * k; b.add(h); } return b; });
  const hat = new THREE.Group(); hat.position.set(0.12, 0.7, -0.04); hat.rotation.z = -0.2; head.add(hat); hat.add(ol(M(new THREE.CylinderGeometry(0.25, 0.34, 0.46, 20), fez, 0, 0.16, 0), 0.02)); hat.add(M(new THREE.CylinderGeometry(0.345, 0.345, 0.05, 20), gold, 0, -0.05, 0)); hat.add(M(new THREE.SphereGeometry(0.05, 6, 4), gold, 0, 0.41, 0)); const tas = new THREE.Group(); tas.position.set(0, 0.42, 0); hat.add(tas); const cord = M(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 6), gold, 0.14, -0.01, 0.06); cord.rotation.z = Math.PI / 2 - 0.12; tas.add(cord); tas.add(M(new THREE.CylinderGeometry(0.025, 0.06, 0.2, 10), gold, 0.29, -0.12, 0.06));
  shade(g); const lids = eyes.map((e) => e.lid), pup = eyes.map((e) => e.pupil); bakeGroup(body, [head, ...arms]); bakeGroup(head, [snout, ...lids, ...pup, ...brows, tas]); bakeGroup(snout, [mouth]); arms.forEach((a) => bakeGroup(a)); brows.forEach((b) => bakeGroup(b)); pup.forEach((b) => bakeGroup(b)); bakeGroup(tas);
  const far = distance(g); return { g, body, head, act(t, talk = 0, listen = 0, d = 0) {
    far(d); if (d > 40) return; const w = Math.sin(t * 5.2), w2 = Math.sin(t * 3.7 + 1), b = blink(t, 0.4); arms[0].rotation.set(-0.12 - talk * (0.9 + w * 0.35), 0, -0.34 - talk * 0.25 + w2 * 0.1 * talk); arms[1].rotation.set(-0.12 - talk * (0.55 + w2 * 0.45), 0, 0.34 + talk * 0.35 + w * 0.12 * talk);
    head.rotation.set(talk * w2 * 0.06 + listen * 0.05, 0, Math.sin(t * 0.9) * 0.03 + talk * w * 0.05); snout.position.y = -0.2 + talk * Math.abs(Math.sin(t * 11)) * 0.045; mouth.scale.y = 0.3 + talk * Math.abs(Math.sin(t * 11)) * 1.1; lids.forEach((l) => { l.rotation.x = -0.35 + 0.18 * listen + b * 1.35; }); brows.forEach((r, i) => { const s = i ? 1 : -1; r.rotation.z = 0.26 * s - talk * Math.max(0, w2) * 0.55 * s; r.position.y = 0.42 + talk * Math.max(0, w) * 0.05; }); tas.rotation.y = Math.sin(t * 1.3) * 0.12 + talk * w * 0.35;
  } };
}

// NANA RIVET: a tortoise with a patched shell, round glasses and a scarf of copper wire she's never finished
export function nanaModel() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = toon(0xa3c471), skinD = toon(0x86a85a), shell = toon(0x7d4f36), plate = toon(0xc08a4a), patch = toon(0x6fa8b0), shawl = toon(0xe85a8a), shawlD = toon(0xb83c6c), copper = toon(0xe08a4c), copperD = toon(0xb8623a), crate = toon(0x8a6a4a), crateD = toon(0x6a4c34), steel = toon(0xd2d6e2), cream = toon(0xfff0d2), ink = toon(0x1a1220);
  // her crate, with a cushion, and a basket of wire
  g.add(ol(M(new THREE.BoxGeometry(1.0, 0.46, 0.8), crate, 0, 0.23, -0.12), 0.02)); for (const y of [0.12, 0.34]) g.add(M(new THREE.BoxGeometry(1.03, 0.05, 0.83), crateD, 0, y, -0.12)); g.add(S(0.5, shawlD, 0, 0.5, -0.12, 1, 0.18, 0.8, 0.015)); g.add(ol(M(new THREE.CylinderGeometry(0.24, 0.18, 0.26, 16), crateD, 0.72, 0.13, 0.28), 0.015)); g.add(S(0.19, copper, 0.72, 0.3, 0.28, 1, 0.9, 1, 0.012)); for (const r of [0, 1.1, 2.1]) { const c = M(new THREE.TorusGeometry(0.19, 0.012, 5, 12), copperD, 0.72, 0.3, 0.28); c.rotation.set(r, r * 0.7, 0); g.add(c); }
  // shell: a dome with a rim and hex plates, one of them a riveted patch
  body.add(S(0.62, shell, 0, 1.05, -0.2, 1, 0.92, 0.86)); const rim = M(new THREE.TorusGeometry(0.56, 0.07, 5, 16), plate, 0, 0.98, -0.06); rim.scale.set(1.03, 0.98, 1); body.add(ol(rim, 0.012));
  const hex = (a, e, s, m) => { const n = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)), h = M(new THREE.CylinderGeometry(s, s * 1.12, 0.05, 6), m, n.x * 0.6, 1.05 + n.y * 0.555, -0.2 + n.z * 0.52); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); body.add(ol(h, 0.01)); return h; }; hex(0, 0.3, 0.2, plate); for (const s of [-1, 1]) { hex(0.75 * s, 0.05, 0.16, s > 0 ? patch : plate); hex(0.7 * s, 0.75, 0.15, plate); hex(0.3 * s, -0.45, 0.15, plate); } hex(0, 1.15, 0.16, plate);
  body.add(S(0.46, cream, 0, 0.98, 0.14, 0.92, 1.02, 0.66, 0)); body.add(S(0.44, toon(0x6a7df2), 0, 0.78, 0.13, 1.02, 0.7, 0.78)); // a blue dress over a cream front
  for (const s of [-1, 1]) { body.add(cap(0.12, 0.16, skin, 0.24 * s, 0.42, 0.36)); body.add(S(0.13, skin, 0.24 * s, 0.2, 0.46, 1, 0.7, 1.35)); body.add(M(new THREE.BoxGeometry(0.2, 0.05, 0.3), shawlD, 0.24 * s, 0.13, 0.46)); }
  // the shawl: a fat knitted collar with a point and a fringe, pinned with a rivet
  const sh = M(new THREE.TorusGeometry(0.31, 0.12, 7, 12).rotateX(Math.PI / 2), shawl, 0, 1.38, 0.05); body.add(ol(sh, 0.018)); for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.33; body.add(M(new THREE.CapsuleGeometry(0.03, 0.14, 2, 6), i % 2 ? shawl : shawlD, Math.sin(a) * 0.37, 1.23, 0.05 + Math.cos(a) * 0.35)); } body.add(ol(M(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 6).rotateX(Math.PI / 2), steel, 0, 1.36, 0.49), 0.008));
  // arms, needles, and the scarf growing off them
  const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(0.36 * s, 1.2, 0.18); body.add(a); const u = cap(0.085, 0.22, shawl, 0.03 * s, -0.12, 0.06, 0.014); u.rotation.x = -0.6; a.add(u); const f = cap(0.07, 0.2, skin, -0.05 * s, -0.24, 0.24, 0.014); f.rotation.set(-1.45, 0, 0.5 * s); a.add(f); a.add(S(0.085, skin, -0.13 * s, -0.24, 0.37, 1, 0.85, 1, 0.012)); const n = M(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 6), steel, -0.18 * s, -0.16, 0.42); n.rotation.z = 0.85 * s; a.add(n); a.add(M(new THREE.SphereGeometry(0.03, 6, 4), shawl, 0.01 * s, 0.0, 0.42)); return a; });
  const scarf = new THREE.Group(); scarf.position.set(0, 0.92, 0.58); body.add(scarf); for (let i = 0; i < 9; i++) { const q = i < 6 ? [0, -0.05 - i * 0.085, 0.02 + i * 0.012] : [0.06 * (i - 5), -0.55, 0.12 + (i - 5) * 0.09]; const b = M(new THREE.BoxGeometry(0.32, 0.078, 0.045), i % 2 ? copper : copperD, ...q); if (i > 5) b.rotation.x = 1.35; scarf.add(b); }
  // head
  const head = new THREE.Group(); head.position.set(0, 1.66, 0.2); body.add(head); head.add(cap(0.13, 0.2, skinD, 0, -0.2, -0.05, 0)); head.add(S(0.3, skin, 0, 0.02, 0, 1, 0.92, 1.05)); head.add(S(0.21, skin, 0, -0.09, 0.17, 1.15, 0.72, 1, 0)); for (const s of [-1, 1]) { head.add(S(0.055, toon(0xe89a8a), 0.2 * s, -0.08, 0.2, 1, 0.7, 0.6, 0)); head.add(M(new THREE.SphereGeometry(0.014, 6, 4), ink, 0.04 * s, -0.03, 0.375)); }
  const mouth = S(0.075, toon(0x5a1f2c), 0, -0.15, 0.335, 1.2, 0.3, 0.5, 0); head.add(mouth); const smile = M(new THREE.TorusGeometry(0.11, 0.011, 5, 12, 2.2), ink, 0, -0.065, 0.345); smile.rotation.z = Math.PI + 0.47; head.add(smile);
  const eyes = [-1, 1].map((s) => eye(head, skin, 0.115 * s, 0.07, 0.22, 0.075, 0.1 * s)); for (const s of [-1, 1]) { const gl = M(new THREE.TorusGeometry(0.1, 0.014, 5, 12), steel, 0.12 * s, 0.065, 0.3); head.add(ol(gl, 0.005)); const arm = M(new THREE.CylinderGeometry(0.009, 0.009, 0.3, 5), steel, 0.235 * s, 0.075, 0.16); arm.rotation.x = Math.PI / 2; head.add(arm); } head.add(M(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 5).rotateZ(Math.PI / 2), steel, 0, 0.075, 0.31));
  head.add(S(0.29, cream, 0, 0.13, -0.05, 1, 0.75, 0.98)); head.add(S(0.14, cream, 0, 0.36, -0.12, 1, 0.9, 1)); head.add(M(new THREE.TorusGeometry(0.1, 0.03, 5, 12).rotateX(Math.PI / 2), shawl, 0, 0.28, -0.11)); for (const s of [-1, 1]) head.add(S(0.1, cream, 0.25 * s, 0.09, 0.06, 0.7, 1, 0.9, 0.01)); // white hair in a bun, tied with wool
  shade(g); const lids = eyes.map((e) => e.lid), pup = eyes.map((e) => e.pupil); bakeGroup(g, [body]); bakeGroup(body, [head, scarf, ...arms]); bakeGroup(head, [mouth, ...lids, ...pup]); arms.forEach((a) => bakeGroup(a)); bakeGroup(scarf); pup.forEach((b) => bakeGroup(b));
  const far = distance(g); return { g, body, head, kind: 'sit', act(t, talk = 0, listen = 0, d = 0) {
    far(d); if (d > 40) return; const k = Math.sin(t * 6.5) * (1 - talk * 0.75), b = blink(t, 1.9); arms[0].rotation.set(k * 0.1 - talk * (0.25 + Math.sin(t * 3.3) * 0.2), k * 0.12, 0); arms[1].rotation.set(-k * 0.1 - talk * 0.05, -k * 0.12, 0); scarf.rotation.z = Math.sin(t * 1.6) * 0.04; scarf.position.y = 0.92 + k * 0.008;
    mouth.scale.y = 0.02 + talk * Math.abs(Math.sin(t * 9.5)) * 0.75; lids.forEach((l) => { l.rotation.x = -0.75 + 0.25 * listen + b * 1.5; }); void listen;
  } };
}

// a scrap crown: a gold band with five bent points, each tipped with a bolt head, and a pink gem
export function crownMesh(r = 0.13) {
  const g = new THREE.Group(), gold = toon(0xffc93a), gem = toon(0xff4fa3), steel = toon(0xb8bccc);
  g.add(ol(M(new THREE.CylinderGeometry(r, r * 0.92, r * 0.55, 18, 1, true), gold, 0, 0, 0), 0.012));
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2, p = M(new THREE.ConeGeometry(r * 0.28, r * 0.7, 6), gold, Math.sin(a) * r * 0.9, r * 0.6, Math.cos(a) * r * 0.9);
    p.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); g.add(p);
    g.add(M(new THREE.SphereGeometry(r * 0.1, 6, 4), steel, Math.sin(a) * r * 0.98, r * 0.98, Math.cos(a) * r * 0.98));
  }
  g.add(M(new THREE.SphereGeometry(r * 0.17, 8, 6), gem, 0, 0, r * 0.98));
  return g;
}
