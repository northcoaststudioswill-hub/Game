/**
 * Small scenes in the street, and the people borrowed for them.
 *
 * People are held the way life/ holds them (`c.doing.R`): the story, a fall, the cart, the winding, the Stillness or bad weather takes
 * back whoever it wants, and the scene goes on without them or is over. A scene is a generator: it yields seconds, or something to be
 * asked every frame until it says yes. However it ends, everybody is let go and everything in anybody's hands is put away.
 */
import * as THREE from 'three';

export const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
export const V = (x = 0, z = 0) => new THREE.Vector3(x, 0, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const READ = (t) => 1.25 + t.length * 0.052;
export const nth = (l, i) => l[Math.min(l.length - 1, Math.max(0, i))];

export class Cast {
  constructor(folk) { this.folk = folk; this.G = folk.G; this.on = new Set(); }
  /** Is this somebody with nothing better to do? */
  free(c) { const G = this.G; return !!c && G.life.moments.free(c, true) && !c.caught && !c.halted && !c.doing?.strand && !G.campaign.override(c, G.hour) && !G.strands.needs(c); }
  /** Who is about and free, nearest first. */
  about(p, r, ok = () => true) { return this.G.citizens.filter((c) => this.free(c) && flat(c.pos, p) < r && ok(c)).sort((a, b) => flat(a.pos, p) - flat(b.pos, p)); }
  /** Send somebody somewhere, to stay there. face: a point, or a heading. */
  go(c, pos, face, o = {}) {
    const p = pos.clone(); this.G.world.resolve(p, 0.26); const yaw = typeof face === 'number' ? face : face ? yawTo(p, face) : c.body.yaw; if (c.state === 'seated') { c._release(); c.body.pos.addScaledVector(V(Math.sin(c.body.yaw), Math.cos(c.body.yaw)), 0.34); }
    this.on.add(c); this.G.life.start(c, { name: 'folk', a: { say: o.say || 'in the middle of something', trip: [], clip: 'held' }, run: o.run, slow: o.slow, over: o.carry, stops: [{ pos: p, yaw, t: 1e9, clip: o.clip, over: o.over }] }); if (c.doing) c.doing.R = this;
  }
  has(c) { return !!c && c.doing?.R === this && !['rundown', 'inside'].includes(c.state); }
  there(c) { return this.has(c) && c.state === 'station'; }
  /** What their arms do, where they stand. */
  over(c, name) { if (this.there(c)) { c.fid = null; c.body.overlay(name, 0.35, true); } }
  let(c) { this.on.delete(c); if (!this.has(c)) return; if (c.chatWith) { c.doing.R = null; return; } this.G.life._finish(c); }
  done() { for (const c of [...this.on]) this.let(c); }
}

export class Scene {
  constructor(folk, kind, make, at) { this.folk = folk; this.G = folk.G; this.kind = kind; this.at = at; this.cast = new Cast(folk); this.offers = []; this.t = 0; this.over = false; this.wait = null; this.gen = make.call(this, this); }
  /** Seconds it takes to read what has just been said. */
  say(c, text, o = {}) { if (!c?.awake) return 0; this.folk.say(c, text, o); return READ(text) * 0.9; }
  update(dt) {
    this.t += dt; this.dt = dt; if (this.G.player.pos.distanceTo(this.at) > 34 || this.t > 90) return this.stop();
    for (let n = 0; n < 40; n++) { if (typeof this.wait === 'number') { if ((this.wait -= dt) > 0) return; } else if (this.wait && !this.wait(dt)) return; const r = this.gen.next(); dt = 0; if (r.done) return this.stop(); this.wait = r.value; }
  }
  stop() { if (this.over) return; this.over = true; this.offers = []; try { this.gen.return(); } catch (e) { /* (it was in the middle of a word) */ } this.cast.done(); }
}

/** Somebody keeps beside her, wherever she goes (r metres to her left, `max` metres a second at most). Returns how far off they are. */
export function beside(G, c, dt, { r = 0.58, max = 1.35, arm = false } = {}) {
  const P = G.player, B = c.body, y = P.body.yaw, dx = P.pos.x + Math.cos(y) * r - B.pos.x, dz = P.pos.z - Math.sin(y) * r - B.pos.z, d = Math.hypot(dx, dz), sp = Math.min(max, d * 3.2), clip = d < 0.12 || (!P.moving && d < 0.3) ? 'idle' : sp > 1.9 ? 'run' : 'walk';
  if (c.state !== 'station') { c.state = 'station'; c.path = null; } if (c.doing) { c.doing.t = 1e9; c.doing.phase = 'stop'; } if (B.anim.base.name !== clip) B.play(clip, { fade: 0.25 });
  if (d > 0.12) { const s = Math.min(d, sp * dt); B.pos.x += dx / d * s; B.pos.z += dz / d * s; G.world.resolve(B.pos, 0.22); } B.anim.base.speed = clip === 'idle' ? 1 : Math.max(0.55, Math.min(1.3, sp / (clip === 'run' ? 2.4 : 1.15)));
  const a = wrap((d > 0.8 ? Math.atan2(dx, dz) : y) - B.yaw); B.yaw += Math.max(-dt * 4, Math.min(dt * 4, a)); const over = arm && d < 0.7 ? 'steadyWalk' : null; if (!c.fid && (B.anim.overlay?.target ? B.anim.overlay.name : null) !== over) B.overlay(over, 0.4, true);
  if (arm) c.env.targets.friend = P.body.char.bone('upperArm_L').getWorldPosition(c.env.targets.friend || V()); return d;
}
