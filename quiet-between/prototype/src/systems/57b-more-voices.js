// ---------------------------------------------------------------- more voices: people on the Floor, in Lowmarket, at the depot and the
// port gallery, more on the air, and more to be said on a contract. All of it is chatter in the sense of 17b: it gives way to
// everything else, each exchange is heard once a session, and nobody speaks up in a fight.
{ const TD = t => L('TENDER', t), P = (who, t) => L(who, t), after50 = talkConvict();
// ---- on the air, added to what the Record (57) already plays
AIRWAVES.MF.push(['PUBLIC ADDRESS~', 'Lost: one kite, red. Last seen going up. If it comes down near you, please send it back round.'], ['PUBLIC ADDRESS~', 'Spoke Four is out of service. Spoke Four apologises. Spoke Four has been apologising for some time.'],
  ['PUBLIC ADDRESS~', 'Would whoever keeps repainting the statue\'s chin please stop. Would whoever keeps painting it back also stop.'], ['PUBLIC ADDRESS~', 'Residents are reminded that the lightline has not failed. It is evening.']);
AIRWAVES.HB.push(['TUG BAND~', 'Fair Weather to anybody. We\'ve got a spare stove and no spoons. Will trade.'], ['TUG BAND~', 'To whoever\'s been singing on this channel: the second verse goes up, not down. Carry on.'],
  ['TUG BAND~', 'Kittiwake here. Our youngest did a first drop today. Sick twice, and wants to know when\'s the next one.'], ['TUG BAND~', 'Two lamps on the shelf last night, moving slow. If that was you, say so. If it wasn\'t anybody, don\'t.'],
  ['TUG BAND~', 'Band\'s open. If you\'ve got nobody to say good night to, say it here.']);
if (SAVE.lamp11 === 'wall') AIRWAVES.HB.push(['TUG BAND~', 'There\'s a lamp lit on the Landing. Nobody\'s allowed near the place, so nobody\'s seen it. We\'ve all been careful not to see it.']); // game/levels/landing.js
if (SAVE.nine === 'band') AIRWAVES.HB.push(['TUG BAND~', 'Fair Weather, going down. If we\'re not back by six, you know the words. "Then write it down."']); // 22j-the-last-flight.js
if (SAVE.mast === 'lit') AIRWAVES.HB.push(['TUG BAND~', 'There\'s a blue light on the coast shelf that isn\'t on any chart. Somebody\'s been leaving filters under it, for whoever needs one. Not us. We\'re only mentioning it.']); // game/levels/outpost.js
AIRWAVES.TG.push(['MERIDIAN NEWS~', 'The statue in the Floor Gardens is closed for cleaning. It is expected to be clean for some time.'], ['MERIDIAN NEWS~', 'Lamp oil stays on the ration. Residents are reminded that candles are also on the ration.'],
  ['MERIDIAN NEWS~', 'In sport, Spoke Seven lost to Spoke Two, who have asked us to say that it was close. It was not close.'], ['MERIDIAN NEWS~', 'The Lowmarket inquiry has been thanked by the Council for its brevity.']);

// ---- overheard: walk near somebody and they're in the middle of something
const STALL = [[P('CUSTOMER', 'Is it fresh?'), P('STALLHOLDER', 'It was.')], [P('STALLHOLDER', 'Commander drinks free.'), TD('Commander pays.'), P('STALLHOLDER', 'Commander drinks free and argues.')],
  [P('CUSTOMER', 'My lad says you sold him a compass.'), P('STALLHOLDER', 'I did.'), P('CUSTOMER', 'We live on a ship.'), P('STALLHOLDER', 'It points. He never asked at what.')],
  [P('CUSTOMER', 'You\'ve put your prices up.'), P('STALLHOLDER', 'I\'ve put them back. They were up before.')], [P('CUSTOMER', 'Twenty minutes for a button?'), P('STALLHOLDER', 'It\'s the last one. Tomorrow it\'s thirty.')],
  [P('CUSTOMER', 'This lantern\'s cracked.'), P('STALLHOLDER', 'Then you\'ll get light out of both sides.')], [P('STALLHOLDER', 'Read your palm, Commander? That\'s a long line you\'ve got there.'), TD('That\'s a cable burn.'), P('STALLHOLDER', 'Says you\'ll travel.')],
  [P('STALLHOLDER', 'Socks, an hour the pair. Forty minutes if you\'ve only the one foot.')]];
const KIDS = [[P('KID', 'Are you her? Do the voice.'), TD('What voice?'), P('KID', 'That one!')], [P('KID', 'Throw it spinward! No! The other spinward!')], [P('KID', 'My gran says you\'re on a stamp.'), TD('I\'m told I don\'t stick.')]];
const LIFT = [[P('SHIFT WORKER', 'Eight hours, and the first three went on the air bill.'), P('SHIFT WORKER', 'What did the other five go on?'), P('SHIFT WORKER', 'Don\'t know. I was at work.')], [P('NEIGHBOUR', 'Two lifts working out of four. That\'s nearly half.'), P('NEIGHBOUR', 'That\'s exactly half.'), P('NEIGHBOUR', 'See? Things are looking up.')]];
const SPOTS_ = LM ? [
    { at: [[-8, -3], [-8, -10], [8, -4], [8, -11], [-4.5, -1.2], [4.5, -1.2]], r: 4, k: 'stall', v: STALL }, { at: [[0, -20], [0, -30]], r: 5, k: 'lift', v: LIFT },
    { at: [[0, -17]], r: 4.5, k: 'lm', v: [[P('NEIGHBOUR', 'Sami Coldwright told me a joke this morning. I\'m taking it to the Assembly.')], [P('LANTERN HANGER', 'Left a bit. Left a bit.'), P('LANTERN HANGER', 'That\'s the same bit.')]] },
    { at: [[-4, -37], [3.5, -40]], r: 4.5, k: 'yard', v: [[P('FITTER', 'Pass me the nine.'), P('FITTER', 'That is the nine.'), P('FITTER', 'Then pass me one that fits.')], [P('FITTER', 'Mind the paint, Commander. It\'s the only thing round here that\'s signed for.')]] }]
  : MF && !MED ? [
    { at: [[-7, -34], [6.5, -96], [-6.8, -228], [7, -300], [-6.5, -362]], r: 4, k: 'stall', v: STALL }, { at: [[4.4, -70]], r: 6, k: 'kids', v: KIDS }, { at: [[0, -120], [0, -260], [0, -390]], r: 7, k: 'lift', v: LIFT },
    { at: [[-26, -150]], r: 9, k: 'gdn', v: [[P('GARDENER', 'You broke a blockade, Commander, and I\'m grateful. But you\'re standing on my beans.')], [P('GARDENER', 'Three hundred years of soil, this. We made it ourselves. Don\'t ask out of what.')]] },
    { at: [[9, -200], [9, -260], [9, -310]], r: 6, k: 'res', v: [[P('SWIMMER', 'It isn\'t cold. It isn\'t cold. It isn\'t cold.')], [P('SWIMMER', 'Didn\'t they say Number Six is closed?'), P('SWIMMER', 'To swimmers. I\'m mostly standing.')]] },
    { at: [[0, -180], [0, -330]], r: 6, k: 'rig', v: [[P('OLD RIGGER', 'You\'re Tender\'s girl. He checked his line twice, every time. We used to laugh at him for it.'), 'I check mine as I walk off. Twice.']] },
    { at: [[0, -438]], r: 7, k: 'down', on: () => Object.keys(TALK.said).some(k => /^zg/.test(k)), v: ['Four minutes down, and I weigh something again. I always forget how much.'] },
    { at: [[0, -438]], r: 5, k: 'spoke', v: [[P('LIFT ATTENDANT', 'Up or down, Commander?'), TD('What\'s down?'), P('LIFT ATTENDANT', 'You\'re standing on it.')]] }]
  : MED ? [{ at: [[-15, -146], [-18, -150]], r: 9, k: 'med', on: () => MEDS.step === 'walk', v: [[P('SPECTATOR', 'Is that the real one?'), P('SPECTATOR', 'The real one\'s taller.')], [P('SPECTATOR', 'Look, she\'s smiling.'), P('SPECTATOR', 'That\'s not smiling. That\'s teeth.')]] }]
  : MISSION === 'depot' ? [
    { at: [[0, -9]], r: 4.5, k: 'dp', v: [[P('RIGGER', 'That\'s her.'), P('RIGGER', 'She looks tired.'), P('RIGGER', 'Good.'), P('RIGGER', '...Yeah.')], [P('RIGGER', 'My gran said Meridian smells of toast in the mornings. Is that true?'), TD('Down by the bakeries. Yes. Every morning.')]] },
    { at: [[4.5, -4]], r: 3.5, k: 'dph', on: () => DPS.talked, v: [[P('DOCKHAND', 'Your tug\'s got a rattle.'), TD('That\'s the captain.')]] }, { at: [[0, -14.6]], r: 3, k: 'dpq', v: [[P('QUARTERMASTER', 'You pick it up, you pay for it. You lean on it, you pay for it.')]] },
    { at: [[0, -2]], r: 5, k: 'dpl', v: [[P('LEAGUE~', 'Convict tug. Your two hours started when you docked. Karaca\'s fair. Nobody ever called him soft.')]] }]
  : HU && !KL ? [
    { at: [[4.5, -34.6]], r: 4.5, k: 'hu1', on: () => !SAVE.log, v: [[P('CHILD', 'That one\'s a chair.'), TD('Where?'), P('CHILD', 'You missed it. It\'ll be back.')], [P('CHILD', 'I\'ve seen the chair again. It\'s never the same way up.'), TD('Nor am I.')]] },
    { at: [[-4, -16.5]], r: 3.2, k: 'hu2', v: [[P('WATCHER', 'Shh. It\'s nearly round.')]] }, { at: [[4, -26]], r: 3.5, k: 'hu3', v: [[P('WATCHER', 'My mum used to hold me up to this one. Before I got my own feet for it.')]] },
    { at: [[-4, -35.5]], r: 3.5, k: 'hu4', v: [[P('WATCHER', 'Somebody told me it\'s blue because of the sea.'), P('WATCHER', 'Everybody told you that.'), P('WATCHER', 'Well. It is, though.')]] },
    { at: [[4, -45]], r: 4, k: 'hu5', v: [[P('WATCHER', 'I come down on my break. It\'s about ten Harbors to a sandwich.')]] }, { at: [[-5.8, -14.9]], r: 2.6, k: 'hu6', v: [[P('TEA SELLER', 'Tea\'s three minutes, Commander. You get one Harbor and a bit.')]] }] : [];
const free = () => (!G.enc || G.enc.done) && !enemies.some(e => e.alive) && !(hintTimer > 0) && talkFree();
for (const s of SPOTS_) talkSet('ov-' + s.k, { once: 1, cd: 45, gap: 14, ttl: 0 }, ...s.v);
if (SPOTS_.length) { let next = 14; setTimeout(() => TICKS.push(dt => { if (G.phase !== 'play' || (next -= dt) > 0) return; next = .5; if (!free()) return;
  for (const s of SPOTS_) { if (s.on && !s.on() || !s.at.some(([x, z]) => Math.hypot(player.x - x, player.z - z) < s.r)) continue; if (talk('ov-' + s.k)) { next = 16; if (s.k === 'stall') PPL.bark = Math.max(PPL.bark || 0, rnd(14, 24)); return; } } }), 0); }

// ---- on a contract: a word on the way in, a first look at the place, and somebody on the radio when it matters
if (RN && !FF) { const NR = t => L('NOOR~', t), SE = t => L('SEALER~', t), alive = !SAVE.landing, hears = SAVE.loyal && (SAVE.loyal.noor || 0) >= 1, SITE = {
    wreck: 'Somebody parked badly, a long time ago, from a great height.', station: 'Condensers. They were going to make it rain on this planet on purpose.', outpost: 'Bunks made. Cups hung up. They thought they were coming back on Monday.',
    ruin: 'Front doors. That\'s what gets me. People had front doors here.', dome: 'The sea\'s been through this house, and it tidied nothing.', rig: 'Low tide. That\'s a polite way of saying the sea wants this back.',
    landers: 'All those landers, nose to the sky. Nobody ever told them it was off.', relay: 'A Listening dish. All those years of hearing nothing, and it came down here to do it in person.' };
  const one = (id, opt, ...v) => talkSet(id, { max: 1, gap: 4, ttl: 14, ...opt }, ...v);
  one('rn-down', {}, 'Down again. Harbor puts its whole weight on your shoulders, like an uncle at a wedding.', [NR('Suit\'s good. Filter\'s good. You\'re the only thing down there I can\'t fix.')], [NR('I\'ve got you on the scope. You\'re a dot. Keep being a dot.')],
    [SE('Captain Sealer has put the kettle on. He mentions it as an incentive.')], [SE('If you see anything with a handle on it, Captain Sealer is interested in it.')], [NR('Pad\'s clear. I\'d like it to be clear when you come back to it, too.')],
    ...(alive ? [[L('MIRIAM~', 'If there\'s writing on anything, bring it. If there\'s writing on a wall, bring me the words.')]] : []), ...(hears ? [[NR('I\'m not worried. I\'m just talking so there\'s something on the band.'), TD('Keep talking, then.')]] : []));
  const site = RNS.c && SITE[RNS.c.site]; if (site) one('rn-site', { once: 1 }, site);
  one('rn-core', { ttl: 8 }, [NR('That\'s the core. That\'s the heavy one. Walk, don\'t run. ...Fine. Run.')], [SE('Is that it? Don\'t describe it. Leave me with the idea.')], [NR('Got it? Good. Now everybody down there wants to be your friend.')], 'It\'s warm. Three hundred years, and it\'s still thinking about something.');
  one('rn-storm', { ttl: 10 }, 'The horizon\'s gone brown and it\'s getting nearer. Horizons aren\'t supposed to do that.', [NR('That\'s a real one. Sealer\'s being dramatic. I\'m not. I\'m just telling you.')], [SE('Captain Sealer\'s knee says storm. The scope has now agreed with the knee.')]);
  one('rn-wind', { ttl: 12 }, 'I lean on the wind. It leans back.', [NR('Don\'t stand near metal. ...You\'re wearing metal. Don\'t stand near more metal.')], [SE('Captain Sealer can see you, Commander. Captain Sealer would like to see you larger.')]);
  one('rn-load', { ttl: 8 }, 'Everything I\'ve picked up has started talking to my knees.', [NR('You\'re walking like Ruslan. Drop something.')], [SE('Beautiful. Keep going. Lift with whatever part of you is cheapest.')]);
  one('rn-home', { ttl: 9 }, [SE('Skiff\'s warm. The door\'s open. Captain Sealer is not looking at the clock.')], [NR('That\'s the pad. Nobody\'s ever been hurt by walking straight to the pad.')], 'There\'s the skiff. Ugliest thing on the coast. I\'ve never been so pleased to see it.');
  let t0 = null; const did = {}, go = (id, c) => { if (c && !did[id]) { did[id] = 1; talk(id); } };
  setTimeout(() => TICKS.push(() => { if (G.phase !== 'play' || !HBS.landT || HBS.done || !RNS.c) return; if (t0 === null) t0 = G.t; const quiet = (!G.enc || G.enc.done) && !(hintTimer > 0);
    go('rn-down', G.t - t0 > 16 && quiet); go('rn-site', G.t - t0 > 30 && quiet); go('rn-core', RNS.core && RNS.core.taken); go('rn-storm', WXF.on && WXF.state === 'coming' && WXF.eta < 55); go('rn-wind', WXF.on && WXF.state === 'here' && WXF.lift < 62);
    go('rn-load', HBS.load > haulCap() * .8 && quiet); go('rn-home', HBS.extract && quiet && player.z > -26 && player.x < 100); }), 0); }

// ---- the three who aren't rival captains (32) have more than one speech, for when she's met them often enough to know the first
if ((SAVE.runs || 0) >= 4 && (SAVE.runs || 0) % 2) {
  BOSSES.poachers.plan = ['You again. You walk about this coast like you\'ve got a receipt for it.', 'I was picking it before you had boots.'];
  BOSSES.outwork.plan = ['Convict. That core goes home with the people who dug the iron for it.', 'Explain the rest to Karaca. He\'s had nine years to practise listening.'];
  BOSSES.machines.plan = ['The speaker on its chest coughs dust. "WORK CREW. YOU ARE LATE FOR YOUR SHIFT."', 'Three hundred years late, and it\'s still keeping my place.']; }

// ---- after a fight: more ways to come down from one. Not aboard the Ox or in the flashes ahead, where the order was chosen.
if (!OX && !FF) { AFTER_LINES.push('It goes quiet, and then all the bruises introduce themselves.', 'I look at my hands. They\'re fine. They\'re always fine. It\'s unfair.', 'Clip. Breath. I skipped hands. Go back. Hands.', 'Line\'s good. Seal\'s good. The rest of me can file a report.', 'Somebody\'s still breathing hard. Oh. It\'s me.');
  if (!HB) AFTER_LINES.push('Somebody should have talked first. It should probably have been me.'); afterI = (Math.random() * AFTER_LINES.length) | 0; } }
