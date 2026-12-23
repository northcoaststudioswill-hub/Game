// The lake over the town: how high it stands, how it looks, how far in he may go, and the letting down of it.
//
// It is one flat surface that only goes up and down. Full, he wades in to the waist and is turned back there (there
// is no swimming): any step that would take him where the water is over WADE deep is put back to the nearest place it
// is not, so he slides along the edge of the deep as along a wall. As it falls the edge goes out before him; it never
// closes behind him, since the only thing that raises it again is the keeper, by less than that, in the court.

import * as THREE from 'three';
import { clamp, clamp01, smoothstep, lerp } from '../../../core/math.js';
import { LAKE } from '../../plan.js';
import { C, D, COURT, TOWER, WORKS, PLOTS, CORNERS, edgeR, cornerA, EDGE_TOP, EDGE_BOT, at, worksAt, polar } from './shape.js';
import { inPlot } from './build.js';

export const WADE = 1.02, FALL = 33, FLOOD = 0.62;
const NEARDRY = -84.3;                                 // below this things stay damp for good

export class Lake {
  constructor(uni) { this.uni = uni; this.level = LAKE.full; this.damp = LAKE.full; this.dry = 0; this.state = 'full'; this.t = 0; this.flood = 0; this.ease = 0; this.after = 99; this.onLow = null; this.turned = null; this._good = { x: 0, z: 0, y: 0, ok: false }; this._pos = { x: 0, y: 0, z: 0 }; this._snd = 0; }

  // ------------------------------------------------------------------ what is drawn
  build(group, ground, sun) {
    const rr = [0, 5, 10, 13.5, 14.8, 16, 18.5, 20.3, 21.2, 24, 27.8, 28.7, 32, 36.3, 37.3, 39.5, 41.5, 43, 44.2, 45.4, 46.4, 48.6], na = 64, pos = [C.x, 0, C.z], fl = [COURT], idx = [];
    for (let j = 1; j < rr.length; j++) for (let i = 0; i < na; i++) { const [x, z] = at(i / na * 360, rr[j]); pos.push(x, 0, z); fl.push(ground(x, z)); }
    for (let i = 0; i < na; i++) idx.push(0, 1 + (i + 1) % na, 1 + i);
    for (let j = 1; j < rr.length - 1; j++) for (let i = 0; i < na; i++) { const a = 1 + (j - 1) * na + i, b = 1 + (j - 1) * na + (i + 1) % na, c = a + na, d = b + na; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aFloor', new THREE.Float32BufferAttribute(fl, 1)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(C.x, 0, C.z), 50);
    const [px, pz] = worksAt(0, WORKS.hz + 1.6);
    const U = this.U = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uTime: { value: 0 }, uLevel: { value: this.level }, uZen: { value: new THREE.Color('#7fb2b6') }, uMid: { value: new THREE.Color('#bcd6cf') }, uHor: { value: new THREE.Color('#e4dcc4') }, uSun: { value: new THREE.Color('#fff0d1') }, uSunDir: { value: new THREE.Vector3(0.3, 0.8, 0.2) },
      uDay: { value: 1 }, uPlayer: { value: new THREE.Vector4(0, 0, 0, 0) }, uFoe: { value: new THREE.Vector4(0, 0, 0, 0) }, uPull: { value: new THREE.Vector4(px, pz, 0, 0) }, uSurge: { value: new THREE.Vector4(0, 0, 0, 0) }, uSurgeP: { value: new THREE.Vector4(0, 0, 0, 0) }, uCast: { value: new THREE.Vector4(0, 0, 1, 9) }, uMark: { value: new THREE.Vector4(0, 0, 0, 0) }, uMarkB: { value: new THREE.Vector4(0, 0, 0, 0) },
    }]);
    if (sun) U.uSunDir.value = sun;
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: true,
      vertexShader: `attribute float aFloor; varying float vDepth; varying vec3 vW; uniform float uLevel;
        #include <fog_pars_vertex>
        void main() { vW = vec3(position.x, uLevel, position.z); vDepth = uLevel - aFloor; vec4 mvPosition = viewMatrix * vec4(vW, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
        }`,
      fragmentShader: `uniform float uTime, uDay, uLevel; uniform vec3 uZen, uMid, uHor, uSun, uSunDir; uniform vec4 uPlayer, uFoe, uPull, uSurge, uSurgeP, uCast, uMark, uMarkB; varying float vDepth; varying vec3 vW;
        #include <common>
        #include <fog_pars_fragment>
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
        void main() {
          vec2 p = vW.xz; float depth = vDepth; if (depth < 0.0) discard;
          vec2 rc = p - vec2(${C.x.toFixed(1)}, ${C.z.toFixed(1)});
          float w1 = vn(p * 0.55 + vec2(uTime * 0.10, uTime * 0.06)), w2 = vn(p * 1.9 - vec2(uTime * 0.16, -uTime * 0.11)), w3 = vn(p * 0.09 + vec2(uTime * 0.02, 0.0));
          float calm = 0.35 + 0.9 * smoothstep(0.35, 0.7, w3);                     // breaths of wind lie on it in patches
          vec2 dn = (vec2(w1, w2) - 0.5) * vec2(0.075, 0.055) * calm; { float fr = distance(cameraPosition, vW); dn /= 1.0 + fr * fr * 0.0011; }
          // rings round his feet, and the keeper's
          vec2 dp = p - uPlayer.xz; float pd = length(dp) + 0.01, ring = sin(pd * 13.0 - uTime * 6.5) * exp(-pd * 1.15) * uPlayer.w; dn += dp / pd * ring * 0.22;
          vec2 df = p - uFoe.xz; float fd = length(df) + 0.01, rf = sin(fd * 6.0 - uTime * 6.0) * exp(-fd * 0.55) * uFoe.w; dn += df / fd * rf * 0.22;
          // a net's weights come down on it in a ring (net.js; uCast: where, how wide, how long ago)
          float ca = 0.0; if (uCast.w < 2.6) { vec2 dc = p - uCast.xy; float a0 = floor(atan(dc.y, dc.x) / 0.392699 + 0.5) * 0.392699; vec2 cw = dc - vec2(cos(a0), sin(a0)) * uCast.z; float wd = length(cw) + 0.01, cr = wd - uCast.w * 0.62, cs = sin(cr * 30.0) * exp(-cr * cr * 60.0) * exp(-uCast.w * 1.5); dn += cw / wd * cs * 0.34; ca = abs(cs) * 0.5 + smoothstep(0.17, 0.02, wd) * exp(-uCast.w * 7.0) * 2.2; }
          // where the keeper is about to come down, the water shivers first (uMark: from, along, how hard, and over 1 when it has let go;
          // uMarkB: x 0 a strip: half its width, from, to. x 1 or -1 a round: which way, from r, to r, how far round)
          float mk = 0.0; if (uMark.w > 0.01) { vec2 mp = p - uMark.xy, md = vec2(sin(uMark.z), cos(uMark.z)); float al = dot(mp, md), ac = dot(mp, vec2(md.y, -md.x)), in1;
            if (uMarkB.x == 0.0) in1 = min(uMarkB.y - abs(ac), min(al - uMarkB.z, uMarkB.w - al)); else { float mr = length(mp), ma = atan(ac, al) * uMarkB.x; if (ma < -0.3) ma += 6.28318; in1 = min(min(mr - uMarkB.y, uMarkB.z - mr), (uMarkB.w - ma) * 1.5); }
            float go = clamp(uMark.w - 1.0, 0.0, 1.0), kk = min(uMark.w, 1.0), ins = smoothstep(0.0, 0.10, in1), rim = ins * (1.0 - smoothstep(0.06, 0.34, in1));
            in1 += (vn(p * 3.1 + uTime * 0.7) - 0.5) * 0.34; ins = smoothstep(0.0, 0.16, in1); rim = ins * (1.0 - smoothstep(0.05, 0.42, in1)) * (0.25 + 0.95 * vn(p * 7.0 - uTime * 1.9));
            vec2 q = p * 5.5, qi = floor(q); vec2 qo = q - qi - 0.5 - (vec2(hash(qi), hash(qi + 7.7)) - 0.5) * 0.5; float ql = length(qo) + 0.01, qr = sin(ql * 24.0 - uTime * 34.0 - hash(qi) * 6.0) * smoothstep(0.5, 0.1, ql);
            dn += qo / ql * qr * ins * kk * 0.42; mk = (max(qr, 0.0) * 0.45 * ins + rim * (0.22 + 0.50 * go)) * kk + ins * go * 0.10; }
          // the pull of the gate: the water going down round one place
          vec2 dq = p - uPull.xy; float qd = length(dq) + 0.01, sw = 0.0;
          if (uPull.z > 0.01) { float an = atan(dq.y, dq.x); sw = (0.5 + 0.5 * sin(an * 3.0 + log(qd) * 7.0 + uTime * 5.0)) * exp(-qd * 0.13) * uPull.z; dn += vec2(-dq.y, dq.x) / qd * sw * 0.22; }
          // the keeper's surge: a bank of water running across the court (uSurge: how far, half its length, strength; uSurgeP: from, along)
          float bank = 0.0; if (uSurge.z > 0.01) { vec2 sp = p - uSurgeP.xy; float al = dot(sp, uSurgeP.zw) - uSurge.x, ac = dot(sp, vec2(-uSurgeP.w, uSurgeP.z)); bank = smoothstep(-2.6, -0.1, al) * smoothstep(0.35, 0.0, al) * smoothstep(uSurge.y, uSurge.y - 1.0, abs(ac)) * uSurge.z; dn -= uSurgeP.zw * bank * 0.5; }
          vec3 V = normalize(cameraPosition - vW), N = normalize(vec3(dn.x, 1.0, dn.y)); float nv = max(dot(N, V), 0.0);
          float fres = 0.035 + 0.965 * pow(1.0 - nv, 4.2);
          vec3 R = reflect(-V, N); R.y = abs(R.y) + 0.004;
          vec3 sky = mix(uHor, uMid, smoothstep(0.02, 0.22, R.y)); sky = mix(sky, uZen, smoothstep(0.2, 0.75, R.y));
          // what stands round it, lying in it: the rim, the tower, the works
          vec2 rd = normalize(R.xz + 1e-5); float slope = R.y / max(length(R.xz), 1e-4), b = dot(rc, rd), cR = dot(rc, rc) - 2116.0, tr = -b + sqrt(max(b * b - cR, 0.0)), hy = uLevel + tr * slope;
          float bed = 0.5 + 0.5 * sin(hy * 9.0 + vn(p * 0.3) * 2.0); vec3 rock = mix(vec3(0.33, 0.24, 0.18), vec3(0.56, 0.44, 0.33), bed) * (0.12 + 0.88 * uDay);
          float onRim = 1.0 - smoothstep(-73.6, -73.0 + (w1 - 0.5) * 0.8, hy); sky = mix(sky, rock, onRim * 0.9);
          vec2 tw = p - vec2(${TOWER.x.toFixed(2)}, ${TOWER.z.toFixed(2)}); float tb = -dot(tw, rd), tp = length(tw + rd * tb), ty = uLevel + tb * slope;
          sky = mix(sky, rock * 1.15, step(0.0, tb) * (1.0 - smoothstep(2.45, 2.75, tp)) * (1.0 - smoothstep(-64.8, -64.3, ty)) * (1.0 - step(-68.8, ty) * step(ty, -66.6) * (1.0 - smoothstep(1.7, 1.9, tp)) * 0.8));
          vec2 ww = p - vec2(${WORKS.x.toFixed(2)}, ${WORKS.z.toFixed(2)}); float wb = -dot(ww, rd), wp = length(ww + rd * wb), wy = uLevel + wb * slope;
          sky = mix(sky, rock * 1.05, step(0.0, wb) * (1.0 - smoothstep(3.6, 3.9, wp)) * (1.0 - smoothstep(-73.9, -73.5, wy)));
          float glint = pow(max(dot(R, uSunDir), 0.0), 260.0) * 2.2 + pow(max(dot(R, uSunDir), 0.0), 30.0) * 0.12;
          vec3 deep = mix(vec3(0.060, 0.155, 0.135), vec3(0.020, 0.070, 0.070), smoothstep(0.5, 6.0, depth)) * (0.08 + 0.92 * uDay);
          vec3 body = mix(vec3(0.17, 0.27, 0.22) * (0.10 + 0.90 * uDay), deep, smoothstep(0.0, 1.6, depth));
          vec3 col = mix(body, sky, fres); float edge = 1.0 - smoothstep(0.0, 0.07, depth + (w2 - 0.5) * 0.03);
          float foam = edge * 0.35 + ca + mk + abs(ring) * 0.10 + abs(rf) * 0.12 + sw * smoothstep(0.55, 0.9, w2 * 0.6 + sw * 0.6) * 1.2 + smoothstep(0.35, 1.0, bank + (w2 - 0.5) * 0.5) * 1.1;
          col += uHor * foam * (0.12 + 0.5 * uDay) + uSun * glint * uDay;
          float alpha = clamp(mix(0.13, 0.68, smoothstep(0.0, 2.3, depth)) + fres * 0.85 + foam * 0.5 + glint, 0.0, 0.97) * smoothstep(0.0, 0.03, depth);
          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }` });
    const m = this.mesh = new THREE.Mesh(g, mat); m.name = 'low-town-lake'; m.renderOrder = 5; group.add(m); this._sphere = g.boundingSphere;
    this._sheets(group, ground);
  }
  /** Water still standing in a tank or two: small sheets, `q` their corners and height. */
  pools(group, list) {
    if (!list.length) return; const pos = [], idx = []; for (const [a, b, c, d, y] of list) { const o = pos.length / 3; for (const p of [a, b, c, d]) pos.push(p[0], y, p[1]); idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = this.poolMesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#4d7f76', roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.72, side: THREE.DoubleSide })); m.name = 'low-town-pools'; m.renderOrder = 4; group.add(m);
  }
  /** Where the water comes off things as it goes down past them: eaves, and the edges of the terraces. */
  _sheets(group, ground) {
    const pos = [], a1 = [], idx = [], add = (p, q, top, bot, k, n) => {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let i = 0; i < n; i++) for (let e = 0; e < 1; e++) { const u0 = i / n, u1 = (i + 1) / n, o = pos.length / 3; for (const [u, v] of [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]) { pos.push(lerp(p[0], q[0], u), v, lerp(p[1], q[1], u)); a1.push(top, bot, k, u * L + top * 7); } idx.push(o, o + 1, o + 2, o, o + 2, o + 3); } };
    for (const P of PLOTS) if (P.kind === 'house' && P.k > 0) { const H = P.y + 2.6, hw = P.w / 2 + 0.3, f = P.d + 0.4; add(inPlot(P, -hw, f), inPlot(P, hw, f), H, P.y, 0.8, 2); add(inPlot(P, -hw, 0.4), inPlot(P, -hw, f), H, P.y, 0.5, 1); add(inPlot(P, hw, 0.4), inPlot(P, hw, f), H, P.y, 0.5, 1); }
    for (let k = 1; k < 4; k++) for (let i = 0; i < CORNERS; i++) { const p = at(cornerA(i), edgeR(k, cornerA(i) + 1e-3) - 0.86), q = at(cornerA(i + 1), edgeR(k, cornerA(i + 1) - 1e-3) - 0.86); add(p, q, EDGE_TOP[k] + 0.02, EDGE_BOT[k], 1.3, 6); }
    for (let i = 0; i < 26; i++) { const b = WORKS.a + 9 + i * 13.2; if (b > WORKS.a + 351) break; add(at(b, 14.64), at(b + 13.2, 14.64), -84.55, COURT, 1.1, 2); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = (i + 1) / 10 * 6.283, r = TOWER.r + 0.3; add([TOWER.x + Math.cos(a) * r, TOWER.z + Math.sin(a) * r], [TOWER.x + Math.cos(b) * r, TOWER.z + Math.sin(b) * r], -76.3, -82.4, 0.7, 1); }
    void ground;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(a1, 4)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(C.x, -80, C.z), 48);
    const mat = new THREE.ShaderMaterial({ uniforms: this.SU = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTime: this.U.uTime, uLevel: this.U.uLevel, uDay: this.U.uDay, uAfter: { value: 0 }, uHor: this.U.uHor }, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true,
      vertexShader: `attribute vec4 aS; uniform float uLevel, uAfter; varying vec3 vS; varying float vA;
        #include <fog_pars_vertex>
        void main() { float out_ = aS.x - uLevel, bot = max(uLevel, aS.y), y = mix(bot, aS.x, position.y); float age = out_ * 3.0 + uAfter; vA = smoothstep(0.0, 0.3, out_) * exp(-age * 0.085) * aS.z; vS = vec3(aS.w, y, aS.x - y);
          vec4 mvPosition = viewMatrix * vec4(position.x, y, position.z, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
        }`,
      fragmentShader: `uniform float uTime, uDay; uniform vec3 uHor; varying vec3 vS; varying float vA;
        #include <common>
        #include <fog_pars_fragment>
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
        void main() { float fall = sqrt(max(vS.z, 0.0) + 0.05); float s = vn(vec2(vS.x * 2.6, fall * 1.1 - uTime * 2.0)) * 0.55 + vn(vec2(vS.x * 8.5, fall * 1.7 - uTime * 3.1)) * 0.45, thread = vn(vec2(vS.x * 21.0, fall * 1.3 - uTime * 3.4));
          // (a sheet at first; as it thins it breaks into strings, and then drips)
          float k = clamp(vA, 0.0, 1.0), cut = 1.0 - k; float a = smoothstep(cut * 0.70, cut * 0.70 + 0.42, s) * (0.35 + 0.65 * thread) * min(k * 1.5, 1.0) * 0.5; if (a < 0.015) discard;
          gl_FragColor = vec4(mix(vec3(0.22, 0.33, 0.30), uHor * 0.86, 0.12 + 0.55 * thread * s) * (0.14 + 0.86 * uDay), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }` });
    const m = this.sheets = new THREE.Mesh(g, mat); m.name = 'low-town-sheets'; m.renderOrder = 6; m.visible = false; group.add(m);
  }

  // ------------------------------------------------------------------ how far in he may go
  /** How deep the water stands over what is underfoot at (x, z), for one whose feet are at y. */
  depthAt(col, x, z, y) { return this.level - col.groundHeight(x, z, y + 0.56); }
  /** Added after the world's own bounds (town.js): out of anywhere too deep to wade, to the nearest place that is not. */
  bound(col, pos) {
    const dx = pos.x - C.x, dz = pos.z - C.z; if (dx * dx + dz * dz > 2600 || this.level < COURT + WADE) return;
    const y = Math.max(pos.y, -90), G = this._good, lim = this.level - WADE;
    if (col.groundHeight(pos.x, pos.z, y + 0.56) >= lim) { G.x = pos.x; G.z = pos.z; G.y = y; G.ok = true; return; }
    this.turned = 0;
    for (const r of STEP) for (let i = 0; i < 12; i++) { const x = pos.x + COS[i] * r, z = pos.z + SIN[i] * r; if (col.groundHeight(x, z, y + 0.56) >= lim) { pos.x = x; pos.z = z; return; } }
    if (G.ok && (G.x - pos.x) ** 2 + (G.z - pos.z) ** 2 < 16) { pos.x = G.x; pos.z = G.z; }
  }
  /** True when he has been put somewhere no wading would have taken him (a jump of place into the full lake). */
  drowned(col, p) { return this.level - col.groundHeight(p.x, p.z, p.y + 0.56) > 1.7 && p.y < this.level - 1.7; }

  // ------------------------------------------------------------------ letting it down
  open(silent) {
    if (this.state !== 'full') return;
    if (silent) { this.state = 'low'; this.level = LAKE.low; this.damp = NEARDRY; this.dry = 1; this.after = 99; return; }
    this.state = 'falling'; this.t = 0; this.after = 0;
  }
  reset() { this.flood = 0; this.level = this.state === 'low' ? LAKE.low : this.level; }

  update(dt, ctx, game, foe) {
    const p = ctx.pos, c = ctx.c, U = this.U, L = game && game.dayL, day = 1 - (ctx.night || 0);
    if (this.state === 'falling') {
      this.t += dt; const u = clamp01(this.t / FALL), e = 0.45 * u + 0.55 * u * u * (3 - 2 * u); this.level = lerp(LAKE.full, LAKE.low, e);
      if (u >= 1) { this.state = 'low'; this.after = 0.001; if (this.onLow) this.onLow(); }
    } else if (this.state === 'low') { this.after += dt; if (this.ease > 0 && this.ease < 1) this.ease = Math.min(1, this.ease + dt / 20); this.level = LAKE.low + this.flood * FLOOD - this.ease * 0.1; }
    // it dries from the top down, slower than the water went
    if (this.state !== 'full') { if (this.damp > NEARDRY) this.damp = Math.max(NEARDRY, this.level, this.damp - dt * (this.t > 3 ? 0.105 : 0)); if (this.dry < 1) this.dry = Math.min(1, this.dry + dt / 130); }
    U.uTime.value = ctx.time || 0; U.uLevel.value = this.level; U.uDay.value = 0.10 + 0.90 * day; this._sphere.center.y = this.level;
    if (L) { U.uZen.value.copy(L.zen); U.uMid.value.copy(L.mid); U.uHor.value.copy(L.hor); U.uSun.value.copy(L.sunCol); }
    const pull = this.state === 'falling' ? smoothstep(0, 4, this.t) : Math.max(0, 1 - this.after / 5) * (this.state === 'low' && this.after < 6 ? 1 : 0); U.uPull.value.z = pull;
    this.uni.uTown.value.set(this.level, this.damp, LAKE.full, (ctx.time || 0) % 4000); this.uni.uTownB.value.set(day, this.dry, 0, 0);
    this.SU.uAfter.value = this.state === 'low' ? this.after : 0; const sh = this.state === 'falling' || (this.state === 'low' && this.after < 45); if (this.sheets.visible !== sh) this.sheets.visible = sh;
    { const F = U.uFoe.value; if (foe) F.set(foe.x, 0, foe.z, F.w + (foe.k - F.w) * Math.min(1, dt * 5)); else F.w = 0; }
    // him in it: rings, and the drag of it on his legs
    const P = U.uPlayer.value; let w = 0; this.wading = 0;
    if (c) {
      const d = this.level - p.y; if (d > 0.03 && d < 2.5 && polar(p.x, p.z).r < 49) { this.wading = d; w = Math.min(1, 0.3 + (c.speed || 0) * 0.28); if (d > 0.22 && c.state === 'ground') { c.slowK = clamp(1 - (d - 0.12) * 0.52, 0.5, 1); c.slowT = 0.1; } }
    }
    U.uCast.value.w += dt;
    P.set(p.x, p.y, p.z, P.w + (w - P.w) * (1 - Math.exp(-5 * dt)));
  }
  /** The keeper's stroke, before it lands. k 0..1 as it winds up, to 2 once it has let go. */
  mark(x, z, yaw, k, kind = 0, a = 0, b = 0, c = 0) { this.U.uMark.value.set(x, z, yaw, k); this.U.uMarkB.value.set(kind, a, b, c); }
  /** A ring of sixteen small splashes round (x, z), r out. */
  cast(x, z, r) { this.U.uCast.value.set(x, z, r, 0); }
  /** The keeper's surge, drawn: from (x, z) going (fx, fz), `s` metres on, half as wide as `hw`, `k` strong. */
  surge(x, z, fx, fz, s, hw, k) { this.U.uSurge.value.set(s, hw, k, 0); if (k > 0) this.U.uSurgeP.value.set(x, z, fx, fz); }
}
const STEP = [0.1, 0.22, 0.4, 0.7, 1.1], COS = [], SIN = []; for (let i = 0; i < 12; i++) { COS.push(Math.cos(i * 30 * D)); SIN.push(Math.sin(i * 30 * D)); }
