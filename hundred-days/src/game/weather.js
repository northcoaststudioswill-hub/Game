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
const DROPS = 1400, BOX = { x: 30, y: 16, z: 30 };

function lanternTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 96;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 52, 2, 32, 52, 44);
  gr.addColorStop(0, 'rgba(255,230,160,1)'); gr.addColorStop(0.35, 'rgba(255,170,70,0.85)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 96);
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
    for (let i = 0; i < DROPS; i++) { this.drops[i * 3] = (Math.random() - 0.5) * BOX.x; this.drops[i * 3 + 1] = Math.random() * BOX.y; this.drops[i * 3 + 2] = (Math.random() - 0.5) * BOX.z; }
    this.mat = new THREE.LineBasicMaterial({ color: '#b7c3cf', transparent: true, opacity: 0, depthWrite: false });
    this.rain = new THREE.LineSegments(this.geo, this.mat); this.rain.frustumCulled = false; this.rain.visible = false;
    game.scene.add(this.rain);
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
    this.level += (target - this.level) * Math.min(1, dt * 0.4);
    if (this.raining && !this._rainSaid) { this._rainSaid = true; G.toast('It’s starting to rain. The old folk hurry indoors.'); }
    if (!this.raining) this._rainSaid = false;
    const on = this.level > 0.01;
    this.rain.visible = on;
    if (on) {
      this.mat.opacity = 0.45 * this.level;
      const p = this.geo.attributes.position.array, c = camera.position, n = Math.floor(DROPS * this.level);
      const fall = 13 * dt, wind = 2.2 * dt;
      for (let i = 0; i < DROPS; i++) {
        let x = this.drops[i * 3], y = this.drops[i * 3 + 1], z = this.drops[i * 3 + 2];
        y -= fall; x += wind;
        if (y < 0) { y += BOX.y; x = (Math.random() - 0.5) * BOX.x; z = (Math.random() - 0.5) * BOX.z; }
        if (x > BOX.x / 2) x -= BOX.x;
        this.drops[i * 3] = x; this.drops[i * 3 + 1] = y; this.drops[i * 3 + 2] = z;
        const wx = c.x + x, wy = c.y - 6 + y, wz = c.z + z, k = i * 6;
        if (i >= n || wy < 0) { p[k] = p[k + 3] = wx; p[k + 1] = p[k + 4] = -10; p[k + 2] = p[k + 5] = wz; continue; }
        p[k] = wx; p[k + 1] = wy; p[k + 2] = wz;
        p[k + 3] = wx - 0.06; p[k + 4] = wy + 0.42; p[k + 5] = wz;
      }
      this.geo.attributes.position.needsUpdate = true;
    }
    // Lantern Night
    if (this.isLanternNight(ctx.day, ctx.hour)) {
      if (!this._lanternSaid) { this._lanternSaid = true; G.toast('Halfway. Tonight the plaza lets lanterns rise from the Heartwell.'); }
      if (ctx.hour >= 21 && !this._lanternsUp) {
        this._lanternsUp = true;
        G.citizens.filter((c) => c.act?.kind === 'ritual' && c.awake).forEach((c, i) => setTimeout(() => this.release(c.pos.clone().setY(1.7)), 400 + i * 900));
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
    offer(score(new THREE.Vector3(0, 0, 4.1), 2.2) + 0.35, { label: who ? `Release a lantern for ${who.name}` : 'Release a lantern', act: () => {
      this.release(G.player.pos.clone().setY(1.8));
      this.released++;
      G.player.body.overlay('wave', 0.3); setTimeout(() => G.player.body.overlay(null, 0.6), 2200);
      G.rumble?.(0.1, 0.3, 200);
      if (who) G.toast(`For ${who.name}. It rises slowly, and nobody says anything for a while.`);
      else G.toast('Your lantern rises with the others. For a while you can tell which one is yours.');
    } });
  }
}
