// THE PEOPLE OF THE TOWN (Vera). Eleven small ones with shells for hats and a lamp each. So that something is lost when the sea falls up, and somebody comes home when it falls down again.
// createPeople(G, root, height): .day(t) the opening (t = seconds of the opening), .home(t) the last scene. All of them together are six draw calls.
import * as THREE from 'three';
import { part, merge, sph, cone, cyl, lathe, charMaterial, clamp } from '../chars/build.js';
const PI = Math.PI, ss = k => { k = clamp(k); return k * k * (3 - 2 * k); }, seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
// kind 0 long robe, 1 round one, 2 child. day: x z yaw size. home: where he stands at the end
export const FOLK = [
  { k: 2, d: [-.35, 14.1, .25, .8], h: [2.55, 10.6, -2.2, .8], wave: 1 }, { k: 0, d: [-1.35, 13.2, .75, 1.05], h: [3.35, 9.6, -1.9, 1.05] }, { k: 1, d: [2.9, 11.2, -.9, 1], h: [-.5, 10.6, 2.2, 1] },
  { k: 0, d: [-2.9, 8.4, 1.3, 1], h: [-1.3, 9.2, 1.9, 1] }, { k: 1, d: [-1.9, 7.6, -1.6, .95], h: [-1.9, 7.0, 1.2, .95] }, { k: 2, d: [2.5, 5.6, 2.6, .85], h: [.2, 6.2, .4, .85] },
  { k: 0, d: [3.3, 1.2, -1.2, 1.1], h: [2.6, 5.9, -.5, 1.1] }, { k: 1, d: [-2.4, -2.5, .4, 1], h: [4.3, 7.0, -1.2, 1] }, { k: 0, d: [1.6, -9, .1, 1], h: [-3.4, 4.0, .9, 1] }, { k: 2, d: [-.6, -10, .5, .85], h: [5.2, 4.2, -1, .85] }, { k: 1, d: [-2.8, -17, .2, 1.05], h: [-2.8, 1.0, .5, 1.05] },
];
const HAND = [[.44, .62, .26], [.52, .54, .28], [.34, .46, .24]];
function body(kind) {
  const robe = [0xc8453a, 0xe09a34, 0x2f9a92][kind], dark = [0x8f2b2c, 0xb06a1e, 0x1f6d70][kind], cap = [0xffe6c4, 0xff9d86, 0xffd25a][kind], w = [.36, .46, .3][kind], h = [1.0, .78, .62][kind], y = h + .12;
  return merge([part(lathe([[.001, 0], [w, 0], [w * 1.04, .08], [w * .8, h * .5], [w * .42, h], [.001, h + .02]], 16), (c, x, yy) => c.set(yy < .13 ? dark : robe)), part(sph(.25, 16, 12), 0x1b1026, { p: [0, y + .08, 0], s: [1, .96, 1] }), part(new THREE.TorusGeometry(w * .5, .07, 6, 14), cap, { p: [0, h - .02, 0], r: [PI / 2, 0, 0] }),
    part(lathe([[.40, 0], [.34, .1], [.2, .27], [.001, .4]], 12), (c, x, yy, z) => c.set(Math.sin(Math.atan2(z, x) * 6) > .1 ? cap : dark), { p: [0, y + .16, -.03], r: [-.14, 0, 0] }), part(sph(.07, 8, 6), cap, { p: [0, y + .6, -.08] }),
    ...[-1, 1].map(s => part(sph(.1, 9, 7), 0x1b1026, { p: [s * w * .62, .05, .06], s: [1, .6, 1.4] })), part(sph(.09, 8, 6), 0x1b1026, { p: HAND[kind] }), part(cyl(.05, .07, .34, 7), robe, { p: [HAND[kind][0] * .68, HAND[kind][1] + .06, HAND[kind][2] * .55], r: [.5, 0, .9] }), part(sph(.09, 8, 6), 0x1b1026, { p: [-HAND[kind][0], HAND[kind][1] * .9, .16] })]);
}
const eyesGeo = kind => { const y = [1.0, .78, .62][kind] + .2; return merge([-1, 1].map(s => part(sph(.062, 9, 8), 0xffffff, { p: [s * .1, y, .212], s: [.8, 1.25, .5] }))); };
export function createPeople(G, root, height) {
  const mat = charMaterial(G, { rough: .6, env: .5, rim: .7, rimColor: 0xffd9a0 }), shine = new THREE.MeshBasicMaterial({ color: 0xfff0b8 }), lampM = new THREE.MeshBasicMaterial({ color: 0xffb648 }), group = new THREE.Group(); group.name = 'people'; root.add(group);
  const n = [0, 1, 2].map(k => FOLK.filter(f => f.k === k).length), put = (g, m, c) => { const o = new THREE.InstancedMesh(g, m, c); o.frustumCulled = false; o.castShadow = m === mat; group.add(o); return o; };
  const bodies = n.map((c, k) => put(body(k), mat, c)), eyes = n.map((c, k) => put(eyesGeo(k), shine, c)), lampG = merge([part(sph(.13, 10, 8), 0xffffff, { s: [1, 1.15, 1] }), part(cyl(.05, .09, .07, 8), 0x553311, { p: [0, .17, 0] })]), lamps = put(lampG, lampM, FOLK.length); lamps.setColorAt(0, new THREE.Color(1, 1, 1));
  const at = [0, 0, 0], slot = FOLK.map(f => at[f.k]++), m = new THREE.Matrix4(), l = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), s = new THREE.Vector3(), v = new THREE.Vector3(), col = new THREE.Color();
  function one(i, x, y, z, yaw, pitch, roll, k, sq = 1, light = 1, lamp = null) {
    const f = FOLK[i]; m.compose(p.set(x, y, z), q.setFromEuler(e.set(pitch, yaw, roll)), s.set(k / Math.sqrt(sq), k * sq, k / Math.sqrt(sq))); bodies[f.k].setMatrixAt(slot[i], m); eyes[f.k].setMatrixAt(slot[i], m);
    if (lamp) l.compose(lamp, q.setFromEuler(e.set(lamp.rx || 0, yaw, lamp.rz || 0)), s.setScalar(1.15)); else { v.set(...HAND[f.k]).setY(HAND[f.k][1] - .2).applyMatrix4(m); l.compose(v, q.identity(), s.setScalar(1)); } lamps.setMatrixAt(i, l); lamps.setColorAt(i, col.setScalar(light));
  }
  const send = t => { for (const o of [...bodies, ...eyes, lamps]) o.instanceMatrix.needsUpdate = true; lamps.instanceColor.needsUpdate = true; mat.userData.u.uTime.value = t; }, lost = new THREE.Vector3();
  return {
    group, childLamp: lost,
    // the opening: they stand and talk, the child sees us and waves; then the light goes, they all look up; then the sea takes them along
    day(t, L = { lift: 7.05, shadow: 4.6 }) {
      FOLK.forEach((f, i) => {
        const [x, z, yaw0, k] = f.d, g = height(x, z), see = ss(seg(t, L.shadow + .9 + (i * 37 % 10) * .05, L.shadow + 1.5 + (i * 37 % 10) * .05)), up = Math.max(0, t - L.lift - .12 - (i * 53 % 11) * .09 - (f.wave ? .75 : 0)), rise = up * up * 2.6 + up * .5, home = Math.atan2(-x * .3, -60 - z);
        let yaw = lerp(yaw0, yaw0 + Math.atan2(Math.sin(home - yaw0), Math.cos(home - yaw0)), see), hop = 0, roll = Math.sin(t * 1.5 + i * 2) * .04, pitch = -.42 * see;
        if (f.wave && t < L.shadow) { const w = seg(t, 1.0, 1.4) * (1 - seg(t, 3.5, 3.9)); hop = Math.abs(Math.sin((t - 1) * 7.5)) * .28 * w; roll += Math.sin(t * 15) * .16 * w; }
        if (up > 0) { roll += Math.sin(up * 2 + i) * .5 + up * (i % 2 ? .5 : -.5); pitch += up * .35; yaw += up * (i % 3 - 1) * .7; }
        const drift = up * .45, Y = g + hop + rise; let lamp = null, light = 1;
        if (f.wave) { const drop = t - 9.35; if (drop > 0) { const u = 9.35 - L.lift - .87, y0 = g + u * u * 2.6 + u * .5 + .4, land = .16 + g, y = Math.max(land, y0 - drop * drop * 4.4), fl = y <= land; lamp = lost.set(lerp(x, 2.55, ss(drop / 1.6)), y, lerp(z, 10.05, ss(drop / 1.6))); lamp.rz = fl ? 1.35 : drop * 5; lamp.rx = 0; light = t < 12.3 ? 1 : t < 12.9 ? (Math.sin(t * 60) > -.2 ? .9 : .25) : Math.max(.10, 1 - (t - 12.9) * 6); } }
        one(i, x + Math.sin(i * 2.4) * drift, Y, z + Math.cos(i * 1.9) * drift, yaw, pitch, roll, k, 1 + Math.min(.18, up * .1) + hop * .25, light, lamp);
      }); shine.color.setHex(0xfff0b8); send(t);
    },
    // the last scene: they come down with the sea, one after the other, and stand round him
    home(t, up = 0, away = null) {      // away: {index: [x, z, yaw, hop]} for those who have walked over to him
      FOLK.forEach((f, i) => {
        const w = away?.[i], [x, z, yaw, k] = w ? [w[0], w[1], w[2], f.h[3]] : f.h, a = 2.4 + i * .34, d = seg(t, a, a + 2.6), y = (1 - d) * (1 - d) * (9 + i % 4 * 2), land = seg(t, a + 2.5, a + 2.75), g = height(x, z), joy = t > a + 2.8 ? Math.max(0, Math.sin((t - a) * (3.1 + (i % 3) * .4) + i)) * (f.k === 2 ? .3 : .13) : 0;
        one(i, x + Math.sin(d * 3 + i) * (1 - d) * 1.6, g + y + joy, z + Math.cos(d * 2 + i) * (1 - d) * 1.4, yaw + (1 - d) * 2.4, (1 - d) * -.3 - up * .5, Math.sin(t * 1.6 + i) * .05 + (1 - d) * .25, t < a ? .001 : k, 1 - Math.sin(land * PI) * .2 + joy * .3);
      }); send(t);
    },
    dispose() { for (const o of [...bodies, ...eyes, lamps]) { o.geometry.dispose(); o.dispose(); } mat.dispose(); shine.dispose(); lampM.dispose(); root.remove(group); },
  };
}
