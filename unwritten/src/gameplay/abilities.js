// What he can do, and when he finds it out. He wakes able to walk, climb and strike. The ray in his right arm wakes at
// the shut door (brightDoor.js), the wave of light when Oru strikes a note and gives it to him for a name; the writing,
// the pose and the plumb come later, each in its own place. And every one of them, given or not, is taught the first
// time it would be of use, by a line that stays up until he has done it: a lesson.
//
//   can(k)            'ray' | 'wave': has it woken?
//   LESSONS           when(g): is this the moment for it?   done(g, S): has he done it?   text: [X] is drawn as a button
//                     soft: not needed to go on, so it is let go after a while and tried again another time
//   page(device)      the journal's list: everything he can do, and how
//
// Learned lessons are saved ('unwritten.learned'). A save from before there were any keeps everything it had.

import { REGION } from '../character/anatomy.js';
import { HEAVY, PLUNGE } from '../animation/motions.js';
import { lineZ } from '../drafts/drafts.js';
import { BrightDoor } from './brightDoor.js';

const STORE = 'unwritten.learned';
const flag = (g, k) => !!g.player.progress.flags[k];
const near = (g, o, r) => Math.hypot(o.x - g.controller.pos.x, o.z - g.controller.pos.z) < r;
const named = (g) => { const L = g.village && g.village.lore; return !!L && L.stage === 'named'; };
const inChamber = (g) => { const C = g.world.site && g.world.site.chamber, p = g.controller.pos; return !!C && Math.hypot(p.x - C.x, p.z - C.z) < 5.45; };
const inPassage = (g) => { const p = g.controller.pos; return Math.abs(p.x) < 2.1 && p.z < 46.4 && p.z > 33; };
const cairn = (g, r) => (g.cairns || []).some((k) => k.slabs && near(g, k, r));
const draft = (g, r) => !!(g.drafts && g.drafts.targets.some((s) => s.alive && s.mode !== 'draw' && Math.hypot(s.x - g.controller.pos.x, s.z - g.controller.pos.z) < r));
const calm = (g) => !draft(g, 13);

export const LESSONS = [
  { id: 'walk', when: (g) => inChamber(g) && !flag(g, 'rayWoke'), done: (g, S) => S.walked > 2.6 && S.turned > 0.5,
    text: { keyboard: '[W] [A] [S] [D] to walk, the mouse to look round', gamepad: '[L] to walk, [R] to look round', touch: 'Left thumb to walk, right thumb to look round' } },
  { id: 'ray', when: (g) => g.can('ray') && !(g.phase && g.phase.active), done: (g, S) => S.shots > 0,
    text: (g) => (g.door && !g.door.open
      ? { keyboard: 'Hold [RMB] to raise the arm. Put the mark on the stone in the door, and press [LMB]', gamepad: 'Hold [LT] to raise the arm. Put the mark on the stone in the door, and press [RT]', touch: '[Ray] to raise the arm. Put the mark on the stone in the door, and tap [Fire]' }
      : { keyboard: 'Hold [RMB] to aim the arm, [LMB] to fire', gamepad: 'Hold [LT] to aim the arm, [RT] to fire', touch: '[Ray] to aim the arm, [Fire] to fire' }) },
  { id: 'climb', when: (g) => inPassage(g) && g.controller.pos.z > 37 && g.controller.pos.z < 42, done: (g, S) => S.climbed || (inPassage(g) && g.controller.pos.z < 36.2),
    text: { keyboard: 'Walk up to the fallen beam and press [Space]: up and over', gamepad: 'Walk up to the fallen beam and press [A]: up and over', touch: 'Walk up to the fallen beam and tap [Jump]: up and over' } },
  { id: 'run', when: (g) => flag(g, 'doorOpen') && !inChamber(g) && g.controller.pos.z < 36.5 && calm(g), done: (g, S) => S.ran > 1.1, soft: true,
    text: { keyboard: 'Hold [Shift] to run', gamepad: 'Hold [LB] to run', touch: 'Push your thumb past the ring to run' } },
  { id: 'strike', when: (g) => cairn(g, 4.5) || draft(g, 9), done: (g, S) => S.strikes >= 3, soft: true,
    text: { keyboard: '[LMB] to strike, three in a row. Stacked stones lay themselves back down', gamepad: '[X] to strike, three in a row. Stacked stones lay themselves back down', touch: '[Strike], three in a row. Stacked stones lay themselves back down' } },
  { id: 'charged', needs: ['ray', 'strike'], when: (g) => g.can('ray') && cairn(g, 13) && calm(g), done: (g, S) => S.bigShots > 0, soft: true,
    text: { keyboard: 'Aim, and keep [LMB] held: the shot gathers. Let go to loose it', gamepad: 'Aim, and keep [RT] held: the shot gathers. Let go to loose it', touch: 'Aim, and keep [Fire] held: the shot gathers. Let go to loose it' } },
  { id: 'quiet', when: (g) => !named(g) && !inChamber(g) && !inPassage(g) && !!g.village && g.village.people.some((p) => p.ready && !p.inside && Math.hypot(p.pos.x - g.controller.pos.x, p.pos.z - g.controller.pos.z) < 14), done: (g, S) => S.crouched > 0.6 || named(g), soft: true,
    text: { keyboard: 'They are wary of strangers. Come close slowly, the arm lowered. [C] to crouch', gamepad: 'They are wary of strangers. Come close slowly, the arm lowered. [R3] to crouch', touch: 'They are wary of strangers. Come close slowly, the arm lowered. [Crouch] makes you small' } },
  { id: 'heavy', needs: ['strike'], when: (g) => !!g.stele && near(g, g.stele, 6) || draft(g, 12) || cairn(g, 5), done: (g, S) => S.heavies > 0, soft: true,
    text: { keyboard: 'Hold [K], and let go: the heavy. It breaks what a strike only shoves', gamepad: 'Hold [RT] with the arm lowered, and let go: the heavy. It breaks what a strike only shoves', touch: 'Hold [Strike], and let go: the heavy. It breaks what a strike only shoves' } },
  { id: 'wave', when: (g) => flag(g, 'waveWoke') && calm(g), done: (g) => flag(g, 'wave'),
    text: { keyboard: '[R]: become a wave of light, fast and quiet. [R] again to return', gamepad: '[◀]: become a wave of light, fast and quiet. [◀] again to return', touch: '[Wave]: become a wave of light, fast and quiet. Again to return' } },
  { id: 'dodge', when: (g) => { const p = g.controller.pos; return draft(g, 15) || (p.z < lineZ(p.x) + 8 && Math.abs(p.x) < 40); }, done: (g, S) => S.dodges > 0, soft: true,
    text: { keyboard: '[Q] to dodge. Just as a blow comes, it leaves them open', gamepad: '[B] to dodge. Just as a blow comes, it leaves them open', touch: '[Dodge]. Just as a blow comes, it leaves them open' } },
  { id: 'focus', needs: ['dodge'], when: (g) => draft(g, 13), done: (g, S) => S.locked > 0.8, soft: true,
    text: { keyboard: 'Hold [Z] to keep your eyes on one of them. Move the mouse to change which', gamepad: 'Hold [LT] near one of them: the arm stays on it. Flick [R] to change which', touch: 'Hold [Focus] to keep your eyes on one of them' } },
  { id: 'parry', needs: ['dodge', 'strike'], when: (g) => draft(g, 7), done: (g) => !!(g.drafts && g.drafts.seen.has('parry')), soft: true,
    text: { keyboard: '[LMB] just as a blow lands turns it aside', gamepad: '[X] just as a blow lands turns it aside', touch: '[Strike] just as a blow lands turns it aside' } },
  { id: 'lunge', needs: ['run', 'heavy', 'focus'], when: (g) => draft(g, 14) || cairn(g, 9), done: (g, S) => S.lunges > 0, soft: true,
    text: { keyboard: 'At a run, [LMB]: a lunge', gamepad: 'At a run, [X]: a lunge', touch: 'At a run, [Strike]: a lunge' } },
  { id: 'plunge', needs: ['lunge'], when: (g) => draft(g, 14) || cairn(g, 9), done: (g, S) => S.plunges > 0, soft: true,
    text: { keyboard: 'Jump, and [LMB] in the air: the plunge', gamepad: 'Jump, and [X] in the air: the plunge', touch: 'Jump, and [Strike] in the air: the plunge' } },
];

/** The journal's list. has(g): is it his yet (left out, he has always had it). */
const K = (keyboard, gamepad, touch) => ({ keyboard, gamepad, touch });
const DOES = [
  ['The body', [
    ['Run', K('hold [Shift]', 'hold [LB]', 'push past the ring'), 'run'], ['Jump, and climb', K('[Space] at a wall', '[A] at a wall', '[Jump] at a wall'), 'climb'], ['Crouch', K('[C]', '[R3]', '[Crouch]'), 'quiet'], ['Dodge', K('[Q]', '[B]', '[Dodge]'), 'dodge'],
  ]],
  ['The hands', [
    ['Strike', K('[LMB]', '[X]', '[Strike]'), 'strike'], ['The heavy', K('hold [K], let go', 'hold [RT], let go', 'hold [Strike], let go'), 'heavy'], ['The lunge', K('running, [LMB]', 'running, [X]', 'running, [Strike]'), 'lunge'], ['The plunge', K('in the air, [LMB]', 'in the air, [X]', 'in the air, [Strike]'), 'plunge'],
    ['Turn a blow aside', K('[LMB] as it lands', '[X] as it lands', '[Strike] as it lands'), 'parry'], ['Keep your eyes on one', K('hold [Z]', 'hold [LT]', 'hold [Focus]'), 'focus'],
  ]],
  ['The light', [
    ['The ray', K('hold [RMB], then [LMB]', 'hold [LT], then [RT]', '[Ray], then [Fire]'), 'ray', (g) => g.can('ray'), 'something in the first door is listening for it'],
    ['The ray, gathered', K('aim, and hold [LMB]', 'aim, and hold [RT]', 'aim, and hold [Fire]'), 'charged', (g) => g.can('ray')],
    ['The wave', K('[R]', '[◀]', '[Wave]'), 'wave', (g) => g.can('wave'), 'it wants a note to move to'],
    ['The line', K('[T], look, then [LMB]', '[▼], look, then [X]', '[Write], look, then [Lay]'), null, (g) => flag(g, 'line'), 'it wants ground that nobody has written on'],
    ['The pose', K('hold [E]', 'hold [Y]', 'hold [Reach]'), null, (g) => flag(g, 'pose'), 'somebody stood still here, once, and was drawn'],
    ['The plumb', K('[V], and again', '[RB], and again', '[Plumb], and again'), null, (g) => !!(g.plumb && g.plumb.has), 'left hanging, a long way down the road'],
  ]],
];

export class Abilities {
  constructor(game) {
    this.g = game;
    let s = null; try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { /* none */ }
    this.learned = new Set(s || []);
    this.S = { walked: 0, turned: 0, ran: 0, climbed: false, strikes: 0, heavies: 0, lunges: 0, plunges: 0, dodges: 0, crouched: 0, locked: 0, shots: 0, bigShots: 0 };
    this.cur = null; this.t = 0; this.offT = 0; this.rest = {}; this.gap = 0; this.doneT = 0; this._yaw = null;
    const F = game.player.progress.flags;
    // a save from before the door was ever shut: everything stays his, and only what has changed since is taught
    if (!s && !F.rayWoke && this._older()) {
      for (const k of ['rayWoke', 'waveWoke', 'doorOpen']) game.player.setFlag(k);
      for (const L of LESSONS) if (!['ray', 'charged'].includes(L.id)) this.learned.add(L.id);
      this.save();
    }
  }
  _older() { try { const j = JSON.parse(localStorage.getItem('unwritten.journey') || 'null'); return !!(j && ((j.done || []).length || j.playT > 60)); } catch (e) { return false; } }
  save() { try { localStorage.setItem(STORE, JSON.stringify([...this.learned])); } catch (e) { /* */ } }

  can(k) {
    if (this.g.sandbox) return true;
    const F = this.g.player.progress.flags;
    return k === 'ray' ? !!F.rayWoke : k === 'wave' ? !!F.waveWoke : true;
  }

  /** The door, in a world just built. */
  build() { const g = this.g; if (g.door) g.door.dispose(); g.door = g.world.site ? new BrightDoor(g, g.sandbox || flag(g, 'doorOpen')) : null; }

  update(dt) {
    const g = this.g, c = g.controller, D = g.door;
    if (D) D.update(dt, c.pos);
    if (!g.started || g.sandbox) { if (D && g.sandbox && !D.open) D._opened(); this._show(null); return; }
    this._watch(dt, c);
    this._wake(c, D);
    this._teach(dt);
  }

  /** What he has just done. */
  _watch(dt, c) {
    const g = this.g, S = this.S, y = g.cam.yaw;
    if (c.state === 'ground') { S.walked += c.speed * dt; if (g.input.sprintHeld && c.speed > 3.6) S.ran += dt; }
    if (this._yaw !== null) { const d = Math.abs(Math.atan2(Math.sin(y - this._yaw), Math.cos(y - this._yaw))); if (d < 0.5) S.turned += d; } this._yaw = y;
    if (c.crouching) S.crouched += dt; if (c.lockTarget) S.locked += dt;
    for (const e of c.events) {
      if (e.type === 'climb') S.climbed = true; else if (e.type === 'dodge') S.dodges++;
      else if (e.type === 'attack') { if (e.index === HEAVY) S.heavies++; else if (e.index === PLUNGE) S.plunges++; else { S.strikes++; if (c.dash) S.lunges++; } }
    }
    if (g.aim.shots !== this._shots) { this._shots = g.aim.shots; if (g.aim.shots) { S.shots++; if (g.aim.k > 0.5) S.bigShots++; } }
  }

  /** The ray wakes at the door; the wave when he has a name. */
  _wake(c, D) {
    const g = this.g, P = g.player;
    if (!flag(g, 'rayWoke')) {
      // somehow out already, without it: it comes with him
      if (!inChamber(g)) { P.setFlag('rayWoke'); P.setFlag('doorOpen'); if (D && !D.open) D._opened(); return; }
      if (D && !g.cine && c.state === 'ground' && D.dist(c.pos) < 3.1) {
        P.setFlag('rayWoke'); D.rouse();
        g.sound.memory(c.pos); g.post.pulse('memory', 0.7); g.character.surge(REGION.ARM_R, 1.8, 1.8); g.input.rumble(0.3, 0.5, 420);
        g.hud.toast('The arm', '<i>The stone in the door is listening. Something in your right arm answers it.</i>', 4.5);
        this.gap = 1.2; g.journalNew = true;
      }
    } else if (D && !D.open && !D.wake) D.rouse();
    if (!flag(g, 'waveWoke') && named(g) && !(g.encounters && g.encounters.script) && !g.cine) {
      P.setFlag('waveWoke'); if (this.learned.has('wave') || flag(g, 'wave')) return;
      g.sound.memory(c.pos); g.post.pulse('memory', 0.9); for (const r of [REGION.TORSO, REGION.HEAD, REGION.ARM_L, REGION.ARM_R]) g.character.surge(r, 1.4, 2.2);
      g.hud.toast('The note', '<i>The note they gave you has not stopped. It runs right through you, and your lines have begun to move with it.</i>', 6);
      this.gap = 5; g.journalNew = true;
    }
  }

  _teach(dt) {
    const g = this.g, S = this.S; let ch = false;
    for (const L of LESSONS) if (!this.learned.has(L.id)) { let d = false; try { d = L.done(g, S); } catch (e) { /* not there yet */ } if (d) { this.learned.add(L.id); ch = true; if (this.cur === L) { this.doneT = 1.5; g.hud.lessonDone(); g.sound.shimTap(g.controller.pos); } } }
    if (ch) this.save();
    if (this.doneT > 0) { this.doneT -= dt; if (this.doneT <= 0) { this.cur = null; this.gap = 1.2; g.hud.setLesson(null); } return; }
    for (const k in this.rest) if ((this.rest[k] -= dt) <= 0) delete this.rest[k];
    if ((this.gap -= dt) > 0) return;
    const busy = g.cine || g.paused || (g.encounters && g.encounters.script) || (g.writing && g.writing.aiming) || (g.phase.active && !(this.cur && this.cur.id === 'wave')) || (g.hud.busy && !(this.cur && this.cur.id === 'ray') && !(flag(g, 'rayWoke') && !flag(g, 'doorOpen'))) || g.controller.state === 'held';
    if (busy) { this._show(null, true); return; }
    const on = (L) => { try { return !this.learned.has(L.id) && !this.rest[L.id] && !(L.needs && L.needs.some((n) => !this.learned.has(n))) && !!L.when(g); } catch (e) { return false; } };
    const C = this.cur;
    if (C) {
      this.t += dt; this.offT = on(C) ? 0 : this.offT + dt;
      if (C.soft && this.t > 26) { this.rest[C.id] = 150; this._show(null); this.gap = 8; return; }
      if (this.offT > 2.5) { this._show(null); this.gap = 0.6; return; }
      this._show(C); return;
    }
    const L = LESSONS.find(on); if (L) { this.t = 0; this.offT = 0; this._show(L); }
  }
  _show(L, keep = false) {
    if (!keep) this.cur = L;
    if (!L) { if (this._up) { this._up = ''; this.g.hud.setLesson(null); } return; }
    const d = this.g.input.lastDevice, T = typeof L.text === 'function' ? L.text(this.g) : L.text, text = T[d] || T.keyboard, key = L.id + text;
    if (key !== this._up) { this._up = key; this.g.hud.setLesson(text); }
  }

  /** The journal's list of what he can do. */
  page(device, caps) {
    const g = this.g; let h = '';
    for (const [title, list] of DOES) {
      h += `<div class="jn-sec uw-label">${title}</div><ul class="jn-mem jn-way jn-can">`;
      for (const [name, how, lesson, has, hint] of list) {
        const his = !has || has(g); if (!his && !hint) continue;
        h += his ? `<li class="${!lesson || this.learned.has(lesson) ? 'done' : ''}">${name}<small>${caps(how[device] || how.keyboard, device)}</small></li>` : `<li class="not">Not yet<small>${hint}</small></li>`;
      }
      h += '</ul>';
    }
    return h;
  }
}
