// The animator: base stance or run, one action clip on top with crossfades, additive layers (breath,
// hit recoil), and the procedural parts of a body that make authored poses read as a person:
// feet that stay where they were put and step when the body leaves them, hips that sink into a wide
// stance, a head that keeps its eyes on the opponent, hair, the ram's piston, the cape.
import * as THREE from 'three';
import { Rig, lerpPose, addPose } from './rig.js';
import { guardPose, idleLayer, runPose, moveList, styleOf } from './moves.js';
import { Cape } from './cloth.js';
import { waits } from '../char/manners.js';

const D2R = Math.PI / 180;
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ZERO3 = [0, 0, 0];
const ZERO = new THREE.Vector3();
const _q = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3();

const _spot = { x: 0, z: 0 };
export class Animator {
  constructor(char, opts = {}) {
    this.c = char; this.def = char.def;
    this.rig = new Rig(char);
    this.style = styleOf(char.def);
    this.moves = moveList(char.def, char.J);
    this.guard = guardPose(char.def);
    this.t = 0; this.phase = 0; this.speed = 0; this.effort = 0;
    this.action = null; this.prev = null; this.fade = 0; this.fadeDur = 0.06;
    this.recoil = 0; this.recoilDir = 0;
    this.pose = this.guard;
    this.piston = 0;
    this.headPrev = new THREE.Vector3(); this.headVel = new THREE.Vector3(); this.sway = new THREE.Vector3();
    this.cape = char.cape && opts.cape !== false ? new Cape(char, opts.scene) : null;
    this.override = null; // a fixed pose (cutscenes, the lab)
    this.fps = opts.fps ?? 12; this.hold = 0; this.held = null; this.force = true; this.smear = null;
    this.alt = null; this.altW = 0; this.altPose = null;   // a second stance laid over the first (a guard taken up)
    // footwork
    this.pin = { R: { set: false }, L: { set: false } };
    this.rootPrev = new THREE.Vector3(1e9, 0, 0); this.rootVel = new THREE.Vector3(); this.yawPrev = 0;
    this.footwork = opts.footwork !== false;
    this.onStep = null; // (side, x, z, weight) when a foot lands
    this.sink = 0;
    // eyes on the opponent
    this.look = null; this.lookW = 0;
    this.lame = null; this.lameA = 0;   // a leg he favours: { side: 'R' | 'L', drag: how little the foot is lifted, dip: how far he drops onto it }
    const J = char.J;
    this.leg = Math.hypot(J.shinR[0] - J.thighR[0], J.shinR[1] - J.thighR[1], J.shinR[2] - J.thighR[2]) + Math.hypot(J.footR[0] - J.shinR[0], J.footR[1] - J.shinR[1], J.footR[2] - J.shinR[2]);
    this.hip = { R: J.thighR, L: J.thighL };
    this.ankle = J.footR[1];
  }
  play(name, opts = {}) {
    const clip = this.moves[name]; if (!clip) return null;
    this.prev = this.pose; this.fade = 0; this.fadeDur = opts.fade ?? clip.fade ?? 0.05;
    this.action = { name, clip, t: opts.at ?? 0, speed: opts.speed ?? 1, hold: opts.hold ?? clip.hold, shown: -1 };
    this.force = true;
    return this.action;
  }
  stop(fade = 0.12) { if (this.action) { this.prev = this.pose; this.fade = 0; this.fadeDur = fade; this.action = null; this.force = true; } }
  hitReact(dir = 0, amt = 1) { this.recoil = Math.max(this.recoil, amt); this.recoilDir = dir; this.force = true; }
  // forget where the feet were (after a cut or a reset moves the body)
  replant() { this.pin.R.set = this.pin.L.set = false; this.rootPrev.set(1e9, 0, 0); this.force = true; }

  // Stepped, pose to pose. The body is drawn about twelve times a second and held in between; a move's
  // authored poses (its beats) are always shown, exactly, at the moment they happen: the wind-up as the
  // move starts, the contact as the blow lands. Feet, eyes, hair and cloth stay live so nothing slides.
  update(dt) {
    this.t += dt;
    const def = this.def, fps = this.fps;
    const cad = (def.move?.cadence ?? 1) * (1.1 + Math.min(this.speed, 6) * 0.2);
    // a gait of its own (the clerk on the ring): a walk cycle whose phase follows the ground covered, so the feet do not slide
    const gait = this.gait;
    const runW = gait ? sstep(0.05, 0.3, this.speed) : sstep(1.9, 3.3, this.speed);
    if (gait) this.phase = (this.phase + dt * this.speed / gait.cycle(this.speed)) % 1;
    else if (runW > 0) this.phase = (this.phase + dt * cad * 0.85) % 1;
    // when to draw a new pose, and of which moment
    let draw = !fps || this.force || !this.held || !!this.override, at = null, ended = null;
    this.hold += dt;
    const a = this.action;
    if (a) {
      const t0 = a.t; a.t += dt * a.speed;
      if (a.t >= a.clip.len && !a.hold) { ended = a; draw = true; }
      else if (fps) {
        let next = 1e9;
        for (const b of a.clip.beats) { if (b > a.shown + 1e-5 && b <= a.t) at = b; else if (b > a.t && b < next) next = b; }
        if (at != null) draw = true;
        else if (this.hold >= 1 / fps && next - a.t > 0.03) draw = true;
        void t0;
      }
    } else if (fps && this.hold >= 1 / fps) draw = true;
    if (this.prev && this.fade < this.fadeDur) this.fade += dt;
    if (this.recoil > 0.001) this.recoil *= Math.exp(-dt * 9);
    let pose = this.held;
    if (draw) {
      // base: stance blending into the run. Below a jog the stance itself walks, on stepping feet.
      let base = this.guard;
      if (this.alt || this.altW > 0.01) { this.altW += ((this.alt ? 1 : 0) - this.altW) * (fps ? 0.6 : Math.min(1, dt * 14)); if (this.alt && this.altPose && this.alt !== this.altPose && this.altW > 0.3) { this.altFrom = this.altCur || this.altPose; this.altK = 0; }   /* one stance into another (folded arms to a hand out) passes through, it does not snap */
        if (this.alt) this.altPose = this.alt;
        let ap = this.altPose ? { ...base, ...this.altPose } : null;
        if (ap && this.altFrom) { this.altK = Math.min(1, this.altK + (dt || 1 / 60) * (this.altRate || 3.2)); const k = this.altK * this.altK * (3 - 2 * this.altK); ap = lerpPose({ ...base, ...this.altFrom }, ap, k); if (this.altK >= 1) this.altFrom = null; }
        this.altCur = ap; if (ap) base = lerpPose(base, ap, this.altW); }
      if (runW > 0) base = lerpPose(base, gait ? gait.pose(def, this.phase, this.speed, this.guard) : runPose(def, this.phase, this.speed, this.guard), runW);
      base = addPose(base, idleLayer(def, this.t * (this.tempo || 1) + (this.late || 0), this.effort, Math.min(1, this.speed / 1.5)), 1 - runW * 0.7);
      // and with nothing to do he waits, each in his own way (char/manners.js): it comes on as he settles and goes when he is wanted
      if (this.waits) { this.waitW = Math.max(0, Math.min(1, (this.waitW || 0) + (this.waits.on && !a && !this.override && this.speed < 0.15 ? 1 : -4) / 14)); if (this.waitW > 0.01) { const w = this.waitW; base = waits(base, this.waits, this.t, { free: false, w: w * w * (3 - 2 * w) }); } }
      pose = base;
      if (ended) { this.prev = ended.clip.sample(ended.clip.len, base); this.action = null; this.fade = 0; this.fadeDur = ended.clip.out ?? 0.14; }
      else if (a) {
        const ts = fps ? Math.min(a.clip.len, Math.max(at ?? a.t, a.clip.lead || 0)) : Math.min(a.t, a.clip.len);
        // the smear: where the blade went between the last pose and this one
        const h = a.clip.hit;
        if (fps && h && this.c.sockets.blade && (a.clip.kind || 'blade') === 'blade' && a.shown >= 0 && ts > a.shown && ts > h[0] - 0.1 && a.shown < h[1] + 0.04) this.sweep(a.clip, a.shown, ts, base);
        pose = a.clip.sample(ts, base); a.shown = ts;
      }
      if (this.override) pose = this.override;
      // crossfade from whatever was showing; a stepped body does not blend through a change shorter than a step
      if (this.prev && this.fade < this.fadeDur && !(fps && this.fadeDur < 1 / fps)) {
        const u = Math.min(1, (this.fade + (fps ? 0.5 / fps : 0)) / this.fadeDur);
        pose = lerpPose(this.prev, pose, u * u * (3 - 2 * u));
      } else this.prev = null;
      // recoil: an additive jolt that decays
      if (this.recoil > 0.001) {
        const r = this.recoil;
        pose = addPose(pose, { spine: [-14 * r, 10 * r * this.recoilDir, 6 * r * this.recoilDir], head: [-12 * r, 8 * r, 0], hips: [0, -0.02 * r, -0.05 * r] });
      }
      this.held = pose; this.hold = 0; this.force = false;
    }
    this.pose = pose;
    const clip = this.action?.clip;
    const free = !this.footwork || !!this.override || (clip && clip.pin === false);
    // a plain walk's legs are worked out afresh every frame, over the held body: a foot on the floor is then passed over, and not
    // carried along with the held pose and dropped back at the next one
    if (gait && runW > 0 && !free && !a && this.pose === this.held) { const g = gait.pose(def, this.phase, this.speed, this.guard), k = runW, mix = (A, B) => A && B ? lerpPose(A, B, k) : B || A, G = this.altCur && this.altW > 0.01 ? lerpPose(this.guard, { ...this.guard, ...this.altCur }, this.altW) : this.guard;
      pose = { ...pose, fR: mix(G.fR, g.fR), fL: mix(G.fL, g.fL), hips: (G.hips || ZERO3).map((v, i) => v + (g.hips[i] - v) * k) }; }
    const shown = free ? pose : this.feet(pose, dt, runW, clip, draw);
    this.rig.apply(shown);
    this.watch(dt, clip);
    this.secondary(dt);
  }
  // sample the blade through the part of a swing that a held pose skips, for the trail to draw as one smear
  sweep(clip, t0, t1, base) {
    const bl = this.c.sockets.blade, out = [], n = 11;
    for (let i = 1; i <= n; i++) {
      this.rig.apply(clip.sample(t0 + (t1 - t0) * i / n, base));
      out.push([bl.base.getWorldPosition(new THREE.Vector3()), bl.tip.getWorldPosition(new THREE.Vector3())]);
    }
    this.smear = out;
  }

  // Footwork. A foot on the ground keeps its place in the world while the body moves over it; when the
  // pose wants it somewhere else by more than a stride's tolerance, it steps there, one foot at a time.
  feet(pose, dt, runW, clip, draw = true) {
    const root = this.c.root, pos = root.position, yaw = root.rotation.y, m = this.def.move || {};
    const sc = root.scale.x, s = Math.sin(yaw), c = Math.cos(yaw);
    const jump = Math.hypot(pos.x - this.rootPrev.x, pos.z - this.rootPrev.z);
    if (jump > 0.9) { this.pin.R.set = this.pin.L.set = false; this.rootVel.set(0, 0, 0); }
    else if (dt > 1e-5) { _v.set((pos.x - this.rootPrev.x) / dt, 0, (pos.z - this.rootPrev.z) / dt); this.rootVel.lerp(_v, Math.min(1, dt * 14)); }
    this.rootPrev.copy(pos);
    // steps lead only a walk; a lunge's feet land where the pose puts them
    const v = this.walk || ZERO, sp = Math.hypot(v.x, v.z);
    const pw = 1 - sstep(0.2, 0.75, runW);       // how much the pins rule (the run cycle places its own feet)
    const formal = this.style === 'measure';
    const cadence = m.cadence ?? 1;
    const out = { ...pose };
    const hipsOff = pose.hips || [0, 0, 0];
    const rest = this.pin.R.step || this.pin.L.step ? 0 : 1 - Math.min(1, this.speed / 0.4);
    let need = 0;
    for (const sd of ['R', 'L']) {
      const F = pose['f' + sd]; if (!F) continue;
      const f = this.pin[sd], o = this.pin[sd === 'R' ? 'L' : 'R'];
      const px = F.p[0] * sc, pz = F.p[2] * sc;
      let wx = pos.x + px * c + pz * s, wz = pos.z - px * s + pz * c; const wyaw = yaw + (F.yaw || 0) * D2R;
      const air = F.p[1] > 0.125;
      if (!air && this.clear && this.clear(wx, wz, _spot)) { wx = _spot.x; wz = _spot.z; }
      if (air || !f.set || pw <= 0.001) { if (!air && this.gait && f.up && this.speed > 0.2) this.onStep?.(sd, wx, wz, 0.06); f.up = air;   /* a gait that lifts its own feet (the ring): the boot coming down */ f.x = wx; f.z = wz; f.yaw = wyaw; f.set = !air; f.step = null; f.lift = 0; f.sx = null; continue; }
      let lift = 0, tip = 0;
      if (f.step) {
        const st = f.step; st.u = Math.min(1, st.u + dt / st.dur);
        // the landing spot leads the body, so the foot arrives under where the weight is going
        const lead = st.dur * (1 - st.u) + st.dur * 0.85;
        const tx = wx + v.x * lead, tz = wz + v.z * lead;
        const e = st.u * st.u * (3 - 2 * st.u);
        f.x = st.x0 + (tx - st.x0) * e; f.z = st.z0 + (tz - st.z0) * e; f.yaw = st.y0 + wrap(wyaw - st.y0) * e;
        lift = Math.sin(Math.PI * st.u) * st.h; tip = Math.sin(Math.PI * st.u) * (st.u < 0.5 ? 14 : -10) * Math.min(1, st.h / 0.05);
        if (st.u >= 1) { f.step = null; this.onStep?.(sd, f.x, f.z, st.h); }
      } else {
        const ex = wx - f.x, ez = wz - f.z, err = Math.hypot(ex, ez), yerr = Math.abs(wrap(wyaw - f.yaw));
        const thr = (sp > 0.35 ? 0.075 : 0.12) * (formal ? 0.85 : 1);
        // the leg cannot follow further than it reaches
        const hx = pos.x + ((this.hip[sd][0] + hipsOff[0]) * c + hipsOff[2] * s) * sc, hz = pos.z + (-(this.hip[sd][0] + hipsOff[0]) * s + hipsOff[2] * c) * sc;
        const flat = Math.hypot(f.x - hx, f.z - hz) / sc, tall = this.hip[sd][1] + hipsOff[1] - this.ankle;
        const over = flat > Math.sqrt(Math.max(0, (this.leg * 0.985) ** 2 - (tall - 0.2) ** 2));
        if (((err > thr || yerr > 0.55) && (!o.step || err > 0.45)) || over) {
          const quick = clip ? 0.8 : 1;
          const dur = Math.max(0.1, sp > 0.35 ? Math.min(0.22, 0.25 - 0.035 * sp) : Math.min(0.24, 0.12 + err * 0.16)) * quick / cadence;
          const h = (0.022 + Math.min(0.085, err * 0.2 + sp * 0.012)) * (formal ? 0.55 : 1) * (m.bounce ?? 1);
          const lm = this.lame, bad = lm && lm.side === sd;   /* the bad foot is dragged, low and slow; the good one is hurried down to take the weight back */
          f.step = { u: 0, dur: lm ? dur * (bad ? 1 + 0.35 * lm.dip : 1 - 0.25 * lm.dip) : dur, h: bad ? h * (1 - lm.drag) : h, x0: f.x, z0: f.z, y0: f.yaw };
        }
      }
      f.lift = lift;
      // a stepped body shows its feet where they were when the pose was drawn; planted, they hold the ground
      if (draw || f.sx == null || !this.fps) { f.sx = f.x; f.sz = f.z; f.syaw = f.yaw; f.slift = lift; f.stip = tip; }
      lift = f.slift; tip = f.stip;
      // back into the character's frame
      const dx = (f.sx - pos.x) / sc, dz = (f.sz - pos.z) / sc;
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      const P = [F.p[0] + (lx - F.p[0]) * pw, F.p[1] + lift * pw, F.p[2] + (lz - F.p[2]) * pw];
      out['f' + sd] = { ...F, p: P, yaw: (F.yaw || 0) + wrap(f.syaw - wyaw) / D2R * pw, pitch: (F.pitch || 0) + tip * pw };
      // how far the hips must sink for this leg to reach
      const fl = Math.hypot(lx - (this.hip[sd][0] + hipsOff[0]), lz - hipsOff[2]);
      // on the move a leg keeps a knee in hand (at 97.5% of its length: 25 degrees); a body that has come to rest may stand up on it
      const reach = Math.sqrt(Math.max(0.01, (this.leg * (0.975 + 0.0225 * rest)) ** 2 - fl * fl));
      const tall = this.hip[sd][1] + hipsOff[1] - this.ankle - lift;
      need = Math.max(need, tall - reach);
    }
    this.sink += (Math.min(0.24, Math.max(0, need)) * pw - this.sink) * Math.min(1, dt * 22 + (dt === 0 ? 1 : 0));
    if (this.sink > 1e-4) out.hips = [hipsOff[0], hipsOff[1] - this.sink, hipsOff[2]];
    if (this.lame) {
      const l = this.lame, bad = l.side, good = bad === 'R' ? 'L' : 'R', sg = bad === 'R' ? 1 : -1;
      // run and ring walk: the foot that stays low is the bad one, and he is on it while the other is in the air
      if (runW > 0.4 && out['f' + bad]) { const F = out['f' + bad], q = [...F.p]; q[1] = 0.086 + Math.max(0, q[1] - 0.086) * (1 - l.drag * 0.8); out['f' + bad] = { ...F, p: q }; }
      const on = this.speed > 0.15 && (runW > 0.4 ? (out['f' + good]?.p[1] || 0) > 0.11 : !!this.pin[good].step);
      this.lameA += ((on ? 1 : 0) - this.lameA) * Math.min(1, dt * 13);
      const k = this.lameA * l.dip; if (k > 0.004) { const h = out.hips || [0, 0, 0], r = out.hipRot || [0, 0, 0], s = out.spine || [0, 0, 0]; out.hips = [h[0], h[1] - 0.04 * k, h[2]]; out.hipRot = [r[0], r[1], r[2] + sg * 6 * k]; out.spine = [s[0] + 4 * k, s[1], s[2] - sg * 7 * k]; }
    }
    return out;
  }

  // The head finds the opponent: the neck and skull turn toward a point, within what a neck allows.
  watch(dt, clip) {
    const want = this.look && !(clip && clip.look === false) ? (clip?.look ?? 1) : 0;
    this.lookW += (want - this.lookW) * Math.min(1, dt * 7 + (dt === 0 ? 1 : 0));
    if (this.lookW < 0.01 || !this.look) return;
    const b = this.c.bones;
    const hp = b.head.getWorldPosition(_v);
    const dir = _w.copy(this.look).sub(hp); if (dir.lengthSq() < 0.04) return; dir.normalize();
    for (const [bone, share] of [[b.neck, 0.4], [b.head, 1]]) {
      bone.getWorldQuaternion(_q);
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(_q);
      const turn = _qi.setFromUnitVectors(fwd, dir);
      const ang = 2 * Math.acos(Math.min(1, Math.abs(turn.w))), max = 62 * D2R;
      const k = share * this.lookW * 0.85 * (ang > max ? max / ang : 1);
      turn.slerp(new THREE.Quaternion(), 1 - k);
      this.rig.setWorld(bone, turn.multiply(_q).clone());
    }
  }

  secondary(dt) {
    const c = this.c;
    // ram piston: fires at the clip's piston time
    if (c.ram) {
      const a = this.action;
      let target = 0;
      if (a && a.clip.piston != null) { const d = a.t - a.clip.piston; target = d > 0 && d < 0.16 ? 1 : 0; }
      this.piston += (target - this.piston) * Math.min(1, dt * (target > this.piston ? 60 : 9));
      c.ram.piston.position.y = c.ram.rest + c.ram.travel * this.piston;
      c.ram.needle.rotation.y = -0.6 + this.piston * 1.8 + Math.sin(this.t * 7) * 0.04;
      c.ram.lampMat.emissiveIntensity = 1.2 + this.piston * 3 + Math.sin(this.t * 3) * 0.2;
      c.ram.wheel.rotation.y += dt * this.piston * 8;
    }
    // hair: lags behind the head
    const hb = c.bones.head, hp = hb.getWorldPosition(new THREE.Vector3());
    if (dt > 0) {
      const v = hp.clone().sub(this.headPrev).divideScalar(Math.max(dt, 1e-3));
      const acc = v.clone().sub(this.headVel);
      this.headVel.copy(v);
      const inv = c.root.getWorldQuaternion(new THREE.Quaternion()).invert();
      const want = acc.applyQuaternion(inv).multiplyScalar(-0.0016).clampLength(0, 0.025).add(v.clone().applyQuaternion(inv).multiplyScalar(-0.004).clampLength(0, 0.02));
      want.y = Math.min(want.y, 0.004);
      this.sway.lerp(want, Math.min(1, dt * 8));
      c.wear.uSway.value.copy(this.sway);
    }
    this.headPrev.copy(hp);
    if (this.cape) this.cape.update(dt);
  }
}
