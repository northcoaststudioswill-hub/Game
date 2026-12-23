// The first post of the road: it stands inside the Low Gate, in the valley, where the road to the Low Country starts.
// It has been silent as long as anyone has known it, and says nothing when struck. Once he carries something out of one
// of the Low Country's places (gameplay/keeps.js) it takes up the others' note, and from then on he can go between it
// and any of them that is awake: home, to have it heard, and back to where the roads are.
//
// The land between is not one road, so he does not fly along it: he goes up into light, the picture goes pale, and he
// gathers again at the other end. Flag: lowPost_home.

import * as THREE from 'three';
import { clamp01, damp, smoothstep } from '../../core/math.js';
import { style } from '../../ui/theme.js';
import { postGeometry, slotLight, HAND, TALL } from './shape.js';

export const HOME = { id: 'home', x: 38.6, z: 4.4, name: 'Home, to the Low Gate', home: true };
const FLAG = 'lowPost_home', K = 0.74, FREQ = 146.83 / 2, SEEN = 95;
const _a = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);

export class Home {
  constructor(posts) { this.posts = posts; this.low = posts.low; this.p = { ...HOME, y: 0, freq: FREQ, nodes: 1, awake: false, lv: 0, kick: 0, item: null }; this.stage = ''; this.t = 0; this.wait = 6; }
  get going() { return !!this.stage; }
  get open() { return this.p.awake || !!(this.low.game && this.low.game.sandbox); }

  register(I, game) {
    const p = this.p, W = game.world; this.game = game; if (this.veil) this.veil.style.opacity = 0; this.stage = '';
    p.awake = !!game.player.progress.flags[FLAG]; p.lv = p.awake ? 1 : 0; p.y = W.collision.groundHeight(p.x, p.z, 30); p.yaw = Math.atan2(34 - p.x, 1 - p.z);
    if (this.group) { if (this.group.parent) this.group.parent.remove(this.group); this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    const g = this.group = new THREE.Group(); g.name = 'home-post'; game.scene.add(g);
    const m = new THREE.Mesh(postGeometry(W.strata), W.mats.arch); m.castShadow = m.receiveShadow = true; m.position.set(p.x, p.y, p.z); m.rotation.y = p.yaw; m.scale.setScalar(K); g.add(m);
    this.light = slotLight([p]); g.add(this.light.m);
    W.collision.addCylinder({ x: p.x, z: p.z, r: 0.5, y0: p.y - 1, y1: p.y + TALL * K, walkable: false, climbable: false, tag: 'home-post' });
    p.item = I.add({ id: 'home-post', position: new THREE.Vector3(p.x + Math.sin(p.yaw) * 0.3, p.y + HAND * K, p.z + Math.cos(p.yaw) * 0.3), radius: 1.9, prompt: 'Strike the post', onInteract: () => this._reach() });
    p.target = { name: 'home-post', group: new THREE.Object3D(), attention: { enabled: false }, x: p.x, z: p.z, y0: p.y, top: p.y + 1.6, state: 'standing', mode: null, update() {},
      strike: (at, fx, fz, power) => { if (Math.hypot(at.x - p.x, at.z - p.z) > 0.6 || at.y < p.y - 0.2 || at.y > p.y + TALL * K) return false; this.strike(clamp01(0.5 + power * 0.25)); return true; } };
  }
  _reach() {
    const g = this.game; if (this.going || this.posts.chooser.open || g.phase.active) return; const was = this.open;
    g.controller.startInteract(this.p.item.position, 0.62, () => { this.strike(0.8); this._ask = was; });
  }
  strike(k) {
    const g = this.game, p = this.p; if (this.low.posts.t - (p.at || -9) < 0.35) return; p.at = this.low.posts.t;
    if (!this.open) { if (g.sound && g.sound.clack) g.sound.clack(_a.set(p.x, p.y + 1, p.z), 0.5); g.hud.toast('A post by the road', '<i>Two tall prongs of fired clay. It takes the blow, and says nothing at all.</i>', 4); return; }
    p.kick = 1; this.posts.sound(p, 0.9 + k * 0.6); if (g.rings) g.rings.spawn(_a.set(p.x, p.y + 0.06, p.z), _up, 2.2); if (g.input.rumble) g.input.rumble(0.5, 0.25, 140);
  }

  /** From post a (one of the six, or this one) to b. */
  go(a, b) {
    const g = this.game, c = g.controller; if (this.stage || !g.phase || g.phase.active || !g.phase.toggle(c)) return false;
    if (!this.veil) { style('.lh-veil { position: fixed; inset: 0; z-index: 9; pointer-events: none; opacity: 0; background: radial-gradient(circle at 50% 55%, #fff3d6, #e9d3a4 70%, #cdb27e); }'); this.veil = document.createElement('div'); this.veil.className = 'lh-veil'; document.body.appendChild(this.veil); }
    this.b = b; this.a = a; this.stage = 'up'; this.t = 0; g.input.enabled = false; c.armed = false; document.body.classList.add('low-going'); a.kick = 1; return true;
  }
  _done() { const g = this.game; g.input.enabled = !(g.menu && g.menu.isOpen); document.body.classList.remove('low-going'); }
  _put() {
    const g = this.game, c = g.controller, b = this.b, home = b === this.p; if (!home) { this.low.ready(b.x, b.z); if (!this.posts.group) this.posts._build(); }
    const yaw = b.yaw ?? 0, x = b.x + Math.sin(yaw) * 2.4, z = b.z + Math.cos(yaw) * 2.4;
    // put down on the road's side of it: at home facing in, to the valley; out there facing along the road
    g.teleportTo(x, z, home ? yaw : yaw + 1.1);
    const ph = g.phase; ph.state = 'gather'; ph.t = 0; ph.presence = 1; g.character.group.visible = false; for (const e of g.character.eyes) e.visible = false; c.setWave(true); c.locked = true; if (ph.onPhase) ph.onPhase('in');
    b.kick = 1; this.posts.sound(b, 1.3); if (g.rings) g.rings.spawn(_a.set(x, c.pos.y + 0.05, z), _up, 3); if (g.input.rumble) g.input.rumble(0.35, 0.3, 160);
  }
  _choose() {
    const P = this.posts, g = this.game, list = P.woken.slice().sort((a, b) => a.x - b.x); if (!list.length || g.controller.state !== 'ground' || (g.menu && g.menu.isOpen)) return;
    P.chooser.show(this.p, list, (q) => this.go(this.p, q));
  }

  update(dt, ctx) {
    const g = this.game, p = this.p; if (!g || !this.group) return; if (!this.low.near) { this.posts.t += dt; this.posts.chooser.update(dt, ctx); }   // (the six are asleep while he is in the valley)
    const d = Math.hypot(ctx.pos.x - p.x, ctx.pos.z - p.z), c = ctx.c; this.group.visible = d < SEEN;
    // it takes up the note: when he first carries something, and nothing is going on
    if (!p.awake && (this.wait -= dt) <= 0) {
      this.wait = 1; const F = g.player.progress.flags; if ((F.keepNote || F.keepWeight || F.keepBreath || F.keepLine) && !g.sandbox && !this.low.busy() && !g.cine && !g.hud.toastEl.classList.contains('on')) {
        p.awake = true; g.player.setFlag(FLAG); g.journalNew = true; p.kick = 1; this.posts.sound(p, 1.2);
        g.hud.toast('One more answers', '<i>From a long way back up the road, where you came in: a note lower than any of these.</i><br><small>Strike any post that is awake, and it will carry you home to the Low Gate, or back.</small>', 10);
      }
    }
    if (d < SEEN || p.kick > 0) {
      const i = g.cairns.indexOf(p.target); if (d < 8 && i < 0) g.cairns.push(p.target); else if (d >= 8 && i >= 0) g.cairns.splice(i, 1);
      p.lv = damp(p.lv, p.awake ? 1 : 0, 1.6, dt); p.kick = Math.max(0, p.kick - dt * (0.16 + 0.5 * p.kick)); const A = this.light.k.array; A[0] = p.lv * 0.8; A[1] = p.kick; this.light.k.needsUpdate = true; this.light.m.visible = A[0] > 0.01 || p.kick > 0.01; this.light.u.uT.value += dt; this.light.u.uNight.value = ctx.night;
    }
    if (this._ask && c.state === 'ground') { this._ask = false; this._choose(); }
    if (!this.stage) return;
    this.t += dt; const ph = g.phase; g.input.enabled = false; c.invulnerable = true;
    if (this.stage === 'up') {
      this.veil.style.opacity = smoothstep(0.75, 1.45, this.t).toFixed(3); if (this.t < 1.5) return;
      if (!ph.isWave && this.t < 2.5) return; this._put(); this.stage = 'down'; this.t = 0;
    } else { c.locked = c.locked || ph.active; this.veil.style.opacity = (1 - smoothstep(0.15, 1.1, this.t)).toFixed(3); if (this.t > 1.15) { this.stage = ''; this.veil.style.opacity = 0; this._done(); } }
  }
}
