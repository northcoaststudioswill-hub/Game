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
 *   ward                      lie in a cot at the Mender's (rooms/)
 * social:tavern is mostly indoors: rooms/index.js picks the seat.
 */

import { personOf } from './cast.js';

export const SCHEDULES = {
  worker: [[0, 'home'], [6.4, 'recharge'], [7.4, 'stand:workbench:work'], [10.2, 'stand:repair:repair'], [12, 'seat:bench'], [13, 'stand:workbench:work'], [16.4, 'wander'], [17.6, 'social:tavern'], [21, 'home']],
  merchant: [[0, 'home'], [6.6, 'recharge'], [7.5, 'stand:stall:idle'], [12.5, 'social:market'], [13.3, 'stand:stall:idle'], [18.4, 'social:tavern'], [21.6, 'home']],
  scholar: [[0, 'home'], [7.3, 'stand:lectern:read'], [9.8, 'seat:bench:read'], [12, 'wander'], [13, 'seat:bench:read'], [15, 'recharge'], [16, 'social'], [19.8, 'home']],
  soldier: [[0, 'home'], [6, 'recharge'], [7, 'patrol'], [11, 'stand:post:idle'], [15, 'patrol'], [19.5, 'social:tavern'], [22, 'home']],
  nightwatch: [[0, 'patrol'], [3, 'stand:post:idle'], [5, 'wander:lamps'], [6.4, 'recharge'], [7.3, 'home'], [15.5, 'social:tavern'], [17.5, 'wander:lamps'], [20.6, 'patrol']],
  elder: [[0, 'home'], [7.8, 'recharge'], [8.8, 'seat:bench'], [10.4, 'wander'], [11.5, 'social'], [13.5, 'seat:draughts'], [16.5, 'social'], [18, 'home']],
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
    case 'seat': return act.group === 'mendseat' ? 'sitting down for five minutes at the Mender’s' : act.group === 'dobseat' ? 'minding the boat' : /seat$/.test(act.group) && act.group !== 'mendseat' ? 'sitting down before they’re tired' : act.group === 'crate' ? 'keeping to the corner' : act.group === 'draughts' ? 'at the draughts board' : act.clip === 'read' ? 'reading on a bench' : 'resting on a bench';
    case 'stand': return { workbench: 'at the workbench', repair: 'mending an engine', stall: 'minding the stall', post: 'standing watch', mendbench: 'working late at the Mender’s', lectern: 'reading at the lectern', lockgear: 'greasing the lock gear', eelstall: 'minding the eels', soupstall: 'stirring the soup', findstall: 'sorting what the canal brought', anvil: 'at the anvil', furnace: 'at the furnace', clockbench: 'mending a clock', washtub: 'at the washtub', mooring: 'watching the water', engine: 'having a look at the engine' }[act.group] || 'busy';
    case 'social': return act.group === 'tavern' ? 'at The Slack Spring' : { fishquay: 'on the Fish Quay', washlane: 'gossiping on Wash Lane', bridgefoot: 'looking at the bridge' }[act.group] || 'talking with friends';
    case 'ward': return 'resting at the Mender’s';
    case 'wander': return act.group === 'lamps' ? 'seeing to the lamps' : 'taking a walk';
    case 'patrol': return 'on patrol';
    case 'ritual': return 'gathered at the Heartwell';
    case 'spot': return 'waiting';
    case 'rundown': return 'run down';
    default: return 'about';
  }
}

/* ------------------------------------------------------------------ dialogue */

/**
 * What people say is written per person in cast.js; this chooses. Nothing is said twice in a day:
 * `fresh` remembers every line spoken since morning, and a topic with nothing new left isn't offered.
 */
const today = { day: 0, said: new Set() };
const saidOn = (day) => { if (today.day !== day) { today.day = day; today.said.clear(); } return today.said; };
/** A line from `arr` that nobody has said today, starting from `seed`; null when they are all used. */
export function fresh(arr, seed, day) {
  const said = saidOn(day), n = arr.length, at = Math.abs(Math.floor(seed)) % n;
  for (let i = 0; i < n; i++) { const t = arr[(at + i) % n]; if (!said.has(t)) { said.add(t); return t; } }
  return null;
}
const unsaid = (arr, day) => arr.some((t) => !saidOn(day).has(t));
const split = (s) => (Array.isArray(s) ? s : s.split('|'));

const RAIN = {
  worker: 'Rain gets in the joints. Mind your hinges.', merchant: 'Wet stock. I’ll call it “misted”.', scholar: 'Rain! It’s only a problem for paper. I’m carrying paper.', soldier: 'Rain keeps a crowd small. I’m fond of rain.',
  elder: 'I knew it’d rain. I knew it on Tuesday, in the left hip.', youth: 'If you stand under the tavern gutter it goes right through your hat.', aristocrat: 'One used to have a person for the umbrella.', outcast: 'There’s room under here, if you don’t mind the crates.',
};
const SNOW = ['Snow gets in the hinges. Keep moving.', 'It’s quiet, isn’t it? Snow does that. It’s got manners.', 'I’d forgotten the city could look clean.', 'Brush your shoulders off, courier. It melts, and then it freezes, and then you’re a statue.'];
const MUM = ['Mm.', 'Go on with you.', 'Still me.', 'You’ll wear a path.', 'That’s all I’ve got, courier.'];

const topics = {
  heart: (p, G) => [p.heart[[0.75, 0.5, 0.25, 0].findIndex((r) => G.reserveNow() >= r)]],
  doing: (p) => p.doing,
};
const friendOf = (p, G) => { const k = Object.keys(p.of); return k[(G.day + p.name.length) % k.length]; };

/** What this person can still be asked today: [topic, the question]. */
export function questions(c, p, G) {
  if (!p) return [];
  const out = [], other = friendOf(p, G), o = G.campaign.c(other), of = o?.stopped ? p.gone[other] : p.of[other];
  if (of && c.trust >= 2 && unsaid([of], G.day)) out.push(['of', `Ask about ${o.name.split(' ')[0]}`]);
  if (unsaid(topics.heart(p, G), G.day)) out.push(['heart', 'Ask about the Heartwell']);
  if (c.askedDay !== G.day && unsaid(topics.doing(p), G.day)) out.push(['doing', 'What are you up to?']);
  return out;
}

/** topic: 'greet' (extra: a memory of the courier, if there is one), 'heart', 'doing', 'of', 'bye' */
export function lineFor(topic, c, p, G, extra) {
  const day = G.day, seed = (c.dna.seed || 1) + day * 13;
  if (!p) return 'Good day, courier.';
  if (topic === 'of') { const k = friendOf(p, G), o = G.campaign.c(k); return fresh([o.stopped ? p.gone[k] || p.of[k] : p.of[k]], 0, day) || fresh(MUM, seed, day); }
  if (topic === 'doing') c.askedDay = day;
  if (topic === 'heart' || topic === 'doing') return fresh(topics[topic](p, G), seed, day) || fresh(MUM, seed, day) || 'Mm.';
  if (topic === 'bye') return fresh(split(p.bye), seed, day) || 'Courier.';
  // greeting: a stranger, then news, then something remembered, then the chapter's own lines
  if (c.metNow) { c.metNow = false; return p.meet; }
  const news = G.campaign.newsFor(c);
  if (news) return news;
  if (extra && fresh([extra], 0, day)) return extra;
  if (c.greetDay !== day) {
    c.greetDay = day;
    if (G.weather.raining && (seed & 1)) { const r = fresh(G.weather.snowing ? SNOW : [RAIN[c.arch] || RAIN.worker], c.dna.seed, day); if (r) return r; }
    if (c.trust >= 6 && day % 3 === c.dna.seed % 3) { const f = fresh(p.friend, day, day); if (f) return f; }
    const l = fresh(split(p.greet[G.campaign.chapter.n - 1]), Math.floor(day / 2) + c.dna.seed, day);
    if (l) return l;
  }
  return fresh(split(p.again), seed, day) || fresh(MUM, seed, day) || 'Mm.';
}

/* ------------------------------------------------------------------ memory and stories */

/** A greeting that remembers what the courier did for this citizen. Returns null if nothing stands out. */
export function memoryLine(c, day, names) {
  const m = (c.memory || []).filter((e) => day - e.day <= 6 && !e.said).sort((a, b) => b.day - a.day)[0];
  if (!m) return null;
  const ago = day - m.day, when = ago === 0 ? 'earlier' : ago === 1 ? 'yesterday' : 'the other day';
  const who = m.who ? names(m.who) : null, k = (c.dna.seed + m.day) % 3;
  const line = {
    wound: ago === 0 ? ['Still ticking. That’s your doing.', 'I’ve got some of your wind in me. I keep wanting to run about.', 'I’m up. Look. Upright and everything.'] : [`You gave me a turn of your own ${when}. I haven’t forgotten. I’m not going to.`, `I told someone about ${when}. They didn’t believe a person would stop.`, `I’ve been walking differently since ${when}. More like you. It’s quite tiring.`],
    got: who ? [`I’ve put ${m.item} where I can see it. From ${who}! I’d never have thought.`, `About ${when}. ${who} never sends anybody anything. What did you say to them?`, `I still haven’t thanked ${who} properly. I’m working up to it.`] : [`I’d have been lost without ${m.item}. Well. It would have been lost without me.`, `I’ve kept hold of ${m.item} since ${when}. Both hands.`, `Somebody asked how I got ${m.item} back. I said, by post.`],
    sent: [`Did ${who} like ${m.item}? …No, don’t tell me. Did they, though?`, `${who} nodded at me ${when}. That’s because of ${m.item}, that is.`, `I nearly took ${m.item} back, you know, when you’d gone round the corner. I’m glad you walk fast.`],
    sat: ['That was a good sit, that. I’ve been comparing others to it.', `I liked it, ${when}. You’re very good at not saying anything.`, 'The bench has been asking after you.'],
    msg: [`I’ve been thinking about what ${who} said. Through you. It sounded kinder in your voice.`, `I went round to see ${who}. Halfway. I’ll do the other half tomorrow.`, null],
    story: ago <= 1 ? ['I keep thinking about what you did for me. I’ve not got the words. I’ve looked.', 'I slept. After all that. Straight through.', 'I don’t know how to pay for a thing like that, so I’ve swept your street.'] : [],
  }[m.kind]?.[k];
  if (!line) return null;
  m.said = true;
  return line;
}

/** Fragments unlock at trust 3, 5 and 7. Returns { text, idx } for the next untold one, or null. */
export function nextStory(c, p) {
  const list = p?.stories || [], told = c.told || 0;
  const unlocked = c.trust >= 7 ? 3 : c.trust >= 5 ? 2 : c.trust >= 3 ? 1 : 0;
  return told >= unlocked || told >= list.length ? null : { text: list[told], idx: told };
}
/** What someone has already told the courier about themselves (for the journal). */
export function toldStories(c) { return (personOf(c)?.stories || []).slice(0, c.told || 0); }
