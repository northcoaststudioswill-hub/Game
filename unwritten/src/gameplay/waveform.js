// Phase shift: light pulses up through him, his body becomes light from the feet up, and what is
// left is a waveform: a travelling trace of gold and ivory strands, drawn with the same contour
// language as his body (a main trace, two harmonics, the lamellae as an oscilloscope fill, and the
// heart as a small bright core). The player steers it; asked again, it gathers into a point and the
// body is poured back in from the crown down.
//
//   body --pulse--> dissolve --> wave --gather--> reform --> body

import * as THREE from 'three';
import { clamp01, damp } from '../core/math.js';

const T_PULSE = 0.42, T_DISSOLVE = 0.62, T_GATHER = 0.34, T_REFORM = 0.66;
const N = 64;                 // samples along the trace
const RINGS = 15, RP = 20;     // contour rings along the wave, points per ring
const HOVER = 0.95;           // trace height above the ground
const AHEAD = 1.1, BEHIND = 1.9, LAMBDA = 0.66, AMP = 0.36;

const VERT = /* glsl */`
  attribute vec3 aDir;
  attribute vec4 aLine;       // side (-1/1), width (m), alpha, warmth (0 ivory .. 1 amber)
  varying float vSide; varying float vA; varying float vWarm;
  #include <fog_pars_vertex>
  void main() {
    vec3 v = normalize(cameraPosition - position);
    vec3 s = cross(normalize(aDir), v); float sl = length(s); s = sl > 1e-4 ? s / sl : vec3(0.0, 1.0, 0.0);
    vec4 mvPosition = viewMatrix * vec4(position + s * aLine.x * aLine.y * 0.5, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    vSide = aLine.x; vA = aLine.z; vWarm = aLine.w;
    #include <fog_vertex>
  }
`;
const FRAG = /* glsl */`
  uniform vec3 uIvory; uniform vec3 uGold; uniform vec3 uAmber; uniform float uTime;
  varying float vSide; varying float vA; varying float vWarm;
  #include <common>
  #include <fog_pars_fragment>
  void main() {
    float d = abs(vSide);
    float core = 1.0 - smoothstep(0.16, 0.30, d);
    float halo = exp(-d * d * 7.0) * 0.48;
    // bright core with a warm umber edge, so the line reads on pale sand as well as against the sky
    vec3 lit = mix(mix(uGold, uAmber, vWarm), uIvory * 1.15, (1.0 - 0.6 * vWarm));
    vec3 col = mix(uAmber * 0.50, lit, core);
    float a = (core + halo) * vA;
    if (a < 0.004) discard;
    gl_FragColor = vec4(col, min(a, 1.0));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

class Lines {
  constructor(counts) {
    this.counts = counts;                         // points per polyline
    const total = counts.reduce((a, b) => a + b, 0);
    this.P = new Float32Array(total * 2 * 3); this.D = new Float32Array(total * 2 * 3); this.L = new Float32Array(total * 2 * 4);
    const idx = []; let base = 0; this.starts = [];
    for (const c of counts) {
      this.starts.push(base);
      for (let i = 0; i < c - 1; i++) { const a = (base + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      base += c;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3));
    g.setAttribute('aDir', new THREE.BufferAttribute(this.D, 3));
    g.setAttribute('aLine', new THREE.BufferAttribute(this.L, 4));
    g.setIndex(idx);
    this.geo = g;
  }
  /** Point j of polyline k. */
  set(k, j, x, y, z, dx, dy, dz, w, a, warm) {
    const i = (this.starts[k] + j) * 2;
    for (let s = 0; s < 2; s++) {
      const v = i + s;
      this.P[v * 3] = x; this.P[v * 3 + 1] = y; this.P[v * 3 + 2] = z;
      this.D[v * 3] = dx; this.D[v * 3 + 1] = dy; this.D[v * 3 + 2] = dz;
      this.L[v * 4] = s ? 1 : -1; this.L[v * 4 + 1] = w; this.L[v * 4 + 2] = a; this.L[v * 4 + 3] = warm;
    }
  }
  commit() { for (const n of ['position', 'aDir', 'aLine']) this.geo.attributes[n].needsUpdate = true; }
}

export class Waveform {
  constructor() {
    this.state = 'body'; this.t = 0; this.presence = 0; this.time = 0;
    // polylines: 0 main trace, 1-2 a double helix, 3 axis, 4.. contour rings that swell as the wave passes through
    this.lines = new Lines([N, N, N, N, ...new Array(RINGS).fill(RP + 1)]);
    const fogU = THREE.UniformsLib.fog;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uIvory: { value: new THREE.Color('#fff5e1') }, uGold: { value: new THREE.Color('#f4cd7c') }, uAmber: { value: new THREE.Color('#e0902e') }, uTime: { value: 0 },
        fogColor: fogU.fogColor, fogDensity: fogU.fogDensity, fogNear: fogU.fogNear, fogFar: fogU.fogFar },
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true,
    });
    this.mesh = new THREE.Mesh(this.lines.geo, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 30; this.mesh.visible = false; this.mesh.name = 'waveform';
    // the heart: a small bright core where the body was
    this.core = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color('#fff2d0') }, uG: { value: new THREE.Color('#f2b452') } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0) + vec4(position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)), 0.0, 0.0)); }',
      fragmentShader: `uniform float uA; uniform vec3 uC; uniform vec3 uG; varying vec2 vUv;
        void main() { float r = length(vUv); float a = (exp(-r * r * 26.0) + 0.35 * exp(-r * r * 5.0)) * uA; if (a < 0.004) discard;
          gl_FragColor = vec4(mix(uG, uC, exp(-r * r * 30.0)), min(a, 1.0));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false,
    }));
    this.core.renderOrder = 31; this.core.visible = false; this.core.frustumCulled = false;
    // light on the ground under it
    const pool = new THREE.PlaneGeometry(1, 1); pool.rotateX(-Math.PI / 2);
    this.pool = new THREE.Mesh(pool, new THREE.ShaderMaterial({
      uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color('#ffcf7a') } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uA; uniform vec3 uC; varying vec2 vUv;
        void main() { float r = length(vUv); float a = (1.0 - smoothstep(0.0, 1.0, r)); a = a * a * uA; if (a < 0.003) discard; gl_FragColor = vec4(uC, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }));
    this.pool.visible = false; this.pool.renderOrder = 28;
    this.group = new THREE.Group(); this.group.name = 'phase-shift'; this.group.add(this.mesh, this.core, this.pool);

    this.hist = [];               // anchor positions, newest first
    this.anchor = new THREE.Vector3(); this.fwd = new THREE.Vector3(0, 0, 1);
    this.spine = Array.from({ length: N }, () => new THREE.Vector3()); this.tan = Array.from({ length: N }, () => new THREE.Vector3());
    this._a = new THREE.Vector3(); this._b = new THREE.Vector3(); this._n = new THREE.Vector3();
    this.markD = 0;
  }

  get active() { return this.state !== 'body'; }
  get isWave() { return this.state === 'wave'; }

  /** The form button. Returns true if something started. */
  toggle(c) {
    if (this.state === 'body' && c.state === 'ground') { this.state = 'pulse'; this.t = 0; c.locked = true; if (this.onPhase) this.onPhase('out'); return true; }
    if (this.state === 'wave') { this.state = 'gather'; this.t = 0; c.locked = true; if (this.onPhase) this.onPhase('in'); return true; }
    return false;
  }

  /** Back to the body at once (rebuilds, teleports). */
  reset(ch, c) {
    this.state = 'body'; this.presence = 0; this.hist.length = 0;
    ch.group.visible = true; for (const e of ch.eyes) e.visible = true;
    ch.uniforms.uPhase.value.set(-10, 0, -10, 0);
    if (c) { c.locked = false; c.setWave(false); }
    this.mesh.visible = this.core.visible = this.pool.visible = false;
  }

  update(dt, ch, c, collision) {
    this.time += dt; this.t += dt;
    const U = ch.uniforms.uPhase.value;
    const eyes = (on) => { for (const e of ch.eyes) e.visible = on; };
    switch (this.state) {
      case 'pulse': {                                  // a band of light climbs through him
        const k = clamp01(this.t / T_PULSE);
        U.set(-0.08 + 1.2 * k * k * (3 - 2 * k), 1.1, -10, 0);
        ch.flash = Math.max(ch.flash, 0.15 * k);
        if (k >= 1) { this.state = 'dissolve'; this.t = 0; this.hist.length = 0; }
        break;
      }
      case 'dissolve': {                               // ...and a second one, behind which he is light
        const k = clamp01(this.t / T_DISSOLVE), e = k * k * (3 - 2 * k), f = -0.05 + 1.15 * e;
        U.set(f + 0.04, 1.0, f, 1);
        eyes(f < 0.9);
        this.presence = e;
        if (k >= 1) { this.state = 'wave'; this.t = 0; ch.group.visible = false; c.locked = false; c.setWave(true); U.set(-10, 0, -10, 0); }
        break;
      }
      case 'gather': {
        const k = clamp01(this.t / T_GATHER);
        this.presence = 1 - k * k;
        if (k >= 1) {
          this.state = 'reform'; this.t = 0; c.setWave(false);
          ch.group.visible = true; eyes(false); U.set(1.1, 1.0, 1.1, 1);
          ch.flash = Math.max(ch.flash, 0.6);
          if (this.onPhase) this.onPhase('formed');
        }
        break;
      }
      case 'reform': {                                 // poured back in from the crown down
        const k = clamp01(this.t / T_REFORM), e = 1 - Math.pow(1 - k, 2.2), f = 1.08 - 1.15 * e;
        U.set(f - 0.03, 1.0, f, 1);
        eyes(f < 0.9);
        this.presence = 0;
        if (k >= 1) { this.state = 'body'; c.locked = false; U.set(-10, 0, -10, 0); ch.landingWave(0.5); }
        break;
      }
    }
    if (this.presence <= 0.001 && this.state !== 'wave') { this.mesh.visible = this.core.visible = this.pool.visible = false; return; }
    this._draw(dt, c, collision);
  }

  _path(s, out) {
    // s < 0: ahead of the anchor, along the heading; s > 0: back along the way it came
    const H = this.hist;
    if (s <= 0 || H.length < 2) return out.copy(this.anchor).addScaledVector(this.fwd, -s);
    let acc = 0;
    for (let i = 0; i < H.length - 1; i++) {
      const a = H[i], b = H[i + 1], d = a.distanceTo(b);
      if (acc + d >= s) return out.copy(a).lerp(b, (s - acc) / Math.max(d, 1e-5));
      acc += d;
    }
    const last = H[H.length - 1], prev = H[H.length - 2];
    const dir = this._n.subVectors(last, prev); const dl = dir.length();
    if (dl > 1e-4) dir.multiplyScalar(1 / dl); else dir.copy(this.fwd).negate();
    return out.copy(last).addScaledVector(dir, s - acc);
  }

  _draw(dt, c, collision) {
    const time = this.time, pres = this.presence;
    const g = c.pos.y;
    const bob = Math.sin(time * 2.1) * 0.04;
    this.anchor.set(c.pos.x, g + HOVER * (0.6 + 0.4 * pres) + bob, c.pos.z);
    this.fwd.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
    const H = this.hist;
    if (!H.length || H[0].distanceTo(this.anchor) > 0.05) { H.unshift(this.anchor.clone()); if (H.length > 90) H.pop(); }
    else H[0].copy(this.anchor);
    // the trail is trimmed so it never trails further than the wave is long
    let acc = 0; for (let i = 0; i < H.length - 1; i++) { acc += H[i].distanceTo(H[i + 1]); if (acc > BEHIND + 0.5) { H.length = i + 2; break; } }

    const L = this.lines, spd = c.speed;
    const ahead = AHEAD * pres, behind = BEHIND * pres, span = ahead + behind;
    for (let i = 0; i < N; i++) this._path(-ahead + span * (i / (N - 1)), this.spine[i]);
    for (let i = 0; i < N; i++) {
      const a = this.spine[Math.max(0, i - 1)], b = this.spine[Math.min(N - 1, i + 1)];
      this.tan[i].subVectors(a, b); const l = this.tan[i].length(); if (l > 1e-5) this.tan[i].multiplyScalar(1 / l); else this.tan[i].copy(this.fwd);
    }
    const omega = 8 + spd * 1.1, amp = AMP * (1 + 0.12 * Math.sin(time * 1.9)) * (0.8 + 0.04 * spd) * pres;
    const up = this._a, lat = this._b;
    const frame = (t) => {                           // up and across, perpendicular to the path
      up.set(-t.x * t.y, 1 - t.y * t.y, -t.z * t.y); const ul = up.length(); if (ul > 1e-4) up.multiplyScalar(1 / ul); else up.set(1, 0, 0);
      lat.crossVectors(t, up);
    };
    const ringEvery = (N - 1) / (RINGS + 1);
    let ri = 0;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), s = -ahead + span * u;
      const env = Math.pow(Math.sin(Math.PI * u), 1.3);
      const arg = (s / LAMBDA) * Math.PI * 2 + time * omega;
      const p = this.spine[i], t = this.tan[i];
      frame(t);
      const fade = Math.min(1, env * 3) * pres;
      // main trace: a plain sine in the vertical plane (reads from the side)
      const y0 = Math.sin(arg) * amp * env;
      L.set(0, i, p.x + up.x * y0, p.y + up.y * y0, p.z + up.z * y0, t.x, t.y, t.z, 0.048, 0.95 * fade, 0.12);
      // double helix around it (reads from behind as turning rings)
      const hr = 0.78 * amp * env, th = arg * 0.5 + time * 2.0;
      for (let k = 0; k < 2; k++) {
        const a = th + k * Math.PI, cx = Math.cos(a) * hr, sx = Math.sin(a) * hr;
        L.set(1 + k, i, p.x + up.x * cx + lat.x * sx, p.y + up.y * cx + lat.y * sx, p.z + up.z * cx + lat.z * sx, t.x, t.y, t.z, 0.026, 0.62 * fade, k ? 0.85 : 0.5);
      }
      L.set(3, i, p.x, p.y, p.z, t.x, t.y, t.z, 0.012, 0.28 * fade, 0.6);
      // contour rings: a cross-section of the wave, swelling and narrowing as the pulse travels through
      if (ri < RINGS && i >= Math.round((ri + 1) * ringEvery)) {
        const rr = amp * env * (0.50 + 0.50 * Math.sin(arg - 0.6)) + 0.015 * pres;
        const ra = (0.35 + 0.45 * Math.max(0, Math.sin(arg - 0.6))) * fade;
        for (let j = 0; j <= RP; j++) {
          const ph = (j / RP) * Math.PI * 2, cu = Math.cos(ph), su = Math.sin(ph);
          L.set(4 + ri, j, p.x + (up.x * cu + lat.x * su) * rr, p.y + (up.y * cu + lat.y * su) * rr, p.z + (up.z * cu + lat.z * su) * rr,
            -up.x * su + lat.x * cu, -up.y * su + lat.y * cu, -up.z * su + lat.z * cu, 0.022, ra, 0.35);
        }
        ri++;
      }
    }
    L.commit();
    this.mesh.visible = true;
    // heart and ground light
    const beat = 0.85 + 0.15 * Math.pow(Math.max(0, Math.sin(time * 5.2)), 6);
    this.core.visible = true; this.core.position.copy(this.anchor); this.core.scale.setScalar(0.34 * (0.4 + 0.6 * pres) * beat);
    this.core.material.uniforms.uA.value = Math.min(1, 1.4 * pres);
    const gh = collision.groundHeight(c.pos.x, c.pos.z, c.pos.y + 0.3);
    const lift = this.anchor.y - gh;
    this.pool.visible = true; this.pool.position.set(c.pos.x, gh + 0.03, c.pos.z);
    this.pool.scale.set(2.4, 1, 2.4); this.pool.rotation.y = c.yaw;
    this.pool.material.uniforms.uA.value = 0.20 * pres * (1 - clamp01((lift - 1) / 3));
    // the wave writes a faint trace into the ground as it passes
    if (this.state === 'wave' && this.prints && c.airTime < 0.05) {
      this.markD += spd * dt;
      if (this.markD > 0.55) { this.markD = 0; this.prints.place(c.pos.x, gh, c.pos.z, c.yaw, 0, 'stone', 0.34, 0.16); }
    }
  }
}
