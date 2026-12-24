// The Climbing Kiln (notes/low-kiln.md): a fire-box and five chambers one above another up the side of the only hill, a stack over
// them, and on the brow behind it a door. What is where: kiln/plan.js. In kiln/: collide.js + shapes.js what stops him,
// build.js + geo.js what he sees, far.js the same from across the country, heat.js the breath of the fire going up it,
// fired.js soot, ash-glass and courses on its skin, spoil.js what came out of it and what was brought, cold.js after,
// stoker.js (stokerConfig.js, foe.js) the Stoker, rest.js the watcher's seat, voices.js what it sounds like.

import { Site, lookAt } from './site.js';
import { FLAGS } from '../plan.js';
import { PATCH, DOOR, CH, STACK, BROW, groundH, wx, wz, toS, toP } from './kiln/plan.js';
import { collide } from './kiln/collide.js';
import { build } from './kiln/build.js';
import { buildFar } from './kiln/far.js';
import { Heat } from './kiln/heat.js';
import { Stoker } from './kiln/stoker.js';
import { Watch } from './kiln/rest.js';
import { Cold } from './kiln/cold.js';
import { slabLift, lastBreath, glazePing } from './kiln/voices.js';
import * as THREE from 'three';

// what is said, once each (a title, a line, a note on what to do about it)
const SAY = {
  breath: ['Still drawing', '<i>One firing\u2019s heat is in it yet, and goes up through it a breath at a time.</i><br><small>The floor brightens, and it can be heard below, before it comes.</small>', 7],
  wake: ['The Stoker', '<i>A pole on a post, a fork at one end of it and a clay weight at the other. It was hung here to feed the fire. It has left the fire, and come round to you.</i><br><small>When the fork is up, the weight is down.</small>', 8],
  turned: ['Thrown back', '<i>You met the fork as it fell. It went up again, and the weight sat down on the floor.</i>', 5],
  damper: ['The draught cut', '<i>The slab came down across the flue, and the fire sank. It has gone to lift the slab.</i><br><small>Its weight is on the floor until it has.</small>', 6],
  stoke: ['Wood let in', '<small>The hearth draws in before it throws its heat along the floor. Be well away from it, or off the floor, or cut the draught.</small>', 6],
  hot: ['Too near', '<small>The hearth is hot for a while after it is fed.</small>', 4],
};

export class Kiln extends Site {
  static patches() { return [{ id: 'kiln', ...PATCH, k: 1, height: groundH }]; }
  constructor(low, spec) { super(low, spec); this.said = {}; this.heat = new Heat(this); this.stoker = null; this.up = 0; this.wantUp = 0; this._ping = 3; this._v = new THREE.Vector3(); }

  buildFar(group) {
    buildFar(this, group); this.sky = new THREE.Group(); this.sky.name = 'low-kiln-sky'; this.low.group.add(this.sky); this.heat.far(this.sky);   // (the smoke shows from near and far alike)
    if (this.has(FLAGS.kiln)) this.heat.quench(true);
  }
  *build(group) {
    this.col = collide(this.world.collision); yield; yield* build(this, group);
    this.heat.near(group); yield; this.stoker = new Stoker(this); this.stoker.build(group); yield; this.watch = new Watch(this, group); this.cold = new Cold(this);
  }
  register(I, game) {
    super.register(I, game); for (const l of this.looks) I.add({ id: 'low-kiln-' + l.id, position: l.p, radius: l.r, prompt: lookAt(l.title), onInteract: () => this.toast(l.title, l.text, 7) });
    this.stoker.attach(game); const R = this.watch.rest; R.register(I, game); R.canRest = () => !this.awake(); R.onRest.push(() => this.reset('rest'));
    if (this.has(FLAGS.kiln)) { this.heat.quench(true); this.stoker.still(); this.up = this.wantUp = 1; this._slab(); }
  }
  /** Something here is said to him once. */
  told(k) { if (this.said[k] || !SAY[k]) return; this.said[k] = 1; this.toast(...SAY[k]); }
  awake() { return !!this.stoker && this.stoker.alive; }
  reset() { if (this.stoker) this.stoker.reset(); }
  away() { if (this.stoker && this.stoker.awake) this.stoker.reset(); }

  /** The Stoker beaten: it finishes, and the kiln goes out. */
  stilled() {
    this.heat.quench(); this.flag(FLAGS.kiln); const S = this.game && this.game.sound; if (S) lastBreath(S, this._v.set(wx(STACK.s, 0), BROW + 8, wz(STACK.s, 0)));
    this.openT = 4.6; this.toast('The fire let go', '<i>It goes round once more, rakes the coals level, and lays its fork down beside them. Below you, chamber by chamber, the kiln is going dark.</i>', 9);
  }
  _slab() { this.slab.position.y = this.slabY + 3.35 * this.up; const D = this.col.damper, open = this.up > 0.6; if (D.solid === open) { D.solid = !open; D.y0 = open ? -201 : CH[5].f - 1; D.y1 = D.yMax = open ? -200 : CH[5].f + 3.8; this.world.collision.invalidate(); } }

  update(dt, ctx) {
    for (const b of this.col.backs) b.mind(ctx.pos);
    const K = this.stoker; K.update(dt, ctx); this.heat.hearth = K.heat; this.heat.update(dt, ctx, K.link); this.watch.update(dt, ctx); this.cold.update(dt, ctx);
    if (this.openT > 0 && (this.openT -= dt) <= 0) { this.wantUp = 1; if (ctx.sound) slabLift(ctx.sound, this.slab.position, 2.6); }
    if (this.up !== this.wantUp) { this.up = Math.min(this.wantUp, this.up + dt / 2.6); this._slab(); }
    const p = ctx.pos, dx = p.x - DOOR.x, dz = p.z - DOOR.z;
    if (!this._seen && dz < 0.5 && dz > -9 && Math.abs(dx) < 6 && Math.abs(p.y - BROW) < 2) { this._seen = true; if (this.flag(FLAGS.door)) this.toast('A door', '<i>It is shut. There is light round the edges of it.</i>', 6); }
    // cooling: the glaze pings, here and there, in the chamber he is in
    if (this.heat.out && this.heat.outT > 6 && ctx.sound && (this._ping -= dt) < 0) { const s = toS(p.x, p.z), q = toP(p.x, p.z); this._ping = 0.7 + Math.random() * 3.4; if (s > 10 && s < 92 && Math.abs(q) < 15) glazePing(ctx.sound, this._v.set(p.x + (Math.random() - 0.5) * 9, p.y + 1, p.z + (Math.random() - 0.5) * 9)); }
  }
}
