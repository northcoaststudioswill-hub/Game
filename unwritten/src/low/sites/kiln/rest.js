// The fire-watcher's place, in the yard by the fire-mouth: a seat built round three sides of a pot of coals, and the row
// of small clay cones the watcher stood in the heat and looked at, to know by how far they had bent how far it had got.
// He sits here (low/rest.js Rest). The pot takes light the first time, and keeps it whatever the kiln does.

import * as THREE from 'three';
import { TAU, makeRng } from '../../../core/math.js';
import { paint, mergeGeos, coneGeo } from '../../../meru/life/shapes.js';
import { glowSprite } from '../../../gameplay/lightLines.js';
import { RESTS } from '../../plan.js';
import { Rest } from '../../rest.js';
import { YARD, YAW, UX, UZ, toS, toP, wx, wz } from './plan.js';
import { block } from './geo.js';
import { restSound } from './voices.js';

const S0 = toS(RESTS.kiln.x, RESTS.kiln.z), P0 = toP(RESTS.kiln.x, RESTS.kiln.z);
const PARTS = [[-1.5, 1.5, -2.0, -1.3, 0.46], [1.3, 2.0, -2.0, 1.0, 0.46], [-1.6, 2.4, -2.5, -1.95, 1.15], [1.95, 2.45, -2.4, 1.1, 1.0]];
/** The seat: north and up-hill of the pot, low enough to sit on, its back to the wind (into build.js's dressed stone). */
export function seatParts(world, out) {
  PARTS.forEach(([a, b, c, d, h], i) => { out.push(block(world.strata, S0 + a, S0 + b, P0 + c, P0 + d, YARD - 0.5, YARD + h, { c0: i * 0.8, rowH: 0.2 })); world.collision.addBox({ x: wx(S0 + (a + b) / 2, P0 + (c + d) / 2), z: wz(S0 + (a + b) / 2, P0 + (c + d) / 2), hx: (b - a) / 2, hz: (d - c) / 2, yaw: YAW, y0: YARD - 1, y1: YARD + h, tag: 'low-kiln', blocksCamera: false }); });
}
/** The pot, and the watcher's cones on their slab. */
export function potParts(world) {
  const m = [], y = YARD, s = S0, p = P0, pot = new THREE.LatheGeometry([[0.2, 0], [0.36, 0.08], [0.5, 0.36], [0.46, 0.62], [0.52, 0.7], [0.43, 0.68], [0.4, 0.5], [0.0, 0.46]].map(([r, h]) => new THREE.Vector2(r, h)), 16); pot.deleteAttribute('uv'); pot.translate(wx(s, p), y, wz(s, p)); m.push(paint(pot, '#8d4b36', 0.12, 3));
  for (let i = 0; i < 5; i++) { const k = coneGeo(0.13, 0.5), t = k.tip; t.rotateZ(0.1 + i * 0.36); t.translate(0, k.hl, 0); const c = mergeGeos([k.low, t]); c.scale(2.2, 2.2, 2.2); c.rotateY(YAW); c.translate(wx(s + 1.62, p - 0.7 + i * 0.32), y + 0.47, wz(s + 1.62, p - 0.7 + i * 0.32)); m.push(c); }
  { const t = new THREE.BoxGeometry(0.34, 0.06, 1.8); t.rotateY(YAW); t.translate(wx(s + 1.62, p - 0.06), y + 0.48, wz(s + 1.62, p - 0.06)); m.push(paint(t, '#a5694e', 0.1, 9)); }
  world.collision.addCylinder({ x: wx(s, p), z: wz(s, p), r: 0.5, y0: y - 1, y1: y + 0.7, walkable: false, climbable: false, blocksCamera: false, tag: 'low-kiln' });
  return m;
}
export class Watch {
  constructor(site, group) {
    const y = YARD, s = S0, p = P0, rng = makeRng(61);
    const co = []; for (let i = 0; i < 16; i++) { const q = new THREE.IcosahedronGeometry(0.07 + rng() * 0.05, 0), a = rng() * TAU, d = Math.sqrt(rng()) * 0.32; q.translate(wx(s, p) + Math.cos(a) * d, y + 0.5 + rng() * 0.08 + (0.32 - d) * 0.2, wz(s, p) + Math.sin(a) * d); co.push(paint(q, '#ffffff', 0.5, i + 1)); }
    this.matC = new THREE.MeshBasicMaterial({ vertexColors: true, color: '#2b211c' }); site.mesh(mergeGeos(co), this.matC, { name: 'low-kiln-pot-coals', parent: group, cast: false });
    this.glow = glowSprite('#ffd9a0', '#ff8a3c'); this.glow.position.set(wx(s, p), y + 0.7, wz(s, p)); this.glow.scale.setScalar(2.4); this.glow.name = 'low-kiln-pot-glow'; group.add(this.glow);
    this.cold = new THREE.Color('#2b211c'); this.hot = new THREE.Color('#ff7d2e');
    this.rest = new Rest(site.low, { id: 'kiln', at: { x: wx(s, p), y: y + 0.6, z: wz(s, p) }, respawn: { x: wx(s - 1.5, p + 0.9), y, z: wz(s - 1.5, p + 0.9), yaw: Math.atan2(UX, UZ) }, radius: 2.2,
      prompt: 'Uncover the coals', again: 'Sit by the coals', mend: 3.6, sound: restSound,
      first: ['The watcher\u2019s seat', '<i>Somebody sat here through every firing, and looked at five small cones, and knew from how far they had bent how hot it was. There is still a coal in the pot. It takes.</i><br><small>If you come apart in this country, you will be drawn again where you last rested.</small>'],
      rested: ['Rested', 'The coals are warm. The brick at your back is warmer.'], woke: ['By the coals', 'You come apart, and the lines draw you again where you last rested: at the watcher\u2019s seat, in the kiln yard.'] });
  }
  update(dt, ctx) { this.rest.update(dt, ctx); const k = this.rest.glow, f = 0.86 + 0.14 * Math.sin(ctx.time * 3.1) * Math.sin(ctx.time * 7.7); this.matC.color.copy(this.cold).lerp(this.hot, k * f); this.glow.material.uniforms.uA.value = k * f * (0.42 + 0.3 * ctx.night); this.glow.visible = k > 0.01; }
}
