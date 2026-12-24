// The spring by the road, where the gutter begins: water out of a mouth in a block of stone, a basin worn by hands,
// and beside it a long shelf of cups, set mouth down as they were left. He fills one and sets it upright among the
// others. It keeps its light. This is where he rests (low/rest.js).

import { Lamp } from '../../../render/lamps.js';
import * as THREE from 'three';
import { RESTS } from '../../plan.js';
import { Rest } from '../../rest.js';
import { GUTTER, SPRING } from './shape.js';
import { GUTTER_Y } from './build.js';
import * as V from './voices.js';

const CUPS = [-1.45, -1.16, -0.84, -0.2, 0.12, 0.8, 1.12, 1.4], MINE = 0.47;

export class Spring {
  constructor(site) {
    const g0 = GUTTER[0], g1 = GUTTER[1], l = Math.hypot(g1.x - g0.x, g1.z - g0.z), ux = (g1.x - g0.x) / l, uz = (g1.z - g0.z) / l;
    this.site = site; this.ux = ux; this.uz = uz; this.yaw = Math.atan2(ux, uz); this.y = -73.78;
    // (local x across the run, local z down it, from the gutter's first point)
    this.P = (lx, lz) => [SPRING.x + uz * lx + ux * lz, SPRING.z - ux * lx + uz * lz];
    const [cx, cz] = this.P(this.side() * (2.35 + 0), -0.62), R = RESTS.town; this.shelf = [cx, cz];
    const [mx, mz] = this.P(this.side() * (2.35) + this.side() * MINE, -0.6); this.cupAt = new THREE.Vector3(mx, this.y + 0.86, mz);
    this.rest = new Rest(site.low, { id: 'town', at: { x: mx, y: this.y + 0.9, z: mz }, respawn: { x: R.x, y: this.y, z: R.z, yaw: 0.35 }, prompt: 'Fill a cup', again: 'Rest by the spring', radius: 2.0, mend: 5,
      first: ['The spring', 'You fill a cup and set it down among the others. They stand in a row with their mouths to the shelf, washed, the way they were left. Yours is the only one the right way up.'],
      rested: ['The spring', 'You sit a while by the water. It goes on past you round the rim.'], woke: ['The spring', 'You come apart, and the lines draw you again by the row of cups.'],
      sound: (S, at) => V.cup(S, at) });
  }
  side() { return -1; }                                    // the shelf stands on the road's side of the run
  build(group, B, col) {
    const { P, yaw, y } = this, s = this.side(), Y = GUTTER_Y;
    // the block the water comes out of: three heavy courses, a spout, a hood over it
    for (const [hx, hz, y0, y1, h] of [[0.82, 0.5, -0.5, 0.52, 90.2], [0.74, 0.45, 0.52, 1.02, 92.4], [0.62, 0.4, 1.02, 1.5, 94.1]]) { const [x, z] = P(0, -0.72); B.box(x, z, hx, hz, yaw, y + y0, y + y1, { h, ch: 0.06 }); }
    { const [x, z] = P(0, -0.66); B.box(x, z, 0.92, 0.62, yaw, y + 1.48, y + 1.72, { h: 97.3, ch: 0.09, bottom: true, taper: 0.9 }); }
    for (const q of [-1, 1]) { const [x, z] = P(q * 0.17, -0.14); B.box(x, z, 0.06, 0.24, yaw, y + 0.5, y + 0.72, { h: 95.5, ch: 0.02, bottom: true }); } { const [x, z] = P(0, -0.14); B.box(x, z, 0.18, 0.24, yaw, y + 0.44, y + 0.54, { h: 95.2, ch: 0.02, bottom: true }); }
    // the basin at its foot, that the gutter leads out of
    for (const [lx, lz, hx, hz, t] of [[-0.44, 0.22, 0.12, 0.5, 0.36], [0.44, 0.22, 0.12, 0.5, 0.33], [0, -0.2, 0.36, 0.09, 0.36]]) { const [x, z] = P(lx, lz); B.box(x, z, hx, hz, yaw, y - 0.4, y + t, { h: 91 + lx, ch: 0.05, m: 0.4 }); }
    // the shelf: two stones on three feet; and the cups
    const L = (q, d = 0) => P(s * (2.35 + q), -0.6 + d);
    for (const q of [-1.4, 0, 1.4]) { const [x, z] = L(q); B.box(x, z, 0.13, 0.22, yaw, y - 0.3, y + 0.74, { h: 90.6 + q, ch: 0.03 }); }
    for (const q of [-0.86, 0.86]) { const [x, z] = L(q); B.box(x, z, 0.845, 0.3, yaw + (q > 0 ? 0.012 : 0), y + 0.73, y + 0.86, { h: 92.7 + q, ch: 0.03, bottom: true, m: 0.3, tiltZ: q > 0 ? 0.02 : 0 }); }
    { const [x, z] = L(0, -0.36); B.box(x, z, 1.9, 0.12, yaw, y - 0.3, y + 1.24, { h: 90, ch: 0.05 }); B.box(x, z, 1.95, 0.18, yaw, y + 1.24, y + 1.36, { h: 95.6, ch: 0.04, bottom: true }); }
    // (mouth down: the foot's ring uppermost)
    CUPS.forEach((q, i) => { const [x, z] = L(q, ((i * 7) % 5 - 2) * 0.03), r = 0.085 + (i * 3 % 4) * 0.007, hh = 0.13 + (i % 3) * 0.02; B.turned(x, z, y + 0.86, [[r * 1.05, 0], [r, hh * 0.4], [r * 0.7, hh * 0.92], [r * 0.5, hh * 0.95], [r * 0.5, hh * 1.06], [r * 0.36, hh * 1.06], [r * 0.34, hh], [0, hh]], 10, { h: 1.1 + i * 0.83, hs: 2.2, k: 0.85 }); });
    { const [x, z] = L(0, -0.15); col.addBox({ x, z, hx: 1.95, hz: 0.5, yaw, y0: y - 1, y1: y + 0.86, walkable: false, climbable: false, blocksCamera: false, tag: 'low-town' }); }
    { const [x, z] = P(0, -0.7); col.addBox({ x, z, hx: 0.85, hz: 0.55, yaw, y0: y - 1, y1: y + 1.7, walkable: false, climbable: false, blocksCamera: false, tag: 'low-town' }); } { const [x, z] = P(0, 0.22); col.addBox({ x, z, hx: 0.56, hz: 0.5, yaw, y0: y - 1, y1: y + 0.33, walkable: false, climbable: false, blocksCamera: false, tag: 'low-town' }); }
    // his own cup: upright, full, lit when he has set it there
    const g = new THREE.LatheGeometry([[0.035, 0], [0.045, 0.012], [0.05, 0.02], [0.082, 0.07], [0.096, 0.15], [0.09, 0.152], [0.074, 0.08], [0.055, 0.05]].map(([a, b]) => new THREE.Vector2(a, b)), 14), m = this.cup = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#d9c7a4', roughness: 0.55, side: THREE.DoubleSide }));
    m.position.copy(this.cupAt); m.castShadow = true; m.name = 'low-town-cup'; m.visible = false;
    this.glow = new THREE.MeshBasicMaterial({ color: '#9fe6d2' }); this._c = new THREE.Color('#9fe6d2'); const w = new THREE.Mesh(new THREE.CircleGeometry(0.088, 14), this.glow); w.rotation.x = -Math.PI / 2; w.position.y = 0.128; m.add(w); group.add(m);
    this.light = new Lamp(0xa8f0da, 0, 7, 1.7); this.light.castShadow = false; this.light.position.copy(this.cupAt).add(new THREE.Vector3(this.ux * 0.35, 0.45, this.uz * 0.35)); group.add(this.light); void Y;
  }
  register(I, game) { this.rest.register(I, game); }
  update(dt, ctx) {
    const R = this.rest; R.update(dt, ctx); if (R.lit !== this.cup.visible) this.cup.visible = R.lit;
    const k = R.glow * (0.88 + 0.12 * Math.sin((ctx.time || 0) * 1.4)); this.light.intensity = k * (0.5 + 2.4 * (ctx.night || 0)); this.glow.color.copy(this._c).multiplyScalar(0.55 + k * (0.55 + 0.7 * (ctx.night || 0)));
  }
}
