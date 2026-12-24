// ---------------------------------------------------------------- the other side talks: what the people she fights shout
// Each faction has its own pools: down (one of theirs just went), low (she's nearly finished), last (there's only them left)
// and mid (a long scrap with nobody saying anything). At most three to a fight, well apart, and only when nobody else is
// talking; the captains and bosses have their own scripted lines and don't use these. Machines say nothing. Text only: these
// people have no recorded voices. On the Ox, once Quill has gone down, nobody jokes on either side.
const FIGHT_TALK = {
  ox: { who: 'HIJACKER!', is: /^(bruiser|gunner|heavy)$/,
    down: ['She put him through the door. Through it!', 'Mags on! Get your mags on and keep them on!', 'Don\'t go at her one at a time!', 'He\'s down! Who\'s got his side?'],
    low: ['She\'s bleeding. Statues don\'t bleed.', 'She\'s slowing! Stay on her!', 'Nearly! One more good one!'],
    last: ['All right. All right. It\'s only a person.', 'I\'ve got two at home. I just want you to know that.', 'I\'m not putting it down. You wouldn\'t put yours down.'],
    mid: ['We dug that ore! It\'s ours to take!', 'You broke our line in three-oh-nine! My brother was on it!', 'Nobody up there looks at us till we\'re standing on their ship!'] },
  oxAfter: { who: 'HIJACKER!', is: /^$/,
    down: ['The kid. Nobody said there\'d be a kid.', 'Just stay down. Stay down and she\'ll walk past you.'], low: ['He shouldn\'t have been in front. Why was he in front?'],
    last: ['It wasn\'t me. It wasn\'t me that did it.'], mid: ['She\'s stopped talking. I liked it better when she talked.'] },
  crew: { who: 'CREW!', is: /^(rival|rivalGun|rivalPlate|boss)$/,
    down: ['Get up! We don\'t get paid for lying down!', 'That\'s one less share to split. ...I didn\'t mean that.', 'Did she just hit him with the ground?', 'That was my bunkmate!', 'Leave him! Get what she\'s carrying!'],
    low: ['She\'s on a bad filter, listen to her! Wait her out!', 'Never mind her! Go for the pack!', 'She\'s going! Commander\'s going!', 'One more and we all go home!'],
    last: ['Fine. Take it. ...No. I\'m two hundred hours short. Come on, then.', 'I can\'t go back up with nothing. You know I can\'t.', 'Does it help if I say sorry?', 'They said this was the easy coast.'],
    mid: ['Nothing personal! It\'s the air bill!', 'I\'ve done four years of this! What have you done?', 'We were here first! Sort of first!', 'Mind the crates! Hit her, and mind the crates!'] },
  gannet: { who: 'CREW!', down: ['Fletcher\'s going to dock us for this!', 'Get up, he\'s watching!'], low: ['The Gannet\'s got her! Somebody tell Fletcher!'], last: ['Fletcher\'ll blame the pilot. He always blames the pilot.'], mid: ['Get round behind her! Fletcher said behind!'] },
  fair: { who: 'CREW!', down: ['Put him down as injured. That\'s time and a half.', 'That wasn\'t in the estimate!'], low: ['She\'s nearly a bonus!'], last: ['I want it written down that I stayed.'], mid: ['Quarter of an hour on this one! She\'s costing us!'] },
  kind: { who: 'CREW!', down: ['Oh, for—sorry. Is he breathing? Good. Carry on.', 'That was uncalled for!'], low: ['Do sit down, Commander. You look awful.'], last: ['I think that\'s everyone. After you.'], mid: ['So sorry about this! Hold still!'] },
  wdz: { who: 'WARDEN!', is: /^wd[A-Z]/,
    down: ['He\'s off the arm! Somebody get a line on him!', 'He\'s all right, he\'s only spinning! Keep breathing, you\'re only spinning!'],
    low: ['Her air\'s going! Just wait her out!', 'Gently! There\'s nobody to catch her out here!'],
    last: ['I was told there\'d be nobody out here.', 'I put those chains on myself. I didn\'t like doing it.'],
    mid: ['That\'s a signal laser! Who gets shot at with a signal laser?', 'Which way\'s up? Has anybody got an up?', 'We\'re not trained for this! We do doors!'] },
  warden: { who: 'WARDEN!', is: /^(warden|wardenGun|captain)$/,
    down: ['Dispatch, one of ours is down. No, one convict. Yes. On her own.', 'Close the line up! Closer!', 'Leave him. The line first.', 'That\'s assault on a Concession officer! That\'s—close up!'],
    low: ['Convict, your suit\'s failing. Kneel, and I\'ll log it as cooperation.', 'She\'s folding. Walk her back.', 'Careful with her. She\'s worth more working.'],
    last: ['You\'re still under arrest. I want that noted.', 'Dispatch? ...Dispatch?', 'They don\'t pay me enough to be the last one.'],
    mid: ['Every round I fire comes out of my pay. Stand still.', 'Consider this a written warning.', 'Nobody breaks a line for a convict.'] },
  out: { who: 'OUTWORKER!', is: /^(outworker|outworkerGun|foreman|sp[A-Z]\w+)$/,
    down: ['He\'s breathing. Hold the line.', 'Somebody\'s down! Close it up, close it up!', 'He\'s got a shift in the morning, Commander! Who\'s doing his shift?'],
    low: ['She\'s nearly done. No need to be cruel about it.', 'Hold her there! Just hold her!', 'Look at that. They run out as well.'],
    last: ['We hold the line. Even if it\'s just me. Especially.', 'Go on, then. Put it to a vote.', 'You\'ll have to do it. I\'m not lying down for you.'],
    mid: ['We hold the line!', 'Who dug the iron in that bar? Ask it!', 'Not one vote between the lot of us, and you\'re the one who\'s scared?'] },
  zero: { who: 'OUTWORKER!',
    down: ['Grab him, he\'s drifting! Somebody get hold of him!', 'He\'s going! Throw him a line!', 'Kick off! Kick off, don\'t hang there!', 'Leave the cutter! No—don\'t leave the cutter!'],
    low: ['She\'s lost her wall! Now! Take her now!', 'She\'s only drifting! Get in there!', 'Look at her spin. Go on, before she stops.'],
    last: ['I was born up here, Cordon. You only work here.', 'Everybody else is floating. I did notice that. Thank you.', 'You\'d leave me a cutter if I asked nicely, would you? ...No.'],
    mid: [[L('OUTWORKER!', 'You\'re upside down, Cordon!'), L('TENDER', 'One of us is.')], 'Come up off that wall and fight where we live!', 'Don\'t scratch the cutter! We\'re keeping that!', 'Clip on! Clip on, or you\'ll go right off the end!'] },
  league: { who: 'LEAGUER!', is: /^league/,
    down: ['She threw him! Did you see that? She threw him!', 'Where\'s the net? Who\'s got the net?', 'Stay off the floor! It hits harder going spinward!'],
    low: ['She\'s smaller than the statue. Keep going!', 'Nearly! Don\'t hurt her more than you have to!'],
    last: ['I\'d never even been to the Floor before today.', 'People are watching. Can we not do this in front of people?'],
    mid: ['We breathe what you lot throw away!', 'Your poster\'s on our air plant! Somebody hung it upside down!'] },
  poach: { who: 'POACHER!', is: /^(poacher|poacherGun|chief)$/,
    down: ['Leave him, he knew the risks! ...Get his filter.', 'That\'s my best cutting hand!', 'He\'s down! Turn his lamp off, they\'ll see it!'],
    low: ['She\'s going. Mind the suit. Suits sell.', 'Cut the pack off her while she\'s busy falling over.'],
    last: ['You never saw me, I never saw you. That\'s how this works.', 'I only came for the copper.'],
    mid: ['In and out, we said! Quiet night, we said!', 'That\'s a good helmet! Don\'t hit the helmet!'] },
};
const FTK = { t: -99, enc: null, n: 0, up: new Set(), low: false, start: 0 };
function fightFaction(e) { if (OX && G.quillDown && FIGHT_TALK.ox.is.test(e.type)) return 'oxAfter'; if (G.zeroG && FIGHT_TALK.out.is.test(e.type)) return 'zero';
  for (const k in FIGHT_TALK) if (FIGHT_TALK[k].is && FIGHT_TALK[k].is.test(e.type)) return k; return null; }
// one of them says something, if there's a gap for it. ev: down | low | last | mid
function fightTalk(ev, chance = 1) { if (G.phase !== 'play' || G.hush || G.cut || G.choosing || G.panelOpen || captionsBusy() || player.state === 'down' || FTK.n >= 3 || G.t - FTK.t < 9 || Math.random() > chance) return false;
  const e = enemies.filter(x => x.alive && !x.fled && !(x.wake > 0) && !(x.T && x.T.poise) && !['float', 'stagger', 'down'].includes(x.state) && fightFaction(x)).sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))[0]; if (!e) return false;
  let k = fightFaction(e), F = FIGHT_TALK[k], pool = F[ev]; if (k === 'crew') { const r = (typeof RNS !== 'undefined' && RNS.c && RNS.c.rival) || (HL ? 'gannet' : ''); if (FIGHT_TALK[r]) { pool = pool.concat(FIGHT_TALK[r][ev]); k += r; } }
  if (k === 'oxAfter' && talkHeard('ft-' + k + ev) >= pool.length) return false; /* said once is enough */
  FTK.t = G.t; FTK.n++; const v = talkPick('ft-' + k + ev, pool); say(...(Array.isArray(v) ? v : [L(F.who, v)]).map(l => ({ ...l, soft: 1 }))); return true; }
setTimeout(() => TICKS.push(() => { if (G.phase !== 'play' || CO) return; const live = enemies.filter(e => e.alive && !e.fled);
  if (G.enc !== FTK.enc) { FTK.enc = G.enc; FTK.n = 0; FTK.start = G.t; FTK.up.clear(); FTK.low = player.hp < 30; }
  for (const e of [...FTK.up]) if (!e.alive || e.fled) { FTK.up.delete(e); if (!live.length || e.fled) continue; const one = live.length === 1 && FTK.many >= 3; fightTalk(one ? 'last' : 'down', one ? .6 : .4); }
  for (const e of live) FTK.up.add(e); FTK.many = Math.max(FTK.many || 0, live.length); if (!live.length) { FTK.many = 0; return; }
  if (player.hp < 30) { if (!FTK.low) { FTK.low = true; fightTalk('low', .8); } } else if (player.hp > 45) FTK.low = false;
  if (G.enc && !G.enc.done && G.t - FTK.t > 22 && G.t - FTK.start > 14 && G.t - TALK.last > 8) { if (!fightTalk('mid', .5)) FTK.t = Math.max(FTK.t, G.t - 16); }
}), 0);
window.QB_TALK.fight = fightTalk; window.QB_TALK.FT = FIGHT_TALK;
