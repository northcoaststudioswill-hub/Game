// Half Up Front: the businesses, the talk, and what a guy can get you.
// Rules from the Mistake Bay master doc: Brick says "bro" on every line, Gary gets one true
// sentence an episode, HER is never seen, and nobody ever explains the J.
'use strict';
const HERO = {
  gary: { name: 'Gary', color: '#d8322c', speed: 4.5, move: 'Brace', does: 'Carries three things at once. Brace holds up everything near him.', but: 'Slow', cd: 14 },
  zeke: { name: 'Zeke', color: '#f0b428', speed: 5.3, move: 'Hotfix', does: 'Hotfix repairs the closest wreck instantly.', but: 'Something else breaks', cd: 7 },
  june: { name: 'June', color: '#f07868', speed: 5.3, move: 'Escort out', does: 'Throws out one customer. Or Brick.', but: 'They leave a review', cd: 6 },
  cache: { name: 'Lil Cache', color: '#58d8b0', speed: 5.5, move: 'The button', does: 'The button runs everybody at double speed.', but: 'Everybody', cd: 20 }
};
Object.assign(HERO, {
  volt: { name: 'Volt', color: '#ff8a3c', speed: 5.7, move: 'Go live', does: 'Go live brings a rush of fans who overpay.', but: 'All of them, at once', cd: 24, jobs: 1 },
  trish: { name: 'Trish', color: '#e8588c', speed: 5.0, move: 'Mom voice', does: 'Mom voice makes everyone behave: goats, thieves, Brick, the whole line.', but: 'Your crew drops what they are holding', cd: 18, jobs: 3 },
  kael: { name: 'Kael', color: '#d8ac48', speed: 5.2, move: 'The valves', does: 'The valves clear every spill and fire, and top up the air and plates.', but: 'It comes back up as Reedkin', cd: 20, jobs: 5 },
  mort: { name: 'Mort', color: '#8a74d0', speed: 4.8, move: 'Borrowed minute', does: 'Borrowed minute stops the world for six seconds. Not for the crew.', but: 'It comes off the end of the day', cd: 26, jobs: 7 }
});
const ORDER = ['gary', 'zeke', 'june', 'cache', 'volt', 'trish', 'kael', 'mort']; // first four are always on the payroll


const JUNKYARD = { id: 'old', short: 'BRICKLAND', colors: ['#20a0a8', '#ffffff'] };
// due = the other half. mix = what goes wrong, by weight. gap = seconds between things going wrong.
const BIZ = [
  { id: 'bounce', rule: 'air', name: "BRICK'S BOUNCE HOUSE", short: 'BOUNCE HOUSE', where: 'The Gas-N-Go lot', floor: 'lot', colors: ['#ff4a4a', '#fff4c8'], due: 360, gap: 7.4, crowd: 4.6, verb: 'BOUNCE',
    brings: ['turret', 'blower', 'noodles', 'mattress', 'turret', 'bubble'], mix: { wear: 5 }, clock: '9:00 A.M.',
    pitch: ["Bro. It's time.", "Bro, Vern says air is free. You know what's full of air, bro? A bounce house.", "Bro, I got half up front. So we're building half. The other half's in Brickland, bro. Dig."],
    half: 'Half a bounce house, delivered', gary: 'It was a tent, until lunch.',
    asks: ['One bounce.', 'Is it safe?', 'My kid is thirty.', 'Shoes on or off?'], vern: 'Two stars. I supplied the air.' },
  { id: 'tubs', rule: 'soak', name: 'TUB DADDIES', short: 'TUB DADDIES', where: 'The motel pool, drained', floor: 'pool', colors: ['#2f7fd8', '#ffffff'], due: 460, gap: 6.6, crowd: 4.3, verb: 'SOAK',
    brings: ['tub', 'boiler', 'curtain', 'tub', 'tin', 'curtain'], mix: { wear: 4, spill: 5 }, clock: '11:00 A.M.',
    pitch: ["Bro. Hot tubs. In a pool. Nobody's done it, bro.", "Bro, it's drained. That's a feature. You can't drown in a hot tub showroom, bro, legally.", "Bro, if it's wet, mop it. If it's really wet, that's the product."],
    half: 'Hot tubs, half hot', gary: 'The lifeguard still comes every morning, and I bring him a sandwich.',
    asks: ['Is that the soup?', 'I brought my own towel.', "I'm not getting out.", 'Who else was in here?'], vern: 'Two stars. Pruney.' },
  { id: 'zoo', rule: 'beef', name: 'BEEF & FRIENDS PETTING ZOO', short: 'PETTING ZOO', where: "Behind June's farm stand", floor: 'grass', colors: ['#5aa83c', '#fff8d8'], due: 490, gap: 6.2, crowd: 4.1, verb: 'PET',
    brings: ['hay', 'feeder', 'plywood', 'hay', 'cardboard', 'plywood'], mix: { wear: 4, goat: 6 }, clock: '1:00 P.M.',
    pitch: ["Bro. Petting zoo.", "Bro, it's one dog. Beef's in. And I know a guy with goats, bro.", "Bro, do the goats eat walls? Bro, everybody eats walls if you're late with lunch."],
    half: 'Goats, half trained', gary: 'Beef knew about the goats before any of us did.',
    asks: ['Which one is the friend?', 'Can I pet that guy?', 'It ate my ticket.', 'That dog is judging me.'], vern: 'Two stars. The dog was professional.' },
  { id: 'sushi', rule: 'plate', name: 'MIDNIGHT SUSHI', short: 'MIDNIGHT SUSHI', where: 'Behind the strip mall', floor: 'kitchen', colors: ['#26305e', '#ffe0d0'], due: 560, gap: 5.6, crowd: 3.9, verb: 'SERVE',
    brings: ['sushi', 'hibachi', 'tin', 'hibachi', 'cardboard', 'curtain'], mix: { wear: 4, fire: 6 }, clock: '4:00 P.M.',
    pitch: ["Bro. Sushi. At midnight. It's four in the afternoon, bro, that's how early we are.", "Bro, there's no lake, so there's no fish. Don't worry about what it is, bro.", "Bro, the grill's a little spicy. If something's on fire, stomp it. If it's the fish, plate it."],
    half: 'Sushi, half raw', gary: 'Kevin was never on the menu.',
    asks: ['Is this a hot dog?', 'What part of the lake?', 'Extra ginger. No fish.', 'It blinked.'], vern: 'Two stars. Kevin deserves better.' },
  { id: 'casino', rule: 'ride', name: 'THE LUCKIER DOME', short: 'LUCKIER DOME', where: 'Next door to the Lucky Dome', floor: 'casino', colors: ['#c8242c', '#ffd85a'], due: 570, gap: 5.2, crowd: 3.7, verb: 'DEAL', pay: 1.3,
    brings: ['slots', 'wheel', 'carpet', 'slots', 'carpet', 'bubble'], mix: { wear: 4, dark: 3, fire: 1, thief: 2 }, clock: '7:00 P.M.',
    pitch: ["Bro. A second casino. Next to my first casino.", "Bro, I'm the competition now. Somebody's gotta take me down, bro, and it's me.", "Bro, the power's on an extension cord from the other one. If it goes dark, hit something."],
    half: 'A casino, half legal', gary: 'He lost to himself last week and he was upset both ways.',
    asks: ["I'm due.", 'Is this one luckier?', 'I bet my shoes.', 'Do you validate?'], vern: 'Two stars. I won. They paid me in slushie.' },
  { id: 'chapel', rule: 'pair', name: 'TILL DOME DO US PART', short: 'TILL DOME', where: "St. Dome's back lawn", floor: 'chapel', colors: ['#e8638a', '#ffffff'], due: 590, gap: 4.9, crowd: 3.5, verb: 'MARRY',
    brings: ['altar', 'cake', 'curtain', 'noodles', 'plywood', 'cake'], mix: { wear: 4, reed: 6, fire: 1 }, clock: '9:00 P.M.',
    pitch: ["Bro. Weddings. Don't look at June, bro.", "Bro, two hundred a head and Glenn's officiating. Temporarily.", "Bro, there's an organ. Something's been answering it, bro, up the drains. Walk it off."],
    half: 'A wedding, half planned', gary: 'June picked the flowers herself and did not say what for.',
    asks: ['We met in line.', 'Is it binding?', "I'm the ex.", 'I object. Generally.'], vern: 'Two stars. I cried. That was the smoke.' },
  { id: 'everything', rule: 'all', name: 'THE EVERYTHING', short: 'EVERYTHING', where: 'Brickland', floor: 'patch', colors: ['#8a4ae0', '#ffe45c'], due: 540, gap: 4.5, crowd: 3.2, verb: 'EVERYTHING',
    brings: [], mix: { wear: 5, fire: 3, spill: 3, goat: 3, reed: 2, dark: 1 }, clock: '11:00 P.M.',
    pitch: ["Bro. I'm out of ideas, bro. So it's all of them.", "Bro, there's no delivery. Nobody'll take half anymore. It's just what we saved.", "Bro... keep this one up. That's it. That's the pitch, bro."],
    half: 'Everything', gary: 'He kept a frame in the van for six years, and it is empty.',
    asks: ['One of everything.', 'Is this the line?', 'Marry me in the tub.', 'Wait. This is kind of good.'], vern: 'Two stars.' }
];

const GUYS = [
  { id: 'tape', name: 'The good tape', who: 'Gary had some', does: 'Repairs go 60% faster.', cost: 90 },
  { id: 'clogs', name: "Vern's non-slip clogs", who: 'Vern, reluctantly', does: 'Nobody slips in anything again.', cost: 50 },
  { id: 'coffee', name: 'A can of coffee', who: '"For the crew. - D."', does: 'Everyone moves 12% faster.', cost: 100 },
  { id: 'kevin', name: 'Kevin, on loan', who: 'Vern wants him back', does: 'Customers wait 30% longer. He calms people.', cost: 80 },
  { id: 'ext', name: 'Fire extinguisher', who: 'Expired', does: 'Fires go out in one tap.', cost: 60 },
  { id: 'guy', name: 'Another guy', who: 'Not the usual guy', does: 'Two extra pieces of junk with every business.', cost: 110 },
  { id: 'todd', name: 'Officer Todd', who: 'Off duty, he thinks', does: 'Half of all tantrums just don\'t happen.', cost: 80 },
  { id: 'jar', name: 'The swear jar', who: "June and Zeke's wedding fund", does: 'Every time a crew member gets flattened, $5 in the till.', cost: 60 },
  { id: 'helmets', name: 'Bike helmets', who: 'Four different sizes, all small', does: 'You get back up twice as fast.', cost: 70 }
];

const SAY = {
  point: ['Bro. Somebody stand THERE.', 'Bro, that spot. Feel that spot.', "Bro, THAT'S the money corner.", 'Bro, wave at the road.', "Bro, I'm seeing a gong here.", 'Bro, can we get more THIS.'],
  praise: ['Bro. Genius. Mine.', 'Bro, I supervised that.', "Bro, that's leadership.", "Bro, you're such a J. Love you."],
  brick: ['I supervise, bro.', "I've got a guy, bro. The guy is me.", 'Bro, is it supposed to lean?', "Bro, nobody touch anything. Touch that.", 'Bro, this is the one.', 'Half up front, bro.'],
  phone: ["Bro. BRO. It's HER.", 'Bro, tell HER I\'m dead.', "Bro, take it. Take the phone, bro."],
  phoneLost: ['BRO SHE LEFT A VOICEMAIL', 'BRO. BRO. BRO.'],
  won: ['She won.', 'She won again.', 'It was about the couch. She won.'],
  junePut: ['Per my last email.', 'Go water yourself.', "That's going in your file."],
  zeke: ['Shipped it.', 'Works on my machine.', 'Hotfix is live.'],
  cache: ['bzzt. Oops in advance.', 'bzzt. Please rate this response.'],
  gary: ['Yep.'],
  bonk: { gary: ['...'], zeke: ['Known issue!', 'OW. Shit.'], june: ['Oh, you little shit.', 'That is going in a FILE.'], cache: ['bzzt.', '...buffering.'], volt: ['Clip that. CLIP that.', 'Ow! Did you get it?'], trish: ['WHO left that there?', 'I am a GRANDMOTHER.'], kael: ['I counted that.', 'Eleven.'], mort: ['How tedious.', 'I saw that coming.'] },
  volt: ["Hold up, I'm filming. Do something crazy.", "Chat, we're LIVE."], trish: ["DON'T MAKE ME TURN THIS AROUND.", 'I will COUNT to THREE.'], kael: ['Somebody has to fix the valves.', "I'm early. You're high."], mort: ['Still alive. How tedious.', 'Hold still, meat.'],
  mad: ['Unbelievable!', "I'm telling the H.O.A.!", 'My TIME!', 'This is bullshit!', 'I want half back!'],
  beef: ["Woof. (That one's next.)", 'Woof. (Over here, genius.)', 'Woof. (I counted the screws.)', 'Woof. (Go to bed.)']
};
const GUESTS = {
  volt: { name: 'Volt', say: "Hold up, I'm filming. Do something crazy.", note: 'Volt is filming. Here comes a crowd.' },
  sum: { name: 'Madame Sum', say: 'You will be invoiced.', note: "Madame Sum is here. Serve her, or have June show her out." },
  desmond: { name: 'Desmond', say: 'You gonna finish that?', note: 'Desmond is eating the money off the floor.' },
  glenn: { name: 'Mayor Glenn', say: 'Temporarily.', note: 'Serve the Mayor and nothing breaks. Temporarily.' },
  todd: { name: 'Officer Todd', say: "Halt. Mayor's orders. I think.", note: 'Officer Todd would like a turn.' },
  trish: { name: 'Trish', say: "Don't make me turn this around.", note: 'Trish does not wait in lines.' }
};
const BOOTH = {
  open: ['HAL: Welcome back. They appear to have opened.', 'HAL: Doors are open. One of them is a mattress.', 'NIGEL: I would eat here, Hal. HAL: It is not food, Nigel.'],
  fall: ['HAL: That was load-bearing, Nigel. NIGEL: Which one?', 'HAL: There goes a wall. NIGEL: More room, Hal!', 'NIGEL: Is it meant to be on the floor?', 'HAL: It has laid down.'],
  fire: ['HAL: That is a fire. NIGEL: Cozy.', 'NIGEL: Smells like dinner, Hal.', 'HAL: Somebody stomp that.'],
  slip: ['HAL: We have a slip. NIGEL: Looks comfy.', 'NIGEL: I did that at my wedding.'],
  thrown: ['HAL: June has shown someone the sky.', 'HAL: And he is out of the building. NIGEL: Did he have a coat?'],
  brickThrown: ['HAL: She has thrown out the owner. NIGEL: Can you do that? HAL: She did.'],
  dark: ['HAL: We have lost the lights. NIGEL: I thought I blinked.'],
  goat: ['HAL: That goat is eating a wall. NIGEL: Which sauce?'],
  reed: ['HAL: Something is coming up the drain. NIGEL: Is it the plumber?'],
  boss: ['HAL: It is the Grand Organ. NIGEL: I voted for him!', 'HAL: It has come for the noise, Nigel. NIGEL: Should I whisper?'],
  fed: ['HAL: It ate that. NIGEL: I would have.', 'NIGEL: He is a growing boy, Hal.', 'HAL: That was a wall. NIGEL: Now it is lunch.'],
  full: ['HAL: It is full. NIGEL: So am I, Hal. So am I.'],
  last: ['HAL: Ten seconds, Nigel. NIGEL: Until what?'],
  lake: ['HAL: The lake is back. NIGEL: Did it say where it was?', 'HAL: The lake has returned. Nobody make eye contact with it.', 'NIGEL: Linda looks well, Hal. HAL: She does look well.'],
  collapse: ['HAL: And there it is.', 'HAL: Down it comes. NIGEL: Again!', 'NIGEL: I had shares in that, Hal.']
};

// How each business actually works. The last one runs through all of them.
const RULES = {
  air: { chip: 'Air', now: "NOW IT'S A BOUNCE HOUSE", how: 'The place runs on air. Work the pump, or the whole building goes soft.', coach: 'Watch the air. Hold {use} at the yellow pump before the building goes soft.' },
  soak: { chip: 'Tubs', now: "NOW IT'S HOT TUBS", how: "Nobody gets out of a tub. They tip while they soak, but they block the line until you haul them out.", coach: 'They pay, then they get in and stay in. Hold {use} to haul them out when the line backs up.' },
  beef: { chip: 'Beef', now: "NOW IT'S A PETTING ZOO", how: 'Beef is the whole zoo. Carry him to a line and he works it alone, until he gets bored.', coach: 'Pick Beef up with {use} and put him at the longest line. He does the rest.' },
  plate: { chip: 'Plates', now: "NOW IT'S SUSHI", how: 'No plate, no sale. Load up at Order Up, three at a time, and walk it over.', coach: 'Hold {use} at Order Up to load plates, then take them to the line.' },
  ride: { chip: 'Casino', now: "NOW IT'S A CASINO", how: 'Let go to cash out. Keep holding and the bet grows, until they win and you get nothing.', coach: 'Hold {use} to deal, let go to cash out. Keep holding and the money grows. Or vanishes.' },
  pair: { chip: 'Couples', now: "NOW IT'S A WEDDING", how: 'It takes two. Marry the first two people in a line. Clear out anyone who objects.', coach: 'You need two people in a line to marry anybody. They do not have to know each other.' }
};
Object.assign(SAY, { soak: ["I'm not getting out.", 'Five more minutes.', "I live here now.", 'Is this one mine?'], bored: ['Woof. (Union break.)', 'Woof. (I have done enough.)'], ido: ['I do.', 'Sure.', 'Is this legally you?', "What's your name again?"], object: ['I object!', 'I OBJECT. To the vibe.', 'I object! Who are these people?'], bust: ['I WON! I never win!', 'Pay me, dome boy!', "I'm rich! I'm buying shoes!"] });

// From season two on, every job comes with a problem. So does any single job, if you let it.
const TWISTS = {
  rain: { name: 'The Dome is leaking', how: 'It never rains here. Tonight it does. Puddles everywhere, but fires go out faster.', say: "Bro, that's not rain. That's the Dome being generous, bro." },
  goats: { name: 'The goats never left', how: 'There are goats now. There will always be goats.', say: 'Bro, the goats come with the property, bro.' },
  spawns: { name: 'Patch 0.47', how: 'Zeke shipped something. Spawns in little hats are running off with the cash. Delete them.', say: 'Bro, Zeke pushed a thing. Watch your wallet, bro.' },
  rush: { name: 'Channel Six ran a segment', how: 'Everybody saw it. Twice the crowd, and they tip.', say: 'Bro. We were on TV, bro. Fix your face.' },
  half: { name: 'Half of the half showed up', how: 'Only three new pieces came. The invoice is a quarter lighter.', say: 'Bro, the guy had a guy, bro. That guy kept half.' }
};
const GIFTS = { air: 'balloon', soak: 'ring', beef: 'balloon', plate: 'sushi', ride: 'bag', pair: 'bouquet' };

// The first shift. {use} and {move} become whatever this player is holding. Brick has no training in training.
const TRAINING = [
  { id: 'walk', text: 'Walk around. {walk}.', done: "Bro. You're a natural." },
  { id: 'grab', text: 'Go to the arrow and press {use} to grab some junk.', done: 'Bro, careful, that was a business.' },
  { id: 'place', text: 'Carry it to the arrow and press {use}. Anything goes anywhere.', done: "Bro. That's a wall now." },
  { id: 'serve', text: 'A customer. Stand by the front of the line and hold {use}.', done: 'Bro. MONEY.' },
  { id: 'cash', text: 'They throw money on the floor. Walk over it.', done: "Bro, it's on you now. Literally." },
  { id: 'bank', text: 'Walk it to the till. That pays the rent. Whatever you keep buys hats.', done: "Bro, or don't. I didn't see anything." },
  { id: 'tape', text: 'That one is coming down. Face it and hold {use} to tape it.', done: 'Bro. Better than new, bro.' },
  { id: 'pump', text: 'This place runs on air. Hold {use} at the yellow pump.', done: "Bro, air's free." },
  { id: 'move', text: 'Everybody has one move. Press {move} for yours: {name}.', done: "Bro. I've got a guy. The guy is you." },
  { id: 'save', text: 'It always falls down. Grab junk and get it to the blue tarp. Let go while running to throw it.', done: "Bro. That's tomorrow's building." }
];
const MOODS = { easy: { name: 'Slow day', due: .72, wear: .7, gap: 1.35 }, normal: { name: 'Normal day', due: 1, wear: 1, gap: 1 }, rough: { name: 'Long day', due: 1.28, wear: 1.35, gap: .78 } };

// Channel Six takes one good picture per job. These go underneath it.
const STILLS = {
  brickHit: ['Local owner meets own inventory.', 'He supervised that.', 'Brick, briefly horizontal.'],
  brickOut: ['Owner asked to leave own business.', 'Management has left the building.'],
  thrown: ['Customer shown the sky.', 'Service with a trajectory.', 'They were asked nicely first.'],
  flat: ['It was load-bearing.', 'The wall had feelings about it.', 'Workplace safety: pending.'],
  slip: ['Wet floor discovered.', 'The puddle was there first.'],
  fire: ['Kitchen described as "spicy".', 'Warm. Inviting. On fire.'],
  goat: ['Goat, on break.', 'Health inspector reports for duty.'],
  hop: ['One bounce.', 'Air: still free.'],
  soak: ['They live there now.', 'Do not ask them to leave.'],
  wed: ['They met in line.', 'It is binding. We checked.'],
  organ: ['Candidate stays for lunch.', 'He would like your vote and your wall.'],
  fall: ['It was open all day.', 'And there it is.', 'Structurally, it was a phase.'],
  held: ['It held.']
};

// Two or more people on the couch: everybody gets one award on the invoice. {n} is the number, whichever job it was.
// [what is counted, how much one of them is worth, the title, the line under it]
const AWARDS = [
  ['served', 1, 'Employee of the Day', 'Served {n}. There is no prize.'],
  ['fixed', 1.1, 'Tape Person', 'Taped {n} things that needed a carpenter.'],
  ['placed', 1.3, 'Load-Bearing', 'Put up {n} pieces. Some of them stayed.'],
  ['caught', 2.4, 'Soft Hands', 'Caught {n} out of the air.'],
  ['bonk', 2, 'Floor Manager', 'Spent the shift on it. Flattened {n} times.'],
  ['beaned', 2.4, 'Workplace Hazard', 'Hit {n} people with a building.'],
  ['kept', .04, 'Light Fingers', 'Forgot to bank ${n}. Forgot.'],
  ['banked', .012, 'Suspiciously Honest', 'Put ${n} in the till. Voluntarily.'],
  ['calls', 4, 'Good Listener', 'Took {n} of HER calls.'],
  ['busts', 3, 'The House Lost', 'Gambled away {n} sure things.'],
  ['shooed', 1.8, 'Animal Control', 'Had words with {n} goats, or similar.'],
  ['fires', 2.2, 'Fire Marshal', 'Stomped {n} fires. In those shoes.'],
  ['hauled', 1.5, 'Lifeguard', 'Pulled {n} people out of tubs. They were fine.'],
  ['marks', 3, 'Yes Man', 'Did {n} things because Brick pointed.'],
  ['pumps', 1.2, 'Full of Air', 'Pumped {n} times.'],
  ['hung', 3.5, 'Left Hanging', 'Offered {n} high fives to nobody.'],
  ['fed', 3, 'Organ Donor', 'Fed it {n} pieces of the building.'],
  ['tossed', 1, 'Good Arm', 'Threw {n} pieces. Aimed some of them.']
];
const HANDS = { caught: ['Got it!', 'MINE.', 'Hands!', 'Oh, nice.'], five: ['YES.', 'Up top!', 'Team!'], hung: ['...', 'Cool. Cool.', 'Fine.'] };

// The junk fight. No rent, no customers, no point. Brick referees.
const FIGHT = {
  how: ['Hit somebody with junk: one point.', 'Catch a throw: two points. Face it, hands empty.', 'Hit Brick: lose a point. He is the referee, bro.', 'The last twenty seconds count double.'],
  moves: { gary: ['Brace', 'Nothing can hit you for five seconds.'], zeke: ['Hotfix', 'The nearest junk is in your hands now.'], june: ['Escort out', 'Throw whoever is closest. One point.'], cache: ['The button', 'You run at double speed. Only you, for once.'], volt: ['Go live', 'Your points count double for eight seconds.'], trish: ['Mom voice', 'Everybody near you drops it.'], kael: ['The valves', 'A burst of water knocks everyone near you over.'], mort: ['Borrowed time', 'Everybody else stops for two seconds.'] },
  ref: ['Bro! Good hustle, bro!', "Bro, is that legal? I'll allow it.", "Bro, that's a flag. I don't have a flag.", 'Bro, not the face. Bro, okay, the face.', "Bro, I'm neutral. I'm so neutral.", 'Bro, that was my good dryer.'],
  hit: ["BRO. I'm the REF, bro.", 'Bro! Minus one, bro!', 'Bro, that counts as assault. And minus one.'],
  start: ['Bro. Fight, bro.', 'Bro, clean fight, bro. Dirty junk.'], double: 'Bro! Double points, bro!', sudden: 'Bro, a tie? Bro. Next hit wins, bro.',
  win: { gary: 'Yep.', zeke: 'Shipped it.', june: 'I have that on paper now.', cache: 'bzzt. Victory. Oops.', volt: 'Clip that. CLIP that.', trish: 'And THAT is what happens.', kael: 'I was early.', mort: 'I have been at this a while.' },
  verdict: ['Vern watched the whole thing. He asked for his dryer back.', 'The Gazette calls it "a sporting event, technically."', 'Channel Six has asked everyone to do it again, slower.', 'Nobody was hurt in a way that shows.']
};
