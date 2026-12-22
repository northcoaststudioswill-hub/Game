/** Things to do and find indoors, and what they say. */
import { CAST, KEYS } from '../cast.js';

const first = (k) => CAST[k].name.split(' ')[0];
const count = (n) => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] || String(n);
const p = (...t) => t.filter(Boolean).map((x) => `<p>${x}</p>`).join('');

/* ---------------------------------------------------------------- the tavern */

/** Four taps. Which is worth having changes with the week; nobody knows who decides. */
const TAPS = [
  ['The red one', 'It’s hot, and tastes of cloves and hinges. Your spring sits up.'],
  ['The white one', 'It’s the one they give to children. You have it anyway. Nobody says a word.'],
  ['The green one', 'You were told once what’s in the green one. You’ve been trying to forget it. It’s very good.'],
  ['The yellow one', 'It tastes of a summer you weren’t there for. You feel better, and slightly late.'],
];
/** The book on the last day: who has put what on when, as chalked by Dmitri. */
const BOOK = [
  ['perrin', '99', 'everything’s a bit less than it says on the tin'], ['ulric', '100', 'at 00.00 exactly. Has asked for a receipt'], ['bastien', '101', 'just to be annoying'], ['ione', '100', 'to the hour. Checked it twice'], ['vesna', '—', 'the Watch doesn’t bet. Has asked who’s winning'],
  ['hollis', '100', 'or “a hundred-ish”. Won’t be drawn on “ish”'], ['odile', '—', 'who’d pay out?'], ['penwick', '100', 'for two'], ['brann', '—', 'read the board, bought a drink, went home'], ['lunet', '100', 'and a half. For the hem'], ['casimir', '—', 'declined, in writing'],
];

/* ---------------------------------------------------------------- the Mender */

/** One drawer a day. */
const DRAWERS = [
  ['“Left knees, hopeful.”', 'There are three. They look it.'],
  ['“Screws that were left over.”', 'It’s completely full. Underneath, in smaller writing: “They all walked, though.”'],
  ['“Teeth, clock.”', 'And then, in the next drawer along: “Teeth, other.” You leave that one shut.'],
  ['“Quill, first go.”', 'A hinge, mended so many times that it’s mostly mend. Fen has kept it on a bit of velvet.'],
  ['“Do not open this one.”', 'It’s empty, except for a card. The card says “I knew it. F.D.”'],
  ['“Voices.”', 'Six little reeds in wax paper, each with a name on. One of them hums when the drawer moves.'],
  ['“Eyelids. LEFT.”', 'Somebody has crossed out LEFT, and written RIGHT, and crossed that out, and written “ask them to blink”.'],
  ['“Varrow, I.”', 'It’s a mainspring, in oiled paper, just your size. The label is thirty years old and it isn’t Fen’s writing. “Paid for. She’ll wear hers out running. — Anselm.”'],
  ['“Hands to hold.”', 'Not spares. Just the one, very old, worn smooth across the palm. You put yours in it. That seems to be what it’s for.'],
  ['“Owed.”', 'Bills. Hundreds. Each of them has PAID written across it, and none of them has been.'],
  ['“String.”', 'It’s string.'],
  ['“Fen’s lunch.”', 'It’s from a Tuesday. It isn’t clear which.'],
  ['“Humming.”', 'A list of tunes, in a child’s capitals, with marks out of ten. “ONE NOTE (long)” has nine.'],
  ['“Last ones.”', 'The key that went with each person nobody could wake. They’ve all been cleaned. They’re all in a row.'],
];
const RESTING = [
  'They’ve lent me somebody else’s spring while mine’s soaking. It keeps wanting to go left.',
  'Fen says I can go when I can count to ten without a gap. I got to seven. Don’t tell Fen. …Fen knows.',
  'It isn’t like sleeping. It’s like being a coat on a hook. Then somebody comes and puts you on.',
  'You came in. People mostly wave through the window.',
  'I was only going to sit down for a minute. I’d like that written on something.',
  'I could hear someone humming. One note. I held on to it.',
  'Is the ceiling meant to have that crack in it? I’ve grown quite fond of it. We’ve been through a lot since four o’clock.',
  'The blankets itch. It’s wonderful. I’d forgotten I had shins.',
];

export class Doings {
  constructor(rooms) { this.R = rooms; this.G = rooms.G; this.tune = 0; }
  get S() { return this.R.S; }
  _panel(title, sub, html, opts) { this.G.panel(title, sub, html, opts || [['Leave it', () => this.G.closeDialog()]]); }
  _close(note) { this.G.closeDialog(); if (note) this.G.toast(note); }

  interactables(room, offer, score) { const at = (x, z) => room.space.p(x, z); this[`_${room.id}`](room, at, offer, score); }

  /* ------------------------------------------------------------ The Slack Spring */

  _tavern(room, at, offer, score) {
    const G = this.G;
    offer(score(at(1.35, 3.95), 1.5) + 0.1, { label: 'Read the book on the last day', act: () => this.book() });
    offer(score(at(-4.0, -3.9), 1.6) + 0.1, { label: 'Look at the mugs', act: () => this.mugs() });
    if (this.S.drinkDay !== G.day) offer(score(at(-2.85, 0.1), 1.1) + 0.05, { label: 'Pour yourself something', act: () => this.taps() });
    offer(score(at(-1.35, -2.75), 1.5) + 0.1, G.projects.musicOn ? { label: 'Wind the music box', act: () => this.music(room) } : { label: 'Read the card on the stand', act: () => this._panel('An empty stand', 'In the corner by the fire', p('There’s a square in the dust the size of a small box, and a card, folded to stand up.', '“RESERVED for one music box, mislaid. If found, please play it. It only knows the one. <i>A. Penwick</i>”', 'The dust has been here for some time. The card has been changed for a clean one quite recently.')) });
  }
  book() {
    const G = this.G, C = G.campaign, late = G.day >= 60 || C.turned, all = G.day >= 98, n = Math.min(19, 5 + G.day * 2);
    const rows = BOOK.map(([k, day, why]) => { const gone = C.c(k)?.stopped; return `<b>${first(k)}</b> · ${gone ? `<s>${day}</s> · stake returned to the shelf` : all || (late && day !== '—') ? `<s>${day}</s> longer` : `${day} · ${why}`}`; });
    const mine = this.S.bet, bets = mine ? [`<b>The Post</b> · ${mine.on === 'longer' ? 'longer' : 'the hundredth'} · one ha’penny, day ${mine.day}`] : [];
    this._panel('The last day', 'Chalk, by the door. D. Lattimer holds the stakes', `<p>${G.day < 7 ? 'The pot is a shilling and some buttons.' : `The pot is ${n} shillings, and some buttons.`}${late && !all ? ' A good many of the numbers have been rubbed out with a sleeve.' : ''}${all ? ' It must be the worst book in the history of betting. There’s nobody on the other side of it.' : ''}</p><p>${[...rows, ...bets].join('<br>')}</p>`,
      mine || G.day >= 99 ? [['Leave it', () => this._close()]] : [
        ['A ha’penny on the hundredth', () => { this.S.bet = { on: 'hundredth', day: G.day }; G.sound.click(); this._close('You chalk it up yourself. It looks very neat, and you wish it didn’t.'); }],
        ['A ha’penny on “longer”', () => { this.S.bet = { on: 'longer', day: G.day }; G.sound.click(); this._close(late ? 'There’s hardly room for it now. You squeeze it in at the bottom.' : 'There isn’t a column for that. You draw one.'); }],
        ['Keep the ha’penny', () => this._close()],
      ]);
  }
  mugs() {
    const G = this.G, C = G.campaign, down = KEYS.filter((k) => C.c(k)?.stopped), mine = this.R.tavern.mine;
    this._panel('Eighteen hooks', 'On the back wall, past the end of the bar', p(`Everyone on the plaza has a mug here, and everyone knows whose is whose, and none of them are labelled. Dmitri’s is the one that’s been glued. Vesna’s hangs dead straight. Bastien’s has been thrown.`,
      down.length ? `${count(down.length)} of them ${down.length === 1 ? 'is' : 'are'} hanging upside down: ${down.map((k) => first(k)).join(', ')}. You’ve never seen who does it. ${down.length === 1 ? 'It’s' : 'They’re'} always clean.` : 'All of them are the right way up. You find you’ve counted.',
      mine ? 'There’s a nineteenth hook. It’s a different brass from the others. The mug on it is teal, and somebody has scratched a V in the glaze with a pin. Nobody has mentioned it, so you don’t either.' : 'At the end of the bottom row there’s room for one more. Nobody’s put a hook there.'));
  }
  taps() {
    const G = this.G, P = G.player, know = this.S.drinks > 0, k = (G.day * 3) % 4;
    const pour = (i) => { const [, line] = TAPS[i], cap = P.cap(G.reserveNow()), gain = i === k ? 0.1 : 0.06; this.S.drinkDay = G.day; this.S.drinks = (this.S.drinks || 0) + 1; P.energy = Math.max(P.energy, Math.min(cap, P.energy + gain)); G.sound.click(); G.rumble?.(0.1, 0.2, 140); this._close(line); };
    this._panel('The bar', know ? 'Four taps and a jar' : 'Nobody behind it', know ? p(`Somebody has polished the taps. The jar has ${G.day < 40 ? 'more in it than yesterday' : 'a great deal in it, and an IOU from Casimir Vantreuil, countersigned'}.`) : p('The landlord of the Slack Spring stopped six winters ago. People went on coming in. Somebody washed up; somebody else mended the stool. There’s never been a meeting about it.', 'There’s a jar on the counter that says HONEST, and four taps. You put your ha’penny in.'), [...TAPS.map(([t], i) => [t, () => pour(i)]), ['Another time', () => this._close()]]);
  }
  music(room) {
    const G = this.G; if (this.tune > 0) return;
    this.tune = 26; G.danceMusic = this.song = { pos: room.music, level: 1 }; G.rumble?.(0.15, 0.3, 500);
    const here = G.citizens.filter((c) => c.awake && this.R.of(c.pos) === room && !c.chatWith), glad = here.sort((a, b) => a.pos.distanceTo(room.music) - b.pos.distanceTo(room.music)).slice(0, 3);
    G.toast(here.some((c) => G.campaign.key(c) === 'penwick') ? 'Penwick puts down their glass, and doesn’t pick it up again until it’s finished.' : here.length > 2 ? 'It only knows the one. The whole room knows it too, by now, and leaves the same gap where the dent is.' : 'It only knows the one. It plays it to the chairs.');
    glad.forEach((c, i) => G.later(2600 + i * 900, () => { if (!c.chatWith && c.awake) { c.body.overlay('laugh', 0.5); G.later(2600, () => c.body.anim.overlay?.name === 'laugh' && c.body.overlay(null, 0.6)); } }));
  }

  /* ------------------------------------------------------------ The Mender */

  _mender(room, at, offer, score) {
    const G = this.G, S = this.S;
    if (S.drawerDay !== G.day && S.drawers < DRAWERS.length) for (const z of [2.4, 0.6, -1.4]) offer(score(at(-4.05, z), 1.5) + 0.02, { label: 'Open one of the drawers', act: () => this.drawer() });
    offer(score(room.bookAt, 1.5) + 0.15, { label: 'Read the Mender’s book', act: () => this.ledger() });
  }
  drawer() {
    const G = this.G, S = this.S; let i = S.drawers; const V = 7; // hers turns up in its own time, whichever drawer she thinks she's opening
    const list = DRAWERS.map((_, n) => n).filter((n) => n !== V); if (G.day >= 20 && !S.varrow) { i = V; S.varrow = G.day; } else i = list[S.drawers - (S.varrow ? 1 : 0)];
    S.drawers++; S.drawerDay = G.day; G.sound.click(); if (i === undefined) return;
    const [label, text] = DRAWERS[i];
    this._panel(label, `One of a hundred and fifty-four drawers`, p(text, i === V ? 'He’d never said. You stand there for a while with the drawer open.' : ''), i === V ? [
      ['Leave it where he put it', () => this._close('You shut it very gently. It’s nice to know where it is.')],
      ['Take one turn off it', () => { const P = G.player; P.energy = Math.max(P.energy, P.cap(G.reserveNow())); G.rumble?.(0.3, 0.5, 400); this._close('One turn, for luck. You feel wound to the top, and about nine years old.'); }],
    ] : [['Shut it', () => this._close()]]);
  }
  ledger() {
    const G = this.G, E = G.events, open = G.projects.menderOpen, ward = this.S.ward, name = (id) => G.citizens.find((c) => c.dna.id === id)?.name, now = ward.filter((w) => w.day === G.day && G.hour < w.from + 3);
    if (!open) { this._panel('The Mender’s book', G.projects.mender.stage ? 'Kept up, just' : 'It stops in the spring', p('A name on each line, and what they needed, and how they left. “Went home.” “Went home.” “Went home, against advice.”', `The last full page is from before the oil ran out. After that there’s a column of names with nothing next to them, and in the margin, small: “sent on to the Watch. sorry.”`)); return; }
    const rows = ward.slice(-7).map((w) => `Day ${w.day}. <b>${name(w.id)}</b>. ${now.includes(w) ? 'Resting. Third cot has a draught.' : 'Went home.'}`), n = 31 + G.day * 3 + ward.length;
    this._panel('The Mender’s book', `${n} names in it, so far`, p(rows.length ? rows.join('<br>') : 'It’s been ruled up for tonight. Nobody’s been carried in yet.', E.helped ? `There’s a page at the back headed “Not mine”. ${count(E.helped)} ${E.helped === 1 ? 'line' : 'lines'}. In the last column, every time: “The Post got there first.”` : 'There’s a page at the back headed “Not mine”. There’s nothing on it yet.', G.campaign.S.policy === 'need' && G.day >= 30 ? 'Since the thirtieth there’s been a new column. It says “slept?”' : ''));
  }
  /** People lying in the cots. */
  options(c, ui) {
    const G = this.G, S = this.S; if (c.act?.kind !== 'ward' || c.state !== 'bed' || S.visits[c.dna.id] === G.day) return [];
    return [['I came to see how you were', () => { S.visits[c.dna.id] = G.day; G.bond(c, 1.5, 'visit'); ui.say(c, RESTING[(c.dna.seed + G.day) % RESTING.length]); ui.refresh(); }]];
  }

  /* ------------------------------------------------------------ Ilse's room */

  _home(room, at, offer, score) {
    const G = this.G, R = this.R, C = G.campaign.S;
    if (R.waiting()) offer(score(room.stepAt, 1.7) + 0.5, { label: 'Pick up the letter', act: () => this.mail() });
    offer(score(room.wallAt, 1.4) + 0.05, { label: 'Read the letters on the wall', act: () => this.wall() });
    offer(score(room.shelfAt, 1.6) + 0.05, { label: 'Look along the shelf', act: () => this.shelf() });
    offer(score(room.hookAt, 1.1) + 0.05, { label: ['tamsin', 'both'].includes(C.heir) ? 'Look at the empty hook' : 'Look at the whistle', act: () => this.whistle() });
    offer(score(room.winAt, 1.5) + 0.02, { label: 'Look out of the window', act: () => this.look() });
  }
  mail() {
    const L = this.R.letter(); if (!L) return; this.G.sound.ui?.('page');
    this._panel(L[0].startsWith('no') || L[0] === 'the crates' ? 'On the step' : `From ${L[0]}`, `Under the door, day ${this.G.day}`, p(L[1]), [['Pin it up with the others', () => { this.R.home.parts.key = null; this.R.home.refresh(); this._close(); }]]);
  }
  wall(page = 0) {
    const l = this.R.letters().reverse(), per = 4, part = l.slice(page * per, page * per + per);
    if (!l.length) { this._panel('The wall over the bedside table', 'A clean patch, and eleven pins', p('You’ve spent your life handing other people their letters. You put the pins there years ago, in case.')); return; }
    this._panel('Letters', l.length === 1 ? 'The first one you’ve ever pinned up' : `${l.length} of them, addressed to you`, part.map((x) => `<p><small>Day ${x.d} · ${x.from}</small><br>${x.text}</p>`).join(''), [...(l.length > (page + 1) * per ? [['Older ones', () => { this.G.closeDialog(); this.wall(page + 1); }]] : []), ['Leave them', () => this._close()]]);
  }
  shelf() {
    const G = this.G, K = G.stories.keepsakes, C = G.campaign.S, own = [];
    if (C.corra === 'you' && G.day > 14) own.push('a single cog, polished for a long time, from the crates'); if (G.day >= 100) own.push('one ha’penny, drilled, on a loop of red thread');
    const rows = [...K.map((k) => `${k.text} <small>${k.who}</small>`), ...own];
    this._panel('The shelf', rows.length ? 'What people have given you' : 'Your own, and two that never got collected', p(rows.length ? rows.map((r) => `· ${r}`).join('<br>') : 'Eleven books, a bag you don’t use, and two parcels from the back of the Post that you can’t deliver and can’t throw out. The top is empty. You dust it anyway.', rows.length >= 5 ? 'You used to think of this as the place where things waited to be sent on. You’ve stopped thinking that. You’re not sure when.' : ''));
  }
  whistle() {
    const C = this.G.campaign.S, heir = ['tamsin', 'both'].includes(C.heir), J = this.G.courier.gains;
    if (J.has('whistle') && !heir) { this._panel('An empty hook', 'By the door', p('There’s a whistle-shaped patch of clean wall behind it. The whistle’s round your neck. You keep finding you’ve got hold of it.')); return; }
    this._panel(heir ? 'An empty hook' : 'Anselm’s whistle', 'By the door', heir ? p('You’d hung it up on the last day of the Post, and you’d meant that to be that.', 'You can hear it from here, some mornings. It’s very loud. They do it on every corner.') : p('It’s brass, and it’s dented on one side where he bit it, the winter the river froze. You blew it on every corner for nineteen years.', C.tamsin === 'hired' ? 'Tamsin looks at it whenever they’re in the doorway. They haven’t asked. They’ve asked how you *clean* it.'.replace(/\*(.*?)\*/g, '<i>$1</i>') : 'You hung it up the night before the needle dropped. Your hand still goes to where it used to be.'), heir || this.G.day < 2 ? undefined : [
      ['Take it down', () => { J._get('whistle'); this.R.home.refresh(); this._close(`It’s cold, and then it isn’t. ${this.G.input.mode === 'pad' ? 'Down on the d-pad' : 'G'}, out on the plaza, and whoever you’ve something for will come to you.`); }],
      ['Leave it where it is', () => this._close()],
    ]);
  }
  look() {
    const G = this.G, C = G.campaign, W = G.weather, out = G.world.lampsOut || 0, late = G.hour >= 19 || G.hour < 5, bits = [];
    bits.push(W.raining ? (W.snowing ? 'It’s snowing on the plaza, slowly, as if somebody were being careful with it.' : 'The rain has emptied the benches. There’s one person still out in it, running, with a hat held on.') : late ? 'From up here the plaza is a ring of lamps with the Heartwell in the middle, like something on a watchmaker’s cloth.' : 'From up here you can see the whole round. You’ve never been able to look at it without working out the quickest way.');
    if (G.projects.menderOpen && (late || G.hour < 7)) bits.push('Across the way, the Mender’s lamp is lit. It’s always lit. You’ve started to use it to tell which window’s yours, in the dark.');
    if (out && late) bits.push(`${count(out)} of the lamps ${out === 1 ? 'is' : 'are'} out. You know which, now, without counting.`);
    if (C.turned) bits.push('Somebody’s chalked names on the winder’s handles. You can’t read them from here. You know them anyway.');
    else if (G.day > 80) bits.push('People have stopped hurrying across the middle. They go round by the shopfronts, slowly, and stop to talk at every door.');
    this._panel('The window', 'Four floors up', p(...bits));
  }

  update(dt) { if (this.tune > 0) { this.tune -= dt; if (this.tune <= 0) this.cancel(); } }
  cancel() { this.tune = 0; if (this.song) { if (this.G.danceMusic === this.song) this.G.danceMusic = null; this.song = null; } }
}
