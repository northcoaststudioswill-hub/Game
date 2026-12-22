/**
 * Daily schedules and conversation for the district's citizens.
 *
 * A schedule is a list of [hour, activity] blocks. Each citizen gets their
 * archetype's schedule shifted by a personal offset, so the plaza fills and
 * empties gradually instead of everyone moving on the hour.
 *
 * Activities:
 *   home                      walk home, open the door, go inside (hidden)
 *   recharge                  sit on a stool at the Heartwell and draw wind
 *   seat:<group>[:overlay]    sit at a bench / crate, optionally reading
 *   stand:<group>:<clip>      stand at a station playing a clip (workbench, stall, post ...)
 *   social[:spot]             join a conversation circle
 *   wander                    stroll between open points on the plaza
 *   patrol                    walk the ring, pausing to look around
 */

export const SCHEDULES = {
  worker: [[0, 'home'], [6.4, 'recharge'], [7.4, 'stand:workbench:work'], [10.2, 'stand:repair:repair'], [12, 'seat:bench'], [13, 'stand:workbench:work'], [17.4, 'social:tavern'], [21, 'home']],
  merchant: [[0, 'home'], [6.8, 'recharge'], [7.8, 'stand:stall:idle'], [12.5, 'social:market'], [13.3, 'stand:stall:idle'], [18.4, 'social:tavern'], [21.6, 'home']],
  scholar: [[0, 'home'], [7.3, 'stand:lectern:read'], [9.8, 'seat:bench:read'], [12, 'wander'], [13, 'seat:bench:read'], [15, 'recharge'], [16, 'social'], [19.8, 'home']],
  soldier: [[0, 'home'], [6, 'recharge'], [7, 'patrol'], [11, 'stand:post:idle'], [15, 'patrol'], [19.5, 'social:tavern'], [22, 'home']],
  nightwatch: [[0, 'patrol'], [3, 'stand:post:idle'], [6, 'recharge'], [7, 'home'], [15.5, 'social:tavern'], [18, 'stand:post:idle'], [21, 'patrol']],
  elder: [[0, 'home'], [7.8, 'recharge'], [8.8, 'seat:bench'], [11.5, 'social'], [13.5, 'seat:bench'], [16.5, 'social'], [18, 'home']],
  youth: [[0, 'home'], [7.6, 'wander'], [9, 'social'], [10.5, 'wander'], [12.6, 'recharge'], [13.4, 'wander'], [15, 'social:market'], [16.5, 'wander'], [18, 'social'], [20.2, 'home']],
  aristocrat: [[0, 'home'], [8.6, 'recharge'], [9.6, 'wander'], [11.5, 'social'], [14, 'seat:bench'], [15.5, 'wander'], [17, 'social:tavern'], [22, 'home']],
  outcast: [[0, 'seat:crate'], [7, 'wander'], [10.5, 'seat:crate'], [14, 'wander'], [16, 'seat:crate'], [22.5, 'recharge'], [23.5, 'seat:crate']],
};

export function activityAt(schedule, hour, offset = 0) {
  const h = (((hour - offset) % 24) + 24) % 24;
  let cur = schedule[0][1];
  for (const [t, a] of schedule) if (h >= t) cur = a;
  return cur;
}

export function parseActivity(a) {
  const [kind, group, clip] = a.split(':');
  return { kind, group, clip, key: a };
}

/** What a citizen says they're doing, for the dialogue panel. */
export function describe(act) {
  switch (act.kind) {
    case 'home': return 'heading home';
    case 'recharge': return 'drawing wind at the Heartwell';
    case 'seat': return act.group === 'crate' ? 'keeping to the corner' : act.clip === 'read' ? 'reading on a bench' : 'resting on a bench';
    case 'stand': return { workbench: 'at the workbench', repair: 'mending an engine', stall: 'minding the stall', post: 'standing watch', lectern: 'reading at the lectern' }[act.group] || 'busy';
    case 'social': return 'talking with friends';
    case 'wander': return 'taking a walk';
    case 'patrol': return 'on patrol';
    case 'ritual': return 'gathered at the Heartwell';
    case 'rundown': return 'run down';
    default: return 'about';
  }
}

/* ------------------------------------------------------------------ dialogue */

const GREET = {
  worker: ['Mind the oil on your boots.', 'Hands are full, but I can talk.', 'Morning, courier. Or is it afternoon already?'],
  merchant: ['Looking to trade? Springs, gaskets, a good brass polish.', 'Prices go up as the wind goes down. Nothing personal.', 'Ah, the courier. Anything in your satchel for me?'],
  scholar: ['Careful, I lose my page when people startle me.', 'Did you know the Heartwell has been wound four hundred and eleven times?', 'Courier. I have a question about the north road, if you have a moment.'],
  soldier: ['Keep moving, citizen. Nothing amiss, I hope?', 'The watch sees you, courier.', 'Quiet day. I like quiet days.'],
  elder: ['Sit, sit. My knees click less when I have company.', 'You walk like my sister did. Quick, like there was always somewhere to be.', 'I remember the first winding. I was polished then.'],
  youth: ['Race you to the lamp! No? Fine.', 'Is it true you have been past the edge of the district?', 'I counted the rings on the Heartwell. Three! Everyone says two.'],
  aristocrat: ['Courier. How quaint, you still deliver by foot.', 'One does what one can. Mostly one waits.', 'Do try not to scuff the stones.'],
  outcast: ['You don’t have to talk to me. Most don’t.', 'They wind the plaza first. The corners get whatever’s left.', 'Spare a turn of the key? No. I didn’t think so.'],
};

const HEART = [
  // by reserve, high to low
  [0.75, ['The Heartwell sounds strong today. Listen: you can hear it ticking from here.', 'Plenty of wind left. People are almost cheerful.', 'Ninety-odd days. It feels like a lot, until you count them.']],
  [0.5, ['The rings turn slower than last month. Or I imagine it.', 'Half the wind is gone. Nobody says it, but everyone checks the gauge.', 'The lamps came on late last night. Did you notice?']],
  [0.25, ['I wake up and the first thing I do is look at the gauge.', 'The core has started to stutter. Like it’s thinking.', 'Some are saying we should ration the stools. Some are saying worse.']],
  [0, ['When it stops, do we just… stop? Mid-step?', 'I’ve stopped counting the days. It’s easier.', 'Stay close to the light, courier. It won’t last.']],
];

const ACTIVITY = {
  home: ['I’m going home before my springs give out.', 'Long day. The door will be glad to see me.'],
  recharge: ['Just a few turns. The stool is warm, you know. Like it remembers us.', 'They say you shouldn’t take more than your share. I never do.'],
  seat: ['A bench, a bit of sun. You need very little, at the end.', 'I like watching the rings go round.'],
  stand: ['Work keeps the hands from shaking.', 'If I stop, I think. If I think, I worry. So I don’t stop.'],
  social: ['We were just talking about you, actually. Kindly. Mostly.', 'Join us. Everyone has a theory about the Heartwell.'],
  wander: ['Just stretching the gears.', 'I walk the plaza every day. Same stones, different light.'],
  patrol: ['Round and round. The plaza is safe while the watch walks.', 'Report anything odd to the Watch House.'],
  ritual: ['Every tenth day we stand here and watch it turn. It’s all we can give it.', 'Hush. They’re about to wind it.'],
};

const FAREWELL = ['Wind keep you.', 'Mind the hours, courier.', 'Until the next turn.', 'Go on, then. Places to be.'];

export function pick(arr, seed) { return arr[Math.abs(Math.floor(seed)) % arr.length]; }

export function lineFor(topic, dna, ctx) {
  const seed = (dna.seed || 1) + ctx.day * 13 + (ctx.n || 0) * 7;
  const arch = ctx.arch in GREET ? ctx.arch : dna.role in GREET ? dna.role : 'worker';
  if (topic === 'greet') return pick(GREET[arch], seed);
  if (topic === 'heart') { const tier = HEART.find(([r]) => ctx.reserve >= r) || HEART[HEART.length - 1]; return pick(tier[1], seed); }
  if (topic === 'doing') return pick(ACTIVITY[ctx.act.kind] || ACTIVITY.wander, seed);
  if (topic === 'bye') return pick(FAREWELL, seed);
  return '…';
}

/* ------------------------------------------------------------------ memory and stories */

/** A greeting that remembers what the courier did for this citizen. Returns null if nothing stands out. */
export function memoryLine(c, day, names) {
  const m = (c.memory || []).filter((e) => day - e.day <= 6).sort((a, b) => b.day - a.day)[0];
  if (!m) return null;
  const ago = day - m.day, when = ago === 0 ? 'today' : ago === 1 ? 'yesterday' : 'the other day';
  const who = m.who ? names(m.who) : 'them';
  switch (m.kind) {
    case 'wound': return ago === 0 ? 'I’m still ticking. Thanks to you.' : `You gave me a turn of your own spring ${when}. I haven’t forgotten. I won’t.`;
    case 'got': return `You brought me ${m.item} ${when}. From ${who}. It meant more than you’d think.`;
    case 'sent': return `Did ${who} get ${m.item}? ${ago === 0 ? 'Of course they did. Thank you.' : 'I knew you’d see to it.'}`;
    case 'sat': return `I liked sitting with you ${when}. We should do it again. Not today, I’m busy being old.`;
    case 'story': return ago <= 1 ? 'I keep thinking about what you did for me. I don’t know how to say it properly.' : null;
    default: return null;
  }
}

const STORIES = {
  worker: [
    'I was built to hang bells. Forty years of bells. Now I fix whatever’s brought in, and nobody brings in bells.',
    'My hands are newer than the rest of me. The old ones wore smooth. I kept them in a drawer. Is that strange?',
    'If the Heartwell stops, I’ve decided I’ll be holding a spanner. Seems right.',
  ],
  merchant: [
    'My mother kept this stall before me. Her prices were worse. Her polish was better.',
    'I keep a ledger of who owes what. Lately I’ve been crossing things out instead of adding them.',
    'Between us: I don’t sell the last coil of spring steel. I keep it. In case someone needs it more than I need the money.',
  ],
  scholar: [
    'I’m writing down everyone’s first memory. Mine is the smell of hot brass. Most people say the same.',
    'The archive says the Heartwell was wound by hand, once. A thousand turns. Nobody knows who did it.',
    'If I finish the book before the wind runs out, I’ll leave it open on the lectern. Somebody should read the end.',
  ],
  soldier: [
    'I joined the Watch because my brother did. He wound down at his post, thirty years back. I took his post.',
    'There’s nothing to guard against, not really. But people sleep better when they hear boots.',
    'When it comes, I’ll ring the bell. Someone should. I’ve practised the pull.',
  ],
  elder: [
    'I’ve outlived two keys. You don’t forget the turn of a key you were wound with.',
    'My husband used to dance with me under the lamps. He was terrible. I miss terrible dancing.',
    'I’m not afraid of stopping. I’m afraid of stopping mid-sentence.',
  ],
  youth: [
    'I’ve never seen the Heartwell full. Everyone says it used to sing. I’d like to have heard that.',
    'I keep a list of things to do before the hundredth day. It’s mostly running. And touching the top ring.',
    'Don’t tell anyone, but I’m scared. You can’t be scared out loud when you’re young. They expect you to be brave.',
  ],
  aristocrat: [
    'My family paid for the third gimbal ring. There’s a plaque. Nobody reads plaques.',
    'I have more wind than I need. Wound privately. It doesn’t feel the way I thought it would.',
    'I’ve been giving my turns at the stools to the corner folk. Don’t make a thing of it.',
  ],
  outcast: [
    'I had a house once. Lantern House. The key stopped fitting and nobody would say why.',
    'They wind the plaza first. I used to be angry. Now I just get there early.',
    'You’re the only one who asks. I don’t know what to do with that.',
  ],
  brann: [
    'You want my story? I fixed the Heartwell’s third ring when I was younger than you. It still turns because of me.',
    'I never married. Married the workshop. She’s louder than a wife and smells worse.',
    'If you find a way to save it, courier, come and get me first. I want to hold the spanner.',
  ],
  casimir: [
    'I sit on the council that decides who gets wound first. You’d be surprised how little I enjoy it.',
    'I collect clocks. Isn’t that funny? Surrounded by clocks, running out of time.',
    'If there’s a list, courier, I’ve put your name above mine. Don’t thank me. Just keep walking.',
  ],
};

/** Fragments unlock at trust 3, 5 and 7. Returns { text, idx } for the next untold one, or null. */
export function nextStory(c) {
  const list = STORIES[c.dna.id] || STORIES[c.arch] || STORIES.worker;
  const told = c.told || 0;
  const unlocked = c.trust >= 7 ? 3 : c.trust >= 5 ? 2 : c.trust >= 3 ? 1 : 0;
  if (told >= unlocked || told >= list.length) return null;
  return { text: list[told], idx: told };
}
/** What someone has already told the courier about themselves (for the journal). */
export function toldStories(c) { return (STORIES[c.dna.id] || STORIES[c.arch] || STORIES.worker).slice(0, c.told || 0); }
