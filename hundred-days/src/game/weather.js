/**
 * Weather and festivals.
 *
 *   rain          about one day in six, for a few hours: streaks around the camera, a grey sky,
 *                 a rain hiss, and the old and the comfortable go indoors (the young don't care)
 *   Lantern Night the fiftieth evening, halfway: the plaza gathers at the Heartwell and lets paper
 *                 lanterns rise. The courier can release one too, and one for each citizen who stopped.
 */
import * as THREE from 'three';
import { makeRng } from '../core/rng.js';

export const LANTERN_DAY = 50, LANTERN_START = 20.5, LANTERN_END = 23.5;
const DROPS = 3200, BOX = { x: 26, y: 13, z: 26 }, SPLASHES = 260;
/** Offsets from the camera, thicker close by, where a streak is long enough to read as rain. */
const spread = (w) => { const u = Math.random() * 2 - 1; return Math.sign(u) * Math.pow(Math.abs(u), 1.5) * w / 2; };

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
    this.level = 0;
    this.window = null;
    // rain streaks: short line segments recycled in a box around the camera
    const pos = new Float32Array(DROPS * 6);
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.drops = new Float32Array(DROPS * 3);
    for (let i = 0; i < DROPS; i++) { this.drops[i * 3] = spread(BOX.x); this.drops[i * 3 + 1] = Math.random() * BOX.y; this.drops[i * 3 + 2] = spread(BOX.z); }
    this.mat = new THREE.LineBasicMaterial({ color: '#d4dde6', transparent: true, opacity: 0, depthWrite: false });
    this.rain = new THREE.LineSegments(this.geo, this.mat); this.rain.frustumCulled = false; this.rain.visible = false;
    game.scene.add(this.rain);
    // where it lands: pale flecks on the stones, a few moved every frame
    const sp = new Float32Array(SPLASHES * 3).fill(-10);
    this.sgeo = new THREE.BufferGeometry(); this.sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    this.smat = new THREE.PointsMaterial({ color: '#e6edf2', size: 0.035, transparent: true, opacity: 0, depthWrite: false });
    this.splash = new THREE.Points(this.sgeo, this.smat); this.splash.frustumCulled = false; this.splash.visible = false;
    game.scene.add(this.splash);
    // lanterns
    this.lanterns = [];
    this.ltex = lanternTex();
    this.lgroup = new THREE.Group(); game.scene.add(this.lgroup);
    this.released = 0;
  }

  newDay(day) {
    const r = makeRng(day * 3571 + 11);
    const roll = r.next(), start = 8.5 + r.next() * 8, dur = 2.5 + r.next() * 4;
    this.window = day > 2 && day < 100 && day % 10 !== 0 && day !== LANTERN_DAY && roll < 0.18 ? [start, start + dur] : null;
    this.released = 0; this._lanternSaid = false; this._lanternsUp = false;
  }
  get raining() { return !!this.window && this.game.hour >= this.window[0] && this.game.hour < this.window[1]; }
  isLanternNight(day, hour) { return day === LANTERN_DAY && hour >= LANTERN_START && hour < LANTERN_END; }

  update(dt, ctx, camera) {
    const G = this.game;
    // rain level eases in and out over a few seconds
    const target = this.raining ? 1 : 0;
    this.level += (target - this.level) * Math.min(1, dt * 0.25);
    if (this.raining && !this._rainSaid) { this._rainSaid = true; G.toast('It’s starting to rain. The old folk hurry indoors.'); }
    if (!this.raining) this._rainSaid = false;
    const on = this.level > 0.01;
    this.rain.visible = this.splash.visible = on;
    if (on) {
      this.mat.opacity = 0.5 * this.level; this.smat.opacity = 0.6 * this.level;
      const q = this.sgeo.attributes.position.array, move = Math.min(SPLASHES, Math.ceil(SPLASHES * dt * 9));
      for (let k = 0; k < move; k++) { const i = (this._sp = ((this._sp || 0) + 1) % SPLASHES) * 3; q[i] = camera.position.x + spread(24); q[i + 1] = 0.03; q[i + 2] = camera.position.z + spread(24); }
      this.sgeo.attributes.position.needsUpdate = true;
      const p = this.geo.attributes.position.array, c = camera.position, n = Math.floor(DROPS * this.level);
      const fall = 13 * dt, wind = 2.2 * dt;
      for (let i = 0; i < DROPS; i++) {
        let x = this.drops[i * 3], y = this.drops[i * 3 + 1], z = this.drops[i * 3 + 2];
        y -= fall; x += wind;
        if (y < 0) { y += BOX.y; x = spread(BOX.x); z = spread(BOX.z); }
        if (x > BOX.x / 2) x -= BOX.x;
        this.drops[i * 3] = x; this.drops[i * 3 + 1] = y; this.drops[i * 3 + 2] = z;
        const wx = c.x + x, wy = c.y - 4 + y, wz = c.z + z, k = i * 6;
        if (i >= n || wy < 0) { p[k] = p[k + 3] = wx; p[k + 1] = p[k + 4] = -10; p[k + 2] = p[k + 5] = wz; continue; }
        p[k] = wx; p[k + 1] = wy; p[k + 2] = wz;
        p[k + 3] = wx - 0.07; p[k + 4] = wy + 0.42; p[k + 5] = wz;
      }
      this.geo.attributes.position.needsUpdate = true;
    }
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

  /** Take the lanterns out of the sky (a jump, a new game). */
  clear() { for (const L of this.lanterns) { this.lgroup.remove(L.s); L.s.material.dispose(); } this.lanterns = []; }

  /** Held out ahead and above the head, so the glow doesn't cover the face. */
  _hands(c) { return c.pos.clone().add(new THREE.Vector3(Math.sin(c.body.yaw) * 0.45, c.body.H + 0.3, Math.cos(c.body.yaw) * 0.45)); }
  release(pos) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.ltex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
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
