// REPLAY & PHOTO MODE: a rolling recording of Kip and Moxie (every node of both rigs, their
// morphs and Moxie's colour) at 30 Hz. From the pause menu the last combo plays back in the
// frozen city with cinematic cameras; pausing the replay turns it into a free photo camera.
// Pad: A play/pause · X camera · Y hide UI · B / Menu back. Touch: the buttons on screen,
// drag to orbit, pinch to zoom.
import * as THREE from 'three';
import { clamp, lerp } from './util.js';
import { rich } from './glyphs.js';

const HZ = 30, SECONDS = 12, FRAMES = HZ * SECONDS;
const SHOTS = ['Side track', 'Tripod', 'Chase', 'Low hero'];
const $ = (s) => document.querySelector(s);

export class Replay {
  constructor(game) {
    this.g = game;
    this.nodes = []; this.morphs = [];
    const add = (root) => root.traverse((o) => { this.nodes.push(o); if (o.morphTargetInfluences) this.morphs.push(o); });
    add(game.kip.root); add(game.moxie.group);
    this.nMorph = this.morphs.reduce((a, o) => a + o.morphTargetInfluences.length, 0);
    this.stride = this.nodes.length * 11 + this.nMorph + 6;
    this.buf = new Float32Array(FRAMES * this.stride);
    this.times = new Float64Array(FRAMES);
    this.count = 0; this.head = 0; this.clock = 0; this.acc = 0;
    this.comboStart = null; this.lastCombo = null;
    this.on = false;
    this._q = new THREE.Quaternion(); this._q2 = new THREE.Quaternion();
    this._v = new THREE.Vector3(); this._c = new THREE.Vector3(); this._look = new THREE.Vector3();
    this._saved = new Float32Array(this.stride);
    this.bindUI();
  }

  // ------------------------------------------------------------ recording
  write(arr, off) {
    let i = off;
    for (const o of this.nodes) {
      arr[i++] = o.position.x; arr[i++] = o.position.y; arr[i++] = o.position.z;
      arr[i++] = o.quaternion.x; arr[i++] = o.quaternion.y; arr[i++] = o.quaternion.z; arr[i++] = o.quaternion.w;
      arr[i++] = o.scale.x; arr[i++] = o.scale.y; arr[i++] = o.scale.z; arr[i++] = o.visible ? 1 : 0;
    }
    for (const o of this.morphs) for (const v of o.morphTargetInfluences) arr[i++] = v;
    const m = this.g.moxie.mat;
    arr[i++] = m.color.r; arr[i++] = m.color.g; arr[i++] = m.color.b;
    arr[i++] = m.emissive.r; arr[i++] = m.emissive.g; arr[i++] = m.emissive.b;
  }
  // called once per rendered frame while playing
  record(dt) {
    if (this.on) return;
    this.clock += dt; this.acc += dt;
    // combo markers: the replay frames the last combo
    const c = this.g.combo;
    if (c.active && this.comboStart === null) this.comboStart = this.clock;
    if (!c.active && this.comboStart !== null) {
      if (this.clock - this.comboStart > 0.8) this.lastCombo = { a: this.comboStart - 0.6, b: this.clock + 0.4, score: this._lastBank || 0 };
      this.comboStart = null;
    }
    if (this.acc < 1 / HZ) return;
    this.acc = 0;
    this.write(this.buf, this.head * this.stride);
    this.times[this.head] = this.clock;
    this.head = (this.head + 1) % FRAMES; this.count = Math.min(FRAMES, this.count + 1);
  }
  banked(score) { this._lastBank = score; }
  // frame k (0 = oldest kept)
  idx(k) { return (this.head - this.count + k + FRAMES * 2) % FRAMES; }

  // ------------------------------------------------------------ playback
  apply(fa, fb, t) {
    const B = this.buf, sa = fa * this.stride, sb = fb * this.stride;
    let i = 0;
    for (const o of this.nodes) {
      const a = sa + i, b = sb + i;
      o.position.set(lerp(B[a], B[b], t), lerp(B[a + 1], B[b + 1], t), lerp(B[a + 2], B[b + 2], t));
      this._q.set(B[a + 3], B[a + 4], B[a + 5], B[a + 6]); this._q2.set(B[b + 3], B[b + 4], B[b + 5], B[b + 6]);
      o.quaternion.copy(this._q).slerp(this._q2, t);
      o.scale.set(lerp(B[a + 7], B[b + 7], t), lerp(B[a + 8], B[b + 8], t), lerp(B[a + 9], B[b + 9], t));
      o.visible = (t < 0.5 ? B[a + 10] : B[b + 10]) > 0.5;
      i += 11;
    }
    for (const o of this.morphs) { const inf = o.morphTargetInfluences; for (let j = 0; j < inf.length; j++, i++) inf[j] = lerp(B[sa + i], B[sb + i], t); }
    const m = this.g.moxie.mat;
    m.color.setRGB(lerp(B[sa + i], B[sb + i], t), lerp(B[sa + i + 1], B[sb + i + 1], t), lerp(B[sa + i + 2], B[sb + i + 2], t));
    m.emissive.setRGB(lerp(B[sa + i + 3], B[sb + i + 3], t), lerp(B[sa + i + 4], B[sb + i + 4], t), lerp(B[sa + i + 5], B[sb + i + 5], t));
  }
  get available() { return this.count > HZ; }
  start() {
    if (!this.available) { this.g.hud.toast('Nothing to replay yet: skate for a few seconds first'); return false; }
    const g = this.g;
    // the range: the last combo if it's still in the buffer, else the last 8 seconds
    const t0 = this.times[this.idx(0)], t1 = this.times[this.idx(this.count - 1)];
    const lc = this.lastCombo;
    if (lc && lc.a >= t0 - 0.5 && lc.b <= t1 + 0.5) { this.a = Math.max(t0, lc.a); this.b = Math.min(t1, lc.b); this.label = lc.score ? `Last combo · ${lc.score.toLocaleString()}` : 'Last combo'; }
    else { this.a = Math.max(t0, t1 - 8); this.b = t1; this.label = 'Last 8 seconds'; }
    this.t = this.a; this.playing = true; this.speed = 1; this.shot = 0; this.shotT = 0; this.hideUI = false;
    this.orbit = { yaw: g.camRig.yaw + 1.2, pitch: 0.25, dist: 4.2 };
    this.write(this._saved, 0); // live pose, restored on exit
    this._fov = g.camera.fov;
    this.on = true; g.state = 'replay';
    g.input.clearPresses(); // the A / tap that opened the replay must not also pause it
    document.body.classList.add('replaying'); document.body.classList.toggle('rp-touch', g.input.device === 'touch');
    $('#replay .padhint').innerHTML = rich('{jump} play / pause · {trick} camera · {grab} hide UI · {grind} back · {look} orbit (paused) · {move} zoom · {manual}{sprint} lens', 'pad');
    $('#pause').classList.remove('on');
    this.refreshUI();
    return true;
  }
  stop() {
    if (!this.on) return;
    const g = this.g;
    // restore the live pose
    const tmp = this.buf; this.buf = this._saved; this.apply(0, 0, 0); this.buf = tmp;
    g.camera.fov = this._fov; g.camera.updateProjectionMatrix();
    this.on = false; document.body.classList.remove('replaying', 'replay-clean');
    g.state = 'play'; g.pause(true);
  }
  // locate t in the ring and apply
  seek(t) {
    let lo = 0, hi = this.count - 1;
    while (lo < hi - 1) { const mid = (lo + hi) >> 1; if (this.times[this.idx(mid)] <= t) lo = mid; else hi = mid; }
    const ia = this.idx(lo), ib = this.idx(hi), ta = this.times[ia], tb = this.times[ib];
    this.apply(ia, ib, tb > ta ? clamp((t - ta) / (tb - ta), 0, 1) : 0);
  }

  update(dt) {
    if (!this.on) return;
    const g = this.g, inp = this.input || (this.input = g.input);
    // controls
    if (inp.take('jump', 0.1) || inp.take('confirm', 0.1)) this.toggle();
    if (inp.take('trick', 0.1)) this.nextShot();
    if (inp.take('grab', 0.1)) this.toggleClean();
    if (inp.take('grind', 0.1) || inp.take('back', 0.1) || inp.take('pause', 0.1)) { this.stop(); return; }
    if (this.playing) {
      this.t += dt * this.speed;
      if (this.t > this.b) { this.t = this.a; this.shot = (this.shot + 1) % SHOTS.length; this.shotT = 0; this.refreshUI(); }
      this.shotT += dt;
    }
    this.seek(this.t);
    // camera
    const kp = g.kip.root.position, cam = g.camera;
    this._look.set(kp.x, kp.y + 0.8, kp.z);
    const look = inp.look, mv = inp.move;
    if (!this.playing || Math.abs(look.x) + Math.abs(look.y) > 0.01 || this._touchOrbit) {
      // photo camera: orbit with the right stick (or a drag), zoom with the left stick / triggers / pinch
      const o = this.orbit;
      const sens = g.camRig.sens || 1; // look is already a per-frame angle
      o.yaw -= look.x * sens; o.pitch = clamp(o.pitch + look.y * sens * 0.8, -0.2, 1.3);
      o.dist = clamp(o.dist + mv.y * 4 * dt, 1.4, 14);
      const zoom = (inp.held.sprint ? 1 : 0) - (inp.held.manual ? 1 : 0);
      this.fov = clamp((this.fov || 55) - zoom * 30 * dt, 20, 85);
      this._c.set(Math.sin(o.yaw) * Math.cos(o.pitch), Math.sin(o.pitch), Math.cos(o.yaw) * Math.cos(o.pitch)).multiplyScalar(o.dist).add(this._look);
      this.manual = true;
    } else this.shotCam(dt);
    if (this.manual && this.playing && Math.abs(look.x) + Math.abs(look.y) < 0.01 && !this._touchOrbit) { this._idle = (this._idle || 0) + dt; if (this._idle > 2.5) { this.manual = false; this._idle = 0; } } else this._idle = 0;
    // keep the lens out of the ground
    const gy = g.world.baseGround(this._c.x, this._c.z);
    if (this._c.y < gy + 0.25) this._c.y = gy + 0.25;
    cam.position.copy(this._c); cam.lookAt(this._look);
    const fov = this.manual || !this.playing ? (this.fov || 55) : this.shotFov;
    if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = fov; cam.updateProjectionMatrix(); }
    // progress bar
    $('#replay .bar i').style.width = `${clamp((this.t - this.a) / Math.max(0.01, this.b - this.a), 0, 1) * 100}%`;
  }
  // cinematic shots, all framed on Kip from the recording
  shotCam(dt) {
    const kp = this.g.kip.root.position, q = this.g.kip.root.quaternion;
    const fwd = this._v.set(0, 0, 1).applyQuaternion(q); fwd.y = 0; if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, 1); fwd.normalize();
    const side = new THREE.Vector3(fwd.z, 0, -fwd.x);
    const s = SHOTS[this.shot];
    let want = new THREE.Vector3();
    if (s === 'Side track') { want.copy(kp).addScaledVector(side, 3.6).addScaledVector(fwd, 0.6); want.y = kp.y + 1.1; this.shotFov = 50; }
    else if (s === 'Chase') { want.copy(kp).addScaledVector(fwd, -3.4); want.y = kp.y + 1.5; this.shotFov = 62; }
    else if (s === 'Low hero') { want.copy(kp).addScaledVector(fwd, 2.6).addScaledVector(side, -1.4); want.y = kp.y + 0.25; this.shotFov = 66; }
    else { // tripod: a fixed spot beside the line, panning to follow; moves on when Kip gets far away
      if (!this._tripod || this._tripod.distanceTo(kp) > 11 || this.shotT < dt * 1.5) this._tripod = kp.clone().addScaledVector(side, -5).addScaledVector(fwd, 5).setY(kp.y + 1.6);
      want.copy(this._tripod); this.shotFov = 44;
    }
    if (this.shotT < dt * 1.5) this._c.copy(want); else this._c.lerp(want, 1 - Math.exp(-6 * dt));
  }
  toggle() { this.playing = !this.playing; if (!this.playing) { const d = this._c.clone().sub(this._look); this.orbit = { yaw: Math.atan2(d.x, d.z), pitch: Math.asin(clamp(d.y / Math.max(0.01, d.length()), -1, 1)), dist: d.length() }; this.fov = this.g.camera.fov; } this.refreshUI(); }
  nextShot() { this.shot = (this.shot + 1) % SHOTS.length; this.shotT = 0; this.manual = false; this.refreshUI(); }
  toggleClean() { this.hideUI = !this.hideUI; document.body.classList.toggle('replay-clean', this.hideUI); }
  refreshUI() {
    $('#replay .what').textContent = `${this.label} · ${this.playing ? SHOTS[this.shot] : 'Photo mode'}`;
    $('#rpPlay').textContent = this.playing ? 'Pause' : 'Play';
    this.g.hud.refreshReplayHints?.();
  }

  bindUI() {
    const el = $('#replay'); if (!el) return;
    const on = (id, fn) => $(id).addEventListener('click', (e) => { e.stopPropagation(); fn(); });
    on('#rpPlay', () => this.toggle()); on('#rpCam', () => this.nextShot()); on('#rpHide', () => this.toggleClean()); on('#rpExit', () => this.stop());
    // touch: one finger orbits (pauses into photo mode), two fingers pinch-zoom; a tap on the picture brings the UI back
    let last = null, pinch = 0;
    const view = $('#replayView');
    view.addEventListener('touchstart', (e) => {
      if (!this.on) return; e.preventDefault();
      if (e.touches.length === 1) last = [e.touches[0].clientX, e.touches[0].clientY];
      if (e.touches.length === 2) pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      this._moved = false;
    }, { passive: false });
    view.addEventListener('touchmove', (e) => {
      if (!this.on) return; e.preventDefault();
      if (this.playing) this.toggle();
      this._touchOrbit = true; this._moved = true;
      if (e.touches.length === 1 && last) {
        const x = e.touches[0].clientX, y = e.touches[0].clientY;
        this.orbit.yaw -= (x - last[0]) * 0.008; this.orbit.pitch = clamp(this.orbit.pitch + (y - last[1]) * 0.006, -0.2, 1.3); last = [x, y];
      } else if (e.touches.length === 2) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        this.orbit.dist = clamp(this.orbit.dist * (pinch / Math.max(1, d)), 1.4, 14); pinch = d;
      }
    }, { passive: false });
    view.addEventListener('touchend', (e) => {
      if (!this.on) return;
      if (!e.touches.length) { this._touchOrbit = false; last = null; if (!this._moved && this.hideUI) this.toggleClean(); }
    });
  }
}
