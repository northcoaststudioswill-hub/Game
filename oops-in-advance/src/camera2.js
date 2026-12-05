// OOPS IN ADVANCE: CAMERA TWO. One act in every episode where the network keeps sending notes.
// In the show, the writers' room drops notes into the middle of an episode ("[WRITERS' ROOM: ...]") and Hal says "Roll it, Gerald."
// Here the notes are about the camera. Halfway through a side-on act, Gerald swings round behind Zeke and the act carries on
// into the screen (a run), back to side-on, out of the screen with something chasing him (a chase), and back to side-on to finish.
// It is one act: one card, one save, three J tokens and three patch notes across all five pieces.
'use strict';

// ---------- an act in pieces ----------
function hybrid(parts, turns) {
  const segs = parts.map((f, k) => { const L = f(); for (const d of L.ents) d.id += (k + 1) * 100000; L.seg = k; return L; });
  segs.forEach((L, k) => {
    L.segs = segs; L.turns = turns;
    if (!L.run && k < segs.length - 1) { const ex = L.ents.find(d => d.t === 'exit'); if (ex) { ex.t = 'turn'; ex.to = k + 1; } }
  });
  segs[0].allEnts = segs.flatMap(L => L.ents);
  return segs[0];
}
// a side-on piece, built with the kit; the door at its end becomes Gerald's camera
const c2side = (w, en, o0, build) => () => { const m = mapMaker(w), C = kit(m, en, o0 || {}); return C.finish(build(C), false); };
// a run or a chase piece: shorter than a full run act, one J token, one checkpoint
const c2run = (ep, chase, o) => () => runAct(Object.assign({
  mode: chase ? 'chase' : 'away', ep, seed: 5000 + ep * 131 + (chase ? 17 : 0), speed: RSPD(ep, chase), len: chase ? 210 + ep * 6 : 250 + ep * 6,
  J: [0.5], N: [], CK: [0.5], notes: [] }, o));

// ---------- the seven ----------
const CAM2 = [
  { // 1: June's Farm Stand
    act: { title: "THE FARMERS' MARKET", start: 'Saturday market. The network sent us a second camera. A man named Gerald is carrying it.' },
    build: () => hybrid([
      c2side(220, ['walker', 'hopper', 'walker', 'bzzt'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['june', 'Market day. Stalls open at eight. Hats are not for sale. Hats are not welcome.'] });
        C.booth(6, [['hal', "The farmers' market."], ['nigel', 'The network sent a second camera, Hal. They have never sent us anything.']]);
        x = C.hill(x, 3, 6, { J: 1, foes: 1 }); x = C.flat(x, 12, { foes: 2 }); x = C.planks(x, 16); x = C.flat(x, 8, { item: 'zuc' });
        x = C.check(x); x = C.pool(x, 10, { note: '0.47.1: Market stalls now face the camera. Whichever camera.' }); x = C.flat(x, 14, { foes: 3 });
        return x; }),
      c2run(0, 0, { beats: [{ at: 0.05, lines: [['zeke', 'Why is the camera behind me. Why is everything in front of me.']] }, { at: 0.5, lines: [['june', 'Do NOT run through the produce aisle.']] }] }),
      c2side(220, ['walker', 'hopper', 'bzzt', 'walker'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['brick', 'Bro. Drain Daddies has a stall now. We sell drains. Half up front. I supervise the stall.'] });
        x = C.ride(x, 16, 'wagon'); x = C.flat(x, 12, { foes: 2, item: 'cool' }); x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Float the jam stall. I have eaten the jam stall.')" });
        x = C.flat(x, 14, { foes: 3 }); x = C.check(x); x = C.hill(x, 5, 7, { foes: 2, note: '0.47.1: Pumpkins now roll if you look at them.' }); x = C.flat(x, 12, { foes: 2 });
        return x; }),
      c2run(0, 1, { threat: 'bale', beats: [{ at: 0.0, lines: [['beef', "Woof. (TRANSLATION: 'June keeps one bale for emergencies. It has a hat. RUN AT GERALD.')"]] }, { at: 0.6, lines: [['hal', 'It is gaining on Gerald too, Nigel.'], ['nigel', 'Gerald is a professional, Hal. Gerald is screaming professionally.']] }] }),
      c2side(140, ['walker', 'hopper', 'bzzt'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['june', 'Gerald. If you are reading this. The camera goes on the tripod.'] });
        x = C.flat(x, 12, { foes: 2 }); x = C.room(x, { note: '0.47.1: Gerald now has a tripod. Gerald does not use the tripod.' }); x = C.flat(x, 14, { foes: 3, item: 'btn' });
        return x; }),
    ], [
      { note: 'Shoot the next bit from behind him. Like a movie.', lines: [['hal', 'Roll it, Gerald.']] },
      { note: 'Too expensive. Back to the wide.', lines: [['nigel', 'Gerald dropped the second camera, Hal.'], ['hal', 'He picked it up. He is fine. The camera is not.']] },
      { note: 'Something should chase him. Viewers love a chase.', lines: [['hal', 'Roll it, Gerald.'], ['nigel', 'Gerald is walking backwards, Hal. Into a field.']] },
      { note: 'Wrap it up. We are over budget.', lines: [['june', 'Incident report. Gerald too. Especially Gerald.']] },
    ]),
  },
  { // 2: the Gas-N-Go
    act: { title: "VERN'S DRIVE-THRU", start: 'The Gas-N-Go has a drive-thru now. Vern says it is a window. Gerald is filming the window.' },
    build: () => hybrid([
      c2side(220, ['walker', 'roll', 'bzzt', 'hopper'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['vern', 'Drive-thru. Walk-ups welcome. Walk-ups judged. Two stars.'] });
        C.booth(6, [['hal', "Vern's drive-thru."], ['nigel', 'It is the window, Hal. He took the glass out and called it a business.']]);
        x = C.slick(x, 14, { rolls: 1 }); x = C.flat(x, 12, { foes: 2 }); x = C.lift(x, { J: 1 }); x = C.flat(x, 10, { foes: 2, item: 'zuc' });
        x = C.check(x); x = C.planks(x, 14); x = C.flat(x, 12, { foes: 2 }); x = C.pool(x, 10, { note: '0.47.2: The drive-thru now accepts walkers. And runners.' }); x = C.flat(x, 12, { foes: 2 });
        return x; }),
      c2run(1, 0, { beats: [{ at: 0.05, lines: [['vern', 'You are in the lane. The lane is for cars. You are not a car. One star.']] }, { at: 0.6, lines: [['hal', 'Through the drive-thru on foot.'], ['nigel', 'Vern has charged him for a combo, Hal.']] }] }),
      c2side(220, ['walker', 'roll', 'hopper', 'bzzt'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['trish', "I'm in line. I've been in line since four. Don't make me turn this around."] });
        x = C.ride(x, 18, 'car'); x = C.flat(x, 12, { foes: 2, item: 'cool' }); x = C.slick(x, 16, { rolls: 2 }); x = C.check(x);
        x = C.hill(x, 4, 6, { foes: 2, note: '0.47.2: Reverse is now a gear for everyone. Pedestrians included.' }); x = C.flat(x, 14, { foes: 3 });
        return x; }),
      c2run(1, 1, { threat: 'yukon', beats: [{ at: 0.0, lines: [['trish', 'I TOLD you. I am turning it AROUND.']] }, { at: 0.6, lines: [['nigel', 'The Yukon is in reverse, Hal. It has no plans to stop.'], ['hal', 'Neither does Trish.']] }] }),
      c2side(140, ['walker', 'roll', 'bzzt'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['vern', 'Your order: one Zeke, extra panic. Air is free. Pump four is still broken.'] });
        x = C.flat(x, 10, { foes: 2 }); x = C.room(x, { note: '0.47.2: Combo meals now include the window.' }); x = C.flat(x, 14, { foes: 3, item: 'btn' });
        return x; }),
    ], [
      { note: 'Follow him through the drive-thru. From behind. Like a car would.', lines: [['hal', 'Roll it, Gerald.']] },
      { note: 'The network says the drive-thru is "a lot". Back to the wide.', lines: [['nigel', 'Gerald ordered a slushie, Hal. Mid-shot.']] },
      { note: 'Put the Yukon in it. The Yukon tests well.', lines: [['hal', 'Roll it, Gerald.'], ['trish', 'Is that a CAMERA. Turn that around too.']] },
      { note: 'Out of time. Out of budget. Out of slushie.', lines: [['vern', 'That was a review. Two stars. One for Gerald.']] },
    ]),
  },
  { // 3: Drain Daddies
    act: { title: 'THE PUMP STATION', start: "The pump station. Brick says the network wants 'more pipe'. Gerald is in waders." },
    build: () => hybrid([
      c2side(220, ['picc', 'walker', 'strider', 'spring', 'drip'], { ceil: 1 }, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['brick', 'Bro. The network wants more pipe. I said I AM more pipe, bro. Gary has the camera light.'] });
        C.booth(6, [['hal', 'The pump station.'], ['nigel', 'Gary is holding the light, Hal. Gary is the only one working.']]);
        x = C.pool(x, 12, { J: 1 }); x = C.drips(x, 14, { foes: 2 }); x = C.flat(x, 10, { item: 'zuc' }); x = C.check(x);
        x = C.stacks(x, 22, { foes: 2 }); x = C.flat(x, 10, { foes: 2 }); x = C.lift(x, { note: '0.47.2: Pumps now pump in both directions. At once.' }); x = C.flat(x, 12, { foes: 2 });
        return x; }),
      c2run(2, 0, { beats: [{ at: 0.05, lines: [['brick', 'Into the main pipe, bro. Camera behind you. I supervise from behind the camera.']] }, { at: 0.6, lines: [['gary', '(Gary holds the light steady. Somebody has to.)']] }] }),
      c2side(220, ['picc', 'strider', 'walker', 'drip'], { ceil: 1 }, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['gary', '(Gary has written HALF UP FRONT on the pump. Then he crossed it out. Then he wrote it again.)'] });
        x = C.ride(x, 20, 'raft'); x = C.flat(x, 12, { foes: 2, item: 'cool' }); x = C.drips(x, 14, { foes: 2 }); x = C.check(x);
        x = C.hill(x, 3, 6, { foes: 1, note: '0.47.2: The sump now pumps. The pump now sumps.' }); x = C.flat(x, 12, { foes: 3 }); x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Float the sump. My gas is the cleanest thing down here.')" }); x = C.flat(x, 12, { foes: 2 });
        return x; }),
      c2run(2, 1, { threat: 'wave', beats: [{ at: 0.0, lines: [['brick', 'Bro, who flushed. BRO. WHO FLUSHED.']] }, { at: 0.6, lines: [['hal', 'Gerald is running toward us with the camera, Nigel.'], ['nigel', 'And the water is running toward Gerald, Hal.']] }] }),
      c2side(140, ['picc', 'walker', 'spring'], { ceil: 1 }, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['brick', 'Bro. That flush is billable. To Gerald. Half up front.'] });
        x = C.flat(x, 10, { foes: 2 }); x = C.room(x, { note: '0.47.2: The pump station is now also a water feature.' }); x = C.flat(x, 14, { foes: 3, item: 'btn' });
        return x; }),
    ], [
      { note: 'More pipe. Get INSIDE the pipe. Behind him.', lines: [['hal', 'Roll it, Gerald.']] },
      { note: 'The pipe is too dark. Back to the wide. Gary, hold the light higher.', lines: [['nigel', 'Gary is holding it as high as it goes, Hal.']] },
      { note: 'Somebody flush. For the drama.', lines: [['hal', 'Roll it, Gerald.'], ['brick', 'Bro. Do NOT.']] },
      { note: 'Dry off. Wrap it.', lines: [['gary', '(Gary wrings out Gerald.)']] },
    ]),
  },
  { // 4: Election Day
    act: { title: 'THE DEBATE', start: 'The debate. Glenn against nobody. The network wants a "second angle". Gerald is in the balcony.' },
    build: () => hybrid([
      c2side(220, ['walker', 'strider', 'kite', 'bzzt', 'bellows'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['glenn', 'Welcome to the debate. My opponent is temporarily unavailable. Next question.'] });
        C.booth(6, [['hal', 'The debate.'], ['nigel', 'He is debating an empty podium, Hal. And losing on points.']]);
        x = C.stacks(x, 24, { foes: 2, J: 1 }); x = C.flat(x, 12, { foes: 2, item: 'zuc' }); x = C.check(x); x = C.planks(x, 14);
        x = C.flat(x, 12, { foes: 2 }); x = C.lift(x, { note: '0.47.3: Podiums now count as votes. Empty ones count double.' }); x = C.flat(x, 12, { foes: 2 });
        return x; }),
      c2run(3, 0, { beats: [{ at: 0.05, lines: [['glenn', 'The aisle is for supporters only. Are you a supporter. Run like one.']] }, { at: 0.6, lines: [['hal', 'Down the center aisle.'], ['nigel', 'The folding chairs are voting, Hal. All for Glenn.']] }] }),
      c2side(220, ['walker', 'kite', 'strider', 'bzzt'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['kael', 'Clerk here. I counted the audience. Nine. Glenn counted forty thousand. We are both right, apparently.'] });
        x = C.ride(x, 18, 'float'); x = C.flat(x, 12, { foes: 2, item: 'cool' }); x = C.sky(x, 18, { foes: 2 }); x = C.check(x);
        x = C.hill(x, 4, 7, { foes: 2, note: '0.47.3: Rebuttals are now automatic. And loud.' }); x = C.flat(x, 14, { foes: 3 });
        return x; }),
      c2run(3, 1, { threat: 'ballots', beats: [{ at: 0.0, lines: [['glenn', 'The results are in. They are coming toward you. Next question.']] }, { at: 0.6, lines: [['nigel', 'It is a landslide, Hal.'], ['hal', 'Literally, Nigel. This time literally.']] }] }),
      c2side(140, ['walker', 'kite', 'bzzt'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['glenn', 'I won the debate. Against the podium. In a landslide. I always come back.'] });
        x = C.flat(x, 10, { foes: 2 }); x = C.room(x, { note: '0.47.3: Debates now end when Glenn wins. They start that way too.' }); x = C.flat(x, 14, { foes: 3, item: 'btn' });
        return x; }),
    ], [
      { note: 'Cut to the audience. From behind him. Make the room look full.', lines: [['hal', 'Roll it, Gerald.']] },
      { note: 'The room is not full. Back to the wide. Hide the chairs.', lines: [['nigel', 'They cannot hide the chairs, Hal. The chairs are a coalition.']] },
      { note: 'Run the results at him. Literally.', lines: [['hal', 'Roll it, Gerald.'], ['glenn', 'That is not a threat. That is a mandate.']] },
      { note: 'Call it. Call it for Glenn. It was always for Glenn.', lines: [['kael', 'Recount requested. Recount denied. By Glenn.']] },
    ]),
  },
  { // 5: the Dome
    act: { title: 'THE GIFT SHOP', start: 'The Dome has a gift shop. Everything in it says TEMPORARY. Officer Todd is writing Gerald a ticket.' },
    build: () => hybrid([
      c2side(220, ['walker', 'kite', 'hopper', 'bzzt'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['todd', 'No filming in the gift shop. No running in the gift shop. No gift shop in the gift shop, technically.'] });
        C.booth(6, [['hal', 'The Dome gift shop.'], ['nigel', 'Snow globes, Hal. Of the Dome. Inside the Dome. Inside a gift shop inside the Dome.']]);
        x = C.hill(x, 3, 6, { J: 1, foes: 1 }); x = C.flat(x, 12, { foes: 2, item: 'zuc' }); x = C.lift(x); x = C.flat(x, 10, { foes: 2 });
        x = C.check(x); x = C.planks(x, 14); x = C.flat(x, 12, { foes: 2 }); x = C.pool(x, 10, { note: '0.47.4: Snow globes now snow. Outside the globe.' }); x = C.flat(x, 12, { foes: 2 });
        return x; }),
      c2run(4, 0, { beats: [{ at: 0.05, lines: [['todd', 'That is the rim walk. It is closed. It has been closed for nine years. Temporarily.']] }, { at: 0.6, lines: [['hal', 'Running the rim with a camera behind him.'], ['nigel', 'Todd is writing the camera a ticket too, Hal.']] }] }),
      c2side(220, ['walker', 'kite', 'bzzt', 'hopper'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['glenn', 'The gift shop is temporary. The prices are permanent. Next question.'] });
        x = C.sky(x, 18, { foes: 2 }); x = C.flat(x, 12, { foes: 2, item: 'cool' }); x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Float the postcard rack. I am on a postcard. Badly.')" });
        x = C.check(x); x = C.hill(x, 4, 7, { foes: 2, note: '0.47.4: Souvenirs are now load-bearing.' }); x = C.flat(x, 14, { foes: 3 });
        return x; }),
      c2run(4, 1, { threat: 'sign', beats: [{ at: 0.0, lines: [['todd', 'That sign is coming loose. I checked it this morning. It said it was fine.']] }, { at: 0.6, lines: [['nigel', 'TEMPORARY, Hal. Rolling at us. Honest to the end.']] }] }),
      c2side(140, ['walker', 'kite', 'bzzt'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['todd', 'Ticket for Gerald. Ticket for the camera. Ticket for the sign. The sign has paid.'] });
        x = C.flat(x, 10, { foes: 2 }); x = C.room(x, { note: '0.47.4: The gift shop now sells tickets. Officer Todd buys them.' }); x = C.flat(x, 14, { foes: 3, item: 'btn' });
        return x; }),
    ], [
      { note: 'Follow him up the rim. Behind. Vertigo sells.', lines: [['hal', 'Roll it, Gerald.']] },
      { note: 'Gerald is scared of heights. Back to the wide.', lines: [['nigel', 'Gerald is holding the rail, Hal. With both hands. And the camera.']] },
      { note: 'Drop the big sign on it. Not on Gerald. Near Gerald.', lines: [['hal', 'Roll it, Gerald.'], ['todd', 'I am writing that down.']] },
      { note: 'That is a wrap. Temporarily.', lines: [['glenn', 'Permanently temporarily. Next question.']] },
    ]),
  },
  { // 6: Down the Pipes
    act: { title: 'THE REHEARSAL', start: 'The Keynote is rehearsing. The network wants it "from the pit". Gerald is in the pit. So am I.' },
    build: () => hybrid([
      c2side(220, ['picc', 'bellows', 'strider', 'kite', 'spring'], { ceil: 1 }, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['kael', 'Valve four hundred and twelve. Four hundred and thirteen is the rehearsal. Do not count the musicians.'] });
        C.booth(6, [['hal', 'The rehearsal.'], ['nigel', 'They rehearse every night, Hal. Nobody knows what for. It is always the same note.']]);
        x = C.steam(x, 14); x = C.flat(x, 12, { foes: 2, item: 'zuc' }); x = C.lift(x, { J: 1 }); x = C.flat(x, 10, { foes: 2 });
        x = C.check(x); x = C.drips(x, 14, { foes: 2 }); x = C.pool(x, 10, { note: '0.47.5: Rehearsals now count as performances. Union rules.' }); x = C.flat(x, 12, { foes: 2 });
        return x; }),
      c2run(5, 0, { beats: [{ at: 0.05, lines: [['kael', 'Down the bass pipe. Four hundred and fourteen steps. I counted. Do not count.']] }, { at: 0.6, lines: [['hal', 'Into the pit.'], ['nigel', 'The pipe is humming the camera, Hal.']] }] }),
      c2side(220, ['picc', 'strider', 'spring', 'bellows'], { ceil: 1 }, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['kael', 'The Keynote has asked Gerald to stand still. Gerald is the only one who can.'] });
        x = C.steam(x, 16, { valve: 1 }); x = C.flat(x, 12, { foes: 2, item: 'cool' }); x = C.ride(x, 20, 'raft'); x = C.check(x);
        x = C.hill(x, 4, 7, { foes: 2, note: '0.47.5: The hum now has a hum.' }); x = C.flat(x, 14, { foes: 3 });
        return x; }),
      c2run(5, 1, { threat: 'hum', beats: [{ at: 0.0, lines: [['kael', 'That is the note. The rehearsal note. It is coming down the pipe.']] }, { at: 0.6, lines: [['nigel', 'He is outrunning a sound, Hal.'], ['hal', 'Barely, Nigel. It is a long note.']] }] }),
      c2side(140, ['picc', 'bellows', 'spring'], { ceil: 1 }, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['kael', 'Rehearsal over. Four hundred and thirteen musicians. Plus Gerald. I counted. I said I would not.'] });
        x = C.flat(x, 10, { foes: 2 }); x = C.room(x, { note: '0.47.5: Gerald now has perfect pitch. He did not ask for it.' }); x = C.flat(x, 14, { foes: 3, item: 'btn' });
        return x; }),
    ], [
      { note: 'Shoot it from the pit. Behind him. Moody.', lines: [['hal', 'Roll it, Gerald.']] },
      { note: 'Too moody. Back to the wide.', lines: [['nigel', 'Gerald has been tuned, Hal. He is in B flat now.']] },
      { note: 'Let the note chase him. Sound is cheap.', lines: [['hal', 'Roll it, Gerald.'], ['kael', 'Do not count the beats. Just run.']] },
      { note: 'Fade out. Literally.', lines: [['kael', 'One. That was the count. Just one.']] },
    ]),
  },
  { // 7: 3 A.M.
    act: { title: 'THE LOADING SCREEN', start: '2:56. The loading screen. Lil Cache is filming it for the album. Gerald works for Cache now. Eight minutes.' },
    build: () => hybrid([
      c2side(220, ['bzzt', 'walker', 'roll', 'kite', 'picc', 'strider'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['cache', 'Bzzt. This is the loading screen. It is my best work. Please rate this loading screen.'] });
        C.booth(6, [['hal', 'The loading screen.'], ['nigel', 'He is inside the loading screen, Hal. The tips are about him.']]);
        x = C.fanpit(x, 9, { J: 1 }); x = C.flat(x, 12, { foes: 2, item: 'zuc' }); x = C.drips(x, 14, { foes: 2 }); x = C.check(x);
        x = C.planks(x, 14); x = C.flat(x, 12, { foes: 2 }); x = C.fanwall(x, 6, { note: '0.48.9: Loading tips are now accurate. Tip: run.' }); x = C.flat(x, 12, { foes: 2 });
        return x; }),
      c2run(6, 0, { beats: [{ at: 0.05, lines: [['cache', 'Bzzt. Run into the progress. Behind you is Gerald. Gerald is buffering.']] }, { at: 0.6, lines: [['zeke', '2:57. I am running through my own loading screen. This is a new low.']] }] }),
      c2side(220, ['bzzt', 'walker', 'kite', 'picc'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['zeke', 'TIP: Did you know? Zeke wrote this tip. Zeke regrets this tip.'] });
        x = C.fanpit(x, 9); x = C.flat(x, 12, { foes: 2, item: 'cool' }); x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Float the spinning wheel. It never stops spinning. Neither do I.')" });
        x = C.check(x); x = C.hill(x, 4, 7, { foes: 2, note: '0.48.9: The spinning wheel now spins faster. It still means nothing.' }); x = C.flat(x, 14, { foes: 3 });
        return x; }),
      c2run(6, 1, { threat: 'bar', beats: [{ at: 0.0, lines: [['cache', 'Bzzt. The progress bar has decided it is done loading. It is loading at you.']] }, { at: 0.6, lines: [['hal', '2:58, Nigel.'], ['nigel', 'Six minutes, Hal. Or ninety-nine percent. Same thing.']] }] }),
      c2side(140, ['bzzt', 'walker', 'kite'], {}, C => { let x = 0;
        x = C.flat(x, 12, { sign: ['cache', 'Loading complete. Bzzt. Please do not turn off the town.'] });
        x = C.flat(x, 10, { foes: 2 }); x = C.room(x, { note: '0.48.9: Gerald is now a feature. Not a bug. Debatable.' }); x = C.flat(x, 14, { foes: 3, item: 'btn' });
        return x; }),
    ], [
      { note: 'Into the progress. From behind. It is a vibe.', lines: [['hal', 'Roll it, Gerald.']] },
      { note: 'Buffering. Back to the wide while it buffers.', lines: [['nigel', 'Gerald is at ninety-nine percent, Hal. He has been for a while.']] },
      { note: 'Make the bar chase him. The bar tests well.', lines: [['hal', 'Roll it, Gerald.'], ['cache', 'Bzzt. Content.']] },
      { note: 'Loaded. Cut. Two minutes to the backups.', lines: [['zeke', '2:58. Okay. Okay. The backups.']] },
    ]),
  },
];
// the network's act goes fourth in every episode: side-on, RUN, side-on, CAMERA TWO, side-on, CHASE, boss
CAM2.forEach((c, i) => {
  ACTS[i].splice(3, 0, c.build);
  EPISODES[i].acts.splice(3, 0, Object.assign({ hyb: 1 }, c.act));
});

// ---------- drawing: Gerald's camera, and the swing between angles ----------
function drawTurnCam(e) { // a camera on a tripod, pointing at the screen; walk into it to change the angle
  const x = e.x, y = e.y, on = (T >> 4) % 2;
  cx.strokeStyle = INK; cx.lineWidth = 1.6;
  cx.beginPath(); cx.moveTo(x, y - 22); cx.lineTo(x - 9, y); cx.moveTo(x, y - 22); cx.lineTo(x + 9, y); cx.moveTo(x, y - 22); cx.lineTo(x, y); cx.stroke();
  paper(RR(x - 11, y - 36, 18, 14, 3), '#3a3040', { sh: 1.5 });
  paper(CI(x + 10, y - 29, 4.5), '#5a5a64', { sh: 0, line: 1 }); paper(CI(x + 10, y - 29, 2.2), '#9ad8ff', { sh: 0, line: 0.5 });
  paper(CI(x - 5, y - 41, 4.5), '#3a3040', { sh: 0, line: 1 }); paper(CI(x + 3, y - 41, 4.5), '#3a3040', { sh: 0, line: 1 });
  if (on) { cx.beginPath(); cx.arc(x - 7, y - 32, 1.8, 0, 7); cx.fillStyle = '#ff3a3a'; cx.fill(); }
  const bob = Math.sin(T * 0.08) * 1.5;
  paper(RR(x - 24, y - 64 + bob, 48, 14, 4), '#fffaf0', { sh: 1.5 });
  text('CAMERA', x, y - 54 + bob, { size: 8.5, f: FT, al: 'center', c: '#c83838' });
  text('▼', x, y - 44 + bob, { size: 8, al: 'center', c: '#c83838' });
}
function drawTurn() {
  const u = G.turn, t = u.t, out = t < 48, k = out ? Math.min(1, t / 44) : Math.max(0, 1 - (t - 48) / 30), e = k * k * (3 - 2 * k);
  cx.fillStyle = '#120c16'; cx.fillRect(0, 0, VW, VH);
  // the swing: the picture turns edge-on, then the new angle turns back in
  cx.save(); cx.translate(VW / 2, VH / 2); cx.scale(Math.max(0.02, 1 - e * 0.98), 1 - e * 0.12); cx.transform(1, 0, (out ? 1 : -1) * e * 0.25, 1, 0, 0); cx.translate(-VW / 2, -VH / 2);
  if (G.L.run && G.run) drawRun(true); else drawWorld();
  cx.restore();
  // letterbox, REC, the note
  const bar = Math.min(1, t / 14) * 26;
  cx.fillStyle = '#000'; cx.fillRect(0, 0, VW, bar); cx.fillRect(0, VH - bar, VW, bar);
  if ((T >> 4) % 2) { cx.beginPath(); cx.arc(16, 13, 4, 0, 7); cx.fillStyle = '#ff3a3a'; cx.fill(); }
  text(`REC  ·  ${u.cam}`, 26, 17, { size: 10, f: FT, c: '#fff6e0' });
  text(u.to2 === 'away' || (!u.to2 && u.cam === 'CAMERA TWO') ? 'FROM BEHIND' : u.to2 === 'chase' ? 'FROM THE FRONT' : 'THE WIDE', VW - 12, 17, { size: 10, f: FT, al: 'right', c: '#fff6e0' });
  if (t > 8) {
    const a = Math.min(1, (t - 8) / 10), ls = wrap(`[WRITERS' ROOM: ${u.note}]`, 330, 14);
    cx.globalAlpha = a;
    paper(RR(VW / 2 - 180, 88 - ls.length * 8, 360, 26 + ls.length * 17, 8), '#fffaf0', { sh: 3 });
    ls.forEach((l, i) => text(l, VW / 2, 106 - ls.length * 8 + i * 17, { size: 14, al: 'center', c: INK }));
    cx.globalAlpha = 1;
  }
  if (t > 60 && !ctlOn()) { if (glyphMode() === 'touch') text('tap to roll it', VW / 2, VH - 9, { size: 10, al: 'center', c: '#fff6e0' }); else ptext('{jump} roll it', VW / 2, VH - 8, { size: 10, al: 'center', c: '#fff6e0' }); }
}
