/**
 * The hand-winder: the one thing in the district that can change how the hundred days end.
 *
 * Brann remembers drawings of an old hand-winder that once let the whole plaza wind the Heartwell
 * together. He needs four things, each held by someone who has to trust the courier enough to part
 * with it. Once he has them he builds it in two days, and at the next gathering (a tenth-day winding,
 * or the vigil on the last night) the courier can set everyone to the crank. Every citizen who trusts
 * her lends a hand, and each one adds wind: the reserve gains days, the lamps come back, and the ending
 * changes. It can be turned once.
 *
 * Stages: 0 unknown · 1 gathering · 2 building · 3 ready · 4 turned
 */

export const PARTS = [
  {
    id: 'steel', item: 'a coil of spring steel', arch: 'merchant', trust: 3,
    ask: 'Brann needs a coil of spring steel. For the old hand-winder.',
    give: 'My last coil. I was keeping it back for someone who needed it more than I need the money. Seems that’s everyone. Take it.',
    no: 'Spring steel is worth more than wind right now. Come back when I know you better.',
  },
  {
    id: 'gaskets', item: 'a bundle of winder gaskets', arch: 'worker', trust: 3,
    ask: 'Brann says you have gaskets that fit the old winding gear.',
    give: 'The big ones? Nobody’s asked for those in forty years. Here. Tell Brann he still owes me a spanner.',
    no: 'Those gaskets are the last of their kind. I don’t hand them to strangers.',
  },
  {
    id: 'drawings', item: 'the winder drawings', arch: 'scholar', trust: 4,
    ask: 'Brann needs the drawings for the hand-winder. He says the archive has them.',
    give: 'The archive lost them years ago. I copied them first, of course. Every line. Mind the folds.',
    no: 'Drawings? I couldn’t say. Not to someone I hardly know.',
  },
  {
    id: 'key', item: 'an old brass key', arch: 'outcast', trust: 4,
    ask: 'Brann needs a winding key. The old kind, made for the hand-winder.',
    give: 'This? It never fit my door. It was never a door key, was it. They took my house for it and never found it. Here. Use it well.',
    no: 'I don’t know what you mean. Go away.',
  },
];

const BRANN = {
  start: 'Nothing to be done? There was, once. My master had drawings of a hand-winder: a crank on the Heartwell that the whole plaza turned together. I need four things to build it again: spring steel, the big gaskets, the drawings, and a winding key. People will only give them to someone they trust.',
  more: 'Bring me what you find. Spring steel from the stalls, gaskets from the workshop, the drawings from whoever reads too much, and the key… ask around the corners.',
  got: 'That’s one more. Keep going.',
  done: 'That’s all of it. Give me two days and two nights. Don’t let anyone touch the north side of the Heartwell.',
  held: 'Oh, it’s built. It’s under the sheet. It spins like a dream. …It just isn’t turning anything. Leave it with me, courier.',
  building: 'Still building. Two days, I said. Go and be useful.',
  ready: 'It’s done. North side of the Heartwell. It needs everyone, though: wait for the plaza to gather, at a winding or at the end. When everyone’s there, you turn it, and they’ll join in.',
  after: 'I heard it turn. Forty years I waited to hear that. Thank you, courier.',
};

export class Quest {
  constructor(game) {
    this.game = game;
    this.stage = 0;
    this.have = [];     // parts in the satchel
    this.given = [];    // parts handed to Brann
    this.readyDay = 0;
    this.bonus = 0;     // days added to the reserve
    this.helpers = 0;
  }

  brann() { return this.game.citizens.find((c) => c.dna.id === 'brann'); }
  holder(part) { return this.game.citizens.find((c) => c.arch === part.arch && c.dna.id !== 'brann'); }

  /** Dialogue options this quest adds for citizen c. ui: { say, refresh, toast } */
  options(c, ui) {
    const out = [];
    const G = this.game;
    if (c === this.brann()) {
      if (this.stage === 0 && G.day >= 8 && c.trust >= 2 && !G.campaign.open('brann') && !G.campaign.open('clutch')) out.push(['Is there nothing anyone can do?', () => { this.stage = 1; ui.say(c, BRANN.start); ui.refresh(); ui.toast('Brann needs four parts for the hand-winder. Check your satchel.'); }]);
      for (const id of this.have) {
        const p = PARTS.find((q) => q.id === id);
        out.push([`Give Brann ${p.item}`, () => {
          this.have = this.have.filter((x) => x !== id); this.given.push(id);
          if (this.given.length === PARTS.length) { this.stage = 2; this.readyDay = G.day + 2; ui.say(c, BRANN.done); }
          else ui.say(c, BRANN.got);
          G.bond(c, 1.5, 'parts');
          ui.refresh();
        }]);
      }
      if (this.stage === 1 && !this.have.length) out.push(['What do you still need?', () => { ui.say(c, BRANN.more + ` (${PARTS.length - this.given.length} to go.)`); ui.refresh(); }]);
      if (this.stage === 2) out.push(['How is the winder coming?', () => { ui.say(c, G.day >= this.readyDay ? BRANN.held : BRANN.building); ui.refresh(); }]);
      if (this.stage === 3) out.push(['The winder?', () => { ui.say(c, BRANN.ready); ui.refresh(); }]);
      if (this.stage === 4 && !this._thanked) out.push(['We turned it.', () => { this._thanked = true; ui.say(c, BRANN.after); ui.refresh(); }]);
    }
    if (this.stage === 1) {
      for (const p of PARTS) {
        if (this.have.includes(p.id) || this.given.includes(p.id) || this.holder(p) !== c) continue;
        out.push([`Brann sent me for ${p.item.replace(/^an? |^the /, '')}`, () => {
          if (c.trust >= p.trust) { this.have.push(p.id); ui.say(c, p.give); ui.toast(`You have ${p.item}. Take it to Brann.`); }
          else { ui.say(c, p.no); (this.refused ||= {})[p.id] = 1; ui.toast(`${c.name.split(' ')[0]} doesn’t know you well enough yet. Carry something for them, or keep them company, and ask again.`); }
          ui.refresh();
        }]);
      }
    }
    return out;
  }

  /** People holding a part who don't trust the courier enough yet: they have something for her to do (courier.js). */
  wary() { return this.stage !== 1 ? [] : PARTS.filter((p) => !this.have.includes(p.id) && !this.given.includes(p.id)).map((p) => [p, this.holder(p)]).filter(([p, c]) => c && !c.stopped && c.trust < p.trust).map(([, c]) => c); }
  /** Who has a part, for the journal: a trade at first, a name once they have been asked. */
  whoHas(p) { const c = this.holder(p); return this.refused?.[p.id] && c.trust < p.trust ? `${c.name} has it, but doesn’t trust you enough yet: ${c.trust} of ${p.trust}` : this.refused?.[p.id] ? `${c.name} might part with it now` : { steel: 'a merchant', gaskets: 'a worker other than Brann', drawings: 'a scholar', key: 'someone who keeps to the corners' }[p.id]; }

  /** Satchel lines for parts being carried. */
  satchel() { return this.have.map((id) => `<li><b>${PARTS.find((p) => p.id === id).item}</b> for Brann<small>the hand-winder</small></li>`).join(''); }

  /** How many citizens are standing at the Heartwell for a gathering. */
  gathered() { return this.game.citizens.filter((c) => c.act?.kind === 'ritual' && c.state === 'social').length; }

  /** Built or not, it turns nothing until the clutch is back in the shaft (campaign, day 56). */
  newDay(day) { if (this.stage === 2 && day >= this.readyDay && (day >= 56 || this.game.campaign.S.done.clutch)) { this.stage = 3; return true; } return false; }

  /** Turn the crank: every citizen who trusts the courier joins in. */
  turn() {
    const G = this.game;
    const S = G.campaign.S, enough = ['told', 'brann'].includes(S.truth) ? 5 : 6; // whoever was asked and said yes, and close friends without asking (closer still if nobody was told why)
    const friends = G.citizens.filter((c) => (c.trust >= enough || S.pledged.includes(G.campaign.key(c))) && c.act?.kind === 'ritual');
    this.helpers = friends.length;
    this.bonus = Math.round(2 + Math.min(18, friends.length) * 0.75); // eight handles only have room for so many
    this.stage = 4;
    return { friends, bonus: this.bonus };
  }
  /** Keeping the crank on the beat adds up to two days. Only ever on top of turn(): a bad run costs nothing. */
  steady(score) {
    const extra = score >= 0.85 ? 2 : score >= 0.5 ? 1 : 0;
    this.bonus += extra;
    return extra;
  }

  save() { return { stage: this.stage, have: this.have, given: this.given, readyDay: this.readyDay, bonus: this.bonus, helpers: this.helpers, refused: this.refused, thanked: !!this._thanked }; }
  load(s) {
    if (!s) return;
    Object.assign(this, { stage: s.stage || 0, have: s.have || [], given: s.given || [], readyDay: s.readyDay || 0, bonus: s.bonus || 0, helpers: s.helpers || 0 });
    this._thanked = !!s.thanked; this.refused = s.refused || {};
  }
}
