// What moves and sounds at the rest (../rest.js): the warmth in the hearth once it is lit, the light it throws, the
// sparks it lets go, the air wavering over it, the cord and the tie stirring in the wind, and a soft bed of sound.
// All of it costs nothing while he is far off: beyond a few strides the sparks and the cord stop, and beyond the
// view from the stair's head nothing here is drawn at all (rest.js hides the group).

import { Lamp } from '../../render/lamps.js';
import * as THREE from 'three';
import { glowSprite } from '../../gameplay/lightLines.js';
import { FY, HEARTH, STONE, dotTexture } from './build.js';

const EMBERS = 48;

/** The air over the fire: a column that always turns to face the camera, its pattern wavering upward. */
function shimmerMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uA: { value: 0 } },
    vertexShader: `varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 right = normalize(vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]));
        vec3 w = c + right * position.x * length(modelMatrix[0].xyz) + vec3(0.0, 1.0, 0.0) * position.y * length(modelMatrix[1].xyz);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: `uniform float uT; uniform float uA; varying vec2 vUv;
      void main() {
        float x = vUv.x * 2.0 - 1.0;
        float y = vUv.y;
        float edge = (1.0 - x * x) * smoothstep(0.0, 0.18, y) * (1.0 - smoothstep(0.45, 1.0, y));
        float w = sin(y * 23.0 - uT * 5.2 + sin(vUv.x * 9.0 + uT * 1.7) * 1.6) * sin(vUv.x * 13.0 + y * 6.0 - uT * 2.3);
        float a = uA * edge * (0.45 + 0.55 * w);
        if (a < 0.002) discard;
        gl_FragColor = vec4(1.0, 0.94, 0.82, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
}

export class RestFx {
  constructor(rest, group) {
    this.rest = rest; const B = rest.built, H = HEARTH;
    this.t = 0; this.flick = 1; this.swell = 0; this.gust = 0;
    // the light the hearth throws (always in the scene, so turning it up never recompiles a material)
    this.light = new Lamp(0xffa860, 0, 11, 1.7); this.light.position.set(H.x, FY + 0.75, H.z); this.light.castShadow = false;
    group.add(this.light);
    this.glow = glowSprite('#fff0cf', '#ff9a4a'); this.glow.position.set(H.x, FY + 0.3, H.z); this.glow.scale.setScalar(1.3); group.add(this.glow);
    // before it is first lit, the song-stone holds a little light when he is near, the way the road's unsung stones do
    this.cue = glowSprite('#fff1d0', '#e9a35a'); this.cue.position.set(STONE.x, B.stoneTop - 0.12, STONE.z); this.cue.scale.setScalar(0.5); group.add(this.cue);
    // a warm pool on the floor round the fire
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff9b52', alphaMap: dotTexture(32, 1.4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    pool.position.set(H.x, FY + 0.025, H.z); pool.renderOrder = 2; pool.name = 'rest-glow-pool'; group.add(pool); this.pool = pool;
    // the air over it
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), shimmerMaterial());
    sh.position.set(H.x, FY + 0.25, H.z); sh.scale.set(0.85, 1.7, 1); sh.frustumCulled = false; sh.renderOrder = 3; sh.name = 'rest-shimmer'; group.add(sh); this.shimmer = sh;
    // sparks
    {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(EMBERS * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(EMBERS * 4), 4).setUsage(THREE.DynamicDrawUsage));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.045, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.visible = false; pts.name = 'rest-sparks'; group.add(pts);
      this.sparks = { pts, acc: 0, next: 0, age: new Float32Array(EMBERS).fill(9), life: new Float32Array(EMBERS).fill(1), x: new Float32Array(EMBERS), y: new Float32Array(EMBERS), z: new Float32Array(EMBERS), vx: new Float32Array(EMBERS), vy: new Float32Array(EMBERS), vz: new Float32Array(EMBERS), ph: new Float32Array(EMBERS) };
    }
    this.snd = { ready: false, t: 0, crackle: 1, ping: 2, knock: 0, lastSide: 0 };
    this._v = new THREE.Vector3();
  }

  /** The stone has sung and the ash takes it: a lift of sparks and the glow swells for a breath. */
  burst() {
    this.swell = 1;
    for (let i = 0; i < 16; i++) this._spark(1.6);
    this.snd.ping = 0.2;
  }

  _spark(lift = 1) {
    const S = this.sparks, i = S.next; S.next = (S.next + 1) % EMBERS;
    const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (HEARTH.rIn - 0.1);
    S.x[i] = HEARTH.x + Math.sin(a) * r; S.z[i] = HEARTH.z + Math.cos(a) * r; S.y[i] = FY + 0.12 + Math.random() * 0.05;
    S.vx[i] = (Math.random() - 0.5) * 0.25; S.vz[i] = (Math.random() - 0.5) * 0.25; S.vy[i] = (0.45 + Math.random() * 0.6) * lift;
    S.age[i] = 0; S.life[i] = 1.4 + Math.random() * 2.2; S.ph[i] = Math.random() * 9;
  }

  /** warm: 0..1 how much heat the hearth holds; d: his distance from the fire; night 0..1; gust 0..1+. */
  update(dt, warm, d, night, gust, sound, cordNear) {
    this.t += dt; const t = this.t;
    this.gust += (gust - this.gust) * Math.min(1, dt * 2);
    this.swell = Math.max(0, this.swell - dt * 0.4);
    // the flicker: slow breathing, a quicker tremor, and the gusts fanning it up
    const fl = 0.82 + 0.1 * Math.sin(t * 1.3) * Math.sin(t * 0.47 + 1) + 0.06 * Math.sin(t * 7.1 + Math.sin(t * 3.3) * 2) + 0.04 * Math.sin(t * 13.7) + 0.25 * this.gust;
    this.flick = fl; const w = warm * (fl + this.swell * 0.8);
    this.light.intensity = w * (1.6 + 9 * night);
    this.glow.visible = warm > 0.01;
    if (this.glow.visible) { this.glow.material.uniforms.uA.value = w * (0.32 + 0.5 * night); this.glow.scale.setScalar(1.1 + 0.5 * night + this.swell * 0.6); }
    this.pool.visible = warm > 0.01; this.pool.material.opacity = w * (0.05 + 0.24 * night);
    const B = this.rest.built;
    B.cinders.material.emissiveIntensity = w * (1.1 + 1.6 * night) * (0.85 + 0.15 * Math.sin(t * 2.3));
    B.ash.material.emissiveIntensity = w * (0.12 + 0.25 * night);
    B.lining.material.emissiveIntensity = w * (0.35 + 0.9 * night);
    B.marks.emissiveIntensity = warm * (0.25 + 1.1 * night) * (0.9 + 0.1 * fl);
    // the air over it wavers, plainer by day against the bright stone
    this.shimmer.visible = warm > 0.05 && d < 30;
    if (this.shimmer.visible) { const u = this.shimmer.material.uniforms; u.uT.value = t; u.uA.value = warm * (0.07 - 0.035 * night) * (0.8 + 0.4 * this.gust); this.shimmer.scale.y = 1.6 + 0.4 * fl; }
    // the stone's cue before the first rest
    const unlit = !this.rest.lit, cueA = unlit ? Math.max(0, Math.min(1, (10 - d) / 7)) * (0.14 + 0.08 * Math.sin(t * 1.7)) : 0;
    this.cue.visible = cueA > 0.005; if (this.cue.visible) this.cue.material.uniforms.uA.value = cueA;

    if (d < 45) this._sparks(dt, warm, night);
    else this.sparks.pts.visible = false;
    if (cordNear) this._cord(dt);
    this._sound(dt, warm, d, sound);
  }

  _sparks(dt, warm, night) {
    const S = this.sparks;
    // more when a gust fans it, and a little stream of them while it is still waking
    S.acc += dt * warm * (1.6 + 5 * this.gust + 2 * this.swell);
    while (S.acc > 1) { S.acc -= 1; this._spark(1 + this.gust * 0.3); }
    const P = S.pts.geometry.attributes.position.array, Cc = S.pts.geometry.attributes.color.array, wind = 0.25 + this.gust * 1.4;
    let any = false;
    for (let i = 0; i < EMBERS; i++) {
      const a = S.age[i] += dt, L = S.life[i];
      if (a >= L) { Cc[i * 4 + 3] = 0; continue; }
      any = true;
      // they rise, slowing, wander, and are carried off east down the wind
      S.vy[i] *= 1 - dt * 0.5; S.vx[i] += (wind - S.vx[i]) * dt * 0.8;
      S.x[i] += (S.vx[i] + Math.sin(a * 3.1 + S.ph[i]) * 0.12) * dt; S.y[i] += S.vy[i] * dt; S.z[i] += (S.vz[i] + Math.cos(a * 2.7 + S.ph[i]) * 0.12) * dt;
      P[i * 3] = S.x[i]; P[i * 3 + 1] = S.y[i]; P[i * 3 + 2] = S.z[i];
      const k = a / L, tw = 0.75 + 0.25 * Math.sin(a * 17 + S.ph[i]);
      Cc[i * 4] = 1; Cc[i * 4 + 1] = 0.62 - 0.4 * k; Cc[i * 4 + 2] = 0.25 - 0.2 * k;
      Cc[i * 4 + 3] = Math.min(1, a * 6) * (1 - k) * tw * (0.55 + 0.45 * night);
    }
    S.pts.visible = any;
    if (any) { S.pts.geometry.attributes.position.needsUpdate = true; S.pts.geometry.attributes.color.needsUpdate = true; }
  }

  /** The bead cord: two links swinging on the wind, east, and a twist; the loose end of the old tie lifting. */
  _cord(dt) {
    const K = this.rest.built.cord, T = this.rest.built.tie, t = this.t, g = this.gust;
    const push = (0.08 + g * 0.55) * (0.8 + 0.2 * Math.sin(t * 2.3) * Math.sin(t * 0.9 + 1));
    // upper link: a stiff pendulum driven toward the wind's lean; the lower follows it, lagging
    const f1 = -16 * (K.a1 - push) - 2.2 * K.v1, f2 = -20 * (K.a2 - push * 0.6) - 1.6 * K.v2 - f1 * 0.25;
    K.v1 += f1 * dt; K.a1 += K.v1 * dt; K.v2 += f2 * dt; K.a2 += K.v2 * dt;
    K.top.rotation.z = K.a1; K.mid.rotation.z = K.a2 - K.a1;   // (+z swings the foot east, down the wind)
    K.tv += (-6 * (K.tw - 0.35 * Math.sin(t * 0.7) * g) - 1.2 * K.tv) * dt; K.tw += K.tv * dt; K.top.rotation.y = K.tw;
    K.top.rotation.x = 0.06 * Math.sin(t * 1.1) * g;
    // a gust swings the strand hard over: its beads click together
    const side = K.a1 > 0.32 ? 1 : 0; if (side && !this.snd.lastSide) this.snd.knock = 1; this.snd.lastSide = side;
    const lift = 0.2 + g * 1.0 + 0.15 * Math.sin(t * 4.3 + Math.sin(t * 7.7));
    T.v += (-14 * (T.a - lift) - 2 * T.v) * dt; T.a += T.v * dt;
    T.end.rotation.z = Math.min(1.4, T.a); T.end.rotation.x = 0.25 * Math.sin(t * 5.1) * g;
  }

  /** He is out of earshot (rest.js stops updating us): let the loops fall silent. */
  quiet(sound) {
    const s = this.snd;
    if (s.ready && sound && sound.ctx) { const now = sound.ctx.currentTime; s.breath.g.gain.setTargetAtTime(0, now, 0.5); s.hiss.g.gain.setTargetAtTime(0, now, 0.5); }
  }

  /** A soft bed: the hearth's low breath and the hiss of its ash, now and then a crackle or a brick ticking as it warms. */
  _sound(dt, warm, d, sound) {
    const s = this.snd;
    if (!sound || !sound.ready || !sound.ctx || !sound._out || typeof sound.ctx.createBufferSource !== 'function') return;
    const ctx = sound.ctx, H = this._v.set(HEARTH.x, FY + 0.3, HEARTH.z);
    if (!s.ready) {
      const loop = (buf, type, freq, q) => {
        const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
        const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
        const g = ctx.createGain(); g.gain.value = 0;
        src.connect(f); f.connect(g); g.connect(sound.master); src.start(0, Math.random() * 1.9);
        return { f, g };
      };
      s.breath = loop(sound.brown, 'lowpass', 220, 0.7); s.hiss = loop(sound.noise, 'bandpass', 2400, 0.7); s.ready = true;
    }
    // (the loops' levels are set a few times a second, not every frame)
    s.t -= dt;
    if (s.t <= 0) {
      s.t = 0.2;
      const near = warm * 1 / (1 + Math.max(0, d - 1.5) / 2.5), now = ctx.currentTime;
      s.breath.g.gain.setTargetAtTime(near * 0.05 * this.flick, now, 0.35);
      s.breath.f.frequency.setTargetAtTime(180 + 80 * this.gust, now, 0.5);
      s.hiss.g.gain.setTargetAtTime(near * 0.006 * (0.6 + 0.8 * this.gust), now, 0.3);
    }
    if (d > 18) return;
    if (warm > 0.2 && (s.crackle -= dt * (1 + this.gust * 2)) < 0) { s.crackle = 0.5 + Math.random() * 2.5; if (sound.cinderCrackle) sound.cinderCrackle(H); }
    // the brick ticks as it takes the heat: quick while the hearth is waking, rare once it holds
    if (warm > 0.02 && (s.ping -= dt * (warm < 0.95 ? 4 : 0.06)) < 0) {
      s.ping = 0.4 + Math.random() * 1.2;
      const o = sound._out(H, 0.25); if (o) { const f = 2600 + Math.random() * 1500; sound._tone(o, { freq: f, dur: 0.12, gain: 0.02, attack: 0.001 }); sound._noise(o, { dur: 0.004, type: 'highpass', freq: 4000, q: 1, gain: 0.03, attack: 0.0005 }); }
    }
    if (s.knock > 0) {
      s.knock = 0; const K = this.rest.built.cord, o = sound._out(this._v.set(K.x, K.y, K.z), 0.3);
      if (o) for (let k = 0; k < 3; k++) { sound._tone(o, { t: k * 0.05 + Math.random() * 0.02, freq: 1500 + Math.random() * 500, dur: 0.05, gain: 0.02 - k * 0.005, attack: 0.001 }); sound._noise(o, { t: k * 0.05, dur: 0.006, type: 'bandpass', freq: 2600, q: 2, gain: 0.04, attack: 0.0005 }); }
    }
  }
}
