// Options, how to play, the yard, marks, records and the cards in a hunt: the one thing main.js makes for all of them, and what it tells them.
import { Cards } from './menucards.js';
import { Options } from './menuopts.js';
import { How } from './menuhow.js';
import { Marks } from './menumarks.js';
import { Records } from './menurecords.js';
import { Yard } from './menuyard.js';
export class Sets {
  // c: what main.js lends. See where it is made
  constructor(menu, c) {
    Object.assign(this, { menu, c });
    this.options = new Options(menu, c);
    c.yard = this.yard = new Yard(menu, c);
    this.how = new How(menu, c);
    this.marks = new Marks(menu, c);
    this.records = new Records(menu, c);
    this.cards = new Cards(menu, c);
  }
  // something has happened in a hunt of your own, and nobody else's
  event(v, sim) {
    this.records.event(v, sim);
  }
  // every frame, once the bodies have been moved
  frame(dt) {
    this.cards.frame(dt);
  }
  // and this one is over, before it is folded into the rest of your life
  over(r, how) {
    this.records.over(r, how);
  }
}
