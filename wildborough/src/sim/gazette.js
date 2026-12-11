// The Wildborough Gazette: a little newspaper in the Brightwater mailbox every morning. The day's forecast, what's
// on, and a gossip column written from what residents actually remember about yesterday – who helped whom up,
// who nearly got run over, who got the street dancing. Plus one small ad: a hint at something to try.
// Only the latest issue is kept, so letters from friends never get pushed out of the box.
import { NPCS } from '../data/npcs.js';
import { dateText } from './calendar.js';
import { festivalOn } from './festivals.js';
import { WEEKDAYS, weekday } from './bandstand.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const first = (s) => s.replace(/"[^"]*" /g, '').replace(/^(Mayor|Professor|Dr\.?) /, '').split(' ')[0];
const HEADS = ['Valley Life', 'Around the Square', 'Over the Garden Wall', 'Heard at the Fountain', 'Neighbourly Notes'];
const ADS = [
  'Sit still on a bench and the pigeons will come right up to you. Patience is a seed.',
  'Stand quietly in a meadow and a butterfly may land on your head. Hold very still.',
  'Ran into somebody? Give them a wave. It mends most things in Wildborough.',
  'Dance in the street and see who joins in. The livelier folk usually do.',
  'Walk slowly near wild creatures and they settle. Stand still and the brave ones come to you.',
  'Help Wanted: odd jobs on the board by the plaza. Paid on the spot, and the regulars remember you.',
  'Kites sold at the stand on the north beach. Wind best on clear afternoons.',
  'The Archive Galleries welcome donations: fish, finds and harvest. Every exhibit has a story.',
  'Market Day every Thornday on the plaza. Bring jam, honey or pottery.',
  'Lost something to a mischievous pet? Chase them. They always give it back eventually.',
  'Cats with a twitching tail have spotted a pigeon. The pigeons always win.',
  'After rain, look away from the sun. You never know.',
];

export class Gazette {
  constructor(game) {
    this.game = game;
    game.bus.on('newDay', () => this.deliver());
  }
  get data() { const st = this.game.state; return st.gazette || (st.gazette = { issue: 0, ad: 0 }); }
  /** What's happening today, in a line each. */
  whatsOn(day) {
    const g = this.game, w = weekday(day), out = [];
    const fest = festivalOn(day); if (fest) out.push(`${fest.name || 'A festival'} on the plaza today!`);
    if (g.market && g.market.isDay && g.market.isDay(day)) out.push('Market Day on the plaza, 8 am – 2 pm.');
    if (w === 5) out.push('The Valley Pet Show at the bandstand, 10 am – 4 pm.');
    if (w === 4 || w === 6) out.push('Music at the bandstand this evening, 6 – 9 pm.');
    if (g.collect && g.collect.tonight && g.collect.tonight()) out.push('Meteor shower expected after 9 pm. Make a wish.');
    if (g.calendar && g.calendar.birthdayOn) for (const id of g.calendar.birthdayOn(day)) { const d = NPCS.find((n) => n.id === id); if (d) out.push(`Happy birthday, ${first(d.name)}! Say so if you see them.`); }
    if (day % 5 === 0) out.push('Lantern Night: the lamps are lit and the evening stays dry.');
    return out;
  }
  /** Yesterday's gossip, from residents' own memories. */
  gossip(day) {
    const g = this.game, out = [];
    const recent = [];
    for (const d of NPCS) { const r = g.npcs.rec(d.id); for (const m of r.memories || []) if (m.day >= day - 2 && m.day < day) recent.push({ who: first(d.name), text: m.text }); }
    recent.sort(() => Math.random() - 0.5);
    const seen = new Set();
    for (const m of recent) {
      if (seen.has(m.text) || out.length >= 3) continue; seen.add(m.text);
      out.push(`${m.who}: “${m.text.charAt(0).toUpperCase() + m.text.slice(1)}.”`);
    }
    if (!out.length) out.push(pick(['A quiet day in the valley. Nobody fell in the harbour, which the editor considers a triumph.', 'Nothing to report but good weather and better pastries.', 'The fountain was admired. The pigeons were fed. All is well.']));
    return out;
  }
  compose(day) {
    const g = this.game, D = this.data, wx = g.weather;
    const L = [];
    L.push(`☀️ Weather: ${wx ? wx.forecastText(wx.plan(day)) : 'Fair'}.  Tomorrow: ${wx ? wx.forecastText(wx.plan(day + 1)) : 'Fair'}.`);
    const on = this.whatsOn(day); if (on.length) L.push('📅 What\'s on: ' + on.join(' '));
    const yd = g.chronicle ? g.chronicle.yesterday(day) : []; if (yd.length) L.push('🏡 Around Brightwater: ' + yd.map((e) => `${e.icon} ${e.text}`).join(' '));
    if (g.standing && g.standing.level() >= 2) L.push(`✍️ Neighbour notes: ${pick(['Our newest residents are fast becoming its busiest. Is there anything they can\'t fix, catch or bake?', 'Spotted: the Brightwater pair, helping again. The editor would like to know when they sleep.', 'The town council (Mayor Hollis) reports "nothing but good things" about the folk at Brightwater.'])} (Standing: ${g.standing.name()}.)`);
    const lb = g.chronicle && g.chronicle.lookback(day); if (lb) L.push(`📔 From the scrapbook (${lb.ago === 7 ? 'a week ago' : lb.ago === 14 ? 'two weeks ago' : lb.ago === 28 ? 'four weeks ago' : 'eight weeks ago'}): ${lb.e.icon} ${lb.e.text}`);
    L.push(`🗞️ ${pick(HEADS)}: ` + this.gossip(day).join(' '));
    L.push('📌 Small ad: ' + ADS[D.ad++ % ADS.length]);
    return L.join('\n\n');
  }
  deliver() {
    const g = this.game; if (!g.mail) return;
    const D = this.data, day = g.state.day, M = g.mail.st;
    M.box = M.box.filter((m) => !m.gazette); // only the latest issue
    D.issue++;
    const m = g.mail.send({ from: 'The Wildborough Gazette', subject: `The Gazette · ${WEEKDAYS[weekday(day)]}, ${dateText(day)} · No. ${D.issue}`, text: this.compose(day) });
    m.gazette = true;
  }
}
