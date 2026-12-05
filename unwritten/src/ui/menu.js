// Menus: the title screen, the pause menu, and the sheets they open (settings, controls, the
// journal). Everything is reachable by touch, mouse, keyboard (arrows / WASD, Enter, Esc, Tab) and
// gamepad (d-pad or stick, A, B, LB / RB for tabs, Start). While a menu is open the game either idles
// behind it (title) or stops (pause), and play input is off.

import { style, icon, esc } from './theme.js';
import { Journal } from './journal.js';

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
.uw-col h1 { margin: 0; font: 400 clamp(30px, 5.4vw, 54px)/1.02 var(--uw-serif); letter-spacing: 0.2em; }
.uw-col h1 small { display: block; font-size: max(12px, 0.3em); letter-spacing: 0.46em; margin-top: 14px; color: var(--uw-amber); white-space: nowrap; }
.uw-col .uw-strata { width: 86%; margin: 18px 0 14px; background-position: 0 0, 0 3px, 0 6px; }
.uw-col .tag { font: italic 400 15px/1.5 var(--uw-serif); color: var(--uw-ivory-dim); margin: 0 0 22px; max-width: 330px; }
.uw-col nav { display: flex; flex-direction: column; margin-left: -16px; }
.uw-col nav .uw-btn small { margin-left: 14px; }
.uw-col .foot { margin-top: 26px; font: 400 12px/1.5 var(--uw-sans); letter-spacing: 0.06em; color: var(--uw-ivory-dim); display: flex; gap: 14px; flex-wrap: wrap; }
.uw-col .foot span { display: inline-flex; gap: 6px; align-items: center; }
.uw-col h2 { margin: 0 0 4px; font: 400 26px/1.1 var(--uw-serif); letter-spacing: 0.24em; text-transform: uppercase; }
.uw-col .where { font: italic 400 15px/1.4 var(--uw-serif); color: var(--uw-ivory-dim); }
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

.uw-confirm { margin: 6px 0 0 16px; font: italic 400 14px/1.45 var(--uw-serif); color: var(--uw-ivory-dim); max-width: 320px; }
`;

const CONTROLS = {
  keyboard: [
    ['Moving', [[['W', 'A', 'S', 'D'], 'move'], [['Mouse'], 'look'], [['Wheel'], 'zoom'], [['Shift'], 'sprint (hold)'], [['X'], 'walk / run'], [['Space'], 'jump · climb a ledge'], [['C'], 'crouch'], [['Q', 'RMB'], 'dodge']]],
    ['Acting', [[['LMB', 'J'], 'strike (three in a row)'], [['E'], 'interact · reach · listen'], [['R'], 'become a wave of light · return'], [['G'], 'ray arm on / off · strike fires']]],
    ['Talking', [[['1', '2', '3', '4'], 'answer'], [['walk away'], 'leave the conversation']]],
    ['Menus', [[['Esc'], 'pause'], [['Tab'], 'journal'], [['H'], 'first-steps card'], [['L'], 'laboratory']]],
  ],
  gamepad: [
    ['Moving', [[['L'], 'move (push further to run)'], [['R'], 'look'], [['▲', '▼'], 'zoom'], [['LB', 'L3'], 'sprint (hold)'], [['A'], 'jump · climb a ledge'], [['R3'], 'crouch'], [['B'], 'dodge']]],
    ['Acting', [[['X', 'RT'], 'strike (three in a row)'], [['Y'], 'interact · reach · listen'], [['◀', '⧉'], 'become a wave of light · return'], [['▶'], 'ray arm on / off · strike fires']]],
    ['Talking', [[['A', 'X', 'Y', 'B'], 'answer (while choices are open)']]],
    ['Menus', [[['☰'], 'pause · journal · settings'], [['LB', 'RB'], 'change tab'], [['B'], 'back']]],
  ],
  touch: [
    ['Moving', [[['left thumb'], 'move: anywhere on the left, push past the ring to run'], [['right thumb'], 'look: drag anywhere else'], [['pinch'], 'zoom'], [['Jump'], 'jump · climb a ledge'], [['Crouch'], 'crouch'], [['Dodge'], 'dodge']]],
    ['Acting', [[['Strike'], 'strike (three in a row)'], [['Reach'], 'appears, lit, when something is in reach'], [['Wave'], 'become a wave of light · tap again to return'], [['Ray'], 'ray arm on / off · Strike becomes Fire']]],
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
    if (!this.screen) { this._wasLocked = !!document.pointerLockElement; g.input.releaseLock(); }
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
    g.paused = false; g.input.enabled = true; g.input._pressed.clear();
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
    const s = this.screen, sheet = s === 'settings' || s === 'controls' || s === 'journal';
    this.root.classList.toggle('sheet-open', sheet);
    if (s === 'title') this._title();
    else if (s === 'pause') this._pause();
    else if (s === 'settings') this._settings();
    else if (s === 'controls') this._controls();
    else if (s === 'journal') this._journal();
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
      <nav>${this._btn(remembered ? 'Wake again' : 'Wake', 'begin', remembered ? 'the Hollow remembers you' : '')}${this._btn('Controls', 'controls')}${this._btn('Settings', 'settings')}</nav>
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
      <div class="uw-strata"></div>
      <nav>${conf ? `<p class="uw-confirm">The Hollowfolk will forget you: every name, every memory, everything you have done there. They will be strangers again.</p>${this._btn('Forget', 'forget-yes')}${this._btn('Keep their memories', 'forget-no')}`
        : this._btn('Resume', 'resume') + this._btn('Journal', 'journal', g.journalNew ? 'new' : '') + this._btn('Controls', 'controls') + this._btn('Settings', 'settings') + this._btn('Laboratory', 'lab', 'tune the graphics') + this._btn('Forget the Hollow…', 'forget')}</nav>
    </div>`;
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
      <div class="sec uw-label">Looking</div>
      ${range('sens', 'Look sensitivity', 'mouse, stick and touch', 0.4, 2, 0.05, c.camera.sensitivity, 'x')}
      ${seg('invert', 'Vertical look', '', [[false, 'Normal'], [true, 'Inverted']], c.camera.invertY)}
      ${range('fov', 'Field of view', '', 40, 70, 1, c.camera.fov, 'deg')}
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
    if (k === 'volume') c.audio.volume = v; else if (k === 'sens') c.camera.sensitivity = v; else if (k === 'fov') c.camera.fov = v;
    this.g.applyConfig(); this._save();
  }
  _setSeg(sg, raw) {
    const v = raw === 'true' ? true : raw === 'false' ? false : raw;
    sg.dataset.val = raw; for (const b of sg.querySelectorAll('button')) b.classList.toggle('on', b.dataset.v === raw);
    const g = this.g, c = g.config, k = sg.dataset.key;
    if (k === 'invert') c.camera.invertY = v;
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
    if (a === 'forget-yes') { this._confirm = false; if (g.village) { g.village.forget(); g.village.save && g.village.save(); } if (g.encounters) { const E = g.encounters; E.script = null; E.wait = null; E.speaker = null; E.dlg.clear(); E.release(); E.cooldown = 3; } this.journal.reset(); this.close(); g.hud.toast('Forgotten', 'The Hollow does not know you.', 4); }
  }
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
    return false;
  }
  _move(d) { this._kbd = true; this._setFocus(this.focus + d); }

  _key(e) {
    const g = this.g;
    if (!this.screen) {
      if (!g.started) return;
      if (e.code === 'Tab') { e.preventDefault(); this.open('journal'); }
      return;
    }
    const k = e.code;
    if (/Arrow|Key[WASD]|Tab|Enter|Space|Escape|Backspace|KeyQ|KeyE/.test(k)) { e.preventDefault(); e.stopPropagation(); }
    if (k === 'ArrowDown' || k === 'KeyS') this._move(1);
    else if (k === 'ArrowUp' || k === 'KeyW') this._move(-1);
    else if (k === 'ArrowLeft' || k === 'KeyA') { this._kbd = true; this._adjust(-1); }
    else if (k === 'ArrowRight' || k === 'KeyD') { this._kbd = true; this._adjust(1); }
    else if (k === 'KeyQ') this._tabStep(-1);
    else if (k === 'KeyE' || k === 'Tab') { if (this.screen === 'journal' && k === 'Tab' && !e.shiftKey && !this.stack.length) this.close(); else this._tabStep(e.shiftKey ? -1 : 1); }
    else if (k === 'Enter' || k === 'Space') { const el = this.nav[this.focus]; if (el) this._activate(el); }
    else if (k === 'Escape' || k === 'Backspace') { if (this.screen === 'pause' && !this._confirm) this.close(); else this.back(); }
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
      if (dir) { this._kbd = true; this._repeat -= dt; if (dir !== this._dir || this._repeat <= 0) { this._repeat = dir === this._dir ? 0.12 : 0.38; if (dir === 'u') this._move(-1); else if (dir === 'd') this._move(1); else this._adjust(dir === 'l' ? -1 : 1); } }
      this._dir = dir;
      if (edge(0)) { const el = this.nav[this.focus]; if (el) this._activate(el); }
      else if (edge(1)) { if (this.screen === 'pause' && !this._confirm) this.close(); else this.back(); }
      else if (edge(9)) { if (this.screen !== 'title') this.close(); }
      else if (edge(4)) this._tabStep(-1);
      else if (edge(5)) this._tabStep(1);
      this._pad[pad.index] = pad.buttons.map((x) => x.pressed);
    }
  }
}
