/**
 * Rescue sprints: when someone runs down, the Watch's handcart sets out for them at once instead of
 * at eight in the evening, and the courier can get there first.
 *
 *   call-out    a toast, a key over their head and an edge arrow, a countdown in the shared bar
 *   the run     half again what the run takes from here, plus six seconds and the winding itself
 *   the winding kneel beside them and HOLD interact; letting go lets the spring slip back. The cart
 *               waits for as long as the courier's hand is on the key, even when the time is up
 *   in time     more trust than a plain lend, and the quicker it was the less of her own wind it takes
 *   too late    the cart carries them off until the next morning (Events.carryOff)
 *
 * One rescue runs at a time; others wait their turn. When a rescue can't be made (too little wind,
 * the courier is resting, the clock is being hurried) none is offered, and the plain "Lend a turn"
 * stays, as it does with action moments switched off. The clock stops during conversations, and so
 * does the cart.
 */
import * as THREE from 'three';
import { CLIPS } from '../animation/clips.js';
import { placeName } from './events.js';

const REACH = 1.9;          // metres
const WIND = 3;             // seconds of holding for a full turn
const SLIP = 0.3;           // of a turn lost per second after letting go
const COST = [0.08, 0.15];  // the courier's wind: at best, at worst (a plain lend is 0.15)
const RUN_COST = 0.005;     // wind per second of running at normal pace
const MAX_WAIT = 1;         // game hours someone can lie there before a rescue is no longer offered
const HURRY = 10;           // clock multiplier from which the player is skipping time, not playing it

const first = (c) => c.name.split(' ')[0];
const ROLE = { worker: 'a worker', merchant: 'a merchant', scholar: 'a scholar', soldier: 'a watchman', elder: 'an elder', youth: 'a youth', aristocrat: 'one of the gentry', outcast: 'a drifter' };
const nameOf = (c) => (c.trust ? first(c) : ROLE[c.arch] || 'someone');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const length = (from, pts) => { let l = 0, a = from; for (const p of pts) { l += a.distanceTo(p); a = p; } return l; };

export class RescueSprint {
  constructor(game) {
    this.game = game;
    this.waiting = new Map(); // citizen -> game hours waited, or null once their rescue is over or missed
    this.cur = null;          // { c, limit, left, wind, tick }
    this.holding = false;
    this.cart = null;
  }

  /** The rescue under way is for this citizen: the plain lend and the evening round leave them be. */
  holds(c) { return this.cur?.c === c; }
  /** The courier's hand is on their key right now. */
  winding(c) { return this.holding && this.holds(c); }

  update(dt, ctx, camera) {
    const G = this.game;
    this._watch(ctx);
    if (this.cur && this.cur.c.state !== 'rundown') {
      // the Mender's people came by, or the day moved on
      this._end(); this.cart?.leave();
    }
    if (!this.cur) this._next(ctx);
    if (G.dialog && this.holding) this._letGo();
    if (this.cur && !G.dialog && !G.fadeTo) this._run(dt, ctx);
    this._draw(camera);
    if (!G.dialog) this.cart?.update(dt, this.cur);
  }

  /** Who is lying there, and for how long. */
  _watch(ctx) {
    for (const c of this.waiting.keys()) if (c.state !== 'rundown') this.waiting.delete(c);
    for (const c of this.game.citizens) {
      if (c.state !== 'rundown') continue;
      if (!this.waiting.has(c)) this.waiting.set(c, 0);
      const w = this.waiting.get(c);
      // time spent on someone else's rescue doesn't count against them
      if (w !== null && !this.cur) this.waiting.set(c, w > MAX_WAIT ? null : w + ctx.gameDt);
    }
  }

  /** Seconds to reach someone at a run, along the streets. */
  _runTime(c) {
    const P = this.game.player, A = P.body.anim;
    const speed = A.strideLength('run') / A.clipDur(CLIPS.run);
    return length(P.pos, this.game.world.path(P.pos.clone(), c.pos.clone())) / speed;
  }

  _next(ctx) {
    const G = this.game, P = G.player;
    if (!this.waiting.size || ctx.fast >= HURRY || G.dialog || G.fadeTo || G.action.owner || G.action.busy || G.errands.race || ctx.hour >= 19.8) return;
    if ((P.state !== 'free' && P.state !== 'seated') || P.energy < 0.25) return;
    let best = null, bt = Infinity;
    for (const [c, w] of this.waiting) if (w !== null) { const t = this._runTime(c); if (t < bt) { bt = t; best = c; } }
    if (!best) return;
    const limit = 6 + bt * 1.5 + WIND + (P.state === 'seated' ? 2 : 0);
    if (P.energy < 0.2 + limit * RUN_COST) return;
    this.waiting.set(best, null);
    this.cur = { c: best, limit, left: limit, wind: 0, tick: 0 };
    (this.cart ||= new Cart(G)).come(best.pos);
    G.toast(`${cap(nameOf(best))} has run down by ${placeName(best.pos)}. The Watch’s cart is on its way. Get there first!`);
    G.rumble(0.5, 0.5, 260); setTimeout(() => G.rumble(0.5, 0.5, 260), 420);
    G.sound.voice(best.dna.seed, 3, 0.1);
  }

  _run(dt, ctx) {
    const G = this.game, P = G.player, r = this.cur, c = r.c;
    const d = Math.hypot(P.pos.x - c.pos.x, P.pos.z - c.pos.z);
    const hold = G.input.interactHeld && d < REACH && P.energy > 0.02 && (P.state === 'free' || this.holding);
    if (hold && !this.holding) {
      this.holding = true;
      P.state = 'chat'; P.moving = 0;
      P.body.yaw = Math.atan2(c.pos.x - P.pos.x, c.pos.z - P.pos.z);
      P.body.play('repair', { fade: 0.25 });
      r.tick = 0;
    } else if (!hold && this.holding) this._letGo();

    // hurrying the clock hurries the cart
    r.left = Math.max(0, r.left - dt * (ctx.fast >= HURRY ? ctx.fast : 1));
    r.wind = Math.max(0, Math.min(1, r.wind + (hold ? dt / WIND : -dt * SLIP)));
    if (r.wind >= 1) { this._saved(); return; }
    if (r.left <= 0 && !hold) { this._late(ctx); return; }

    // ticks: the spring tightening under the hand, or the last seconds
    r.tick -= dt;
    if (hold && r.tick <= 0) { r.tick = 0.32 - 0.16 * r.wind; G.sound.click(); G.rumble(0.1 + 0.6 * r.wind, 0.15 + 0.4 * r.wind, 220); }
    else if (!hold && r.left < 5 && r.tick <= 0) { r.tick = 1; G.sound.click(); G.rumble(0.12, 0.25, 90); }

    const secs = Math.ceil(r.left), key = { pad: 'A', touch: 'the button' }[G.input.mode] || 'E';
    const cart = secs > 0 ? `the cart is ${secs} s away` : 'the cart is waiting for you';
    const near = d < REACH;
    G.action.hud('rescue', near || r.wind > 0
      ? { title: hold ? `Winding ${nameOf(c)}` : `Hold ${key} to wind ${nameOf(c)}`, text: hold ? `Keep holding: ${cart}` : r.wind > 0 ? `It’s slipping back: ${cart}` : cap(cart), frac: r.wind, tone: !hold && r.wind > 0 ? 'warn' : null }
      : { title: `${cap(nameOf(c))} has run down`, text: `${Math.round(d)} m · ${cart}`, frac: r.left / r.limit, tone: r.left / r.limit < 0.3 ? 'warn' : null });
  }

  _saved() {
    const G = this.game, P = G.player, { c, left, limit } = this.cur;
    const quick = Math.min(1, (2 * left) / limit), who = first(c); // half the time left is as good as it gets
    this._end();
    P.energy = Math.max(0.01, P.energy - (COST[1] + (COST[0] - COST[1]) * quick));
    G.rumble(0.8, 0.6, 350);
    this.cart?.leave();
    G.helpUp(c, 4 + Math.round(2 * quick), quick > 0.75 ? `${who} had barely gone cold; it took hardly any of your wind.` : left > 0 ? `You got to ${who} before the cart did.` : `The cart waited, and turned back empty. ${who} is up.`);
  }

  _late(ctx) {
    const G = this.game, { c } = this.cur;
    this._end();
    this.cart?.leave(true);
    G.rumble(0.4, 0, 500);
    G.events.carryOff(c, ctx.absHour);
    G.toast(`The Watch’s cart takes ${c.trust ? first(c) : 'them'} away. They won’t be back before morning.`);
  }

  _letGo() {
    this.holding = false;
    const P = this.game.player;
    if (P.state === 'chat' && !this.game.dialog) { P.state = 'free'; P.body.play('idle', { fade: 0.3 }); }
  }
  _end() {
    if (this.holding) this._letGo();
    this.cur = null;
    this.game.action?.hud('rescue', null);
    if (this.mark) this.mark.visible = false;
    if (this.arrow) this.arrow.hidden = true;
  }

  /** The prompt for the citizen being rescued. It wins over everything else in reach, held or not. */
  prompt() {
    const r = this.cur; if (!r) return null;
    const p = this.game.player.pos;
    if (Math.hypot(p.x - r.c.pos.x, p.z - r.c.pos.z) >= REACH || !(this.holding || this.game.player.state === 'free')) return null;
    return { label: this.holding ? 'Keep holding' : `Hold to wind ${r.c.trust ? first(r.c) : 'them'}`, act: () => {} };
  }

  /** A key over their head, and an arrow at the screen's edge when they're out of view. */
  _draw(camera) {
    if (!this.cur) return;
    const c = this.cur.c, G = this.game;
    if (!this.mark) {
      this.mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: keyTexture(), depthTest: false, transparent: true }));
      this.mark.renderOrder = 11; G.scene.add(this.mark);
      this.arrow = document.createElement('div');
      this.arrow.style.cssText = 'position:fixed;width:0;height:0;pointer-events:none;text-shadow:0 1px 3px #000c;z-index:3';
      this.arrow.innerHTML = '<i style="position:absolute;left:-22px;top:-13px;width:44px;height:26px;background:#ff8a5c;clip-path:polygon(100% 50%,0 0,25% 50%,0 100%)"></i><span style="position:absolute;left:-60px;width:120px;top:18px;text-align:center;font:700 14px system-ui,sans-serif;color:#ffd9c4"></span>';
      document.body.append(this.arrow);
    }
    this.mark.visible = !this.holding;
    this.mark.scale.setScalar(0.5 + 0.06 * Math.sin(performance.now() / 160));
    this.mark.position.copy(c.pos).setY(1.25);
    const p = this.mark.position.clone().project(camera);
    const off = p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.88;
    this.arrow.hidden = !off;
    if (!off) return;
    // a compass around the courier: up is straight ahead, down is behind the camera
    const f = camera.getWorldDirection(new THREE.Vector3()), x = c.pos.x - camera.position.x, z = c.pos.z - camera.position.z;
    const a = Math.atan2(x * f.x + z * f.z, z * f.x - x * f.z);
    this.arrow.style.left = `${50 + Math.cos(a) * 38}%`;
    this.arrow.style.top = `${50 - Math.sin(a) * 30}%`;
    this.arrow.firstChild.style.transform = `rotate(${-a}rad)`;
    this.arrow.lastChild.textContent = c.trust ? first(c) : 'Run down';
  }

  journal() {
    const G = this.game, out = [];
    if (this.cur) out.push(`${cap(nameOf(this.cur.c))} has run down by ${placeName(this.cur.c.pos)}. Reach them before the Watch’s cart does.`);
    for (const e of G.events.carried) { const c = G.citizens.find((q) => q.dna.id === e.id); if (c?.trust && !c.stopped && G.events.isCarried(c)) out.push(`The Watch has ${c.name} until the morning.`); }
    return out;
  }

  cancel() { this._end(); this.cart?.hide(); }
  reset() { this.waiting.clear(); this.game.events.carried = []; this.game.events.settled = []; }
}

/* ------------------------------------------------------------------ the Watch's handcart */

/** A self-winding handcart. It rolls in so as to arrive exactly when the time is up. */
class Cart {
  constructor(game) {
    this.game = game;
    const g = this.group = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.8 });
    const iron = new THREE.MeshStandardMaterial({ color: 0x8c6f3c, roughness: 0.45, metalness: 0.7 });
    const cloth = new THREE.MeshStandardMaterial({ color: 0x6d7480, roughness: 0.95 });
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    add(new THREE.BoxGeometry(0.8, 0.07, 1.6), wood, 0, 0.55, 0);
    for (const s of [-1, 1]) {
      add(new THREE.BoxGeometry(0.05, 0.22, 1.6), wood, s * 0.4, 0.68, 0);
      add(new THREE.BoxGeometry(0.05, 0.05, 0.8), wood, s * 0.32, 0.6, 1.15);
    }
    add(new THREE.BoxGeometry(0.7, 0.05, 0.05), iron, 0, 0.6, 1.55);
    const wheel = new THREE.TorusGeometry(0.38, 0.04, 6, 20).rotateY(Math.PI / 2), spoke = new THREE.BoxGeometry(0.04, 0.72, 0.05);
    this.wheels = [-1, 1].map((s) => { const w = add(wheel, iron, s * 0.48, 0.42, -0.1); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(spoke, wood); b.rotation.x = (i * Math.PI) / 3; w.add(b); } return w; });
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 6), iron, 0.4, 1.1, -0.75);
    add(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffc070, emissive: 0xff9a3c, emissiveIntensity: 1.6 }), 0.4, 1.5, -0.75);
    this.load = add(new THREE.CapsuleGeometry(0.24, 1.0, 4, 10).rotateX(Math.PI / 2), cloth, 0, 0.72, 0);
    g.visible = false; game.scene.add(g);
    this.path = null; this.mode = null; this.at = 0; this.len = 1;
  }

  /** Set out for someone: from the nearest street, or from where it already is. */
  come(target) {
    const W = this.game.world, g = this.group;
    if (!g.visible) {
      const ends = [0, 1, 2, 3].map((i) => new THREE.Vector3(Math.round(Math.cos(i * Math.PI / 2)) * 36, 0, Math.round(Math.sin(i * Math.PI / 2)) * 36));
      g.position.copy(ends.reduce((a, b) => (a.distanceTo(target) < b.distanceTo(target) ? a : b)));
    }
    this._route(g.position.clone(), W.path(g.position.clone(), target.clone()));
    this.len = Math.max(0.01, this.len - 1.2); // it stops beside them
    this.load.visible = false; this.mode = 'come'; g.visible = true;
  }
  leave(loaded = false) {
    if (!this.group.visible) return;
    this.load.visible = loaded; this.mode = 'leave';
    const p = this.group.position.clone(), out = p.length() < 1 ? new THREE.Vector3(1, 0, 0) : p.clone();
    // out along the nearest street
    const x = Math.abs(out.x) > Math.abs(out.z), end = x ? new THREE.Vector3(Math.sign(out.x) * 44, 0, 0) : new THREE.Vector3(0, 0, Math.sign(out.z) * 44);
    this._route(p, this.game.world.path(p.clone(), end));
  }
  hide() { this.group.visible = false; this.mode = null; }

  _route(from, pts) { this.path = [from, ...pts]; this.len = Math.max(0.01, length(from, pts)); this.at = 0; }

  update(dt, cur) {
    if (!this.mode) return;
    const was = this.at;
    if (this.mode === 'come' && cur) this.at = this.len * (1 - cur.left / cur.limit);
    else if (this.mode === 'leave') { this.at += dt * 1.7; if (this.at >= this.len) { this.hide(); return; } }
    let s = this.at;
    for (let i = 1; i < this.path.length; i++) {
      const a = this.path[i - 1], b = this.path[i], l = a.distanceTo(b);
      if (s <= l || i === this.path.length - 1) {
        this.group.position.lerpVectors(a, b, l ? Math.min(1, s / l) : 1);
        if (l > 0.01) {
          const d = Math.atan2(b.x - a.x, b.z - a.z) - this.group.rotation.y;
          this.group.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * (was === 0 ? 1 : Math.min(1, dt * 4));
        }
        break;
      }
      s -= l;
    }
    for (const w of this.wheels) w.rotation.x += (this.at - was) / 0.42;
  }
}

function keyTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const g = c.getContext('2d');
  g.translate(48, 48);
  g.fillStyle = '#b8402a'; g.strokeStyle = '#ffe3c4'; g.lineWidth = 5;
  g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill(); g.stroke();
  // a winding key: two loops and a stem
  g.lineWidth = 7;
  g.beginPath(); g.arc(-12, -11, 9, 0, Math.PI * 2); g.moveTo(21, -11); g.arc(12, -11, 9, 0, Math.PI * 2); g.moveTo(0, -11); g.lineTo(0, 24); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
