// Small things on the open ground that answer him, put together here for wild.js: the lines (pegs.js), the whirl
// (whirl.js), the clay that breaks under his feet (scatter.js), and two things to find by going up to them: the one cup
// that came right in a heap of ware that did not, and the marks in the trough at the end of the gutter.

import * as THREE from 'three';
import { Lines } from './pegs.js';
import { Whirl } from './whirl.js';
import { CUP, GUTTER_END } from './plan.js';

export class Small {
  constructor(wild) { this.wild = wild; this.low = wild.low; this.lines = new Lines(wild); this.whirl = new Whirl(wild); this.ring = 0; }
  *build(group) {
    yield* this.lines.build(group); yield* this.whirl.build(group);
    const T = this.low.land, pts = [[0.02, 0], [0.05, 0.004], [0.052, 0.02], [0.092, 0.07], [0.1, 0.125], [0.088, 0.17], [0.096, 0.185], [0.086, 0.183], [0.078, 0.165], [0.088, 0.12], [0.06, 0.05], [0, 0.03]].map(([r, y]) => new THREE.Vector2(r, y));
    const m = this.cup = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), new THREE.MeshStandardMaterial({ color: '#4f9c94', roughness: 0.3, emissive: '#6fc4b8', emissiveIntensity: 0, side: THREE.DoubleSide })); m.name = 'low-cup'; m.castShadow = true; m.position.set(CUP.x, T.groundAt(CUP.x, CUP.z) + CUP.up, CUP.z); m.rotation.z = 0.1; m.visible = false; group.add(m);
    const I = this.wild._I, g = this.low.game; if (I) {
      const at = m.position.clone(); at.y += 0.2; I.add({ id: 'low-cup', position: at, radius: 1.5, prompt: 'Tap the rim', onInteract: () => g.controller.startInteract(at, 0.7, () => { this.ring = 1; this._bell(g.sound, at); this.wild.toastOnce('lowCup', 'It rings', 'Every jar in the heap is split or slumped or stuck to its neighbour. This cup is not. Somebody set it down here, right way up.', 7); }) });
      const e = new THREE.Vector3(GUTTER_END.x, T.groundAt(GUTTER_END.x, GUTTER_END.z) + 0.5, GUTTER_END.z); I.add({ id: 'low-trough', position: e, radius: 1.7, prompt: 'Look in the trough', onInteract: () => g.controller.startInteract(e, 0.7, () => { g.hud.toast('The trough', '<i>Dry. Down the inside are five cuts, one under another, where the water stood. The lowest was cut twice.</i>', 7); }) });
    } yield;
  }
  update(dt, ctx, w) {
    this.lines.update(dt, ctx, w); this.whirl.update(dt, ctx, w); const c = this.cup, d = Math.hypot(ctx.pos.x - c.position.x, ctx.pos.z - c.position.z), on = d < 34; if (c.visible !== on) c.visible = on;
    if (on) { this.ring = Math.max(0, this.ring - dt * 0.4); c.material.emissiveIntensity = 0.1 * w.night + 0.7 * this.ring * this.ring; }
    const n = w.loose.cracked; if (n) { const p = ctx.pos; w.puffs.spawn(p.x, p.y + 0.03, p.z, 2, 0.3, 0, 0, 0.6); this._crack(ctx.sound, p, n); w.note('pan-crust', p.x, p.z, 3); }
  }
  _bell(S, p) { if (!S || !S.ready) return; const o = S._out(p, 0.9); if (!o) return; for (const [f, g, d] of [[880, 0.12, 2.8], [2217, 0.05, 1.7], [4063, 0.02, 0.8], [884, 0.05, 2.6]]) S._tone(o, { freq: f, dur: d, gain: g, attack: 0.001 }); }
  _crack(S, p, n) { if (!S || !S.ready) return; const o = S._out(p, 0.4); if (!o) return; for (let i = 0; i < 3 + n; i++) S._noise(o, { t: i * (0.012 + Math.random() * 0.03), dur: 0.01, type: 'bandpass', freq: 2200 + Math.random() * 2600, q: 3, gain: 0.13, attack: 0.0005 }); }
}
