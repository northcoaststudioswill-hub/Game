// The sounding posts (plan.js POSTS): the Makers struck one, and the next one down the road took the note up.
//
//   posts/shape.js    what one looks like, and the light that stands in it once it is awake
//   posts/tied.js     the stones each was packed in with, and what has been tied to it
//   posts/path.js     the way from one to another along the roads
//   posts/chooser.js  which one he goes to            posts/travel.js   his going there
//
// He strikes one (Reach beside it, or any blow that lands on it) and it wakes, and stays awake (the flag lowPost_<id>).
// Those already awake answer it, near ones first; and the next one along that is still asleep stirs, so he sees which
// way it lies. Struck again with another awake, it asks where. Not while something is after him (low.busy()).
//
//   low.posts.voice(id, gain)   a post sounds, heard from wherever he is
//   low.map                     what he has seen of the country (ui/map.js), fed from here every frame

import * as THREE from 'three';
import { damp, clamp01 } from '../core/math.js';
import { POSTS, ROADS } from './plan.js';
import { roadLine } from './height.js';
import { LowMap } from '../ui/map.js';
import { postGeometry, slotLight, HAND, TALL } from './posts/shape.js';
import { tiedMesh } from './posts/tied.js';
import { reach } from './posts/path.js';
import { Chooser } from './posts/chooser.js';
import { Travel } from './posts/travel.js';
import { Home } from './posts/home.js';

// D dorian, low to high along the roads; and how many swells stand in each one's slot
const NOTE = { pit: [146.83, 1], rows: [174.61, 2], house: [220, 3], town: [261.63, 4], kiln: [329.63, 5], blank: [587.33, 7] };
const UP = new THREE.Vector3(0, 1, 0), _v = new THREE.Vector3(), _w = new THREE.Vector3();

export class Posts {
  constructor(low) {
    this.low = low; this.map = low.map = new LowMap(low); this.game = null; this.group = null; this.queue = []; this.t = 0;
    this.list = POSTS.map((p) => ({ ...p, y: 0, freq: NOTE[p.id][0], nodes: NOTE[p.id][1], awake: false, lv: 0, kick: 0, item: null }));
    this.chooser = new Chooser(this); this.travel = new Travel(this); this.home = new Home(this);
  }
  post(id) { return this.list.find((p) => p.id === id); }
  get woken() { return this.list.filter((p) => p.awake || (this.game && this.game.sandbox)); }

  register(I, game) {
    this.game = game; this.home.register(I, game);
    // the world was made again while he was on his way (the detail setting): he is put back in his body where he is
    if (document.body.classList.contains('low-going')) { document.body.classList.remove('low-going'); if (game.phase && game.character) game.phase.reset(game.character, game.controller); game.input.enabled = !(game.menu && game.menu.isOpen); }
    const F = game.player.progress.flags;
    for (const p of this.list) {
      p.awake = !!F['lowPost_' + p.id]; p.lv = p.awake ? 1 : 0;
      p.item = I.add({ id: 'low-post-' + p.id, position: new THREE.Vector3(p.x, -500, p.z), radius: 2.0, prompt: 'Strike the post', onInteract: () => this._reach(p) });
      // what a blow finds there (main.js strikes everything in game.cairns)
      p.target = { name: 'low-post', group: new THREE.Object3D(), attention: { enabled: false }, x: p.x, z: p.z, y0: p.y, top: p.y + 2.2, state: 'standing', mode: null, update() {},
        strike: (at, fx, fz, power) => { if (Math.hypot(at.x - p.x, at.z - p.z) > 0.62 || at.y < p.y - 0.2 || at.y > p.y + TALL) return false; this.strike(p, clamp01(0.5 + power * 0.25)); return true; } };
    }
  }
  /** Made to stand once the ground is all there (a few milliseconds, once). */
  _build() {
    const L = this.low, W = L.world, g = this.group = new THREE.Group(); g.name = 'low-posts'; L.group.add(g);
    const m = new THREE.InstancedMesh(postGeometry(W.strata), W.mats.arch, this.list.length), M = new THREE.Matrix4(); m.name = 'low-posts'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    this.list.forEach((p, i) => {
      p.y = L.land.groundAt(p.x, p.z);
      // its worn side to the road: where along the roads' lines is nearest
      let q = { x: 650, z: 5 }, bd = 1e9; if (p.id !== 'house') for (const R of ROADS) for (const e of roadLine(R.id)) { const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; q = e; } } p.yaw = Math.atan2(q.x - p.x, q.z - p.z);
      M.makeRotationY(p.yaw); M.setPosition(p.x, p.y, p.z); m.setMatrixAt(i, M); W.collision.addBox({ x: p.x, z: p.z, hx: 0.46, hz: 0.4, yaw: p.yaw, y0: p.y - 1.2, y1: p.y + 0.42, tag: 'low-post' }); W.collision.addCylinder({ x: p.x, z: p.z, r: 0.42, y0: p.y, y1: p.y + TALL, walkable: false, climbable: false, blocksCamera: false, tag: 'low-post' });
      p.item.position.set(p.x + Math.sin(p.yaw) * 0.35, p.y + HAND, p.z + Math.cos(p.yaw) * 0.35); p.target.y0 = p.y; p.target.top = p.y + 2.2;
    });
    m.computeBoundingSphere(); g.add(m); W.collision.invalidate(); this.light = slotLight(this.list); g.add(this.light.m);
  }

  // ---------------------------------------------------------------- striking one
  _reach(p) {
    const g = this.game; if (this.travel.on || this.home.going || this.chooser.open || g.phase.active) return; const c = g.controller;
    if (p.awake && this.woken.length + this.home.open > 1 && this.low.busy()) { g.hud.toast('Not now', 'Something near is still awake.', 3); return; }
    const was = p.awake || g.sandbox;                          // (the first blow only wakes it)
    c.startInteract(p.item.position, 0.62, () => { this.strike(p, 0.8); this._ask = was && this.woken.length + this.home.open > 1 ? p : null; });
  }
  /** It is struck: k 0..1 how hard. */
  strike(p, k = 0.8) {
    const g = this.game; if (this.t - (p.at || -9) < 0.35) return; p.at = this.t; const first = !p.awake; p.kick = 1; this.sound(p, 0.9 + k * 0.6);
    if (g.rings) { g.rings.spawn(_v.set(p.x, p.y + 0.06, p.z), UP, 2.6); g.rings.spawn(_v.set(p.x, p.y + 0.44, p.z), UP, 1.2); } if (g.input.rumble) g.input.rumble(0.5, 0.25, 140);
    const D = reach(p.id), others = this.list.filter((q) => q !== p).sort((a, b) => D[a.id] - D[b.id]); this.queue.length = 0;
    let n = 0; for (const q of others) if (q.awake) this.queue.push({ q, t: 0.75 + 0.5 * n++, k: 1, g: Math.max(0.35, 0.85 - 0.12 * n) });
    const next = others.find((q) => !q.awake); if (next) this.queue.push({ q: next, t: 1.1 + 0.5 * n, k: 0.55, g: 0.22 });          // the next one stirs
    if (!first) return;
    p.awake = true; g.player.setFlag('lowPost_' + p.id); g.journalNew = true; this.map.version++; if (g.post) g.post.pulse('song', 0.5);
    const some = this.list.filter((q) => q.awake).length;
    if (!g.player.progress.flags.lowPost) { g.player.setFlag('lowPost'); g.hud.toast('A sounding post', 'Two tall prongs of fired clay, and one place worn pale at the height of a hand. Struck, it sounds, and goes on sounding. Far down the road something stirs, as if to take the note up.', 9); }
    else if (some === 2) g.hud.toast(p.name, 'It sounds, and the other one answers it. Struck again, either of them would carry a note along the road to the other, and you with it.', 8);
    else if (some === this.list.length) g.hud.toast(p.name, 'It sounds, and all of them answer, one after another, as far off as you can hear.', 7);
    else g.hud.toast(p.name, 'It sounds, and those that are awake answer.', 5);
  }
  _choose(p) {
    const list = this.woken.filter((q) => q !== p).sort((a, b) => a.x - b.x), g = this.game; if (this.home.open) list.unshift(this.home.p); if (!list.length || g.controller.state !== 'ground' || (g.menu && g.menu.isOpen)) return;
    if (this.low.busy()) { g.hud.toast('Not now', 'Something near is still awake.', 3); return; }
    this.chooser.show(p, list, (q) => { if (this.low.busy()) { g.hud.toast('Not now', 'Something near is still awake.', 3); return; } p.kick = 1; this.sound(p, 1.2); this.queue.length = 0; if (q.home) this.home.go(p, q); else this.travel.start(p, q); });
  }
  arrived() { this.queue.length = 0; }

  // ---------------------------------------------------------------- what they sound like
  /** Its two prongs, a hair apart, and the clay ringing over them. Far ones are heard from the side they stand on. */
  sound(p, gain = 1) {
    const g = this.game, S = g && g.sound; if (!S || !S.ready) return; const c = g.controller.pos, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || 1, r = Math.min(d, 4 + d * 0.05), o = S._out(_w.set(c.x + dx / d * r, c.y + 2, c.z + dz / d * r), gain * (d > 30 ? 0.7 : 1)); if (!o) return;
    const f = p.freq, far = clamp01(d / 160); if (d < 30) S._noise(o, { dur: 0.05, type: 'bandpass', freq: 1500, q: 1.2, gain: 0.35 });
    S._tone(o, { freq: f, dur: 5.5, gain: 0.15, attack: 0.012 + far * 0.25 }); S._tone(o, { freq: f + 0.7, dur: 5.2, gain: 0.11, attack: 0.012 + far * 0.25 }); S._tone(o, { freq: f * 2.76, dur: 2.2, gain: 0.04 * (1 - 0.6 * far), attack: 0.006 + far * 0.1 }); S._tone(o, { freq: f * 5.4, dur: 0.9, gain: 0.022 * (1 - far), attack: 0.004 }); S._tone(o, { freq: f / 2, dur: 4, gain: 0.05, attack: 0.05 });
  }
  voice(id, gain = 1) { const p = this.post(id); if (!p) return; p.kick = Math.max(p.kick, 0.9); this.sound(p, gain); }

  update(dt, ctx) {
    const g = this.game, L = this.low; if (!g) return; this.t += dt;
    if (!this.group) { if (!L.land.T.full) return; this._build(); }
    // a world rebuild, or a place's foe, may have emptied the list a blow looks in
    if ((this._e = (this._e || 0) - dt) <= 0) { this._e = 0.5; for (const p of this.list) { const i = g.cairns.indexOf(p.target), near = Math.hypot(p.x - ctx.pos.x, p.z - ctx.pos.z) < 14; if (near && i < 0) g.cairns.push(p.target); else if (!near && i >= 0) g.cairns.splice(i, 1); } }
    for (let i = this.queue.length - 1; i >= 0; i--) { const q = this.queue[i]; if ((q.t -= dt) <= 0) { this.queue.splice(i, 1); q.q.kick = Math.max(q.q.kick, q.k); this.sound(q.q, q.g); } }
    if (this._ask && ctx.c.state === 'ground') { const p = this._ask; this._ask = null; this._choose(p); }
    this.chooser.update(dt, ctx); this.travel.update(dt, ctx);
    let on = false; const K = this.light.k.array; this.list.forEach((p, i) => { p.lv = damp(p.lv, p.awake ? 1 : 0, 1.6, dt); p.kick = Math.max(0, p.kick - dt * (0.16 + 0.5 * p.kick)); K[i * 2] = p.lv * 0.8; K[i * 2 + 1] = p.kick; if (K[i * 2] > 0.01 || p.kick > 0.01) on = true; });
    this.light.k.needsUpdate = on; this.light.m.visible = on; this.light.u.uT.value += dt; this.light.u.uNight.value = ctx.night;
    // what is tied to them: only by the one he is near; it goes with the wind, and shakes as the post sounds
    { let n = null, bd = 60; for (const p of this.list) { const d = Math.hypot(p.x - ctx.pos.x, p.z - ctx.pos.z); if (d < bd) { bd = d; n = p; } }
      if (n && !n.tied && !this._tie) this._tie = { p: n, it: tiedMesh(n, (x, z) => L.land.groundAt(x, z)) };
      if (this._tie) { const e = this._tie.it.next(); if (e.done) { this._tie.p.tied = e.value; this.group.add(e.value.m); this._tie = null; } }
      for (const p of this.list) if (p.tied) p.tied.m.visible = p === n; if (n && n.tied) { const U = n.tied.u; U.uT.value += dt; U.uHit.value = n.kick; U.uGust.value = L.wild ? L.wild.gust || 0 : 0; } }
    if (L.inLow(ctx.pos.x, ctx.pos.z)) { this.map.look(dt, ctx.pos); if (!this._mapped && this.t > 2) { this._mapped = true; this.map._land(); } } const H = L.site('house'); if (H.shine) H.shine(ctx);
  }
}
