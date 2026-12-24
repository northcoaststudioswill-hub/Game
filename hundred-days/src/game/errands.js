/**
 * Small daily errands that aren't parcels. Each morning a few citizens want something:
 *
 *   message   "Would you tell Vesna that…"            talk to the recipient, hear their answer
 *   fetch     "Could you pick up a tin of polish?"     ask a merchant at the stalls, bring it back
 *   lost      "I've lost my spectacles near the benches" find the glint on the ground, return it
 *   company   "Sit with me a while?"                    sit near them for half an hour while they rest
 *   race      "Race you to the notice board!"           youths only; get there first
 *
 * and some afternoons two citizens quarrel in the open; the courier can take a side or calm both.
 * Everything is deterministic per day. Errands that aren't finished lapse at midnight.
 */
import * as THREE from 'three';
import { iconSprite } from './ui/icons.js';
import { CLIPS } from '../animation/clips.js';
import { makeRng } from '../core/rng.js';
import { fresh } from './schedule.js';
import { lowPlace } from './quarter/plan.js';
import { CAST, KEY_OF } from './cast.js';

const MESSAGES = [
  // [what the sender asks, how the courier puts it to the recipient, the reply]
  ['the hinge they lent me is mended and waiting for them', 'says your hinge is mended and waiting', 'Is it? Tell them thank you. I’ll come for it tomorrow.'],
  ['I’m sorry about the other night', 'says they’re sorry about the other night', 'Sorry? Well. Tell them I’m sorry too. It was the wind talking.'],
  ['there’s a seat for them at the tavern tonight', 'has saved you a seat at the tavern tonight', 'Then I’ll be there. Tell them to save the one near the fire.'],
  ['I found the book I borrowed from them', 'found the book they borrowed from you', 'After all this time! Tell them to keep it. I’d rather it was read.'],
  ['I’m thinking of them', 'wanted you to know they’re thinking of you', 'Oh. Oh, that’s… tell them the same. Exactly the same.'],
  ['the stools are quieter after the evening bell', 'says the stools are quieter after the evening bell', 'Good to know. Tell them I owe them a turn.'],
  ['the drawing I promised them is finished', 'says the drawing they promised you is finished', 'Finished? I’ll come and see it. Tell them I said so.'],
  ['I still have their good chair', 'says they still have your good chair', 'So that’s where it went. I’ve been sitting on the bad one since the spring. Tell them there’s no hurry. I’ve got used to it.'],
];
/** Between people who have something between them: [from, to, as asked, as told, the reply]. */
const BETWEEN = [
  ['hollis', 'ulric', 'I was right about the comma', 'was right about the comma', 'They were not. …Which comma?'],
  ['ulric', 'hollis', 'page two hundred and six has turned up', 'has found page two hundred and six', 'Where? No. Don’t say it. It was in the receipts, wasn’t it?'],
  ['perrin', 'odile', 'gasket felt is down a penny at mine', 'says felt’s down a penny', 'A penny! Tell them mine’s free. Tell them I’m giving it away. That’ll finish them.'],
  ['odile', 'perrin', 'their awning is crooked', 'says your awning’s crooked', 'It’s been crooked for nine years, friend. They’ve been looking at it for nine years. I’m touched.'],
  ['kesh', 'dmitri', 'it’s their move', 'says it’s your move', 'It’s been my move since Tuesday. I’m making them sweat.'],
  ['dmitri', 'kesh', 'the king’s gone missing and nobody saw anything', 'says the king’s missing and nobody saw', 'It’s in their left pocket. It’s always in their left pocket.'],
  ['fen', 'quill', 'to eat something', 'says to eat something', 'I had half a turn at nine and a quarter at eleven. You can tell them I wrote it down.'],
  ['quill', 'fen', 'I’ve counted the keys and there’s one extra', 'has counted the keys and there’s one too many', 'One extra? Nobody ever has one extra. …I’m going to hide it, and never tell anyone. Thank you.'],
  ['ione', 'brann', 'the bench wants levelling', 'says your bench wants levelling', 'It’s the floor that’s wrong. The bench is right. You tell Ione that.'],
  ['brann', 'ione', 'there’s a job on the hook with their name on it', 'has a job for you on the hook', 'He never says that. He just hangs it there and looks at me. All right. Tell him I’m looking back.'],
  ['tamsin', 'bastien', 'I’ve found a quicker way round the tavern', 'has found a quicker way round the tavern', 'Through the cellar? Everybody knows through the cellar. …Is it NOT through the cellar?'],
  ['bastien', 'quill', 'I need to borrow a pencil and I might not bring it back', 'wants a pencil and might not bring it back', '“Might not.” That means won’t. …Tell them yes. Tell them it’s number four and I’ll know.'],
  ['vesna', 'rosamund', 'the kettle’s on at the Watch House at five', 'says the kettle’s on at five', 'At five? That’s the end of my shift. That’s the exact end of my shift. …Did Vesna say it on purpose?'],
  ['rosamund', 'corra', 'it’ll be cold tonight, and the side door sticks but it isn’t locked', 'says it’ll be cold, and the side door’s not locked', 'I didn’t ask. …Sticks which way?'],
  ['penwick', 'casimir', 'I’m sorry I missed Thursday', 'is sorry about Thursday', 'Which Thursday? It’s been four years. …Tell them it was no trouble. Tell them I still set the place.'],
];
const GOODS = ['a tin of brass polish', 'a twist of spring wire', 'a pot of lampblack', 'a packet of graphite', 'a roll of gasket felt', 'a jar of tooth-wheel grease', 'a candle stub'];
const WHY = ['I’d go myself, but then I’d be there and not here.', 'They always sell me two.', 'I’m keeping my wind for the stairs.', 'We’re not speaking. Well. I’m not.'];
const LOSTWHY = ['I’ve been walking about looking as if I’m not looking.', 'It’s not worth anything. That’s what’s so annoying.', 'Don’t say “where did you last have it”. Everyone’s said that.', 'My eyes aren’t what they were. Nor is it, probably.'];
const YES = ['Would you? You’re very good. You’re a bit odd, but you’re very good.', 'Thank you. I’ll be here. I’m always here.', 'There. That’s a weight off. Onto you. Sorry.', 'Oh, good. I’d practised for if you said no.'];
const LOST = [
  ['spectacles', 'my spectacles'], ['locket', 'a little brass locket'], ['key', 'a door key on a red ribbon'], ['gear', 'a spare cog from my wrist'],
  ['pen', 'my writing pen'], ['button', 'a jacket button, silver'], ['letter', 'a folded letter'], ['ring', 'my winding ring'],
];
const RACE_TARGETS = [
  ['the notice board', (W) => W.noticeBoard.pos.clone()],
  ['the Heartwell gauge', () => new THREE.Vector3(0, 0, 4.1)],
  ['the north street', () => new THREE.Vector3(0, 0, -24)],
  ['the east street', () => new THREE.Vector3(24, 0, 0)],
  ['the west street', () => new THREE.Vector3(-24, 0, 0)],
  ['the market stalls', () => new THREE.Vector3(0, 0, 12.4)],
];
const QUARRELS = [
  {
    topic: 'who took more than their share at the stools',
    a: 'They sat on that stool for an hour! An hour, while the rest of us waited!',
    b: 'I had a long walk ahead of me. Is that a crime now?',
  },
  {
    topic: 'a borrowed ladder that came back short',
    a: 'It came back a rung short. A rung! I found out halfway up.',
    b: 'It was a rung short when I took it. I stepped over the place. I thought everybody knew.',
  },
  {
    topic: 'whether the Heartwell can be saved',
    a: 'There must be something we can do. Somebody must know something.',
    b: 'Stop it. There’s nothing. Hoping is just another way to wind down faster.',
  },
  {
    topic: 'a seat by the tavern fire',
    a: 'That has been my seat for twenty years.',
    b: 'Then you’ve had it long enough.',
  },
  {
    topic: 'a rumour about the Watch rationing',
    a: 'They’re keeping wind back for the Crown Hill houses. Everyone knows it.',
    b: 'Everyone knows nothing. You’ll start a panic with talk like that.',
  },
];

function glintTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.translate(32, 32);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30);
  gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.25, 'rgba(255,220,140,0.8)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = gr; g.fillRect(-32, -32, 64, 64);
  g.strokeStyle = 'rgba(255,255,240,0.9)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-26, 0); g.lineTo(26, 0); g.moveTo(0, -26); g.lineTo(0, 26); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export class Errands {
  constructor(game) {
    this.game = game;
    this.list = [];
    this.quarrel = null;
    this.stats = { done: 0, races: 0, quarrels: 0 };
    this.group = new THREE.Group(); game.scene.add(this.group);
    this.tex = { glint: glintTex() };
    this.sprites = new Map();
    this.race = null;
  }

  byId(id) { const f = (c) => c.dna.id === id; return this.game.citizens.find(f) || this.game.low?.people.find(f); }
  first(c) { return c.name.split(' ')[0]; }
  forGiver(c) { return this.list.find((e) => e.from === c.dna.id && e.day === this.game.day); }

  newDay(day) {
    const G = this.game;
    this.list = [];
    if (this.quarrel) this._endQuarrel(false);
    this.quarrel = null;
    const r = makeRng(day * 104729 + 3);
    const busy = new Set(G.courier.jobs.filter((j) => j.day === day).map((j) => j.from));
    const pool = G.citizens.filter((c) => !c.stopped && !busy.has(c.dna.id));
    const n = Math.min(pool.length, 3 + (day % 2));
    for (let k = 0; k < n; k++) {
      // someone whose trust the hand-winder needs has a favour to ask (see quest.js `wary`)
      const wary = k ? null : G.quest?.wary?.() || [], first = wary?.length ? pool.indexOf(wary[(day + 1) % wary.length]) : -1;
      const c = pool.splice(first >= 0 ? first : r.int(0, pool.length - 1), 1)[0];
      const types = c.arch === 'youth' && !c.low ? ['race', 'race', 'lost', 'message'] : c.arch === 'elder' ? ['company', 'company', 'lost', 'message'] : c.arch === 'outcast' ? ['company', 'lost'] : c.arch === 'merchant' ? ['message', 'lost'] : ['message', 'fetch', 'lost', 'fetch'];
      const type = r.pick(types);
      const e = { id: `e${day}-${k}`, type, from: c.dna.id, day, state: 'offered' };
      if (type === 'message') {
        const others = G.citizens.filter((o) => o !== c && !o.stopped);
        if (!others.length) continue;
        e.to = r.pick(others).dna.id; e.msg = r.int(0, MESSAGES.length - 1);
        const own = BETWEEN.map((b, i) => [b, i]).filter(([b]) => b[0] === KEY_OF[c.dna.id] && !others.every((o) => o.dna.id !== CAST[b[1]].id));
        if (own.length && r.next() < 0.75) { const [b, i] = own[0]; e.to = CAST[b[1]].id; e.own = i; }
      } else if (type === 'fetch') {
        e.good = r.pick(GOODS);
        const sellers = G.citizens.filter((o) => o.arch === 'merchant' && o !== c && !o.stopped);
        if (!sellers.length) continue;
        e.to = r.pick(sellers).dna.id;
      } else if (type === 'lost') {
        e.thing = r.int(0, LOST.length - 1);
        // somewhere they pass during the day: a walkable spot 5-14 m from where they spend the morning
        const home = c.home ? c.home.door.outside : c.pos;
        for (let t = 0; t < 40; t++) {
          const p = G.world.randomPoint(r, c);
          const d = p.distanceTo(home);
          if (d > 5 && d < 16 && G.world.inWalkable(p.x, p.z, 0.4) && p.length() > 4.2) { e.spot = [p.x, p.z]; break; }
        }
        if (!e.spot) { const p = G.world.randomPoint(r, c); e.spot = [p.x, p.z]; }
      } else if (type === 'race') {
        e.target = r.int(0, RACE_TARGETS.length - 1);
      }
      this.list.push(e);
    }
    // a quarrel on roughly a third of afternoons
    this.quarrelAt = day >= 3 && r.next() < 0.38 ? 13 + r.next() * 4 : null;
    this.quarrelTopic = r.int(0, QUARRELS.length - 1);
  }

  /* ---------------- dialogue ---------------- */

  options(c, ui) {
    const out = [];
    const G = this.game;
    const mine = this.forGiver(c);
    if (mine?.state === 'offered') out.push([this._offerLabel(mine), () => this._offer(mine, c, ui)]);
    // things the courier is in the middle of
    for (const e of this.list) {
      if (e.state !== 'active' && e.state !== 'ready') continue;
      const from = this.byId(e.from);
      if (e.type === 'message' && e.to === c.dna.id) out.push([e.own !== undefined ? `${this.first(from)} ${this._msg(e)[1]}` : `${this.first(from)} asked me to tell you something`, () => {
        const m = this._msg(e);
        ui.say(c, e.own !== undefined ? m[2] : `${this.first(from)} ${m[1]}? ${m[2]}`);
        this._complete(e, ui, [from, c], 1.5, `You passed on ${this.first(from)}’s message.`);
        ui.remember(c, { kind: 'msg', who: e.from }); ui.refresh();
      }]);
      if (e.type === 'message' && e.from === c.dna.id && this.byId(e.to).stopped) out.push([`${this.first(this.byId(e.to))} stopped before I could tell them`, () => {
        ui.say(c, 'Oh. …I should have walked over myself. It wasn’t far. Thank you for telling me, courier.');
        this._complete(e, ui, [c], 1, `You told ${this.first(c)}.`); ui.refresh();
      }]);
      if (e.type === 'fetch' && e.state === 'active' && e.to === c.dna.id) out.push([`${this.first(from)} sent me for ${e.good}`, () => {
        e.state = 'ready'; ui.say(c, (fresh(['For {x}? Here, then. Tell them it’s on account.', '{x} wants what? …No, we’ve got it. I’m just surprised.', 'Take it. If {x} asks, it was the last one. It’s always the last one.'], e.day, e.day) || 'For {x}? Here.').replaceAll('{x}', this.first(from))); ui.toast(`You have ${e.good}. Take it to ${this.first(from)}.`); ui.refresh();
      }]);
      if ((e.type === 'fetch' || e.type === 'lost') && e.state === 'ready' && e.from === c.dna.id) out.push([e.type === 'fetch' ? `Here’s ${e.good}` : `Is this ${LOST[e.thing][1]}?`, () => {
        ui.say(c, e.type === 'fetch' ? fresh(['You were quick. I’d not even finished regretting asking.', 'The very thing. What do I owe you? Don’t say nothing. …Nothing? All right.', 'Oh, good. Now I’ve got no excuse.'], e.day, e.day) || 'The very thing.' : fresh(['It is! Where was it? …I looked there. I looked there twice.', 'That’s it! I’d already started telling people it was stolen. I’ll have to go round again.', 'It is. You’ve no idea. Well. You’ve some idea, you’ve been on your knees.'], e.day, e.day) || 'It is! Thank you.');
        this._complete(e, ui, [c], e.type === 'lost' ? 2 : 1.5, e.type === 'lost' ? `You returned ${LOST[e.thing][1].replace(/^my /, 'their ')}.` : `Errand done for ${this.first(c)}.`);
        ui.remember(c, { kind: 'got', who: null, item: e.type === 'fetch' ? e.good : LOST[e.thing][1].replace(/^my /, 'their ') }); ui.refresh();
      }]);
    }
    // quarrels
    const q = this.quarrel;
    if (q && !q.done && (q.a === c || q.b === c)) out.push(['What’s the quarrel about?', () => this._mediate(c, ui)]);
    return out;
  }

  _offerLabel(e) {
    return { message: 'You look like you want something said', fetch: 'Need anything from the stalls?', lost: 'You look like you’ve lost something', company: 'Do you want company?', race: 'You’re fidgeting. What is it?' }[e.type];
  }

  _msg(e) { return e.own !== undefined ? BETWEEN[e.own].slice(2) : MESSAGES[e.msg]; }
  _offer(e, c, ui) {
    const G = this.game;
    let ask;
    if (e.type === 'message') { const what = this._msg(e)[0]; ask = `Would you tell ${this.byId(e.to).name} ${what.startsWith('to ') ? '' : 'that '}${what}?`; }
    if (e.type === 'fetch') ask = `Could you pick up ${e.good} from ${this.first(this.byId(e.to))} at the stalls? ${fresh(WHY, e.from.length + e.day, e.day) || ''}`.trim();
    if (e.type === 'lost') ask = `I’ve lost ${LOST[e.thing][1]}. Somewhere near ${placeName(new THREE.Vector3(e.spot[0], 0, e.spot[1]))}, I think. ${fresh(LOSTWHY, e.thing + e.day, e.day) || ''}`.trim();
    if (e.type === 'company') ask = fresh(['Would you sit with me a while? Not long. Half an hour. It’s quieter with someone beside you.', 'Have you got half an hour you’re not using? You needn’t talk. I’d rather you didn’t, actually.'], e.day, e.day) || 'Sit with me a while?';
    if (e.type === 'race') ask = `Race you to ${RACE_TARGETS[e.target][0]}! ${fresh(['Couriers are supposed to be fast, aren’t they?', 'Loser has to be the one who’s old.', 'I’ll give you a start. No, I won’t.'], e.day, e.day) || 'Ready?'}`;
    ui.say(c, ask);
    G.dialogChoice([
      [e.type === 'race' ? 'You’re on' : 'I’ll do it', () => {
        e.state = 'active';
        if (e.type === 'race') { ui.close(); this._startRace(e, c, ui); return; }
        if (e.type === 'company') ui.say(c, c.state === 'seated' ? 'Budge in, then. Or stand there and look tall. I’m not going anywhere.' : 'When I’m next sat down, then. You’ll find me. I’m never far from a bench.');
        else ui.say(c, fresh(YES, e.day, e.day) || 'Thank you.');
        ui.refresh();
      }],
      ['Not today', () => { e.state = 'declined'; ui.say(c, fresh(['No, of course. Another time.', 'You’ve got your round. I know.', 'It’ll keep. Most of it keeps.', 'Quite right. Ask me when you’re bored.'], e.day, e.day) || 'Another time.'); ui.refresh(); }],
    ]);
  }

  _complete(e, ui, people, trust, msg) {
    e.state = 'done';
    this.stats.done++;
    people.forEach((p, i) => this.game.bond(p, i ? 0.5 : trust, e.type));
    ui.toast(msg);
    this.game.sound.click();
  }

  /* ---------------- races ---------------- */

  /** A race the story asks for (campaign.js). */
  dare(c, target) { const e = { id: 'dare', type: 'race', from: c.dna.id, day: this.game.day, state: 'active', target }; this.list = this.list.filter((q) => q.id !== 'dare'); this.list.push(e); this._startRace(e, c, { toast: (t) => this.game.toast(t) }); }
  _startRace(e, c, ui) {
    const G = this.game;
    const target = RACE_TARGETS[e.target][1](G.world);
    G.world.resolve(target, 0.3);
    c.busy = true;
    this.race = { e, c, target, t: -2.2, said: 0 };
    ui.toast('Ready…');
    this._raceMarker(target);
  }
  _raceMarker(p) {
    if (!this.raceSprite) {
      this.raceSprite = iconSprite('race', 1.25); this.group.add(this.raceSprite);
    }
    this.raceSprite.visible = !!p;
    if (p) this.raceSprite.position.copy(p).setY(1.9);
  }
  _updateRace(dt) {
    const R = this.race, G = this.game;
    if (!R) return;
    if (R.c.state === 'rundown' || R.c.stopped) { this._dropRace(); G.toast(`${this.first(R.c)} can’t race any more today.`); return; }
    R.t += dt;
    if (R.t >= -1.1 && R.said === 0) { R.said = 1; G.toast('Steady…'); G.rumble?.(0, 0.3, 90); }
    if (R.t >= 0 && R.said === 1) {
      R.said = 2; G.toast('Go!'); G.rumble?.(0.3, 0.7, 220);
      // beatable on the first days by anyone who sets off on “go”; they have been practising since
      // measured against the courier's own best, whoever it is and however long their legs
      const k = 0.78 + Math.min(0.08, R.c.dna.condition.energy * 0.08) + Math.min(0.08, G.day * 0.0015), A = R.c.body.anim;
      R.c.runTo(R.target, (k * G.player.runSpeed * A.clipDur(CLIPS.run)) / A.strideLength('run'), () => this._finishRace(false));
    }
    if (R.t > 0 && G.player.pos.distanceTo(R.target) < 1.4) this._finishRace(true);
    if (R && R.t > 40) this._finishRace(false);
  }
  _dropRace() {
    const R = this.race; if (!R) return;
    this.race = null; this._raceMarker(null);
    R.e.state = 'done'; R.c.release();
  }
  /** Stop whatever is under way and give everyone back (sleep, a jump, a new game). */
  cancel() { this._dropRace(); if (this.quarrel && !this.quarrel.over) this._endQuarrel(); this.quarrel = null; }

  /** Someone in an errand has stopped for good: hand it to another, or let it go. */
  _checkStopped() {
    const G = this.game;
    for (const e of this.list) {
      if (!['offered', 'active', 'ready'].includes(e.state)) continue;
      const from = this.byId(e.from), to = e.to && this.byId(e.to);
      if (from.stopped && e.state !== 'ready' && !(e.type === 'message' && e.state === 'active' && !to.stopped)) {
        if (e.state === 'active') G.toast(`${this.first(from)} has stopped. There’s no one left to run that errand for.`);
        e.state = 'lapsed';
      } else if (to?.stopped && e.type === 'fetch' && e.state !== 'ready') {
        const other = G.citizens.find((c) => c.arch === 'merchant' && !c.stopped && c !== from);
        if (other) e.to = other.dna.id; else e.state = 'lapsed';
      } else if (to?.stopped && e.type === 'message' && e.state === 'offered') e.state = 'lapsed';
    }
  }

  _finishRace(won) {
    const R = this.race; if (!R) return;
    this.race = null; this._raceMarker(null);
    const c = R.c, G = this.game;
    c.release(); c.state = 'idle'; c.body.play('idle', { fade: 0.3 });
    c.body.overlay(won ? 'laugh' : 'wave', 0.3); setTimeout(() => c.body.overlay(null, 0.5), 2500);
    R.e.state = 'done'; this.stats.done++;
    if (won) this.stats.races++;
    G.bond(c, won ? 2 : 1.5, 'race');
    G.toast(won ? `You beat ${this.first(c)}! “No fair, you deliver for a living!”` : `${this.first(c)} wins! “Again tomorrow, courier. Practise.”`);
    G.sound.voice(c.dna.seed, 5, 0.07);
  }

  /* ---------------- quarrels ---------------- */

  _startQuarrel() {
    const G = this.game;
    const cand = G.citizens.filter((c) => c.awake && !G.world.roomAt(c.pos.x, c.pos.z) && !c.busy && !c.chatWith && ['social', 'idle', 'walk'].includes(c.state) && c.pos.length() > 4.5);
    if (cand.length < 2) return false;
    // two people close to each other, preferably in the same circle
    let best = null, bd = 1e9;
    for (let i = 0; i < cand.length; i++) for (let j = i + 1; j < cand.length; j++) { const d = cand[i].pos.distanceTo(cand[j].pos); if (d < bd) { bd = d; best = [cand[i], cand[j]]; } }
    if (!best || bd > 9) return false;
    const [a, b] = best;
    a.busy = b.busy = true;
    const spot = a.pos.clone();
    const dir = b.pos.clone().sub(spot).setY(0); if (dir.length() < 0.1) dir.set(1, 0, 0); dir.normalize();
    const bSpot = spot.clone().addScaledVector(dir, 1.15);
    G.world.resolve(bSpot, 0.3);
    a.standFacing(bSpot, 'argue');
    b._release(); b.path = G.world.path(b.pos.clone(), bSpot.clone()); b.state = 'walk'; b.body.play('walk', { fade: 0.3 });
    b.then = () => b.standFacing(a.pos, 'argue');
    this.quarrel = { a, b, spot, q: QUARRELS[this.quarrelTopic], until: G.hour + 1.6, done: false };
    if (G.player.pos.distanceTo(spot) < 22) G.toast(`Raised voices by ${placeName(spot)}.`);
    return true;
  }
  _mediate(c, ui) {
    const q = this.quarrel, G = this.game;
    const [a, b] = [q.a, q.b];
    ui.say(a, `It’s about ${q.q.topic}. ${q.q.a}`);
    const d = G.dialog;
    setTimeout(() => G.dialog === d && !q.done && ui.say(b, q.q.b), 2600);
    G.dialogChoice([
      [`${this.first(a)} has a point`, () => this._settle(ui, a, b, 'side')],
      [`${this.first(b)} has a point`, () => this._settle(ui, b, a, 'side')],
      ['You’re both frightened. That’s all this is.', () => this._settle(ui, a, b, 'calm')],
    ]);
  }
  _settle(ui, w, l, how) {
    const q = this.quarrel, G = this.game; if (!q || q.done) return;
    q.done = true; this.stats.quarrels++;
    if (how === 'side') {
      G.bond(w, 2, 'quarrel'); G.sour(l);
      ui.say(w, 'There. You see? Even the courier says so.');
      ui.toast(`${this.first(l)} stalks off. ${this.first(w)} won’t forget you stood with them.`);
    } else {
      G.bond(w, 1.5, 'quarrel'); G.bond(l, 1.5, 'quarrel');
      ui.say(w, '…Yes. Yes, I suppose we are. I’m sorry.');
      ui.toast(`${this.first(w)} and ${this.first(l)} let it go.`);
    }
    setTimeout(() => { if (this.quarrel === q) this._endQuarrel(true); }, 1800);
  }
  _endQuarrel() {
    const q = this.quarrel; if (!q) return;
    for (const c of [q.a, q.b]) c.release();
    q.a.busy = q.b.busy = false;
    q.done = true;
    this.quarrel = { ...q, over: true };
  }

  /* ---------------- world: lost things, company, markers ---------------- */

  /** Interactables in the world: lost things on the ground. */
  interactables(offer, score) {
    this.game.courier.interactables(offer, score);
    for (const e of this.list) {
      const from = this.byId(e.from);
      if (e.state === 'ready' && from.stopped) {
        const r = this.game.courier.restingPlace(from), item = e.type === 'fetch' ? e.good : LOST[e.thing][1].replace(/^my /, 'the ');
        offer(score(r.pos, 1.8) + 0.35, { label: `Leave ${item} ${r.where}`, act: () => { e.state = 'done'; this.stats.done++; this.game.sound.click(); this.game.toast(`You leave ${item} ${r.where}. It’s where it belongs.`); } });
      }
      if (e.type === 'company' && e.state === 'active' && from.state === 'seated') {
        const G = this.game, seat = G.world.stations.filter((s) => s.kind === 'seat' && s.group !== 'stool' && !s.occupant && s.pos.distanceTo(from.pos) < 3).sort((a, b) => a.pos.distanceTo(from.pos) - b.pos.distanceTo(from.pos))[0];
        offer(score(from.pos, 2.6) + 0.6, { label: `Keep ${this.first(from)} company`, act: () => { if (seat) G.player.sitOn(seat); else G.wait.start(G.hour + 0.55, { pace: 7, slow: 3 }); } }); // no room on the bench: stand by it
      }
      if (e.type !== 'lost' || e.state !== 'active') continue;
      const p = new THREE.Vector3(e.spot[0], 0, e.spot[1]);
      offer(score(p, 1.5) + 0.3, { label: `Pick up ${LOST[e.thing][1].replace(/^my /, 'the ')}`, act: () => { e.state = 'ready'; this.game.sound.click(); this.game.toast(`Found it. Take it back to ${this.first(this.byId(e.from))}.`); } });
    }
  }

  update(dt, ctx, camera) {
    const G = this.game, P = G.player;
    G.courier.step(dt, ctx);
    this._checkStopped();
    this._updateRace(dt);
    // quarrel
    if (this.quarrelAt && !this.quarrel && ctx.hour >= this.quarrelAt && ctx.hour < 19) { if (!this._startQuarrel()) this.quarrelAt += 0.5; }
    const q = this.quarrel;
    if (q && !q.done) {
      for (const c of [q.a, q.b]) if (c.state === 'hold' && !c.chatWith && c.body.anim.overlay?.name !== 'argue') c.body.overlay('argue', 0.4);
      if (ctx.hour > q.until) { this._endQuarrel(false); if (P.pos.distanceTo(q.spot) < 20) G.toast(`${this.first(q.a)} and ${this.first(q.b)} part without making peace.`); }
    }
    // company: sit near them while they rest
    for (const e of this.list) {
      if (e.type !== 'company' || e.state !== 'active') continue;
      const c = this.byId(e.from);
      if (c.state === 'seated' && (P.state === 'seated' || (P.state === 'free' && G.wait.on)) && P.pos.distanceTo(c.pos) < 3.2) {
        if (P.state === 'seated' && !e.sat) G.wait.start(ctx.hour + 0.55, { pace: 7, slow: 3 });
        e.sat = (e.sat || 0) + ctx.gameDt;
        if (!e.saidHi) { e.saidHi = true; G.sound.voice(c.dna.seed, 3, 0.05); G.toast(`${this.first(c)} smiles and says nothing for a while. It’s nice.`); }
        if (e.sat >= 0.5) {
          e.state = 'done'; this.stats.done++; G.bond(c, 2.5, 'company');
          G.remember(c, { kind: 'sat' });
          G.toast(`“Thank you. That was the best half-hour I’ve had in a month.” ${this.first(c)} trusts you more.`);
          G.sound.voice(c.dna.seed, 5, 0.06);
        }
      }
    }
    // markers: speech bubbles over people with an errand to offer, glints on lost things nearby
    const want = new Map();
    for (const e of this.list) {
      const c = this.byId(e.from);
      if (e.state === 'offered' && c.awake && !G.courier.markers.has(e.from)) want.set('o' + e.id, { kind: 'bubble', c });
      if (e.type === 'lost' && e.state === 'active') want.set('g' + e.id, { kind: 'glint', p: new THREE.Vector3(e.spot[0], G.world.floor(...e.spot) + 0.12, e.spot[1]) });
    }
    if (q && !q.over && !q.done) want.set('quarrel', { kind: 'quarrel', p: q.spot });
    if (this.race) G.arrows.put('race', 'race', this.raceSprite.position, 'Finish');
    for (const [id, s] of this.sprites) if (!want.has(id)) { this.group.remove(s); this.sprites.delete(id); }
    const t = performance.now() / 1000;
    for (const [id, w] of want) {
      let s = this.sprites.get(id);
      if (!s) {
        if (w.kind !== 'glint') s = iconSprite(w.kind);
        else { s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.glint, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.renderOrder = 10; }
        this.group.add(s); this.sprites.set(id, s);
      }
      if (w.kind === 'bubble') {
        s.position.copy(w.c.pos).setY(w.c.pos.y + w.c.body.H * (w.c.state === 'seated' ? 0.82 : 1.08) + 0.14 + Math.sin(t * 2 + id.length) * 0.03);
        s.visible = w.c.awake && !w.c.doing?.strand;
      } else if (w.kind === 'quarrel') {
        s.position.copy(w.p).setY(w.p.y + 2.05 + Math.sin(t * 7) * 0.02);
      } else {
        const d = P.pos.distanceTo(w.p);
        const tw = 0.5 + 0.5 * Math.sin(t * 5 + id.length * 3);
        s.scale.setScalar(0.18 + 0.12 * tw);
        s.position.copy(w.p);
        s.visible = d < 9;
        s.material.opacity = Math.min(1, (9 - d) / 3) * (0.5 + 0.5 * tw);
      }
    }
  }

  /** Lines for the satchel and the journal. */
  carried() {
    return this.list.filter((e) => e.state === 'ready').map((e) => `<li><b>${e.type === 'fetch' ? e.good : LOST[e.thing][1].replace(/^my /, 'the ')}</b> for ${this.byId(e.from).name}<small>an errand</small></li>`).join('');
  }
  journal() {
    return this.list.filter((e) => e.state === 'active' || e.state === 'ready').map((e) => {
      const f = this.byId(e.from), to = e.to && this.byId(e.to);
      switch (e.type) {
        case 'message': return to.stopped ? `Tell ${f.name} that ${this.first(to)} stopped before you could pass on the message.` : `Tell ${to.name} a message from ${this.first(f)}.`;
        case 'fetch': return f.stopped ? `Leave ${e.good} ${this.game.courier.restingPlace(f).where}.` : e.state === 'ready' ? `Bring ${e.good} to ${f.name}.` : `Collect ${e.good} from ${to.name} at the stalls, for ${this.first(f)}.`;
        case 'lost': return f.stopped ? `Leave ${LOST[e.thing][1].replace(/^my /, 'the ')} ${this.game.courier.restingPlace(f).where}.` : e.state === 'ready' ? `Return ${LOST[e.thing][1].replace(/^my /, 'the ')} to ${f.name}.` : `Look for ${this.first(f)}’s ${LOST[e.thing][0]} near ${placeName(new THREE.Vector3(e.spot[0], 0, e.spot[1]))}. It will glint.`;
        case 'company': return `Keep ${f.name} company while they’re sitting down (${Math.round(Math.min(1, (e.sat || 0) / 0.5) * 100)}%).`;
        default: return '';
      }
    }).filter(Boolean);
  }

  save() { return { list: this.list, stats: this.stats, day: this.game.day }; }
  load(s) {
    if (!s) return;
    this.stats = { done: 0, races: 0, quarrels: 0, ...(s.stats || {}) };
    this._loaded = s.day === this.game.day ? s.list : null;
  }
  /** After newDay on load: restore today's progress. */
  restore() { if (this._loaded) { this.list = this._loaded.map((e) => (e.state === 'active' && e.type === 'race' ? { ...e, state: 'offered' } : e)); this._loaded = null; } }
}

export function placeName(p) {
  if (p.x > 500) return 'one of the tables indoors'; // rooms/
  if (p.x < -46) return lowPlace(p);
  const r = Math.hypot(p.x, p.z);
  if (r < 5.5) return 'the Heartwell';
  if (r < 11) return 'the benches';
  if (r < 19) {
    const a = Math.atan2(p.z, p.x);
    const side = Math.abs(a) < Math.PI / 4 ? 'east' : Math.abs(a) > (3 * Math.PI) / 4 ? 'west' : a > 0 ? 'south' : 'north';
    return `the ${side} shopfronts`;
  }
  return 'the streets';
}
