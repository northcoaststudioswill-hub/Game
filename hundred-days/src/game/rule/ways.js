/**
 * In the Same Share's city every door stands open, and every front room is a way through: in from the plaza, out at the back, into the
 * street behind. A few steps in the dark, and one line from whoever's kitchen it was, the first time.
 * For the others: letterboxes and steps (the Watch's, when she is on nobody's side) are places too, so that people can be sent to them.
 */
import * as THREE from 'three';
import { PLACES, inStreet, outward } from './layout.js';

/** House -> the street its back gate is in, which side of it, and what one hears on the way through. */
const THROUGH = {
  'Gearwright Hall': ['east', 1, 'Eleven people are holding up one shelf. “Don’t stop,” says the shelf. It’s Ione, underneath.'],
  'Tallow House': ['south', -1, 'Somebody’s kitchen. “Mind the cat,” they say. There isn’t a cat. They’ve been saying it for years.'],
  'Weller House': ['west', -1, 'A bedroom, a scullery, a man in a towel. “Morning,” says the towel.'],
  'Clockmaker Court': ['west', 1, 'Four families have taken the walls out. Nobody can remember whose sofa it is, so nobody will sit on it.'],
  'Lantern House': ['north', -1, 'It’s dark in here. “Straight on,” says a voice. “Left of the wardrobe. The other left.”'],
  Copperleaf: ['north', 1, 'A very good carpet, with a very wide path worn across it since the first of the month.'],
  'Sundial House': ['east', -1, 'Someone puts half a bun in your hand as you go by. You never see who.'],
};

export class Ways {
  constructor(rule) {
    this.rule = rule; this.t = 0; this.list = []; const W = rule.G.world;
    for (const b of W.buildings) if (b.door) { const c = Math.cos(b.yaw), s = Math.sin(b.yaw), at = (x, z) => new THREE.Vector3(b.pos.x + c * x + s * z, 0, b.pos.z - s * x + c * z); PLACES[`letterbox:${b.name}`] = { id: `letterbox:${b.name}`, of: 'post', pos: at(1.05, 0.75), yaw: b.yaw + Math.PI }; PLACES[`step:${b.name}`] = { id: `step:${b.name}`, of: 'post', pos: at(-0.4, 1.2), yaw: b.yaw + Math.PI }; }
    for (const [name, [street, side, line]] of Object.entries(THROUGH)) { const b = W.buildings.find((q) => q.name === name), back = inStreet(street, 27.2, side * 2.35), o = outward(street), w = { name, line, door: b.door, front: b.door.outside.clone(), yaw: b.yaw, back, out: Math.atan2(-Math.sin(o + Math.PI / 2) * side, -Math.cos(o + Math.PI / 2) * side) }; W.resolve(w.back, 0.34); this.list.push(w); PLACES[`through:${name}`] = { id: `through:${name}`, of: 'share', pos: w.front, yaw: b.yaw + Math.PI }; PLACES[`back:${name}`] = { id: `back:${name}`, of: 'share', pos: w.back, yaw: w.out }; }
  }
  get open() { const R = this.rule, h = R.G.hour; return R.who === 'share' && R.stage >= 2 && h > 6.4 && h < 22.2; }
  /** Propped, all of them, for as long as it is light. */
  update(dt) { if ((this.t -= dt) > 0) return; this.t = 0.5; const on = this.open && this.rule.G.hour < 21.4; if (on || this.was) for (const w of this.list) if (on) { w.door.want = 0.92; w.door.hold = 0; } else w.door.want = 0; this.was = on; }
  interactables(offer, score) {
    if (!this.open) return; const G = this.rule.G; for (const w of this.list) { if (G.still?.near(w.front) < 1.5 || G.still?.near(w.back) < 1.5) continue;
      offer(score(w.front, 1.5) + 0.12, { label: 'Through the front room', act: () => this.go(w, w.back, w.out) }); offer(score(w.back, 1.3) + 0.12, { label: 'Through, to the plaza', act: () => this.go(w, w.front, w.yaw) }); }
  }
  go(w, to, yaw) {
    const G = this.rule.G, P = G.player; G.sound.fx?.('latch', { gain: 0.35 }); P.state = 'chat';
    G.fadeOut(() => { P.move.reset(); P.body.pos.copy(to); G.world.resolve(P.body.pos, 0.3); P.body.yaw = yaw; P.state = 'free'; G.cam.yaw = yaw + Math.PI; G.cam.cur = null; G.cam.curDist = undefined; G.sound.fx?.('mug', { gain: 0.12 }); const S = (this.rule.met.through ||= {}); if (!S[w.name]) { S[w.name] = G.day; G.toast(w.line); } });
  }
}
