/**
 * Weather and festivals.
 *
 *   rain          about one day in six, for a few hours: streaks around the camera, a grey sky,
 *                 a rain hiss, and the old and the comfortable go indoors (the young don't care).
 *                 The stones darken, puddles fill, and both take a few hours to dry
 *   snow          in the last weeks the same weather falls as snow, and lies; some dry days get a flurry
 *   Lantern Night the fiftieth evening, halfway: the plaza gathers at the Heartwell and lets paper
 *                 lanterns rise. The courier can release one too, and one for each citizen who stopped.
 */
import * as THREE from 'three';
import { makeRng } from '../core/rng.js';
import { HAZE } from './look.js';
import { airMaterial, OUT } from './ambience.js';

export const LANTERN_DAY = 50, LANTERN_START = 20.5, LANTERN_END = 23.5;
const SNOW_DAY = 84; // from here on it falls as snow
const DROPS = 2600, SPLASHES = 320, FLAKES = 1500;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Falling streaks, splashes and flakes: placed in the vertex shader from fixed seeds, wrapped around the camera. */
const STREAK = /* glsl */`attribute vec4 seed; uniform float uTime, uLevel, uPx, uFloor; varying float vA; varying vec3 vRay;
  void main() {
    vec3 box = vec3(24.0, 13.0, 24.0), wind = vec3(2.2, -13.0, 0.6) * (0.85 + 0.3 * seed.w);
    vec3 p = seed.xyz * box + wind * uTime, c = cameraPosition + vec3(0.0, 2.5, 0.0);
    float near = step(fract(seed.w * 7.0), 0.4); box.xz *= mix(1.0, 0.36, near); // a thicker curtain close by
    p = mod(p - c, box) - box * 0.5 + c; p += wind * position.y * 0.034;
    vRay = p - cameraPosition; float l = length(vRay);
    vA = step(fract(seed.w * 3.7), uLevel) * smoothstep(0.35, 1.1, l) * smoothstep(13.0, 7.0, l) * step(uFloor, p.y) * (0.35 + 0.65 * position.y);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }`;
const SPLASH = /* glsl */`attribute vec4 seed; uniform float uTime, uLevel, uPx, uFloor; varying float vA; varying vec3 vRay;
  void main() {
    float t = uTime * 3.2 + seed.w * 9.0, life = fract(t), k = floor(t); vec2 box = vec2(18.0);
    vec2 q = fract(sin((seed.xy + k * 0.017) * vec2(127.1, 311.7)) * 43758.5453) * box; q = mod(q - cameraPosition.xz, box) - box * 0.5 + cameraPosition.xz;
    vec3 p = vec3(q.x, uFloor + 0.02 + life * (1.0 - life) * 0.22, q.y); vRay = p - cameraPosition;
    vA = (1.0 - life) * step(seed.z, uLevel) * smoothstep(9.0, 5.0, length(vRay));
    vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp(uPx * 0.026 * (0.4 + life) / -v.z, 1.0, uPx * 0.012);
  }`;
const FLAKE = /* glsl */`attribute vec4 seed; uniform float uTime, uLevel, uPx, uFloor; varying float vA; varying vec3 vRay;
  void main() {
    vec3 box = vec3(20.0, 9.0, 20.0); float t = uTime;
    vec3 p = seed.xyz * box + vec3(t * 0.55 + sin(t * 0.8 + seed.w * 50.0) * 0.5, -t * (0.75 + 0.5 * seed.w), t * 0.2 + cos(t * 0.7 + seed.x * 50.0) * 0.5), c = cameraPosition + vec3(0.0, 1.5, 0.0);
    p = mod(p - c, box) - box * 0.5 + c; vRay = p - cameraPosition; float l = length(vRay);
    vA = step(fract(seed.w * 3.7), uLevel) * smoothstep(0.4, 1.2, l) * smoothstep(10.0, 7.0, l) * step(uFloor, p.y);
    vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp(uPx * (0.018 + 0.02 * seed.x) / -v.z, 1.0, uPx * 0.016);
  }`;
const FALL = (round, k) => /* glsl */`uniform vec3 uSunCol, uAmbient; varying float vA; varying vec3 vRay; ${HAZE}
  void main() { if (vA < 0.01) discard; float a = vA; ${round ? 'vec2 q = gl_PointCoord * 2.0 - 1.0; a *= max(0.0, 1.0 - dot(q, q));' : ''}
    gl_FragColor = vec4(uAmbient * 1.5 + uSunCol * 0.5 + hazeColor(normalize(vRay)) * 0.75 + 0.012, a * ${k}); ${OUT} }`;

function lanternTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 96;
  const g = c.getContext('2d');
  // the glow ends inside the picture, or its sides show as straight edges
  g.save(); g.translate(32, 50); g.scale(1, 1.45);
  const gr = g.createRadialGradient(0, 0, 2, 0, 0, 31);
  gr.addColorStop(0, 'rgba(255,230,160,1)'); gr.addColorStop(0.35, 'rgba(255,170,70,0.85)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = gr; g.fillRect(-32, -35, 64, 70); g.restore();
  g.fillStyle = 'rgba(255,210,140,0.95)'; g.beginPath(); g.moveTo(20, 30); g.lineTo(44, 30); g.lineTo(47, 70); g.lineTo(17, 70); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Weather {
  constructor(game) {
    this.game = game;
    this.level = 0; this.floor = { value: 0 }; // how high the stones are where the courier stands
    this.window = null;
    const seeds = (n, per) => { const a = new Float32Array(n * per * 4); for (let i = 0; i < n; i++) { const s = [Math.random(), Math.random(), Math.random(), Math.random()]; for (let k = 0; k < per; k++) a.set(s, (i * per + k) * 4); } return new THREE.BufferAttribute(a, 4); };
    const make = (Type, n, per, vert, frag) => {
      const g = new THREE.BufferGeometry(), pos = new Float32Array(n * per * 3); for (let i = 0; i < n * per; i++) pos[i * 3 + 1] = i % per;
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', seeds(n, per));
      const m = new Type(g, airMaterial({ uniforms: { uLevel: { value: 0 }, uFloor: this.floor }, vertexShader: vert, fragmentShader: frag }));
      m.frustumCulled = false; m.visible = false; m.renderOrder = 6; game.scene.add(m); return m;
    };
    this.rain = make(THREE.LineSegments, DROPS, 2, STREAK, FALL(false, '0.42'));
    this.splash = make(THREE.Points, SPLASHES, 1, SPLASH, FALL(true, '0.5'));
    this.flakes = make(THREE.Points, FLAKES, 1, FLAKE, FALL(true, '0.95'));
    this.wet = this.puddles = this.snow = this.flurry = 0;
    // lanterns
    this.lanterns = [];
    this.ltex = lanternTex();
    this.lgroup = new THREE.Group(); game.scene.add(this.lgroup);
    this.released = 0;
  }

  /** Something of every kind this file can put in the scene, for compiling ahead of time. Returns the way to undo it. */
  sample() { this.release(new THREE.Vector3(0, -50, 0)); const s = this.lanterns.pop().s; return () => { s.visible = false; }; }

  /** The hours it rains or snows on a day, or null. */
  _spell(day) {
    const r = makeRng(day * 3571 + 11), roll = r.next(), start = 8.5 + r.next() * 8, dur = 2.5 + r.next() * 4;
    return day > 2 && day < 100 && day % 10 !== 0 && day !== LANTERN_DAY && roll < 0.18 ? [start, start + dur] : null;
  }
  newDay(day) {
    this.window = this._spell(day);
    this.released = 0; this._lanternSaid = false; this._lanternsUp = false;
    // what lies on the ground this morning, from the days before
    let lie = 0;
    for (let d = SNOW_DAY; d < day; d++) lie = Math.min(1, lie * 0.72 + (this._spell(d) ? 0.75 : this._flurryDay(d) ? 0.2 : 0));
    this.lying = lie; this._settle = true;
  }
  _flurryDay(day) { return day >= SNOW_DAY && makeRng(day * 48271 + 17).next() < 0.35; }
  get snowing() { return this.game.day >= SNOW_DAY; }
  get raining() { return !!this.window && this.game.hour >= this.window[0] && this.game.hour < this.window[1]; }
  isLanternNight(day, hour) { return day === LANTERN_DAY && hour >= LANTERN_START && hour < LANTERN_END; }

  update(dt, ctx, camera) {
    const G = this.game;
    // rain level eases in and out over a few seconds
    const target = this.raining ? 1 : 0;
    this.level += (target - this.level) * Math.min(1, dt * 0.25);
    if (this.raining && !this._rainSaid) { this._rainSaid = true; G.toast(this.snowing ? 'It’s starting to snow. The old folk hurry indoors.' : 'It’s starting to rain. The old folk hurry indoors.'); }
    if (!this.raining) this._rainSaid = false;
    this.floor.value = G.world.floor(G.player.pos.x, G.player.pos.z);
    this._ground(dt, ctx);
    const wet = this.snowing ? 0 : this.level, white = this.snowing ? Math.max(this.level, this.flurry) : 0;
    this.rain.visible = this.splash.visible = wet > 0.01; this.flakes.visible = white > 0.01;
    this.rain.material.uniforms.uLevel.value = this.splash.material.uniforms.uLevel.value = wet; this.flakes.material.uniforms.uLevel.value = white;
    // Lantern Night
    if (this.isLanternNight(ctx.day, ctx.hour)) {
      if (!this._lanternSaid) { this._lanternSaid = true; G.toast('Halfway. Tonight the plaza lets lanterns rise from the Heartwell.'); }
      if (ctx.hour >= 21 && !this._lanternsUp) {
        this._lanternsUp = true;
        G.citizens.filter((c) => c.act?.kind === 'ritual' && c.awake).forEach((c, i) => setTimeout(() => { if (this.isLanternNight(G.day, G.hour)) this.release(this._hands(c)); }, 400 + i * 900));
        G.sound.bell(1);
      }
    }
    // lanterns rise and drift, then fade out high up
    const t = performance.now() / 1000;
    for (let i = this.lanterns.length - 1; i >= 0; i--) {
      const L = this.lanterns[i];
      L.age += dt;
      L.s.position.y += dt * (0.35 + 0.15 * Math.min(1, L.age / 4));
      L.s.position.x += dt * (0.25 + Math.sin(t * 0.3 + L.ph) * 0.15);
      L.s.position.z += dt * Math.cos(t * 0.23 + L.ph) * 0.12;
      L.s.material.opacity = Math.min(1, L.age / 1.5) * Math.max(0, 1 - (L.age - 70) / 15) * (0.85 + 0.15 * Math.sin(t * 7 + L.ph));
      if (L.age > 85) { this.lgroup.remove(L.s); L.s.material.dispose(); this.lanterns.splice(i, 1); }
    }
  }

  /** How wet the stones are and how much snow lies, from the clock alone, eased so nothing jumps while playing. */
  _ground(dt, { hour, day }) {
    const w = this.window, snowy = this.snowing;
    const film = w ? smooth(w[0], w[0] + 0.35, hour) * (1 - smooth(w[1], w[1] + 1.8, hour)) : 0;
    const pud = w ? smooth(w[0] + 0.1, w[0] + 1.3, hour) * (1 - smooth(w[1] + 0.4, w[1] + 5, hour)) : 0;
    const fly = snowy && this._flurryDay(day) ? 0.4 * smooth(0.2, 0.7, Math.sin(hour * 0.9 + day)) : 0;
    const fell = snowy ? this.lying * (1 - 0.35 * smooth(10, 17, hour)) + (w ? 0.75 * smooth(w[0], w[0] + 2.2, hour) : 0) : 0;
    const k = this._settle ? 1 : Math.min(1, dt * 0.35); // a new day starts as the clock says
    if (this._settle) { this.level = this.raining ? 1 : 0; this._settle = false; }
    const to = (key, v) => { this[key] += (v - this[key]) * k; };
    to('wet', snowy ? 0 : film); to('puddles', snowy ? 0 : pud); to('snow', Math.min(1, fell)); to('flurry', fly);
  }
  /** What the sky and the materials need to know. */
  get look() { return { wet: this.wet, puddles: this.puddles, snow: this.snow, overcast: Math.max(this.level * (this.snowing ? 0.75 : 1), this.flurry * 0.9, this.snowing ? 0.25 : 0) }; }

  /** Take the lanterns out of the sky (a jump, a new game). */
  // (the hidden sample stays, or its shader would be thrown away)
  clear() { for (const L of this.lanterns) { this.lgroup.remove(L.s); L.s.material.dispose(); } this.lanterns = []; }

  /** Held out ahead and above the head, so the glow doesn't cover the face. */
  _hands(c) { return c.pos.clone().add(new THREE.Vector3(Math.sin(c.body.yaw) * 0.45, c.body.H + 0.3, Math.cos(c.body.yaw) * 0.45)); }
  release(pos) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.ltex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: new THREE.Color(1.6, 1.5, 1.4), opacity: 0 }));
    s.scale.set(0.42, 0.63, 1); s.position.copy(pos);
    this.lgroup.add(s);
    this.lanterns.push({ s, age: 0, ph: Math.random() * 10 });
  }

  /** The courier's own lanterns: one for herself, and one for each citizen who stopped. */
  interactables(offer, score) {
    const G = this.game;
    if (!this.isLanternNight(G.day, G.hour) || G.hour < 21) return;
    const stopped = G.events.stopped.map((e) => G.citizens.find((c) => c.dna.id === e.id));
    const names = [null, ...stopped];
    if (this.released >= names.length) return;
    const who = names[this.released];
    offer(score(new THREE.Vector3(0, 0, 4.1), 2.2) + 0.8, { label: who ? `Release a lantern for ${who.name}` : 'Release a lantern', act: () => {
      this.release(this._hands(G.player));
      this.released++;
      G.player.body.overlay('wave', 0.3); setTimeout(() => G.player.body.overlay(null, 0.6), 2200);
      G.rumble?.(0.1, 0.3, 200);
      if (who) G.toast(`For ${who.name}. It rises slowly, and nobody says anything for a while.`);
      else G.toast('Your lantern rises with the others. For a while you can tell which one is yours.');
    } });
  }
}
