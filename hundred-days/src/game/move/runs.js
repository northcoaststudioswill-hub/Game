/**
 * Her own runs, and who runs them beside her.
 *
 * Going past the plate where a line begins, at a run, starts it: nothing is said. If she has run it before, in this life or
 * another, somebody pale sets off with her: herself, on the best day she had. Whoever is at the end first is there first.
 * There is no score and no list; the times are kept with the runs (recorder.js), from life to life, until a new game.
 */
import * as THREE from 'three';
import { cloneDNA } from '../../character/dna.js';
import { greyBody } from '../fight/grey.js';
import { pose } from '../crowdlod.js';
import { LINES } from './lines.js';

const near = (p, q, k = 1) => Math.hypot(p.x - q[0], p.z - q[1]) < q[3] * k && Math.abs(p.y - q[2]) < 1.5;
const SPAN = ['no time at all', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
/** 3.4 -> 'three and a half seconds' */
const secs = (t) => { const h = Math.round(t * 2) / 2, n = Math.floor(h); if (h < 0.5) return 'the width of a hand'; if (n > 10) return `${Math.round(t)} seconds`; return h === 0.5 ? 'half a second' : `${SPAN[n]}${h % 1 ? ' and a half' : ''} second${h === 1 ? '' : 's'}`; };

/** Chalk, and not all of her there: the closer one looks the less. */
function paleMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#d3d6db', roughness: 1, side: THREE.DoubleSide }); m.userData.fade = { value: 0.3 };
  m.onBeforeCompile = (sh) => { sh.uniforms.uThin = m.userData.fade; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPale;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vPale = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPale; uniform float uThin; float ph(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }').replace('#include <color_fragment>', '#include <color_fragment>\n if (ph(floor(vPale * 90.0)) < uThin) discard;'); };
  m.customProgramCacheKey = () => 'pale'; return m;
}

export class Runs {
  constructor(high) { this.H = high; this.G = high.G; this.on = null; this.wait = 0; this.t = 0; }
  get L() { return this.G.player.move.lines; }
  /** How often she's finished each, this life, and whether she has been told what the pale one is. */
  get S() { return (this.H.S.lines ||= { n: {}, met: 0 }); }

  /** Every frame, whatever else is going on. */
  tick(dt) {
    const G = this.G, P = G.player, p = P.pos, L = this.L; if (dt <= 0) return; this.wait = Math.max(0, this.wait - dt); const free = G.started && !G.dialog && !G.fadeTo && !G.room && !G.fight.busy && !G.ui.menu.title;
    if (this.on) { this._run(dt, free); return; } if (this.pale?.fade > 0) this._thin(dt);
    if (!free || this.wait || P.moving !== 2 && !P.move.mode || G.high.at_work && !G.high.run.lines) return;
    for (const l of LINES) if ((!!l.low === (p.x < -52)) && near(p, l.from)) { // and she's setting off the way it goes
      const q = l.by[0], a = Math.atan2(q[0] - p.x, q[1] - p.z), d = Math.atan2(Math.sin(a - P.body.yaw), Math.cos(a - P.body.yaw)); if (Math.abs(d) > 1.15) continue; this._start(l); break;
    }
  }
  _start(l) {
    this.on = { l, i: 0, still: 0 }; this.L.rec.start(l.id); const g = this.L.ghost(l.id); this.G.player.move.line = l.id; if (!g) return;
    this.pale ||= this._body(); this.pale.g = g; this.pale.fade = 1; this.pale.t = 0; this.pale.body.setVisible(true); this.pale.body.play('run', { fade: 0 });
    if (!this.S.met) { this.S.met = 1; this.G.toast(g.life < (this.G.loop?.life || 1) ? 'Somebody pale has set off beside you, in your coat. <b>It’s you, last time.</b>' : 'Somebody pale has set off beside you, in your coat. <b>It’s you, the last time you did this.</b>'); }
  }
  _run(dt, free) {
    const o = this.on, l = o.l, P = this.G.player, p = P.pos, R = this.L.rec, best = this.L.best(l.id);
    if (this.pale?.fade > 0) this._drive(dt);
    o.still = P.moving || P.move.mode ? 0 : o.still + dt; const next = l.by[o.i];
    if (!free || !R.on || o.still > 5 || R.t > Math.max(28, (best?.time || 0) * 2.5 + 8)) return this._drop();
    if (next && near(p, next, 1.25)) o.i++; // not for getting it exactly right: for having gone that way
    else if (next && l.by[o.i + 1] && near(p, l.by[o.i + 1])) o.i += 2;
    else if (near(p, l.from) && R.t > 1.6 && !o.i) return this._drop(); // went back to look at something
    if (o.i >= l.by.length && near(p, l.to)) this._done();
  }
  _drop() { this.L.rec.drop(); this.on = null; this.G.player.move.line = null; this.wait = 1.2; if (this.pale) this.pale.left = 0.8; }
  _done() {
    const G = this.G, l = this.on.l, r = this.L.rec.stop(), n = (this.S.n[l.id] = (this.S.n[l.id] || 0) + 1); this.on = null; G.player.move.line = null; this.wait = 2.5; this.last = r; if (!r) return;
    G.rumble?.(0.15, 0.45, 180); G.sound.fx?.('latch', { gain: 0.4, rate: r.best ? 1.35 : 0.9 }); const old = r.was !== null && this.pale?.g?.life < (G.loop?.life || 1);
    if (r.was === null) G.toast(`<b>${l.name}.</b> ${l.says}`); else if (r.best) G.toast(`${old ? 'Quicker than you were in another life' : 'Quicker than you were'}, by ${secs(r.was - r.time)}.`); else if (n === 1) G.toast(`<b>${l.name}.</b> ${old ? 'She got there first. She’d had more practice at being you.' : 'She got there first.'}`);
    if (this.pale) { this.pale.left = r.best ? 0.7 : 2.2; if (!r.best) this.pale.wait = true; } G.save();
  }

  /* ------------------------------------------------------------ the pale courier */

  _body() {
    const G = this.G, mat = paleMaterial(), dna = cloneDNA(G.player.dna), env = { ground: () => ({ y: env.surfaceY || 0, n: new THREE.Vector3(0, 1, 0) }), floor: null, seatY: 0.46, surfaceY: 0, targets: {} }, body = greyBody(G.scene, dna, env, mat); return { body, mat, fade: 0, left: 9 };
  }
  _drive(dt) {
    const q = this.pale; q.t += dt; q.o = q.g.drive(q.body, q.t); if (this.on) q.left = 9;
    // right on top of each other she thins, so that nobody runs into themselves or can't see their own feet
    const d = q.body.pos.distanceTo(this.G.player.pos), want = d < 0.7 ? 0.62 : d < 1.6 ? 0.42 : 0.24; const F = q.mat.userData.fade; F.value += (want - F.value) * Math.min(1, dt * 6); pose(q.body, dt); q.body.sync(); if (q.o.done && this.on) { if (!q.rest) { q.rest = true; q.body.play('idle', { fade: 0.3 }); } } else q.rest = false;
  }
  /** Over: she stands there a moment, if she was first, and then there's only the street. */
  _thin(dt) {
    const q = this.pale; q.left -= dt; q.t += dt; if (q.g.at(q.t).done || q.wait) { if (q.body.anim.base.name !== 'idle') q.body.play('idle', { fade: 0.3 }); q.body.anim.base.speed = 1; q.body.anim.env.loose = 0; } else q.g.drive(q.body, q.t);
    const u = q.mat.userData.fade; if (q.left < 0.7) u.value = Math.min(1, u.value + dt * 1.6); pose(q.body, dt); q.body.sync(); if (u.value >= 0.99) { q.fade = 0; q.wait = false; u.value = 0.3; q.body.setVisible(false); }
  }
  cancel() { if (this.on) this._drop(); if (this.pale) { this.pale.fade = 0; this.pale.body.setVisible(false); } }
}
