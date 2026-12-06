// OOPS IN ADVANCE: the season's loose ends, tied (mostly).
//  - BRICK'S MARKET: the Drain Daddies van, side door open. Takes J tokens. Half up front, the rest invoiced: the
//    next Js you find go to Brick until it's paid.
//  - The end of every episode: June cashes in the swear jar (the wedding fund), Brick invoices for the quick jobs,
//    and Channel Six reports all of it. The wedding has still not happened.
//  - EXTRAS: replay any scene you've seen, the cast gallery, the jukebox.
//  - Accessibility and assist: kinder bosses, text speed, colour-safe colours, your own keys.
//  - HOLD THAT NOTE!: flyers all season, and after the finale's credits, the crew gets booked on the game show.
'use strict';
const sv = k => SAVE[k] || 0;

// ---------- J tokens: banked the first time you find each one; Brick takes what he's owed first ----------
function bankJ(key) {
  const ids = SAVE.eps[G.ep].ids || {}; if (ids[key]) return null; // found before: already banked
  if (sv('owed') > 0) { SAVE.owed--; return 'owed'; }
  SAVE.jbank = sv('jbank') + 1; return 'bank';
}

// ---------- BRICK'S MARKET ----------
const MARKET = [
  { id: 'visor', name: 'Visor, lightly used', cost: 4, about: 'One more life. Do not ask where it has been. +1 life',
    brick: "Bro. The visor. Lightly used. By me. On a job.", buy: () => giveStock('lives', 1) },
  { id: 'cans', name: "Gary's spare cans", cost: 4, about: 'Two cans of coffee. Each one takes a hit for you. Next act',
    brick: "Gary's cans. Gary sold them to me. Gary does not know that.", buy: () => giveStock('cool', 1) },
  { id: 'minute', name: "Mort's minute (resold)", cost: 5, about: 'If you die in the next act, you do not. Once. Next act',
    brick: 'Bought it off Mort. He charged me ten bucks. You get it for five Js. That is called margins.', buy: () => giveStock('minute', 1) },
  { id: 'pate', name: 'Pate, wholesale', cost: 3, about: 'Thirty cans of pate. A hundred is a life. +30 pate',
    brick: 'Wholesale pate. Bulk. It fell off a van. My van.', buy: () => giveStock('pate', 30) },
  { id: 'fork', name: 'Tuning fork', cost: 3, about: 'Ring it to silence the Reedkin. THROW rings it. +3 rings',
    brick: 'It hums. Gary tuned it. I supervised the tuning.', buy: () => giveStock('fork', 3) },
  { id: 'ad', name: 'Drain Daddies ad', cost: 8, once: 1, about: 'Exclusive. Watch it any time in Extras.',
    brick: 'Our commercial. Gary is in it. Gary is the whole commercial. I am the voice.', buy: () => { SAVE.ad = 1; } },
];
const BRICK_IDLE = ['Bro. Half up front.', 'Everything in the van is for sale. Except Gary. Gary is on loan.', 'No refunds. No receipts. Vern has all the receipts.',
  'J tokens only. Cash is for the swear jar.', 'I would recommend the visor. I recommend everything. I get a cut.'];
function giveStock(k, n) {
  if (G.p && G.st === 'pause') { // in the middle of an act: hand it over now
    if (k === 'lives') { G.lives += n; sfx.oneup(); }
    else if (k === 'cool') G.p.cool = Math.max(G.p.cool, 2);
    else if (k === 'minute') G.p.min = 1;
    else if (k === 'pate') addPate(n);
    else if (k === 'fork') G.p.fork = (G.p.fork || 0) + n;
    return;
  }
  const s = SAVE.stock || (SAVE.stock = {}); s[k] = (s[k] || 0) + n;
}
function applyStock() { // bought from the main menu: it's waiting at the top of the next act you play
  const s = SAVE.stock; if (!s || !G.p) return;
  if (s.lives) G.lives += s.lives; if (s.pate) addPate(s.pate);
  if (s.cool) G.p.cool = Math.max(G.p.cool, 2); if (s.minute) G.p.min = 1; if (s.fork) G.p.fork = (G.p.fork || 0) + s.fork;
  if (Object.keys(s).length) say('brick', 'Bro. Your order. From the van. Signed for by Gary.');
  SAVE.stock = {}; writeSave();
}
function buyItem(it, f) {
  const now = Math.ceil(it.cost / 2), later = it.cost - now;
  if (it.once && SAVE[it.id] === 1) { f.say = 'You already own that, bro. It is a commercial. Watch it again.'; sfx.wrong(); return; }
  if (sv('jbank') < now) { f.say = `Bro. Half up front is ${now} J. You have ${sv('jbank')}. Go find some Js.`; sfx.wrong(); return; }
  if (sv('owed') + later > 12) { f.say = 'Bro. Your tab is twelve. That is the limit. Pay your invoices.'; sfx.wrong(); return; }
  SAVE.jbank -= now; SAVE.owed = sv('owed') + later; SAVE.bought = sv('bought') + 1; it.buy(); writeSave();
  f.say = it.brick + (later ? ` ${later} J invoiced. Half up front.` : ''); f.flash = 20; sfx.pate(); laugh();
}
function openMarket() { uiPush('market', { say: pick(BRICK_IDLE) }); sfx.ring(); }
function drawMarket(f) { // the van, side door open, shelves, a sign, Brick behind a clipboard, Gary in the back
  const x0 = 252, y0 = 34;
  paper(RR(x0, y0, 214, 196, 10), '#e8e2d6', { sh: 3 });
  paper(RR(x0 + 6, y0 + 6, 202, 22, 6), COL.brick, { sh: 1 }); text("BRICK'S MARKET", x0 + 107, y0 + 21.5, { size: 13, f: FT, al: 'center', c: '#fff', out: 2.5 });
  paper(RR(x0 + 10, y0 + 34, 194, 92, 4), '#3a3440', { sh: 0, line: 1 }); // inside the van
  for (const sy of [y0 + 66, y0 + 98]) paper(RR(x0 + 14, sy, 186, 4, 1), '#8a6a4a', { sh: 0.6 });
  const shelf = [['#58a8e8', 'CAN'], ['#ffd23a', 'PATE'], ['#c8c0b0', 'VISOR'], ['#6a58a8', 'MIN'], ['#ff7ad8', 'FORK']];
  shelf.forEach(([c, l], i) => { paper(RR(x0 + 20 + i * 36, y0 + 46 + (i % 2) * 2, 26, 20 - (i % 2) * 2, 3), c, { sh: 0.8, line: 0.7 }); text(l, x0 + 33 + i * 36, y0 + 59, { size: 5.5, f: FT, al: 'center', c: INK }); });
  cx.save(); cx.translate(x0 + 184, y0 + 124); cx.scale(1.2, 1.2); drawCast('gary', 0, 0, -1, {}); cx.restore();
  bust('brick', x0 + 62, y0 + 128, 1.35);
  paper(RR(x0 + 80, y0 + 97, 26, 29, 2), '#a8784a', { sh: 1 }); paper(RR(x0 + 83, y0 + 101, 20, 23, 1), '#fffaf0', { sh: 0, line: 0.6 }); paper(RR(x0 + 87, y0 + 95, 12, 5, 1.5), '#8a8a92', { sh: 0, line: 0.7 }); // the clipboard
  cx.fillStyle = 'rgba(42,22,36,.55)'; for (let k = 0; k < 4; k++) cx.fillRect(x0 + 86, y0 + 106 + k * 4, k === 3 ? 8 : 14, 1); cx.fillStyle = '#c83838'; cx.fillRect(x0 + 86, y0 + 118, 6, 1.2);
  cx.save(); cx.translate(x0 + 138, y0 + 84); cx.rotate(-0.06 + Math.sin(T * 0.03) * 0.02); // the sign, hung off the shelf on a string
  cx.strokeStyle = INK; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(-20, -14); cx.lineTo(-14, -4); cx.moveTo(20, -14); cx.lineTo(14, -4); cx.stroke();
  paper(RR(-27, -5, 54, 22, 3), '#ffd23a', { sh: 1.5 }); text('HALF UP', 0, 4, { size: 7.5, f: FT, al: 'center', c: INK }); text('FRONT', 0, 13, { size: 7.5, f: FT, al: 'center', c: INK }); cx.restore();
  // the counter: what he's saying, your Js, your tab
  paper(RR(x0 + 6, y0 + 130, 202, 60, 6), '#fffaf0', { sh: 1.5 });
  text('BRICK', x0 + 14, y0 + 142, { size: 8, f: FT, c: COL.brick });
  wrap(f.say || '', 188, 10.5).slice(0, 3).forEach((l, i) => text(l, x0 + 14, y0 + 155 + i * 12, { size: 10.5, c: INK }));
  const jb = sv('jbank'), ow = sv('owed');
  paper(RR(x0, y0 + 200, 214, 22, 6), '#2a1d28', { sh: 2 });
  drawJTok(x0 + 16, y0 + 205, 0); text(`${jb} in the bank`, x0 + 30, y0 + 215, { size: 11, f: FT, c: '#ffd23a' });
  text(ow ? `tab: ${ow} J owed` : 'tab: paid', x0 + 204, y0 + 215, { size: 10, al: 'right', c: ow ? '#ff9a7a' : '#9ad88a' });
  if (f.flash > 0) { f.flash--; cx.save(); cx.translate(x0 + 107, y0 + 110); cx.rotate(-0.15); paper(RR(-44, -12, 88, 24, 5), '#c83838', { sh: 3 }); text('SOLD', 0, 7, { size: 16, f: FT, al: 'center', c: '#fff' }); cx.restore(); }
}

// ---------- the end of the episode: the jar, the invoice, the news ----------
function endOfEpisodeCards() {
  const i = G.ep, jar = G.jar, add = jar * 5; SAVE.fund = sv('fund') + add; const fund = SAVE.fund;
  const jobs = G.momWins || 0, inv = 3 + i * 2 + jobs * 5; SAVE.invoices = sv('invoices') + 1; writeSave();
  const cards = [
    { who: 'june', text: jar ? `Swear jar: ${jar}. I'm cashing it in. Five dollars a swear. That's ${add} dollars. Wedding fund.` : 'Swear jar: zero. Zero. That is suspicious. That is its own incident.' },
    { who: 'zeke', text: pick(['We will pick a date. Monday.', 'Monday. With tests.', "After the hotfix. Then a date. I'm writing that down.", 'Can the wedding be a patch? A small one?']) },
    { who: 'june', text: `The wedding fund is at ${fund} dollars. The date is at nothing.` },
    { who: 'brick', text: `Bro. DRAIN DADDIES INVOICE #00${SAVE.invoices}. ${jobs ? `Supervising ${jobs} quick job${jobs === 1 ? '' : 's'}: ${jobs * 5} pate. ` : ''}Spawn removal, supervised: ${3 + i * 2} pate. Total: ${inv} pate. Half up front. Already taken.` },
  ];
  if (sv('owed')) cards.push({ who: 'brick', text: `Also you owe me ${sv('owed')} J from the market. The next Js you find are mine. Bro.` });
  return cards;
}
const HTN_NEWS = [
  "GAME SHOW 'HOLD THAT NOTE!' POSTS FLYERS ALL OVER TOWN. NOBODY KNOWS WHO PUT THEM UP. THE FEED: 'ME.'",
  "'HOLD THAT NOTE!' NOW CASTING. MUST HOLD A NOTE. VERN APPLIES, HOLDS A GRUDGE INSTEAD.",
  "PIPES HUM IN THE KEY OF G. EXPERTS BLAME 'HOLD THAT NOTE!'. BRICK INVOICES THE EXPERTS.",
  "GLENN WINS 'HOLD THAT NOTE!' AUDITION. THERE WAS NO AUDITION. HE WON IT ANYWAY.",
  "THE FEED ON 'HOLD THAT NOTE!': 'THE CROSSOVER IS RATING. THE CROSSOVER IS ALWAYS RATING.'",
  "STAGE FOUND UNDER THE TOWN IS 'HOLD THAT NOTE!' SET. SET IS 'TEMPORARILY' UNDER THE TOWN.",
  "'HOLD THAT NOTE!' NETWORK MEMO LEAKED. ONE WORD: 'EVERYBODY.'",
];

// ---------- the post-credits: the crew gets booked on HOLD THAT NOTE! ----------
POSTCREDITS.push(
  { who: 'narr', set: 'farm', text: 'ONE WEEK LATER. Monday. June\'s farm stand.' },
  { who: 'june', set: 'farm', text: 'It is Monday. The wedding date. Pick one. Now.' },
  { who: 'zeke', set: 'farm', text: "Monday. With tests. I'm writing the tests. They're nearly—" },
  { who: 'narr', set: 'farm', text: 'Every television in Mistake Bay turned on at once. Even the ones still in their boxes. Even the one in Vern\'s pocket.' },
  { who: 'feed', set: 'farm', text: "Good evening. Don't get up. ...Actually. Get up. You're on next." },
  { who: 'feed', set: 'farm', text: 'The crossover rated. The network wants all of it. One show. One stage. One channel. HOLD THAT NOTE!' },
  { who: 'brick', set: 'farm', text: 'Bro. We are contestants? Is there an appearance fee. Half up front.' },
  { who: 'glenn', set: 'farm', text: 'I have already won it. Temporarily.' },
  { who: 'mort', set: 'farm', text: "I know exactly how the game show ends, meat. ...No. I don't. That's new. I hate it." },
  { who: 'kael', set: 'farm', text: 'I have counted the contestants. It is all of us. We are early.' },
  { who: 'cache', set: 'farm', text: 'There is a button on every podium. It is a buzzer. I am ALLOWED to press it. Bzzt.' },
  { who: 'june', set: 'farm', text: 'We are not going on a game show. We are picking a date.' },
  { who: 'beef', set: 'farm', text: "Woof. (TRANSLATION: 'We are going on the game show.')" },
  { who: 'narr', set: 'pipes', text: 'Down the pipes. Past the valves. Under under. To the stage the town keeps under itself, temporarily.' },
  { who: 'narr', set: 'htn', text: 'The lights came up. The Keynote was humming. Somebody had already put their names on the podiums.' },
  { who: 'feed', set: 'htn', text: 'Contestants. Welcome to HOLD THAT NOTE! Round one. One of you holds the note. The rest of you, hold still.' },
  { who: 'brick', set: 'htn', text: 'Podium one. Bro. I am supervising the note.' },
  { who: 'glenn', set: 'htn', text: 'I will take podium two. And three. Temporarily.' },
  { who: 'kael', set: 'htn', text: 'Four podiums. Eleven of us. I have counted the problem. I have narrated it.' },
  { who: 'cache', set: 'htn', text: 'Bzzt.' },
  { who: 'mort', set: 'htn', text: "Somebody has to hold the note, meat. It isn't going to be me. I sold my last minute to Brick." },
  { who: 'gary', set: 'htn', text: '(Gary hands Zeke the tuning fork. Gary nods once. It is the most Gary has ever believed in anybody.)' },
  { who: 'zeke', set: 'htn', moment: 'holdnote' },
  { who: 'june', set: 'htn', text: 'Zeke. After the show. Wedding date.' },
  { who: 'zeke', set: 'htn', text: 'After the show. With tests.' },
  { who: 'vern', set: 'htn', text: 'The game show. Two stars. I have not seen it yet. Two stars.' },
  { who: 'narr', set: 'htn', text: 'TO BE CONTINUED, ON HOLD THAT NOTE!' },
);
MOMENTS.holdnote = { kind: 'hold', host: 'feed', title: 'HOLD THAT NOTE!', ask: 'HOLD IT IN THE BAND', time: 560, need: 210, pate: 20,
  taunt: ['Hold it.', 'Do not drop it.', 'The Reedkin are listening.', 'This is live. Everything is live.', 'Watch time is up. Keep going.'],
  win: ['feed', 'Held. The Keynote likes you. That has never happened. Round two, after the break.'], lose: ['feed', 'Dropped. The Reedkin ate it. Round two is in a minute. Hold the next one.'] };

// ---------- EXTRAS: scenes, the cast, the jukebox ----------
function sceneCatalog(i) {
  const s = SAVE.eps[i] || {}, r = s.clear ? 99 : (s.reached || 0), started = s.clear || s.reached || (i === resumeEpI());
  const L = [];
  L.push({ name: 'The open (the booth)', cards: () => showOpen(i).concat(EPISODES[i].cold), ok: started });
  for (const a of [2, 4, 7]) if (SCENES[i] && SCENES[i][a]) L.push({ name: `Before act ${a + 1}: ${EPISODES[i].acts[a].title}`, cards: () => SCENES[i][a].slice(), ok: r >= a });
  if (CUTS[i]) L.push({ name: `Cutaway: ${CUTS[i].title.replace('CUTAWAY: ', '')}`, cards: () => cutCards(CUTS[i].intro).concat(cutCards(CUTS[i].outro)), ok: r >= 7 });
  L.push({ name: 'The ending', cards: () => EPISODES[i].ending.slice(), ok: !!s.clear });
  return L;
}
const resumeEpI = () => { const r = resumeAt(); return r ? r.ep : -1; };
const SPECIALS = [
  { name: 'Drain Daddies ad', cards: () => AD_CARDS.slice(), ok: () => SAVE.ad === 1, hint: 'at the Market' },
  { name: "Mort's garden", cards: () => TIMELINE.slice(), ok: () => !!SAVE.timeline, hint: 'get to 100%' },
  { name: 'After the credits', cards: () => POSTCREDITS.slice(), ok: () => !!SAVE.eps[LAST].clear, hint: 'the finale' },
];
const AD_CARDS = [
  { who: 'narr', set: 'sewer', text: 'A PAID ADVERTISEMENT.' },
  { who: 'brick', set: 'sewer', text: 'Clogged? Flooded? Haunted by an organ pipe? Bro. Call Drain Daddies.' },
  { who: 'gary', set: 'sewer', text: '(Gary unclogs a drain. Gary unclogs another drain. Gary unclogs the camera.)' },
  { who: 'brick', set: 'sewer', text: 'I supervise every job personally. From the van. With the heat on.' },
  { who: 'keith', set: 'sewer', text: 'Sorry. Is this live? I apologize. Drain Daddies sponsored my podcast. I apologize for that too.' },
  { who: 'brick', set: 'sewer', text: 'Drain Daddies. Half up front. Half up back. Bro, the back is where the money is.' },
  { who: 'gary', set: 'sewer', text: '(Gary looks into the camera. Gary nods once. That is the slogan.)' },
];
function playScene(ep, list, back) {
  G.ep = ep; G.st = 'menu'; G.L = G.L || buildAct(ep, 0); G.seen = G.seen || {};
  runCards(list, () => { openMain(); uiPush('extras'); if (back) uiPush(back.id, back.o); });
}
const GALLERY = [
  ['zeke', 'Pushes patches from the car. It works on his machine.'], ['beef', 'Does most of the work. Translates himself. Pate.'],
  ['june', "Runs the farm stand. Files incident reports. Wants a date. A wedding date."], ['vern', 'Night shift at the Gas-N-Go. Reviews everything. Two stars.'],
  ['gary', 'Drain Daddies. Does the job. One sentence an episode.'], ['brick', 'Drain Daddies. Supervises. Half up front.'],
  ['glenn', 'The Mayor. Always comes back. Temporarily.'], ['mort', 'Sells minutes. Knows how it ends. Calls you meat.'],
  ['kael', 'Edric Sorrel, the Clerk. Counts things. Narrates the counting. Early.'], ['cache', 'Lil Cache. Pressed one button. ONE. Bzzt.'],
  ['trish', 'Up since four. Drives the Yukon. Will turn it around.'], ['todd', 'Officer Todd, the Dome Guard. Nobody goes up. Eleven years.'],
  ['feed', 'The Feed. A television nobody owns. Wants your watch time.'], ['hal', 'In the booth. Welcome back.'], ['nigel', "In the booth. Has learned absolutely nothing."],
  ['volt', 'Streams everything. Eleven viewers, on a good night.'], ['triston', '*sniff* Allergies. Sells an aura course. Holding it for a friend.'],
  ['kyron', 'Kyron Strains. Asks for a source.'], ['keith', 'Big Keith. K9K9 Podcast. Sorry. It is live.'],
  ['scapula', 'Rates everyone out of ten. Had the jaw done.'], ['linda', 'Lives in whatever water you are in. Divorced. Thriving.'],
  ['reed', 'A Reedkin, from HOLD THAT NOTE! A walking organ pipe. Eats sound.'], ['diane', 'Not pictured. Leaves notes. Nice. Nobody asks.'],
];
const TRACKS = [['title', 'Oops In Advance (theme)'], ['play', "June's Farm Stand"], ['gas', 'The Gas-N-Go'], ['sewer', 'Drain Daddies'], ['hall', 'Election Day'],
  ['dome', 'The Dome'], ['pipes', 'Down the Pipes'], ['data', '3 A.M.'], ['boss', 'Boss Fight'], ['organ', 'The Grand Organ'], ['credits', 'Credits']];
function drawGallery(f) {
  const [who, bio] = GALLERY[f.g || 0], x0 = 262;
  paper(RR(x0, 40, 200, 196, 10), '#fffaf0', { sh: 3 });
  cx.save(); cx.beginPath(); rrp(x0 + 12, 52, 96, 98, 8); cx.fillStyle = COL[who] || '#ccc'; cx.fill(); cx.clip();
  if (who === 'diane') { paper(RR(x0 + 30, 72, 60, 58, 3), '#fffaf0', { sh: 2 }); text('NOT', x0 + 60, 98, { size: 12, f: FT, al: 'center', c: INK }); text('PICTURED', x0 + 60, 114, { size: 10, f: FT, al: 'center', c: INK }); }
  else bust(who, x0 + 60, 140, 2.3);
  cx.restore();
  cx.beginPath(); rrp(x0 + 12, 52, 96, 98, 8); cx.strokeStyle = INK; cx.lineWidth = 1.2; cx.stroke();
  if (who !== 'diane') { cx.save(); cx.translate(x0 + 154, 146); cx.scale(2, 2); drawActor(who, 0, 0, -1, { ph: T * 0.1 }); cx.restore(); }
  text(who === 'diane' ? 'DIANE' : NAME[who] || who.toUpperCase(), x0 + 12, 170, { size: 12, f: FT, c: COL[who] || INK });
  wrap(bio, 176, 11).forEach((l, i) => text(l, x0 + 12, 186 + i * 13, { size: 11, c: INK }));
  text(`${(f.g || 0) + 1} / ${GALLERY.length}`, x0 + 188, 228, { size: 9, al: 'right', c: '#8a5a2a' });
}
function drawJuke(f) {
  const x0 = 262, [, name] = TRACKS[f.k || 0], on = songName === TRACKS[f.k || 0][0];
  paper(RR(x0, 40, 200, 196, 10), '#2a1d28', { sh: 3 });
  cx.save(); cx.translate(x0 + 100, 120); cx.rotate(on ? T * 0.05 : 0);
  paper(CI(0, 0, 58), '#120c16', { sh: 2 }); for (const r of [50, 42, 34]) { cx.strokeStyle = 'rgba(255,255,255,.08)'; cx.lineWidth = 1; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.stroke(); }
  paper(CI(0, 0, 18), COL.zeke, { sh: 0 }); paper(CI(0, 0, 3), '#120c16', { sh: 0, line: 0 }); text('OIA', 0, -7, { size: 6, f: FT, al: 'center', c: INK });
  cx.restore();
  text(on ? 'NOW PLAYING' : 'JUKEBOX', x0 + 100, 196, { size: 9, f: FT, al: 'center', c: '#ffd23a' });
  text(name, x0 + 100, 214, { size: 13, f: FT, al: 'center', c: '#fff', out: 2 });
}
function drawScenesSide(f) {
  const x0 = 262; paper(RR(x0, 40, 200, 196, 10), '#fffaf0', { sh: 3 });
  const E = EPISODES[f.ep || 0]; text(`EPISODE ${E.n}`, x0 + 100, 66, { size: 11, f: FT, al: 'center', c: COL.june });
  text(E.title, x0 + 100, 88, { size: 15, f: FT, al: 'center', c: COL.zeke, out: 3 });
  cx.save(); cx.beginPath(); rrp(x0 + 14, 100, 172, 96, 6); cx.clip(); cx.translate(x0 + 100, 148); cx.scale(0.36, 0.36); cx.translate(-240, -135); drawBGT(E.theme, T * 0.5, 0, E.theme === 'data'); cx.restore();
  wrap('Scenes you have seen. Pick one to watch it again, staged.', 172, 10).forEach((l, i) => text(l, x0 + 14, 212 + i * 12, { size: 10, c: '#6a5a64' }));
}

// ---------- accessibility: text speed, colour-safe, your keys, assist ----------
const TSPD = () => [0.7, 1.3, 2.4, 99][SET.tspd == null ? 1 : SET.tspd];
const CS = () => SET.cbs ? { good: '#2a7ad8', bad: '#e08a1a', zone: '#5aa8f0' } : { good: '#3a9a3a', bad: '#c83838', zone: '#7ad86a' };
const KEY_DEF = { jump: 'KeyZ', throw: 'KeyX', btn: 'KeyC' }, KEY_ACT = { jump: 'jump ok', throw: 'throw back', btn: 'btn' };
const KEYNAME = c => !c ? '?' : c.startsWith('Key') ? c.slice(3) : c.startsWith('Digit') ? c.slice(5) : c.replace('Arrow', '').replace('Left', 'L ').replace('Right', 'R ').toUpperCase().slice(0, 6);
let REBIND = null, CV_HELD = false; // CV_HELD: a finger (or the mouse) is down on the game screen
cv.addEventListener('pointerdown', () => { CV_HELD = true; }); addEventListener('pointerup', () => { CV_HELD = false; }); addEventListener('pointercancel', () => { CV_HELD = false; });
function keyFor(a) { return (SET.keys && SET.keys[a]) || KEY_DEF[a]; }
const KEY_BASE = Object.assign({}, KEYS);
function applyKeys() { // start from the defaults, take the moved keys off their old spots, put them on the new ones
  for (const c in KEYS) delete KEYS[c]; Object.assign(KEYS, KEY_BASE);
  for (const a in KEY_DEF) if (keyFor(a) !== KEY_DEF[a]) delete KEYS[KEY_DEF[a]];
  for (const a in KEY_DEF) KEYS[keyFor(a)] = KEY_ACT[a];
}
addEventListener('keydown', e => { // waiting for a new key: take it, don't let the game see it
  if (!REBIND) return; e.preventDefault(); e.stopImmediatePropagation();
  if (e.code === 'Escape') { REBIND = null; sfx.blip(); return; }
  const fixed = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Escape', 'Space', 'KeyM', 'KeyP', 'Backspace', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'Digit1', 'Digit2', 'Digit3', 'Tab'];
  if (fixed.includes(e.code)) { toast(`${KEYNAME(e.code)} is taken. Pick another key.`); sfx.wrong(); return; }
  SET.keys = Object.assign({}, SET.keys || {});
  for (const a in KEY_DEF) if (a !== REBIND && keyFor(a) === e.code) SET.keys[a] = keyFor(REBIND); // swap
  SET.keys[REBIND] = e.code; REBIND = null; applyKeys(); saveSet(); sfx.select();
}, true);
applyKeys();
const ASSIST = ['Off', 'Kinder bosses', 'Kinder everything'];
function assistBoss(b) { if (SET.assist >= 1) { b.hp = Math.max(2, Math.ceil(b.hp * 0.65)); if (G.p) G.p.cool = Math.max(G.p.cool, 2); } }

// ---------- the screens ----------
Object.assign(SCREENS, {
  market: { title: () => "BRICK'S MARKET", x: 30, y: 70, w: 206, rowH: 19, draw: drawMarket,
    items: f => MARKET.map(it => ({ label: it.name, val: () => it.once && SAVE[it.id] === 1 ? 'owned' : `${it.cost} J`, about: it.about, go: () => buyItem(it, f) }))
      .concat([{ label: 'Leave', go: () => { uiPop(); } }]) },
  extras: { title: () => 'EXTRAS', x: 40, y: 92, w: 196, rowH: 20, draw: drawMainSide,
    items: () => [
      { label: 'Scenes', val: () => 'watch again', go: () => uiPush('scenes', { ep: Math.max(0, resumeEpI() < 0 ? LAST : resumeEpI()) }) },
      { label: 'Cast', val: () => `${GALLERY.length} people`, go: () => uiPush('gallery', { g: 0 }) },
      { label: 'Jukebox', val: () => `${TRACKS.length} songs`, go: () => uiPush('juke', { k: 0 }) },
      ...SPECIALS.map(s => ({ label: s.name, dis: () => !s.ok(), val: () => s.ok() ? 'watch' : s.hint, go: () => playScene(G.ep || 0, s.cards(), null) })),
      { label: 'Back', go: uiPop },
    ] },
  scenes: { title: () => 'SCENES', x: 26, y: 70, w: 220, rowH: 18, draw: drawScenesSide,
    items: f => [{ label: 'Episode', val: () => `${f.ep + 1}: ${EPISODES[f.ep].title}`, ch: d => { f.ep = (f.ep + d + EPISODES.length) % EPISODES.length; } }]
      .concat(sceneCatalog(f.ep).map(s => ({ label: s.ok ? s.name : '???', dis: () => !s.ok, go: () => playScene(f.ep, s.cards(), { id: 'scenes', o: { ep: f.ep, sel: f.sel } }) })))
      .concat([{ label: 'Back', go: uiPop }]) },
  gallery: { title: () => 'THE CAST', x: 40, y: 110, w: 196, rowH: 22, draw: drawGallery,
    items: f => [{ label: 'Who', val: () => GALLERY[f.g][0] === 'diane' ? 'DIANE' : (NAME[GALLERY[f.g][0]] || GALLERY[f.g][0]).replace(/ \(.*\)/, ''), ch: d => { f.g = (f.g + d + GALLERY.length) % GALLERY.length; } }, { label: 'Back', go: uiPop }] },
  juke: { title: () => 'JUKEBOX', x: 40, y: 104, w: 196, rowH: 22, draw: drawJuke, back: () => { playSong('title'); uiPop(); },
    items: f => [{ label: 'Song', val: () => TRACKS[f.k][1], ch: d => { f.k = (f.k + d + TRACKS.length) % TRACKS.length; } },
      { label: 'Play', go: () => { songName = ''; playSong(TRACKS[f.k][0]); } }, { label: 'Stop', go: () => playSong('') },
      { label: 'Back', go: () => { playSong('title'); uiPop(); } }] },
  access: { back: () => { REBIND = null; uiPop(); }, title: () => 'ACCESS & ASSIST', x: 74, y: 76, w: 332, rowH: 19,
    items: () => [
      { label: 'Assist', val: () => ASSIST[SET.assist || 0], ch: d => { SET.assist = ((SET.assist || 0) + d + 3) % 3; },
        about: () => ['Bosses and lives as designed.', 'Bosses take fewer hits, and you start each fight with two cans.', 'Kinder bosses, and you never run out of lives.'][SET.assist || 0] },
      { label: 'Text speed', val: () => ['Slow', 'Normal', 'Fast', 'Instant'][SET.tspd == null ? 1 : SET.tspd], ch: d => { SET.tspd = ((SET.tspd == null ? 1 : SET.tspd) + d + 4) % 4; }, about: 'How fast cutscene text types out.' },
      { label: 'Colour-safe', val: () => ONOFF(SET.cbs), ch: () => { SET.cbs = SET.cbs ? 0 : 1; }, about: 'Blue and orange, with ticks and crosses, instead of green and red.' },
      { label: 'Keys: jump', dis: () => glyphMode() !== 'keys', val: () => REBIND === 'jump' ? 'press a key…' : KEYNAME(keyFor('jump')), go: () => { REBIND = 'jump'; }, about: () => glyphMode() !== 'keys' ? 'Keyboard only. A controller uses Button layout in Options.' : 'Space and Up always jump too.' },
      { label: 'Keys: throw', dis: () => glyphMode() !== 'keys', val: () => REBIND === 'throw' ? 'press a key…' : KEYNAME(keyFor('throw')), go: () => { REBIND = 'throw'; } },
      { label: 'Keys: the button', dis: () => glyphMode() !== 'keys', val: () => REBIND === 'btn' ? 'press a key…' : KEYNAME(keyFor('btn')), go: () => { REBIND = 'btn'; } },
      { label: 'Reset keys', go: () => { SET.keys = {}; applyKeys(); saveSet(); toast('Keys reset'); } },
      { label: 'Back', go: () => { REBIND = null; uiPop(); } },
    ] },
});

// ---------- pick an act: any episode you've been into. Each act says what's still out there. ----------
function openActs(ep) { G.st = 'ui'; G.stT = 0; UI.stack = []; uiPush('acts', { ep, sel: 0 }); playSong('title'); }
SCREENS.acts = {
  title: f => `EP ${f.ep + 1}: ${EPISODES[f.ep].title}`, x: 26, y: 62, w: 250, rowH: 17, draw: drawActsSide, back: f => { sfx.blip(); toMenu(f.ep); },
  items: f => {
    const sv = SAVE.eps[f.ep], n = nActs(f.ep), r = resumeAt(), here = r && r.ep === f.ep;
    const rows = [];
    if (here && (sv.reached || 0) > 0) rows.push({ label: 'Continue', val: () => `Act ${Math.min(sv.reached, n - 1) + 1}`, go: () => { sfx.win(); startEpisode(f.ep); } });
    for (let a = 0; a < n; a++) {
      const open = sv.clear || a <= (sv.reached || 0), A = EPISODES[f.ep].acts[a];
      rows.push({ label: `${a + 1}. ${open ? A.title : '???'}`, dis: () => !open,
        val: () => { if (!open) return ''; const q = actFound(f.ep, a); return actDone(f.ep, a) ? '✓ all found' : `J ${q.J[0]}/${q.J[1]}  notes ${q.note[0]}/${q.note[1]}`; },
        go: () => { sfx.win(); startEpisode(f.ep, a, true); } });
    }
    rows.push({ label: 'Back', go: () => { sfx.blip(); toMenu(f.ep); } });
    return rows;
  },
};
function drawActsSide(f) { // the act under the cursor: everything it holds, and what's still missing
  const it = uiTop() && uiTop().items, sel = f.sel || 0, sv = SAVE.eps[f.ep];
  const off = (resumeAt() && resumeAt().ep === f.ep && (sv.reached || 0) > 0) ? 1 : 0, a = sel - off;
  const x = 292, y = 62, w = 168;
  paper(RR(x, y, w, 150, 8), '#fffaf0', { sh: 2 });
  if (a < 0 || a >= nActs(f.ep)) { text(`Episode ${f.ep + 1}`, x + w / 2, y + 22, { size: 12, f: FT, al: 'center', c: COL.june }); const t = epFound(f.ep), T2 = TOTALS[f.ep];
    [['J tokens', t.J, T2.J], ['Patch notes', t.note, T2.note], ['Pate', t.pate, T2.pate], ["Diane's stash", t.sav, T2.sav]].forEach(([l, g, n], i) => { text(l, x + 12, y + 50 + i * 20, { size: 10.5 }); text(`${g} / ${n}`, x + w - 12, y + 50 + i * 20, { size: 10.5, f: FT, al: 'right', c: g >= n ? '#3a8a3a' : INK }); });
    text(`${epPct(f.ep)}% of this episode`, x + w / 2, y + 138, { size: 9.5, al: 'center', c: '#6a5a64' }); return; }
  const A = EPISODES[f.ep].acts[a], open = sv.clear || a <= (sv.reached || 0), q = actFound(f.ep, a);
  text(`ACT ${a + 1}`, x + w / 2, y + 18, { size: 10, f: FT, al: 'center', c: COL.june });
  text(open ? A.title : '???', x + w / 2, y + 34, { size: 11, f: FT, al: 'center', c: INK });
  if (!open) { text('Get this far first.', x + w / 2, y + 80, { size: 10, al: 'center', c: '#6a5a64' }); return; }
  const rows = [['J tokens', q.J], ['Patch notes', q.note], ['Pate', q.pate]]; if (q.sav[1]) rows.push(["Diane's stash", q.sav]);
  rows.forEach(([l, [g, n]], i) => { if (!n) return; text(l, x + 12, y + 60 + i * 19, { size: 10.5 }); text(g >= n ? '✓' : `${g} / ${n}`, x + w - 12, y + 60 + i * 19, { size: 10.5, f: FT, al: 'right', c: g >= n ? '#3a8a3a' : INK }); });
  text(actDone(f.ep, a) ? 'Nothing left here.' : 'See-through ones are found already.', x + w / 2, y + 140, { size: 8.5, al: 'center', c: '#6a5a64' });
}
