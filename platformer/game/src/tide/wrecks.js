// THE SHIPS SWIM AGAIN (Moss). HIGH TIDE in the Wreck Graveyard: they have lain here since the sea went away. When your sea is high enough over one of them it groans, turns, and shoots up out of the deep, bow first; then it rides your waves with its sails set and a light at the mast, also when the sea falls again. The last one wakes just under the great bell.
// default(G, level) -> { frame(dt, real, st), stop(), ring (one frame long: {x, z, a}, a wave starts there), afloat }. st as in waves.js. Needs G.tideMode while the level is built (kit.js, raft).
import * as THREE from 'three';
import { height } from './waves.js';
const WAKE = [14, 20, 27, 36, 46, 56], V = THREE.Vector3, UP = new V(0, 1, 0), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export default function create(G, level) {
  const K = level.kit, q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), lampM = new THREE.MeshBasicMaterial({ color: 0xffc66a }), lampG = new THREE.SphereGeometry(.55, 10, 8), extra = [];
  // from the west to the east, as one sails
  const ships = (K.rafts || []).filter(r => r.name === 'ship').sort((a, b) => a.home.x - b.home.x).map((r, i) => {
    const sails = new THREE.Group(); for (const [z, h, w] of [[2, r.L * .40, r.B * 1.05], [-r.L * .28, r.L * .28, r.B * .8]]) { const p = G.art.prop('sail', { w, h: w * .72, seed: i * 3 + (z > 0 ? 1 : 2), torn: .1 }); if (p) { p.position.set(0, h, z + .4); sails.add(p); } } const lamp = new THREE.Mesh(lampG, lampM); lamp.position.set(0, r.L * .43, 2); sails.add(lamp); sails.scale.set(1, .02, 1); sails.visible = false; r.object.add(sails); extra.push([r.object, sails]);
    return { ...r, i, wake: WAKE[i] ?? 60, st: 'dead', t: 0, y: r.home.y, vy: 0, tilt: 0, vt: 0, yaw: r.yaw || 0, sails, lamp, w: 0 }; });
  const hang = (level.movers || []).find(m => m.object.name === 'hanging'), chain = hang?.object.children.find(c => c.material?.name === 'metal_rust' || c.userData.surface === 'metal' && c.geometry.attributes.position.count > 2000);
  // what runs off a ship that has lain in the deep for a hundred years
  const N = G.quality === 'low' ? 90 : 200, drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5, 0), new THREE.MeshBasicMaterial({ color: 0xe9fbff, transparent: true, opacity: .85 }), N), D = Array.from({ length: N }, () => ({ l: 0 })), m4 = new THREE.Matrix4(), v3 = new V(), s3 = new V(), q0 = new THREE.Quaternion(); drops.frustumCulled = false; drops.count = 0; G.scene.add(drops); let dn = 0;
  const drop = (x, y, z, vx, vy, vz, r, l) => { Object.assign(D[dn = (dn + 1) % N], { x, y, z, vx, vy, vz, r, l, l0: l }); };
  function wet(dt, st) { let n = 0; for (const d of D) { if (d.l <= 0) continue; d.l -= dt; d.vy -= 22 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y < st.level - .5) { d.l = 0; continue; } const k = d.r * Math.min(1, d.l / d.l0 * 2.2); drops.setMatrixAt(n++, m4.compose(v3.set(d.x, d.y, d.z), q0, s3.set(k, k * 1.5, k))); } drops.count = n; if (n) drops.instanceMatrix.needsUpdate = true; drops.visible = n > 0; }
  const rnd = () => Math.random() - .5;
  const api = { ring: null, afloat: 0, ships, frame, stop };
  function frame(dt, real, st) {
    api.ring = null; if (dt <= 0) return; const lv = st.level;
    for (const s of ships) {
      const o = s.object; if (s.st === 'dead') { if (lv > s.wake) { s.st = 'turn'; s.t = 0; G.events.emit('tideship', { step: 'wake', n: s.i, pos: s.home.clone() }); } else continue; }
      s.t += dt; const H = height(st, s.home.x, s.home.z), rest = H + s.D * .54, c = Math.cos(s.yaw), n = Math.sin(s.yaw), a = s.L * .36, b = s.B * .5;
      if (s.st === 'turn') { /* a second in which it only shudders, down there, where one can see it through the water */ const k = Math.min(1, s.t / 1.1); o.position.set(s.home.x + Math.sin(s.t * 47) * .12 * k, s.home.y + k * k * 1.5, s.home.z + Math.cos(s.t * 39) * .12 * k); s.y = o.position.y; if (s.t > 1.1) { s.st = 'rise'; s.vy = 3; s.tilt = -.95; } else { o.updateMatrixWorld(true); continue; } }
      if (s.st === 'rise') { s.vy = Math.min(19, s.vy + 17 * dt); if (s.y > H - s.L * .2) { s.st = 'afloat'; s.out = 1; api.afloat++; api.ring = { x: s.home.x, z: s.home.z, a: 1.5 }; for (let k = 0; k < N * .6; k++) { const u = rnd() * 6.28; drop(s.home.x + Math.cos(u) * s.B * .6, H + .3, s.home.z + Math.sin(u) * s.B * .6, Math.cos(u) * (3 + Math.random() * 7), 9 + Math.random() * 14, Math.sin(u) * (3 + Math.random() * 7), .5 + Math.random() * .9, 1.6 + Math.random()); } G.events.emit('tideship', { step: 'out', n: s.i, pos: new V(s.home.x, H, s.home.z) }); s.sails.visible = true; } }
      else { s.vy += ((rest - s.y) * 3.2 - s.vy * 1.15) * dt; s.w = Math.min(1, s.w + dt * .8); s.vt += (-s.tilt * 2.4 - s.vt * .9) * dt; s.tilt += s.vt * dt; }
      s.y += s.vy * dt; s.yaw = (s.yaw0 ??= s.yaw) + Math.sin(st.t * .11 + s.i) * .07 * s.w;
      if (s.st === 'afloat' && (s.wetT = (s.wetT ?? 3.2) - dt) > 0) for (let k = 0; k < 2; k++) { const u = rnd() * s.L * .9, w = Math.sign(rnd()) * b; drop(s.home.x + n * u + c * w, s.y - .2 - u * Math.sin(s.tilt), s.home.z + c * u - n * w, c * w * .15 + rnd(), 1, -n * w * .15 + rnd(), .3 + Math.random() * .45, 1.4); }
      // on the water it lies as the wave lies: bow and stern, left and right
      const f = s.st === 'afloat' ? Math.atan2(height(st, s.home.x - n * a, s.home.z - c * a) - height(st, s.home.x + n * a, s.home.z + c * a), 2 * a) : 0, r = s.st === 'afloat' ? Math.atan2(height(st, s.home.x + c * b, s.home.z - n * b) - height(st, s.home.x - c * b, s.home.z + n * b), 2 * b) : 0;
      e.set(s.tilt + f * 1.5 + Math.sin(st.t * .7 + s.i * 2) * .025, s.yaw, r * 1.4 + Math.sin(st.t * .55 + s.i) * .04 + (s.st === 'rise' ? Math.sin(s.t * 3) * .12 : 0)); q.setFromEuler(e); o.quaternion.slerp(q, 1 - Math.exp(-(s.st === 'rise' ? 3.5 : 6) * dt)); o.position.set(s.home.x, s.y, s.home.z);
      if (s.sails.visible) { const k = clamp(s.sails.scale.y + dt * .7, .02, 1); s.sails.scale.y = k; s.lamp.scale.set(1, 1 / k, 1); } o.updateMatrixWorld(true);
    }
    wet(dt, st);
    // the hanging ship was only ever hung up to dry: from here the water carries it, and the chains let go
    if (hang) { const o = hang.object, y = height(st, o.position.x, o.position.z) + 2.4; if (!hang.free && y > 24) { hang.free = 1; if (chain) chain.visible = false; api.ring = { x: o.position.x, z: o.position.z, a: 1.1 }; G.events.emit('tideship', { step: 'free', n: 9, pos: o.position.clone() }); } if (hang.free) { hang.y = Math.max(23.5, y); o.position.y = hang.y; o.updateMatrixWorld(true); } }
  }
  function stop() { G.scene.remove(drops); drops.dispose(); for (const [o, s] of extra) o.remove(s); if (chain) chain.visible = true; }
  return api;
}
