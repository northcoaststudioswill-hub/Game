// Invitations: residents who like you both now and then walk up while the two of you are out together and ask you
// somewhere: "Come and watch the sunset from Poppy Knoll with me at seven?" At the hour they head there and wait at
// the bench. Turn up and they share something of themselves: a story, a view they love, a little gift. Turn up as two
// and it means more to everyone. Nobody minds if you can't make it.
import { SPOTS } from './together.js';
import { firstName } from '../core/names.js';
import { RIVALS } from './racing.js';
import { LADDER } from './courts.js';
import { ITEMS } from '../data/items.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const first = (n) => firstName(n.def);
const hh = (h) => { const H = Math.floor(h) % 24, m = Math.round((h % 1) * 60); return `${H % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${H < 12 ? 'am' : 'pm'}`; };
const PLANS = [
  { at: 19, what: 'watch the sunset', ask: ['Would you two come and watch the sunset with me? {place}, about {time}. I go when I need to think.', 'I know the best seat in the valley for a sunset. {place}, {time}. Bring each other.'],
    talk: ['There. Every evening it does that, and every evening I forget how good it is.', 'I used to come up here with someone. Now I come up here and remember them. It\'s nicer than it sounds.', 'Thank you for coming. It\'s better with company.'] },
  { at: 7, what: 'see the morning come up', ask: ['Are you early risers? Meet me at {place} at {time} and I\'ll show you why I am.', 'Come to {place} tomorrow at {time}. The mist does something special. Don\'t be late!'],
    tomorrow: true, talk: ['Look at the mist down there, rolling off the fields. Worth getting up for, isn\'t it?', 'Most mornings it\'s just me and the birds. This is better.', 'Right, breakfast. Thank you both, truly.'] },
  { at: 21, what: 'look at the stars', ask: ['It\'s going to be clear tonight. Fancy stargazing at {place}? Say {time}.', 'I\'ve been learning the stars. Come to {place} at {time} and I\'ll test myself on you two.'],
    talk: ['That bright one there, that\'s the Lantern. Sailors steer by it. Or so I read.', 'You feel small out here, in a good way. Like your worries are small too.', 'Same time next year? I\'m only half joking.'] },
  { at: 15, what: 'have a chat away from town', ask: ['Could I borrow you both this afternoon? {place}, around {time}. I\'d like to talk somewhere quiet.', 'Meet me at {place} at {time}? I\'ve got something I want to tell you two.'],
    talk: ['I wanted to say: since you came, the town feels awake again. That\'s all. That\'s the thing.', 'I\'ve lived here my whole life and I\'d stopped seeing it. You two made me look again.', 'Anyway. That\'s enough of me being soppy. Here, take this.'] },
];
// asked along to something that's on anyway: a race, a match, supper at theirs, a night at the inn
const ALONG = {
  race: { icon: '🏁', ask: ['Fancy a race today? Any road, any time. I\'ll be the one in front.', 'You, me, the chequered flag. Today. Bring your excuses.'], what: 'a race today', sub: 'At the chequered flag by the garage, before 9:30 pm', done: ['NOW we\'re even. Or we\'re not. I\'ve lost count.', 'That was the best bit of my day. Same time never? Tomorrow?'] },
  match: { icon: '🎾', ask: ['We need two more for doubles. Well, we need two to BEAT. Today?', 'Court\'s free today. Come and be humbled, both sides of the net.'], what: 'a game of {court} today', sub: 'At the community park courts. They\'re top of the menu', done: ['Good game, good game. I\'m going to lie down in some grass.', 'We must do that before I remember how old I am.'] },
  supper: { icon: '🍲', ask: ['Come to ours for supper tonight. There\'s too much. There\'s always too much.', 'Are you eating properly? Supper at mine tonight. That wasn\'t a question.'], what: 'supper tonight', sub: 'Any time from 7 pm. The door\'s open', done: ['You came! Sit, sit. Not there, that\'s the wobbly one.'] },
  inn: { icon: '🎹', ask: ['Come to the inn tonight. Somebody\'s going to play the piano and somebody\'s going to regret it.', 'A few of us are at the inn tonight. It\'s warm and nobody asks you to do anything.'], what: 'the inn tonight', sub: 'Any time from 8 pm', done: ['You came! Shove up, everyone, shove up!'] },
};
const GIFTS = ['honey', 'pastry', 'tea', 'wildflower', 'seaglass', 'glowmoss', 'herb', 'berries'];

export class Invites {
  constructor(game) { this.game = game; this.t = 0; this.scene = null; const all = () => game.players.filter(Boolean).map((p) => p.slot);
    game.bus.on('raceRun', ({ racers }) => { const me = (racers || []).filter((r) => r.p && !r.out).map((r) => r.p.slot); if (me.length) this.came('race', me, (a) => racers.some((r) => r.n && r.n.id === a.npc)); });
    game.bus.on('matchPlayed', ({ ids, slots }) => { if (ids) this.came('match', slots, (a) => ids.includes(a.npc)); });
    game.bus.on('supper', ({ id }) => this.came('supper', all().filter((s) => game.players[s].loc === id), (a) => a.home === id)); }
  get D() { const st = this.game.state, D = st.invites || (st.invites = { last: -9, plan: null, count: 0 }); return D; }
  fr(n, p) { return this.game.npcs.rec(n.id).friendship[p.slot] || 0; }
  /** Out together, daytime, a resident who likes you both and has nothing on. */
  offer() {
    const g = this.game, D = this.D, st = g.state, ps = g.players.filter((p) => p && p.loc === 'world' && p.mode === 'foot');
    if (D.plan || D.last >= st.day - 1 || st.hour < 9 || st.hour > 16.5 || !ps.length || !g.together || !g.lives) return;
    const two = ps.length > 1; if (two && Math.hypot(ps[0].pos.x - ps[1].pos.x, ps[0].pos.z - ps[1].pos.z) > 8) return;
    const need = D.count ? (two ? 2 : 2.5) : 1.2;
    const n = g.npcs.list.find((n) => g.lives.free(n) && !n.talkingTo && Math.hypot(n.pos.x - ps[0].pos.x, n.pos.z - ps[0].pos.z) < 22 && ps.every((p) => this.fr(n, p) >= need));
    if (!n) return;
    if (!D.along && D.count && Math.random() < 0.6 && this.askAlong(n, ps)) return;
    const benches = g.together.benches || {}, ids = Object.keys(SPOTS).filter((id) => benches[id]);
    if (!ids.length) return;
    const near = ids.map((id) => ({ id, d: Math.hypot(SPOTS[id].x - n.pos.x, SPOTS[id].z - n.pos.z) })).sort((a, b) => a.d - b.d).slice(0, 4);
    const spot = pick(near).id, plan = pick(PLANS.filter((P) => P.at > st.hour + 1.5 || P.tomorrow));
    const day = plan.tomorrow || plan.at <= st.hour + 1.5 ? st.day + 1 : st.day;
    D.plan = { npc: n.id, spot, kind: PLANS.indexOf(plan), day, at: plan.at, done: false, came: [] }; D.last = st.day; D.count++;
    const line = pick(plan.ask).replace('{place}', SPOTS[spot].name).replace('{time}', hh(plan.at) + (day > st.day && !plan.tomorrow ? ' tomorrow' : ''));
    n.anim.play('wave', 1.2); if (g.reactions) g.reactions.say(n, line, 6); if (g.lives) g.lives.bubble(n, '💌', 4);
    g.toast(null, `💌 ${first(n)} invited ${two ? 'you both' : 'you'} to ${plan.what} at ${SPOTS[spot].name}, ${day > st.day ? 'tomorrow' : 'today'} at ${hh(plan.at)}. It's on the map tab.`);
    g.npcs.remember(n.id, `I invited ${ps.map((p) => p.name).join(' and ')} to ${plan.what} at ${SPOTS[spot].name}`);
  }
  /** What this resident could ask you along to today. */
  alongKinds(n) {
    const g = this.game, st = g.state, out = [], S = g.gatherings, tonight = S && S.shows().find((s) => s.id === 'evening'), part = tonight && tonight.cast[n.id];
    if (g.racing && RIVALS[n.id] && st.hour < 17) out.push({ kind: 'race' });
    if (g.park && g.park.courts && st.hour < 17) for (const [court, L] of Object.entries(LADDER)) { const rung = L.findIndex((t) => t.who.includes(n.id)); if (rung >= 0 && rung <= (g.park.courts[court].data.rung[court] || 0) + 1) out.push({ kind: 'match', court, rung }); }
    if (part && part.role === 'host' && g.interiors) out.push({ kind: 'supper', home: part.home }, { kind: 'supper', home: part.home }); if (part && part.role === 'regular') out.push({ kind: 'inn' }); return out;
  }
  askAlong(n, ps, force) {
    const g = this.game, st = g.state, L = this.alongKinds(n).filter((k) => !force || k.kind === force); if (!L.length) return false; const a = pick(L), T = ALONG[a.kind], D = this.D; D.along = { ...a, npc: n.id, day: st.day }; D.last = st.day; D.count++;
    if (a.kind === 'supper') (g.interiors.visits || (g.interiors.visits = {}))[a.home] = { day: st.day, host: n.id };
    n.anim.play('wave', 1.2); if (g.reactions) g.reactions.say(n, pick(T.ask), 5.5); if (g.lives) g.lives.bubble(n, T.icon, 4); g.toast(null, `${T.icon} ${first(n)} asked ${ps.length > 1 ? 'you both' : 'you'} to ${this.whatAlong(D.along)}. It's on the map tab.`); return true;
  }
  whatAlong(a) { return ALONG[a.kind].what.replace('{court}', a.court === 'pickle' ? 'pickleball' : 'tennis'); }
  /** They asked, and you came. */
  came(kind, slots, test) {
    const g = this.game, D = this.D, a = D.along; if (!a || a.kind !== kind || a.day !== g.state.day || (test && !test(a))) return; const n = g.npcs.list.find((x) => x.id === a.npc); D.along = null; if (!n) return; const T = ALONG[kind], ps = g.players.filter((p) => p && slots.includes(p.slot));
    for (const p of ps) { g.npcs.befriend(n.id, p.slot, ps.length > 1 ? 0.7 : 0.5); p.rec.journal.unshift({ day: g.state.day, text: `${first(n)} asked us along, and we went.` }); } if (g.reactions) g.reactions.say(n, pick(T.done), 4); if (g.lives) g.lives.lift(n.id, 0.08, 'they came when I asked'); if (kind === 'inn' && g.memory) g.memory.add(n.id, 'inn', slots); g.toast(null, `${T.icon} ${first(n)} is glad ${ps.length > 1 ? 'you both' : 'you'} came. Friendship +`); if (ps.length > 1 && g.together) g.together.grow(20);
  }
  npcOf(P) { return this.game.npcs.list.find((n) => n.id === P.npc); }
  update(dt) {
    const g = this.game; if (!g.started) return;
    const D = this.D, st = g.state, P = D.plan;
    if (this.scene && P) { const n = this.npcOf(P); if (n) { this.play(dt, P, n); return; } this.scene = null; }
    this.t -= dt; if (this.t > 0) return; this.t = 1;
    if (D.along) { if (D.along.day !== st.day) D.along = null; else if (D.along.kind === 'inn' && st.hour >= 19) { const L = g.players.filter((p) => p && p.loc === 'inn'); if (L.length && g.npcs.list.some((n) => n.id === D.along.npc && n.inside === 'inn')) this.came('inn', L.map((p) => p.slot)); } }
    if (!P) { this.offer(); return; }
    const n = this.npcOf(P), now = st.day * 24 + st.hour, start = P.day * 24 + P.at;
    if (!n || now > start + 1.6 || P.done) { if (n) g.lives.release(n, 'invite'); D.plan = null; this.scene = null; return; }
    if (now < start - 0.7) return;
    const B = g.together.benches[P.spot]; if (!B) { D.plan = null; return; }
    // stand beside the bench, facing the same way
    const sx = B.x + Math.cos(B.rot) * 1.6, sz = B.z - Math.sin(B.rot) * 1.6;
    if (!n.eventDest || !n.eventDest.invite) { if (g.lives.free(n) || (n.eventDest && !n.eventDest.invite && now >= start - 0.2)) g.lives.send(n, sx, sz, B.rot, 'invite'); }
    if (now < start - 0.25) return;
    const ps = g.players.filter((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - B.x, p.pos.z - B.z) < 7);
    const there = Math.hypot(n.pos.x - sx, n.pos.z - sz) < 2.5;
    if (ps.length && there) { const all = g.players.filter(Boolean).length; if (ps.length >= all || now > start + 0.5) { this.scene = { k: 0, t: 0.5, ps }; g.toast(null, `💌 ${first(n)} is here. Come and sit.`); } }
    else if (ps.length && !there && now > start + 0.3 && n.loc === 'world') { n.boost = 1.8; } // running late: hurry
  }
  play(dt, P, n) {
    const g = this.game, Sc = this.scene, plan = PLANS[P.kind]; Sc.t -= dt;
    if (Sc.t > 0) return; Sc.t = 4;
    if (Sc.k < plan.talk.length) { if (g.reactions) g.reactions.say(n, plan.talk[Sc.k], 4); if (g.lives) g.lives.bubble(n, Sc.k === 0 ? '✨' : '💬', 3); Sc.k++; return; }
    // the end: a gift each, and it meant something
    const two = Sc.ps.length > 1, gift = pick(GIFTS);
    for (const p of Sc.ps) { p.give(gift, 1); g.npcs.befriend(n.id, p.slot, two ? 0.6 : 0.4); p.rec.journal.unshift({ day: g.state.day, text: `Met ${first(n)} at ${SPOTS[P.spot].name} to ${plan.what}.` }); }
    n.anim.play('celebrate', 1.2); n.ch.face.expression = 'happy'; n.exprT = 2;
    g.toast(null, `💌 ${first(n)} gave ${two ? 'you each' : 'you'} ${ITEMS[gift] ? ITEMS[gift].name.toLowerCase() : gift}. ${two ? 'You can tell it meant a lot that you both came.' : ''}`.trim());
    if (two && g.together) g.together.grow(60);
    if (g.memory) g.memory.add(n.id, 'view', Sc.ps.map((p) => p.slot), { what: plan.what });
    g.npcs.remember(n.id, `${Sc.ps.map((p) => p.name).join(' and ')} came to ${plan.what} with me at ${SPOTS[P.spot].name}`);
    if (g.chronicle) g.chronicle.note('💌', `${first(n)} and ${Sc.ps.map((p) => p.name).join(' and ')} went to ${plan.what}.`, true);
    P.done = true; this.scene = null; g.lives.release(n, 'invite'); this.D.plan = null;
  }
  rows() {
    const al = this.D.along, an = al && al.day === this.game.state.day && this.game.npcs.list.find((n) => n.id === al.npc), A = an ? [{ label: `${ALONG[al.kind].icon} ${first(an)} asked you to ${this.whatAlong(al)}`, sub: ALONG[al.kind].sub }] : [];
    const P = this.D.plan; if (!P || P.done) return A;
    const n = this.npcOf(P); if (!n) return A;
    const plan = PLANS[P.kind], when = P.day > this.game.state.day ? 'tomorrow' : 'today';
    return [...A, { label: `💌 ${first(n)}: ${plan.what}`, sub: `${SPOTS[P.spot].name}, ${when} at ${hh(P.at)}. ${SPOTS[P.spot].hint}` }];
  }
}
