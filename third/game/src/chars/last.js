// The last scene, from the moment she stands in front of you (Pip). Knox brings her there and says last {step:'hand'}; everything after that happens here.
import * as THREE from 'three';
import { clamp, lerp, ease, damp } from './kit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), dirOf = (y, o) => o.set(Math.sin(y), 0, Math.cos(y));
export const TIME = { meet: 1.9, thaw: 2.4, close: 5.4, night: 8.6, turn: 10.4, walk: 13.2, finish: 34 };
export default function (G, ansa, sis) {
  const A = { pos: V(), yaw: 0 }, B = { pos: V(), yaw: 0 }, joined = V(), mid = V(), M0 = V(), f = V(), l = V(), camP = V(), camL = V(), fromP = V(), fromL = V(), wind = V(), zero = V(), vel = V(), up = V(0, 1, 0); let on = false, t = 0, said = {}, phi = 0, head = 0, sp = 0, went = 0, reach = 0, still = false, floorY = 0, grain = 0;
  const say = s => { if (!said[s]) { said[s] = true; G.events.emit('last', { step: s }); } };
  // the way home, one red line for two people
  const N = 90, road = new THREE.BufferGeometry(), rp = new Float32Array(N * 6), ix = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } road.setAttribute('position', new THREE.BufferAttribute(rp, 3)); road.setIndex(ix); const rm = new THREE.Mesh(road, new THREE.MeshBasicMaterial({ color: 0xc41a14, side: THREE.DoubleSide, toneMapped: false })); rm.frustumCulled = false; rm.visible = false; G.scene.add(rm); let rn = 0;
  G.events.on('last', e => { if (e.step === 'still') still = true; if (e.step === 'move') still = false; if (e.step === 'hand' && !on) begin(); });
  const gy = (x, z) => G.ground.height(x, z);
  function begin() {
    on = true; still = true; t = 0; went = sp = 0; said = { hand: true }; const P = G.player, H = G.hunter; P.setCine(true); A.pos.copy(P.pos); B.pos.copy(H.pos); phi = Math.atan2(B.pos.x - A.pos.x, B.pos.z - A.pos.z); A.yaw = P.yaw; B.yaw = H.yaw ?? phi + Math.PI; head = phi - Math.PI / 2; rn = 0; rm.visible = false;
    fromP.copy(G.camera.position); G.camera.getWorldDirection(f); fromL.copy(G.camera.position).addScaledVector(f, 8); G.cam.override = { pos: camP.copy(fromP), look: camL.copy(fromL), fov: G.camera.fov };
  }
  const L = {
    get active() { return on; }, get t() { return t; }, A, B, TIME,
    end() { on = still = false; reach = 0; rm.visible = false; if (G.cam) G.cam.override = null; sis.thaw(1); },
    levelStart() { on = still = false; reach = 0; rm.visible = false; rn = 0; if (G.cam) G.cam.override = null; sis.thaw(0); },
    // before she arrives: the hand comes up by itself while the player stands still
    offer(dt) { reach = damp(reach, still && !on ? .8 : on ? 1 : 0, on ? 3 : 1.1, dt); return reach; }, get still() { return still; },
    frame(dt) {
      if (!on || dt <= 0) return; t += dt; const P = G.player, H = G.hunter, T = TIME, k = ease(t / 1.4), fw = dirOf(phi, f), gap = lerp(Math.hypot(B.pos.x - A.pos.x, B.pos.z - A.pos.z), .74, 1 - Math.exp(-2.6 * dt));
      if (t < T.turn) { A.yaw += wrap(phi - A.yaw) * (1 - Math.exp(-4 * dt)); B.yaw += wrap(phi + Math.PI - B.yaw) * (1 - Math.exp(-4 * dt)); B.pos.set(A.pos.x + fw.x * gap, 0, A.pos.z + fw.z * gap); M0.set(A.pos.x + fw.x * .37, A.pos.y, A.pos.z + fw.z * .37); } else { const e = 1 - Math.exp(-1.9 * dt); A.yaw += wrap(head - A.yaw) * e; B.yaw += wrap(head - B.yaw) * e; }
      if (t > T.walk) { sp = damp(sp, 1.22, 1.6, dt); went += sp * dt; dirOf(head, l); A.pos.addScaledVector(l, sp * dt); B.pos.set(A.pos.x + fw.x * .64, 0, A.pos.z + fw.z * .64); say('walk'); } else if (t > T.turn) { const g2 = damp(Math.hypot(B.pos.x - A.pos.x, B.pos.z - A.pos.z), .64, 1.5, dt); B.pos.set(A.pos.x + fw.x * g2, 0, A.pos.z + fw.z * g2); }
      A.pos.y = gy(A.pos.x, A.pos.z); B.pos.y = gy(B.pos.x, B.pos.z); vel.copy(dirOf(head, l)).multiplyScalar(sp); wind.set(Math.sin(head + .9), 0, Math.cos(head + .9)).multiplyScalar(-1.6 - Math.sin(t * .8) * .7);
      // hands: hers comes up late, they meet between them, then hang joined between two people walking
      const turnK = ease((t - T.turn) / 2), meet = ease((t - .35) / (T.meet - .35)), y = lerp(1.14, .8, turnK) + (sp > .2 ? Math.sin(went * 4.6) * .015 : 0); mid.set((A.pos.x + B.pos.x) / 2, (A.pos.y + B.pos.y) / 2 + y, (A.pos.z + B.pos.z) / 2); if (sp > .1) mid.addScaledVector(l, Math.sin(went * 2.3) * .07); joined.copy(mid); const pa = V().subVectors(B.pos, A.pos).setY(0).normalize().lerp(V(0, -1, 0), turnK * .8).normalize(), pb = V().subVectors(A.pos, B.pos).setY(0).normalize().lerp(V(0, -1, 0), turnK * .8).normalize();
      const wrist = (o, p) => V().copy(joined).addScaledVector(p, -.075), thaw = ease((t - T.thaw) / 2.6); sis.thaw(thaw); const st = sp > .1 ? 'walk' : 'cine', look = t < T.turn + .6 ? 1 : 0, glance = t > T.walk + 5 && t < T.walk + 8;
      ansa.pose(dt, { pos: A.pos, yaw: A.yaw, vel, speed: sp, state: st, time: t, grounded: true, coat: Math.ceil(4 * (P.coat ?? 4) / (P.maxCoat || 4)), floor: A.pos.y, wind, gaze: look ? phi : glance ? phi : null, hold: { side: 'L', pos: wrist(A, pa), k: Math.max(reach, meet), point: pa } });
      sis.pose(dt, { pos: B.pos, yaw: B.yaw, vel, speed: sp, state: st, time: t, grounded: true, floor: B.pos.y, wind: V().copy(wind).multiplyScalar(thaw), gaze: look ? phi + Math.PI : t > T.walk + 6 && t < T.walk + 9.5 ? phi + Math.PI : null, hold: { side: 'R', pos: wrist(B, pb), k: meet, point: pb } });
      if (t > T.meet && t < T.close + 1.5 && (grain -= dt) < 0) { grain = .035; const h = Math.random() * 1.1 * clamp(1.3 - (t - T.meet) * .14, .2, 1) + .25; G.fx.grain(V(B.pos.x + (Math.random() - .5) * .5, B.pos.y + h, B.pos.z + (Math.random() - .5) * .5), wind.x * .3 + (Math.random() - .5) * .5, Math.random() * .5, wind.z * .3 + (Math.random() - .5) * .5, .015 + Math.random() * .035, Math.random() < .5 ? 'salt' : 'shade', 1.6); }
      P.pos.copy(A.pos); P.yaw = A.yaw; if (H?.pos) { H.pos.copy(B.pos); }
      if (t > T.close && !said.close) { say('close'); G.line.join?.(); G.art.wave?.(M0.x, M0.z, 7); } if (t > T.night && !said.night) { say('night'); G.art.night?.(1); } if (t > T.walk) drawRoad(); if (t > T.finish - 6 && !said.done) { said.done = true; if (G.night) return G.night.begin(); G.game.finish(); }
      camera(dt);
    },
  };
  function drawRoad() { rm.visible = true; dirOf(head, l); const len = Math.max(.02, went); for (let i = 0; i < N; i++) { const d = len * i / (N - 1), x = M0.x + l.x * d, z = M0.z + l.z * d, w = .055 * Math.min(1, (len - d) * 2 + .2), y = gy(x, z) + .035; rp.set([x + l.z * w, y, z - l.x * w, x - l.z * w, y, z + l.x * w], i * 6); } road.attributes.position.needsUpdate = true; rn = went; }
  // one take: in from wherever the game was looking, both hands in the middle; up while the plain sinks; down behind them, and there it stays
  const p1 = V(), l1 = V(), p2 = V(), l2 = V(), p3 = V(), l3 = V(); function camera() {
    const o = G.cam.override; if (!o) return; const T = TIME, h = dirOf(head, l), s = dirOf(phi, f), narrow = G.camera.aspect < 1 ? 1.5 : 1, q = clamp(t / T.close); p1.copy(M0).addScaledVector(h, -lerp(4.4, 3.2, ease(q)) * narrow).addScaledVector(s, lerp(-.8, .25, ease(q))); p1.y = M0.y + 1.28; l1.copy(M0); l1.y += 1.12;
    p2.copy(M0).addScaledVector(h, -13 * narrow); p2.y = M0.y + 8.5; l2.copy(M0).addScaledVector(h, 9); l2.y += .6; p3.copy(M0).addScaledVector(h, -5.2 * narrow).addScaledVector(s, -.6); p3.y = M0.y + 1.05; l3.copy(M0).addScaledVector(h, 14); l3.y += 2.6;
    const a = ease(t / 2.4), b = ease((t - T.close + .2) / 3), c = ease((t - T.night - .6) / 4); o.pos.copy(fromP).lerp(p1, a).lerp(p2, b).lerp(p3, c); o.look.copy(fromL).lerp(l1, a).lerp(l2, b).lerp(l3, c); o.fov = lerp(lerp(lerp(56, 38, a), 52, b), 44, c); const g = gy(o.pos.x, o.pos.z) + .4; if (o.pos.y < g) o.pos.y = g;
  }
  return L;
}
