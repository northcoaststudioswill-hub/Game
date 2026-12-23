/**
 * The first lesson: Brann, a broom handle, and about a minute and a half. Only if she asks for it, and she can stop at any
 * time. One thing at a time, done rather than explained; what won't come after a few tries is let go with a kind word.
 */
import { Foe } from './foe.js';
import { Grip } from './arms.js';
import { KINDS } from './roster.js';

/** say: the line. need(L): what has been seen so far is enough. want: what Brann does meanwhile. praise. */
const STEPS = [
  { id: 'look', say: 'Hold {guard}. That’s you minding me, and nobody else. It’s your guard as well.', need: (L) => L.held > 0.9, praise: 'That’s it. Everything else hangs off that.' },
  { id: 'round', say: 'Keep hold, and walk round me with {stick}. I’ll turn. I’m slow.', need: (L) => L.walked > 3.5, praise: 'You see more from the side. That’s true of most things.' },
  { id: 'cut3', say: 'Now hit me. Three, one after the other: {strike} {strike} {strike}', need: (L) => L.seen.cut3 > 0, praise: 'One, two, and the third with your weight in it.' },
  { id: 'spin', say: 'Hold {strike} till it clicks, and let go. It goes all the way round, so mind the bench.', need: (L) => L.seen.spin > 0 || L.seen.spin2 > 0, praise: 'That’ll clear a queue.' },
  { id: 'block', say: 'I’m going to swing. Hold {guard}, and let it land on the brass.', want: 'swing', need: (L) => L.blocked > 0 || L.parried > 0, praise: 'There. It costs you a bit each time. Don’t live behind it.' },
  { id: 'parry', say: 'Again. This time let go, and raise {guard} just as it comes. Or {parry}. Watch for the light on it.', want: 'swing', need: (L) => L.parried > 0, tries: 5, praise: 'Ha! Past you, and I’m wide open. That’s the best there is.', shrug: 'It’ll come. It comes all at once, like whistling.' },
  { id: 'step', say: 'If the light on it’s dull, you can’t turn it. Don’t try. {dodge}, to one side, and it isn’t there for you.', want: 'maul', need: (L) => L.stepped > 0, tries: 4, praise: 'And look how long it takes me to get up. That’s when.', shrug: 'Sideways, love. Never back.' },
  { id: 'leap', say: 'Last one. Get away from me, run in with {run}, and strike.', need: (L) => L.seen.leap > 0, praise: 'Mind the ceiling when you do that indoors.' },
];
class Tutor extends Foe {
  wards() { return false; }
  _stance(dt) { const L = this.F.lesson, d = this.F.reach(this), y = this.yawTo(this.F.ilse.pos); this.cool -= dt; this.face(y, 5, dt); const w = L.step?.want; if (w && this.cool <= 0 && d < 3.4 && L.t > 1.8) { this.cool = 2.4; return this.attack({ ...this.K.moves[w === 'swing' ? 'side' : 'maul'], dmg: 0, slow: 1.35, after: 0.6, down: false, sure: w !== 'swing' }); } const want = w ? 2.1 : 2.4, f = d > want + 0.9 && w ? 1 : d < 1.3 ? -0.8 : 0; this.v.set(Math.sin(y) * f, 0, Math.cos(y) * f); this.walk(Math.abs(f)); }
  wound(dmg, m, from) { this.hp = this.max; this.F.stats.hits++; if (this.s === 'attack') return 'hit'; this.set('hit'); this.hitT = m.heavy ? 0.5 : 0.28; this.play('foeHitL', 0.04); this.shoved(from, m.push * 2, 0.25); return 'hit'; }
}
export class Lesson {
  constructor(F) { this.F = F; this.on = false; this.seen = {}; }
  options(c) {
    const F = this.F, G = F.G; if (c.dna.id !== 'brann' || !F.armed || F.taught.lesson || F.busy || c.pos.x > 400) return [];
    return [['Show me how to hold this.', () => { const d = G.dialog; if (!d) return; G.sceneShow?.({ voice: c, text: 'Like a key, to begin with. It is one. …Come out here where there’s room. I’ll use the broom.', opts: [['All right.', () => { G.closeDialog(); this.begin(c); }], ['Not today.', () => G.closeDialog()]] }); }]];
  }
  begin() {
    const F = this.F, G = F.G; this.on = true; this.i = -1; this.step = null; this.t = 0; this.wait = 1.6; this.reset(); this.lastPos = null; const p = F.start({ foes: ['brann'], can: { spare: false, flee: false, yield: true }, music: null, words: 'Brann rolls his sleeves up. Stop whenever you like: hold {yield}.', teach: false }); this.tutorOn = false; return p.then((r) => { F.taught.lesson = 1; F.taught.first = 1; F._keep(); this.on = false; if (r === 'won') G.toast('“That’s all I know,” says Brann. “The rest is other people.”'); return r; });
  }
  reset() { this.held = this.walked = this.blocked = this.parried = this.stepped = this.tries = 0; this.seen = {}; this.b0 = this.F.stats?.blocks || 0; this.w0 = this.F.stats?.whiffs || 0; }
  saw(name) { if (!this.on) return; this.seen[name] = (this.seen[name] || 0) + 1; if (name === 'parry') this.parried++; }
  update(dt) {
    if (!this.on) return; const F = this.F, I = F.ilse, f = F.foes[0]; if (!f) return; if (!this.tutorOn) { this.tutorOn = true; Object.setPrototypeOf(f, Tutor.prototype); f.name = 'Brann'; for (const g of f.grips) g.drop(); f.grips = [f.main = new Grip(f.body, 'broom')]; f.max = f.hp = 20; f.K = { ...KINDS.brann, stop: 0, phases: null }; }
    this.t += dt; I.turns = Math.max(I.turns, 5); const H = F.hands; if (H.guard) this.held += dt; if (this.lastPos && H.guard) this.walked += Math.hypot(I.pos.x - this.lastPos.x, I.pos.z - this.lastPos.z); (this.lastPos ||= I.pos.clone()).copy(I.pos);
    this.blocked = F.stats.blocks - this.b0; if (F.stats.whiffs > this.w0) { this.w0 = F.stats.whiffs; if (I.stepped < 1.6) this.stepped++; this.tries++; } if (f.landed && f.landed !== 'missed' && this.lastA !== f.a) { this.lastA = f.a; if (f.landed === 'hit' || f.landed === 'block') this.tries++; }
    const S = this.step; if (S && !this.praised) { const ok = S.need(this), shrug = S.tries && this.tries >= S.tries; if (this.t > 0.6 && (ok || shrug)) { this.praised = true; this.wait = 2.1; F.sfx('fFull', { gain: 0.3 }); F.board.say(ok ? S.praise : S.shrug, 2.1); } else F.board.say(S.say, 0.5); return; }
    this.wait -= dt; if (this.wait > 0) return; this.i++; this.praised = false; this.t = 0; this.step = STEPS[this.i] || null; this.reset(); f.cool = 1.6; if (!this.step) { this.on = false; F._end('won'); this.on = true; }
  }
}
