/**
 * One moment of a strand, played where it happens, by the people it belongs to.
 *
 *   call    a little before its hour they are sent for: on foot if she might see them set off, otherwise they are simply there (an hour early, or she could come round the corner first)
 *   wait    they are there, and so are their things. It begins when she is near and can see it, or as late as it can
 *   play    the steps, one after another. She can walk off, talk to somebody (it waits), or look the other way
 *   over    whatever became of it is written down, and everybody is let go
 *
 * Nobody is kept: they are held the way life/ holds people (`c.doing`), so the story, a fall, the cart, the winding or the
 * Stillness takes anyone it wants, and what is left of the moment puts itself away. If that happens before she has seen
 * half of it, and there is still time, it is begun again later; otherwise it has happened.
 */
import * as THREE from 'three';
import { CLIPS } from '../../animation/clips.js';
import { HELD } from '../life/held.js';
import { SETS } from '../life/sets.js';

const v = new THREE.Vector3(), PI = Math.PI, RAD = PI / 180, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
export const NEAR = 16, READ = (t) => 1.25 + t.length * 0.052;
export const val = (x, ...a) => (typeof x === 'function' ? x(...a) : x);
const BUSY = ['rundown', 'bed', 'door-in', 'enter', 'exit', 'door-out', 'standup', 'sitdown', 'getup'];

/** Might she see this spot just now? */
export function seen(G, p) {
  const P = G.player.pos; if ((p.x > 500) !== (P.x > 500) || G.fadeTo) return false;
  v.set(p.x, (p.y || 0) + 1.1, p.z); if (v.distanceTo(G.camera.position) > 34) return false;
  v.project(G.camera); return v.z < 1 && Math.abs(v.x) < 1.12 && Math.abs(v.y) < 1.2;
}
/** Seconds a list of steps takes, near enough: for the tool, and for how late one can begin. */
export function length(steps) {
  let t = 0;
  for (const s of steps || []) {
    if (!s) continue;
    if (Array.isArray(s) || s.all) { t += Math.max(0, ...(s.all || s).map((q) => length([q]))); continue; }
    if (s.say) { let x = ''; try { x = val(s.text, null) || ''; } catch (e) { x = 'about as long as a line usually is'; } t += READ(x) * 0.93 + (s.wait || 0); }
    else if (s.go) t += s.on ? 0 : (s.far ?? 2.2) / (s.run ? 2.6 : 1.25) + 0.4;
    else if (s.clip) t += s.on ? 0 : s.hold === true ? 0.4 : s.hold ?? s.t ?? (CLIPS[s.name]?.loop ? 2.6 : CLIPS[s.name]?.dur || 2);
    else if (s.in || s.out) t += s.put ? 0.35 : 3.4;
    else if (s.until) t += 2; else if (s.wait) t += s.wait; else if (s.put || s.look || s.turn) t += s.t ?? 0.35;
  }
  return t;
}

export class Run {
  constructor(X, e) {
    this.X = X; this.e = e; this.G = X.G; this.T = X.T(e.d); this.m = e.m; this.phase = 'call'; this.time = 0; this.watched = 0; this.stood = 0; this.i = 0; this.tasks = null;
    this.near = this.close = this.taken = this.gone = this.set = false; this.d = 999;
    this.cast = new Map(); this.things = new Map(); this.up = new Map(); this.back = [];
    this.B = X.place(val(e.m.at, this.T)); if (!this.B || this.G.still?.at(this.B.pos) > 0.5) { this.dead = true; return; } // (nowhere to do it: no door any more, or the Stillness has it)
    for (const [k, q] of Object.entries(val(e.m.cast, this.T) || {})) this.cast.set(k, { k, posed: q !== null, inside: q === 'in', q: q && typeof q === 'object' && !Array.isArray(q) ? q : { at: q }, on: false, carries: null });
    this.steps = this._list(val(e.m.play, this.T)); this.len = length(this.steps); this.props = val(e.m.props, this.T) || {};
  }
  _list(l) { return (l || []).filter(Boolean); }
  c(k) { return this.G.campaign.c(k); }

  /* ------------------------------------------------------------ places */

  /** A person, a prop, an offset from the moment's place, somewhere else altogether, or 'you'. */
  point(q) {
    if (q === undefined || q === null) return this.B.pos; if (q.isVector3) return q;
    if (Array.isArray(q)) return typeof q[0] === 'string' ? this.X.place(q)?.pos : this.X.offset(this.B, q);
    if (q === 'you' || q === 'ilse') return this.G.player.pos;
    const th = this.things.get(q); if (th) return th.in ? this.point(th.in) : th.m.position;
    return (this.cast.has(q) || this.c(q) ? this.c(q)?.pos : this.X.place(q)?.pos) || null;
  }
  /** Degrees (0 is out of the door, or south), or something to look towards. */
  _yaw(from, f) { if (typeof f === 'number') return this.B.yaw + f * RAD; const p = this.point(f); return p ? yawTo(from, p) : this.B.yaw; }
  /** Where somebody, or a thing, is going to be when it begins, not where they happen to be now. */
  _willBe(f) { if (typeof f !== 'string') return f; const o = this.cast.get(f), p = this.props?.[f], at = o ? o.q.at ?? o.q.pos : Array.isArray(p) ? p[1] : null; return Array.isArray(at) ? this.point(at) : f; }
  /** Where somebody stands to begin with. */
  _mark(E) {
    const q = E.q, at = q.at ?? q.pos ?? [0, 0.6], pos = this.point(at)?.clone(); if (!pos) return null; let yaw;
    if (q.face !== undefined && q.face !== null) yaw = this._yaw(pos, this._willBe(q.face));
    else { const o = [...this.cast.values()].filter((z) => z !== E && z.posed && !z.inside && Array.isArray(z.q.at)).map((z) => this.point(z.q.at)).find(Boolean); yaw = yawTo(pos, o || (flat(this.B.pos, pos) > 0.2 ? this.B.pos : { x: 0, z: 0 })); }
    const floor = this.G.world.floor(pos.x, pos.z); return { pos, yaw, clip: q.sit ? q.clip || 'sit' : q.clip, over: q.over, sit: q.sit, high: pos.y - floor > 1.4 };
  }

  /* ------------------------------------------------------------ people */

  has(k) { const c = this.c(k); return !!c && !c.stopped && c.doing?.strand === this && c.state !== 'rundown'; }
  _free(c, h) { return !!c && !c.stopped && !c.caught && !c.busy && !c.chatWith && !c.steady && !c.doing?.R && !BUSY.includes(c.state) && !this.X.wanted(c, h); }
  _claim(c) { if (c.doing) { c.doing.R = this; c.doing.strand = this; } }
  /** Send somebody somewhere, to stay there until told otherwise. */
  _start(k, stop, o = {}, instant = false) {
    const c = this.c(k), E = this.cast.get(k), over = o.over || E.carries?.over || null;
    if (this.up.has(c) && !stop.high) this._down(c);
    this.G.life.start(c, { name: 'strand', a: { say: val(this.m.say, this.T) || 'busy with something', trip: [], clip: 'held' }, run: o.run === true ? 0.8 : o.run, slow: o.slow, over, stops: [{ pos: stop.pos, yaw: stop.yaw, t: 1e9, clip: stop.clip || undefined, over: stop.over || E.carries?.over || undefined }] }, instant);
    this._claim(c); c.env.surfaceY = 0; E.clip = stop.clip || null; if (stop.sit) c.env.seatY = stop.pos.y + stop.sit; if (instant) { c.path = []; c.body.setVisible(true); } if (stop.high) { this._raise(c, stop.pos.y); if (c.path) c.path = instant ? [] : [stop.pos.clone()]; } this._hands(k);
  }
  /** Indoors, and staying in. */
  _within(c) { c.doing = { name: 'strand', a: { say: '', trip: [] }, trip: { name: 'strand', a: { trip: [] }, stops: [] }, i: 0, t: 1e9, age: 0, phase: 'in' }; this._claim(c); }
  _enter(c) { const D = c.doing; c._enterHome(); c.doing = D; D.phase = 'in'; } // (going in lets go of whatever they were at)
  /** Up on a roof: the floor is what is under them, not the street. */
  _raise(c, y) {
    if (this.up.has(c)) return; const E = c.env, F = this.G.world.field, was = [E.floor, E.ground], n = new THREE.Vector3(0, 1, 0); let at = y;
    E.floor = (x, z) => { const f = F.floor(x, z, at + 0.9); if (Math.abs(f - at) < 1.3) at = f; return at; }; E.ground = () => ({ y: at, n }); c.body.pos.y = y; this.up.set(c, was);
  }
  _down(c) { const w = this.up.get(c); if (w) [c.env.floor, c.env.ground] = w; this.up.delete(c); }
  /** She is standing in the only way through, or something is: they get by, a step at a time. */
  _squeeze(E, c) {
    if (!E.at0 || flat(E.at0, c.pos) > 0.5) { E.at0 = c.pos.clone(); E.at0.t = this.G.life.t; return; } if (this.G.life.t - E.at0.t < 4) return; const q = c.path[0], d = flat(c.pos, q), k = Math.min(1, 1.6 / (d || 1));
    c.body.pos.x += (q.x - c.pos.x) * k; c.body.pos.z += (q.z - c.pos.z) * k; if (k === 1 && c.path.length > 1 && !q.portal) c.path.shift(); E.at0 = null;
  }
  /** Late, and nobody is watching: as far along the way as she can't see. */
  _hurry(c) {
    const G = this.G; if (this.fast) { c.body.pos.copy(c.path.at(-1)); c.path.splice(0, c.path.length - 1); return; } if (seen(G, c.pos)) return; const at = c.pos.clone(), p = new THREE.Vector3(); let n = 0;
    for (; n < c.path.length; n++) { const q = c.path[n], d = flat(at, q); if (q.portal) { if (seen(G, q.portal)) break; at.copy(q.portal); c.body.pos.copy(at); continue; } let ok = true; for (let i = 1, k = Math.ceil(d); i <= k; i++) { p.set(at.x + (q.x - at.x) * i / k, 0, at.z + (q.z - at.z) * i / k); p.y = G.world.floor(p.x, p.z); if (seen(G, p)) { ok = false; break; } c.body.pos.copy(p); } if (!ok) break; at.copy(q); }
    c.path.splice(0, Math.min(n, c.path.length - 1));
  }
  /** Somebody is sent for. True once they are where they should be. */
  _call(E, h) {
    const c = this.c(E.k), G = this.G; if (!c) return false; const M = (E.mark ||= E.inside ? { pos: c.home?.door.outside, yaw: 0 } : this._mark(E)); if (!M?.pos) return false;
    if (E.on && this.has(E.k) && c.state === 'walk' && c.path?.length) this._squeeze(E, c); if (E.on && this.has(E.k)) { if (c.state === 'walk' && c.path?.length && (this.fast || h > this.m.hours[0] - 0.2)) { this._hurry(c); if (!E.late && !E.inside && h > this.m.hours[0] + 0.1 && c.arch !== 'elder' && c.path.length && flat(c.pos, M.pos) > 3) { E.late = true; this._start(E.k, M, { run: 0.55 }); return false; } } if (E.inside && c.state === 'station') this._enter(c); return E.inside ? c.state === 'inside' : c.state === 'station'; }
    E.on = false; if (['standup', 'door-out', 'exit'].includes(c.state)) return false; E.up = false; if (!this._free(c, h)) return false; const far = this.fast || !seen(G, M.pos), away = this.fast || c.state === 'inside' || !seen(G, c.pos); // (while time is hurried by, everybody simply is where they should be)
    if (E.inside) {
      if (c.state === 'inside' || away) { if (c.state !== 'inside') c._goInside(true); this._within(c); E.on = true; return true; }
      this._start(E.k, { pos: c.home.door.stand, yaw: c.home.door.yaw }); E.on = true; return false;
    }
    if (E.far === undefined || (this.ck2 = (this.ck2 || 0) + 1) % 40 === 0) { let a = c.pos, n = 0; for (const p of away && far ? [] : this.G.world.path(c.pos.clone(), M.pos.clone())) { n += flat(a, p); a = p; } E.far = n; } // (over the canal the way round is half as long again)
    const slow = c.arch === 'elder', lead = away && far ? 1.2 : Math.min(2.4, E.far / (slow ? 6.5 : 8) + 0.3), late = !slow && (E.far > 15 || h > this.m.hours[0]); if (h < this.m.hours[0] - lead) return false;
    if (M.high || (far && away)) { if (!far || !away) { if (M.high && h >= this.m.hours[0] && !this.faded && G.player.state === 'free' && G.player.pos.distanceTo(M.pos) < 9) { this.faded = true; G.fadeOut(() => { if (!this._free(c, G.hour)) return; if (c.state === 'inside') c.body.setVisible(true); this._start(E.k, M, {}, true); E.on = true; if (this.m.arrive) G.toast(val(this.m.arrive, this.T)); }); } return false; } if (c.state === 'inside') c.body.setVisible(true); this._start(E.k, M, {}, true); E.on = true; return false; }
    if (c.state === 'inside') { if (c.home && seen(G, c.home.door.outside)) { c._exitHome(); E.up = true; } else { c.body.setVisible(true); if (c.home) c.body.pos.copy(c.home.door.outside); c.state = 'idle'; c.timer = 9; } return false; }
    if (c.state === 'seated') { c._release(); c.state = 'standup'; c.body.play('standUp', { fade: 0.25 }); E.up = true; return false; }
    this._start(E.k, M, { run: late ? 0.5 : 0 }); E.on = true; return false;
  }

  /* ------------------------------------------------------------ things */

  _prop(id) {
    let th = this.things.get(id); if (th) return th; const q = this.props[id]; if (!q) { console.error('strand', this.e.key, 'has no prop', id); return null; }
    const [kind, at = null, yaw = 0, o = {}] = Array.isArray(q) ? q : [q], key = `${this.e.d.id}.${id}`, named = typeof kind === 'string', hand = named && !SETS[kind] && HELD[kind.split(':')[0]];
    th = { id, at, yaw: (typeof yaw === 'number' ? yaw : 0) * RAD, o: typeof yaw === 'object' ? yaw : o, in: null, m: hand ? this.X.make(`held.${kind}`, (k) => HELD[kind.split(':')[0]](k, 1, kind.split(':')[1])) : this.X.make(key, kind) }; th.m.visible = false; this.things.set(id, th);
    // to be carried it has to be made by the kit; then it is a held thing like any other (life/held.js)
    th.held = hand ? kind : named || kind.length ? `st_${key.replace(/\W/g, '_')}` : null;
    if (th.held && !hand) { const make = named ? SETS[kind].make : (k) => kind(k, THREE), [x, y, z] = th.o.lift || [0, 0.94, 0.34]; HELD[th.held] = (k, s) => (th.o.hand && th.o.hand !== 'B' ? make(k) : k.at(x, y, z, 0, () => make(k))); }
    return th;
  }
  _setThings() { for (const id of Object.keys(this.props)) { this.X.lend(this.e.d, id, true); const th = this._prop(id); if (th.at === null) th.m.visible = false; else if (typeof th.at === 'string' && (this.cast.has(th.at) || th.at === 'ilse')) this.give(id, th.at, th.o.hand, th.o.over); else this.putDown(id, th.at, th.yaw); } }
  _body(k) { return k === 'ilse' ? this.G.player.body : (this.c(k) || this.G.low.person(k))?.body; }
  /** Into somebody's hands. hand: 'R', 'L', or both arms, 'B'. over: how the arms are held. */
  give(id, k, hand, over) {
    const th = this._prop(id); if (!th) return; this._loose(th); th.m.visible = false; hand ||= th.o.hand || (th.held && !th.held.startsWith('st_') ? 'R' : 'B'); th.in = k;
    const E = k === 'ilse' ? (this.mine = {}) : this.cast.get(k); if (!E) return; E.carries = { id, hand, name: th.held, over: over ?? th.o.over ?? (hand === 'B' ? 'carryCloth' : null) }; this._hands(k);
    if (k === 'ilse' || (this.has(k) && this.c(k).state !== 'inside')) this._body(k).overlay(E.carries.over, 0.3);
  }
  /** Worn: it goes with a bone. at: [x, y, z] from it. */
  wear(id, k, bone = 'chest', at = [0, 0, 0]) { const th = this._prop(id); if (!th) return; this._loose(th); th.in = k; th.m.visible = true; th.worn = this.X.dress(this._body(k), th.m, bone, at); }
  _hands(k) { const B = this._body(k), q = (k === 'ilse' ? this.mine : this.cast.get(k))?.carries; if (B) { B.hands = q ? { B: null, [q.hand]: q.name } : null; B.grip = q?.over || null; } }
  /** Out of whoever's hands, off whatever it was on. */
  _loose(th) {
    if (th.worn) { this.X.undress(th.worn); th.worn = null; } if (th.b) { const O = this.G.world.obstacles, i = O.indexOf(th.b); if (i >= 0) O.splice(i, 1); th.b = null; }
    if (!th.in) return; const k = th.in, E = k === 'ilse' ? this.mine : this.cast.get(k), B = this._body(k); th.in = null; if (!E?.carries || E.carries.id !== th.id) return; E.carries = null; if (B) { B.hands = B.grip = null; if (k === 'ilse' || this.has(k)) B.overlay(null, 0.35); }
  }
  putDown(id, at, yaw = 0, y) {
    const th = this._prop(id), p = this.point(at)?.clone(); if (!th || !p) return; this._loose(th); if (y !== undefined) p.y += y; const own = Array.isArray(at) && typeof at[0] === 'string' ? this.X.place(at).yaw : this.B.own ? this.B.yaw : 0;
    th.m.position.copy(p); th.m.rotation.y = own + yaw; th.m.visible = true; if (th.o.block) this.G.world.obstacles.push((th.b = { x: p.x, z: p.z, r: th.o.block }));
  }

  /* ------------------------------------------------------------ steps */

  _begin() {
    const L = this.G.life; this.phase = 'play'; this.i = 0; this.tasks = null; this.time = this.watched = 0; if (!this.set) this._setThings(); this.set = true;
    if (!this.close) return; L.chatter.stop(); L.manner.glance(this.B.pos, 11, [...this.cast.keys()].map((k) => this.c(k)).find((q) => q?.awake), 2.4);
  }
  /** One step, as something to be asked every frame whether it is done. */
  _task(s) {
    const G = this.G, L = G.life, nothing = () => true, timer = (t) => () => (t -= this.dt) <= 0;
    if (!s) return nothing; if (Array.isArray(s) || s.all) { const l = this._list(s.all || s).map((q) => this._task(q)); return () => { for (let i = l.length - 1; i >= 0; i--) if (l[i]()) l.splice(i, 1); return !l.length; }; }
    if (s.if && !s.if(this.T)) return nothing;
    if (s.say) return this._say(s, nothing, timer); if (s.go) return this._go(s, nothing); if (s.look || s.turn) return this._lookAt(s, nothing, timer); if (s.clip) return this._clip(s, nothing);
    if (s.put) return this._put(s, timer); if (s.in) return this._goIn(s.in); if (s.out) return this._comeOut(s);
    if (s.wear) { this.wear(s.wear, s.on, s.bone, s.at); return timer(0.3); }
    if (s.swap) { const a = this._prop(s.swap), b = this._prop(s.to); if (a && b) { b.m.position.copy(a.m.position); b.m.rotation.copy(a.m.rotation); this._loose(a); a.m.visible = false; b.m.visible = true; } return nothing; }
    if (s.hide || s.show) { const th = this._prop(s.hide || s.show); if (th) { if (s.hide) this._loose(th); th.m.visible = !s.hide; } return nothing; }
    if (s.stop || s.over) { const k = s.stop || s.over, c = this.c(k), E = this.cast.get(k); if (!this.has(k) || c.state === 'inside') return nothing; const o = s.name || E.carries?.over || null; if (s.stop) { E.clip = null; if (c.state === 'station') { c.body.play('idle', { fade: 0.4 }); } } c.fid = null; c.body.overlay(o, 0.35, true); return timer(0.2); }
    if (s.until) { let t = 0; return () => (t += this.dt) > (s.max ?? 20) || !!this.X._try(this.e.d, () => s.until(this.T, this), true); }
    if (s.sound) { const p = this.point(s.at); if (p && G.player.pos.distanceTo(p) < 40) L.noise(s.sound, p.x, p.z, { ref: 5, gain: s.gain ?? 1, rate: s.rate ?? 1 }); return s.wait ? timer(s.wait) : nothing; }
    if (s.do) { this.X._try(this.e.d, () => s.do(this.T, this)); return nothing; }
    return timer(s.wait || 0);
  }
  _say(s, nothing, timer) {
    const k = s.say, c = this.c(k), text = val(s.text, this.T), E = this.cast.get(k), L = this.G.life; if (!text || !this.has(k)) return nothing;
    const loud = s.loud ?? !this.spoke; this.spoke = true; if (this.close) L.chatter.bark(c, text, { loud, low: s.low, far: 24 });
    if (!E.carries && !E.clip && c.state === 'station' && !c.body.anim.overlay?.target) L.manner.habit(c, L.manner.gesture(text, c), READ(text) * 0.8);
    for (const o of this.cast.keys()) if (o !== k && this.has(o)) { const q = this.c(o); if (!q.eye || q.eye.t < 0.4) q.eye = { at: c, t: READ(text) * 0.8, w: 0.8 }; }
    return s.on ? nothing : timer(READ(text) * 0.93 + (s.wait || 0));
  }
  _go(s, nothing) {
    const k = s.go, c = this.c(k), E = this.cast.get(k); if (!this.has(k) || c.state === 'inside') return nothing; let to = this.point(s.to)?.clone(); if (!to) return nothing;
    if (typeof s.to === 'string' && (this.c(s.to) || s.to === 'you')) to.addScaledVector(v.copy(c.pos).sub(to).setY(0).normalize(), s.short ?? 0.85);
    const high = this.up.has(c), yaw = s.face !== undefined ? this._yaw(to, s.face) : flat(c.pos, to) > 0.2 ? yawTo(c.pos, to) : c.body.yaw; if (E.clip === 'sit') c.body.pos.addScaledVector(v.set(Math.sin(c.body.yaw), 0, Math.cos(c.body.yaw)), 0.34);
    this._start(k, { pos: to, yaw, high, sit: s.sit, clip: s.sit ? 'sit' : undefined }, { run: s.run, slow: s.slow, over: s.over }); if (high) c.path = [to.clone()]; if (s.on) return nothing;
    let t = 0; const max = 6 + flat(c.pos, to) * 1.6; return () => { if ((t += this.dt) > max && this.has(k) && c.state === 'walk') { c.path = []; c.body.pos.x = to.x; c.body.pos.z = to.z; } return !this.has(k) || c.state === 'station'; };
  }
  _lookAt(s, nothing, timer) {
    const k = s.look || s.turn, c = this.c(k), E = this.cast.get(k); if (!this.has(k) || c.state === 'inside') return nothing; const p = typeof s.at === 'number' ? null : this.point(s.at), y = this._yaw(c.pos, s.at);
    if (p) c.eye = { at: s.at === 'you' ? this.G.player : this.c(s.at) && !this.things.has(s.at) ? this.c(s.at) : p.clone().setY((p.y || 0) + 0.2), t: s.for || 3, w: 0.95 };
    if (c.state !== 'station' || s.eyes || E.clip || Math.abs(wrap(y - c.body.yaw)) < 0.3) return timer(0.35); const d = c.doing, q = d.trip.stops[d.i]; if (q) q.yaw = y;
    c._turnTo(y, () => { if (c.doing === d) c.state = 'station'; }); return () => c.state !== 'turn';
  }
  _clip(s, nothing) {
    const k = s.clip, c = this.c(k), q = CLIPS[s.name], E = this.cast.get(k); if (!q || !this.has(k) || c.state === 'inside') return nothing; c.fid = null; const up = q.upper;
    const back = () => { if (!this.has(k) || E.at !== s) return; E.clip = null; if (up) c.body.overlay(E.carries?.over || null, 0.4); else if (c.state === 'station') { c.body.play('idle', { fade: 0.4 }); if (E.carries) c.body.overlay(E.carries.over, 0.3); } };
    E.at = s; E.clip = up ? null : s.name; if (up) c.body.overlay(s.name, 0.35, true); else { if (!E.carries || !s.keep) c.body.overlay(null, 0.2); c.body.play(s.name, { fade: 0.3 }); }
    let t = 0; const freeze = s.freeze, long = typeof s.hold === 'number' ? s.hold : s.t ?? (q.loop ? 2.6 : q.dur - 0.15);
    const step = () => { t += this.dt; if (freeze !== undefined && t >= freeze) { const A = up ? c.body.anim.overlay : c.body.anim.base; if (A?.name === s.name) A.speed = 0; if (s.hold === true || s.hold === undefined) return true; } if (freeze === undefined && s.hold === true) return t > (s.t ?? 0.4); if (t < long) return false; back(); return true; };
    if (s.on) { this.back.push(step); return nothing; } return step;
  }
  _put(s, timer) {
    const id = s.put; if (s.in) { this.give(id, s.in, s.hand, s.over); return timer(s.t ?? 0.35); } if (!s.t) { this.putDown(id, s.at ?? [0, 0], (s.yaw || 0) * RAD, s.y); return timer(0.25); }
    const th = this._prop(id), b = this.point(s.at ?? [0, 0]).clone(); if (s.y !== undefined) b.y += s.y; if (th.in) { const B = this._body(th.in), y = B.yaw; this._loose(th); th.m.position.set(B.pos.x + Math.sin(y) * 0.36, B.pos.y + 0.95, B.pos.z + Math.cos(y) * 0.36); } th.m.visible = true;
    const a = th.m.position.clone(), y0 = th.m.rotation.y, y1 = s.yaw === undefined ? y0 : (this.B.own ? this.B.yaw : 0) + s.yaw * RAD; let t = 0;
    return () => { t += this.dt; const u = Math.min(1, t / s.t), e = u * u * (3 - 2 * u), fall = b.y < a.y - 0.5 && !s.even ? u * u : e; th.m.position.set(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * fall, a.z + (b.z - a.z) * e); th.m.rotation.y = y0 + (y1 - y0) * e; return u >= 1; };
  }
  /** In at their own door. */
  _goIn(k) {
    const c = this.c(k), d = c?.home?.door; if (!d || !this.has(k) || c.state === 'inside') return () => true; let on = 0, t = 0; const E = this.cast.get(k); E.going = true; // (going in lets go of them for a moment)
    return () => {
      t += this.dt; if (!this.has(k) && on < 2) { E.going = false; return true; } if (c.state === 'inside') { this._within(c); E.going = false; return true; } if (t > 14) { c._goInside(true); this._within(c); E.going = false; return true; }
      if (!on) { on = 1; this._start(k, { pos: d.stand, yaw: d.yaw }); } else if (on === 1 && c.state === 'station') { on = 2; if (E.carries) c.body.overlay(null, 0.2); this._enter(c); } return false;
    };
  }
  _comeOut(s) {
    const k = s.out, c = this.c(k), d = c?.home?.door; if (!d || !this.has(k) || c.state !== 'inside') return () => true; let t = 0, on = 0;
    return () => {
      t += this.dt; if (on < 2) { d.want = 1; d.hold = 0.9; } if (!on && t > 0.6) {
        on = 1; c.body.setVisible(true); c.body.pos.copy(d.inside); c.body.yaw = d.yaw + PI; const p = (s.to ? this.point(s.to) : d.outside).clone(); this._start(k, { pos: p, yaw: s.face !== undefined ? this._yaw(p, s.face) : d.yaw + PI }, { over: s.over });
        c.path = s.to && flat(p, d.outside) > 1 ? [d.outside.clone(), p] : [p]; if (this.close) this.G.life.noise('latch', d.outside.x, d.outside.z, { ref: 5 });
      } else if (on === 1 && flat(c.pos, d.inside) > 1.3) on = 2; return (on && !this.has(k)) || (on && c.state === 'station') || t > 14;
    };
  }

  /* ------------------------------------------------------------ what can be done about it */

  offer() {
    const H = this.m.hinge, G = this.G; if (!H || this.taken || this.scene || this.phase !== 'play' || this.i < (H.from ?? 0) || this.i > (H.to ?? 999) || (H.when && !H.when(this.T))) return null;
    const p = this.point(val(H.pos, this.T)); return p && G.player.pos.distanceTo(p) < 14 ? { pos: p, r: H.r || 2.4, label: val(H.label, this.T) } : null;
  }
  take() {
    const G = this.G, H = this.m.hinge, C = G.campaign, P = G.player, T = this.T, X = this.X, p = this.point(val(H.pos, T)); if (this.scene || this.taken) return; G.wait.stop(); G.life.chatter.stop(); if (p && flat(P.pos, p) > 0.3) P.body.yaw = yawTo(P.pos, p);
    const done = () => { this.scene = null; this.taken = true; if (H.done) X._try(this.e.d, () => H.done(T)); X.settle(this.e, 'took'); this.tasks = null; const next = H.then && X._try(this.e.d, () => val(H.then, T)); if (next) { this.steps = this._list(next); this.i = 0; } else if (!H.goOn) this.i = 999; this.rest = undefined; };
    if (!H.scene) { // done with the hands, without a page. Walking off in the middle leaves it undone
      P.moving = 0; const s = (this.scene = { act: true }); G.life.ilse.perform(H.clip || 'exchange', H.secs || 1.6, () => { if (this.scene !== s) return; Object.assign(T.S, val(H.set, T)); if (H.trust) C._effects({ trust: val(H.trust, T) }); if (H.toast) G.toast(val(H.toast, T)); done(); }); return;
    }
    let k = val(H.with, T); if (k === undefined) k = this.cast.has(H.pos) ? H.pos : [...this.cast.keys()].filter((q) => this.has(q) && this.c(q).state !== 'inside' && this.c(q).pos.distanceTo(P.pos) < 3.4).sort((a, b) => flat(this.c(a).pos, P.pos) - flat(this.c(b).pos, P.pos))[0];
    const c = k && this.c(k), b = { id: `${this.e.key}#`, title: val(H.title, T) || (c ? '' : this.e.d.name), T, into: T.S, scene: [].concat(X._try(this.e.d, () => val(H.scene, T), [])), done: () => { delete C.S.done[b.id]; done(); return null; } }; this.scene = b;
    if (c?.awake) { c.eye = null; c.fid = null; G.dialog = { c, n: 0, name: c.name, sub: '' }; c.startChat(P); P.state = 'chat'; P.body.play('idle', { fade: 0.3 }); } C.play(b, c?.awake ? c : null);
  }
  /** It waits a while at the hinge, for somebody to do something about it. */
  _waits(dt) {
    const H = this.m.hinge, G = this.G; if (!H || this.taken || this.gone || this.tasks || this.i !== (H.from ?? 0) || (H.when && !H.when(this.T))) return false;
    const p = this.point(val(H.pos, this.T)), by = this.close && p && G.player.pos.distanceTo(p) < 8; if (by) this.stood += dt; else if (this.close) this.shy = (this.shy || 0) + dt;
    if (this.close && this.stood < (H.wait ?? 25) && (by || this.shy < 14)) return true; this.gone = true; return false;
  }

  /* ------------------------------------------------------------ every frame */

  /** Is she near enough, with nothing but air between? */
  _look() {
    const G = this.G, W = G.world, P = G.player.pos, p = this.B.pos, d = (this.d = flat(P, p)); if ((P.x > 500) !== (p.x > 500) || (P.x > 500 && W.roomAt(P.x, P.z) !== W.roomAt(p.x, p.z))) { this.d = 999; return false; }
    if (d > (this.m.near || NEAR) + (this.phase === 'play' ? 4 : 0)) return false; if (P.x < -44 || P.x > 500 || G.player.move.high || this.B.high) return true;
    let shut = 0; for (let i = 1, n = Math.ceil(d); i < n; i++) { const x = P.x + (p.x - P.x) * i / n, z = P.z + (p.z - P.z) * i / n; if (Math.hypot(x - p.x, z - p.z) > 1.7 && !W.inWalkable(x, z, 0)) shut++; } return shut < 2;
  }
  update(dt, ctx) {
    const G = this.G, h = ctx.hour, [h0, h1] = this.m.hours; this.dt = dt; if (this.dead) { if (h >= h1) this.finish(); return; }
    if ((this.lk = (this.lk || 0) - dt) <= 0) { this.lk = 0.2; this.near = this._look(); } this.close = this.near && !G.fadeTo && !G.fight?.busy;
    if (this.scene && !this.scene.act && G.campaign.run?.b !== this.scene && G.campaign.away?.b !== this.scene) this.scene = null; // the page was shut before anything was said: it can be begun again
    if (this.scene?.act && G.player.state !== 'chat') this.scene = null;
    if (G.dialog || G.fadeTo || G.fight?.busy) return;
    if (this.phase !== 'play') {
      const turn = this.X.runs.some((r) => r !== this && r.phase === 'play' && r.close && flat(r.B.pos, this.B.pos) < 24); // one thing at a time, within earshot of each other
      if (turn && this.phase === 'wait' && h >= h0) this.queued = h; // (kept waiting by the one before it: it still has its turn, if it isn't too late)
      const next = (this.queued && h < h1 + 1.5 && h < this.queued + 0.5) || (this.close && !this.fast && h < h1 + 1.2 && [...this.cast.values()].every((E) => !E.posed || E.on)); /* (and while she stands and waits, so does it, for whoever is still on the way) */ if (h >= h1 && !turn && !next) return this.finish(); this.fast = ctx.fast >= 10; if (this.fast && this.near && this.phase === 'wait' && h >= h0) G.wait.stop();
      if ((this.ck = (this.ck || 0) - dt) > 0 && ![...this.cast.values()].some((E) => E.up)) return; this.ck = 0.2; // (whoever is getting up is met before they sit down again)
      let ready = true;
      for (const E of [...this.cast.values()]) { const c = this.c(E.k), maybe = E.q.maybe && h > h0 && !E.on; if (!E.posed || maybe) { if (!maybe && (!c || c.stopped)) ready = false; } else if (!this._call(E, h)) ready = false; }
      this.phase = ready ? 'wait' : 'call'; if (ready && !this.set && !seen(G, this.B.pos)) { this.set = true; this._setThings(); }
      if (ready && h >= h0 && !turn && ((this.close && !G.action.busy) || (!this.fast && this.d < 45 && h > h1 - this.len / 13))) this._begin(); return;
    }
    const P = G.player.pos, w = (this.was ||= P.clone()); this.still = flat(P, w) < dt * 1.8 ? (this.still || 0) + dt : 0; w.copy(P);
    this.time += dt; if (this.close) this.watched += dt; if (ctx.fast >= 10) { if (!this.near) return this.finish(); G.wait.stop(); }
    for (const E of this.cast.values()) if (E.on && !E.going && !this.has(E.k)) { if (E.q.maybe) { E.on = false; continue; } return this.broken(); }
    if (this.mine?.carries && G.player.state === 'free' && !G.player.move.high && !G.player.body.anim.overlay?.target) G.player.body.overlay(this.mine.carries.over, 0.3);
    if (this.back.length) this.back = this.back.filter((f) => !f()); if (this.scene || this._waits(dt)) return;
    if (!this.tasks) { if (this.i >= this.steps.length) { if ((this.rest = (this.rest ?? 1.4) - dt) <= 0) this.finish(); return; } this.tasks = this._task(this.steps[this.i]); }
    if (this.tasks()) { this.tasks = null; this.i++; } if (this.time > (this.m.max || 120)) this.finish();
  }
  /** In the midst of whoever is in it and can be seen. */
  middle(o) { let n = 2; o.copy(this.B.pos).multiplyScalar(2); for (const k of this.cast.keys()) { const c = this.c(k); if (c && this.has(k) && c.state !== 'inside' && flat(c.pos, this.G.player.pos) < 14) { o.add(c.pos); n++; } } return o.divideScalar(n); }
  /** Somebody has been called away in the middle of it. */
  broken() {
    this.tries = (this.tries || 0) + 1; if (this.taken || this.watched > this.len * 0.5 || this.G.hour > this.m.hours[1] - 0.25 || this.tries > 2) return this.finish();
    this._let(); this.phase = 'call'; this.set = this.gone = this.spoke = false; this.stood = this.shy = 0; for (const E of this.cast.values()) { E.on = E.going = false; E.carries = E.mark = null; E.far = undefined; E.up = E.late = false; }
  }
  finish() { if (this.phase === 'over') return; const all = this.i >= this.steps.length ? this.time : Math.max(this.len, this.time), saw = this.phase === 'play' && this.watched > 1 && this.watched > all * 0.5; this.X.settle(this.e, saw ? 'saw' : 'missed'); const mine = new Set(Object.keys(this.props || {})); this.stop(true); if (mine.size) this.X.swap(this.e.d, mine); }
  stop(done) { this._let(done); this.phase = 'over'; }
  /** Everybody goes back to their day, and the things go when she isn't looking. */
  _let(done) {
    const G = this.G; for (const th of this.things.values()) { const held = !!th.in, e = { m: th.m, o: th.b, d: this.e.d, id: th.id }; th.b = null; this._loose(th); if (th.m.visible && !held && seen(G, th.m.position)) this.X.linger.push(e); else this.X._drop(e); } if (!done) for (const id of this.things.keys()) this.X.lend(this.e.d, id, false); this.things.clear(); if (this.mine) { G.player.body.hands = G.player.body.grip = null; this.mine = null; }
    for (const E of this.cast.values()) {
      const c = this.c(E.k) || this.G.low.person(E.k); if (!c) continue; c.body.hands = c.body.grip = null; const high = this.up.has(c); if (high) this._down(c); if (c.doing?.strand !== this) continue; if (c.chatWith) { c.doing = null; c.actKey = null; continue; }
      if (high) { c.doing = null; c.placeForHour(G.hour); } else if (c.state === 'inside' || BUSY.includes(c.state)) { c.doing = null; c.actKey = null; } else { G.life._finish(c); c.actKey = null; }
    }
    this.back = []; this.tasks = null;
  }
}
