// The plumb: a mason's bob on a line of his own light. Thrown, it goes to what he is looking at and stays in it; called, it
// comes back to his hand, round a little to one side, and strikes what it meets going and coming.
//
// Found on three sticks in the north-east of the Low Country (low/hod/hod.js), and his from then on, everywhere. RB on a pad, V
// on a keyboard, its own button on touch: one button for both, throw and call.
//
//   home   at his hip        toss   in the hand, going back        out    flying       in     lodged: in a thing, or a joint (marks)
//   down   lying where it fell or stuck in a wall                   back   coming: a tug, then round on a curve, quicker and quicker
//
// `game.plumbMarks`: things only this does anything to: { x, y, z, r, live, open, take(), ring() } (the Hod's joints).
// Its line is thin when it lies and bright when it is called.

import * as THREE from 'three';
import { clamp, clamp01, damp, lerp, smoothstep, angleDiff } from '../core/math.js';
import { REGION } from '../character/anatomy.js';

const V = THREE.Vector3, SPEED = 36, RANGE = 32, GRAV = 22, RELEASE = 0.15, TOSS = 0.44, TUG = 0.11, SEG = 26, CONE = 0.15;
const _a = new V(), _b = new V(), _d = new V(), _f = new V(), _p = new V(), _q = new THREE.Quaternion();

export class Plumb {
  constructor(game) {
    this.g = game; this.state = 'home'; this.t = 0; this.pos = new V(); this.vel = new V(); this.to = null; this.mark = null; this.hold = null; this.off = new V(); this.from = new V(); this.side = new V(); this.hit = new Set(); this.buf = 0; this.throws = this.caught = this.struck = 0;
    this.swing = new V(); this.swingV = new V(); this.was = new V(); this.dist = 0; this.hangAt = null; this.bright = 0; this.dir = new V(0, 0, 1); this._made = false;
  }
  get has() { return !!this.g.player.progress.flags.plumb; }
  /** The return is harder once the Hod has put its bed down (its flag). */
  get heavy() { return this.g.player.progress.flags.hodLaid ? 1.6 : 1; }
  give() { this.g.player.setFlag('plumb'); this.state = 'home'; this.hangAt = null; }
  /** Before it is his: where it hangs, or null. */
  hang(at) { if (!this.has) this.hangAt = at; }

  _make() {
    this._made = true; const L = (p, n) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n), g = this.group = new THREE.Group(); g.name = 'plumb'; g.visible = false; this.g.scene.add(g);
    const clay = new THREE.MeshStandardMaterial({ color: '#b5654a', roughness: 0.62 }), brass = new THREE.MeshStandardMaterial({ color: '#d9b06a', roughness: 0.35, metalness: 0.35 }), glass = this.glass = new THREE.MeshBasicMaterial({ color: '#9fe6da' });
    const bob = this.bob = new THREE.Group(); g.add(bob); const add = (geo, m) => { const q = new THREE.Mesh(geo, m); q.castShadow = true; bob.add(q); };
    add(L([[0.001, -0.175], [0.018, -0.13], [0.05, -0.055], [0.066, 0.0], [0.062, 0.03]], 14), brass); add(L([[0.062, 0.028], [0.066, 0.04], [0.066, 0.058], [0.062, 0.07]], 14), glass); add(L([[0.062, 0.068], [0.058, 0.09], [0.032, 0.118], [0.017, 0.13], [0.017, 0.155], [0.028, 0.165], [0.001, 0.17]], 14), clay);
    const geo = new THREE.BufferGeometry(), n = SEG + 1, I = []; this.lp = new Float32Array(n * 6); this.ln = new Float32Array(n * 6); const s = new Float32Array(n * 2), u = new Float32Array(n * 2); for (let i = 0; i < n; i++) { s[i * 2] = -1; s[i * 2 + 1] = 1; u[i * 2] = u[i * 2 + 1] = i / SEG; if (i < SEG) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    geo.setAttribute('position', new THREE.BufferAttribute(this.lp, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('along', new THREE.BufferAttribute(this.ln, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('s', new THREE.BufferAttribute(s, 1)); geo.setAttribute('u', new THREE.BufferAttribute(u, 1)); geo.setIndex(I);
    this.line = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uK: { value: 0 }, uT: { value: 0 }, uRun: { value: 0 } },
      vertexShader: `attribute vec3 along; attribute float s, u; varying float vS, vU; void main() { vS = s; vU = u; vec4 p = modelViewMatrix * vec4(position, 1.0); vec3 t = normalize((modelViewMatrix * vec4(along, 0.0)).xyz); vec3 o = normalize(cross(t, normalize(p.xyz))); p.xyz += o * s * (0.016 + 0.0016 * -p.z); gl_Position = projectionMatrix * p; }`,
      fragmentShader: `varying float vS, vU; uniform float uK, uT, uRun; void main() { float c = exp(-vS * vS * 5.0), w = 0.55 + 0.45 * sin(vU * 40.0 - uT * 26.0 * (uRun > 0.5 ? -1.0 : 1.0)); gl_FragColor = vec4(mix(vec3(1.0, 0.72, 0.34), vec3(1.0, 0.93, 0.76), c * uK) * c * (0.22 + uK * (0.5 + 0.6 * w)), 1.0); }`,
    })); this.line.name = 'plumb-line'; this.line.frustumCulled = false; this.line.visible = false; this.g.scene.add(this.line); if (this.g.warm) { this.g.warm.add(g); this.g.warm.add(this.line); }
  }

  // ---------------------------------------------------------------- asked
  press() { if (!this.has) return; if (this.state === 'out' || this.state === 'in' || this.state === 'down') this.recall(); else if (this.state === 'home') this.buf = 0.35; }
  _free(c) { const g = this.g; return (c.state === 'ground' || c.state === 'air') && c.toss < 0 && !(g.writing && g.writing.aiming) && !g.cine && !g.phase.isWave && !g.phase.active && !c.locked && c.hurtT <= 0; }
  _throw(c) {
    const g = this.g; this.buf = 0; this.state = 'toss'; this.t = 0; c.toss = 0; c.armed = false; c.crouching = false; c.posing = false; this._aim(c); this.lit = !!(this.to && this.to.take && this.to.open); g.character.surge(REGION.ARM_R, 1.2, 2.4); this.throws++;
  }
  /** What he means: the one Focus holds, or what lies nearest the middle of the view; else straight on. */
  _aim(c) {
    const g = this.g, cam = g.camera, f = cam.getWorldDirection(_f); this.to = null; const L = c.lockTarget; if (L && L.strike) this.to = L;
    else {
      let bs = CONE; const from = cam.position, see = (x, y, z, r, k) => { _d.set(x, y, z).sub(from); const d = _d.length(), dh = Math.hypot(x - c.pos.x, y - c.pos.y - 1, z - c.pos.z); if (dh > RANGE || dh < 0.4) return 9; const a = Math.max(0, _d.angleTo(f) - Math.min(0.3, r / d)); return a * k; };
      for (const m of g.plumbMarks || []) { if (!m.live) continue; const a = see(m.x, m.y, m.z, m.r, m.open ? (g.cam.watch ? 0.16 : 0.45) : 1.5); if (a < bs) { bs = a; this.to = m; } }
      for (const t of this._foes()) { const a = see(t.x, ((t.y0 ?? 0) + (t.top ?? 1)) / 2, t.z, (t.bodyR || 0) + 0.3, t.alive === undefined ? 1.6 : 1); if (a < bs) { bs = a; this.to = t; } }
    }
    this._point(c, _p); this.dir.copy(_p); return this.to;
  }
  _foes() { const g = this.g, out = []; for (const t of [g.stele, ...(g.cairns || []), ...(g.drafts ? g.drafts.targets : [])]) if (t && (t.alive !== undefined ? t.alive : !t.state || t.state === 'standing')) out.push(t); return out; }
  _mid(t, out) { return t.take ? out.set(t.x, t.y, t.z) : out.set(t.x, ((t.y0 ?? 0) + (t.top ?? 1)) / 2, t.z); }
  /** The way from his hand to what he means. */
  _point(c, out) {
    const g = this.g, h = this._hand(_a); if (this.to) return this._mid(this.to, out).sub(h).normalize();
    const cam = g.camera, f = cam.getWorldDirection(_f), W = g.world.collision; const d = g.cam.current + RANGE, k = W.firstBetween(cam.position.x, cam.position.y, cam.position.z, cam.position.x + f.x * d, cam.position.y + f.y * d, cam.position.z + f.z * d, 0.1, g.cam.current + 1.2);
    return out.copy(cam.position).addScaledVector(f, d * k).sub(h).normalize();
  }
  _hand(out) { return out.copy(this.g.animator.handWorld[1]); }

  recall() {
    if (this.state === 'back' || this.state === 'home' || this.state === 'toss') return; const g = this.g, c = g.controller, lodged = this.state !== 'out'; this.t = lodged ? 0 : TUG; this.state = 'back'; this.from.copy(this.pos); this.mark = null; this.hold = null; this.to = null; this.hit.clear(); this.bright = 1;
    this._hand(_a); _d.copy(_a).sub(this.pos); const d = this.dist = _d.length(); this.T = clamp(d / 34, 0.2, 0.62); this.side.set(-_d.z, 0, _d.x).normalize().multiplyScalar(-Math.min(2.4, d * 0.17)); if (c.state === 'ground' || c.state === 'air' || c.state === 'cling') c.call = Math.max(c.call, 0.01); this._voice(this.pos, 0.6, 1.3); g.input.rumble(0.05, 0.3, 90);
  }
  /** Shaken or let out of what it was in: it comes back by itself. */
  drop() { this.mark = null; this.hold = null; if (this.state === 'in') this.recall(); }
  home() { this.state = 'home'; this.mark = this.hold = this.to = null; this.buf = 0; const c = this.g.controller; c.toss = -1; c.call = 0; }

  // ---------------------------------------------------------------- each frame (after his body is posed)
  update(dt) {
    const g = this.g, c = g.controller, S = this.state; g.input.plumbOn = this.has; if (!this._made) { if (!this.has && !this.hangAt) return; this._make(); }
    this.buf = Math.max(0, this.buf - dt); this.bright = damp(this.bright, S === 'out' || S === 'back' || S === 'toss' ? 1 : 0.12, S === 'back' ? 20 : 5, dt);
    if (S !== 'home' && S !== 'toss' && this.pos.distanceTo(c.pos) > 75) { this.home(); return; }
    if (c.toss >= 0) { c.toss += dt; if (c.toss > TOSS || !(c.state === 'ground' || c.state === 'air')) c.toss = -1; }
    c.call = damp(c.call, S === 'back' && c.state !== 'attack' && c.state !== 'dodge' ? 1 : 0, S === 'back' ? 16 : 7, dt); c.caught = damp(c.caught, 0, 9, dt); this.t += dt;
    if (this.has && this.buf > 0 && this.state === 'home' && this._free(c)) this._throw(c);
    switch (this.state) {
      case 'toss': this._toss(dt, c); break; case 'out': this._out(dt, c); break; case 'in': this._in(dt, c); break;
      case 'down': if (this.vel.lengthSq() > 0) this._fall(dt); break; case 'back': this._back(dt, c); break;
    }
    this._draw(dt, c);
  }
  /** (`sure`: sent at a joint while it was lit, so it gets there in time.) */
  _toss(dt, c) {
    if (!(c.state === 'ground' || c.state === 'air')) { this.home(); return; } this._point(c, _p); this.dir.copy(_p); const y = Math.atan2(_p.x, _p.z); if (c.speed < 2 || Math.abs(angleDiff(c.yaw, y)) > 0.5) c.yaw += angleDiff(c.yaw, y) * Math.min(1, dt * 18); this._hand(this.pos);
    if (this.t < RELEASE) return; const g = this.g; this.state = 'out'; this.t = 0; this.gone = 0; this.sure = !!(this.to && this.to.take && (this.to.open || this.lit)); this.hit.clear(); this.vel.copy(this.dir).multiplyScalar(SPEED); this.pos.addScaledVector(this.dir, 0.2); g.sound.whoosh(c.pos, 1.2, true); this._voice(this.pos, 0.5, 1); g.input.rumble(0.25, 0.5, 80); g.cam.kick(this.dir.x * 0.03, 0, this.dir.z * 0.03, 1);
  }
  _out(dt, c) {
    const g = this.g, W = g.world.collision, L = this.to; if (L && (L.take ? L.live : L.alive !== false && L.alive !== 0)) { this._mid(L, _p).sub(this.pos); const d = _p.length(); if (d > 0.3 && _p.dot(this.vel) > 0) this.vel.lerp(_p.multiplyScalar(SPEED / d), Math.min(1, dt * 14)).setLength(SPEED); }
    let left = SPEED * dt; const step = 0.24; this.dir.copy(this.vel).normalize();
    while (left > 0) {
      const s = Math.min(step, left); left -= s; this.gone += s; this.pos.addScaledVector(this.dir, s); const p = this.pos;
      for (const m of g.plumbMarks || []) if (m.live && Math.hypot(p.x - m.x, p.y - m.y, p.z - m.z) < m.r) { if (m.open || (this.sure && m === this.to)) { this.state = 'in'; this.t = 0; this.mark = m; this.off.copy(p).sub(_a.set(m.x, m.y, m.z)).setLength(0.7); m.take(); this._ringAt(p, 1.3); this._clang(p, 1.2); } else { m.ring(); this._clang(p, 0.8); this._bounce(); } return; }
      for (const t of this._foes()) if (this._strike(t, p, 1.2)) { this.state = 'in'; this.t = 0; this.hold = t; this.off.copy(p).sub(_a.set(t.x, t.y0 ?? 0, t.z)); return; }
      if (this.gone > 0.6 && W.blocked(p.x, p.y, p.z, 0.06, true)) { p.addScaledVector(this.dir, -0.1); this.state = 'down'; this.vel.set(0, 0, 0); this.t = 0; this._clang(p, 0.7); this._ringAt(p, 0.6); g.input.rumble(0.1, 0.3, 60); return; }
      if (this.gone > RANGE) { this.state = 'down'; this.vel.multiplyScalar(0.35); return; }
    }
  }
  _bounce() { this.state = 'down'; this.t = 0; this.to = null; this.vel.set(-this.dir.x * 5, 4, -this.dir.z * 5); this.g.input.rumble(0.3, 0.5, 90); }
  _fall(dt) { const W = this.g.world.collision, v = this.vel, p = this.pos; v.y -= GRAV * dt; p.addScaledVector(v, dt); const y = W.groundHeight(p.x, p.z, p.y + 0.5) + 0.12; if (p.y <= y) { p.y = y; this.dir.set(v.x * 0.2, -1, v.z * 0.2).normalize(); v.set(0, 0, 0); this._clang(p, 0.35); } if (p.y < this.g.controller.pos.y - 60) this.recall(); }
  _in(dt, c) {
    const m = this.mark, t = this.hold; if (m) { this.pos.set(m.x, m.y, m.z).add(this.off); this.dir.copy(this.off).negate().normalize(); return; }
    if (t) { this.pos.set(t.x, t.y0 ?? 0, t.z).add(this.off); if (t.alive !== undefined && !t.alive || t.state && t.state !== 'standing') { this.hold = null; this.state = 'down'; this.vel.set(0, -0.5, 0); } } void c;
  }
  /** One strike a pass: the thing's own `strike`, as a hand would. */
  _strike(t, p, power, near = 0) {
    if (this.hit.has(t)) return false; const g = this.g, d = this.dir; let ok = false;
    if (near) { const y0 = t.y0 ?? p.y - 0.7, h = Math.hypot(t.x - p.x, t.z - p.z); if (h > near + (t.bodyR || 0) || p.y < y0 - 0.8 || p.y > (t.top ?? y0 + 1.6) + 0.8) return false; const l = Math.hypot(d.x, d.z) || 1; _b.set(t.x - d.x / l * 0.2, clamp(p.y, y0 + 0.4, (t.top ?? y0 + 1.4) - 0.2), t.z - d.z / l * 0.2); ok = t.strike(_b, d.x / l, d.z / l, power); }
    else { if (Math.hypot(t.x - p.x, t.z - p.z) > 1.6 + (t.bodyR || 0)) return false; const l = Math.hypot(d.x, d.z) || 1; ok = t.strike(p, d.x / l, d.z / l, power); _b.copy(p); }
    if (!ok) return false; this.hit.add(t); this.struck++; const kill = t.mode === 'inked'; g.burst.spawn(_b, d.x, d.z, kill ? 3 : 1.8, true); this._ringAt(_b, kill ? 1 : 0.7); g.sound.strike(_b, 1.8, true); g.hitStop = Math.max(g.hitStop, kill ? 0.11 : 0.055); if (kill) g.slowMo = 0.35; g.cam.shake = Math.max(g.cam.shake, 0.045); g.input.rumble(kill ? 0.8 : 0.4, 0.5, kill ? 200 : 100); return true;
  }
  _back(dt, c) {
    const g = this.g, h = this._hand(_a), k = this.t; if (k < TUG) { this.pos.copy(this.from); this.pos.x += Math.sin(k * 160) * 0.05; this.pos.y += Math.sin(k * 130) * 0.05 + k * 0.5; return; }
    // quicker and quicker, round to one side; aimed at the hand wherever it has got to
    const u = clamp01((k - TUG) / this.T), e = Math.pow(u, 1.75), was = _b.copy(this.pos); this.pos.lerpVectors(this.from, h, e).addScaledVector(this.side, Math.sin(Math.PI * e)); this.pos.y += Math.sin(Math.PI * e) * Math.min(1, this.dist * 0.05); this.dir.copy(this.pos).sub(was); const l = this.dir.length(); if (l > 1e-4) this.dir.multiplyScalar(1 / l);
    const q = _p, n = Math.max(1, Math.ceil(l / 0.4)), a = was.clone(); for (let i = 1; i <= n; i++) { q.lerpVectors(a, this.pos, i / n); const p = q.clone(); for (const t of this._foes()) this._strike(t, p, 1.0 * this.heavy, 0.75); }
    if (u >= 1) { this.state = 'home'; this.t = 0; this.caught++; c.caught = 1; c.call = Math.min(c.call, 0.9); g.input.rumble(0.55, 0.8, 95); g.character.surge(REGION.ARM_R, 1.7, 2.2); g.character.flash = Math.max(g.character.flash, 0.35); g.cam.kick(this.dir.x * 0.045, 0, this.dir.z * 0.045, 1.6); this._ringAt(h, 0.45); this._clang(h, 0.55, true); }
  }
  _ringAt(p, r) { _d.copy(this.dir).negate(); this.g.rings.spawn(p, _d, r); }
  _voice(p, k, r) { const S = this.g.sound; if (!S.ready) return; const o = S._out(p, 0.6 * k); if (!o) return; for (const [f, g] of [[392, 0.09], [588, 0.06], [1176, 0.02]]) S._tone(o, { freq: f, dur: 0.35, gain: g, attack: 0.02, glide: r }); }
  _clang(p, k, hand = false) { const S = this.g.sound; if (!S.ready) return; const o = S._out(p, 1.1 * k); if (!o) return; S._noise(o, { dur: 0.03, type: 'bandpass', freq: hand ? 900 : 2100, q: 1.4, gain: 0.3, attack: 0.001 }); for (const [f, g, d] of hand ? [[262, 0.22, 0.3], [784, 0.1, 0.5], [1176, 0.05, 0.7]] : [[784, 0.13, 0.8], [1662, 0.07, 0.5], [2637, 0.03, 0.3]]) S._tone(o, { freq: f, dur: d, gain: g, attack: 0.002 }); }

  // ---------------------------------------------------------------- drawn
  _draw(dt, c) {
    const g = this.g, S = this.state, b = this.bob, show = this.has ? g.character.group.visible && !g.phase.isWave || (S !== 'home' && S !== 'toss') : !!this.hangAt; this.group.visible = show; const anchor = _a; let sag = 0, line = show;
    if (!this.has) { if (!this.hangAt) { this.line.visible = false; return; } anchor.copy(this.hangAt); anchor.y += 1.12; const t = g.time; this.pos.copy(this.hangAt); this.pos.x += 0.05 * Math.sin(t * 1.3); this.pos.z += 0.035 * Math.sin(t * 1.02 + 1); this.dir.copy(this.pos).sub(anchor).normalize(); b.scale.setScalar(1.5); }
    else if (S === 'home') {
      // on its short cord at his right hip, swinging as he goes
      const hip = g.character.bones.pelvis; hip.getWorldPosition(_p); const s = Math.sin(c.yaw), k = Math.cos(c.yaw); anchor.set(_p.x - 0.185 * k + 0.03 * s, _p.y - 0.01, _p.z + 0.185 * s + 0.03 * k); if (this.was.distanceTo(anchor) > 1.5) this.was.copy(anchor);
      const W = this.swing, X = this.swingV, h = Math.min(dt, 1 / 40); _d.copy(anchor).sub(this.was); X.addScaledVector(_d, -14); X.addScaledVector(W, -52 * h); X.multiplyScalar(Math.exp(-3.2 * h)); W.addScaledVector(X, h); const l = Math.hypot(W.x, W.z); if (l > 0.13) { W.multiplyScalar(0.13 / l); X.multiplyScalar(0.8); } W.y = 0; this.was.copy(anchor);
      this.pos.copy(anchor).add(W); this.pos.y -= Math.sqrt(Math.max(0.01, 0.19 * 0.19 - W.x * W.x - W.z * W.z)); this.dir.copy(this.pos).sub(anchor).normalize(); b.scale.setScalar(0.62);
    } else { this._hand(anchor); b.scale.setScalar(1.25); sag = S === 'in' || S === 'down' ? Math.min(1.6, this.pos.distanceTo(anchor) * 0.09) : 0; if (S === 'toss') line = false; }
    b.position.copy(this.pos); _q.setFromUnitVectors(_d.set(0, -1, 0), this.dir); if (S === 'back' && this.t > TUG) { b.quaternion.setFromUnitVectors(_d, _p.copy(this.dir).negate()); b.rotateY(this.t * 20); } else b.quaternion.copy(_q);
    this.glass.color.set('#9fe6da').lerp(_c, this.bright); this.line.visible = line && this.pos.distanceTo(anchor) > 0.06; if (!this.line.visible) return;
    // the line itself, from the anchor to the eye of the bob, round the way it came
    const P = this.lp, T = this.ln, end = _p.copy(this.pos).addScaledVector(this.dir, -0.16 * b.scale.x), bow = S === 'back' && this.t > TUG ? Math.sin(Math.PI * Math.pow(clamp01((this.t - TUG) / this.T), 1.75)) * 0.5 : 0, wig = S === 'out' ? 0.18 * (1 - smoothstep(0, 0.4, this.t)) : 0; let px = 0, py = 0, pz = 0;
    for (let i = 0; i <= SEG; i++) { const u = i / SEG, q = Math.sin(Math.PI * u), x = lerp(anchor.x, end.x, u) + this.side.x * bow * q + wig * q * Math.sin(u * 22 + this.t * 30), y = lerp(anchor.y, end.y, u) - sag * q + wig * q * Math.cos(u * 19 + this.t * 26), z = lerp(anchor.z, end.z, u) + this.side.z * bow * q; const o = i * 6; P[o] = P[o + 3] = x; P[o + 1] = P[o + 4] = y; P[o + 2] = P[o + 5] = z; const dx = i ? x - px : end.x - anchor.x, dy = i ? y - py : end.y - anchor.y, dz = i ? z - pz : end.z - anchor.z; T[o] = T[o + 3] = dx; T[o + 1] = T[o + 4] = dy; T[o + 2] = T[o + 5] = dz; px = x; py = y; pz = z; }
    this.line.geometry.attributes.position.needsUpdate = this.line.geometry.attributes.along.needsUpdate = true; const U = this.line.material.uniforms; U.uK.value = this.has ? this.bright : 0.25; U.uT.value = g.time; U.uRun.value = S === 'back' ? 1 : 0;
  }
  probe() { return { state: this.state, mark: !!this.mark, at: this.pos.toArray().map((v) => +v.toFixed(1)), throws: this.throws, caught: this.caught, struck: this.struck }; }
}
const _c = new THREE.Color('#fff1cf');
