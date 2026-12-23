// Shared memories: what each resident remembers doing with each of you. Races, suppers, matches and parties; gifts, favours, and
// the promise you forgot; the time you honked at the Mayor. They bring it up themselves, days or weeks later, in conversation or as a
// hello in the street, and you can ask: "Remember when…". Every memory is kept against the people who were in it, so a resident
// says "you" to whoever was there. (The one-line gossip in npcs.remember is separate: that's what they've heard about others.)
import { NPC_BY_ID } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { TELL } from '../data/more.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const KEEP = 24;
// kind: w (how much it matters), t (what "Remember when…" calls it), say (brought up in talk), hi (called out in the street), tale (when you
// ask). {when}, {you} (you / you and Otis), {what}, {nth} are filled in.
const K = {
  raceLost: { w: 3, n: 'race', t: '🏁 the {what}', say: ['{When}, the {what}. You beat me. I\'ve driven that last corner in my head a hundred times since.', 'About the {what}, {when}. My wheel was loose. It was! Slightly.', 'I still think about the {what}, {when}. You were quick, I\'ll give you that.'], hi: ['There\'s my rival!', 'Rematch? Any time!', 'Slow down, champion!'], tale: ['You came past me like I was parked. I waved. I don\'t think you saw. I waved quite crossly.', 'I had you until the barrel. Then I didn\'t have you. Then I had your dust.'] },
  raceWon: { w: 2, n: 'race', t: '🏁 the {what}', say: ['{When}, the {what}. I beat you, you know. I\'m not bringing it up. I\'m just saying.', 'You drove well in the {what}, {when}. I drove better. But well!'], hi: ['Been practising?', 'Mind the barrel this time!'], tale: ['I crossed that line and everyone cheered. Mostly Teddy. He cheers at soup. But still!', 'You nearly had me on the straight. I heard you coming. I\'ve never sat so low in a seat.'] },
  matchLost: { w: 3, n: 'match', t: '🎾 when you beat us at {what}', say: ['{When}, on the court. {You} beat us fair and square. My knees have filed a complaint.', 'We\'ve been practising since {when}. You won\'t have it so easy next time.'], hi: ['How\'s the backhand?', 'We want a rematch!'], tale: ['That last point! I swung, I missed, I heard someone laugh. It was my own partner.', 'You had us running like hens. I found muscles I\'d forgotten I owned.'] },
  matchWon: { w: 2, n: 'match', t: '🎾 our game of {what}', say: ['Good game, {when}. We were lucky. We were also excellent.', 'Come back to the court soon. It\'s no fun beating anyone else.'], hi: ['Fancy another game?'], tale: ['You had us worried. I only smile like that when I\'m worried.'] },
  supper: { w: 3, n: 'supper', t: '🍲 supper at ours', say: ['It was good having {you} round for supper, {when}. The house feels bigger when it\'s full. Does that make sense?', 'There\'s still a bowl with your name on it, after {when}. Not really. But there could be.'], hi: ['Hungry? There\'s always a pot on.', 'Supper soon?'], tale: ['You had seconds. Nobody ever has seconds. I nearly wept into the ladle.', 'We talked till the fire went down. I can\'t tell you a word of it now. It was lovely.'] },
  party: { w: 3, n: 'party', t: '🎉 your {what}', say: ['I\'m still finding confetti from your {what}, {when}. In places confetti has no business being.', 'Everyone\'s still talking about your {what}. When\'s the next?'], hi: ['Party person!', 'When\'s the next one?'], tale: ['I danced. I don\'t dance. Someone said I danced, and there were witnesses.', 'I stayed far too late and I\'d do it again tonight.'] },
  outing: { w: 3, n: 'outing', t: '🚶 {what}', say: ['I keep thinking about {when}: {what}, with {you}. We should do it again.', '{When} did me good, you know. {What}. Just what I needed.'], hi: ['Out for another wander?', 'Same again soon?'], tale: ['Nothing much happened, did it? That was the best part.', 'You let me talk for an hour about nothing. That\'s a kindness, that is.'] },
  view: { w: 3, n: 'evening', t: '🌅 the time we went to {what}', say: ['{When}, when {you} came to {what} with me. I\'ve told everyone. I\'ve told the ducks.', 'I went back up there after {when}. It wasn\'t the same without {you}.'], hi: ['Lovely evening for a bench.'], tale: ['You turned up. That\'s all. People say they will and they don\'t, and you turned up.'] },
  inn: { w: 2, n: 'evening at the inn', t: '🎹 that night at the inn', say: ['That was a good night at the inn, {when}. My voice has only just come back.'], hi: ['See you at the inn?'], tale: ['Someone played that song twice. It was me. I asked for it twice.'] },
  fire: { w: 2, n: 'bonfire', t: '🔥 the bonfire', say: ['My coat still smells of the bonfire from {when}. I haven\'t washed it. I don\'t think I will.'], hi: ['Any marshmallows left?'], tale: ['You looked about ten years old in that light. We all did.'] },
  dance: { w: 2, n: 'dance', t: '💃 dancing in the street', say: ['I haven\'t danced in the street in years, and then {when} you come along. My hip sends its regards.'], hi: ['No music today?', 'Got your dancing shoes on?'], tale: ['There wasn\'t any music! We just went. Pim says he heard music. There wasn\'t any.'] },
  up: { w: 1, n: 'tumble', t: '🩹 when you took a tumble', say: ['How are the knees, after {when}? You went down like a sack of turnips.'], hi: ['Staying upright?'], tale: ['I heard the thud and I ran. I don\'t run for just anyone.'] },
  gift: { w: 3, n: 'gift', t: '🎁 the {what} you gave me', say: ['I\'ve still got the {what} from {when}. Well. I\'ve got the memory of it.', 'Nobody had given me {what} in years, before {when}. How did you know?'], hi: ['Thank you again for the {what}!'], tale: ['I didn\'t know what to say, so I said something about the weather. What I meant was thank you.'] },
  ask: { w: 3, n: 'favour', t: '🧺 {what}', say: ['I haven\'t forgotten {when}: {what}. People don\'t always bother. You bothered.', 'You did me a good turn {when}. {What}. I owe you one. I keep a list.'], hi: ['There\'s my hero!', 'I owe you one!'], tale: ['I\'d asked three people before you. Three! One of them said "hmm" and walked into a shop.'] },
  kept: { w: 4, n: 'promise', t: '🤝 how you kept your word', say: ['You said you would, and you did. {What}. That\'s rarer than you\'d think.', '{When} you kept your word about something. I noticed. I always notice.'], hi: ['Good as your word, you are.'], tale: ['I\'d half given up. I had my coat on to go and do it myself. Then there you were.'] },
  broke: { w: 3, n: 'forgotten promise', bad: true, t: '😕 the thing you forgot', sorry: 'for forgetting', say: ['You said you\'d help me out {when}. {What}. It\'s fine! I managed. I managed badly, but I managed.', 'I did wait, you know, {when}. No hard feelings. A few soft ones.'], hi: ['Forget something? Ha! …You did, though.'], tale: ['I stood there with my list like a lemon. I\'ve forgiven you. The list hasn\'t.'], after: ['You said sorry for forgetting, and that was the end of it. Took some doing, that.'] },
  carry: { w: 3, n: 'heavy thing', t: '🛋️ moving the {what}', say: ['The {what} looks perfect, by the way. I sit and look at it. My back thanks you for {when}.'], hi: ['Mind your back!'], tale: ['You took the heavy end. I pretended not to notice. I noticed.'] },
  car: { w: 3, n: 'rescue', t: '🔧 when my car broke down', say: ['She\'s run like a dream since {when}. I\'ve only had to kick her once.'], hi: ['Still running!'], tale: ['Steam everywhere, and there you came, rolling up your sleeves. I could have hugged you. I hugged the car.'] },
  patch: { w: 4, n: 'patched-up squabble', t: '🕊️ how you sorted out {what}', say: ['{Who} and I were laughing about it only yesterday. {What}! We\'d still be sulking if it weren\'t for you.', 'I was being an old fool about {what}. Thank you for not saying so. You did rather say so.'], hi: ['Peacemaker!'], tale: ['I\'d written {who} a letter. Four pages. I\'m very glad you came along before I found a stamp.'] },
  swag: { w: 3, n: 'daring rescue', t: '🐾 {what}', say: ['I keep {when} in mind whenever I put anything down. {What}. I hold on to things now. With both hands.', 'I\'ve still got the thing you rescued {when}. It\'s got toothmarks. I tell people it\'s antique.'], hi: ['Mind your pockets! There\'s a dog about.', 'Seen any thieves today?'], tale: ['You ran, it ran, I stood there shouting. We all did our part.', 'I\'ve never seen anybody corner a pet with that much dignity. Nearly that much.'] },
  hand: { w: 3, n: 'helping hand', t: '🛠️ when you helped with my {what}', say: ['There\'s a bit of you in my {what}, you know. From {when}. It\'s the good bit.', 'I\'d still be stuck on the {what} if you hadn\'t come along {when}.', 'I tell people I did it all myself. Then I tell them about you.'], hi: ['Got your sleeves rolled up?', 'My favourite spare hands!'], tale: ['You held it, I hit it. Then we swapped, and it went much better.', 'You asked what it was for. I\'d never thought about it. We both just looked at it for a bit.'] },
  cheer: { w: 4, n: 'kind word', t: '💛 when you cheered me up', say: ['I was so low, {when}, about {what}. And you came and said a daft thing, and it was the right daft thing.', 'I thought about {what} again this morning. It\'s funny now. That\'s your doing.', 'Most people walk round you when you\'re sad. You walked right up.'], hi: ['Not sad today! Look! Teeth!', 'There\'s my cheerer-upper!'], tale: ['I\'d planned to be sad until at least teatime. You ruined it.', 'You didn\'t even laugh when I told you it was about {what}. Your mouth did, a bit. I saw.'] },
  joined: { w: 3, n: 'joining-in', t: '🌿 when you joined in: {what}', say: ['I still think about {when}, when you had a go at {what} with me. You were terrible. I loved it.', 'It\'s better with company, {what}. I found that out {when}.'], hi: ['Same time again some day?', 'I\'ve been practising!'], tale: ['You asked if you were doing it right. I didn\'t know! I was hoping YOU knew!', 'We were both hopeless. It was the best one I\'ve had.'] },
  bump: { w: 2, n: 'collision', bad: true, t: '💥 when you kept walking into me', sorry: 'for walking into you', say: ['Watch where you\'re going today, will you? I\'ve still got a bruise from {when}. It\'s shaped like you.', 'I\'ve started wearing brighter colours since {when}. So you can see me.'], hi: ['Steady! I\'m standing here!', 'Going round me today?'], tale: ['Once is an accident. Twice is clumsy. Three times and I started to take it personally.'], after: ['You said sorry so nicely I\'d almost do it again. Almost.'] },
  scare: { w: 2, n: 'near miss', bad: true, t: '🚗 when you nearly ran me over', sorry: 'about the car', say: ['I look both ways now. Then I look for you. Then I look both ways again.', 'That was you in the car {when}, wasn\'t it? I jumped so high I saw my own roof.'], hi: ['On foot today? Good!', 'Which pavement are you driving on today?'], tale: ['I leapt into a hedge. It was a good leap. Agnes gave it a nine.'], after: ['You said sorry about the car. I still flinch at engines, but fondly.'] },
  honk: { w: 2, n: 'honking', bad: true, t: '📯 the honking', sorry: 'about the honking', say: ['My ears have just about recovered from {when}. Was that a tune?', 'Somebody was leaning on a horn {when}. I name no names. {Names}. There, I\'ve named them.'], hi: ['Honk honk to you too.'], tale: ['I dropped a whole tray. Well, I put it down quickly. But I thought about dropping it.'], after: ['You said sorry about the honking. Now I honk back, in my head.'] },
};
for (const [k, m] of Object.entries(TELL)) for (const f of ['say', 'hi', 'tale', 'after']) if (m[f] && K[k]) K[k][f] = [...(K[k][f] || []), ...m[f]];
// some memories belong to somebody in particular
const OWN = {
  'dash.raceLost': ['{When}. The {what}. Don\'t say it. Don\'t. …Fine. You won. Tell NOBODY.', 'I\'ve taken the coupe apart since the {what}. Nothing wrong with it. That\'s the worst part.'],
  'pim.raceLost': ['You beat me {when}, and I had the post on board! That\'s my excuse. It was one letter.'],
  'hollis.honk': ['{When} somebody honked at the Mayor. The MAYOR. I\'ve drafted a by-law. It\'s two words long.'],
  'hollis.scare': ['You nearly ran over the entire local government {when}. That\'s me. I\'m the entire local government.'],
  'bettina.supper': ['You ate well {when}. I like that in a person. I don\'t trust people who pick.'],
  'agnes.scare': ['I\'ve survived two avalanches and a goat. And then {when}, you in that car.'],
  'teddy.supper': ['I\'ve been thinking about supper {when}. More pepper. I knew it. You were too polite to say.'],
  'kit.outing': ['{When} was the BEST. {What}! I wrote it in my book under Good Data.'],
  'rosalind.gift': ['I pressed the {what} you gave me between two pages of tide tables. It\'s in the best chapter.'],
};

export class Memory {
  constructor(game) {
    this.game = game; this.hiT = {}; const on = (e, f) => game.bus.on(e, f), both = () => game.players.filter(Boolean).map((p) => p.slot), low = (k) => (ITEMS[k] ? ITEMS[k].name.toLowerCase() : 'present');
    on('giftGiven', ({ p, id, item }) => this.add(id, 'gift', [p.slot], { what: low(item) }));
    on('askDone', ({ p, a, npc }) => this.add(npc, a.by !== undefined && a.day < game.state.day ? 'kept' : 'ask', a.kind === 'both' || a.kind === 'split' ? both() : [p.slot], { what: this.favour(a, true) }));
    on('questDone', ({ p, npc, title }) => this.add(npc, 'ask', [p.slot], { what: `you helped with ${String(title).replace(/^./, (c) => c.toLowerCase())}` }));
    on('residentBumped', ({ p, n, k }) => { if (k === 3) this.add(n.id, 'bump', [p.slot]); });
    on('residentScared', ({ p, n }) => this.add(n.id, 'scare', [p.slot]));
    on('residentForgave', ({ p, n }) => this.forgive(n.id, p.slot));
    on('raceRun', ({ name, racers }) => { const me = (racers || []).filter((r) => r.p && !r.out); for (const r of racers || []) if (r.n) for (const won of [true, false]) { const s = me.filter((o) => (o.place < r.place) === won).map((o) => o.p.slot); if (s.length) this.add(r.n.id, won ? 'raceLost' : 'raceWon', s, { what: name }); } });
    on('matchPlayed', ({ ids, slots, won, name }) => { for (const id of ids || []) this.add(id, won ? 'matchLost' : 'matchWon', slots, { what: String(name).toLowerCase() }); });
    on('partyDone', ({ ids, name }) => { for (const id of ids || []) this.add(id, 'party', both(), { what: (name || 'party').toLowerCase() }); });
  }
  favour(a, done) { const it = a.item && ITEMS[a.item] ? ITEMS[a.item].name.toLowerCase() : null; return done ? (it ? `you brought me ${it}` : a.kind === 'lost' ? `you found ${a.petName}` : a.kind === 'photo' ? 'you took that photo for me' : a.kind === 'fetch' ? 'you fetched my umbrella' : a.kind === 'meet' ? 'you came and listened' : a.kind === 'both' ? `you both came to ${a.what}` : 'you ran that errand for me') : it ? `the ${it}` : a.kind === 'photo' ? 'the photo' : a.kind === 'lost' ? `poor ${a.petName}` : a.kind === 'deliver' ? 'the delivery' : 'the errand'; }
  rec(id) { const r = this.game.npcs.rec(id); return r.past || (r.past = []); }
  /** Something happened between a resident and one or both of you. */
  add(id, k, slots, d = {}) {
    if (!NPC_BY_ID[id] || !K[k] || !slots || !slots.length) return null; const g = this.game, L = this.rec(id), st = g.state, s = [...new Set(slots)].sort();
    const T = g.npcs.rec(id).tally || (g.npcs.rec(id).tally = {}); for (const q of s) T[k + q] = (T[k + q] || 0) + 1;
    let m = L.find((o) => o.k === k && o.day === st.day && o.what === d.what); if (m) { for (const q of s) if (!m.s.includes(q)) m.s.push(q); return m; }
    m = { k, day: st.day, h: Math.round(st.hour * 10) / 10, s, ...d }; L.unshift(m);
    if (L.length > KEEP) { const worst = L.slice(6).sort((a, b) => (K[a.k].w * 6 - (st.day - a.day)) - (K[b.k].w * 6 - (st.day - b.day)))[0]; L.splice(L.indexOf(worst), 1); } // the small, old ones go first
    return m;
  }
  forgive(id, slot) { let n = 0; for (const m of this.rec(id)) if (K[m.k].bad && m.s.includes(slot) && !m.sorry) { m.sorry = this.game.state.day; n++; } return n; }
  mine(id, slot) { return this.rec(id).filter((m) => K[m.k] && m.s.includes(slot)); }
  when(m) { const a = this.game.state.day - m.day; return a <= 0 ? 'today' : a === 1 ? 'yesterday' : a < 4 ? 'the other day' : a < 9 ? 'last week' : a < 21 ? 'a couple of weeks back' : a < 60 ? 'a while ago' : 'ages ago'; }
  fill(t, m, p) {
    const g = this.game, o = m.s.length > 1 && g.players.find((q) => q && q !== p && m.s.includes(q.slot)), who = m.who && NPC_BY_ID[m.who] ? NPC_BY_ID[m.who].name.replace(/"[^"]*" /, '').replace(/^(Mayor|Professor|Dr\.?) /, '').split(' ')[0] : 'They', you = o ? `you and ${o.name}` : 'you', names = g.players.filter(Boolean).map((q) => q.name), W = this.when(m);
    return t.replace(/\{Names\}/g, o ? names.join(' and ') : p.name).replace(/\{When\}/g, cap(W)).replace(/\{when\}/g, W).replace(/\{You\}/g, cap(you)).replace(/\{you\}/g, you).replace(/\{What\}/g, cap(m.what || 'all that')).replace(/\{what\}/g, m.what || 'all that').replace(/\{Who\}/g, who).replace(/\{who\}/g, who);
  }
  /** The memory most worth bringing up with this player just now, if there is one: it hasn't come up lately, and it mattered. */
  due(id, slot, gap = 6) {
    const st = this.game.state, now = st.day * 24 + st.hour; let best = null, bs = 0;
    for (const m of this.mine(id, slot)) { const age = st.day - m.day, told = (m.told && m.told[slot]) || null; if (now - (m.day * 24 + m.h) < 2) continue; if (told && (st.day - told[0] < gap * told[1] || told[1] >= 5)) continue; const s = K[m.k].w * (m.sorry ? 0.4 : 1) * (told ? 0.6 : 1.4) / (1 + age * 0.06) * (0.6 + Math.random() * 0.8); if (s > bs) { bs = s; best = m; } }
    return best;
  }
  told(m, slot) { const t = m.told || (m.told = {}); this.last = { m, slot, was: t[slot] }; t[slot] = [this.game.state.day, ((t[slot] && t[slot][1]) || 0) + 1]; }
  /** Something else had to be said first: it can still come up another time. */
  untell() { const L = this.last; if (L) { if (L.was) L.m.told[L.slot] = L.was; else delete L.m.told[L.slot]; this.last = null; } }
  /** How they open a conversation: now and then with something you share. */
  opener(n, p) {
    const m = this.due(n.id, p.slot); if (!m || Math.random() > 0.7) return null; const D = K[m.k], pool = m.sorry ? D.after || D.say : OWN[n.id + '.' + m.k] && Math.random() < 0.75 ? OWN[n.id + '.' + m.k] : D.say; this.told(m, p.slot);
    const c = (this.game.npcs.rec(n.id).tally || {})[m.k + p.slot] || 1, more = c >= 3 && Math.random() < 0.5 ? ` That's ${c} ${D.n.replace(/y$/, c > 1 ? 'ie' : 'y')}${/(s|h)$/.test(D.n) ? 'es' : 's'} now, by my count.` : ''; return this.fill(pick(pool), m, p) + more;
  }
  /** Called out as you walk by, once a day each at most. */
  hello(n, p) { const day = this.game.state.day, k = n.id + p.slot; if (this.hiT[k] === day || Math.random() > 0.5) return null; const m = this.due(n.id, p.slot, 2); if (!m || !K[m.k].hi || m.sorry) return null; this.hiT[k] = day; return this.fill(pick(K[m.k].hi), m, p); }
  /** In conversation: say sorry for something, or reminisce. */
  options(p, n, back) {
    const g = this.game, out = [], L = this.mine(n.id, p.slot), bad = L.find((m) => K[m.k].bad && !m.sorry && g.state.day - m.day < 20);
    if (bad) out.push({ label: `🙇 Say sorry ${K[bad.k].sorry}`, fn: () => { this.forgive(n.id, p.slot); g.npcs.befriend(n.id, p.slot, 0.25); if (g.lives) g.lives.lift(n.id, 0.05); n.ch.face.expression = 'happy'; n.exprT = 2.4; n.anim.play('nod', 1.2); p.dialog.text = pick(['Oh, you daft thing. Forgiven. Forgotten. Well, forgiven.', 'I\'d been practising being cross, too. Never mind. Thank you.', 'That\'s big of you. Come here. No, not that close, I\'ve learned my lesson.']); back(); } });
    const good = L.filter((m) => g.state.day > m.day || g.state.hour - m.h > 1); if (good.length) out.push({ label: '💭 Remember when…', fn: () => this.menu(p, n, back) }); return out;
  }
  menu(p, n, back) {
    const g = this.game, st = g.state, seen = new Set(), L = this.mine(n.id, p.slot).filter((m) => { const t = this.fill(K[m.k].t, m, p); if (seen.has(t)) return false; seen.add(t); return st.day > m.day || st.hour - m.h > 1; }).slice(0, 6);
    p.dialog.text = pick(['Go on. I like this game.', 'Oh, I remember everything. Mostly wrong.', 'Which time?']);
    p.dialog.options = [...L.map((m) => ({ label: `${this.fill(K[m.k].t, m, p)} · ${this.when(m)}`, fn: () => {
      const D = K[m.k]; p.dialog.text = this.fill(pick(m.sorry && D.after ? D.after : D.tale), m, p); n.ch.face.expression = D.bad && !m.sorry ? 'neutral' : 'laugh'; n.exprT = 2.6; n.anim.play(pick(['gesture', 'celebrate', 'nod']), 1.5); this.told(m, p.slot);
      if (!m.shared || st.day - m.shared > 4) { m.shared = st.day; const q = g.partnerOf && g.partnerOf(p), two = q && m.s.includes(q.slot) && q.loc === p.loc && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 7; for (const o of two ? [p, q] : [p]) { g.npcs.befriend(n.id, o.slot, D.bad ? 0.05 : 0.2); if (o !== p) g.toast(o, `💭 ${this.name(n)} is telling the one about ${this.fill(D.t, m, o).replace(/^\S+ /, '')}.`); } if (two && g.together) g.together.grow(6); }
    } })), { label: '‹ Back', fn: () => { p.dialog.text = ''; back(); } }]; p.dialog.sel = 0;
  }
  name(n) { return n.def.name.replace(/"[^"]*" /, '').replace(/^(Mayor|Professor|Dr\.?) /, '').split(' ')[0]; }
  /** For their friend card: what the two of you have done. */
  summary(id, slot) { const T = this.game.npcs.rec(id).tally || {}, N = {}; for (const [k, c] of Object.entries(T)) { const q = +k.slice(-1), kk = k.slice(0, -1); if (q !== slot || !K[kk] || K[kk].bad) continue; N[K[kk].n] = (N[K[kk].n] || 0) + c; } const L = Object.entries(N).sort((a, b) => b[1] - a[1]).slice(0, 3); return L.length ? `Together: ${L.map(([w, c]) => `${c} ${c === 1 ? w : w === 'match' ? 'matches' : w === 'party' ? 'parties' : w === 'evening at the inn' ? 'evenings at the inn' : w + 's'}`).join(', ')}` : ''; }
}
export const MEMORY_KINDS = Object.keys(K);
