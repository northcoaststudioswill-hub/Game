/**
 * What the plaza sounds like. `sense` reads the game and says what is going on (for this file and for the
 * score); Scape places it around the listener: the Heartwell and its failing beat, wind, rain, pigeons,
 * awnings, the clock tower beyond the roofs, the crowd, the tavern behind its door, lamps, feet.
 *
 * Beds are loops whose loudness follows distance; everything else is a take of something, played where it
 * is. Indoors (G.room, if the game has rooms) the plaza goes dull and small and the room has its own air.
 */
import { clamp } from './dsp.js';
import { lowSurface, lowBeds, lowEvents } from '../quarter/noise.js';
import { moodOf } from './music.js';

const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const STALLS = [0.38, 0.72, -0.38, -0.72].map((a) => a + Math.PI / 2).map((a) => ({ x: Math.cos(a) * 13.2, z: Math.sin(a) * 13.2 }));
const TOWER = { x: 21, z: -74 }; // the clock tower, over the roofs to the north-west
const HEAVY = { worker: 1.2, soldier: 1.35, merchant: 1, scholar: 0.75, elder: 0.7, youth: 0.7, aristocrat: 0.8, outcast: 0.65 };

/** How flat the Heartwell has gone, in cents: a quarter tone by the fortieth day, a whole one at the end. */
export const flat = (R, mended) => -200 * Math.max(0, 1 - R) ** 1.5 * (mended ? 0.15 : 1);

/** Underfoot, from the paving plan in city/surfaces.js. */
export function surface(x, z, room, snow = 0, wet = 0) {
  if (room) return ['stepWood', 0];
  const r = Math.hypot(x, z), lat = Math.min(Math.abs(x), Math.abs(z)); if (snow > 0.3) return ['stepSnow', 0]; if (x < -46 && x > -500) return lowSurface(x, z, wet);
  const slab = r < 5.4 || (r < 18.45 ? lat < 1.28 || r > 14.3 : lat > 2.05); return [slab ? 'stepSlab' : 'stepCobble', wet];
}

export function sense(G, live) {
  const C = G.campaign, A = G.action, UI = G.ui, h = G.hour, end = UI?.ending?.open ? document.querySelector('#ending').dataset.ending : null, title = !!UI?.menu?.title, card = !!UI?.notices?.cardO;
  const beat = G.dialog && C?.run ? C.run.b.id : null, R = G.reserveNow ? G.reserveNow() : 1, res = A?.rescue?.cur, lamp = A?.lamprun?.run, T = A?.lamprun?.tonight;
  if (res) { live.urge = 1 - res.left / res.limit; live.hold = !!A.rescue.holding; live.near = G.player.pos.distanceTo(res.c.pos) < 5; live.wind = res.wind; live.who = res.c; live.saved = false; } else if (live.who) { live.saved = live.wind > 0.9; live.who = null; }
  if (lamp) { live.lit = T.lit.length; live.full = false; } else if (live.lit !== undefined && T) live.full = T.done === 'full';
  return { live, paused: G.paused && !title, title, card, finale: !!G.finale && !end, ending: end, day: G.day, hour: h, ch: C?.chapter?.n || 1, chapterDay: C?.heading?.().from === G.day, R,
    chat: !!G.dialog?.c, reading: !!G.dialog && !G.dialog.c, beat, mood: moodOf(beat), turning: !!A?.rhythm?.run, rescue: !!res, lamp: !!lamp, fight: G.fight?.tune || null, dance: !!G.danceMusic, vigil: G.day >= 100 && h >= 19,
    winding: G.day % 10 === 0 && h >= 12 && h < 12.4 && !!G.events?.ritualDay, lantern: !!G.weather?.isLanternNight?.(G.day, h), busy: !!G.fadeTo || !!G.errands?.race, fast: G.input?.fastHeld ? 30 : G.speed || 1, room: G.room?.id || null };
}

export class Scape {
  constructor(S) {
    this.S = S; this.beds = {}; this.t = 0; this.gust = 0; this.next = { coo: 6, awning: 5, drip: 0, squeak: 0, mend: 4, mug: 3 }; this.phase = new WeakMap(); this.doors = new WeakMap(); this.fly = []; this.beat = 0; this.live = {};
    this.strikes = 0; this.cartAt = null;
  }
  /** What to render, most useful first. */
  get first() { return ['heartTick', 'heartTock', 'heartThump', 'heartHum', 'stepCobble', 'stepSlab', 'air', 'uiMove', 'uiBrass', 'uiWood', 'paper', 'ratchet', 'cloth', 'satchel', 'gears', 'murmur', 'latch', 'creak', 'doorShut', 'coo', 'wings', 'bell', 'awning', 'cane', 'tavern', 'lampHiss', 'stepWood', 'mend', 'mug']; }

  /** Where something is, to the ear: gain, pan, and how much air has dulled it. */
  place(x, z, ref = 4, roll = 1) {
    const L = this.ear, dx = x - L.x, dz = z - L.z, d = Math.hypot(dx, dz); return { d, g: 1 / (1 + (d / ref) ** (1.25 * roll)), pan: d < 0.3 ? 0 : clamp(Math.sin(Math.atan2(dx, dz) - L.yaw) * -0.85 * Math.min(1, d / 2), -0.9, 0.9), lp: d > 7 ? Math.max(1100, 15000 * Math.exp(-d / 16)) : 0 };
  }
  at(name, x, z, { gain = 1, ref = 4, rate = 1, t, pri = 1, roll = 1, to } = {}) { const p = this.place(x, z, ref, roll); if (p.g * gain < 0.01) return null; return this.S.fx(name, { gain: gain * p.g, pan: p.pan, lp: p.lp, rate, t, pri, to: to || this.S.mix.out }); }

  /** A loop with a fader, a filter and a place. Made when first heard; let go after a long silence. */
  bed(key, name, gain, { pan = 0, lp = 0, rate = 1, to, take = 0, tc = 0.4, q = 0.4, type = 'lowpass' } = {}) {
    const S = this.S, now = S.ctx.currentTime; let b = this.beds[key];
    if (!b) {
      if (gain < 0.002) return; if (!S.bank.has(name)) { S.bank.want(name); return; }
      const c = S.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), p = c.createStereoPanner(); s.buffer = S.bank.fx[name][take % S.bank.fx[name].length]; s.loop = true;
      f.type = type; f.Q.value = q; f.frequency.value = lp || 16000; g.gain.value = 0; s.playbackRate.value = rate; s.connect(f).connect(g).connect(p).connect(to || S.mix.out); s.start(now, Math.random() * s.buffer.duration); b = this.beds[key] = { s, g, f, p, heard: now };
    }
    if (gain > 0.002) b.heard = now; else if (now - b.heard > 8) { b.s.stop(); b.p.disconnect(); delete this.beds[key]; return; }
    b.g.gain.setTargetAtTime(gain, now, tc); b.p.pan.setTargetAtTime(pan, now, 0.15); b.f.frequency.setTargetAtTime(lp || 16000, now, 0.3); if (b.rate !== rate) { b.rate = rate; b.s.playbackRate.setTargetAtTime(rate, now, 0.4); }
  }
  silence() { for (const [k, b] of Object.entries(this.beds)) { b.s.stop(); b.p.disconnect(); delete this.beds[k]; } }

  /* ------------------------------------------------------------ the Heartwell */

  _heart(st, H) {
    const S = this.S, M = S.mix, now = S.ctx.currentTime, R = st.R, p = this.place(H.x, H.z, 5, 0.9), stopped = st.finale || (st.ending && !['hands', 'days'].includes(st.ending)), soft = st.ending ? 0.35 : 1, v = p.g * soft;
    if (stopped) { S.nextTick = now + 1; if (!this._stopped) { this._stopped = true; if (S.nextTick) { this._tick(now + 0.05, true, 0.8 * p.g, p, 0.86); } } for (const k of ['hum', 'gears']) this.bed(k, k === 'hum' ? 'heartHum' : 'gears', 0, { tc: 0.5 }); return; }
    this._stopped = false;
    // schedule a little ahead: the beat has to be steadier than the picture
    if (S.nextTick < now - 0.5) S.nextTick = now + 0.05;
    while (S.nextTick < now + 0.3) {
      const t = S.nextTick, odd = this.beat++ % 2, gap = 0.62 + (1 - R) * 0.5, skip = R < 0.25 && Math.random() < 0.05 + 0.07 * (1 - R), balk = R < 0.62 && Math.random() < 0.1 * (1 - R);
      if (!skip) this._tick(t, !odd, v, p, 1 - (1 - R) * 0.16); else if (Math.random() < 0.6) S.fx('latch', { t: t + 0.12, gain: 0.25 * v, pan: p.pan, lp: 1800, rate: 0.7, to: M.out });
      S.nextTick = t + gap * (skip ? 1.6 : balk ? 1.35 : odd ? 1 + (1 - R) * 0.09 : 1 - (1 - R) * 0.09); // the tick and the tock drift apart
      this._stall = skip || balk ? t + gap : this._stall || 0;
    }
    const stall = this._stall > now, breath = 0.85 + 0.15 * Math.sin(now * 0.45);
    this.bed('hum', 'heartHum', 0.36 * v * breath * (0.35 + 0.65 * R), { pan: p.pan * 0.5, rate: S.sag, lp: 260 + 700 * R * p.g, tc: 0.5 });
    this.bed('gears', 'gears', stall ? 0.02 * v : 0.5 * v * v * (0.4 + 0.6 * R), { pan: p.pan * 0.8, rate: stall ? 0.3 : 0.5 + 0.5 * R, lp: 900 + 5200 * v, tc: stall ? 0.08 : 0.3 });
  }
  _tick(t, tick, v, p, rate) {
    const S = this.S, r = rate * (1 + (Math.random() - 0.5) * 0.012);
    S.fx(tick ? 'heartTick' : 'heartTock', { t, gain: 0.34 * v, pan: p.pan, lp: p.lp, rate: r, to: S.mix.out, pri: 3 });
    S.fx('heartThump', { t: t + 0.004, gain: (tick ? 0.62 : 0.5) * v * (0.45 + 0.55 * rate), pan: p.pan * 0.4, rate: S.sag * (tick ? 1 : 0.891), to: S.mix.out, pri: 3 });
  }

  /* ------------------------------------------------------------ feet */

  /** One step of someone's. run, wet, snow; kind of person; their own height above everyone else's noise. */
  foot(x, z, { run = false, gain = 1, self = false, G, arch, energy = 1 } = {}) {
    const S = this.S, W = G?.weather, [name, wet] = surface(x, z, S.room, W?.snow || 0, Math.max(W?.wet || 0, (W?.puddles || 0) * 0.5)), p = self ? { g: 1, pan: (this._side = -(this._side || 0.12)), lp: 0 } : this.place(x, z, 2.6, 1.15); if (p.g * gain < 0.02) return;
    const h = HEAVY[arch] || 0.85, v = gain * p.g * (0.7 + 0.3 * h) * (run ? 1.45 : 1) * (0.88 + Math.random() * 0.24) * (self ? 0.3 : 0.26), rate = (run ? 1.06 : 1) / (0.84 + 0.18 * h) * (0.96 + Math.random() * 0.08), to = self ? S.mix.near : S.mix.out;
    S.fx(name, { gain: v * (name === 'stepSnow' ? 0.9 : 1), pan: p.pan, lp: p.lp || (run ? 0 : 7000), rate, to }); if (wet > 0.25) S.fx('stepWet', { gain: v * 0.75 * wet, pan: p.pan, lp: p.lp, rate, to });
    if (energy < 0.3 && Math.random() < 0.5) S.fx('cloth', { t: S.ctx.currentTime + 0.09, gain: v * 0.6, pan: p.pan, lp: 2200, rate: 0.7, to }); // a dragged foot
    if (self) {
      // the coat, and what's in the bag
      if (Math.random() < (run ? 0.9 : 0.55)) S.fx('cloth', { t: S.ctx.currentTime + 0.07, gain: run ? 0.085 : 0.045, pan: -p.pan, rate: 0.9 + Math.random() * 0.3 });
      if (Math.random() < (run ? 0.6 : 0.2)) S.fx('satchel', { t: S.ctx.currentTime + 0.11, gain: run ? 0.075 : 0.035, pan: 0.18, rate: 0.92 + Math.random() * 0.16 });
    }
  }
  _others(G) {
    let n = 0; for (const { c } of G.byDist || []) {
      if (!c.awake || n >= 4) { if (n >= 4) break; continue; } const g = c.body?.anim?.lastRecord?.gait; if (!g || c.state === 'inside') continue; const d = Math.hypot(c.pos.x - this.ear.x, c.pos.z - this.ear.z); if (d > 10) continue; n++;
      const q = this.phase.get(c) ?? g.phase, ph = g.phase; this.phase.set(c, ph);
      if ((q < 0.5 && ph >= 0.5) || ph < q - 0.3) { this.foot(c.pos.x, c.pos.z, { arch: c.arch, G, gain: 0.8, energy: c.dna.condition.energy }); if (c.arch === 'elder' && ph < q) this.at('cane', c.pos.x, c.pos.z, { gain: 0.16, ref: 2.6 }); }
    }
  }

  /* ------------------------------------------------------------ every frame */

  update(dt, G, st, o) {
    const S = this.S, M = S.mix, now = S.ctx.currentTime, W = G.weather, room = st.room, night = o.night, quiet = 1 - st.R, title = st.title;
    if (title) { const c = G.camera, d = this._dir ||= c.position.clone(); c.getWorldDirection(d); this.ear = { x: c.position.x, z: c.position.z, yaw: Math.atan2(d.x, d.z) }; } else this.ear = { x: o.listener.x, z: o.listener.z, yaw: o.listenerYaw };
    const E = this.ear, r = Math.hypot(E.x, E.z), snow = W?.snow || 0, rain = o.rain, frozen = st.paused, still = st.ending || st.finale || (title ? 0 : 0);
    // the room: everything outside goes through a wall
    M.setSpace(room ? 'room' : r > 19 ? 'street' : 'plaza');
    const hush = Math.round((G.still?.hush || 0) * 20) / 20, wall = room ? 520 : Math.max(240, (snow > 0.3 ? 7200 - 2600 * snow : 18000) * (1 - hush) ** 2); if (wall !== this._wall) { this._wall = wall; M.muffle.frequency.setTargetAtTime(wall, now, 0.25); M.out.gain.setTargetAtTime((room ? 0.5 : 1) * (1 - 0.22 * snow) * (1 - hush) ** 1.5, now, 0.3); M.music.gain.setTargetAtTime(1 - 0.94 * hush, now, 0.8); } // near the Stillness everything goes quiet: that is the first of it
    const level = frozen ? 0 : st.card ? 0.12 : st.finale ? 0.25 : 1; if (level !== this._level) { this._level = level; for (const b of [M.outDuck2, M.nearVol]) b.gain.setTargetAtTime(level, now, frozen ? 0.08 : 0.6); }
    if (frozen) { S.nextTick = Math.max(S.nextTick, now + 0.3); return; }
    this._heart(st, o.heart);
    this.t += dt;
    if ((this.k = (this.k || 0) + 1) % 3 === 0 || !this._warm) { this._warm = true; this._beds(G, st, now, { r, night, rain, snow, room, quiet, still }); }
    if (still) return;
    if (st.fast < 8) this._others(G);
    this._events(dt, G, st, now, { r, night, rain, snow, room, quiet });
  }

  _beds(G, st, now, { r, night, rain, snow, room, quiet, still }) {
    const S = this.S, M = S.mix, E = this.ear, out = still ? 0.3 : 1, street = smooth(17, 26, r), W = G.weather;
    // wind: two beds that never line up, swelling together, and a thin note in the streets at night
    const g = this.gust = clamp(0.42 + 0.33 * Math.sin(now * 0.13) + 0.22 * Math.sin(now * 0.31 + 1) + 0.14 * Math.sin(now * 0.71 + 2), 0, 1), wv = (0.1 + 0.09 * night + 0.07 * street + 0.05 * quiet) * (0.35 + g) * out;
    this.bed('airL', 'air', wv, { take: 0, pan: -0.7, lp: 240 + 520 * g, tc: 0.8 }); this.bed('airR', 'air', wv, { take: 1, pan: 0.7, lp: 260 + 460 * g, tc: 0.8 });
    this.bed('whistle', 'air', (0.05 * night + 0.05 * street) * g * g * (0.4 + quiet) * out, { take: 1, type: 'bandpass', q: 9, lp: 430 + 330 * g, pan: Math.sin(now * 0.07) * 0.5, tc: 0.9 });
    // rain on stone everywhere, on canvas near the stalls
    const near = Math.min(...STALLS.map((s) => Math.hypot(s.x - E.x, s.z - E.z))), cloth = smooth(8, 1.5, near), tarp = STALLS.reduce((a, s) => (Math.hypot(s.x - E.x, s.z - E.z) < Math.hypot(a.x - E.x, a.z - E.z) ? s : a));
    this.bed('rain', 'rainStone', rain * 0.32 * (1 - 0.3 * cloth), { lp: 9500, tc: 0.8 }); this.bed('canvas', 'rainCanvas', rain * (room ? 0.35 : 0.42 * cloth), { pan: room ? 0 : this.place(tarp.x, tarp.z).pan * 0.6, lp: 2600 });
    // people: a murmur that grows with who is near, from where they are
    let crowd = 0, px = 0, pz = 0, alive = 0; for (const c of G.citizens || []) { if (!c.stopped) alive++; if (!c.awake || c.state === 'inside' || c.state === 'rundown') continue; const d = Math.hypot(c.pos.x - E.x, c.pos.z - E.z), w = (c.body?.anim?.overlay?.name === 'talk' || c.state === 'social' ? 1.6 : 0.35) / (1 + (d / 6) ** 2); crowd += w; px += c.pos.x * w; pz += c.pos.z * w; }
    const m = crowd > 0.05 ? this.place(px / crowd, pz / crowd) : { pan: 0 }, hush = st.vigil || st.winding ? 0.35 : 1; alive /= G.citizens?.length || 1;
    this.bed('murmur', 'murmur', Math.min(0.2, crowd * 0.035) * hush * out * (st.chat ? 0.5 : 1), { pan: m.pan * 0.5, lp: 900 + 260 * Math.min(6, crowd), tc: 0.7 });
    // the tavern, through its door
    const T = this.tav ||= G.world?.buildings?.find((b) => b.type === 'tavern'), h = st.hour, busy = (h >= 17.3 || h < 0.5 ? smooth(17.3, 19, h < 1 ? 24 : h) : h > 11.5 && h < 14 ? 0.4 : 0.06) * (0.25 + 0.75 * alive) * (st.vigil ? 0 : 1);
    if (T) { const p = this.place(T.pos.x, T.pos.z, 4.5), open = T.door?.open || 0; this.bed('tavern', 'tavern', room === 'tavern' ? Math.max(0.12, 0.42 * busy) : room ? 0 : 0.62 * busy * p.g * (0.55 + 0.6 * open) * out, { pan: room ? 0 : p.pan, lp: room === 'tavern' ? 7000 : 420 + 3200 * open, to: room === 'tavern' ? M.near : undefined, tc: 0.25 }); }
    // the nearest lamp, once they're lit
    let L = null, ld = 5; if (night > 0.3 && !room) for (const l of G.world?.lamps || []) if (l.lit !== false && l.lit !== 0) { const d = Math.hypot(l.x - E.x, l.z - E.z); if (d < ld) { ld = d; L = l; } }
    const lp = L && this.place(L.x, L.z, 1.6); this.bed('lamp', 'lampHiss', L ? 0.16 * lp.g * out : 0, { pan: lp?.pan || 0, rate: L ? 0.92 + ((L.x * 7) % 1) * 0.1 : 1 });
    // the Watch's cart
    const K = G.action?.rescue?.cart?.group, kp = K?.visible && K.position; let roll = 0; if (kp) { if (this.cartAt) roll = Math.hypot(kp.x - this.cartAt.x, kp.z - this.cartAt.z) / Math.max(0.01, now - this.cartAt.t); this.cartAt = { x: kp.x, z: kp.z, t: now }; } else this.cartAt = null;
    this.roll = (this.roll || 0) * 0.6 + Math.min(1, roll / 1.2) * 0.4; const cp = kp && this.place(kp.x, kp.z, 5); this.bed('cart', 'cart', kp ? 0.7 * cp.g * this.roll : 0, { pan: cp?.pan || 0, lp: cp?.lp, rate: 0.75 + 0.3 * this.roll, tc: 0.15 }); this.cp = kp;
    lowBeds(this, G, out);
    // rooms
    this.bed('fire', 'fire', room === 'tavern' ? 0.3 : room === 'home' ? 0.34 : 0, { to: M.near, pan: -0.4 }); this.bed('roomTone', 'air', room ? 0.05 : 0, { to: M.near, lp: 180 });
  }

  _events(dt, G, st, now, { r, night, rain, snow, room, quiet }) {
    const S = this.S, N = this.next, E = this.ear, rnd = Math.random, day = st.hour > 5.5 && st.hour < 19, lively = 1 - 0.75 * quiet;
    // pigeons: heard when they settle, and when they don't
    const B = G.world?.birds; if (B && !room) {
      let down = null, up = 0; const n = B.mesh?.count ?? B.b.length; for (let i = 0; i < n; i++) { const b = B.b[i]; if (b.down && b.t >= 1) down = b; const was = this.fly[i]; this.fly[i] = b.t < 1; if (was === false && b.t < 1 && up < 2) { up++; this.at('wings', b.p.x, b.p.z, { gain: 0.34, ref: 3.4, rate: 0.94 + rnd() * 0.14, t: now + rnd() * 0.08 }); } }
      if (day && rain < 0.2 && (N.coo -= dt) < 0) { N.coo = (5 + rnd() * 13) / Math.max(0.3, lively); const b = down || B.b[(rnd() * n) | 0]; if (b) this.at('coo', b.p.x, b.p.z, { gain: 0.16, ref: 6, rate: 0.94 + rnd() * 0.12 }); }
    }
    if ((N.awning -= dt * (0.3 + 1.6 * this.gust)) < 0 && !room) { N.awning = 3 + rnd() * 7; const s = STALLS[(rnd() * 4) | 0]; this.at('awning', s.x, s.z, { gain: 0.22 + 0.24 * this.gust, ref: 5, rate: 0.85 + rnd() * 0.3 }); }
    // water still falling from the gutters after the rain has stopped
    const wet = Math.max(G.weather?.wet || 0, (G.weather?.puddles || 0) * 0.7); if (!room && wet > 0.15 && (N.drip -= dt * wet) < 0) { N.drip = 0.25 + rnd() * 1.4; const a = rnd() * Math.PI * 2, R = r > 19 ? 0 : 17.6, x = R ? Math.cos(a) * R : E.x + rnd() * 6 - 3, z = R ? Math.sin(a) * R : E.z + rnd() * 6 - 3; this.at('drip', x, z, { gain: 0.24, ref: 5, rate: 0.8 + rnd() * 0.5 }); }
    if (this.cp && this.roll > 0.25 && (N.squeak -= dt * this.roll) < 0) { N.squeak = 0.72; this.at('squeak', this.cp.x, this.cp.z, { gain: 0.13, ref: 5, rate: 0.96 + rnd() * 0.06 }); }
    lowEvents(this, dt, G, now);
    // doors
    for (const d of G.world?.doors || []) { const was = this.doors.get(d) ?? 0; if (d.open === was) continue; this.doors.set(d, d.open); const x = d.outside.x, z = d.outside.z; if (was === 0) { this.at('latch', x, z, { gain: 0.4, ref: 3 }); this.at('creak', x, z, { gain: 0.2, ref: 3, t: now + 0.1, rate: 0.9 + rnd() * 0.25 }); } else if (d.open === 0) this.at('doorShut', x, z, { gain: 0.5, ref: 3.5 }); }
    // hammers in the yard by day; mugs and mending indoors
    if ((N.mend -= dt) < 0) { N.mend = 1.6 + rnd() * 5; if (room === 'mender') { const k = 1 + ((rnd() * 4) | 0); for (let i = 0; i < k; i++) S.fx('mend', { gain: 0.09, t: now + i * 0.34, pan: 0.5, rate: 0.95 + rnd() * 0.1 }); } else if (!room) { const c = (G.citizens || []).find((q) => q.awake && ['work', 'repair'].includes(q.body?.anim?.base?.name)); if (c) this.at('mend', c.pos.x, c.pos.z, { gain: 0.2, ref: 3.2, rate: 0.9 + rnd() * 0.2 }); } }
    if (room && (N.clock = (N.clock ?? 0) - dt) < 0) { N.clock = 1; S.fx((this._c = !this._c) ? 'heartTick' : 'heartTock', { gain: room === 'mender' ? 0.05 : 0.035, rate: 1.7, pan: 0.6, lp: 5000 }); if (room === 'mender') S.fx('heartTick', { gain: 0.03, rate: 2.1, pan: -0.7, t: now + 0.31 }); }
    if (room === 'tavern' && (N.mug -= dt) < 0) { N.mug = 2 + rnd() * 6; S.fx('mug', { gain: 0.12, pan: rnd() * 1.6 - 0.8, lp: 6000 }); }
    // the tower strikes the hours, unless they're flying by; late in the season it isn't always sure
    const hr = Math.floor(st.hour); if (this._hr !== undefined && hr !== this._hr && st.fast < 2 && Math.abs(st.hour - this._h) < 0.3 && ![6, 12, 18].includes(hr) && !(G.still?.taken('regulator') && G.campaign?.S.tower !== 'struck')) { // (a stopped clock doesn't)
      let n = hr % 12 || 12; if (st.R < 0.35 && rnd() < 0.3) n = Math.max(1, n + (rnd() < 0.6 ? -1 : 1)); const gap = 1.7 + quiet * 1.1; if (S.bank.has('bell')) for (let i = 0; i < n; i++) { const p = this.place(TOWER.x, TOWER.z); S.strike(50, { t: now + 1 + i * gap, gain: 0.085 * (room ? 0.6 : 1), pan: p.pan * 0.8, lp: 1100, to: S.mix.out, dur: 5 }); } }
    this._hr = hr; this._h = st.hour;
  }
}
