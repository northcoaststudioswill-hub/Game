/**
 * The camera in a conversation: a few classic set-ups, cut between like a film.
 *
 *   over    over the listener's shoulder onto the speaker      (opening, and after a break)
 *   single  close on the speaker's face                        (once they get going)
 *   answer  over the speaker's shoulder onto Ilse              (she has just said something, or is listening)
 *
 * All of them stay on one side of the line between the two, so eyelines match and nobody jumps
 * across the screen. The side and the angles are chosen when the talk begins by looking for walls,
 * lamps, stalls and bystanders in the way; whoever still walks between lens and face is hidden for
 * the moment. The face is framed in what the panel leaves free, whatever its height.
 */
import * as THREE from 'three';
import { calm } from './prefs.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const V = () => new THREE.Vector3();
const smooth = (t) => t * t * (3 - 2 * t);

export class TalkCam {
  constructor(game) {
    this.game = game; this.on = null; this.free = { top: 0.06, bottom: 0.7 }; this.room = 0.7; // where the panel begins, and that eased
    this.a = V(); this.b = V(); this.dir = V(); this.fwd = V(); this.pos = V(); this.face = V(); this.tmp = V();
    this.q = new THREE.Quaternion(); this.fromQ = new THREE.Quaternion(); this.fromP = V(); this.out = 1; this.m = new THREE.Matrix4();
    this.blockers = new Set();
  }
  /** The middle of a face: a little above the head joint, a little in front of it. */
  _face(body, out) {
    const h = body.char.M.headH, b = body.char.bone('head'); b.getWorldPosition(out);
    b.getWorldQuaternion(this.q); this.fwd.set(0, 0, 1).applyQuaternion(this.q);
    return out.add(this.tmp.set(0, h * 0.42, 0).applyQuaternion(this.q));
  }

  /** Who is being looked at changed: 'over' | 'single' | 'answer'. */
  cut(shot) { const c = this.on; if (!c || c.shot === shot) return; c.shot = shot; c.t = 0; c.plan = null; }

  /** The courier turns to whoever she's talking to, and gives them room if they're nose to nose. */
  stance(dt, c) {
    const P = this.game.player, B = P.body; if (P.state !== 'chat') return;
    const dx = c.pos.x - B.pos.x, dz = c.pos.z - B.pos.z, d = Math.hypot(dx, dz) || 1, turn = wrap(Math.atan2(dx, dz) - B.yaw);
    B.yaw += Math.sign(turn) * Math.min(Math.abs(turn), dt * 5);
    const want = 1.12; if (d < want && !this.game.dialog.giving) { const k = Math.min(want - d, dt * 0.9); B.pos.x -= (dx / d) * k; B.pos.z -= (dz / d) * k; this.game.world.resolve(B.pos, P.radius); }
  }

  _score(from, yaw, pitch, dist, skip) {
    const W = this.game.world, cp = Math.cos(pitch), dx = Math.sin(yaw) * cp, dy = Math.sin(pitch), dz = Math.cos(yaw) * cp;
    const room = W.rayLimit(from, dx, dy, dz, dist, 0.22); let pen = (dist - room) * 2.2;
    const cam = this.tmp.set(from.x + dx * room, 0, from.z + dz * room), len = Math.hypot(dx, dz) * room;
    for (const o of W.space(from).obstacles) { const vx = o.x - from.x, vz = o.z - from.z, t = (vx * dx + vz * dz) / Math.max(1e-3, Math.hypot(dx, dz)); if (t > 0 && t < len + 0.3) { const off = Math.abs(vx * dz - vz * dx) / Math.max(1e-3, Math.hypot(dx, dz)) - (o.r || 0); if (off < 0.15) pen += o.bench ? 0.15 : 0.5; } }
    for (const o of this.game.citizens) {
      if (skip.includes(o) || !o.awake) continue;
      const vx = o.pos.x - from.x, vz = o.pos.z - from.z, h = Math.max(1e-3, Math.hypot(dx, dz)), t = (vx * dx + vz * dz) / h;
      if (t > 0.1 && t < len + 0.4 && Math.abs(vx * dz - vz * dx) / h < 0.45) pen += 0.7;
      if (Math.hypot(o.pos.x - cam.x, o.pos.z - cam.z) < 0.6) pen += 0.6;
    }
    return { pen, room };
  }

  /** Where the camera stands for a shot; asked again only when the shot changes. */
  _plan(c) {
    const P = this.game.player, talkTo = c.shot === 'answer', subject = talkTo ? P : c.c, other = talkTo ? c.c : P;
    const S = this._face(subject.body, this.a), O = this._face(other.body, this.b);
    const toO = Math.atan2(O.x - S.x, O.z - S.z), gap = Math.hypot(O.x - S.x, O.z - S.z), dy = O.y - S.y;
    // someone at a stall or on a bench only turns as far as their neck does
    const B = subject.body, wide = !!this.free.wide, faceYaw = subject === P || c.c.state === 'chat' ? toO : B.yaw + Math.max(-1.2, Math.min(1.2, wrap(toO - B.yaw))), head = subject.body.char.M.headH, tall = innerHeight > innerWidth;
    const lying = !talkTo && c.c.state === 'bed'; // somebody in a cot is looked down at
    const over = c.shot !== 'single', fov = over ? (tall ? 44 : 32) : tall ? 38 : 27, free = this.free.bottom - this.free.top;
    // how much of the free height the face takes decides the distance
    let dist = (head * 1.15) / (2 * Math.tan((fov * Math.PI) / 360) * free * (over ? 0.29 : wide ? 0.41 : 0.52));
    dist = lying ? 1.45 : over ? Math.max(gap + 0.55, Math.min(dist, gap + 1.15)) : Math.max(0.95, Math.min(dist, free < 0.25 ? 2.6 : 1.9));
    const angles = over ? [0.3, 0.38, 0.24, 0.5, 0.7] : [0.42, 0.55, 0.3, 0.75, 0.18];
    const sides = c.side ? [c.side] : [1, -1]; let best = null;
    const off = wrap(faceYaw - toO), swung = Math.abs(off) > 0.5 && c.shot === 'single' ? [off * 0.8, off, off * 0.55] : []; // half turned away: come round to where the face is
    for (const s of sides) for (const [i, a] of [...angles, ...swung].entries()) {
      // on the answer the same side of the line is the other hand
      const yaw = toO + (i < angles.length ? a * s * (talkTo ? -1 : 1) : a);
      const pitch = lying ? 0.72 : Math.max(-0.35, Math.min(0.45, Math.atan2(dy * (over ? 0.8 : 0.35), gap) + (over ? 0.08 : -0.03)));
      const r = this._score(S, yaw, pitch, dist, [subject, other]); r.pen += (wide && s * (talkTo ? -1 : 1) > 0 ? 0.3 : 0) + Math.min(i, 5) * 0.06 + Math.max(0, Math.abs(wrap(yaw - faceYaw)) - 0.6) * 1.6 + (s === 1 ? 0 : 0.02);
      if (!best || r.pen < best.pen) best = { ...r, yaw, pitch, s, a, dist };
    }
    c.side ||= best.s;
    if (best.pen > 1.4 && sides.length === 1 && !c.flipped) { c.flipped = true; c.side = 0; return this._plan(c); }
    const d = Math.max(0.55, best.room), turn = (best.s * (talkTo ? -1 : 1));
    return { subject, other, off: [Math.sin(best.yaw) * Math.cos(best.pitch) * d, Math.sin(best.pitch) * d, Math.cos(best.yaw) * Math.cos(best.pitch) * d], fov: Math.min(58, fov * Math.max(1, best.dist / d) ** 0.8), nx: wide ? (over ? 0.34 : 0.4) : (over ? -0.2 : -0.13) * turn * 0.3, drift: turn };
  }

  /** After the follow camera has been placed. Returns the point being looked at, or null. */
  update(dt, camera, snap = false) {
    const G = this.game, D = G.dialog;
    const who = D?.speaker || D?.c; // in a scene with several people, whoever has the line
    if (who && this.on?.d === D && this.on.c !== who) Object.assign(this.on, { c: who, shot: 'over', t: 0, plan: null, side: 0, flipped: false });
    if (D?.c && (!this.on || this.on.d !== D)) { this.on = { c: who, d: D, shot: 'over', t: 0, plan: null, wait: 0.12 }; this.fromP.copy(this.last || camera.position); this.fromQ.copy(this.lastQ || camera.quaternion); this.in = 0; }
    if (!D?.c && this.on) { this.on = null; this.out = calm() ? 1 : 0; this.fromP.copy(this.pos); this.fromQ.copy(camera.quaternion.copy(this.q2 || camera.quaternion)); this.fromF = this.fov; }
    this.blockers.clear();
    if (!this.on) {
      if (this.out < 1) { // ease back to where she stands
        this.out = Math.min(1, this.out + dt / 0.55); const k = smooth(this.out);
        if (this.fromP.distanceTo(camera.position) > 7) this.out = 1; else { camera.position.lerpVectors(this.fromP, camera.position, k); camera.quaternion.slerpQuaternions(this.fromQ, camera.quaternion, k); this._fov(camera, this.fromF + ((camera.userData.fov || 50) - this.fromF) * k); }
      }
      (this.last ||= V()).copy(camera.position); (this.lastQ ||= new THREE.Quaternion()).copy(camera.quaternion);
      return null;
    }
    const c = this.on; c.t += dt; this.stance(dt, c.c);
    // hold the first frames until she has turned, then settle the plan
    if (c.plan && c.wide !== !!this.free.wide) { c.plan = null; c.side = 0; } // the telephone has been turned round: framed again
    if (c.wait > 0) { c.wait -= dt; } else if (!c.plan) { c.plan = this._plan(c); c.wide = !!this.free.wide; }
    if (!c.plan) { camera.position.copy(this.fromP); camera.quaternion.copy(this.fromQ); return c.c.pos; }
    this.room += (this.free.bottom - this.room) * (c.t < 0.2 ? 1 : 1 - Math.exp(-dt * 5));
    const p = c.plan, f = this._face(p.subject.body, this.face);
    // breathing and small nods are followed softly, never one to one
    if (!c.f || c.of !== p) { c.f = (c.f || V()).copy(f); c.of = p; } else c.f.lerp(f, 1 - Math.exp(-dt * 3.5));
    const push = calm() ? 0 : Math.min(1, c.t / 14) * 0.07;
    this.pos.set(c.f.x + p.off[0] * (1 - push), Math.max(G.world.floor(c.f.x + p.off[0], c.f.z + p.off[2]) + 0.35, c.f.y + p.off[1] * (1 - push)), c.f.z + p.off[2] * (1 - push));
    this.m.lookAt(this.pos, c.f, camera.up); this.q.setFromRotationMatrix(this.m);
    const th = Math.tan((p.fov * Math.PI) / 360), ny = 1 - (this.free.top + (this.room - this.free.top) * 0.47) * 2;
    camera.quaternion.copy(this.q); camera.rotateY(Math.atan(p.nx * th * camera.aspect)); camera.rotateX(-Math.atan(ny * th));
    (this.q2 ||= new THREE.Quaternion()).copy(camera.quaternion);
    this._fov(camera, p.fov); this.fov = p.fov;
    camera.position.copy(this.pos);
    if (this.in < 1) { // the way in is a move, not a cut
      this.in = calm() ? 1 : Math.min(1, this.in + dt / 0.7); const k = smooth(this.in);
      if (this.fromP.distanceTo(this.pos) > 9) this.in = 1; else { camera.position.lerpVectors(this.fromP, this.pos, k); camera.quaternion.slerpQuaternions(this.fromQ, this.q2, k); this._fov(camera, 50 + (p.fov - 50) * k); }
    }
    // whoever has wandered between the lens and the face
    const L = this.pos, len = Math.hypot(f.x - L.x, f.z - L.z) || 1, ux = (f.x - L.x) / len, uz = (f.z - L.z) / len;
    for (const o of G.citizens) { if (o === p.subject || o === p.other || !o.awake) continue; const x = o.pos.x - L.x, z = o.pos.z - L.z, t = x * ux + z * uz; if (t > -0.4 && t < len + 0.1 && Math.abs(x * uz - z * ux) < 0.42) this.blockers.add(o); }
    // and her own shoulder, if there is no room for it
    this.hideSelf = p.subject !== G.player && (c.shot === 'single' || c.c.state === 'seated' ? this._inWay(G.player.pos, L, ux, uz, len) : Math.hypot(G.player.pos.x - L.x, G.player.pos.z - L.z) < 0.34);
    this.hideThem = p.subject === G.player && Math.hypot(c.c.pos.x - L.x, c.c.pos.z - L.z) < 0.34;
    G.world.updateFades(dt, L, f, c.fadeFor !== p); c.fadeFor = p;
    return f;
  }
  _inWay(p, L, ux, uz, len) { const x = p.x - L.x, z = p.z - L.z, t = x * ux + z * uz; return t > -0.35 && t < len && Math.abs(x * uz - z * ux) < 0.3; }
  _fov(camera, f) { if (Math.abs(camera.fov - f) > 0.02) { camera.fov = f; camera.updateProjectionMatrix(); } }
}
