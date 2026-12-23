/**
 * The title. The plaza lives on behind a slow camera, at the hour the lamps are lit. Begin, a new game, the settings (the same
 * page the satchel has, settings.js) and the playtest's own page. While a day is running every menu is the satchel's.
 */
import * as THREE from 'three';
import { prefs, setPref, calm } from './prefs.js';
import { navigate, setFocus, follow, controls } from './nav.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];

/** "Label: value" as text, label left and value right to the eye. */
export function setRow(el, label, value) { if (typeof el === 'string') el = $(el); if (!el) return; el.innerHTML = `<span>${label}<i class="sr">: </i></span><b>${value}</b>`; }

export class Menu {
  constructor(game, ui) {
    this.game = game; this.ui = ui; this.el = $('#menu'); this.page = null; this.back = null; this.t = 0;
    this._dir = new THREE.Vector3(); this.el.tabIndex = -1;
    follow(this.el); follow($('#ending')); follow($('#dialog'));
    $$('#mMain [data-page]').forEach((b) => (b.onclick = () => this.open(b.dataset.page, b)));
    $('#mBack').onclick = () => this.close();
    const cycle = (id, label, key, vals) => { const el = $(id), show = () => setRow(el, label, vals.find((v) => v[0] === prefs[key])?.[1] || vals[0][1]), go = (d) => { setPref(key, vals[(Math.max(0, vals.findIndex((v) => v[0] === prefs[key])) + d + vals.length) % vals.length][0]); show(); }; el.onclick = () => go(1); el._step = go; show(); };
    cycle('#textSize', 'Text size', 'text', [['normal', 'normal'], ['large', 'large'], ['largest', 'largest'], ['small', 'small, for a desk']]);
    cycle('#speechMode', 'Speech', 'speech', [['typed', 'at reading pace'], ['instant', 'all at once']]);
    cycle('#motionMode', 'Interface motion', 'motion', [['auto', 'as the system asks'], ['reduced', 'reduced'], ['full', 'full']]);
    cycle('#hudMode', 'On the screen', 'hud', [['quiet', 'what matters now'], ['always', 'everything, always']]);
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
  get title() { return this.isOpen; }

  /** info: { resume, canErase } */
  show(info) {
    const el = this.el; el.hidden = false; this.close(true); this.t = 0; $('#resume').textContent = info.resume; $('#newGame').hidden = !info.canErase;
    this.showVolume(); setFocus(el, $('#resume')); this._foot();
  }
  hide() { this.el.hidden = true; this.close(true); this.el.querySelectorAll('.padfocus').forEach((e) => e.classList.remove('padfocus')); document.activeElement?.blur?.(); }

  get P() { return this.ui.satchel.pages.settings; }
  open(page, from) {
    this.page = page; this.back = from; this.el.dataset.page = page; $('#mPanel').hidden = false; $$('#mPanel [data-pg]').forEach((p) => (p.hidden = p.dataset.pg !== page));
    const pg = $(`#mPanel [data-pg="${page}"]`); $('#mTitle').textContent = pg.dataset.name; $$('#mMain [data-page]').forEach((b) => b.classList.toggle('on', b === from)); this.el.querySelectorAll('#mMain .padfocus').forEach((e) => e.classList.remove('padfocus'));
    if (page === 'settings') { this.P.tab(this.P.at, true); this.P.out(); } else setFocus(this.el, controls(pg)[0]); this._foot();
  }
  close(quiet) {
    if (!this.page) return false;
    this.page = null; delete this.el.dataset.page; $('#mPanel').hidden = true; $$('#mMain [data-page]').forEach((b) => b.classList.remove('on'));
    if (!quiet) { setFocus(this.el, this.back || $('#resume')); this.game.sound.ui?.('back'); } this._foot(); return true;
  }
  _foot() { const I = this.game.input; if (!I) return; const l = this.page === 'settings' ? [['back', this.P.back() || 'Back to the title'], ...this.P.foot()] : this.page ? [['back', 'Back to the title'], ['confirm', 'Choose']] : [['nav', 'Move'], ['confirm', 'Choose']], k = l.join() + I.mode; if (k === this._fk) return; this._fk = k; $('#menuFoot').innerHTML = l.map(([g, t]) => `<span>${g.split(' ').map((x) => I.glyph(x)).join('')}<b>${t}</b></span>`).join(''); }

  /** Buttons while it is open. leave() begins, or goes on. */
  input(I) {
    const S = (k) => this.game.sound.ui?.(k), p = I.pressed; this._foot();
    if (this.page === 'settings') {
      if (this.P.raw(I)) return; const d = p.has('tabR') ? 1 : p.has('tabL') ? -1 : 0; if (d) { this.P.next(d); S('page'); return; }
      if (p.has('cancel') && !this.P.inside) { p.delete('cancel'); this.close(); return; } this.P.input(I); return;
    }
    navigate(this.page ? $('#mPanel') : $('#mMain'), I, S); if (p.has('cancel')) { p.delete('cancel'); this.close(); }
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
