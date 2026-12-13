// Toys placed in build mode: bounce pads, stunt ramps (vehicles.js reads Builder.rampTop), race rings,
// a kickabout ball with goals, firework racks, campfires and bird feeders. Also a small additive particle
// system shared by fireworks, campfire sparks and goal confetti.
import * as THREE from 'three';
import { PALETTE, M } from '../render/materials.js';
import { clamp, damp } from '../core/util.js';

const MAXP = 2400;
const BURST_COLS = ['coral', 'mustard', 'teal', 'lilac', 'sky', 'rose', 'mint', 'butter', 'white'];
function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c);
}
/** Pooled additive particles: position, velocity, life, colour, drag and gravity per particle. */
class Sparks {
  constructor(scene) {
    this.pos = new Float32Array(MAXP * 3); this.col = new Float32Array(MAXP * 3);
    this.v = new Float32Array(MAXP * 3); this.life = new Float32Array(MAXP); this.max = new Float32Array(MAXP); this.base = new Float32Array(MAXP * 3); this.grav = new Float32Array(MAXP); this.drag = new Float32Array(MAXP);
    this.trail = new Uint8Array(MAXP); this.n = 0; this.cursor = 0;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    this.pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.9, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }));
    this.pts.frustumCulled = false; this.pts.renderOrder = 3; scene.add(this.pts);
    for (let i = 0; i < MAXP; i++) this.pos[i * 3 + 1] = -999;
  }
  emit(x, y, z, vx, vy, vz, life, color, grav = 6, drag = 0.6, trail = 0) {
    const i = this.cursor; this.cursor = (this.cursor + 1) % MAXP;
    this.pos.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3);
    const c = typeof color === 'string' ? new THREE.Color(PALETTE[color] || color) : color;
    this.base.set([c.r, c.g, c.b], i * 3);
    this.life[i] = life; this.max[i] = life; this.grav[i] = grav; this.drag[i] = drag; this.trail[i] = trail;
  }
  update(dt) {
    const P = this.pos, V = this.v, C = this.col; let alive = 0;
    for (let i = 0; i < MAXP; i++) {
      if (this.life[i] <= 0) { if (P[i * 3 + 1] > -900) { P[i * 3 + 1] = -999; C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = 0; } continue; }
      alive++;
      this.life[i] -= dt; const k = i * 3, dr = Math.exp(-this.drag[i] * dt);
      V[k] *= dr; V[k + 2] *= dr; V[k + 1] = V[k + 1] * dr - this.grav[i] * dt;
      P[k] += V[k] * dt; P[k + 1] += V[k + 1] * dt; P[k + 2] += V[k + 2] * dt;
      const t = clamp(this.life[i] / this.max[i], 0, 1), f = t * t * (this.trail[i] === 2 ? (0.6 + 0.4 * Math.sin(this.life[i] * 40)) : 1);
      C[k] = this.base[k] * f; C[k + 1] = this.base[k + 1] * f; C[k + 2] = this.base[k + 2] * f;
      if (this.trail[i] === 1 && Math.random() < 0.7) this.emit(P[k], P[k + 1], P[k + 2], (Math.random() - 0.5) * 0.6, -0.5, (Math.random() - 0.5) * 0.6, 0.5, '#FFD9A0', 2, 2);
    }
    this.n = alive;
    if (alive || this.wasAlive) { this.pts.geometry.attributes.position.needsUpdate = true; this.pts.geometry.attributes.color.needsUpdate = true; }
    this.wasAlive = alive > 0;
  }
}

export class Toys {
  constructor(game, builder) {
    this.game = game; this.b = builder; this.fx = new Sparks(game.scene);
    this.pads = []; this.balls = []; this.goals = []; this.rings = []; this.fires = []; this.racks = []; this.feeders = [];
    this.shows = []; this.race = {}; this.t = 0;
  }
  get data() { return this.b.data; }
  load() { this.race = {}; }
  added(it) {
    const g = this.game, t = it.rec.t, id = 'toy_' + it.rec.id, o = it.obj, y = it.y;
    if (g.yard && g.yard.added(it)) return;
    if (t === 'bouncePad') { it.pad = o.getObjectByName('pad'); it.squash = 0; this.pads.push(it); }
    else if (t === 'ball') {
      it.ball = { x: it.rec.x, y: y + 0.45, z: it.rec.z, vx: 0, vy: 0, vz: 0, last: -1, lost: 0, cool: 0 };
      it.obj.position.y = it.ball.y; this.balls.push(it);
      g.interactions.add({ id, pos: () => ({ x: it.ball.x, y: it.ball.y - 0.45, z: it.ball.z }), r: 1.7, prio: 0.5, label: (p) => p.carry ? null : 'Big kick', act: (p) => this.kick(it, p, 14, 5.5) });
    } else if (t === 'goal') { it.score = 0; this.goals.push(it); }
    else if (t === 'raceRing') {
      const ring = o.getObjectByName('ring'); ring.material = M('enamel', 'teal', 'ring' + it.rec.id); it.ringM = ring.material; this.rings.push(it); this.rings.sort((a, b) => a.rec.id - b.rec.id);
      it.lights = []; o.traverse((m) => { if (m.isMesh && m !== ring && m.material.emissive && m.geometry.type === 'SphereGeometry') it.lights.push(m); });
      g.interactions.add({ id, pos: { x: it.rec.x, y, z: it.rec.z }, r: 2.4, label: () => (this.rings.length < 2 ? 'Place another ring to make a course' : null), act: (p) => g.toast(p, 'Rings are raced in the order you placed them. Pass the glowing one to start.') });
    } else if (t === 'campfire') {
      it.flames = o.getObjectByName('flames'); this.fires.push(it);
      g.interactions.add({ id, pos: { x: it.rec.x, y, z: it.rec.z }, r: 2.6, label: (p) => (p.rec.health < p.rec.maxHealth ? 'Roast a snack (restores hearts)' : 'Roast a snack'), act: (p) => this.roast(it, p) });
    } else if (t === 'fireworks') {
      it.cool = 0; this.racks.push(it);
      g.interactions.add({ id, pos: { x: it.rec.x, y, z: it.rec.z }, r: 2.2, label: () => (it.cool > 0 ? null : g.skills && g.skills.any('showman') ? 'Light the fireworks (free – Showman)' : 'Light the fireworks · ◈5'), act: (p) => this.light(it, p) });
    } else if (t === 'birdFeeder') {
      it.roost = [it.rec.x, it.rec.z, 2.8, 'sparrow']; this.feeders.push(it);
      if (g.life) (g.life.extraRoosts || (g.life.extraRoosts = [])).push(it.roost);
      g.interactions.add({ id, pos: { x: it.rec.x, y, z: it.rec.z }, r: 2, label: () => 'Top up the seed', act: (p) => { g.toast(p, '🐦 Seed topped up. Stand back and the sparrows will come.'); g.audio.sfx('flutter', p.pos); } });
    }
  }
  removed(it) {
    const g = this.game; g.interactions.remove('toy_' + it.rec.id); if (g.yard) g.yard.removed(it);
    for (const k of ['pads', 'balls', 'goals', 'rings', 'fires', 'racks', 'feeders']) this[k] = this[k].filter((x) => x !== it);
    if (it.roost && g.life && g.life.extraRoosts) g.life.extraRoosts = g.life.extraRoosts.filter((r) => r !== it.roost);
    if (it.rec.t === 'raceRing') this.race = {};
  }

  // ---------------------------------------------------------------- per-frame
  update(dt) {
    const g = this.game; this.t += dt;
    this.updatePads(dt); this.updateBalls(dt); this.updateRings(dt); if (g.yard) g.yard.update(dt);
    for (const f of this.fires) {
      const fl = f.flames; if (fl) { fl.scale.set(1 + Math.sin(this.t * 13 + f.rec.id) * 0.08, 1 + Math.sin(this.t * 9.3 + f.rec.id * 2) * 0.14 + Math.sin(this.t * 23) * 0.05, 1 + Math.cos(this.t * 11) * 0.08); fl.rotation.y += dt * 0.8; }
      if (this.near(f.rec.x, f.rec.z, 60) && Math.random() < dt * 9) this.fx.emit(f.rec.x + (Math.random() - 0.5) * 0.4, f.y + 0.6, f.rec.z + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.5, 1.5 + Math.random() * 1.5, (Math.random() - 0.5) * 0.5, 1.2 + Math.random(), Math.random() < 0.5 ? 'ember' : 'butter', -0.4, 1.2);
    }
    for (const r of this.racks) r.cool -= dt;
    for (let i = this.shows.length - 1; i >= 0; i--) {
      const s = this.shows[i]; s.t -= dt;
      while (s.queue.length && s.queue[0].at <= s.el) this.rocket(s, s.queue.shift());
      s.el += dt;
      for (let j = s.live.length - 1; j >= 0; j--) { const r = s.live[j]; r.t -= dt; r.y += r.vy * dt; r.x += r.vx * dt; r.z += r.vz * dt; this.fx.emit(r.x, r.y, r.z, (Math.random() - 0.5) * 0.4, -1, (Math.random() - 0.5) * 0.4, 0.45, '#FFD9A0', 1, 2); if (r.t <= 0) { this.burst(r); s.live.splice(j, 1); } }
      if (!s.queue.length && !s.live.length) this.shows.splice(i, 1);
    }
    this.fx.update(dt);
  }
  near(x, z, d) { return this.game.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - x, p.pos.z - z) < d); }

  updatePads(dt) {
    const g = this.game;
    for (const it of this.pads) {
      const top = it.y + 0.27, x = it.rec.x, z = it.rec.z;
      it.squash = damp(it.squash, 0, 9, dt); if (it.pad) it.pad.scale.set(1 + it.squash * 0.25, Math.max(0.2, 1 - it.squash * 2), 1 + it.squash * 0.25);
      for (const p of g.players) {
        if (!p || p.loc !== 'world' || (p.mode !== 'foot' && p.mode !== 'glide')) continue;
        if (Math.hypot(p.pos.x - x, p.pos.z - z) > 0.95 || p.pos.y > top + 0.3 || p.pos.y < top - 0.4 || p.vel.y > 0.5) continue;
        p.vel.y = 15.5; p.pos.y = top + 0.05; p.grounded = false; p.coyote = 0; p.airT = 0.3; p.mode = 'foot'; p.windup = -1;
        this.boing(it, p.pos); g.input.rumble(p.source, 0.35, 120);
        p.anim.play && p.anim.play('celebrate', 0.6);
        if (!this.data.padTip && p.rec.equipment.includes('glider')) { this.data.padTip = true; g.toast(p, 'Hold [jump] near the top to open your glider.'); }
      }
      for (const v of g.vehicles.list) {
        if (v.airborne || Math.hypot(v.x - x, v.z - z) > 1.2 + v.spec.radius * 0.5) continue;
        v.vy = 12; v.y += 0.4; v.airborne = true; this.boing(it, v);
        const d = v.occ[0]; if (d) g.input.rumble(d.source, 0.5, 180);
      }
      for (const bl of this.balls) { const b = bl.ball; if (Math.hypot(b.x - x, b.z - z) < 1 && b.y < top + 0.6 && b.vy <= 0.5) { b.vy = 13; this.boing(it, b); } }
    }
  }
  boing(it, pos) { it.squash = 1; this.game.audio.sfx('boing', pos); for (let i = 0; i < 10; i++) { const a = Math.random() * 6.28; this.fx.emit(it.rec.x + Math.cos(a) * 0.8, it.y + 0.3, it.rec.z + Math.sin(a) * 0.8, Math.cos(a) * 2, 2.5, Math.sin(a) * 2, 0.6, 'butter', 6, 1); } }

  // ---------------------------------------------------------------- ball & goals
  kick(it, p, power, lift) {
    const b = it.ball; if (b.cool > 0) return;
    const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    b.vx = fx * power + p.vel.x * 0.4; b.vz = fz * power + p.vel.z * 0.4; b.vy = lift; b.last = p.slot; b.cool = 0.25;
    p.anim.play('attack', 0.45);
    this.game.audio.sfx('kick', b); this.game.input.rumble(p.source, 0.4, 90);
  }
  updateBalls(dt) {
    const g = this.game, w = g.world, R = 0.45;
    for (const it of this.balls) {
      const b = it.ball; b.cool -= dt;
      if (b.reset !== undefined) { b.reset -= dt; if (b.reset <= 0) { b.reset = undefined; this.home(it); } }
      // players and vehicles push the ball
      for (const p of g.players) {
        if (!p || p.loc !== 'world' || p.mode === 'vehicle') continue;
        const dx = b.x - p.pos.x, dz = b.z - p.pos.z, d = Math.hypot(dx, dz);
        if (d > R + 0.42 || d < 1e-4 || b.y - R > p.pos.y + 1.5 || b.y + R < p.pos.y) continue;
        const nx = dx / d, nz = dz / d, push = R + 0.42 - d; b.x += nx * push; b.z += nz * push;
        const hs = Math.hypot(p.vel.x, p.vel.z), into = (p.vel.x * nx + p.vel.z * nz);
        if (into > 0.6 && b.cool <= 0) { const k = 1.45 + (hs > 5 ? 0.35 : 0); b.vx = nx * into * k + p.vel.x * 0.3; b.vz = nz * into * k + p.vel.z * 0.3; b.vy = Math.max(b.vy, hs > 5 ? 3.2 : 1.6); b.last = p.slot; b.cool = 0.18; g.audio.sfx('kick', b); }
      }
      for (const v of g.vehicles.list) {
        const dx = b.x - v.x, dz = b.z - v.z, d = Math.hypot(dx, dz), m = R + v.spec.radius;
        if (d > m || d < 1e-4 || b.cool > 0) continue;
        const nx = dx / d, nz = dz / d, vvx = Math.sin(v.yaw) * v.speed, vvz = Math.cos(v.yaw) * v.speed, into = vvx * nx + vvz * nz;
        b.x = v.x + nx * m; b.z = v.z + nz * m;
        if (into > 0.5) { b.vx = nx * into * 1.5 + vvx * 0.3; b.vz = nz * into * 1.5 + vvz * 0.3; b.vy = 3 + Math.abs(v.speed) * 0.25; b.cool = 0.2; const dr = v.occ[0]; b.last = dr ? dr.slot : -1; g.audio.sfx('kick', b); }
      }
      // integrate
      const ox = b.x, oz = b.z;
      b.vy -= 18 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      const pt = { x: b.x, z: b.z };
      if (w.col.resolve(pt, R, b.y - R, R * 2, 'world')) {
        let nx = pt.x - b.x, nz = pt.z - b.z; const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;
        const vn = b.vx * nx + b.vz * nz; if (vn < 0) { b.vx -= 1.7 * vn * nx; b.vz -= 1.7 * vn * nz; if (vn < -3) g.audio.sfx('bump', b); }
        b.x = pt.x; b.z = pt.z;
      }
      const h = w.height(b.x, b.z), gnd = Math.max(h, w.col.topAt(b.x, b.z, b.y - R, 'world', 0.35), this.b.rampTop(b.x, b.z, b.y - R));
      if (b.y - R <= gnd) {
        b.y = gnd + R;
        if (b.vy < -2.5) { b.vy = -b.vy * 0.55; if (b.vy > 3) g.audio.sfx('thunk', b); } else b.vy = 0;
        const fr = Math.exp(-0.9 * dt); b.vx *= fr; b.vz *= fr;
        // roll down slopes
        const n = w.terrain.normal(b.x, b.z, this._n || (this._n = new THREE.Vector3())); b.vx += n.x * 9 * dt; b.vz += n.z * 9 * dt;
      }
      if (h < -0.5 && b.y < 0.2) { b.y = Math.max(b.y, -0.05); b.vy = Math.max(b.vy, 0); b.vx *= 0.97; b.vz *= 0.97; b.lost += dt; } else b.lost = 0;
      // keep it bounded
      if (b.lost > 3 || Math.hypot(b.x - it.rec.x, b.z - it.rec.z) > 160 || b.y < -20) { this.home(it); g.toast(null, '⚽ The ball rolled away – it\'s back on its spot.'); }
      // roll visually
      const mx = b.x - ox, mz = b.z - oz, dist = Math.hypot(mx, mz);
      if (dist > 1e-4) { this._ax = this._ax || new THREE.Vector3(); this._ax.set(mz / dist, 0, -mx / dist); it.obj.rotateOnWorldAxis(this._ax, dist / R); }
      it.obj.position.set(b.x, b.y, b.z);
      for (const gl of this.goals) this.checkGoal(it, gl);
    }
  }
  home(it) { const b = it.ball; b.x = it.rec.x; b.z = it.rec.z; b.y = this.b.baseY(b.x, b.z) + 2.5; b.vx = b.vz = b.vy = 0; b.lost = 0; }
  checkGoal(bl, gl) {
    const b = bl.ball; if (b.reset !== undefined) return;
    const c = Math.cos(gl.rec.rot), s = Math.sin(gl.rec.rot), dx = b.x - gl.rec.x, dz = b.z - gl.rec.z;
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    if (Math.abs(lx) > 1.85 || lz > -0.35 || lz < -1.5 || b.y > gl.y + 2.0) return;
    const g = this.game, st = this.data; st.score = st.score || [0, 0];
    const who = b.last >= 0 ? g.players[b.last] : null;
    if (who) { st.score[who.slot]++; who.rec.xp.builder = (who.rec.xp.builder || 0) + 2; }
    gl.score++;
    b.reset = 2.2; b.vx *= 0.2; b.vz *= 0.2;
    const two = g.players.filter(Boolean).length > 1;
    g.banner(null, 'GOAL!', who ? (two ? `${who.name} scores · ${g.players[0] ? g.players[0].name : 'P1'} ${st.score[0]} – ${st.score[1]} ${g.players[1] ? g.players[1].name : 'P2'}` : `${who.name} has scored ${st.score[who.slot]}`) : 'What a strike.');
    g.audio.sfx('cheer', b); g.audio.sfx('goal', b);
    for (const p of g.players) if (p) g.input.rumble(p.source, 0.5, 260);
    for (let i = 0; i < 140; i++) { const a = Math.random() * 6.28, sp = 2 + Math.random() * 5; this.fx.emit(gl.rec.x + (Math.random() - 0.5) * 4 * c, gl.y + 2.3, gl.rec.z - (Math.random() - 0.5) * 4 * s, Math.cos(a) * sp, 3 + Math.random() * 5, Math.sin(a) * sp, 1.6 + Math.random(), BURST_COLS[i % BURST_COLS.length], 7, 1.2, 2); }
    this.cheerNpcs(gl.rec.x, gl.rec.z, 30);
    g.bus.emit('goal');
  }
  cheerNpcs(x, z, r) {
    for (const n of this.game.npcs.list) {
      if (!n.visible || n.loc !== 'world' || n.talkingTo || Math.hypot(n.pos.x - x, n.pos.z - z) > r) continue;
      try { n.anim.play('celebrate', 1.6); n.ch.face.expression = 'laugh'; n.exprT = 1.6; } catch (e) { /* no anim */ }
    }
  }

  // ---------------------------------------------------------------- race rings
  updateRings(dt) {
    const g = this.game, rings = this.rings, n = rings.length;
    const nexts = new Set();
    for (const p of g.players) {
      if (!p || p.loc !== 'world' || n < 2) continue;
      const r = this.race[p.slot] || (this.race[p.slot] = { next: 0, t: 0, on: false });
      if (r.on) { r.t += dt; r.idle += dt; if (r.idle > 60) { r.on = false; r.next = 0; g.toast(p, 'Race abandoned.'); } }
      const it = rings[r.next]; if (!it) { r.next = 0; continue; }
      nexts.add(it);
      const cx = it.rec.x, cy = it.y + 3.2, cz = it.rec.z, py = p.pos.y + (p.mode === 'vehicle' ? 0.8 : 1.0);
      if (Math.hypot(p.pos.x - cx, py - cy, p.pos.z - cz) > 2.6) continue;
      g.audio.sfx('ring', p.pos); g.input.rumble(p.source, 0.25, 80);
      for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; this.fx.emit(cx + Math.cos(a) * 2.2 * Math.cos(it.rec.rot), cy + Math.sin(a) * 2.2, cz - Math.cos(a) * 2.2 * Math.sin(it.rec.rot), Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0, 0.7, 'butter', 0, 1); }
      if (r.next === 0) { r.on = true; r.t = 0; r.idle = 0; r.next = 1; g.toast(p, `🏁 Go! Ring 1/${n}`); continue; }
      r.idle = 0;
      if (r.next < n - 1) { r.next++; g.toast(p, `Ring ${r.next}/${n} · ${r.t.toFixed(1)} s`); continue; }
      // finish
      const key = n + ':' + rings.map((q) => q.rec.id).join(','), best = this.data.best || (this.data.best = {});
      const prev = best[key], rec = !prev || r.t < prev;
      if (rec) best[key] = r.t;
      g.banner(p, rec ? '🏁 New best lap!' : '🏁 Lap complete', `${r.t.toFixed(2)} s${prev ? ` · best ${Math.min(prev, r.t).toFixed(2)} s` : ''} · ${n} rings`);
      g.audio.sfx('cheer', p.pos); if (rec) this.confetti(cx, cy, cz);
      r.on = false; r.next = 0;
      g.state.stats.races = (g.state.stats.races || 0) + 1; p.rec.xp.builder = (p.rec.xp.builder || 0) + 2;
    }
    // ring visuals: the next ring for anyone glows and pulses
    for (const it of rings) {
      const on = nexts.has(it), m = it.ringM;
      const target = on ? 0.6 + Math.sin(this.t * 6) * 0.35 : 0;
      m.emissive.set(on ? PALETTE.mustard : '#000000'); m.emissiveIntensity = target;
      for (const l of it.lights) l.visible = on || n < 2;
    }
  }
  confetti(x, y, z) { for (let i = 0; i < 120; i++) { const a = Math.random() * 6.28, e = Math.random() * 3.14 - 1.57, sp = 4 + Math.random() * 4; this.fx.emit(x, y, z, Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + 2, Math.sin(a) * Math.cos(e) * sp, 1.8, BURST_COLS[i % BURST_COLS.length], 5, 1.4, 2); } }

  // ---------------------------------------------------------------- campfire & fireworks
  roast(it, p) {
    const g = this.game;
    p.anim.play('interact', 1.2);
    const heal = p.rec.health < p.rec.maxHealth;
    p.rec.health = p.rec.maxHealth; p.ch.face.expression = 'happy'; p.exprT = 2;
    if (p.hasItem('chestnut', 3)) { p.give('chestnut', -3); p.give('roast_chestnuts', 1); g.toast(p, `🔥 You roast a handful of chestnuts (+1 Roast Chestnuts). ${heal ? 'Hearts restored.' : ''}`); }
    else { const snack = ['a marshmallow', 'a crumpet', 'chestnuts', 'a sausage', 'toast on a stick'][Math.floor(Math.random() * 5)]; g.toast(p, `🔥 You roast ${snack}. ${heal ? 'Hearts restored.' : 'Lovely.'}`); }
    g.audio.sfx('sizzle', p.pos);
    for (let i = 0; i < 30; i++) this.fx.emit(it.rec.x, it.y + 0.6, it.rec.z, (Math.random() - 0.5) * 2, 2 + Math.random() * 3, (Math.random() - 0.5) * 2, 1 + Math.random(), 'ember', 1, 1);
  }
  light(it, p) {
    const g = this.game;
    if (it.cool > 0) return;
    const free = g.skills && g.skills.any('showman');
    if (!free && g.state.funds < 5) { g.toast(p, 'You need ◈5 for powder.'); return; }
    if (!free) g.state.funds -= 5; it.cool = 9;
    p.anim.play('interact', 0.6); g.audio.sfx('fuse', it.obj.position);
    const night = g.light && g.light.state ? g.light.state.night : 0;
    const count = 7 + Math.floor(Math.random() * 4), queue = [];
    for (let i = 0; i < count; i++) queue.push({ at: 0.8 + i * (0.45 + Math.random() * 0.35), kind: ['peony', 'ring', 'willow', 'crackle', 'duo'][Math.floor(Math.random() * 5)] });
    queue.push({ at: queue[queue.length - 1].at + 0.9, kind: 'finale' });
    this.shows.push({ it, queue, live: [], el: 0, t: 0 });
    g.toast(p, night > 0.5 ? '🎆 Stand back…' : '🎆 Stand back… (they look even better after dark)');
    g.bus.emit('fireworks');
  }
  rocket(s, q) {
    const o = s.it.rec, y = s.it.y + 1.1, a = Math.random() * 6.28, lean = Math.random() * 1.4;
    const r = { x: o.x + (Math.random() - 0.5) * 0.5, y, z: o.z + (Math.random() - 0.5) * 0.5, vx: Math.cos(a) * lean, vy: 17 + Math.random() * 5, vz: Math.sin(a) * lean, t: 1.1 + Math.random() * 0.4, kind: q.kind };
    s.live.push(r); this.game.audio.sfx('rocket', r);
    if (q.kind === 'finale') for (let i = 0; i < 4; i++) { const a2 = i * 1.57 + Math.random(); s.live.push({ ...r, vx: Math.cos(a2) * 3, vz: Math.sin(a2) * 3, t: r.t + i * 0.12, kind: i % 2 ? 'peony' : 'ring' }); }
  }
  burst(r) {
    const fx = this.fx, cA = BURST_COLS[Math.floor(Math.random() * BURST_COLS.length)], cB = BURST_COLS[Math.floor(Math.random() * BURST_COLS.length)];
    const N = r.kind === 'finale' ? 160 : r.kind === 'willow' ? 120 : 100;
    for (let i = 0; i < N; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * 6.28, sq = Math.sqrt(1 - u * u);
      let dx = sq * Math.cos(th), dy = u, dz = sq * Math.sin(th), sp = 8 + Math.random() * 2;
      if (r.kind === 'ring') { const a = i / N * 6.28; dx = Math.cos(a); dy = Math.sin(a) * 0.35; dz = Math.sin(a); sp = 11; }
      const col = r.kind === 'duo' ? (i % 2 ? cA : cB) : cA;
      if (r.kind === 'willow') fx.emit(r.x, r.y, r.z, dx * sp * 0.7, dy * sp * 0.7, dz * sp * 0.7, 2.6 + Math.random(), 'honey', 5, 1.5, 1);
      else fx.emit(r.x, r.y, r.z, dx * sp, dy * sp, dz * sp, 1.5 + Math.random() * 0.6, col, 4, 1.6, r.kind === 'crackle' ? 2 : 0);
    }
    for (let i = 0; i < 12; i++) fx.emit(r.x, r.y, r.z, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, 0.25, 'white', 0, 3);
    this.game.audio.sfx('bang', r);
    if (r.kind === 'finale' || Math.random() < 0.3) this.cheerNpcs(r.x, r.z, 60);
  }
}
