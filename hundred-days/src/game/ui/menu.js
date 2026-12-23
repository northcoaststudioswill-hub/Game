/**
 * Title and pause: one element (#menu), two faces. On the title the plaza lives on behind a slow
 * camera, at the hour the lamps are lit; paused, it stands still and dimmed. Both lead to the same
 * pages: settings in tabs, controls, playtest. Everything is reachable by pad, keyboard and mouse.
 */
import * as THREE from 'three';
import { drawDial } from './icons.js';
import { prefs, setPref, calm } from './prefs.js';
import { navigate, setFocus, follow, controls } from './nav.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];

/** "Label: value" as text, label left and value right to the eye. */
export function setRow(el, label, value) { if (typeof el === 'string') el = $(el); if (!el) return; el.innerHTML = `<span>${label}<i class="sr">: </i></span><b>${value}</b>`; }

export class Menu {
  /** act: { resume, toTitle, jump, ... } supplied by game.js through the ids it wires itself */
  constructor(game, ui) {
    this.game = game; this.ui = ui; this.el = $('#menu'); this.page = null; this.back = null; this.t = 0;
    this._dir = new THREE.Vector3(); this.el.tabIndex = -1;
    follow(this.el); follow($('#ending')); follow($('#dialog'));
    $$('#mMain [data-page]').forEach((b) => (b.onclick = () => this.open(b.dataset.page, b)));
    $$('#menu .tabs [data-tab]').forEach((b) => (b.onclick = () => this.tab(b.closest('[data-pg]'), b.dataset.tab)));
    $('#mBack').onclick = () => this.close();
    const cycle = (id, label, key, vals) => { const el = $(id), show = () => setRow(el, label, vals.find((v) => v[0] === prefs[key])?.[1] || vals[0][1]); el.onclick = () => { setPref(key, vals[(vals.findIndex((v) => v[0] === prefs[key]) + 1) % vals.length][0]); show(); }; show(); };
    cycle('#textSize', 'Text size', 'text', [['normal', 'normal'], ['large', 'large'], ['largest', 'largest']]);
    cycle('#speechMode', 'Speech', 'speech', [['typed', 'at reading pace'], ['instant', 'all at once']]);
    cycle('#motionMode', 'Interface motion', 'motion', [['auto', 'as the system asks'], ['reduced', 'reduced'], ['full', 'full']]);
    cycle('#hudMode', 'Heads-up display', 'hud', [['quiet', 'quiet'], ['always', 'always shown']]);
    // volumes: left and right on the pad, a drag with the mouse
    const shows = [['#volume', 'Volume', 'volume', 'setVolume'], ['#volMusic', 'Music', 'music', 'setMusic'], ['#volFx', 'Effects and voices', 'effects', 'setEffects']].map(([id, label, key, set]) => {
      const vol = $(id), S = () => game.sound, show = () => { if (!S()) return; const p = Math.round(S()[key] * 100); vol.innerHTML = `<span>${label}<i class="sr">: </i></span><em><u style="width:${p}%"></u></em><b>${p}%</b>`; };
      vol._step = (d) => { S()[set](Math.round((S()[key] + d * 0.1) * 10) / 10); show(); };
      vol.onclick = () => {};
      const drag = (e) => { const r = vol.querySelector('em').getBoundingClientRect(); if (e.clientX > r.left - 12) { S()[set](Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 20) / 20); show(); } };
      vol.addEventListener('pointerdown', (e) => { drag(e); vol.setPointerCapture(e.pointerId); }); vol.addEventListener('pointermove', (e) => { if (e.buttons) drag(e); }); return show;
    });
    this.showVolume = () => shows.forEach((f) => f());
  }
  get isOpen() { return !this.el.hidden; }
  get title() { return this.isOpen && this.el.dataset.mode === 'title'; }

  /** mode: title | pause. info: { day, clock, left, resume, canErase } */
  show(mode, info) {
    const el = this.el; el.hidden = false; el.dataset.mode = mode; this.close(true); this.t = 0;
    $('#resume').textContent = info.resume; $('#newGame').hidden = !info.canErase; $('#toTitle').hidden = mode === 'title';
    $('#pauseLine').innerHTML = mode === 'title' ? '' : `<b>Day ${info.day}</b><span>${info.clock}</span><span>${info.left} days of wind left</span>`;
    const c = $('#menu .tt canvas'); drawDial(c, { px: c.clientWidth || 300, frac: info.left / 100, thin: true });
    this.showVolume(); setFocus(el, $('#resume'));
  }
  hide() { this.el.hidden = true; this.close(true); this.el.querySelectorAll('.padfocus').forEach((e) => e.classList.remove('padfocus')); document.activeElement?.blur?.(); }

  open(page, from) {
    this.page = page; this.back = from; this.el.dataset.page = page; $('#mPanel').hidden = false;
    $$('#mPanel [data-pg]').forEach((p) => (p.hidden = p.dataset.pg !== page));
    const pg = $(`#mPanel [data-pg="${page}"]`); $('#mTitle').textContent = pg.dataset.name;
    $$('#mMain [data-page]').forEach((b) => b.classList.toggle('on', b === from));
    if (pg.querySelector('.tabs')) this.tab(pg, pg._tab || pg.querySelector('.tabs [data-tab]').dataset.tab, true);
    $('#mPanel .mbody').scrollTop = 0; this._first(pg);
  }
  _first(pg) { const els = controls(pg).filter((e) => !e.closest('.tabs')); setFocus(this.el, els[0] || $('#mBack')); }
  tab(pg, id, quiet) {
    pg._tab = id; pg.querySelectorAll('.tabs [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === id));
    pg.querySelectorAll('[data-of]').forEach((d) => (d.hidden = d.dataset.of !== id)); pg.querySelector(`[data-of="${id}"]`)?._shown?.();
    $('#mPanel .mbody').scrollTop = 0; if (!quiet) { this.game.sound.ui?.('page'); if (this.game.input.mode !== 'touch') this._first(pg); }
  }
  close(quiet) {
    if (!this.page) return false;
    this.page = null; delete this.el.dataset.page; $('#mPanel').hidden = true; $$('#mMain [data-page]').forEach((b) => b.classList.remove('on'));
    if (!quiet) { setFocus(this.el, this.back || $('#resume')); this.game.sound.ui?.('back'); }
    return true;
  }

  /** Buttons while it is open. leave() resumes the game. */
  input(I, leave) {
    const S = (k) => this.game.sound.ui?.(k);
    { const n = this.page === 'settings' && $('#mPanel [data-of="controller"]'); if (n && !n.hidden && n._input?.(I)) return; } // the Controller section's own pages (pad/section.js)
    if (I.scroll && this.page) $('#mPanel .mbody').scrollTop += I.scroll;
    if (this.page) {
      const pg = $(`#mPanel [data-pg="${this.page}"]`), tabs = [...pg.querySelectorAll('.tabs [data-tab]')], d = I.pressed.has('tabR') ? 1 : I.pressed.has('tabL') ? -1 : 0;
      if (d && tabs.length) this.tab(pg, tabs[(tabs.findIndex((b) => b.dataset.tab === pg._tab) + d + tabs.length) % tabs.length].dataset.tab);
      // a page of reading has no controls to walk through: the arrows move the page
      if (!controls(pg).some((e) => !e.closest('.tabs'))) for (const [k, s] of [['up', -1], ['down', 1]]) if (I.pressed.has(k)) { const b = $('#mPanel .mbody'), y = b.scrollTop; b.scrollTop += s * 90; if (b.scrollTop !== y || s > 0) I.pressed.delete(k); }
    }
    navigate(this.el, I, S);
    if (I.pressed.has('cancel')) { I.pressed.delete('cancel'); if (!this.close() && !this.title) { S('back'); leave(); } }
  }

  /** The title's camera: a slow sway where two lamps frame the Heartwell and nothing stands in front of it. */
  camera(dt, camera, world, snap) {
    this.t += calm() ? 0 : dt; const t = this.t, tall = innerHeight > innerWidth;
    const a = -0.39 + Math.sin(t * 0.021) * 0.11, r = 11.6 + Math.sin(t * 0.033 + 1) * 1.1, y = 1.55 + (Math.sin(t * 0.027) * 0.5 + 0.5) * 1.1;
    const p = camera.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    camera.lookAt(0, tall ? 1.6 : 2.7, 0); if (!tall) camera.rotateY(0.3);
    const f = camera.userData.fov || 50; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); }
    world.updateFades(dt, p, this._dir.set(0, 2, 0), snap);
  }
}
