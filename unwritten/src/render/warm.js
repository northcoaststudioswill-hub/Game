// Shaders made before they are needed. A material's shader is otherwise made in the frame it is first seen, and a place has
// twenty or forty of them. Everything in the scene, shown or not, is gone through a few milliseconds a frame (more of it while
// the title is up); a place built later is added when it is built, and shown when its shaders are ready (low/index.js).
import * as THREE from 'three';

export class Warmer {
  constructor(renderer, post, scene, camera) { this.R = renderer; this.post = post; this.scene = scene; this.camera = camera; this.jobs = []; this.done = new Set(); this.made = 0; }
  /** then(): when all under `root` can be drawn without waiting. */
  add(root, then = null, first = false) {
    const list = [];
    root.traverse((o) => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { const k = this._key(o, m); if (!this.done.has(k)) { this.done.add(k); list.push([o, m]); } } });
    const J = { list, i: 0, then }; if (first) this.jobs.unshift(J); else this.jobs.push(J);
  }
  /** What of the object, and not of its material, goes into the shader. */
  _key(o, m) { const A = o.geometry && o.geometry.attributes || {}; return m.id + (o.isInstancedMesh ? 'i' : '') + (o.instanceColor ? 'c' : '') + (o.isSkinnedMesh ? 's' : '') + (o.isPoints ? 'p' : '') + (o.receiveShadow ? 'r' : '') + (A.normal ? 'n' : '') + (A.color ? A.color.itemSize : '') + (A.uv ? 'u' : '') + (A.tangent ? 't' : '') + (o.geometry && o.geometry.morphAttributes && o.geometry.morphAttributes.position ? 'm' : ''); }
  get idle() { return !this.jobs.length; }
  step(ms) {
    if (!this.jobs.length) return; const t0 = performance.now(), R = this.R, was = R.getRenderTarget(); let one = null;
    const root = { traverse: (f) => f(one), traverseVisible() {} };      // (one object at a time, without its children)
    R.setRenderTarget(this.post.level === 'off' ? null : this.post.rt);  // (where it is drawn to is part of the shader too)
    try {
      while (this.jobs.length && performance.now() - t0 < ms) {
        const J = this.jobs[0];
        if (J.i < J.list.length) { one = J.list[J.i++][0]; try { R.compile(root, this.camera, this.scene); this.made++; } catch (e) { /* made when it is seen, then */ } continue; }
        if (J.then && !J.list.every(([, m]) => { const p = R.properties.get(m).currentProgram; return !p || p.isReady(); })) { if (this.jobs.length > 1) { this.jobs.push(this.jobs.shift()); if (this.jobs.every((q) => q.i >= q.list.length)) break; continue; } break; }
        this.jobs.shift(); if (J.then) J.then();
      }
    } finally { R.setRenderTarget(was); }
  }
}
