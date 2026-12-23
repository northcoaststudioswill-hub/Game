// The ground between the rows: swept. Whoever kept them went down each aisle backwards with a long broom, and the marks
// are still in the sand: one fan of strokes over the last, all down it, and a small one round the foot of every jar. Along
// the front of each row a way is trodden through them. Where a row does not hum nobody has swept in a long time, and
// the wind has most of it; when it hums again the whisks have it right by the next look; and once the whole field has answered,
// all of it is as it was left. Where he walks he leaves his feet in it, for a minute or so.
//
//   new Ground(site, group): U.uRow[i] how well row i's aisle is swept        steps(dt, ctx): his own feet

import * as THREE from 'three';
import { ROWS, NROWS, DR, F, LANE, polar, toField } from './field.js';

const NP = 44, SAND = '#d2ba8e';
export class Ground {
  constructor() { this.n = 0; this.way = 0; this.side = 1; this.t = 0; this._x = 0; this._z = 0; this._f = { R: 0, a: 0 }; this.U = { uRow: { value: new Float32Array(NROWS) }, uT: { value: 0 } }; }
  *build(site, group) {
    const pos = [], q = [], nor = [], idx = [], V = [4.62, 3.6, 2.5, 1.5, 0.56];
    for (const r of ROWS) {
      const a0 = r.a0 - 0.5 / r.R, a1 = r.a1 + 1.1 / r.R, n = Math.ceil((a1 - a0) * r.R / 1.25), b = pos.length / 3;
      for (let j = 0; j <= n; j++) for (const v of V) { const a = a0 + (a1 - a0) * j / n, p = polar(r.R - v, a), y = site.y(p.x, p.z), e = 0.5, ex = site.y(p.x + e, p.z) - site.y(p.x - e, p.z), ez = site.y(p.x, p.z + e) - site.y(p.x, p.z - e), l = Math.hypot(ex, 1, ez); pos.push(p.x, y + 0.028, p.z); nor.push(-ex / l, 1 / l, -ez / l); q.push((a - r.a0) * r.R, v, r.i, Math.min(1, j / 1.6, (n - j) / 1.6)); }
      for (let j = 0; j < n; j++) for (let k = 0; k < V.length - 1; k++) { const o = b + j * V.length + k, u = o + V.length; idx.push(o, u, o + 1, o + 1, u, u + 1); }
      if (r.i % 3 === 2) yield;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 4)); g.setIndex(idx); g.computeBoundingSphere();
    const m = new THREE.MeshLambertMaterial({ color: SAND, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), U = this.U; U.uNoise = site.world.shared.uNoise;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aQ; varying vec4 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = aQ;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          varying vec4 vQ; uniform float uRow[${NROWS}]; uniform sampler2D uNoise; float slope = 0.0;
          // a stroke of the broom: ridges round where it was swung from, w apart; and the lip of sand it left at the end
          float fan(vec2 d, float r1, float w) { float r = length(d), f = fwidth(r) / w; slope = d.y / max(r, 0.01); return (sin(r / w * 6.28318 + 0.7 * sin(d.x * 5.0)) * (1.0 - smoothstep(0.25, 0.7, f))) * smoothstep(0.12, 0.3, r) + 1.5 * exp(-pow((r - r1) / 0.045, 2.0)); }`)
        .replace('#include <color_fragment>', `
          float s = vQ.x, v = vQ.y, k = uRow[int(vQ.z + 0.5)]; vec4 n1 = texture2D(uNoise, vec2(s * 0.071 + vQ.z * 0.37, v * 0.071)), n2 = texture2D(uNoise, vec2(s, v) * 0.6);
          float wob = (n2.r - 0.5) * 0.09, c0 = floor(s / 1.06) + 2.0, h = 0.0, in_ = 0.0;
          for (int i = 0; i < 4; i++) { float c = c0 - float(i), sd = mod(c, 2.0) * 2.0 - 1.0; vec2 d = vec2(s - c * 1.06 + wob, v - 2.75 - 0.42 * sd + wob); if (in_ < 0.5 && length(d) < 1.62) { h = fan(d, 1.6, 0.062); in_ = 1.0; } }
          // round the foot of each jar
          float ks = (fract(s / 1.9 + 0.5) - 0.5) * 1.9; vec2 dj = vec2(ks, v - 0.05); if (length(dj) < 1.02 + wob) { h = fan(dj, 1.0, 0.05); in_ = 1.0; }
          // and the way trodden along the front of them
          float path = 1.0 - smoothstep(0.22, 0.52, abs(v - 1.42 + (n1.g - 0.5) * 0.35)); h *= 1.0 - 0.86 * path;
          float swept = smoothstep(0.0, 0.16, k * 1.35 - 0.12 - n1.r * (1.0 - k) * 0.75 - (1.0 - k) * 0.25 * n2.b);
          float edge = smoothstep(0.0, 0.7, vQ.w + (n2.g - 0.5) * 0.4) * smoothstep(4.62, 4.2, v + wob) * smoothstep(0.52, 0.62, v);
          diffuseColor.rgb *= (0.93 + 0.14 * n2.g) * (1.0 + 0.17 * h * (0.4 + 0.6 * abs(slope))) * (1.0 - 0.1 * path);
          diffuseColor.a = edge * swept * (0.42 + 0.3 * in_ + 0.25 * min(1.0, abs(h)) - 0.1 * path);`);
    };
    const me = new THREE.Mesh(g, m); me.name = 'rows-swept'; me.receiveShadow = true; me.renderOrder = 1; group.add(me); yield;
    // his feet
    const pq = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pg = new THREE.InstancedBufferGeometry(); pg.index = pq.index; pg.setAttribute('position', pq.attributes.position); pg.setAttribute('uv', pq.attributes.uv); this.a = new THREE.InstancedBufferAttribute(new Float32Array(NP * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(NP * 2).fill(-999), 2); pg.setAttribute('aAt', this.a); pg.setAttribute('aB', this.b); pg.instanceCount = NP;
    const F2 = THREE.UniformsLib.fog, pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, fog: true, uniforms: { uT: U.uT, uNight: site.uNight, fogColor: F2.fogColor, fogDensity: F2.fogDensity, fogNear: F2.fogNear, fogFar: F2.fogFar },
      vertexShader: `attribute vec4 aAt; attribute vec2 aB; varying vec2 vU; varying float vK; uniform float uT;
        #include <fog_pars_vertex>
        void main() { vU = uv * 2.0 - 1.0; vU.x *= aB.x; float age = uT - aB.y; vK = smoothstep(0.0, 0.15, age) * smoothstep(75.0, 35.0, age); float s = sin(aAt.w), c = cos(aAt.w); vec3 p = vec3(position.x * 0.17, 0.0, position.z * 0.34); p = vec3(c * p.x + s * p.z, 0.0, -s * p.x + c * p.z) + aAt.xyz; vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition; if (vK <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        #include <fog_vertex>
        }`,
      fragmentShader: `varying vec2 vU; varying float vK; uniform float uNight;
        #include <common>
        #include <fog_pars_fragment>
        void main() { vec2 p = vU; float w = 0.62 - 0.16 * smoothstep(-0.2, 0.5, p.y) + 0.12 * smoothstep(-0.1, -0.8, p.y), d = length(vec2((p.x - 0.1 * p.y) / w, p.y / 0.92)); float in_ = 1.0 - smoothstep(0.72, 0.92, d), lip = exp(-pow((d - 1.0) / 0.12, 2.0)) * smoothstep(-0.3, 0.6, -p.y + p.x * 0.4);
          float a = max(in_ * (0.34 + 0.2 * smoothstep(0.3, 0.8, length(p * vec2(1.0, 0.7)))), lip * 0.4) * vK; if (a < 0.01) discard; vec3 c = mix(vec3(0.24, 0.16, 0.09), vec3(0.8, 0.68, 0.47), lip * (1.0 - in_)); gl_FragColor = vec4(c * (1.0 - 0.7 * uNight), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }` });
    const pr = this.prints = new THREE.Mesh(pg, pm); pr.name = 'rows-prints'; pr.frustumCulled = false; pr.renderOrder = 2; pr.visible = false; group.add(pr);
  }
  /** How well each aisle is swept (k: 0..1 a row), and his feet in it. */
  update(dt, ctx, site) {
    if (!this.prints) return; this.t += dt; this.U.uT.value = this.t; const R = this.U.uRow.value, p = ctx.pos, c = ctx.c; for (let i = 0; i < NROWS; i++) R[i] = site.done ? 1 : 0.2 + 0.62 * site.rowOn[i];
    const d = Math.hypot(p.x - this._x, p.z - this._z); if (d > 3) { this._x = p.x; this._z = p.z; return; } if (d < (c.speed > 4 ? 0.95 : 0.6)) { if (this.prints.visible && this.t - this.last > 76) this.prints.visible = false; return; }
    const dx = (p.x - this._x) / d, dz = (p.z - this._z) / d; this._x = p.x; this._z = p.z; this.side = -this.side; if (c.state !== 'ground') return;
    const f = toField(p.x, p.z, this._f), u = (f.R - 13) / DR, i = Math.ceil(u), v = (i - u) * DR; if (i < 0 || i >= NROWS || v < 0.75 || v > 4.4 || (f.a - LANE.a) * f.R < LANE.hw + 0.3 || f.a > ROWS[i].a1 + 0.02) return;
    const o = this.n = (this.n + 1) % NP, x = p.x + dz * 0.1 * this.side, z = p.z - dx * 0.1 * this.side; this.a.setXYZW(o, x, site.y(x, z) + 0.032, z, Math.atan2(dx, dz)); this.b.setXY(o, this.side, this.t); this.a.needsUpdate = this.b.needsUpdate = true; this.prints.visible = true; this.last = this.t;
  }
}
void F;
