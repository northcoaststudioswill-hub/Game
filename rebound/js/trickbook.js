// TRICK BOOK: every board trick, how to do it with the device in hand, and a check once it's landed.
// Pause → Trick Book. Tricks are learned from the combo feed (anything added to a combo counts), so
// a trick is ticked the moment it scores. Landing every one completes the 'book' City Goal.
import { glyph, feel } from './glyphs.js';

const STICK = { none: 'no stick', fwd: 'stick forward', back: 'stick back', left: 'stick left', right: 'stick right', fwdRight: 'stick up-right', fwdLeft: 'stick up-left', backLeft: 'stick down-left', backRight: 'stick down-right', diag: 'a stick diagonal' };
const s = (d) => STICK[d];
// each entry: [name, how(glyph), category]; how() is built at render time so glyphs match the device
export const BOOK = [
  ['Basics', [
    ['Ollie', () => feel() ? `hold ${glyph('jump')}, let go (longer hold, higher pop)` : `${glyph('jump')} on the board (hold for height)`],
    ['Manual', () => feel() ? `flick the stick up then down, or ${glyph('manual')}` : `${glyph('manual')} rolling on the ground`],
    ['Nose Manual', () => feel() ? `flick the stick down then up, or ${s('fwd')} + ${glyph('manual')}` : `${s('fwd')} + ${glyph('manual')}`],
    ['Fakie', () => 'land rolling backwards'],
    ['Revert', () => `${glyph(feel() ? 'sprint' : 'grind')} right after landing a vert air`],
    ['Vert Air', () => 'ride straight up a tall quarter pipe'],
    ['Transfer', () => `${glyph('sprint')} just after leaving a quarter pipe: carry over the lip onto the deck`],
    ['Spine Transfer', () => `${glyph('sprint')} off a spine: land in the face on the other side`],
    ['Hip Transfer', () => `${glyph('sprint')} off a quarter pipe and land in one that meets it side-on`],
    ['Acid Drop', () => `${glyph('sprint')} in the air over a ramp that drops away: fall into its face with speed`],
    ['Perfect Landing', () => 'land a combo square to the way you are going'],
    ['Big Air', () => 'stay in the air for 1.3 s'],
    ['Wallride', () => `${glyph('grind')} as you hit a wall in the air`],
    ['Wallie', () => `${glyph('jump')} during a wallride`],
    ['Wallplant', () => `${glyph('jump')} as you hit a wall in the air`],
    ['Drop In', () => `${glyph('jump')} from a lip trick`],
  ]],
  ['Spins', [
    ['180 Spin', () => `${feel() ? `${glyph('formPrev')} / ${glyph('formNext')} or ` : ''}${s('left')} or ${s('right')} in the air, half a turn`],
    ['360 Spin', () => 'a full turn in the air'],
    ['540 Spin', () => 'one and a half turns: needs big air'],
  ]],
  ['Flip tricks', [
    ['Kickflip', () => `${glyph('trick')} in the air, ${s('none')}`],
    ['Heelflip', () => `${glyph('trick')} + ${s('left')}`],
    ['Varial Flip', () => `${glyph('trick')} + ${s('right')}`],
    ['Pop Shove-It', () => `${glyph('trick')} + ${s('back')}`],
    ['Hardflip', () => `${glyph('trick')} + ${s('fwd')}`],
    ['360 Flip', () => `${glyph('trick')} + ${s('fwdRight')}`],
    ['Impossible', () => `${glyph('trick')} + ${s('fwdLeft')}`],
    ['Laser Flip', () => `${glyph('trick')} + ${s('backLeft')}`],
    ['Inward Heelflip', () => `${glyph('trick')} + ${s('backRight')}`],
    ['Double Kickflip', () => `${glyph('trick')} twice in one air, ${s('none')}`],
  ]],
  ['Grabs', [
    ['Indy', () => `hold ${glyph('grab')} in the air, ${s('none')}`],
    ['Melon', () => `hold ${glyph('grab')} + ${s('left')}`],
    ['Stalefish', () => `hold ${glyph('grab')} + ${s('right')}`],
    ['Nosegrab', () => `hold ${glyph('grab')} + ${s('fwd')}`],
    ['Tailgrab', () => `hold ${glyph('grab')} + ${s('back')}`],
    ['Tweak', () => `keep holding ${glyph('grab')} half a second: Kip arches and tweaks it`],
  ]],
  ['Grinds', [
    ['50-50', () => `${glyph('grind')} near a rail or ledge, ${s('none')}`],
    ['Nosegrind', () => `${glyph('grind')} + ${s('fwd')}`],
    ['5-0', () => `${glyph('grind')} + ${s('back')}`],
    ['Crooked', () => `${glyph('grind')} + ${s('left')}`],
    ['Smith', () => `${glyph('grind')} + ${s('right')}`],
    ['Feeble', () => `${glyph('grind')} + ${s('fwdLeft')} or ${s('fwdRight')}`],
    ['Overcrook', () => `${glyph('grind')} + ${s('backLeft')} or ${s('backRight')}`],
    ['Boardslide', () => 'meet the rail side-on (board across it)'],
  ]],
  ['Lip tricks', [
    ['Axle Stall', () => `${glyph('manual')} at the top of a quarter pipe, ${s('none')}`],
    ['Rock to Fakie', () => `${glyph('manual')} at the coping + ${s('fwd')}`],
    ['Blunt Stall', () => `${glyph('manual')} at the coping + ${s('back')}`],
    ['Disaster', () => `${glyph('manual')} at the coping + ${s('left')}`],
    ['Handplant', () => `${glyph('manual')} at the coping + ${s('right')}`],
  ]],
  ['Specials (HYPE meter full)', [
    ['Moxie Orbit', () => `${glyph('trick')}+${glyph('grab')} in the air, ${s('none')}`],
    ['Comet Flip', () => `${glyph('trick')}+${glyph('grab')} + ${s('left')} or ${s('right')}`],
    ['Hype Varial', () => `${glyph('trick')}+${glyph('grab')} + ${s('back')}`],
  ]],
];
export const ALL = BOOK.flatMap(([, list]) => list.map(([n]) => n));

export class TrickBook {
  constructor(game) {
    this.g = game; this.got = {};
    const prev = game.combo.onAdd;
    game.combo.onAdd = (name, v) => { prev?.(name, v); this.learn(name); };
    this.label();
  }
  serialize() { return this.got; }
  load(s) { this.got = s && typeof s === 'object' ? { ...s } : {}; this.label(); }
  get total() { return ALL.length; }
  get count() { return ALL.filter((n) => this.got[n]).length; }
  learn(name) {
    if (this.got[name] || !ALL.includes(name) || this.g.player?.mode !== 'board') return;
    this.got[name] = 1;
    this.fresh = (this.fresh || 0) + 1;
    this.label();
    if (this.count === ALL.length) this.g.goals?.complete('book');
  }
  // the pause menu button carries the count, and a dot while there are tricks you haven't looked at
  label() {
    const b = document.querySelector('#pTricks'); if (!b) return;
    b.innerHTML = `Trick Book <small>${this.count}/${ALL.length}</small>${this.fresh ? '<i class="newdot" aria-label="new"></i>' : ''}`;
  }
  render() {
    this.fresh = 0; this.label();
    document.querySelector('#trickCount').textContent = `${this.count}/${ALL.length}`;
    document.querySelector('#trickBody').innerHTML = BOOK.map(([cat, list]) => `<h3 class="gapHead">${cat} <small>${list.filter(([n]) => this.got[n]).length}/${list.length}</small></h3><ul class="goalish trickList">${list.map(([n, how]) => `<li class="${this.got[n] ? 'done' : ''}"><i>${this.got[n] ? '✔' : ''}</i><span>${n}</span><b>${how()}</b></li>`).join('')}</ul>`).join('');
  }
}
