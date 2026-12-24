// First contact, and every meeting after it. Not a cutscene: the stranger keeps their feet and can
// walk away at any moment; the Hollowfolk are staged (village.js `direct`) only as far as the moment
// needs, and the stranger answers with the body (gestures they actually perform). What happens is
// remembered — by each of them, separately — and changes how they behave from then on.
//
// Scripts are generators that yield what they wait for: wait(seconds), until(test, timeout) or
// ask(options) (which resumes with the index chosen, or -1 if the stranger walked off).
//
// The Hollowfolk speak their own resonant language. Their lines are shown as far as the stranger
// understands it (lore.understanding, saved): at first mostly resonance, clearer once Oru has sung
// to them, and clearer still with time spent among them.

import { CARRIED } from './carried.js';
import { sinceTopic, sinceKey } from './since.js';
import * as THREE from 'three';
import { Dialogue } from '../ui/dialogue.js';
import { Voices, MOOD_OF } from './voice.js';
import { HOLLOW } from './hollow.js';
import { REGION } from '../character/anatomy.js';
import { NAMES as LORE_NAMES, CUSTOMS, HISTORIES, QUIET, DEEDS } from './lore.js';
import { SHERDS } from '../gameplay/sherds.js';

const V = THREE.Vector3;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const wait = (s) => ({ wait: s });
const until = (test, timeout = 10) => ({ until: test, t: timeout });
const ask = (options) => ({ ask: options });
const ALWAYS = ['Silent', 'One', 'Hollow'];
const COLOR = { oru: '#ead9b0', brann: '#e6936c', hann: '#d8a866', darra: '#eaa08a', umu: '#e3ddcc' };
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export class Encounters {
  /** prev: an earlier Encounters whose dialogue panel and voices are reused. */
  constructor(game, prev = null) {
    this.g = game; this.v = game.village;
    this.dlg = prev ? prev.dlg : new Dialogue(game.input);
    this.voices = prev ? prev.voices : new Voices(game.sound);
    this.script = null; this.wait = null; this.answer = undefined; this.speaker = null;
    this.gestT = 0; this.cooldown = 0; this.songT = 3; this._deedT = 2;
    if (this.v.stories) this.v.stories.flag = (k) => !!(this.g.sandbox || this.g.player.progress.flags[k]);      // (the sandbox plays any of them)
    this.items = [];
    this._a = new V(); this._b = new V(); this._glance = null;
  }

  get lore() { return this.v.lore; }
  get active() { return !!this.script; }
  P(id) { return this.v.person(id); }

  // ------------------------------------------------------------------ the stranger's body
  /** The stranger performs a gesture for a while (moving cancels it). */
  perform(name, seconds = 3.5) {
    const c = this.g.controller;
    c.gesture = { name, w: c.gesture ? c.gesture.w : 0 };
    this.gestT = seconds;
    if (name === 'kneel') c.crouching = true;
    if (name === 'heart') { this.g.character.surge(REGION.TORSO, 1.8, 3.0); this.g.character.surge(REGION.HEAD, 0.8, 2.0); }
  }

  _gesture(dt) {
    const c = this.g.controller, gs = c.gesture; if (!gs) return;
    const moving = Math.hypot(this.g.input.moveX, this.g.input.moveY) > 0.3 || c.state !== 'ground';
    if (moving) this.gestT = 0;
    this.gestT -= dt;
    gs.w += ((this.gestT > 0 ? 1 : 0) - gs.w) * (1 - Math.exp(-(this.gestT > 0 ? 5 : 7) * dt));
    if (this.gestT <= 0 && gs.name === 'kneel' && c.crouching) c.crouching = false;
    if (this.gestT <= 0 && gs.w < 0.01) c.gesture = null;
  }

  // ------------------------------------------------------------------ names
  /** What the stranger calls someone: their name once heard, until then what they look like. */
  nameOf(p) { const N = LORE_NAMES[p.id]; return this.lore.names[p.id] ? N.said : cap(N.seen); }

  /** A name heard said aloud is a name learned. Their first note sounds, and the journal keeps it. */
  learnName(id, by = null) {
    const L = this.lore; if (L.names[id]) return false;
    L.names[id] = Date.now(); this.v.dirty = true;
    const N = LORE_NAMES[id], p = this.P(id);
    if (p && N.note.length) setTimeout(() => this.voices.firstNote(p, N.note), 450);
    this.g.emitUi('name', { id, said: N.said, means: N.means, colour: N.colour, by: by && LORE_NAMES[by] && L.names[by] ? LORE_NAMES[by].said : null });
    if (!L.customs.includes('deed-name') && Object.keys(L.names).length >= 2) this.learnCustom('deed-name');
    return true;
  }
  learnCustom(id) {
    const L = this.lore; if (L.customs.includes(id)) return;
    L.customs.push(id); this.v.dirty = true;
    const C = CUSTOMS.find((c) => c.id === id);
    if (C) this.g.emitUi('custom', { id, title: C.title });
  }

  // ------------------------------------------------------------------ speaking
  understanding(p) { const R = p.rel; return clamp(this.lore.understanding + R.familiarity * 0.25, 0, 1); }

  /** A line: voice, mouth, caption; waits until it has been heard and read. */
  *line(p, text, mood, tone, extra = 0, clear = false) {
    const dur = this.voices.speak(p, mood, clamp(text.length * 0.035, 0.9, 3.2));
    const u = clear ? 1 : this.understanding(p);
    this.speaker = p;
    // names said aloud are heard, whatever else is not
    this.hearNames(p, text);
    const keep = ALWAYS.concat(Object.keys(this.lore.names).map((id) => LORE_NAMES[id] && LORE_NAMES[id].said).filter(Boolean), QUIET.slice(0, this.lore.quiet || 0).flatMap((q) => q.said.split('-')));
    this.dlg.say(this.nameOf(p), COLOR[p.id], text, { tone, u, keep, speaking: dur });
    yield wait(Math.max(dur + 0.5, 1.4 + text.length * 0.035 * (0.4 + u)) + extra);
  }

  /** Names said aloud are heard. */
  hearNames(p, text) {
    for (const id in LORE_NAMES) if (id !== 'stranger' && this.P(id) && new RegExp('\\b' + LORE_NAMES[id].said + '\\b').test(text)) this.learnName(id, p.id === id ? null : p.id);
  }

  // ------------------------------------------------------------------ staging helpers
  /** A point `d` metres from the stranger toward (or past) a person. */
  near(p, d, side = 0) {
    const c = this.g.controller.pos, dx = p.pos.x - c.x, dz = p.pos.z - c.z, l = Math.hypot(dx, dz) || 1;
    const nx = dx / l, nz = dz / l;
    return new V(c.x + nx * d - nz * side, 0, c.z + nz * d + nx * side);
  }
  dist(p) { const c = this.g.controller.pos; return Math.hypot(p.pos.x - c.x, p.pos.z - c.z); }
  release() { for (const p of this.v.people) p.direct = null; }
  remember(p, what, trust = 0, warmth = 0) {
    p.remember(what);
    const R = p.rel; R.trust = clamp(R.trust + trust, -1, 1); R.warmth = clamp(R.warmth + warmth, -1, 1);
  }

  // ------------------------------------------------------------------ first contact
  *firstContact(second = false) {
    const B = this.P('brann'), O = this.P('oru');
    this.lore.stage = 'meeting'; this.v.dirty = true;
    // everyone stops: Oru, the curious elder, comes to look; Brann comes to stand at Oru's shoulder
    O.direct = { at: this.near(O, 2.6), emotion: 'curiosity', speed: 1.5 };
    B.direct = { at: this.near(B, 3.3, 0.9), emotion: 'suspicion', intensity: 0.9 };
    if (!second && this.dist(O) > 5) {
      // Oru is off somewhere: Brann, who saw it first, calls them over, and keeps it in sight meanwhile
      yield wait(0.8);
      yield* this.line(B, 'Oru! Here. Something walked in by the marker stones.', 'warn', 'a sharp, carrying hum');
      yield until(() => this.dist(O) < 3.6, 14);
      B.direct.at = this.near(O, 3.3, 0.9);
    } else yield wait(1.8);
    if (second === 'scared') {
      yield* this.line(B, 'It comes back. The arm is lowered, this time.', 'warn', 'a low, ringing hum');
      yield* this.line(O, 'Then let it show us, Brann. Slowly.', 'calm', 'a slow, low note');
    } else if (second === 'left') {
      yield* this.line(O, 'You came back. Brann said you would not.', 'calm', 'a slow, pleased note');
      yield* this.line(B, 'I said I did not know. Stand there. Show us what you are.', 'warn', 'a low, ringing hum');
    } else {
      const D = this.P('darra'), told = D && D.knows('ran-to-tell');
      yield* this.line(O, told ? 'So this is what Darra came running about. A walker, out of the Bright Door. Do you hear us at all?' : 'Hm. A walker, down from the bright layers, by the marker stones. Do you hear us at all?', 'question', 'a slow, rising note');
      const saw = B.knows('stranger-raised-light') || B.knows('stranger-struck');
      yield* this.line(B, saw ? 'Oru. Back. It carries light in its arm. I watched it raise it.' : 'Oru. Stand back. We do not know what made it.', 'warn', 'a low, ringing hum');
    }
    const opts = [
      { label: 'Kneel, and let your hands fall open', note: 'make yourself small', act: 'kneel' },
      { label: 'Hold out an open hand', note: 'to Oru', act: 'offer' },
      { label: 'Lay a hand over the light in your chest', note: 'let them see it', act: 'heart' },
    ];
    if (!second) opts.push({ label: 'Raise the light-arm', note: 'show them what it does', act: 'arm' });
    const pick = yield ask(opts);
    const act = pick < 0 ? 'left' : opts[pick].act;
    if (act === 'left') {
      this.dlg.clear();
      O.direct.emotion = 'sadness';
      for (const p of [B, O]) this.remember(p, 'stranger-left', -0.02);
      yield* this.line(O, 'It is going...', 'sad', 'a falling note');
      this.lore.stage = 'left'; return;
    }
    if (act === 'arm') {
      this.g.input.pressAction('arm');
      yield wait(0.5);
      for (const p of [B, O]) { p.direct = { at: this.near(p, 6.5), emotion: 'fear', speed: 1.7 }; }
      this.remember(B, 'stranger-raised-light', -0.35, -0.2); this.remember(O, 'stranger-raised-light', -0.2, -0.1);
      yield* this.line(O, 'Ah—!', 'fear', 'a low note, cracking');
      yield* this.line(B, 'I said it. Light in the arm. Into the Hollow, Oru. Now.', 'warn', 'a hard, grinding hum');
      this.lore.stage = 'scared'; this.lore.scaredAt = Date.now(); return;
    }
    // ---- a peaceful answer, in one of three ways
    if (act === 'kneel') {
      this.perform('kneel', 5);
      yield wait(1.2);
      B.direct.emotion = 'concentration';
      yield* this.line(B, '...It lowers itself. As you do, Oru, at the spire.', 'calm', 'a low hum, softening');
      O.direct.emotion = 'affection';
      yield* this.line(O, 'The stone-greeting. Who taught it that, I wonder.', 'wonder', 'a slow, warm note');
      this.remember(B, 'stranger-knelt', 0.3, 0.15); this.remember(O, 'stranger-knelt', 0.2, 0.15);
    } else if (act === 'offer') {
      this.perform('offer', 6.5);
      yield wait(0.8);
      O.direct = { at: this.near(O, 0.95), emotion: 'curiosity', speed: 0.75 };
      yield* this.line(B, 'Oru—', 'warn', 'a warning thrum');
      yield until(() => this.dist(O) < 1.15, 10);
      O.direct.gesture = 'reach'; O.direct.gestureOpts = { target: this.g.animator.handWorld[1] };
      yield wait(1.6);
      O.direct.emotion = 'affection';
      yield* this.line(O, 'Warm. It is warm, Brann. Like a kiln-stone after the firing.', 'wonder', 'a wondering, breathy note');
      O.direct.gesture = null;
      this.remember(O, 'touched-the-stranger', 0.35, 0.35); this.remember(B, 'stranger-offered-hand', 0.08);
    } else {
      this.perform('heart', 6);
      yield wait(1.0);
      O.direct = { at: this.near(O, 2.2), emotion: 'curiosity', speed: 0.8 };
      yield* this.line(O, 'Hm. It sings, and makes no sound.', 'wonder', 'a slow, low note');
      this.remember(O, 'stranger-showed-light', 0.3, 0.2); this.remember(B, 'stranger-showed-light', 0.12);
    }
    // ---- Oru listens, and sings to the stranger
    yield wait(0.6);
    O.direct = { at: this.near(O, 1.8, -0.6), emotion: 'concentration', speed: 1.2 };
    yield until(() => this.dist(O) < 2.3, 18);
    yield* this.line(O, 'I am Oru. Everything that sounds in the Hollow, the spire keeps. I listened for you, walker. You make no sound at all.', 'calm', 'a slow, deep voice');
    O.direct.gesture = 'sing'; O.direct.emotion = 'affection';
    const song = this.voices.sing(O, 5.5);
    this.dlg.say(this.nameOf(O), COLOR.oru, '', { tone: 'sings — and far off, the spire answers', seconds: song });
    yield wait(2.2);
    this.lore.understanding = Math.max(this.lore.understanding, 0.62); this.v.dirty = true;
    this.g.hud.toast('Their words begin to have edges', 'Oru\'s song settles somewhere in you.<br>You understand a little of what they say.', 6);
    yield wait(Math.max(1, song - 2.2));
    O.direct.gesture = null;
    yield* this.line(O, 'Every name in the Hollow begins with a note: the first sound a chamber gives. Yours begins with none.', 'calm', 'a slow, deep voice');
    this.learnCustom('first-note');
    yield* this.line(O, 'Then we will name you for it. Brann, hear it. The Silent One.', 'calm', 'a deep, settled note');
    this.lore.names.stranger = Date.now(); this.learnCustom('silent-name');
    this.g.hud.toast('The Silent One', 'The Hollowfolk have named you: the first name the spire has kept<br>that has no note in it.', 7);
    const pick2 = yield ask([
      { label: 'Bow your head', act: 'bow' },
      { label: 'Lay a hand over the light in your chest', act: 'heart' },
    ]);
    if (pick2 >= 0) { this.perform(pick2 === 0 ? 'bow' : 'heart', 3.5); O.direct.emotion = 'affection'; }
    yield wait(1.2);
    yield* this.line(O, 'Come to the listening stone when the day turns, Silent One. I remember things there, aloud.', 'calm', 'a slow, warm note');
    const warm = B.rel.trust > 0.2;
    B.direct = { at: null, emotion: warm ? 'neutral' : 'suspicion', intensity: 0.6 };
    yield* this.line(B, warm ? 'Mind my bench. And keep that arm quiet.' : 'I will be watching it.', warm ? 'calm' : 'warn', warm ? 'a gruff, low hum' : 'a flat, low hum');
    for (const p of [B, O]) {
      this.remember(p, 'named-silent-one', 0.05, 0.05);
      const R = p.rel; R.met = true; R.familiarity = clamp(R.familiarity + 0.3, 0, 1); R.bond = 'the Silent One';
    }
    this.meetAll();
    this.lore.stage = 'named'; this.lore.name = 'The Silent One'; this.v.dirty = true;
    this.v.save();
  }

  /** Once the Hollow has named him, word goes up to the Shelf: everyone has, in a way, met him. */
  meetAll() {
    for (const p of this.v.people) {
      const R = p.rel; if (R.met) continue;
      R.met = true; R.familiarity = clamp(R.familiarity + 0.12, 0, 1); R.bond = 'the Silent One';
    }
  }

  // ------------------------------------------------------------------ later meetings
  /** What one of them has to say, given the day, their memories and their regard. */
  topic(p) {
    const R = p.rel, act = p.task ? p.task.name : '', k = (w) => p.knows(w), F = this.g.player.progress.flags, St = this.g.stones;
    // what he has seen of the Drafts (which they cannot see); a 4th element is remembered once said, so it is said once
    const DS = this.g.drafts ? this.g.drafts.seen : new Set(), once = (w) => !k(w);
    const LV = this.g.lives ? this.g.lives.seen : new Set();        // the small lives he has watched (lives.js)
    // the end of a story of theirs he saw: they say something about it, once (stories.js)
    const ST = this.v.stories && this.v.stories.topic(p);
    if (ST) return ST;
    // where he has been since the stair head, each once (since.js); it can be more than one line, and want an answer
    const SI = sinceTopic(p, F, !!this.pending(p));
    if (SI) return [true, SI.say[0][0], SI.say[0][1], sinceKey(SI), SI];
    const L = {
      oru: [
        [LV.has('sherd-first') && once('told-sherd'), 'You have met the little rows. That is what we call them: they wear the pieces of the rows that broke. When we sing they come and sit. I think something in the glaze still remembers listening.', 'wonder', 'told-sherd'],
        [LV.has('sherd-line') && once('told-sherd-line'), 'The little rows by the Mouth go right to the edge and look out, past it. At what, I cannot hear. They come back slow.', 'question', 'told-sherd-line'],
        [k('heard-scratching') && once('told-scratching'), 'At the Mouth there was a scratching, past the line. Like a stylus dragged over a dry pot. Nothing out there is fired. Nothing out there should make a sound at all.', 'question', 'told-scratching'],
        [k('stranger-fought-nothing') && once('told-nothing'), 'You struck at the air by the Mouth, and I heard you hit something. Something that did not ring. ...I would like you not to tell me what it was.', 'question', 'told-nothing'],
        [k('mended-stranger') && once('told-mend'), 'When you come back thin at the edges, come to me. A long note holds a thing together. It held me, once, after the walkers.', 'calm', 'told-mend'],
        [DS.has('woke') && once('told-drafts'), 'You went past the Mouth. You came back looking over your shoulder. Hiv used to say the quiet out there is not empty, only unsounded. I never asked them what they meant.', 'wonder', 'told-drafts'],
        [!!F.koluStones && once('told-kolu'), 'You found Kolu\'s stones on the road down. Kolu set one every spring, going to trade songs at Ahn-Meru. A note out, and a note back. ...The last spring, only out.', 'sad', 'told-kolu'],
        [!!F.wayDown && !F.koluStones && once('told-waydown'), 'You went down the dry bed, to the top of the Makers\' stair. Kolu used to go that way. I have never gone further than the Low Gate.', 'wonder', 'told-waydown'],
        [!!F.lowGate && !F.wayDown && R.trust > 0.15, 'Past Liri\'s stones the old river goes out through the wall. Kolu\'s road. It is a long way down.', 'calm'],
        [act === 'listen', 'I come out to the Mouth to listen to the quiet past it. The jars set out there only ever heard the quiet. I like them to know it is heard back.', 'calm'],
        [!!F.stonesSet, 'All of Hiv\'s stones, whistling again. I sang it into the spire: a note for you, and one for Hiv.', 'happy'],
        [!F.stonesSet && St && St.count >= 1, 'Someone has been raising Hiv\'s stones. I heard one this morning I had not heard in years.', 'wonder'],
        [!!F.answeredWater, 'You answered the water. Liri\'s crossing song: I had not heard all of it since Liri went quiet.', 'happy'],
        [this.g.echoes && this.g.echoes.found.has('kiln') && (this.lore.histories || 0) >= 1, 'You stand by the shelter-stone as if you hear something there. The oldest of us say the kiln-hollow was there, where we woke in rows.', 'wonder'],
        [this.lore.revealed && (this.lore.histories || 0) >= HISTORIES.length, 'Jars, in rows, listening. I have sung it to you now. It sounds smaller, said aloud. It is not.', 'calm'],
        [!!this.lore.sherds.bed, 'You laid them in rows. At night I sing to them a little. Not to wake them. Only so they are not alone.', 'calm'],
        [!!this.lore.deedName, `They have started calling you ${this.lore.deedName} in the songs. Brann started it. Brann will say otherwise.`, 'happy'],
        [!!this.lore.revealed, 'If we were jars, then somewhere down the valley there may still be rows of us. Asleep. Waiting to hear each other.', 'wonder'],
        [act === 'gather', 'Sit. When the day turns, I remember things here, aloud. It takes a while.', 'calm'],
        [this.g.traces && this.g.traces.read.size >= 4, 'You read the cut stones with your eyes, the way we hear. Then the Makers are still saying something. Only not to us.', 'wonder'],
        [(this.lore.quiet || 0) >= 2, 'You have been listening at the spire. Good. The quiet do not mind being heard; they mind being forgotten.', 'calm'],
        [!F.stonesSet && R.trust > 0.15, 'Hiv\'s pierced stones are falling, one by one. Brann mends what the frost splits, but the fallen ones are too heavy for us now.', 'sad'],
        [!F.answeredWater && R.trust > 0.1, 'Liri set stones in the east pool that ring when you stand on them. Kneel on the bank and the water will sing you a little. Then you sing it back.', 'calm'],
        [act === 'sing', 'I am singing the day into the spire, so it is not lost. Stay; it does not mind a listener.', 'calm'],
        [act === 'explore', 'I walk out to Hiv\'s stones, some days. In a hard wind they still whistle the way home. Someone should keep them.', 'calm'],
        [act === 'tend', 'Every crystal here was a word once. Some of them I still remember.', 'calm'],
        [k('stranger-showed-light'), 'The light in your chest keeps time, did you know? Slower when you are still.', 'wonder'],
        [true, 'The Hollow remembers everything that sounds in it. You, it can only see.', 'calm'],
      ],
      brann: [
        [LV.has('sherd-shoo') && once('told-thieves'), 'They take chips from under my bench. For shells. Some of them Hiv\'s. ...I leave the small ones where they can reach. Do not tell Oru.', 'warn', 'told-thieves'],
        [k('stranger-fought-nothing') && once('told-nothing'), 'Oru says you were fighting the air at the Mouth. Oru also says the air lost. ...Walker. What is out there?', 'warn', 'told-nothing'],
        [k('mended-stranger') && once('told-mend'), 'Next time hold still. Slip does not set on a thing that fidgets. ...And do not get cracked.', 'calm', 'told-mend'],
        [DS.has('woke') && R.trust > 0.1 && once('told-drafts'), 'You go out past the Mouth and come back scratched. Scratched like a pot, not like a walker. I know the difference.', 'warn', 'told-drafts'],
        [!!F.wayDown && !F.meruReached && !F.brannKiln && once('told-waydown'), 'You stood at the top of the stair. You could see it from there? ...Ahn-Meru. I came up those steps. I do not go back down them.', 'sad', 'told-waydown'],
        [!!F.sawOpenedRow && R.trust > 0.1 && once('told-row18'), 'You found the row down the valley. The glass. ...That is the way the walkers came. Do not stand on it long.', 'warn', 'told-row18'],
        [!!F.hivSeat, 'You climbed the Chimneys. Hiv used to sit up there to hear which way the wind was going. ...Do not fall off.', 'warn'],
        [!!F.stonesSet && R.trust > 0.1, 'You raised the stones. I would have, this spring. ...They are level, too.', 'calm'],
        [!!F.answeredWater, 'Oru will not stop humming Liri\'s song now. That is on you.', 'happy'],
        [act === 'work' || act === 'haul', R.trust > 0.3 ? 'Hand me— no. Watch, then. A chamber must be cut to the note it wants.' : 'I am working. Stand where I can see you.', R.trust > 0.3 ? 'calm' : 'warn'],
        [act === 'watch', 'From up here you can see the whole way the walkers came, last time. I like to see it empty.', 'warn'],
        [k('stranger-raised-light') && R.trust < 0.3, 'I have not forgotten the arm.', 'warn'],
        [k('stranger-knelt'), 'You knelt, that first day. Not many walkers know to.', 'calm'],
        [this.g.traces && this.g.traces.read.has('kiln') && R.trust > 0.2, 'You stood a long time at the cut stone by the old kiln, and then you looked at me. I have ground cracked ones back to clay and fired them again. Is that what it says? That someone did it before me?', 'calm'],
        [this.g.traces && this.g.traces.read.size >= 1 && R.trust > 0.1, 'You stop at the cut stones and look at them so long. To us they are only lines. Lines do not sound.', 'question'],
        [!!this.lore.sherds.bed && R.trust > 0.3, 'You put them where I can see them from the bench. ...Good.', 'calm'],
        [(this.lore.quiet || 0) >= 8, 'You heard it. Ahn-Meru. ...Do not tell me how it sounds.', 'sad'],
        [!!this.lore.revealed && R.trust > 0.25, 'The walkers who came down the valley broke chambers open, to hear what was inside. Now you know what was inside.', 'warn'],
        [act === 'work' && R.trust > 0.15 && Math.random() < 0.4, 'That one by the bench is Hiv\'s, from the path. The frost split it. When Hann\'s clay is right I will join it, and it will whistle again. Not before.', 'calm'],
        [true, R.trust > 0.3 ? 'Oru likes you. That will have to be enough, for now.' : 'Hm.', R.trust > 0.3 ? 'calm' : 'warn'],
      ],
      hann: [
        [LV.has('sherd-swap') && once('told-swap'), 'The cracked ones I put out by the kiln, for the little rows. A pot that cannot hold water can still hold someone.', 'happy', 'told-swap'],
        [k('mended-stranger') && once('told-mend'), 'You came up cracked like a pot left in the frost. A little slip and a little patience. You have more of the first than the second.', 'happy', 'told-mend'],
        [DS.has('woke') && once('told-drafts'), 'Oru says the ground past the Mouth was never fired. Clay that was never fired is only mud, wanting to be something. Mind it does not want to be you.', 'warn', 'told-drafts'],
        [act === 'dig', 'Every chamber in this valley starts as a lump of this. Brann takes it and makes it sing. I only find it.', 'calm'],
        [act === 'fire', 'Hear the kiln tick? That is the pots inside, telling it where they are.', 'calm'],
        [act === 'claycarry', 'Out of the pit, onto the rack, into the kiln. A whole life, for a pot. For us too, Oru says.', 'happy'],
        [act === 'hearth', 'Sit. The hearth stones are warm. Darra fell asleep on that one once, and woke up with a stripe.', 'happy'],
        [!!F.answeredWater, 'You answered Liri\'s water. Umu has been tuning a chime to it all morning.', 'happy'],
        [!!F.stonesSet, 'The wind comes up the valley whistling again. Umu\'s chimes answer it, every gust.', 'happy'],
        [!!(this.P('umu') && this.P('umu').knows('hid-from-stranger')), 'Umu went indoors when your arm lit. Umu goes indoors from thunder, too. Give it time.', 'calm'],
        [true, 'Darra watches the Bright Door all day. You are the first thing that ever came out of it. Darra has not stopped talking since.', 'happy'],
        [true, 'The clay up here is the best in the valley: under the first layer, where the old kiln-ash went down. Umu says it rings truer.', 'calm'],
      ],
      darra: [
        [k('chased-sherdlings') && once('told-count'), 'I counted the little rows. Twenty! Then one came out of a different shell and I had to start again.', 'happy', 'told-count'],
        [k('chased-moths') && once('told-moths'), 'I nearly caught one! Moths are faster than they look. They are faster than me. Nothing is faster than me except moths.', 'happy', 'told-moths'],
        [DS.has('mirror') && once('told-drafts'), 'Do you go past the Mouth to play? Hann says nothing lives there. But you jump and crouch like you are playing with someone.', 'question', 'told-drafts'],
        [k('ran-to-tell'), 'I ran all the way to Oru! All the way down the long steps! I was first!', 'happy'],
        [act === 'doorwatch', 'I watch the Bright Door. Nothing ever comes out. And then you did!', 'happy'],
        [act === 'play', 'Do the jump again! The big one! I can almost do it.', 'happy'],
        [act === 'claycarry', 'Hann says I carry like a cloud. Clouds are slow. I am not slow.', 'happy'],
        [!!F.hivSeat, 'You went up the Chimneys? All the way up? Hann will not let me.', 'wonder'],
        [!!F.lowGate, 'Did you go out the Low Gate? Hann says the road goes down and down and DOWN. I would go down it. Fast.', 'happy'],
        [act === 'gaze', 'From here you can see the whole Hollow. Oru looks so small. Do not tell Oru.', 'happy'],
        [true, 'What are you? Are you a jar? Hann says you are not a jar. You look a bit like a jar.', 'question'],
      ],
      umu: [
        [LV.has('sherd-listen') && once('told-chimes'), '...they come to the chimes. The low one. I ring it slowly, so they have time to get there.', 'calm', 'told-chimes'],
        [k('moth-landed') && once('told-moths'), '...a moth sat on me today. I kept so still. It stayed nearly the whole song.', 'calm', 'told-moths'],
        [DS.has('woke') && once('told-drafts'), '...past the Mouth it sounds like someone drawing on a pot with a dry finger. Over and over. I do not go there.', 'sad', 'told-drafts'],
        [k('hid-from-stranger'), '...I went inside, when your arm lit. I am sorry. Light I cannot hear frightens me.', 'sad'],
        [act === 'chime', '...each tube was a chamber that cracked. Brann gives them to me. In the wind they get a second voice.', 'calm'],
        [act === 'drum', '...I keep the time for Hann\'s digging. The clay listens. It comes up easier.', 'calm'],
        [!!F.answeredWater, '...I am tuning a tube to Liri\'s lowest stone. It will be the long one, on the left.', 'calm'],
        [true, '...if you touch the chimes, touch them gently. They remember who rang them.', 'calm'],
        [true, '...Darra is loud. Darra is kind, too. It is hard to be both.', 'calm'],
      ],
    }[p.id];
    const ok = L.filter((x) => x[0]);
    return ok[Math.floor(Math.random() * Math.min(2, ok.length))];
  }

  /** The next story of their name not yet told (null when all are told). */
  untold(p) { const S = LORE_NAMES[p.id].stories; return S[this.lore.told[p.id] || 0] || null; }

  /** Asked about their name: if they trust the stranger enough, they strike their chamber and tell it. */
  *nameStory(p) {
    const st = this.untold(p); if (!st) return;
    this.perform('heart', 2.5);
    this.remember(p, 'stranger-asked-name', 0.02, 0.02);
    yield wait(1.0);
    if (p.rel.trust < st.trust) {
      const no = { oru: ['Not yet. A name is heard when it is ready to be.', 'calm'], brann: ['Hm. Another day.', 'warn'], hann: ['Ha. Not today, walker. Ask me with clay on your hands.', 'happy'],
        darra: ['Guess! No— do not guess. Later!', 'happy'], umu: ['...not yet.', 'calm'] }[p.id];
      yield* this.line(p, no[0], no[1], 'a short, closed hum');
      return;
    }
    const N = LORE_NAMES[p.id];
    p.direct = { ...(p.direct || {}), gesture: 'sing', emotion: 'affection' };
    this.voices.firstNote(p, N.note);
    yield wait(N.note.length > 3 ? 1.2 : 1.4);
    p.direct.gesture = null;
    yield* this.line(p, st.text, p.id === 'brann' ? 'calm' : 'wonder', 'a voice that rings after the note', 0.8);
    const i = this.lore.told[p.id] = (this.lore.told[p.id] || 0) + 1;
    this.v.dirty = true;
    const C = { oru: [0, 'first-note', 1, 'deed-name', 2, 'spire-name'], brann: [0, 'said-name', 1, 'note-cords'] }[p.id] || [];
    for (let k = 0; k < C.length; k += 2) if (C[k] === i - 1) this.learnCustom(C[k + 1]);
    this.g.emitUi('story', { id: p.id, said: N.said, n: i });
    this.lore.understanding = clamp(this.lore.understanding + 0.02, 0, 1);
    p.rel.familiarity = clamp(p.rel.familiarity + 0.05, 0, 1);
    yield wait(0.8);
  }

  /** The next of Oru's histories not yet sung to the stranger. */
  nextHistory() {
    const H = HISTORIES[this.lore.histories || 0];
    return H && (!H.needs || this.lore[H.needs]) ? H : null;
  }

  /** Oru remembers: the stranger sits, Oru sings a little, then tells one history of the Hollow. */
  *remembrance(O) {
    const H = this.nextHistory(); if (!H) return;
    this.perform('kneel', 9);
    yield wait(0.8);
    if (O.rel.trust < H.trust) { yield* this.line(O, 'Not this one, not yet. Come back when the Hollow knows you better.', 'calm', 'a slow, closing note'); return; }
    O.direct = { ...(O.direct || {}), gesture: 'sing', emotion: 'affection' };
    const song = this.voices.sing(O, 3.2);
    this.dlg.say(this.nameOf(O), COLOR.oru, '', { tone: 'sings, low, and the spire takes it up', seconds: song });
    yield wait(Math.min(3.4, song));
    O.direct.gesture = null; O.direct.emotion = 'concentration';
    yield* this.line(O, H.text, 'calm', 'remembering', 1.6);
    this.lore.histories = (this.lore.histories || 0) + 1; this.v.dirty = true;
    this.g.emitUi('history', { title: H.title });
    this.remember(O, H.needs === 'revealed' ? 'heard-the-rows' : 'sang-history', 0.03, 0.04);
    if (H.react) {
      const who = this.P(H.react[0]);
      if (who && who.ready && this.dist(who) < 14) yield* this.line(who, H.react[1], H.react[0] === 'brann' ? 'warn' : 'question', H.react[0] === 'brann' ? 'a low, hard hum' : 'a soft chirp');
    }
    this.lore.understanding = clamp(this.lore.understanding + 0.025, 0, 1);
    yield wait(0.8);
  }

  // ------------------------------------------------------------------ the sherds
  /** Sherds carried that this person has not yet been shown (Oru: again, once there are three). */
  canShowSherds(p) {
    const S = this.g.sherds, n = S ? S.count : 0, k = this.lore.sherds[p.id] || 0;
    if (!n || (p.id !== 'oru' && p.id !== 'brann')) return false;
    return p.id === 'oru' ? (k === 0 || (k === 1 && n >= 3 && (this.lore.histories || 0) >= 1)) : k === 0;
  }

  /** He holds out the sherds. Brann knows what they are; Oru strikes one, and hears. */
  *showSherds(p) {
    const L = this.lore, S = this.g.sherds, n = S.count, at = new V(p.pos.x, p.pos.y + 0.5, p.pos.z);
    this.perform('offer', 5);
    yield wait(0.9);
    if (p.id === 'brann') {
      p.direct = { ...(p.direct || {}), at: null, emotion: 'sadness', gesture: null };
      if (p.rel.trust < 0.2) {
        yield* this.line(p, 'Put that down. Gently. That is not a stone, walker.', 'warn', 'a low, hard hum');
        this.remember(p, 'shown-sherd', -0.01, 0);
      } else {
        yield* this.line(p, 'I carried a piece like that up from my hollow. I have never shown it to anyone.', 'sad', 'a low, slow hum');
        if (S.found.has('keeper')) {
          yield* this.line(p, '“Let them be.” They wrote that? Then the walkers who came down to my hollow knew what we were. And they came anyway.', 'sad', 'a hum that breaks off');
        }
        this.remember(p, 'shown-sherd', 0.06, 0.04);
      }
    } else if (p.id === 'oru') {
      const k = L.sherds.oru || 0;
      p.direct = { ...(p.direct || {}), at: this.near(p, 1.0), emotion: 'concentration', gesture: 'reach' };
      if (k === 0 && n < 3) {
        yield* this.line(p, 'Hm. It has the ring of kiln-kin, very faint, as if from far off. If the valley has more of these, bring them to me.', 'calm', 'a slow, deep voice');
        L.sherds.oru = 1; this.remember(p, 'shown-sherd', 0.03, 0.02);
      } else {
        yield* this.line(p, 'Give it here.', 'calm', 'a slow, deep voice');
        p.direct.gesture = 'chest';
        yield wait(0.7);
        this.g.sound.sherd(at, true);
        yield wait(1.6);
        p.direct.gesture = null; p.direct.emotion = 'curiosity';
        yield* this.line(p, 'Hear that? Nothing answers it. That is how a chamber sounds before anyone is in it.', 'wonder', 'a voice gone very quiet');
        yield* this.line(p, 'These are kiln-kin, walker. All of them. Sit with me, when you can. There is a verse of the oldest song I have never sung to anyone.', 'calm', 'a slow, deep voice', 0.6);
        L.sherds.oru = 2; L.revealed = true;
        if (!L.words.includes('the unwoken')) L.words.push('the unwoken');
        this.remember(p, 'shown-sherd', 0.05, 0.04);
        this.g.emitUi('revealed', {});
      }
    }
    L.sherds[p.id] = Math.max(L.sherds[p.id] || 0, 1); this.v.dirty = true;
    this.lore.understanding = clamp(this.lore.understanding + 0.01, 0, 1);
    yield wait(0.8);
  }

  /** Laying the carried sherds in the unwoken bed: in rows, facing up-valley, the way they were set. */
  *layBed() {
    const S = this.g.sherds, L = this.lore, first = !L.sherds.bed;
    this.perform('kneel', 7);
    yield wait(1.3);
    S.layDown(); this.g.sound.sherd(S.bedCentre);
    L.sherds.bed = S.laid.size; this.v.dirty = true;
    this.g.emitUi('bed', { n: S.laid.size, of: SHERDS.length });
    yield wait(1.2);
    const O = this.P('oru'), B = this.P('brann');
    if (first && O && O.ready && this.dist(O) < 22) {
      O.direct = { at: this.near(O, 1.8, 0.6), emotion: 'curiosity', speed: 1.2 };
      yield until(() => this.dist(O) < 3.4, 9);
      yield* this.line(O, 'In rows. Facing up-valley, the way they were set. ...I wonder if they can hear each other, like that.', 'wonder', 'a slow, wondering note');
      O.direct.emotion = 'affection';
      this.remember(O, 'laid-the-sherds', 0.05, 0.06);
      if (B && B.ready && this.dist(B) < 14) { yield* this.line(B, 'Level rows. Good.', 'calm', 'a short, low hum'); this.remember(B, 'laid-the-sherds', 0.04, 0.03); }
    } else if (S.laid.size >= SHERDS.length) {
      this.dlg.say('The unwoken bed', '#8fd0c8', 'Six, in two rows of three. The wind comes down the valley and across them, and for a moment you think one of them answers.', { tone: 'a thin ring, very faint', u: 1, keep: [] });
      yield wait(5);
    }
    yield wait(0.6);
  }

  /** Oru sings the notes the stranger has earned onto the end of their spire name, and perhaps a deed name. */
  *spireName(O) {
    const L = this.lore, pending = L.deeds.slice(L.sung).map((id) => DEEDS.find((d) => d.id === id)).filter(Boolean);
    if (!pending.length) return;
    this.perform('kneel', 6 + pending.length * 6);
    yield wait(0.6);
    yield* this.line(O, pending.length > 1 ? 'The spire has been listening to you. There are notes waiting in your name.' : 'The spire has one more note for your name. Listen.', 'calm', 'a slow, deep voice', 0, true);
    for (const D of pending) {
      O.direct = { ...(O.direct || {}), gesture: 'sing', emotion: 'affection' };
      const dur = this.voices.sing(O, 2.2);
      this.dlg.say(this.nameOf(O), COLOR.oru, '', { tone: 'sings one note into the spire', seconds: dur });
      yield wait(Math.min(2.4, dur));
      O.direct.gesture = null;
      yield* this.line(O, cap(D.for) + '.', 'calm', 'a note, held, then let go', 0.4, true);
      L.sung++; this.v.dirty = true;
      this.g.emitUi('spire-note', { n: L.sung + 1, for: D.for });
    }
    const named = L.deeds.slice(0, L.sung).reverse().map((id) => DEEDS.find((d) => d.id === id)).find((d) => d && d.deed);
    if (L.sung >= 3 && named && L.deedName !== named.deed) {
      const first = !L.deedName;
      yield* this.line(O, first ? `A walker with this many notes should be called for something. To strangers, and in the songs: ${named.deed}.` : `The songs will call you something new now: ${named.deed}.`, 'calm', 'a deep, settled note', 0.6, true);
      L.deedName = named.deed; this.v.dirty = true;
      this.g.emitUi('deed-name', { deed: named.deed });
    }
    this.remember(O, 'sang-your-name', 0.03, 0.05);
    yield wait(0.8);
  }

  /** What the Hollow remembers the stranger for: checked now and then; Oru sings them in when asked. */
  deedCheck() {
    const L = this.lore, g = this.g; if (L.stage !== 'named') return;
    const c = {
      lore: L, events: g.menu.journal.events(), echoes: g.echoes ? g.echoes.found.size : 0,
      sherds: g.sherds ? g.sherds.count : 0, laid: g.sherds ? g.sherds.laid.size : 0, read: g.traces ? g.traces.read.size : 0, flags: g.player.progress.flags,
      trust: (id) => { const p = this.P(id); return p ? p.rel.trust : 0; },
    };
    for (const D of DEEDS) {
      if (L.deeds.includes(D.id) || !D.test(c)) continue;
      L.deeds.push(D.id); this.v.dirty = true;
      if (L.deeds.length - L.sung === 1) g.emitUi('deed', {});
    }
  }

  // ------------------------------------------------------------------ the spire
  /** The next of the quiet the spire will give the stranger (null: none, for now). */
  nextQuiet() {
    const Q = QUIET[this.lore.quiet || 0];
    return Q && (!Q.needs || HISTORIES.slice(0, this.lore.histories || 0).some((h) => h.id === Q.needs)) ? Q : null;
  }

  /** Kneeling at the spire's foot: the wind finds one chamber, and the stranger hears whose it was. */
  *listenSpire() {
    const Q = this.nextQuiet(), at = new V(HOLLOW.spire.x, 2.2, HOLLOW.spire.z);
    this.perform('kneel', 8);
    yield wait(1.6);
    if (!Q) {
      this.dlg.say('The spire', '#cfc6b0', 'The spire hums, every chamber at once. You have heard every name it will give a walker.', { tone: 'the wind, through all of it', u: 1, keep: [] });
      yield wait(4); return;
    }
    const pp = this.P('oru');
    if (pp) this.voices.firstNote(pp, Q.note, at);
    yield wait(1.4);
    this.dlg.say(Q.said, '#cfc6b0', Q.text, { tone: `“${Q.means}”`, u: 1, keep: [] });
    this.lore.quiet = (this.lore.quiet || 0) + 1; this.v.dirty = true;
    this.g.emitUi('quiet', { said: Q.said, deed: Q.deed });
    yield wait(Math.max(5, Q.text.length * 0.05));
  }

  /** Something of his own he has for this one, which goes before anything they ask of him: the end of the journey for Oru, what
   *  the Low Country left in him, the line of light. */
  pending(p) {
    const F = this.g.player.progress.flags, J = this.g.journey, K = this.g.keeps && this.g.keeps.carried(p.id);
    if (p.id === 'oru' && J && J.readyToTell) return { act: 'tell' };
    if (K) return { act: 'carried', K };
    return p.id === 'oru' && F.wrote && !F.showedLine ? { act: 'line' } : null;
  }

  /** All he could do now, talking with this one, the ones that matter most first. */
  chatOptions(p) {
    const oru = p.id === 'oru', P = this.pending(p), F = this.g.player.progress.flags, K = this.g.keeps && this.g.keeps.carried(p.id), out = [];
    const spire = oru && this.lore.deeds.length > this.lore.sung, history = oru && this.nextHistory();
    if (P && P.act === 'tell') out.push({ label: 'Tell Oru what is past the last line', note: 'the end of this journey', act: 'tell' });
    if (K) out.push({ ...CARRIED[K.id].ask, act: 'carried' });
    if (oru && F.wrote && !F.showedLine) out.push({ label: 'Draw a short line of light in the air between you', note: 'show Oru what you can do past the Mouth', act: 'line' });
    if (spire) out.push({ label: 'Ask Oru what the spire keeps of you', note: 'notes waiting in your name', act: 'spire' });
    if (history) out.push({ label: 'Sit, and wait for Oru to remember', note: 'a history of the Hollow', act: 'history' });
    if (this.canShowSherds(p)) out.push({ label: 'Hold out the sherds you carry', note: 'pieces of a fired jar, from the valley', act: 'sherds' });
    if (this.untold(p)) out.push({ label: 'Touch your chest, then turn your palm to them', note: 'ask about their name', act: 'name' });
    out.push({ label: 'Hold out an open hand', act: 'offer' });
    if (!spire) out.push({ label: 'Bow your head', act: 'bow' });
    if (!history) out.push({ label: 'Just listen', act: 'still' });
    return out;
  }

  /** Ask, four at most at a time (there are four buttons): when there are more, the last turns to the rest of them, and round again. */
  *askPaged(all) {
    if (all.length <= 4) return all[yield ask(all)] || null;
    for (let at = 0; ; at = at + 3 >= all.length ? 0 : at + 3) {
      const page = [...all.slice(at, at + 3), { label: 'Something else', act: 'more' }], o = page[yield ask(page)];
      if (!o || o.act !== 'more') return o || null;
    }
  }

  *chat(p) {
    const [, text, mood, said, since] = this.topic(p);
    if (said) p.remember(said);
    const keepTask = p.direct;
    p.direct = { at: null, emotion: mood === 'warn' ? 'suspicion' : mood === 'happy' ? 'happiness' : 'neutral', sit: p.task && p.task.act.sit };
    yield* this.line(p, text, mood, since ? since.say[0][2] : mood === 'warn' ? 'a low hum' : mood === 'question' ? 'a rising chirp' : mood === 'happy' ? 'a bright warble' : 'a soft resonance');
    if (since) {
      for (const l of since.say.slice(1)) yield* this.line(p, ...l);
      if (since.asks) { yield* this.showSince(p, since); p.direct = keepTask; return; }
    }
    const o = yield* this.askPaged(this.chatOptions(p)), act = o ? o.act : '';
    if (act === 'tell') { yield* this.tellOru(p); p.direct = null; return; }
    if (act === 'carried') { yield* this.carried(p, this.g.keeps.carried(p.id)); p.direct = keepTask; return; }
    if (act === 'line') { yield* this.showLine(p); p.direct = keepTask; return; }
    if (act === 'spire') { yield* this.spireName(p); p.direct = keepTask; return; }
    if (act === 'sherds') { yield* this.showSherds(p); p.direct = keepTask; return; }
    if (act === 'name') { yield* this.nameStory(p); p.direct = keepTask; return; }
    if (act === 'history') { yield* this.remembrance(p); p.direct = keepTask; return; }
    if (act === 'offer') { this.perform('offer', 3); this.remember(p, 'stranger-offered-hand', p.id === 'brann' ? 0.03 : 0.06, 0.05); }
    else if (act === 'bow') { this.perform('bow', 3); this.remember(p, 'stranger-bowed', 0.05, 0.03); }
    else if (act === 'still') { this.perform('open', 3); p.rel.familiarity = clamp(p.rel.familiarity + 0.04, 0, 1); }
    this.lore.understanding = clamp(this.lore.understanding + 0.02, 0, 1);
    yield wait(1.2);
    p.direct = keepTask;
  }

  /** They have asked about somewhere he has been (since.js): he shows them, or does not, and they make of it what they can. */
  *showSince(p, S) {
    const pick = yield ask(S.asks.map((a) => a[0])), A = S.asks[pick];
    this.perform(A ? A[1] : 'open', 3);
    yield* this.line(p, ...(A ? A[2] : S.silent));
    for (const l of S.last || []) yield* this.line(p, ...l);
    p.rel.familiarity = clamp(p.rel.familiarity + 0.04, 0, 1); this.lore.understanding = clamp(this.lore.understanding + 0.02, 0, 1); this.v.dirty = true;
    yield wait(1);
  }

  /** He lets one of them hear what one of the Low Country's places left in him (gameplay/keeps.js). */
  *carried(p, K) {
    const S = CARRIED[K.id], g = this.g;
    this.perform(S.pose, 3.5); if (g.character) { g.character.surge(K.region, 1.8, 1); g.character.flash = Math.max(g.character.flash, 0.3); }
    if (K.id === 'note' && g.sound.sherd) g.sound.sherd(new V(p.pos.x, p.pos.y + 0.5, p.pos.z), true);
    if (K.id === 'line' && g.writing) g.writing.flourish();
    p.direct = { ...(p.direct || {}), at: null, emotion: 'concentration', gesture: null };
    yield wait(1.4);
    for (const [text, mood, tone] of S.first) yield* this.line(p, text, mood, tone);
    const pick = yield ask(S.asks.map((a) => a[0]));
    const A = S.asks[pick]; this.perform(A ? A[1] : 'open', 3); p.direct.emotion = 'affection';
    yield* this.line(p, ...(A ? A[2] : S.silent));
    for (const [text, mood, tone] of S.last) yield* this.line(p, text, mood, tone);
    this.remember(p, 'stranger-carried-' + K.id, 0.06, 0.08); this.lore.understanding = clamp(this.lore.understanding + 0.03, 0, 1);
    g.keeps.heard(K); yield wait(0.8);
  }

  /** He draws a line of light in the air for Oru, who has seen him do it (or heard about it) and has a thought about what it is. */
  *showLine(O) {
    const g = this.g, F = g.player.progress.flags, saw = O.saw && (O.saw.line || O.saw.lineFar);
    this.perform('open', 2.5);
    if (g.writing) g.writing.flourish && g.writing.flourish();
    yield wait(1.2);
    yield* this.line(O, saw ? 'That again. I saw you do it, and I have been thinking about it since.' : 'Hm! A line, and no stylus. Brann said you did something like that out past the Mouth. I did not believe it.', 'wonder', 'a wondering, rising note');
    yield* this.line(O, 'The Makers wrote the world down, and then they stopped. Nobody has written anything since. Not one line. We only listen to what was written.', 'calm', 'a slow, low voice');
    const pick = yield ask([
      { label: 'Point north, past the Mouth', note: 'it keeps, out there', act: 'blank' },
      { label: 'Point at your own chest', note: 'it costs you light', act: 'cost' },
      { label: 'Spread your hands, and shrug', note: 'you do not know why you can', act: 'shrug' },
    ]);
    if (pick === 0) { this.perform('offer', 3); yield* this.line(O, 'It keeps there? On the blank? ...Then you are not only listening, out there. You are adding to it.', 'wonder', 'a slow, wondering note'); }
    else if (pick === 1) { this.perform('heart', 3); yield* this.line(O, 'It comes out of you. Then be careful how much you spend, Silent One. Sit by a hearth after. Or by me. I will hum.', 'calm', 'a warm, low hum'); }
    else { this.perform('open', 3); yield* this.line(O, 'You do not know either. Hm. Good. The things we know how to do, we stop listening to.', 'happy', 'a dry, warm chuckle'); }
    if (F.finale) yield* this.line(O, 'And the half-drawn ones out there, the ones you say listened to our song. Could a line finish one? ...You would know better than I.', 'question', 'a rising, careful note');
    else yield* this.line(O, 'Whatever scratches out there past the line: I wonder if it would know what you are doing. It sounds like it is trying to do the same.', 'question', 'a rising, careful note');
    this.remember(O, 'stranger-showed-the-line', 0.04, 0.06);
    g.player.setFlag('showedLine');
    this.lore.understanding = clamp(this.lore.understanding + 0.03, 0, 1);
  }

  // ------------------------------------------------------------------ the end of the First Stratum
  /** Act III: he tells Oru what is past the last line, and they decide to sing to it, all of them, from the Mouth. */
  *tellOru(O) {
    const g = this.g;
    O.direct = { at: null, emotion: 'concentration' };
    yield* this.line(O, 'You went out past the Mouth, Silent One. Past the last line. Brann watched you go, and said nothing for a long time.', 'question', 'a slow, low note');
    yield* this.line(O, 'We hear something out there. A scratching, like a stylus on a dry slab. We have never once seen what makes it. You have.', 'calm', 'a slow, deep voice');
    const pick = yield ask([
      { label: 'Draw a figure in the air, and leave it half drawn', note: 'they were never finished', act: 'drawn' },
      { label: 'Cup a hand to your ear, then point north', note: 'they listen too', act: 'listen' },
      { label: 'Lay a hand over the light in your chest', note: 'they want what you are', act: 'want' },
    ]);
    O.direct.emotion = pick === 0 ? 'sadness' : 'curiosity';
    if (pick === 2) { this.perform('heart', 4); yield* this.line(O, 'They want to be finished. ...As you were, at the Bright Door. Hm. Then they are not so strange.', 'wonder', 'a slow, warm note'); }
    else if (pick === 1) { this.perform('open', 3); yield* this.line(O, 'They listen? Then they are like the jars out there in the row. Set out to hear, and nobody ever came.', 'wonder', 'a wondering note'); }
    else { this.perform('open', 3); yield* this.line(O, 'Half a person. Begun, and left. Someone stopped before they were done, like the jars out there in the row.', 'sad', 'a falling note'); }
    O.direct.emotion = 'affection';
    yield* this.line(O, 'Everything that sounds wants to be heard back. Nobody ever sang to them. So we will. All of us, from the Mouth.', 'calm', 'a deep, settled note');
    yield* this.line(O, 'Walk with us, Silent One. You will tell us if it listens.', 'happy', 'a bright, rising note');
    this.remember(O, 'stranger-told-the-line', 0.05, 0.08);
    g.player.setFlag('toldOru');
    this.v.stories.finale = true;
    g.hud.toast('To the Mouth', '<i>Oru calls the others. They are all going out to the Arch, to sing over the last line.</i>', 6);
  }

  /** At the Mouth, all of them: Oru sings out over the last line, the others with Oru, and the Drafts stop to listen. */
  *finale() {
    const g = this.g, O = this.P('oru'), north = (p) => Math.atan2(-1.4 - p.pos.x, -52 - p.pos.z);
    const here = this.v.people.filter((p) => p.ready && !p.inside && this.dist(p) < 22);
    O.direct = { at: null, emotion: 'calm', face: north(O) };
    yield* this.line(O, 'Here. The last of what was written. Stand with us, Silent One.', 'calm', 'a slow, low note');
    const D = this.P('darra'), B = this.P('brann'), H = this.P('hann'), U = this.P('umu');
    if (D && here.includes(D)) yield* this.line(D, 'I can hear it! Scratching and scratching. Is it scared of us?', 'question', 'a bright, quick chirp');
    if (B && here.includes(B)) yield* this.line(B, 'Hush, Darra. Let Oru begin.', 'calm', 'a gruff, low hum');
    if (U && here.includes(U)) yield* this.line(U, '...I will sing too. Softly.', 'calm', 'a soft, breathy note');
    O.direct = { at: null, emotion: 'affection', gesture: 'sing', face: north(O) };
    for (const p of here) if (p !== O) p.direct = { at: null, emotion: 'affection', gesture: 'sing', face: north(p) };
    const song = this.voices.sing(O, 13);
    for (const p of here) if (p !== O) setTimeout(() => this.voices.sing(p, 9), 1200 + Math.random() * 2400);
    this.dlg.say(this.nameOf(O), COLOR.oru, '', { tone: 'sings out over the last line, and the others with Oru', seconds: song });
    g.ending();
    yield wait(6.5);
    g.hud.toast('Heard back', '<i>Past the last line the scratching stopped. Every one of them turned to the song, and stood quite still.</i>', 7, true);
    yield wait(Math.max(4, song - 5.5));
    for (const p of here) if (p !== O) p.direct = { at: null, emotion: 'happiness', face: north(p) };
    O.direct = { at: null, emotion: 'affection', face: 'player' };
    yield* this.line(O, 'Did you hear it stop? ...It listened. I think it only ever wanted to be heard back.', 'wonder', 'a wondering, breathy note');
    if (H && here.includes(H)) yield* this.line(H, 'Then we come back and sing to it again. Every firing, if it likes.', 'happy', 'a big, warm hum');
    this.remember(O, 'sang-at-the-line-together', 0.1, 0.1);
    for (const p of here) this.remember(p, 'sang-at-the-line-together', 0.05, 0.08);
    g.player.setFlag('finale');
    yield wait(1.5);
  }

  // ------------------------------------------------------------------ frame
  start(gen) { this.script = gen; this.wait = null; this.answer = undefined; this._advance(); }

  _advance() {
    for (;;) {
      const r = this.script.next(this.answer); this.answer = undefined;
      if (r.done) { this.script = null; this.wait = null; this.speaker = null; this.dlg.clear(); this.release(); this.cooldown = 4; return; }
      const w = r.value;
      if (w.ask) {
        this.wait = w;
        this.dlg.choose(w.ask.map((o) => ({ label: o.label, note: o.note })), (i) => { this.answer = i; this.wait = null; this._advance(); });
        return;
      }
      this.wait = { ...w, t0: w.wait ?? w.t };
      return;
    }
  }

  /** Where the stranger's eyes (and the camera) should go: whoever is speaking. */
  get lookTarget() { const p = this.script && this.speaker; return p && p.ready ? this._a.set(p.pos.x, p.pos.y + 0.6, p.pos.z) : null; }
  /** Outside a conversation: whoever just spoke up, for his eyes to go to (not the camera). */
  get glanceTarget() { const G = this._glance; return !this.script && G && G.t > 0 && G.p.ready ? this._b.set(G.p.pos.x, G.p.pos.y + 0.6, G.p.pos.z) : null; }

  /** What they said or did unprompted (reactions.js): a few words under the screen, a chamber struck. */
  _barks(dt) {
    const v = this.v;
    if (this._glance) this._glance.t -= dt;
    for (const b of v.barks.splice(0)) {
      if (this.script || this.dlg.options || !b.p.ready || this.dist(b.p) > 16) continue;
      const u = this.understanding(b.p);
      const dur = this.voices.speak(b.p, b.mood, clamp(b.text.length * 0.035, 0.6, 2.4));
      if (this.lore.stage === 'named') this.hearNames(b.p, b.text);
      const keep = ALWAYS.concat(Object.keys(this.lore.names).map((id) => LORE_NAMES[id] && LORE_NAMES[id].said).filter(Boolean), b.keep || []);
      this.dlg.say(this.nameOf(b.p), COLOR[b.p.id], b.text, { u, keep, speaking: dur, seconds: Math.max(2.4, 1.2 + b.text.length * 0.05) });
      this._glance = { p: b.p, t: 2.2 };
    }
    for (const s of v.strikes.splice(0)) { const p = s.p || s; if (p.ready && this.dist(p) < 18) this.voices.firstNote(p, s.notes || [Math.floor(Math.random() * 3) + 2]); }
    // a chirp between two of them as they pass (no words shown: it is not said to him)
    for (const c of v.chirps.splice(0)) if (!this.script && c.p.ready && this.dist(c.p) < 16) this.voices.speak(c.p, c.mood, 0.35 + Math.random() * 0.3);
  }

  update(dt) {
    const v = this.v, c = this.g.controller;
    this.dlg.update(dt);
    const lt = this.g.cam.frame = this.lookTarget;
    // standing still in a conversation, he turns to whoever is speaking
    if (lt && c.state === 'ground' && !c.armed && Math.hypot(this.g.input.moveX, this.g.input.moveY) < 0.1) {
      const d = Math.atan2(lt.x - c.pos.x, lt.z - c.pos.z) - c.yaw;
      c.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-2.2 * dt));
    }
    this._gesture(dt);
    this._barks(dt);
    if (this.voices.ok) {
      const O = this.P('oru');
      const singing = O && O.ready && O.anim.gest && O.anim.gest.name === 'sing' && !O.anim.gest.end;
      const St = this.g.stones, nS = St ? St.count : 0;
      if (!this._signs || this._signsN !== nS) { this._signs = HOLLOW.signs.concat(St ? St.whistles : []); this._signsN = nS; }
      this.voices.update(dt, this.g.sound.listener, HOLLOW.spire ? { x: HOLLOW.spire.x, z: HOLLOW.spire.z } : null, singing, this._signs);
      // Oru sings into the spire when singing is the task and someone is near enough to hear
      this.songT -= dt;
      if (singing && !this.script && this.songT <= 0 && O.attn < 0.35 && this.dist(O) < 25) { this.songT = 9 + Math.random() * 6; this.voices.sing(O, 4 + Math.random() * 3); }
    }
    if (!v.ready) return;
    // a script running: wait for its condition
    if (this.script) {
      const w = this.wait;
      // walking off ends a choice (and any meeting)
      const far = Math.min(...v.people.map((p) => this.dist(p)));
      if (w && w.ask && far > 9.5) { this.dlg.clear(); this.wait = null; this.answer = -1; this._advance(); return; }
      if (!w || w.ask) return;
      if (w.wait !== undefined) { w.wait -= dt; if (w.wait <= 0) this._advance(); }
      else if (w.until) { w.t -= dt; if (w.until() || w.t <= 0) this._advance(); }
      return;
    }
    this._deedT -= dt;
    if (this._deedT <= 0) { this._deedT = 1; this.deedCheck(); }
    this.cooldown -= dt;
    if (this.cooldown > 0) return;
    // first contact: once the stranger comes close enough, unarmed, and they have seen them
    const L = this.lore, O = this.P('oru'), B = this.P('brann');
    if (L.stage === 'named' && !this._metAll) { this._metAll = true; this.meetAll(); }
    const calm = !c.armed && c.state === 'ground';
    if (L.stage !== 'named') {
      const close = Math.min(this.dist(O), this.dist(B)) < 5.5 || Math.hypot(c.pos.x - HOLLOW.gather.x, c.pos.z - HOLLOW.gather.z) < 4;
      const ready = L.stage !== 'scared' || Date.now() - (L.scaredAt || 0) > 25000;
      if (close && calm && ready && (O.attn > 0.3 || B.attn > 0.3)) this.start(this.firstContact(L.stage === 'scared' || L.stage === 'left' ? L.stage : false));
    }
  }

  /** "Listen" prompts on each of them once named. Called once the village is ready. */
  register(interactions) {
    for (const p of this.v.people) {
      const it = interactions.add({ id: 'hollowfolk-' + p.id, position: p.pos, radius: 2.2, prompt: 'Listen to ' + this.nameOf(p),
        enabled: false, onInteract: () => { if (!this.script) this.start(this.chat(p)); } });
      this.items.push([p, it]);
    }
    const b = HOLLOW.spots.spireBase;
    this.spireItem = interactions.add({ id: 'spire', position: new V(b[0], this.g.world.collision.terrain(b[0], b[1]) + 0.8, b[1]), radius: 2.0, prompt: 'Kneel and listen to the spire',
      enabled: false, onInteract: () => { if (!this.script) this.start(this.listenSpire()); } });
    if (this.g.sherds) {
      this.bedItem = interactions.add({ id: 'unwoken-bed', position: this.g.sherds.bedCentre, radius: 2.2, prompt: 'Lay the sherds here, in rows, facing up-valley',
        enabled: false, onInteract: () => { if (!this.script) this.start(this.layBed()); } });
    }
  }
  refresh() {
    for (const [p, it] of this.items) { it.enabled = this.lore.stage === 'named' && !this.script && p.ready && !p.inside; it.prompt = 'Listen to ' + this.nameOf(p); }
    if (this.spireItem) this.spireItem.enabled = this.lore.stage === 'named' && !this.script;
    if (this.bedItem) this.bedItem.enabled = !!this.lore.revealed && !this.script && this.g.sherds.carried > 0;
  }
}
