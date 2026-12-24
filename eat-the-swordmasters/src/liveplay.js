// Weather, hours, and everything that goes on without you, on the page. main.js makes one of these and calls it at a few named moments.
import { AIRS } from './world.js';
import * as R from './liverules.js';
import { splash } from './livesky.js';
export class Live {
  constructor(c) {
    this.c = c;
    this.force = null;
    AIRS.of = () => this.air();
  }
  air() {
    if (this.force) return this.force;
    const r = this.c.run;
    if (!r || r.ring || r.below || r.rush || r.kidL || !r.live || !r.live.q) return null;
    const q = R.airOf(r);
    return q.h === 'day' && q.w === 'clear' ? null : { ...q, a: R.hash(r.live.s, 'a') < 0.5 ? 1 : -1 };
  }
  draw(dt) {
    const w = this.c.world.air;
    splash(this.c.scene, this.c.fx, dt, !!w && w.w === 'rain' && this.c.fighting());
  }
}
