// Who a blow is meant for.
//   Soft targeting: every strike looks for the best thing to hit in a cone ahead (the stick's
//   direction, or where he faces), turns to it and closes the gap with a longer lunge.
//   Focus: hold LT (Z on a keyboard, the middle mouse button, the Focus button on touch) to lock
//   onto a target. The camera keeps it framed, he faces it while standing, every strike and ray
//   shot goes to it, and a flick of the right stick (or the mouse) moves Focus to the next one.
//   With nothing to hold, and something very large about (app.watch: the Hod), it keeps the view on that instead.

import * as THREE from 'three';
import { angleDiff } from '../core/math.js';
import { style } from '../ui/theme.js';

const CSS = `
.uw-focus { position: fixed; left: 0; top: 0; width: 54px; height: 54px; margin: -27px 0 0 -27px; pointer-events: none; z-index: 5; opacity: 0;
  transition: opacity .18s; }
.uw-focus.on { opacity: 1; }
.uw-focus.on:not(.soft) { animation: uw-focus-in .22s ease-out; }
@keyframes uw-focus-in { from { transform-origin: center; scale: 1.6; } to { scale: 1; } }
.uw-focus i { position: absolute; width: 14px; height: 14px; border: 2.5px solid var(--uw-amber, #f2c56b);
  filter: drop-shadow(0 0 1px rgba(28,18,10,.95)) drop-shadow(0 0 4px rgba(242,197,107,.55)); }
.uw-focus i:nth-child(1) { left: 0; top: 0; border-right: 0; border-bottom: 0; }
.uw-focus i:nth-child(2) { right: 0; top: 0; border-left: 0; border-bottom: 0; }
.uw-focus i:nth-child(3) { left: 0; bottom: 0; border-right: 0; border-top: 0; }
.uw-focus i:nth-child(4) { right: 0; bottom: 0; border-left: 0; border-top: 0; }
.uw-focus.soft i { border-color: rgba(250,242,226,.9); border-width: 2px; filter: drop-shadow(0 0 1px rgba(28,18,10,.9)); }
`;

const standing = (t) => t && (t.alive !== undefined ? t.alive : (!t.state || t.state === 'standing'));
const isFoe = (t) => t.alive !== undefined;          // a Draft; stone targets are practice

export class Targeting {
  constructor(app) {
    this.app = app;
    this.lock = null;          // the Focus target while held
    this.soft = null;          // the last strike's target (for the reticle's brief soft mark)
    this.softT = 0;
    this._flick = 0; this._flickCd = 0;
    style(CSS);
    const el = this.el = document.createElement('div'); el.className = 'uw-focus';
    el.innerHTML = '<i></i><i></i><i></i><i></i>';
    document.body.appendChild(el);
    this._v = new THREE.Vector3();
  }

  candidates() {
    const a = this.app, out = [];
    if (a.drafts) for (const t of a.drafts.targets) if (standing(t)) out.push(t);
    for (const k of a.cairns || []) if (standing(k)) out.push(k);
    if (a.stele) out.push(a.stele);
    return out;
  }

  /** The best target within range inside a cone of half-angle `cone` around yaw (Drafts before stone). */
  pick(yaw, range = 4.2, cone = 0.95, exclude = null) {
    const c = this.app.controller.pos; let best = null, bs = 1e9;
    for (const t of this.candidates()) {
      if (t === exclude) continue;
      const dx = t.x - c.x, dz = t.z - c.z, d = Math.hypot(dx, dz);
      if (d > range || Math.abs((t.y0 ?? c.y) - c.y) > 2.5) continue;
      const da = d < 0.35 ? 0 : Math.abs(angleDiff(yaw, Math.atan2(dx, dz)));
      if (da > cone) continue;
      const s = d + da * 2.4 + (isFoe(t) ? 0 : 2.5) - (t.threat ? 1.2 : 0) - (t.hunting ? 0.6 : 0);   // the one coming at him first
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }

  /**
   * A Draft close by whose stroke is decided and coming (it flickered): the blow goes to it first, even while
   * Focus holds another, so a blow begun on the flicker meets the stroke it read (that is what turns it).
   * Within 3.2 m and a wide cone (he turns to meet a stroke from the side, not one from behind).
   */
  threat(yaw) {
    const a = this.app, c = a.controller.pos; if (!a.drafts) return null;
    let best = null, bs = 1e9;
    for (const t of a.drafts.targets) {
      if (!t.threat) continue;
      const dx = t.x - c.x, dz = t.z - c.z, d = Math.hypot(dx, dz) - (t.bodyR || 0);
      if (d > 3.2 || Math.abs(t.y0 - c.y) > 1.6) continue;
      const da = Math.abs(angleDiff(yaw, Math.atan2(dx, dz)));
      if (da > 1.9) continue;
      const s = d + da;
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }

  /** What a strike starting now goes for (the controller asks this from _startAttack). */
  forStrike(yaw) {
    const th = this.assist === false && !this.lock ? null : this.threat(yaw);
    if (th) { if (th !== this.lock) { this.soft = th; this.softT = 0.6; } return th; }
    if (this.lock && standing(this.lock)) {
      const c = this.app.controller.pos;
      if (Math.hypot(this.lock.x - c.x, this.lock.z - c.z) < 5.5) return this.lock;
    }
    if (this.assist === false) return null;
    const t = this.pick(yaw, 4.0, 0.95);
    if (t) { this.soft = t; this.softT = 0.6; }
    return t;
  }

  /** While Focus is held the camera does not take the look input: it goes to switching instead. */
  update(dt, input) {
    const a = this.app, c = a.controller, cam = a.cam;
    const held = !!input.focusHeld && a.input.enabled !== false && !a.paused;
    if (held) {
      if (this.lock && (!standing(this.lock) || Math.hypot(this.lock.x - c.pos.x, this.lock.z - c.pos.z) > 16)) {
        // the one held fell: move on to the nearest other, or let go
        this.lock = this.pick(cam.yaw, 12, Math.PI, this.lock);
      }
      // nothing held yet (or the last one fell): keep looking while the button is down
      if (!this.lock && !this.free) {
        this.lock = this.pick(cam.yaw, 12, 0.9) || this.pick(c.yaw, 12, Math.PI);
      }
      // a flick of the stick or the mouse moves Focus to the next target on that side
      this._flickCd = Math.max(0, this._flickCd - dt);
      this._flick = this._flick * Math.exp(-6 * dt) + input.lookX;
      if (this.lock && this._flickCd <= 0 && Math.abs(this._flick) > 0.16) {
        const sign = Math.sign(this._flick), base = Math.atan2(this.lock.x - c.pos.x, this.lock.z - c.pos.z);
        let best = null, bd = 1e9;
        for (const t of this.candidates()) {
          if (t === this.lock) continue;
          const dx = t.x - c.pos.x, dz = t.z - c.pos.z, d = Math.hypot(dx, dz); if (d > 14) continue;
          const da = angleDiff(base, Math.atan2(dx, dz));
          if (Math.sign(da) !== sign || Math.abs(da) < 0.03) continue;
          const s = Math.abs(da) + d * 0.05 + (isFoe(t) ? 0 : 1);
          if (s < bd) { bd = s; best = t; }
        }
        if (best) { this.lock = best; this._pull = 0; }
        this._flick = 0; this._flickCd = 0.32;
      }
      // nobody else on that side, and he keeps pulling away: he wants the mark for himself. Aiming free, till the button is let go
      if (c.armed && this.lock) { this._pull = (this._pull || 0) * Math.exp(-1.2 * dt) + input.lookX; if (Math.abs(this._pull) > 0.8) { this.free = true; this.lock = null; } }
      if (this.lock) { input.lookX = 0; input.lookY *= 0.3; }
    } else { this.lock = null; this._flick = 0; this._pull = 0; this.free = false; }
    cam.watch = held && !this.lock && a.watch && a.watch.live ? a.watch : null;

    // is there a Draft about? (the touch Focus button shows then)
    this._nearT = (this._nearT || 0) - dt;
    if (this._nearT <= 0) {
      this._nearT = 0.25; this.foeNear = !!(a.watch && a.watch.live);
      if (a.drafts) for (const t of a.drafts.targets) if (t.alive && Math.hypot(t.x - c.pos.x, t.z - c.pos.z) < 14) { this.foeNear = true; break; }
      // ...and is anything awake after him? (then he keeps his guard up: animator.js)
      c.threat = (this.foeNear && a.drafts.alarm > 0.25) || (a.cairns || []).some((t) => t.alive === true && Math.hypot(t.x - c.pos.x, t.z - c.pos.z) < 13);
    }
    c.lockTarget = this.lock;
    cam.lockOn = this.lock;
    this.softT = Math.max(0, this.softT - dt);

    // the reticle
    const show = c.armed && c.aim > 0.35 ? null : this.lock || (this.softT > 0 && standing(this.soft) ? this.soft : null);
    if (show) {
      const v = this._v.set(show.x, (show.top ?? (show.y0 ?? 0) + 1.4) - 0.15, show.z).project(a.camera);   // at its head, clear of his
      const on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      this.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * innerWidth}px, ${(-v.y * 0.5 + 0.5) * innerHeight}px)`;
      this.el.classList.toggle('on', on);
      this.el.classList.toggle('soft', !this.lock);
    } else this.el.classList.remove('on');
  }
}

export { standing };
