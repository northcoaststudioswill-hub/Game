// OOPS IN ADVANCE: the rest of the town, in the back of every shot.
// Cast members stand around the acts doing their thing and have opinions about Zeke; the local wildlife leaves
// when he arrives; each set gets weather of its own; somebody always drives past the back of the shot.
// None of it touches the player: it is set dressing with a mouth.
'use strict';

// ---------- who is standing around, per episode ----------
// act: stall (behind a table), sign (a picket), phone (streaming), clip (clipboard), light (a flashlight that follows you),
//      mop, pad (notepad), sit (on a crate), beep (hovering)
// near: when you walk up. die: when you die nearby. yay: when you find a J. fast: running past at full tilt. idle: standing about.
const EXTRA = [
  [ // 1: June's Farm Stand
    { who: 'june', act: 'stall', sign: 'NO HATS', near: ['Do NOT run through the produce aisle.', 'Zucchini. Two for one. You are not getting two.', 'Love you. Wipe your feet.', 'A slow day is still a good day. This is not a slow day.'],
      die: ["That's going in the incident report.", 'Gerald. Do not get that on camera.', 'Per my last email: do not die in the produce.'], yay: ["Fine. That was good. Don't tell anyone.", "That's my fiance. Unfortunately."], fast: ['WALK.', 'PRODUCE AISLE.'], idle: ['Go water yourself.', 'Are you buying or loitering? Babe.'] },
    { who: 'brick', act: 'clip', with: { who: 'mort', act: 'sit', die: ['Ha. That minute was mine.'], yay: ['I hate that. I love it.'] },
      talk: [['brick', "Haters' Hour, bro. I'll start. I hate the farm."], ['mort', 'I hate the farm too, meat. It grew a minute and kept it.'], ['brick', 'I hate minutes, bro.'], ['mort', 'You owe me four of them.'], ['brick', 'I hate that I owe you, bro.']],
      near: ['Drain Daddies has a stall now, bro.'], die: ['Bro.', 'BRO. I had the over.'], yay: ["That's content, bro. Half of it is mine."], idle: ['You want a line on yourself, bro? Plus two-fifty.'] },
    { who: 'vern', act: 'pad', near: ['The farm stand. Three stars. The tomatoes are trying.', 'June has a no-hat policy. I respect a policy.'],
      die: ['One star. For effort. No. Zero.', 'Would not recommend.'], yay: ['Adequate.'], fast: ['We walk at this establishment.'], idle: ['I am reviewing you. Keep doing nothing.'] },
    { who: 'gary', act: 'mop', near: ['(Gary nods.)', '(Gary mops around you.)'], die: ['(Gary winces for you.)'], yay: ['(Gary gives a thumbs up. A small one.)'], idle: ['(Gary keeps mopping.)'] },
    { who: 'triston', act: 'bag', near: ['*sniff* Allergies.', "I'm holding this for a friend.", 'Nine hundred thirty-seven quintillion aura, bro. I had it measured.'],
      die: ['*sniff* Aura loss. Huge.'], yay: ['That is plus a billion aura. Easy.'], idle: ['*sniff*', 'Want to buy a course? It is about pills. Not pills. A course.'] },
  ],
  [ // 2: The Gas-N-Go
    { who: 'vern', act: 'pad', with: { who: 'volt', act: 'phone', die: ['CLIP IT CLIP IT'], yay: ['W.'] },
      talk: [['volt', "chat we're at the gas-n-go"], ['vern', 'Buy something.'], ['volt', 'chat he wants me to buy something'], ['vern', 'Air is free. Everything else is money.'], ['volt', 'chat is air free'], ['vern', 'Two stars. Both of you.']],
      near: ['Pump four is doing a thing.', 'No loitering. Loitering is two stars.', 'The car wash. Two stars. The brushes have opinions.'],
      die: ['That will be on the floor of aisle three now.', 'Would not recommend.'], yay: ['Three stars. Do not let it go to your head.'], fast: ['Walk-ups welcome. Run-ups judged.'], idle: ['Are you buying something.'] },
    { who: 'trish', act: 'sign', sign: 'TURN IT AROUND', baby: 1, near: ["Don't make me turn this around.", 'Is that a CAMERA. Saphhy is SLEEPING.', 'Up since four. What is YOUR excuse.'],
      die: ['HA. Diane owes me five.', 'Saphhy, look. Uncle Zeke did a fall.'], yay: ['OKAY. OKAY. I SEE YOU.', 'Saphhy, clap. CLAP.'], fast: ['SLOW DOWN. THERE ARE CANS.'], idle: ['DIANE. PICK UP.', 'Call your sister, Zeke.'] },
    { who: 'gary', act: 'mop', near: ['(Gary has written HALF UP FRONT on the mop.)', '(Gary mops the oil. The oil stays.)'], die: ['(Gary mops up after you.)'], yay: ['(Gary nods slowly.)'], idle: ['(Gary keeps mopping.)'] },
    { who: 'triston', act: 'bag', near: ["*sniff* I'm not loitering. I'm holding this for a friend.", 'Vern says I have negative aura. Vern is jealous.'],
      die: ['*sniff* I felt that in my aura.'], yay: ['Aura. Through. The roof.'], idle: ['*sniff* Allergies. To the Gas-N-Go.'] },
  ],
  [ // 3: Drain Daddies
    { who: 'brick', act: 'clip', with: { who: 'gary', act: 'light', die: ['(Gary keeps the light on you anyway.)'], yay: ['(Gary flicks the light twice.)'] },
      talk: [['brick', 'Gary. Supervise that pipe.'], ['gary', '(Gary fixes the pipe.)'], ['brick', 'Good supervising, bro.'], ['gary', '(Gary fixes the next pipe.)'], ['brick', 'See one, send one. I saw one. I sent Gary.']],
      near: ["I'm supervising, bro.", 'Drain Daddies. We supervise. Half up front.'],
      die: ['Bro, who flushed. BRO. WHO FLUSHED.'], yay: ['Drain Daddies approves. Half.'], fast: ['No running in the drain, bro. Run in the pipe.'], idle: ['My wife says hi, bro. She does not. She says no.'] },
    { who: 'june', act: 'sign', sign: 'MY TOMATOES?', near: ['My tomatoes are floating, Zeke.', 'Have you seen a crate of tomatoes. Floating.'],
      die: ['Incident report. Again. Babe.'], yay: ['Was that a tomato? No. Fine.'], idle: ['They float, Zeke. Tomatoes float.'] },
    { who: 'volt', act: 'phone', near: ['chat im in a drain', 'chat i did not walk here. i was carried. by the drain'],
      die: ['CLIP IT. it smells in here chat'], yay: ['W in the drain'], idle: ['four hundred unread chat. all from brick'] },
    { who: 'mort', act: 'sit', near: ['Brick owes me a minute, meat. On credit.', 'Still alive. How tedious.'],
      die: ['Refund denied, meat.'], yay: ['Early. I love it. I hate it.'], idle: ['Standing still costs extra down here, meat.'] },
  ],
  [ // 4: Election Day
    { who: 'glenn', act: 'sign', sign: 'GLENN AGAIN', with: { who: 'mort', act: 'sit', die: ['Tedious.'], yay: ['I knew that would happen. I know everything.'] },
      talk: [['glenn', 'Mort. You are not on the ballot.'], ['mort', "I'm on every ballot, meat. In the other timelines."], ['glenn', 'Next question.'], ['mort', 'In one of them you lost.'], ['glenn', 'I always come back.'], ['mort', 'Still alive. How tedious.']],
      near: ['Vote early. Vote again.', 'Every roof in town has my face on it. Temporarily.', 'Can I count on your vote? Kael is counting.'],
      die: ['RECOUNT!', 'That one did not count. I decided.'], yay: ['My administration did that.'], idle: ['Next question!'] },
    { who: 'kael', act: 'clip', near: ['Four thousand and twelve. Four thousand and thirteen. Do not talk to me.', "I'm early. You're high."],
      die: ['I counted that. Unfortunately.'], yay: ['That is one J. I counted it twice to be sure.'], fast: ['You are moving faster than I can count.'], idle: ['Still one.'] },
    { who: 'trish', act: 'sign', sign: 'RECOUNT THE RECOUNT', baby: 1, near: ['I AM TURNING THIS ELECTION AROUND.', 'WHO LET HIM HAVE A FLOAT.'],
      die: ['YES. I MEAN NO. I MEAN DIANE.'], yay: ["OKAY. YOU HAVE MY VOTE. NO YOU DON'T."], idle: ['VOTE. FOR. ANYONE.'] },
    { who: 'keith', act: 'mic', sign: 'K9K9 LIVE', near: ["We're live. Sorry. We're live. I apologize for being live.", 'K9K9 Podcast, live from the polls. I already apologized.'],
      die: ['I want to apologize for that. On his behalf.'], yay: ['Okay that was great. Sorry. Was it? Sorry.'], idle: ['I have been cancelled four times this week. It is Tuesday.'] },
    { who: 'volt', act: 'phone', near: ['election day stream lets GO', 'chat who do we vote for. chat. CHAT.'],
      die: ['CLIP IT', 'thats going in the vod'], yay: ['W W W'], idle: ['four hundred unread chat. four hundred.'] },
  ],
  [ // 5: The Dome
    { who: 'glenn', act: 'sign', sign: 'PRESS: NO', with: { who: 'kyron', act: 'mic', die: ['Source on that fall?'], yay: ['Three Js. Allegedly.'] },
      talk: [['glenn', 'Approval rating: one hundred and twelve percent.'], ['kyron', 'That is not a real number.'], ['glenn', 'Next question.'], ['kyron', 'That is not a question either.'], ['glenn', 'The Dome is coming down in March.'], ['kyron', 'Which March.']],
      near: ['Press conference at the very top. No questions. Bring questions.', 'The Dome is fine. It is temporary. That is a kind of fine.'],
      die: ['No comment.', "I always come back. You, I don't know."], yay: ['Put that in the press release.'], idle: ['Questions? No.'] },
    { who: 'gary', act: 'light', near: ['(Gary lights the scaffold. It is still temporary.)', '(Gary holds the light. Gary holds on.)'],
      die: ['(Gary lowers the light, respectfully.)'], yay: ['(Gary flicks the light twice.)'], idle: ['(Gary waits. Gary is good at it.)'] },
    { who: 'kael', act: 'clip', near: ['The count continues. I am early. The picture is late.', 'Twelve hundred bolts. Eleven hundred and ninety in.'],
      die: ['Mind the holes. I said. I counted them.'], yay: ['Correct.'], idle: ['Ninety-one. Ninety-two.'] },
    { who: 'vern', act: 'pad', near: ['The Dome. One star. It leaks sky.', 'The view is two stars. The way up is none.'],
      die: ['Zero. I am adding a zero.'], yay: ['Fine.'], fast: ['No running on the temporary.'], idle: ['I will wait for you to do something worth writing down.'] },
  ],
  [ // 6: Down the Pipes
    { who: 'kael', act: 'clip', with: { who: 'gary', act: 'light', die: ['(Gary keeps the light where you were.)'], yay: ['(Gary flicks the light twice.)'] },
      talk: [['kael', 'Somebody has to fix the valves.'], ['gary', '(Gary fixes the valves.)'], ['kael', 'I counted that as me.'], ['gary', '(Gary lets him.)']],
      near: ['Valve four hundred and twelve. Four hundred and thirteen. I did not know there was a four hundred and thirteen.', 'Do not count the instruments. I did.'],
      die: ['The Metronome counted that. Badly.'], yay: ['On the beat.'], idle: ['One. And. Two. And.'] },
    { who: 'mort', act: 'sit', near: ['A minute costs more under under, meat.', 'You hear that tick? That is not my minute.'],
      die: ['Your minute. Gone. Lovely.'], yay: ['Three minutes early. I love it.'], idle: ['Tick. Tick. That is you, meat.'] },
    { who: 'brick', act: 'clip', near: ['Into the main pipe, bro. Camera behind you.', 'The network wants more pipe. I AM more pipe, bro.'],
      die: ['Bro. Supervisorily: ow.'], yay: ['Half of that is mine, bro.'], idle: ['I supervise from behind the camera, bro.'] },
    { who: 'scapula', act: 'ring', near: ['Zeke. Solid four. Canthal tilt: pending.', 'Rating the town. Gary is a seven and does not know it.'],
      die: ['Minus two. Falling is not a look.'], yay: ['Okay. Five. For the moment.'], idle: ['Stand still. Good light. Still a four.'] },
  ],
  [ // 7: 3 A.M.
    { who: 'cache', act: 'beep', with: { who: 'volt', act: 'phone', die: ['CLIP. IT.'], yay: ['HUGE W. at 3 am.'] },
      talk: [['cache', 'Bzzt. Your stream is training data now.'], ['volt', 'is that... good?'], ['cache', 'It is not stealing. It is training.'], ['volt', 'chat we got trained'], ['cache', 'Oops in advance. Bzzt.']],
      near: ['Bzzt. Please rate this server. Bzzt.', 'Every version of the town is in here. Some of them are louder.'],
      die: ['Bzzt. Restoring Zeke from backup. Bzzt. Please hold.'], yay: ['Bzzt. Five stars. I rated you. Bzzt.'], idle: ['Bzzt. You are buffering.'] },
    { who: 'vern', act: 'pad', near: ['The Data Center. No stars. It is three in the morning, Zeke.', 'I came for the coffee. There is no coffee.'],
      die: ['I saw that. I am not writing it down. It is late.'], yay: ['Two stars. At this hour, that is a lot.'], idle: ['Go home, Zeke.'] },
    { who: 'glenn', act: 'sign', sign: 'PATCH: ME', near: ['I approved this patch. Then I approved the next one.', 'Is the town backed up? Am I backed up?'],
      die: ['I always come back. Check the backups.'], yay: ['Re-elected. By you. Just now.'], idle: ['Next question!'] },
    { who: 'scapula', act: 'ring', near: ['Three a.m. lighting. Everyone is a two.', 'Lil Cache is a ten. Lil Cache is a robot. It counts.'],
      die: ['That fall was a one.'], yay: ['Three Js. Jawline went up. Science.'], idle: ['Do not move. The ring light is working.'] },
  ],
];
const CRIT = { farm: 'hen', gas: 'pigeon', sewer: 'rat', hall: 'pigeon', dome: 'gull', pipes: 'rat', data: 'bug' };
// what Zeke says when you leave him standing there
const ZQUIP = {
  all: ['Is the camera still on?', 'Okay. Nobody look at me.', 'I am doing great. This is great.', 'Beef would know what to do. Beef would not tell me.', 'I should get a hat. No. Never mind.'],
  farm: ['It smells like June in here. That is a compliment. Don\'t tell her.'], gas: ['Pump four is looking at me.'], sewer: ['Something touched my shoe. Something is my shoe.'],
  hall: ['Am I registered? Am I a voter? Am I a person?'], dome: ['Don\'t look down. Okay. Looked down.'], pipes: ['Did that pipe just hum my name.'], data: ['It is three in the morning and I am inside a computer.'],
};
const XLEGS = { brick: ['#3a4a5a', '#2a2a30'], trish: ['#3a3a50', '#2a2a30'], volt: ['#2a2a30', '#ececec'] };
const DUSTC = { farm: '#f4e8d0', gas: '#d8d0e0', sewer: '#a8c098', hall: '#f4ecd8', dome: '#f0e8f4', pipes: '#c8a888', data: '#9ae8d8' };

const X = { L: null, ex: [], cr: [], bubs: [], lastJ: 0, dead: 0, idle: 0, quips: 0, sq: 0, pvy: 0, pg: true, zref: { x: 0, y: 0, h: 30, z: 1 }, drive: null, driveT: 700, bx: 0 };

// ---------- building a set ----------
const exBoss = () => G.ep != null && G.act === EPISODES[G.ep].acts.length - 1;
function exFloor(x) { // the street under this column, if there's room to stand on it
  const L = G.L; if (x < 1 || x >= L.w - 1) return -1;
  let y = L.h - 1; if (L.g[y][x] !== '#') return -1;
  while (y > 0 && L.g[y - 1][x] === '#') y--;
  for (let k = 1; k <= 3; k++) if (y - k < 0 || L.g[y - k][x] !== ' ') return -1;
  return y;
}
function exSpot(x) { const y = exFloor(x); return y > 0 && exFloor(x - 1) === y && exFloor(x + 1) === y ? y : -1; }
function exMake(d, x, y, f, sd) {
  const e = { d, x, y, f, f0: f, t: Math.floor(hsh(sd * 3) * 300), cd: 0, hop: 0, wince: 0, met: 0, h: d.act === 'sit' ? 34 : d.act === 'sign' ? 54 : d.act === 'beep' ? 40 : d.act === 'ring' ? 40 : 34 };
  X.ex.push(e); return e;
}
function exBuild() {
  X.L = G.L; X.ex = []; X.cr = []; X.bubs = []; if (X.drive && X.drive.D !== DRIVE[EP().theme]) X.drive = null; X.lastJ = G.J; X.dead = 0; X.idle = 0; X.quips = 0; X.props = []; X.d0 = G.deaths; X.deaths = 0; X.linda = null; X.lindaSeen = 0; X.wet = 0;
  X.spawn0 = G.ents.filter(e => e.t === 'spawn').length;
  X.bhp = null; X.bdone = 0;
  const L = G.L; if (!L || L.run || G.ep == null) return;
  if (exBoss()) return exCrowd();
  const roster = (EXTRA[G.ep] || []).filter(d => !(G.hero && G.hero.who === d.who)), seed = G.ep * 31 + G.act * 7 + (G.seg || 0) * 3;
  if (roster.length) {
    const n = Math.min(roster.length, Math.max(1, Math.floor((L.w - 30) / 46)));
    let x = 16 + Math.floor(hsh(seed) * 10), k = 0;
    while (k < n && x < L.w - 18) {
      const y = exSpot(x);
      if (y < 0) { x++; continue; }
      const d = roster[(k + G.act + (G.seg || 0)) % roster.length];
      const e = exMake(d, x * TS + 8, y * TS, hsh(seed + k) > 0.5 ? 1 : -1, seed + k);
      if (d.with && !(G.hero && G.hero.who === d.with.who)) { // a pair, talking to each other
        const side = exSpot(x + 2) === y ? 1 : exSpot(x - 2) === y ? -1 : 0;
        if (side) { const m = exMake(Object.assign({ near: [], die: ['...'], yay: ['...'] }, d.with), e.x + side * 24, e.y, -side, seed + k + 50); m.met = 1; m.mate = e; e.mate = m; e.talk = d.talk; e.f = e.f0 = side; }
      }
      k++; x += 40 + Math.floor(hsh(seed + k * 5) * 22);
    }
  }
  const PL2 = PROPS[EP().theme] || [];
  if (PL2.length) for (let x = 12 + Math.floor(hsh(seed + 4) * 8), i = 0; x < L.w - 14; x++) {
    if (X.ex.some(e => Math.abs(e.x - (x * TS + 8)) < 72) || X.props.some(q => Math.abs(q.x - (x * TS + 8)) < 300)) continue;
    const y = exSpot(x); if (y < 0 || exSpot(x - 2) !== y || exSpot(x + 2) !== y) continue;
    X.props.push({ k: PL2[(i + G.act * 2 + (G.seg || 0)) % PL2.length], v: Math.floor(hsh(seed + i * 7) * 50), x: x * TS + 8, y: y * TS + 1, t: Math.floor(hsh(x) * 999) }); i++;
  }
  const kind = CRIT[EP().theme] || 'pigeon';
  for (let x = 24 + Math.floor(hsh(seed + 9) * 8); x < L.w - 12; x += 26 + Math.floor(hsh(x + seed) * 14)) {
    if (X.ex.some(e => Math.abs(e.x - x * TS) < 48) || X.props.some(q => Math.abs(q.x - x * TS) < 40)) continue;
    const n = 2 + Math.floor(hsh(x * 3 + seed) * 2);
    for (let i = 0; i < n; i++) { const tx = x + i * 2 - 1, y = exFloor(tx); if (y < 0) continue; X.cr.push({ k: kind, x: tx * TS + rand(2, 14), y: y * TS, vx: 0, vy: 0, f: Math.random() < 0.5 ? -1 : 1, st: 'idle', t: Math.floor(rand(0, 200)), a: 1 }); }
  }
}

// ---------- talking ----------
function exSay(ref, s, dur) {
  if (!s) return;
  const b = { ref, lines: null, s, t: 0, dur: dur || Math.min(300, 110 + s.length * 2.2), c: ref === X.zref ? COL.zeke : COL[ref.d ? ref.d.who : 'zeke'] || '#888' };
  X.bubs = X.bubs.filter(o => o.ref !== ref);
  X.bubs.push(b); if (X.bubs.length > 3) X.bubs.shift();
  if (ref !== X.zref) tone(520 + hsh(s.length) * 400, 0.04, { vol: 0.025 });
}
function exNearest(r) {
  const p = G.p; let best = null, bd = r;
  for (const e of X.ex) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } }
  return best;
}

// ---------- favors: walk up, press up, and they do what they do ----------
const exPay = (n, e, broke) => { if (G.pate < n) { exSay(e, broke); sfx.wrong(); return false; } G.pate -= n; word('-' + n, G.p.x, G.p.y - 30, '#ff9a8a'); return true; };
function exHint(kind) { // where the nearest thing of this kind still is
  const p = G.p; let best = null, bd = 1e9;
  for (const e of G.ents) if (e.t === kind && !e.dead && !G.got[gkey(G.act, e.id)]) { const d = Math.abs(e.x - p.x); if (d < bd) { bd = d; best = e; } }
  return best ? { n: G.ents.filter(e => e.t === kind && !G.got[gkey(G.act, e.id)]).length, dir: best.x < p.x ? 'behind you' : 'ahead', steps: Math.round(bd / 16), up: best.y < p.y - 40 } : null;
}
const FAVOR = {
  june: e => { G.p.zuc = Math.min(15, G.p.zuc + 6); sfx.power(); exSay(e, pick(['Take these. Throw them at hats. Not at me.', 'County zucchini. Six. Bring back the crate.'])); },
  vern: e => { if (exPay(10, e, 'Coffee is ten pate. Air is free. Go have some air.')) { G.p.cool = Math.min(3, G.p.cool + 1); sfx.power(); exSay(e, 'Coffee. In a can. Two stars. It will take a hit for you.'); } },
  gary: e => { G.p.cool = Math.max(G.p.cool, 1); sfx.power(); exSay(e, '(Gary hands you a can. Gary says nothing. Gary means it.)'); },
  trish: e => { G.p.cool = Math.min(3, G.p.cool + 1); sfx.power(); exSay(e, 'Diane sent cans. DIANE ALWAYS SENDS CANS. Take one.'); },
  mort: e => { if (G.p.min) return exSay(e, 'You already have a minute, meat. One at a time.'); if (exPay(25, e, 'A minute is twenty-five, meat. You have lint.')) { G.p.min = 1; sfx.power(); exSay(e, 'One minute. Die once and I rewind you. That is the contract. Kidding. It is a minute.'); } },
  brick: e => { if (G.bet && G.bet.act === G.act) return exSay(e, 'You already got action, bro.'); if (exPay(15, e, 'Fifteen to play, bro. Half up front. All of it up front.')) { G.bet = { act: G.act, ep: G.ep, d0: G.deaths }; sfx.select(); exSay(e, 'Fifteen says you make it to the door without dying. Pays forty-five. Brick\'s Lines, bro.'); } },
  kael: e => { const h = exHint('J'), n = exHint('note'); exSay(e, h ? `${h.n} J${h.n > 1 ? 's' : ''} left in this act. The nearest is ${h.steps} steps ${h.dir}${h.up ? ', and up' : ''}. I counted.` : n ? `No Js left. ${n.n} patch note${n.n > 1 ? 's' : ''}. Nearest, ${n.steps} steps ${n.dir}. I counted.` : 'Nothing left to count here. That has never happened. I am shaken.'); },
  cache: e => { const h = exHint('sav'); exSay(e, h ? `Bzzt. Scanning. A room nobody is in. ${h.steps} steps ${h.dir}. Behind a wall. It smells like cans. Bzzt.` : 'Bzzt. Scanning. Nothing hidden here. Except my feelings. Bzzt.'); },
  glenn: e => { addPate(5); exSay(e, 'Campaign finance. Five pate. This is legal. I checked with me.'); word('I VOTED (AGAIN)', e.x, e.y - 60, COL.glenn); },
  volt: e => { addPate(10); exSay(e, 'say hi chat. ok here, sponsor money. use code ZEKE'); },
  triston: e => { if (exPay(10, e, '*sniff* The course is ten. You are not ready for the course.')) { word('+1 AURA', G.p.x, G.p.y - 40, COL.triston); exSay(e, '*sniff* Module one: aura. That is the whole module. Good luck.'); } },
  keith: e => { addPate(3); exSay(e, 'Here. Three pate. It is an apology. For the show. And this.'); },
  kyron: e => exSay(e, pick(['Source?', 'Who told you that? Nobody told you that.', 'Counterpoint: no.'])),
  scapula: e => { word((3 + Math.floor(Math.random() * 3)) + '/10', G.p.x, G.p.y - 40, COL.scapula); exSay(e, 'Rated. Do not ask again. You will ask again.'); },
};
function betPay() { // the door: Brick pays out, or doesn't
  const b = G.bet; if (!b || b.act !== G.act || b.ep !== G.ep) return; G.bet = null;
  if (G.deaths === b.d0) { addPate(45); return 'You made it, bro. Forty-five pate. I hate paying out. I hate it, bro.'; }
  return "You died, bro. Brick's Lines thanks you for your business.";
}

// ---------- every frame of play ----------
function upExtras() {
  if (X.L !== G.L) exBuild();
  const p = G.p; if (!p) return;
  // Zeke's own moments: dust when he runs, a squash when he lands hard, a mouth when he's left alone
  const still = p.ground && Math.abs(p.vx) < 0.2 && !p.dead && !held.left && !held.right;
  X.idle = still ? X.idle + 1 : 0;
  if (X.idle === 300 || (X.idle > 300 && (X.idle - 300) % 720 === 0)) {
    const th = EP().theme, pool = (ZQUIP[th] || []).concat(ZQUIP.all);
    exSay(X.zref, pick(pool), 200); X.quips++;
    if (X.quips === 1) { const e = exNearest(260); if (e && e.d.idle) setTimeout0(() => exSay(e, pick(e.d.idle)), 110); }
  }
  if (!p.dead) {
    if (p.ground && !X.pg && X.pvy > 4.6) { X.sq = 8; dust(p.x, p.y, X.pvy > 7 ? 7 : 4); scareAt(p.x, p.y, 90); }
    if (p.ground && Math.abs(p.vx) > 1.9 && T % 9 === 0) part(p.x - p.f * 4, p.y - 1, { k: 'dust', vx: -p.f * 0.5, vy: -0.35, life: 18, max: 18, r: rand(1.4, 2.4), c: DUSTC[EP().theme] || '#f4e8d0' });
  }
  X.pg = p.ground; X.pvy = p.vy; if (X.sq > 0) X.sq--;
  X.zref.x = p.x; X.zref.y = p.y; X.zref.h = 32;
  // the cast
  X.talkTo = null;
  for (const e of X.ex) {
    e.t++; if (e.cd > 0) e.cd--; if (e.hop > 0) e.hop--; if (e.wince > 0) e.wince--;
    const dx = p.x - e.x, ad = Math.abs(dx), dy = Math.abs(p.y - e.y);
    const chat = (e.tk && !e.tk.done) || (e.mate && e.mate.tk && !e.mate.tk.done);
    e.f = chat && ad > 50 && e.mate ? (e.mate.x < e.x ? -1 : 1) : ad < 230 && !p.dead ? (dx < 0 ? -1 : 1) : (e.t % 400 < 200 ? e.f0 : -e.f0);
    if (p.dead || G.st !== 'play') continue;
    if (e.d.who === 'gary' && G.act >= 2 && ad < 80 && dy < 80 && !(G.garySaid && G.garySaid[G.ep])) { // once an episode
      (G.garySaid = G.garySaid || {})[G.ep] = 1; e.met = 1; e.cd = 600; if (e.mate) e.mate.cd = 600;
      X.bubs = X.bubs.filter(b => b.ref !== e.mate && (!e.mate || b.ref !== e.mate));
      exSay(e, GARY_SAYS[G.ep % GARY_SAYS.length], 300); word('GARY SAYS SOMETHING', e.x, e.y - 64, COL.gary); sfx.stamp(); G.shake = 2;
      continue;
    }
    if (!e.used && FAVOR[e.d.who] && ad < 30 && dy < 34 && p.ground && (!X.talkTo || ad < Math.abs(p.x - X.talkTo.x))) X.talkTo = e;
    if (e.talk && !e.tk && ad < 210 && dy < 110) { e.tk = { i: 0, t: 0 }; e.met = 1; e.cd = 9999; }
    if (e.tk && !e.tk.done) {
      const k = e.tk; k.t++;
      if (k.t % 150 === 1) { const [who, line] = e.talk[k.i], sp = who === e.d.who ? e : e.mate; exSay(sp, line, 145); k.i++; if (k.i >= e.talk.length) { k.done = 1; e.cd = 600; } }
      continue;
    }
    if (!e.met && ad < 96 && dy < 100) { e.met = 1; exSay(e, pick(e.d.near)); e.cd = 420; }
    else if (e.d.fast && e.cd === 0 && ad < 64 && dy < 60 && Math.abs(p.vx) > 2.3) { exSay(e, pick(e.d.fast)); e.cd = 600; }
    else if (e.cd === 0 && ad < 120 && X.idle > 180) { exSay(e, pick(e.d.idle || e.d.near)); e.cd = 900; }
  }
  X.deaths = G.deaths - (X.d0 || 0); upLinda();
  { const e = X.talkTo; if (e && (hit.down || (hit.btn && !p.btn)) && !p.dead && G.st === 'play') { e.used = 1; e.met = 1; if (e.tk) e.tk.done = 1; if (e.mate && e.mate.tk) e.mate.tk.done = 1; e.cd = 500; FAVOR[e.d.who](e); } }
  if (p.dead && !X.dead) { // somebody saw that
    X.dead = 1; const e = exNearest(300);
    if (e) { exSay(e, pick(e.d.die)); e.wince = 70; e.cd = 300; }
    scareAt(p.x, p.y, 120);
  }
  if (!p.dead) X.dead = 0;
  if (G.J > X.lastJ) { // and somebody saw THAT
    let said = 0;
    for (const e of X.ex) if (Math.hypot(e.x - p.x, e.y - p.y) < 340) { e.hop = 48; if (!said) { exSay(e, pick(e.d.yay)); said = 1; e.cd = 300; } }
  }
  X.lastJ = G.J;
  upCrowd();
  // the wildlife
  for (const c of X.cr) {
    c.t++;
    if (c.st === 'idle') {
      if (Math.abs(p.x - c.x) < 46 && Math.abs(p.y - c.y) < 40 && !p.dead) scare(c, p.x);
      else if (c.k === 'hen' || c.k === 'bug') { if (c.t % 160 < 40) { c.x += c.f * 0.25; } if (c.t % 160 === 120) c.f = -c.f; }
      else if (c.k === 'pigeon' || c.k === 'gull') { if (c.t % 200 === 150) { c.f = -c.f; c.hopT = 10; } if (c.hopT > 0) { c.hopT--; c.x += c.f * 0.5; } }
    } else {
      c.x += c.vx; c.y += c.vy;
      if (c.k === 'rat' || c.k === 'bug') { c.a -= 0.012; }
      else { c.vy = Math.max(c.vy - 0.04, -3); c.a -= 0.008; }
    }
  }
  X.cr = X.cr.filter(c => c.a > 0);
  for (const b of X.bubs) b.t++;
  X.bubs = X.bubs.filter(b => b.t < b.dur);
}
// small timers that don't outlive the act
const XT = [];
function setTimeout0(fn, n) { XT.push({ fn, n, L: G.L }); }
function upXT() { for (const t of XT) if (--t.n <= 0) { if (t.L === G.L) t.fn(); t.done = 1; } for (let i = XT.length - 1; i >= 0; i--) if (XT[i].done) XT.splice(i, 1); }
function scare(c, fromX) {
  c.st = 'flee'; const away = c.x < fromX ? -1 : 1; c.f = away;
  if (c.k === 'rat' || c.k === 'bug') { c.vx = away * rand(2.6, 3.6); c.vy = 0; if (hsh(c.x) > 0.7) tone(2400, 0.03, { vol: 0.02 }); }
  else { c.vx = away * rand(1.6, 2.6); c.vy = c.k === 'hen' ? -1.6 : rand(-2.6, -1.8); tone(1700 + rand(0, 600), 0.05, { vol: 0.025 }); if (c.k === 'hen') part(c.x, c.y - 4, { k: 'paper', vx: rand(-1, 1), vy: -1, life: 30, max: 30, r: 1.4, c: '#fff8ec', vr: 0.2 }); }
}
function scareAt(x, y, r) { for (const c of X.cr) if (c.st === 'idle' && Math.abs(c.x - x) < r && Math.abs(c.y - y) < 60) scare(c, x); }
// for draw.js: Zeke stretches going up and squashes coming down
function exSquash() {
  const p = G.p; if (!p || p.dead) return [1, 1];
  if (X.sq > 0) { const s = X.sq / 8; return [1 + 0.24 * s, 1 - 0.2 * s]; }
  if (!p.ground && p.vy < -3.5) return [0.9, 1.1];
  if (!p.ground && p.vy > 5) return [0.94, 1.06];
  return [1, 1];
}

// ---------- drawing the cast (world space, behind the tiles) ----------
function drawCast(who, x, y, f, o = {}) {
  if (HEROES[who]) return drawHero(who, x, y, f, o);
  const [legs, shoe] = XLEGS[who] || ['#4a4a56', '#2a2a30'], air = o.air;
  cx.save(); cx.translate(x, y); cx.scale(f, 1);
  if (!air) paper(EL(0, 0, 8, 1.7), 'rgba(40,20,30,.22)', { sh: 0, line: 0 });
  limb(-2, -10, air ? 0.5 : 0, 9, 3.8, legs, 'shoe', shoe); limb(2, -10, air ? -0.6 : 0, 9, 3.8, legs, 'shoe', shoe);
  limb(-5, -17, air ? -2.2 : 0.1, 7, 3, COL[who] || '#888', 'hand');
  if (PEOPLE[who]) drawPersonTop(who);
  else bust(who, 0, -16, 0.5);
  limb(5, -17, air ? -2.6 : -0.1, 7, 3, COL[who] || '#888', 'hand');
  if (o.hurt) { cx.fillStyle = '#8fd0e6'; cx.beginPath(); cx.arc(5, -26, 1.3, 0, 7); cx.fill(); }
  cx.restore();
}
function drawExtras() {
  if (X.L !== G.L) return;
  const z = G.zoom || 1, l = G.cam.x - 60, r = G.cam.x + VW / z + 60;
  for (const q of X.props || []) { if (q.x < l - 40 || q.x > r + 40) continue; drawProp(q); }
  for (const e of X.ex) { if (e.x < l || e.x > r) continue; drawExtra(e); }
  drawLinda();
  for (const c of X.cr) { if (c.x < l || c.x > r) continue; drawCritter(c); }
}
function drawExtra(e) {
  const d = e.d, p = G.p, hop = e.hop > 0 ? Math.abs(Math.sin(e.hop * 0.26)) * 5 : 0, bob = Math.sin(e.t * 0.05) * 0.4;
  let x = e.x, y = e.y + 2 - hop + bob;
  const o = { ph: 0, air: hop > 1.5, hurt: e.wince > 0 };
  if (d.act === 'sit') { paper(RR(x - 9, e.y - 8, 18, 10, 1.5), '#a8784a', { sh: 1 }); cx.strokeStyle = 'rgba(60,30,20,.5)'; cx.lineWidth = 0.6; cx.beginPath(); cx.moveTo(x - 9, e.y - 3); cx.lineTo(x + 9, e.y - 3); cx.stroke(); y -= 8; }
  if (d.act === 'beep') { y -= 6 + Math.sin(e.t * 0.08) * 3; o.air = true; }
  if (d.act === 'light') { // the light follows you
    const hx = x + e.f * 7, hy = y - 17, tx = Math.abs(p.x - x) < 260 && !p.dead ? p.x : x + e.f * 120, ty = Math.abs(p.x - x) < 260 && !p.dead ? p.y - 12 : y - 30;
    const a = Math.atan2(ty - hy, tx - hx), L = 150;
    cx.fillStyle = 'rgba(255,240,180,.13)'; cx.beginPath(); cx.moveTo(hx, hy); cx.lineTo(hx + Math.cos(a - 0.22) * L, hy + Math.sin(a - 0.22) * L); cx.lineTo(hx + Math.cos(a + 0.22) * L, hy + Math.sin(a + 0.22) * L); cx.fill();
  }
  drawCast(d.who, x, y, e.f, o);
  const hx = x + e.f * 7, hy = y - 13;
  if (d.baby) { // Saphhy: adorable, or RAGE MODE
    const rage = e.t % 720 > 630 || (e.wince > 0), sh = rage ? rand(-0.6, 0.6) : 0, bx = x - e.f * 6 + sh, by = y - 16;
    paper(RR(bx - 3, by - 1, 6, 6, 2.5), '#f8c8d8', { sh: 0.5, line: 0.5 }); paper(CI(bx, by - 3.5, 3.2), rage ? '#f08070' : SKIN, { sh: 0, line: 0.5 });
    paper(CI(bx - 0.6, by - 7, 1), '#6a3a2a', { sh: 0, line: 0.3 }); cx.fillStyle = INK; cx.fillRect(bx - 1.6, by - 4, 0.8, 0.8); cx.fillRect(bx + 0.8, by - 4, 0.8, 0.8);
    if (rage) { cx.beginPath(); cx.ellipse(bx, by - 1.8, 1.1, 0.9, 0, 0, 7); cx.fill(); text('WAAAH', bx + rand(-1, 1), by - 9 + rand(-1, 1), { size: 6, f: FT, al: 'center', c: '#e83a3a', out: 1.4, oc: '#fff' }); }
  }
  switch (d.act) {
    case 'stall': {
      paper(RR(x - 17, e.y - 13, 34, 4, 1), '#a8784a', { sh: 1 });
      paper(RR(x - 15, e.y - 9, 30, 10, 1), '#f4ead8', { sh: 1 }); for (let i = 0; i < 5; i++) { cx.fillStyle = i % 2 ? '#d83a3a' : '#f4ead8'; cx.fillRect(x - 15 + i * 6, e.y - 9, 6, 4); }
      for (let i = 0; i < 5; i++) paper(CI(x - 12 + i * 6, e.y - 15, 2.3), ['#3a8a3a', '#e8503a', '#ffd23a', '#3a8a3a', '#e8503a'][(i + e.x) % 5], { sh: 0.5, line: 0.5 });
      paper(RR(x + 25, e.y - 22, 2, 22, 1), '#8a6a4a', { sh: 0.6 });
      cx.save(); cx.translate(x + 26, e.y - 26); cx.rotate(Math.sin(e.t * 0.03) * 0.04); paper(RR(-15, -6, 30, 11, 2), '#fff6e0', { sh: 1 }); text(d.sign, 0, 2.5, { size: 6, f: FT, al: 'center', c: '#c83838' }); cx.restore();
      break;
    }
    case 'sign': {
      const sx = x + e.f * 8, sw = Math.sin(e.t * (e.hop ? 0.4 : 0.06)) * (e.hop ? 0.18 : 0.06);
      cx.save(); cx.translate(sx, y - 12); cx.rotate(sw);
      paper(RR(-1, -34, 2.2, 34, 1), '#8a6a4a', { sh: 0.6 });
      cx.font = `6.5px ${FT}`; const w = Math.max(30, cx.measureText(d.sign).width + 8);
      paper(RR(-w / 2, -46, w, 13, 2), '#fff6e0', { sh: 1.2 }); text(d.sign, 0, -37, { size: 6.5, f: FT, al: 'center', c: COL[d.who] || '#c83838' });
      cx.restore(); break;
    }
    case 'phone': {
      paper(RR(hx - 2, y - 24, 4.4, 7, 1), '#1a1a20', { sh: 0.5, line: 0.5 }); cx.fillStyle = 'rgba(160,220,255,.8)'; cx.fillRect(hx - 1.2, y - 23.2, 2.8, 5.2);
      if ((T >> 4) % 2) { cx.fillStyle = '#ff2a2a'; cx.beginPath(); cx.arc(hx - 3, y - 30, 1.4, 0, 7); cx.fill(); }
      text('LIVE', hx + 3, y - 28.6, { size: 5, f: FT, al: 'center', c: '#ff4a4a', out: 1.2, oc: '#fff' });
      for (let i = 0; i < 3; i++) { const k = (e.t + i * 40) % 120; if (k < 80) { cx.globalAlpha = 1 - k / 80; text(['W', 'lol', '<3', 'J?', 'L', 'omg'][(Math.floor((e.t + i * 40) / 120) + i) % 6], hx + 4 + i * 3, y - 30 - k * 0.3, { size: 5.5, f: FT, c: ['#ff7ad8', '#8ff8ff', '#ffd23a'][i], out: 1 }); cx.globalAlpha = 1; } }
      break;
    }
    case 'clip': {
      paper(RR(hx - 3, hy - 6, 6.4, 8, 1), '#c8a070', { sh: 0.6, line: 0.6 }); cx.fillStyle = '#fff6e0'; cx.fillRect(hx - 2.2, hy - 4.4, 4.8, 5.6); cx.fillStyle = '#888'; cx.fillRect(hx - 1.2, hy - 6.6, 2.6, 1.4);
      const k = e.t % 150; if (k < 70) { cx.globalAlpha = 1 - k / 70; text(String(4400 + Math.floor(e.t / 150) % 99), hx, hy - 12 - k * 0.25, { size: 5.5, f: FT, al: 'center', c: '#fff', out: 1.2 }); cx.globalAlpha = 1; }
      break;
    }
    case 'mop': {
      const mx = x + e.f * 9 + Math.sin(e.t * 0.09) * 4;
      cx.strokeStyle = '#a8784a'; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(x + e.f * 5, y - 16); cx.lineTo(mx, e.y - 1); cx.stroke();
      paper(EL(mx, e.y - 0.5, 4.5, 1.8), '#d8d0b8', { sh: 0.5, line: 0.6 });
      if (e.t % 40 === 0) part(mx, e.y - 1, { k: 'bub', vx: rand(-0.3, 0.3), vy: -0.4, life: 30, max: 30, r: 1.2, c: 'rgba(140,200,230,.8)' });
      break;
    }
    case 'pad': {
      paper(RR(hx - 2.5, hy - 5, 5.4, 6.6, 0.8), '#fff', { sh: 0.5, line: 0.6 }); cx.fillStyle = '#888'; for (let i = 0; i < 3; i++) cx.fillRect(hx - 1.6, hy - 3.6 + i * 1.6, 3.6, 0.5);
      if (e.hop > 0) for (let i = 0; i < 3; i++) text('★', x - 8 + i * 8, y - 40 - (48 - e.hop) * 0.3, { size: 7, al: 'center', c: '#ffd23a', out: 1.5 });
      break;
    }
    case 'bag': { // holding it for a friend
      paper(RR(hx - 2.6, hy - 1, 5.6, 6, 1), '#c8a070', { sh: 0.5, line: 0.5 }); cx.strokeStyle = 'rgba(90,60,30,.6)'; cx.lineWidth = 0.4; cx.beginPath(); cx.moveTo(hx - 2.6, hy + 0.6); cx.lineTo(hx + 3, hy + 0.6); cx.stroke();
      if (e.t % 260 < 16) text('*sniff*', x, y - 38, { size: 6, f: FT, al: 'center', c: '#6a9a3a', out: 1.4, oc: '#fff' });
      break;
    }
    case 'mic': { // a podcast, in progress
      const mx = x + e.f * 10; paper(RR(mx - 0.8, e.y - 20, 1.6, 20, 0.8), '#4a4a5a', { sh: 0.5 }); paper(EL(mx, e.y - 22.5, 2.6, 3.6), '#2a2a30', { sh: 0.5, line: 0.5 });
      if (d.sign) { cx.save(); cx.translate(x - e.f * 14, e.y - 6); paper(RR(-12, -6, 24, 9, 1.5), '#2a2a30', { sh: 0.8 }); text(d.sign, 0, 0.6, { size: 4.6, f: FT, al: 'center', c: (T >> 4) % 2 ? '#ff4a4a' : '#ffb0a0' }); cx.restore(); }
      break;
    }
    case 'ring': { // a ring light and a phone; the face rating
      const rx = x + e.f * 14, ry = y - 24; cx.strokeStyle = 'rgba(255,255,250,.9)'; cx.lineWidth = 2; cx.beginPath(); cx.arc(rx, ry, 7, 0, 7); cx.stroke();
      cx.fillStyle = 'rgba(255,255,240,.10)'; cx.beginPath(); cx.arc(rx, ry, 18, 0, 7); cx.fill(); paper(RR(rx - 0.6, ry + 7, 1.2, e.y - ry - 7, 0.5), '#8a8a96', { sh: 0 });
      if (Math.abs(p.x - x) < 160 && !p.dead) text(String(3 + (Math.floor(e.t / 200) % 3)) + '/10', x, y - 44, { size: 6.5, f: FT, al: 'center', c: '#a8a8d0', out: 1.4, oc: '#fff' });
      break;
    }
    case 'beep': if (e.t % 30 === 0) part(x + rand(-6, 6), y - 4, { k: 'dust', vx: rand(-0.5, 0.5), vy: 0.6, life: 16, max: 16, r: 1, c: '#ffd23a' }); break;
  }
}
function drawCritter(c) {
  cx.save(); cx.translate(c.x, c.y); cx.scale(c.f, 1); cx.globalAlpha = Math.max(0, Math.min(1, c.a));
  const fly = c.st === 'flee' && c.k !== 'rat' && c.k !== 'bug', flap = Math.sin(c.t * 0.9) * 3;
  if (c.k === 'hen') {
    const peck = c.st === 'idle' && c.t % 120 > 100;
    paper(EL(0, -4.5, 4.6, 3.6), '#fff8ec', { sh: 0.6, line: 0.6 });
    paper(CI(peck ? 4.6 : 3.6, peck ? -3 : -8, 2.2), '#fff8ec', { sh: 0, line: 0.6 }); paper(EL(peck ? 4.4 : 3.4, peck ? -5 : -10.4, 1.2, 0.9), '#e83a3a', { sh: 0, line: 0 });
    paper(PL([peck ? 6.4 : 5.5, peck ? -3 : -8, peck ? 7.8 : 7, peck ? -2.2 : -7.4, peck ? 6.4 : 5.5, peck ? -2 : -7]), '#f0a020', { sh: 0, line: 0.4 });
    if (fly) { paper(EL(-1, -6, 3.5, 1.4 + Math.abs(flap) * 0.4), '#f0e8d8', { sh: 0, line: 0.5 }); }
    else { cx.strokeStyle = '#d89a30'; cx.lineWidth = 0.7; cx.beginPath(); cx.moveTo(-1, -1.5); cx.lineTo(-1, 0); cx.moveTo(1.5, -1.5); cx.lineTo(1.5, 0); cx.stroke(); }
  } else if (c.k === 'pigeon' || c.k === 'gull') {
    const col = c.k === 'gull' ? '#f4f4f0' : '#8a90a0';
    paper(EL(0, -3.6, 3.8, 2.6), col, { sh: 0.5, line: 0.6 }); paper(CI(3.2, -6, 1.8), c.k === 'gull' ? '#fff' : '#6a7080', { sh: 0, line: 0.5 });
    cx.fillStyle = '#f0a020'; cx.fillRect(4.6, -6.2, 1.8, 0.9);
    if (fly) { cx.strokeStyle = col; cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(-3, -4); cx.lineTo(-1, -4 - flap - 2); cx.lineTo(1.5, -4); cx.stroke(); }
    else if (c.k === 'pigeon') { cx.fillStyle = '#58b080'; cx.fillRect(1.2, -5, 1.6, 1.4); }
  } else if (c.k === 'rat') {
    const run = c.st === 'flee' ? Math.sin(c.t * 1.2) : 0;
    paper(EL(0, -2.4 - Math.abs(run) * 0.5, 4, 2.3), '#7a6a6a', { sh: 0.5, line: 0.6 }); paper(CI(3.6, -2.8, 1.5), '#7a6a6a', { sh: 0, line: 0.5 }); paper(CI(3, -4.4, 0.9), '#c89898', { sh: 0, line: 0.4 });
    cx.strokeStyle = '#c89898'; cx.lineWidth = 0.6; cx.beginPath(); cx.moveTo(-4, -2); cx.quadraticCurveTo(-8, -1 + run * 2, -9, -4); cx.stroke();
    cx.fillStyle = '#ff6a6a'; cx.fillRect(4.2, -3.4, 0.7, 0.7);
  } else { // a bug, which in the Data Center is also a bug
    const g = (c.t >> 3) % 9 === 0;
    if (g) { cx.fillStyle = 'rgba(255,60,200,.6)'; cx.fillRect(-3, -3.6, 6, 3); cx.fillStyle = 'rgba(60,240,255,.6)'; cx.fillRect(-2, -3, 6, 3); }
    paper(EL(0, -2, 2.8, 2), '#2a3a2a', { sh: 0.4, line: 0.5 }); cx.fillStyle = '#58d8b0'; cx.fillRect(-0.4, -3.6, 0.8, 3.2);
    cx.strokeStyle = '#2a3a2a'; cx.lineWidth = 0.5; cx.beginPath(); for (const lx of [-1.5, 0, 1.5]) { cx.moveTo(lx, -1); cx.lineTo(lx + Math.sin(c.t * 0.6 + lx) * 0.8, 0.4); } cx.stroke();
  }
  cx.restore(); cx.globalAlpha = 1;
}
// speech bubbles (world space, over everything in the world)
function drawExBubbles() {
  // lay them out first: a bubble that would sit on another one, or on Zeke, steps up out of the way (and eases there)
  const p = G.p, placed = p && !p.dead ? [{ x: p.x - 9, y: p.y - (p.h || 24) - 6, w: 18, h: (p.h || 24) + 6 }] : [];
  const z = G.zoom || 1, l = G.cam.x + 4, rr = G.cam.x + VW / z - 4, top = G.cam.y + 4;
  const list = X.bubs.filter(b => b.ref).sort((a, b) => (b.ref.y - a.ref.y) || (a.ref.x - b.ref.x));
  for (const b of list) {
    const r = b.ref;
    if (!b.lines) b.lines = wrap(b.s, 104, 7.5);
    cx.font = `7.5px ${FB}`; b.W = Math.max(...b.lines.map(l => cx.measureText(l).width)) + 10; b.H = b.lines.length * 8.5 + 6;
    b.ax = r.x; b.ay = r.y - (r.h || 34) - 6 - (r.hop > 0 ? Math.abs(Math.sin(r.hop * 0.26)) * 5 : 0);
    b.bx = Math.max(l, Math.min(rr - b.W, b.ax - b.W / 2));
    let y = Math.max(top + b.H, b.ay);
    for (let n = 0; n < 6; n++) { const o = placed.find(q => b.bx < q.x + q.w && b.bx + b.W > q.x && y - b.H < q.y + q.h && y > q.y); if (!o) break; y = o.y - 2; }
    if (y - b.H < top) y = top + b.H; // never off the top of the screen
    const want = Math.max(0, Math.max(top + b.H, b.ay) - y); b.ly = b.ly == null ? want : b.ly + (want - b.ly) * 0.25;
    b.by = Math.max(top + b.H, b.ay) - b.ly; placed.push({ x: b.bx, y: b.by - b.H, w: b.W, h: b.H });
  }
  for (const b of list) {
    const { W, H, ax, ay, bx } = b, ayc = b.by;
    const pop = Math.min(1, b.t / 8) * (b.t > b.dur - 12 ? (b.dur - b.t) / 12 : 1), sc = 0.6 + 0.4 * Math.min(1, b.t / 8);
    cx.save(); cx.globalAlpha = Math.max(0, pop); cx.translate(ax, ay); cx.scale(sc, sc); cx.translate(-ax, -ay);
    const tail = Math.abs(ayc - ay) < 1 && ax > bx + 4 && ax < bx + W - 4;
    if (!tail && ayc < ay - 4) { cx.strokeStyle = 'rgba(42,22,36,.45)'; cx.lineWidth = 0.8; cx.setLineDash([2, 2]); cx.beginPath(); cx.moveTo(Math.max(bx + 6, Math.min(bx + W - 6, ax)), ayc); cx.lineTo(ax, ay + 2); cx.stroke(); cx.setLineDash([]); }
    paper(() => { cx.beginPath(); rrp(bx, ayc - H, W, H, 5); if (tail) { cx.moveTo(ax - 3, ay - 1); cx.lineTo(ax + 1, ay + 5); cx.lineTo(ax + 4, ay - 1); } }, '#fffdf6', { sh: 1.2, line: 0.9 });
    cx.fillStyle = b.c; cx.fillRect(bx + 3, ayc - H + 3, 2, H - 6);
    b.lines.forEach((l2, i) => text(l2, bx + 7, ayc - H + 10.5 + i * 8.5, { size: 7.5, c: INK }));
    cx.restore();
  }
  cx.globalAlpha = 1;
  const k = X.talkTo; if (k && G.st === 'play' && !k.used) { const bob = Math.abs(Math.sin(T * 0.12)) * 1.5; paper(RR(k.x - (INPUT === 'touch' ? 20 : 14), k.y + 4 - bob, INPUT === 'touch' ? 40 : 28, 11, 3), '#ffd23a', { sh: 1 }); text(INPUT === 'touch' ? 'PRESS: TALK' : '↓ TALK', k.x, k.y + 12 - bob, { size: 6.5, f: FT, al: 'center', c: INK }); }
}

// ---------- weather and the back of the shot (screen space, behind the world) ----------
const AMB = {
  farm: { n: 14, vx: 0.22, vy: 0.16, wob: 8, d: (x, y, i, s) => { cx.save(); cx.translate(x, y); cx.rotate(T * 0.03 * (s - 0.5) + i); paper(EL(0, 0, 2.6, 1.2), ['#8cc674', '#e8a03a', '#d86a3a', '#b5dc94'][i % 4], { sh: 0, line: 0.4 }); cx.restore(); } },
  gas: { n: 9, vx: 0.45, vy: 0.04, wob: 4, d: (x, y, i, s) => { cx.save(); cx.translate(x, y); cx.rotate(T * 0.05 * (s - 0.3) + i); cx.fillStyle = 'rgba(250,248,236,.7)'; cx.fillRect(-2.5, -1.6, 5, 3.2); cx.fillStyle = 'rgba(120,120,130,.6)'; cx.fillRect(-1.6, -0.6, 3.2, 0.4); cx.restore(); } },
  sewer: { n: 16, vx: 0.02, vy: -0.32, wob: 3, d: (x, y, i, s) => { cx.strokeStyle = `rgba(150,210,120,${0.25 + s * 0.35})`; cx.lineWidth = 0.7; cx.beginPath(); cx.arc(x, y, 1 + s * 2.4, 0, 7); cx.stroke(); } },
  hall: { n: 20, vx: 0.05, vy: 0.36, wob: 6, d: (x, y, i, s) => { cx.save(); cx.translate(x, y); cx.rotate(T * 0.08 * (s - 0.5) + i); cx.fillStyle = ['#e84040', '#fff', '#3a64a8', '#ffd23a', '#8a78d8'][i % 5]; cx.fillRect(-1.8, -1, 3.6, 2); cx.restore(); } },
  dome: { n: 22, vx: 0.06, vy: -0.05, wob: 5, d: (x, y, i, s) => { cx.fillStyle = `rgba(255,236,190,${0.25 + 0.3 * Math.sin(T * 0.05 + i)})`; cx.beginPath(); cx.arc(x, y, 0.8 + s, 0, 7); cx.fill(); } },
  pipes: { n: 12, vx: 0.08, vy: -0.4, wob: 7, d: (x, y, i, s) => { cx.fillStyle = `rgba(240,230,240,${0.05 + s * 0.06})`; cx.beginPath(); cx.arc(x, y, 6 + s * 10, 0, 7); cx.fill(); if (i % 4 === 0) { cx.fillStyle = '#ffb84a'; cx.fillRect(x + 4, y + 9, 1, 1); } } },
  data: { n: 20, vx: 0, vy: -0.45, wob: 0, d: (x, y, i, s) => { text(hsh(i + Math.floor(T / 20)) > 0.5 ? '1' : '0', x, y, { size: 5 + s * 3, f: FT, c: `rgba(88,216,176,${0.2 + s * 0.4})` }); } },
};
function drawAmbient(th, camx, camy) {
  const M = AMB[th || 'farm']; if (!M) return;
  const W = VW + 40, H = VH + 40;
  for (let i = 0; i < M.n; i++) {
    const s = hsh(i * 13.1 + 3), s2 = hsh(i * 7.7 + 1), par = 0.55 + s * 0.4;
    let x = s2 * W * 3 - camx * par + T * M.vx * (0.5 + s) + Math.sin(T * 0.02 + i) * M.wob, y = s * H * 3 + T * M.vy * (0.5 + s2) - camy * par * 0.6;
    x = ((x % W) + W) % W - 20; y = ((y % H) + H) % H - 20;
    M.d(x, y, i, s);
  }
}
// things moving in the back of the shot
const DRIVE = {
  farm: { k: 'wagon', w: 54, who: 'gary', lines: ['(Gary drives the hay wagon past. Gary waves.)', '(Gary is moving hay. Gary is always moving hay.)'] },
  gas: { k: 'yukon', w: 60, who: 'trish', lines: ['I AM TURNING THIS AROUND.', 'IS THAT A CAMERA.', 'DIANE. DIANE. PICK UP.'], honk: 1 },
  sewer: { k: 'raft', w: 50, who: 'brick', lines: ['Bro, who flushed.', 'Supervising the current, bro.', 'Drain Daddies. On the water. Half up front.'] },
  hall: { k: 'float', w: 56, who: 'glenn', lines: ['GLENN AGAIN. GLENN AGAIN AGAIN.', 'Wave to the float! I am the float!'] },
  dome: { k: 'car', w: 54, who: 'vern', lines: ['The Dome. No parking. One star.', 'I am driving away from this. Slowly.'] },
  data: { k: 'fly', w: 20, who: 'cache', lines: ['Bzzt. Running late. Bzzt.', 'Bzzt. Defragmenting. Do not watch.'] },
};
function upDrive() {
  if (G.st !== 'play' || !G.L || G.L.run) return;
  const D = DRIVE[EP().theme]; if (!D) return;
  if (!X.drive) { if (--X.driveT <= 0) { const dir = Math.random() < 0.5 ? 1 : -1; X.drive = { D, dir, x: dir > 0 ? -90 : VW + 90, t: 0, line: pick(D.lines) }; X.driveT = 1500 + Math.floor(rand(0, 900)); if (D.honk) sfx.honk(); } return; }
  const d = X.drive; d.t++; d.x += d.dir * (D.k === 'fly' ? 2.2 : 1.05);
  if (d.x < -120 || d.x > VW + 120) X.drive = null;
}
function drawBGX(th, camx, camy) {
  // little moving parts in each backdrop
  if (th === 'farm' || !th) { // a windmill on the far hill, and a flock going over
    const wx = 610 - camx * 0.18, wy = 150 - camy * 0.18;
    if (wx > -40 && wx < VW + 40) {
      paper(PL([wx - 5, wy, wx + 5, wy, wx + 2.5, wy - 34, wx - 2.5, wy - 34]), '#e8e0d0', { sh: 1, line: 0.6 });
      cx.save(); cx.translate(wx, wy - 34); cx.rotate(T * 0.02); for (let i = 0; i < 4; i++) { cx.rotate(Math.PI / 2); paper(RR(-1.2, 0, 2.4, 16, 1), '#f4f0e6', { sh: 0, line: 0.5 }); } cx.restore();
      paper(CI(wx, wy - 34, 1.6), '#a8784a', { sh: 0, line: 0.4 });
    }
    const fk = (T % 2400); if (fk < 900) { const fx = -40 + fk * 0.6, fy = 60 + Math.sin(fk * 0.01) * 6; cx.strokeStyle = 'rgba(60,40,50,.55)'; cx.lineWidth = 0.9; for (let i = 0; i < 5; i++) { const bx = fx - Math.abs(i - 2) * 7, by = fy + Math.abs(i - 2) * 4 + i * 0.5, fl = Math.sin(T * 0.3 + i) * 1.4; cx.beginPath(); cx.moveTo(bx - 2.5, by - fl); cx.lineTo(bx, by); cx.lineTo(bx + 2.5, by - fl); cx.stroke(); } }
  } else if (th === 'gas') { // the neon flickers; a car goes by now and then
    const sx = 300 - camx * 0.8, gy = 205 - camy * 0.8; const fl = hsh(Math.floor(T / 7)) > 0.92 ? 0.2 : 1;
    for (const ox of [0, 1200]) { const x0 = sx + ox; if (x0 > -60 && x0 < VW + 60) { cx.fillStyle = `rgba(255,90,80,${0.16 * fl})`; cx.beginPath(); cx.arc(x0, gy - 100, 30, 0, 7); cx.fill(); paper(RR(x0 + 60, gy - 64, 22, 9, 2), '#2a2030', { sh: 0.6, line: 0.5 }); text('OPEN', x0 + 71, gy - 57.5, { size: 6.5, f: FT, al: 'center', c: fl < 1 ? '#5a3030' : '#ff6a5a' }); } }
    const ck = T % 900; if (ck < 520) { const x = -60 + ck * 1.1, y = gy - 4; cx.globalAlpha = 0.85; drawVehicle(x, y - 10, 40, 'car'); cx.globalAlpha = 1; cx.fillStyle = 'rgba(255,240,170,.18)'; cx.beginPath(); cx.moveTo(x + 40, y - 4); cx.lineTo(x + 90, y - 10); cx.lineTo(x + 90, y + 6); cx.fill(); }
  } else if (th === 'sewer') { // eyes in the dark that blink and are gone
    for (let i = 0; i < 4; i++) { const ex = ((i * 173 + 60 - camx * 0.45) % 560 + 560) % 560 - 40, ey = 120 + hsh(i) * 60 - camy * 0.45, open = (T + i * 97) % 260 < 200 && (T + i * 41) % 90 > 5; if (open) { cx.fillStyle = '#e8f07a'; cx.fillRect(ex, ey, 1.6, 1.2); cx.fillRect(ex + 4, ey, 1.6, 1.2); } }
  } else if (th === 'hall') { // searchlights for the candidate
    for (let i = 0; i < 2; i++) { const a = -Math.PI / 2 + Math.sin(T * 0.012 + i * 2) * 0.55, bx = 120 + i * 260 - camx * 0.05, by = VH; cx.fillStyle = 'rgba(255,250,220,.07)'; cx.beginPath(); cx.moveTo(bx, by); cx.lineTo(bx + Math.cos(a - 0.06) * 400, by + Math.sin(a - 0.06) * 400); cx.lineTo(bx + Math.cos(a + 0.06) * 400, by + Math.sin(a + 0.06) * 400); cx.fill(); }
  } else if (th === 'dome') { // the press, down in the town, flashing away
    for (let i = 0; i < 5; i++) { const k = (T + i * 53) % 170; if (k < 6) { const fx = ((i * 97 + 30 - camx * 0.08) % 500 + 500) % 500, fy = 238 + hsh(i) * 10; cx.fillStyle = `rgba(255,255,255,${1 - k / 6})`; cx.beginPath(); cx.arc(fx, fy, 3 - k * 0.3, 0, 7); cx.fill(); } }
  } else if (th === 'pipes') { // the big pipes let off steam
    const m2 = camx * 0.6;
    for (let wx = Math.floor((m2 - 80) / 240) * 240; wx < m2 + VW + 80; wx += 240) { const sx = wx - m2, k = (T + wx) % 300; if (k < 60) for (let j = 0; j < 3; j++) { cx.fillStyle = `rgba(250,240,240,${0.25 * (1 - k / 60)})`; cx.beginPath(); cx.arc(sx + 14 + k * 0.6 + j * 5, 100 - k * 0.4 - j * 3, 4 + k * 0.15, 0, 7); cx.fill(); } }
  } else if (th === 'data') { // a status bar that never finishes
    const w = 120, pr = ((T * 0.2) % (w - 8)), x0 = VW - w - 20 - (camx * 0.05) % 40, y0 = 18;
    paper(RR(x0, y0, w, 9, 2), '#10182a', { sh: 0.6, line: 0.5 }); cx.fillStyle = '#58d8b0'; cx.fillRect(x0 + 2, y0 + 2, Math.min(w - 4, pr), 5); text(pr > w - 12 ? '99%' : Math.floor(pr / (w - 8) * 99) + '%', x0 + w + 4, y0 + 7.5, { size: 6, f: FT, c: '#58d8b0' });
  }
  // and whoever is driving past
  const d = X.drive; if (!d || d.D !== DRIVE[th]) return;
  const D = d.D, z = 0.72;
  let y = th === 'gas' ? 205 - camy * 0.8 - 18 : th === 'hall' ? 205 - camy * 0.8 - 16 : th === 'sewer' ? 176 - camy * 0.6 : th === 'data' ? 70 + Math.sin(d.t * 0.06) * 8 : th === 'dome' ? 226 - camy * 0.1 : 196 - camy * 0.5;
  cx.save(); cx.translate(d.x, y); cx.scale(z * d.dir, z);
  if (th === 'sewer') { cx.fillStyle = 'rgba(90,140,90,.5)'; cx.fillRect(-200, 6, 400, 5); }
  if (D.k === 'fly') drawHero('cache', 0, 8, 1, { air: true });
  else { drawVehicle(-D.w / 2, -6, D.w, D.k); if (D.k === 'wagon') { cx.save(); cx.scale(1, 1); drawHero('gary', -4, -4, 1, { ph: 0 }); cx.restore(); } }
  cx.restore();
  if (d.t > 40 && d.t < 260) { // a shout from the back
    const s = d.line, sx = d.x, sy = y - 24; cx.font = `6.5px ${FB}`; const w = Math.min(150, cx.measureText(s).width + 10);
    cx.globalAlpha = Math.min(1, (d.t - 40) / 10, (260 - d.t) / 14);
    const ls = wrap(s, w - 8, 6.5), H = ls.length * 7.5 + 5, bx = Math.max(4, Math.min(VW - w - 4, sx - w / 2));
    paper(() => { cx.beginPath(); rrp(bx, sy - H, w, H, 4); cx.moveTo(sx - 2, sy - 1); cx.lineTo(sx, sy + 4); cx.lineTo(sx + 3, sy - 1); }, 'rgba(255,253,246,.92)', { sh: 0.8, line: 0.7 });
    ls.forEach((l, i) => text(l, bx + 4, sy - H + 8.5 + i * 7.5, { size: 6.5, c: COL[D.who] ? INK : INK }));
    cx.globalAlpha = 1;
  }
}

// ---------- runs: the town at the roadside ----------
const RCHEER = {
  june: ['Run! Not through the produce!', 'Go, babe! Wipe your feet after!'], brick: ['Half up front, bro! GO!', 'I got the over, bro! RUN!'],
  vern: ['No running. Fine. Run.', 'Two stars for speed.'], mort: ["You're late, meat!", 'Faster! I sold that minute!'],
  gary: ['(Gary waves.)', '(Gary holds up a sign: GO.)'], trish: ["DON'T MAKE ME TURN THIS AROUND!", 'SAPHHY, WAVE. WAVE.'],
  volt: ['chat he is FAST', 'clip it clip it'], glenn: ['Vote on your way past!', 'My road! I paved it! Temporarily!'],
  kael: ['Forty-one. Forty-two.', 'You are early. Keep it.'], cache: ['Bzzt. Go. Bzzt.', 'Downloading speed. 99%.'],
  triston: ['*sniff* AURA!', 'Run for the aura!'], keith: ['Sorry! GO! Sorry!', 'We are live! Sorry!'],
  kyron: ['Source on that speed?', 'Is that a real time?'], scapula: ['Running face: a six.', 'Jawline under pressure: good.'],
};
function runCast(d, q) { // someone from the show at the side of the course: they wave as Zeke goes by, and stay out of his way
  const s = q.s; if (s < 0.12) return;
  const near = s > 0.7, f = -d.side, hop = near ? Math.abs(Math.sin(T * 0.12 + d.z)) * 3 : 0;
  cx.save(); cx.translate(q.x, q.y); cx.scale(s * 1.8, s * 1.8);
  drawCast(d.who, 0, -hop, f, { air: hop > 2 });
  cx.restore();
  if (s > 0.75 && s < 2.4) { // the bubble sits on the far side of them from the track
    const line = (RCHEER[d.who] || ['GO!'])[d.n % 2], y = q.y - 44 * s * 1.8 - 6;
    cx.font = `7.5px ${FB}`; const w = cx.measureText(line).width + 10, out = d.side > 0 ? q.x - 4 : q.x - w + 4, bx = Math.max(4, Math.min(VW - w - 4, out));
    cx.globalAlpha = Math.min(0.92, (s - 0.75) * 4);
    paper(() => { cx.beginPath(); rrp(bx, y - 12, w, 13, 4); cx.moveTo(q.x - 2, y); cx.lineTo(q.x, y + 4); cx.lineTo(q.x + 3, y); }, '#fffdf6', { sh: 0.8, line: 0.7 });
    text(line, bx + 5, y - 3, { size: 7.5, c: INK }); cx.globalAlpha = 1;
  }
}

// ---------- bosses: a crowd at the edge of the arena ----------
const BCHEER = ['GET IT!', 'OHHH!', 'HIT IT AGAIN!', 'That one counted!', 'Do it for the stand!', 'Again! AGAIN!'];
function exCrowd() {
  const L = G.L, A = L.arena; if (!A) return;
  const inFight = { 0: 'june', 4: 'glenn' }[G.ep]; // already in the fight
  const roster = (EXTRA[G.ep] || []).filter(d => !(G.hero && G.hero.who === d.who) && d.who !== inFight);
  const want = [A.x0 + 2, A.x1 - 3, A.x0 + 5], got = [];
  for (let i = 0; i < Math.min(3, roster.length); i++) {
    let x = want[i], y = -1; for (let k = 0; k < 8 && y < 0; k++) { y = exSpot(x); if (y < 0) x += i === 1 ? -1 : 1; }
    if (y < 0 || got.some(g => Math.abs(g - x) < 3)) continue; got.push(x);
    const e = exMake(roster[(i + G.ep) % roster.length], x * TS + 8, y * TS, i === 1 ? -1 : 1, G.ep * 9 + i); e.used = 1; e.met = 1; e.crowd = 1;
  }
}
function upCrowd() {
  const b = G.boss; if (!b || !X.ex.length) { X.bhp = null; return; }
  if (X.bhp != null && b.hp < X.bhp) { const e = pick(X.ex); e.hop = 48; for (const o of X.ex) if (o !== e) o.hop = 30; exSay(e, Math.random() < 0.5 ? pick(BCHEER) : pick(e.d.yay)); }
  if (b.st === 'dead' && !X.bdone) { X.bdone = 1; for (const o of X.ex) o.hop = 90; exSay(X.ex[0], pick(['WE DID IT!', 'THAT IS THE SHOW!', 'Roll credits! Roll them!'])); }
  X.bhp = b.hp;
}

// ---------- the act's receipt, reviewed by Vern ----------
const VERN_SAYS = ['', 'Would not recommend.', 'Two stars.', 'Adequate.', 'I have nothing to say. That is a compliment.', 'Five stars. Do not tell anyone. I will deny it.'];
function makeReceipt() {
  const a = G.a0 || { d: G.deaths, p: G.pateGot, jar: G.jar, t: T };
  const d = G.deaths - a.d, stars = Math.max(1, Math.min(5, 4 - d + (G.J >= 3 ? 1 : 0) + (d === 0 ? 1 : 0)));
  G.receipt = { title: EP().acts[G.act].title, d, pate: G.pateGot - a.p, J: G.J, jar: G.jar - a.jar, secs: Math.round((T - a.t) / 60), stars, ep: G.ep, act: G.act };
}
function drawReceipt() {
  const r = G.receipt; if (!r || r.ep !== G.ep || r.act !== G.act - 1 || G.st !== 'actcard') return;
  const k = Math.min(1, Math.max(0, (G.stT - 14) / 16)); if (!k) return;
  cx.save(); cx.translate(62, 280 - k * 100); cx.rotate(-0.07);
  const W = 104, H = 112;
  paper(() => { cx.beginPath(); cx.moveTo(-W / 2, -H / 2); cx.lineTo(W / 2, -H / 2); for (let i = 0; i <= 10; i++) cx.lineTo(W / 2 - i * W / 10, H / 2 + (i % 2 ? 0 : 3)); cx.closePath(); }, '#fffdf6', { sh: 2.5, line: 0.7 });
  const row = (l, v, y, c) => { text(l, -W / 2 + 7, y, { size: 6.5, f: FT, c: '#6a6a74' }); text(String(v), W / 2 - 7, y, { size: 6.5, f: FT, al: 'right', c: c || INK }); };
  text('GAS-N-GO', 0, -H / 2 + 11, { size: 9, f: FT, al: 'center', c: '#d83a3a' }); text('RECEIPT · REVIEWED BY VERN', 0, -H / 2 + 19, { size: 5, f: FT, al: 'center', c: '#8898a8' });
  text(r.title.toUpperCase().slice(0, 24), 0, -H / 2 + 29, { size: 5.5, f: FT, al: 'center', c: INK });
  cx.strokeStyle = 'rgba(42,29,40,.35)'; cx.setLineDash([2, 2]); cx.beginPath(); cx.moveTo(-W / 2 + 5, -H / 2 + 33); cx.lineTo(W / 2 - 5, -H / 2 + 33); cx.stroke(); cx.setLineDash([]);
  row('DEATHS', 'x' + r.d, -14, r.d ? '#c83838' : '#3a8a3a'); row('PATE', '+' + r.pate, -5); row('J TOKENS', r.J + ' / 3', 4, r.J >= 3 ? '#c89a10' : INK); row('SWEAR JAR', '+' + r.jar, 13); row('TIME', Math.floor(r.secs / 60) + ':' + String(r.secs % 60).padStart(2, '0'), 22);
  text('★★★★★'.slice(0, r.stars) + '☆☆☆☆☆'.slice(0, 5 - r.stars), 0, 36, { size: 11, al: 'center', c: '#e8a810' });
  wrap('"' + VERN_SAYS[r.stars] + '"', W - 12, 6, FB).forEach((l, i) => text(l, 0, 45 + i * 7, { size: 6, al: 'center', c: '#6a5a64' }));
  cx.restore();
}
