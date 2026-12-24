// Menus: the title screen, the pause menu, and the sheets they open (settings, controls, the
// journal). Everything is reachable by touch, mouse, keyboard (arrows / WASD, Enter, Esc, Tab) and
// gamepad (d-pad or stick, A, B, LB / RB for tabs, Start). While a menu is open the game either idles
// behind it (title) or stops (pause), and play input is off.

import { SLOTS, currentSlot, summary, useSlot, clearSlot, exportSlot, importSlot } from '../core/saves.js';
import { style, icon, esc } from './theme.js';
import { Journal } from './journal.js';
import { ACTS } from '../gameplay/journey.js';
import { ARCS } from '../hollowfolk/stories.js';
import { PLACES } from '../world/places.js';

import { TRY } from '../gameplay/journey.js';
const STEPS = ACTS.reduce((n, A) => n + A.steps.length, 0);

const CSS = `
.uw-menu { position: fixed; inset: 0; z-index: 12; display: none; color: var(--uw-ivory); font-family: var(--uw-serif); pointer-events: auto; touch-action: manipulation; }
.uw-menu.on { display: block; }
.uw-menu .shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(14,10,7,0.92), rgba(14,10,7,0.72) 38%, rgba(14,10,7,0.18) 75%, rgba(14,10,7,0.05)); opacity: 0; transition: opacity .6s; }
.uw-menu.on .shade { opacity: 1; }
.uw-menu.sheet-open .shade { background: rgba(14,10,7,0.78); }
.uw-strataBg { position: absolute; left: 0; top: 0; bottom: 0; width: 58%; opacity: 0.5; pointer-events: none; -webkit-mask-image: linear-gradient(90deg, #000 30%, transparent); mask-image: linear-gradient(90deg, #000 30%, transparent); }
.uw-strataBg path { fill: none; stroke: #f2c56b; stroke-width: 0.6; }
.uw-col { position: absolute; left: calc(var(--uw-safe-l) + clamp(8px, 5vw, 64px)); top: 0; bottom: 0; width: min(380px, 86vw); display: flex; flex-direction: column; justify-content: center; gap: 4px; animation: uw-rise .7s var(--uw-ease); }
.uw-col .eyebrow { font: 600 10px/1 var(--uw-sans); letter-spacing: 0.4em; text-transform: uppercase; color: var(--uw-ivory-dim); margin-bottom: 14px; }
.uw-col h1 { margin: 0; font: 400 clamp(28px, min(5.4vw, 9.6vh), 54px)/1.02 var(--uw-serif); letter-spacing: 0.2em; }
.uw-col h1 small { display: block; font-size: max(12px, 0.3em); letter-spacing: 0.46em; margin-top: 14px; color: var(--uw-amber); white-space: nowrap; }
.uw-col .uw-strata { width: 86%; margin: 18px 0 14px; background-position: 0 0, 0 3px, 0 6px; }
.uw-col .tag { font: italic 400 15px/1.5 var(--uw-serif); color: var(--uw-ivory-dim); margin: 0 0 22px; max-width: 330px; }
.uw-col nav { display: flex; flex-direction: column; margin-left: -16px; }
.uw-col nav .uw-btn small { margin-left: 14px; }
.uw-col .foot { margin-top: 26px; font: 400 12px/1.5 var(--uw-sans); letter-spacing: 0.06em; color: var(--uw-ivory-dim); display: flex; gap: 14px; flex-wrap: wrap; }
.uw-col .foot span { display: inline-flex; gap: 6px; align-items: center; }
.uw-col h2 { margin: 0 0 4px; font: 400 26px/1.1 var(--uw-serif); letter-spacing: 0.24em; text-transform: uppercase; }
.uw-col .where { font: italic 400 15px/1.4 var(--uw-serif); color: var(--uw-ivory-dim); }
@media (max-height: 560px) { .uw-col .tag { display: none; } .uw-col .uw-strata { margin: 12px 0 8px; } .uw-col .uw-btn { min-height: 41px; } }
@media (max-height: 430px) { .uw-col h2 { font-size: 19px; } .uw-col .where { font-size: 13px; } .uw-col h1 { font-size: 30px; } .uw-col .tag { display: none; } .uw-col .uw-strata { margin: 10px 0 8px; } .uw-col .uw-btn { min-height: 40px; font-size: 16px; } .uw-col .foot { margin-top: 10px; } .uw-col .eyebrow { margin-bottom: 8px; } }

.uw-sheet { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(980px, calc(100vw - 2 * var(--uw-safe-l))); height: min(680px, calc(100vh - var(--uw-safe-t) - var(--uw-safe-b) - 8px));
  display: flex; flex-direction: column; animation: uw-rise .45s var(--uw-ease); }
.uw-sheet header { display: flex; align-items: center; gap: 14px; padding: 12px 16px 10px; border-bottom: 1px solid rgba(242,197,107,0.16); }
.uw-sheet header h3 { margin: 0; font: 400 18px/1 var(--uw-serif); letter-spacing: 0.26em; text-transform: uppercase; }
.uw-sheet .x { pointer-events: auto; cursor: pointer; width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--uw-ivory-faint); display: flex; align-items: center; justify-content: center; color: var(--uw-ivory); background: transparent; }
.uw-sheet .x:hover, .uw-sheet .x.focus { border-color: var(--uw-amber); color: var(--uw-amber-hot); }
.uw-tabs { display: flex; gap: 2px; margin-left: auto; }
.uw-tab { pointer-events: auto; cursor: pointer; background: none; border: 0; border-bottom: 1px solid transparent; color: var(--uw-ivory-dim); padding: 10px 12px 8px; font: 600 10.5px/1 var(--uw-sans); letter-spacing: 0.24em; text-transform: uppercase; position: relative; }
.uw-tab.on { color: var(--uw-amber); border-bottom-color: var(--uw-amber); }
.uw-tab.focus, .uw-tab:hover { color: var(--uw-amber-hot); }
.uw-tab .uw-dot { position: absolute; right: 2px; top: 5px; width: 5px; height: 5px; }
.uw-tabs .hint { align-self: center; font: 600 10px/1 var(--uw-sans); color: var(--uw-ivory-faint); padding: 0 6px; }
.uw-sheet .body { flex: 1; min-height: 0; padding: 18px 22px 22px; }
@media (max-width: 700px) { .uw-sheet header { flex-wrap: wrap; } .uw-tabs { margin-left: 0; width: 100%; overflow-x: auto; } .uw-tab { padding: 8px 9px; letter-spacing: 0.16em; } }
@media (max-height: 430px) { .uw-sheet header { padding: 6px 12px; } .uw-sheet .body { padding: 12px 16px; } }

.uw-set { display: grid; grid-template-columns: minmax(150px, 1fr) minmax(200px, 1.4fr); gap: 4px 24px; align-items: center; max-width: 720px; }
.uw-set .lab { font: 400 16px/1.2 var(--uw-serif); padding: 12px 0; }
.uw-set .lab small { display: block; font: italic 400 12.5px/1.3 var(--uw-serif); color: var(--uw-ivory-dim); margin-top: 3px; }
.uw-set .sec { grid-column: 1 / -1; margin-top: 14px; padding-bottom: 6px; border-bottom: 1px solid rgba(242,197,107,0.14); }
.uw-range { pointer-events: auto; cursor: pointer; position: relative; height: 40px; display: flex; align-items: center; gap: 14px; touch-action: none; }
.uw-range .tr { position: relative; flex: 1; height: 1px; background: var(--uw-ivory-faint); }
.uw-range .tr::after { content: ''; position: absolute; left: 0; right: 0; top: 4px; height: 1px; background: rgba(244,232,207,0.08); }
.uw-range .fl { position: absolute; left: 0; top: 0; height: 1px; background: var(--uw-amber); box-shadow: 0 0 6px rgba(242,197,107,0.6); }
.uw-range .th { position: absolute; top: -8px; width: 16px; height: 16px; margin-left: -8px; border-radius: 50%; background: var(--uw-ink); border: 1px solid var(--uw-amber); box-shadow: inset 0 0 0 3px var(--uw-ink), inset 0 0 0 8px var(--uw-amber); }
.uw-range .v { min-width: 40px; text-align: right; font: 600 12px/1 var(--uw-sans); color: var(--uw-ivory-dim); }
.uw-range.focus .th { box-shadow: inset 0 0 0 3px var(--uw-ink), inset 0 0 0 8px var(--uw-amber), 0 0 0 5px rgba(242,197,107,0.22); }
.uw-seg { pointer-events: auto; display: flex; border: 1px solid var(--uw-ivory-faint); border-radius: 3px; overflow: hidden; }
.uw-seg button { flex: 1; cursor: pointer; background: none; border: 0; color: var(--uw-ivory-dim); padding: 10px 8px; font: 400 14px/1 var(--uw-serif); }
.uw-seg button + button { border-left: 1px solid var(--uw-ivory-faint); }
.uw-seg button.on { background: var(--uw-amber-wash); color: var(--uw-amber-hot); }
.uw-seg.focus { border-color: var(--uw-amber); }

.uw-ctl { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 0 32px; }
.uw-ctl .r { display: flex; align-items: center; gap: 14px; min-height: 40px; border-bottom: 1px solid rgba(244,232,207,0.07); font: 400 15px/1.25 var(--uw-serif); }
.uw-ctl .r .k { flex: none; display: flex; gap: 4px; flex-wrap: wrap; width: 138px; padding: 6px 0; }
.uw-ctl .r .k .or { font: italic 12px/1 var(--uw-serif); color: var(--uw-ivory-dim); align-self: center; }
.uw-ctl h4 { grid-column: 1 / -1; margin: 18px 0 6px; }

.uw-col .thread { margin: 14px 0 0; padding: 10px 0 0; border-top: 1px solid rgba(242,197,107,0.14); max-width: 340px; }
.uw-col .thread b { display: block; font: 600 9px/1 var(--uw-sans); letter-spacing: 0.3em; text-transform: uppercase; color: var(--uw-amber); margin-bottom: 6px; }
.uw-col .thread span { font: 400 15px/1.35 var(--uw-serif); }
.uw-col .thread i { display: block; margin-top: 4px; font: italic 400 13px/1.4 var(--uw-serif); color: var(--uw-ivory-dim); }
.uw-col.end { width: min(520px, 88vw); justify-content: flex-start; overflow-y: auto; padding: max(4vh, var(--uw-safe-t)) 0 4vh; pointer-events: auto; }
.uw-col.end > :first-child { margin-top: auto; }
.uw-col.end > :last-child { margin-bottom: auto; }
.uw-col.end h1 { font-size: clamp(26px, 4.4vw, 46px); }
.uw-col.end .tag { margin-bottom: 14px; }
@media (max-height: 430px) { .uw-col.end .tag { display: block; font-size: 13px; } .uw-stats { gap: 2px 14px; } .uw-stats dd { font-size: 13.5px; } }
.uw-stats { display: grid; grid-template-columns: auto 1fr; gap: 6px 18px; margin: 4px 0 22px; }
.uw-stats dt { font: 600 9.5px/1.9 var(--uw-sans); letter-spacing: 0.24em; text-transform: uppercase; color: var(--uw-amber); }
.uw-stats dd { margin: 0; font: 400 15px/1.5 var(--uw-serif); }
.sb { max-width: 900px; }
.sb h4 { margin: 18px 0 8px; }
.sb h4:first-child { margin-top: 0; }
.sb p { margin: 0 0 10px; font: italic 400 13.5px/1.45 var(--uw-serif); color: var(--uw-ivory-dim); }
.sb-row { display: flex; flex-wrap: wrap; gap: 8px; }
.sv { padding: 10px 0 12px; border-bottom: 1px solid rgba(242,197,107,0.1); }
.sv.cur h4 { color: var(--uw-gold, #f2c56b); }
.uw-code { width: 100%; box-sizing: border-box; min-height: 74px; padding: 10px 12px; resize: vertical; font: 400 12px/1.4 ui-monospace, Menlo, monospace; color: var(--uw-ivory); background: rgba(0,0,0,0.25); border: 1px solid rgba(242,197,107,0.2); border-radius: 6px; word-break: break-all; user-select: text; -webkit-user-select: text; }
.sv-msg { min-height: 1.4em; margin-top: 8px !important; }
.sb-b { pointer-events: auto; cursor: pointer; background: rgba(242,197,107,0.04); border: 1px solid var(--uw-ivory-faint); color: var(--uw-ivory); padding: 9px 13px; font: 400 14.5px/1.15 var(--uw-serif); border-radius: 2px; text-align: left; }
.sb-b small { display: block; margin-top: 3px; font: italic 400 11.5px/1.2 var(--uw-serif); color: var(--uw-ivory-dim); }
.sb-b.on { border-color: var(--uw-amber); color: var(--uw-amber-hot); background: var(--uw-amber-wash); }
.sb-b:hover, .sb-b.focus { border-color: var(--uw-amber); color: var(--uw-amber-hot); }
.uw-report { margin: 0; padding: 14px 16px; white-space: pre-wrap; font: 400 12.5px/1.55 ui-monospace, Menlo, monospace; color: var(--uw-ivory); background: rgba(0,0,0,0.25); border: 1px solid rgba(242,197,107,0.14); user-select: text; -webkit-user-select: text; }
.uw-confirm { margin: 6px 0 0 16px; font: italic 400 14px/1.45 var(--uw-serif); color: var(--uw-ivory-dim); max-width: 320px; }
`;

const CONTROLS = {
  keyboard: [
    ['Moving', [[['W', 'A', 'S', 'D'], 'move'], [['Mouse'], 'look'], [['Wheel'], 'zoom'], [['Shift'], 'sprint (hold)'], [['X'], 'walk / run'], [['Space'], 'jump · climb a ledge'], [['C'], 'crouch'], [['Q'], 'dodge']]],
    ['Acting', [[['LMB', 'J'], 'strike (three in a row) · turns to the nearest Draft ahead · hold: the heavy'], [['K'], 'heavy (hold to charge, let go to bring it down)'], [['Z', 'MMB'], 'Focus (hold): lock on · move the mouse to switch · or keep the view on something very large'], [['E'], 'interact · reach · listen'], [['R'], 'become a wave of light · return'], [['RMB'], 'aim the ray arm (hold), LMB fires'], [['G'], 'the arm up, and staying up'], [['T'], 'writing hand (past the Mouth) · strike lays a line'], [['V'], 'the plumb, once you have it: throw · call it back']]],
    ['Fighting', [[['Shift', 'LMB'], 'at a sprint: a running lunge'], [['Space', 'LMB'], 'in the air: the plunge'], [['Q'], 'just as a blow comes: untouched · strike at once to riposte (twice as hard)'], [['RMB', 'hold LMB'], 'the ray, gathered: let go to loose it · fire too fast and the arm has to cool'], [['hold E'], 'once remembered: hold a pose · the Drafts draw you · strike out of it to ambush']]],
    ['Talking', [[['1', '2', '3', '4'], 'answer'], [['walk away'], 'leave the conversation']]],
    ['Menus', [[['Esc'], 'pause'], [['Tab'], 'journal'], [['H'], 'the first few buttons'], [['L'], 'laboratory']]],
  ],
  gamepad: [
    ['Moving', [[['L'], 'move (push further to run)'], [['R'], 'look'], [['▲'], 'zoom in · with LB, out'], [['LB', 'L3'], 'sprint (hold)'], [['A'], 'jump · climb a ledge'], [['R3'], 'crouch'], [['B'], 'dodge']]],
    ['Acting', [[['X'], 'strike (three in a row) · turns to the nearest Draft ahead · hold: the heavy'], [['LT', 'RT'], 'aim the ray arm (hold LT), and fire'], [['LT'], 'near a Draft: lock on, the arm stays on it · flick R to switch · pull R away to let go of it'], [['RT'], 'arm down: the heavy (hold to charge, let go to bring it down)'], [['Y'], 'interact · reach · listen'], [['◀', '⧉'], 'become a wave of light · return'], [['▶'], 'the arm up, and staying up'], [['▼'], 'writing hand (past the Mouth) · strike lays a line'], [['RB'], 'the plumb, once you have it: throw · call it back']]],
    ['Fighting', [[['LB', 'X'], 'at a sprint: a running lunge'], [['A', 'X'], 'in the air: the plunge'], [['B'], 'just as a blow comes: untouched · strike at once to riposte (twice as hard)'], [['LT', 'hold RT'], 'the ray, gathered: let go to loose it · fire too fast and the arm has to cool'], [['hold Y'], 'once remembered: hold a pose · the Drafts draw you · strike out of it to ambush']]],
    ['Talking', [[['A', 'X', 'Y', 'B'], 'answer (while choices are open)']]],
    ['Menus', [[['☰'], 'pause · journal · settings'], [['LB', 'RB'], 'change tab'], [['B'], 'back']]],
  ],
  touch: [
    ['Moving', [[['left thumb'], 'move: anywhere on the left, push past the ring to run'], [['right thumb'], 'look: drag anywhere else'], [['pinch'], 'zoom'], [['Jump'], 'jump · climb a ledge'], [['Crouch'], 'crouch'], [['Dodge'], 'dodge']]],
    ['Acting', [[['Strike'], 'strike (three in a row) · turns to the nearest Draft ahead · hold: the heavy'], [['Focus'], 'hold to lock on (shows with a Draft about) · drag to switch'], [['Reach'], 'appears, lit, when something is in reach'], [['Wave'], 'become a wave of light · tap again to return'], [['Ray'], 'ray arm on / off · Strike becomes Fire'], [['Write'], 'writing hand, once learned · Strike becomes Lay'], [['Plumb'], 'once you have it: throw · tap again to call it back']]],
    ['Fighting', [[['run', 'Strike'], 'at a run: a running lunge'], [['Jump', 'Strike'], 'in the air: the plunge'], [['Dodge'], 'just as a blow comes: untouched · strike at once to riposte'], [['Ray', 'hold Fire'], 'the ray, gathered: let go to loose it'], [['hold Reach'], 'once remembered: hold a pose · strike out of it to ambush']]],
    ['Talking', [[['tap'], 'an answer'], [['walk away'], 'leave the conversation']]],
    ['Menus', [[['❚❚'], 'pause, top right'], [['▤'], 'journal, top right']]],
  ],
};

/** Gentle strata for the title screen: wavy horizontal lines, drawn once. */
function strataSVG() {
  let d = '';
  for (let i = 0; i < 34; i++) {
    const y = 20 + i * 18 + Math.sin(i * 1.7) * 4, a = 3 + (i % 5) * 1.5;
    let p = `M0 ${y.toFixed(1)}`;
    for (let x = 40; x <= 640; x += 40) p += ` Q${x - 20} ${(y + Math.sin(x * 0.013 + i) * a).toFixed(1)} ${x} ${(y + Math.sin(x * 0.011 + i * 0.6) * a * 0.6).toFixed(1)}`;
    d += `<path d="${p}" opacity="${(0.2 + 0.8 * ((i * 7) % 11) / 11).toFixed(2)}"/>`;
  }
  return `<svg class="uw-strataBg" viewBox="0 0 640 640" preserveAspectRatio="xMinYMid slice" aria-hidden="true">${d}</svg>`;
}

/** Which buttons are down on each pad right now, by pad index. */
const heldPads = () => { const o = []; for (const p of (navigator.getGamepads ? navigator.getGamepads() : [])) if (p) o[p.index] = p.buttons.map((x) => x.pressed || x.value > 0.5); return o; };

export class Menu {
  constructor(game) {
    style(CSS);
    this.g = game;
    const root = this.root = document.createElement('div'); root.className = 'uw-menu';
    root.innerHTML = '<div class="shade"></div><div class="host"></div>';
    document.body.appendChild(root);
    this.host = root.querySelector('.host');
    this.screen = null; this.stack = []; this.focus = 0; this.nav = [];
    this.journal = new Journal(game);
    this._pad = []; this._repeat = 0; this._confirm = false;
    addEventListener('keydown', (e) => this._key(e), true);
  }

  get isOpen() { return !!this.screen; }

  // ------------------------------------------------------------------ open / close
  open(screen, tab) {
    const g = this.g;
    if (!this.screen) { this._wasLocked = !!document.pointerLockElement; g.input.releaseLock(); this._pad = heldPads(); }   // a button already down (the Start that opened it) is not a new press
    if (this.screen && screen !== this.screen) this.stack.push(this.screen);
    this.screen = screen; this.tab = tab || this.tab;
    g.input.enabled = false;
    if (screen !== 'title') g.paused = true;
    if (g.touch) g.touch.setMode('off');
    g.hud.setPlaying(false);
    if (g.encounters) g.encounters.dlg.root.style.visibility = 'hidden';
    this.root.classList.add('on');
    this._render();
  }

  back() {
    if (this._confirm) { this._confirm = false; this._render(); return; }
    if (this.stack.length) { this.screen = this.stack.pop(); this._render(); return; }
    if (this.screen === 'title') return;
    this.close();
  }

  close() {
    const g = this.g;
    this.screen = null; this.stack = []; this._confirm = false;
    this.root.classList.remove('on', 'sheet-open'); this.host.innerHTML = '';
    g.paused = false; g.input.enabled = !g.cine; g.input._pressed.clear(); g.input._padPrev = heldPads();
    for (const k of ['menuPressed', 'attackPressed', 'heavyPressed', 'jumpPressed', 'interactPressed', 'dodgePressed', 'writePressed', 'armPressed', 'wavePressed', 'crouchPressed']) g.input[k] = false;   // nothing from before the menu carries into play   // nor the A that closed it, in play
    // the button that closed the menu must not also act in the game
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) if (p) g.input._padPrev[p.index] = p.buttons.map((x) => x.pressed || x.value > 0.5);
    g.hud.setPlaying(true);
    if (g.touch) g.touch.setMode('play');
    if (g.encounters) g.encounters.dlg.root.style.visibility = '';
    if (this._wasLocked) g.input.requestLock();
  }

  // ------------------------------------------------------------------ screens
  _render() {
    const s = this.screen, sheet = s === 'settings' || s === 'controls' || s === 'journal' || s === 'sandbox' || s === 'report' || s === 'saves';
    this.root.classList.toggle('sheet-open', sheet);
    if (s === 'title') this._title();
    else if (s === 'pause') this._pause();
    else if (s === 'settings') this._settings();
    else if (s === 'controls') this._controls();
    else if (s === 'journal') this._journal();
    else if (s === 'sandbox') this._sandbox();
    else if (s === 'end') this._end();
    else if (s === 'report') this._report();
    else if (s === 'saves') this._saves();
    this._collect();
  }

  _btn(label, act, note = '') { return `<button class="uw-btn" data-nav data-act="${act}">${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</button>`; }

  _title() {
    const remembered = (() => { try { return !!localStorage.getItem('unwritten.hollowfolk.v1'); } catch (e) { return false; } })();
    const d = this.g.input.lastDevice;
    this.host.innerHTML = strataSVG() + `<div class="uw-col">
      <div class="eyebrow">Genesis Build 001</div>
      <h1>THE<br>UNWRITTEN<small>THE FIRST STRATUM</small></h1>
      <div class="uw-strata"></div>
      <p class="tag">The world is accumulated time. You are accumulated memory.</p>
      <nav>${this._btn(remembered ? 'Wake again' : 'Wake', 'begin', remembered ? (this.g.whereabouts.title ? `at ${this.g.whereabouts.title}` : 'the Hollow remembers you') : 'a new telling')}${this._btn('Sandbox', 'sandbox-start', 'everyone met, everything open, nothing saved')}${this._btn('Saves', 'saves', `slot ${currentSlot()}`)}${this._btn('Controls', 'controls')}${this._btn('Settings', 'settings')}</nav>
      <div class="foot">${d === 'touch' ? '<span>Best in landscape, with sound</span>' : d === 'gamepad' ? '<span>Ⓐ choose · ⓑ back</span>' : '<span>Enter choose · Esc back</span><span>Sound on</span>'}</div>
    </div>`;
  }

  _pause() {
    const g = this.g, place = g.place ? g.place.title : 'The First Stratum';
    const conf = this._confirm;
    this.host.innerHTML = `<div class="uw-col">
      <div class="eyebrow">Paused</div>
      <h2>${esc(place)}</h2>
      <div class="where">${esc(g.place ? g.place.subNow || g.place.sub : '')}</div>
      ${this._threadHtml()}
      <div class="uw-strata"></div>
      <nav>${conf ? `<p class="uw-confirm">Everything is forgotten: every name, every memory, everything you have done and found. The Hollowfolk will be strangers again, and you will wake in the chamber.</p>${this._btn('Start over', 'forget-yes')}${this._btn('Keep it all', 'forget-no')}`
        : this._btn('Resume', 'resume') + (g.sandbox ? this._btn('Sandbox', 'sandbox', 'time, places, their stories, the ending') : '') + this._btn('Journal', 'journal', g.journalNew ? 'new' : '') + (g.sandbox ? '' : this._btn('Saves', 'saves', `slot ${currentSlot()}, a code to carry it`)) + this._btn('Controls', 'controls') + this._btn('Settings', 'settings') + this._btn('Laboratory', 'lab', 'tune the graphics')
          + (g.sandbox ? '' : this._btn('Playtest notes', 'report', 'how this run went, to copy and send'))
          + (g.sandbox ? this._btn('Leave the sandbox', 'title', 'back to the title') : this._btn('Start over…', 'forget'))}</nav>
    </div>`;
  }

  _threadHtml() {
    const J = this.g.journey; if (!J || J.off) return '';
    const W = J.where(); if (!W.step) return `<div class="thread"><b>The First Stratum</b><span>Written. The rest is yours to walk.</span></div>`;
    const A = `${ACTS[W.i].n} \u00b7 ${ACTS[W.i].title}`;
    return `<div class="thread"><b>${A}</b><span>${esc(W.step.text)}</span><i>${esc(W.step.hint)}</i></div>`;
  }

  /** A plain-text record of this run for a tester to send back. */
  _report() {
    const txt = this.g.journey.report();
    this._sheet('Playtest notes', null, `<p class="jn-more" style="margin-top:0">Thank you for playing. Copy this and send it back with anything you noticed: where you got lost, what you liked, what broke.</p>
      <div class="sb-row" style="margin:10px 0 14px">${'<button class="sb-b" data-nav data-act="report-copy">Copy to clipboard<small>then paste it into a message</small></button>'}</div>
      <pre class="uw-report">${esc(txt)}</pre>`);
  }

  /** Saves: three slots, and a code to carry one to another device. */
  _saves() {
    const cur = currentSlot(), b = (act, label, note = '', on = false) => `<button class="sb-b${on ? ' on' : ''}" data-nav data-act="${act}">${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</button>`;
    let rows = '';
    for (let n = 1; n <= SLOTS; n++) {
      const S = summary(n), here = n === cur;
      const what = S ? `${S.name || 'Not yet named'} \u00b7 ${S.ended ? 'the ending reached' : `${S.steps} of ${STEPS} steps`} \u00b7 ${S.mins} min` : 'Empty';
      const del = this._delSlot === n;
      rows += `<div class="sv${here ? ' cur' : ''}"><h4 class="uw-label">Slot ${n}${here ? ' \u00b7 playing' : ''}</h4><p>${esc(what)}</p><div class="sb-row">`
        + (here ? '' : b(`sv-use:${n}`, S ? 'Play this slot' : 'Start here', 'the page reloads'))
        + (S ? b(`sv-copy:${n}`, 'Copy save code', 'to carry it elsewhere') : '')
        + b(`sv-load:${n}`, 'Load a code here', S ? 'replaces this slot' : '')
        + (S ? (del ? b(`sv-del-yes:${n}`, 'Forget it all', 'cannot be undone') + b('sv-del-no', 'Keep it') : b(`sv-del:${n}`, 'Forget\u2026')) : '')
        + `</div></div>`;
    }
    this._sheet('Saves', null, `<div class="sb">
      <p>The Hollow remembers you in the slot you are playing, by itself, as you go. A save code is a copy of one slot as text: paste it into the box below, on any device, to carry it there.</p>
      <textarea class="uw-code" spellcheck="false" autocomplete="off" placeholder="A save code goes here: UNW1.\u2026">${esc(this._code || '')}</textarea>
      <p class="sv-msg">${esc(this._codeMsg || '')}</p>
      ${rows}
    </div>`);
  }

  /** The closing card, after the song at the Mouth. */
  _end() {
    const g = this.g, L = g.village ? g.village.lore : null, J = g.journey;
    const names = L ? ['oru', 'brann', 'hann', 'darra', 'umu'].filter((id) => L.names[id]).length : 0;
    const mins = Math.max(1, Math.round(J.playT / 60));
    const row = (k, v) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`;
    this.host.innerHTML = strataSVG() + `<div class="uw-col end">
      <div class="eyebrow">Genesis Build 001 \u00b7 the end</div>
      <h1>THE FIRST<br>STRATUM<small>IS WRITTEN</small></h1>
      <div class="uw-strata"></div>
      <p class="tag">You came out of the Bright Door without a sound, and the Hollow named you for it. At the last line they sang, all of them, and the unfinished things past it stopped to listen. Somewhere under this layer, another is still being written.</p>
      <dl class="uw-stats">
        ${row('Called', L && L.deedName ? `The Silent One, ${L.deedName}` : 'The Silent One')}
        ${row('Your spire name', L ? `${1 + (L.sung || 0)} note${L.sung ? 's' : ''} long` : '\u2014')}
        ${row('Names learned', `${names} of 5`)}
        ${row('Their days seen', String(g.village && g.village.stories ? g.village.stories.count : 0))}
        ${row('Things tried', `${J.tried.size} of ${TRY.length}`)}
        ${row('Time in the stratum', `${mins} minute${mins === 1 ? '' : 's'}`)}
      </dl>
      <nav>${this._btn('Keep walking', 'end-walk', 'the world carries on')}${g.sandbox ? '' : this._btn('Open the sandbox', 'end-sandbox', 'everything open, nothing saved')}${this._btn('Return to the title', 'title')}</nav>
    </div>`;
  }

  /** The sandbox's own sheet: the time of day, places to go, their stories on demand, the ending. */
  _sandbox() {
    const g = this.g, V = g.village, ph = V ? V.phase : 0;
    const b = (act, label, note = '', on = false, extra = '') => `<button class="sb-b${on ? ' on' : ''}" data-nav data-act="${act}"${extra}>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</button>`;
    const TIMES = [[0.02, 'First light', 'Oru sings the day in'], [0.2, 'Morning', 'gardens, the clay pit, chores'], [0.45, 'Midday', 'Oru at the Mouth; the Drafts watch'], [0.78, 'Evening song', 'at the spire'], [0.92, 'Gathering', 'the hearth; rows line up; the Drafts\u2019 class']];
    const near = (a) => Math.abs(((ph - a + 1.5) % 1) - 0.5) < 0.08;
    const GO = ['chamber', 'terrace', 'shelf', 'hollow', 'basin', 'pool', 'bridge', 'dais', 'chimneys', 'ruins', 'arch', 'overlook', 'study', 'stand', 'row', 'gate', 'kolu', 'row18', 'waydown', 'stairmid', 'stairfoot', 'domes', 'round', 'cleft', 'meru', 'brann', 'fallenspire', 'spirefloor', 'pits', 'pithead', 'pitstair', 'bench2', 'pitfloor'];
    const S = V && V.stories;
    let stories = '';
    if (S) for (const A of ARCS) {
      const st = S.S[A.id], k = st.beat % A.beats.length, B = A.beats[k];
      stories += b(`sb-beat:${A.id}`, A.title, `next: ${B.id} \u00b7 ${k + 1} of ${A.beats.length}`);
    }
    this._sheet('Sandbox', null, `<div class="sb">
      <h4 class="uw-label">Time of their day</h4><p>Their day is eight minutes long. Pick a time and they go to what they do then.</p>
      <div class="sb-row">${TIMES.map(([t, l, n]) => b(`sb-time:${t}`, l, n, near(t))).join('')}</div>
      <div class="sb-row" style="margin-top:8px">${[1, 4, 12].map((k) => b(`sb-speed:${k}`, `\u00d7${k}`, k === 1 ? 'normal' : 'faster days', g.timeScale === k)).join('')}</div>
      <h4 class="uw-label">Go to</h4>
      <div class="sb-row">${GO.map((id) => PLACES.find((p) => p.id === id)).filter(Boolean).map((P) => b(`sb-go:${P.id}`, P.title)).join('')}</div>
      <h4 class="uw-label">Go to: the Low Country</h4>
      <div class="sb-row">${PLACES.filter((p) => p.low).map((P) => b(`sb-go:${P.id}`, P.title)).join('')}</div>
      <h4 class="uw-label">Their stories</h4><p>Starts the next part now and puts you beside whoever leads it. Stay near them to see it through.</p>
      <div class="sb-row">${stories}</div>
      <h4 class="uw-label">New: fighting, writing and the Drafts</h4><p>Writing is open everywhere in the sandbox. Raise the writing hand, look where the line should go, and strike. A fight wakes the Drafts by the Mouth to try Focus and the new moves.</p>
      <div class="sb-row">${b('sb-new:ladder', 'The high sherd', 'write a ladder up to it')}${b('sb-new:fight', 'A fight', 'wake the Drafts: try the new moves')}${b('sb-new:gesture', 'A Gesture', 'the quick one; try the parry')}${b('sb-new:hod', 'The hill that walks', 'throw the plumb at a lit joint')}${b('sb-new:plumb', 'The plumb', 'throw it, call it back')}${b('sb-new:sitter', 'The Sitter', 'the large one on the model\'s stand')}${b('sb-new:pose', 'Hold a pose', 'sit for the Drafts; they draw you')}${b('sb-new:bind', 'Bind a Draft', 'write a line through one')}${b('sb-new:finish', 'After the song', 'finish a Draft: write through a held one')}${b('sb-new:oru', 'Show Oru', 'write near Oru, then talk')}${b('sb-new:light', 'Full light', 'enough to write again')}</div>
      <h4 class="uw-label">What stays with him</h4><p>What the four places of the Low Country leave in him: a ring from a turned stroke, a wider heavy, heat off the third blow, and a fourth written line.</p>
      <div class="sb-row">${b('sb-keeps:all', 'All four')}${b('sb-keeps:none', 'None')}</div>
      <h4 class="uw-label">The arm and the body</h4>
      <div class="sb-row">${b('sb-mason', 'The Mason\u2019s Arm', 'for 45 seconds')}${b('sb-mend', 'Mend', 'whole again')}</div>
      <h4 class="uw-label">The ending</h4><p>They all walk out to the Mouth with you, and Oru sings over the last line.</p>
      <div class="sb-row">${b('sb-ending', 'Play the ending', 'from the Mouth')}</div>
    </div>`);
  }

  _sheet(title, tabs, body) {
    const tb = tabs ? `<div class="uw-tabs">${tabs.map(([k, l, dot]) => `<button class="uw-tab${k === this.tab ? ' on' : ''}" data-nav data-tab="${k}">${esc(l)}${dot ? '<span class="uw-dot"></span>' : ''}</button>`).join('')}</div>` : '';
    this.host.innerHTML = `<div class="uw-sheet uw-panel"><header><button class="x" data-nav data-act="back" aria-label="Back">${icon('back', 18)}</button><h3>${esc(title)}</h3>${tb}</header><div class="body uw-scroll">${body}</div></div>`;
  }

  _settings() {
    const c = this.g.config;
    const range = (key, label, note, min, max, step, val, fmt) => `<div class="lab">${label}${note ? `<small>${note}</small>` : ''}</div>
      <div class="uw-range" data-nav data-key="${key}" data-min="${min}" data-max="${max}" data-step="${step}" data-val="${val}" data-fmt="${fmt}"><div class="tr"><div class="fl"></div><div class="th"></div></div><span class="v"></span></div>`;
    const seg = (key, label, note, opts, val) => `<div class="lab">${label}${note ? `<small>${note}</small>` : ''}</div>
      <div class="uw-seg" data-nav data-key="${key}" data-val="${val}">${opts.map(([v, l]) => `<button data-v="${v}" class="${String(v) === String(val) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    this._sheet('Settings', null, `<div class="uw-set">
      <div class="sec uw-label">Sound</div>
      ${range('volume', 'Volume', '', 0, 1, 0.05, c.audio.volume, 'pct')}
      ${range('music', 'Music', 'a slow score that follows where you are', 0, 1, 0.05, c.audio.music ?? 0.6, 'pct')}
      <div class="sec uw-label">Looking</div>
      ${range('sens', 'Look sensitivity', 'mouse, stick and touch', 0.4, 2, 0.05, c.camera.sensitivity, 'x')}
      ${seg('invert', 'Vertical look', '', [[false, 'Normal'], [true, 'Inverted']], c.camera.invertY)}
      ${range('fov', 'Field of view', '', 40, 70, 1, c.camera.fov, 'deg')}
      <div class="sec uw-label">Combat</div>
      ${seg('assist', 'Strike aim', 'a strike turns to the nearest Draft ahead', [[true, 'Assisted'], [false, 'Free']], c.combat.assist)}
      ${seg('harm', 'Blows he takes', 'how hard they land on him; nothing else changes', [['full', 'Full'], ['softer', 'Softer'], ['light', 'Light']], c.combat.harm)}
      ${seg('rumble', 'Controller rumble', '', [[true, 'On'], [false, 'Off']], c.combat.rumble)}
      <div class="sec uw-label">Picture</div>
      ${seg('quality', 'Detail', 'rebuilds the world', [['mobile', 'Light'], ['balanced', 'Balanced'], ['high', 'Full']], c.render.quality)}
      ${seg('post', 'Atmosphere', 'haze, light shafts and colour of each place', [['full', 'Full'], ['light', 'Light'], ['off', 'Off']], c.render.post)}
      ${seg('adaptive', 'Resolution', 'lower it when frames are slow', [[true, 'Adaptive'], [false, 'Fixed']], c.render.adaptive)}
      <div class="sec uw-label">Help</div>
      ${seg('hints', 'First-steps card', '', [[true, 'Show'], [false, 'Hide']], this.g.hintsWanted !== false)}
    </div>`);
    for (const r of this.host.querySelectorAll('.uw-range')) { this._paintRange(r); this._dragRange(r); }
    for (const sg of this.host.querySelectorAll('.uw-seg')) sg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this._setSeg(sg, b.dataset.v); });
  }

  _controls() {
    const dev = this.tab && CONTROLS[this.tab] ? this.tab : this.g.input.lastDevice;
    this.tab = dev;
    const kc = (k) => (k === 'walk away' || k === 'tap' || k === 'left thumb' || k === 'right thumb' || k === 'pinch') ? `<span class="or">${k}</span>` : `<span class="uw-kc${dev === 'gamepad' && k.length === 1 ? ' round' : ''}">${esc(k)}</span>`;
    const body = `<div class="uw-ctl">${CONTROLS[dev].map(([h, rows]) => `<h4 class="uw-label">${h}</h4>${rows.map(([ks, v]) => `<div class="r"><span class="k">${ks.map(kc).join('')}</span><span>${esc(v)}</span></div>`).join('')}`).join('')}</div>`;
    this._sheet('Controls', [['keyboard', 'Keyboard'], ['gamepad', 'Controller'], ['touch', 'Touch']], body);
  }

  _journal() {
    const tabs = this.journal.tabs();
    if (!tabs.some((t) => t[0] === this.tab)) this.tab = tabs[0][0];
    this._sheet('Journal', tabs.map(([k, l]) => [k, l, this.journal.isNew(k)]), this.journal.render(this.tab));
    this.journal.seen(this.tab);
    this.journal.bind(this.host.querySelector('.body'), () => this._collect());
    this.g.journalNew = this.journal.anyNew(); if (!this.g.journalNew) this.g.hud.journalSeen();
  }

  // ------------------------------------------------------------------ controls inside screens
  _paintRange(r) {
    const min = +r.dataset.min, max = +r.dataset.max, v = +r.dataset.val, f = (v - min) / (max - min);
    r.querySelector('.fl').style.width = `${f * 100}%`; r.querySelector('.th').style.left = `${f * 100}%`;
    const fmt = r.dataset.fmt;
    r.querySelector('.v').textContent = fmt === 'pct' ? `${Math.round(v * 100)}%` : fmt === 'deg' ? `${Math.round(v)}°` : `${v.toFixed(2)}×`;
  }
  _dragRange(r) {
    const set = (e) => {
      const tr = r.querySelector('.tr').getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - tr.left) / tr.width));
      const min = +r.dataset.min, max = +r.dataset.max, st = +r.dataset.step;
      this._setRange(r, Math.round((min + f * (max - min)) / st) * st);
    };
    r.addEventListener('pointerdown', (e) => { e.preventDefault(); try { r.setPointerCapture(e.pointerId); } catch (_) { /* */ } set(e); r._drag = true; });
    r.addEventListener('pointermove', (e) => { if (r._drag) set(e); });
    r.addEventListener('pointerup', () => { r._drag = false; });
  }
  _setRange(r, v) {
    v = Math.max(+r.dataset.min, Math.min(+r.dataset.max, v));
    r.dataset.val = v; this._paintRange(r);
    const c = this.g.config, k = r.dataset.key;
    if (k === 'volume') c.audio.volume = v; else if (k === 'music') c.audio.music = v; else if (k === 'sens') c.camera.sensitivity = v; else if (k === 'fov') c.camera.fov = v;
    this.g.applyConfig(); this._save();
  }
  _setSeg(sg, raw) {
    const v = raw === 'true' ? true : raw === 'false' ? false : raw;
    sg.dataset.val = raw; for (const b of sg.querySelectorAll('button')) b.classList.toggle('on', b.dataset.v === raw);
    const g = this.g, c = g.config, k = sg.dataset.key;
    if (k === 'invert') c.camera.invertY = v;
    else if (k === 'assist') c.combat.assist = v;
    else if (k === 'rumble') c.combat.rumble = v;
    else if (k === 'harm') c.combat.harm = v;
    else if (k === 'adaptive') c.render.adaptive = v;
    else if (k === 'post') c.render.post = v;
    else if (k === 'hints') { g.hintsWanted = v; try { localStorage.setItem('unwritten.hints', v ? '1' : '0'); } catch (e) { /* */ } }
    else if (k === 'quality' && c.render.quality !== v) { c.render.quality = v; g.rebuildWorld(); }
    g.applyConfig(); this._save();
  }
  _save() { clearTimeout(this._saveT); this._saveT = setTimeout(() => { try { localStorage.setItem('unwritten.config', JSON.stringify(this.g.config)); } catch (e) { /* storage unavailable */ } }, 300); }

  // ------------------------------------------------------------------ actions and navigation
  _collect() {
    this.nav = [...this.host.querySelectorAll('[data-nav]')];
    for (const el of this.nav) {
      if (el._bound) continue; el._bound = true;
      el.addEventListener('click', (e) => { if (el.classList.contains('uw-range') || el.classList.contains('uw-seg')) return; e.preventDefault(); this._activate(el); });
      el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this._setFocus(this.nav.indexOf(el), false); });
    }
    const first = this.nav.findIndex((el) => el.matches('.uw-btn, .uw-tab.on, .jn-person.on'));
    this._setFocus(first >= 0 ? first : 0, false);
  }
  _setFocus(i, scroll = true) {
    if (!this.nav.length) return;
    this.focus = (i + this.nav.length) % this.nav.length;
    this.nav.forEach((el, j) => el.classList.toggle('focus', j === this.focus && this._kbd));
    if (scroll && this.nav[this.focus].scrollIntoView) this.nav[this.focus].scrollIntoView({ block: 'nearest' });
  }
  _activate(el) {
    const g = this.g;
    if (el.dataset.tab) { this.tab = el.dataset.tab; this._render(); return; }
    if (el.dataset.person) { this.journal.person = el.dataset.person; this._render(); return; }
    const a = el.dataset.act; if (!a) return;
    if (a === 'back') return this.back();
    if (a === 'begin') { g.sound.unlock(); this.close(); g.begin(); return; }
    if (a === 'resume') return this.close();
    if (a === 'settings' || a === 'controls' || a === 'journal') { this.tab = a === 'controls' ? g.input.lastDevice : a === 'journal' ? null : this.tab; return this.open(a); }
    if (a === 'lab') { this.close(); g.toggleLab(); return; }
    if (a === 'forget') { this._confirm = true; this._render(); return; }
    if (a === 'forget-no') { this._confirm = false; this._render(); return; }
    if (a === 'sandbox-start') { g.sound.unlock(); g.enterSandbox(); return; }
    if (a === 'sandbox') return this.open('sandbox');
    if (a === 'report') return this.open('report');
    if (a === 'saves') { this._code = ''; this._codeMsg = ''; this._delSlot = 0; return this.open('saves'); }
    if (a.startsWith('sv-')) return this._saveAct(a, el);
    if (a === 'report-copy') {
      const txt = g.journey.report(), done = () => { el.innerHTML = 'Copied<small>paste it into a message</small>'; };
      try { navigator.clipboard.writeText(txt).then(done, () => this._selectReport()); } catch (e) { this._selectReport(); }
      return;
    }
    if (a === 'title') { try { location.reload(); } catch (e) { /* */ } return; }
    if (a === 'end-walk') { this.close(); g.afterEnding(); return; }
    if (a === 'end-sandbox') { this.close(); g.afterEnding(); g.enterSandbox(); return; }
    if (a.startsWith('sb-')) { const [k, v] = a.split(':'); this.close(); g.sandboxDo(k, v); return; }
    if (a === 'forget-yes') {
      try { clearSlot(currentSlot()); } catch (e) { /* */ }
      if (g.village) g.village.save = () => {};
      try { location.reload(); } catch (e) { /* */ }
      return;
    }
  }
  async _saveAct(a, el) {
    const [k, v] = a.split(':'), n = +v, ta = this.host.querySelector('.uw-code');
    const msg = (t) => { this._codeMsg = t; const m = this.host.querySelector('.sv-msg'); if (m) m.textContent = t; };
    if (k === 'sv-use') { if (this.g.village) this.g.village.save(); useSlot(n); return; }
    if (k === 'sv-del') { this._delSlot = n; this._render(); return; }
    if (k === 'sv-del-no') { this._delSlot = 0; this._render(); return; }
    if (k === 'sv-del-yes') {
      this._delSlot = 0;
      if (n === currentSlot()) { if (this.g.village) this.g.village.save = () => {}; clearSlot(n); location.reload(); return; }
      clearSlot(n); this._render(); return;
    }
    if (k === 'sv-copy') {
      if (n === currentSlot() && this.g.village) this.g.village.save();
      const code = await exportSlot(n);
      this._code = code; if (ta) ta.value = code;
      try { await navigator.clipboard.writeText(code); msg(`Slot ${n} copied (${code.length} characters). Paste it into the same box on another device.`); }
      catch (e) { if (ta) { ta.focus(); ta.select(); } msg(`Slot ${n} is in the box below: select it all and copy it.`); }
      return;
    }
    if (k === 'sv-load') {
      const code = ta ? ta.value.trim() : '';
      if (!code) { msg('Paste a save code into the box first.'); if (ta) ta.focus(); return; }
      try {
        if (n === currentSlot() && this.g.village) this.g.village.save = () => {};
        await importSlot(n, code);
        msg('Loaded.'); useSlot(n);
      } catch (e) { msg(e.message || 'That code could not be read.'); }
    }
  }
  _selectReport() { const pre = this.host.querySelector('.uw-report'); if (!pre) return; const r = document.createRange(); r.selectNodeContents(pre); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
  _tabStep(d) {
    const tabs = [...this.host.querySelectorAll('.uw-tab')]; if (!tabs.length) return;
    const i = tabs.findIndex((t) => t.classList.contains('on'));
    this.tab = tabs[(i + d + tabs.length) % tabs.length].dataset.tab; this._render();
  }
  _adjust(d) {
    const el = this.nav[this.focus]; if (!el) return false;
    if (el.classList.contains('uw-range')) { this._setRange(el, +el.dataset.val + d * +el.dataset.step); return true; }
    if (el.classList.contains('uw-seg')) {
      const bs = [...el.querySelectorAll('button')], i = bs.findIndex((b) => b.classList.contains('on'));
      const n = bs[Math.max(0, Math.min(bs.length - 1, i + d))]; if (n && n !== bs[i]) this._setSeg(el, n.dataset.v); return true;
    }
    if (el.classList.contains('uw-tab')) { this._tabStep(d); return true; }
    if (el.classList.contains('sb-b')) { this._move(d); return true; }   // rows of buttons: left and right step along them
    return false;
  }
  _move(d) { this._kbd = true; this._setFocus(this.focus + d); }
  /** Up and down: to the next row on the screen, the nearest thing in it (a sheet of buttons is many to a row);
   *  off the end it goes round, as _move does. */
  _moveV(d) {
    const cur = this.nav[this.focus]; if (!cur || !cur.getBoundingClientRect || !cur.classList.contains('sb-b') && !(this.nav[this.focus + d] && this.nav[this.focus + d].classList.contains('sb-b'))) { this._move(d); return; }
    const a = cur.getBoundingClientRect(), ax = (a.left + a.right) / 2, ay = (a.top + a.bottom) / 2; let row = Infinity, best = -1, bx = Infinity;
    const at = this.nav.map((el) => { const r = el.getBoundingClientRect(); return { x: (r.left + r.right) / 2, dy: ((r.top + r.bottom) / 2 - ay) * d, h: r.height }; });
    for (const q of at) if (q.dy > Math.max(6, a.height * 0.4)) row = Math.min(row, q.dy);
    at.forEach((q, i) => { if (q.dy > Math.max(6, a.height * 0.4) && q.dy < row + 10 && Math.abs(q.x - ax) < bx) { bx = Math.abs(q.x - ax); best = i; } });
    this._kbd = true; this._setFocus(best >= 0 ? best : d > 0 ? 0 : this.nav.length - 1);
  }

  _key(e) {
    const g = this.g;
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && e.code !== 'Escape') return;   // typing a save code
    if (!this.screen) {
      if (!g.started) return;
      if (e.code === 'Tab') { e.preventDefault(); this.open('journal'); }
      return;
    }
    const k = e.code;
    if (/Arrow|Key[WASD]|Tab|Enter|Space|Escape|Backspace|KeyQ|KeyE/.test(k)) { e.preventDefault(); e.stopPropagation(); }
    if (k === 'ArrowDown' || k === 'KeyS') this._moveV(1);
    else if (k === 'ArrowUp' || k === 'KeyW') this._moveV(-1);
    else if (k === 'ArrowLeft' || k === 'KeyA') { this._kbd = true; this._adjust(-1); }
    else if (k === 'ArrowRight' || k === 'KeyD') { this._kbd = true; this._adjust(1); }
    else if (k === 'KeyQ') this._tabStep(-1);
    else if (k === 'KeyE' || k === 'Tab') { if (this.screen === 'journal' && k === 'Tab' && !e.shiftKey && !this.stack.length) this.close(); else this._tabStep(e.shiftKey ? -1 : 1); }
    else if (k === 'Enter' || k === 'Space') { const el = this.nav[this.focus]; if (el) this._activate(el); }
    else if (k === 'Escape' || k === 'Backspace') { if (this.screen === 'end') return; if (this.screen === 'pause' && !this._confirm) this.close(); else this.back(); }
  }

  /** Gamepad navigation (polled; play input is off while a menu is open). */
  update(dt) {
    if (!this.screen) return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad || !pad.connected) continue;
      const b = (i) => !!(pad.buttons[i] && pad.buttons[i].pressed), prev = this._pad[pad.index] || [];
      const edge = (i) => b(i) && !prev[i];
      const ay = pad.axes[1] || 0, ax = pad.axes[0] || 0;
      const up = b(12) || ay < -0.55, down = b(13) || ay > 0.55, left = b(14) || ax < -0.55, right = b(15) || ax > 0.55;
      const dir = up ? 'u' : down ? 'd' : left ? 'l' : right ? 'r' : '';
      if (dir) { this._kbd = true; this._repeat -= dt; if (dir !== this._dir || this._repeat <= 0) { this._repeat = dir === this._dir ? 0.12 : 0.38; if (dir === 'u') this._moveV(-1); else if (dir === 'd') this._moveV(1); else this._adjust(dir === 'l' ? -1 : 1); } }
      this._dir = dir;
      if (edge(0)) { const el = this.nav[this.focus]; if (el) this._activate(el); }
      else if (edge(1)) { if (this.screen === 'end') { /* choose */ } else if (this.screen === 'pause' && !this._confirm) this.close(); else this.back(); }
      else if (edge(9)) { if (this.screen !== 'title' && this.screen !== 'end') this.close(); }
      else if (edge(4)) this._tabStep(-1);
      else if (edge(5)) this._tabStep(1);
      this._pad[pad.index] = pad.buttons.map((x) => x.pressed);
    }
  }
}
