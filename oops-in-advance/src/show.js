// OOPS IN ADVANCE: the show around the game. Every episode of the sitcom opens and closes the same way,
// so every episode of the game does too:
//  - the booth's open: "Welcome back. Day 1468 under the Dome, which remains temporary." and tonight's episode
//  - PREVIOUSLY: what happened last week
//  - after NOBODY LEARNED ANYTHING: the Channel Six headlines, built from how the episode went, and Vern's review
'use strict';
const DOME_DAY = i => 1468 + i * 7;
const NIGEL_OPEN = [
  "And I'm Nigel. I've watched every one of them, Hal, and I've learned absolutely nothing. Like the town.",
  "And I'm Nigel. The network sent a second camera this week, Hal. And a man called Gerald.",
  "And I'm Nigel. Swear jar's at a record, Hal. Before the episode. Somebody pre-swore.",
  "And I'm Nigel. Election tonight, Hal. Glenn's already won. He won last night too. And tomorrow.",
  "And I'm Nigel. The Dome has a crack, Hal. The Mayor says it's a skylight. The Mayor is on the roof.",
  "And I'm Nigel. Something under the town is humming, Hal. It's in my fillings.",
  "And I'm Nigel. It's the finale, Hal. Three in the morning. Nobody's slept. Least of all the button.",
];
const TONIGHT = [
  ['nigel', 'He will not, Hal.'], ['nigel', 'With what money, Hal.'], ['nigel', 'He is going to need a bigger plunger, Hal.'],
  ['nigel', 'He is not on the ballot, Hal. Nobody is on the ballot but Glenn.'], ['nigel', 'With a sticker, Hal. I have seen the sticker.'],
  ['nigel', 'Down, Hal. It is always down.'], ['nigel', 'He is going to ship it, Hal. He always ships it.'],
];
const PREVIOUSLY = [
  null,
  "Zeke pushed patch 0.47. Lil Cache pressed the button. The spawns came. June's sun hat got away and took the farm with it. Zeke said he fixed it. He pushed 0.48. Beef was unconvinced.",
  'Pump four did a thing. Vern charged Zeke for pumps one through three. Zeke offered to pay in exposure. Two stars. Trish reversed the Yukon at somebody. Under the town, something began to hum.',
  'Drain Daddies unclogged the town. Gary did it. Brick supervised, then invoiced. The Feed renewed the show as a crossover. Gary said one whole sentence. He knows what the J stands for. He did not say.',
  'Glenn won the election. All of it. The Grand Organ got one vote, its own. Zeke pushed 0.48 and it worked for four minutes. Then something went tink and the top of the Dome cracked.',
  'Zeke fixed the Dome with a laptop sticker that says WORKS ON MY MACHINE. It held. Officer Todd filed a report. And under the whole town, one note started holding.',
  'At the bottom of the pipes was a stage, and the Keynote, humming. Two shows, one channel. Lil Cache set an alarm for 3:04 A.M. So did Zeke. By accident. On purpose. Same thing.',
];
// the open: booth, previously, tonight
function showOpen(i) {
  const E = EPISODES[i], c = [
    { who: 'hal', text: `Welcome back. Day ${DOME_DAY(i)} under the Dome, which remains temporary. I'm Hal.` },
    { who: 'nigel', text: NIGEL_OPEN[i] },
  ];
  if (PREVIOUSLY[i]) c.push({ who: 'narr', text: 'PREVIOUSLY: ' + PREVIOUSLY[i] });
  c.push({ who: 'hal', text: `Tonight's episode: '${E.title.replace(/'/g, '')}'. ${E.goal}` }, { who: TONIGHT[i][0], text: TONIGHT[i][1] });
  return c;
}
// the close: Channel Six, then Vern
const VERN_STARS = d => d <= 2 ? ['Four stars. Do not get used to it.', 4] : d <= 6 ? ['Three stars. Nobody cried in aisle two.', 3] : d <= 14 ? ['Two stars. Would not recommend.', 2] : ['One star. It is not personal. It is a pattern.', 1];
const NEWS = [
  "JUNE'S SUN HAT RECOVERED. JUNE: 'INCIDENT REPORT TO FOLLOW.'",
  "PUMP FOUR FIXED. AIR STILL FREE. VERN: 'TWO STARS.'",
  "DRAIN DADDIES INVOICE THE TOWN. HALF UP FRONT. GARY UNAVAILABLE FOR COMMENT.",
  "GLENN RE-ELECTED. AGAIN. RECOUNT CONFIRMS GLENN. RECOUNT OF RECOUNT PENDING.",
  "DOME CRACK PATCHED WITH STICKER. MAYOR: 'TEMPORARILY.'",
  "STAGE FOUND UNDER TOWN. CLERK: 'I COUNTED IT. IT IS LARGE.'",
  "PATCH 0.49 NOT SHIPPED. TOWN STUNNED. ZEKE: 'I KNOW.'",
];
function channelSix(done) {
  const i = G.ep, [vern] = VERN_STARS(G.deaths);
  const lines = [
    NEWS[i],
    `DOME ENTERS DAY ${DOME_DAY(i) + 1}. MAYOR: 'TEMPORARILY.'`,
    G.deaths ? `LOCAL MAN DIES ${G.deaths} TIME${G.deaths === 1 ? '' : 'S'} ON CAMERA. LOCAL MAN: 'WORKS ON MY MACHINE.'` : "LOCAL MAN DOES NOT DIE ONCE. NETWORK 'CONCERNED'.",
    `SWEAR JAR AT ${G.jar}. ${G.jar > 9 ? 'JUNE HAS HAD ENOUGH.' : 'JUNE HAS NEARLY HAD ENOUGH.'}`,
    "GERALD STILL BEHIND THE CAMERA. NETWORK 'CONSIDERING' A THIRD.",
  ];
  const pre = endOfEpisodeCards(), jobs = G.momWins || 0;
  const more = [
    jobs ? `DRAIN DADDIES INVOICE ${jobs} QUICK JOB${jobs === 1 ? '' : 'S'} THEY DID NOT DO. BRICK: 'SUPERVISED.'` : 'DRAIN DADDIES SEND INVOICE ANYWAY. BRICK: \'HALF UP FRONT.\'',
    `WEDDING FUND REACHES ${SAVE.fund || 0} DOLLARS. DATE: STILL MONDAY.`,
    HTN_NEWS[i % HTN_NEWS.length],
  ];
  runCards(pre.concat([
    { who: 'narr', text: 'CHANNEL SIX: ' + lines[0] }, { who: 'narr', text: 'CHANNEL SIX: ' + lines[1] + ' ' + lines[2] },
    { who: 'narr', text: 'CHANNEL SIX: ' + lines[3] + ' ' + lines[4] },
    { who: 'narr', text: 'CHANNEL SIX: ' + more[0] + ' ' + more[1] }, { who: 'narr', text: 'CHANNEL SIX: AND FINALLY. ' + more[2] },
    ratingsCard(), { who: 'vern', text: `Tonight's episode. ${vern}` },
    { who: 'hal', text: "That's it from the booth." }, { who: 'nigel', text: pick(["Pay the network, Hal. In cash. They like cash.", "Same time next week, Hal. Same Dome.", "Roll the credits, Gerald."]) },
  ]), done);
}
