// Options, how to play, the yard, marks, records and the cards in a hunt: the one thing main.js makes for all of them, and what it tells them.
import { Options } from './menuopts.js';
import { Yard } from './menuyard.js';
export class Sets {
  // c: what main.js lends. See where it is made
  constructor(menu, c) {
    Object.assign(this, { menu, c });
    this.options = new Options(menu, c);
    this.yard = new Yard(menu, c);
  }
}
