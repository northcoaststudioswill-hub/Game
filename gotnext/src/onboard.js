// GOT NEXT — 0.37: the first week. After Walk-On and Coach's lesson plan, a short run of goals walks a new player through
// everything the game grew (trash talk, block timing, THE BOOK, errands, try-on and FRESH, smarts you earn, the new drills,
// celebrations, Trey's self-bets, the home court, personality levels, sponsors). Three at a time: the next three open when
// these are done, or the next day. Each pays, and SHOW ME walks you there (or opens it). The goal line on the Block shows the
// next one. And a one-time tip the first moment each thing matters (jitTip).
'use strict';
const L_ = k => (S.life && S.life[k]) || 0, VB = () => (S.vbook && S.vbook.all) || {};
const WEEK = [
  [{ id: 'win', n: 'Win a game at THE CAGES', s: 'walk up to a court gate', done: () => L_('wins') >= 1, at: [0, -10.3], vc: 80, rep: 15 },
   { id: 'talk', n: 'Talk after a big play', s: 'TALK right after a make, a block or a steal: {d-pad ↓|T|the TALK button}', done: () => (VB().talk || 0) >= 1, at: [0, -10.3], vc: 60, rep: 10 },
   { id: 'green', n: 'Hit a green', s: 'let go at the top of the jump', done: () => L_('greens') >= 1, at: [0, -10.3], vc: 60, rep: 10 }],
  [{ id: 'book', n: 'Open THE BOOK', s: 'by THE LAB: your stats and tendencies', done: () => !!S.bookSeen, at: [-13.6, -2.4], open: () => uiStatBook(), vc: 50, rep: 8 },
   { id: 'errand', n: 'Run an errand', s: 'Sal or Aaron: GOT ANY WORK?', done: () => L_('errands') >= 1, at: [10.2, -2.6], vc: 60, rep: 10 },
   { id: 'tryon', n: 'Try something on at THE PLUG', s: 'TRY ON, see your FRESH rating', done: () => !!S.triedOn, at: [13.6, -5.6], vc: 50, rep: 8 }],
  [{ id: 'blockdrill', n: 'Bronze in Block Party', s: 'Coach Overtime: time your jump', done: () => ((S.drills.blockparty || {}).medal || 0) >= 1, at: [-3.4, 4.0], open: () => uiDrills('hub'), vc: 90, rep: 15 },
   { id: 'smart', n: 'Grow a street smart by doing it', s: 'every smart has a bar: fill it in games', done: () => !!S.bxEarned, open: () => uiPlayer('badges'), vc: 80, rep: 15 },
   { id: 'celeb', n: 'Set a celebration for a moment', s: 'MY PLAYER → MOVES: after a dunk, a three, a stop, the winner', done: () => !!(S.moves.cel && Object.values(S.moves.cel).some(Boolean)), open: () => uiPlayer('moves'), vc: 40, rep: 8 }],
  [{ id: 'selfbet', n: 'Bet on yourself at Trey\'s', s: 'pick what you will do next game', done: () => (S.selfBetN || 0) >= 1, at: [-12.9, 2.1], vc: 60, rep: 10 },
   { id: 'homerun', n: 'Host a run at your crib', s: 'GO HOME → HOST A RUN', done: () => !!(S.vbook && S.vbook.by && S.vbook.by.home), at: [-13.4, 5.8], vc: 120, rep: 20 },
   { id: 'perslv', n: 'Get a personality to level 2', s: 'wear it in games (Tape Deck)', done: () => typeof PER !== 'undefined' && Object.keys(S.persXP || {}).some(id => persLvl(id) >= 2), at: [13.6, 5.8], vc: 80, rep: 15 }],
  [{ id: 'fresh', n: 'Get FRESH', s: 'a fit worth 10 or more (THE PLUG)', done: () => freshOf(S.worn).t >= 1, at: [13.6, -5.6], vc: 100, rep: 20 },
   { id: 'avenue', n: 'Walk THE AVENUE', s: 'the store, the barber, the roof', done: () => !!S.aveSeen, vc: 60, rep: 10 },
   { id: 'sponsor', n: 'Sign a sponsor', s: 'brands call as your Respect grows', done: () => !!S.spon, open: () => uiPlayer('spon'), vc: 150, rep: 25 }],
];
const WEEK_ALL = 500;
function weekState() { const W_ = S.week || (S.week = { b: 0, day: dayKey(), got: {} }); return W_; }
// pay what got done, open the next three when these are done (or a day has passed)
function weekCheck(quiet) {
  if (!S || !S.created) return 0; const K = weekState(); let paid = 0;
  for (let b = 0; b <= Math.min(K.b, WEEK.length - 1); b++) for (const g of WEEK[b]) if (!K.got[g.id] && g.done()) { K.got[g.id] = 1; S.vc += g.vc; gainRep(g.rep); paid++; if (!quiet) toast('FIRST WEEK · ' + g.n, `+${g.vc} HC · +${g.rep} Respect`, 'ach'); }
  if (K.b < WEEK.length) { const cur = WEEK[K.b], all = cur.every(g => K.got[g.id]), t = dayKey(); if (all || K.day !== t) { if (K.b < WEEK.length - 1 || all) { K.b++; K.day = t; if (K.b < WEEK.length && !quiet) toast('FIRST WEEK', 'Three new goals on Coach\'s board.', 'tip'); } } }
  if (!K.all && WEEK.every(r => r.every(g => K.got[g.id]))) { K.all = 1; S.vc += WEEK_ALL; if (!quiet) toast('FIRST WEEK DONE', `+${WEEK_ALL} HC. You know the Block now.`, 'ach'); }
  if (paid || K.all) save(); return paid;
}
function weekOpen() { const K = weekState(); const out = []; for (let b = 0; b <= Math.min(K.b, WEEK.length - 1); b++) for (const g of WEEK[b]) if (!K.got[g.id]) out.push(g); return out; }
function weekShow(g) { if (g.open) { uiClose(); g.open(); return; } if (g.at && W && W.kind === 'hub') { uiClose(); W.auto = { x: g.at[0], z: g.at[1], n: g.n.toUpperCase() }; sfx('ui'); return; } if (g.id === 'avenue' || g.at) { uiClose(); enterWorld('hub', 0, -8.4, 0); setTimeout(() => { if (W && g.at) W.auto = { x: g.at[0], z: g.at[1], n: g.n.toUpperCase() }; else if (W) { const s = W.spots.find(x => /THE AVENUE/.test(x.label)); if (s) W.auto = { x: s.x, z: s.z, n: 'THE AVENUE' }; } }, 300); } }
function weekTab() {
  weekCheck(true); const K = weekState(); let h = `<p class="mu">Three at a time. Do them for HC and Respect (and ${WEEK_ALL} more for all fifteen); the next three open when these are done, or tomorrow. SHOW ME takes you there.</p><div class="grid">`;
  WEEK.forEach((row, b) => row.forEach(g => { const got = !!K.got[g.id], open = b <= K.b;
    h += `<div class="card ${got ? 'sel' : open ? '' : 'lock'}"><h3 style="color:${got ? 'var(--go)' : 'var(--bone)'}">${got ? '✓ ' : ''}${esc(g.n)}</h3><p class="mu">${open ? esc(howKeys(g.s)) : 'Opens later this week'}</p><p class="mu" style="font-size:11px">+${g.vc} HC · +${g.rep} Respect</p>${!got && open && (g.at || g.open || g.id === 'avenue') ? `<div style="margin-top:6px">${Btn('SHOW ME', () => weekShow(g), 'sm')}</div>` : ''}</div>`; }));
  return h + `</div>`;
}
// the goal line on the Block: the next open one that has a place
function weekGoal() { if (!S.created || !S.tut) return null; const g = weekOpen().find(x => x.at); return g ? { t: 'FIRST WEEK: ' + g.n, s: howKeys(g.s), x: g.at[0], z: g.at[1] } : null; }

// ---- just in time: the first moment each thing matters
const JIT = {
  talk: ['TRASH TALK', () => `Big play! ${typeof IS_TOUCH !== 'undefined' && IS_TOUCH ? 'Tap TALK' : I_PAD() ? 'Press d-pad ↓' : 'Press T'} in the next few seconds to say something. It fires you up, or wakes up your man.`],
  block: ['BLOCK TIMING', () => 'Be at the top of your jump as the ball leaves his hand. Early or late, the block rarely comes. Coach\'s BLOCK PARTY drill practises it.'],
  errand: ['ERRANDS', () => 'Sal and Aaron have work for HC: GOT ANY WORK? in their menu. Three jobs a day each.'],
  plug: ['TRY IT ON', () => 'TRY ON puts a piece on you right here. Everything you wear adds to FRESH, which pays Respect. Walk out without buying and it comes off.'],
  trey: ['BET ON YOURSELF', () => 'Trey takes bets on your next game: pick up to three things you will do. All of them have to hit.'],
  book: ['THE BOOK', () => 'Your stats, shot chart, tendencies and a scouting report. Defenders read it too: drive one way all the time and they sit on that hand.'],
  crib: ['HOST A RUN', () => 'Play Street games on your own court. Lights and a scoreboard (CRIB UPGRADES) make home games pay more.'],
  smarts: ['SMARTS GROW BY DOING', () => 'Every street smart fills from its own thing in games (ankles, blocks, open threes...). MY PLAYER → STREET SMARTS shows the bars.'],
};
function jitTip(k) { const J = JIT[k]; if (J) firstTip('jit_' + k, J[0], J[1]()); }
// on the Block: walk near a place for the first time
function jitNear(me) { if (!W || W.kind !== 'hub' || MT || !S.tut) return; const near = (x, z, r) => Math.hypot(me.x - x, me.z - z) < r;
  if (near(10.2, -2.6, 3) || near(7.6, -9.4, 3)) jitTip('errand'); if (near(-13.6, -2.4, 2.6)) jitTip('book'); if (near(-12.9, 2.1, 2.6)) jitTip('trey'); }
// HOW IT WORKS: the newer systems (Coach's board)
HOWTO.push(
  { t: 'Trash talk and celebrations', b: 'Right after a big play (a make, a dunk, a block, a steal, ankles) press {d-pad ↓|T|TALK}. It FIRES YOU UP (a small boost to everything for a while) or WAKES UP your man (he defends harder). Dunks, blocks and ankles back it up; talking while behind is a gamble. Set a celebration for each moment in MY PLAYER → MOVES.', drill: 'talkdrill' },
  { t: 'Blocks and steals', b: 'A block counts at the top of your jump as the ball leaves his hand: early or late and it rarely comes. A good one gets pinned to the glass, tipped to a teammate, or a CHASE-DOWN from behind. Jump the passing lane the moment the pass leaves his hands for a PERFECT READ.', drill: 'blockparty' },
  { t: 'Street smarts by doing', b: 'Every smart has a bar that fills from its own thing in games (Ankle Breaker: ankles; No Fly Zone: blocks; Leave Him Open: open threes...). Fill it and the next tier is yours, if the attribute backs it up. Smarts points still buy one straight away.' },
  { t: 'THE BOOK', b: 'By THE LAB. Career and averages by mode, highs, a game log, your shot chart, tendencies on both ends and a scouting report. Defenders read it: drive one way most of the time and the good ones sit on that hand.' },
  { t: 'Drip and FRESH', b: 'Every piece boosts something, more the rarer it is (up to +8 on any rating). FRESH adds up everything you wear and pays Respect and starting Bravado; a whole fit from one game pays HC. TRY ON at THE PLUG before you buy.' },
  { t: 'Sneakers', b: 'Phone, KICKS. One drop a day: enter the raffle for 40 HC and the result comes by text after your next game. Resale has three pairs a day at a markup, and you can sell yours back (never worn pays more). Every game wears your pair down: under 35 they are beat up and give half the boost, so clean them.' },
  { t: 'Pick and roll', b: 'Call a screen and watch how they guard it. DROP (the big sits back): pull up in the space, and a screener who can shoot pops open. HEDGE or TRAP (the big jumps out on you): hit the roller behind it, or attack the gap between them to SPLIT it. SWITCH: hunt the mismatch, drive a big or throw it to your screener on the smaller man. If your man jumps over to the screen side early, go the other way: REJECTED IT.' },
  { t: 'Reading the post', b: 'Back him down, then read him. Leaning all his weight on you? Drop step or spin off him. Sitting off you? Turn and shoot. Shorter than you? Hook it over him; into a taller man, the hook gets bothered. A good inside scorer draws a double team when the help man can leave a non-shooter: kick it out to whoever he left. Flick the stick sideways from further out to FACE UP: against a slower man, put it on the floor right away.' },
  { t: 'Fakes and footwork', b: 'Tap shoot for a pump fake. Whether he bites is a read: a man flying at you bites, a disciplined one stays down, nobody jumps at a fake from a man who cannot shoot it from there, and the second one in a row he has seen. From triple threat, a quick tap of the stick is a JAB: a man who fears your first step gives ground. He bit? Go right by him (UP FAKE, GONE). Picked up your dribble? You can still pivot a step around your spot, and if he left his feet, push toward the rim to STEP THROUGH.' },
  { t: 'Rebounding', b: 'Good rebounders read the miss off the shooter\'s hand: short comes back out, long goes over to the far side, and long shots make long rebounds. Jump so you are high when it gets there. A stronger man right on you can rip a board off your hands, and up in traffic on the offensive glass you can tap it to yourself to keep it alive. Hold LT / Q on a shot to box out.' },
  { t: 'How they guard you', b: 'Good defenders read you. Can shoot it? They get UP ON YOU. Can\'t, or you\'re quicker than them? They GIVE YOU ROOM and dare you to shoot. Pick up your dribble and it is DEAD: they swarm you and deny every pass. They also force you: on the wing to the sideline, in the middle to your weak hand. Rookie courts hardly do any of it; Kings Court does all of it.' },
  { t: 'Passes', b: 'The pass picks itself from the look: over the top to a fronted post man, a bounce under a man with his hands up, a skip side to side over the help, overhead for long ones. A man over his reach cannot pick it. Good passers throw NO LOOKs past a man sitting on the lane. A lob to a cutter has to be on time; better passers (and a cutter who called for it) get it there.' },
  { t: 'Finishing at the rim', b: 'Your finisher reads the man for you, more often the better his Layup and IQ. A shot-blocker in the air: UP AND UNDER (fake first and he bites). A chaser on your hip: he gets it up early. A big waiting at the rim: over the top from out, hang and wait him out up close. Help from the side: he switches hands. From the angle the layup goes off the glass. Drive at a waiting big from mid range and it becomes a RUNNER.' },
  { t: 'Contact at the ball', b: 'All of it is automatic. With the ball: a man in your face and your off arm comes up (ARM BAR) to hold him off; just caught it and he swipes, you RIP it through low. On D: get in front and a hand goes on his hip, riding him to the sideline (leave it on with {LT|Q|BODY UP} too long and it is a foul); beat him to the spot and he bounces off you (CHEST UP). Side by side on a drive, the stronger man moves the other off the line. Box-outs are a fight for the spot, and cutters get an arm on the way through. Down low before the entry, your man plays behind you (seal him on your back) or fights round to the front. Both sides on a loose ball is a SCRUM: someone comes up with it, or the arrow decides. Strength decides most of it, and THE BOOK keeps score: win enough of it and they get chippy with you.' },
  { t: 'Errands, bets and the crib', b: 'Sal and Aaron have three jobs a day each for HC. Trey takes bets on your own next game (BET ON YOURSELF). At your crib, buy lights and a scoreboard and HOST A RUN on your own court. Personalities level up as you wear them.' },
);

// ---- playtest notes (0.41): what to try, what is known, how to tell us. On the title screen and in OPTIONS.
const PLAYTEST = {
  try: ['The first ten minutes: build a player, follow Walk-On, Coach, your first game, then FIRST WEEK on Coach\'s board.', 'In games: TALK after a big play, time your blocks, run into people (bumps), feel the contact at the ball (arm bars, hand checks, chest-ups, box-out battles), watch how misses come off the rim, and how the camera follows a drive.', 'Dunks: the rim bends and he hangs; the landing. Dribble moves (crossover, spin, stepback): do they feel snappy?', 'THE BOOK by THE LAB after a few games. An errand for Sal or Aaron. TRY ON at THE PLUG and watch FRESH.', 'Bet on yourself at Trey\'s, then play. At your crib: HOST A RUN. Coach\'s new drills: Block Party, Jump the Lane, Post Work, Score & Talk.', 'A controller on a computer, and a phone: menus, the TALK button, readability.'],
  known: ['Sound levels were set without being heard: tell us anything too loud, too quiet or missing.', 'The rim light (the cool edge on everyone) may wash out light colours, and the Block may look too purple.', 'Beating your man off the dribble with turbo is hard against the better courts.', 'Online games with a friend: the new things (trash talk, bets on yourself) have not been tried online yet.', 'The gold medal in Jump the Lane may be easy, and the sky hook beats a normal hook by only a little.', 'The Uptown Line is still chained.'],
};
function uiPlaytest() {
  openPanel(() => `<div class="ph"><h2>PLAYTEST NOTES · ${VERSION}</h2>${Btn('✕', uiClose, 'alt sm')}</div><div class="pb"><p class="mu">Thanks for playing. Here is what is new and worth a look, and what we already know about. Tell us what felt off, what you loved, and where you got stuck.</p>`
    + `<div class="cat">WHAT TO TRY</div><div class="card">${PLAYTEST.try.map(t => `<p>• ${esc(t)}</p>`).join('')}</div>`
    + `<div class="cat">KNOWN ISSUES</div><div class="card">${PLAYTEST.known.map(t => `<p>• ${esc(t)}</p>`).join('')}</div>`
    + `<div class="card"><h3>WHEN YOU TELL US</h3><p>Say what you were doing, on what (phone, computer, controller), and the version above. A screenshot helps.</p></div></div>`);
}
