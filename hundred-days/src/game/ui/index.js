/** The interface: everything drawn over the plaza, in one place. game.js holds `G.ui` and calls it once a frame. */
import './fonts.js';
import * as THREE from 'three';
import './prefs.js';
import { Notices } from './notices.js';
import { Arrows } from './arrows.js';
import { Hud } from './hud.js';
import { Dialogue } from './dialogue.js';
import { TalkCam } from './talkcam.js';
import { Journal } from './journal.js';
import { Menu } from './menu.js';
import { Ending } from './ending.js';
import { Satchel } from './satchel.js';
import { Marker } from './marker.js';
import { Stage } from './stage.js';
import { fitIcons } from './icons.js';
const v = new THREE.Vector3();

export class UI {
  constructor(game) {
    this.game = game;
    this.notices = new Notices(game); this.arrows = game.arrows = new Arrows(document.querySelector('#arrows'));
    this.hud = new Hud(game); this.talkcam = new TalkCam(game); this.dialogue = new Dialogue(game, this);
    this.journal = new Journal(game, this); this.marker = new Marker(game); this.stage = new Stage(game); this.satchel = new Satchel(game, this); this.menu = new Menu(game, this); this.ending = new Ending(game);
    /** One line saying what the courier is after. null clears it; pos draws a quiet pointer to a place or a person. */
    game.objective = (text, pos, slot, more) => this.hud.objective(text, pos, slot, more);
    game.dayCard = (o) => this.notices.dayCard(o);
  }
  /** Everyone she has been warned about: [{ k, c, until, text }], the soonest first. until: the last day anything can be done. */
  dangers() {
    const G = this.game, C = G.campaign, out = Object.entries(C?.S.danger || {}).map(([k, d]) => ({ k, c: C.c(k), until: d.until, text: d.text })).filter((d) => d.c && !d.c.stopped);
    for (const r of G.still?.people.atRisk() || []) if (!out.some((d) => d.k === r.k)) out.push({ k: r.k, c: r.c, until: G.day + r.n - 1, text: r.text, still: true }); return out.sort((a, b) => a.until - b.until);
  }
  /** Once a frame, before the scene is drawn and after the camera has been placed. */
  frame(dt, camera) {
    const G = this.game, talking = !!G.dialog, busy = !!G.action.busy, playing = !!G.started && !G.paused && !G.ended && !talking && !G.fadeTo && !this.notices.holding && !document.querySelector('#fade').classList.contains('on');
    this.dialogue.update(G.paused ? 0 : dt);
    this.hud.update(dt, playing && !busy, playing); this.marker.update(playing && !busy);
    fitIcons(camera, G.player.pos, innerHeight, { hide: !playing || G.action.rhythm?.busy || G.fight?.busy });
    this.arrows.flush(camera, playing && !G.action.rhythm?.busy && !G.fight?.busy);
    G.thumbs?.update(); const cl = document.body.classList; cl.toggle('touch', G.input.mode === 'touch'); cl.toggle('talking', talking); cl.toggle('playing', playing); cl.toggle('busy', busy); cl.toggle('sheeted', G.paused || !!G.ended);
  }
  /** After the scene has been drawn: the picture of whoever is talking, for the journal. */
  after(canvas, camera) {
    const G = this.game, c = this.talkcam.on; if (this.satchel.isOpen || !c || c.shot !== 'single' || !c.plan || c.t < 0.6 || c.taken || !c.c.trust || this.talkcam.in < 1 || c.c._shotDay === G.day) return;
    const bl = c.c.body.anim.blink; if (bl && bl.t < 0.25) return;
    c.taken = true; c.c._shotDay = G.day;
    this.talkcam._face(c.c.body, v); const d = v.distanceTo(camera.position); v.project(camera);
    const h = c.c.body.char.M.headH, r = (h * 1.05 / (2 * d * Math.tan((camera.fov * Math.PI) / 360))) * innerHeight;
    this.journal.portrait(c.c, canvas, (v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight, r);
  }
}
