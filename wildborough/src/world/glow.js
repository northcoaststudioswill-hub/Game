// Lamplight and footing: where the lamps are (render/groundmaps.js does the lighting), and the soft patch of shade under everybody that says they're standing on the ground.
import * as THREE from 'three';
import { lamp, updateLamps, updateWet } from '../render/groundmaps.js';
import { windowLights } from '../gen/building.js';
import { PROPS } from './layout.js';

const BUILT = { lamppost: [8.5, 1], campfire: [7, 1.15], stringLights: [5, 0.7], lantern: [4, 0.6], windChime: null };
const MAX = 90, S = Math.sin, C = Math.cos, hyp = Math.hypot;
export class Glow {
  constructor(game) {
    this.game = game; this.tick = 0; this.known = new Set(); for (const [i, [t, x, z, rot]] of PROPS.entries()) if (t === 'lamppost') lamp('p' + i, x + C(rot) * 0.6, z - S(rot) * 0.6, 8.5, 1); lamp('plaza', 6, 10, 19, 0.6);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); if (x && x.createRadialGradient) { const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.72)'); g.addColorStop(0.7, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
    const m = new THREE.MeshBasicMaterial({ color: '#0E1A1E', map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    this.mat = m; const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2); this.pads = new THREE.InstancedMesh(geo, m, MAX); this.pads.count = 0; this.pads.frustumCulled = false; this.pads.renderOrder = 1; this.pads.name = 'footing'; game.scene.add(this.pads); this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.P = new THREE.Vector3(); this.K = new THREE.Vector3(); this.N = new THREE.Vector3(); this.U = new THREE.Vector3(0, 1, 0); this.T = new THREE.Quaternion();
  }
  /** Lamps that come and go: windows as people get up and turn in, whatever's been put up, and the fire on the beach. */
  lamps() {
    const g = this.game, W = g.world; for (const [id, b] of Object.entries(W.buildings)) { const w = windowLights.get(id), k = Math.round((w ? w.m.userData.lit ?? 1 : 0.6) * 10) / 10 * 0.8, c = b.def.cfg, dz = c.d / 2 + 1.9; for (const s of [-1, 1]) lamp(`w${id}${s}`, b.def.x + C(b.def.rot) * c.w * 0.25 * s + S(b.def.rot) * dz, b.def.z - S(b.def.rot) * c.w * 0.25 * s + C(b.def.rot) * dz, 5.4, k); }
    const now = new Set(), put = (key, x, z, r, k) => { now.add(key); lamp(key, x, z, r, k); };
    if (g.builder && g.builder.data) for (const r of g.builder.data.placed) { const L = BUILT[r.t]; if (L) put('b' + r.id, r.x, r.z, L[0], L[1]); }
    const f = g.evenings && g.evenings.fire; if (f && f.parent) put('fire', f.position.x, f.position.z, 8, 1.25); if (g.projects && g.projects.isBuilt('lamps')) for (let k = 0; k < 4; k++) put('pier' + k, 30, 116 + k * 4.5, 6, 0.9);
    for (const k of this.known) if (!now.has(k)) lamp(k, 0, 0, 1, 0); this.known = now;
  }
  update(dt) {
    const g = this.game; if (!g.started) return; this.tick -= dt; if (this.tick <= 0) { this.tick = 0.6; this.lamps(); } const n = g.light.state.night; updateLamps(dt, n * n * (3 - 2 * n)); this.footing(); updateWet(dt, g.weather.snowing() ? 0 : g.weather.now.rain || 0);
  }
  footing() {
    const g = this.game, W = g.world, E = g.players.filter((p) => p && p.loc === 'world').map((p) => p.pos); let n = 0; this.pads.visible = E.length > 0; if (!E.length) return; this.mat.opacity = 0.52 - 0.2 * g.light.state.night;
    const pad = (x, y, z, w, l, yaw = 0, up = 0) => {
      if (n >= MAX || !E.some((e) => hyp(e.x - x, e.z - z) < 46)) return; const h = W.height(x, z), gy = Math.max(h, W.col.topAt(x, z, y + 0.4, 'world')); const lift = y + up - gy; if (gy < 0.06 || lift > 2.6 || lift < -0.6) return; const k = 1 - Math.max(0, lift) / 2.8;
      if (gy - h < 0.05) W.terrain.normal(x, z, this.N); else this.N.set(0, 1, 0); this.Q.setFromUnitVectors(this.U, this.N).multiply(this.T.setFromAxisAngle(this.U, yaw)); this.M.compose(this.P.set(x, gy + 0.025, z), this.Q, this.K.set(w * k, 1, l * k)); this.pads.setMatrixAt(n++, this.M);
    };
    for (const p of g.players) if (p && p.loc === 'world' && p.mode !== 'vehicle' && p.mode !== 'swim' && !p.benchAt) pad(p.pos.x, p.pos.y, p.pos.z, 1.05, 0.95, p.yaw);
    for (const o of g.npcs.list) if (o.visible && o.loc === 'world' && o.lod === 0) pad(o.pos.x, o.pos.y, o.pos.z, 1.0, 0.9, o.yaw);
    for (const L of [g.pets && g.pets.list, g.npcPets && g.npcPets.list]) for (const o of L || []) if ((o.loc || 'world') === 'world' && o.view && o.view.root.visible) { const q = o.pos || o.view.root.position; pad(q.x, q.y, q.z, 0.55, 0.9, o.yaw || 0); }
    for (const c of g.wildlife.list) if (c.visible && c.loc === 'world' && c.pos.y < W.height(c.pos.x, c.pos.z) + 1.2) { const s = (c.sp.radius || 0.6) * 2.6 * (c.young ? 0.6 : 1); pad(c.pos.x, c.pos.y, c.pos.z, s * 0.85, s * 1.2, c.yaw); }
    for (const v of g.vehicles.list) if (Number.isFinite(v.x)) pad(v.x, v.y ?? W.height(v.x, v.z), v.z, v.type === 'scooter' ? 0.9 : 2.7, v.type === 'scooter' ? 2.3 : 5.2, v.yaw);
    if (g.traffic && g.traffic.list) for (const t of g.traffic.list) { const v = t.v || t; if (Number.isFinite(v.x)) pad(v.x, v.y ?? W.height(v.x, v.z), v.z, 2.7, 5.2, v.yaw); }
    this.pads.count = n; this.pads.instanceMatrix.needsUpdate = true;
  }
}
