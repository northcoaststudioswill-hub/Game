// The journal: what the Silent One has come to know. Names (the people of the Hollow and what each
// remembers of you), the customs of naming, Oru's histories and the quiet kept in the spire, their
// words; what the Makers left (echoes, sherds); your own recovered memories and the places you have walked. It is written only from what has actually happened: nothing appears
// before it has been heard, learned or seen.

import { KEEPS } from '../gameplay/keeps.js';
import { style, esc, noteGlyph } from './theme.js';
import { NAMES, CUSTOMS, WORDS, SPECIES, MEMORY_TEXT, HISTORIES, QUIET, DEEDS, regard, knownWords } from '../hollowfolk/lore.js';
import { ECHOES } from '../gameplay/echoes.js';
import { SHERDS } from '../gameplay/sherds.js';
import { INSCRIPTIONS } from '../gameplay/traces.js';
import { PLACES, placeSub } from '../world/places.js';
import { KINDS, NOTES } from '../drafts/notes.js';
import { LIVES, LIFE_NOTES } from '../world/lives.js';
import { MapPage } from './map.js';

const CSS = `
.jn { display: grid; grid-template-columns: 220px 1fr; gap: 26px; min-height: 100%; }
.jn-list { display: flex; flex-direction: column; gap: 2px; border-right: 1px solid rgba(242,197,107,0.12); padding-right: 14px; }
.jn-person { pointer-events: auto; cursor: pointer; display: flex; align-items: center; gap: 11px; padding: 10px 10px; border: 0; border-left: 2px solid transparent; background: none; color: var(--uw-ivory); text-align: left; }
.jn-person .sw { flex: none; width: 12px; height: 12px; border-radius: 50%; box-shadow: 0 0 0 3px rgba(255,255,255,0.05); }
.jn-person .sw.unk { background: none !important; border: 1px dashed var(--uw-ivory-dim); }
.jn-person span { display: flex; flex-direction: column; gap: 4px; }
.jn-person b { font: 400 16px/1.1 var(--uw-serif); }
.jn-person i { font: italic 400 12px/1.2 var(--uw-serif); color: var(--uw-ivory-dim); }
.jn-person.on { border-left-color: var(--uw-amber); background: linear-gradient(90deg, var(--uw-amber-wash), transparent); }
.jn-person.focus, .jn-person:hover { background: linear-gradient(90deg, rgba(242,197,107,0.08), transparent); }
.jn-d h2 { margin: 0; font: 400 clamp(28px, 4vw, 40px)/1.05 var(--uw-serif); letter-spacing: 0.04em; }
.jn-d .means { margin: 8px 0 0; font: italic 400 17px/1.4 var(--uw-serif); color: var(--uw-ivory-dim); }
.jn-d .deed { margin-top: 12px; }
.jn-d .glyph { margin: 16px 0 4px; display: flex; align-items: center; gap: 14px; }
.jn-d .glyph small { font: italic 400 12.5px/1.3 var(--uw-serif); color: var(--uw-ivory-dim); }
.jn-facts { display: grid; grid-template-columns: 110px 1fr; gap: 10px 18px; margin: 18px 0 6px; max-width: 620px; }
.jn-facts dt { font: 600 9.5px/1.7 var(--uw-sans); letter-spacing: 0.24em; text-transform: uppercase; color: var(--uw-amber); }
.jn-facts dd { margin: 0; font: 400 15px/1.45 var(--uw-serif); }
.jn-head { margin: 26px 0 0; font: 400 20px/1.2 var(--uw-serif); color: var(--uw-ivory); }
.jn-sec { margin: 22px 0 10px; display: flex; align-items: center; gap: 12px; }
.jn-sec::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, rgba(242,197,107,0.3), transparent); }
.jn-mem { margin: 0; padding: 0; list-style: none; max-width: 620px; }
.jn-mem li { position: relative; padding: 6px 0 6px 18px; font: 400 15px/1.4 var(--uw-serif); }
.jn-mem li::before { content: ''; position: absolute; left: 2px; top: 14px; width: 6px; height: 1px; background: var(--uw-amber); }
.jn-mem li small { color: var(--uw-ivory-dim); font-style: italic; margin-left: 6px; }
.jn-q { margin: 0 0 12px; padding: 2px 0 2px 16px; border-left: 1px solid var(--uw-amber-line); font: italic 400 15.5px/1.55 var(--uw-serif); max-width: 620px; }
.jn-empty { font: italic 400 16px/1.6 var(--uw-serif); color: var(--uw-ivory-dim); max-width: 460px; padding: 20px 0; }
.jn-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
.jn-card { padding: 14px 16px 16px; border: 1px solid rgba(242,197,107,0.16); background: rgba(242,197,107,0.03); }
.jn-card h4 { margin: 0 0 8px; font: 400 18px/1.2 var(--uw-serif); }
.jn-card h4 em { font-style: italic; color: var(--uw-amber-hot); }
.jn-card p { margin: 0; font: 400 14.5px/1.55 var(--uw-serif); color: rgba(244,232,207,0.86); }
.jn-card.lock { border-style: dashed; opacity: 0.5; }
.jn-card.lock h4 { letter-spacing: 0.3em; color: var(--uw-amber); }
.jn-hist h4 { margin: 18px 0 8px; font: 400 18px/1.2 var(--uw-serif); display: flex; gap: 12px; align-items: baseline; }
.jn-hist h4 span { font: 400 15px/1 var(--uw-serif); letter-spacing: 0.08em; color: var(--uw-amber); min-width: 30px; }
.jn-card p.jn-more { margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(242,197,107,0.12); font: italic 400 13.5px/1.45 var(--uw-serif); color: var(--uw-ivory-dim); }
.jn-stamp { margin: 0 0 8px; font: 600 9.5px/1.5 var(--uw-sans); letter-spacing: 0.24em; text-transform: uppercase; color: #8fd0c8; }
.jn-card.sherd { border-color: rgba(143,208,200,0.22); background: rgba(143,208,200,0.035); }
.jn-quiet { display: grid; grid-template-columns: 74px 1fr; gap: 6px 16px; margin: 0 0 14px; max-width: 680px; align-items: start; }
.jn-quiet b { font: 400 17px/1.3 var(--uw-serif); display: block; }
.jn-quiet i { font: italic 400 12px/1.3 var(--uw-serif); color: var(--uw-ivory-dim); }
.jn-quiet p { margin: 0; font: 400 14.5px/1.55 var(--uw-serif); color: rgba(244,232,207,0.86); }
.jn-way li.done { color: var(--uw-ivory-dim); }
.jn-way li.done::before { width: 8px; height: 4px; top: 11px; background: none; border-left: 1.5px solid var(--uw-amber); border-bottom: 1.5px solid var(--uw-amber); transform: rotate(-45deg); }
.jn-can { columns: 2; column-gap: 26px; } .jn-can li { break-inside: avoid; } .jn-can small .uw-kc { height: 20px; min-width: 20px; font-size: 10px; vertical-align: 1px; } .jn-can .not { opacity: .55; font-style: italic; }
@media (max-width: 640px) { .jn-can { columns: 1; } }
.jn-way li.now { color: var(--uw-amber-hot); }
.jn-way li small { display: block; margin: 3px 0 0; }
.jn-more { margin-top: 16px; font: italic 400 13.5px/1.4 var(--uw-serif); color: var(--uw-ivory-dim); }
@media (max-width: 700px), (max-height: 430px) {
  .jn { grid-template-columns: 1fr; gap: 12px; }
  .jn-list { flex-direction: row; overflow-x: auto; border-right: 0; border-bottom: 1px solid rgba(242,197,107,0.12); padding: 0 0 8px; }
  .jn-person { flex: none; border-left: 0; border-bottom: 2px solid transparent; padding: 6px 10px; }
  .jn-person.on { border-bottom-color: var(--uw-amber); }
  .jn-person i { display: none; }
  .jn-facts { grid-template-columns: 1fr; gap: 2px 0; } .jn-facts dd { margin-bottom: 8px; }
}
`;

const SEEN = 'unwritten.journal.seen', VISITED = 'unwritten.places';
const RECOVERED = {
  mason: { title: 'The Mason\'s Arm', text: 'Someone built these walls by hand. For a while, your arm remembered how.' },
  pose: { title: 'How Gault stood', text: 'Ochre drew from life, so whoever came next would know how a person stands. You remember how: weight on one leg, a hand on the hip, looking out. Hold it past the last line and the Drafts come to draw you.' },
};
/** From the Low Gate down to the end of the pits, as he came to it: [flag, title, text]. */
const DOWN = [
  ['lowGate', 'The Low Gate', 'Two dressed posts and a lintel, where the old river went out through the valley wall. Three clay tubes hang under it on cords, each with its own sign cut in its side, so the wind can say who has gone down.'],
  ['koluStones', 'Kolu\u2019s stones', 'Three small fired stones beside the road, one for each stretch of it. Each sings the same two notes: one that goes out, and one that comes back.'],
  ['sawOpenedRow', 'Row 18', 'A row of the Makers\u2019 jars on the lowest shelf of the road, every rim of them opened from inside. The sand round them ran like glaze and set. There are prints in the glass, long and narrow, going away down the valley.'],
  ['wayDown', 'The head of the stair', 'The valley ends at a landing and two posts, and the Makers\u2019 stair goes on down from it, further than you can make out the steps. Far off in the haze there is a broken spire, and a ring of low domes.'],
  ['koluFire', 'Kolu\u2019s fire', 'A ring of kiln brick at the foot of the stair, under a beam with a cord of beads tied to it. The ash took the warmth out of a song and has kept it. It has not gone out since.'],
  ['strikerSettled', 'The Striker', 'It sounded the jars once each, at dusk, and bent down to listen. It came down in the end on its own head, and the note was clear and long. It is lying in the Round, below the stair.'],
  ['meruReached', 'Ahn-Meru', 'The lower hollow. Nine domes in a ring, three of them fallen in, and a spire broken off short with its top lying out across them. Nothing there makes a sound.'],
];
const PITS = [
  ['meruSettled', 'The Setter', 'A frame on three feet that set ware for the kiln, in rows, none of it touching. It went on setting whatever it could find, and you were some of it. It put its last piece at the end of the row, and stood back.'],
  ['pitsReached', 'The Clay Pits', 'The Makers\u2019 road goes on east from Ahn-Meru, half under sand, to where their clay came from: a hole cut down in rings, with water standing in the bottom.'],
];
const MILL = ['pitsPugged', 'The pug-mill', 'A barrel on the floor of the pit, turning clay and stacking it for nobody. It laid down one last column, long and even, by the way up, and its crank stopped.'];
/** The Low Country, as he came to it (low/plan.js FLAGS): [flag, title, text]. */
const LOW = [
  ['lowBar', 'The bar on the road', 'A beam of fired clay across the road round the pit, with no peg to hold it up. The peg was in the stair, where someone had put it to use. Up, it stays up.'],
  ['lowHouse', 'The roof at the crossing', 'Five roads run in under it. Whoever built it laid the floor as a picture of the country, so that anyone could stand by the hearth and see where they were going.'],
  ['lowPost', 'The sounding posts', 'Tall split posts, one to a road. Struck, each has its own note, and the others that are awake take it up. The note goes along the road quicker than anyone could walk, and so can you.'],
  ['lowRows', 'The Sleeping Rows', 'You were among them, and did what there was to do, and left them in their lines.'],
  ['lowSluice', 'The gate', 'The boards came up, and the peg went over, and the lake went down the hill. There were streets under it, and steps, and houses with their shelves still up.'],
  ['lowTown', 'The Drowned Town', 'You have walked in its streets with the water gone down. What kept the gate has gone back to it, and stands still.'],
  ['lowKiln', 'The Climbing Kiln', 'You went up it from the lowest chamber to the top of the hill. The Stoker, that was hung there to feed the fire, raked the coals level and laid its fork down by them. The kiln has gone cold.'],
  ['lowBlank', 'The Blank', 'Pale ground, level to the edge of sight. You have been out on it, and come back.'],
  ['hodSeen', 'The Hod', 'A hill that walks, in the empty ground north of the kiln road, round and round a plot somebody pegged out. The Makers made it to carry beds of land and lay them. It has one left.'],
  ['plumb', 'The plumb', 'A mason\u2019s bob, hung up on three sticks. It goes where you send it and stays till you call, and it is as glad of your hand as anything is of being used.'],
  ['hodUp', 'On its back', 'It is warm up there, and grass has seeded on it. The bed is held down by three pins. It walks more evenly than you would think.'],
  ['hodLaid', 'What it carried', 'You broke the pins out and it laid its bed where the cords said, and lay down by it. Things are growing on the bed. It has not got up.'],
  ['lowDoor', 'A shut door', 'At the top of the kiln\u2019s hill, above the last chamber, there is a door. It is shut.'],
  ['lowClosed', 'Under the roof', 'You sat down by the hearth, and for a while every place on the benches was taken. Then they went, by all five roads.'],
];
/** Of the lives in his notes, the ones that are not small (world/lives.js LIVES). */
const GREAT = ['striker', 'setter', 'mill'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const ago = (t) => { const m = (Date.now() - t) / 60000; return m < 2 ? 'just now' : m < 60 ? `${Math.round(m)} minutes ago` : m < 60 * 36 ? `${Math.round(m / 60)} hours ago` : `${Math.round(m / 1440)} days ago`; };

export class Journal {
  constructor(game) {
    style(CSS);
    this.g = game; this.person = null; this.map = new MapPage(game);
    try { this._seen = JSON.parse(localStorage.getItem(SEEN) || '{}'); } catch (e) { this._seen = {}; }
    try { this.visited = new Set(JSON.parse(localStorage.getItem(VISITED) || '[]')); } catch (e) { this.visited = new Set(); }
  }

  get lore() { return this.g.village ? this.g.village.lore : null; }
  get people() { return this.g.village ? this.g.village.people : []; }
  /** Everyone the stranger has at least seen, and the stranger themself once named. */
  known() {
    const L = this.lore; if (!L) return [];
    const out = this.people.filter((p) => p.rel.met || L.names[p.id] || p.knows('first-sight') || p.rel.trust < -0.05).map((p) => p.id);
    if (L.names.stranger) out.unshift('stranger');
    return out;
  }
  events() { const s = new Set(); for (const p of this.people) for (const m of p.rec.memories) s.add(m.what); if (this.lore && this.lore.stage === 'named') s.add('met'); return s; }

  visit(id) { if (this.visited.has(id)) return false; this.visited.add(id); try { localStorage.setItem(VISITED, JSON.stringify([...this.visited])); } catch (e) { /* */ } return true; }
  reset() { this._seen = {}; try { localStorage.removeItem(SEEN); } catch (e) { /* */ } }

  // ------------------------------------------------------------------ what is new
  sig(tab) {
    const L = this.lore;
    if (tab === 'names') return L ? this.known().length + Object.keys(L.names).length * 10 + Object.values(L.told).reduce((a, b) => a + b, 0) * 100 + (L.sung || 0) * 1000 : 0;
    if (tab === 'customs') return L ? L.customs.length : 0;
    if (tab === 'histories') return L ? (L.histories || 0) + (L.quiet || 0) * 10 : 0;
    if (tab === 'makers') return (this.g.echoes ? this.g.echoes.found.size : 0) + (this.g.sherds ? this.g.sherds.count * 10 : 0) + (this.g.traces ? this.g.traces.read.size * 100 : 0);
    if (tab === 'words') return L ? knownWords(L, this.events()).length : 0;
    if (tab === 'drafts') return this.g.drafts ? this.g.drafts.seen.size : 0;
    if (tab === 'lives') return this.g.lives ? this.g.lives.seen.size : 0;
    if (tab === 'days') return this.g.village && this.g.village.stories ? this.g.village.stories.count : 0;
    if (tab === 'way') return this.g.journey ? this.g.journey.done.size * 100 + this.g.journey.tried.size : 0;
    if (tab === 'map') return this.map.sig();
    if (tab === 'memories') { const P = this.g.player.progress; return P.memories.length + (P.flags.sawMonument ? 1 : 0) + this.visited.size * 10 + [...DOWN, ...PITS, MILL, ...LOW].filter(([f]) => P.flags[f]).length + KEEPS.filter((K) => P.flags[K.has]).length + this.finds().length; }
    return 0;
  }
  /** The small things he has found off the Low Country's roads (low/forms/finds.js). */
  finds() { const F = this.g.low && this.g.low.forms && this.g.low.forms.finds; return F && F.list ? F.list.filter((f) => F.found.has(f.id)) : []; }
  isNew(tab) { return this.sig(tab) > (this._seen[tab] || 0); }
  anyNew() { return this.tabs().some(([k]) => this.isNew(k)); }
  seen(tab) { this._seen[tab] = this.sig(tab); try { localStorage.setItem(SEEN, JSON.stringify(this._seen)); } catch (e) { /* */ } }

  tabs() {
    const L = this.lore, t = [];
    if (this.g.journey && !this.g.journey.off) t.push(['way', 'The way']);
    if (this.g.abilities) t.push(['can', 'Yourself']);
    if (L) t.push(['names', 'Names']);
    if (L && L.customs.length) t.push(['customs', 'Customs']);
    if (L && (L.histories || L.quiet)) t.push(['histories', 'Histories']);
    if (L && knownWords(L, this.events()).length) t.push(['words', 'Words']);
    if ((this.g.echoes && this.g.echoes.found.size) || (this.g.sherds && this.g.sherds.count) || (this.g.traces && this.g.traces.read.size)) t.push(['makers', 'Makers']);
    if (this.g.village && this.g.village.stories && this.g.village.stories.count) t.push(['days', 'Their days']);
    if (this.g.lives && this.g.lives.seen.size) t.push(['lives', 'Lives']);
    if (this.g.drafts && this.g.drafts.seen.size) t.push(['drafts', 'Unfinished']);
    t.push(['memories', 'Memories']);
    if (this.map.on) t[this.map.here ? 'unshift' : 'push'](['map', 'Map']);   // out there it is the first thing in the book
    return t;
  }

  render(tab) {
    if (tab === 'names') return this._names();
    if (tab === 'customs') return this._customs();
    if (tab === 'words') return this._words();
    if (tab === 'histories') return this._histories();
    if (tab === 'makers') return this._makers();
    if (tab === 'drafts') return this._drafts();
    if (tab === 'lives') return this._lives();
    if (tab === 'days') return this._days();
    if (tab === 'way') return this.g.journey.page(this.g.input.lastDevice);
    if (tab === 'can') { const d = this.g.input.lastDevice; return this.g.abilities.page(d, (t) => this.g.hud.caps(t, d)); }
    if (tab === 'map') return this.map.html();
    return this._memories();
  }
  /** Everything but the map is plain markup; the menu wires [data-nav]. */
  bind(body) { if (body && body.querySelector('.lm')) this.map.bind(body); }

  // ------------------------------------------------------------------ tabs
  _names() {
    const ids = this.known(), L = this.lore;
    if (!ids.length) return `<div class="jn-empty">You have met no one yet.<br><br>Just outside the Bright Door, on the terrace, a kiln is ticking as it cools. And west of the bridge, past the pierced stones, something is listening.</div>`;
    if (!ids.includes(this.person)) this.person = ids.find((id) => id !== 'stranger') || ids[0];
    const list = ids.map((id) => {
      const N = NAMES[id], known = !!L.names[id];
      const name = id === 'stranger' ? 'You' : known ? N.said : cap(N.seen);
      const sub = id === 'stranger' ? N.said : known ? N.deed : 'not yet named';
      return `<button class="jn-person${id === this.person ? ' on' : ''}" data-nav data-person="${id}"><span class="sw${known ? '' : ' unk'}" style="background:${N.colour}"></span><span><b>${esc(name)}</b><i>${esc(sub)}</i></span></button>`;
    }).join('');
    return `<div class="jn"><div class="jn-list">${list}</div><div class="jn-d">${this._person(this.person)}</div></div>`;
  }

  _person(id) {
    const L = this.lore, N = NAMES[id], known = !!L.names[id];
    if (id === 'stranger') {
      const sung = L.deeds.slice(0, L.sung).map((d) => DEEDS.find((x) => x.id === d)).filter(Boolean), waiting = L.deeds.length - L.sung;
      const notes = sung.map((d, i) => (DEEDS.indexOf(d) * 2 + i) % 6);
      let h = `<h2>${esc(N.said)}</h2><p class="means">“${esc(N.means)}”</p><div class="deed uw-label">${esc(L.deedName || N.deed)}</div>
        <div class="glyph">${noteGlyph(notes, N.colour, 150, 40, false)}<small>${sung.length ? `a silence, and then ${sung.length === 1 ? 'one note' : sung.length + ' notes'}` : 'no first note: a silence where one should be'}</small></div>
        <dl class="jn-facts"><dt>Named</dt><dd>${esc(N.fired)}</dd><dt>Spire name</dt><dd>${sung.length ? `${sung.length + 1} notes long. The first is a silence.` : 'One note long, and the note is a silence.'}</dd>${L.deedName ? `<dt>Deed name</dt><dd>${esc(L.deedName)}: what the songs call you.</dd>` : ''}</dl>`;
      if (sung.length) h += `<div class="jn-sec uw-label">What each note remembers</div><ul class="jn-mem">${sung.map((d) => `<li>${esc(d.for[0].toUpperCase() + d.for.slice(1))}</li>`).join('')}</ul>`;
      if (waiting) h += `<p class="jn-more">The spire has heard ${waiting === 1 ? 'something' : 'some things'} Oru has not yet sung into your name. Ask Oru what the spire keeps of you.</p>`;
      else if (L.stage === 'named') h += `<p class="jn-more">Each time the Hollow remembers you for something, Oru will sing one more note onto the end of your name.</p>`;
      return h;
    }
    const p = this.people.find((x) => x.id === id), R = p.rel, rec = p.rec;
    const told = L.told[id] || 0;
    let h = '';
    if (known) {
      h += `<h2 style="color:${N.colour}">${esc(N.said)}</h2><p class="means">“${esc(N.means)}”</p><div class="deed uw-label">${esc(N.deed)}</div>
        <div class="glyph">${noteGlyph(N.note, N.colour, 120, 40)}<small>${N.note.length > 3 ? 'their first note, a chord: four at once' : 'their first note'}</small></div>`;
    } else {
      h += `<h2>${esc(cap(N.seen))}</h2><p class="means">You have not heard anyone say their name.</p>`;
    }
    const facts = [];
    if (R.met || known) facts.push(['Does', rec.occupation.split(':')[0]]);
    facts.push(['Toward you', regard(R)]);
    if (told || L.stage === 'named') facts.push(['Fired', N.fired]);
    if (told >= N.stories.length && N.stories.length) facts.push(['Spire name', `${N.spire} notes long`]);
    if (known && R.met) facts.push(['Kin', Object.entries(rec.relationships).filter(([k]) => k !== 'stranger').map(([k, r]) => `${L.names[k] ? NAMES[k].said : NAMES[k].seen}, ${r.bond}`).join('; ')]);
    h += `<dl class="jn-facts">${facts.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;
    if (told) h += `<div class="jn-sec uw-label">Their name, as they told it</div>` + N.stories.slice(0, told).map((s) => `<p class="jn-q">${esc(s.text)}</p>`).join('');
    else if (L.stage === 'named') h += `<p class="jn-more">${known ? 'Ask them about their name: touch your chest, then turn your palm to them.' : ''}</p>`;
    const seen = new Set(), mem = [];
    for (let i = rec.memories.length - 1; i >= 0 && mem.length < 7; i--) { const m = rec.memories[i]; if (MEMORY_TEXT[m.what] && !seen.has(m.what)) { seen.add(m.what); mem.push(m); } }
    if (mem.length) h += `<div class="jn-sec uw-label">What they remember of you</div><ul class="jn-mem">${mem.map((m) => `<li>${esc(MEMORY_TEXT[m.what])}<small>${ago(m.at)}</small></li>`).join('')}</ul>`;
    return h;
  }

  _customs() {
    const L = this.lore, have = CUSTOMS.filter((c) => L.customs.includes(c.id)), left = CUSTOMS.length - have.length;
    const sp = Object.keys(L.names).length ? `<div class="jn-card"><h4><em>${esc(SPECIES.said)}</em> · ${esc(SPECIES.means)}</h4><p>${esc(SPECIES.about)}</p></div>` : '';
    return `<div class="jn-cards">${sp}${have.map((c) => `<div class="jn-card"><h4>${esc(c.title)}</h4><p>${esc(c.text)}</p></div>`).join('')}${'<div class="jn-card lock"><h4>∿ ∿ ∿</h4><p>Not yet understood.</p></div>'.repeat(Math.min(left, 2))}</div>
      ${left ? `<p class="jn-more">${left} more to learn. Some are told when you ask about a name.</p>` : ''}`;
  }

  _words() {
    const L = this.lore, have = knownWords(L, this.events()), left = WORDS.length - have.length;
    return `<div class="jn-cards">${have.map((w) => `<div class="jn-card"><h4><em>${esc(w.w)}</em></h4><p>${esc(w.means)}</p></div>`).join('')}</div>
      ${left ? `<p class="jn-more">${left} more of their words still sound like resonance to you. Time among them, and Oru's songs, will make them clearer.</p>` : ''}`;
  }

  _histories() {
    const L = this.lore, n = L.histories || 0, left = HISTORIES.filter((h, i) => i >= n && (!h.needs || L[h.needs])).length, hidden = HISTORIES.some((h, i) => i >= n && h.needs && !L[h.needs]);
    let h = '';
    if (n) {
      h += `<div class="jn-sec uw-label">As Oru sang them at the listening stone</div>` + HISTORIES.slice(0, n).map((x, i) => `<div class="jn-hist"><h4><span>${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][i]}</span>${esc(x.title)}</h4><p class="jn-q">${esc(x.text)}</p></div>`).join('');
      h += left ? `<p class="jn-more">Oru has ${left === 1 ? 'one more' : 'more'} to sing. Sit with Oru and wait.</p>`
        : hidden ? `<p class="jn-more">Oru seems to be keeping something back. Perhaps the valley has something to show Oru first.</p>`
        : `<p class="jn-more">That is all Oru will sing to a walker. The rest is the spire's.</p>`;
    }
    const q = L.quiet || 0;
    if (q) {
      h += `<div class="jn-sec uw-label">The quiet, kept in the spire · ${q}</div>` + QUIET.slice(0, q).map((x) => `<div class="jn-quiet"><div>${noteGlyph(x.note, '#ead9b0', 64, 26, false)}</div><div><b>${esc(x.said)}</b><i>“${esc(x.means)}”${x.deed ? ` · ${esc(x.deed)}` : ''}</i><p>${esc(x.text)}</p></div></div>`).join('');
      if (q < QUIET.length) h += `<p class="jn-more">Kneel at the foot of the spire again, and the wind may find another.</p>`;
    }
    return h;
  }

  _days() {
    const S = this.g.village && this.g.village.stories;
    let h = `<p class="jn-more">Each of them is in the middle of something of their own. A little of it happens each day, if someone is there to see it.</p>`;
    if (!S) return h;
    for (const { A, beats } of S.told()) {
      if (!beats.length) continue;
      const who = this.lore && this.lore.names[A.who] ? NAMES[A.who].said : null;
      h += `<div class="jn-sec uw-label">${esc(A.title)}${who ? ` \u00b7 ${esc(who)}` : ''}</div><div class="jn-cards">${beats.map((B) => `<div class="jn-card"><p>${esc(B.note)}</p></div>`).join('')}</div>`;
      if (beats.length < A.beats.length) h += `<p class="jn-empty">It is not finished. Another day.</p>`;
      else if (A.repeat) h += `<p class="jn-empty">It will begin again in a few days. It always does.</p>`;
    }
    return h;
  }

  _lives() {
    const seen = this.g.lives ? this.g.lives.seen : new Set();
    let h = `<h3 class="jn-head">Small lives</h3><p class="jn-more">Small things live here too, in what the Makers left: in the old rows’ broken pieces, in the warmth, and in what the Drafts rub out. In the valley, nothing that lives on one side of the last line crosses to the other.</p>`, great = false;
    // the small ones, and after them the great tools, which nobody would call small
    for (const K of [...LIVES.filter((o) => !GREAT.includes(o.id)), ...LIVES.filter((o) => GREAT.includes(o.id))]) {
      const got = K.notes.filter((n) => seen.has(n));
      if (!got.length) continue;
      if (!great && GREAT.includes(K.id)) { great = true; h += `<h3 class="jn-head">The great tools</h3><p class="jn-more">The Makers’ own, as tall as a house some of them, and still at what they were made for when you came.</p>`; }
      h += `<div class="jn-sec uw-label">${esc(K.name)}${K.sub ? ` \u00b7 ${esc(K.sub)}` : ''}</div><div class="jn-cards">${got.map((n) => `<div class="jn-card"><p>${esc(LIFE_NOTES[n])}</p></div>`).join('')}</div>`;
      if (got.length < K.notes.length) h += `<p class="jn-empty">${K.notes.length - got.length === 1 ? 'There is one more thing to see them do.' : 'There is more to see them do.'}</p>`;
    }
    return h;
  }

  _drafts() {
    const seen = this.g.drafts ? this.g.drafts.seen : new Set();
    let h = `<p class="jn-more">Past the last line, where nothing was ever laid down, the Makers\u2019 sketches still stand up and walk. Figures drafted to see how a person should stand, and never finished. They want to be. The Ouren cannot see them.</p>`;
    for (const K of KINDS) {
      const got = K.notes.filter((n) => seen.has(n));
      if (!got.length) continue;
      h += `<div class="jn-sec uw-label">${esc(K.name)}${K.sub ? ` \u00b7 ${esc(K.sub)}` : ''}</div><div class="jn-cards">${got.map((n) => `<div class="jn-card"><p>${esc(NOTES[n])}</p></div>`).join('')}</div>`;
      if (got.length < K.notes.length) h += `<p class="jn-empty">${K.notes.length - got.length === 1 ? 'There is something else to see them do.' : 'There is more to see them do.'}</p>`;
    }
    return h;
  }

  _makers() {
    const E = this.g.echoes, S = this.g.sherds;
    const echoes = E ? ECHOES.filter((e) => E.found.has(e.id)) : [], sherds = S ? SHERDS.filter((s) => S.found.has(s.id)) : [];
    let h = `<div class="jn-sec uw-label">Echoes · ${echoes.length} of ${ECHOES.length}</div>`;
    h += echoes.length ? `<div class="jn-cards">${echoes.map((e) => `<div class="jn-card"><h4>${esc(e.title)}</h4><p>${esc(e.text)}</p>${e.note ? `<p class="jn-more">${esc(e.note)}</p>` : ''}</div>`).join('')}</div>`
      : `<p class="jn-empty">Some places still hold the people who were there. Come close and you will see them: figures drawn in light, stopped in the middle of something.</p>`;
    if (echoes.length >= 3) h += `<p class="jn-more">The Makers named their children for stone: ${echoes.slice(0, 3).map((e) => esc(e.name.split(' ')[0])).join(', ')}. A people who wrote the land, named for what it is written in.</p>`;
    h += `<div class="jn-sec uw-label">Sherds · ${sherds.length} of ${SHERDS.length}</div>`;
    h += sherds.length ? `<div class="jn-cards">${sherds.map((s) => `<div class="jn-card sherd"><div class="jn-stamp">${esc(s.head)}</div><p><i>${esc(s.text)}</i></p></div>`).join('')}</div>`
      : `<p class="jn-empty">Pieces of glazed clay lie where the rows once stood. They catch the light.</p>`;
    const T = this.g.traces, writing = T ? INSCRIPTIONS.filter((x) => T.read.has(x.id)) : [];
    const L = this.lore;
    const laid = S ? S.laid.size : 0;
    if (sherds.length && L && L.revealed) h += `<p class="jn-more">Oru struck one, and nothing answered. A chamber no one is in yet: the unwoken.${laid ? ` ${laid} of them lie in rows at the Hollow's east edge, facing up-valley.` : S && S.carried ? ' You could lay them somewhere in the Hollow, the way they were set.' : ''}</p>`;
    else if (sherds.length && L && L.stage === 'named') h += `<p class="jn-more">The Hollowfolk might know what these are.</p>`;
    h += `<div class="jn-sec uw-label">Their writing · ${writing.length} of ${INSCRIPTIONS.length}</div>`;
    h += writing.length ? `<div class="jn-cards">${writing.map((x) => `<div class="jn-card"><h4>${esc(x.title)}</h4><p><i>${esc(x.text)}</i></p>${x.sign ? `<p class="jn-more">— ${esc(x.sign)}</p>` : ''}</div>`).join('')}</div>`
      : `<p class="jn-empty">Cut stones stand here and there in the valley, written in level strokes like beds of stone.</p>`;
    return h;
  }

  _memories() {
    const P = this.g.player.progress, items = [];
    for (const m of P.memories) if (RECOVERED[m]) items.push(RECOVERED[m]);
    if (P.flags.sawMonument) items.push({ title: 'The edge of the land', text: P.flags.lowBlankOn ? 'The First Stratum ends there. Past it is the page, and you have stood on the page since, a long way east of there. Somebody had begun on it.'
      : P.flags.meruReached || P.flags.koluFire ? 'The First Stratum ends there, to the north, and past it nothing was ever written. The written land goes on the other way, down the stair.' : 'The First Stratum ends there. Everything beyond is still unwritten.' });
    if (P.flags.hivSeat) items.push({ title: 'The top of the Chimneys', text: 'Six pillars, each a climb above the last. From the top you can see the whole valley the wind has carved.' });
    const St = this.g.stones;
    if (St && St.count) items.push({ title: `Pierced stones raised · ${St.count} of ${St.total}`, text: St.count >= St.total ? 'Every fallen stone in the valley stands again, its hole turned toward the Hollow. In a gust you can hear the way home.' : 'Tall pierced stones lie fallen here and there in the valley. Set upright, with the hole turned toward the Hollow, they whistle in the wind.' });
    if (P.flags.answeredWater) items.push({ title: 'The water, answered', text: 'Six stones in the east pool, each with its own note. The water sings a phrase; you hop it back, stone by stone.' });
    const add = (list) => { for (const [f, title, text] of list) if (P.flags[f]) items.push({ title, text }); };
    add(DOWN);
    { const B = this.people.find((p) => p.id === 'brann'), r = items.find((i) => i.title === 'Row 18'); if (r && B && B.knows('told-row18')) r.text += ' Brann says that is the way the walkers came.'; }
    if (P.flags.brannKiln) items.push({ title: 'Kolu\u2019s stone in Brann\u2019s dome', text: 'One more of Kolu\u2019s song-stones stands in Ahn-Meru, by Brann\u2019s kiln: the same make as the three on the road. Touched, it sings only the first of Kolu\u2019s two notes, the one that goes out.' });
    add(PITS);
    if (P.flags.pitsHand) items.push({ title: 'Your hand in the clay', text: 'At the head of the Makers\u2019 clay pit, in the soft clay at the edge of their settling tank, the prints of small open hands: three fingers and a thumb, four and a thumb, many of them, some under the water. Yours is there now too, larger, among them.' });
    add([MILL]); add(LOW);
    const places = PLACES.filter((p) => this.visited.has(p.id));
    const L = this.lore, u = L && L.names.stranger ? L.understanding : 0;
    let h = '';
    const kept = KEEPS.filter((K) => P.flags[K.has]);
    if (kept.length || P.flags.lowHouse) {
      h += `<div class="jn-sec uw-label">What stays with you \u00b7 ${kept.length} of ${KEEPS.length}</div>`;
      h += kept.length ? `<div class="jn-cards">${kept.map((K) => `<div class="jn-card"><h4>${esc(K.title)}</h4><p>${esc(K.text)}</p><p>${esc(K.how)}</p><p class="jn-more">From ${esc(K.place)}. ${P.flags[K.heard] ? 'Someone at home has heard it.' : 'Someone at home would want to hear of it.'}</p></div>`).join('')}</div>`
        : '<p class="jn-empty">Nothing yet. The roads of the Low Country go to four places, and none of them lets you leave as you came.</p>';
    }
    h += `<div class="jn-sec uw-label">Recovered</div>`;
    h += items.length ? `<div class="jn-cards">${items.map((m) => `<div class="jn-card"><h4>${esc(m.title)}</h4><p>${esc(m.text)}</p></div>`).join('')}</div>` : `<p class="jn-empty">Nothing yet. Memories wait where people once were: look for the light on the dais across the stream.</p>`;
    const finds = this.finds();
    if (finds.length) h += `<div class="jn-sec uw-label">Left off the roads · ${finds.length} of ${this.g.low.forms.finds.list.length}</div><div class="jn-cards">${finds.map((f) => `<div class="jn-card"><h4>${esc(f.name)}</h4><p>${f.text}</p></div>`).join('')}</div>`;
    h += `<div class="jn-sec uw-label">Places · ${places.length} of ${PLACES.length}</div>`;
    const quiet = L ? QUIET.slice(0, L.quiet || 0) : [];
    h += `<ul class="jn-mem">${places.map((p) => { const q = quiet.find((x) => x.place === p.id); return `<li>${esc(p.title)}<small>${esc(placeSub(p, u))}${q && u >= (p.theirs ? p.theirs[1] : 1) ? ` · named for ${esc(q.said)}` : ''}</small></li>`; }).join('')}</ul>`;
    return h;
  }
}
