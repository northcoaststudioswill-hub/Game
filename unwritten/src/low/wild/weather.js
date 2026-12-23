// The dust: a front of it crosses the Low Country every several minutes, out of the west.
//
// It is seen first: a low brown wall standing along the whole of one side of the land, coming on without hurrying,
// and heard before it is here. Then the light goes, and there is only the road a few strides either way, and grains
// going past; forty seconds of that. It covers every print on the ground. Then the wall goes on, away east, and the
// air it leaves is washed: the furthest things stand clear, and there is no wind at all for a while.
// It never harms him. If something is awake that means him harm in one of the places, it blows itself out.
//
// How: the front is one line moving down the wind; `dust` (0..1) is how deep in it he stands. The wall is a few great
// ragged sheets, one draw, its two sides; inside it, a dome of dust about the camera (for what the scene's fog does
// not touch: the sky and the far mesas), the scene's own fog thickened for the length of each render and put back
// after, and grains (thin cards moved in the shader). Nothing is drawn of it when it is not there.

import * as THREE from 'three';
import { smoothstep } from '../../core/math.js';
import { WIND } from './plan.js';

const SPEED = 8.5, DEEP = 350, FROM = 340, TAN = [1.02, 0.8, 0.55];
const NOISE = 'uniform sampler2D uNoise; uniform float uTime; uniform vec3 uCol;';

const _hc = new THREE.Vector3();

export class Weather {
  constructor(wild) { this.wild = wild; this.low = wild.low; this.dust = 0; this.front = 0; this.hush = 0; this.on = false; this.lead = 0; this.next = 200 + Math.random() * 60; this.kill = 0; this.count = 0; this.col = new THREE.Color(); this._fc = new THREE.Color(); this.amt = { value: 0 }; this.wa = { value: 0 }; }
  *build(group) {
    const W = this.low.world, com = this.com = { uTime: W.shared.uTime, uNoise: W.shared.uNoise, uCol: { value: this.col } }, out = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';
    // the wall: five sheets across the wind, standing one behind another; aW: offset along the wind, height, which, side
    const P = [], A = [], U = [], I = [], NX = 40, NY = 5, add = (off, H, w, seed) => { const o = P.length / 3; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const u = i / NX, v = j / NY, x = (u - 0.5) * 2; P.push(x * w, v * H - 14, off - 60 * x * x + 10 * Math.sin(u * 23 + seed) - v * v * 34); U.push(u, v); A.push(seed, off < 0 ? 1 : 0); } for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = o + j * (NX + 1) + i, b = a + NX + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } };
    add(-DEEP, 96, 420, 7.1); add(-DEEP + 34, 118, 430, 3.7); add(-46, 128, 430, 5.3); add(-20, 100, 420, 2.2); add(0, 66, 410, 0.4);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aW', new THREE.Float32BufferAttribute(A, 2)); g.setIndex(I);
    this.wall = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...com, uA: this.wa, uCut: { value: 0.004 } },
      vertexShader: 'attribute vec2 aW; varying vec2 vU; varying float vK; varying float vD; void main() { vU = uv; vK = aW.x; vec4 w = modelMatrix * vec4(position, 1.0); vD = distance(w.xyz, cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `${NOISE} uniform float uA; uniform float uCut; varying vec2 vU; varying float vK; varying float vD;
        void main() { vec2 q = vec2(vU.x * 7.0 + vK, vU.y * 0.9 - uTime * 0.011); float a = texture2D(uNoise, q * 0.22 + vec2(uTime * 0.0013, 0.0)).r, b = texture2D(uNoise, q * vec2(0.9, 0.9) - vec2(0.0, uTime * 0.022)).g, c = texture2D(uNoise, q * 3.1 - vec2(uTime * 0.01, uTime * 0.05)).b;
          float n = a * 0.55 + b * 0.3 + c * 0.15, top = 0.72 + 0.95 * (a - 0.45) + 0.3 * (b - 0.45);
          float k = smoothstep(top + 0.24, top - 0.16, vU.y + (c - 0.5) * 0.12) * smoothstep(0.0, 0.1, vU.x) * smoothstep(1.0, 0.9, vU.x);
          k *= uA * smoothstep(8.0, 46.0, vD) * mix(1.0, 0.8, vU.y); if (k < uCut) discard;
          float lit = 0.62 + 0.75 * (n - 0.42) + 0.5 * vU.y * vU.y + 0.2 * smoothstep(top - 0.3, top, vU.y); gl_FragColor = vec4(uCol * lit, k);
          ${out} }` }));
    this.wall.name = 'low-front'; this.wall.renderOrder = 4;
    // (and where it is solid, its depth after it: the post pass draws the far land's ruled lines by depth, and would draw them through it)
    const dm = this.wall.material.clone(); dm.uniforms = { ...com, uA: this.wa, uCut: { value: 0.62 } }; dm.colorWrite = false; dm.depthWrite = true; this.solid = new THREE.Mesh(g, dm); this.solid.name = 'low-front-depth'; this.solid.renderOrder = 4.5; this.solid.frustumCulled = false; this.wall.add(this.solid); yield;
    // the dome of it round him, and the grains
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(74, 20, 12), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, fog: false, uniforms: { ...com, uA: this.amt }, vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `${NOISE} uniform float uA; varying vec3 vP; void main() { vec3 d = normalize(vP); float w = atan(dot(d.xz, vec2(-0.243, 0.97)), dot(d.xz, vec2(0.97, 0.243))); float n = texture2D(uNoise, vec2(w * 0.5 - uTime * 0.03, d.y * 1.1 + uTime * 0.012)).r * 0.6 + texture2D(uNoise, vec2(w * 1.3 - uTime * 0.09, d.y * 2.6)).g * 0.4;
        float a = uA * (0.985 - 0.5 * smoothstep(0.35, 1.0, d.y) + (n - 0.5) * 0.3 * smoothstep(0.0, 0.3, d.y)); gl_FragColor = vec4(uCol * (0.86 + 0.36 * (n - 0.45) + 0.34 * max(0.0, d.y)), clamp(a, 0.0, 1.0));
        ${out} }` })); this.dome.name = 'low-dust'; this.dome.renderOrder = 5;
    const N = 150, SP = [], SA = [], SI = []; for (let k = 0; k < N; k++) { const o = k * 4, a = [Math.random(), Math.random(), Math.random(), Math.random()]; for (const [u, v] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { SP.push(u, v, k / N); SA.push(...a); } SI.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(SP, 3)); s.setAttribute('aR', new THREE.Float32BufferAttribute(SA, 4)); s.setIndex(SI);
    this.grains = new THREE.Mesh(s, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...com, uA: { value: 0 }, uV: { value: 0 }, uC: { value: new THREE.Vector3() } },
      vertexShader: `attribute vec4 aR; uniform float uA; uniform float uV; uniform vec3 uC; uniform float uTime; varying float vA;
        void main() { vec3 W = vec3(0.97, 0.0, 0.243), box = vec3(26.0, 7.0, 26.0); vec3 p = aR.xyz * box + W * uV * (0.75 + 0.5 * aR.w); p.y += 0.5 * sin(uTime * (1.5 + aR.w * 2.0) + aR.x * 30.0);
          p = mod(p - uC, box) - box * 0.5; float r = length(p.xz) / 13.0; vec3 c = uC + p; vec3 to = normalize(cameraPosition - c), side = normalize(cross(W, to));
          vA = step(position.z, uA) * smoothstep(1.0, 0.7, r) * smoothstep(0.05, 0.16, r) * (0.3 + 0.5 * aR.w); float L = 0.25 + 1.1 * aR.w * uA;
          vec3 q = c + W * (position.x - 0.5) * L + side * position.y * (0.006 + 0.008 * aR.y); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`,
      fragmentShader: `uniform vec3 uCol; varying float vA; void main() { if (vA < 0.01) discard; gl_FragColor = vec4(uCol * 1.35, vA * 0.7);\n${out}\n}` })); this.grains.name = 'low-grains'; this.grains.renderOrder = 6;
    for (const m of [this.wall, this.dome, this.grains]) { m.frustumCulled = false; m.visible = false; group.add(m); }
    this.wall.rotation.y = Math.atan2(WIND.x, WIND.z);
    this.v = 0;
  }
  /** The fog as the front (or the cleared air after it) has it, for the length of a render. */
  hook(scene) {
    if (this._scene || !scene) return; this._scene = scene; const X = this, was = scene.onBeforeRender, then = scene.onAfterRender; let d = 0, held = false;
    scene.onBeforeRender = function (...a) { if (was) was.apply(this, a); const f = scene.fog; X._haze(); if (!f || (!X.dust && !X.hush) || held) return; held = true; d = f.density; X._fc.copy(f.color); f.density = d * (1 - 0.5 * X.hush) + 0.075 * X.dust * X.dust + 0.006 * X.dust; f.color.lerp(X.col, Math.min(1, X.dust * 1.5)); };
    scene.onAfterRender = function (...a) { if (held) { held = false; scene.fog.density = d; scene.fog.color.copy(X._fc); } if (then) then.apply(this, a); };
  }
  /** The post pass lays its valley haze by depth, which the front has none of: less of it, and in the dust's own colour (post.update sets both afresh every frame). */
  _haze() {
    const P = this.low.game.post, k = Math.max(this.dust, 0.8 * this.front), U = P && P.uniforms; if (!U || !U.uHaze || !P.mood || (k < 0.01 && this.hush < 0.01)) return;
    U.uHaze.value = P.mood.haze * (1 - 0.94 * k) * (1 - 0.55 * this.hush); if (k > 0.01) { U.uHazeCol.value.lerp(_hc.set(this.col.r, this.col.g, this.col.b), Math.min(1, k * 1.4)); U.uShaft.value *= 1 - k; }
  }
  /** A front on its way now. at: how far off (m) it starts. */
  start(at = FROM) { const p = this.low.game.controller.pos; this.on = true; this.kill = 0; this.dying = false; this.lead = p.x * WIND.x + p.z * WIND.z - at; this.count++; }
  clear() { this.on = false; this.dust = this.front = this.hush = this.kill = 0; if (this.wall) this.wall.visible = this.dome.visible = this.grains.visible = false; }
  update(dt, p, w, busy) {
    if (!this.on) { if (!busy && p.x > 500 && (this.next -= dt) <= 0) this.start(); }
    const s = p.x * WIND.x + p.z * WIND.z; let want = 0;
    if (this.on) {
      if (busy) this.dying = true;
      if (this.dying) this.kill = Math.min(1, this.kill + dt / 4); this.lead += SPEED * dt; const ah = s - this.lead, behind = -ah; // ah: metres the wall still has to come
      want = smoothstep(4, -34, ah) * smoothstep(DEEP, DEEP - 60, behind) * (1 - this.kill); this.front = smoothstep(FROM, 10, Math.max(0, ah)) * (behind > 0 ? smoothstep(DEEP + 160, DEEP - 40, behind) : 1) * (1 - this.kill);
      if (behind > DEEP - 30 && !this._left) { this._left = true; this.hush = 0.001; this._h = 95; }
      if (behind < 0) this._left = false;
      if (behind > DEEP + 420 || this.kill >= 1) { this.on = false; this.front = 0; this.next = 330 + Math.random() * 230; }
    }
    this.dust += (want - this.dust) * Math.min(1, dt * 2.5); if (this.dust < 0.002) this.dust = 0;
    if (this._h > 0) { this._h -= dt; this.hush = Math.min(1 - this.dust, this.hush + dt / 5); } else this.hush = Math.max(0, this.hush - dt / 25);
    // drawn
    const f = this.low.game.scene.fog.color, on = this.on, cam = this.low.game.camera.position, l = f.r * 0.3 + f.g * 0.5 + f.b * 0.2; this.col.setRGB(l * TAN[0] * 0.55 + f.r * 0.3, l * TAN[1] * 0.55 + f.g * 0.24, l * TAN[2] * 0.55 + f.b * 0.14);
    this.wall.visible = on && this.dust < 0.96; if (on) { this.wall.position.set(p.x + WIND.x * (this.lead - s), 0, p.z + WIND.z * (this.lead - s)); this.wall.position.y = this.low.land.groundAt(p.x, p.z) - 4; this.wa.value = (1 - this.kill) * Math.min(1, (this.lead - s + FROM + 6) / 40) * (1 - smoothstep(DEEP + 180, DEEP + 400, this.lead - s)); }
    this.amt.value = smoothstep(0.02, 0.75, this.dust); this.dome.visible = this.dust > 0.01; if (this.dome.visible) { this.dome.position.copy(cam); this.dome.material.depthWrite = this.amt.value > 0.9; }
    const g = Math.max(this.dust, 0.16 * smoothstep(0.55, 1, w.gust)); this.grains.visible = g > 0.03; this.v = (this.v + dt * (5 + 11 * this.dust + 4 * w.gust)) % 5200;
    if (this.grains.visible) { const U = this.grains.material.uniforms; U.uA.value = g; U.uV.value = this.v; U.uC.value.copy(cam); }
    if (this.on && this.front > 0.1 && this.front < 0.9 && s > this.lead) w.note('dust-coming', p.x, p.z); if (this.dust > 0.7) w.note('dust-in', p.x, p.z); if (this.hush > 0.6) w.note('dust-after', p.x, p.z);
    // prints under it go quickly
    if (this.dust > 0.3 && (this._pt = (this._pt || 0) - dt) <= 0) { this._pt = 0.5; const q = this.low.game.contact && this.low.game.contact.prints; if (q && q.born && q.mesh) { for (let i = 0; i < q.born.length; i++) q.born[i] -= 2.6 * this.dust; q.mesh.geometry.attributes.aBorn.needsUpdate = true; } }
  }
}
