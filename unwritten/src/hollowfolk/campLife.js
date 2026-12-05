// The Clay Shelf, alive: what the household on the terrace makes happen around it, besides the people.
//
// Umu's chimes: seven tubes cut from cracked chambers, hung from the bowed lintel of a frame. Each is a
// damped pendulum. The valley wind comes in gusts and swings them, and when a gust is strong enough
// they knock and ring; Umu, tending them, sets one going and then another; he can touch them himself
// (a cascade, low to high), and walking through the frame brushes the tubes he passes.
// The kiln breathes: a glow at its mouth that rises and falls, and a thread of smoke from its crown.
// The hearth's crystals give a slow, warm light. Umu's drumming and Hann's digging have a sound.

import * as THREE from 'three';
import { CAMP } from './hollow.js';
import { glowSprite } from '../gameplay/lightLines.js';
import { beginRx, bark } from './reactions.js';

const V = THREE.Vector3;
const TUBES = [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6];
const SEMI = [0, 2, 5, 7, 9, 12, 14, 16];                  // an open scale, like their voices
const BASE = 523.25;
const ATTACH = (x) => 1.675 + 0.06 * (1 - Math.min(1, (x / 0.95) ** 2));

function smokeMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color('#b9ada0') } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0) + vec4(position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)), 0.0, 0.0)); }',
    fragmentShader: `uniform float uA; uniform vec3 uC; varying vec2 vUv;
      void main() { float r = length(vUv); float a = exp(-r * r * 3.2) * (1.0 - smoothstep(0.7, 1.0, r)) * uA; if (a < 0.004) discard;
        gl_FragColor = vec4(uC, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
}

export class CampLife {
  /** world: the First Stratum; hollow: ListeningHollow (its meshes appear as it is sculpted); village; sound: the game's Sound. */
  constructor(world, scene, hollow, village, sound) {
    this.world = world; this.scene = scene; this.hollow = hollow; this.village = village; this.sound = sound;
    const C = world.collision, K = CAMP;
    this.group = new THREE.Group(); this.group.name = 'camp-life';
    // ---- the chimes
    const fy = C.groundHeight(K.chimes.x, K.chimes.z, 50);
    this.frame = new THREE.Group(); this.frame.position.set(K.chimes.x, fy, K.chimes.z); this.frame.rotation.y = K.chimes.yaw;
    const cols = ['#efe6cf', '#9fc7bd', '#e8d9b8', '#8fa7a8', '#f0e2c4', '#a9cbbf', '#ddd0b4'];
    this.tubes = [];
    this.makeTube = (x, i, col) => {
      const len = 0.78 - i * 0.065, r = 0.026 - i * 0.0012;
      const pivot = new THREE.Group(); pivot.position.set(x, ATTACH(x), 0);
      const geo = new THREE.CylinderGeometry(r, r * 1.04, len, 10, 1, true); geo.translate(0, -len / 2 - 0.05, 0);
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, side: THREE.DoubleSide });
      const tube = new THREE.Mesh(geo, mat); tube.castShadow = true;
      const cordG = new THREE.CylinderGeometry(0.003, 0.003, 0.05, 4); cordG.translate(0, -0.025, 0);
      const cord = new THREE.Mesh(cordG, new THREE.MeshStandardMaterial({ color: '#3a2c20', roughness: 1 }));
      pivot.add(tube, cord); this.frame.add(pivot);
      const T = { x, i, len, pivot, ax: 0, az: 0, vx: 0, vz: 0, freq: BASE * Math.pow(2, SEMI[i] / 12), cd: 0, pos: new V() };
      this.tubes.push(T); return T;
    };
    TUBES.forEach((x, i) => this.makeTube(x, i, cols[i]));
    this.frame.visible = false;
    this.group.add(this.frame);
    this.chimeAt = new V(K.chimes.x, fy + 1.2, K.chimes.z);
    // ---- the kiln's mouth and its smoke; the hearth's light
    const ky = C.groundHeight(K.kiln.x, K.kiln.z, 50), dx = K.hearth.x - K.kiln.x, dz = K.hearth.z - K.kiln.z, l = Math.hypot(dx, dz);
    this.kilnGlow = glowSprite('#fff0c8', '#e8783a'); this.kilnGlow.scale.setScalar(0.9);
    this.kilnGlow.position.set(K.kiln.x + dx / l * 0.62, ky + 0.24, K.kiln.z + dz / l * 0.62);
    this.kilnTop = new V(K.kiln.x, ky + 0.98, K.kiln.z);
    this.puffs = Array.from({ length: 7 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), smokeMaterial()); m.frustumCulled = false; m.renderOrder = 30;
      this.group.add(m);
      return { m, t: i / 7 };
    });
    const hy = C.groundHeight(K.hearth.x, K.hearth.z, 50);
    this.hearthGlow = glowSprite('#fff3d6', '#f0a860'); this.hearthGlow.scale.setScalar(1.3); this.hearthGlow.position.set(K.hearth.x, hy + 0.18, K.hearth.z);
    this.group.add(this.kilnGlow, this.hearthGlow);
    scene.add(this.group);
    this.t = 0; this.gust = 0; this.gustT = 0; this.cascade = null; this.wasIn = false;
    this._l = new V(); this._p = new V();
  }

  register(interactions, game) {
    this.game = game;
    this.item = interactions.add({ id: 'umu-chimes', position: this.chimeAt, radius: 1.5, prompt: 'Touch the chimes', enabled: false,
      onInteract: () => {
        if (this.cascade) return;
        game.controller.startInteract(this.chimeAt, 0.7, () => this.touch());
      } });
  }

  /** Umu's eighth: Liri's cup, cut and hung at the end of the frame (stories.js). */
  addTube() {
    if (this.tubes.length >= 8) return null;
    const T = this.makeTube(0.8, 7, '#c98f6e');
    T.vx = 1.2; return T;
  }

  /** His hand along the tubes: low to high, each set swinging. */
  touch() {
    this.cascade = { k: 0, t: 0 };
    const U = this.village && this.village.person('umu');
    if (U && U.ready && !U.inside && U.pos.distanceTo(this.chimeAt) < 9) {
      setTimeout(() => {
        if (!U.ready || U.inside) return;
        if (!U.knows('stranger-rang-chimes')) { U.remember('stranger-rang-chimes'); U.rel.trust = Math.min(1, U.rel.trust + 0.05); }
        if (U.rel.met) beginRx(U, 'nod', 2.2, { emotion: 'affection', gesture: 'nod', lookAt: this._l.set(this.chimeAt.x, this.chimeAt.y, this.chimeAt.z) });
        if (U.rel.met) bark(U, 'chimes', true);
      }, 1400);
    }
  }

  /** A tube sounds: clay struck, a clear long note with the bright partials of a tube. */
  ring(c, gain = 1) {
    if (c.cd > 0) return; c.cd = 0.18;
    const S = this.sound; if (!S || !S.ready) return;
    c.pivot.getWorldPosition(c.pos); c.pos.y -= c.len * 0.5;
    const out = S._out(c.pos, 0.18 * gain); if (!out) return;
    S._noise(out, { dur: 0.02, freq: c.freq * 4, q: 2, gain: 0.15 });
    S._tone(out, { freq: c.freq, dur: 2.6, gain: 0.26 });
    S._tone(out, { freq: c.freq * 2.76, dur: 1.1, gain: 0.07 });
    S._tone(out, { freq: c.freq * 5.4, dur: 0.4, gain: 0.03 });
  }
  push(c, s) { c.vx += (Math.random() - 0.5) * s * 0.4; c.vz += s * (0.6 + Math.random() * 0.4) * (Math.random() < 0.5 ? -1 : 1); }

  tap(t) {
    const S = this.sound; if (!S || !S.ready) return;
    const p = t.p.pos, out = S._out(this._p.set(p.x, p.y + 0.4, p.z), t.kind === 'drum' ? 0.22 : 0.18); if (!out) return;
    if (t.kind === 'drum') {
      // a hand on a hollow chest: low, round, a little ring
      const f = t.k % 4 === 0 ? 118 : 142;
      S._noise(out, { dur: 0.06, type: 'lowpass', freq: 380, q: 0.8, gain: 0.35, brown: true });
      S._tone(out, { freq: f, dur: 0.28, gain: 0.2, glide: 0.82 });
    } else {
      // a digging stick into wet clay
      S._noise(out, { dur: 0.14, type: 'lowpass', freq: 260, q: 0.6, gain: 0.4, brown: true });
      S._noise(out, { t: 0.05, dur: 0.22, type: 'bandpass', freq: 900, q: 0.7, gain: 0.05 });
    }
  }

  update(dt, c) {
    this.t += dt;
    const H = this.hollow, K = CAMP;
    this.frame.visible = !!(H && H.ready);
    const d = Math.hypot(c.pos.x - K.chimes.x, c.pos.z - K.chimes.z), near = d < 45;
    if (this.item) this.item.enabled = this.frame.visible && !this.cascade;
    for (const t of this.village ? this.village.taps.splice(0) : []) if (near) this.tap(t);
    if (!near) { this.kilnGlow.visible = this.hearthGlow.visible = false; for (const p of this.puffs) p.m.visible = false; return; }
    // ---- the wind: long gusts up the valley
    this.gustT -= dt;
    if (this.gustT <= 0) { this.gustT = 4 + Math.random() * 9; this.gustTo = Math.random() < 0.45 ? 0.4 + Math.random() * 0.6 : 0.05 * Math.random(); }
    this.gust += ((this.gustTo || 0) - this.gust) * (1 - Math.exp(-1.2 * dt));
    // ---- the chimes swing
    const umu = this.village && this.village.chimeHand;
    const umuHere = umu && umu.pos.distanceTo(this.chimeAt) < 1.6;
    // where he is in the frame's own space (walking through brushes the tubes)
    const cy = Math.cos(K.chimes.yaw), sy = Math.sin(K.chimes.yaw), rx = c.pos.x - K.chimes.x, rz = c.pos.z - K.chimes.z;
    const lx = rx * cy - rz * sy, lz = rx * sy + rz * cy, inFrame = Math.abs(lx) < 0.8 && Math.abs(lz) < 0.3;
    for (const t of this.tubes) {
      t.cd -= dt;
      if (Math.random() < this.gust * dt * 1.6) this.push(t, this.gust * 1.4);
      if (umuHere && Math.random() < dt * 0.9) { this.push(t, 1.5); this.ring(t, 0.8); }
      if (inFrame && Math.abs(lx - t.x) < 0.14 && (c.speed > 0.3 || !this.wasIn)) { if (Math.abs(t.vz) < 1) this.push(t, 2.2); this.ring(t, 0.9); }
      // a damped pendulum, each tube its own length
      const w2 = 9.8 / (t.len * 0.6 + 0.05), damp = 0.9;
      t.vx += (-w2 * t.ax - damp * t.vx) * dt; t.vz += (-w2 * t.az - damp * t.vz) * dt;
      t.ax += t.vx * dt; t.az += t.vz * dt;
      t.ax = Math.max(-0.5, Math.min(0.5, t.ax)); t.az = Math.max(-0.6, Math.min(0.6, t.az));
      t.pivot.rotation.set(t.ax, 0, t.az);
    }
    // neighbours knock together when they swing apart hard enough
    for (let i = 0; i < this.tubes.length - 1; i++) {
      const a = this.tubes[i], b = this.tubes[i + 1];
      const gap = 0.2 - (a.az - b.az) * Math.min(a.len, b.len) * 0.9;      // side swing closes the gap
      if (gap < 0.05 && a.vz - b.vz > 0.3) {
        const m = (a.vz + b.vz) / 2; a.vz = m - (a.vz - m) * 0.4; b.vz = m - (b.vz - m) * 0.4;
        this.ring(a, 0.7); this.ring(b, 0.7);
      }
    }
    // a gust alone sets one ringing now and then, the way wind chimes do
    if (Math.random() < Math.max(0, this.gust - 0.25) * dt * 1.4) this.ring(this.tubes[Math.floor(Math.random() * this.tubes.length)], 0.5 + this.gust * 0.5);
    this.wasIn = inFrame;
    if (this.cascade) {
      const C = this.cascade; C.t += dt;
      while (C.k < this.tubes.length && C.t > C.k * 0.16) { const t = this.tubes[C.k++]; this.push(t, 2.4); t.cd = 0; this.ring(t, 1); }
      if (C.k >= this.tubes.length && C.t > 2.4) this.cascade = null;
    }
    // ---- the kiln breathes, the hearth glows
    const on = !!(H && H.kilnMesh);
    this.kilnGlow.visible = this.hearthGlow.visible = on;
    const f = 0.55 + 0.2 * Math.sin(this.t * 1.7) + 0.12 * Math.sin(this.t * 5.3 + 1) + 0.06 * Math.sin(this.t * 13.1);
    this.kilnGlow.material.uniforms.uA.value = on ? f : 0;
    this.hearthGlow.material.uniforms.uA.value = on ? 0.42 + 0.08 * Math.sin(this.t * 0.9) : 0;
    for (const p of this.puffs) {
      p.t = (p.t + dt * 0.11) % 1;
      const k = p.t, drift = 0.6 + this.gust * 1.6;
      p.m.visible = on;
      p.m.position.set(this.kilnTop.x + k * k * drift * 1.6 + Math.sin(k * 7 + p.m.id) * 0.08, this.kilnTop.y + k * 2.6, this.kilnTop.z - k * k * drift * 0.5);
      p.m.scale.setScalar(0.25 + k * 1.1);
      p.m.material.uniforms.uA.value = on ? 0.22 * Math.sin(Math.PI * Math.min(1, k * 1.2)) * (1 - k * 0.4) : 0;
    }
  }

  dispose() {
    this.scene.remove(this.group);
    this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  }
}
