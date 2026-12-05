// AMBIENT LIFE: the small moving things that make Scrap City feel lived in. None of it touches play.
//   Pigeons peck about in little flocks (the plaza, Kip's roof, Coo-Coo Cal's coop, Lot 9, the diner, the
//   quay, the junkyard, Rust Avenue, Gutter Street). Come near and they burst into the air with a flutter,
//   then drift back down a while later.
//   Steam rises from manholes, drain grates, the canal's outflow pipe and the diner's roof vent.
//   Loose sheets of newspaper tumble down the streets on the wind; ride through them and they kick up.
//   A couple of neon signs stutter now and then.
// Everything is instanced: three meshes for the birds, one for steam, one for litter.
import * as THREE from 'three';
import { mergeGeos } from './builder.js';
import { toon } from './materials.js';

const FLOCKS = [
  { name: 'plaza', x: -7, y: 0, z: 22, n: 7 }, { name: 'plaza west', x: -19, y: 0, z: -14, n: 5 },
  { name: "Kip's roof", x: 14, y: 8.35, z: -46.6, n: 5 }, { name: "Cal's coop", x: -35.5, y: 9.35, z: -45.5, n: 7 },
  { name: 'Lot 9', x: -75, y: 0, z: -40, n: 6 }, { name: 'the diner', x: 59, y: 0, z: 47.5, n: 5 },
  { name: 'the quay', x: -22, y: 0, z: -84, n: 6 }, { name: 'the junkyard', x: 5, y: 0, z: 74, n: 5 },
  { name: 'Rust Avenue', x: -122, y: 0, z: 12, n: 5 }, { name: 'Gutter Street', x: -30, y: 0, z: 36, n: 5 },
];
// steam vents: [x, y, z, strength]
const VENTS = [[-40, 0, -56, 1], [24, 0, -56, 1], [-104, 0, -30, 0.8], [56, 0, 36, 0.8], [-110, 0, 20, 0.8], [118, 0, -10, 0.7], [-8, 0, 36, 0.9],
  [-48, 0, -50.6, 0.6], [16, 0, -50.6, 0.6], [89, -1.5, -70, 1.3], [63, 5.2, 58, 0.7], [-20, 7.8, -48.4, 0.5], [16, 9.3, -38, 0.5], [-48, 11.1, -38, 0.8]];
// litter zones: [x0, x1, z0, z1, sheets]
const LITTER = [[-118, 118, -60, -52, 26], [-118, -101, -70, 44, 10], [-96, -62, -56, -35, 7], [-58, 30, 31, 41, 9], [-28, 28, 18, 29, 6]];
const WIND = new THREE.Vector3(1, 0, 0.35).normalize();

export class Ambient {
  constructor(g) {
    this.g = g; this.t = 0;
    const low = g.low, scene = g.scene, cw = g.world;
    const _v = new THREE.Vector3(), out = { normal: new THREE.Vector3() };
    const groundAt = (x, z, yMax) => cw.ground(x, z, yMax, out).y;

    // ---------------------------------------------------------------- pigeons
    const body = [], wingL = [], wingR = [];
    const at = (geo, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0) => { geo.scale(sx, sy, sz); geo.rotateX(rx); geo.translate(x, y, z); return geo; };
    body.push(at(new THREE.SphereGeometry(1, 8, 6), 0, 0.14, 0, 0.1, 0.095, 0.16));
    body.push(at(new THREE.SphereGeometry(0.062, 8, 6), 0, 0.25, 0.13));
    body.push(at(new THREE.ConeGeometry(0.018, 0.06, 5), 0, 0.245, 0.205, 1, 1, 1, Math.PI / 2));
    body.push(at(new THREE.BoxGeometry(0.1, 0.02, 0.14), 0, 0.15, -0.18, 1, 1, 1, 0.3));
    body.push(at(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 4), -0.04, 0.035, 0.01));
    body.push(at(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 4), 0.04, 0.035, 0.01));
    wingL.push(at(new THREE.BoxGeometry(0.24, 0.014, 0.13), -0.12, 0, 0)); // pivot at the shoulder
    wingR.push(at(new THREE.BoxGeometry(0.24, 0.014, 0.13), 0.12, 0, 0));
    const bmat = toon(0xffffff, { cache: false });
    const N = FLOCKS.reduce((s, f) => s + (low ? Math.ceil(f.n / 2) : f.n), 0);
    const mk = (list) => { const m = new THREE.InstancedMesh(mergeGeos(list), bmat, N); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = false; scene.add(m); return m; };
    this.birdMesh = mk(body); this.wingL = mk(wingL); this.wingR = mk(wingR);
    const greys = [0x8a8f9c, 0x9aa0ab, 0x6f7480, 0xd8d8d8, 0x8c7a6a, 0x7d8594];
    this.birds = []; this.flocks = FLOCKS.map((f) => ({ ...f, birds: [] }));
    let k = 0;
    for (const f of this.flocks) {
      const n = low ? Math.ceil(f.n / 2) : f.n;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + k, r = 0.6 + (i % 3) * 0.6;
        const hx = f.x + Math.cos(a) * r, hz = f.z + Math.sin(a) * r;
        const b = { f, i: k, home: new THREE.Vector3(hx, groundAt(hx, hz, f.y + 0.5), hz), pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: a * 3, mode: 'ground', t: Math.random() * 2, hop: null, peck: 0, flap: Math.random() * 6, away: 0 };
        b.pos.copy(b.home); f.birds.push(b); this.birds.push(b);
        const c = new THREE.Color(greys[k % greys.length]);
        for (const m of [this.birdMesh, this.wingL, this.wingR]) m.setColorAt(k, c);
        k++;
      }
    }
    this.scared = 0; // flocks put to flight (for the bot)

    // ---------------------------------------------------------------- steam
    const sc = document.createElement('canvas'); sc.width = sc.height = 64; const sg = sc.getContext('2d');
    const grd = sg.createRadialGradient(32, 32, 2, 32, 32, 31); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.5, 'rgba(255,255,255,0.45)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    sg.fillStyle = grd; sg.fillRect(0, 0, 64, 64);
    const st = new THREE.CanvasTexture(sc);
    this.SMAX = low ? 60 : 140;
    this.steamMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true }), this.SMAX);
    this.steamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.steamMesh.frustumCulled = false; this.steamMesh.renderOrder = 3;
    this.steamMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.SMAX * 3), 3);
    scene.add(this.steamMesh);
    this.puffs = []; this.vents = VENTS.map(([x, y, z, s]) => ({ x, y, z, s, t: Math.random() }));

    // ---------------------------------------------------------------- litter
    const LN = LITTER.reduce((s, z) => s + (low ? Math.ceil(z[4] / 2) : z[4]), 0);
    this.litterMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.46, 0.6), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), LN);
    this.litterMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.litterMesh.frustumCulled = false;
    scene.add(this.litterMesh);
    const papers = [0xe9e4d4, 0xd8d2bf, 0xf4f1ea, 0xc9c2ad, 0xf0d9d9];
    this.sheets = []; let j = 0;
    for (const [x0, x1, z0, z1, n0] of LITTER) {
      const n = low ? Math.ceil(n0 / 2) : n0;
      for (let i = 0; i < n; i++) {
        const s = { zone: [x0, x1, z0, z1], pos: new THREE.Vector3(x0 + Math.random() * (x1 - x0), 0.02, z0 + Math.random() * (z1 - z0)), vy: 0, rot: new THREE.Euler(-Math.PI / 2, Math.random() * 6, 0, 'YXZ'), spin: 0, kick: 0, speed: 0.6 + Math.random() * 0.8 };
        this.sheets.push(s); this.litterMesh.setColorAt(j++, new THREE.Color(papers[j % papers.length]));
      }
    }

    // ---------------------------------------------------------------- flickering neon
    this.flickers = (cw.flickers || []).map((m) => ({ m, base: m.material.color.clone(), next: 2 + Math.random() * 5, burst: 0 }));

    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._q2 = new THREE.Quaternion(); this._e = new THREE.Euler(); this._s = new THREE.Vector3(); this._v = _v;
    this.groundAt = groundAt;
  }

  update(dt) {
    dt = Math.min(dt, 0.05); this.t += dt;
    const g = this.g, P = g.player, cam = g.camera;
    this.updateBirds(dt, P);
    this.updateSteam(dt, cam);
    this.updateLitter(dt, P);
    this.updateFlicker(dt);
  }

  updateBirds(dt, P) {
    const M = this._m, q = this._q, e = this._e, s = this._s;
    const speed = Math.hypot(P.vel.x, P.vel.z);
    for (const f of this.flocks) {
      // a flock goes up together when Kip comes close: quickly, or right up to it
      const dx = P.pos.x - f.x, dz = P.pos.z - f.z, d = Math.hypot(dx, dz), dy = Math.abs(P.pos.y - f.y);
      const grounded = f.birds.some((b) => b.mode === 'ground');
      if (grounded && dy < 3.5 && (d < 2.2 || (d < 5.5 && speed > 2.5) || (d < 7 && P.state === 'air' && speed > 4))) {
        this.scared++;
        for (const b of f.birds) {
          if (b.mode !== 'ground') continue;
          const ax = b.pos.x - P.pos.x, az = b.pos.z - P.pos.z, L = Math.hypot(ax, az) || 1;
          b.mode = 'fly'; b.t = 0; b.vel.set(ax / L * (3 + Math.random() * 2), 4.5 + Math.random() * 2.5, az / L * (3 + Math.random() * 2));
          b.yaw = Math.atan2(b.vel.x, b.vel.z);
        }
        if (d < 25) this.g.audio?.flutter?.();
      }
    }
    let i = 0;
    for (const b of this.birds) {
      b.t += dt; b.flap += dt * (b.mode === 'ground' ? 0 : 22);
      let wing = 0.15, pitch = 0, show = true;
      if (b.mode === 'ground') {
        // little hops toward a spot near home, pecks in between
        if (!b.hop && b.t > 0.7 + (b.i % 5) * 0.3) {
          b.t = 0;
          if (Math.random() < 0.55) { const a = Math.random() * 6.28, r = Math.random() * 1.2; const tx = b.home.x + Math.cos(a) * r, tz = b.home.z + Math.sin(a) * r; b.hop = { x0: b.pos.x, z0: b.pos.z, x1: tx, z1: tz, t: 0 }; b.yaw = Math.atan2(tx - b.pos.x, tz - b.pos.z); }
          else b.peck = 0.35;
        }
        if (b.hop) { const h = b.hop; h.t += dt / 0.28; const u = Math.min(1, h.t); b.pos.x = h.x0 + (h.x1 - h.x0) * u; b.pos.z = h.z0 + (h.z1 - h.z0) * u; b.pos.y = b.home.y + Math.sin(u * Math.PI) * 0.08; if (u >= 1) b.hop = null; }
        if (b.peck > 0) { b.peck -= dt; pitch = Math.sin((0.35 - b.peck) / 0.35 * Math.PI * 2) > 0 ? 0.55 : 0; }
      } else if (b.mode === 'fly') {
        b.vel.y += (1.2 - b.vel.y) * dt * 0.6; b.pos.addScaledVector(b.vel, dt);
        b.vel.x += Math.sin(this.t * 0.7 + b.i) * dt * 2; b.yaw = Math.atan2(b.vel.x, b.vel.z);
        wing = Math.sin(b.flap) * 1.1; pitch = -0.35;
        if (b.t > 3.5 + (b.i % 4) * 0.4) { b.mode = 'away'; b.t = 0; b.away = 9 + Math.random() * 8; }
      } else if (b.mode === 'away') {
        show = false;
        if (b.t > b.away) {
          // come back only when Kip is not standing on the spot
          const d = Math.hypot(P.pos.x - b.f.x, P.pos.z - b.f.z);
          if (d > 9) { b.mode = 'return'; b.t = 0; const a = b.i * 1.7; b.from = new THREE.Vector3(b.home.x + Math.cos(a) * 14, b.home.y + 9, b.home.z + Math.sin(a) * 14); b.pos.copy(b.from); }
          else b.t = b.away - 2;
        }
      } else if (b.mode === 'return') {
        const u = Math.min(1, b.t / 2.6), ease = 1 - (1 - u) * (1 - u);
        b.pos.lerpVectors(b.from, b.home, ease); b.pos.y = b.from.y + (b.home.y - b.from.y) * (1 - Math.pow(1 - u, 3));
        b.yaw = Math.atan2(b.home.x - b.from.x, b.home.z - b.from.z);
        wing = u < 0.8 ? 0.9 + Math.sin(b.flap * 0.4) * 0.15 : Math.sin(b.flap) * 1.0; pitch = 0.1;
        if (u >= 1) { b.mode = 'ground'; b.t = 0; b.pos.copy(b.home); }
      }
      const sc = show ? 1 : 0;
      e.set(pitch, b.yaw, 0, 'YXZ'); q.setFromEuler(e); s.set(sc, sc, sc);
      M.compose(b.pos, q, s); this.birdMesh.setMatrixAt(i, M);
      const sh = this._v.set(0, 0.17, 0).applyQuaternion(q).add(b.pos);
      for (const [mesh, side] of [[this.wingL, 1], [this.wingR, -1]]) {
        e.set(pitch, b.yaw, side * wing, 'YXZ'); q.setFromEuler(e);
        const fold = b.mode === 'ground' ? 0.45 : 1; s.set(sc * fold, sc, sc);
        M.compose(sh, q, s); mesh.setMatrixAt(i, M);
      }
      i++;
    }
    for (const m of [this.birdMesh, this.wingL, this.wingR]) m.instanceMatrix.needsUpdate = true;
  }

  updateSteam(dt, cam) {
    for (const v of this.vents) {
      const d = Math.hypot(cam.position.x - v.x, cam.position.z - v.z);
      if (d > 80) continue;
      v.t -= dt;
      if (v.t <= 0 && this.puffs.length < this.SMAX) {
        v.t = 0.22 + Math.random() * 0.18;
        this.puffs.push({ x: v.x + (Math.random() - 0.5) * 0.5, y: v.y + 0.1, z: v.z + (Math.random() - 0.5) * 0.5, life: 0, max: 2.0 + Math.random() * 0.8, s: v.s, vy: 0.7 + Math.random() * 0.4 });
      }
    }
    const M = this._m, s = this._s, c = new THREE.Color();
    let n = 0;
    for (let i = this.puffs.length - 1; i >= 0; i--) {
      const p = this.puffs[i]; p.life += dt;
      if (p.life >= p.max) { this.puffs.splice(i, 1); continue; }
      p.y += p.vy * dt; p.x += WIND.x * dt * 0.5 * p.life; p.z += WIND.z * dt * 0.5 * p.life;
    }
    for (const p of this.puffs) {
      const u = p.life / p.max, size = (0.5 + u * 1.9) * p.s, a = Math.sin(Math.min(1, u * 3) * Math.PI / 2) * (1 - u) * 0.3;
      s.set(size, size, size); M.compose(this._v.set(p.x, p.y, p.z), cam.quaternion, s);
      this.steamMesh.setMatrixAt(n, M); this.steamMesh.setColorAt(n, c.setRGB(a, a * 0.98, a * 0.95)); n++;
    }
    this.steamMesh.count = n; this.steamMesh.instanceMatrix.needsUpdate = true; if (this.steamMesh.instanceColor) this.steamMesh.instanceColor.needsUpdate = true;
  }

  updateLitter(dt, P) {
    const M = this._m, q = this._q, s = this._s.set(1, 1, 1);
    const gust = 0.6 + Math.max(0, Math.sin(this.t * 0.37)) * 1.6 + Math.sin(this.t * 1.3) * 0.2;
    const pv = Math.hypot(P.vel.x, P.vel.z);
    let i = 0;
    for (const p of this.sheets) {
      const [x0, x1, z0, z1] = p.zone;
      const air = p.pos.y > 0.03;
      // Kip riding through kicks a sheet up
      if (pv > 3.5 && Math.abs(P.pos.y - p.pos.y) < 1.5 && Math.hypot(P.pos.x - p.pos.x, P.pos.z - p.pos.z) < 1.6 && p.kick <= 0) {
        p.vy = 2.6 + Math.random(); p.kick = 0.8; p.spin = 8 * (Math.random() - 0.5); p.push = [P.vel.x * 0.35, P.vel.z * 0.35];
      }
      p.kick -= dt;
      const v = p.speed * gust * (air ? 1.4 : 0.55);
      p.pos.x += WIND.x * v * dt; p.pos.z += WIND.z * v * dt;
      if (p.push) { p.pos.x += p.push[0] * dt; p.pos.z += p.push[1] * dt; p.push[0] *= 1 - dt * 1.5; p.push[1] *= 1 - dt * 1.5; }
      if (!air && gust > 1.6 && Math.random() < dt * 0.4) { p.vy = 0.9 + Math.random() * 0.8; p.spin = 5 * (Math.random() - 0.5); }
      p.vy -= 3.2 * dt; p.pos.y = Math.max(0.02, p.pos.y + p.vy * dt);
      if (p.pos.y <= 0.02) { p.vy = 0; p.spin *= 1 - dt * 6; p.rot.x += (-Math.PI / 2 - p.rot.x) * Math.min(1, dt * 8); p.rot.z *= 1 - Math.min(1, dt * 8); }
      else { p.rot.x += p.spin * dt; p.rot.z += p.spin * 0.6 * dt; }
      p.rot.y += p.spin * 0.3 * dt;
      // blown out of its street: back in at the upwind side
      if (p.pos.x > x1) p.pos.x = x0; if (p.pos.x < x0) p.pos.x = x1; if (p.pos.z > z1) p.pos.z = z0; if (p.pos.z < z0) p.pos.z = z1;
      q.setFromEuler(p.rot); M.compose(p.pos, q, s); this.litterMesh.setMatrixAt(i++, M);
    }
    this.litterMesh.instanceMatrix.needsUpdate = true;
  }

  updateFlicker(dt) {
    for (const f of this.flickers) {
      f.next -= dt;
      if (f.next <= 0) { f.burst = 0.35 + Math.random() * 0.5; f.next = 3 + Math.random() * 7; }
      let on = true;
      if (f.burst > 0) { f.burst -= dt; on = Math.sin(this.t * 61 + f.next) > 0.1; }
      f.on = on;
      f.m.material.color.copy(f.base).multiplyScalar(on ? 1 : 0.22);
    }
  }
}
