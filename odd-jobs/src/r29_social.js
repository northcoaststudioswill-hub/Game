// ===== r29_social.js (round 25): friendships and rivalries =====
// The owner's list for this round includes "Build friendships and rivalries". This file adds a standing
// (-100..100) with each of the 21 cast members who already live in town, moved by things that already happen
// (jobs, races, gifts, a daily chat, bonks, car hits, smashing by their place, honking, Todd's chases) and
// felt through things that already exist (their greetings and barks, shop prices, the garage repair, the
// Hit & Run meter, the race machinery, the pause menu).
// Nothing new is built in the world. No parody character and no Cousin Dan is touched or mentioned.
// Shared with this round's other files: relBump29social(npcId, delta, why), relGet29social(npcId).
// Uses, when they exist: giftTake29market(), giftCount29market(), fine29civic(amount, reason).
// Save: S.r29social = { rel: { id: { s, m, w, d, c, g, gd } }, seen: {}, q: [[id, 'f'|'r']], hrs, fd: {}, ... }.
const M29social = { err: 0, firstErr: '', bumps: 0, tierChanges: 0, toasts: 0, chats: 0, dailies: 0, gifts: 0, giftLiked: 0, giftHated: 0, perks: 0, slides: 0, snacks: 0, freeRepairs: 0, rebates: 0, surcharges: 0, towFees: 0, pushback: 0, greets: 0, heckles: 0, moments: 0, sprintOffers: 0, sprints: 0, sprintWins: 0, sprintLosses: 0, complaints: 0, fines: 0, hits: 0, bonks: 0, smashes: 0, pageOpens: 0, lines: 0 };
function err29social(e) { M29social.err++; if (!M29social.firstErr) M29social.firstErr = String(e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e).slice(0, 400); }
const IDS29social = ['beef', 'vern', 'june', 'kael', 'glenn', 'brick', 'mort', 'volt', 'todd', 'will', 'erin', 'louie', 'marcus', 'derek', 'bottie', 'merv', 'hank', 'pappy', 'trish', 'zeke', 'soggy'];
const ELIG29social = {}; for (let i = 0; i < IDS29social.length; i++) ELIG29social[IDS29social[i]] = 1;
// tiers, named the way the town talks (Vern rates everything two stars; he once gave five, in private)
const TIERS29social = [
  { k: 'nemesis', min: -100, name: 'ON THE LIST', gloss: 'nemesis', col: '#ff5a5a' },
  { k: 'rival', min: -59, name: 'TWO STARS', gloss: 'rival', col: '#ff9a5a' },
  { k: 'stranger', min: -24, name: 'TEMPORARY', gloss: 'stranger', col: '#aab4c8' },
  { k: 'neighbor', min: 10, name: 'NEIGHBOR', gloss: 'neighbor', col: '#9fd8ff' },
  { k: 'friend', min: 35, name: 'GOOD PEOPLE', gloss: 'friend', col: '#9be8a0' },
  { k: 'best', min: 70, name: 'FIVE STARS, IN PRIVATE', gloss: 'best friend', col: '#ffd866' },
];
function tierOf29social(s) { let t = TIERS29social[0]; for (let i = 1; i < TIERS29social.length; i++) if (s >= TIERS29social[i].min) t = TIERS29social[i]; return t; }

// ---------------- the lines. f: friend greetings/barks, bf: best friend, r: rival, nm: nemesis, hint: a friend's tip,
// mf / mr: the one-time scene when they first become a friend / a rival, gl / go / gh: gift loved / fine / hated,
// like / hate: gift names they love or cannot stand, cmp: the petty complaint, sp: the impromptu sprint ----------------
const DATA29social = {
  beef: {
    f: ['Woof. (TRANSLATION: "You may stay.")', 'Woof. (TRANSLATION: "I saved you the cold spot on the porch.")', 'Woof. (TRANSLATION: "Good human. Do not let it go to your head.")'],
    bf: ['Woof. (TRANSLATION: "You are pate adjacent. That is the highest rank.")'],
    r: ['Woof. (TRANSLATION: "No.")', 'Woof. (TRANSLATION: "I know what you did. I am low to the ground. I see everything.")', 'Woof. (TRANSLATION: "The sign says OUT. For you it means OUT.")'],
    nm: ['(Beef turns around and sits facing the other way. TRANSLATION: "This is the review.")'],
    hint: 'Woof. (TRANSLATION: "Phone booths bring your car. Then go to bed.")',
    mf: [['beef', 'Woof. (TRANSLATION: "I have reviewed your file.")'], ['beef', 'Woof. (TRANSLATION: "Friend. Provisional. Bring pate.")']],
    mr: [['beef', 'Woof. (TRANSLATION: "I have opened a ticket about you.")'], ['beef', 'Woof. (TRANSLATION: "Priority: P0. Assigned to: me.")']],
    gl: 'Woof. (TRANSLATION: "This is correct. You may go.")', go: 'Woof. (TRANSLATION: "I will bury it. That is a compliment.")', gh: 'Woof. (TRANSLATION: "This is not pate. This is an insult with a bow on it.")',
    like: /pate|bone|treat|snack|ball|squeak|blanket|jam/i, hate: /candle|scent|perfume|siren|horn|strobe/i,
    cmp: 'BEEF FILED A COMPLAINT (ONE PAW PRINT)\n"Woof." Translation: "Them."',
  },
  vern: {
    f: ['Regular customer. I do not say that. I wrote it on a receipt.', 'You may run at this establishment. Once.', 'Air is free. For you it is also good air.'],
    bf: ['Three stars. Do not tell Gary.'],
    r: ['One star. I am reviewing your face.', 'We walk at this establishment. You, we walk out.', 'Air is free. Not for you. For you it is a dollar.'],
    nm: ['Zero stars. I had to draw a new box on the receipt.'],
    hint: 'Tip. Phone booths call your car. Service: two stars.',
    mf: [['vern', 'I reviewed you. On a receipt. Do not read it.'], ['vern', 'It says three stars. It says "would allow again."'], ['vern', 'The tow fee is waved. I waved at it. It left.']],
    mr: [['vern', 'I wrote you a review.'], ['vern', 'One star. "Loud. Parks crooked. No snacks."'], ['vern', 'There is a tow fee now. It is new. It is yours.']],
    gl: 'Sealed. Correct. Three stars.', go: 'A gift. Two stars. That is my highest public rating.', gh: 'One star. I am keeping the bag. The bag gets two.',
    like: /slushie|blue|receipt|night|snack|jerky|neon|sign/i, hate: /flower|scent|perfume|candle|lava/i,
    cmp: 'VERN POSTED A REVIEW OF YOU\n"One star. Would not recommend."',
    sp: { type: 'tow', ch: 'Race you to that marker. Loser gets reviewed.', win: 'You were faster. Two stars. That is up from one.', lose: 'Slow. One star. I am laminating it.' },
  },
  june: {
    f: ['You get the good zucchini. Not the display zucchini.', 'No incident reports today. I checked twice.', 'Go water yourself. I mean it kindly.'],
    bf: ['I saved you a seat at the wedding. Date: still Monday.'],
    r: ["That's your tenth write-up. I had to buy a second binder.", 'The zucchini is two for one. For you, one for two.', 'Stand over there. Further. That is the customer line now.'],
    nm: ['The binder has your name on the spine now.'],
    hint: 'Smash less by the stand and Todd stays slow. That is advice. Not a report.',
    mf: [['june', 'I tore up three of your incident reports.'], ['june', 'I kept the funny one.'], ['june', 'Come by once a day. I will have something for the car. It is a muffin. It works.']],
    mr: [['june', 'I am opening a binder. It is just for you.'], ['june', 'Prices at my stall went up. The sign says "weather." It is not weather.']],
    gl: 'Oh, that goes right on the stand. Front row.', go: 'Thank you. I will log it. Under "nice."', gh: "That's going in the incident report. Under \"gifts, bad.\"",
    like: /seed|jar|flower|string|basket|soup|lantern|zucchini|garden|shade/i, hate: /plastic|neon|horn|siren|strobe|lava/i,
    cmp: 'JUNE FILED AN INCIDENT REPORT\n"Loitering. With intent to loiter."',
  },
  kael: {
    f: ["You're early. I noted it. Favorably.", 'I moved your file to the short stack.', 'Four hundred and twelve people today. One I was glad to count.'],
    bf: ['I stamped your file APPROVED. I do not own that stamp. I made it.'],
    r: ["You're late. I counted how late.", 'Your file has a tab now. The tab is red.', 'Noted. Formally. In ink. Twice.'],
    nm: ['Your file has its own cabinet. The cabinet is locked.'],
    hint: 'The yellow mark is always your next job. I filed it under "obvious."',
    mf: [['kael', 'I have amended your file.'], ['kael', 'It said "citizen." It now says "tolerable citizen."'], ['kael', 'That is the highest grade the form allows.']],
    mr: [['kael', 'I counted your offenses. Then I counted them again.'], ['kael', 'Same number. Larger font.'], ['kael', 'A complaint will be filed. I am the one who files them. It will be quick.']],
    gl: 'Itemized, labeled and useful. I am moved. Slightly.', go: 'Received. Filed under "gifts, unsolicited, acceptable."', gh: 'I am filing this under "why."',
    like: /desk|pen|stamp|clip|ledger|folder|file|bank|reading|shade/i, hate: /glitter|confetti|party|horn|lava|disco/i,
    cmp: 'KAEL FILED FORM 2-B AGAINST YOU\n"Conduct: counted. Found excessive."',
  },
  glenn: {
    f: ['A constituent! A good one. Temporarily. No. Permanently.', 'I am naming a pothole after you. With honor.', 'Next question. No, wait. You may have two.'],
    bf: ['You are in the coalition now. It is me, you and a goose.'],
    r: ['No comment. About you, specifically.', 'You are a temporary problem. I checked with Kael.', 'Next question. From anyone else.'],
    nm: ['I ran against you in my head. I won. Narrowly.'],
    hint: 'The goose board by Town Hall pays. I take the credit. You take the money.',
    mf: [['glenn', 'I would like to announce a friendship.'], ['glenn', 'It is permanent. I have never said that word on purpose.'], ['glenn', 'Next question.']],
    mr: [['glenn', 'I have declared you a problem.'], ['glenn', 'Temporarily. Kael, how long is temporarily?'], ['kael', 'Day 1468, Mayor.']],
    gl: 'For me? I accept it on behalf of the town. And keep it.', go: 'Approved. Pending me. Approved.', gh: 'I am returning this to the voters.',
    like: /sign|sash|ribbon|flag|spot|trophy|goose|gold|chandelier/i, hate: /used|broken|dim|cheap|bare|second/i,
    cmp: 'MAYOR GLENN ISSUED A STATEMENT ABOUT YOU\n"No comment." It ran eleven pages.',
    sp: { type: 'float', ch: 'A race! To that marker. I am behind in the polls and ahead in the float.', win: 'I concede. Temporarily. That is my first concession.', lose: 'I won! Kael, write that down before it changes.' },
  },
  brick: {
    f: ['Bro. Friends and family rate. You are the friends.', 'Bro, I told my wife about you. She is real. She said hi.', 'Take a loaner plunger. On the house. Half the house.'],
    bf: ['Bro. Full up front. For you I pay it myself.'],
    r: ['Bro. For you it is all up front.', "Bro, I'm invoicing you for standing there.", 'Half off. Of my patience. Bro.'],
    nm: ['Bro. I named a late fee after you.'],
    hint: 'Bro. Win all three street races and I open the bonus race. Odds are great. For me.',
    mf: [['brick', 'Bro.'], ['brick', 'You get the real price now. The one under the sticker.'], ['brick', 'Do not tell the other bros.']],
    mr: [['brick', 'Bro. I ran your numbers.'], ['brick', 'You are a bad investment. Prices went up. Just yours.'], ['brick', 'It is not personal, bro. It is half personal.']],
    gl: 'BRO. That is merch. That is going in the window.', go: 'Bro. Nice. I will sell it later. With love.', gh: 'Bro. I would not take this at half off.',
    like: /chain|shades|gold|neon|plunger|sign|deal|lava|disco|second/i, hate: /receipt|ledger|form|reading|desk/i,
    cmp: 'BRICK SENT YOU AN INVOICE\n"Bro. For vibes. Half up front."',
    sp: { type: 'brickvan', ch: 'Bro. Me and you. That marker. I got odds on me.', win: 'Bro. You cost me money again. Respect.', lose: 'Bro. I bet on me. I always bet on me.' },
  },
  mort: {
    f: ['Hello, meat. Good meat.', 'I saved you a minute. Fresh off the vine.', 'I know how it ends. You do fine. Do not ask for details.'],
    bf: ['Hello, friend. I practiced that word. It tastes odd.'],
    r: ['Hello, meat. Spoiled meat.', 'I know how it ends for you. It is brief.', 'Your minutes are overdue. I charge interest in seconds.'],
    nm: ['I have stopped watering your minute.'],
    hint: 'A free minute of advice, meat. Keep moving and Todd tires. I have seen it.',
    mf: [['mort', 'Hello, meat.'], ['mort', 'I looked ahead. You come back tomorrow. And after.'], ['mort', 'How tedious. How nice.']],
    mr: [['mort', 'I foresaw this, meat.'], ['mort', 'I did not foresee how annoying it would be.'], ['mort', 'There will be paperwork. I have seen the paperwork.']],
    gl: 'I foresaw this gift. I am still pleased. That never happens.', go: 'A gift. I knew. Thank you anyway, meat.', gh: 'I saw this coming. I hoped I was wrong.',
    like: /clock|watch|candle|hourglass|tomato|minute|lantern|oil|antique/i, hate: /digital|led|neon|alarm|smart|rgb/i,
    cmp: 'MORT FILED A COMPLAINT, DATED NEXT WEEK\n"Meat was rude. Meat will be rude again."',
  },
  volt: {
    f: ['Chat likes you. Chat does not like anyone.', 'Eleven viewers and one of them is you. Respect.', 'Use code FRIEND. It does nothing. It is the thought.'],
    bf: ['Chat made you a mod. Chat is one guy. He is thrilled.'],
    r: ['Chat says you are mid. Chat is being nice.', 'Clipped it. Titled it "Local Clown, Part Nine."', 'Use code LOSER. It also does nothing.'],
    nm: ['Chat has a poll about you. Both answers are "no."'],
    hint: 'Chat tip: slow down next to me and I will race you. Chat types it every stream.',
    mf: [['volt', 'Chat. CHAT. We have a collab.'], ['volt', 'Eleven viewers saw you be decent. That is the whole audience.'], ['volt', 'You are on the banner now. Small. Bottom left.']],
    mr: [['volt', 'Chat voted. You are the villain arc.'], ['volt', 'Catch me on the road. First to the marker. Chat will be watching.'], ['volt', 'All eleven.']],
    gl: 'CHAT. Unboxing. This slaps. Chat says it slaps.', go: 'Free stuff! Chat loves free stuff. Thanks.', gh: 'Chat says return it. Chat says keep the box.',
    like: /ring|neon|led|rgb|energy|cam|sticker|lava|strobe|disco/i, hate: /candle|oil|antique|quiet|reading/i,
    cmp: 'VOLT POSTED A CLIP OF YOU\n"Local Clown, Part Nine." Eleven views.',
    sp: { type: 'hatch', col: 0xf06828, ch: 'Chat wants a sprint. You, me, that marker. Go.', win: 'GG. Chat clipped it. I come out fine in the clip.', lose: 'Chat says skill issue. I say it too.' },
  },
  todd: {
    f: ['Halt. No, wait. It is you. Carry on.', 'I looked you up. It says you are fine. I wrote that.', 'If you smash something small, I am looking at a bird.'],
    bf: ['You are my backup. Do not tell the other cruiser.'],
    r: ['Halt. I am practicing. On you.', 'I have a file on you. It is one page. I am adding a page.', 'You are under... suspicion. I looked that one up.'],
    nm: ['I asked the Mayor for a second pair of cuffs. For you. He said "temporarily."'],
    hint: 'Off the record. If you stop next to a cruiser, I have to bust you. So do not stop.',
    mf: [['todd', 'Halt. Friend. Is that allowed? I looked it up.'], ['todd', 'It is allowed.'], ['todd', 'Small stuff, I did not see. I was guarding a thing.']],
    mr: [['todd', 'I am watching you.'], ['todd', 'Both eyes. I usually use one.'], ['todd', 'The meter fills faster now. I do not know how. I am proud of it.']],
    gl: 'Is this a bribe? I looked it up. It is a gift. Thank you.', go: 'For me? Nobody gives me things. They mostly run.', gh: 'I am logging this as evidence. Of bad taste.',
    like: /flash|torch|donut|whistle|badge|snack|spot|siren|search|jam/i, hate: /smoke|fog|dark|lava|strobe/i,
    cmp: 'OFFICER TODD WROTE YOU UP\n"Cause: looked at me. Probably."',
    sp: { type: 'cruiser', ch: 'Pursuit drill. You and me, to that marker. It is legal. I think.', win: 'You win. I will tell the Mayor it was a tie.', lose: 'I won a chase. I have to sit down.' },
  },
  will: {
    f: ['Hey! I named a branch after you. It is a good branch.', 'You can push to main. Not really. Emotionally.', 'Approved. I did not even read it. That is trust.'],
    bf: ['You have merge rights to the house key. Erin signed off.'],
    r: ['I opened an issue about you. It has a label.', 'Changes requested. On you. As a person.', 'That was a bug, not a feature. You are the bug.'],
    nm: ['You are blocked. Not online. I mean I am standing in the door.'],
    hint: 'Tip: the garage repairs the car. I would have automated it. Erin said no.',
    mf: [['will', 'Okay, so I made a spreadsheet of people I like.'], ['will', 'You are row four. Louie is rows one through three.'], ['will', 'Shipped it.']],
    mr: [['will', 'I wrote a postmortem about you.'], ['will', 'Root cause: you. Action items: also you.'], ['will', 'I am filing a ticket with the town. A real ticket. I printed it.']],
    gl: 'Oh nice. Does it have an API? It does not matter. I love it.', go: 'Thanks! I will wire it to something. Erin will unwire it.', gh: 'Hm. I am closing this as "will not fix."',
    like: /led|smart|rgb|desk|usb|cable|neon|gadget|laser/i, hate: /candle|oil|antique|wick/i,
    cmp: 'WILL OPENED A TICKET ABOUT YOU\n"Severity: annoying. Status: reopened."',
    sp: { type: 'traffic', col: 0x30a898, ch: "Quick benchmark. First to that marker. I'm logging it.", win: 'Okay. The data says you are faster. I do not like the data.', lose: 'Benchmark passed. By me. Shipped it.' },
  },
  erin: {
    f: ['There you are. Nice and steady.', 'I planted a row for you. It is the straight one.', 'You can walk on the path. The good path.'],
    bf: ['You get a key to the shed. Do not tell Will there is a shed.'],
    r: ['Nope.', 'Off my beds. Off the path. Off the street, ideally.', 'I am not mad. I am keeping a list. Nice and steady.'],
    nm: ['I planted a hedge. It is where you usually stand.'],
    hint: 'Take corners slow when you carry something. Nice and steady wins those jobs.',
    mf: [['erin', 'I do not say this to many people.'], ['erin', 'You are welcome in the garden. On the path.'], ['erin', 'A slow day is still a good day. Come by on one.']],
    mr: [['erin', 'Nope.'], ['erin', 'I have written to the town about you. Politely. In full sentences.'], ['erin', 'That is worse. You will see.']],
    gl: 'Oh, that is lovely. That goes by the tulips.', go: 'Thank you. I will find it a spot. Everything gets a spot.', gh: 'Nope. Thank you. Nope.',
    like: /lantern|seed|flower|solar|string|garden|pot|tea|candle/i, hate: /neon|rgb|siren|horn|lava|strobe|disco/i,
    cmp: 'ERIN WROTE A POLITE LETTER ABOUT YOU\nIt was very polite. That is the problem.',
  },
  louie: {
    f: ['WOOF! (Louie does a full zoom around you. It is an honor.)', 'FRIEND. FRIEND. IS IT PATE TIME, FRIEND?', '(Louie brings you a stick. It is the good stick.)'],
    bf: ['BEST FRIEND. MUCH BEST. (Louie sits on your foot. You live here now.)'],
    r: ['BORK. (Louie does not zoom. Louie stands still on purpose.)', '(Louie looks at you. It is a look of judgment.)', 'NO PATE FOR YOU. LOUIE HAS DECIDED.'],
    nm: ['(Louie turns his back and sits. The tail does not move.)'],
    hint: '(Louie points his whole body at the nearest yellow mark. Louie is a professional.)',
    mf: [['louie', 'WOOF. WOOF WOOF.'], ['louie', '(Louie drops a tennis ball on your shoe. It is wet. It is binding.)'], ['louie', 'VERY GOOD HUMAN. ZOOM.']],
    mr: [['louie', 'BORK.'], ['louie', '(Louie carries a shoe to the middle of the road and leaves it there.)'], ['louie', '(It is not your shoe. Louie found a shoe. The message stands.)']],
    gl: '(Louie takes it and runs four laps. This is the highest review.)', go: 'WOOF. (Louie sniffs it and allows it.)', gh: '(Louie sniffs it. Louie sneezes. Louie leaves.)',
    like: /ball|bone|treat|squeak|pate|stick|snack|blanket|jam/i, hate: /candle|scent|perfume|siren|horn|strobe/i,
    cmp: 'LOUIE FILED A COMPLAINT WITH ERIN\nHe barked at the door you were near. She took notes.',
  },
  marcus: {
    f: ["Bro! My guy. And I've got a guy. So you're my guy's guy.", 'Friends rate, bro. Five stars for you. I wrote it myself.', 'You can look at the jar, bro. Do not touch the jar.'],
    bf: ['Bro. You can touch the jar. Once. Gently.'],
    r: ["Bro. That's reportable. You are reportable.", 'Call-out fee for talking to me, bro. Double rate.', 'I read your reviews, bro. I wrote them. One star.'],
    nm: ['Bro. I got a guy for problems like you. The guy is Derek. He is parking on your lawn.'],
    hint: 'Bro. Derek has a spare van for sale at the garage. Built different. Mostly.',
    mf: [['marcus', 'Bro. BRO.'], ['marcus', 'You are on the Flow Pros friends list. It is you and Derek.'], ['derek', 'Yep.']],
    mr: [['marcus', "Bro. I'm not mad. I'm reportable-mad."], ['marcus', 'Prices just went up. Call it a you fee.'], ['derek', 'Huh.']],
    gl: 'BRO. That is going on the van dash. Built different.', go: "Bro, thanks. I've got a shelf for that. The shelf is the van.", gh: "Bro. That's reportable.",
    like: /work|shop|wrench|tool|tape|jar|pipe|flash|flood/i, hate: /lava|scent|flower|antique|chandelier/i,
    cmp: 'MARCUS LEFT YOU A REVIEW\n"One star. Bro knows what bro did."',
    sp: { type: 'van', ch: 'Bro. Van versus you. That marker. All gas.', win: 'Bro. You beat the van. The van was loaded, bro. Still. Respect.', lose: 'All gas, bro. No brakes. Mostly no brakes.' },
  },
  derek: {
    f: ['Yep. Good to see you.', 'Saved you a spot. Parked next to it in one try.', 'You can ride in the van. Front seat.'],
    bf: ['You can drive the van. I said it. Yep.'],
    r: ['Nope.', 'Huh. You again.', 'Van is full. Of nothing. Still full.'],
    nm: ['(Derek rolls up a window. He is not in the van.)'],
    hint: 'Brake early. Park once. That is the whole trick.',
    mf: [['derek', 'Yep.'], ['derek', 'You are alright.'], ['derek', 'That is the most I have said since March.']],
    mr: [['derek', 'Huh.'], ['derek', 'I do not say much. I am saying this. Nope.'], ['derek', 'See you on the road.']],
    gl: 'Huh. Nice. Goes in the van.', go: 'Yep. Thanks.', gh: 'Nope.',
    like: /dash|dome|van|map|cone|coffee|work|flash|flood/i, hate: /lava|glitter|scent|neon|disco/i,
    cmp: 'DEREK FILED A COMPLAINT\nThe whole text is "Nope."',
    sp: { type: 'van', col: 0xe88020, ch: 'Race. That marker. Yep.', win: 'Huh. Fast.', lose: 'One try.' },
  },
  bottie: {
    f: ['FRIEND DETECTED. SMILE.EXE IS REAL THIS TIME.', 'YOU ARE ON MY GUEST LIST. THE LIST IS YOU. CLANK.', 'RATING YOU: FIVE STARS. YOU DO NOT HAVE TO RATE ME BACK.'],
    bf: ['BEST FRIEND REGISTERED. BACKING YOU UP TO THE CLOUD. CLANK CLANK.'],
    r: ['ERROR 403: YOU. FORBIDDEN.', 'YOUR OUTFIT IS A 404. YOUR CONDUCT IS A 500.', 'RATE LIMIT REACHED. THE LIMIT FOR YOU IS ZERO.'],
    nm: ['BLOCKLIST UPDATED. IT WAS EMPTY. NOW IT IS YOU.'],
    hint: 'HELPFUL TIP: MY STREET TEAM BOARD PAYS COINS. CLANK.',
    mf: [['bottie', 'NEW CONTACT SAVED.'], ['bottie', 'NAME: FRIEND. RINGTONE: CLANK.'], ['bottie', 'PLEASE DO NOT RATE THIS RESPONSE. JUST ENJOY IT.']],
    mr: [['bottie', 'THREAT DETECTED.'], ['bottie', 'FILING REPORT. SMILE.EXE HAS STOPPED RESPONDING.'], ['bottie', 'PLEASE RATE THIS RIVALRY.']],
    gl: 'GIFT ACCEPTED. JOY.EXE INSTALLED. CLANK CLANK CLANK.', go: 'THANK YOU. STORING IN CHEST CAVITY.', gh: 'ERROR 406: NOT ACCEPTABLE. RETURNING TO SENDER. YOU ARE THE SENDER.',
    like: /led|neon|rgb|battery|oil|bolt|record|cable|laser|disco|strobe/i, hate: /water|candle|wax|wet|wick|jam/i,
    cmp: 'LIL BOTTIE REPORTED YOU\n"USER FLAGGED. REASON: VIBES. CLANK."',
  },
  merv: {
    f: ['...Oh. Hello, warm one.', 'I stayed awake for you. It took all morning.', 'Sit by the shell. It is the good side.'],
    bf: ['...You are my favorite small one. Do not tell the lake.'],
    r: ['...Oh. It is the loud one.', 'I am asleep. This is me asleep. Go away.', 'You made me cold. On the inside. That is new.'],
    nm: ['...I will remember this. I remember everything. Slowly.'],
    hint: '...Keep a warm thing moving. Things cool when you stop. I would know.',
    mf: [['merv', '...Oh.'], ['merv', 'I have decided you are warm. Not the weather. You.'], ['merv', 'Come back. I will be here. I am always here.']],
    mr: [['merv', '...Small one.'], ['merv', 'I have been patient for two hundred years.'], ['merv', 'I am going to stop. Just for you.']],
    gl: '...It is warm. Oh. It is warm. Thank you, small one.', go: '...A thing. For me. I will sit near it.', gh: '...It is cold. Like the lake. Like you, a little.',
    like: /warm|heat|lamp|lantern|blanket|candle|lava|tea|sun/i, hate: /ice|cold|fan|slushie|fridge|strobe/i,
    cmp: 'BIG MERV SIGHED ABOUT YOU\nThe whole pier heard it. It took a minute.',
  },
  hank: {
    f: ['Evening. Roads are better with you on them.', 'I named a boulder after you. Small one. Good shape.', 'You can leave the dirt. I trust you on pavement.'],
    bf: ['Gerald likes you. Gerald is a boulder. That is not nothing.'],
    r: ["You're gravel.", 'Stay on the dirt. A different dirt.', 'I named a pothole after you.'],
    nm: ['I put up a sign. It has your face. It says DETOUR.'],
    hint: 'Push a boulder sideways. Never along the road. Slow beats fast.',
    mf: [['hank', 'Evening.'], ['hank', 'I do not talk to many drivers. Most of them are gravel.'], ['hank', 'You are road. Good road.']],
    mr: [['hank', 'Evening. It is not a good one.'], ['hank', "You're gravel. Loose gravel."], ['hank', 'I see you on my road, we settle it. Marker to marker.']],
    gl: 'Well. That is a fine thing. Roads are quiet. I am not.', go: 'Evening. Thank you. I will set it by Gerald.', gh: 'That is gravel in a box.',
    like: /head|lantern|rock|stone|map|shovel|road|flash|work|flood/i, hate: /neon|glitter|scent|lava|disco/i,
    cmp: 'HANK PUT UP A SIGN ABOUT YOU\n"SLOW. GRAVEL AHEAD."',
    sp: { type: 'tow', col: 0x786048, ch: 'My road. That marker. Stay off the dirt.', win: 'Huh. You are road after all.', lose: 'Gravel.' },
  },
  pappy: {
    f: ['You. Sit. In my day we did not have friends. I like it.', 'I saved you the end of the bread. That is the best part.', 'Speak up. No. That was perfect.'],
    bf: ['You are the fourth tent. There were three. Now there is you.'],
    r: ['In my day we traded people like you for a goat. A bad goat.', 'Speak up. No. Stop. Go home.', 'Bread is for friends. You get the bag.'],
    nm: ['In my day we had one enemy each. I saved mine. It is you.'],
    hint: 'When the lantern skips, somebody needs you. Go find the yellow mark.',
    mf: [['pappy', 'When I was your size I had one friend. He was a goat.'], ['pappy', 'You are better than the goat.'], ['pappy', 'Bread. Home. Come by.']],
    mr: [['pappy', 'In my day we settled this with bread. Stale bread. Thrown.'], ['pappy', 'I am too old to throw.'], ['pappy', 'I will write a letter. I have a stamp from before the Dome.']],
    gl: 'Well now. In my day this would have bought a tent.', go: 'A present. I will put it by the bread.', gh: 'In my day we buried things like this.',
    like: /lantern|bread|candle|oil|wool|wick|tent|antique|jam/i, hate: /neon|rgb|smart|led|lava|disco|strobe/i,
    cmp: 'PAPPY MAILED A LETTER ABOUT YOU\nThe stamp is older than the Dome.',
    sp: { type: 'traffic', col: 0xa0a0b0, ch: 'In my day we raced on foot. I have a sedan now. To the marker.', win: 'You beat an old man in a sedan. Be proud. A little.', lose: 'Three tents, a dream and a win.' },
  },
  trish: {
    f: ['Oh thank goodness, an adult. Hi.', 'Up since four. You are the first good thing since four.', 'You can ride in the Yukon. Front seat. I am serious.'],
    bf: ['DIANE! ...She says hi back. She never says hi back.'],
    r: ['Do NOT make me turn this Yukon around. At you.', 'Up since four. Not for this.', 'I count to three with you. I am at two.'],
    nm: ['Three. That is three. I counted.'],
    hint: 'Snacks calm a back seat. Crashes do not. I learned that twice.',
    mf: [['trish', 'Okay. I am putting you on the pickup list.'], ['trish', 'That is a real list. It has four names. One is Diane.'], ['trish', 'Do not make me regret it.']],
    mr: [['trish', 'I am using my calm voice.'], ['trish', 'You have heard the other voice. From across town.'], ['trish', 'I see you on the road, I am not turning around. I am going through.']],
    gl: 'Oh. Oh, that is actually nice. Up since four and now this.', go: 'Thank you. It goes in the Yukon. Everything goes in the Yukon.', gh: 'I have enough things that make noise.',
    like: /night|coffee|toy|juice|snack|soft|quiet|tea|reading|jam|shade/i, hate: /siren|horn|loud|strobe|glitter|disco/i,
    cmp: 'TRISH MENTIONED YOU IN THE GROUP CHAT\nForty parents saw it.',
    sp: { type: 'yukon', ch: 'I have nine minutes and a Yukon. That marker. Move.', win: 'Fine. You win. I had a car seat in the back. Empty. Still.', lose: 'Do not race a mom on a schedule.' },
  },
  zeke: {
    f: ['Hey. You are user number ten. The first one I like.', 'I put you in the patch notes. Under "thanks."', 'Works on my machine. For you I will check a second machine.'],
    bf: ['You have commit access to the garage. Not at 3:04 A.M. That is my time.'],
    r: ["Won't fix. That is my review of you.", 'You are a known issue.', 'I am shipping 0.48 just to break your save.'],
    nm: ['I named a crash after you. It happens on launch.'],
    hint: 'Hotfix tip: the garage fixes the car for coins. For friends I patch it free. Daily build.',
    mf: [['zeke', 'Okay. I do not have many users.'], ['zeke', 'You are in the credits now. It is a text file. It is a good text file.'], ['zeke', 'Bring the car to a garage. Friends get one free hotfix a day.']],
    mr: [['zeke', 'I filed a bug. The bug is you.'], ['zeke', 'Priority zero. Assigned to Beef.'], ['beef', 'Woof. (TRANSLATION: "Accepted.")']],
    gl: 'Oh, sick. That goes on the desk. Next to the fire.', go: 'Thanks. I will plug it in and see what breaks.', gh: "Works on nobody's machine.",
    like: /rgb|led|desk|energy|cable|keyboard|duck|neon|usb|laser/i, hate: /candle|oil|antique|wick/i,
    cmp: 'ZEKE FILED A BUG REPORT ABOUT YOU\n"Steps to reproduce: they show up."',
    sp: { type: 'hatch', col: 0xe0a820, ch: 'Speed test. You and me. That marker. It works on my machine.', win: 'Okay. Your build is faster. I will copy it.', lose: 'Shipped it. First.' },
  },
  soggy: {
    f: ['A friend of the crown. The crown is wet. So is the friend, now.', 'I remembered your face. I do not remember faces. I remembered yours.', 'You may stand in my court. I forgot how. You show me.'],
    bf: ['I name you Duke of the Dry Part. There is a dry part. It is small.'],
    r: ['Begone. I am a king. Briefly. Long enough for this.', 'The lake is wet. You are worse.', 'I forgot many things. Not what you did.'],
    nm: ['I banish you. To where you already are. Stay there.'],
    hint: 'Royal counsel: beat my court three times and a big car is yours. I forget which car.',
    mf: [['soggy', 'I am King Soggy. I forgot I could have friends.'], ['soggy', 'I remembered. Just now. It is you.'], ['soggy', 'The lake approves. I checked. It is still wet.']],
    mr: [['soggy', 'I declare you an enemy of the crown.'], ['soggy', 'It is my first declaration. I am a little nervous.'], ['soggy', 'Meet my court on the road. To a marker. For honor. I forget whose.']],
    gl: 'A gift for the king. It is dry. Nothing I own is dry. I love it.', go: 'The crown accepts. The crown drips on it. Sorry.', gh: 'Please. I am already wet. This plugs in.',
    like: /towel|duck|crown|umbrella|fish|candle|lantern|shell|oil/i, hate: /plug|electric|led|neon|rgb|usb|smart/i,
    cmp: 'KING SOGGY ISSUED A ROYAL DECREE ABOUT YOU\nIt got wet. Nobody can read it.',
    sp: { type: 'traffic', col: 0x4a9a8a, ch: 'I forgot I could stand. I did not forget I could race. That marker.', win: 'You win. I will go sit down. I remember how.', lose: 'The court wins. The lake saw.' },
  },
};
const JUNE_SNACK29social = 'Here. Zucchini muffin. It is for the car. Do not ask.';
const CAR_OWNER29social = { tow: 'vern', yukon: 'trish', float: 'glenn', pappycar: 'pappy', van: 'derek' };
for (const k in DATA29social) { const D = DATA29social[k]; M29social.lines += D.f.length + D.bf.length + D.r.length + D.nm.length + D.mf.length + D.mr.length + 5 + (D.sp ? 3 : 0); }

// ---------------- state ----------------
const CL29social = { t: 0, slow: 0, prevTime: -1, dirty: 0, saveT: 0, slideT: 0, shopNote: '', cmpT: 40 };
const CD29social = {};   // cooldowns: key -> time on CL29social.t
const CHIP29social = { el: null, acc: {}, why: {}, tier: {}, idT: {}, t: 0, h: 0, last: '' };
const SPR29social = { id: null, t: 0, cool: 45, marker: null };
function st29social() {
  let s = S.r29social; if (!s || typeof s !== 'object') s = S.r29social = {};
  if (!s.rel || typeof s.rel !== 'object') s.rel = {};
  if (!s.seen || typeof s.seen !== 'object') s.seen = {};
  if (!Array.isArray(s.q)) s.q = [];
  if (!(s.hrs >= 0) || !isFinite(s.hrs)) s.hrs = 0;
  if (!s.fd || typeof s.fd !== 'object') s.fd = {};
  return s;
}
function rec29social(id) { const st = st29social(); let r = st.rel[id]; if (!r || typeof r !== 'object') r = st.rel[id] = { s: 0 }; if (typeof r.s !== 'number' || !isFinite(r.s)) r.s = 0; return r; }
function day29social() { return Math.floor(st29social().hrs / 24); }
function relGet29social(id) { try { const s = S.r29social, r = s && s.rel && s.rel[id]; return r && typeof r.s === 'number' && isFinite(r.s) ? clamp(r.s, -100, 100) : 0; } catch (e) { return 0; } }
function tk29social(id) { return tierOf29social(relGet29social(id)).k; }
function isStar29social(id) { try { return typeof LV === 'function' && LV().star === id; } catch (e) { return false; } }
function npc29social(id) { const n = ELIG29social[id] ? NPCS[id] : null; return n && n.rig && n.rig.root && n.rig.root.visible ? n : null; }
function name29social(id) { return (CAST[id] && CAST[id].name) || String(id).toUpperCase(); }
function esc29social(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function cd29social(key, secs) { if ((CD29social[key] || 0) > CL29social.t) return false; CD29social[key] = CL29social.t + secs; return true; }
function busy29social() { return !!(MS || HR.chase || (typeof GIG !== 'undefined' && GIG.on) || (typeof G10 !== 'undefined' && (G10.fare || G10.ride)) || (typeof T11 !== 'undefined' && T11.call)); }
function inRoom29social() { return typeof IN7 !== 'undefined' && !!IN7.room; }
function px29social() { return P.onFoot ? P.x : car.x; }
function pz29social() { return P.onFoot ? P.z : car.z; }
// the shared hook: change how a cast member feels about you. Returns the new standing.
function relBump29social(id, delta, why) {
  try {
    if (!ELIG29social[id] || typeof delta !== 'number' || !isFinite(delta) || !delta || isStar29social(id)) return relGet29social(id);
    const r = rec29social(id), s0 = r.s, was = tierOf29social(s0).k;
    r.s = clamp(Math.round(s0 + delta), -100, 100); r.m = 1; if (why) r.w = String(why).slice(0, 64); r.u = r.s >= s0 ? 1 : 0;
    if (r.s === s0) return r.s;
    M29social.bumps++; CL29social.dirty = 1;
    const now = tierOf29social(r.s);
    if (now.k !== was) {
      M29social.tierChanges++; CHIP29social.tier[id] = now.name; const st = st29social();
      if ((now.k === 'friend' || now.k === 'best') && !st.seen['f_' + id]) { st.seen['f_' + id] = 1; st.q.push([id, 'f']); }
      if ((now.k === 'rival' || now.k === 'nemesis') && !st.seen['r_' + id]) { st.seen['r_' + id] = 1; st.q.push([id, 'r']); }
    }
    CHIP29social.acc[id] = (CHIP29social.acc[id] || 0) + (r.s - s0); CHIP29social.why[id] = r.w || '';
    return r.s;
  } catch (e) { err29social(e); return 0; }
}
// the small chip (right edge, out of the way of the mission panel, the prompt and the thumbs)
function chip29social(text, up) {
  const el = CHIP29social.el; if (!el) return;
  el.textContent = text; el.style.borderLeftColor = up ? '#6ee07a' : '#ff6a5a'; el.style.opacity = '1'; CHIP29social.last = text; M29social.toasts++;
  if (CHIP29social.h) clearTimeout(CHIP29social.h);
  CHIP29social.h = setTimeout(() => { try { el.style.opacity = '0'; } catch (e) { } CHIP29social.h = 0; }, 2600);
}
function chipPump29social() {
  if (CHIP29social.t > CL29social.t) return;
  for (let i = 0; i < IDS29social.length; i++) {
    const id = IDS29social[i], a = CHIP29social.acc[id]; if (!a || (CHIP29social.idT[id] || 0) > CL29social.t) continue;
    const tn = CHIP29social.tier[id], why = CHIP29social.why[id];
    chip29social((a > 0 ? '\u25B2 ' : '\u25BC ') + name29social(id) + (tn ? ': ' + tn : why ? '  ' + why : ''), a > 0);
    CHIP29social.acc[id] = 0; CHIP29social.tier[id] = ''; CHIP29social.idT[id] = CL29social.t + 4; CHIP29social.t = CL29social.t + 1.5; return;
  }
}

// ---------------- chatting and gifts ----------------
function daily29social(id) {
  if (!ELIG29social[id] || isStar29social(id)) return false;
  const r = rec29social(id), d = day29social(); r.m = 1;
  if (r.d === d) return false;
  r.d = d; M29social.dailies++; const t = tierOf29social(r.s).k;
  relBump29social(id, t === 'rival' || t === 'nemesis' ? 2 : 3, 'stopped to chat'); return true;
}
function greetLine29social(id) {
  const D = DATA29social[id], t = tk29social(id);
  if (t === 'nemesis') return pick(Math.random() < 0.5 ? D.nm : D.r);
  if (t === 'rival') return pick(D.r);
  if (t === 'best') return pick(Math.random() < 0.5 ? D.bf : D.f);
  if (t === 'friend') return pick(D.f);
  const L = IDLE_LINES[id]; return L && L.length ? pick(L) : '...';
}
function chat29social(id) {
  const n = npc29social(id); if (!n) return false;
  if (mode === 'menu') closePanel();
  const t = tk29social(id), line = greetLine29social(id), first = daily29social(id), lines = [[id, line]];
  M29social.chats++;
  if (first && (t === 'friend' || t === 'best')) lines.push([id, DATA29social[id].hint]);
  let snack = false;
  if (first && id === 'june' && (t === 'friend' || t === 'best') && car && car.hp < 100) { lines.push(['june', JUNE_SNACK29social]); snack = true; }
  rigAct(n.rig, t === 'rival' || t === 'nemesis' ? 'angry' : 'talk', 1.8);
  talk(lines, () => {
    try {
      if (snack && car) { car.hp = Math.min(100, car.hp + 15); M29social.snacks++; M29social.perks++; toast('JUNE HANDED YOU A SNACK\nCAR +15%', 2); }
      save();
    } catch (e) { err29social(e); }
  });
  return true;
}
function giftCount29social() { try { return typeof giftCount29market === 'function' ? (giftCount29market() | 0) : 0; } catch (e) { return 0; } }
// hand over one gift from the market bag. Returns 'loved' | 'fine' | 'hated' | 'none' | 'enough' | 'gone'
function giveGift29social(id, quiet) {
  const n = npc29social(id); if (!n) return 'gone';
  const r = rec29social(id), d = day29social();
  if (r.gd !== d) { r.gd = d; r.g = 0; }
  if ((r.g || 0) >= 2) { toast(name29social(id) + ' HAS HAD ENOUGH PRESENTS FOR ONE DAY', 2); return 'enough'; }
  let g = null; try { g = typeof giftTake29market === 'function' ? giftTake29market() : null; } catch (e) { g = null; }
  if (!g) { toast('NO GIFTS IN YOUR BAG', 1.6); return 'none'; }
  r.g = (r.g || 0) + 1; r.m = 1; M29social.gifts++;
  const D = DATA29social[id], nm = String(g.name || 'a gift'), val = typeof g.value === 'number' && isFinite(g.value) ? g.value : 20;
  let res = 'fine', delta = clamp(Math.round(val / 8), 2, 8), line = D.go;
  if (D.like.test(nm)) { res = 'loved'; delta = 12; line = D.gl; M29social.giftLiked++; }
  else if (D.hate.test(nm)) { res = 'hated'; delta = -4; line = D.gh; M29social.giftHated++; }
  relBump29social(id, delta, res === 'hated' ? 'did not want the ' + nm.toLowerCase() : 'liked the ' + nm.toLowerCase());
  rigAct(n.rig, res === 'hated' ? 'shrug' : 'cheer', 1.8);
  if (!quiet) { if (mode === 'menu') closePanel(); talk([[id, line]], () => { try { save(); } catch (e) { } }); } else save();
  return res;
}
function chatPanel29social(id) {
  const n = npc29social(id); if (!n) return;
  const gc = giftCount29social(); if (gc <= 0) { chat29social(id); return; }
  const T = tierOf29social(relGet29social(id));
  openPanel('<h2>' + esc29social(name29social(id)) + '</h2><p>Standing: <b style="color:' + T.col + '">' + T.name + '</b> <small>(' + T.gloss + ')</small></p>'
    + '<button class="btn" id="cG29social" style="min-height:44px">GIVE A GIFT (' + gc + ' IN YOUR BAG)</button>'
    + '<button class="btn alt" id="cC29social" style="min-height:44px">JUST CHAT</button><button class="btn alt" id="pClose" style="min-height:44px">CLOSE</button>');
  $('cG29social').onclick = () => { try { const res = giveGift29social(id); if (res === 'none' || res === 'enough' || res === 'gone') closePanel(); } catch (e) { err29social(e); closePanel(); } };
  $('cC29social').onclick = () => { try { chat29social(id); } catch (e) { err29social(e); closePanel(); } };
  $('pClose').onclick = closePanel;
}

// ---------------- the People page ----------------
function perkText29social(id) {
  const t = tk29social(id), good = t === 'friend' || t === 'best', bad = t === 'rival' || t === 'nemesis'; if (!good && !bad) return '';
  const out = []; let shop = null; try { shop = LV().shopGiver; } catch (e) { }
  const pc = t === 'best' ? 15 : t === 'nemesis' ? 15 : 10;
  if (shop === id) out.push(good ? pc + '% back at the stall' : 'stall prices +' + pc + '%');
  for (const k in CAR_OWNER29social) if (CAR_OWNER29social[k] === id && VEH[k]) out.push(good ? pc + '% back on ' + VEH[k].name : VEH[k].name + ' costs ' + pc + '% more');
  if (id === 'zeke') out.push(good ? 'one free garage repair a day' : 'repairs cost more');
  if (id === 'vern') out.push(good ? 'tow fee waved, tow calls tip $10' : 'a tow fee at phone booths');
  if (id === 'june' && good) out.push('a daily snack for the car');
  if (id === 'todd') out.push(good ? 'small Hit & Run slides' : 'the Hit & Run meter fills faster');
  if (bad && DATA29social[id].sp) out.push('may race you to a marker');
  if (bad) out.push('heckles, may file a complaint'); else out.push('waves, calls out tips');
  return out.join(' \u2022 ');
}
function showPeople29social() {
  M29social.pageOpens++;
  const st = st29social(), met = [], gc = giftCount29social(), px = px29social(), pz = pz29social(); let fr = 0, rv = 0, unmet = 0;
  for (let i = 0; i < IDS29social.length; i++) {
    const id = IDS29social[i]; if (isStar29social(id) || !NPCS[id]) continue;
    const r = st.rel[id]; if (!r || !r.m) { unmet++; continue; }
    const s = relGet29social(id), k = tierOf29social(s).k; if (k === 'friend' || k === 'best') fr++; if (k === 'rival' || k === 'nemesis') rv++;
    met.push([id, s]);
  }
  met.sort((a, b) => b[1] - a[1]);
  let h = '<h2>PEOPLE</h2><p>Friends: <b id="pF29social">' + fr + '</b> \u2022 Rivals: <b id="pR29social">' + rv + '</b> \u2022 Not met yet: <b>' + unmet + '</b>' + (gc ? ' \u2022 Gifts in your bag: <b>' + gc + '</b>' : '') + '</p>'
    + '<p><small>Say hello once a day, finish their jobs, bring a gift. Or do not. The town remembers either way.</small></p><button class="btn alt" id="pT29social" style="min-height:44px">BACK</button>';
  if (!met.length) h += '<p>Nobody yet. Walk up to somebody and press ' + (IS_TOUCH ? 'ACT' : 'E') + '.</p>';
  for (let i = 0; i < met.length; i++) {
    const id = met[i][0], s = met[i][1], T = tierOf29social(s), r = st.rel[id], n = npc29social(id), c = CAST[id] || {}, w = Math.abs(s) / 2;
    const near = n && !MS && gc > 0 && dist2(px, pz, n.x, n.z) < 81, perk = perkText29social(id);
    const pic = typeof PORTRAITS !== 'undefined' && PORTRAITS[id] ? '<img alt="" src="' + PORTRAITS[id] + '" style="width:46px;height:46px;border-radius:8px;object-fit:cover;flex:none;background:#141c30">'
      : '<div style="width:46px;height:46px;border-radius:8px;flex:none;background:' + (c.col || '#555') + ';color:#111;font-weight:900;font-size:22px;display:flex;align-items:center;justify-content:center">' + esc29social(name29social(id).charAt(0)) + '</div>';
    h += '<div class="p29social" data-id="' + id + '" style="display:flex;gap:10px;align-items:center;background:#243250;border-radius:10px;padding:8px 10px;margin:6px 0;text-align:left">' + pic
      + '<div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:6px;align-items:baseline;flex-wrap:wrap"><b style="font-size:15px">' + esc29social(name29social(id)) + '</b><span class="t29social" style="font-size:12px;font-weight:800;color:' + T.col + '">' + T.name + ' <small style="opacity:.7">(' + T.gloss + ')</small></span></div>'
      + '<div style="height:8px;background:#141c30;border-radius:4px;position:relative;margin:5px 0;overflow:hidden"><i style="position:absolute;top:0;bottom:0;width:1px;left:50%;background:#55607a"></i><i class="b29social" style="position:absolute;top:0;bottom:0;' + (s >= 0 ? 'left:50%' : 'right:50%') + ';width:' + w.toFixed(1) + '%;background:' + T.col + '"></i></div>'
      + '<div style="font-size:12px;opacity:.85">' + (r.w ? (r.u ? '\u25B2 ' : '\u25BC ') + 'Last: ' + esc29social(r.w) : 'Met.') + ' <span style="opacity:.6">(' + (s > 0 ? '+' : '') + s + ')</span></div>'
      + (perk ? '<div style="font-size:11px;color:#9fd8ff">' + esc29social(perk) + '</div>' : '') + '</div>'
      + (near ? '<button class="btn" data-gift29social="' + id + '" style="min-height:44px;width:auto;margin:0;padding:8px 10px;font-size:13px;flex:none">GIVE GIFT</button>' : '') + '</div>';
  }
  if (gc > 0) h += '<p><small>Stand next to somebody you have met and open this page to hand them a gift.</small></p>';
  h += '<button class="btn alt" id="pB" style="min-height:44px">BACK</button>';
  openPanel(h); $('pcard').style.width = '';
  $('pT29social').onclick = pauseMenu; $('pB').onclick = pauseMenu;
  $('pcard').querySelectorAll('[data-gift29social]').forEach(b => { b.onclick = () => { try { const res = giveGift29social(b.getAttribute('data-gift29social'), true); const id = b.getAttribute('data-gift29social'); showPeople29social(); if (res === 'loved' || res === 'fine' || res === 'hated') { const D = DATA29social[id]; toast(name29social(id) + ': ' + (res === 'loved' ? D.gl : res === 'hated' ? D.gh : D.go), 2.6); } } catch (e) { err29social(e); } }; });
}

// ---------------- shops: friends get some back, rivals pay a little more ----------------
function pct29social(id) { if (!npc29social(id)) return 0; const t = tk29social(id); return t === 'best' ? -15 : t === 'friend' ? -10 : t === 'rival' ? 10 : t === 'nemesis' ? 15 : 0; }
function settle29social(id, spent) {
  if (!(spent > 0)) return;
  const r = rec29social(id), d = day29social(); if (r.c !== d) { r.c = d; relBump29social(id, 1, 'good customer'); }
  const p = pct29social(id); if (!p) { CL29social.shopNote = ''; return; }
  const amt = Math.max(1, Math.round(spent * Math.abs(p) / 100));
  if (p < 0) { S.coins += amt; M29social.rebates++; M29social.perks++; CL29social.shopNote = name29social(id) + ' gave you $' + amt + ' back. Friends rate.'; }
  else { const a = Math.min(S.coins, amt); S.coins -= a; M29social.surcharges++; M29social.pushback++; CL29social.shopNote = name29social(id) + ' added $' + a + '. Call it a you fee.'; }
}
function shopNote29social(id, what) {
  const card = $('pcard'), h2 = card && card.querySelector('h2'); if (!h2) return;
  const p = id ? pct29social(id) : 0; let txt = '';
  if (p < 0) txt = name29social(id) + ' likes you: ' + (-p) + '% back on ' + what + '.'; else if (p > 0) txt = name29social(id) + ' has a file on you: ' + what + ' cost ' + p + '% more.';
  if (CL29social.shopNote) txt = CL29social.shopNote + (txt ? ' ' : '') + txt;
  if (!txt) return;
  const el = document.createElement('p'); el.id = 'sN29social'; el.style.cssText = 'font-size:13px;color:' + (p > 0 ? '#ff9a5a' : '#9be8a0'); el.textContent = txt; h2.parentElement.insertBefore(el, h2.nextSibling);
}
function wrapBuy29social(b, id, again) {
  const oc = b.onclick; if (typeof oc !== 'function') return;
  b.onclick = function () {
    const c0 = S.coins; oc.apply(this, arguments);
    try { const spent = c0 - S.coins; if (spent > 0 && npc29social(id)) { settle29social(id, spent); save(); again(); } } catch (e) { err29social(e); }
  };
}

// ---------------- the impromptu sprint (a small race mission through the usual mission machinery) ----------------
function sprintMarker29social() {
  if (typeof RG === 'undefined' || !RG.nodes || !car) return null; let best = null, bd = 1e9;
  for (let i = 0; i < RG.nodes.length; i++) { const nd = RG.nodes[i], d = Math.hypot(nd.x - car.x, nd.z - car.z); if (d < 90 || d > 200) continue; const e = Math.abs(d - 135); if (e < bd) { bd = e; best = nd; } }
  return best ? [best.x, best.z] : null;
}
function sprintMission29social(id, mk) {
  const D = DATA29social[id], sp = D.sp, nm = name29social(id);
  return { id: 'sprint29social', sprint29social: id, title: 'Sprint: ' + nm, giver: id, time: 100, reward: 15, isRace: true, noCops: true,
    intro: [], outro: [[id, sp.win]],
    obj: () => 'Beat ' + nm + ' to the green marker!',
    setup: M => {
      ensureInCar(); const [fx, fz] = carFwd(car), rx = -fz, rz = fx; let x = car.x, z = car.z, ok = false;
      for (const [a, b] of [[4.4, 0], [-4.4, 0], [0, -7.5], [4.4, -7], [-4.4, -7]]) { x = car.x + rx * a + fx * b; z = car.z + rz * a + fz * b; if (!blockedAt(x, z, 2.4)) { ok = true; break; } }
      if (!ok) { const pt = roadPointNear(car.x, car.z, 9); x = pt[0]; z = pt[1]; }
      const c = makeCar(sp.type, x, z, car.yaw, sp.col), base = clamp(car.def.max * 0.82, 20, 28);
      c.def = Object.assign({}, c.def, { max: base + 6, acc: 18 }); c.path = [mk]; c.pi = 0; c.base = base; M.d.c = c; M.d.mk = mk;
      const lb = labelSprite(nm, (CAST[id] && CAST[id].col) || '#ffd866', 5); lb.position.y = 5; c.mesh.add(lb);
      M.d.b = beacon(mk[0], mk[1], 0x40ff80, 6); M.target = mk;
    },
    update: (M, dt) => {
      const c = M.d.c, mk = M.d.mk; M.target = mk;
      if (inside(mk[0], mk[1], 9)) return 'win';
      const fin = followPath(c, dt, c.base, false); if (!P.onFoot) carCarCollide(car, c);
      if (fin || dist2(c.x, c.z, mk[0], mk[1]) < 64) { M29social.sprintLosses++; say(id, sp.lose, 2.6); return nm + ' got there first.'; }
    },
    cleanup: M => { if (M.d.c) { world.remove(M.d.c.mesh); M.d.c = null; } if (M.d.b) world.remove(M.d.b); },
    win: () => { M29social.sprintWins++; relBump29social(id, 10, 'beat them in a sprint'); } };
}
function offerSprint29social(id) {
  const n = npc29social(id), D = DATA29social[id]; if (!n || !D || !D.sp || !car || P.onFoot) return false;
  const mk = sprintMarker29social(); if (!mk) return false;
  SPR29social.id = id; SPR29social.t = 16; SPR29social.marker = mk; M29social.sprintOffers++; M29social.pushback++;
  rigAct(n.rig, 'angry', 1.6); say(id, D.sp.ch, 3.2);
  toast(name29social(id) + ' WANTS A SPRINT\nSlow down and press ' + (IS_TOUCH ? 'ACT' : 'E / Y') + ' to take it', 2.6);
  return true;
}
function acceptSprint29social() {
  const id = SPR29social.id, mk = SPR29social.marker; SPR29social.id = null; SPR29social.cool = 150;
  if (!id || !mk || MS || HR.chase || !npc29social(id)) return false;
  if (mode === 'menu') closePanel();
  M29social.sprints++; startMission(sprintMission29social(id, mk)); return true;
}

// ---------------- per-frame: what you do near them ----------------
function react29social(n, id, delta, why, word) {
  relBump29social(id, delta, why);
  try { rigAct(n.rig, 'angry', 1.6); if (word && typeof word7 === 'function') word7(n.x, 3.2, n.z, word, '#ff5050'); if (cd29social('rl_' + id, 6) && mode === 'play') say(id, pick(DATA29social[id].r), 2.2); } catch (e) { err29social(e); }
}
function hits29social() {
  if (MS || inRoom29social() || !car || (typeof GIG !== 'undefined' && GIG.on)) return;   // a job in hand (story, race, odd job board) is not held against you
  const foot = P.onFoot, px = foot ? P.x : car.x, pz = foot ? P.z : car.z;
  const sp = foot ? 0 : Math.hypot(car.vx, car.vz), swing = foot && typeof W7 !== 'undefined' && W7.atkT > 0, kick = foot && P.kickT > 0.25;
  if (foot ? (!swing && !kick) : (sp < 5 || (car.y || 0) > 1.6)) return;
  for (let i = 0; i < IDS29social.length; i++) {
    const id = IDS29social[i], n = NPCS[id]; if (!n || !n.rig.root.visible) continue;
    const dx = n.x - px, dz = n.z - pz; if (dx > 8 || dx < -8 || dz > 8 || dz < -8) continue;
    const d2 = dx * dx + dz * dz;
    if (!foot) { const rr = car.r + 0.7; if (d2 < rr * rr && cd29social('hit_' + id, 4)) { M29social.hits++; react29social(n, id, -10, 'hit them with a car', 'HEY!'); } continue; }
    if (kick) { const kx = P.x + Math.sin(P.yaw) * 1.5 - n.x, kz = P.z + Math.cos(P.yaw) * 1.5 - n.z; if (kx * kx + kz * kz < 3.3 && cd29social('bonk_' + id, 2.5)) { M29social.bonks++; react29social(n, id, -6, 'kicked them', 'BONK!'); continue; } }
    if (swing) {
      if (d2 < 7.3) { if (cd29social('bonk_' + id, 2.5)) { M29social.bonks++; react29social(n, id, -6, 'bonked them with a tool', 'BONK!'); } }
      else if (d2 < 49 && id !== 'louie' && id !== 'volt' && cd29social('tool_' + id, 25)) relBump29social(id, -1, 'swung a tool near them');
    }
  }
}
function slow29social(dt) {
  const st = st29social(), play = mode === 'play', free = play && !busy29social() && !inRoom29social();
  chipPump29social();
  // autosave what changed, at most every 12 s (the game saves on its own events too)
  if (CL29social.dirty && CL29social.saveT <= CL29social.t && play && !MS) { CL29social.dirty = 0; CL29social.saveT = CL29social.t + 12; save(); }
  if (!play || !car) return;
  const px = px29social(), pz = pz29social(), slowCar = P.onFoot || Math.abs(carSpeed(car)) < 4;
  // one-time scenes at a first friendship or a first rivalry: only when nothing else is going on and you are next to them
  if (free && st.q.length && !SPR29social.id && slowCar) {
    for (let i = 0; i < st.q.length; i++) {
      const e = st.q[i], id = e && e[0], n = id && npc29social(id), D = DATA29social[id];
      if (!D || isStar29social(id)) { st.q.splice(i, 1); i--; continue; }
      if (!n || dist2(px, pz, n.x, n.z) > 169) continue;
      const lines = (e[1] === 'f' ? D.mf : D.mr).filter(l => l[0] === id || npc29social(l[0]) || !NPCS[l[0]]);
      st.q.splice(i, 1); M29social.moments++; rigAct(n.rig, e[1] === 'f' ? 'cheer' : 'angry', 2.2);
      talk(lines, () => { try { toast(e[1] === 'f' ? name29social(id) + ' IS NOW A FRIEND' : name29social(id) + ' IS NOW A RIVAL', 2.2); save(); } catch (er) { err29social(er); } });
      return;
    }
  }
  // friends wave and call out, rivals heckle (never over a mission, a chase or a room)
  if (free) for (let i = 0; i < IDS29social.length; i++) {
    const id = IDS29social[i], n = NPCS[id]; if (!n || !n.rig.root.visible) continue;
    const d2 = dist2(px, pz, n.x, n.z); if (d2 > 121 || d2 < 4) continue;
    const t = tk29social(id), good = t === 'friend' || t === 'best', bad = t === 'rival' || t === 'nemesis'; if (!good && !bad) continue;
    if (!cd29social('greet_' + id, 80)) continue;
    const D = DATA29social[id]; n.lastIdle = CL29social.t > 0 && typeof T === 'number' ? T : n.lastIdle;
    if (good) { M29social.greets++; n.rig.wave29social = 2.6; say(id, Math.random() < 0.35 ? D.hint : pick(t === 'best' && Math.random() < 0.4 ? D.bf : D.f), 2.6); }
    else { M29social.heckles++; M29social.pushback++; rigAct(n.rig, 'angry', 1.6); say(id, pick(t === 'nemesis' && Math.random() < 0.4 ? D.nm : D.r), 2.6); }
    break;
  }
  for (let i = 0; i < IDS29social.length; i++) { const n = NPCS[IDS29social[i]]; if (n && n.rig.wave29social > 0) n.rig.wave29social -= dt; }
  // a rival who drives may challenge you to a sprint
  if (SPR29social.id) { SPR29social.t -= dt; if (SPR29social.t <= 0 || !free || P.onFoot) { SPR29social.id = null; SPR29social.cool = 120; } }
  else if ((SPR29social.cool -= dt) <= 0 && free && !P.onFoot && !st.q.length) {
    SPR29social.cool = 20;
    for (let i = 0; i < IDS29social.length; i++) {
      const id = IDS29social[i], D = DATA29social[id]; if (!D.sp) continue; const n = npc29social(id); if (!n || dist2(px, pz, n.x, n.z) > 900) continue;
      const t = tk29social(id); if (t !== 'rival' && t !== 'nemesis') continue;
      if (offerSprint29social(id)) break;
    }
  }
  // a rival may file one petty complaint a day
  if ((CL29social.cmpT -= dt) <= 0) { CL29social.cmpT = 45; if (free && st.cd !== day29social() && Math.random() < 0.5) complaint29social(); }
}
function complaint29social(force) {
  const st = st29social(), list = [];
  for (let i = 0; i < IDS29social.length; i++) { const id = IDS29social[i]; if (!npc29social(id)) continue; const t = tk29social(id); if (t === 'rival' || t === 'nemesis') list.push(id); }
  const id = force && ELIG29social[force] ? force : list.length ? pick(list) : null; if (!id) return false;
  st.cd = day29social(); M29social.complaints++; M29social.pushback++;
  const D = DATA29social[id], amt = tk29social(id) === 'nemesis' ? 8 : 4; let fined = false;
  if (typeof fine29civic === 'function') { try { fine29civic(amt, D.cmp.split('\n')[0]); fined = true; M29social.fines++; } catch (e) { err29social(e); } }
  if (!fined) toast(D.cmp, 3.2);
  chip29social('\u25BC ' + name29social(id) + '  filed a complaint', false);
  CL29social.dirty = 1; return true;
}
function tick29social(dt) {
  CL29social.t += dt;
  const st = st29social(), t = S.time;
  if (CL29social.prevTime >= 0 && typeof t === 'number') { let d = t - CL29social.prevTime; if (d < -12) d += 24; if (d > 0 && d < 0.5) st.hrs += d; }
  CL29social.prevTime = typeof t === 'number' ? t : -1;
  if (mode === 'play') hits29social();
  CL29social.slow -= dt; if (CL29social.slow <= 0) { CL29social.slow = 0.5; slow29social(0.5); }
}

// ---------------- hooks ----------------
try {
  { const el = document.createElement('div'); el.id = 'rel29social';
    el.style.cssText = 'position:absolute;right:8px;top:38%;max-width:56vw;font:800 12px system-ui,sans-serif;color:#fff;background:rgba(14,18,30,.82);border-left:4px solid #6ee07a;border-radius:8px;padding:5px 9px;pointer-events:none;opacity:0;transition:opacity .3s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:6';
    const hud = $('hud'); (hud || document.body).appendChild(el); CHIP29social.el = el; }

  // every play frame
  const _uhr29social = updateHR;
  updateHR = function (dt) { const r = _uhr29social.apply(this, arguments); try { tick29social(dt || 0.016); } catch (e) { err29social(e); } return r; };

  // friends wave (the game's own wave flag belongs to the next story giver)
  const _ar29social = animRig;
  animRig = function (r, dt, speed, t) { _ar29social(r, dt, speed, t); if (r && r.wave29social > 0 && r.kind === 'human' && !r.act) r.armR.rotation.z = 2.6 + Math.sin(t * 8) * 0.3; };

  // talking: a CHAT prompt on anyone who has nothing else to say; a job, race or shop talk counts as the day's hello
  const _ia29social = interactables;
  interactables = function () {
    const L = _ia29social.apply(this, arguments);
    try {
      if (mode !== 'play' && mode !== 'menu') return L;
      let shop = null; try { shop = NPCS[LV().shopGiver]; } catch (e) { }
      const taken = {};
      for (let i = 0; i < L.length; i++) {
        const it = L[i]; let id = it.npc && it.npc.id;
        if (!id) { if (shop && it.x === shop.x && it.z === shop.z) id = shop.id; else for (let j = 0; j < IDS29social.length; j++) { const n = NPCS[IDS29social[j]]; if (n && n.x === it.x && n.z === it.z) { id = IDS29social[j]; break; } } }
        if (!id || !ELIG29social[id]) continue; taken[id] = 1;
        if (it.go29social) continue; const g = it.go; it.go29social = 1;
        it.go = function () { try { daily29social(id); } catch (e) { err29social(e); } return g.apply(this, arguments); };
      }
      if (inRoom29social() || !car) return L;
      if (P.onFoot && !MS && !HR.chase) {
        const dc2 = dist2(P.x, P.z, car.x, car.z), gc = giftCount29social();
        for (let i = 0; i < IDS29social.length; i++) {
          const id = IDS29social[i]; if (taken[id]) continue; const n = NPCS[id]; if (!n || !n.rig.root.visible) continue;
          const d2 = dist2(P.x, P.z, n.x, n.z); if (d2 > 64 || (dc2 < 25 && dc2 < d2)) continue;
          L.push({ x: n.x, z: n.z, r: id === 'merv' ? 6 : 3.6, label: (gc > 0 ? 'CHAT / GIVE GIFT: ' : 'CHAT: ') + name29social(id), npc: n, chat29social: id, go: () => { try { chatPanel29social(id); } catch (e) { err29social(e); } } });
        }
      } else if (!P.onFoot && SPR29social.id && !MS && !HR.chase) {
        let other = false; for (let i = 0; i < L.length; i++) { const it = L[i], r = it.r * 1.6; if (dist2(car.x, car.z, it.x, it.z) < r * r) { other = true; break; } }
        if (!other) L.push({ x: car.x, z: car.z, r: 6, label: 'TAKE THE SPRINT: ' + name29social(SPR29social.id), sprint29social: SPR29social.id, go: () => { try { acceptSprint29social(); } catch (e) { err29social(e); } } });
      }
    } catch (e) { err29social(e); }
    return L;
  };

  // jobs: finishing one for somebody, botching one, walking off one
  const _wm29social = winMission;
  winMission = function () {
    let m = null; try { m = MS && MS.m; } catch (e) { }
    const r = _wm29social.apply(this, arguments);
    try { if (m && !m.sprint29social && ELIG29social[m.giver]) relBump29social(m.giver, m.isRace ? 6 : m.finale ? 12 : 8, m.isRace ? 'you won their race' : 'finished "' + m.title + '"'); } catch (e) { err29social(e); }
    return r;
  };
  const _fm29social = failMission;
  failMission = function (reason) {
    let m = null; try { m = MS && MS.m; } catch (e) { }
    const r = _fm29social.apply(this, arguments);
    try {
      if (m && !m.sprint29social && ELIG29social[m.giver]) {
        const st = st29social(), d = day29social(), key = m.id || m.title;
        if (st.fd[key] !== d) { st.fd[key] = d; const quit = /walked off/i.test(String(reason));
          relBump29social(m.giver, quit ? -5 : m.isRace ? -1 : -2, quit ? 'you walked off their job' : m.isRace ? 'lost their race' : 'botched "' + m.title + '"'); }
      }
    } catch (e) { err29social(e); }
    return r;
  };
  if (typeof endGig === 'function') {
    const _eg29social = endGig;
    endGig = function (win) {
      let g = null; try { g = GIG.on && GIGS[GIG.k] ? GIGS[GIG.k].giver : null; } catch (e) { }
      const r = _eg29social.apply(this, arguments);
      try { if (g && ELIG29social[g]) relBump29social(g, win ? 5 : -1, win ? 'did their odd job' : 'dropped their odd job'); } catch (e) { err29social(e); }
      return r;
    };
  }
  if (typeof endTow11 === 'function') {
    const _et29social = endTow11;
    endTow11 = function (win) {
      let had = false; try { had = !!T11.call; } catch (e) { }
      const r = _et29social.apply(this, arguments);
      try {
        if (had && npc29social('vern')) {
          relBump29social('vern', win ? 3 : -1, win ? 'hauled a wreck for him' : 'missed his tow call');
          const t = tk29social('vern'); if (win && (t === 'friend' || t === 'best')) { S.coins += 10; M29social.perks++; chip29social('\u25B2 VERN  tipped you $10', true); }
        }
      } catch (e) { err29social(e); }
      return r;
    };
  }

  // Todd: busts and escapes; a friend lets small things slide, a rival's meter fills a little faster (never during a mission)
  const _ec29social = endChase;
  endChase = function (busted) {
    let was = false, esc = false; try { was = !!HR.chase; esc = !!(MS && MS.m && MS.m.isEscape); } catch (e) { }
    const r = _ec29social.apply(this, arguments);
    try { if (was && !esc) relBump29social('todd', busted ? -3 : -1, busted ? 'he wrote you up' : 'you gave him the slip'); } catch (e) { err29social(e); }
    return r;
  };
  if (typeof explodeCar === 'function') {
    const _xc29social = explodeCar;
    explodeCar = function (c) {
      let cop = false; try { cop = !!c && !c.dead5 && HR.cops.indexOf(c) >= 0; } catch (e) { }
      const r = _xc29social.apply(this, arguments);
      try { if (cop && !MS) relBump29social('todd', -6, 'his cruiser blew up'); } catch (e) { err29social(e); }
      return r;
    };
  }
  const _ch29social = chaos;
  chaos = function (amount, why) {
    let a = amount;
    try {
      if (!MS && !HR.chase && typeof a === 'number' && a > 0 && npc29social('todd')) {
        const t = tk29social('todd');
        if ((t === 'friend' || t === 'best') && a <= 7) {
          const st = st29social(), d = day29social(); if (st.td !== d) { st.td = d; st.tb = 0; }
          if ((st.tb || 0) + a <= (t === 'best' ? 60 : 35)) { st.tb = (st.tb || 0) + a; M29social.slides++; M29social.perks++; if (CL29social.slideT <= CL29social.t) { CL29social.slideT = CL29social.t + 20; chip29social('\u25B2 TODD  let it slide', true); } return; }
        } else if (t === 'rival') a *= 1.1; else if (t === 'nemesis') a *= 1.2;
      }
    } catch (e) { err29social(e); a = amount; }
    return _ch29social.call(this, a, why);
  };

  // smashing things by where they live, honking at them
  const _sp29social = smashProp;
  smashProp = function (p, vx, vz, byFoot) {
    const was = !p || p.broken; const r = _sp29social.apply(this, arguments);
    try {
      if (!was && p.broken && !MS) {
        M29social.smashes++;
        for (let i = 0; i < IDS29social.length; i++) {
          const id = IDS29social[i], n = NPCS[id]; if (!n || !n.rig.root.visible || id === 'louie') continue;
          const h = n.home8 || n.home || [n.x, n.z]; if (dist2(p.x, p.z, h[0], h[1]) > 324) continue;
          if (!cd29social('smash_' + id, 12)) continue;
          if (id === 'volt') relBump29social(id, 1, 'gave chat a show'); else relBump29social(id, -2, 'smashed things by their place');
        }
        if (p.type === 'glennsign' && npc29social('glenn') && cd29social('gsign', 8)) relBump29social('glenn', -1, 'flattened a Glenn sign');
      }
    } catch (e) { err29social(e); }
    return r;
  };
  const _hk29social = honkReact;
  honkReact = function () {
    const r = _hk29social.apply(this, arguments);
    try {
      if (!MS && car) { let best = null, bd = 400; for (let i = 0; i < IDS29social.length; i++) { const id = IDS29social[i], n = NPCS[id]; if (!n || !n.rig.root.visible) continue; const d = dist2(car.x, car.z, n.x, n.z); if (d < bd) { bd = d; best = id; } }
        if (best && best !== 'volt' && best !== 'louie' && cd29social('honk_' + best, 30)) relBump29social(best, -1, 'honked at them'); }
    } catch (e) { err29social(e); }
    return r;
  };

  // barks: near a friend or a rival, their usual lines give way to the ones for how they feel about you
  const _amb29social = ambientCast;
  ambientCast = function (dt) {
    let sw = null;
    try {
      if (ambT - dt <= 0 && mode === 'play' && !MS && Math.random() < 0.6) {
        for (let i = 0; i < IDS29social.length; i++) { const id = IDS29social[i], t = tk29social(id); if (t === 'stranger' || t === 'neighbor' || !IDLE_LINES[id]) continue;
          (sw || (sw = {}))[id] = IDLE_LINES[id]; const D = DATA29social[id]; IDLE_LINES[id] = t === 'friend' ? D.f : t === 'best' ? D.f.concat(D.bf) : t === 'rival' ? D.r : D.r.concat(D.nm); }
      }
    } catch (e) { err29social(e); }
    try { return _amb29social.apply(this, arguments); } finally { if (sw) for (const k in sw) IDLE_LINES[k] = sw[k]; }
  };

  // shops
  const _bs29social = brickShop;
  brickShop = function () {
    const r = _bs29social.apply(this, arguments);
    try {
      const id = LV().shopGiver;
      if (ELIG29social[id] && npc29social(id)) {
        shopNote29social(id, 'outfits'); CL29social.shopNote = '';
        $('pcard').querySelectorAll('[data-ob]').forEach(b => wrapBuy29social(b, id, brickShop));
      }
    } catch (e) { err29social(e); }
    return r;
  };
  const _cs29social = carShop;
  carShop = function (where) {
    const r = _cs29social.apply(this, arguments);
    try {
      const card = $('pcard'), again = () => carShop(where), st = st29social(), d = day29social();
      const zt = npc29social('zeke') ? tk29social('zeke') : '', vt = npc29social('vern') ? tk29social('vern') : '';
      const rep = $('pRep');
      if (rep && where !== 'booth') {
        if ((zt === 'friend' || zt === 'best') && st.zd !== d && car && car.hp < 100) {
          rep.textContent = 'FREE HOTFIX (ZEKE)'; rep.disabled = false;
          rep.onclick = () => { try { st29social().zd = day29social(); M29social.freeRepairs++; M29social.perks++; repairCar(); SFX.coin(); CL29social.shopNote = 'Zeke patched it from wherever he is. Free. Daily build.'; save(); carShop(where); } catch (e) { err29social(e); } };
        } else if (zt === 'rival' || zt === 'nemesis') wrapBuy29social(rep, 'zeke', again);
      }
      card.querySelectorAll('[data-buy]').forEach(b => { const id = CAR_OWNER29social[b.getAttribute('data-buy')]; if (id && npc29social(id)) wrapBuy29social(b, id, again); });
      if (where === 'booth' && (vt === 'rival' || vt === 'nemesis')) {
        card.querySelectorAll('[data-use]').forEach(b => { const oc = b.onclick; if (typeof oc !== 'function') return;
          b.onclick = function () { oc.apply(this, arguments); try { const fee = Math.min(S.coins, vt === 'nemesis' ? 8 : 5); if (fee > 0) { S.coins -= fee; M29social.towFees++; M29social.pushback++; toast("VERN'S TOW FEE: -$" + fee + '\n"It is new. It is yours."', 2.2); save(); } } catch (e) { err29social(e); } }; });
      }
      // one line under the title about whoever's prices are bending today
      let note = CL29social.shopNote; CL29social.shopNote = '';
      if (where === 'booth') { if (vt === 'friend' || vt === 'best') note += (note ? ' ' : '') + 'Vern waved the tow fee. He waved at it. It left.'; else if (vt === 'rival' || vt === 'nemesis') note += (note ? ' ' : '') + 'Vern has a tow fee for you. Just you.'; }
      else if ((zt === 'friend' || zt === 'best') && st.zd === d) note += (note ? ' ' : '') + "Today's free hotfix is used.";
      if (note) { const h2 = card.querySelector('h2'); if (h2) { const el = document.createElement('p'); el.id = 'sN29social'; el.style.cssText = 'font-size:13px;color:#9fd8ff'; el.textContent = note; h2.parentElement.insertBefore(el, h2.nextSibling); } }
    } catch (e) { err29social(e); }
    return r;
  };

  // the pause menu: PEOPLE, under the chaos ledger
  const _pm29social = pauseMenu;
  pauseMenu = function () {
    const r = _pm29social.apply(this, arguments);
    try {
      const at = $('mLedger') || $('mMap');
      if (at && !$('mPeople29social')) { const b = document.createElement('button'); b.className = 'btn alt'; b.id = 'mPeople29social'; b.textContent = 'PEOPLE'; at.parentElement.insertBefore(b, at.nextSibling); b.onclick = () => { try { showPeople29social(); } catch (e) { err29social(e); } }; }
    } catch (e) { err29social(e); }
    return r;
  };
} catch (e) { err29social(e); }
window.__oj29social = { M29social, DATA29social, IDS29social, TIERS29social, CHIP29social, SPR29social, CL29social,
  relBump: (id, d, w) => relBump29social(id, d, w), relGet: id => relGet29social(id), tier: id => tierOf29social(relGet29social(id)), st: () => st29social(), day: () => day29social(),
  addHours: h => { st29social().hrs += h; }, chat: id => chat29social(id), chatPanel: id => chatPanel29social(id), gift: (id, q) => giveGift29social(id, q), showPeople: () => showPeople29social(),
  offerSprint: id => offerSprint29social(id), acceptSprint: () => acceptSprint29social(), complaint: id => complaint29social(id), perkText: id => perkText29social(id), tick: dt => tick29social(dt),
  clearCooldowns: () => { for (const k in CD29social) delete CD29social[k]; }, greetLine: id => greetLine29social(id) };
