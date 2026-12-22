// CINE: timed, voiced cutscenes built on the dialogue box.
// A scene is { lines, onDone, camera(dt, i, t, line), skipLabel }. Each line is [who, text, meta]:
//   meta.v     voice id (voice/<id>.mp3, listed in VOICE.md); without a file the line babbles as usual
//   meta.t     the least time the line stays up (for beats with action and no words)
//   meta.pose  a Kip pose to hold (sleep, startle, shrug, read, point, cheer); null = whatever he's doing
//   meta.near  keep the camera in close (something's in the way further back)
//   meta.on    called once when the line starts (spawn things, play a sound, cut to a new shot)
// Lines with empty text show no caption: they're for action beats. Lines move on by themselves once the
// voice (or the reading time) runs out; A moves on sooner; Start or the Skip button skips the scene.
// The picture is letterboxed, the HUD is hidden and Kip can't move until the scene ends.
import THREE from './three.js';
import { rich } from './glyphs.js';

const ACTS = {
  1: ['Nobody\'s Kid', 'Odd jobs for a city that never noticed you.'],
  2: ['Lights Out', 'Something out in the south lots is drinking the power.'],
  3: ['The Gilding', 'Everything shines when it\'s his.'],
};
const ease = (t) => t * t * (3 - 2 * t);
const _a = new THREE.Vector3(), _b = new THREE.Vector3();

// the music under each scene (js/audio.js film). Scenes that start a tune of their own aren't listed; scene.mood wins
const MOOD = {
  a1_meet: 'warm', a1_yard: 'menace', a1_spring: 'wonder', a1_heavy: 'wonder', a1_sticky: 'wonder', a1_lot: 'warm', a2_crystal: 'wonder', a2_grim: 'menace', a2_lights: 'triumph',
  gone: 'menace', walk: 'warm', mall_meet: 'sly', mall_all: 'triumph', crown_line: 'triumph', crown_win: 'triumph', rv_cal: null,
};
const PRE = { mall: 'warm', rep: 'triumph', rv: 'sly', win: 'triumph', see: 'wonder' };
const moodOf = (sc) => sc.mood !== undefined ? sc.mood : sc.id in MOOD ? MOOD[sc.id] : PRE[(sc.id || '').split('_')[0]] || null;

export class Cine {
  constructor(game) { this.g = game; this.scene = null; this.i = -1; }
  get on() { return !!this.scene; }

  play(scene) {
    const g = this.g;
    if (g.dlg) g.endDialog();
    this.scene = scene; this.i = -1; this.skipped = false;
    // a scene with an id names its own lines: a3_<scene>_<n> (or <id>_<n> if the id has its act in it; VOICE.md lists them)
    if (scene.id) { const pre = scene.id.includes('_') ? scene.id : 'a3_' + scene.id; scene.lines.forEach((l, i) => { if (l[0] !== '~' && l[0] !== 'Moxie' && /[a-z]/i.test(l[1])) (l[2] ||= {}).v ??= `${pre}_${i + 1}`; }); }
    if (g.entities?.boltMesh) g.entities.boltMesh.visible = false; // no coins floating across a shot
    g.voice.preload(scene.lines.map((l) => l[2]?.v));
    this.wipe(); this._fz = null; g.audio.film?.(moodOf(scene));
    document.body.classList.add('cine', 'cine-sub');
    g.dialog(scene.lines, () => this.done(), scene.lastLabel, { skip: true, cine: true, timed: true, scene, skipLabel: scene.skipLabel || 'Skip' });
  }

  // how long the line on screen stays up: its voice, else reading time; never under meta.t
  lineTime(line, voiceDur) {
    const [, text, meta] = line;
    const words = (text || '').replace(/\(.*?\)|\*/g, '').trim().split(/\s+/).filter(Boolean).length;
    const read = voiceDur ? voiceDur + 0.35 : text ? 1.1 + words * 0.3 : 0.8;
    return Math.max(meta?.t || 0, read);
  }

  skip() {
    const g = this.g; if (!g.dlg?.skip) return false;
    this.skipped = true; g.voice.stop(); g.endDialog(); return true;
  }

  done() {
    const g = this.g, sc = this.scene; this.scene = null; this.i = -1; g.post.dof = 0; if (!sc?.keepCine) { this.wipe(); g.audio.film?.(null); }
    g.voice.stop(); g.player.cineClip = null; this.focus = null; if (g.entities?.boltMesh) g.entities.boltMesh.visible = true;
    if (this._ti?.classList.contains('who')) { clearTimeout(this._tiT); this._ti.classList.remove('on'); document.body.classList.remove('act-on'); this.titleTill = 0; } // a name card goes with its scene
    if (!sc?.keepCine) document.body.classList.remove('cine');
    document.body.classList.remove('cine-sub');
    sc?.onDone?.();
  }

  // after the camera rig, each step
  update(dt) {
    const g = this.g, d = g.dlg, sc = this.scene;
    if (!sc) { const R = g.camRig; if (R.talk && R._talkP) this.lens(dt, R._talkL, R._cut); else if (g.post.dof > 0) g.post.dof = Math.max(0, g.post.dof - dt * 4); return; }
    if (!d || d.scene !== sc) return;
    const line = d.lines[d.i], meta = line[2] || {};
    const cut = d.i !== this.i; if (cut) { this.i = d.i; this.t = 0; meta.on?.(this); }
    this.t += dt; d.t = (d.t || 0) + dt;
    g.player.cineClip = meta.pose !== undefined ? meta.pose : (sc.pose ? sc.pose(d.i) : null);
    if (sc.camera) {
      this._shot = false; this._near = meta.near; sc.camera(dt, d.i, this.t, line, this);
      // the sun and its shadows follow the shot, not Kip
      this.apart(); const C = g.camera; if (this._shot) { this.lens(dt, this.focus, cut); this.drift(); } else g.post.dof = 0; _a.set(0, 0, -12).applyQuaternion(C.quaternion).add(C.position);
      g.followSun(_a);
    }
    if (d.t >= d.dur) g.advanceDialog();
  }

  // a sweep of paint across the join between play and a scene (never on top of a fade, or the quick looks in js/scenes.js cut)
  wipe() {
    if (this.scene?.plain || document.body.classList.contains('fading')) return;
    const e = this._wi || (this._wi = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'cineWipe' }))); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');
  }
  // focus: on whatever the shot is about, pulling into it on a cut. Close shots go soft behind; wide ones stay sharp
  lens(dt, at, cut) {
    const po = this.g.post, d = Math.max(0.6, this.g.camera.position.distanceTo(at)), want = Math.min(1, Math.max(0, (13 - d) / 7));
    if (cut || this._fz === null || this._fz === undefined) this._fz = d * 1.45; this._fz += (d - this._fz) * (1 - Math.exp(-7 * dt)); po.foc = this._fz; po.dof = want;
  }
  // nobody's hands are perfectly still: a held shot breathes a little (off with Camera shake in Settings)
  drift() {
    const k = Math.min(1, this.g.settings.shake ?? 1) * 0.0034, t = this.g.entities.time, C = this.g.camera; if (!k) return;
    C.rotateX((Math.sin(t * 0.83) + Math.sin(t * 1.9 + 1.3) * 0.4) * k); C.rotateY((Math.sin(t * 0.61 + 2) + Math.sin(t * 1.57) * 0.4) * k); C.rotateZ(Math.sin(t * 0.47 + 4) * k * 0.7);
  }
  get base() { return this.g.camRig.portrait ? 78 : 62; }
  fov(f) { const C = this.g.camera; if (Math.abs(C.fov - f) > 0.02) { C.fov = f; C.updateProjectionMatrix(); } }

  // Moxie never overlaps Kip in a shot: if she's drifted in close she's nudged out to his side
  apart() {
    const P = this.g.player, M = this.g.moxie, m = M.group.position; if (M.away || M.state === 'ridden' || !M.group.visible || P.mode !== 'foot') return; const dx = m.x - P.pos.x, dz = m.z - P.pos.z, d = Math.hypot(dx, dz);
    if (d > 1.12 || Math.abs(m.y - P.pos.y) > 1.1 || M.form !== 'ball') return; const k = d > 0.05 ? 1.12 / d : 0, ox = k ? dx * k : Math.cos(P.yaw) * 1.12, oz = k ? dz * k : -Math.sin(P.yaw) * 1.12; m.x = P.pos.x + ox; m.z = P.pos.z + oz; if (M.state === 'follow') { M.pos.x = m.x; M.pos.z = m.z; }
  }
  // is a passer-by at (x, z) in the way of the shot? (js/townsfolk.js leaves them out while they are)
  blocks(x, z) {
    if (this.on && this.scene?.marks?.some((m) => Math.hypot(x - m.x, z - m.z) < 2.6)) return true; // nobody loiters on the actors' marks
    if (!this.on || !this.focus) return false; const C = this.g.camera.position, fx = this.focus.x - C.x, fz = this.focus.z - C.z, L = Math.min(9, Math.hypot(fx, fz)) || 1, l = Math.hypot(fx, fz) || 1, px = x - C.x, pz = z - C.z, u = (px * fx + pz * fz) / l;
    if (Math.hypot(px, pz) < 2.6) return true; return u > 0 && u < L + 1.2 && Math.abs(px * fz - pz * fx) / l < 1.1;
  }
  flash(hex = 0xffffff, k = 0.8) { const e = this._fl || (this._fl = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'cineFlash' }))); e.style.setProperty('--c', '#' + new THREE.Color(hex).lerp(new THREE.Color(0xffffff), 0.55).getHexString()); e.style.setProperty('--k', k); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  // a name slammed on screen: a boss, or (form) what Moxie has just learned to be, with its button
  title(name, sub, kind = '') { const e = this._ti || (this._ti = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'slamCard' }))); e.className = kind; e.innerHTML = `${kind === 'form' ? '<small>NEW FORM</small>' : ''}<b>${name}</b><p>${rich(sub)}</p>`; void e.offsetWidth; e.classList.add('on'); document.body.classList.add('act-on'); this.g.hud.holdToasts?.(kind === 'form' ? 4.6 : 2.6); this.titleTill = (this.g.entities?.time ?? 0) + (kind === 'form' ? 5.6 : 3.4); clearTimeout(this._tiT); this._tiT = setTimeout(() => { e.classList.remove('on'); document.body.classList.remove('act-on'); }, kind === 'form' ? 5400 : 3200); }

  // an act's title card: ACT 2 · LIGHTS OUT, with a line under it
  act(n) {
    const a = ACTS[n]; const el = document.getElementById('actCard'); if (!a || !el) return;
    el.innerHTML = `<small>ACT ${['', 'ONE', 'TWO', 'THREE'][n]}</small><b>${a[0]}</b><p>${a[1]}</p>`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); document.body.classList.add('act-on');
    clearTimeout(this._actT); this._actT = setTimeout(() => { el.classList.remove('on'); document.body.classList.remove('act-on'); }, 5200);
    this.g.audio.tone?.(196, 196, 1.2, 'triangle', 0.06); this.g.audio.tone?.(294, 294, 1.4, 'triangle', 0.04);
  }

  // camera helpers for scenes
  // move from one framing to another over `dur` seconds: [fromPos, fromLook, toPos, toLook]
  glide(shot, t, dur) {
    this._shot = true; this.fov(shot[4] || this.base);
    const [p0, l0, p1, l1] = shot, k = ease(Math.min(1, t / dur)), C = this.g.camera;
    C.position.copy(p0).lerp(p1, k); _b.copy(l0).lerp(l1, k); C.lookAt(_b); (this.focus ||= new THREE.Vector3()).copy(_b);
  }
  // a framing on a talker: the camera sits `dist` out along `dir` from `at`, raised by `h`, looking at `at`
  // (with a slow push-in so a held shot doesn't feel frozen)
  // Shot on a longer lens from further back: the same size in the frame, a kinder face, less background. Where there's
  // no room behind the camera it comes in and goes wider to match.
  // (pulled in short of any wall between the camera and the subject, so a scene can start anywhere)
  frame(at, dir, dist, h, t, push = 0.06) {
    const C = this.g.camera, k = 1 - Math.min(1, t * push);
    _a.copy(dir).multiplyScalar(dist * (0.92 + 0.08 * k)); _a.y += h;
    const near = _a.length(); _a.divideScalar(near || 1); const T = Math.tan(this.base * Math.PI / 360), len = this._near ? near : this.room(at, _a, near, near * T / Math.tan(this.base * 0.7 * Math.PI / 360));
    const hit = this.g.world.raycast?.(at, _a, len + 0.3) ?? len + 0.3, got = Math.max(0.45, Math.min(len, hit - 0.3)); this._shot = true;
    this.fov(Math.min(this.base + 8, 2 * Math.atan(T * near / got) * 180 / Math.PI)); C.position.copy(at).addScaledVector(_a, got);
    C.lookAt(at); (this.focus ||= new THREE.Vector3()).copy(at);
  }

  // how far back the camera can go (from `near`, up to `far`) before somebody in the scene would be standing in front of it
  room(at, dir, near, far) {
    const g = this.g, P = g.player.pos, M = g.moxie.group; let len = far;
    const inWay = (x, y, z, r) => { const dx = x - at.x, dy = y - at.y, dz = z - at.z, u = dx * dir.x + dy * dir.y + dz * dir.z; if (u < 0.8 || u > far + 0.6) return; if (Math.hypot(dx - dir.x * u, dz - dir.z * u) < r + 0.12 * u) len = Math.min(len, Math.max(near, u - 0.75)); };
    inWay(P.x, P.y + 1, P.z, 0.45); if (M.visible) inWay(M.position.x, M.position.y, M.position.z, 0.45);
    for (const n of g.entities.npcs) if (n.g?.visible && Math.abs(n.g.position.x - at.x) + Math.abs(n.g.position.z - at.z) < 14) inWay(n.g.position.x, n.g.position.y + 1, n.g.position.z, 0.5);
    return len;
  }
}
