// Wardrobe: restyle each player at the Brightwater cabinet. Changes are live (the character rebuilds as you browse)
// and persist in the player record as rec.look.
import { OUTFITS, HAIR_STYLES } from '../gen/character.js';

const CLOTH = ['teal', 'terracotta', 'mustard', 'midnight', 'coral', 'moss', 'lilac', 'plum', 'rose', 'sky', 'lagoon', 'ivory', 'charcoal', 'butter', 'pine', 'rust', 'cream', 'sage'];
const HAIR = ['rust', 'ink', 'charcoal', 'honey', 'butter', 'bone', 'plum', 'lilac', 'stone', 'coral', 'mint', 'clay'];
const HATS = [null, 'explorer', 'cap', 'beret'];
const NICE = (s) => (s ? s.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()) : 'None');
/** Rows: [key, label, choices]. */
const ROWS = [
  ['outfit', 'Outfit', Object.keys(OUTFITS)],
  ['primaryColor', 'Main colour', CLOTH],
  ['secondaryColor', 'Second colour', CLOTH],
  ['accentColor', 'Trim colour', CLOTH],
  ['hairStyle', 'Hair', HAIR_STYLES],
  ['hairColor', 'Hair colour', HAIR],
  ['hat', 'Hat', HATS],
];
export class Wardrobe {
  constructor(game) {
    this.game = game;
    const home = game.interiors.get('home');
    game.interactions.add({ id: 'home_wardrobe', loc: 'home', pos: home.spot('wardrobe'), r: 1.9, label: () => 'Open the wardrobe', act: (p) => this.open(p) });
  }
  cur(p, k) { const L = p.rec.look || {}; return k in L ? L[k] : p.def[k] === undefined ? null : p.def[k]; }
  open(p, sel = 0) {
    const g = this.game;
    const o = ROWS.map(([k, label, list]) => ({ label: `${label}: <b>${NICE(this.cur(p, k))}</b> <em class="prev">◀</em><em>▶</em>`, fn: () => this.cycle(p, k, list, 1), alt: () => this.cycle(p, k, list, -1) }));
    o.push({ label: 'Back to the original look', fn: () => { p.rec.look = {}; p.restyle(); g.audio.sfx('tick'); this.open(p, ROWS.length); } });
    o.push({ label: 'Done', fn: () => { g.dialogue.close(p); g.toast(p, 'Looking sharp.'); p.anim.play('celebrate', 0.6); } });
    p.dialog = { kind: 'shop', title: 'Wardrobe', sub: p.name, text: 'Pick a row to try the next option (◀ goes back). Your partner sees it right away.', sel, options: o };
  }
  cycle(p, k, list, d) {
    const i = list.indexOf(this.cur(p, k)), v = list[(i + d + list.length) % list.length];
    p.rec.look = Object.assign({}, p.rec.look, { [k]: v });
    p.restyle(); this.game.audio.sfx('tick');
    this.open(p, ROWS.findIndex((r) => r[0] === k));
  }
}
