// Where the keeper meets the game's combat: the pug-mill's link (pits/life/foe.js: the Drafts' rules for a dodge, a
// stroke read, a hard blow), with the keeper's own first words instead of the mill's.

import { MillLink } from '../../../pits/life/foe.js';

export class KeeperLink extends MillLink {
  constructor(foe = null) { super(foe); this.proxy.name = 'low-town-keeper'; this.parries = 1; this.perfects = 1; this.said = false; }
  hurt(at, amount, push = 6, parryAt = null, toldAt = -Infinity) {
    const r = super.hurt(at, amount, push, parryAt, toldAt), g = this.game;
    if (r === 'perfect' && !this.said && g && g.hud) { this.said = true; g.hud.toast('Untouched', '<i>It came down where you had been.</i><br><small>Dodge just as it comes, then strike at once: the blow lands twice as hard.</small>', 5); }
    return r;
  }
}
