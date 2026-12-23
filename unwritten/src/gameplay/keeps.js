// What stays with him. Each of the four places the Low Country's roads go to leaves something in him when he has
// done what there was to do there, and each changes something he could already do:
//
//   note     the Sleeping Rows      a stroke turned, or dodged just as it lands, rings out of him: every foe near is struck
//   weight   the Drowned Town       the heavy and the plunge break the ground much further out, and harder
//   breath   the Climbing Kiln      the third blow of a chain throws its heat on ahead of him
//   line     the Blank              four written lines at once, each lasting twice as long, and his light comes back quicker
//
// They show on his body (character/contourMaterials.js uKeeps). Carried home, each means something to one of the Ouren
// (hollowfolk/encounter.js carried), and he stands a little firmer for having been heard: HEARD more health each.
// Flags: keepNote.. (he has it), heardNote.. (it has been shown). A place finished in an old save gives it on loading.

import * as THREE from 'three';
import { angleDiff, clamp, damp } from '../core/math.js';

export const HEARD = 10;
export const KEEPS = [
  { id: 'note', from: 'lowRows', has: 'keepNote', heard: 'heardNote', who: 'oru', place: 'the Sleeping Rows', region: 0, title: 'The note, kept',
    text: 'One of the rows\u2019 notes has stayed in you. You can feel it when you stand still.', how: 'Turn a stroke, or dodge just as it lands, and the note rings out of you: everything near that means you harm is struck.' },
  { id: 'weight', from: 'lowTown', has: 'keepWeight', heard: 'heardWeight', who: 'hann', place: 'the Drowned Town', region: 4, title: 'The gate\u2019s weight',
    text: 'You stood under the gate as it came down. Something of how it falls has stayed in your legs.', how: 'Your heavy blow, and your plunge, break the ground much further out.' },
  { id: 'breath', from: 'lowKiln', has: 'keepBreath', heard: 'heardBreath', who: 'brann', place: 'the Climbing Kiln', region: 3, title: 'A breath of it',
    text: 'One breath of the kiln\u2019s heat did not go up the stack.', how: 'The third blow of a chain throws the heat on ahead of you.' },
  { id: 'line', from: 'lowBlank', has: 'keepLine', heard: 'heardLine', who: 'darra', place: 'the Blank', region: 2, title: 'A line more',
    text: 'You put a line where theirs had stopped, and it held. There is room in you for another.', how: 'You can keep four written lines at once. Each lasts twice as long, and your light comes back quicker.' },
];
const RING = 5.4, REACH = 5.6, CONE = 0.42, N = 34;          // metres; metres; radians; sparks

export class Keeps {
  /** game: main.js */
  constructor(game) {
    this.g = game; this.wait = 0; this.next = null; this._rip = 0; this.on = {}; this.show = [0, 0, 0, 0]; this.rings = 0; this.breaths = 0;
    this._p = new THREE.Vector3(); this._up = new THREE.Vector3(0, 1, 0); this._ringCd = 0; this._breathed = false;
    // the heat: a fan of it that runs out along the ground, and sparks in it. One mesh each, made the first time
    this.fanT = 9; this.fan = null; this.read(true);
  }
  get flags() { return this.g.player.progress.flags; }
  has(id) { return !!this.on[id]; }
  read(now = false) { const F = this.flags; KEEPS.forEach((K, i) => { this.on[K.id] = !!F[K.has]; if (now) this.show[i] = F[K.has] ? 1 : 0; }); this.firm(); }
  /** What being heard has added to him. */
  firm() { const H = this.g.player.health, n = KEEPS.filter((K) => this.flags[K.heard]).length, max = 100 + HEARD * n; if (H.max !== max) { const up = max - H.max; H.max = max; H.current = Math.min(max, H.current + Math.max(0, up)); } }
  /** All of them (or none), for the sandbox. */
  give(all) { for (const K of KEEPS) this.g.player.setFlag(K.has, !!all); this.read(); }

  // ------------------------------------------------------------------ what each does
  get lines() { return this.on.line ? 4 : 3; }
  get keepFor() { return this.on.line ? 2 : 1; }
  get lightBack() { return this.on.line ? 2 : 1; }
  get groundR() { return this.on.weight ? 1.7 : 1; }
  get groundK() { return this.on.weight ? 1.3 : 1; }

  _foes(fn) { const g = this.g; for (const t of [...(g.cairns || []), ...(g.drafts ? g.drafts.targets : [])]) if (t && t.alive === true) fn(t); }
  _blow(t, power) {
    const g = this.g, c = g.controller, p = this._p, dx = t.x - c.pos.x, dz = t.z - c.pos.z, d = Math.hypot(dx, dz) || 1;
    p.set(t.x - dx / d * 0.25, (t.y0 ?? c.pos.y) + 0.7, t.z - dz / d * 0.25);
    if (!t.strike(p, dx / d, dz / d, power)) return false;
    if (g.burst) g.burst.spawn(p, dx / d, dz / d, 1.2, true); return true;
  }
  /** A stroke turned, or dodged as it landed (whoever's it was). */
  ring(dodged) {
    if (!dodged && this.g.controller) this.g.controller.turned = (this.g.controller.turned || 0) + 1;   // (he feels it: animator.js)
    if (!this.on.note || this._ringCd > 0) return; this._ringCd = 0.7; this.rings++;
    const g = this.g, c = g.controller; let n = 0;
    this._foes((t) => { const d = Math.hypot(t.x - c.pos.x, t.z - c.pos.z); if (d < RING && Math.abs((t.y0 ?? c.pos.y) - c.pos.y) < 2.5 && this._blow(t, 1.5 - 0.6 * d / RING)) n++; });
    const at = this._p.set(c.pos.x, c.pos.y + 0.9, c.pos.z);
    if (g.rings) { g.rings.spawn(at, this._up, RING * 0.95); g.rings.spawn(at, this._up, RING * 0.6); at.y = c.pos.y + 0.06; g.rings.spawn(at, this._up, RING); }
    if (g.sound && g.sound.sherd) g.sound.sherd(c.pos, true);
    if (g.character) { g.character.surge(0, 2, 1.8); g.character.flash = Math.max(g.character.flash, 0.5); }
    if (n && g.cam) g.cam.shake = Math.max(g.cam.shake, 0.05);
  }
  /** The third blow of a chain, as it lands. */
  breath() {
    if (!this.on.breath) return; this.breaths++;
    const g = this.g, c = g.controller, S = g._struck; let n = 0;
    this._foes((t) => {
      const dx = t.x - c.pos.x, dz = t.z - c.pos.z, d = Math.hypot(dx, dz) - (t.bodyR || 0);
      if (d > REACH || Math.abs((t.y0 ?? c.pos.y) - c.pos.y) > 2 || (d > 1 && Math.abs(angleDiff(c.yaw, Math.atan2(dx, dz))) > CONE)) return;
      if (this._blow(t, S && S.has(t) ? 0.5 : 1.1)) n++;
    });
    this._fan(); if (g.sound && g.sound.whoosh) g.sound.whoosh(c.pos, 0.9, true);
    if (g.character) g.character.surge(3, 1.8, 2.4); if (g.input) g.input.rumble(0.5, 0.4, 130); if (n && g.hitStop !== undefined) g.hitStop = Math.max(g.hitStop, 0.06);
  }
  _fan() {
    if (!this.fan) {
      const G = new THREE.PlaneGeometry(1, 1, 10, 12), q = G.attributes.position; G.rotateX(-Math.PI / 2);
      for (let i = 0; i < q.count; i++) { const u = q.getX(i) * 2, v = 0.5 - q.getZ(i); q.setXYZ(i, u, 0, v); }      // u: -1..1 across, v: 0..1 out
      G.deleteAttribute('normal');
      this.fan = new THREE.Mesh(G, new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
        uniforms: { uT: { value: 0 }, uR: { value: REACH } },
        vertexShader: `varying vec2 v; uniform float uR; void main() { v = vec2(position.x, position.z); float r = v.y * uR, a = v.x * ${(CONE * 0.8).toFixed(3)}; vec3 p = vec3(sin(a) * r, 0.0, cos(a) * r + 0.3); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
        fragmentShader: `varying vec2 v; uniform float uT;
          float h(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
          float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
          void main() {
            float front = min(uT * 3.4, 1.15), behind = front - v.y;
            float body = smoothstep(0.0, 0.07, behind) * exp(-behind * 3.2) * (1.0 - smoothstep(0.3, 0.75, uT));
            float lick = n(vec2(v.x * 5.0 + uT * 2.0, v.y * 9.0 - uT * 16.0)) * 0.65 + n(vec2(v.x * 13.0, v.y * 24.0 - uT * 22.0)) * 0.35;
            float a = body * smoothstep(0.28, 0.72, lick) * (1.0 - smoothstep(0.55, 1.0, abs(v.x) + (lick - 0.5) * 0.5)) * smoothstep(0.02, 0.16, v.y);
            gl_FragColor = vec4(mix(vec3(1.0, 0.27, 0.05), vec3(1.0, 0.78, 0.42), smoothstep(0.35, 0.95, a)) * a * 1.5, 1.0); }`,
      }));
      this.fan.name = 'kept-breath'; this.fan.frustumCulled = false; this.fan.renderOrder = 4; this.g.scene.add(this.fan);
      const S = new THREE.BufferGeometry(); this.sp = new Float32Array(N * 3); this.sv = new Float32Array(N * 3); S.setAttribute('position', new THREE.BufferAttribute(this.sp, 3));
      this.sparks = new THREE.Points(S, new THREE.PointsMaterial({ color: '#ffb25a', size: 0.055, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.sparks.name = 'kept-sparks'; this.sparks.frustumCulled = false; this.sparks.renderOrder = 4; this.g.scene.add(this.sparks);
    }
    const c = this.g.controller; this.fanT = 0; this.fan.position.set(c.pos.x, c.pos.y + 0.07, c.pos.z); { const W = this.g.world.collision, gy = (d) => W.groundHeight(c.pos.x + Math.sin(c.yaw) * d, c.pos.z + Math.cos(c.yaw) * d, c.pos.y + 1.6); this.fan.rotation.set(-Math.atan2(clamp(Math.max(gy(2) * 2 - c.pos.y, gy(4)) - c.pos.y, -1.6, 2), 4), c.yaw, 0, 'YXZ'); } this.fan.visible = this.sparks.visible = true;
    for (let i = 0; i < N; i++) { const a = c.yaw + (Math.random() - 0.5) * CONE * 1.7, v = 5 + Math.random() * 11; this.sp.set([c.pos.x + Math.sin(a) * 0.6, c.pos.y + 0.15 + Math.random() * 0.5, c.pos.z + Math.cos(a) * 0.6], i * 3); this.sv.set([Math.sin(a) * v, 0.6 + Math.random() * 2.6, Math.cos(a) * v], i * 3); }
  }

  // ------------------------------------------------------------------ each frame
  update(dt) {
    const g = this.g, c = g.controller, F = this.flags; this._ringCd = Math.max(0, this._ringCd - dt);
    // a perfect dodge opens a riposte, whoever's stroke it was: that is what is looked for
    if (c.riposteT > this._rip + 0.3) this.ring(true); this._rip = c.riposteT || 0;
    if (c.state === 'attack' && c.attackIndex === 2) { if (c.attackHitOpen && !this._breathed) { this._breathed = true; this.breath(); } } else this._breathed = false;
    if (this.fanT < 0.8) {
      this.fanT += dt; this.fan.material.uniforms.uT.value = this.fanT; const P = this.sp, V = this.sv, k = Math.exp(-dt * 4.5);
      for (let i = 0; i < N; i++) { const j = i * 3; P[j] += V[j] * dt; P[j + 1] = Math.max(c.pos.y + 0.03, P[j + 1] + V[j + 1] * dt); P[j + 2] += V[j + 2] * dt; V[j] *= k; V[j + 2] *= k; V[j + 1] -= 5 * dt; }
      this.sparks.geometry.attributes.position.needsUpdate = true; this.sparks.material.opacity = 1 - this.fanT / 0.8;
      if (this.fanT >= 0.8) this.fan.visible = this.sparks.visible = false;
    }
    // a place finished: once what it has to say has been said, and nothing is after him, he finds he has something of it
    if ((this.wait -= dt) <= 0) {
      this.wait = 0.5; this.read(); const K = KEEPS.find((k) => F[k.from] && !F[k.has]);
      if (K !== this.next) { this.next = K || null; this.due = 7; }
      else if (K && (this.due -= 0.5) <= 0 && c.grounded && !(g.low && g.low.busy()) && !(g.menu && g.menu.isOpen) && !g.cine && g.hud && !g.hud.toastEl.classList.contains('on')) this._take(K);
    }
    const u = g.character && g.character.uniforms.uKeeps; if (!u) return;
    for (let i = 0; i < 4; i++) this.show[i] = damp(this.show[i], this.on[KEEPS[i].id] ? 1 : 0, 0.9, dt);
    u.value.set(this.show[0], this.show[1], this.show[2], this.show[3]);
  }
  _take(K) {
    const g = this.g; g.player.setFlag(K.has, true); this.read(); this.next = null;
    g.hud.toast(K.title, `<i>${K.text}</i><br><small>${K.how}</small>`, 10); g.journalNew = true;
    if (g.sound && g.sound.memory) g.sound.memory(g.controller.pos); if (g.post) g.post.pulse('memory', 0.9);
    g.character.surge(K.region, 2, 0.9); g.character.flash = Math.max(g.character.flash, 0.7); if (g.input) g.input.rumble(0.3, 0.6, 260);
  }

  // ------------------------------------------------------------------ taken home
  /** The one he carries that means something to this person, and has not been shown. */
  carried(id) { const F = this.flags; return KEEPS.find((K) => K.who === id && F[K.has] && !F[K.heard]) || null; }
  heard(K) {
    const g = this.g; if (this.flags[K.heard]) return; g.player.setFlag(K.heard, true); this.firm(); g.player.heal(g.player.health.max);
    g.hud.toast('Heard', '<i>It has been heard by someone, and you stand a little firmer for it.</i><br><small>You can take more before you come apart.</small>', 7); g.journalNew = true;
    if (g.character) { g.character.surge(K.region, 1.6, 1); g.character.flash = Math.max(g.character.flash, 0.4); }
  }
}
