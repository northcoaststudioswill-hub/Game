// Town stories: little multi-day plots between two residents. A new one starts every few days once you've settled in;
// each day moves it on a beat (the chronicle notes it, both residents talk about it), and at one point one of them asks
// what you think. Your answer decides how it ends – and how those two feel about each other afterwards.
import { firstName } from '../core/names.js';

const ARCS = [
  { id: 'bakeoff', a: 'teddy', b: 'bettina', title: 'The Great Bun-Off', beats: [
    { note: 'Teddy and Bettina both claim the best cinnamon bun in Wildborough. The town is taking sides.',
      lines: { teddy: ['Bettina says her buns are better. Her buns are FINE. Mine are transcendent.', 'I\'ve been up since four perfecting the swirl. Don\'t tell Bettina.'], bettina: ['Teddy\'s got cinnamon on the brain. I\'ll show him what a real bun is.', 'Taste this. No – don\'t tell Teddy I gave you one.'] } },
    { ask: { npc: 'teddy', label: 'Teddy wants your honest opinion', q: '“Settle this for me. Honestly – whose bun is better? Mine, or Bettina\'s?”', opts: [
      ['Yours, Teddy. No contest.', '“I KNEW it. I\'m putting that on a sign.”', 'teddy'],
      ['Bettina\'s, if I\'m honest.', '“…Right. Well. Honest is good. Honest is… fine. I\'ll try harder.”', 'bettina'],
      ['Why not bake one together?', '“Together? With Bettina?” (He goes quiet.) “…Her dough and my glaze. That could actually be something.”', 'together']] },
      lines: { bettina: ['Has Teddy asked you yet? Tell him the truth. Whatever it is.'] } },
    { note: 'A bun-off on the plaza this afternoon! Half the town turned up with forks.',
      lines: { teddy: ['Today\'s the day. My hands are shaking. That\'s the caffeine.'], bettina: ['Bake-off day! I\'ve been calm all morning. Very calm. Extremely calm.'] } },
  ], end: {
    teddy: ['Teddy\'s buns won the bun-off. He has had a sign made.', 'a', -8],
    bettina: ['Bettina\'s buns won the bun-off – and Teddy asked for her recipe.', 'b', 6],
    together: ['Teddy and Bettina baked the bun-off\'s winner together: the Brightwater Swirl.', 'both', 25],
  } },
  { id: 'bunting', a: 'hollis', b: 'fennel', title: 'The Great Bunting Disagreement', beats: [
    { note: 'Hollis wants blue bunting on the plaza; Fennel already bought red. Neither will say sorry first.',
      lines: { hollis: ['Blue is the colour of civic dignity. Red is the colour of… Fennel.', 'I have nothing to say about Fennel Ashby. Nothing! (He says quite a lot.)'], fennel: ['I bought forty yards of red bunting. Forty. Hollis can lump it.', 'Hollis used to come for tea every Sunday. Long time ago now.'] } },
    { ask: { npc: 'fennel', label: 'Fennel wants to know what Hollis said', q: '“You\'ve been at the hall. Did Hollis… say anything? About me?”', opts: [
      ['He misses your Sunday teas.', '(Fennel goes very still.) “Did he say that? …I still have his cup. The one with the chip.”', 'mend'],
      ['Best stay out of it, I think.', '“Wise. Very wise. Nobody wins a bunting war.”', 'leave'],
      ['Red is the better colour.', '“HA! You hear that, Hollis? The people have spoken!”', 'fennel']] } },
    { note: 'Bunting went up on the plaza overnight.', lines: { hollis: ['Well. The bunting\'s up. I have feelings about it.'], fennel: ['Did you see the plaza this morning?'] } },
  ], end: {
    mend: ['Red AND blue bunting on the plaza – and Hollis and Fennel had Sunday tea for the first time in years.', 'both', 35],
    leave: ['The plaza has half red and half blue bunting. Nobody is speaking about it.', 'both', 2],
    fennel: ['The plaza is red from end to end. Hollis is wearing a blue tie in protest.', 'a', -10],
  } },
  { id: 'broom', a: 'kit', b: 'oona', title: 'Kit\'s Self-Sweeping Broom', beats: [
    { note: 'Kit has been seen carrying a broom, three springs and a glowstone chip into the garage after hours.',
      lines: { kit: ['I\'m building something. It\'s a secret. It\'s a broom. Don\'t tell Oona.', 'Have you ever wondered why brooms need people? I have.'], oona: ['Kit\'s up to something. My spare springs keep going missing.'] } },
    { ask: { npc: 'kit', label: 'Kit needs some advice', q: '“It ALMOST works. Should I show Oona now, or wait until it actually sweeps instead of… flinging?”', opts: [
      ['Show her now – she\'ll help.', '“You think? She\'ll say I\'m being reckless. …She\'ll be right. Okay. Okay!”', 'now'],
      ['Wait till it works. Then dazzle her.', '“Yes. YES. A grand reveal. I\'ll need more springs.”', 'wait']] } },
    { note: 'Something whirred, clanked and swept very fast across the garage floor.', lines: { kit: ['It moved! It moved a lot. Mostly forward.'], oona: ['I\'ve found a broom bristle in my coffee. I have questions.'] } },
  ], end: {
    now: ['Oona helped Kit finish the self-sweeping broom. It now sweeps the garage every night, mostly in straight lines.', 'both', 20],
    wait: ['Kit unveiled the self-sweeping broom. It swept the garage, the yard and Oona\'s lunch. She was secretly impressed.', 'both', 8],
  } },
  { id: 'pup', a: 'sable', b: 'rosalind', title: 'The Seal Pup', beats: [
    { note: 'Rosalind found a seal pup tangled in old netting under the pier. Sable is helping nurse it.',
      lines: { sable: ['There\'s a seal pup in a tub at the ranger hut. Tiny. Furious. Wonderful.'], rosalind: ['Poor thing was wrapped in a net. Someone\'s old net. Not mine. I checked twice.'] } },
    { ask: { npc: 'sable', label: 'Sable wants help naming the pup', q: '“The pup needs a name before it goes back. Rosalind wants something salty. I want something sweet. You decide.”', opts: [
      ['Barnacle', '“Barnacle! Rosalind will be unbearable about it.”', 'Barnacle'],
      ['Pebble', '“Pebble. Oh, that suits it. Look at its little face.”', 'Pebble'],
      ['Captain Whiskers', '“…Captain Whiskers. Yes. It does have a commanding presence.”', 'Captain Whiskers']] } },
    { note: 'The seal pup is fat and fit and ready to go home.', lines: { sable: ['Release day tomorrow. I\'m not crying. It\'s the sea air.'], rosalind: ['Bit of me wants to keep it. The sensible bit knows better.'] } },
  ], end: '*' },
  { id: 'plan', a: 'agnes', b: 'juno', title: 'Marguerite\'s Garden Plan', beats: [
    { note: 'Agnes found an old garden plan in Marguerite\'s hand, folded inside a survey book.',
      lines: { agnes: ['Marguerite drew a garden plan forty years ago. It\'s mostly arrows. Lovely arrows.'], juno: ['Agnes showed me Marguerite\'s plan. It\'s ambitious. I love it.'] } },
    { ask: { npc: 'juno', label: 'Juno asks which bed to plant first', q: '“We can only do one bed this season. Marguerite\'s plan has three. Which should we plant first?”', opts: [
      ['The rose arch', '“Roses! She\'d drawn them climbing right over the path. Oh, yes.”', 'roses'],
      ['The herb spiral', '“Practical AND pretty. Teddy will be over the moon.”', 'herbs'],
      ['The wildflower meadow', '“For the bees and the butterflies. She wrote ‘for the little ones’ next to it.”', 'wildflowers']] } },
    { note: 'Agnes and Juno spent the day in the park with spades and a forty-year-old map.', lines: { agnes: ['My knees are not what they were. My spade work is better than ever.'], juno: ['We worked from dawn. Agnes knows a lot about drainage. A LOT.'] } },
  ], end: '*' },
  { id: 'race', a: 'dash', b: 'marlo', title: 'The Coast Road Wager', beats: [
    { note: 'Marlo has bet a month of breakfasts that Dash can\'t drive the coast road in under three minutes.',
      lines: { dash: ['Three minutes. I could do it in my sleep. Probably shouldn\'t, though.'], marlo: ['A month of free breakfasts says he can\'t. Easiest bet I ever made. Probably.'] } },
    { ask: { npc: 'marlo', label: 'Marlo wants a second opinion on the bet', q: '“Between you and me – should I double the bet? Has Dash really got it in him?”', opts: [
      ['Double it. He\'s all talk.', '“Ha! Two months of breakfasts it is.”', 'marlo'],
      ['I wouldn\'t. He\'s fast.', '“Hmm. You\'ve seen him drive. That\'s worth something. I\'ll hold my nerve.”', 'dash'],
      ['Call it off – go and watch together.', '“Watch it together? …I suppose I could bring a flask. Make a morning of it.”', 'friends']] } },
    { note: 'Engines on the coast road at dawn. Marlo was there with a stopwatch.', lines: { dash: ['Today\'s the day. Wind\'s right, tyres are warm.'], marlo: ['Stopwatch is wound. Breakfast is at stake.'] } },
  ], end: {
    marlo: ['Dash missed three minutes by two seconds. Marlo is unbearable. Dash is washing his dishes for two months.', 'a', -6],
    dash: ['Dash did the coast road in 2:51. Marlo paid up in bacon and good grace.', 'both', 10],
    friends: ['Dash did the coast road in 2:49 with Marlo cheering from the cliff. They\'ve made it a monthly thing.', 'both', 22],
  } },
];
const BY = Object.fromEntries(ARCS.map((a) => [a.id, a]));

export class TownStories {
  constructor(game) {
    this.game = game;
    game.bus.on('newDay', () => this.morning());
  }
  get data() { const st = this.game.state; return st.townStories || (st.townStories = { cur: null, done: [], next: 4 }); }
  arc() { const c = this.data.cur; return c && BY[c.id]; }
  beat() { const c = this.data.cur, a = this.arc(); return a && a.beats[c.beat]; }
  morning() {
    const g = this.game, d = this.data, st = g.state;
    if (d.cur) {
      const a = this.arc(), b = this.beat();
      if (!a) { d.cur = null; return; }
      if (b && b.ask && !d.cur.out && st.day - d.cur.day < 3) return; // waiting for you
      if (b && b.ask && !d.cur.out) d.cur.out = b.ask.opts[1][2]; // nobody asked: it sorts itself out
      d.cur.beat++; d.cur.day = st.day; d.cur.said = {};
      if (d.cur.beat >= a.beats.length) return this.end();
      this.startBeat();
      return;
    }
    if (st.day < d.next || st.day < 2) return; // town gossip starts once you've been around a day
    const open = ARCS.filter((a) => !d.done.includes(a.id) && g.npcs.byId[a.a] && g.npcs.byId[a.b]);
    if (!open.length) return;
    const a = open[Math.floor(Math.random() * open.length)];
    d.cur = { id: a.id, beat: 0, day: st.day, out: null, said: {} };
    this.startBeat(true);
  }
  startBeat(first) {
    const g = this.game, a = this.arc(), b = this.beat();
    if (first) g.toast(null, `📖 Something's brewing between ${firstName(a.a)} and ${firstName(a.b)}…`);
    if (b.note && g.chronicle) g.chronicle.note('📖', b.note);
    if (b.note) g.npcs.rememberAll(b.note.charAt(0).toLowerCase() + b.note.slice(1).replace(/\.$/, ''), (n) => n.id !== a.a && n.id !== a.b && Math.random() < 0.3);
  }
  end() {
    const g = this.game, d = this.data, a = this.arc(), out = d.cur.out || 'leave';
    let text, who = 'both', n = 10;
    if (a.end === '*') {
      if (a.id === 'pup') text = `The seal pup – ${out} – went home to the sea from the south beach. Half the town waved it off.`;
      else text = `Agnes and Juno planted the ${out === 'roses' ? 'rose arch' : out === 'herbs' ? 'herb spiral' : 'wildflower meadow'} from Marguerite's old plan in the park.`;
      n = 20;
    } else { const e = a.end[out] || Object.values(a.end)[0]; [text, who, n] = e; }
    if (g.bonds) g.bonds.nudge(a.a, a.b, n, a.title.toLowerCase());
    if (g.chronicle) g.chronicle.note('📖', text, true);
    g.npcs.remember(a.a, text.charAt(0).toLowerCase() + text.slice(1).replace(/\.$/, ''), { w: 2 }); g.npcs.remember(a.b, text.charAt(0).toLowerCase() + text.slice(1).replace(/\.$/, ''), { w: 2 });
    g.banner(null, `📖 ${a.title}`, text);
    if (d.cur.by !== undefined) { const p = g.players[d.cur.by]; if (p) { for (const id of who === 'both' ? [a.a, a.b] : [who === 'a' ? a.b : a.a]) g.npcs.befriend(id, p.slot, 0.5); p.rec.journal.unshift({ day: g.state.day, text: `${a.title}: ${text}` }); } }
    if (g.standing) g.standing.add(2, 'a town story');
    d.done.push(a.id); d.cur = null; d.next = g.state.day + 3;
    if (d.done.length >= ARCS.length) d.done = []; // they come round again, a long while later
  }
  /** A line about today's beat, once per player per day, for either resident in it. */
  line(n, p) {
    const d = this.data, b = this.beat(); if (!b || !b.lines || !b.lines[n.id]) return null;
    const k = n.id + p.slot; if (d.cur.said[k]) return null; d.cur.said[k] = 1;
    const L = b.lines[n.id]; return L[Math.floor(Math.random() * L.length)];
  }
  /** The ask, when it's this resident's turn to want your opinion. */
  option(p, n) {
    const d = this.data, b = this.beat(); if (!b || !b.ask || b.ask.npc !== n.id || d.cur.out) return null;
    const g = this.game;
    return { label: `📖 ${b.ask.label}`, fn: () => {
      p.dialog.text = b.ask.q;
      p.dialog.options = b.ask.opts.map(([label, reply, out]) => ({ label, fn: () => {
        d.cur.out = out; d.cur.by = p.slot; p.dialog.text = reply; g.audio.sfx('chime');
        p.dialog.options = [{ label: 'Goodbye', fn: () => g.dialogue.close(p) }]; p.dialog.sel = 0;
      } }));
      p.dialog.sel = 0;
    } };
  }
  /** For the Today tab. */
  rows() {
    const a = this.arc(); if (!a) return [];
    const b = this.beat(), d = this.data;
    const sub = b.ask && !d.cur.out ? `${firstName(b.ask.npc)} would like your opinion.` : `Talk to ${firstName(a.a)} or ${firstName(a.b)} to hear how it's going.`;
    return [{ head: 'Town story', label: `📖 ${a.title}`, sub }];
  }
}
