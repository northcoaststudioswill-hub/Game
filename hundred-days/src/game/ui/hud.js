/**
 * What the courier sees while walking about: white words on the world (docs/LOOK.md). Four corners, each with one job, and nothing twice:
 *
 *   top left      where she's going, in five or six words, and how far (#hGoal); under it anything against the clock (#actionHud, #hLate),
 *                 whoever won't last (#hDanger), and the news (#toast, notices.js)
 *   top right     the day, on a dial of its hours (#hDoom); tapped, or at a press of the information button, the hour and what the
 *                 Stillness takes next. It swells when something is taken. Under it, by finger, the satchel (#menuBtn)
 *   bottom left   her spring in turns, the same turns a fight costs (#hSpring), and over it the bag, when it changes (#hBag)
 *   bottom right  the buttons, with what they do just now (#hActs), or the ones under the thumb (pad/touch.js)
 *
 * While she walks in peace the words fold away and leave the arrow and the distance. They come back when they change, when it
 * matters, when she stands still, or at a press of the information button. Nothing here is measured or laid out per frame.
 */
import * as THREE from 'three';
import { iconSprite, iconNear } from './icons.js';
import { dial, ic, setDial } from './kit.js';
import { prefs, calm } from './prefs.js';
const $ = (s) => document.querySelector(s);
const text = (el, t) => { if (el._t !== t) { el._t = t; el.textContent = t; } };
const html = (el, t) => { if (el._t !== t) { el._t = t; el.innerHTML = t; return true; } return false; };
const flag = (el, k, on) => { on = !!on; const f = (el._f ||= {}); if (f[k] !== on) { f[k] = on; el.classList.toggle(k, on); } };
const TURNS = 8, FRACT = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
const count = (n) => (n % 1 ? `${Math.floor(n) || ''}${FRACT[n % 1]}` : `${n}`);
const cap = (t) => t[0].toUpperCase() + t.slice(1), clock = (h) => `${Math.floor(h) % 12 || 12}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;

export class Hud {
  constructor(game) {
    this.game = game; this.t = { spring: 8, goal: 0, bag: 0, doom: 6, more: 0 }; this.still = 0; this.goals = {}; this.at = new THREE.Vector3();
    this.goal = iconSprite('goal', 0.8); this.goal.visible = false; game.scene.add(this.goal);
    this.el = { goal: $('#hGoal'), line: $('#hGoal .line span'), when: $('#hGoal .care'), ptr: $('#hGoal .ptr'), far: $('#hGoal small'), far2: $('#hGoal .far'), doom: $('#hDoom'), day: $('#day'), clock: $('#clock'), next: $('#hNext'), spring: $('#hSpring'), n: $('#hSpring b'), bag: $('#hBag'), late: $('#hLate'), danger: $('#hDanger'), acts: $('#hActs'), more: $('#hMore'), prompt: $('#prompt') };
    this.shade = $('#hShade'); this.el.ptr.innerHTML = ic('arrow', 14); $('#menuBtn').innerHTML = ic('bag', 21); this.shown = 0; this.turns = null; this.owed = 0;
    $('#hDoom .d').innerHTML = dial(50, 0, 40); $('#hSpring .d').innerHTML = dial(58, 1); this.dial = $('#hDoom svg'); this.coil = $('#hSpring svg');
  }
  /** The Stillness is there after the interface is: it tells the clock when it takes a place, or lets one go. */
  listen(still) { still.on('taken', () => { this.owed = 1; }); still.on('freed', () => { this.owed ||= 2; }); }

  /** text: one line, null clears. pos: a point, [x, z], or anyone with a position. slot 'guide' gives way to the story's own ('main'), and that to whatever she has in hand ('now'). */
  /** more.short: the same in five or six words, which is what stands on the screen; `line` is for the Today page. more.when: 'from six', 'before five'. */
  objective(line, pos = null, slot = 'main', { short = line, when = '' } = {}) { if (line) this.goals[slot] = { line, short, when, pos, slot }; else delete this.goals[slot]; }
  get current() { return this.game.action?.tower?.goal || this.goals.now || this.goals.main || this.goals.guide || null; }
  _where(p) { if (typeof p === 'function') p = p(); if (!p) return null; if (Array.isArray(p)) return this.at.set(p[0], 0, p[1]); return this.at.copy(this.game.lead ? this.game.lead(p.pos || p) : p.pos || p); }

  /** o: { day, hour, reserve, energy, cap, bag: { n, cap, next, sub, stride }, known, prompt, other }: ten times a second */
  draw(o) {
    const G = this.game, I = G.input, E = this.el, n = G.still?.next();
    this.o = o; text(E.day, `${o.day}`); text(E.clock, `${clock(o.hour)}${o.speed > 1 ? ` ×${o.speed}` : ''}`); html(E.next, n && o.day > 1 ? `${cap(n.name.replace(/^the /, ''))}, ${n.days <= 1 ? 'by tomorrow' : `in ${n.days} days`}` : `${Math.round(o.reserve * 100)} days of wind`);
    setDial(this.dial, o.hour / 24);
    if (o.day !== this._day) { this._day = o.day; this.t.doom = 8; }
    if (this._e === undefined || Math.abs(this._e - o.energy) > 0.07) { this._e = o.energy; this.t.spring = 5; }
    if (o.energy < 0.3 || G.player.state === 'seated') this.t.spring = 2;
    const B = o.bag, sig = `${B.n}|${B.next}`; if (sig !== this._items) { if (this._items !== undefined) this.t.bag = 8; this._items = sig; }
    html(E.bag, B.n ? `<b>${B.next}</b>${B.sub ? `<small>${B.sub}</small>` : ''}<div class="pins">${Array.from({ length: B.cap }, (_, i) => `<i class="${i < B.used ? 'on' : ''}"></i>`).join('')}${B.stride ? `<em>in step${B.stride > 1 ? `, ${B.stride}` : ''}</em>` : ''}</div>` : '');
    text($('#known'), o.known);
    const show = o.prompt && !G.dialog; E.prompt.hidden = !show; if (show) text($('#promptText'), o.prompt); const m = $('#promptMore'); m.hidden = !(show && o.other); if (!m.hidden) text(m.lastElementChild, o.other);
    // something in the bag with an hour on it, once that hour is near
    const L = o.late; E.late.hidden = !L; if (L) { html(E.late.firstElementChild, `${ic('clock', 16)}<span><b>${cap(L.item)}</b> ${L.to}</span><em>${L.left}</em>`); E.late.lastElementChild.firstElementChild.style.transform = `scaleX(${L.frac.toFixed(2)})`; flag(E.late, 'warn', L.frac < 0.3); }
    // who won't last, with the days left: it stays as long as something can be done about it
    if (this._dn === undefined || this._dn-- <= 0) { this._dn = 9; const D = G.ui.dangers().filter((d) => d.until - G.day <= 9).slice(0, 2); html(E.danger, D.map((d) => { const n = d.until - G.day; return `<div class="${n < 1 ? 'now' : ''}">${ic(d.still ? 'still' : 'key', 16)}<b>${d.c.name.split(' ')[0]}</b> ${n < 1 ? 'tonight' : n < 2 ? 'by tomorrow' : `${n} days`}</div>`; }).join('')); }
    $('#runBadge').hidden = !(I.runToggle && I.mode === 'pad' && this.runT > 0) || !!G.dialog; if (I.runToggle !== this._run) { this._run = I.runToggle; this.runT = 4; }
    $('#soundHint').hidden = !(I.mode === 'pad' && G.sound.waiting);
    this._more(I);
  }
  /** What else the hands can do: on request, and in the first moments of a fight. */
  _more(I) {
    const G = this.game, on = this.t.more > 0, up = G.player.move.mode === 'scale'; let l = []; if (up !== this._up) { this._up = up; if (up) this.walls = (this.walls || 0) + 1; } // on the front of a house: said the first few times
    if (G.fight?.busy) { if (this.fightT < 9 || on) l = [['strike', 'Strike'], ['dodge', 'Step clear'], ['guard', 'Guard'], ...(G.fight.foes?.filter((f) => f.live).length > 1 ? [['next', 'The next one']] : [])]; }
    else if (on ? up : up && this.walls < 5) l = [['stick', 'Up, down, along'], ['leap', 'Kick off, pulling back']];
    else if (on) l = [['map', 'Map'], ['satchel', 'Satchel'], ...(I.mode === 'pad' ? [['wheel', 'Quick pick, held']] : [['tasks', 'Today'], ['wheel', 'Quick pick, held']]), ...(G.courier.gains?.has('whistle') ? [['whistle', 'Whistle']] : []), ['run', 'Run']];
    else if (G.day === 1 && this.still > 6 && G.player.state === 'free' && !this.o?.prompt) l = [['info', 'What matters now']];
    const k = l.map((x) => x[0]).join() + I.mode; if (k !== this._mk) { this._mk = k; this.el.more.innerHTML = l.map(([a, t]) => `<div class="act">${I.glyph(a)}<b>${t}</b></div>`).join(''); }
  }

  /** Every frame: what is worth showing now, and the way to the day's goal. */
  update(dt, playing, hands = playing) {
    const G = this.game, P = G.player, I = G.input, g = this.current, E = this.el, fight = !!G.fight?.busy && G.started && !G.paused;
    this.still = P.moving && P.state === 'free' ? 0 : this.still + dt; this.fightT = fight ? (this.fightT || 0) + dt : 0; this.runT = Math.max(0, (this.runT || 0) - dt);
    if (I.pressed.has('info') && (playing || fight)) { for (const k in this.t) this.t[k] = 7; G.sound?.ui?.('move'); }
    if (g?.line !== this._line) { this._line = g?.line; if (g) { this.t.goal = 14; text(E.line, g.short.replace(/<[^>]*>/g, '')); if (playing) G.sound?.ui?.('note'); } }
    const all = prefs.hud === 'always', rest = this.still > 3.5 && P.state !== 'collapsed'; for (const k in this.t) this.t[k] = Math.max(k === 'more' ? 0 : all || (rest && k !== 'bag') ? 1 : 0, this.t[k] - dt);
    if (g) text(E.when, g.when || ''); flag(E.goal, 'on', playing && !!g && !this.timed); flag(E.goal, 'open', this.t.goal > 0); flag(E.spring, 'on', fight || playing); flag(E.spring, 'up', fight || this.t.spring > 0); flag(E.bag, 'on', playing && this.t.bag > 0 && !!this.o?.bag.n && !fight); flag(E.doom, 'on', playing || fight); flag(E.doom, 'open', !fight && this.t.doom > 0); flag(E.acts, 'on', hands || fight);
    if (this.owed && playing) { const kind = this.owed; this.owed = 0; this.t.doom = 9; if (!calm()) { E.doom.classList.remove('ring'); void E.doom.offsetWidth; E.doom.classList.add('ring'); } if (kind === 1) { G.sound?.fx?.('mend', { gain: 0.3, rate: 0.42, pri: 3 }); G.rumble(0.5, 0.2, 420, 'city'); } }
    // her spring: a coil with as many turns in it as she has left, in the plaza as in a fight
    const F = G.fight, S = fight ? F.ilse : null, max = S ? S.max : TURNS, n = S ? S.turns : Math.round(P.energy * TURNS * 4) / 4, cap = S ? max : (this.o?.cap ?? 1) * TURNS; if (this.shown === 0 && n) this.shown = n; const d = n - this.shown; this.shown += Math.abs(d) < 0.03 ? d : d * Math.min(1, dt * 7);
    this._spring(this.shown / max, cap / max);
    if (n !== this.turns) { if (this.turns !== null && fight && n < this.turns) { E.spring.classList.remove('hurt'); void E.spring.offsetWidth; E.spring.classList.add('hurt'); } this.turns = n; text(E.n, count(n)); flag(E.spring, 'low', n <= 2); }
    flag(this.shade, 'deep', !fight && (this.game.ui.notices.now || this.timed || !E.late.hidden || E.danger.firstChild || this.t.doom > 0));
    // the pointer beside the line, and a mark over the place itself
    const at = g?.pos ? this._where(g.pos) : null; flag(E.ptr, 'dot', !at);
    if (at) {
      const real = typeof g.pos === 'function' ? g.pos() : g.pos, dist = Math.hypot(at.x - P.pos.x, at.z - P.pos.z), far = !real || Array.isArray(real) || !G.gap ? dist : G.gap(P.pos, real.pos || real), a = -(Math.atan2(at.x - P.pos.x, at.z - P.pos.z) - (G.cam.yaw + Math.PI));
      if (this._a === undefined || Math.abs(a - this._a) > 0.02) { this._a = a; E.ptr.style.transform = `rotate(${a.toFixed(2)}rad)`; } const m = far > 4 ? `${Math.round(far)} m` : 'here'; text(E.far, m); text(E.far2, m); // through the door, if there's one between
      this.goal.position.set(at.x, (at.y > 0.5 ? at.y : G.world.floor(at.x, at.z)) + 2.15, at.z);
      this.goal.visible = dist > 3 && !iconNear(at, 1.4, this.goal); this.goal.userData.dim = this.t.goal > 0 ? 0.95 : 0.6;
      if (this.t.goal > 0 && dist > 6 && playing) G.arrows.put('goal', 'goal', this.goal.position, '');
    } else { this.goal.visible = false; text(E.far, ''); text(E.far2, ''); if (this._a !== undefined) { this._a = undefined; E.ptr.style.transform = ''; } }
  }
  get timed() { return !$('#actionHud').hidden; }

  /** Her spring, round the rim: lit as far as she is wound, and nearly gone past what the Heartwell can still wind her to. */
  _spring(f, cap) {
    const l = this.coil.children, n = l.length, k = Math.ceil(f * n - 0.02), c = Math.ceil(cap * n - 0.02), sig = k * 100 + c; if (sig === this._coil) return; this._coil = sig;
    for (let i = 0; i < n; i++) l[i].setAttribute('stroke-opacity', i < k ? 1 : i < c ? 0.28 : 0.08);
  }
}
