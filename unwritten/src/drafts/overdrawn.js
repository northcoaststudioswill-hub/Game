// The Overdrawn: a figure study drawn over and over in the same place and never settled (anatomy.js, OVERDRAWN).
//
// It is a Scrawl in everything it does (scrawl.js: the swipe, the held stroke, the long arm, the rule), only
// slower to decide and heavier when it has: its tells are longer and deeper, its strokes land harder, and the
// rule it presses across the ground is wider. It is too worked to be pushed about: a light blow tears it without
// moving it, and only a heavy, a plunge, a riposte, a turned stroke or every fourth blow breaks its guard and
// puts it down on one knee. Come apart, it leaves two kept lines.
//
// Drawn: every chain of it is drawn again, four times, each a little off the last (it was never rubbed out).
// It is not one of the Margin's sleepers: other parts of the world set it down with drafts.spawn({ kind: 'overdrawn' }).

import { Scrawl } from './scrawl.js';
import { hash, CONS, GHOST } from './draft.js';
import { OVERDRAWN } from './anatomy.js';

export class Overdrawn extends Scrawl {
  constructor(drafts, x, z, id) {
    super(drafts, x, z, id, OVERDRAWN);
    this.poise = 4; this.keptN = 2; this.boost = 0.25;
    this.corrCd = 6 + Math.random() * 4;
  }
  get heavy() { return true; }
  revive() { super.revive(); this.boost = 0.25; }

  extraLines(seg, bold, ring, circle, T) {
    super.extraLines(seg, bold, ring, circle, T);
    if (!this.alive) return;
    // the earlier tries: each chain drawn again, a little off, four times (fixed per figure: it never rubs them out)
    const I = this.index;
    for (let v = 0; v < 4; v++) {
      const ox = (hash(this.seed * 7 + v) - 0.5) * 0.09, oy = (hash(this.seed * 7 + v + 11) - 0.5) * 0.06, oz = (hash(this.seed * 7 + v + 23) - 0.5) * 0.09;
      for (const ch of this.plan.chains) for (let i = 0; i < ch.length - 1; i++) {
        const a = this.J[ch[i]].matrixWorld.elements, b = this.J[ch[i + 1]].matrixWorld.elements;
        if (I[ch[i]] === undefined) continue;
        seg(a[12] + ox, a[13] + oy, a[14] + oz, b[12] + ox * 1.3, b[13] + oy, b[14] + oz * 1.3, 0.006, v < 2 ? CONS : GHOST);
      }
    }
  }
}
