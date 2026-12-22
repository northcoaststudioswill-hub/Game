// The town chronicle: the connective tissue. Every system announces what happens on the event bus; the chronicle
// listens to all of it and makes the rest of the world notice:
//   • standing  – the town's opinion of you rises with the things that matter to it
//   • skills    – the cosy half of the game (hosting, making, caring for animals) earns XP like the adventuring half
//   • memories  – residents remember (and gossip about) your parties, pets, requests and big moments, which feeds
//                 their chat and the Gazette
//   • the record – a running log the Today tab shows as "Around town" and the Gazette prints as "Around Brightwater"
import { NPC_BY_ID } from '../data/npcs.js';
import { BUILD, RESEARCH } from '../data/progression.js';
import { SPECIES } from '../data/species.js';
import { LEVELS as FRIEND_LEVELS } from './friends.js';
import { firstName } from '../core/names.js';

const first = firstName;
// cozy-card activities → [skill, xp, standing]
const ACT = {
  cuddle: ['keeper', 2, 0], agility: ['keeper', 3, 0.2], petshow: ['keeper', 6, 1], animals: ['keeper', 2, 0], ducks: ['keeper', 1, 0],
  gift: ['host', 2, 0.3], hangout: ['host', 4, 0.5], concert: ['host', 2, 0.5], market: ['host', 3, 1], busk: ['host', 2, 0.3], job: ['steward', 2, 0.5], picnic: ['host', 1, 0],
  honey: ['maker', 2, 0], pottery: ['maker', 3, 0], craft: ['maker', 3, 0], paint: ['maker', 3, 0], castle: ['maker', 2, 0],
  donate: ['steward', 2, 1], museum: ['explorer', 2, 1], kite: ['explorer', 1, 0], balloon: ['explorer', 2, 0], wish: ['explorer', 1, 0],
};

export class Chronicle {
  constructor(game) {
    this.game = game; this.t = 0;
    const on = (e, f) => game.bus.on(e, (x) => { try { f(x || {}); } catch (err) { console.warn('chronicle', e, err); } });
    const S = (n, why) => game.standing && game.standing.add(n, why);
    const XP = (p, k, n) => game.skills && p && game.skills.gain(p, k, n);
    const actor = () => game.actor || game.players.find(Boolean);
    const gossip = (text, chance = 0.4, except) => game.npcs && game.npcs.rememberAll(text, (m) => m.id !== except && Math.random() < chance);
    const who = (p) => (p && p.name) || (game.players.filter(Boolean).map((q) => q.name).join(' & ') || 'The newcomers');

    on('travellerHelped', ({ p, name, from }) => { XP(p, 'host', 2); this.note('🧳', `${who(p)} helped ${name}, a traveller from ${from}.`, true); });
    on('askDone', ({ p, npc }) => { S(3, `helped ${first(npc)}`); this.note('🧺', `${who(p)} helped ${first(npc)} out.`); gossip(`${who(p)} went out of their way to help ${first(npc)}`, 0.25, npc); });
    on('contractDone', ({ p, c }) => { this.note('📦', `${who(p)} finished a contract${c && c.title ? `: ${c.title}` : ''}.`, true); XP(p, 'steward', 1); });
    on('partyDone', ({ stars, loc }) => {
      S(1 + stars * 2, stars >= 2 ? 'a party people will talk about' : null);
      for (const p of game.players) if (p && p.loc === loc) XP(p, 'host', 6 + stars * 3);
      this.note('🎉', `${['A quiet', 'A nice', 'A lovely', 'A legendary'][stars] || 'A'} party at ${game.houses ? game.houses.name(loc) : 'home'}${stars ? ` (${'★'.repeat(stars)})` : ''}.`);
      if (stars >= 2) gossip(`${who()} threw a party everyone's still talking about`, 0.35);
    });
    on('friendLevel', ({ id, slot, level }) => {
      const p = game.players[slot], L = FRIEND_LEVELS[level]; if (!L) return;
      S(level >= 3 ? 2 : 1); XP(p, 'host', 2 + level);
      if (level >= 3) this.note(L[2], `${who(p)} and ${first(id)} are ${L[1].toLowerCase()}s now.`);
    });
    on('petAdopted', ({ p, kind, name }) => { S(2, 'a new pet in town'); XP(p || actor(), 'keeper', 8); this.note('🐾', `${who(p)} adopted ${name || `a ${kind}`}.`); gossip(`${who(p)} has a new ${kind === 'cat' ? 'cat' : 'dog'} called ${name || 'something sweet'}`, 0.4); });
    on('agilityRun', ({ stars }) => { const p = actor(); XP(p, 'keeper', 2 + (stars || 0)); if (stars >= 3) this.note('🏅', `${who(p)}'s pet ran a perfect agility round.`, true); });
    on('calfTreated', (p) => { S(3, 'looking after the Glasshorn calf'); XP(p.rec ? p : actor(), 'keeper', 6); this.note('🦌', 'The injured Glasshorn calf is back on its feet.'); gossip('the newcomers nursed an injured Glasshorn calf', 0.5); });
    on('befriend', ({ p, c }) => { S(1); XP(p, 'keeper', 5); if (c) this.note('🌿', `${who(p)} befriended a wild ${SPECIES[c.sid] ? SPECIES[c.sid].name : 'creature'}.`, true); });
    on('residentAdded', (c) => { S(3, 'the sanctuary grows'); XP(actor(), 'keeper', 5); this.note('🏞️', `A ${c && SPECIES[c.sid] ? SPECIES[c.sid].name : 'creature'} moved into the sanctuary.`); });
    on('discovered', ({ d, p }) => { S(2); this.note('🔭', `${who(p)} found ${d && d.name ? d.name : 'something remarkable'}.`); });
    on('built', (id) => { S(4, `${BUILD[id] ? BUILD[id].name : 'a new building'} at Brightwater`); this.note('🏗️', `${BUILD[id] ? BUILD[id].name : 'Something new'} finished at Brightwater.`); });
    on('researchDone', (id) => { S(1); this.note('🔬', `Research complete: ${RESEARCH[id] ? RESEARCH[id].name : id}.`, true); });
    on('fabricated', ({ p, bp }) => { XP(p, 'maker', 4); this.note('⚙️', `${who(p)} fabricated a ${bp || 'gadget'}.`, true); });
    on('raceRun', ({ name, place, winner }) => this.note('🏁', place === 1 ? `${winner.name} won the ${name}.` : `${winner.name} won the ${name}. We came ${['', '1st', '2nd', '3rd', '4th', '5th'][place]}.`, true));
    on('matchPlayed', ({ winner }) => { if (winner && winner.name) this.note('🎾', `${winner.name} won a match at the park courts.`, true); });
    on('vehicleBought', ({ p, v }) => { S(1); this.note('🚗', `${who(p)} bought the ${v && v.spec ? v.spec.name : 'car'}.`); gossip(`${who(p)} has new wheels`, 0.25); });
    on('dinerOwned', ({ p }) => { S(5, 'Tidewater Kitchen has new owners'); this.note('🍲', `${who(p)} took over Tidewater Kitchen.`); gossip('the newcomers own Tidewater Kitchen now – I must book a table', 0.5); });
    on('dinerShift', ({ served, stars }) => { S(stars || 0); XP(actor(), 'host', 2 + Math.round((served || 0) / 2)); if (stars >= 2) this.note('🍽️', `A ${'★'.repeat(stars)} shift at Tidewater Kitchen – ${served} served.`, true); });
    on('furnished', () => { XP(actor(), 'maker', 2); });
    on('fireworks', () => { const D = this.data; if (D.fwDay === game.state.day) return; D.fwDay = game.state.day; this.note('🎆', 'Fireworks over Brightwater.', true); gossip('someone set off fireworks over Brightwater – gorgeous', 0.3); });
    on('dropIn', ({ p, id, tea }) => { S(1); XP(p, 'host', tea ? 5 : 3); this.note('🔔', `${first(id)} popped round to see ${who(p)}${tea ? ' for a cup of tea' : ''}.`, true); });
    on('cooked', ({ p, first: isFirst, name }) => { XP(p, 'host', 2); if (isFirst) this.note('🍳', `${who(p)} cooked ${name} for the first time.`, true); });
    on('projectBuilt', ({ name }) => { S(6, `${name} – a gift to the town`); this.note('🏛️', `The town project is finished: ${name}.`); gossip(`${name} is finished – the newcomers paid for most of it`, 0.6); });
    on('chapter', ({ name }) => { S(5, 'a step deeper into the mystery'); this.note('📖', `${name}.`); });
    on('questDone', ({ p, npc, title }) => { S(4, `helped ${first(npc)}`); XP(p || actor(), 'explorer', 3); this.note('📜', `${who(p)} finished “${title}” for ${first(npc)}.`); });
    on('activity', ({ id, p }) => { const a = ACT[id]; if (!a) return; XP(p || actor(), a[0], a[1]); if (a[2]) S(a[2]); });
  }
  get data() { const st = this.game.state; return st.chronicle || (st.chronicle = { list: [] }); }
  /** Add a line to the town's record. small: only for the Today list, not the newspaper. */
  note(icon, text, small) {
    const L = this.data.list; L.unshift({ day: this.game.state.day, icon, text, small: !!small }); const day = this.game.state.day; for (let i = L.length - 1; i >= 0; i--) if (L[i].small && day - L[i].day > 3) L.splice(i, 1); if (L.length > 240) L.length = 240;
  }
  recent(n = 5) { const day = this.game.state.day; return this.data.list.filter((e) => e.day >= day - 1).slice(0, n); }
  /** For the Gazette: the notable things that happened yesterday. */
  yesterday(day) { return this.data.list.filter((e) => e.day === day - 1 && !e.small).slice(0, 4); }
  update(dt) { this.t -= dt; if (this.t > 0) return; this.t = 1; if (this.game.standing) this.game.standing.check(); }
  /** For the Gazette's scrapbook: something notable from about a week, a month or a season ago. */
  lookback(day) { for (const ago of [28, 7, 56, 14]) { const e = this.data.list.find((x) => x.day === day - ago && !x.small); if (e) return { ago, e }; } return null; }
  rows() {
    const R = this.recent(5); if (!R.length) return [];
    return R.map((e, i) => ({ head: i === 0 ? 'Around town' : undefined, label: `${e.icon} ${e.text}`, sub: e.day === this.game.state.day ? 'Today' : 'Yesterday' }));
  }
}
