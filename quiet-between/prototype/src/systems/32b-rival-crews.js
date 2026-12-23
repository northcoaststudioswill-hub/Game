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
// more of the same people, for a coast she's worked a while: other ways each of them says it, taken in turn after the first ones
const RIVALS_MORE = {
  gannet: { grudge: [['My lot drew you on the galley wall. They throw forks at it.', 'They\'re getting good.'], ['You owe me a skiff door, Commander.', 'I\'ve brought the whole crew, to help you remember it.']],
    truce: [['I told them you let me walk. They asked if you were ill.', 'Take your half. I\'m not saying thank you in front of them.']], half: ['Tea down! All of you, out here!'],
    news: ['Somebody\'s painted MIND THE COMMANDER on the side of the Gannet\'s skiff. Fletcher wants a name.', 'The Gannet\'s asking round for a welder and an apology. In that order.'] },
  fair: { grudge: [['I\'ve got you in the accounts, Commander. Under losses.', 'Today I\'d like to move you.'], ['Do you know what you cost me a minute? I do. I worked it out.', 'Let\'s see if we can bring it down.']],
    truce: [['You let me walk off a site on my own feet. There\'s no column for that.', 'So I\'ve left it blank. Have the bunker.']], half: ['Everybody up! This is overtime!'],
    news: ['Wainwright of the Fair Weather has put her accounts on the open band, to embarrass Lindqvist. She\'s on page nine. She\'s still going.'] },
  kind: { grudge: [['We wrote you a letter, Commander. It\'s very rude.', 'We thought we\'d deliver it by hand.'], ['I do hate to keep bringing this up.', 'Would you all hit her, please?']],
    truce: [['We kept you some tea. It\'s gone cold. It\'s the thought, and so on.', 'After you, Commander. Do take the bunker.']], half: ['Everyone! If you\'d be so good!'],
    news: ['Tolliver of the Kind Regards has apologised to a wreck for boarding it. He says you never know.'] } };
// the originals first; then round all of them in turn
const rivalSay = (k, what, n) => { const all = [RIVALS[k][what], ...((RIVALS_MORE[k] || {})[what] || [])]; return all[Math.max(0, n) % all.length]; };
function rivalMem(k) { SAVE.rivals = SAVE.rivals || {}; return SAVE.rivals[k] = SAVE.rivals[k] || { met: 0, beat: 0, spared: 0, robbed: 0, grudge: 0 }; }
// called when a contract's opposition is a rival crew: which tug, what they remember, and what that changes
function rivalSetup(C) {
  const keys = Object.keys(RIVALS), k = keys[(C.n || 0) % keys.length], R = RIVALS[k], m = rivalMem(k);
  C.rival = k; C.truce = m.grudge <= -1; C.rivalExtra = m.grudge >= 3 ? 2 : m.grudge >= 1 ? 1 : 0;
  const plan = m.met === 0 ? R.first : C.truce ? rivalSay(k, 'truce', m.met - 1) : m.grudge > 0 ? rivalSay(k, 'grudge', m.met - 1) : R.first;
  BOSSES.rival = { name: R.cap, who: R.cap + '!', title: R.title, plan, half: rivalSay(k, 'half', m.met) };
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
        say(L(R.cap, '...Why?'), L('TENDER', 'Because I\'ve seen enough people not get up.'), `The ${R.ship}'s skiff lifts without its salvage. It lifts with its captain.`); } },
      { text: 'Finish it.', fn: () => { say('I don\'t let people walk away from me with a debt. Not today.'); } }]); }
  if (B && !B.alive && !B.fled && !RNS.rivalBeat) { RNS.rivalBeat = true; m.beat++; m.grudge += 1; saveGame(); }
}
// between drops: news of them on the band
if (TG && SAVE.lastRival && SAVE.rivalNews !== (SAVE.lastDrop && SAVE.lastDrop.id)) { SAVE.rivalNews = SAVE.lastDrop && SAVE.lastDrop.id; saveGame();
  after(() => say(L('TUG BAND~', rivalSay(SAVE.lastRival, 'news', rivalMem(SAVE.lastRival).met - 1))), 16000); }
