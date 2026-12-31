// models.js (hollis): draws every actor from its plain fields. See DESIGN.md "Actors".
import * as THREE from 'three';
import { G, clamp } from './state.js';
import { lift } from './sea.js';
import { Body } from './models-body.js';
import { Beast } from './models-beast.js';

const seen = new Map(), tip = new THREE.Vector3(), mid = new THREE.Vector3();
const TR = 14; // trail length in samples
const trailMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute float a; varying float v; void main(){ v = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float v; void main(){ gl_FragColor = vec4(vec3(.82, .9, .86) * v * v * .6, v); }' });
class Trail {
  constructor() { const g = this.g = new THREE.BufferGeometry(), n = TR * 2, ix = []; for (let i = 0; i < TR - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', this.p = new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', this.a = new THREE.BufferAttribute(new Float32Array(n), 1)); g.setIndex(ix); this.m = new THREE.Mesh(g, trailMat); this.m.frustumCulled = false; this.m.visible = false; G.scene.add(this.m); this.h = []; }
  step(on, rig, dt) {
    for (const s of this.h) s[6] -= dt * 6; while (this.h.length && this.h[0][6] <= 0) this.h.shift();
    if (on) { rig.tipWorld(tip); rig.midWorld(mid); this.h.push([tip.x, tip.y, tip.z, mid.x, mid.y, mid.z, 1]); if (this.h.length > TR) this.h.shift(); }
    this.m.visible = this.h.length > 1; if (!this.m.visible) return; const off = TR - this.h.length;
    for (let i = 0; i < TR; i++) { const s = this.h[Math.max(0, i - off)]; this.p.array.set(s.slice(0, 6), i * 6); this.a.array[i * 2] = s[6]; this.a.array[i * 2 + 1] = s[6] * .15; } this.p.needsUpdate = this.a.needsUpdate = true;
  }
  dispose() { this.g.dispose(); this.m.removeFromParent(); }
}
const BEAST = { spitter: 1, ferryman: 1, grazer: 1, stalker: 1 }, fw = new THREE.Vector3();
const make = a => { const rig = BEAST[a.kind] ? new Beast(a.kind) : new Body(a.kind, a.look | 0, a.plot | 0); G.scene.add(rig.group); return { rig, live: true, trail: rig instanceof Body ? new Trail() : null, x: a.x, z: a.z, fl: 0 }; };

export function init() {}
/** 0 low, 1 medium, 2 high, 3 ultra; takes a number or the preset's name */
const LV = { low: 0, medium: 1, high: 2, ultra: 3 }, level = () => { const g = G.gfx ?? G.preset ?? 0; return G.scene.environment ? (typeof g === 'number' ? g : LV[g] ?? 0) : 0; }, NEAR = [0, 9, 16, 26];
let wait = 0; // one high-detail skin is built at a time, never two in a frame
/** The rig behind an actor, or null. rig.world(boneName, outVec3) gives attach points. */
export const rigOf = a => seen.get(a)?.rig || null;
export function update(dt) {
  for (const m of seen.values()) m.live = false;
  const C = G.camera, cx = C?.position.x || 0, cz = C?.position.z || 0; C?.getWorldDirection(fw);
  for (const list of [[G.player], G.enemies, G.walkers || []]) for (const a of list) {
    if (!a || a.hidden) continue; let m = seen.get(a); if (!m) seen.set(a, m = make(a)); m.live = true;
    const r = m.rig, d = Math.max(dt, .001), jump = Math.hypot(a.x - m.x, a.z - m.z) > 3, vx = jump ? 0 : (a.x - m.x) / d, vz = jump ? 0 : (a.z - m.z) / d; m.x = a.x; m.z = a.z;
    // off screen or far off: keep the slot, skip the work
    const ex = a.x - cx, ez = a.z - cz, ed = Math.hypot(ex, ez), big = a.kind === 'ferryman'; if (C && a !== G.player && (ed > (big ? 260 : 130) || (ed > (big ? 24 : 9) && ex * fw.x + ez * fw.z < 0))) { r.group.visible = false; r.group.position.set(a.x, a.y || 0, a.z); if (m.trail) m.trail.m.visible = false; continue; } r.group.visible = true; r.mesh.castShadow = ed < 26 || big;
    r.group.position.set(a.x, (a.y || 0) + (a.deck != null ? lift(a.deck, a.x, a.z) : 0), a.z); r.group.rotation.y = a.yaw || 0; r.apply(a, dt, vx, vz);
    r.mat.userData.u.uFlash.value = clamp(a.flash || 0, 0, 1); if (a.fade !== undefined) r.dissolve(a.fade);
    if (m.trail) m.trail.step(r.strike || a.armed === true, r, dt);
  }
  const lv = level(); wait -= dt || .016; let want = null, wd = 1e9; for (const [a, m] of seen) { const r = m.rig; if (!m.live || !r.detail) continue; const me = a === G.player, d = me ? 0 : Math.hypot(a.x - cx, a.z - cz), near = lv > 0 && (me || d < NEAR[lv] * (r.hi ? 1.15 : 1)); if (near && !r.hd && r.canDetail) { if (r.cached) r.detail(); else if (d < wd) { wd = d; want = r; } } r.show(near); } if (want && (wait <= 0 || wd === 0)) { want.detail(); wait = G.mode === 'title' ? .15 : .8; }
  for (const [a, m] of seen) if (!m.live) { m.rig.dispose(); m.trail?.dispose(); seen.delete(a); }
}
