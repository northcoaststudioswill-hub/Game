// What moves and sounds at the pit-head (../rest.js): the water standing in the settling tank (rippled by the wind,
// ringing out in circles where he lays his hand, cloudy with slip until the clay settles), the light the settled
// clay keeps once it has taken the tank's note (up through the water, thrown on the pad round the tank in moving
// bright lines, a point light over it), his own print coming up in the clay, the Ouren's cords on the sheer-legs
// stirring in the wind, sand lifted off the windbreak in the gusts, and a soft bed of sound. Beyond a few strides the
// cords and the sand keep still; beyond the level nothing here is drawn at all (rest.js hides the group).

import { Lamp } from '../../render/lamps.js';
import * as THREE from 'three';
import { glowSprite } from '../../gameplay/lightLines.js';
import { FY, FOCUS, HAND, TANK, SHEERS, dotTexture } from './build.js';

const GRAINS = 48;
export const NOTE = 146.83;            // the tank's note (D3), and the partials of a struck stone basin of water
const PARTIALS = [[1, 0.07, 5.5], [2.76, 0.03, 3.0], [5.4, 0.012, 1.4], [8.93, 0.005, 0.7]];

/** The water: ripples (rings going out from where it was touched, and the wind's small running waves), the slip
 *  clouding it, the sky in it by day, and the light of the clay under it once that is awake. */
function waterMaterial(hw, hd) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uT: { value: 0 }, uTurb: { value: 1 }, uStir: { value: 0 }, uGlow: { value: 0 }, uNight: { value: 0 }, uGust: { value: 0 },
      uHand: { value: new THREE.Vector2() }, uHalf: { value: new THREE.Vector2(hw, hd) },
      uRing: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 9, 0)) },
      uSlip: { value: new THREE.Color('#9a8064') }, uDeep: { value: new THREE.Color('#4d4538') }, uSky: { value: new THREE.Color('#d3e2e2') }, uLight: { value: new THREE.Color('#fff0d4') },
    },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT; uniform float uTurb; uniform float uStir; uniform float uGlow; uniform float uNight; uniform float uGust;
      uniform vec2 uHand; uniform vec2 uHalf; uniform vec4 uRing[4]; uniform vec3 uSlip; uniform vec3 uDeep; uniform vec3 uSky; uniform vec3 uLight;
      varying vec2 vP;
      float wav(vec2 p) {
        float s = 0.0;
        for (int i = 0; i < 4; i++) {
          vec4 r = uRing[i];
          if (r.w > 0.0) {
            float d = length(p - r.xy), c = 0.34 * r.z, w = 0.045 + 0.1 * r.z, e = (d - c) / w;
            s += r.w * exp(-r.z * 0.8) * exp(-e * e) * sin((d - c) * 70.0);
          }
        }
        float g = 0.12 + 0.9 * uGust;
        return s + g * 0.18 * sin(p.x * 41.0 - uT * 6.0 + sin(p.y * 23.0 + uT * 1.3) * 1.7) * (0.6 + 0.4 * sin(p.y * 29.0 + p.x * 7.0 - uT * 2.6));
      }
      void main() {
        vec2 p = vP;
        float e = 0.006, h = wav(p);
        vec2 gr = vec2(wav(p + vec2(e, 0.0)) - h, wav(p + vec2(0.0, e)) - h) / e * 0.004;
        float cloud = clamp(uTurb + uStir * exp(-dot(p - uHand, p - uHand) / 0.06), 0.0, 1.0);
        float dayL = 1.0 - 0.82 * uNight;
        vec3 col = mix(uDeep, uSlip, cloud) * dayL;
        float sk = 0.5 + 0.5 * clamp(gr.x * 0.8 - gr.y * 0.5, -1.0, 1.0);
        col += uSky * dayL * (0.05 + 0.24 * pow(sk, 6.0));
        vec2 q = p + gr * 0.35;
        float ca = 0.55 + 0.45 * sin(q.x * 31.0 + sin(q.y * 17.0 + uT * 0.6) * 2.0 + uT * 0.4) * sin(q.y * 37.0 + sin(q.x * 13.0 - uT * 0.5) * 2.0);
        vec2 ed = uHalf - abs(p);
        float edge = smoothstep(0.0, 0.25, min(ed.x, ed.y));
        float gl = uGlow * (1.0 - cloud * 0.85) * (0.35 + 0.65 * edge) * ca;
        col += uLight * gl * (0.25 + 0.9 * uNight);
        float a = clamp(mix(0.5, 0.95, cloud) + gl * 0.25, 0.0, 1.0);
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
}

/** The light thrown up out of the tank onto the pad round it: bright lines wandering slowly, as off water, strongest
 *  at the tank's foot. Additive, so it only ever brightens. */
function causticMaterial(hw, hd) {
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uA: { value: 0 }, uHalf: { value: new THREE.Vector2(hw, hd) }, uC: { value: new THREE.Color('#fff0d4') } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT; uniform float uA; uniform vec2 uHalf; uniform vec3 uC; varying vec2 vP;
      void main() {
        vec2 d = max(abs(vP) - uHalf, 0.0);
        float r = length(d), fall = exp(-r * 1.5) * smoothstep(0.0, 0.08, r + 0.001);
        vec2 q = vP * 3.2;
        for (int i = 0; i < 2; i++) q += 0.45 * vec2(sin(q.y * 1.7 + uT * 0.55 + float(i) * 1.3), cos(q.x * 1.4 - uT * 0.47 + float(i) * 2.1));
        float c = pow(1.0 - abs(sin(q.x) * sin(q.y)), 7.0);
        float a = uA * fall * (0.25 + 0.75 * c);
        if (a < 0.002) discard;
        gl_FragColor = vec4(uC * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
}

export class RestFx {
  constructor(rest, group) {
    this.rest = rest; const B = rest.built, Wt = B.water;
    this.t = 0; this.gust = 0; this.settle = rest.lit ? 1 : 0; this.stir = 0; this.wakeT = -1; this.lap = 0;
    this.hand = new THREE.Vector2(TANK.x + HAND.lx - Wt.x, TANK.z + HAND.lz - Wt.z);
    // the light the settled clay gives up through the water (always in the scene, so turning it up never recompiles a material)
    this.light = new Lamp(0xffeed4, 0, 9, 1.6); this.light.castShadow = false;
    this.light.position.set(Wt.x, FY + 0.62, Wt.z); group.add(this.light);
    // the water
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(Wt.hw * 2, Wt.hd * 2, 1, 1).rotateX(-Math.PI / 2), waterMaterial(Wt.hw, Wt.hd));
    wm.position.set(Wt.x, Wt.y, Wt.z); wm.renderOrder = 3; wm.name = 'pits-rest-water'; group.add(wm); this.water = wm;
    this.rings = [0, 1, 2, 3].map(() => ({ x: 0, z: 0, age: 9, amp: 0 })); this.ringNext = 0;
    // the light on the pad round the tank
    const cp = new THREE.Mesh(new THREE.PlaneGeometry(Wt.hw * 2 + 3.2, Wt.hd * 2 + 3.2).rotateX(-Math.PI / 2), causticMaterial(TANK.hx, TANK.hz));
    cp.position.set(TANK.x, FY + 0.022, TANK.z); cp.renderOrder = 2; cp.visible = false; cp.name = 'pits-rest-caustics'; group.add(cp); this.caustics = cp;
    // a soft glow over the water after dark
    this.glow = glowSprite('#fff7e6', '#e9dcc0'); this.glow.position.set(Wt.x, Wt.y + 0.18, Wt.z); this.glow.scale.setScalar(2.2); this.glow.visible = false; group.add(this.glow);
    // before the first rest, a little light at the water's edge where the prints are, when he is near
    this.cue = glowSprite('#fff4dc', '#d9c49a'); this.cue.position.set(FOCUS.x, FOCUS.y + 0.04, FOCUS.z); this.cue.scale.setScalar(0.42); this.cue.visible = false; group.add(this.cue);
    // the cords on the sheer-legs: the one hung over the capstone's groove, out over the drop, a clay toggle at its
    // end; and the loose end of the tie round the leg, with a few fired beads on it. Pendulums the wind leans on.
    {
      const H = SHEERS, g0 = B.groove, tie = B.tie;
      this.cords = {
        K: [
          { x: g0.x + H.ux * 0.15, y: g0.y - 0.05, z: g0.z + H.uz * 0.15, len: 1.5, ax: 0, az: 0, vx: 0, vz: 0, beads: [[1.5, 'toggle']] },
          { x: tie.x, y: tie.y, z: tie.z, len: 0.3, ax: 0, az: 0, vx: 0, vz: 0, beads: [[0.2, 0], [0.225, 1], [0.25, 2], [0.272, 3], [0.293, 4]] },
        ],
        m: new THREE.Matrix4(), q: new THREE.Quaternion(), d: new THREE.Vector3(), down: new THREE.Vector3(0, -1, 0), p: new THREE.Vector3(), s: new THREE.Vector3(1, 1, 1),
      };
      const nB = this.cords.K.reduce((s, k) => s + k.beads.length, 0);
      const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0105, 6, 4).scale(1, 0.8, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45 }), nB);
      const strands = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0035, 0.0035, 1, 3, 1).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: '#6f5a42', roughness: 1 }), this.cords.K.length);
      const cc = new THREE.Color(), BEADS = ['#dcbd93', '#6d9b96', '#c9a35c', '#ad6a48', '#e3d6bd'];
      let b = 0; for (const k of this.cords.K) { k.b0 = b; k.f = 1 / Math.sqrt(k.len); for (const [, kind] of k.beads) beads.setColorAt(b++, cc.set(kind === 'toggle' ? '#b98a64' : BEADS[kind])); }
      beads.castShadow = strands.castShadow = false; beads.frustumCulled = strands.frustumCulled = false;
      beads.name = 'pits-rest-beads'; strands.name = 'pits-rest-strands'; group.add(beads, strands);
      this.cords.beads = beads; this.cords.strands = strands;
    }
    // sand lifted off the windbreak's top and the drifts on the wind's side in a gust, and carried off east
    {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(GRAINS * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(GRAINS * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.022, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.visible = false; pts.name = 'pits-rest-sand'; group.add(pts);
      this.sand = { pts, acc: 0, next: 0, age: new Float32Array(GRAINS).fill(9), life: new Float32Array(GRAINS).fill(1), x: new Float32Array(GRAINS), y: new Float32Array(GRAINS), z: new Float32Array(GRAINS), vx: new Float32Array(GRAINS), vy: new Float32Array(GRAINS), vz: new Float32Array(GRAINS) };
    }
    this.snd = { ready: false, t: 0, notes: [], click: 0, lastSide: 0, hiss: 0 };
    this.mineA = rest.lit ? 1 : 0;
    this._cord(0.016);
    this._v = new THREE.Vector3();
  }

  /** He has laid his hand in it: rings go out from it, the slip comes up round his hand; the tank rings. The first
   *  time the whole tank clouds and then settles, and the clay keeps the note. */
  burst(first) {
    this._ring(this.hand.x, this.hand.y, 1.0);
    this.stir = 1;
    if (first) { this.settle = 0; this.wakeT = 0; }
    // two drops off his fingers as he lifts his hand out
    this.snd.notes.push({ t: 0, k: 'ring', first }, { t: 1.25, k: 'drip' }, { t: 1.7, k: 'drip' });
  }

  _ring(x, z, amp) { const r = this.rings[this.ringNext]; this.ringNext = (this.ringNext + 1) % 4; r.x = x; r.z = z; r.age = 0; r.amp = amp; }

  /** glow: 0..1 how much light the settled clay holds; d: his distance from the tank; night 0..1; gust 0..1+; near:
   *  close enough for the fine motion (the cords, the sand). */
  update(dt, glow, d, night, gust, sound, near) {
    this.t += dt; const t = this.t, lit = this.rest.lit;
    this.gust += (gust - this.gust) * Math.min(1, dt * 2);
    if (this.wakeT >= 0) this.wakeT += dt;
    // the slip settling: slowly, after a moment's stir; the stir round his hand thins sooner
    if (lit && (this.wakeT < 0 || this.wakeT > 1.4)) this.settle = Math.min(1, this.settle + dt * 0.16);
    this.stir = Math.max(0, this.stir - dt * 0.35);
    const turb = 1 - 0.88 * this.settle;
    // the rings, and the drops off his hand making their own small ones
    for (const r of this.rings) if (r.amp > 0) { r.age += dt; if (r.age > 6) r.amp = 0; }
    const U = this.water.material.uniforms;
    U.uT.value = t; U.uTurb.value = turb; U.uStir.value = this.stir * 0.6; U.uGlow.value = glow; U.uNight.value = night; U.uGust.value = this.gust;
    U.uHand.value.copy(this.hand);
    this.rings.forEach((r, i) => U.uRing.value[i].set(r.x, r.z, r.age, r.amp));
    // the light: it breathes a little with the water's movement, more after dark
    const flick = 0.93 + 0.05 * Math.sin(t * 1.9 + Math.sin(t * 0.7) * 2) + 0.04 * this.gust * Math.sin(t * 7.3);
    const k = glow * (1 - 0.6 * turb) * flick;
    this.light.intensity = k * (0.5 + 5.5 * night);
    this.caustics.visible = k > 0.01 && d < 60;
    if (this.caustics.visible) { const u = this.caustics.material.uniforms; u.uT.value = t; u.uA.value = k * (0.05 + 0.4 * night); }
    this.glow.visible = k > 0.01 && night > 0.05;
    if (this.glow.visible) this.glow.material.uniforms.uA.value = k * 0.22 * night;
    // the water's cue before the first rest
    const cueA = !lit ? Math.max(0, Math.min(1, (10 - d) / 7)) * (0.12 + 0.07 * Math.sin(t * 1.6)) : 0;
    this.cue.visible = cueA > 0.005; if (this.cue.visible) this.cue.material.uniforms.uA.value = cueA;
    // his print: it comes up as the slip clears off it
    const M = this.rest.built.mine;
    if (lit) { this.mineA = Math.min(1, this.mineA + dt * 0.8); M.visible = this.rest._fineOn !== false; M.material.opacity = 0.85 * this.mineA; } else if (M.visible) M.visible = false;

    if (near) { this._cord(dt); this._sand(dt); } else this.sand.pts.visible = false;
    // what is due of the touch: the tank's voice, and the drops off his fingers (each a small ring of its own)
    const due = [];
    for (const n of this.snd.notes) { n.t -= dt; if (n.t <= 0) due.push(n); }
    if (due.length) this.snd.notes = this.snd.notes.filter((n) => n.t > 0);
    for (const n of due) if (n.k === 'drip') this._ring(this.hand.x + (Math.random() - 0.5) * 0.06, this.hand.y + 0.05, 0.35);
    this._sound(dt, glow, d, night, sound, due);
  }

  /** The cords: each a pendulum leaning east on the wind; the tie's beads click on the leg in a hard gust. */
  _cord(dt) {
    const Q = this.cords, g = this.gust, t = this.t;
    let swing = 0, b = 0;
    Q.K.forEach((k, i) => {
      const push = (0.05 + g * 0.45) * (0.8 + 0.2 * Math.sin(t * 2.1 + i * 1.7) * Math.sin(t * 0.8 + i));
      const st = 14 * k.f;
      k.vx += (-st * (k.ax - push) - 1.6 * k.vx) * dt; k.ax += k.vx * dt;
      k.vz += (-st * (k.az - 0.2 * push * Math.sin(t * 1.3 + i)) - 1.6 * k.vz) * dt; k.az += k.vz * dt;
      if (i === 1) swing = Math.abs(k.ax);
      Q.d.set(Math.sin(k.ax), -Math.cos(k.ax) * Math.cos(k.az), Math.sin(k.az)).normalize();
      Q.q.setFromUnitVectors(Q.down, Q.d); Q.s.set(1, k.len, 1);
      Q.m.compose(Q.p.set(k.x, k.y, k.z), Q.q, Q.s); Q.strands.setMatrixAt(i, Q.m); Q.s.set(1, 1, 1);
      for (const [dd, kind] of k.beads) {
        const lag = 1 + 0.2 * dd / k.len, ax = k.ax * lag, az = k.az * lag;
        Q.p.set(k.x + Math.sin(ax) * dd, k.y - dd * Math.cos(ax) * Math.cos(az), k.z + Math.sin(az) * dd);
        if (kind === 'toggle') { Q.s.set(1.5, 3.2, 1.5); Q.m.compose(Q.p, Q.q, Q.s); Q.s.set(1, 1, 1); } else Q.m.makeTranslation(Q.p.x, Q.p.y, Q.p.z);
        Q.beads.setMatrixAt(b++, Q.m);
      }
    });
    Q.beads.instanceMatrix.needsUpdate = true; Q.strands.instanceMatrix.needsUpdate = true;
    const side = swing > 0.32 ? 1 : 0; if (side && !this.snd.lastSide) this.snd.click = 1; this.snd.lastSide = side;
  }

  /** Sand off the windbreak's top in a gust: a few grains at a time, carried off east, falling as the gust drops. */
  _sand(dt) {
    const S = this.sand, top = this.rest.built.windTop, g = this.gust;
    S.acc += dt * Math.max(0, g - 0.3) * 40;
    while (S.acc > 1) {
      S.acc -= 1; const i = S.next; S.next = (S.next + 1) % GRAINS;
      const o = top[Math.floor(Math.random() * top.length)];
      S.x[i] = o.x + (Math.random() - 0.5) * 0.3; S.y[i] = o.y + Math.random() * 0.04; S.z[i] = o.z + (Math.random() - 0.5) * 0.3;
      S.vx[i] = 1.4 + g * 2 + Math.random(); S.vy[i] = 0.3 + Math.random() * 0.4; S.vz[i] = (Math.random() - 0.5) * 0.4;
      S.age[i] = 0; S.life[i] = 0.7 + Math.random() * 0.9;
      if (Math.random() < 0.15) this.snd.hiss = 1;
    }
    const Pp = S.pts.geometry.attributes.position.array, Cc = S.pts.geometry.attributes.color.array;
    let any = false;
    for (let i = 0; i < GRAINS; i++) {
      const a = S.age[i] += dt, L = S.life[i];
      if (a >= L) { Cc[i * 4 + 3] = 0; continue; }
      any = true;
      S.vy[i] -= dt * 1.6; S.x[i] += S.vx[i] * dt; S.y[i] = Math.max(FY + 0.01, S.y[i] + S.vy[i] * dt); S.z[i] += S.vz[i] * dt;
      Pp[i * 3] = S.x[i]; Pp[i * 3 + 1] = S.y[i]; Pp[i * 3 + 2] = S.z[i];
      Cc[i * 4] = 0.86; Cc[i * 4 + 1] = 0.76; Cc[i * 4 + 2] = 0.6; Cc[i * 4 + 3] = Math.min(1, a * 8) * (1 - a / L) * 0.8;
    }
    S.pts.visible = any;
    if (any) { S.pts.geometry.attributes.position.needsUpdate = true; S.pts.geometry.attributes.color.needsUpdate = true; }
  }

  /** He is out of earshot (rest.js stops updating us): let the loops fall silent. */
  quiet(sound) {
    const s = this.snd;
    if (s.ready && sound && sound.ctx) { const now = sound.ctx.currentTime; s.lapG.g.gain.setTargetAtTime(0, now, 0.5); s.hum.g.gain.setTargetAtTime(0, now, 0.5); }
  }

  /** The tank's voice when he lays his hand in it: a struck stone basin, long and low, the water plashing; the drops
   *  off his fingers; the first time, the hiss of the slip going down. Under it a bed: the water lapping at the
   *  tank's walls in the wind, and once the clay holds the note, the note itself, very quietly, close by. */
  _sound(dt, glow, d, night, sound, due) {
    const s = this.snd;
    if (!sound || !sound.ready || !sound.ctx || !sound._out || typeof sound.ctx.createBufferSource !== 'function') return;
    const ctx = sound.ctx;
    if (!s.ready) {
      const src = ctx.createBufferSource(); src.buffer = sound.brown; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 380; f.Q.value = 1.2;
      const g = ctx.createGain(); g.gain.value = 0; src.connect(f); f.connect(g); g.connect(sound.master); src.start(0, Math.random() * 1.9);
      s.lapG = { f, g };
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = NOTE;
      const hg = ctx.createGain(); hg.gain.value = 0; o.connect(hg); hg.connect(sound.master); o.start(0);
      s.hum = { o, g: hg };
      s.ready = true;
    }
    s.t -= dt;
    if (s.t <= 0) {
      s.t = 0.2;
      const near = 1 / (1 + Math.max(0, d - 1.5) / 2.2), now = ctx.currentTime;
      s.lapG.g.gain.setTargetAtTime(near * (0.008 + 0.03 * this.gust), now, 0.4);
      s.lapG.f.frequency.setTargetAtTime(320 + 160 * this.gust, now, 0.6);
      s.hum.g.gain.setTargetAtTime(glow * near * near * (0.002 + 0.006 * night), now, 0.8);
    }
    const P = this._v;
    for (const n of due) {
      if (n.k === 'ring') {
        const o = sound._out(P.set(FOCUS.x, FOCUS.y, FOCUS.z), 0.7);
        if (o) {
          for (const [k, g, dur] of PARTIALS) sound._tone(o, { freq: NOTE * k, dur, gain: g, attack: 0.004 });
          sound._noise(o, { dur: 0.3, type: 'bandpass', freq: 700, q: 0.8, gain: 0.08, brown: true });
          if (n.first) sound._noise(o, { t: 0.9, dur: 4.5, type: 'highpass', freq: 2600, q: 0.7, gain: 0.006, attack: 1.4 });
        }
      } else {
        const o = sound._out(P.set(FOCUS.x, FOCUS.y, FOCUS.z), 0.4);
        if (o) { sound._tone(o, { freq: 1250 + Math.random() * 300, glide: 1.7, dur: 0.07, gain: 0.02, attack: 0.002 }); sound._noise(o, { dur: 0.02, type: 'bandpass', freq: 2400, q: 2, gain: 0.02 }); }
      }
    }
    if (d > 20) { s.click = 0; s.hiss = 0; return; }
    if (s.click > 0) {
      s.click = 0; const k = this.cords.K[1], o = sound._out(P.set(k.x, k.y - 0.25, k.z), 0.3);
      if (o) for (let j = 0; j < 3; j++) { sound._tone(o, { t: j * 0.05 + Math.random() * 0.02, freq: 2000 + Math.random() * 500, dur: 0.04, gain: 0.014 - j * 0.003, attack: 0.001 }); sound._noise(o, { t: j * 0.05, dur: 0.005, type: 'bandpass', freq: 3000, q: 2, gain: 0.025, attack: 0.0005 }); }
    }
    if (s.hiss > 0 && (s.hissCd = (s.hissCd || 0) - dt) < 0) {
      s.hiss = 0; s.hissCd = 1.5; const o = sound._out(this.rest.built.windTop[2], 0.3);
      if (o) sound._noise(o, { dur: 0.7, type: 'highpass', freq: 3800, q: 0.7, gain: 0.012, attack: 0.15 });
    }
  }
}
