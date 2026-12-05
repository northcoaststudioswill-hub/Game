// Crumbs: eraser crumbs, alive, past the last line.
//
// Where they come from: every time a Draft rubs out a limb to draw it again (a Scrawl's correction, a
// Hatcher redrawing its back, one Hatcher grooming another), crumbs fall off where it rubbed. They lie
// still a moment, uncurl a little, and roll away. A Draft that comes apart sheds a handful.
//
// What they do: they eat graphite. The Drafts' footprints (scuffs), the Makers' ruled perspective lines
// on the ground (study.js: each segment shrinks as it is eaten, then is gone), and kept lines, if one is
// left lying (it goes thin and short). One that has eaten enough grows fat and splits in two. Old ones
// dry out and crumble. They will not roll onto written ground.
//
// Who minds: the Scrawls stamp at them (the ones caught go to dust: whatever crumbs eat, they would eat a
// Draft too); the Hatchers go along the ruled lines the crumbs have eaten and rule them in again (life.js).
// He can scatter them by running through them. If he stands still on blank ground they gather at his
// feet and nibble, and he is a little rubbed out: he is graphite too, to them.
//
// One instanced mesh: a curled shaving, pinkish, grey with graphite at one end, rolling about its curl.

import * as THREE from 'three';

const MAX = 56;
const V = THREE.Vector3;

function curlGeometry() {
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, a = t * Math.PI * 2 * 1.15, r = 0.034 * (1 - 0.45 * t);
    pts.push(new V((t - 0.5) * 0.15, Math.sin(a) * r, Math.cos(a) * r));
  }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.019, 7, false);
  const P = g.attributes.position, col = new Float32Array(P.count * 3);
  const pink = new THREE.Color('#dcbcb1'), lead = new THREE.Color('#5a5552'), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const t = (P.getX(i) / 0.15) + 0.5, k = Math.min(1, Math.max(0, (t - 0.62) / 0.3));
    c.copy(pink).lerp(lead, k * (0.7 + 0.3 * Math.sin(i * 1.7))); col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

export class Crumbs {
  constructor(drafts) {
    this.D = drafts; this.list = [];
    this.mesh = new THREE.InstancedMesh(curlGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }), MAX);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.name = 'crumbs';
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._s = new V(); this._p = new V();
    this._zero = new THREE.Matrix4().makeScale(0, 0, 0);
    this.feetT = 0; this.nibbleT = 0;
    // a few about already
    for (let i = 0; i < 9; i++) { const x = -12 + Math.random() * 26, z = -45 - Math.random() * 11; this.spawn(x, null, z, 1, 0.8 + Math.random() * 0.6, true); }
  }

  /** n crumbs dropping from (x, y, z) (y null: already on the ground). */
  spawn(x, y, z, n = 1, size = 0.9, settled = false) {
    const W = this.D.world.collision;
    for (let k = 0; k < n; k++) {
      if (this.list.length >= MAX) { const old = this.list.reduce((a, b) => (a.age > b.age ? a : b)); old.state = 'dry'; old.t = 0; return; }
      const gx = x + (Math.random() - 0.5) * 0.4 * n, gz = z + (Math.random() - 0.5) * 0.4 * n, gy = W.groundHeight(gx, gz, (y ?? 40) + 0.5);
      this.list.push({
        p: new V(gx, y ?? gy, gz), vy: 0, gy, yaw: Math.random() * 6.28, roll: Math.random() * 6.28, size: size * (0.85 + Math.random() * 0.3),
        state: settled ? 'still' : 'fall', t: 0, dur: 0.6 + Math.random(), age: settled ? Math.random() * 60 : 0, life: 150 + Math.random() * 90,
        food: null, look: 0, seed: Math.random() * 100, vx: 0, vz: 0, nib: false,
      });
    }
  }

  /** Crumbs within r of (x, z). */
  count(x, z, r) { let n = 0; for (const c of this.list) if (c.state !== 'dry' && c.state !== 'dust' && Math.hypot(c.p.x - x, c.p.z - z) < r) n++; return n; }
  nearest(x, z, r) { let b = null, bd = r; for (const c of this.list) { if (c.state === 'dry' || c.state === 'dust') continue; const d = Math.hypot(c.p.x - x, c.p.z - z); if (d < bd) { bd = d; b = c; } } return b; }
  /** A Scrawl's foot coming down: the ones under it go to dust, the rest scatter. */
  stamp(x, z, r = 1.3) {
    let n = 0;
    for (const c of this.list) {
      if (c.state === 'dry' || c.state === 'dust') continue;
      const d = Math.hypot(c.p.x - x, c.p.z - z);
      if (d < r * 0.65) { c.state = 'dust'; c.t = 0; n++; }
      else if (d < r * 1.8) this.flee(c, x, z, 2.2);
    }
    return n;
  }
  flee(c, x, z, sp = 1.6) {
    const dx = c.p.x - x, dz = c.p.z - z, d = Math.hypot(dx, dz) || 1;
    c.state = 'flee'; c.t = 0; c.dur = 0.8 + Math.random() * 0.5; c.vx = dx / d * sp; c.vz = dz / d * sp; c.food = null;
  }
  note(id, c) { const L = this.D.app.lives; if (L) L.note(id, c.p.x, c.p.z, 14); }

  /** Something to eat near by: a kept line first, then a footprint, then the ruled ground. */
  findFood(c) {
    const D = this.D;
    for (const k of D.kept) if (k.got < 0 && Math.hypot(k.x - c.p.x, k.z - c.p.z) < 8) return { kind: 'kept', k, x: k.x, z: k.z };
    let best = null, bd = 7;
    for (const s of D.list) for (const f of s.scuffs) { const d = Math.hypot(f.x - c.p.x, f.z - c.p.z); if (d < bd) { bd = d; best = { kind: 'scuff', s, f, x: f.x, z: f.z }; } }
    if (best) return best;
    const G = D.margin.ground; bd = 6;
    for (const g of G.segs) {
      if (!g.ground || g.eaten >= 1 || g.taken) continue;
      const d = Math.hypot(g.x - c.p.x, g.z - c.p.z); if (d < bd) { bd = d; best = { kind: 'seg', g, x: g.x, z: g.z }; }
    }
    return best;
  }

  update(dt, time) {
    const D = this.D, c0 = D.app.controller, pp = c0.pos, W = D.world.collision, lineZ = D.lineZ;
    dt = Math.min(dt, 0.05);
    const blank = pp.z < lineZ(pp.x) - 0.2, still = c0.speed < 0.25 && c0.grounded;
    this.feetT = blank && still ? this.feetT + dt : 0;
    let nibbling = 0, groundDirty = false;
    // the turn of the day: they all roll home under the still life's plinth and lie in a heap till first light
    const V0 = D.app.village, ph = V0 ? V0.phase : 0.5, heapTime = ph > 0.88 || ph < 0.03;
    const scrawls = D.list.filter((s) => s.alive && s.kind === 'scrawl' && s.mode === 'life');
    const born = [];
    for (const c of this.list) {
      c.t += dt; c.age += dt;
      const dP = Math.hypot(pp.x - c.p.x, pp.z - c.p.z);
      if (dP < 8) this.note('crumb-first', c);
      if (c.age > c.life && c.state !== 'dust') { c.state = 'dry'; }
      // scattered by him running through
      if (c.state !== 'dry' && c.state !== 'dust' && c.state !== 'fall' && c0.speed > 3 && dP < 1.8 + c0.speed * 0.15) this.flee(c, pp.x, pp.z, 2.4);
      let mx = 0, mz = 0, sp = 0;
      switch (c.state) {
        case 'fall':
          c.vy -= 9.8 * dt; c.p.y += c.vy * dt;
          if (c.p.y <= c.gy) { c.p.y = c.gy; c.state = 'still'; c.t = 0; c.dur = 0.8 + Math.random() * 1.2; }
          break;
        case 'still':
          if (c.t > c.dur) { c.state = 'seek'; c.t = 0; }
          break;
        case 'heap': {
          if (!heapTime) { c.state = 'seek'; c.t = 0; break; }
          const hx = -6.5 + Math.sin(c.seed) * 0.55, hz = -44.9 + Math.cos(c.seed * 1.7) * 0.35, d = Math.hypot(hx - c.p.x, hz - c.p.z);
          if (d > 0.08) { mx = hx - c.p.x; mz = hz - c.p.z; sp = 0.5; }
          else if (dP < 12) this.note('crumb-heap', c);
          break;
        }
        case 'seek': {
          if (heapTime && c.food?.kind !== 'feet') { c.state = 'heap'; c.food = null; break; }
          // to food; or, with him standing still on blank ground near, to his feet
          if (this.feetT > 2 && dP < 6) { c.food = { kind: 'feet', x: pp.x, z: pp.z }; }
          else if (!c.food || c.t > 6) { c.food = this.findFood(c); c.t = 0; if (c.food && c.food.kind === 'seg') c.food.g.taken = c; }
          if (!c.food) {
            // nothing to eat: after the nearest Scrawl, a little behind it, like gulls after a plough (its corrections shed more of them, and leave scuffs)
            let o = null, od = 9;
            for (const s of scrawls) { const d = Math.hypot(s.pos.x - c.p.x, s.pos.z - c.p.z); if (d < od) { od = d; o = s; } }
            if (o) {
              const bx = o.pos.x - Math.sin(o.yaw) * (1.2 + (c.seed % 1) * 0.6), bz = o.pos.z - Math.cos(o.yaw) * (1.2 + (c.seed % 1) * 0.6), d = Math.hypot(bx - c.p.x, bz - c.p.z);
              if (d > 0.3) { mx = bx - c.p.x; mz = bz - c.p.z; sp = Math.min(1.2, 0.3 + d * 0.4); }
              if (dP < 14 && o.vel.lengthSq() > 0.1) this.note('crumb-follow', c);
              break;
            }
            c.look += dt; mx = Math.sin(c.seed + c.look * 0.3); mz = Math.cos(c.seed * 1.3 + c.look * 0.25); sp = 0.18; break;
          }
          const F = c.food; if (F.kind === 'feet') { F.x = pp.x; F.z = pp.z; }
          const dx = F.x - c.p.x, dz = F.z - c.p.z, d = Math.hypot(dx, dz);
          if (d < (F.kind === 'feet' ? 0.45 : 0.25)) { c.state = 'eat'; c.t = 0; }
          else { mx = dx / d; mz = dz / d; sp = 0.6; }
          break;
        }
        case 'eat': {
          const F = c.food;
          c.look = Math.sin(c.t * 14) * 0.12;
          if (!F) { c.state = 'seek'; break; }
          if (F.kind === 'feet') {
            if (this.feetT === 0 || dP > 0.9) { c.state = 'seek'; c.food = null; break; }
            nibbling++;
          } else if (F.kind === 'scuff') {
            if (c.t > 1.2) { const i = F.s.scuffs.indexOf(F.f); if (i >= 0) F.s.scuffs.splice(i, 1); c.size += 0.03; c.state = 'seek'; c.food = null; this.note('crumb-eat', c); }
          } else if (F.kind === 'seg') {
            F.g.eaten += dt * 0.16; c.size += dt * 0.02; groundDirty = true;
            if (F.g.eaten >= 1) { F.g.eaten = 1; F.g.taken = null; c.state = 'seek'; c.food = null; this.note('crumb-eat', c); }
          } else if (F.kind === 'kept') {
            const k = F.k;
            if (k.got >= 0 || !D.kept.includes(k)) { c.state = 'seek'; c.food = null; break; }
            k.thin = (k.thin || 0) + dt * 0.03; c.size += dt * 0.02;
            this.note('crumb-kept', c);
          }
          // fat enough: it splits in two
          if (c.size > 1.75) { c.size *= 0.55; born.push(c); this.note('crumb-split', c); }
          break;
        }
        case 'flee':
          mx = c.vx; mz = c.vz; sp = 1; c.vx *= Math.exp(-dt * 1.5); c.vz *= Math.exp(-dt * 1.5);
          if (c.t > c.dur) { c.state = 'seek'; c.t = 0; c.food = null; }
          break;
        case 'dust': case 'dry': break;
      }
      if (sp > 0) {
        const step = sp * dt, l = Math.hypot(mx, mz) || 1;
        const q = this._p.set(c.p.x + mx / l * step * (c.state === 'flee' ? Math.hypot(mx, mz) : 1), c.p.y, c.p.z + mz / l * step * (c.state === 'flee' ? Math.hypot(mx, mz) : 1));
        W.resolve(q, 0.08, 0.15, 0.06);
        const m = lineZ(q.x) - 0.35; if (q.z > m) q.z = m;            // never onto written ground
        const moved = Math.hypot(q.x - c.p.x, q.z - c.p.z);
        c.roll += moved / (0.04 * c.size);
        c.yaw += Math.atan2(Math.sin(Math.atan2(mx, mz) - c.yaw), Math.cos(Math.atan2(mx, mz) - c.yaw)) * Math.min(1, dt * 6);
        c.p.x = q.x; c.p.z = q.z;
        c.gy = W.groundHeight(c.p.x, c.p.z, c.p.y + 0.5); c.p.y = c.gy;
      }
      if (c.size > 0) c.size = Math.min(c.size, 2);
    }
    if (groundDirty) D.margin.ground.refresh();
    for (const c of born) this.spawn(c.p.x + 0.12, null, c.p.z + 0.12, 1, c.size / 0.9, true);
    // nibbling at his feet: a little of him rubbed out
    if (nibbling) {
      this.nibbleT += dt;
      D.app.player.damage(Math.min(3, nibbling) * 0.6 * dt, 'crumbs'); D.sinceHurt = 0;
      if (this.nibbleT > 1.5) { this.nibbleT = 0; D.app.character.flash = Math.max(D.app.character.flash, 0.25); D.app.sound.scratch(pp, 5); if (D.app.lives) D.app.lives.note('crumb-feet'); }
    }
    // the dead: dust puffs away at once, the dried crumble slowly
    this.list = this.list.filter((c) => !((c.state === 'dust' && c.t > 0.35) || (c.state === 'dry' && c.t > 3)));
    this.draw(time);
  }

  draw(time) {
    const M = this.mesh; let i = 0;
    for (const c of this.list) {
      let s = c.size;
      if (c.state === 'dust') s *= Math.max(0, 1 - c.t / 0.35) * (1 + c.t * 3);
      if (c.state === 'dry') s *= Math.max(0, 1 - c.t / 3);
      const wob = c.state === 'eat' ? Math.sin(time * 18 + c.seed) * 0.15 : 0;
      this._e.set(c.roll + wob, c.yaw + Math.PI / 2, c.look);
      this._q.setFromEuler(this._e); this._s.setScalar(s);
      this._m.compose(this._p.set(c.p.x, c.p.y + 0.034 * s, c.p.z), this._q, this._s);
      M.setMatrixAt(i++, this._m);
    }
    for (let k = i; k < MAX; k++) M.setMatrixAt(k, this._zero);
    M.instanceMatrix.needsUpdate = true;
  }

  dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.dispose(); }
}
