/**
 * How people carry themselves: small habits while they stand, sit or listen; where they look; a nod or a hat for whoever
 * passes; stopping for breath, and somebody coming over; going to see a friend, walking with one; umbrellas.
 * One pass over the citizens a frame, nothing allocated for those with nothing to do.
 */
import * as THREE from 'three';
import { CLIPS } from '../../animation/clips.js';
import { CAST, KEY_OF } from '../cast.js';

const TAU = Math.PI * 2, v = new THREE.Vector3(), w = new THREE.Vector3();
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Small habits by trade, and by person where they have their own. */
const HABITS = {
  worker: ['oilSelf', 'stretch', 'scratch', 'rubHands', 'dust', 'shade'], merchant: ['checkWatch', 'dust', 'rubHands', 'shade', 'rockHeels'], scholar: ['scratch', 'checkWatch', 'dust', 'shade'], soldier: ['rockHeels', 'shade', 'stretch', 'checkWatch'], nightwatch: ['stretch', 'shade', 'rubHands', 'rockHeels'],
  elder: ['rubHands', 'dust', 'checkWatch', 'oilSelf'], youth: ['stretch', 'shade', 'scratch', 'dust'], aristocrat: ['checkWatch', 'dust', 'rockHeels', 'shade'], outcast: ['rubHands', 'scratch', 'oilSelf', 'stretch'],
};
const OWN = { ulric: ['checkWatch', 'checkWatch', 'dust'], casimir: ['checkWatch', 'rockHeels', 'dust'], ione: ['rubHands', 'oilSelf', 'rubHands'], penwick: ['checkWatch', 'scratch', 'shade'], bastien: ['shade', 'stretch', 'shade'] };
const COLD = ['blowHands', 'blowHands', 'rubHands'];
/** What someone lays over standing while another person talks. */
const LISTENS = { worker: ['folded', 'listen'], merchant: ['listen', 'chin'], scholar: ['chin', 'behind'], soldier: ['behind', 'folded'], nightwatch: ['folded', 'behind'], elder: ['listen', 'behind'], youth: ['listen', 'behind'], aristocrat: ['behind', 'chin'], outcast: ['folded', 'chin'] };
const TALKS = ['talk', 'shrug', 'tally', 'heartfelt', 'overShoulder', 'talk'];
/** Who does not talk to whom, until the story mends it. */
const FEUDS = [['lunet', 'rosamund', (C) => C.S.sallow !== 'made']];
export const FAMILY = { quill: 'kesh', kesh: 'quill', fen: 'kesh' };
const BRELLA = { merchant: 1, scholar: 1, elder: 1, aristocrat: 1, lunet: 1, rosamund: 0, corra: 0, casimir: 1 };
export const COLOURS = ['#48606d', '#7a3f4a', '#4d6a52', '#6b5a7a'];
COLOURS.forEach((c, i) => { CLIPS['umbrella' + i] = { ...CLIPS.umbrella, _prep: undefined, keys: CLIPS.umbrella.keys.map((k) => ({ ...k, s: { ...k.s, prop: { R: 'umbrella:' + c } } })) }; });
const STILL = new Set(['idle', 'social', 'station', 'seated', 'hold']);

export class Manner {
  constructor(life) { this.life = life; this.G = life.G; }
  key(c) { return KEY_OF[c.dna.id]; }
  /** Someone a person has something to say about, either way round. */
  ties(c) { return (c.ties ||= (() => { const k = this.key(c), of = CAST[k]?.of || {}; return new Set([...Object.keys(of), ...Object.keys(CAST).filter((q) => CAST[q].of[k])]); })()); }
  gone(c) { return CAST[this.key(c)]?.gone || {}; }
  tied(a, b) { return this.ties(a).has(this.key(b)); }
  feud(a, b) { const x = this.key(a), y = this.key(b); return FEUDS.some(([p, q, on]) => ((p === x && q === y) || (p === y && q === x)) && on(this.G.campaign)); }
  /** How somebody listens: always the same way for a day. */
  listens(c) { const l = LISTENS[c.scheduleName] || LISTENS.worker; return l[(c.dna.seed + this.G.day) % l.length]; }
  /** A gesture to go with a line. */
  gesture(text, c) {
    if (!text) return TALKS[Math.floor(c.rng.next() * TALKS.length)];
    if (/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|forty|first|second)\b/i.test(text)) return 'tally';
    if (/\?/.test(text)) return 'shrug';
    if (/\b(sorry|thank|miss|love|promise|glad|afraid|scared|mother|friend)\b/i.test(text)) return 'heartfelt';
    if (/\b(there|back|street|round|over|behind|went|gone|home)\b/i.test(text)) return 'overShoulder';
    return 'talk';
  }

  /* ------------------------------------------------------------ every frame */

  update(dt, ctx) {
    if (dt <= 0) return; const G = this.G, wet = this.life.wet, k = ctx.frame & 7;
    for (let i = 0; i < G.citizens.length; i++) {
      const c = G.citizens[i]; if (!c.awake || c.stopped || c.state === 'rundown' || c.state === 'getup') { c.body.cover = null; continue; }
      if (c.fid) this._habit(c, dt);
      if (c.steady && c.steady.state !== 'rest') { c.steady = null; c.env.targets = {}; if (c.state === 'hold' && !c.busy && !c.chatWith) { c.state = 'idle'; c.timer = 0.5; c.body.play('idle', { fade: 0.4 }); } }
      if ((i & 7) !== k) continue; // the rest an eighth of them at a time
      const ddt = dt * 8, inside = c.pos.x > 500;
      this._cover(c, wet && !inside);
      if (c.busy || c.chatWith) continue;
      c.pace = 1 - 0.2 * Math.max(0, 0.6 - ctx.reserve) / 0.6;
      if (!c.fid) this._idle(c, ddt, ctx);
      if (c.state === 'walk' && !inside) { this._breath(c, ddt, ctx); this._pass(c, ctx); }
    }
  }

  /** An umbrella, or a collar held shut, under whatever else the hands are asked to do. */
  _cover(c, wet) {
    const B = c.body, k = this.key(c), snow = this.G.weather.snowing; let want = null;
    if (wet && !c.doing?.a.clip && !c.doing?.trip?.over && ['walk', 'idle', 'social', 'station', 'hold', 'turn', 'chat', 'escort'].includes(c.state)) want = !snow && (BRELLA[k] ?? BRELLA[c.arch]) ? 'umbrella' + (c.dna.seed % 4) : c.state === 'walk' ? 'huddle' : null;
    want ??= this.G.rule?.folk.street.bearing(c) || null; if (want === B.cover) return; const was = B.cover; B.cover = want;
    const now = B.anim.overlay; if (!now || now.target === 0 || now.name === was) B.overlay(null, 0.5);
  }

  /* ------------------------------------------------------------ habits */

  _idle(c, dt, ctx) {
    if (!STILL.has(c.state)) return; const o = c.body.anim.overlay, a = c.doing?.a;
    if (a?.clip && a.clip !== 'sit') return;
    if (c.state === 'station' && !a && c.act?.clip && c.act.clip !== 'idle') return; // working, indoors
    if (o && o.target > 0 && !['listen', 'folded', 'chin', 'behind'].includes(o.name)) return;
    if (c.gather?.speaker === c || c.saying > 0) return;
    if ((c.fidget = (c.fidget ?? c.rng.range(3, 12)) - dt) > 0) return; c.fidget = c.rng.range(9, 24);
    const inside = c.pos.x > 500, cold = !inside && (ctx.day >= 84 || this.G.weather.snow > 0.05), low = c.dna.condition.energy < 0.42;
    let name; if (low && c.rng.next() < 0.6) name = 'holdKey'; else if (cold && c.rng.next() < 0.65) name = COLD[Math.floor(c.rng.next() * 3)]; else { const l = OWN[this.key(c)] || HABITS[c.scheduleName] || HABITS.worker; name = l[Math.floor(c.rng.next() * l.length)]; }
    if (c.state === 'seated' && ['rockHeels', 'stretch'].includes(name)) name = 'rubHands';
    this.habit(c, name);
  }
  /** Lay a short gesture over whatever they are doing, then give the arms back. */
  habit(c, name, t) { const clip = CLIPS[name]; if (!clip) return; c.fid = { name, t: t || (clip.loop ? Math.max(clip.dur, 3.5) : clip.dur - 0.25) }; c.body.overlay(name, 0.35); }
  _habit(c, dt) {
    const f = c.fid; if ((f.t -= dt) > 0 && !c.chatWith && c.body.anim.overlay?.name === f.name && c.state !== 'inside') return;
    c.fid = null; if (c.body.anim.overlay?.name !== f.name || c.chatWith) return; const d = c.doing;
    c.body.overlay((d?.trip ? c.state === 'walk' && d.trip.over : d?.a.over) || null, 0.4);
  }

  /* ------------------------------------------------------------ eyes */

  /** Where they look. Called from Citizen.update for everyone, every frame. */
  look(c, dt, ctx) {
    const B = c.body, L = B.anim.look, P = ctx.player, dx = P.pos.x - B.pos.x, dz = P.pos.z - B.pos.z, dp = Math.hypot(dx, dz), T = (L.target ||= new THREE.Vector3());
    const to = (rate, max) => { L.weight = L.weight > max ? Math.max(max, L.weight - dt * 1.5) : Math.min(max, L.weight + dt * rate); };
    if (c.chatWith) { P.headPos(T); return to(3, 1); }
    if (c.eye) { const e = c.eye; if ((e.t -= dt) <= 0) c.eye = null; else { if (e.at.body) e.at.body.headPos(T); else T.copy(e.at); T.y += e.at.body ? 0.1 : 0; return to(3, e.w ?? 0.85); } }
    if ((c.state !== 'seated' && dp < 2.6) || dp < 1.8) { if (!(c.doing?.a.clip && c.doing.a.clip !== 'sit' && dp > 1.5)) { P.headPos(T); return to(2, 0.85); } }
    if (c.act?.kind === 'ritual' && c.state === 'social') { T.set(0, 3.55, 0); return to(2, 1); }
    const g = c.gather;
    if (g && (c.state === 'social' || c.state === 'seated')) {
      const s = g.speaker; if (s && s !== c) s.body.headPos(T).y += 0.1; else { if ((c._lt = (c._lt || 0) - dt) <= 0) { c._lt = c.rng.range(1.2, 3); const l = g.slots.filter((q) => q.occupant && q.occupant !== c); c._at = l.length ? l[Math.floor(c.rng.next() * l.length)].occupant : null; } if (c._at) c._at.body.headPos(T).y += 0.1; else T.copy(g.center).setY(1.5); }
      return to(2, 0.75);
    }
    // whoever goes by, now and then
    if (STILL.has(c.state) || c.state === 'walk') {
      if ((c._g = (c._g ?? c.rng.range(0, 4)) - dt) <= 0) {
        if (c._see) { c._see = null; c._g = c.rng.range(2, 7); } else {
          let best = null, bd = 5.5; const sy = Math.sin(B.yaw), cy = Math.cos(B.yaw);
          for (const o of ctx.bodies) { if (o === c || !o.awake || o === P && dp > 5) continue; const x = o.pos.x - B.pos.x, z = o.pos.z - B.pos.z, d = Math.hypot(x, z); if (d < bd && d > 0.6 && (x * sy + z * cy) / d > 0.25 && (o.state === 'walk' || o === P || o.fid || o.state === 'rundown')) { bd = d; best = o; } }
          const S = this.G.still; if (!best && S && S.R < 0.8 && c.rng.next() < (S.near(B.pos) < 16 ? 0.3 : 0.07)) { const u = Math.hypot(B.pos.x, B.pos.z) || 1; c.eye = { at: new THREE.Vector3(B.pos.x + B.pos.x / u * 14, 4, B.pos.z + B.pos.z / u * 14), t: c.rng.range(1.5, 3.5), w: 0.8 }; } // up the street, at what is coming
          c._see = best; c._g = best ? c.rng.range(1, 2.6) : c.rng.range(0.6, 2);
          if (best && best !== P && this.feud(c, best)) { const a = B.yaw + (c.rng.next() < 0.5 ? -1 : 1) * 1.1; this._away ||= new Map(); c.eye = { at: new THREE.Vector3(B.pos.x + Math.sin(a) * 4, 1.5, B.pos.z + Math.cos(a) * 4), t: 2.5, w: 0.9 }; c._see = null; }
        }
      }
      if (c._see) { c._see.body.headPos(T).y += 0.1; return to(2, c.doing?.a.clip ? 0.45 : 0.65); }
    }
    to(1.5, 0);
  }

  /** Something has happened there: everyone near looks round. */
  glance(p, r, except, t = 2) { for (const c of this.G.citizens) if (c !== except && c.awake && !c.chatWith && Math.hypot(c.pos.x - p.x, c.pos.z - p.z) < r) c.eye = { at: new THREE.Vector3(p.x, except?.state === 'rundown' ? 0.5 : 1.3, p.z), t: t * (0.7 + 0.6 * c.rng.next()) }; }

  /* ------------------------------------------------------------ in passing */

  _pass(c, ctx) {
    if (c.body.anim.overlay && !c.doing?.trip?.over && c.body.anim.overlay.name !== c.body.cover) return;
    const B = c.body, sy = Math.sin(B.yaw), cy = Math.cos(B.yaw), t = this.life.t, P = ctx.player;
    for (const o of ctx.bodies) {
      if (o === c || !o.awake || o.state === 'rundown') continue; const x = o.pos.x - B.pos.x, z = o.pos.z - B.pos.z, d2 = x * x + z * z; if (d2 > 9 || d2 < 0.6 || x * sy + z * cy < 0.5 * Math.sqrt(d2)) continue;
      const key = o === P ? 'you' : o.dna.id, met = (c.greeted ||= {}); if (t - (met[key] ?? -99) < (o === P ? 40 : 55)) continue; met[key] = t;
      if (o === P) { if (c.trust < 1 || P.state !== 'free' || (c.trust >= 4 && (c._waved ?? -9) < ctx.absHour - 1)) continue; if (c.rng.next() < 0.7) this.greet(c, P); if (c.trust >= 3 && c.rng.next() < 0.45) this.life.chatter.hail(c); return; }
      if (o.chatWith || o.busy || this.feud(c, o) || !(this.tied(c, o) || c.rng.next() < 0.25)) continue;
      this.greet(c, o); if ((o.state === 'walk' || o.state === 'idle' || o.state === 'station') && !o.fid) this.greet(o, c); return;
    }
  }
  greet(c, o) {
    c.eye = { at: o, t: 1.8 }; if (c.doing?.trip?.over || c.doing?.a.clip) { return; }
    const s = c.scheduleName, hat = (s === 'aristocrat' || s === 'merchant' || s === 'nightwatch') && c.rng.next() < 0.6; this.habit(c, s === 'youth' && c.rng.next() < 0.7 ? 'wave' : hat ? 'doff' : 'nod');
  }

  /* ------------------------------------------------------------ breath, and an arm */

  _breath(c, dt, ctx) {
    if (c.doing?.strand || c.body.anim.base.name !== 'walk' || c.doing?.trip?.over || !c.path?.length) return;
    const e = c.dna.condition.energy, need = c.arch === 'elder' ? 0.06 + (1 - e) * 0.05 : e < 0.45 ? (0.45 - e) * 0.16 : 0; if (!need) return;
    c.puff = (c.puff ?? c.rng.next() * 0.6) + dt * need; if (c.puff < 1) return; c.puff = 0;
    c.state = 'rest'; c.timer = c.rng.range(2.4, 4) + (1 - e) * 1.5; c.body.overlay(null); c.body.play('breather', { fade: 0.4 });
    // a friend who is near and has nothing in their hands comes over
    if (e < 0.5 || c.arch === 'elder') { const f = this._freeFriend(c, 7); if (f && f.rng.next() < 0.75) { this._goSteady(f, c); c.timer += 4; } }
  }
  _freeFriend(c, max, ok = () => true) { let best = null, bd = max; for (const o of this.G.citizens) { if (o === c || !o.awake || o.busy || o.chatWith || o.stopped || !o.low !== !c.low || !(this.tied(c, o)) || this.feud(c, o) || !ok(o)) continue; if (!((o.state === 'idle' && !o.claim) || (o.state === 'walk' && o.act?.kind === 'wander' && !o.doing) || (o.state === 'social' && !o.gather?.speaker))) continue; const d = o.pos.distanceTo(c.pos); if (d < bd && !this.G.world.roomAt(o.pos.x, o.pos.z)) { bd = d; best = o; } } return best; }
  _goSteady(f, c) {
    const s = c.body.yaw, p = new THREE.Vector3(c.pos.x + Math.cos(s) * 0.62 + Math.sin(s) * 0.12, 0, c.pos.z - Math.sin(s) * 0.62 + Math.cos(s) * 0.12);
    f._release(); f._walk(p, () => { if (c.state !== 'rest') { f.state = 'idle'; f.timer = 0.5; return; }
      const a = Math.atan2(c.pos.x - f.pos.x, c.pos.z - f.pos.z); f._turnTo(a, () => { if (c.state !== 'rest') { f.state = 'idle'; f.timer = 0.5; return; }
        f.state = 'hold'; f.steady = c; f.env.targets = { friend: c.body.char.bone('upperArm_L').getWorldPosition(new THREE.Vector3()) }; f.body.play('steady', { fade: 0.4 }); c.timer = Math.max(c.timer, 2.6); this.life.chatter.murmur(f, c, 'steady'); f.timer = 9; }); });
  }
  /** The end of a rest: on they go, and whoever came goes with them a little way. */
  rested(c) {
    c.state = 'walk'; c.body.play('walk', { fade: 0.35 });
    const f = this.G.citizens.find((o) => o.steady === c); if (!f) return; f.steady = null; f.env.targets = {}; if (f.state === 'hold' && !f.busy && !f.chatWith) this.follow(f, c, { arm: true, t: 14 });
  }

  /* ------------------------------------------------------------ together */

  /** f walks beside (or behind) c for a while. */
  follow(f, c, o = {}) {
    if (f.busy || f.chatWith || f === c) return false; f._release(); f.path = null; f.state = 'escort';
    f.lead = { c, t: o.t || 40, side: Math.cos(c.body.yaw) * (f.pos.x - c.pos.x) - Math.sin(c.body.yaw) * (f.pos.z - c.pos.z) >= 0 ? 1 : -1, ...o }; if (o.arm) f.lead.side = 1; return true;
  }
  pairUp(c) { const f = this._freeFriend(c, 10); if (f) this.follow(f, c, { t: 50 }); }
  escort(f, dt, ctx) {
    const K = f.lead, L = K?.c, B = f.body; if (!L || !L.awake || L.stopped || (K.t -= dt) <= 0 || L.chatWith || ['rundown', 'door-in', 'enter', 'inside', 'sitdown', 'seated'].includes(L.state)) return this._part(f);
    const y = L.body.yaw, r = K.behind ? 0 : 0.7 * K.side, b = K.behind ? 1.5 : 0.1;
    v.set(L.pos.x + Math.cos(y) * r - Math.sin(y) * b, 0, L.pos.z - Math.sin(y) * r - Math.cos(y) * b); const dx = v.x - B.pos.x, dz = v.z - B.pos.z, d = Math.hypot(dx, dz);
    const going = L.state === 'walk' || d > 0.45, clip = L.body.anim.base.name === 'run' && L.state === 'walk' || (K.behind && d > 1) ? 'run' : 'walk';
    if (going) {
      const lead = L.state === 'walk' ? L.speed * (L.body.anim.base.speed || 1) : 0.6, sp = Math.min(lead * 1.7 + 0.4, lead * (1 + Math.max(-0.5, Math.min(0.6, (d - 0.12) * 1.1)))), dir = d > 0.7 ? Math.atan2(dx, dz) : y + wrap(Math.atan2(dx, dz) - y) * Math.min(1, d) * 0.6;
      if (B.anim.base.name !== clip) B.play(clip, { fade: 0.25 }); const own = B.anim.strideLength(clip) / B.anim.clipDur(CLIPS[clip]);
      B.yaw += Math.max(-dt * 5, Math.min(dt * 5, wrap(dir - B.yaw))); B.anim.base.speed = Math.max(0.5, Math.min(1.6, sp / own)); const step = Math.min(d, sp * dt); if (d > 0.02) { B.pos.x += (dx / d) * step; B.pos.z += (dz / d) * step; }
      this.G.world.resolve(B.pos, 0.24);
      B.overlay(K.arm && d < 0.5 && clip === 'walk' ? 'steadyWalk' : null, 0.4); if (K.arm) f.env.targets.friend = L.body.char.bone('upperArm_L').getWorldPosition(f.env.targets.friend || new THREE.Vector3());
    } else {
      if (B.anim.base.name !== 'idle') B.play('idle', { fade: 0.35 }); B.overlay(null, 0.4); const a = K.behind || L.doing ? y : Math.atan2(L.pos.x - B.pos.x, L.pos.z - B.pos.z); B.yaw += Math.max(-dt * 3, Math.min(dt * 3, wrap(a - B.yaw)));
    }
    if (K.t < 38 && !f.eye && !L.eye && f.rng.next() < dt * 0.25) { f.eye = { at: L, t: 1.6, w: 0.7 }; L.eye = { at: f, t: 1.6, w: 0.7 }; }
  }
  _part(f) { const L = f.lead?.c; f.lead = null; f.env.targets = {}; f.state = 'idle'; f.timer = f.rng.range(0.5, 2.5); f.body.play('idle', { fade: 0.35 }); f.body.overlay(null, 0.3); if (L?.awake && L.pos.distanceTo(f.pos) < 3.5) this.greet(f, L); }

  /** Going over to somebody they know, wherever that is, for a word. */
  visit(c) {
    const W = this.G.world, list = []; for (const o of this.G.citizens) {
      if (o === c || !o.awake || o.busy || o.stopped || o.chatWith || o.guest || o.low || !this.tied(c, o) || this.feud(c, o) || W.roomAt(o.pos.x, o.pos.z)) continue;
      if (o.state === 'station' && !o.doing?.trip || (o.state === 'seated' && o.claim?.group !== 'stool')) list.push(o);
    }
    list.sort((a, b) => a.pos.distanceTo(c.pos) - b.pos.distanceTo(c.pos)); const o = list[c.rng.next() < 0.6 ? 0 : Math.floor(c.rng.next() * list.length)]; if (!o) return null;
    for (const a of [0.5, -0.5, 1.0, -1.0, 1.5, -1.5]) { const y = o.body.yaw + a, r = o.claim?.group === 'stall' || o.claim?.group === 'workbench' ? 1.75 : 1.15; w.set(o.pos.x + Math.sin(y) * r, 0, o.pos.z + Math.cos(y) * r);
      if (!W.inWalkable(w.x, w.z, 0.35) || W.obstacles.some((q) => Math.hypot(q.x - w.x, q.z - w.z) < q.r + 0.27) || this.G.bodies.some((q) => q !== c && q.awake && Math.hypot(q.pos.x - w.x, q.pos.z - w.z) < 0.6)) continue;
      const pos = w.clone(), t = c.rng.range(12, 20); return { trip: { name: 'visit', a: { say: `having a word with ${CAST[this.key(o)].name.split(' ')[0]}`, visit: 1, trip: [] }, end: () => { if (o.guest === c) o.guest = null; if (c.host === o) c.host = null; }, stops: [{ pos, yaw: Math.atan2(o.pos.x - pos.x, o.pos.z - pos.z), t, then: () => { if (!o.awake || o.busy || o.chatWith || o.pos.distanceTo(c.pos) > 2.4) { c.doing.t = 0.6; return; } o.guest = c; c.host = o; c.eye = { at: o, t }; o.eye = { at: c, t: 2.5 }; } }] } }; }
    return null;
  }
  /** Somebody sets off for home: whoever belongs to them and has nothing better to do sees them to the door. */
  homeward(c) { const G = this.G; if (G.day >= 100) return; for (const o of G.citizens) if (FAMILY[this.key(o)] === this.key(c) && o.awake && !o.busy && !o.chatWith && ['wander', 'social'].includes(o.act?.kind) && ['idle', 'walk', 'social'].includes(o.state) && !o.gather?.id?.startsWith?.('tav') && o.pos.distanceTo(c.pos) < 22 && !G.world.roomAt(o.pos.x, o.pos.z)) this.follow(o, c, { t: 45, arm: c.arch === 'elder' }); }

  cancel() { for (const c of this.G.citizens) { c.fid = c.eye = c.lead = c.steady = c.guest = c.host = null; c.saying = 0; c.body.cover = null; } }
}
export { TAU };
