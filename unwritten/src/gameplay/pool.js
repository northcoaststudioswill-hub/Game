// Liri's stones: six flat stones set in a ring in the east pool, where the stream ends. Each rings
// its own note when he lands on it (the Ouren have no other way to hear him). Kneel at the listening
// stone on the bank and the water sings a little phrase, the stones lighting as they sound; hop the
// stones in the same order to answer it. Three phrases, each one longer. Liri set them, the Hollow
// says, to teach the newly fired their notes: the water sings, and you sing it back.

import * as THREE from 'three';
import { TAU, makeRng } from '../core/math.js';
import { ROW } from '../world/strata.js';
import { prism } from '../world/sedgen.js';
import { glowSprite } from './lightLines.js';

const STORE = 'unwritten.pool';
const STONE_TOP = 0.18;                    // above the water
const PHRASE = [2, 4, 1, 3, 5];            // Liri's crossing song (stone indices); each round sings one more of it
const ROUNDS = [3, 4, 5];
const SEMI = [0, 3, 5, 7, 10, 12];         // the stones' notes: an open scale, like their voices
const BASE = 392;
const UP = new THREE.Vector3(0, 1, 0);

function outline(r, rng, n = 22) {
  const ph = rng() * TAU, k = 0.06 + rng() * 0.06, sx = 1 + rng() * 0.18, pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = r * (1 + k * Math.sin(a * 2 + ph) + 0.04 * Math.sin(a * 5 + ph * 2)); pts.push([Math.cos(a) * rr * sx, Math.sin(a) * rr]); }
  return pts;
}

export class ChimePool {
  /** world: the First Stratum; site: SITE.pool; sound: the game's Sound; rings: ImpactRings (ripples). */
  constructor(world, scene, site, sound, rings, waterY) {
    this.world = world; this.scene = scene; this.site = site; this.sound = sound; this.rings = rings;
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { /* */ }
    this.solved = !!saved.solved; this.plays = saved.plays || 0;
    this.group = new THREE.Group(); this.group.name = 'liri-stones';
    const rng = makeRng(77), C = world.collision;
    this.top = waterY + STONE_TOP;
    this.stones = [];
    for (let i = 0; i < 6; i++) {
      // size falls as the note rises: the deepest is the broadest
      const a = -Math.PI / 2 + (i / 6) * TAU + 0.25, r = 0.62 - i * 0.035;
      const x = site.x + Math.cos(a) * site.r, z = site.z + Math.sin(a) * site.r, y0 = C.terrain(x, z) - 0.25;
      const geo = prism(world.strata, { outline: outline(r, rng), dense: true, y0: y0 - this.top, y1: 0, rowH: 0.06, row: ROW.STONE, amp: 0.02, erosion: 0.012, seed: 400 + i,
        capRow: ROW.FLOOR, capCoord: (p) => Math.hypot(p.x, p.z) * 2.2 + i * 0.7 });
      const mesh = new THREE.Mesh(geo, world.mats.stone); mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.position.set(x, this.top, z); mesh.rotation.y = rng() * TAU;
      const glow = glowSprite('#effff8', '#79d3c6'); glow.scale.setScalar(1.6 * r); glow.position.set(x, this.top + 0.06, z);
      this.group.add(mesh, glow);
      C.addCylinder({ x, z, r: r * 0.98, y0: y0 - 1, y1: this.top, walkable: true, climbable: false, blocksCamera: false, tag: 'chime' });
      this.stones.push({ i, x, z, r, mesh, glow, lit: 0, freq: BASE * Math.pow(2, SEMI[i] / 12), pos: new THREE.Vector3(x, this.top, z) });
    }
    // the listening stone on the bank: a low flat seat, worn smooth
    const [bx, bz] = site.bank, by = C.groundHeight(bx, bz);
    const seat = prism(world.strata, { outline: outline(0.5, rng), dense: true, y0: -0.4, y1: 0.16, rowH: 0.05, row: ROW.ARCH, amp: 0.015, erosion: 0.01, seed: 410,
      capRow: ROW.FLOOR, capCoord: (p) => Math.hypot(p.x, p.z) * 3 });
    this.bankMesh = new THREE.Mesh(seat, world.mats.arch); this.bankMesh.position.set(bx, by, bz); this.bankMesh.castShadow = true; this.bankMesh.receiveShadow = true;
    this.group.add(this.bankMesh);
    this.bank = new THREE.Vector3(bx, by + 0.2, bz);
    scene.add(this.group);
    this.state = 'idle'; this.t = 0; this.round = 0; this.k = 0; this.on = -1; this.wasAir = false;
    this.onSolved = null; this.onRound = null;
  }

  save() { try { localStorage.setItem(STORE, JSON.stringify({ solved: this.solved, plays: this.plays })); } catch (e) { /* */ } }

  register(interactions, game) {
    this.item = interactions.add({ id: 'liri-stones', position: this.bank, radius: 1.6, prompt: 'Kneel and listen to the water',
      onInteract: () => {
        if (this.state === 'play' || this.state === 'listen') return;
        game.controller.startInteract(this.bank, 1.2, () => this.begin());
      } });
  }

  /** The water sings: start at the first phrase (or carry on from the last one reached). */
  begin() { this.round = 0; this.state = 'play'; this.t = -0.6; this.k = 0; this.item.prompt = 'Listen again'; }

  /** A stone sounds: as struck clay under water, a bright tick and a ringing that ripples out. */
  ring(s, gain = 1, t = 0) {
    s.lit = 1;
    this.rings.spawn(s.pos, UP, s.r * 2.2);
    const S = this.sound; if (!S || !S.ready) return;
    const out = S._out(s.pos, 0.3 * gain); if (!out) return;
    S._noise(out, { t, dur: 0.03, freq: s.freq * 5, q: 2, gain: 0.22 });
    S._tone(out, { t, freq: s.freq, dur: 1.9, gain: 0.34 });
    S._tone(out, { t, freq: s.freq * 2.0, dur: 0.9, gain: 0.07 });
    S._tone(out, { t, freq: s.freq * 2.93, dur: 0.35, gain: 0.04 });
    S._noise(out, { t: t + 0.02, dur: 0.5, type: 'lowpass', freq: 500, q: 0.5, gain: 0.05, brown: true });   // the splash under it
  }
  thud(pos) {
    const S = this.sound; if (!S || !S.ready) return;
    const out = S._out(pos, 0.3); if (!out) return;
    S._noise(out, { dur: 0.18, type: 'lowpass', freq: 220, q: 0.7, gain: 0.5, brown: true });
    S._tone(out, { freq: 110, dur: 0.3, gain: 0.12, glide: 0.8 });
  }

  /** Which stone he is standing on (-1: none). */
  under(c) {
    if (c.state !== 'ground' && c.state !== 'interact') return -1;
    for (const s of this.stones) if (Math.hypot(c.pos.x - s.x, c.pos.z - s.z) < s.r * 1.02 && Math.abs(c.pos.y - this.top) < 0.22) return s.i;
    return -1;
  }

  update(dt, c) {
    const d = Math.hypot(c.pos.x - this.site.x, c.pos.z - this.site.z);
    // a stone he lands on rings (stepping onto it, or a jump that comes down on it again)
    const landed = c.events.some((e) => e.type === 'land'), u = this.under(c);
    if (u >= 0 && (u !== this.on || landed)) this.hit(u, c);
    if (c.state === 'ground' || c.state === 'interact') this.on = u;
    // the phrase, sung by the water
    if (this.state === 'play') {
      this.t += dt;
      const n = ROUNDS[this.round], i = Math.floor(this.t / 0.62);
      if (this.t >= 0 && i < n && i >= this.k) { this.ring(this.stones[PHRASE[i]], 0.9); this.k = i + 1; }
      if (i >= n + 0.5) { this.state = 'listen'; this.k = 0; this.t = 0; }
    } else if (this.state === 'listen') {
      this.t += dt;
      if (d > 12 || this.t > 40) { this.state = 'idle'; }       // walked away, or forgot
    } else if (this.state === 'next') {
      this.t -= dt; if (this.t <= 0) { this.state = 'play'; this.t = -0.3; this.k = 0; }
    }
    // glow: a struck stone flares and fades; once answered, they keep a faint light
    const tt = performance.now() * 0.001;
    for (const s of this.stones) {
      s.lit = Math.max(0, s.lit - dt * 1.6);
      const rest = this.solved ? 0.12 + 0.05 * Math.sin(tt * 1.3 + s.i) : 0;
      s.glow.material.uniforms.uA.value = Math.max(rest, s.lit * 0.9) * (d < 40 ? 1 : 0);
    }
  }

  hit(i, c) {
    const s = this.stones[i];
    this.ring(s);
    if (this.state !== 'listen') return;
    const want = PHRASE[this.k];
    if (i === want) {
      this.k++;
      if (this.k >= ROUNDS[this.round]) {
        this.round++;
        if (this.onRound) this.onRound(this.round, ROUNDS.length);
        if (this.round >= ROUNDS.length) this.finish();
        else { this.state = 'next'; this.t = 1.4; }
      }
    } else {
      // wrong: the stones go dull for a moment, and the water sings the same phrase again
      this.thud(s.pos);
      for (const o of this.stones) o.lit = 0;
      this.state = 'next'; this.t = 1.8;
    }
  }

  finish() {
    this.state = 'idle'; this.plays++;
    // the whole ring sounds, low to high, and the water carries it off
    this.stones.forEach((s, j) => this.ring(s, 0.8, 0.5 + j * 0.13));
    setTimeout(() => this.stones.forEach((s) => this.rings.spawn(s.pos, UP, 3.2)), 900);
    const first = !this.solved;
    this.solved = true; this.save();
    if (this.onSolved) this.onSolved(first);
  }

  reset() { this.solved = false; this.plays = 0; this.save(); }
  dispose() {
    this.scene.remove(this.group);
    this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== this.world.mats.stone && o.material !== this.world.mats.arch) o.material.dispose(); });
  }
}
