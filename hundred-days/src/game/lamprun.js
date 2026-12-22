/**
 * Night lamp runs.
 *
 * From day 5, a few lamps gutter every evening. Between seven and half past eight the courier can
 * take a flame from the night watch (or straight from a lit lamp by the Heartwell) and carry it round.
 * The flame burns down in real time; every rekindled lamp feeds it a little. The order is the
 * courier's choice: the marker only suggests one. Rain eats the flame faster.
 *
 *   Early   the lamps are only guttering, and a rekindled one burns steady for the night.
 *   Late    the route goes to lamps that are really dead. Rekindled, they burn until morning; after a
 *           full round the watch tops up three of them, which then last KEEP more of the reserve
 *           (four days; a flask of lamp oil lasts ten).
 *
 * The world lights a lamp while the reserve is above `l.death`. For the night this module overrides
 * that number and parks the real one in `l.hold`; projects.js saves `hold` when it is set, so a save
 * made at any point holds only what was truly earned.
 */
import * as THREE from 'three';
import { makeRng } from '../core/rng.js';
import { CLIPS } from '../animation/clips.js';
import { LANTERN_DAY } from './weather.js';

const FIRST_DAY = 5, DUSK = 18.9, OPEN = 19, CLOSE = 20.5, LATEST = 23.7;
const GAIN = 0.45;       // share of a full flame that each lamp gives back
const RAIN = 1.25;       // the flame burns this much faster in the rain
const MAX_BURN = 78;     // seconds of flame in a whole run, so it always ends before midnight
const KEEP = 0.04, KEPT = 3;
const REACH = 2.1;
const BELT_AT = 3;       // full rounds before the watch gives the courier her own lantern

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const first = (c) => c.name.split(' ')[0];
const WORD = ['None', 'One', 'Two', 'Three', 'Four', 'Five'];
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function placeOf(l) {
  if (l.fed) return 'by the Heartwell';
  if (Math.hypot(l.x, l.z) > 20) return `on the ${Math.abs(l.x) > Math.abs(l.z) ? (l.x > 0 ? 'east' : 'west') : l.z > 0 ? 'south' : 'north'} street`;
  return `at the ${l.z > 0 ? 'south' : 'north'}-${l.x > 0 ? 'east' : 'west'} shopfronts`;
}

function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const drop = (g, x, y, r, tall) => { g.beginPath(); g.moveTo(x, y - tall); g.bezierCurveTo(x + r * 0.5, y - tall * 0.55, x + r, y - r * 0.6, x + r, y); g.arc(x, y, r, 0, Math.PI); g.bezierCurveTo(x - r, y - r * 0.6, x - r * 0.35, y - tall * 0.5, x, y - tall); g.closePath(); };

export class LampRun {
  constructor(game) {
    this.game = game;
    this.stats = { nights: 0, full: 0, lamps: 0, kept: 0, best: 0 };
    this.tonight = null; // { day, route: [lamp index], lit: [lamp index], done: null | 'full' | 'part' | 'out', thanked }
    this.run = null;     // { flame, cap, gain, t, n, legs, next }
    this.fx = [];
    this.group = new THREE.Group(); game.scene.add(this.group);
    this.tex = {
      flame: tex(64, 96, (g) => { g.shadowColor = '#ff8a20'; g.shadowBlur = 14; g.fillStyle = '#ffb040'; drop(g, 32, 66, 17, 50); g.fill(); g.shadowBlur = 0; g.fillStyle = '#fff0b8'; drop(g, 32, 69, 9, 27); g.fill(); }),
      glow: tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(0.25, 'rgba(255,170,80,.5)'); r.addColorStop(1, 'rgba(255,130,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }),
      marker: tex(64, 64, (g) => { g.shadowColor = '#000a'; g.shadowBlur = 6; g.fillStyle = '#3a2110'; g.strokeStyle = '#ffcf6a'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 24, 0, 7); g.fill(); g.stroke(); g.shadowBlur = 0; g.fillStyle = '#ffb648'; drop(g, 32, 39, 10, 27); g.fill(); }),
    };
    this.markers = new Map();
    this.halos = new Map();
    this.pool = this._pool(); this.pool.visible = false; this.group.add(this.pool);
  }

  /* ---------------- small builders ---------------- */

  _sprite(map, { add = false, over = false } = {}) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: !over, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
    if (over) s.renderOrder = 11;
    return s;
  }
  _pool() {
    const m = new THREE.Mesh(this._disc ||= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.tex.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.y = 0.025; m.renderOrder = 1; return m;
  }
  /** A watchman's lantern, hanging from its ring at the origin. */
  _lantern() {
    const g = new THREE.Group(), iron = new THREE.MeshStandardMaterial({ color: '#4a3a26', metalness: 0.7, roughness: 0.45 });
    const add = (geo, y, x = 0, z = 0) => { const m = new THREE.Mesh(geo, iron); m.position.set(x, y, z); g.add(m); return m; };
    add(new THREE.TorusGeometry(0.035, 0.006, 6, 14), -0.035);
    add(new THREE.ConeGeometry(0.075, 0.05, 6), -0.095);
    add(new THREE.CylinderGeometry(0.06, 0.068, 0.025, 6), -0.265);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; add(new THREE.BoxGeometry(0.006, 0.14, 0.006), -0.185, Math.cos(a) * 0.055, Math.sin(a) * 0.055); }
    const flame = this._sprite(this.tex.flame), glow = this._sprite(this.tex.glow, { add: true });
    flame.position.y = glow.position.y = -0.19; g.add(flame, glow);
    g.userData = { flame, glow };
    return g;
  }
  /** Hang a lantern from one of the courier's bones, upright whatever the bone does. */
  _hang(key, boneName, offset, size) {
    const bone = this.game.player.body.char.bone(boneName);
    let L = this[key];
    if (!L) { L = this[key] = this._lantern(); L.scale.setScalar(size); }
    if (L.parent !== bone) bone.add(L);
    L.position.copy(offset);
    L.quaternion.copy(bone.getWorldQuaternion(new THREE.Quaternion()).invert());
    L.visible = true;
    return L;
  }

  /* ---------------- tonight's lamps ---------------- */

  get lamps() { return this.game.world.lamps; }
  /** Lamp `i` is dead for good, whatever this module is showing tonight. */
  _dead(i) { const l = this.lamps[i]; return (l.hold ?? l.death) > this.game.reserveNow(); }
  /** Where a courier stands to reach a lamp: on its open side. */
  _stand(l) {
    const r = Math.hypot(l.x, l.z), v = new THREE.Vector3(l.x, 0, l.z);
    if (r > 20) { if (Math.abs(l.x) > Math.abs(l.z)) v.z -= Math.sign(l.z) * 0.65; else v.x -= Math.sign(l.x) * 0.65; return v; }
    return v.multiplyScalar((r - 0.65) / r);
  }
  _walk(a, b) { let d = 0, p = a; for (const q of this.game.world.path(a, b)) { d += flat(p, q); p = q; } return d; }

  /** The shortest order through every lamp in `ids`. from: id -> distance from the start; between(a, b). */
  _tour(ids, from, between) {
    let best = Infinity, order = null;
    const go = (left, at, len, seq) => {
      if (len >= best) return;
      if (!left.length) { best = len; order = seq; return; }
      for (const i of left) go(left.filter((k) => k !== i), i, len + (at === null ? from(i) : between(at, i)), [...seq, i]);
    };
    go(ids, null, 0, []);
    return { len: best, order };
  }

  /** Choose the lamps: dead ones first, spread so that the shortest round is about the wanted length. */
  _pick(day) {
    const rng = makeRng(day * 6151 + 29), n = day < 20 ? 3 : day < 45 ? 4 : 5;
    const want = { 3: 60, 4: 85, 5: 104 }[n];
    const all = this.lamps.map((_, i) => i).filter((i) => !this.lamps[i].fed || this._dead(i));
    const from = this._watchPost(), lp = this.lamps;
    let best = null, bs = Infinity;
    for (let k = 0; k < 60; k++) {
      const bag = [...all], ids = [];
      while (ids.length < n && bag.length) ids.push(bag.splice(Math.floor(rng.next() * bag.length), 1)[0]);
      const t = this._tour(ids, (i) => flat(from, lp[i]) * 1.08, (a, b) => flat(lp[a], lp[b]) * 1.08);
      const s = Math.max(t.len - want, (want - t.len) * 0.7) + Math.max(0, t.len - want - 12) * 3 - 9 * ids.filter((i) => this._dead(i)).length;
      if (s < bs) { bs = s; best = ids; }
    }
    return best;
  }
  _watchPost() { return this.game.world.stations.find((s) => s.group === 'post').pos; }

  /** A place to take a flame without the watchman: a lit lamp by the Heartwell, or the core itself. */
  _source() {
    const post = this._watchPost();
    const l = this.lamps.filter((q, i) => q.fed && !this._dead(i)).sort((a, b) => flat(a, post) - flat(b, post))[0];
    return l ? { at: new THREE.Vector3(l.x, 0, l.z), y: 2.15, label: 'Take a flame from the lamp' } : { at: new THREE.Vector3(0, 0, 3.6), y: 2.2, label: 'Take a flame from the Heartwell' };
  }

  get offering() {
    const G = this.game, T = this.tonight;
    return !!T && !this.run && !T.done && T.day === G.day && G.hour >= OPEN && G.hour < CLOSE && !G.fadeTo && !G.ended;
  }

  /** Override lamps for the night: guttering until rekindled, steady after. */
  _shine(ctx) {
    const T = this.tonight; if (!T || (T.day === ctx.day && ctx.hour < DUSK)) return;
    for (const i of T.route) {
      const l = this.lamps[i], lit = T.lit.includes(i) && !this.fx.some((f) => f.i === i);
      if (!lit && this._dead(i)) continue;
      l.hold ??= l.death;
      l.death = lit ? Math.min(l.hold, ctx.reserve - 0.03) : Math.max(l.hold, ctx.reserve - 0.006); // inside the world's own stutter margin
    }
  }
  _unshine() { for (const l of this.lamps) if (l.hold !== undefined) { l.death = l.hold; delete l.hold; } }

  /* ---------------- the run ---------------- */

  /** Metres a second at a run, on this evening's legs. */
  _speed() { const a = this.game.player.body.anim; return (a.strideLength('run') / a.clipDur(CLIPS.run)) * 0.96; }

  /**
   * Size the flame from the real street distances: the smallest one that gets a slightly clumsy runner
   * round the best order with a fifth to spare, round nearest-first at all, and round the best order in rain.
   */
  _budget(start) {
    const ids = this.tonight.route, at = new Map(ids.map((i) => [i, this._stand(this.lamps[i])]));
    const legs = new Map(), key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
    for (const a of ids) for (const b of ids) if (a < b) legs.set(key(a, b), this._walk(at.get(a), at.get(b)));
    const between = (a, b) => legs.get(key(a, b)), from = new Map(ids.map((i) => [i, this._walk(start, at.get(i))]));
    const best = this._tour(ids, (i) => from.get(i), between);
    const near = []; { let left = [...ids], cur = null; while (left.length) { left.sort((a, b) => (cur === null ? from.get(a) - from.get(b) : between(cur, a) - between(cur, b))); cur = left.shift(); near.push(cur); } }
    const v = this._speed(), secs = (o) => o.map((i, k) => ((k ? between(o[k - 1], i) : from.get(i)) / v) * 1.18 + 0.7);
    const low = (ts, cap, drain) => { let f = cap, m = 1; for (const t of ts) { f -= t * drain; m = Math.min(m, f / cap); f = Math.min(cap, f + cap * GAIN); } return m; };
    const A = secs(best.order), B = secs(near);
    let cap = 11;
    while (cap < 60 && (low(A, cap, 1) < 0.2 || low(B, cap, 1) < 0.03 || low(A, cap, RAIN) < 0.03)) cap += 0.5;
    cap = Math.min(cap, MAX_BURN / (1 + GAIN * (ids.length - 1)));
    return { cap, between, at, plan: { metres: best.len, seconds: best.len / v, nearest: B.reduce((a, b) => a + b, 0), low: low(A, cap, 1), lowNear: low(B, cap, 1), lowRain: low(A, cap, RAIN) } };
  }

  start(who) {
    const G = this.game, P = G.player, A = G.action;
    if (!this.offering || this.run) return false;
    if (A.busy || (A.owner && A.owner !== 'lamprun') || G.errands.race) { G.toast('One thing at a time. The lamps will wait a little.'); return false; }
    // a run costs about a third of a winding: whoever lights the flame makes sure she has it
    const need = Math.min(P.cap(G.reserveNow()), 0.45), wound = P.energy < need;
    if (wound) { P.energy = need; P.dna.condition.energy = need; P.body.anim.updateGait(); }
    const b = this._budget(P.pos.clone());
    this.run = { ...b, flame: b.cap, t: 0, hold: 1.5, next: null, navT: 0, said: {} };
    this._speed0 = G.speed; if (G.speed !== 1) this._setSpeed(1);
    G.sound.click(); G.rumble(0.2, 0.4, 250);
    G.toast(`${wound ? (who ? `${first(who)} gives your key a few turns first. ` : 'Its warmth goes into your spring. ') : ''}The flame is lit. Run it to ${plural(this.tonight.route.length, 'lamp')}, in any order.`);
    return true;
  }
  _setSpeed(n) { this.game.speed = n; document.querySelectorAll('[data-speed]').forEach((b) => b.classList.toggle('on', +b.dataset.speed === n)); }

  _kindle(i) {
    const G = this.game, P = G.player, R = this.run, T = this.tonight, l = this.lamps[i];
    if (!R || T.lit.includes(i)) return;
    T.lit.push(i);
    if (T.lit.length < T.route.length) R.flame = Math.min(R.cap, R.flame + R.cap * GAIN); R.next = null; R.navT = 0;
    P.energy = Math.max(P.energy, Math.min(P.cap(G.reserveNow()), P.energy + 0.04)); // the warmth goes into her spring
    // a spark crosses from the lantern to the wick
    const s = this._sprite(this.tex.flame), a = this.hand ? this.hand.getWorldPosition(new THREE.Vector3()) : P.pos.clone().setY(1);
    this.group.add(s); this.fx.push({ i, s, a, b: new THREE.Vector3(l.x, l.h + 0.3, l.z), t: 0 });
    P.body.overlay('point', 0.12); clearTimeout(this._armT); this._armT = setTimeout(() => { if (P.body.anim.overlay?.name === 'point') P.body.overlay(null, 0.3); }, 650);
    G.rumble(0.15, 0.45, 160);
    const n = T.lit.length, N = T.route.length, S = G.sound;
    if (S.ctx && !S.muted) for (const [k, st] of [[1, 0], [2.76, 0.02]]) S._tone(S.ctx.currentTime + st, { freq: 392 * k * Math.pow(2, [0, 2, 4, 7, 9, 12][Math.min(5, n - 1)] / 12), dur: 0.9 / k, gain: 0.08 / k });
    if (n === N) this._finish('full');
    else G.toast(['The wick catches.', 'It takes. The street comes back.', 'Another one. Keep going.', 'Someone at a window looks up.', 'Nearly round.'][Math.min(4, n === N - 1 ? 4 : n - 1)]);
  }

  /** why: 'full', or how it ended early ('out', 'fall', 'sleep', 'late'). */
  _finish(why) {
    const G = this.game, T = this.tonight, R = this.run, S = this.stats, w = G.projects.watchC, n = T.lit.length, N = T.route.length;
    if (!R) return;
    T.done = why === 'full' ? 'full' : n ? 'part' : 'out';
    S.nights++; S.lamps += n;
    let kept = 0;
    if (T.done === 'full') {
      S.full++; S.best = Math.max(S.best, Math.round((R.flame / R.cap) * 100));
      const now = G.reserveNow();
      for (const i of T.lit) if (kept < KEPT && this._dead(i)) { const l = this.lamps[i]; l.hold = Math.max(0, now - KEEP); if (l.death > l.hold) l.death = l.hold; kept++; }
      S.kept += kept;
    }
    if (w && !w.stopped && n) w.trust = Math.max(w.trust, 1) + (T.done === 'full' ? 2 : 1);
    this._stop();
    const rest = `${N - n} of the ${N} still gutter${N - n === 1 ? 's' : ''}`;
    if (T.done === 'full') {
      G.sound.bell(1); G.rumble(0.4, 0.6, 500);
      G.toast(kept ? `Every lamp on the round is burning. The watch will keep ${kept === 1 ? 'one of the dead ones' : `${WORD[kept].toLowerCase()} of the dead ones`} lit for days.` : 'Every lamp on the round is burning. The street looks the way it used to.');
      for (const c of G.citizens) if (c.awake && !c.chatWith && !c.busy && ['walk', 'idle', 'station'].includes(c.state) && flat(c.pos, G.player.pos) < 14) { c.body.overlay('wave', 0.4); setTimeout(() => c.body.anim.overlay?.name === 'wave' && c.body.overlay(null, 0.6), 2400); }
      if (S.full === BELT_AT) setTimeout(() => G.toast('The night watch has left you a small lantern for your belt. “So we can see you coming.”'), 4800);
    } else if (why === 'fall') { if (n) G.toast(`The flame goes out as you fall. ${plural(n, 'lamp')} burn${n === 1 ? 's' : ''} because of you.`); }
    else if (why !== 'sleep') G.toast(n ? `The flame burns out. ${plural(n, 'lamp')} burn${n === 1 ? 's' : ''} because of you; ${rest}.` : 'The flame burns out in its glass. The lamps will gutter tonight. Tomorrow, perhaps.');
  }

  /** Put the run's props, bar and clock back. */
  _stop() {
    if (!this.run) return;
    this.run = null;
    if (this._speed0 > 1) this._setSpeed(this._speed0);
    this._speed0 = 0;
    this.game.action?.hud('lamprun', null);
    this._arrows([]);
  }
  /** Aborted from outside (switched off, new game, a new day): nothing half-earned stays behind. */
  cancel() {
    if (this.run) { this._stop(); if (this.tonight) this.tonight.lit = []; }
    this._clearFx(); this._unshine(); this._show(null);
  }
  _clearFx() { for (const f of this.fx) { this.group.remove(f.s); f.s.material.dispose(); } this.fx = []; }

  /** The night runs on past midnight: rekindled lamps burn until six. */
  _over(ctx) { const T = this.tonight; return !!T && T.day !== ctx.day && !(T.done && T.day === ctx.day - 1 && ctx.hour < 6); }

  /* ---------------- per frame ---------------- */

  update(dt, ctx, camera) {
    const G = this.game, P = G.player;
    if (this._over(ctx)) { this._unshine(); this.tonight = null; }
    if (!this.tonight && ctx.day >= FIRST_DAY && ctx.day < 100 && ctx.day !== LANTERN_DAY && ctx.hour >= DUSK && ctx.hour < CLOSE) this.tonight = { day: ctx.day, route: this._pick(ctx.day), lit: [], done: null };
    const T = this.tonight;
    if (T && !T.said && this.offering && !G.dialog) {
      T.said = true;
      if (this.stats.nights < 3 || ctx.day % 5 === 0) G.toast(this.stats.nights ? 'The lamps are failing again. The night watch could use a runner.' : `${WORD[T.route.length]} lamps are ${T.route.some((i) => this._dead(i)) ? 'dark or guttering' : 'guttering'} tonight. The night watch, on the north side, is looking for a runner.`);
    }
    const R = this.run;
    if (R) {
      // the clock keeps its ordinary pace while a flame is carried, whatever is held or chosen
      const calm = Math.min(ctx.gameDt, dt / 25);
      if (ctx.gameDt > calm) { G.hour -= ctx.gameDt - calm; ctx.hour = G.hour; ctx.gameDt = calm; ctx.fast = 1; if (!R.said.fast) { R.said.fast = true; G.toast('You can’t hurry the night with a flame in your hand.'); } }
      if (G.speed !== 1) { this._speed0 = G.speed; this._setSpeed(1); }
      const secs = calm * 25; // stops in conversations and panels, like the clock
      R.t += secs;
      if (R.hold > 0) R.hold -= secs; else R.flame -= secs * (1 + (RAIN - 1) * Math.min(1, G.weather.level));
      if (P.state === 'collapsed') this._finish('fall');
      else if (G.fadeTo) this._finish('sleep');
      else if (ctx.hour >= LATEST) this._finish('late');
      else if (R.flame <= 0) { G.rumble(0.3, 0.1, 300); this._finish('out'); }
      else this._guide(dt);
    }
    this._shine(ctx);
    this._show(ctx, dt, camera);
  }

  /** Suggest the next lamp and fill the bar. */
  _guide(dt) {
    const G = this.game, R = this.run, T = this.tonight, p = G.player.pos;
    R.navT -= dt;
    if (R.navT <= 0) {
      R.navT = 0.6;
      const left = T.route.filter((i) => !T.lit.includes(i));
      R.dist = new Map(left.map((i) => [i, this._walk(p, R.at.get(i))]));
      const len = (i) => R.dist.get(i) + (left.length > 1 ? this._tour(left.filter((k) => k !== i), (k) => R.between(i, k), R.between).len : 0);
      const best = left.reduce((a, b) => (len(b) < len(a) ? b : a));
      if (R.next === null || !left.includes(R.next) || len(best) < len(R.next) - 2.5) R.next = best; // no flicking between equals
    }
    const frac = R.flame / R.cap, warn = frac < 0.28, rain = G.weather.level > 0.3;
    if (warn && !(R.beat > performance.now())) { R.beat = performance.now() + 900; G.rumble(0.12, 0.2, 90); }
    G.action.hud('lamprun', { title: `Night lamps: ${T.lit.length} of ${T.route.length}`, text: `${warn ? 'The flame is low. ' : rain ? (G.weather.snowing ? 'Snow on the glass. ' : 'Rain on the glass. ') : ''}Next: ${placeOf(this.lamps[R.next])}, ${Math.round(R.dist.get(R.next))} m`, frac, tone: warn ? 'warn' : '' });
  }

  /** Everything visible: markers, arrows, halos, the lantern. ctx null hides it all. */
  _show(ctx, dt = 0, camera = null) {
    const G = this.game, P = G.player, T = this.tonight, R = this.run, t = performance.now() / 1000, night = G.sky.night;
    // sparks in flight
    for (const f of this.fx) {
      f.t = Math.min(1, f.t + dt / 0.45);
      f.s.position.lerpVectors(f.a, f.b, f.t); f.s.position.y += Math.sin(f.t * Math.PI) * 0.5; f.s.scale.set(0.16, 0.24, 1);
      if (f.t >= 1) { this.group.remove(f.s); f.s.material.dispose(); }
    }
    this.fx = this.fx.filter((f) => f.t < 1);
    // rekindled lamps burn warmer than the rest until morning
    const lit = ctx && T ? T.lit.filter((i) => !this.fx.some((f) => f.i === i)) : [];
    for (const [i, h] of this.halos) if (!lit.includes(i)) { this.group.remove(h.s, h.p); h.s.material.dispose(); h.p.material.dispose(); this.halos.delete(i); }
    for (const i of lit) {
      let h = this.halos.get(i); const l = this.lamps[i];
      if (!h) {
        h = { s: this._sprite(this.tex.glow, { add: true }), p: this._pool(), born: t }; this.halos.set(i, h); this.group.add(h.s, h.p);
        h.s.position.set(l.x, l.h + 0.3, l.z); h.p.position.set(l.x, 0.03, l.z); h.p.scale.setScalar(8);
      }
      const pop = Math.max(0, 1 - (t - h.born) / 0.8), br = 1 + 0.06 * Math.sin(t * 2.1 + l.phase);
      h.s.scale.setScalar((1.7 + pop * 2.2) * br); h.s.material.opacity = Math.min(1, night * 1.6) * 0.8; h.p.material.opacity = Math.min(1, night * 1.6) * (0.28 + pop * 0.4);
    }
    // markers: the lamps still to do, or the place to take a flame
    const want = new Map(), left = R ? T.route.filter((i) => !T.lit.includes(i)) : [];
    for (const i of left) { const l = this.lamps[i]; want.set(i, { x: l.x, y: 2.15, z: l.z, main: i === R.next, arrow: true }); }
    if (ctx && this.offering) {
      const s = this._source(); want.set('src', { x: s.at.x, y: s.y, z: s.at.z, main: true });
      const w = G.projects.watchC; if (w?.awake && !w.busy && w.state !== 'rundown' && !G.courier.markers.has(w.dna.id)) want.set('watch', { x: w.pos.x, y: w.body.H * 1.08 + 0.62, z: w.pos.z, main: true });
    }
    for (const [k, m] of this.markers) if (!want.has(k)) { this.group.remove(m); m.material.dispose(); this.markers.delete(k); }
    const arrows = [], v = new THREE.Vector3();
    for (const [k, w] of want) {
      let m = this.markers.get(k); if (!m) { m = this._sprite(this.tex.marker, { over: true }); this.markers.set(k, m); this.group.add(m); }
      m.position.set(w.x, w.y + Math.sin(t * 2.5 + w.x) * 0.06, w.z);
      const d = camera ? camera.position.distanceTo(m.position) : 10;
      m.scale.setScalar(k === 'watch' ? 0.3 : Math.max(0.42, d * 0.038) * (w.main ? 1.25 + 0.1 * Math.sin(t * 5) : 0.85)); m.material.opacity = w.main ? 1 : 0.65;
      m.visible = !G.dialog || k !== 'watch';
      if (!w.arrow || !camera || G.dialog) continue;
      v.copy(m.position).project(camera);
      if (v.z <= 1 && Math.abs(v.x) <= 0.92 && Math.abs(v.y) <= 0.88) continue;
      const s = v.z > 1 ? -1 : 1, a = Math.atan2(v.y * s, v.x * s), e = 0.84 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
      arrows.push({ x: Math.cos(a) * e, y: Math.max(-0.7, Math.min(0.62, Math.sin(a) * e)), a, main: w.main, text: `${Math.round(flat(P.pos, w))} m` });
    }
    this._arrows(arrows);
    // the lantern in her hand, its light on the stones, and the small one earned for her belt
    const fl = R ? Math.max(0, R.flame / R.cap) : 0, flick = 1 + 0.07 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29) - (fl < 0.28 ? 0.25 * Math.random() : 0);
    if (R) { const L = this._hang('hand', 'hand_R', new THREE.Vector3(0, -0.075, 0.01), 1.15); this._burn(L, 0.35 + 0.65 * fl, flick); } else if (this.hand) this.hand.visible = false;
    this.pool.visible = !!R;
    if (R) { this.pool.position.set(P.pos.x, 0.035, P.pos.z); this.pool.scale.setScalar((2.6 + 4 * fl) * (0.97 + 0.03 * flick)); this.pool.material.opacity = (0.3 + 0.45 * fl) * flick * (0.45 + 0.55 * night); }
    const belt = !!ctx && this.stats.full >= BELT_AT && !R && (ctx.hour >= 18.5 || ctx.hour < 6);
    if (belt) this._burn(this._hang('belt', 'hips', this._beltAt ||= new THREE.Vector3(-0.215, 0.03, -0.05), 0.8), 0.5, 1 + 0.05 * Math.sin(t * 9)); else if (this.belt) this.belt.visible = false;
  }
  _burn(L, k, flick) {
    const { flame, glow } = L.userData;
    flame.scale.set(0.075 * (0.6 + 0.4 * k), 0.125 * k * flick, 1); glow.scale.setScalar(0.9 * k * flick); glow.material.opacity = 0.75;
  }

  /** Edge arrows, like the courier's: brass for the suggested lamp, fainter for the others. */
  _arrows(list) {
    if (!this.el) {
      if (!list.length) return;
      this.el = document.createElement('div'); this.el.className = 'hud'; this.el.style.cssText = 'position:fixed;inset:0;pointer-events:none'; document.querySelector('#arrows').after(this.el);
    }
    while (this.el.children.length < list.length) {
      const d = document.createElement('div'); d.style.cssText = 'position:fixed;width:0;height:0;text-shadow:0 1px 3px #000c';
      d.innerHTML = '<i style="position:absolute;left:-13px;top:-13px;width:26px;height:26px;background:#ff9d3c;clip-path:polygon(100% 50%,0 0,25% 50%,0 100%)"></i><span style="position:absolute;left:-40px;width:80px;top:14px;text-align:center;font:600 12px var(--sans);color:#ffe3a8"></span>';
      this.el.append(d);
    }
    [...this.el.children].forEach((d, k) => {
      const a = list[k]; d.hidden = !a; if (!a) return;
      d.style.left = `${(a.x * 0.5 + 0.5) * 100}%`; d.style.top = `${(-a.y * 0.5 + 0.5) * 100}%`; d.style.opacity = a.main ? 1 : 0.45;
      d.firstChild.style.transform = `rotate(${-a.a}rad) scale(${a.main ? 1.15 : 0.7})`; d.lastChild.textContent = a.main ? a.text : '';
    });
  }

  /* ---------------- hooks ---------------- */

  interactables(offer, score) {
    const T = this.tonight;
    if (this.run) {
      for (const i of T.route) {
        if (T.lit.includes(i)) continue;
        const s = score(this.lamps[i], REACH); if (s > -0.5) offer(s + 2, { label: 'Rekindle the lamp', act: () => this._kindle(i) });
      }
    } else if (this.offering) {
      const src = this._source(), s = score(src.at, 1.7); if (s > 0) offer(s + 0.3, { label: src.label, act: () => this.start(null) });
    }
  }

  /** The night watch's side of it, in conversation. */
  options(c, ui) {
    const G = this.game, T = this.tonight, out = [];
    if (!G.action.enabled || c !== G.projects.watchC || !T) return out;
    if (this.offering) out.push(['Do you need a runner tonight?', () => {
      const dead = T.route.filter((i) => this._dead(i)).length, n = T.route.length, wet = G.weather.level > 0.3 ? ` And mind the ${G.weather.snowing ? 'snow' : 'rain'}. It gets in at the glass.` : '';
      ui.say(c, (dead ? `I do. ${dead === n ? 'All dark, the lamps on this round' : `${WORD[dead]} dark and the rest failing`}. A carried flame will wake them. Bring every one back and I can keep a few burning after tonight.` : `${WORD[n]} of them guttering, and I’ve only the one pair of legs. Carry a flame round for me? It burns down as you go, but every wick you catch gives a little back.`) + wet);
      G.dialogChoice([
        ['Give me the flame', () => { ui.close(); this.start(c); }],
        ['Not tonight', () => { ui.say(c, 'No matter. They’ll last till morning, most of them. I’m here until half past eight.'); ui.refresh(); }],
      ]);
    }]);
    if (T.done && !T.thanked) out.push(['About the lamps', () => {
      T.thanked = true;
      ui.say(c, T.done === 'full' ? ['Every one. I stood here and watched them come up, one after the other, like someone walking home.', 'I heard shutters opening. People like to look at a lit street before they sleep.', 'All of them. You know, when I started, there was a crew of six for that round.'][this.stats.full % 3]
        : T.done === 'part' ? `${T.lit.length} that would have been dark. That’s somebody’s doorstep, each one. Rest your legs.` : 'It went out? It happens. I’ve sworn at that lantern myself. There’s tomorrow.');
      ui.refresh();
    }]);
    return out;
  }

  carried() { const T = this.tonight; return this.run ? `<li><b>a carried flame</b><small>${T.lit.length} of ${T.route.length} lamps rekindled</small></li>` : ''; }
  journal() {
    const out = [], S = this.stats, T = this.tonight;
    if (this.offering) out.push(`Lamps are guttering tonight. Take a flame from the night watch, or from the marked lamp by the Heartwell, before 20:30.`);
    if (this.run) out.push(`Rekindle the lamps before the flame burns out: ${T.lit.length} of ${T.route.length}.`);
    if (S.nights) out.push(`Lamp runs: ${plural(S.nights, 'night')}, ${plural(S.lamps, 'lamp')} rekindled${S.full ? `, ${plural(S.full, 'full round')} (best: ${S.best}% of the flame left)` : ''}${S.kept ? `, ${S.kept} dead lamp${S.kept === 1 ? '' : 's'} kept burning for days` : ''}.`);
    return out;
  }

  /** A run in progress isn't saved: after a reload it can be started again the same evening. */
  save() { const T = this.tonight; return { stats: this.stats, tonight: T?.done ? T : null }; }
  load(s) {
    this._stop(); this._clearFx();
    this.stats = { nights: 0, full: 0, lamps: 0, kept: 0, best: 0, ...(s?.stats || {}) };
    this.tonight = s?.tonight ? { ...s.tonight } : null;
  }
  reset() { this.cancel(); this.stats = { nights: 0, full: 0, lamps: 0, kept: 0, best: 0 }; this.tonight = null; }
}
