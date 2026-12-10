// Wardrobe: restyle each player at the Brightwater cabinet. Changes are live (the character rebuilds as you browse)
// and persist in the player record as rec.look.
import { OUTFITS, HAIR_STYLES } from '../gen/character.js';
import { PALETTE } from '../render/materials.js';

const CLOTH = ['teal', 'terracotta', 'mustard', 'midnight', 'coral', 'moss', 'lilac', 'plum', 'rose', 'sky', 'lagoon', 'ivory', 'charcoal', 'butter', 'pine', 'rust', 'cream', 'sage', 'clay', 'ink', 'honey', 'mint', 'blush', 'slate'];
const BOOTS = ['clay', 'rust', 'charcoal', 'ink', 'white', 'bone', 'stone', 'midnight', 'teal', 'terracotta', 'mustard', 'plum', 'moss', 'cream'];
const HAIR = ['rust', 'ink', 'charcoal', 'honey', 'butter', 'bone', 'plum', 'lilac', 'stone', 'coral', 'mint', 'clay'];
const HATS = [null, 'explorer', 'cap', 'beret', 'beanie', 'bucket', 'sunhat', 'tophat'];
const NICE = (s) => (s ? s.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()) : 'None');
/** Rows: [key, label, choices, shown?(look)]. Garment rows recolour just that piece of clothing. */
const ROWS = [
  ['outfit', 'Outfit', Object.keys(OUTFITS)],
  ['topColor', 'Jacket / top', CLOTH],
  ['legColor', 'Trousers', CLOTH],
  ['bootColor', 'Boots', BOOTS],
  ['gloveColor', 'Gloves', CLOTH, (c) => (OUTFITS[c.outfit] || OUTFITS.casual).glove !== 'k'],
  ['trimColor', 'Cuffs & collar', CLOTH],
  ['packColor', 'Backpack', CLOTH, (c) => c.accessory.includes('backpack')],
  ['packColor', 'Belt pouches', CLOTH, (c) => c.accessory.includes('toolbelt')],
  ['scarfColor', 'Scarf', CLOTH, (c) => c.accessory.includes('scarf')],
  ['hairStyle', 'Hair', HAIR_STYLES],
  ['hairColor', 'Hair colour', HAIR],
  ['beard', 'Beard', [null, 'short', 'full', 'goatee']],
  ['mustache', 'Moustache', [null, 'walrus', 'curled', 'thin']],
  ['hat', 'Hat', HATS],
];
// what each garment shows when it has no override yet (so cycling starts from the visible colour)
const SLOT = (code, c) => (code === 'p' ? c.primaryColor : code === 's' ? c.secondaryColor : code === 'a' ? c.accentColor : code);
function shownColor(k, c) {
  const O = OUTFITS[c.outfit] || OUTFITS.casual;
  if (k === 'topColor') return SLOT(O.chest === 'white' ? O.uArm : O.chest, c);
  if (k === 'legColor') return SLOT(O.thigh, c);
  if (k === 'bootColor') return O.boot;
  if (k === 'gloveColor') return SLOT(O.glove, c);
  if (k === 'trimColor') return SLOT(O.collar || 's', c);
  if (k === 'packColor') return c.accessory.includes('backpack') ? (c.accentColor === 'mustard' ? 'clay' : 'mustard') : 'clay';
  if (k === 'scarfColor') return c.accentColor;
  return null;
}
const PRESETS = [
  ['Meadow', { topColor: 'moss', legColor: 'cream', bootColor: 'clay', trimColor: 'butter', packColor: 'terracotta', scarfColor: 'butter' }],
  ['Harbour', { topColor: 'midnight', legColor: 'sky', bootColor: 'ink', trimColor: 'white', packColor: 'coral', scarfColor: 'coral' }],
  ['Sunset', { topColor: 'coral', legColor: 'plum', bootColor: 'rust', trimColor: 'butter', packColor: 'mustard', scarfColor: 'lilac' }],
  ['Lantern', { topColor: 'mustard', legColor: 'charcoal', bootColor: 'charcoal', trimColor: 'teal', packColor: 'teal', scarfColor: 'teal' }],
  ['Frost', { topColor: 'ivory', legColor: 'slate', bootColor: 'stone', trimColor: 'lagoon', packColor: 'lagoon', scarfColor: 'sky' }],
];
export class Wardrobe {
  constructor(game) {
    this.game = game;
    const home = game.interiors.get('home');
    game.interactions.add({ id: 'home_wardrobe', loc: 'home', pos: home.spot('wardrobe'), r: 1.9, label: () => 'Open the wardrobe', act: (p) => this.open(p) });
  }
  cfg(p) { const c = Object.assign({}, p.def, p.rec.look || {}); c.accessory = Array.isArray(c.accessory) ? c.accessory : c.accessory ? [c.accessory] : []; return c; }
  cur(p, k) { const c = this.cfg(p); if (c[k] !== undefined && c[k] !== null) return c[k]; const sc = shownColor(k, c); return sc !== null ? sc : k === 'hat' ? null : c[k] ?? null; }
  rows(p) { const c = this.cfg(p); return ROWS.filter((r) => !r[3] || r[3](c)); }
  open(p, sel = 0) {
    const g = this.game, rows = this.rows(p);
    if (!p.dialog || p.dialog.title !== 'Wardrobe') { p.rig.yaw = p.yaw - 0.35; p.rig.pitch = 0.12; } // swing round to see the outfit from the front
    const sw = (v) => (v && PALETTE[v] ? `<i class="swatch" style="background:${PALETTE[v]}"></i>` : '');
    const o = rows.map(([k, label, list]) => ({ label: `${label}: ${sw(this.cur(p, k))}<b>${NICE(this.cur(p, k))}</b> <em class="prev">◀</em><em>▶</em>`, fn: () => this.cycle(p, k, list, 1), alt: () => this.cycle(p, k, list, -1) }));
    const pi = (p.rec.lookPreset || 0) % PRESETS.length;
    o.push({ label: `Colour set: <b>${PRESETS[pi][0]}</b> <em class="prev">◀</em><em>▶</em>`, fn: () => this.preset(p, 1), alt: () => this.preset(p, -1) });
    o.push({ label: 'Back to the original look', fn: () => { p.rec.look = {}; p.restyle(); g.audio.sfx('tick'); this.open(p, this.rows(p).length + 1); } });
    o.push({ label: 'Done', fn: () => { g.dialogue.close(p); g.toast(p, 'Looking sharp.'); p.anim.play('celebrate', 0.6); } });
    p.dialog = { kind: 'shop', side: true, title: 'Wardrobe', sub: p.name, text: 'Recolour each piece of clothing: [left] [right] (or [jump]) cycles. Your partner sees it right away.', sel, options: o };
  }
  cycle(p, k, list, d) {
    const i = list.indexOf(this.cur(p, k)), v = list[(i + d + list.length) % list.length];
    p.rec.look = Object.assign({}, p.rec.look, { [k]: v });
    p.restyle(); this.game.audio.sfx('tick');
    this.open(p, Math.max(0, this.rows(p).findIndex((r) => r[0] === k && r[2] === list)));
  }
  preset(p, d) {
    const n = PRESETS.length, cur = p.rec.lookPreset === undefined ? -1 : p.rec.lookPreset, i = ((cur + d) % n + n) % n;
    p.rec.lookPreset = i;
    p.rec.look = Object.assign({}, p.rec.look, PRESETS[i][1]);
    p.restyle(); this.game.audio.sfx('tick');
    this.open(p, this.rows(p).length);
  }
}
