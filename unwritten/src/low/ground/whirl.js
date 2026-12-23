// A whirl of wind that goes over the dry ground with straw and dust in it, some way off; the wind's own doing, nothing the
// Makers left. It wanders down the wind and gives out. If he walks into it, or lets it come to him, it winds round him
// once, faster, and comes apart, and he has its sand on him (wild.sanded: the whisks want him, as after a riddle).
// Not in the dust, nor in the still air after it, nor at night. One draw, only while there is one.

import * as THREE from 'three';
import { TAU, makeRng, smoothstep } from '../../core/math.js';
import { WIND, siteOut, levelOut } from '../wild/plan.js';
import { edgeIn } from '../height.js';
import { MARGIN } from '../plan.js';

const N = 240;
export class Whirl {
  constructor(wild) { this.wild = wild; this.low = wild.low; this.on = false; this.next = 14; this.x = this.y = this.z = 0; this.k = 0; this.t = 0; this.life = 0; this.on2 = 0; this.sound = 0; }
  *build(group) {
    const r = makeRng(515), A = new Float32Array(N * 4), P = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const h = Math.pow(r(), 1.5); A.set([r() * TAU, h, 0.75 + 0.5 * r(), r()], i * 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aW', new THREE.BufferAttribute(A, 4));
    this.u = { uAt: { value: new THREE.Vector4() }, uSpin: { value: 0 }, uTight: { value: 0 }, uCol: { value: new THREE.Color() }, uLean: { value: new THREE.Vector2() }, uPx: { value: 400 } };
    this.pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `attribute vec4 aW; uniform vec4 uAt; uniform float uSpin; uniform float uTight; uniform vec2 uLean; uniform float uPx; varying float vA; varying float vS;
        void main() { float h = fract(aW.y + uSpin * 0.035 * (0.5 + aW.w)); float R = mix(0.16 + 0.75 * pow(h, 1.3), 0.42 + 0.16 * h, uTight) * aW.z; float a = aW.x + uSpin * (2.6 - 1.4 * h) ;
          float H = mix(3.4, 2.1, uTight); vec3 p = uAt.xyz + vec3(cos(a) * R, h * H, sin(a) * R); p.xz += uLean * h * h * 0.9 + vec2(sin(uSpin * 0.7 + h * 4.0), cos(uSpin * 0.5 + h * 3.0)) * 0.13 * h;
          vS = step(0.8, aW.w); vA = uAt.w * smoothstep(0.0, 0.06, h) * (1.0 - smoothstep(0.55, 1.0, h)) * (vS > 0.5 ? 0.95 : 0.3); vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = uPx * (vS > 0.5 ? 0.05 : 0.3 + 0.3 * h) / max(0.5, -v.z); }`,
      fragmentShader: `uniform vec3 uCol; varying float vA; varying float vS; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float d = dot(q, q); if (d > 1.0) discard; float a = vA * (vS > 0.5 ? 1.0 : (1.0 - d) * (1.0 - d)); if (a < 0.01) discard; gl_FragColor = vec4(uCol * (vS > 0.5 ? 0.42 : 1.0), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); this.pts.name = 'low-whirl'; this.pts.frustumCulled = false; this.pts.visible = false; group.add(this.pts); yield;
  }
  _free(x, z) { return edgeIn(x, z) > MARGIN + 4 && siteOut(x, z) > 5 && levelOut(x, z) > 2 && this.wild.rock(x, z) > 2.5; }
  start(x, z) { this.on = true; this.x = x; this.z = z; this.y = this.low.land.groundAt(x, z); this.t = 0; this.life = 13 + Math.random() * 9; this.k = 0; this.held = 0; this.a = Math.random() * 6; }
  update(dt, ctx, w) {
    const p = ctx.pos; if (!this.on) {
      if ((this.next -= dt) > 0 || w.dust > 0.05 || w.weather.front > 0.1 || w.weather.hush > 0.2 || w.night > 0.5) return; this.next = 1;
      for (let i = 0; i < 4; i++) { const a = Math.random() * TAU, d = 13 + Math.random() * 14, x = p.x + Math.cos(a) * d - WIND.x * 5, z = p.z + Math.sin(a) * d; if (this._free(x, z)) { this.start(x, z); break; } } return;
    }
    this.t += dt; const d = Math.hypot(p.x - this.x, p.z - this.z), S = ctx.sound; let end = this.t > this.life || w.dust > 0.2;
    if (d < 1.15 && Math.abs(p.y - this.y) < 1.5 && !this.held && this.k > 0.5) { this.held = 0.001; this._hiss(S, 1); }
    if (this.held) { this.held += dt; const f = Math.min(1, dt * 9); this.x += (p.x - this.x) * f; this.z += (p.z - this.z) * f; if (this.held > 1.0) { w.sanded = 40; w.note('whirl-him', p.x, p.z, 5); w.puffs.spawn(p.x, p.y + 0.9, p.z, 9, 1.1, 0, 0, 1.3); w.puffs.spawn(p.x, p.y + 0.3, p.z, 7, 1.3, 0, 0, 1.1); this.on = false; this.pts.visible = false; this.next = 40 + Math.random() * 40; return; } }
    else { this.a += dt * (Math.sin(this.t * 0.9) * 0.9); const v = 1.3 + 1.3 * w.gust, x = this.x + (WIND.x * 0.75 + Math.cos(this.a) * 0.7) * v * dt, z = this.z + (WIND.z * 0.75 + Math.sin(this.a) * 0.7) * v * dt; if (this._free(x, z)) { this.x = x; this.z = z; } else end = true; if (d < 24) w.note('whirl-first', this.x, this.z, 26); }
    this.y = this.low.land.groundAt(this.x, this.z); if (end) this.t = Math.max(this.t, this.life); this.k += ((this.t > this.life ? 0 : 1) - this.k) * Math.min(1, dt * 1.3); if (this.t > this.life && this.k < 0.03) { this.on = false; this.pts.visible = false; this.next = 22 + Math.random() * 34; return; }
    if (d < 40 && Math.random() < dt * 5 * this.k) w.puffs.spawn(this.x, this.y + 0.06, this.z, 1, 0.8, 0, 0, 0.7); if ((this.sound -= dt) <= 0 && d < 16) { this.sound = 0.9; this._hiss(S, 0.35 * this.k); }
    const U = this.u, f = this.low.game.scene.fog.color; U.uAt.value.set(this.x, this.y, this.z, this.k); U.uSpin.value += dt * (2.1 + (this.held ? 5 : 0)); U.uTight.value = this.held ? smoothstep(0, 0.35, this.held) : 0; U.uCol.value.setRGB(f.r * 1.3, f.g * 1.14, f.b * 0.86); U.uLean.value.set(WIND.x * (0.4 + w.gust), WIND.z * (0.4 + w.gust)); const g = this.low.game, cam = g.camera; U.uPx.value = g.renderer.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)); this.pts.visible = true;
  }
  _hiss(S, k) { if (!S || !S.ready) return; const o = S._out(this, 0.5 * k); if (!o) return; S._noise(o, { dur: 1.1, type: 'bandpass', freq: 2100, q: 0.7, gain: 0.16, attack: 0.4, sweep: 1.5 }); }
}
