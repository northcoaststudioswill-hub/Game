// TOLLY WITHOUT HIS BELL, and the bell that stands where he put it (Pip). Reads G.move.off and G.move.bellAt = { pos, yaw, k, ring }, draws, decides nothing.
// Under the bell there was somebody all the time: a mop of hair that has never seen the wind, a scarf as red as the rope, and the clapper, which is far too heavy for him now.
import * as THREE from 'three';
import { part, merge, sph, cyl, tor, charMaterial, clamp, lerp, damp } from './build.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, SCARLET = 0xe2342a, UP = V(0, 1, 0);
export function makeSmall(G, tolly) {
  const { kid, bell } = tolly.parts, own = new THREE.Group(); own.visible = false; kid.add(own);
  const hairM = charMaterial(G, { rough: .85, env: .3, rim: .6, rimColor: 0xffe6b0, edge: .5 }), cloth = charMaterial(G, { rough: .8, env: .35, rim: .5, rimColor: 0xffb090, edge: .45 }), brass = charMaterial(G, { rough: .26, metal: .85, env: .95, rim: .5, rimColor: 0xffe2a8, edge: .8 });
  // hair: a cap of it, and tufts that all want somewhere else
  const mop = new THREE.Group(); mop.position.set(0, .64, .05); own.add(mop); const H = [0xf0b867, 0xe2a04e, 0xf7cd86];
  const tufts = []; for (let i = 0; i < 26; i++) { const a = PI + (i / 26 - .5) * 2 * PI * .86, e = .02 + (i * .618 % 1) * 1.2; tufts.push([a, e, .1 + (i % 3) * .018, .26 + (i * .37 % 1) * .13, H[i % 3]]); } for (const [a, e] of [[.0, 1.12], [.5, 1.0], [-.55, 1.02], [.15, .95]]) tufts.push([a, e, .075, .17, H[0]]);
  for (let i = tufts.length; i--;) if (Math.cos(tufts[i][0]) * Math.cos(tufts[i][1]) > .28 && tufts[i][1] < .8) tufts.splice(i, 1);   // the eyes stay free
  const geos = [part(new THREE.SphereGeometry(.425, 20, 12, 0, 2 * PI, 0, PI * .56).rotateX(-.6), H[1])]; for (const [a, e, r, l, c] of tufts) { const g = new THREE.SphereGeometry(1, 9, 7); { const q = g.attributes.position; for (let k = 0; k < q.count; k++) { const y = (q.getY(k) + 1) / 2, w = Math.sin(Math.min(1, y * 1.25 + .12) * PI * .62) * (1 - y * y * .55); q.setXYZ(k, q.getX(k) * r * 1.5 * w + y * y * .07, y * l, q.getZ(k) * r * 1.5 * w); } g.computeVertexNormals(); } const d = V(Math.sin(a) * Math.cos(e) + Math.sin(a * 5) * .3, Math.sin(e) * .9 + .1, Math.cos(a) * Math.cos(e) - .35).normalize(); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d)); g.translate(Math.sin(a) * Math.cos(e) * .36, Math.sin(e) * .36, Math.cos(a) * Math.cos(e) * .36); geos.push(part(g, c)); }
  const hair = new THREE.Mesh(merge(geos), hairM); hair.castShadow = true; mop.add(hair);
  // scarf: a ring round the neck and two ends in the wind
  const ring = new THREE.Mesh(merge([part(tor(.27, .085, 9, 24), SCARLET, { p: [0, .3, .03], r: [PI / 2 - .12, 0, 0], s: [1.08, 1, 1] }), part(sph(.095, 10, 8), 0xc22a22, { p: [.12, .3, -.25] })]), cloth); ring.castShadow = true; own.add(ring);
  const ends = [0, 1].map(i => { const n = 9, g = new THREE.PlaneGeometry(.17 - i * .03, 1, 1, n - 1), m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: i ? 0xb5241e : SCARLET, side: THREE.DoubleSide, emissive: 0x5a0d0a })); m.frustumCulled = false; m.castShadow = true; G.scene.add(m); m.visible = false; return { m, g, n, i, p: Array.from({ length: n }, () => V()), o: Array.from({ length: n }, () => V()), fresh: true }; });
  // the clapper, carried
  const clap = new THREE.Mesh(merge([part(sph(.15, 14, 10), 0xffc348, { s: [1, 1.12, 1] }), part(cyl(.03, .04, .3, 8), 0xd08c30, { p: [0, .24, 0] })]), brass); clap.castShadow = true; own.add(clap);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 7).translate(0, .5, 0), new THREE.MeshLambertMaterial({ color: SCARLET, emissive: 0x5a0d0a })); line.visible = false; line.frustumCulled = false; G.scene.add(line);
  // the bell that stands there, and what one sees of its humming
  const put = bell.clone(true); put.visible = false; put.position.set(0, 0, 0); put.traverse(o => { o.visible = true; }); const stand = new THREE.Group(); stand.add(put); stand.visible = false; G.scene.add(stand);
  const hum = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .022, 6, 44).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, depthWrite: false })); stand.add(m); return m; });
  const a = V(), b = V(), c = V(); let t = 0, was = false, hop = 0, scene = false;
  function scarf(e, dt, P, anchor) {
    const seg = .085, m = Math.min(dt, 1 / 40); if (e.fresh) { e.p.forEach((q, i) => { q.copy(anchor); q.y -= i * seg; e.o[i].copy(q); }); e.fresh = false; } e.p[0].copy(anchor); a.set(-P.vel.x, -P.vel.y * .7, -P.vel.z).multiplyScalar(.05); const gust = Math.sin(t * 9 + e.i * 2) * .5;
    for (let i = 1; i < e.n; i++) { const q = e.p[i], o = e.o[i]; b.subVectors(q, o).multiplyScalar(.86); if (b.length() > .5) b.setLength(.5); o.copy(q); q.add(b); q.x += (a.x + Math.cos(P.yaw) * gust * .25) * m * 2; q.z += (a.z - Math.sin(P.yaw) * gust * .25) * m * 2; q.y += (a.y - 9) * m * m * 1.2 + a.y * m; } for (let k = 0; k < 3; k++) for (let i = 1; i < e.n; i++) { b.subVectors(e.p[i], e.p[i - 1]); const l = b.length() || 1e-3; e.p[i].copy(e.p[i - 1]).addScaledVector(b, seg / l); }
    const A = e.g.attributes.position, w = (.17 - e.i * .03) / 2, sx = Math.cos(P.yaw) * w, sz = -Math.sin(P.yaw) * w; for (let i = 0; i < e.n; i++) { const q = e.p[i], k = 1 - i / e.n * .25; A.setXYZ(i * 2, q.x - sx * k, q.y, q.z - sz * k); A.setXYZ(i * 2 + 1, q.x + sx * k, q.y, q.z + sz * k); } A.needsUpdate = true; e.g.computeVertexNormals();
  }
  // show(true): a scene has taken his bell off by itself (cine/granny.js): hair and scarf, without clapper and without the standing bell
  return { own, stand, show(on) { if (on !== scene) for (const e of ends) e.fresh = true; scene = !!on; }, frame(dt, real) {
    t += dt; const M = G.move, P = G.player, off = !!M?.off, B = M?.bellAt || null, C = P.clapper; if (off !== was) { was = off; scene = false; tolly.bare = off ? 1 : 0; for (const e of ends) e.fresh = true; }
    own.visible = off || scene; for (const e of ends) e.m.visible = (off || scene) && tolly.root.visible; stand.visible = !!B; line.visible = false;
    if (B) { const k = clamp(B.k ?? 1), r = B.ring ?? 9, w = Math.exp(-r * 2.6) * Math.sin(r * 34) * .16; stand.position.copy(B.pos); stand.rotation.set(0, B.yaw || 0, 0); put.position.y = (1 - k) * .55; put.rotation.set(w, 0, Math.sin(t * 38) * .006 + w * .6); put.scale.setScalar(1 + Math.exp(-r * 6) * .08); hum.forEach((m, i) => { const u = (t * .7 + i / 3) % 1; m.scale.setScalar(.75 + u * 1.5); m.position.y = .35 + u * .15; m.material.opacity = (1 - u) * (1 - u) * .55 * k; }); }
    if (!off && !scene) return; const root = tolly.root; root.updateMatrixWorld(true); a.set(.12, .3, -.27); kid.localToWorld(a); const anchor = c.copy(a); for (const e of ends) scarf(e, dt, P, anchor);
    hop = damp(hop, clamp(-P.vel.y / 14, -.5, .7), 10, dt); hair.scale.set(1 - hop * .06, 1 + hop * .22, 1 - hop * .06); hair.rotation.z = Math.sin(t * 7) * .02; hair.position.y = hop * .03;
    if (!off) { clap.visible = false; return; } const home = C.state === 'home', run = clamp(P.speed / 9); clap.visible = home; clap.position.set(-.5, .3 + Math.abs(Math.sin(t * 11)) * .07 * run, -.2 - run * .1); clap.rotation.set(.5 * run + Math.sin(t * 11) * .3 * run, 0, .3);   /* he drags it along behind him */
    if (!home) { b.copy(P.pos); b.y += .75; line.visible = true; line.position.copy(b); a.subVectors(C.pos, b); const l = a.length() || .01; line.scale.set(1, l, 1); line.quaternion.setFromUnitVectors(UP, a.divideScalar(l)); tolly.clapper.visible = true; tolly.clapper.position.copy(C.pos); }
  } };
}
