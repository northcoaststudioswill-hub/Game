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
