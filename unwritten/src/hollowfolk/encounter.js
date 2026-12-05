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

import * as THREE from 'three';
import { Dialogue } from '../ui/dialogue.js';
import { Voices, MOOD_OF } from './voice.js';
import { HOLLOW } from './hollow.js';
import { REGION } from '../character/anatomy.js';

const V = THREE.Vector3;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const wait = (s) => ({ wait: s });
const until = (test, timeout = 10) => ({ until: test, t: timeout });
const ask = (options) => ({ ask: options });
const NAMES = ['Silent', 'One', 'Tavi', 'Oru', 'Brann', 'Hollow'];
const COLOR = { tavi: '#8fd0c8', oru: '#ead9b0', brann: '#e6936c' };

export class Encounters {
  /** prev: an earlier Encounters whose dialogue panel and voices are reused. */
  constructor(game, prev = null) {
    this.g = game; this.v = game.village;
    this.dlg = prev ? prev.dlg : new Dialogue(game.input);
    this.voices = prev ? prev.voices : new Voices(game.sound);
    this.script = null; this.wait = null; this.answer = undefined; this.speaker = null;
    this.gestT = 0; this.cooldown = 0; this.songT = 3;
    this.items = [];
    this._a = new V();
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

  // ------------------------------------------------------------------ speaking
  understanding(p) { const R = p.rel; return clamp(this.lore.understanding + R.familiarity * 0.25, 0, 1); }

  /** A line: voice, mouth, caption; waits until it has been heard and read. */
  *line(p, text, mood, tone, extra = 0) {
    const dur = this.voices.speak(p, mood, clamp(text.length * 0.035, 0.9, 3.2));
    const u = this.understanding(p);
    this.speaker = p;
    this.dlg.say(p.rec.name, COLOR[p.id], text, { tone, u, keep: NAMES });
    yield wait(Math.max(dur + 0.5, 1.4 + text.length * 0.035 * (0.4 + u)) + extra);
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
    const T = this.P('tavi'), B = this.P('brann'), O = this.P('oru'), c = this.g.controller;
    this.lore.stage = 'meeting'; this.v.dirty = true;
    // everyone stops: Tavi comes to look, Brann comes to stand by Tavi, Oru turns and watches
    T.direct = { at: this.near(T, 2.4), emotion: 'curiosity', speed: 0.9 };
    B.direct = { at: this.near(T, 3.3, 0.9), emotion: 'suspicion', intensity: 0.9 };
    // Oru sets out at once, slowly, to watch from a little way off
    O.direct = { at: this.dist(O) > 5 ? this.near(O, 4.2, -1.2) : null, emotion: 'concentration', speed: 1.5 };
    yield wait(1.8);
    if (second === 'scared') {
      yield* this.line(B, 'It comes back. The arm is lowered, this time.', 'warn', 'a low, ringing hum');
      yield* this.line(T, 'Then let it speak, Brann. Let it show us.', 'question', 'a quick, hopeful chirp');
    } else if (second === 'left') {
      yield* this.line(T, 'You came back! Brann said you would not.', 'happy', 'a bright, quick chirp');
      yield* this.line(B, 'I said I did not know. Stand there. Show us what you are.', 'warn', 'a low, ringing hum');
    } else {
      yield* this.line(T, 'Hoo — a walker, from the high layers? You came down by the marker stones. Do you hear us?', 'question', 'a rising chirp');
      const saw = B.knows('stranger-raised-light') || B.knows('stranger-struck');
      yield* this.line(B, saw ? 'Tavi. Back. It carries light in its arm — I watched it raise it.' : 'Tavi. Stand back. We do not know what made it.', 'warn', 'a low, ringing hum');
    }
    const opts = [
      { label: 'Kneel, and let your hands fall open', note: 'make yourself small', act: 'kneel' },
      { label: 'Hold out an open hand', note: 'to Tavi', act: 'offer' },
      { label: 'Lay a hand over the light in your chest', note: 'let them see it', act: 'heart' },
    ];
    if (!second) opts.push({ label: 'Raise the light-arm', note: 'show them what it does', act: 'arm' });
    const pick = yield ask(opts);
    const act = pick < 0 ? 'left' : opts[pick].act;
    if (act === 'left') {
      this.dlg.clear();
      T.direct.emotion = 'sadness';
      for (const p of [T, B, O]) this.remember(p, 'stranger-left', -0.02);
      yield* this.line(T, 'It is going...', 'sad', 'a falling note');
      this.lore.stage = 'left'; return;
    }
    if (act === 'arm') {
      this.g.input.pressAction('arm');
      yield wait(0.5);
      for (const p of [T, B, O]) { p.direct = { at: this.near(p, 6.5), emotion: 'fear', speed: 1.7 }; }
      this.remember(B, 'stranger-raised-light', -0.35, -0.2); this.remember(T, 'stranger-raised-light', -0.2, -0.1); this.remember(O, 'stranger-raised-light', -0.15);
      yield* this.line(T, 'Ah—!', 'fear', 'a sharp, high crack of sound');
      yield* this.line(B, 'I said it. Light in the arm. Into the Hollow, Tavi — now.', 'warn', 'a hard, grinding hum');
      this.lore.stage = 'scared'; this.lore.scaredAt = Date.now(); return;
    }
    // ---- a peaceful answer, in one of three ways
    if (act === 'kneel') {
      this.perform('kneel', 5);
      yield wait(1.2);
      B.direct.emotion = 'concentration';
      yield* this.line(B, '...It lowers itself. As Oru does, at the spire.', 'calm', 'a low hum, softening');
      T.direct.emotion = 'happiness';
      yield* this.line(T, 'It knows the stone-greeting! Brann, it knows it!', 'happy', 'a bright warble');
      this.remember(B, 'stranger-knelt', 0.3, 0.15); this.remember(T, 'stranger-knelt', 0.15, 0.2); this.remember(O, 'stranger-knelt', 0.15, 0.1);
    } else if (act === 'offer') {
      this.perform('offer', 6.5);
      yield wait(0.8);
      T.direct = { at: this.near(T, 0.95), emotion: 'curiosity', speed: 0.6 };
      yield* this.line(B, 'Tavi—', 'warn', 'a warning thrum');
      yield until(() => this.dist(T) < 1.15, 5);
      T.direct.gesture = 'reach'; T.direct.gestureOpts = { target: this.g.animator.handWorld[1] };
      yield wait(1.4);
      T.direct.emotion = 'happiness';
      yield* this.line(T, 'Warm. It is warm, Brann — like a kiln-stone after firing.', 'wonder', 'a wondering, breathy note');
      T.direct.gesture = null;
      this.remember(T, 'touched-the-stranger', 0.35, 0.35); this.remember(B, 'stranger-offered-hand', 0.08); this.remember(O, 'stranger-offered-hand', 0.12, 0.05);
    } else {
      this.perform('heart', 6);
      yield wait(1.0);
      O.direct = { at: this.near(O, 2.2), emotion: 'curiosity', speed: 0.8 };
      T.direct.emotion = 'curiosity';
      yield* this.line(O, 'Hm. It sings — and makes no sound.', 'wonder', 'a slow, low note');
      this.remember(O, 'stranger-showed-light', 0.3, 0.2); this.remember(T, 'stranger-showed-light', 0.15, 0.15); this.remember(B, 'stranger-showed-light', 0.12);
    }
    // ---- Oru comes, listens, and sings to the stranger
    yield wait(0.6);
    O.direct = { at: this.near(O, 1.8, -0.6), emotion: 'concentration', speed: 1.2 };
    if (this.dist(O) > 4) yield* this.line(T, 'Oru is coming. Oru will know what you are.', 'question', 'a quick, eager chirp');
    yield until(() => this.dist(O) < 2.3, 18);
    yield* this.line(O, 'Everything that sounds in the Hollow, the spire keeps. I listened for you, walker. You make no sound at all.', 'calm', 'a slow, deep voice');
    O.direct.gesture = 'sing'; O.direct.emotion = 'affection';
    const song = this.voices.sing(O, 5.5);
    this.dlg.say('Oru', COLOR.oru, '', { tone: 'sings — and far off, the spire answers', seconds: song });
    yield wait(2.2);
    this.lore.understanding = Math.max(this.lore.understanding, 0.62); this.v.dirty = true;
    this.g.hud.toast('Their words begin to have edges', 'Oru\'s song settles somewhere in you.<br>You understand a little of what they say.', 6);
    yield wait(Math.max(1, song - 2.2));
    O.direct.gesture = null;
    yield* this.line(O, 'Then we will name you for it. The Silent One.', 'calm', 'a deep, settled note');
    this.g.hud.toast('The Silent One', 'The Hollowfolk have named you.', 6);
    const pick2 = yield ask([
      { label: 'Bow your head', act: 'bow' },
      { label: 'Lay a hand over the light in your chest', act: 'heart' },
    ]);
    if (pick2 >= 0) { this.perform(pick2 === 0 ? 'bow' : 'heart', 3.5); O.direct.emotion = 'affection'; }
    yield wait(1.2);
    T.direct = { at: this.near(T, 1.7, 0.5), emotion: 'happiness' };
    yield* this.line(T, 'Silent One! Come and sit at the stone when the day turns. We gather there, all of us.', 'happy', 'a bright, quick warble');
    const warm = B.rel.trust > 0.2;
    B.direct = { at: null, emotion: warm ? 'neutral' : 'suspicion', intensity: 0.6 };
    yield* this.line(B, warm ? 'Mind my bench. And keep that arm quiet.' : 'I will be watching it.', warm ? 'calm' : 'warn', warm ? 'a gruff, low hum' : 'a flat, low hum');
    for (const p of [T, B, O]) {
      this.remember(p, 'named-silent-one', 0.05, 0.05);
      const R = p.rel; R.met = true; R.familiarity = clamp(R.familiarity + 0.3, 0, 1); R.bond = 'the Silent One';
    }
    this.lore.stage = 'named'; this.lore.name = 'The Silent One'; this.v.dirty = true;
    this.v.save();
  }

  // ------------------------------------------------------------------ later meetings
  /** What one of them has to say, given the day, their memories and their regard. */
  topic(p) {
    const R = p.rel, act = p.task ? p.task.name : '', k = (w) => p.knows(w);
    const L = {
      tavi: [
        [act === 'explore' || act === 'watch', 'There are more stones down the valley. Someone set them before I was fired. Who, do you think?', 'question'],
        [act === 'tend', 'The crystals grow toward sound. Hum at them — oh. You can\'t. Then just stand close.', 'happy'],
        [act === 'gather', 'Sit! Oru is about to remember something. It takes a while.', 'happy'],
        [k('touched-the-stranger'), 'Your hand was warm. I told the stones about it.', 'happy'],
        [true, 'Where were you made, Silent One? Are there more of you, up in the bright layers?', 'question'],
      ],
      oru: [
        [act === 'sing', 'I am singing the day into the spire, so it is not lost. Stay; it does not mind a listener.', 'calm'],
        [act === 'tend', 'Every crystal here was a word once. Some of them I still remember.', 'calm'],
        [k('stranger-showed-light'), 'The light in your chest keeps time, did you know? Slower when you are still.', 'wonder'],
        [true, 'The Hollow remembers everything that sounds in it. You, it can only see.', 'calm'],
      ],
      brann: [
        [act === 'work' || act === 'haul', R.trust > 0.3 ? 'Hand me— no. Watch, then. A chamber must be cut to the note it wants.' : 'I am working. Stand where I can see you.', R.trust > 0.3 ? 'calm' : 'warn'],
        [k('stranger-raised-light') && R.trust < 0.3, 'I have not forgotten the arm.', 'warn'],
        [k('stranger-knelt'), 'You knelt, that first day. Not many walkers know to.', 'calm'],
        [true, R.trust > 0.3 ? 'Tavi likes you. That will have to be enough, for now.' : 'Hm.', R.trust > 0.3 ? 'calm' : 'warn'],
      ],
    }[p.id];
    const ok = L.filter((x) => x[0]);
    return ok[Math.floor(Math.random() * Math.min(2, ok.length))];
  }

  *chat(p) {
    const [, text, mood] = this.topic(p);
    const keepTask = p.direct;
    p.direct = { at: null, emotion: mood === 'warn' ? 'suspicion' : mood === 'happy' ? 'happiness' : 'neutral', sit: p.task && p.task.act.sit };
    yield* this.line(p, text, mood, mood === 'warn' ? 'a low hum' : mood === 'question' ? 'a rising chirp' : mood === 'happy' ? 'a bright warble' : 'a soft resonance');
    const pick = yield ask([
      { label: 'Hold out an open hand', act: 'offer' },
      { label: 'Bow your head', act: 'bow' },
      { label: 'Just listen', act: 'still' },
    ]);
    if (pick === 0) { this.perform('offer', 3); this.remember(p, 'stranger-offered-hand', p.id === 'brann' ? 0.03 : 0.06, 0.05); }
    else if (pick === 1) { this.perform('bow', 3); this.remember(p, 'stranger-bowed', 0.05, 0.03); }
    else if (pick === 2) { this.perform('open', 3); p.rel.familiarity = clamp(p.rel.familiarity + 0.04, 0, 1); }
    this.lore.understanding = clamp(this.lore.understanding + 0.02, 0, 1);
    yield wait(1.2);
    p.direct = keepTask;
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
    if (this.voices.ok) {
      const O = this.P('oru');
      const singing = O && O.ready && O.anim.gest && O.anim.gest.name === 'sing' && !O.anim.gest.end;
      this.voices.update(dt, this.g.sound.listener, HOLLOW.spire ? { x: HOLLOW.spire.x, z: HOLLOW.spire.z } : null, singing);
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
    this.cooldown -= dt;
    if (this.cooldown > 0) return;
    // first contact: once the stranger comes close enough, unarmed, and they have seen them
    const L = this.lore, T = this.P('tavi'), B = this.P('brann');
    const calm = !c.armed && c.state === 'ground';
    if (L.stage !== 'named') {
      const close = Math.min(this.dist(T), this.dist(B)) < 5.5 || Math.hypot(c.pos.x - HOLLOW.gather.x, c.pos.z - HOLLOW.gather.z) < 4;
      const ready = L.stage !== 'scared' || Date.now() - (L.scaredAt || 0) > 25000;
      if (close && calm && ready && (T.attn > 0.3 || B.attn > 0.3)) this.start(this.firstContact(L.stage === 'scared' || L.stage === 'left' ? L.stage : false));
    }
  }

  /** "Listen" prompts on each of them once named. Called once the village is ready. */
  register(interactions) {
    for (const p of this.v.people) {
      const it = interactions.add({ id: 'hollowfolk-' + p.id, position: p.pos, radius: 2.2, prompt: 'Listen to ' + p.rec.name,
        enabled: false, onInteract: () => { if (!this.script) this.start(this.chat(p)); } });
      this.items.push([p, it]);
    }
  }
  refresh() { for (const [p, it] of this.items) it.enabled = this.lore.stage === 'named' && !this.script && p.ready; }
}
