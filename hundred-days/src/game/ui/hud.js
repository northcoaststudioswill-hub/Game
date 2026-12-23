/**
 * What the courier sees while walking about. Four corners, each with one job, and nothing twice:
 *
 *   top left      the day's one line, with a pointer to it (#hGoal). It is read out when it changes, then folds to the pointer;
 *                 anything against the clock (#actionHud, #hLate) stands under it
 *   top right     the doom clock (#hDoom): the hour, and how far in the Stillness has come. It swells when something is taken
 *   bottom left   her spring in turns, the same turns a fight costs (#hSpring), and the bag beside it (#hBag)
 *   bottom right  the buttons, with what they do just now (#hActs)
 *
 * Everything but the pointer and the clock's face goes away while she walks in peace. It comes back when it changes, when it
 * matters, when she stands still, or at a press of the information button. Nothing here is measured or laid out per frame:
 * pieces fade and slide, and their words are only written when they change.
 */
import * as THREE from 'three';
import { iconSprite, iconNear, iconURL } from './icons.js';
import { prefs, calm } from './prefs.js';
const $ = (s) => document.querySelector(s);
const text = (el, t) => { if (el._t !== t) { el._t = t; el.textContent = t; } };
const html = (el, t) => { if (el._t !== t) { el._t = t; el.innerHTML = t; return true; } return false; };
const flag = (el, k, on) => { on = !!on; const f = (el._f ||= {}); if (f[k] !== on) { f[k] = on; el.classList.toggle(k, on); } };
const TURNS = 8, FRACT = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
const count = (n) => (n % 1 ? `${Math.floor(n) || ''}${FRACT[n % 1]}` : `${n}`);
const clock = (h) => `${Math.floor(h) % 12 || 12}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;

export class Hud {
  constructor(game) {
    this.game = game; this.t = { spring: 8, goal: 0, bag: 0, doom: 6, more: 0 }; this.still = 0; this.goals = {}; this.at = new THREE.Vector3();
    this.goal = iconSprite('goal', 0.72); this.goal.visible = false; game.scene.add(this.goal);
    this.el = { goal: $('#hGoal'), line: $('#hGoal .line'), ptr: $('#hGoal .ptr'), far: $('#hGoal small'), doom: $('#hDoom'), day: $('#day'), clock: $('#clock'), next: $('#hNext'), dial: $('#hDoom canvas'), spring: $('#hSpring'), coil: $('#hSpring canvas'), n: $('#hSpring b'), bag: $('#hBag'), late: $('#hLate'), danger: $('#hDanger'), acts: $('#hActs'), more: $('#hMore'), prompt: $('#prompt') };
    this.shown = 0; this.turns = null; this.owed = 0;
  }
  /** The Stillness is there after the interface is: it tells the clock when it takes a place, or lets one go. */
  listen(still) { still.on('taken', () => { this.owed = 1; }); still.on('freed', () => { this.owed ||= 2; }); }

  /** text: one line, null clears. pos: a point, [x, z], or anyone with a position. slot 'guide' gives way to the story's own ('main'), and that to whatever she has in hand ('now'). */
  /** more.short: the same in five or six words, which is what stands on the screen; `line` is for the Today page. more.when: 'from six', 'before five'. */
  objective(line, pos = null, slot = 'main', { short = line, when = '' } = {}) { if (line) this.goals[slot] = { line, short, when, pos, slot }; else delete this.goals[slot]; }
  get current() { return this.goals.now || this.goals.main || this.goals.guide || null; }
  _where(p) { if (typeof p === 'function') p = p(); if (!p) return null; if (Array.isArray(p)) return this.at.set(p[0], 0, p[1]); return this.at.copy(this.game.lead ? this.game.lead(p.pos || p) : p.pos || p); }

  /** o: { day, hour, reserve, energy, cap, bag: { n, cap, next, sub, stride }, known, prompt, other }: ten times a second */
  draw(o) {
    const G = this.game, I = G.input, E = this.el, n = G.still?.next();
    this.o = o; text(E.day, `Day ${o.day}`); text(E.clock, `${clock(o.hour)}${o.speed > 1 ? ` ×${o.speed}` : ''}`); html(E.next, n && o.day > 1 ? `${n.name}, ${n.days <= 1 ? 'by tomorrow' : `in ${n.days} days`}` : `${Math.round(o.reserve * 100)} days of wind left`);
    const key = `${Math.floor(o.hour * 6)}|${Math.round((G.still?.e ?? 100) * 3)}|${this.px}`; if (key !== this._dial) { this._dial = key; this._doom(o.hour, G.still ? G.still.e : 100); }
    if (o.day !== this._day) { this._day = o.day; this.t.doom = 8; }
    if (this._e === undefined || Math.abs(this._e - o.energy) > 0.07) { this._e = o.energy; this.t.spring = 5; }
    if (o.energy < 0.3 || G.player.state === 'seated') this.t.spring = 2;
    const B = o.bag, sig = `${B.n}|${B.next}`; if (sig !== this._items) { if (this._items !== undefined) this.t.bag = 8; this._items = sig; }
    html(E.bag, B.n ? `<div><b>${B.next}</b>${B.sub ? `<small>${B.sub}</small>` : ''}</div><div class="pins">${Array.from({ length: B.cap }, (_, i) => `<i class="${i < B.used ? 'on' : ''}"></i>`).join('')}${B.stride ? `<em>${'◆'.repeat(B.stride)}</em>` : ''}</div>` : '');
    text($('#known'), o.known);
    const show = o.prompt && !G.dialog; E.prompt.hidden = !show; if (show) text($('#promptText'), o.prompt); const m = $('#promptMore'); m.hidden = !(show && o.other); if (!m.hidden) text(m.lastElementChild, o.other);
    // something in the bag with an hour on it, once that hour is near
    const L = o.late; E.late.hidden = !L; if (L) { html(E.late.firstElementChild, `<i class="ic" style="background-image:url(${iconURL('clock')})"></i><span><b>${L.item}</b> ${L.to}</span><em>${L.left}</em>`); E.late.lastElementChild.firstElementChild.style.transform = `scaleX(${L.frac.toFixed(2)})`; flag(E.late, 'warn', L.frac < 0.3); }
    // who won't last, with the days left: it stays as long as something can be done about it
    if (this._dn === undefined || this._dn-- <= 0) { this._dn = 9; const D = G.ui.dangers().filter((d) => d.until - G.day <= 9).slice(0, 2); html(E.danger, D.map((d) => { const n = d.until - G.day; return `<div class="${n < 1 ? 'now' : ''}"><i class="ic" style="background-image:url(${iconURL(d.still ? 'still' : 'key')})"></i><b>${d.c.name.split(' ')[0]}</b>${n < 1 ? 'tonight' : n < 2 ? 'by tomorrow' : `${n} days`}</div>`; }).join('')); }
    $('#runBadge').hidden = !(I.runToggle && I.mode === 'pad' && this.runT > 0) || !!G.dialog; if (I.runToggle !== this._run) { this._run = I.runToggle; this.runT = 4; }
    $('#soundHint').hidden = !(I.mode === 'pad' && G.sound.waiting);
    this._more(I);
  }
  /** What else the hands can do: on request, and in the first moments of a fight. */
  _more(I) {
    const G = this.game, on = this.t.more > 0; let l = [];
    if (G.fight?.busy) { if (this.fightT < 9 || on) l = [['strike', 'Strike'], ['dodge', 'Step clear'], ['guard', 'Guard'], ['next', 'The next one']]; }
    else if (on) l = [['map', 'Map'], ['satchel', 'Satchel'], ...(I.mode === 'pad' ? [['wheel', 'Quick pick, held']] : [['tasks', 'Tasks'], ['wheel', 'Quick pick, held']]), ...(G.courier.gains?.has('whistle') ? [['whistle', 'Whistle']] : []), ['run', 'Run']];
    else if (G.day === 1 && this.still > 6 && G.player.state === 'free' && !this.o?.prompt) l = [['info', 'What matters now']];
    const k = l.map((x) => x[0]).join() + I.mode; if (k !== this._mk) { this._mk = k; this.el.more.innerHTML = l.map(([a, t]) => `<div class="act">${I.glyph(a)}<b>${t}</b></div>`).join(''); }
  }

  /** Every frame: what is worth showing now, and the way to the day's goal. */
  update(dt, playing, hands = playing) {
    const G = this.game, P = G.player, I = G.input, g = this.current, E = this.el, fight = !!G.fight?.busy && G.started && !G.paused, r = innerHeight * 7 + innerWidth + prefs.text.length; if (r !== this._r) { this._r = r; this.px = 0; this._sizes(); }
    this.still = P.moving && P.state === 'free' ? 0 : this.still + dt; this.fightT = fight ? (this.fightT || 0) + dt : 0; this.runT = Math.max(0, (this.runT || 0) - dt);
    if (I.pressed.has('info') && (playing || fight)) { for (const k in this.t) this.t[k] = 7; G.sound?.ui?.('move'); }
    if (g?.line !== this._line) { this._line = g?.line; if (g) { this.t.goal = 10 + g.line.length * 0.03; text(E.line, g.line.replace(/<[^>]*>/g, '')); if (playing) G.sound?.ui?.('note'); } }
    const all = prefs.hud === 'always', rest = this.still > 3.5 && P.state !== 'collapsed'; for (const k in this.t) this.t[k] = Math.max(k === 'more' ? 0 : all || (rest && k !== 'bag') ? 1 : 0, this.t[k] - dt);
    flag(E.goal, 'on', playing && !!g && !this.timed); flag(E.goal, 'open', this.t.goal > 0); flag(E.spring, 'on', fight || (playing && this.t.spring > 0)); flag(E.bag, 'on', playing && this.t.bag > 0 && !!this.o?.bag.n && !fight); flag(E.doom, 'on', playing || fight); flag(E.doom, 'open', !fight && this.t.doom > 0); flag(E.acts, 'on', hands || fight);
    if (this.owed && playing) { const kind = this.owed; this.owed = 0; this.t.doom = 9; if (!calm()) { E.doom.classList.remove('ring'); void E.doom.offsetWidth; E.doom.classList.add('ring'); } if (kind === 1) { G.sound?.fx?.('mend', { gain: 0.3, rate: 0.42, pri: 3 }); G.rumble(0.5, 0.2, 420, 'city'); } }
    // her spring: a coil with as many turns in it as she has left, in the plaza as in a fight
    const F = G.fight, S = fight ? F.ilse : null, max = S ? S.max : TURNS, n = S ? S.turns : Math.round(P.energy * TURNS * 4) / 4, cap = S ? max : (this.o?.cap ?? 1) * TURNS; if (this.shown === 0 && n) this.shown = n; const d = n - this.shown; this.shown += Math.abs(d) < 0.03 ? d : d * Math.min(1, dt * 7);
    const sig = `${Math.round(this.shown * 12)}|${Math.round(cap * 4)}|${max}`; if (sig !== this._coil && (E.spring._f?.on || this._coil === undefined)) { this._coil = sig; this._draw(this.shown, max, cap); }
    if (n !== this.turns) { if (this.turns !== null && fight && n < this.turns) { E.spring.classList.remove('hurt'); void E.spring.offsetWidth; E.spring.classList.add('hurt'); } this.turns = n; text(E.n, count(n)); flag(E.spring, 'low', n <= 2); }
    // the pointer beside the line, and a small brass lozenge over the place itself
    const at = g?.pos ? this._where(g.pos) : null; flag(E.ptr, 'dot', !at);
    if (at) {
      const real = typeof g.pos === 'function' ? g.pos() : g.pos, dist = Math.hypot(at.x - P.pos.x, at.z - P.pos.z), far = !real || Array.isArray(real) || !G.gap ? dist : G.gap(P.pos, real.pos || real), a = -(Math.atan2(at.x - P.pos.x, at.z - P.pos.z) - (G.cam.yaw + Math.PI));
      if (this._a === undefined || Math.abs(a - this._a) > 0.02) { this._a = a; E.ptr.style.transform = `rotate(${a.toFixed(2)}rad)`; } text(E.far, far > 4 ? `${Math.round(far)} m` : 'here'); // through the door, if there's one between
      this.goal.position.set(at.x, (at.y > 0.5 ? at.y : G.world.floor(at.x, at.z)) + 2.15, at.z);
      this.goal.visible = dist > 3 && !iconNear(at, 1.4, this.goal); this.goal.userData.dim = this.t.goal > 0 ? 0.95 : 0.6;
      if (this.t.goal > 0 && dist > 6 && playing) G.arrows.put('goal', 'goal', this.goal.position, '');
    } else { this.goal.visible = false; text(E.far, ''); if (this._a !== undefined) { this._a = undefined; E.ptr.style.transform = ''; } }
  }
  get timed() { return !$('#actionHud').hidden; }

  /* ------------------------------------------------------------ the two dials */

  _sizes() { this.px = Math.round(this.el.dial.clientWidth * Math.min(2, devicePixelRatio || 1)) || 96; for (const c of [this.el.dial, this.el.coil]) { const n = Math.round((c.clientWidth || 48) * Math.min(2, devicePixelRatio || 1)); if (c.width !== n) c.width = c.height = n; } this._dial = this._coil = undefined; if (this.o) this._doom(this.o.hour, this.game.still?.e ?? 100); }
  /** The hour round the rim; inside it the city from above, and the grey as far in as it has come. */
  _doom(h, e) {
    const c = this.el.dial, g = c.getContext('2d'), s = c.width / 100, T = Math.PI * 2; g.setTransform(s, 0, 0, s, c.width / 2, c.height / 2); g.clearRect(-50, -50, 100, 100); g.fillStyle = '#120c08e6'; g.beginPath(); g.arc(0, 0, 49, 0, 7); g.fill();
    // noon at the top, midnight at the bottom, the dark hours dark
    const A = (x) => ((x - 12) / 24) * T - Math.PI / 2; g.lineWidth = 6; for (const [a, b, col] of [[5.5, 8, '#c98d5a'], [8, 17, '#f0cf8a'], [17, 20.5, '#c9704a'], [20.5, 29.5, '#3d4a6b']]) { g.strokeStyle = col; g.beginPath(); g.arc(0, 0, 44, A(a), A(b)); g.stroke(); }
    g.fillStyle = '#ecdfc1'; g.beginPath(); g.arc(0, 0, 38, 0, 7); g.fill(); g.strokeStyle = '#a98c5a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-38, 0); g.lineTo(38, 0); g.moveTo(0, -38); g.lineTo(0, 38); g.stroke(); g.fillStyle = '#d9c08a'; for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * T; g.save(); g.rotate(a); g.fillRect(15, -3.4, 7, 6.8); g.fillRect(25, -3, 7, 6); g.restore(); }
    const R = 38 * Math.min(1, Math.max(0, (e - 2) / 102)) ** 0.62; g.save(); g.beginPath(); g.arc(0, 0, 38.500, 0, 7); g.clip(); g.fillStyle = '#7d8287'; g.beginPath(); g.arc(0, 0, 40, 0, 7); for (let i = 0; i <= 40; i++) { const a = -(i / 40) * T, q = R * (1 + 0.045 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 9)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill('evenodd');
    g.strokeStyle = '#a9aeb2'; g.lineWidth = 1.100; g.beginPath(); for (let y = -36; y < 38; y += 6) { const w = Math.sqrt(38 * 38 - y * y), i = Math.abs(y) < R ? Math.sqrt(R * R - y * y) + 1.500 : 0; g.moveTo(-w, y); g.lineTo(-i, y); g.moveTo(i, y); g.lineTo(w, y); } g.stroke(); g.strokeStyle = '#33373b'; g.lineWidth = 1.800; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * T, q = R * (1 + 0.045 * Math.sin(-a * 5 + 1) + 0.03 * Math.sin(-a * 9)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); g.restore();
    const q = g.createRadialGradient(0, 0, 1, 0, 0, 12); q.addColorStop(0, '#ffb64a'); q.addColorStop(1, '#ffb64a00'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.fillStyle = '#b5651f'; g.beginPath(); g.arc(0, 0, 4.200, 0, 7); g.fill();
    const a = A(h); g.strokeStyle = '#1a0f08'; g.lineWidth = 6.500; g.lineCap = 'round'; g.beginPath(); g.moveTo(Math.cos(a) * 36.500, Math.sin(a) * 36.500); g.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); g.stroke(); g.strokeStyle = '#fff6df'; g.lineWidth = 3.600; g.stroke();
    g.strokeStyle = '#c1934c'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 48, 0, 7); g.stroke();
  }
  /** Seen end on. What it can no longer be wound to is there, and rusted. */
  _draw(n, max, cap) {
    const c = this.el.coil, g = c.getContext('2d'), s = c.width / 100; g.setTransform(s, 0, 0, s, c.width / 2, c.height / 2); g.clearRect(-50, -50, 100, 100); g.fillStyle = '#120c08e6'; g.beginPath(); g.arc(0, 0, 49, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#c1934c'; g.beginPath(); g.arc(0, 0, 48, 0, 7); g.stroke(); g.lineCap = 'round';
    const coil = (a0, a1, col, w) => { if (a1 <= a0) return; g.beginPath(); for (let a = a0 * 6.2832; ; a += 0.14) { const e = Math.min(a, a1 * 6.2832), r = 8 + (e / (max * 6.2832)) * 34; g.lineTo(Math.sin(e) * r, -Math.cos(e) * r); if (a >= a1 * 6.2832) break; } g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    coil(0, Math.min(max, cap), '#4b3a29', 2.400); coil(Math.min(max, cap), max, '#6e3322', 1.600); const low = n <= 2; coil(0, n, low ? '#ff8d66' : '#c4e6ec', 3.300); g.fillStyle = '#c1934c'; g.fillRect(-4, -4, 8, 8);
  }
}
