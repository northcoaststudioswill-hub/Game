// Aiming the ray arm. While it is aimed he squares to where the player looks, walks any way he likes without
// turning from it, and the shot goes to what the mark in the middle of the view is on.
//
//   hold LT (right mouse button)   the arm comes up, the view comes in over his shoulder
//   RT (left mouse button)         fires on the press; held on, it gathers, and letting go looses the charged shot
//   d-pad right (G, Ray)           the arm up and staying up, for anyone who would rather not hold
//
// The aim point is looked up from the camera, not from him: a ray out through the mark, the first thing on it, and
// close by it anything worth hitting (closer on a stick or a thumb than on a mouse). With Focus holding something the
// aim is on that. Every shot heats the arm; five quick ones and it has to vent before it will fire again.

import * as THREE from 'three';
import { angleDiff, clamp, clamp01, damp } from '../core/math.js';
import { REGION } from '../character/anatomy.js';
import { GATHER } from './rayArm.js';
import { style } from '../ui/theme.js';

const RANGE = 40, REACH = 34;
const HEAT = { tap: 0.205, full: 0.36, wait: 0.45, cool: 0.42, vent: 0.62 };
const ASSIST = { gamepad: 0.062, touch: 0.11, keyboard: 0.02 };        // how far off the mark still counts, radians

const R0 = 15, C = 2 * Math.PI * 23;
const arc = (a0, a1, r) => { const p = (a) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`; return `M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`; };
const CSS = `
.uw-aim { position: fixed; left: 0; top: 0; width: 76px; height: 76px; margin: -38px 0 0 -38px; pointer-events: none; z-index: 5; opacity: 0; transition: opacity .12s; }
.uw-aim.on { opacity: 1; }
.uw-aim svg { position: absolute; inset: 0; overflow: visible; filter: drop-shadow(0 0 1px rgba(28,18,10,.95)) drop-shadow(0 0 2px rgba(28,18,10,.6)); }
.uw-aim path, .uw-aim circle { fill: none; stroke: #fff6e4; stroke-width: 2.1; stroke-linecap: round; }
.uw-aim .dot { fill: #fff6e4; stroke: none; }
.uw-aim.at path, .uw-aim.at .dot { stroke: var(--uw-amber, #f2c56b); } .uw-aim.at .dot { fill: var(--uw-amber, #f2c56b); }
.uw-aim.block .ring { opacity: .3; } .uw-aim .x { opacity: 0; } .uw-aim.block .x { opacity: 1; stroke: #e58a63; } .uw-aim.block .dot { opacity: 0; }
.uw-aim .heat { stroke: var(--uw-amber, #f2c56b); stroke-width: 3; opacity: 0; } .uw-aim.warm .heat { opacity: .95; }
.uw-aim.hot .heat { stroke: #e2643a; } .uw-aim.hot .ring { opacity: .35; }
.uw-aim .hit { opacity: 0; stroke: #fff6e4; stroke-width: 2.6; } .uw-aim.kill .hit { stroke: #e2643a; stroke-width: 3.2; }
`;

export class Aim {
  constructor(game) {
    this.g = game; this.at = new THREE.Vector3(); this.target = null; this.held = false;   // held: up only for as long as the button is
    this.heat = 0; this.hot = false; this.heatT = 0; this.block = false; this.hitT = 0; this.kill = false; this.spread = 0; this._bT = 0; this.shots = 0;
    this._o = new THREE.Vector3(); this._d = new THREE.Vector3(); this._v = new THREE.Vector3(); this._last = { t: null, a: 0 };
    style(CSS);
    const el = this.el = document.createElement('div'); el.className = 'uw-aim';
    el.innerHTML = `<svg viewBox="-38 -38 76 76"><g class="ring">${[0, 1, 2, 3].map((k) => `<path d="${arc(k * Math.PI / 2 + 0.42, (k + 1) * Math.PI / 2 - 0.42, R0)}"/>`).join('')}</g><circle class="dot" r="1.9"/><path class="x" d="M-5 -5L5 5M5 -5L-5 5"/>
      <circle class="heat" r="23" stroke-dasharray="0 ${C}" transform="rotate(90)"/><g class="hits">${[45, 135, 225, 315].map((a) => `<path class="hit" d="M8 0L15 0" transform="rotate(${a})"/>`).join('')}</g></svg>`;
    document.body.appendChild(el);
    this.ring = el.querySelector('.ring'); this.gauge = el.querySelector('.heat'); this.hits = [...el.querySelectorAll('.hit')];
  }

  /** He has it once it has woken (gameplay/abilities.js). */
  get has() { return this.g.can('ray'); }

  /** Up or down. */
  raise(on, held = false) {
    const g = this.g, c = g.controller; this.held = on && held;
    if (on === c.armed) return;
    c.armed = on; g.sound.armUp(c.pos, on); if (on) g.character.surge(REGION.ARM_R, 1.4, 1.5);
  }

  /** Before he moves: is the arm up, and at what. */
  before(dt, input) {
    const g = this.g, c = g.controller, W = g.writing;
    const free = this.has && !g.phase.active && !g.cine && !(W && W.aiming) && !g.cam.watch && !(c.toss >= 0) && ['ground', 'air', 'attack', 'dodge'].includes(c.state);
    input.rayOn = free;                                               // (input.js: RT and the left button then fire)
    if (input.aimHeld && free) { if (!c.armed) this.raise(true, true); } else if (this.held) this.raise(false);
    if (!c.armed) this.held = false;
    c.armHeld = this.held; c.rayHot = this.hot; c.rayReady = g.ray.ready;
    const thumb = input.lastDevice === 'touch', still = Math.hypot(input.moveX, input.moveY) < 0.3;
    c.squared = c.armed && (this.held || (!input.sprintHeld && (thumb || still || c.rayHold >= 0 || c.sinceShot < 1.1)));
    if (!c.armed) { this.target = null; this._last.t = null; return; }
    if (!c.lockTarget) {
      // finer in the hand while aiming, and finer still across something worth hitting
      const k = 0.62 * (this.target && input.lastDevice !== 'keyboard' ? 0.55 : 1); input.lookX *= k; input.lookY *= k;
    }
    this._find(c, input);
    // what it is on moves: the view goes with it a little (a stick or a thumb only)
    const L = this._last, t = this.target, cam = g.cam;
    if (t && !c.lockTarget && input.lastDevice !== 'keyboard') { const a = Math.atan2(t.x - g.camera.position.x, t.z - g.camera.position.z); if (L.t === t) cam.yaw += clamp(angleDiff(L.a, a), -0.05, 0.05) * 0.55; L.t = t; L.a = a; } else L.t = null;
    // his shoulder, and the way from it
    const sx = c.pos.x - Math.cos(c.yaw) * 0.2, sy = c.pos.y + 1.43 - 0.42 * c.crouchAmt, sz = c.pos.z + Math.sin(c.yaw) * 0.2, dx = this.at.x - sx, dz = this.at.z - sz, d = Math.hypot(dx, dz);
    c.aimYaw = d > 1 ? Math.atan2(dx, dz) : cam.yaw; c.aimTo = clamp(d > 1 ? Math.atan2(sy - this.at.y, d) : cam.pitch, -1.15, 0.95);
    if ((this._bT -= dt) <= 0) { this._bT = 0.12; const l = Math.hypot(dx, this.at.y - sy, dz); this.block = l > 1.5 && g.world.collision.cameraCast(sx, sy, sz, this.at.x, this.at.y, this.at.z, 0.03) * l < l - 0.7 - (this.target ? this.target.r ?? 0.36 : 0); }
  }

  /** Everything a shot can hit. */
  targets() { const g = this.g; return [g.stele, ...(g.cairns || []), ...(g.drafts ? g.drafts.targets : []), ...(g.rayMarks || [])]; }

  _find(c, input) {
    const g = this.g, L = c.lockTarget, O = this._o, D = this._d;
    this.target = null;
    if (L) { this.target = L; this.at.set(L.x, ((L.y0 ?? c.pos.y) * 0.4 + (L.top ?? c.pos.y + 1.6) * 0.6), L.z); return; }
    g.camera.getWorldDirection(D); O.copy(g.camera.position);
    // from past him on: what stands between the camera and him is not aimed at
    const s0 = Math.max(0.4, (c.pos.x - O.x) * D.x + (c.pos.y + 1.4 - O.y) * D.y + (c.pos.z - O.z) * D.z) + 0.25; O.addScaledVector(D, s0);
    const wall = g.world.collision.cameraCast(O.x, O.y, O.z, O.x + D.x * RANGE, O.y + D.y * RANGE, O.z + D.z * RANGE, 0.03) * RANGE;
    const lim = ASSIST[input.lastDevice] ?? 0.03, h2 = D.x * D.x + D.z * D.z; let best = 1e9;
    if (h2 > 0.02) for (const t of this.targets()) {
      if (!t || (t.alive !== undefined ? !t.alive : t.state && t.state !== 'standing')) continue;
      const along = ((t.x - O.x) * D.x + (t.z - O.z) * D.z) / h2; if (along < 0.2 || along > Math.min(REACH, wall + 0.6)) continue;
      const y0 = t.y0 ?? c.pos.y, top = t.top ?? y0 + 1.6, py = O.y + D.y * along;
      const mx = Math.max(0, Math.hypot(O.x + D.x * along - t.x, O.z + D.z * along - t.z) - (t.r ?? 0.36)), my = Math.max(0, y0 - py, py - top), off = Math.hypot(mx, my) / (along + s0);
      if (off > lim * (t.ease || 1)) continue;
      const s = off + along * 0.001 + (t.alive === undefined && !t.mark ? 0.02 : 0); if (s >= best) continue;
      best = s; this.target = t; this.at.set(t.x, top - y0 < 0.5 ? (y0 + top) / 2 : clamp(py, y0 + 0.25, top - 0.15), t.z);
    }
    if (!this.target) this.at.copy(O).addScaledVector(D, wall);
  }

  /** After he has moved: the arm itself, and the shot when it leaves. */
  after(dt) {
    const g = this.g, c = g.controller, R = g.ray, F = g.player.progress.flags;
    const fwd = this._fwd || (this._fwd = new THREE.Vector3()); fwd.set(Math.sin(c.yaw), 0, Math.cos(c.yaw));
    R.slow = !F.ray;                                                  // the first time, all of it is to be seen
    for (const e of c.events) {
      if (e.type === 'fire' && R.fire()) { this.k = g._rayK = e.charge || 0; g.character.chargeRay(1 + this.k, R.slow ? GATHER : 0.03); if (R.slow) g.sound.charge(c.pos, R.leadTime - 0.05); }
      else if (e.type === 'gather') g.sound.charge(c.pos, 0.8);
      else if (e.type === 'dry') g.sound.vent(c.pos, 0.35);
    }
    R.hold = c.rayHold >= 0 ? c.rayCharge : 0; R.heat = this.heat;
    g.character.setArmed(R.ready ? c.aim : c.aim * 0.4);
    const shot = R.update(dt, g.character.bones, c.armed && g.character.group.visible, fwd, g.sound);
    if (shot) this._shoot(c, R);
    R.updateBeam(dt);
    // the heat goes out of it
    this.heatT = Math.max(0, this.heatT - dt);
    if (this.heatT <= 0 && this.heat > 0) { this.heat = Math.max(0, this.heat - dt * (this.hot ? HEAT.vent : HEAT.cool)); if (this.heat <= 0) this.hot = false; }
    this._mark(dt, c);
  }

  _shoot(c, R) {
    const g = this.g, k = this.k || 0, d = this._v.subVectors(this.at, R.muzzle); this.shots++;
    if (!g.player.progress.flags.ray) g.player.setFlag('ray');
    if (d.lengthSq() < 0.09) d.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)); d.normalize();
    g.sound.fire(R.muzzle, 0, k);
    const hit = R.shoot(d, g.world.collision, this.targets(), k);
    this.heat = Math.min(1, this.heat + HEAT.tap + (HEAT.full - HEAT.tap) * k); this.heatT = HEAT.wait;
    if (this.heat > 0.995) { this.hot = true; g.sound.vent(R.muzzle); }
    g.input.rumble(0.25 + 0.5 * k, 0.55, 70 + 110 * k);
    c.recoil = 1 + 0.8 * k; c.sinceShot = 0;
    g.cam.shake = Math.max(g.cam.shake, 0.018 + 0.04 * k); g.cam.kick(-d.x * 0.03 * (1 + k), 0.012 * (1 + k), -d.z * 0.03 * (1 + k), 1.2 + 2 * k); g.cam.pitch -= 0.006 + 0.012 * k;
    g.character.flash = Math.max(g.character.flash, 0.2 + 0.3 * k);
    const t = hit.target;
    if (t && t.mark) t.mark(hit.point, k);
    else if (t) {
      const was = t.alive; t.strike(hit.point, d.x, d.z, 2.2 + 1.8 * k, true);
      const kill = was && (t.mode === 'inked' || t.alive === false);
      this.hitT = kill ? 0.42 : 0.24; this.kill = kill;
      g.hitStop = Math.max(g.hitStop, kill ? 0.12 : 0.045 + 0.05 * k); g.cam.shake = Math.max(g.cam.shake, 0.045);
      g.sound.strike(hit.point, 2, true); g.burst.spawn(hit.point, d.x, d.z, kill ? 3 : 1.6 + 1.4 * k, true);
      if (kill) g.slowMo = 0.35;
      g.input.rumble(kill ? 0.8 : 0.35, 0.6, kill ? 220 : 80);
    }
    if (!hit.far) {
      const n = this._n || (this._n = new THREE.Vector3()), P = hit.point; n.copy(d).negate();
      g.rings.spawn(P, n, 0.7 + 0.6 * k); if (k > 0.5) g.rings.spawn(P, n, 0.6);
      const gy = g.world.collision.groundHeight(P.x, P.z, P.y + 0.1);
      if (Math.abs(gy - P.y) < 0.15) g.contact.prints.place(P.x, gy, P.z, c.yaw, 0, 'stone', 0.45, 0.45);
      if (!t) { g.sound.clack(P, 4); g.burst.spawn(P, d.x, d.z, 0.7 + k, false); }
    }
  }

  /** The mark in the middle of the view. */
  _mark(dt, c) {
    const g = this.g, on = c.armed && c.aim > 0.35 && (c.squared || c.armHeld) && !g.cine && !(g.menu && g.menu.isOpen) && c.state !== 'attack';
    this.el.classList.toggle('on', !!on); this.hitT = Math.max(0, this.hitT - dt);
    if (!on) return;
    // on the middle; drawn aside a little to what the shot will go to
    const v = this._p || (this._p = new THREE.Vector3()); v.copy(this.at).project(g.camera);
    let x = v.x * 0.5 * innerWidth, y = -v.y * 0.5 * innerHeight; if (!c.lockTarget) { const l = Math.hypot(x, y), m = this.target ? 30 : 0; if (l > m) { x *= m / (l || 1); y *= m / (l || 1); } }
    this.mx = damp(this.mx || 0, x, 22, dt); this.my = damp(this.my || 0, y, 22, dt);
    this.el.style.transform = `translate(${innerWidth / 2 + this.mx}px, ${innerHeight / 2 + this.my}px)`;
    // opens with a shot and with his stride, closes as it gathers
    const want = 1 + 0.55 * c.recoil + 0.12 * clamp01(c.speed / 3) - 0.42 * (c.rayHold >= 0 ? c.rayCharge : 0); this.spread = damp(this.spread, want, 20, dt);
    this.ring.setAttribute('transform', `scale(${this.spread.toFixed(3)}) rotate(${(90 * (c.rayHold >= 0 ? c.rayCharge : 0)).toFixed(1)})`);
    const h = this.heat; this.gauge.setAttribute('stroke-dasharray', `${(C * 0.5 * h).toFixed(1)} ${C}`); this.gauge.setAttribute('transform', `rotate(${(90 - 90 * h).toFixed(1)})`);
    const s = this.el.classList; s.toggle('at', !!this.target && !this.block); s.toggle('block', this.block); s.toggle('warm', h > 0.02); s.toggle('hot', this.hot); s.toggle('kill', this.kill);
    const u = this.hitT / (this.kill ? 0.42 : 0.24); for (const e of this.hits) e.style.opacity = Math.min(1, u * 2);
  }
}
