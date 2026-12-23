// Going along the posts: he strikes one, comes apart into light (gameplay/waveform.js, the same change he makes by
// himself), and the note carries him down the road. A long swell of lines runs over the flags with him in the head of
// it, each post it goes by sounds, and at the far one it draws in and he is drawn again.
//
// He is really moved along the way (so the land builds round him as it does when he walks); the camera is flown here,
// after main.js has placed its own. The far end is built a little every frame while he is on the way (`_ahead`), so
// low.ready() at the end finds little to do.

import * as THREE from 'three';
import { lerp, clamp, clamp01, damp, smoothstep, easeInOutSine } from '../../core/math.js';
import { Land } from '../land.js';
import { route } from './path.js';

const LINES = 9, SPEED = 88;                                 // strands in the swell; metres a second in the middle of a long way
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();

export class Travel {
  constructor(posts) { this.posts = posts; this.low = posts.low; this.on = false; this.mesh = null; this.back = 0; this.cam = new THREE.Vector3(); this.look = new THREE.Vector3(); }

  /** From post a to post b (posts.js list entries). */
  start(a, b) {
    const g = this.low.game, c = g.controller; if (this.on || !g.phase || g.phase.active) return false; if (!g.phase.toggle(c)) return false;
    const R = this.R = route(a.id, b.id); this.a = a; this.b = b; this.s = 0; this.t = 0; this.stage = 'out'; this.on = true; this.passed = new Set([a.id, b.id]); this.T = clamp(1.35 + R.L / SPEED, 2.3, 5.2); this.fov = g.camera.fov; this.wide = 0;
    this.y = R.P.map(([x, z]) => this.low.land.T.at(x, z)); this._ribbon(R); this._x0 = c.pos.x; this._z0 = c.pos.z; g.input.enabled = false; c.armed = false; document.body.classList.add('low-going'); return true;
  }
  _pos(s, out) {
    const P = this.R.P, f = clamp(s / 1.5, 0, P.length - 1.001), i = Math.floor(f), u = f - i, j = Math.min(P.length - 1, i + 1); return out.set(lerp(P[i][0], P[j][0], u), lerp(this.y[i], this.y[j], u) + this._lift(s), lerp(P[i][1], P[j][1], u));
  }
  /** Over the hearth and the benches, under the roof. */
  _lift(s) { return this.R.hub < 0 ? 0 : 1.15 * (1 - smoothstep(3.5, 9, Math.abs(s - this.R.hub))); }

  /** The swell: strands along the whole way, seen only about its head. */
  _ribbon(R) {
    const n = R.P.length, pos = [], dir = [], aa = [], idx = []; for (let k = 0; k < LINES; k++) for (let i = 0; i < n; i++) {
      const [x, z, s] = R.P[i], p = R.P[Math.max(0, i - 1)], q = R.P[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, y = this.y[i] + this._lift(s); for (const e of [-1, 1]) { pos.push(x, y, z); dir.push((q[0] - p[0]) / l, (q[1] - p[1]) / l); aa.push(s, k, e); }
      if (i) { const o = (k * n + i) * 2; idx.push(o - 2, o - 1, o, o - 1, o + 1, o); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(dir, 2)); g.setAttribute('aA', new THREE.Float32BufferAttribute(aa, 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
    if (!this.mat) this.mat = new THREE.ShaderMaterial({ uniforms: { uS: { value: 0 }, uT: { value: 0 }, uA: { value: 0 }, uV: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `attribute vec2 aD; attribute vec3 aA; uniform float uS; uniform float uT; uniform float uV; varying float vA; varying float vE; varying float vK;
        void main() { float s = aA.x, k = aA.y, d = s - uS; float env = exp(-pow(max(0.0, d) / 5.0, 2.0)) * exp(-max(0.0, -d) / (6.0 + 30.0 * uV));
          float f = (k - 4.0) / 4.0, ph = s * 0.42 - uT * 7.0 + f * 1.3, amp = env * (0.35 + 0.75 * uV) * (1.0 - 0.55 * abs(f)); vec3 side = vec3(-aD.y, 0.0, aD.x), p = position;
          float spread = 0.25 + 1.5 * exp(-max(0.0, -d) / 30.0) * smoothstep(2.0, -14.0, d) * (0.4 + 0.6 * uV); p += side * (f * spread + 0.22 * amp * cos(ph * 0.5)); p.y += k < 0.5 ? 0.09 : 0.95 + sin(ph) * amp - 0.5 * f * f * smoothstep(0.0, -20.0, d);
          vec3 t = normalize(vec3(aD.x, cos(ph) * amp * 0.42, aD.y)), e = normalize(cameraPosition - p), w = normalize(cross(t, e)); float wd = (k < 0.5 ? 0.42 : 0.026 + 0.02 * env) + 0.0016 * length(cameraPosition - p); if (k < 0.5) { w = side; p -= side * f * spread; }
          p += w * aA.z * wd; vE = aA.z; vK = k; vA = (k < 0.5 ? 0.5 * exp(-max(0.0, -d) / 46.0) * smoothstep(5.0, -3.0, d) : pow(env, 0.7) * (k == 4.0 ? 1.4 : 0.75)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float uA; varying float vA; varying float vE; varying float vK;
        void main() { float a = uA * vA * exp(-vE * vE * 3.2); if (a < 0.004) discard; vec3 c = vK < 0.5 ? vec3(1.0, 0.68, 0.3) : mix(vec3(1.0, 0.78, 0.42), vec3(0.62, 0.92, 0.82), step(5.5, vK) * 0.7); gl_FragColor = vec4(c * a, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const m = this.mesh = new THREE.Mesh(g, this.mat); m.frustumCulled = false; m.renderOrder = 31; m.name = 'low-travel'; this.low.group.add(m);
  }
  /** The far end, a piece a frame. */
  _ahead(ms) {
    const L = this.low, b = this.b, t0 = performance.now(), more = () => performance.now() - t0 < ms; L._pt = 4;
    if (!this._list) { this._list = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { const d = Land.dist(i, j, b.x, b.z); if (d < 92) this._list.push([d, i, j]); } this._list.sort((p, q) => q[0] - p[0]); }
    if (!L.land.T.full) return;
    while (this._list.length && more()) { const [, i, j] = this._list.pop(); L.land._chunk(i, j); }
    if (!this._list.length) for (const s of L.sites) if (s.state < 2 && L._d(s, b.x, b.z) < 130) { if (!s._g) { s._g = s.build(s.near) || [][Symbol.iterator](); s.state = 1; } let done = false; while (!done && more()) done = s._g.next().done; if (done) L._built(s); break; }
  }

  update(dt, ctx) {
    if (!this.on) { if (this.back > 0) this._settle(dt); return; }
    const g = this.low.game, c = g.controller, ph = g.phase, U = this.mat.uniforms; this.t += dt; U.uT.value += dt; g.input.enabled = false; c.locked = true; c.invulnerable = true;
    if (this.stage === 'out') {
      // he goes up into light; the camera comes round behind the way he will go
      this._ahead(4); U.uA.value = smoothstep(0.5, 1.05, this.t); U.uS.value = 0; U.uV.value = 0; const k = easeInOutSine(clamp01(this.t / 1.1)); this._pos(0, _a); this._pos(6, _b); _c.subVectors(_b, _a).setY(0).normalize();
      if (this.t <= dt * 1.5) { this.cam.copy(g.camera.position); g.camera.getWorldDirection(_d); this.look.copy(g.camera.position).addScaledVector(_d, 6); this._c0 = this.cam.clone(); this._l0 = this.look.clone(); }
      _d.copy(_a).addScaledVector(_c, -7.5); _d.y = Math.max(_d.y, this._ground(_d.x, _d.z)) + 2.5; this.cam.lerpVectors(this._c0, _d, k); _d.copy(_a).addScaledVector(_c, 8); _d.y += 1.1; this.look.lerpVectors(this._l0, _d, k); this._place(g, 0);
      const e = easeInOutSine(clamp01((this.t - 0.5) / 0.6)); c.pos.x = lerp(this._x0, this.R.P[0][0] + _c.x * 1.2, e); c.pos.z = lerp(this._z0, this.R.P[0][1] + _c.z * 1.2, e);
      if (ph.isWave) { this.stage = 'go'; this.t = 0; if (g.sound && g.sound.ready) this._rush(); if (g.input.rumble) g.input.rumble(0.2, 0.5, 180); }
      else if (this.t > 2.5) { this._end(g, c); }                 // (the change was broken off)
      return;
    }
    // along the road: slow, then very fast, then slow
    const k = clamp01(this.t / this.T), L = this.R.L, e = k * k * k * (k * (6 * k - 15) + 10), s0 = this.s; this.s = Math.max(1.2, e * (L - 1.2)); const v = dt > 0 ? (this.s - s0) / dt : 0, vk = clamp01(v / 110); this._ahead(3);
    this._pos(this.s, _a); this._pos(Math.min(L, this.s + 3), _b); c.pos.set(_a.x, _a.y, _a.z); c.vel.set(0, 0, 0); if (Math.hypot(_b.x - _a.x, _b.z - _a.z) > 0.3) c.yaw = Math.atan2(_b.x - _a.x, _b.z - _a.z); c.bodyVy = 0; c.airTime = 0; if (g.safe) g.safe.copy(c.pos);
    U.uS.value = this.s; U.uV.value = damp(U.uV.value, vk, 6, dt); U.uA.value = 1 - 0.6 * smoothstep(0.93, 1, k);
    for (const p of this.posts.list) if (!this.passed.has(p.id) && Math.hypot(p.x - _a.x, p.z - _a.z) < 14) { this.passed.add(p.id); if (p.awake) { p.kick = 1; this.posts.sound(p, 0.8); } }
    // the camera: low behind him, looking down the road
    const D = lerp(7, 10.5, vk), H = lerp(2.5, 2.1, vk); this._pos(Math.max(0, this.s - D), _c); if (this.s < D) { this._pos(6, _d); this._pos(0, _b); _d.sub(_b).setY(0).normalize(); _c.addScaledVector(_d, -(D - this.s)); } _c.y = Math.max(_c.y, this._ground(_c.x, _c.z)) + H;
    this.cam.x = damp(this.cam.x, _c.x, 16, dt); this.cam.z = damp(this.cam.z, _c.z, 16, dt); this.cam.y = damp(this.cam.y, _c.y, 9, dt); this._pos(Math.min(L, this.s + lerp(7, 20, vk)), _d); _d.y += 1.2; this.look.x = damp(this.look.x, _d.x, 9, dt); this.look.y = damp(this.look.y, _d.y, 7, dt); this.look.z = damp(this.look.z, _d.z, 9, dt); this._place(g, vk);
    if (k >= 1) this._arrive(g, c);
  }
  _ground(x, z) { return this.low.land.T.at(x, z); }
  _place(g, vk) { this.wide = lerp(this.wide, 17 * vk, 0.2); const cam = g.camera; cam.position.copy(this.cam); cam.lookAt(this.look); cam.fov = this.fov + this.wide; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
  _arrive(g, c) {
    // set down beside the post, on the road's side of it, facing the way he was going
    const b = this.b, q = this.R.P[Math.max(0, this.R.P.length - 4)], dx = q[0] - b.x, dz = q[1] - b.z, l = Math.hypot(dx, dz) || 1, x = b.x + dx / l * 2.3, z = b.z + dz / l * 2.3;
    const face = Math.atan2(b.x - x, b.z - z) + 0.9; g.teleportTo(x, z, face);
    // main.js puts him back in his body when it moves him; he is still light, and gathers here
    const ph = g.phase; ph.state = 'gather'; ph.t = 0; ph.presence = 1; g.character.group.visible = false; for (const e of g.character.eyes) e.visible = false; c.setWave(true); c.locked = true; if (ph.onPhase) ph.onPhase('in');
    b.kick = 1; this.posts.sound(b, 1.3); if (g.rings) g.rings.spawn(_a.set(x, this.low.land.groundAt(x, z) + 0.05, z), _b.set(0, 1, 0), 3.2); if (g.input.rumble) g.input.rumble(0.35, 0.3, 160); this.back = 1; this._end(g, c);
  }
  _end(g) { this.on = false; this._list = null; g.input.enabled = !(g.menu && g.menu.isOpen); document.body.classList.remove('low-going'); if (this.mesh) { this.low.group.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; } this.posts.arrived(); }
  /** The camera let go of: from where the flight left it to where main.js has it. */
  _settle(dt) {
    const g = this.low.game, cam = g.camera; this.back = Math.max(0, this.back - dt / 0.9); const k = easeInOutSine(this.back); if (this.back <= 0) { cam.fov = this.fov; cam.updateProjectionMatrix(); return; }
    cam.getWorldDirection(_d); _b.copy(cam.position).addScaledVector(_d, 6); cam.position.lerp(this.cam, k); _b.lerp(this.look, k); cam.lookAt(_b); cam.fov += this.wide * k; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  }
  _rush() {
    const S = this.low.game.sound, o = S._out(this.low.game.controller.pos, 1); if (!o) return; const T = this.T; S._noise(o, { dur: T, type: 'bandpass', freq: 320, q: 0.7, gain: 0.16, attack: T * 0.45, sweep: 900 });
    const f0 = this.a.freq, f1 = this.b.freq; for (const [r, g] of [[1, 0.09], [2, 0.05], [3, 0.025]]) { S._tone(o, { freq: f0 * r, dur: T * 0.8, gain: g, attack: T * 0.25 }); S._tone(o, { t: T * 0.45, freq: f1 * r, dur: T * 0.8, gain: g, attack: T * 0.3 }); }
  }
}
