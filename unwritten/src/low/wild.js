// What grows, lives and blows over the open land between the places (low/index.js makes one and calls it).
//
//   wild/growth.js    dry grass, seed-heads, low bushes, cup-reeds        wild/plan.js      where each keeps
//   wild/drays.js     the haulage gear, on its round; he can ride         wild/shapes.js    every geometry
//   wild/whisks.js    the brushes on the roads                            wild/mats.js      two turns of the sediment material
//   wild/riddles.js   the sieves over the dunes                           wild/voices.js    their sounds; Air, the wind
//   wild/screeds.js   the levelling boards: the one thing to fight        wild/weather.js   the dust front
//   wild/notes.js     what he writes of them (the journal)                wild/ground.js    what they ask of the ground
//   ground/scatter.js gravel, blocks, ledges, clay plates, sherds         ground/small.js   the lines, the whirl, two things to find
//
// They are tied to each other here, by a few plain numbers anyone may read (low.wild.gust and so on):
//   gust   0..1  a gust passing now: the growth lies over, riddles go up, whisks lean, discs knock, he braces
//   blow   0..1  the wind altogether, gust and all        dust  0..1  how deep in a dust front he stands
//   night  0..1                                           still   s   how long he has kept still
//   sanded   s   a riddle has shaken its sand on him (the whisks come from further)
// Nothing here is built until he is past the pit (low.update runs only then), and then a piece a frame.

import * as THREE from 'three';
import { clamp01, noise2, smoothstep } from '../core/math.js';
import { Puffs } from '../descent/life/puffs.js';
import { Growth } from './wild/growth.js';
import { Scatter } from './ground/scatter.js';
import { Small } from './ground/small.js';
import { Drays } from './wild/drays.js';
import { Whisks } from './wild/whisks.js';
import { Riddles } from './wild/riddles.js';
import { Screeds } from './wild/screeds.js';
import { Weather } from './wild/weather.js';
import { Air } from './wild/voices.js';
import { registerNotes } from './wild/notes.js';

export class Wild {
  constructor(low) {
    this.low = low; this.game = null; this.gust = 0; this.blow = 0.2; this.dust = 0; this.night = 0; this.still = 0; this.sanded = 0; this.built = false; this._g = null; this._noted = new Set(); this._rests = new Set();
    this.growth = new Growth(this); this.loose = new Scatter(this.low); this.small = new Small(this); this.drays = new Drays(this); this.whisks = new Whisks(this); this.riddles = new Riddles(this); this.screeds = new Screeds(this); this.weather = new Weather(this); this.air = new Air();
    this._gt = 9; this._gs = 0; this._gl = 0; this._ga = 0; this._t = 0; this._rt = 0; this._ctx = { d: 0 };
  }
  register(I, game) { this.game = game; this._I = I; this.screeds.link.attach(game); this.weather.hook(game.scene); registerNotes(); }
  *_build() {
    const g = this.group = new THREE.Group(); g.name = 'low-wild'; this.low.group.add(g); const f = this.floor = new THREE.Group(); f.name = 'low-floor'; this.low.group.add(f); this.puffs = new Puffs(g, 130, '#d9c29a'); this.puffs.pts.name = 'low-puffs'; yield;
    for (const p of [this.drays, this.growth, this.loose, this.small, this.whisks, this.riddles, this.screeds, this.weather]) { yield* p.build(p === this.loose || p === this.small ? f : g); yield; }
    this.built = true; if (this.game && this.game.warm) for (const q of [g, f]) this.game.warm.add(q, null, true);
  }
  /** Everything here made now, and what is near (x, z) set out. */
  ready(x, z) { if (!this._g) this._g = this._build(); while (!this.built && !this._g.next().done); this.growth.ready(x, z); this.loose.ready(x, z); this.group.visible = this.floor.visible = true; this.still = 0; }
  hide() { if (!this.built) return; this.group.visible = this.floor.visible = false; this.drays.hide(); this.weather.clear(); this.air.stop(); this.gust = this.dust = 0; this.screeds.reset(); }
  awake() { return this.built && this.screeds.awake(); }
  /** Metres outside the rock between the places (forms.js; its smaller parts are met by their colliders: wild/ground.js). */
  rock(x, z) { const F = this.low.forms; return F && F.over ? F.over(x, z) : 1e9; }
  trackD(x, z) { return this.drays.trackD(x, z); }
  /** Something seen: his notes keep it (once; world/lives.js). */
  note(id, x, z, r = 16) { if (this._noted.has(id)) return; const L = this.game && this.game.lives; if (!L) return; L.note(id, x, z, r); if (L.seen.has(id)) this._noted.add(id); }
  toastOnce(flag, title, html, s = 6) { const g = this.game; if (!g || g.player.progress.flags[flag]) return; g.player.setFlag(flag); g.hud.toast(title, `<i>${html}</i>`, s); }

  update(dt, ctx) {
    if (!this.built) { if (!this.low.land.T.full) return;      // (asking for the ground before it is all there would make it all at once)
      if (!this._g) this._g = this._build(); const t0 = performance.now(); do { this._g.next(); } while (!this.built && performance.now() - t0 < 3); return; }
    if (!this.group.visible) { this.group.visible = this.floor.visible = true; this.growth.ready(ctx.pos.x, ctx.pos.z); this.loose.ready(ctx.pos.x, ctx.pos.z); }
    const g = this.game, c = ctx.c, p = ctx.pos; this._t += dt; this.night = ctx.night || 0; this.sanded = Math.max(0, this.sanded - dt);
    this.still = c && (c.state === 'ground' || c.state === 'interact') && (c.speed || 0) < 0.15 ? this.still + dt : 0;
    if ((this._rt -= dt) <= 0) { this._rt = 1; for (const r of this.low.rests) if (!this._rests.has(r)) { this._rests.add(r); if (Array.isArray(r.onRest)) r.onRest.push(() => { this.screeds.reset(); this.weather.dying = true; }); } }
    // the dust first, then the wind it brings; else a gust every so often, off the long breath of the wind
    this.weather.update(dt, p, this, this.low.sites.some((s) => s.state === 2 && s.awake())); this.dust = this.weather.dust;
    if ((this._gt -= dt) <= 0) { this._gl = 2.2 + Math.random() * 3.2; this._gt = this._gl + 9 + Math.random() * 15; this._gs = 0.6 + Math.random() * 0.4; }
    this._gl -= dt; const lull = 0.17 + 0.2 * noise2(this._t * 0.13, 3.7), hush = this.weather.hush, want = this._gl > 0 ? this._gs * (1 - hush) : 0, w = Math.max(want, this.dust * (0.8 + 0.2 * Math.sin(this._t * 2.1)));
    this._ga += (w - this._ga) * Math.min(1, dt * (w > this._ga ? 1.7 : 0.7)); this.gust = clamp01(this._ga); this.blow = clamp01(Math.max(lull * (1 - 0.8 * hush), this.gust));
    // (the way's own wind, which every plant's lean, the body's bracing and the gust's sound read, is this one down here)
    const k = smoothstep(395, 440, p.x); if (g && g.way && k > 0) { const v = g.way.gust + (this.gust - g.way.gust) * k; g.way.gust = v; const u = this.low.world.shared.uGust; if (u) u.value = Math.max(v, this.blow * 0.55 * k); }
    this.growth.update(dt, p); this.loose.update(dt, p, !!c && c.state === 'ground'); this.small.update(dt, ctx, this); this.drays.update(dt, ctx, this); this.whisks.update(dt, ctx, this); this.riddles.update(dt, ctx, this); this.screeds.update(dt, ctx, this); this.puffs.update(dt);
    this.air.update(dt, ctx.sound, this, k, this.weather.front, hush);
    if (this.growth.reedD < 5) { this.note('reed-first', p.x, p.z); if (this.gust > 0.6) this.note('reed-sound', p.x, p.z); }
  }
  /** For the tests and the map. */
  probe() { return { gust: this.gust, dust: this.dust, still: this.still, drays: this.drays.probe(), whisks: this.whisks.probe(), riddles: this.riddles.probe(), screed: this.screeds.probe(), growth: this.growth.meshes.map((m) => m.count), loose: this.loose.meshes.map((m) => m.count), broke: this.loose.broke, lines: this.small.lines.probe(), whirl: this.small.whirl.on }; }
}
