/**
 * Fighting (`G.fight`). The contract is in docs/OVERHAUL.md:
 *
 *   start({ foes: [cast key | kind | { kind, n, level }], place, mortal, can: { spare, yield, flee }, music })
 *     -> 'won' | 'spared' | 'stilled' | 'yielded' | 'fled' | 'lost'.   `last` says more: { verdict, turns, time, trySecond }
 *   busy · armed · techniques · learn(id) · knows(id) · foeKinds · assist ('full' | 'easier' | 'story')
 *
 * One fight is: people get clear, blades come out, turns are taken (`turn`), the last one down is hers to decide about, and
 * everyone goes home. The clock of the hundred days stands still for it. This file is the referee: who may attack, what
 * landed on whom, when it is over. What Ilse can do is in ilse.js, everybody else in foe.js and roster.js, the grey ones in
 * grey.js and giant.js, how it looks and sounds in cam.js, fx.js, board.js and noise.js.
 *
 * ?fight=kind[&n=2&level=3&mortal=1&place=gauge&assist=story] starts one straight away.
 */
import * as THREE from 'three';
import { FIGHT_CLIPS } from '../../animation/clips-fight.js';
import { CLIPS } from '../../animation/clips.js';
import { randomCitizen } from '../../character/dna.js';
import { keyOf } from './who.js';
import { Body } from '../citizens.js';
import { pose, prepareBody, setLevel } from '../crowdlod.js';
import { Grip } from './arms.js';
import { Hands } from './hands.js';
import { Fighter } from './ilse.js';
import { Foe } from './foe.js';
import { KINDS, MIXES, TECHNIQUES, styleFor } from './roster.js';
import { GREY, GREYS, greyBody, greyDna, greyMaterial } from './grey.js';
import { Lamplighter, GIANT } from './giant.js';
import { Sparks } from './fx.js';
import { FightCam } from './cam.js';
import { Board } from './board.js';
import { NOISES } from './noise.js';
import { Clear } from './bystanders.js';
import { Lesson } from './lesson.js';
import { Auto } from './auto.js';
import { peek } from './peek.js';

const KEY = 'lhd-fight', wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** harm: what a hit costs her · hp: how many turns they have · tell: how long they show it · rest: between attacks · window: for a parry. */
const ASSIST = { full: { harm: 1, hp: 1, tell: 1, rest: 1, guard: 1, window: 0.2 }, easier: { harm: 0.5, hp: 0.85, tell: 1.35, rest: 1.3, guard: 0.6, window: 0.34 }, story: { harm: 0, hp: 0.3, tell: 1.1, rest: 1, guard: 0.3, window: 0.3 } };
const PALE = new THREE.Color('#e4d0bc');

export class Fight {
  constructor(G) {
    this.G = G; this.busy = false; this.techniques = []; this._armed = false; this.assist = 'full'; this.taught = {}; this.foes = []; this.leaving = []; this.pool = new Map(); this.time = 0; this.dt = 0; this.asking = null; this.gaze = null; this.gazeW = 0; this.tune = null; this.last = null; this.count = { won: 0, lost: 0 };
    try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); this.techniques = (s.techniques || []).filter((t) => TECHNIQUES[t]); this._armed = !!s.armed; this.assist = ASSIST[s.assist] ? s.assist : 'full'; this.taught = s.taught || {}; } catch (e) { /* */ }
    this.world = G.world; this.hands = new Hands(G); this.ilse = new Fighter(this); this.cam = new FightCam(this); this.clear = new Clear(this); this.lesson = new Lesson(this); this.auto = new Auto(this); this.stats = {};
    const q = new URLSearchParams(location.search); if (q.get('fight')) this.ask = { kind: q.get('fight'), n: q.has('n') ? +q.get('n') : undefined, level: +(q.get('level') || 1), mortal: q.has('mortal'), place: q.get('place') || null, assist: q.get('assist') };
    if (this._armed) this._wear();
  }
  get clips() { return FIGHT_CLIPS; }
  /** Turns over the usual eight: strays seen off, letters fetched down. */
  get extra() { const A = this.G.action; return (A?.strays?.days || 0) + (A?.blown?.turns || 0); }
  peek(arms) { return peek(this.G, arms); }
  get foeKinds() { return [...Object.keys(MIXES), ...Object.keys(KINDS), ...Object.keys(GREY), 'lamplighter']; }
  get kind() { return ASSIST[this.assist]; }
  /** What a hit is worth: more from people who know what they're doing. */
  get harm() { return this.kind.harm * ([1, 0.9, 1.15, 1.3][this.level] || 1) * (this.foes[0]?.K.duel ? 0.85 : 1); }
  get window() { return this.kind.window + (this.knows('hush') && this.foes[0]?.grey ? 0.03 : 0); }
  setAssist(a) { this.assist = ASSIST[a] ? a : 'full'; this._keep(); }
  _keep() { try { localStorage.setItem(KEY, JSON.stringify({ techniques: this.techniques, armed: this._armed, assist: this.assist, taught: this.taught })); } catch (e) { /* */ } }
  forget() { this.techniques = []; this._armed = false; this.taught = {}; this._keep(); this.ilse.grip.put('none'); }

  /* ------------------------------------------------------------ what she has, and what she knows */

  /** Does she have the key-blade? It hangs across her back. */
  get armed() { return this._armed; }
  set armed(on) { on = !!on; if (on === this._armed) return; this._armed = on; this._keep(); if (this.busy) return; if (on) this._wear(); else this.ilse.grip.put('none'); }
  _wear() { this.ilse.grip.put('back'); }
  knows(id) { return this.techniques.includes(id); }
  /** Something a person showed her. Hers for good, whatever happens to the hundred days. */
  learn(id, quiet) { const T = TECHNIQUES[id]; if (!T || this.knows(id)) return false; this.techniques.push(id); this._keep(); this.G.loop?.learn?.(`fight:${id}`, `${T.name}. ${T.how}`); if (!quiet) this.G.toast(`${T.name}. ${T.how}`); return true; }
  get teachings() { return TECHNIQUES; }
  options(c, qui) { return this.lesson.options(c, qui); }

  /* ------------------------------------------------------------ beginning */

  start(o = {}) {
    if (this.busy) { console.warn('fight: already in one'); return this._promise; }
    this.busy = true; this.tune = null; this.o = { ...o, can: { spare: true, still: true, yield: true, flee: !o.mortal, ...(o.can || {}) } };
    return (this._promise = new Promise((done) => { this.settle = done; this._begin().catch((e) => { console.error(e); this._over('won'); }); }));
  }
  _list(foes) {
    const out = []; for (let e of [].concat(foes || 'cudgel')) {
      if (typeof e === 'string') e = { kind: e }; if (e.cit) { out.push({ kind: e.kind, cit: e.cit, name: e.cit.name, level: e.level || 1 }); continue; } /* (somebody standing there who isn't in the cast: rule/folk/) */ const c = this.G.campaign?.c?.(e.kind) || (keyOf(e.kind) && this.G.low?.people.find((p) => p.dna.id === keyOf(e.kind)));
      if (c) { const style = KINDS[e.kind]?.duel ? e.kind : styleFor(c); if (!style || c.dna.persona.age > 0.8 || c.stopped) { console.warn(`fight: ${e.kind} doesn't fight`); continue; } out.push({ kind: style, cit: c, name: c.name, level: e.level || 2 }); continue; }
      if (MIXES[e.kind]) { for (const k of MIXES[e.kind](clamp(e.n || (e.kind === 'grey' ? 1 : 2), 1, 4), e.level || 1)) out.push({ kind: k, level: e.level || 1 }); continue; }
      const n = e.kind === 'file' ? Math.max(3, e.n || 4) : e.n || 1; if (!KINDS[e.kind] && !GREY[e.kind] && e.kind !== 'lamplighter') { console.warn('fight: nobody called ' + e.kind); continue; } for (let i = 0; i < Math.min(5, n); i++) out.push({ kind: e.kind, level: e.level || (KINDS[e.kind]?.duel ? 2 : 1), i });
    }
    return out;
  }
  async _begin() {
    const G = this.G, P = G.player, o = this.o, I = this.ilse; this.fx ||= new Sparks(G); this.fx.clear(); this.board ||= new Board(this); G.sound.bank?.want(NOISES, true);
    if (this._armed !== true) { this._armed = true; this._keep(); }
    for (let n = 0; n < 150 && ['air', 'act', 'wall', 'swing', 'pole'].includes(P.move.mode) && !P.move.divedAt; n++) await this._frame(); if (this.cancelled) return this._cancelled(); // she comes down first; and if she comes down on them, that's how it begins
    const from = P.move.divedAt && performance.now() - P.move.divedAt.t < 500 ? P.move.divedAt : null; P.move.divedAt = null;
    const list = this._list(o.foes); if (!list.length) { this._over('won'); return; }
    this.stats = { strikes: 0, hits: 0, blocks: 0, parries: 0, dodges: 0, spins: 0, whiffs: 0, lost: 0 }; this.time = 0; this.stop = 0; this.slowT = 0; this.holders = []; this.freeAt = 0; this.target = null; this.asking = null; this.lost = null; this.ended = null; this.fileR = undefined; this.fileN = 0; this.saidT = 0; this.goneT = 0; this.level = Math.max(...list.map((l) => l.level || 1));
    if (P.seat) { P.seat.occupant = null; P.seat = null; } G.wait?.stop?.(); P.state = 'fight'; P.move.reset(); P.env.surfaceY = 0; P.env.targets = {}; P.body.overlay(null, 0.1); if (!o.again) P.body.play('idle', { fade: 0.2 }); I.reset(); I.grip.put('back');
    const cap = P.cap(G.reserveNow()); this.e0 = o.again ? this.e0 : P.energy; this.cap = cap; I.max = 8 + this.extra; I.turns = Math.max(5, Math.min(I.max, Math.round(I.max * (0.55 + 0.45 * this.e0 / Math.max(0.05, cap)) * 2) / 2)); /* (extra: strays.js) */ this.turns0 = I.turns; this.max0 = I.turns;
    // where
    const spot = o.place ? (o.place.isVector3 ? { pos: o.place } : typeof o.place === 'object' && 'x' in o.place ? { pos: V(o.place.x, 0, o.place.z) } : G.campaign?.spot?.(o.place)) : null, at = (spot?.pos || P.pos).clone(), big = list.some((l) => l.kind === 'lamplighter'), arena = this._room(at, big ? 7 : 4.2), far = Math.hypot(arena.x - P.pos.x, arena.z - P.pos.z) > 5 || P.pos.y - G.world.floor(P.pos.x, P.pos.z) > 0.4;
    if (o.again || far || big) await this._dark();
    if (this.cancelled) return this._cancelled();
    this.c = arena; this.R = big ? 13 : 9.5; let yaw = Math.atan2(list[0].cit && !far ? list[0].cit.pos.x - P.pos.x : arena.x - P.pos.x, list[0].cit && !far ? list[0].cit.pos.z - P.pos.z : arena.z - P.pos.z); if (far || o.again || !Number.isFinite(yaw) || Math.hypot(arena.x - P.pos.x, arena.z - P.pos.z) < 0.4) yaw = this._openWay(arena, P.body.yaw);
    if (far || o.again || big) { const q = V(arena.x - Math.sin(yaw) * (big ? 4 : 1.8), 0, arena.z - Math.cos(yaw) * (big ? 4 : 1.8)); G.world.resolve(q, 0.3); P.body.pos.copy(q); P.body.yaw = yaw; G.cam.cur = null; G.cam.yaw = yaw + Math.PI + 0.3; } P.pos.y = G.world.floor(P.pos.x, P.pos.z); P.move.last = null; P.move.aloft = false;
    // who
    const mid = V((P.pos.x + arena.x) / 2, 0, (P.pos.z + arena.z) / 2); this.clear.start(big ? arena : mid, list.map((l) => l.cit).filter(Boolean), big ? 1.25 : 1);
    this.foes = []; for (const [i, l] of list.entries()) { if (!l.cit && i) await this._frame(); if (this.cancelled) return this._cancelled(); this.foes.push(this._make(l, i, list.length, yaw)); }
    // several at once have less in them each
    const share = [1, 1, 0.78, 0.64, 0.56, 0.5][this.foes.length] || 0.5; for (const f of this.foes) if (!['file', 'lamplighter'].includes(f.kind)) f.max = f.hp = Math.round(f.max * (share === 1 && !f.K.duel && !f.grey ? 1.25 : share) * 2) / 2;
    this.grey = this.foes.every((f) => f.grey); G.bodies = [...G.bodies.filter((b) => !b.K), ...this.foes.filter((f) => !f.cit)];
    this.hands.reset(); this.hands.on = true; if (this.assist !== 'story') this.hands.auto = false; this.tune = o.music === null ? null : o.music || (this.grey ? 'fightGrey' : 'fight'); if (!this.live0) { this.live0 = true; }
    this.cam.begin(); this.board.show(true); this.board.ask({}); this._light(); this.phase = 'on'; this._target(true); if (from && !far && !big && !o.again) { const f = this.foes[0], a = Math.atan2(f.pos.x - P.pos.x, f.pos.z - P.pos.z); P.body.yaw = a; f.pos.set(P.pos.x + Math.sin(a) * 1.3, f.pos.y, P.pos.z + Math.cos(a) * 1.3); if (f.s === 'enter') f.t = 0.3; I.plunge(from.fall); } else { I.draw(); G.rumble(0.3, 0.3, 160); } this._firstWords(o);
  }
  _firstWords(o) {
    const f = this.foes[0]; if (f.K.open) this.bark(f, f.K.open, 1); else if (f.K.cries) this.bark(f, f.K.cries[0], 1);
    if (o.mortal) this.say('This one is mortal. If you fall, this life can end here.', 4.5, true); else if (o.words) this.say(o.words, 4, true); else if (f.K.trick && !this.taught[f.kind]) this.say(f.K.trick, 5, true); else if (!this.taught.first) { this.taught.first = 1; this._keep(); this.say('{strike} strikes. {dodge} steps clear. Hold {guard} to guard; raise it just as a blow lands and you turn it aside.', 6.5, true); }
  }
  _light() { this._darkOn && (document.querySelector('#fade').classList.remove('on'), (this._darkOn = false)); }
  _dark() { const G = this.G; this._darkOn = true; document.querySelector('#fade').classList.add('on'); return new Promise((r) => G.later(620, r)); }
  _frame() { return new Promise((r) => requestAnimationFrame(() => r())); }
  _make(l, i, n, yaw) {
    const G = this.G, W = G.world, P = G.player, a = yaw + (n > 1 ? (i / (n - 1) - 0.5) * Math.min(1.9, 0.75 * (n - 1)) : 0), d = l.kind === 'lamplighter' ? 6.4 : l.kind === 'patient' ? 5 : 3.6 + 0.25 * (i % 2), p = V(P.pos.x + Math.sin(a) * d, 0, P.pos.z + Math.cos(a) * d); W.resolve(p, 0.35);
    if (l.kind === 'lamplighter') return new Lamplighter(this, GIANT, { kind: l.kind, level: l.level, at: p });
    const env = l.cit ? l.cit.env : { ground: (x, z) => W.ground(x, z), floor: (x, z) => W.floor(x, z), seatY: 0.46, surfaceY: 0, targets: {} }; let f;
    if (l.cit) {
      const c = l.cit; if (!c.awake || c.state === 'inside') { c.body.setVisible(true); c.pos.copy(p); } else if (c.pos.distanceTo(P.pos) > 6 || !W.los(P.pos, c.pos, 0.2)) c.pos.copy(p); c._release(); c.path = null; c.busy = true; c.chatWith = null; c.env.targets = {}; c.env.surfaceY = 0; c.state = 'fight'; c.body.setVisible(true); W.resolve(c.pos, 0.3);
      f = new Foe(this, KINDS[l.kind], { kind: l.kind, level: l.level, cit: c, name: c.name });
    } else {
      const K = GREY[l.kind] || KINDS[l.kind], key = `${l.kind}:${l.i ?? i}`; let had = this.pool.get(key); this.pool.delete(key);
      if (!had) { if (GREY[l.kind]) { const mat = greyMaterial(); had = { mat, body: greyBody(G.scene, greyDna(l.kind, l.i ?? i), env, mat) }; } else { const dna = K.duel ? (G.citizens.find((c) => c.name === K.name) || G.low.people.find((c) => c.name === K.name))?.dna || randomCitizen(77, 'soldier') : this._dress(K, i); had = { body: new Body(G.scene, dna, env) }; prepareBody(had.body); } }
      had.body.env = had.body.anim.env = env; had.body.pos.copy(p); had.body.setVisible(true); const k = had.mat ? { ...K, mat: had.mat } : K; if (had.mat) { had.mat.userData.u.uFade.value = 0; had.mat.userData.u.uOpen.value = 0; }
      f = new (GREYS[l.kind] || Foe)(this, k, { kind: l.kind, level: l.level, body: had.body, env, mat: had.mat, name: K.name }); f.poolKey = key; if (f.bell) had.bell = f.bell; f.had = had;
    }
    f.body.overlay?.(null, 0.1); f.body.yaw = Math.atan2(P.pos.x - f.pos.x, P.pos.z - f.pos.z); f.play(`fg_${f.stance}`, l.cit ? 0.3 : 0); f.body.anim.base.speed = 1; f.set('enter'); f.cool = 0.9 + i * 0.6; return f;
  }
  /** Somebody of that side nobody has met: whole clothes for the Watch, oilskin and rope for the water, aprons for the Menders. */
  _dress(K, i) {
    const seed = { halberd: 24031, shield: 24107, hook: 25013, pole: 25171, tongs: 26003, wrench: 26111, cudgel: 27017 }[KINDS && Object.keys(KINDS).find((k) => KINDS[k] === K)] + i * 173, d = randomCitizen(seed, K.role); d.persona.age = Math.min(0.55, d.persona.age); d.condition = { energy: 0.9, legDamage: 0, armDamage: 0, wear: 0.4 }; d.outfit = d.outfit.filter((g) => !['cane', 'bag', 'cape'].includes(g.type));
    const re = (o) => { for (const g of d.outfit) if (o[g.type]) Object.assign(g, o[g.type]); }; if (K.low) re({ jacket: { color: '#4a4d3a', trim: '#b98a2e' }, trousers: { color: '#3b3f40' }, shirt: { color: '#8a7a58' }, hat: { color: '#2f3532', trim: '#c79a3c' } }); if (K.mender) { re({ shirt: { color: '#c9bfa4' }, trousers: { color: '#5a5248' }, hat: { color: '#6d8a76', trim: '#c9bfa4' }, apron: { color: '#6d8a76', trim: '#c9bfa4' } }); if (!d.outfit.some((g) => g.type === 'apron')) d.outfit.push({ type: 'apron', color: '#6d8a76', trim: '#c9bfa4', length: 'knee', bib: 'yes' }); } if (i % 2) { const c = { shirt: ['#7d5a4a', '#5f6f6a', '#b9a27a'], jacket: ['#5a4238', '#39484f', '#5d5a40'], trousers: ['#4a3d33', '#33393d', '#55503e'] }; if (!K.mender && K.side !== 'watch') for (const g of d.outfit) if (c[g.type]) g.color = c[g.type][i % 3]; if (K.side !== 'watch') d.outfit = d.outfit.filter((g) => g.type !== 'hat'); d.body.height = Math.min(1.95, d.body.height + 0.07); } else if (K.hired) re({ jacket: { color: '#3a3335', trim: '#6a5a4a' }, shirt: { color: '#6a5f58' }, trousers: { color: '#2f2c2e' } });
    return d;
  }
  /** The most open ground near a point: a fight needs somewhere to happen. */
  _room(at, want) {
    const W = this.G.world; let best = null, bs = -1e9; const test = (x, z) => { const p = V(x, 0, z); W.resolve(p, 0.6); let open = 0; for (let k = 0; k < 12; k++) { const a = k * 0.5236, q = V(p.x + Math.sin(a) * want, 0, p.z + Math.cos(a) * want); if (W.los(p, q, 0.15)) open += 1; else { q.set(p.x + Math.sin(a) * want * 0.5, 0, p.z + Math.cos(a) * want * 0.5); if (W.los(p, q, 0.15)) open += 0.4; } } let s = open - Math.hypot(p.x - at.x, p.z - at.z) * (want > 5 ? 0.12 : 0.42); for (const c of W.routes?.climbs || []) if (c.kind === 'lift' && Math.hypot(c.foot.x - p.x, c.foot.z - p.z) < 5.5) s -= 2.5; if (s > bs) { bs = s; best = p; } };
    test(at.x, at.z); for (const r of want > 5 ? [3, 6, 9, 12, 15] : [1.5, 3, 5, 7]) for (let k = 0; k < 10; k++) test(at.x + Math.sin(k * 0.628) * r, at.z + Math.cos(k * 0.628) * r); best.y = W.floor(best.x, best.z); return best;
  }
  _openWay(p, yaw0) { const W = this.G.world; let b = yaw0, bs = -1; for (let k = 0; k < 16; k++) { const a = yaw0 + k * 0.3927; let s = 0; for (let d = 1; d < 7; d++) if (W.los(p, V(p.x + Math.sin(a) * d, 0, p.z + Math.cos(a) * d), 0.2)) s = d; else break; for (let d = 1; d < 4; d++) if (W.los(p, V(p.x - Math.sin(a) * d, 0, p.z - Math.cos(a) * d), 0.2)) s += 0.6; else break; if (s > bs + 0.1) { bs = s; b = a; } } return b; }

  /* ------------------------------------------------------------ refereeing */

  reach(f) { return Math.max(0, Math.hypot(f.pos.x - this.ilse.pos.x, f.pos.z - this.ilse.pos.z) - (f.radius - 0.36)); }
  /** May this one attack now? One at a time; two, when there are many and they are good. */
  turn(f, now) { if (now) { if (this.phase !== 'on' || this.holders.length || ['down', 'rise', 'stiffen'].includes(this.ilse.s)) return false; this.holders.push(f); return true; } if (this.phase !== 'on' || this.holders.includes(f)) return this.phase === 'on'; const n = this.foes.filter((x) => x.live).length, max = this.level > 2 && n > 2 ? 2 : 1; if (this.holders.length >= max || this.time < this.freeAt) return false; if (['down', 'rise', 'draw', 'stiffen'].includes(this.ilse.s)) return false; if (n > 1 && !this.looking(f)) { f.unseen = (f.unseen || 0) + this.dt; if (f.unseen < 2.6) return false; } f.unseen = 0; this.holders.push(f); return true; }
  free() { return !this.holders.length && this.phase === 'on'; }
  done(f) { const i = this.holders.indexOf(f); if (i >= 0) { this.holders.splice(i, 1); this.freeAt = this.time + (this.foes.filter((x) => x.live).length > 1 ? 0.45 : 0.1) * this.kind.rest; } }
  spread(f) { let s = 0; const y = Math.atan2(f.pos.x - this.ilse.pos.x, f.pos.z - this.ilse.pos.z); for (const o of this.foes) if (o !== f && o.live) { const d = wrap(y - Math.atan2(o.pos.x - this.ilse.pos.x, o.pos.z - this.ilse.pos.z)); if (Math.abs(d) < 0.95) s -= (d < 0 ? -1 : 1) * (0.95 - Math.abs(d)); } return clamp(s, -0.9, 0.9); }
  blocked(f) { return f.stuck; }
  /** On the ground, in the open, and not on top of anybody. */
  keep(p, r, who) {
    for (const f of this.foes) { if (f === who || !f.live) continue; const dx = p.x - f.pos.x, dz = p.z - f.pos.z, d = Math.hypot(dx, dz), R = who === this.ilse ? f.radius + 0.36 : 0.85; if (d < R && d > 1e-4 && !(who === this.ilse && who.s === 'step')) { p.x += (dx / d) * (R - d) * 0.6; p.z += (dz / d) * (R - d) * 0.6; } }
    if (who !== this.ilse) { const dx = p.x - this.ilse.pos.x, dz = p.z - this.ilse.pos.z, d = Math.hypot(dx, dz), R = who.radius + 0.3; if (d < R && d > 1e-4) { p.x += (dx / d) * (R - d); p.z += (dz / d) * (R - d); } }
    const dx = p.x - this.c.x, dz = p.z - this.c.z, d = Math.hypot(dx, dz), R = this.R + (who === this.ilse && this.o.can.flee && !this.lesson.on ? 7 : 0); if (d > R) { p.x = this.c.x + (dx / d) * R; p.z = this.c.z + (dz / d) * R; }
    const x = p.x, z = p.z; this.world.resolve(p, r); if (who !== this.ilse) who.stuck = Math.hypot(p.x - x, p.z - z) > 0.004;
  }
  nearest(p, max, yaw, wide) { let b = null, bs = 1e9; for (const f of this.foes) { if (!f.live) continue; const d = this.reach(f), a = Math.abs(wrap(Math.atan2(f.pos.x - p.x, f.pos.z - p.z) - yaw)); if (d > max || (a > wide && d > 0.9)) continue; const s = d + a * 1.1 - (f === this.target ? 0.5 : 0); if (s < bs) { bs = s; b = f; } } return b; }
  /** Does she keep her face to them without being told? */
  soft(H) { const T = this.target; if (!T?.live) return false; if (H.guard) return true; const help = this.G.input.settings.lock; if (help === 'off') return false; return !(T.kind === 'patient' && !T.opened) && this.reach(T) < (help === 'lots' ? 12 : 7.5); }
  /** Is she looking their way? Hers, not the camera's: something can stand between the two of them. */
  faced(f) { const v = this.G.cam.yaw + Math.PI, a = Math.atan2(f.pos.x - this.ilse.pos.x, f.pos.z - this.ilse.pos.z); return Math.abs(wrap(a - v)) < 1.12; }
  looking(f) { const c = this.G.camera; _v.copy(f.pos).y += 1; _v.sub(c.position).applyQuaternion(_q.copy(c.quaternion).invert()); if (_v.z > -0.2) return false; const h = Math.tan((c.fov * Math.PI) / 360) * -_v.z; return Math.abs(_v.x) < h * c.aspect * 0.96; }
  _target(fresh) {
    const H = this.hands, live = this.foes.filter((f) => f.live), T = this.target; if (!live.length) return; const c = this.G.camera, yawC = this.G.cam.yaw + Math.PI, ang = (f) => wrap(Math.atan2(f.pos.x - this.ilse.pos.x, f.pos.z - this.ilse.pos.z) - yawC); void c;
    if (fresh || !T?.live) { this.target = live.sort((a, b) => this.reach(a) + Math.abs(ang(a)) - this.reach(b) - Math.abs(ang(b)))[0]; return; }
    const step = H.take('next') ? -1 : H.take('prev') ? 1 : 0; if (step && live.length > 1) { const l = live.sort((a, b) => ang(a) - ang(b)); this.target = l[(l.indexOf(T) + step + l.length) % l.length]; this.sfx('uiMove', { gain: 0.2 }); return; }
    // left to itself, the eye goes to whoever is about to do something, or has come much nearer
    if (!H.guard && live.length > 1 && this.time > (this.swapT || 0)) { const s = (f) => this.reach(f) + Math.abs(ang(f)) * 0.8 - (f.s === 'attack' ? 1.2 : 0) - (f.opened ? 1.6 : 0) - (f === T ? 1.3 : 0); const b = live.reduce((a, f) => (s(f) < s(a) ? f : a)); if (b !== T) { this.target = b; this.swapT = this.time + 0.8; } }
  }

  /** Her blade passes through a part of the air. */
  cut(I, m) {
    const p = I.pos, yaw = I.B.yaw, C = CLIPS[m.clip]; let any = false;
    for (const f of this.foes) {
      if (!f.live || I.hit.has(f) || f.s === 'enter' && f.t < 0.2) continue; const d = this.reach(f), a = Math.abs(wrap(Math.atan2(f.pos.x - p.x, f.pos.z - p.z) - yaw)); if (d > m.reach || (a > (m.arc * Math.PI) / 180 && d > 0.85)) continue; if (m.round && I.t < C.hit[0] + 0.05) continue;
      I.hit.add(f); any = true; const gaff = this.knows('gaff') && I.stepped < 0.75 && !m.heavy && f.s === 'attack'; const r = f.take(gaff ? { ...m, sure: true } : m, p); f.chest(_v); _w.subVectors(f.pos, p).setY(0).normalize(); _v.addScaledVector(_w, -0.22); if (f.contact) f.contact(_v);
      const col = f.grey ? GREYC : (f._glaze ||= new THREE.Color(f.body.dna?.finish?.porcelain || '#e4d0bc'));
      if (r === 'hit') { const h = m.heavy; this.fx.chips(_v, h ? 9 : 4, col, _w); this.fx.sparks(_v, h ? 10 : 5, { v: h ? 5 : 3.4 }); if (f.grey) this.fx.puff(_v, h ? 5 : 2, { col: [0.62, 0.62, 0.6] }); else if (h) this.fx.coils(_v, 1); this.sfx('fCrack', { at: f, gain: h ? 0.85 : 0.6, rate: h ? 0.85 : 1.05 }); if (h) this.sfx('fThud', { at: f, gain: 0.7 }); this.hold(h ? 0.105 : 0.055); this.fx.kick(h ? 0.5 : 0.18); this.G.rumble(h ? 0.7 : 0.3, h ? 0.4 : 0.35, h ? 150 : 70); if (gaff && f.live) f.open(1.1); }
      else if (r === 'block') { this._spark(_v, 12); this.sfx('fClang', { at: f, gain: 0.6, rate: 0.95 + Math.random() * 0.12 }); this.hold(0.05); this.G.rumble(0.15, 0.6, 80); I.shoved(f, 1.7); if (f.K.counts && I.name === 'cut3' && Math.random() < 0.6) { this.bark(f, 'You finish the same way every time.'); f.cool = 0; this.freeAt = 0; f.attack(f.K.moves.butt, 0.75); this.holders = [f]; } }
      else if (r === 'break') { this._spark(_v, 18); this.fx.coils(_v, 2); this.sfx('fClang', { at: f, gain: 0.7, rate: 0.8 }); this.sfx('fSpring', { at: f, gain: 0.6 }); this.hold(0.12); this.fx.kick(0.55); this.G.rumble(0.8, 0.5, 170); }
      else if (r === 'stone') { this.fx.puff(_v, 3); this._spark(_v, 5); this.sfx('fClang', { at: f, gain: 0.45, rate: 0.55 }); this.hold(0.06); this.G.rumble(0.3, 0.2, 90); I.shoved(f, 2.2); if (f.kind === 'patient') this.say('Nothing hurts it while you’re looking. Turn your back, and listen.', 2.5); }
      if (this.gaffed) this.gaffed = false;
    }
    return any;
  }
  /** Something heavy comes down here, fight or no fight. */
  impact(p, k = 0.5) { this.fx ||= new Sparks(this.G); this.G.sound.bank?.want(NOISES, true); this.fx.puff(p, Math.round(4 + 6 * k), { r: 0.35 }); this.fx.sparks(_v.copy(p).setY(p.y + 0.1), Math.round(6 * k), { v: 3 }); this.fx.kick(k * 0.7); this.sfx('fThud', { gain: 0.3 + 0.4 * k }); this.sfx('fClang', { gain: 0.15 + 0.2 * k, rate: 0.8 }); }
  _spark(p, n) { this.fx.sparks(p, n, { v: 5.5 }); this.fx.glint(p); }
  hold(s) { this.stop = Math.max(this.stop, s); }
  /** Their blow has met her, one way or another. */
  met(f, a, r) {
    const I = this.ilse, G = this.G; I.B.char.bone('chest').getWorldPosition(_v); _w.subVectors(I.pos, f.pos).setY(0).normalize();
    if (r === 'hit' || r === 'broke') {
      if (a.dazzle) { this.board.flash('white'); I.freeze(0.7); this.sfx('fFull', { gain: 0.6, rate: 0.7 }); G.rumble(0.3, 0.6, 200); return; }
      this.hold(0.09); this.fx.kick(a.dmg > 1.2 ? 0.8 : 0.5); G.rumble(clamp(0.45 + a.dmg * 0.3, 0, 1), 0.5, 220); this.sfx('fCrack', { gain: 0.8, rate: 0.8 }); if (a.dmg >= 1) { this.sfx('fThud', { gain: 0.8 }); this.fx.coils(_v, 1); this.sfx('fSpring', { gain: 0.3, rate: 1.2 }); } this.fx.chips(_v, 5, PALE, _w); this.fx.sparks(_v, 6, { v: 3 }); if (this.kind.harm) this.board.flash('red');
      if (a.slam) { this.fx.puff(f.pos, 5, { r: 0.4 }); }
      if (I.turns <= 0) return this._down(f);
      if (a.grab && r === 'hit') { I.enter('held'); I._play('fgHurt', 0.05); I.by = f; const y = Math.atan2(f.pos.x - I.pos.x, f.pos.z - I.pos.z), v = 4; I.push = { x: Math.sin(y) * v, z: Math.cos(y) * v, t: 0, T: 0.4 }; f.set('held'); f.play('foeYank', 0.05); f._held = function () { this.at(this.t); if (this.t > 0.55) { const got = I.s === 'held'; this.set('stance'); if (got && this.live) this.attack({ ...this.K.moves.rake2, quick: 1.1 }, 1.1); else this.over(); } }; if (!this.taught.grab) { this.taught.grab = 1; this._keep(); this.say('Got by the coat. {dodge} to twist out of it.', 2.4, true); } }
    }
    if (r === 'block') { this._spark(_v.addScaledVector(_w, -0.4), 12); this.sfx('fClang', { gain: 0.7 }); this.hold(0.06); G.rumble(0.35, 0.5, 110, 'fights', 'guard'); this.fx.kick(0.25); if (a.slam) this.fx.puff(I.pos, 4); }
    if (r === 'parry') {
      I.grip.mesh.updateWorldMatrix(true, false); I.grip.point(0.6, _v); this.fx.glint(_v); this._spark(_v, 22); this.sfx('fParry', { gain: 0.95 }); this.hold(0.1); this.slowT = 0.34; G.rumble(0.6, 1, 170, 'fights', 'guard'); this.fx.kick(0.4); this.stats.parries++; f.open(f.K.duel ? 1.5 : 1.9); if (!this.taught.parry) { this.taught.parry = 1; this._keep(); this.say('Turned aside. They’re open: {strike}', 2.4, true); } this.lesson.saw('parry');
    }
    if (a.takes && (r === 'hit' || r === 'block')) { if (this.knows('catch')) { if (!this.taught.catch) { this.taught.catch = 1; this._keep(); this.say('Thumb under. It stays in your hand.', 2, true); } } else this._disarm(f); }
  }
  /** It goes out of her hands and across the stones. They let her go and get it. */
  _disarm(f) {
    const I = this.ilse; if (I.unarmed) return; I.unarmed = true; I.grip.put('none'); f.set('held'); f.play('foeTurn', 0.05); f._held = function () { this.at(this.t); if (this.t > 0.78) { this.over(); this.cool = 2.4; } }; this.sfx('fClang', { gain: 0.8, rate: 1.25 }); this.sfx('fSwish', { gain: 0.4, rate: 0.7 }); this.G.rumble(0.7, 0.8, 200);
    const a = Math.atan2(I.pos.x - this.c.x, I.pos.z - this.c.z) + 2.4 + Math.random() * 1.4, d = 2.2 + Math.random(), to = V(I.pos.x + Math.sin(a) * d, 0, I.pos.z + Math.cos(a) * d); this.world.resolve(to, 0.4); to.y = this.world.floor(to.x, to.z); const m = this.lostMesh ||= new Grip({ get char() { return null; }, }, 'keyblade').mesh; this.lost = to; this.lostFrom = V(I.pos.x, I.pos.y + 1.3, I.pos.z); this.lostT = 0; this.G.scene.add(m); m.scale.setScalar(1); this.freeAt = this.time + 1.6; this.bark(f, ['There. Now go and pick it up, and think about it.', 'Go on. I’ll wait.', 'Mind your fingers.'][Math.floor(Math.random() * 3)]); this.say('The blade’s out of your hands. Go and get it: they’ll wait.', 3, true); this.stats.disarmed = (this.stats.disarmed || 0) + 1;
  }
  pickUp() { const I = this.ilse; if (this.lostT < 0.5) return; I.unarmed = false; I.grip.put('hand'); this.lostMesh.removeFromParent(); this.lost = null; this.sfx('latch', { gain: 0.4 }); this.sfx('fClang', { gain: 0.2, rate: 1.6 }); }
  /** What somebody was holding falls beside them. */
  drop(g, f) { if (g.where !== 'hand') return; const m = g.mesh; m.updateWorldMatrix(true, false); m.matrixWorld.decompose(_v, _q, _w); this.G.scene.add(m); m.position.copy(_v); m.quaternion.copy(_q); g.where = 'ground'; g.at = f.body.char; (this.falling ||= []).push({ m, y: this.world.floor(_v.x, _v.z) + 0.03, v: 0, s: 0 }); this.dropped = [...(this.dropped || []), g]; }
  swung(x) { for (const f of this.foes) if (f.live) f.heard?.(x); this.lesson.saw(x.name); }
  /** One is down. */
  beat(f) { this.slowT = Math.max(this.slowT, this.foes.some((x) => x.live) ? 0.2 : 0.6); this.hold(0.12); this.sfx('fSpring', { at: f, gain: f.grey ? 0 : 0.7 }); if (!f.grey) { f.chest(_v); this.fx.coils(_v, 3); } if (this.target === f) this.swapT = 0; this.G.rumble(0.8, 0.5, 260); if (f.K.ends) this.G.later(900, () => this.bark(f, f.K.ends)); }
  learnt(k) { if (!this.taught[k]) { this.taught[k] = 1; this._keep(); } }

  /* ------------------------------------------------------------ talk, noise */

  say(t, hold, first) { if (!first && this.time < this.saidT) return; this.saidT = this.time + 3; this.board?.say(t, hold || 2.6); }
  bark(f, t, first) { if (!first && this.time < (this.barkT || 0)) return; this.barkT = this.time + 2.4; this.board?.bark(f, Array.isArray(t) ? t[Math.floor(Math.random() * t.length)] : t); if (!f.grey && f.body?.dna) this.G.sound.voice?.(f.body.dna.seed, 3, 0.09, { who: { dna: f.body.dna, arch: f.K.role || 'soldier', pos: f.pos } }); }
  sfx(name, { at, ...o } = {}) { const S = this.G.sound; if (at) S.at?.(name, at.pos.x, at.pos.z, { ref: 6, pri: 3, ...o }); else S.fx?.(name, { pri: 3, ...o }); }

  /* ------------------------------------------------------------ every frame */

  update(real, ctx) {
    const G = this.G; if (this.ask && G.started && !G.fadeTo && !G.ui.notices.holding && G.frame > 5) { const q = this.ask; this.ask = null; if (q.assist) this.assist = q.assist; if (q.kind === 'lesson') this.lesson.begin(); else this.start({ foes: [{ kind: q.kind, n: q.n, level: q.level }], mortal: q.mortal, place: q.place }).then((r) => { window.__fight = r; }); }
    if (this._armed && this.ilse.grip.at !== this.ilse.B.char) this.ilse.grip.sync();
    if (this.leaving.length) this._leave(real); if (!this.busy || !this.phase || !ctx) return;
    const H = this.hands, I = this.ilse; H.poll(real, G.input); if (this.assist === 'story' && this.phase === 'on' && !this.lesson.on) this.auto.drive(H);
    // time: it stops for a moment when something lands, and drags after a parry
    this.stop = Math.max(0, this.stop - real); this.slowT = Math.max(0, this.slowT - real); const k = this.stop > 0 ? 0.02 : this.slowT > 0 ? 0.32 : 1, dt = Math.min(0.05, real) * k; this.dt = dt; this.time += dt; this.rate = k;
    if (this.phase === 'on') { this._target(); if (H.wants('strike') || H.m > 0.1) this.idleT = 0; }
    I.B.anim.speed = I.s === 'stiffen' ? 0.001 : k; I.update(dt, this.phase === 'on' ? H : REST); for (const f of this.foes) { f.body.anim.speed = k; f.update(dt); }
    this.clear.update(real); if (this.phase === 'on') this.lesson.update(dt); if (this.falling) { for (const q of this.falling) { if (q.done) continue; q.v += 12 * dt; q.m.position.y -= q.v * dt; q.m.rotation.x += (0 - q.m.rotation.x) * Math.min(1, dt * 6); q.m.rotation.z += dt * 2 * (q.v > 0 ? 1 : 0); if (q.m.position.y < q.y) { q.m.position.y = q.y; q.done = true; q.m.rotation.x = 0; this.sfx('fClang', { gain: 0.25, rate: 0.7 }); } q.m.updateMatrixWorld(true); } }
    if (this.lost) { this.lostT += dt; const u = Math.min(1, this.lostT / 0.55), m = this.lostMesh; m.position.lerpVectors(this.lostFrom, this.lost, u); m.position.y += Math.sin(u * Math.PI) * 1.4 * (1 - u * 0.3) + 0.03; m.rotation.set(u < 1 ? this.lostT * 22 : 0, 0.6, 0); m.updateMatrixWorld(true); if (u >= 1 && !this.lostRang) { this.lostRang = true; this.sfx('fClang', { gain: 0.5, rate: 1.1 }); } if (u < 1) this.lostRang = false; if (u >= 1 && G.frame % 26 === 0) this.fx.glint(_v.copy(this.lost).setY(this.lost.y + 0.1)); this.fx.ring(2, this.lost, 0.55, 0.5, { col: '#f3d68f', w: 0.05 }); } else this.fx.rings[2].visible = false;
    for (const f of this.foes) if (!f.cit && f.s !== 'gone') { if (f.pose) f.pose(real * k); else { if (!f.grey) setLevel(f.body, f.pos.distanceTo(G.camera.position), 2 * Math.tan(G.camera.fov * Math.PI / 360) / G.post.h); pose(f.body, real); } }
    // whose weapons leave a mark on the air
    this.fx.smear(0, I.grip, I.swinging && I.s === 'strike' && I.grip.where === 'hand', I.m?.heavy ? '#ffd08a' : '#ffe2b8'); const sw = this.foes.find((f) => f.swinging && f.main?.where === 'hand' && f.live); this.fx.smear(1, sw?.main || null, !!sw, '#c9d2d8');
    // music: closer when somebody is about to
    const L = G.sound.scape?.live; if (L) { L.press = this.phase === 'on' && this.time > 3 ? 1 : 0; const hp = this.foes.reduce((s, f) => s + (f.live ? f.hp : 0), 0), mx = this.foes.reduce((s, f) => s + f.max, 0); L.high = hp / mx < 0.45 || I.turns <= 2 ? 1 : 0; }
    this._see(real); this[`_${this.phase}`]?.(real, dt, H);
  }
  _see(dt) { const T = this.target; if (T && (T.live || this.asking) && !(T.kind === 'patient' && !this.hands.guard)) { (this.gaze ||= V()); if (T.look) T.look(this.gaze); else T.body.headPos(this.gaze).y += 0.1; this.gazeW = Math.min(0.85, this.gazeW + dt * 4); } else this.gazeW = Math.max(0, this.gazeW - dt * 4); this.ilse.B.char.bone('head').getWorldPosition(_v); for (const f of this.foes) if (!f.grey && f.live && f.body.anim) { const l = f.body.anim.look; (l.target ||= V()).copy(_v); l.weight = 0.8; } }

  _on(real, dt, H) {
    const I = this.ilse, o = this.o; void dt; if (!this.lesson.on) for (const f of this.foes) if (f.live && f.K.stop && f.hp <= f.max * f.K.stop) { f.hp = 0.5; f.stopped = f.K.stop >= 0.3; f.fall(I.pos); }
    for (const f of this.foes) if (f.live && f.K.phases && f.phase < f.K.phases.length && f.hp <= f.max * f.K.phases[f.phase]) { this.bark(f, f.K.sayPhase[f.phase], 1); f.phase++; if (!f.staged) { f.shoved(I.pos, 5, 0.4); f.cool = 0.7; } }
    // giving in, or getting out of it
    if (o.can.yield && H.yield > 0.15) { this.board.say(`Hold {yield} to put the blade up and give in.`, 0.4); if (H.yield > 1.1) return this._end('yielded'); }
    if (o.can.flee && !this.lesson.on) { const d = Math.hypot(I.pos.x - this.c.x, I.pos.z - this.c.z); const by = this.foes.some((f) => f.live) ? this.foes.reduce((m, f) => (f.live ? Math.min(m, this.reach(f)) : m), 99) : 0; if (this.time > 3 && (d > this.R + 3 || by > 8.5)) { this.goneT += real; this.board.say('Keep going and you’re away.', 0.4); if (this.goneT > 1.1 || d > this.R + 6.5) return this._end('fled'); } else this.goneT = 0; }
    if (!this.lesson.on && !this.foes.some((f) => f.live) && !this.foes.some((f) => f.back)) { this.phase = 'after'; this.afterT = 0; this.hands.reset(); }
  }
  /** Everybody is down. If they are people, there is a question. */
  _after(real) {
    this.afterT += real; if (this.afterT < 1.15) return; const them = this.foes.filter((f) => !f.grey); if (!them.length || this.o.can.spare === false) return this._end('won');
    if (this.assist === 'story' && this.o.auto) return this._end('spared'); this.verdictOn = them; this.target = them.at(-1); this.phase = 'verdict'; this.asking = { t: 0 }; const n = them.length, who = n > 1 ? 'them' : them[0].cit ? them[0].name.split(' ')[0] : 'them'; if (this.ilse.busy) this.ilse.free();
    if (this.ilse.unarmed) this.pickUp(); this.board.ask({ title: n > 1 ? 'They’ve run down as far as fighting goes.' : `${who === 'them' ? 'They have' : `${who} has`} nothing left to fight with.`, sub: 'The key fits. It turns both ways.', list: [['spare', 'Let be', 'Put the blade up. They keep what they have.'], ['wind', 'Wind', 'A turn of your own, for them.'], ['still', 'Still', 'Let the spring off. They stop, until somebody winds them.']].filter(([k]) => k !== 'still' || this.o.can.still !== false) });
  }
  _verdict(real, dt, H) {
    const I = this.ilse, A = this.asking, P = this.G.input.pressed; if (!A) return; if (!A.pick) { A.t += real; if (I.s === 'move') I.warded = 0; if (A.t < 0.35) { H.q = {}; return; } const c = P.has('choice1') || H.take('parry') || P.has('interact') ? 'spare' : P.has('choice2') || (H.wants('strike') && this.G.input.mode !== 'keyboard') ? 'wound' : (P.has('choice3') || (this.G.input.hit('wheel') && this.G.input.mode !== 'keyboard')) && this.o.can.still !== false ? 'stilled' : null; if (!c) return; if (c === 'wound' && I.turns <= 1) { this.say('You haven’t a turn to spare.', 1.6, true); H.q = {}; return; } A.pick = c; A.t = 0; H.q = {}; this.board.ask({}); if (c !== 'spare') { I.enter('finish'); I._play('fgWind', 0.2); } else I.enter('sheathe'); if (c === 'spare') I._play('fgDraw', 0.15, 0.42); return; }
    A.t += real; const f = this.target, dx = f.pos.x - I.pos.x, dz = f.pos.z - I.pos.z, d = Math.hypot(dx, dz) || 1; I.B.yaw += wrap(Math.atan2(dx, dz) - I.B.yaw) * Math.min(1, real * 8);
    if (A.pick === 'spare') { if (A.t > 0.9) this._end('spared', 'spared'); return; }
    // up to them, the socket on the spring
    const to = 1.28; if (Math.abs(d - to) > 0.02) { const v = clamp((d - to) * 4, -2, 2) * real; I.pos.x += (dx / d) * v; I.pos.z += (dz / d) * v; } const n = Math.floor((A.t - 0.75) / 0.4); if (A.t > 0.75 && n !== A.n && n < 3) { A.n = n; this.sfx('ratchet', { gain: 0.7, rate: A.pick === 'wound' ? 1 + n * 0.14 : 0.9 - n * 0.12 }); this.G.rumble(0.3, 0.6, 130); I.grip.mesh.updateWorldMatrix(true, false); this.fx.sparks(I.grip.point(1, _v), 4, { v: 1.6 }); if (A.pick !== 'wound') this.fx.coils(_v, 1); }
    if (A.t > 1.95 && !A.told) { A.told = true; for (const g of this.verdictOn) { if (A.pick === 'wound') { g.play('foeWound', 0.15); g.body.anim.base.speed = 1; } else { g.play('collapse', 0.25, 0.6); g.body.anim.base.speed = 1; this.sfx('fSpring', { at: g, gain: 0.8, rate: 0.7 }); } } if (A.pick === 'wound') { I.turns = Math.max(0.5, I.turns - 1); this.sfx('fFull', { gain: 0.5 }); } }
    if (A.t > 3.5) this._end(A.pick === 'wound' ? 'spared' : 'stilled', A.pick);
  }

  /* ------------------------------------------------------------ endings */

  /** Her spring has run off. */
  _down(f) {
    const I = this.ilse, G = this.G; this.phase = 'lost'; this.lostA = 0; this.slowT = 1.0; I.enter('none'); I.h = 0; G.player.lift = undefined; I.B.play('collapse', { fade: 0.12 }); I.B.anim.base.speed = 1.2; I.B.anim.base.t = 0.25; this.sfx('fSpring', { gain: 0.9, rate: 0.6 }); G.rumble(1, 0.6, 600); this.hands.reset(); this.holders.length = 0; for (const x of this.foes) if (x.live && !x.pose) { x.set('out'); x.play(`fg_${x.stance}`, 0.4); x.body.anim.base.speed = 0.6; } if (!f.grey) G.later(700, () => this.bark(f, f.K.duel ? 'Stay down. Please.' : ['That’s enough, all of you.', 'Somebody carry her.'][Math.floor(Math.random() * 2)], 1));
  }
  _lost(real) {
    this.lostA += real; if (this.lostA < 2.1 || this.choosing) return; const o = this.o; if (this.lesson.on) return this._end('lost');
    if (!o.mortal) return this._end('lost'); this.choosing = true; const G = this.G; this.board.el.classList.remove('on');
    G.dialog = { panel: true }; G.ui.dialogue.show(G.dialog, { title: 'Your spring has run off', sub: 'It was that kind of fight', text: 'You are lying on the stones with your eyes open. It doesn’t hurt. You can hear the Heartwell, a long way down, and it isn’t slowing for you.', html: true, kind: '', opts: [['Try it again', () => { G.closeDialog(); this.choosing = false; this._again(); }], ['Let it stand', () => { G.closeDialog(); this.choosing = false; this._end('lost', 'stands'); }]] });
  }
  _again() { const o = this.o, d = this.settle, tries = (o.tries || 0) + 1; this._tidy(true); this.o = null; this.busy = true; this.o = { ...o, again: true, tries, foes: tries < 2 ? o.foes : [].concat(o.foes).map((e) => (typeof e === 'string' ? e : { ...e, level: 1 })) }; // twice down: they have less left in them too
    this.settle = d; this.phase = null; this._begin().catch((e) => { console.error(e); this._over('won'); }); }
  _end(result, verdict = null) {
    if (this.ended) return; this.ended = result; const G = this.G, I = this.ilse; this.phase = 'ending'; this.asking = null; this.board.ask({}); this.hands.reset(); const drag = result === 'lost';
    this.last = { result, verdict, turns: I.turns, from: this.turns0, time: this.time, tries: this.o.tries || 0, mortal: !!this.o.mortal, stats: this.stats, foes: this.foes.map((f) => f.kind), gone: this.foes.filter((f) => !f.live).map((f) => f.kind) }; this.count[result === 'lost' ? 'lost' : 'won']++;
    const gone = (this.turns0 - I.turns) / I.max; if (!this.lesson.on && this.assist !== 'story') G.player.energy = clamp(this.e0 - gone * 0.42 * this.cap * (drag ? 1 : 1), 0.06, 1); this.tune = null;
    const over = () => this._over(result);
    if (drag) { this.tune = 'fightLost'; this._dark().then(() => { const p = I.pos; if (!this.lesson.on) { const q = V(p.x + 0.5, 0, p.z + 0.5); G.world.resolve(q, 0.3); G.player.body.pos.copy(q); } over(); setTimeout(() => this._light(), 350); }); return; }
    if (result === 'yielded') { this.bark(this.foes.find((f) => f.live) || this.foes[0], 'There. Nobody hurt.', 1); } if (result === 'won' || result === 'spared') { const s = G.sound.scape; this.tune = 'fightWon'; void s; }
    if (I.s !== 'none' && I.s !== 'sheathe') { if (I.unarmed) this.pickUp2(); I.enter('sheathe'); I._play('fgDraw', 0.18, 0.42); } G.later(result === 'fled' ? 250 : 900, over);
  }
  pickUp2() { this.lostT = 1; this.pickUp(); }
  _tidy(again) {
    const G = this.G, I = this.ilse, P = G.player; this.hands.on = false; this.hands.reset(); P.lift = undefined; I.reset(); I.B.anim.speed = 1; this.fx?.clear(); this.cam.end(); this.lost = null; this.lostMesh?.removeFromParent(); I.unarmed = false;
    for (const g of this.dropped || []) g.mesh.removeFromParent(); this.dropped = []; this.falling = null; const r = this.ended, v = this.last?.verdict;
    for (const f of this.foes) { f.body.anim && (f.body.anim.speed = 1); if (f.body.anim) { f.body.anim.look = { target: null, weight: 0, yaw: 0, pitch: 0 }; } for (const g of f.grips) g.drop();
      if (f.cit) { const c = f.cit; c.busy = false; if (again) { c.state = 'fight'; } else if (r === 'stilled') { c.runDown(true); } else { c.state = 'idle'; c.timer = 6; c.actKey = null; c.body.play('idle', { fade: 0.4 }); } }
      else if (again || f.grey || r === 'lost' || this.cancelled) this._shelve(f); else { f.leaveT = 0; f.still = v === 'stilled' || r === 'stilled'; f.body.anim.base.speed = 1; if (!f.still && r !== 'fled' && r !== 'yielded') f.body.play(v === 'wound' ? 'idle' : 'rise', { fade: 0.3 }); else if (!f.still) f.body.play('idle', { fade: 0.3 }); this.leaving.push(f); } }
    this.foes = []; this.target = null; G.bodies = G.bodies.filter((b) => !b.K).concat(this.leaving); this.clear.end(); this.gazeW = 0;
  }
  _shelve(f) { if (f.retire) { f.retire(); return; } f.body.setVisible(false); f.body.overlay?.(null, 0); if (f.poolKey && this.pool.size < 6) { if (f.had.bell) { f.had.bell.removeFromParent(); f.had.bell = null; } this.pool.set(f.poolKey, f.had); } else if (!f.cit) { f.body.dispose(); } }
  _over(result) {
    if (!this.busy) return; const G = this.G, P = G.player; this._tidy(); this.busy = false; this.phase = null; if (this.tune) G.later(4200, () => { if (!this.busy) this.tune = null; }); this.board?.show(false); this._light(); if (P.state === 'fight') { P.state = 'free'; P.move.reset(); if (P.body.anim.base.name !== 'idle') P.body.play('idle', { fade: 0.3 }); } G.cam.cur = result === 'lost' ? null : G.cam.cur;
    if (this._armed) this._wear(); const d = this.settle, L = this.last; this.settle = null; this.lesson.on = false; this.ended = null; const teach = this._teaches(result); if (result === 'lost' && L?.mortal && L.verdict === 'stands') { d?.(result); if (G.loop?.ended) G.loop.ended('fell', { foes: L.foes }); return; } d?.(result); if (teach) G.later(1200, () => this.learn(teach));
  }
  /** Some people show you how they did it, if you left them able to. */
  _teaches(r) { const L = this.last; if (!L || r !== 'spared') return null; const t = L.foes.map((k) => KINDS[k]?.teach).find((x) => x && !this.knows(x)); return t && !(this.o?.teach === false) ? t : null; }
  /** Those who came for this and have nobody else to be: they pick themselves up and go. */
  _leave(dt) {
    const G = this.G; for (let i = this.leaving.length - 1; i >= 0; i--) { const f = this.leaving[i], B = f.body; f.leaveT += dt; const wait = f.still ? 14 : 2.6; f.awake = true;
      if (!f.still && f.leaveT > wait) { if (!f.path) { const from = f.pos.clone(), to = G.world.randomPoint({ next: Math.random }, { low: f.pos.x < -40 }); f.path = G.world.path(from, to); B.play('walk', { fade: 0.3 }); f.sp = B.anim.strideLength('walk') / B.anim.clipDur(CLIPS.walk); } const w = f.path[0]; if (w) { const dx = w.x - f.pos.x, dz = w.z - f.pos.z, d = Math.hypot(dx, dz); if (d < 0.3) f.path.shift(); else { B.yaw += wrap(Math.atan2(dx, dz) - B.yaw) * Math.min(1, dt * 5); f.pos.x += (dx / d) * f.sp * dt; f.pos.z += (dz / d) * f.sp * dt; } } else if (B.anim.base.name !== 'idle') B.play('idle', { fade: 0.3 }); }
      pose(B, dt); const away = f.pos.distanceTo(G.player.pos); if (f.leaveT > wait + 3 && (away > 16 || (!this.looking(f) && away > 6)) || f.leaveT > 45) { this.leaving.splice(i, 1); this._shelve(f); G.bodies = G.bodies.filter((b) => b !== f); } }
  }
  /** A new day, a jump, a new game: whatever was going on, isn't. */
  cancel() { if (this.leaving.length) { for (const f of this.leaving) this._shelve(f); this.leaving = []; this.G.bodies = this.G.bodies.filter((b) => !b.K); } if (!this.busy) return; if (!this.phase) { this.cancelled = true; return; } this.cancelled = true; this._cancelled(); }
  _cancelled() { this.last = null; this.ended = 'fled'; this.lesson.on = false; this._over('fled'); this.cancelled = false; }

  /* ------------------------------------------------------------ the picture */

  view(dt, focus, I) { return this.busy && this.phase ? this.cam.view(dt, focus, I) : null; }
  after(camera, dt) { if (!this.fx || (!this.busy && this.fx.empty)) return; this.cam.shake(camera, dt); this.fx.update(dt * (this.stop > 0 ? 0.15 : this.rate ?? 1), camera); if (this.busy) { camera.updateMatrixWorld(); this.board.update(dt, camera); } }
}
/** Hands that aren't asking for anything. */
const REST = { m: 0, yaw: 0, run: false, strike: false, guard: false, take: () => false, wants: () => false };
const _v = V(), _w = V(), _q = new THREE.Quaternion(), GREYC = new THREE.Color('#9b9d9b');
