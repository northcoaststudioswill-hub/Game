// ---------------------------------------------------------------- rival crews: the other tugs remember you
// Lore Bible: "Rival convict crews: other concession tugs, paid by the haul; contest wrecks, rob rivals." Three of them
// work this coast. Each keeps a grudge: beating their captain, robbing their banked salvage, or letting them go all
// count, and the next time they're on a site with you they say so. A grudge brings more of them and worse manners; a
// truce means they split the site with you and pass on a warning. Between drops the band carries news of them.
const RIVALS = {
  gannet: { ship: 'Gannet', cap: 'FLETCHER', title: 'Captain Fletcher of the Gannet',
    first: ['That\'s Gannet salvage, convict. We were here first.', 'We\'re always here first.'],
    grudge: ['You again. You cost me a captain\'s share and a tooth.', 'I kept the tooth. I\'m going to give it back to you.'],
    truce: ['Commander. East half\'s ours, west half\'s yours. Nobody has to bleed for it.', 'And a word: wardens were on the shelf this morning. Watch your back.'],
    half: 'Gannet! All of you, off the skiff!', news: 'The Gannet came in light from the Gull Shelf. Fletcher\'s telling the band it was the weather. It wasn\'t the weather.' },
  fair: { ship: 'Fair Weather', cap: 'WAINWRIGHT', title: 'Captain Wainwright of the Fair Weather',
    first: ['Lindqvist pays me a bonus for every convict tug that comes home light, Commander.', 'Nothing personal. You\'re a line in somebody\'s budget. So am I.'],
    grudge: ['My crew drew lots for who gets to hit you first. I rigged it.', 'Then I rigged it again.'],
    truce: ['I\'m not here for you today. Concession\'s paying double for wardens\' sightings, and you\'re not one.', 'Take the bunker. I\'ll take the rest. Don\'t make me regret this.'],
    half: 'Fair Weather! Earn your bonus!', news: 'The Fair Weather is running two men short since the last storm. Wainwright\'s hiring, she says. Nobody\'s applying.' },
  kind: { ship: 'Kind Regards', cap: 'TOLLIVER', title: 'Captain Tolliver of the Kind Regards',
    first: ['Good afternoon. We\'ll be taking that, with kind regards.', 'It\'s the name of the tug. It\'s also how we rob people.'],
    grudge: ['You took our cache, Commander. We took it personally.', 'Kind regards. Unkindly meant.'],
    truce: ['Commander, a pleasure. Shall we not do this today?', 'The bunker\'s yours. We\'ll pick the edges. Wardens are inbound later, by the way. Kindly.'],
    half: 'Regards! All hands, please!', news: 'The Kind Regards is selling a dead satellite to the depot, polite as anything. Tolliver sends his regards. To you. By name.' },
};
function rivalMem(k) { SAVE.rivals = SAVE.rivals || {}; return SAVE.rivals[k] = SAVE.rivals[k] || { met: 0, beat: 0, spared: 0, robbed: 0, grudge: 0 }; }
// called when a contract's opposition is a rival crew: which tug, what they remember, and what that changes
function rivalSetup(C) {
  const keys = Object.keys(RIVALS), k = keys[(C.n || 0) % keys.length], R = RIVALS[k], m = rivalMem(k);
  C.rival = k; C.truce = m.grudge <= -1; C.rivalExtra = m.grudge >= 3 ? 2 : m.grudge >= 1 ? 1 : 0;
  const plan = m.met === 0 ? R.first : C.truce ? R.truce : m.grudge > 0 ? R.grudge : R.first;
  BOSSES.rival = { name: R.cap, who: R.cap + '!', title: R.title, plan, half: R.half };
  m.met++; SAVE.lastRival = k; saveGame();
  // their banked salvage, sitting by where their skiff came down: take it and they'll know who did
  RNS.rivalCache = item('rv-cache', `The ${R.ship}'s banked salvage`, 90 + C.tier * 20, 13, -37, 'cable');
  after(() => say(L(R.cap + '~', m.met === 1 ? `This is the ${R.ship}. We see your skiff, convict.` : C.truce ? `${R.ship} here. We remember you. In a good way, for once.` : `${R.ship} here. We remember you.`),
    m.met > 1 ? (m.robbed ? `The ${R.ship}. I robbed them last time. They\'ll have counted.` : m.spared ? `The ${R.ship}. I let their captain walk last time. We\'ll see what that bought.` : m.beat ? `The ${R.ship}. I put their captain on the grit last time.` : `The ${R.ship} again.`) : `The ${R.ship}. Another convict tug, paid by the haul, same as us.`), 7000);
}
function rivalTick(dt) {
  const C = RNS.c; if (!C || C.opp !== 'rival' || !C.rival) return; const R = RIVALS[C.rival], m = rivalMem(C.rival), B = RNS.boss;
  if (RNS.rivalCache && RNS.rivalCache.taken && !RNS.rivalRobbed) { RNS.rivalRobbed = true; m.robbed++; m.grudge += 2; saveGame();
    say(`The ${R.ship}'s cache. Their week's work, in one bundle, and now it's mine.`, 'That\'s what the Drop is. I don\'t have to like that I\'m good at it.'); }
  // their captain, down on one knee: let them limp home, or finish it
  if (B && B.alive && !RNS.rivalAsked && B.hp < B.T.hp * .2) { RNS.rivalAsked = true;
    choose(`${R.title} is down on one knee in the grit.`, [
      { text: 'Let them limp back to their skiff. (They\'ll remember it.)', fn: () => { m.spared++; m.grudge -= 1; saveGame(); B.alive = false; B.fled = true; B.h.root.visible = false; if (B.bar) B.bar.g.visible = false;
        say(L(R.cap, '...Why?'), L('TENDER', 'Because somebody\'s counting, and it isn\'t going to be me.'), `The ${R.ship}'s skiff lifts without its salvage. It lifts with its captain.`); } },
      { text: 'Finish it.', fn: () => { say('I don\'t let people walk away from me with a debt. Not today.'); } }]); }
  if (B && !B.alive && !B.fled && !RNS.rivalBeat) { RNS.rivalBeat = true; m.beat++; m.grudge += 1; saveGame(); }
}
// between drops: news of them on the band
if (TG && SAVE.lastRival && SAVE.rivalNews !== (SAVE.lastDrop && SAVE.lastDrop.id)) { SAVE.rivalNews = SAVE.lastDrop && SAVE.lastDrop.id; saveGame();
  after(() => say(L('TUG BAND~', RIVALS[SAVE.lastRival].news)), 16000); }
