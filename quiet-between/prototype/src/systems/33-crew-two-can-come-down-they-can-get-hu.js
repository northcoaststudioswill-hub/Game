// ---------------------------------------------------------------- crew: two can come down, they can get hurt, and each has something personal
const hasCrew = n => SAVE.companion === n || SAVE.companion2 === n;
const crewOn = () => [SAVE.companion, SAVE.companion2].filter(n => n && COMPANIONS[n] && !(n === 'MIRIAM' && SAVE.landing));
// personal contracts: once a crew member trusts you all the way, they bring you one job of their own
const ARCS = {
  NOOR: { key: 'noor', title: 'Noor: the lamp-oil still', site: 'dome', opp: 'poachers', item: 'A Lowmarket lamp-oil still, family mark on the boiler',
    open: [L('NOOR', 'That\'s hers. That mark on the boiler. That\'s my cousin\'s.'), L('NOOR', 'Poachers sold it on twice. It came down here in somebody\'s hold and never went back up.')],
    q: 'Noor is holding her cousin\'s still. She hasn\'t looked at you.', a: ['Tell her the truth: you sealed the door, and you would do it again.', 'Give her the still. Say nothing.'],
    end: [[L('NOOR', '...Thank you for not lying to me. I\'ll hate you more carefully from now on.'), 'It is the kindest thing anyone has said to me since the Drop.'], [L('NOOR', 'Fine.'), 'She takes it and doesn\'t look at me. Silence is a thing I\'m good at. It\'s never been a thing I\'m proud of.']] },
  RUSLAN: { key: 'ruslan', title: 'Ruslan: his sister\'s marker', site: 'landers', opp: 'rival', item: 'A debt marker, his sister\'s name on it, bought from Lowmarket\'s dead',
    open: [L('RUSLAN', 'They bought up the debts. After Lowmarket. The dead owed rent, so somebody bought the rent.'), L('RUSLAN', 'That\'s her name. They were going to collect from me.')],
    q: 'Ruslan is holding the marker with his sister\'s name on it.', a: ['Burn it. Nobody owes anybody for Lowmarket.', 'Give it to him. It\'s his to decide.'],
    end: [[L('RUSLAN', '...Yes. Burn it.'), 'It goes up quick, the way paper does. He watches it all the way. Then he does something I\'ve never seen him do. He breathes out.'], [L('RUSLAN', 'Mine.'), 'He folds it into his suit, over his heart. I don\'t know if that\'s grief or a plan. With Ruslan it\'s usually both.']] },
  MIRIAM: { key: 'miriam', title: 'Miriam: the port register', site: 'relay', opp: 'machines', item: 'The Landing port register, WY 1 to 31',
    open: [L('MIRIAM', 'The port register. Every ship that came down. Every name that came with it.'), L('MIRIAM', 'Thirty years in the archive and I never saw one page of this. Do you know what the Concession would pay for it? Do you know what they\'d do with it?')],
    q: 'Miriam has the register open on her knees. The Concession pays well for Landing paper.', a: ['It\'s yours. Read it.', 'Sell it to the Concession. 600 hours buys a lot of filters.'],
    end: [[L('MIRIAM', 'Every ship. Every name.'), L('MIRIAM', 'Tender... there are two clerks\' hands in the founding entries. Two copies of something. I need to get into the Landing.')], [L('MIRIAM', 'I understand. I don\'t forgive it, but I understand.'), 'She hands it over like a body. Six hundred hours. I check the slip twice. They don\'t feel like hours.']] },
  SEALER: { key: 'sealer', title: 'Sealer: the doctor\'s claim', site: 'rig', opp: 'poachers', item: 'An old salvage claim in Desmond Sealer\'s name, paper, sealed',
    open: [L('SEALER~', 'That\'s my claim. My first claim. Before the debt. Before the doctor. I sold it to pay for the second opinion.'), L('SEALER~', 'It\'s worth something to the Concession. Or to me, framed, over my bunk. Captain Sealer is torn.')],
    q: 'Sealer\'s first salvage claim, in your hands.', a: ['Sign it over to the Concession: 1500 hours off his debt.', 'Bring it home for his wall.'],
    end: [[L('SEALER~', 'Fifteen hundred hours. Off the debt. Gone.'), L('SEALER~', 'I don\'t know what to do with my hands.')], [L('SEALER~', 'Over the bunk. Where I can see it.'), L('SEALER~', 'The debt can wait. The debt always waits. It\'s the most patient thing I own.')]] },
};
function arcScene(C) { // picked up the personal thing: their line, a choice, and the change it makes in them
  const A = ARCS[C.arc]; RNS.arcDone = true; G.input = false; flushStale(0);
  say(...A.open, { fn: () => choose(A.q, A.a.map((t, i) => ({ text: t, fn: () => { SAVE.arc = SAVE.arc || {}; SAVE.arc[C.arc] = i; saveGame();
    if (C.arc === 'MIRIAM' && i === 1) { HBS.hours += 600; SAVE.loyal.miriam = 1; standAdd('council', 1); } if (C.arc === 'MIRIAM' && i === 0) standAdd('shift', 1); if (C.arc === 'MIRIAM' && i === 0) SAVE.logs = [...new Set([...(SAVE.logs || []), 0, 2])];
    if (C.arc === 'SEALER' && i === 0) SAVE.debt = Math.max(0, (SAVE.debt ?? 4000) - 1500); if (C.arc === 'SEALER' && i === 1) HBS.hours += 300;
    saveGame(); say(...A.end[i]); objective('Back to the pad'); HBS.extract = HBS.extract || RNS.core.taken; } }))) });
}
// a crew member taking a blow meant for whoever was nearest
function allyHurt(a, dmg) {
  if (a.down) return; a.hp = (a.hp ?? (a.name === 'RUSLAN' ? 100 + 30 * (crewLvl('RUSLAN') - 1) : 100)) - dmg; a.h.reg.flash = 1; a.h.faceHurt = G.t + .6; SFX.hit(.4); spark(a.x, 1.2, a.z, 0xffc070, 6);
  if (a.hp <= 0) { a.down = true; a.hp = 0; rdStart(a.h, 0, 1.2, 0, 1.2); SAVE.injured = SAVE.injured || {}; SAVE.injured[a.name] = 1; saveGame(); RNS.hurt = [...(RNS.hurt || []), a.name];
    say(L(a.name, { NOOR: 'I\'m down. I\'m down, I\'m fine, I\'m not fine.', RUSLAN: 'Hm. Ow.', MIRIAM: 'Oh. Oh, that\'s my hip.' }[a.name] || 'I\'m down.'), 'They\'ll lift with the skiff. They\'ll sit the next one out in a bunk, being furious.'); }
}
function enemyTarget(e) { // the nearest of her and the crew who came down
  let best = { x: player.x, z: player.z, ally: null }, bd = Math.hypot(player.x - e.x, player.z - e.z) - 1;
  if (HB) for (const a of allies) { if (a.down || !a.h.root.visible) continue; const d = Math.hypot(a.x - e.x, a.z - e.z); if (d < bd && d < 6) { bd = d; best = { x: a.x, z: a.z, ally: a }; } }
  return best;
}
