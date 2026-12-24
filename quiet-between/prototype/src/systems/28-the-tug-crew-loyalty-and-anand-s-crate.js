// ---------------------------------------------------------------- the tug: crew loyalty and Anand's crate
// One question per crew member, asked once and remembered. Answers move their loyalty, and loyalty changes the drops:
// Sealer's cut (or his price for selling you out), Noor's spare filter, Ruslan coming down to the Landing with you,
// Miriam's side door into the archive.
const LOYAL_Q = {
  NOOR: { key: 'noor', q: 'Noor: "Why do you learn their names? The dead. Idris says you learn every one."', opts: [
    ['"Because somebody has to."', 1, 'NOOR', 'Somebody. Right.'],
    ['"Habit."', 0, 'NOOR', 'That\'s worse.'],
    ['"Your cousin was one of the sixty-one. I don\'t know her name yet. Tell me."', 2, 'NOOR', '...Hala. Her name was Hala Lampkeeper. She sold lamp oil. She was funny.'] ] },
  SEALER: { key: 'sealer', q: 'Sealer: "Captain Sealer could use a convict who doesn\'t read the manifests too closely."', opts: [
    ['Look the other way.', 1, 'SEALER', 'Captain Sealer is touched. He\'ll take less off your share. A little less.'],
    ['"No."', -1, 'SEALER', 'Noted. Captain Sealer has a long memory and a short list of friends.'] ] },
  RUSLAN: { key: 'ruslan', q: 'Ruslan: "In the lift. Why didn\'t you finish me?"', opts: [
    ['"You lost a sister. I\'m not adding to it."', 2, 'RUSLAN', '...Fine. If you go somewhere stupid, I\'m coming. To make sure you don\'t come back a hero.'],
    ['"You weren\'t worth the effort."', -1, 'RUSLAN', 'Good. Stay out of my way.'] ] },
  MIRIAM: { key: 'miriam', q: 'Miriam: "Will you read the pages with me, Commander, or just sell them?"', opts: [
    ['"Read them."', 1, 'MIRIAM', 'Then I\'ll show you the door the wardens don\'t watch. When it\'s time.'],
    ['"Sell them. I\'m a convict."', -1, 'MIRIAM', 'So was I, at first. It wears off.'] ] },
};
// Noor and the lamp (16g). Her family kept the ships' signals. She can't stand the word any more, and she's done this anyway
const lampDue = () => !!(SAVE.drops || {}).harbor && !SAVE.lamp;
function lampGift(c) { if (!lampDue()) return false; c.talking = G.t + 26; flushStale(0); SAVE.lamp = 1; saveGame(); learn('lamp', true);
  say(L('NOOR', 'Left arm. Hold it out.'), { fn: () => lampSfx('lp-strap', .9, () => SFX.ui()) }, 'She does the straps up like she\'s angry with them.', L('TENDER', 'What is it?'),
    L('NOOR', 'A ship\'s signal. Voyage-made. It\'s how the six of them talked, the whole way across. My family kept them lit.'), L('NOOR', 'I\'ve had the limiter out. It isn\'t a light any more. It\'s just rude.'), L('TENDER', 'You hate me, Noor.'),
    L('NOOR', 'Yes. And a dead convict is paperwork, and I do the paperwork.'), L('NOOR', 'Not in here. Not in anything with air in it. It goes through a person and it doesn\'t stop to think.'), L('TENDER', 'I know that rule. I taught it.'), L('NOOR', 'Then you\'ll be good at it.'),
    { fn: () => hint(`The signal lamp · on Harbor, ${KEY.lamp}: tap for a pulse, hold to draw it in`, 6) }); return true; }
function askLoyalty(name) {
  const L_ = LOYAL_Q[name]; if (!L_ || SAVE.asked[name]) return false;
  choose(L_.q, L_.opts.map(([text, d, who, reply]) => ({ text, fn: () => {
    SAVE.asked[name] = 1; if (name === 'NOOR' && d === 2) SAVE.hala = 1; /* now she knows the name */ SAVE.loyal[L_.key] = (SAVE.loyal[L_.key] || 0) + d; saveGame();
    say(L(who, reply), ...(name === 'NOOR' && d === 2 ? [L('TENDER', SAVE.cups ? '...She had your good shoes on. She said to tell you she\'s sorry.' : '...She said to tell you she\'s sorry about the shoes.'), L('NOOR', 'I knew it. I knew it. I turned this whole tug over for those.'), 'She laughs, and then it stops being laughing. I stay where I am until it\'s finished.'] : [])); hint(`${name[0] + name.slice(1).toLowerCase()} · trust ${'●'.repeat(Math.max(0, loyal(L_.key)))}${'○'.repeat(Math.max(0, 2 - loyal(L_.key)))}`, 4);
  } })));
  return true;
}
if (TG) {
  // talking: first the question (once), then the usual lines
  for (const [name, c] of Object.entries(CREW)) { const u = USES.find(x => x.id === 'talk-' + name), old = u.use; u.use = () => { if (name === 'NOOR' && lampGift(c)) return; if (c.i >= 1 && askLoyalty(name)) { c.talking = G.t + 6; return; } old(); }; }
  // Anand's crate: arrives with the supply run after Station Fourteen (the Exile's order)
  if (exileOpen('crate') && !SAVE.crateRead) {
    const cr = box(1.2, .9, .9, M.crate, -3.6, .45, -12.6, level, 1); blockers.push({ x0: -4.2, x1: -3, z0: -13.05, z1: -12.15 });
    const tag = box(.6, .02, .3, M.stripAmber, -3.6, .92, -12.6, level);
    USES.push({ id: 'crate', x: -3.6, z: -11.6, r: 1.6, label: () => `${KEY.use}: a supply crate with your name on it`, can: () => !SAVE.crateRead, use: () => { tag.visible = false; tgCrate(); } });
  }
  if (SAVE.crateRead) landingBoard();
  // the Return: Yusuf's boat, once they're all officially dead (game/levels/paper.js)
  if (SAVE.reportedKilled) { box(.5, 1, .6, M.dark, 5, .5, -18.9, level); blockers.push({ x0: 4.7, x1: 5.5, z0: -19.2, z1: -18.6 }); box(.06, .4, .4, M.stripAmber, 4.73, 1.1, -18.9, level);
    USES.push({ id: 'go-paper', x: 4.3, z: -18.9, r: 1, label: () => `${KEY.use}: Yusuf's boat · Meridian, as somebody else${SAVE.eight ? '' : ' · the story'}`, can: () => true, use: () => { G.input = false; say(...(SAVE.paper ? [L('NOOR', 'Collar.')] : [L('NOOR', 'Hold still. That\'s real gold, that trim. Sealer cried.'), L('SEALER', 'Captain Sealer had a speck in both eyes.'), L('NOOR', '...You look like one of them.'), L('TENDER', 'That\'s the idea.'), L('NOOR', 'I know. I just didn\'t think it\'d work.')])); SFX.rumble(1.5); after(() => { location.hash = SAVE.paper && !SAVE.files ? 'files' : SAVE.files && !SAVE.hour ? 'hour' : SAVE.hour && !SAVE.assembly ? 'assembly' : SAVE.assembly && !SAVE.price ? 'price' : SAVE.price && !SAVE.keel ? 'keel' : SAVE.keel && !SAVE.keeper ? 'keeper' : SAVE.keeper && !SAVE.reckoning ? 'reckoning' : SAVE.reckoning && !SAVE.eight ? 'eight' : 'paper'; }, SAVE.paper ? 2500 : 9000); } }); }
}
// the Landing is on the board once she knows why it matters: the moment she's read it, not the next time the tug loads (the objective
// sent her to a terminal that wasn't there)
function landingBoard() {
  if (TUGX.atlas) TUGX.atlas(); else
  { box(.5, 1, .6, M.dark, 5, .5, -15.9, level); blockers.push({ x0: 4.7, x1: 5.5, z0: -16.2, z1: -15.6 }); box(.06, .4, .4, M.stripRed, 4.73, 1.1, -15.9, level); }
  USES.push({ id: 'drop-landing', x: 4.3, z: -15.9, r: 1, label: () => exileOpen('landing') ? `${KEY.use}: drop on the Landing (forbidden)` : 'The Landing · Station Fourteen first', can: () => true,
    use: () => { if (!exileOpen('landing')) { say(L('SEALER', 'Not before Fourteen. Captain Sealer has one forbidden site per week in him.')); return; } G.input = false; say(L('SEALER', 'Captain Sealer would like it on record that this is forbidden, insane, and his idea of a bad week.'), L('MIRIAM', 'Nine years. Thank you, Desmond.')); SFX.rumble(1.5); after(() => { location.hash = 'landing'; }, 2200); } });
}
function tgCrate() {
  G.input = false; flushStale(0); queue.length = 0;
  say('A supply crate, my name stencilled on it. Filters, rations, and under the rations, a folder that shouldn\'t exist.',
    'A Structure survey of Section Eight, four years old. Signed: Anand Rao. Rating: critical. Never filed.',
    'Anand. Three years of my life. He knew, and he was talked into silence, and he put it in a crate and sent it to the one person who can\'t do anything about it.',
    ...({ asked: ['I asked him if it was safe. He cleaned his glasses.'], joked: ['A very stable cup of tea, he said. I laughed.'], kind: ['He asked me not to be nice to him. I thought he meant the job.'] }[SAVE.anand] || []), // Records (vaults.js)
    ...({ said: ['That piece of dish had been on a shelf. I said so, and he had an answer, and I let him have it.'], asked: ['All of Structure\'s engineers, he told the inquiry. Not this one.'], quiet: ['I had that piece of dish in my hands. I handed it back.'] }[SAVE.frag] || []), // the inquiry (struck.js)
    ...(SAVE.cups === 'structure' ? ['And the back of a receipt book. Seven circles and a line, and my name, printed. Somebody\'s stamped it RECEIVED.'] : []), // Lowmarket by day (lowmarket.js)
    'Clipped to the back, an older page. WY 291. A Section Eight survey, the rigger\'s countersignature line empty. A note: Rigger Tender declined to sign.',
    'Twenty-two days later his certified safety line failed.',
    'My father didn\'t fall. He said no.',
    'And a certified line has a certificate, with somebody\'s name on it. When the line fails, the family gets the paper. My mother keeps everything. I\'ve never seen it.',
    L('MIRIAM', 'I\'m sorry. ...There\'s one place that keeps the rest of this story. The Landing\'s archive. They forbid it for a reason.'),
    { fn: () => { SAVE.crateRead = 1; learn('certificate', true); saveGame(); landingBoard(); G.input = true; hint('The Landing is on the drop board now', 6); objective('The drop board has a new site'); } });
}

