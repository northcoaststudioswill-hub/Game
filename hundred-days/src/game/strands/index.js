/**
 * Days of their own (`G.strands`): small stories that run through the hundred days whether Ilse is there or not.
 * docs/STRANDS.md is the contract for a strand's file; its last part says how this was built.
 *
 *   index.js   which strands there are, what has become of them, hints, mornings, endings, what is left standing about
 *   stage.js   one moment being played: who is fetched, what they do, the prompt, and letting go of everybody
 *   page.js    where she finds them again: the line of days on the People page, and the rows on Today
 *   plaza/, water/   the strands themselves         example.js   one to copy; the tool uses it, the game doesn't
 *
 * This life's state is `D`: { s: { coat: {...} }, m: { 'coat.step': how }, end: { coat: [ending, day] }, heard, said }.
 *   how   'took' she did what could be done · 'saw' she watched · 'missed' it happened without her · 'off' it didn't happen
 * What she has seen in any life is in G.loop.D.seen, under 'coat.step', and 'coat:left' for an ending.
 */
import * as THREE from 'three';
import { KEY_OF } from '../cast.js';
import { putSet } from '../life/sets.js';
import { cityMaterialOf, cutThing, stand as standing } from '../life/cut.js';
import { Run, seen, val } from './stage.js';
import { between, daysOf, sayOf, todayRows } from './page.js';
import plaza from './plaza/index.js';
import water from './water/index.js';

const fresh = () => ({ s: {}, m: {}, end: {}, heard: {}, said: {}, news: [] });

export class Strands {
  constructor(G) {
    this.G = G; this.D = fresh(); this.defs = []; this.order = []; this.runs = []; this.left = new Map(); this.linger = []; this.dirty = new Set(); this.habits = []; this.each = []; this.worn = []; this.day = 0; this.asking = false;
    this.group = new THREE.Group(); this.group.name = 'strands'; G.scene.add(this.group);
    this.add(...plaza, ...water);
  }
  /** More strands (the tools do this with a file that isn't in the game). */
  add(...defs) {
    for (const d of defs) { this.defs = this.defs.filter((q) => q.id !== d.id); d.T = null; this.defs.push(d); }
    this.order = this.defs.flatMap((d) => d.moments.map((m, i) => ({ d, m, i, key: `${d.id}.${m.id}` }))).sort((a, b) => a.m.day - b.m.day || a.m.hours[0] - b.m.hours[0]); this._today();
  }
  get RunOf() { return Run; } // for the tools
  def(id) { return this.defs.find((d) => d.id === id); }
  _today() { this.today = this.order.filter((e) => e.m.day === this.G.day); }

  /* ------------------------------------------------------------ what a strand's file may ask */

  /** T: made once for each strand. */
  T(d) {
    if (d.T) return d.T; const X = this, G = this.G, C = G.campaign;
    return (d.T = {
      G, C, id: d.id,
      get S() { return (X.D.s[d.id] ||= {}); },
      get low() { return !!G.low?.open; },
      /** In an earlier life: 'coat.step' seen, 'coat:left' ended so; or a fact of loop/facts.js. */
      knows: (id) => ((id = id.replace('=', ':')), /[.:]/.test(id) ? !!G.loop?.seen(id) : [...Object.keys(G.loop?.D.seen || {})].some((k) => k.startsWith(`${id}.`) && G.loop.seen(k)) || !!G.loop?.knows(id)),
      /** In this one: watched, or taken part in. */
      saw: (id) => ['saw', 'took'].includes(X.D.m[X._key(d, id)]), took: (id) => X.D.m[X._key(d, id)] === 'took',
      /** How another strand came out, or null while it is still going. */
      out: (id = d.id) => X.D.end[id]?.[0] || null,
      here: (k) => { const c = C.c(k); return !!c && !c.stopped; },
      /** Something that stands there from now on: a kind from life/sets.js or a maker, [x, z] or [x, y, z], heading. */
      leave: (id, kind, at, yaw = 0, o = {}) => X._leave(d, id, kind, at, yaw, o),
      /** Somebody spends that part of every day there, when nothing else wants them. at as in a moment; o: { face, clip, over, seat } */
      habit: (who, hours, at, o = {}) => X._habit(d, who, hours, at, o),
      /** Something small that goes on happening: { hours, every (seconds), near (metres), at }. */
      /** Somebody has it on, from now on: a kind or maker, the bone it goes with, [x, y, z] from it. */
      wear: (id, who, kind, bone = 'chest', at = [0, 0, 0]) => { const c = C.c(who); if (c) X.dress(c.body, X.make(`${d.id}.${id}`, kind), bone, at); if (c) Object.assign(X.worn.at(-1), { d, id }); },
      /** Is somebody ('ilse' too) within r of a place? */
      near: (who, at, r = 2) => { const p = X.place(at)?.pos, c = who === 'ilse' ? G.player : C.c(who); return !!p && !!c && c.pos.distanceTo(p) < r; },
      each: (o, fn) => X.each.push({ d, t: (o.every || 40) * Math.random(), ...o, fn }),
      sound: (name, at, o = {}) => { const p = X.place(at || [0, 0]).pos; G.life.noise(name, p.x, p.z, { ref: 5, ...o }); },
      say: (who, text, o) => { const c = C.c(who); if (c?.awake && !G.dialog && c.pos.distanceTo(G.player.pos) < 16) G.life.chatter.bark(c, text, { far: 24, ...o }); },
      /** Said on tomorrow's morning page. */
      news: (text) => { if (!X.quiet) X.D.news.push([G.day, text, d.id]); },
    });
  }
  _key(d, id) { return id.includes('.') ? id : `${d.id}.${id}`; }

  /** A place: 'home:<key>' (their door, wherever they live now), a spot of the campaign, [x, z] or [x, y, z]. Offsets at a door run along its front and out of it; everywhere else they are east and south. */
  place(at) {
    const W = this.G.world, C = this.G.campaign;
    if (Array.isArray(at) && typeof at[0] === 'string') { const b = W.buildings.find((q) => q.name === at[0]) || W.quarter.homes[at[0]]; if (!b) return null; const h = at.length > 3, c = Math.cos(b.yaw), s = Math.sin(b.yaw), x = b.pos.x + c * at[1] + s * at[h ? 3 : 2], z = b.pos.z - s * at[1] + c * at[h ? 3 : 2], f = W.floor(x, z); return { pos: new THREE.Vector3(x, h ? at[2] : f, z), yaw: b.yaw, own: true, name: b.name, high: h && at[2] - f > 1.4 }; }
    if (Array.isArray(at)) { const h = at.length > 2, x = at[0], z = at[h ? 2 : 1], f = W.floor(x, z); return { pos: new THREE.Vector3(x, h ? at[1] : f, z), yaw: 0, high: h && at[1] - f > 1.4 }; }
    const [name, k] = at.split(':');
    if (name === 'home' && isNaN(k)) { const c = C.c(k), h = c?.home || null; if (!h) return null; const o = h.door.outside, y = h.door.yaw + Math.PI, p = new THREE.Vector3(o.x - Math.sin(y) * 1.4, o.y || 0, o.z - Math.cos(y) * 1.4); return { pos: p, yaw: y, door: h.door, name: h.name, own: true }; }
    const s = C.spot(at); return { pos: s.pos.clone(), yaw: 0, spot: s };
  }
  /** An offset from a place, in the world. */
  offset(B, q) {
    if (q.isVector3) return q.clone(); const h = q.length > 2, a = q[0], b = q[h ? 2 : 1], c = Math.cos(B.yaw), s = Math.sin(B.yaw), p = new THREE.Vector3(B.pos.x + (B.own ? c * a + s * b : a), 0, B.pos.z + (B.own ? -s * a + c * b : b));
    p.y = h ? B.pos.y + q[1] : B.high ? B.pos.y : this.G.world.floor(p.x, p.z); return p;
  }

  /* ------------------------------------------------------------ what stays */

  /** kind: a name in SETS, (k, THREE) => building with the kit, or a function that returns an Object3D. */
  make(id, kind) {
    if (typeof kind === 'string') { const m = putSet(kind, this.group, 0, 0, 0); return m; }
    let own = null; const g = kind.length ? cutThing(`strand:${id}`, (k) => { own = kind(k, THREE); if (!k.bins.size) k.use({ l: 0, c: '#fff', r: 1, m: 0 }).box(0, -99, 0, 0.001, 0.001, 0.001); }) : null, m = g ? standing(g) : kind(); void own; this.group.add(m); return m;
  }
  _leave(d, id, kind, at, yaw, o) {
    const key = `${d.id}~${id}`, was = this.left.get(key); if (was) this._drop(was); const B = this.place(at); if (!B) return null;
    const p = o.pos ? this.offset(B, o.pos) : B.pos, m = this.make(`${d.id}.${typeof kind === 'string' ? kind : id}`, kind); m.position.copy(p); m.rotation.y = (B.own ? B.yaw : 0) + yaw; const e = { d, m, near: o.near || 26, own: !!o.own }; this.raw = true;
    if (o.block) { e.o = { x: p.x, z: p.z, r: o.block }; this.G.world.obstacles.push(e.o); } this.left.set(key, e); return m;
  }
  /**
   * What stands about is one mesh for each side of the canal, however much of it there is: put together again when something
   * comes or goes. (own: true keeps a thing by itself, if it is to be moved; so does lettering, which has a picture of its own.)
   */
  _bake() {
    this.raw = false; for (const m of this.baked || []) { m.parent?.remove(m); m.geometry.dispose(); } this.baked = []; const plain = cityMaterialOf(), sides = [[], []];
    for (const e of this.left.values()) { const m = e.m; e.in = !e.own && !e.out && m.isMesh && m.material === plain && !m.children.length; if (e.in) { m.visible = false; m.updateMatrix(); sides[m.position.x < -44 ? 1 : 0].push(m); } }
    for (const l of sides) {
      if (!l.length) continue; const g = new THREE.BufferGeometry(), n = l.reduce((q, m) => q + m.geometry.attributes.position.count, 0), ix = [], N = new THREE.Matrix3(), v = new THREE.Vector3(); let at = 0;
      for (const [name, a] of Object.entries(l[0].geometry.attributes)) g.setAttribute(name, new THREE.BufferAttribute(new a.array.constructor(n * a.itemSize), a.itemSize, a.normalized));
      for (const m of l) {
        const G = m.geometry, k = G.attributes.position.count, P = g.attributes.position, Q = g.attributes.normal; for (const [name, a] of Object.entries(G.attributes)) g.attributes[name].array.set(a.array, at * a.itemSize); N.getNormalMatrix(m.matrix);
        for (let i = at; i < at + k; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrix); P.setXYZ(i, v.x, v.y, v.z); v.set(Q.getX(i), Q.getY(i), Q.getZ(i)).applyMatrix3(N).normalize(); Q.setXYZ(i, v.x, v.y, v.z); } for (const i of G.index.array) ix.push(i + at); at += k;
      }
      g.setIndex(ix); g.computeBoundingSphere(); const m = standing(g); m.name = 'strands: left'; m.matrixAutoUpdate = false; m.west = l === sides[1]; this.group.add(m); this.baked.push(m);
    }
  }
  _drop(e) { this.raw = true; e.m.parent?.remove(e.m); if (e.o) { const O = this.G.world.obstacles, i = O.indexOf(e.o); if (i >= 0) O.splice(i, 1); } }
  _habit(d, who, hours, at, o) {
    const B = this.place(at); if (!B) return; const pos = o.pos ? this.offset(B, o.pos) : B.pos.clone(), yaw = B.spot && !o.pos && o.face === undefined ? B.spot.yaw : (B.own ? B.yaw : 0) + (Array.isArray(o.face) ? Math.atan2(o.face[0] - pos.x, o.face[1] - pos.z) : o.face || 0);
    const i = this.habits.length, s = { id: `strand~${d.id}~${i}`, kind: o.seat ? 'seat' : 'stand', group: 'strand', pos, yaw, seatY: pos.y + (o.seat || 0), approach: o.seat ? pos.clone().add(new THREE.Vector3(Math.sin(yaw) * 0.36, 0, Math.cos(yaw) * 0.36)) : pos, occupant: null };
    this.habits.push({ d, who, hours, s, act: `spot:${s.id}${o.clip || o.over ? `:${o.clip || o.over}` : ''}` });
  }
  /** What stands about, or is worn, under the same name as one of a moment's things is that thing: put away while the moment has it. */
  lend(d, id, out) { const e = this.left.get(`${d.id}~${id}`); if (e) { e.out = out; this.raw = true; } for (const w of this.worn) if (w.d === d && w.id === id) w.m.visible = !out; }
  /** Something on a bone. It is moved over when the body changes for the finer or the plainer one. */
  dress(body, m, bone, at) { const w = { body, m, bone, at, cur: null }; m.visible = true; m.position.set(...at); m.rotation.set(0, 0, 0); this.worn.push(w); this._onto(w); return w; }
  undress(w) { this.worn = this.worn.filter((q) => q !== w); this.group.add(w.m); w.m.matrixAutoUpdate = true; }
  _onto(w) { w.cur = w.body.cur; w.body.char.rig.bones[w.bone]?.add(w.m); }
  spot(id) { return this.habits.find((h) => h.s.id === id.split(':')[0])?.s || null; }
  /** Whether somebody has a habit at this hour (asked last of all, by events.js). */
  habit(c, hour) { if (!this.habits.length) return null; const k = KEY_OF[c.dna.id], h = this.habits.find((q) => q.who === k && hour >= q.hours[0] && hour < q.hours[1]); return h && !this.G.weather.raining ? h.act : null; }
  /** A moment is over, and she may be looking: its own things become what is left of them; anything else that changes waits until she isn't. */
  swap(d, mine) {
    const G = this.G, was = new Map(); for (const [k, e] of this.left) if (e.d === d) { was.set(k, e); this.left.delete(k); } this.raw = true; this.dirty.delete(d); this._after(d);
    for (const [k, e] of this.left) { if (e.d !== d) continue; const o = was.get(k), id = k.split('~')[1]; if (!mine.has(id) && !(o && o.m.position.distanceTo(e.m.position) < 0.1) && seen(G, e.m.position)) e.out = e.wait = true; }
    for (const [k, e] of was) { const n = this.left.get(k), id = k.split('~')[1]; if (!mine.has(id) && !(n && !n.wait) && seen(G, e.m.position)) { e.m.visible = true; this.linger.push(e); } else this._drop(e); }
    this.linger = this.linger.filter((e) => { if (e.d !== d || !e.id || !this.left.has(`${d.id}~${e.id}`)) return true; this._drop(e); return false; });
  }
  /** Everything a strand has left standing, from its `after`. */
  _after(d) {
    for (const [k, e] of this.left) if (e.d === d) { this._drop(e); this.left.delete(k); } this.worn = this.worn.filter((w) => w.d !== d || w.m.parent?.remove(w.m) && false); this.habits = this.habits.filter((h) => h.d !== d); this.each = this.each.filter((h) => h.d !== d);
    if (d.after && !this._never(d)) this._try(d, () => d.after(this.T(d)));
  }
  _never(d) { return this.D.end[d.id]?.[0] === null; }
  _try(d, fn, or) { try { return fn(); } catch (e) { const k = `${d.id}: ${e.message}`; if (this._err !== k) { this._err = k; console.error('strand', k, e.stack?.split('\n')[1] || ''); } return or; } }

  /* ------------------------------------------------------------ how it goes */

  /** A moment is over, one way or another. */
  settle(e, how) {
    const D = this.D, { d, m, key } = e, T = this.T(d); if (D.m[key]) return; if (how !== 'saw' && how !== 'took' && this._lostOne(d, m.day)) return this._end(d, true); D.m[key] = how;
    if (how === 'saw' || how === 'took') { const L = this.G.loop; if (L && !L.D.seen[key]) L.D.seen[key] = L.life; }
    if (how === 'missed' || (how === 'saw' && m.hinge)) { const x = m.missed; if (x) this._try(d, () => { Object.assign(T.S, val(x.state, T)); x.do?.(T); }); }
    else if (how === 'saw' && m.saw) this._try(d, () => { Object.assign(T.S, val(m.saw.state, T)); m.saw.do?.(T); });
    if (how === 'saw' || how === 'took') this._tell(e, T);
    if (d.moments.every((q) => D.m[`${d.id}.${q.id}`]) || (typeof d.settle === 'function' ? this._try(d, () => d.settle(T, m.id), false) : d.settle === m.id)) this._end(d); else this.dirty.add(d);
    if (!this.quiet && how !== 'missed' && how !== 'off') this.G.save();
  }
  /** What she saw, as she'd put it: kept for good, whatever becomes of the life. */
  _tell(e, T) { const L = this.G.loop, t = this._try(e.d, () => val(e.m.seen, T), ''); if (!L) return; (L.D.told ||= {})[e.key] = t || L.D.told[e.key] || ''; L.save(); }
  _end(d, lost) {
    const D = this.D; if (D.end[d.id]) return; const day = this.then ?? this.G.day, T = this.T(d); for (const m of d.moments) D.m[`${d.id}.${m.id}`] ||= 'off'; // (it has been settled early)
    const id = lost ? (d.lost || d.ends.lost ? 'lost' : null) : this._try(d, () => d.end(T), 'left'); D.end[d.id] = [id ?? null, day]; this.dirty.add(d); if (id == null) return;
    const E = id === 'lost' ? d.lost || d.ends.lost : d.ends[id]; if (!E) { console.error('strand', d.id, 'has no ending', id); return; }
    if (E.line && this._met(d)) D.news.push([day, val(E.line, T), d.id, id]);
  }
  /** Has she had anything to do with it, or with them? What nobody has told her of isn't told her in the morning. */
  _met(d) { const D = this.D; return d.moments.some((m) => ['saw', 'took'].includes(D.m[`${d.id}.${m.id}`]) || D.heard[`${d.id}.${m.id}`]) || d.who.some((k) => this.G.campaign.trust(k) >= 2) || !!this.T(d).knows(d.id); }
  _lostOne(d, by = this.G.day) { return !this.D.end[d.id] && d.who.some((k) => { const c = this.G.campaign.c(k); return c?.stopped && !c.caught && (this.G.events.stopped.find((q) => q.id === c.dna.id)?.day ?? 0) <= by; }); }

  /** Its hour has gone by without her. */
  _past(e) { if (this._lostOne(e.d, e.m.day)) this._end(e.d, true); else this.settle(e, this._try(e.d, () => !e.m.when || e.m.when(this.T(e.d)), false) ? 'missed' : 'off'); }
  /** The day has begun, or everybody has just been put where the clock says (game.js startDay). */
  newDay() { if (this.day !== this.G.day) this._day(); else this.cancel(); }
  /** Another day, however it was come to: whatever was yesterday's, and nobody saw, has happened without her. */
  _day() {
    const G = this.G, D = this.D; if (this.day && G.day > this.day) { this.then = this.day; for (const r of [...this.runs]) if (r.phase === 'play') r.finish(); this.then = undefined; } this.cancel(); // (what she had seen most of, she has seen)
    if (G.day < this.day) for (const d of this.defs) if (d.moments.some((m) => m.day >= G.day && D.m[`${d.id}.${m.id}`]) || D.end[d.id]?.[1] >= G.day) { delete D.s[d.id]; delete D.end[d.id]; for (const m of d.moments) { delete D.m[`${d.id}.${m.id}`]; delete D.heard[`${d.id}.${m.id}`]; } } // back to an earlier day (the playtest's calendar)
    this.day = G.day; for (const e of this.order) if (e.m.day < G.day && !D.m[e.key]) { this.then = e.m.day; this._past(e); } this.then = undefined;
    D.news = D.news.filter((n) => G.day - n[0] < 12); this._today(); for (const d of this.defs) this._after(d); this.dirty.clear();
  }
  /** Let go of everybody (a new day, a jump, a new life). */
  cancel() { for (const r of this.runs) r.stop(); this.runs = []; for (const e of this.linger) this._drop(e); this.linger = []; }

  /** Is a moment being played where she can see it? The plaza's own small talk waits for it. */
  get on() { return this.runs.some((r) => r.phase === 'play' && r.close); }
  /** Has she stopped to watch one, or taken a hand in it? The clock goes at half its pace then (game.js), and not for somebody hurrying by. */
  get kept() { return this.runs.some((r) => r.phase === 'play' && r.close && (r.taken || r.still > 0.8)); }
  /** Where the people in it are, for the camera to lean towards while she stands and watches. */
  get view() { const r = this.kept && !this.G.player.move.high && this.runs.find((q) => q.phase === 'play' && q.close && q.still > 0.8); return r ? r.middle(this.mid ||= new THREE.Vector3()) : null; }
  /** Is this person at one? Rain, curfew and habit don't send them home; the story does. */
  holds(c) { return !!c.doing?.strand; }
  /** Whoever a moment wants today doesn't run down by chance. */
  needs(c) { const k = KEY_OF[c.dna.id], day = this.G.day; return this.order.some((e) => e.m.day === day && !this.D.m[e.key] && (e.d.who.includes(k) || k in (this._try(e.d, () => val(e.m.cast, this.T(e.d)), null) || {}))); }
  /** What the story, the winding or the cart wants of somebody now, whatever they are at. */
  wanted(c, hour) { this.asking = true; try { return this.G.events.override(c, hour); } finally { this.asking = false; } }

  update(dt, ctx) {
    if (this.day !== this.G.day) this._day(); if (dt <= 0) return; for (const w of this.worn) if (w.cur !== w.body.cur) this._onto(w);
    for (const r of this.runs) this._try(r.e.d, () => r.update(dt, ctx), null); if (this.runs.some((r) => r.phase === 'over')) this.runs = this.runs.filter((r) => r.phase !== 'over');
    if (this.each.length && !this.G.dialog && ctx.fast < 4) for (const q of this.each) if (ctx.hour >= q.hours[0] && ctx.hour < q.hours[1] && (q.t -= dt) <= 0) { q.t = (q.every || 40) * (0.75 + Math.random() * 0.5); const p = q.at && this.place(q.at)?.pos; if (!p || p.distanceTo(this.G.player.pos) < (q.near || 16)) this._try(q.d, () => q.fn(this.T(q.d))); }
    if (this.raw) this._bake(); if (ctx.frame % 10) return; this._slow(ctx);
  }
  _slow(ctx) {
    const G = this.G, h = ctx.hour, D = this.D, P = G.player.pos;
    for (const e of this.today) {
      if (D.m[e.key] || this.runs.some((r) => r.e === e) || this._lostOne(e.d)) continue; const [a, b] = e.m.hours;
      if (h >= b) { if (h > b + 1.5 || !this.runs.some((r) => r.e.d === e.d)) this._past(e); continue; } // (not while what comes before it is still going on)
      if (h > a - 2.6 && !G.fadeTo && !G.fight?.busy && this._try(e.d, () => !e.m.when || e.m.when(this.T(e.d)), false)) this.runs.push(new Run(this, e));
    }
    if (ctx.frame % 60 === 0) for (const d of this.defs) if (this._lostOne(d) && !this.runs.some((r) => r.e.d === d)) this._end(d, true);
    for (const m of this.baked || []) m.visible = m.west ? P.x < -24 && P.x > -500 : P.x > -62 && P.x < 500; // (each side is behind houses from the other)
    // things change, and things go, while she isn't looking
    for (const d of this.dirty) if (![...this.left.values()].some((e) => e.d === d && seen(G, e.m.position)) && !this.runs.some((r) => r.e.d === d && r.close)) { this.dirty.delete(d); this._after(d); }
    if (this.linger.length) this.linger = this.linger.filter((e) => { if (seen(G, e.m.position)) return true; this._drop(e); return false; });
    for (const e of this.left.values()) { if (e.wait && !seen(G, e.m.position)) { e.wait = e.out = false; this.raw = true; } const v = !e.out && !e.in && e.m.position.distanceTo(P) < e.near; if (e.m.visible !== v) e.m.visible = v; }
  }

  /* ------------------------------------------------------------ the prompt */

  interactables(offer, score) { for (const r of this.runs) { const o = r.offer(); if (!o || Math.abs((o.pos.y || 0) - this.G.player.pos.y) > 2.4) continue; const s = score(o.pos, o.r); if (s > 0) offer(s + 1.6, { label: o.label, act: () => r.take() }); } }
  /** The same up on the roofs, where nothing else is offered. */
  high(P) { for (const r of this.runs) { const o = r.offer(); if (o && o.pos.distanceTo(P.pos) < o.r) return { label: o.label, act: () => r.take() }; } return null; }

  /* ------------------------------------------------------------ the pages (page.js) */

  days(c) { return this.defs.length ? daysOf(this, KEY_OF[c.dna.id]) : []; }
  say(k) { return sayOf(k); }
  rows() { return todayRows(this); }
  between(from, to) { return between(this, from, to); }

  /* ------------------------------------------------------------ being told */

  /** A line about somebody else's business, in ordinary talk: one a day at most (campaign.js newsFor). */
  hint(c) {
    const G = this.G, D = this.D, k = KEY_OF[c.dna.id]; if (!this.defs.length || D.said.day === G.day) return null;
    for (const d of this.defs) for (const [i, h] of (d.hint || []).entries()) {
      const id = `${d.id}#${i}`; if (h.from !== k || D.said[id] || G.day < h.day[0] || G.day > h.day[1]) continue; const T = this.T(d); if (h.when && !this._try(d, () => h.when(T), false)) continue;
      const m = h.of === null ? null : h.of ? d.moments.find((q) => q.id === h.of) : d.moments.find((q) => q.day > G.day || (q.day === G.day && G.hour < q.hours[1])); if (h.of !== null && (!m || D.m[`${d.id}.${m.id}`] || d.who.some((q) => !T.here(q)))) continue;
      D.said[id] = G.day; D.said.day = G.day; const line = val(h.line, T); if (m) D.heard[`${d.id}.${m.id}`] = [k, line]; return line;
    }
    return null;
  }
  /** What the morning page has to say of it, once (campaign.js _dawn). */
  news() { const l = this.D.news.filter((n) => n[0] < this.G.day); this.D.news = this.D.news.filter((n) => n[0] >= this.G.day); for (const n of l) if (n[3]) this._learn(`${n[2]}:${n[3]}`); return l.slice(-2).map((n) => n[1]); }
  _learn(id) { const L = this.G.loop; if (L && !L.D.seen[id]) { L.D.seen[id] = L.life; L.save(); } }
  /** One sentence each for the end of a life: first those she had a hand in. */
  endings() {
    const D = this.D, W = (d) => (d.moments.some((m) => D.m[`${d.id}.${m.id}`] === 'took') ? 2 : d.moments.some((m) => D.m[`${d.id}.${m.id}`] === 'saw') ? 1 : 0);
    for (const e of this.order) if (!D.m[e.key]) this._past(e); this.dirty.clear(); // a life can end before they do
    return this.defs.filter((d) => D.end[d.id]?.[0] && this._met(d)).sort((a, b) => W(b) - W(a)).map((d) => { this._learn(`${d.id}:${D.end[d.id][0]}`); return this._try(d, () => val((D.end[d.id][0] === 'lost' ? d.lost || d.ends.lost : d.ends[D.end[d.id][0]]).epilogue, this.T(d))); }).filter(Boolean);
  }

  /* ------------------------------------------------------------ saves */

  save() { return this.D; }
  load(s) { this.cancel(); this.D = { ...fresh(), ...(s ? JSON.parse(JSON.stringify(s)) : {}) }; this.day = 0; this.quiet = true; try { this._day(); } finally { this.quiet = false; } if (!s) this.D.news = []; }
  reset() { this.cancel(); for (const w of this.worn) w.m.parent?.remove(w.m); this.worn = []; this.D = fresh(); this.day = 0; for (const e of this.left.values()) this._drop(e); this.left.clear(); this._bake(); this.habits = []; this.each = []; this.dirty.clear(); }
}
