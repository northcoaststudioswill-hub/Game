/**
 * Winding rhythm: turn a mechanism by pressing interact on the beat.
 *
 * play({ title, bpm, beats, falter, doubles, pose }, onDone) is the reusable core. Rings close in on a
 * brass ring, one per beat; press when they meet. onDone(score, { perfect, good, miss, stray, left })
 * is called once, at the end or when the player leaves with cancel (left: true). score is 0..1 over
 * every beat, including the unplayed ones. A system cancel (day change, new game, menu switch) calls
 * nothing. The district clock stands still while a mechanism is being turned, as it does in dialogue.
 *
 * It is used by the hand-winder (turnWinder in game.js) and by the daily winding shift here: the
 * public crank on the east side of the Heartwell, and the Mender's door once the Mender is open.
 * The tempo and pattern grow with the days; the beats come late as the reserve falls.
 */
import * as THREE from 'three';
import { makeRng } from '../core/rng.js';

const PERFECT = 0.09, GOOD = 0.19;   // seconds either side of the beat
const APPROACH = 1.25;               // seconds a ring is visible before its beat
const MIN_GAP = 0.42;
const FREE_STRAYS = 2;               // presses on nothing that cost nothing
const HIT_R = 62, FAR_R = 120, SIZE = 280;
const PTS = { perfect: 1, good: 0.6, miss: 0 };
const CRANK = { pos: new THREE.Vector3(3.78, 0, 0), stand: new THREE.Vector3(4.05, 0, 0.75), yaw: Math.PI };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const CSS = `
#rhythm{position:fixed;inset:0;pointer-events:none;color:#f6ead2;text-align:center;font-family:var(--sans)}
#rhythm .rw{position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(440px,94vw);pointer-events:auto;cursor:pointer;touch-action:none}
#rhythm.tap{pointer-events:auto;touch-action:none}
#rhythm .rt{display:inline-block;border:1px solid transparent;border-image:var(--inkF) 22 fill/1rem/0 stretch;padding:.5rem 1.5rem .6rem;margin-bottom:8px}
#rhythm .rt b{display:block;font:600 1.3rem/1.2 var(--serif)}
#rhythm .rt span{display:block;font:500 .96rem/1.35 var(--sans);color:#ead9b8}
#rhythm .rd{position:relative;width:${SIZE}px;height:${SIZE}px;margin:0 auto}
#rhythm canvas{width:100%;height:100%;display:block}
#rhythm .rk{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center;width:44px;height:44px;border-radius:9px;background:var(--parch);color:var(--ink);font:800 20px var(--sans)}
#rhythm .rk.hit{transform:translate(-50%,-50%) scale(1.18)}
body.pad #rhythm .rk{border-radius:50%;background:#2c7a2a;color:#fff;box-shadow:inset 0 0 0 2px #ffffff30,0 0 0 1px #0008}
#rhythm.tap .rk{font-size:14px;border-radius:50%}
#rhythm .rf{position:absolute;left:0;right:0;top:58px;font:700 17px/1.4 var(--sans)}
#rhythm .rf span{background:#17110de6;border-radius:8px;padding:2px 9px}
#rhythm .rf span:empty{display:none}
#rhythm .rl{display:inline-flex;gap:7px;align-items:center;margin-top:6px;padding:3px 12px;border-radius:999px;background:#1a120dee;border:1px solid var(--brass2);color:#ead9b8;font:500 .88rem var(--sans);cursor:pointer;pointer-events:auto}
#rhythm .rl .gp,body.pad #rhythm .rl .kb{display:none} body.pad #rhythm .rl .gp{display:inline-grid}
@media (min-width:1000px){#rhythm .rw{left:calc(50% + 270px);bottom:7vh}} /* beside the courier, so the crank stays in view */
@media (max-height:560px){#rhythm .rt{position:absolute;right:calc(50% + ${SIZE / 2 - 8}px);bottom:80px;width:230px}#rhythm .rl{position:absolute;right:calc(50% + ${SIZE / 2 - 8}px);bottom:36px;white-space:nowrap}}
`;

export class Rhythm {
  constructor(game) {
    this.game = game;
    this.run = null;
    this.crank = null;
    this.reset();
    this._build();
  }
  get busy() { return !!this.run; }

  /* ------------------------------------------------------------ the core */

  /**
   * title, hint   text above the dial
   * bpm, beats    base tempo and number of beats
   * falter        0..1 chance that a beat arrives late (drawn in rust, with a gap you can see)
   * doubles       0..1 chance of a quick pair
   * seed          same seed, same pattern
   * pose          { pos, yaw } where the courier stands while turning
   * onHit(kind)   optional, for the mechanism in the world
   */
  play(o, onDone) {
    const G = this.game, P = G.player;
    if (this.run || G.dialog || G.ended) return false;
    const beats = pattern(o);
    // hold the clock, and never so close to midnight that the day could turn over underneath us
    G.hour = Math.min(G.hour, 23.8);
    this.run = { o, onDone, beats, t: 0, end: beats[beats.length - 1].at + 0.5, result: null, hour: G.hour, frame: G.frame, wall: performance.now(), hold: 0, streak: 0, stray: 0, flash: 0, flashKind: 'good', turn: 0, turnTo: 0, say: '', sayT: 0, sounded: 0 };
    P.state = 'chat';
    if (o.pose) { P.body.pos.copy(o.pose.pos); P.body.yaw = o.pose.yaw; }
    P.body.play('work', { fade: 0.3 });
    this.el.hidden = false;
    this.$title.textContent = o.title || 'Winding';
    this.$sub.textContent = o.hint || 'Press when a ring meets the brass.';
    this._draw();
    return true;
  }

  /** Abort without a result: day change, new game, load, menu switch. */
  cancel() { if (this.run) this._close(); if (this.crank) this.crank.glint.visible = false; }

  _close() {
    const P = this.game.player;
    this.run = null; this.el.hidden = true;
    if (P.state === 'chat' && !this.game.dialog) { P.state = 'free'; P.body.play('idle', { fade: 0.4 }); }
  }

  _tally() {
    const r = this.run, n = { perfect: 0, good: 0, miss: 0 };
    for (const b of r.beats) n[b.res || 'miss']++;
    const pts = n.perfect * PTS.perfect + n.good * PTS.good - Math.max(0, r.stray - FREE_STRAYS) * 0.2;
    return { score: clamp(pts / r.beats.length, 0, 1), ...n, stray: r.stray };
  }
  _finish(left) {
    const { onDone } = this.run, { score, ...n } = this._tally();
    this._close();
    onDone?.(score, { ...n, left });
  }

  _step(dt, ctx) {
    const G = this.game, r = this.run, I = G.input, S = G.sound;
    // someone else moved the courier on (jump to a day, a collapse): let go of the controls
    if (G.player.state !== 'chat' || G.ended) { this.cancel(); return; }
    G.hour = r.hour; ctx.hour = r.hour; ctx.gameDt = 0;
    // back from the menu or another tab: the presses that closed it aren't ours, and give a moment to look
    const now = performance.now();
    const resumed = G.frame - r.frame > 1 || now - r.wall > 1500;
    r.frame = G.frame; r.wall = now;
    const press = I.pressed.has('interact') && !resumed, leave = I.pressed.has('cancel') && !resumed;
    I.pressed.delete('interact'); I.pressed.delete('cancel'); // nothing behind us may read them
    if (resumed) r.hold = 0.9;
    // the mechanism is the only beat to hear: quiet the Heartwell's own tick
    if (S.ctx) S.nextTick = Math.max(S.nextTick, S.ctx.currentTime + 0.4);
    if (leave) { this._finish(!r.result); return; }
    // ease the camera to a three-quarter view behind the courier
    if (r.t < 1) G.cam.yaw += wrap(G.player.body.yaw + Math.PI - 0.6 - G.cam.yaw) * Math.min(1, dt * 4);
    if (r.hold > 0) { r.hold -= dt; this._draw(); return; }

    const t0 = r.t; r.t += dt;
    // sound: each tick is scheduled a little ahead, so it lands on the beat at any frame rate
    while (r.sounded < r.ticks?.length && r.ticks[r.sounded].at < r.t + 0.12) { const k = r.ticks[r.sounded++]; this._tick(Math.max(0, k.at - r.t), k); }
    if (!r.result) {
      if (press) this._judge(t0, r.t);
      for (const b of r.beats) if (!b.res && r.t > b.at + b.win) {
        b.res = 'miss'; r.streak = 0; this._say('Missed', 'miss');
        if (S.ctx && !S.muted) S._burst(S.ctx.currentTime, { freq: 240, q: 1, dur: 0.12, gain: 0.16, type: 'lowpass' });
      }
      if (r.t >= r.end) this._showResult();
    } else if ((r.result.t -= dt) <= 0) { this._finish(false); return; }
    r.flash = Math.max(0, r.flash - dt * 4); r.sayT -= dt;
    r.turn += (r.turnTo - r.turn) * Math.min(1, dt * 14);
    this._draw();
  }

  /**
   * The press happened somewhere inside this frame, so it is measured from the whole frame: a beat
   * anywhere within it is dead on. That keeps the windows the same size at 30 frames a second as at 120.
   */
  _judge(from, to) {
    const r = this.run, G = this.game, S = G.sound;
    let best = null, be = 1e9;
    for (const b of r.beats) {
      if (b.res) continue;
      const e = b.at < from ? from - b.at : b.at > to ? b.at - to : 0;
      if (e < be) { be = e; best = b; }
    }
    if (!best || be > best.win) {
      if (to < r.beats[0].at - 0.6) return; // still counting in
      r.stray++; r.streak = 0; this._say(best ? 'Too soon' : '', 'miss'); return;
    }
    const kind = be <= PERFECT ? 'perfect' : 'good';
    best.res = kind; r.streak++; r.flash = 1; r.flashKind = kind;
    r.turnTo += Math.PI / 6;
    this._say(kind === 'perfect' ? 'Perfect' : 'Good', kind);
    if (S.ctx && !S.muted) {
      const t = S.ctx.currentTime, f = 523 * Math.pow(2, [0, 2, 4, 7, 9, 12][Math.min(5, r.streak >> 1)] / 12);
      S._burst(t, { freq: 1800, q: 3, dur: 0.07, gain: 0.2 });
      S._tone(t, { freq: kind === 'perfect' ? f : f / 2, dur: kind === 'perfect' ? 0.4 : 0.2, gain: 0.07, type: 'triangle' });
    }
    if (kind === 'perfect') G.rumble(0.55, 0.45, 120); else G.rumble(0.25, 0.25, 80);
    r.o.onHit?.(kind);
  }
  _say(text, kind) { const r = this.run; r.say = text; r.sayKind = kind; r.sayT = 0.55; }

  _tick(delay, k) {
    const S = this.game.sound; if (!S.ctx || S.muted) return;
    const t = S.ctx.currentTime + delay;
    S._burst(t, { freq: k.count ? 1500 : k.late ? 1900 : 2700, q: 6, dur: 0.05, gain: k.count ? 0.25 : 0.5 });
    if (!k.count) S._tone(t, { freq: k.late ? 62 : 78, dur: 0.2, gain: 0.45 });
  }

  _showResult() {
    const r = this.run, n = this._tally();
    r.result = { t: 1.7 };
    this.$title.textContent = n.score >= 0.85 ? 'It runs like new' : n.score >= 0.5 ? 'It turns' : 'It turns, grudgingly';
    this.$sub.textContent = `${n.perfect} perfect · ${n.good} good · ${n.miss} missed`;
    if (n.score >= 0.5) this.game.sound.bell(1);
  }

  /* ------------------------------------------------------------ the dial */

  _build() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const el = document.createElement('div'); el.id = 'rhythm'; el.hidden = true;
    el.innerHTML = `<div class="rw"><div class="rt" role="status"><b></b><span></span></div><div class="rd"><canvas width="${SIZE * 2}" height="${SIZE * 2}"></canvas><div class="rf"><span></span></div><div class="rk">E</div></div><button class="rl" type="button" tabindex="-1"><span class="kb">Esc or Q</span><i class="gp xb xbb">B</i> stop turning</button></div>`;
    document.querySelector('#view').after(el); // under the menu, the toasts and the corner buttons
    this.el = el; this.$title = el.querySelector('.rt b'); this.$sub = el.querySelector('.rt span');
    this.$key = el.querySelector('.rk'); this.$say = el.querySelector('.rf span'); this.g = el.querySelector('canvas').getContext('2d');
    this.$leave = el.querySelector('.rl .kb');
    el.addEventListener('pointerdown', (e) => {
      if (!this.run) return;
      e.preventDefault();
      const I = this.game.input;
      if (e.pointerType !== 'mouse') I.mode = 'touch';
      I.pressed.add(e.target.closest('.rl') ? 'cancel' : 'interact');
    });
  }

  _draw() {
    const r = this.run, g = this.g, mode = this.game.input.mode, C = SIZE / 2, TAU = Math.PI * 2;
    if (!r.ticks) r.ticks = countIn(r.beats);
    const key = mode === 'pad' ? 'A' : mode === 'touch' ? 'Tap' : 'E';
    if (this.$key.textContent !== key) { this.$key.textContent = key; this.$leave.textContent = mode === 'touch' ? '✕' : 'Esc or Q'; }
    this.el.classList.toggle('tap', mode === 'touch');
    this.$key.classList.toggle('hit', r.flash > 0.5);
    const say = r.hold > 0 ? 'Ready…' : r.sayT > 0 ? r.say : r.t < r.beats[0].at - APPROACH ? 'Ready…' : '';
    if (this.$say.textContent !== say) this.$say.textContent = say;
    this.$say.style.color = r.hold <= 0 && r.sayT > 0 ? { perfect: '#ffd978', good: '#f6ead2', miss: '#ff9d84' }[r.sayKind] : '#f6ead2';

    g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, SIZE, SIZE); g.translate(C, C);
    const ring = (rad, w, col, a = 1) => { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, rad, 0, TAU); g.stroke(); };
    g.fillStyle = '#17110ddd'; g.beginPath(); g.arc(0, 0, C - 1, 0, TAU); g.fill();
    ring(C - 2, 2, '#8a6a3a');
    // progress: one bead per beat round the rim (big: perfect, small: good, hollow red: missed)
    const N = r.beats.length;
    r.beats.forEach((b, i) => {
      const a = -Math.PI / 2 + (i / N) * TAU, x = Math.cos(a) * (C - 11), y = Math.sin(a) * (C - 11);
      g.globalAlpha = 1; g.beginPath(); g.arc(x, y, b.res === 'perfect' ? 5 : b.res === 'good' ? 3.8 : b.res ? 3.4 : 2.2, 0, TAU);
      if (b.res === 'miss') { g.strokeStyle = '#e0674c'; g.lineWidth = 1.6; g.stroke(); }
      else { g.fillStyle = b.res === 'perfect' ? '#ffd978' : b.res === 'good' ? '#c49a5a' : '#7d6d58'; g.fill(); }
    });
    // the gear in the middle, a notch further with every hit
    g.save(); g.rotate(r.turn); g.globalAlpha = 1; g.fillStyle = '#6b4f2a';
    for (let k = 0; k < 12; k++) { g.rotate(TAU / 12); g.fillRect(-4.5, -47, 9, 11); }
    g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill(); g.strokeStyle = '#a9824a'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#ffb64a'; g.beginPath(); g.arc(0, -33, 3, 0, TAU); g.fill();
    g.restore();
    // the brass ring: the wide band is "good", the bright line "perfect"
    const v = (FAR_R - HIT_R) / APPROACH;
    ring(HIT_R, GOOD * v * 2, '#c49a5a', 0.28);
    ring(HIT_R, 4 + r.flash * 6, r.flash > 0 && r.flashKind === 'perfect' ? '#ffe39a' : '#e3b877');
    // the beats closing in; late ones are rust-red and shiver
    if (!r.result) for (let i = r.beats.length - 1; i >= 0; i--) {
      const b = r.beats[i], d = b.at - r.t;
      if (b.res || d > APPROACH) continue;
      const fade = clamp((APPROACH - d) / 0.25, 0, 1) * (d < 0 ? 0.55 : 1), rad = HIT_R + d * v + (b.late && d > 0.25 ? Math.sin(r.t * 38) * 1.2 : 0);
      ring(rad, 5, '#120c08', fade * 0.8); ring(rad, 3.2, b.late ? '#ff8a5c' : '#fff3d6', fade);
    }
    g.globalAlpha = 1;
  }

  /* ------------------------------------------------------------ the daily winding shift */

  _mender() { return this._md ||= this.game.world.buildings.find((b) => b.type === 'mender')?.door; }
  get open() { const G = this.game; return G.day >= 2 && this.last !== G.day && !(G.day >= 100 && G.hour >= 19); }

  interactables(offer, score) {
    const G = this.game;
    if (this.run || G.action.owner) return;
    const places = [{ stand: CRANK.stand, yaw: CRANK.yaw, crank: true, label: 'Take a winding shift at the crank' }];
    const d = G.projects.menderOpen && this._mender();
    if (d) places.push({ stand: d.stand, yaw: d.yaw, label: 'Take a winding shift for the Mender' });
    for (const p of places) {
      const s = score(p.stand, 1.8);
      if (this.open) offer(s + 0.3, { label: p.label, act: () => this.shift(p) });
      else if (this.last === G.day) offer(s - 0.35, { label: 'Look at the winding slate', act: () => G.toast('Your name is chalked up for today. The next shift is tomorrow.') });
    }
  }

  /** What today's mechanism is like. */
  setup(day, R) {
    return {
      bpm: 76 + Math.min(day, 80) * 0.3, beats: Math.min(20, 13 + Math.floor(day / 8)),
      doubles: day < 6 ? 0 : Math.min(0.25, 0.06 + day * 0.003), falter: clamp((0.88 - R) * 0.5, 0, 0.3), seed: day * 7793 + 3,
      hint: R > 0.88 ? 'Press when a ring meets the brass.' : R > 0.55 ? 'The Heartwell hesitates now and then. Red rings come late.' : R > 0.25 ? 'The beat falters. Wait for the red rings.' : 'The Heartwell is skipping beats. Trust the rings.',
    };
  }

  shift(place) {
    const G = this.game;
    this.play({
      ...this.setup(G.day, G.reserveNow()), title: place.crank ? 'The public crank' : 'The Mender’s back room', pose: { pos: place.stand, yaw: place.yaw },
      onHit: () => { if (place.crank) { this.spin = 0.45; G.world.flare = Math.min(0.5, (G.world.flare || 0) + 0.12); } },
    }, (score, n) => {
      if (n.left) { G.toast('You let go of the crank. The shift is still open today.'); return; }
      this._reward(score, place);
    });
  }

  /** A little wind for the courier, and a point of trust with the people whose springs were wound. */
  _reward(score, place) {
    const G = this.game, P = G.player, day = G.day;
    this.last = day; this.shifts++; this.best = Math.max(this.best, score);
    const gain = 0.04 + 0.08 * score, before = P.energy;
    P.energy = Math.max(P.energy, Math.min(P.cap(G.reserveNow()), P.energy + gain));
    // the crank only makes acquaintances; the Mender's patients come to trust the courier properly
    const n = (score >= 0.85 ? 2 : score >= 0.5 ? 1 : 0) + (place.crank ? 0 : 1), limit = place.crank ? 2 : 3;
    const r = makeRng(day * 911 + 5);
    const pool = G.citizens.filter((c) => !c.stopped && c.trust < limit).map((c) => ({ c, w: (['elder', 'outcast', 'youth'].includes(c.arch) ? 1 : 0) + r.next() })).sort((a, b) => b.w - a.w);
    const who = pool.slice(0, n).map((p) => p.c);
    for (const c of who) G.bond(c, 1, 'shift');
    const names = who.map((c) => c.name).join(' and '), wind = P.energy - before > 0.005 ? ' A little of the wind is yours to keep.' : '';
    G.toast(who.length ? `Your shift wound ${names}. They’ll remember it.${wind}` : score < 0.5 ? `It caught and slipped, but it’s wound.${wind}` : `Everyone in the queue goes home ticking.${wind}`);
    G.sound.click();
  }

  journal() {
    if (!this.open) return [];
    return [`A winding shift is open today: the public crank on the east side of the Heartwell${this.game.projects.menderOpen ? ', or the Mender’s door' : ''}.`];
  }

  update(dt, ctx) {
    const G = this.game;
    if (!this.crank) this._crank();
    if (this.run) this._step(dt, ctx);
    if (this.spin > 0) { this.spin -= dt; this.crank.wheel.rotation.x -= dt * 4 * Math.min(1, this.spin * 4); }
    // a glint over the crank while today's shift is open
    const d = G.player.pos.distanceTo(CRANK.pos), s = this.crank.glint;
    s.visible = this.open && !this.run && !G.dialog && d > 1.2 && d < 22;
    if (s.visible) { const tw = 0.5 + 0.5 * Math.sin(performance.now() / 260); s.scale.setScalar(0.3 + 0.16 * tw); s.material.opacity = 0.5 + 0.5 * tw; }
    if (!this.shifts && !this.told && !this.run && this.open && d < 6 && G.player.state === 'free') { this.told = true; G.toast('The public crank stands idle. It could use a pair of hands.'); }
  }

  /** The public crank: a smaller cousin of the hand-winder, on the east side of the Heartwell. */
  _crank() {
    const G = this.game, m = G.world.mat, g = new THREE.Group();
    g.position.copy(CRANK.pos); g.rotation.y = -Math.PI / 2; G.scene.add(g);
    const add = (geo, mat, x, y, z, parent = g) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
    add(new THREE.CylinderGeometry(0.13, 0.19, 0.95, 10), m.iron, 0, 0.475, 0);
    add(new THREE.SphereGeometry(0.15, 14, 10), m.brass, 0, 0.98, 0);
    const pipe = add(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), m.copper, 0, 0.6, 0.32); pipe.rotation.x = Math.PI / 2;
    const wheel = new THREE.Group(); wheel.position.set(0.22, 0.82, 0); g.add(wheel);
    add(new THREE.TorusGeometry(0.26, 0.03, 8, 28), m.brass, 0, 0, 0, wheel).rotation.y = Math.PI / 2;
    for (let k = 0; k < 4; k++) add(new THREE.BoxGeometry(0.025, 0.5, 0.025), m.brass, 0, 0, 0, wheel).rotation.x = (k / 4) * Math.PI;
    add(new THREE.CylinderGeometry(0.028, 0.028, 0.2, 8), m.wood, 0.11, 0.23, 0, wheel).rotation.z = Math.PI / 2;
    const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.errands.tex.glint, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    glint.position.copy(CRANK.pos).setY(1.5); G.scene.add(glint);
    G.world.obstacles.push({ x: CRANK.pos.x, z: CRANK.pos.z, r: 0.25 });
    this.crank = { wheel, glint };
  }

  save() { return { last: this.last, shifts: this.shifts, best: +this.best.toFixed(3) }; }
  load(s) { this.cancel(); this.reset(); if (s) { this.last = s.last || 0; this.shifts = s.shifts || 0; this.best = s.best || 0; } }
  reset() { this.last = 0; this.shifts = 0; this.best = 0; this.told = false; this.spin = 0; }
}

/** Beat times. Late beats only ever add a gap, so nothing arrives sooner than the tempo promises. */
function pattern({ bpm = 80, beats = 14, falter = 0, doubles = 0, seed = 1 }) {
  const r = makeRng(seed), gap = 60 / bpm, out = [];
  let t = 1 + gap * 2, pair = false;
  for (let i = 0; i < beats && t < 20; i++) {
    let late = false;
    if (i > 0) {
      const a = r.next(), b = r.next();
      if (!pair && i > 2 && a < doubles) { t += Math.max(MIN_GAP, gap * 0.58); pair = true; }
      else if (i > 1 && b < falter) { t += gap * (1.35 + 0.3 * r.next()); late = true; pair = false; }
      else { t += gap; pair = false; }
    }
    out.push({ at: t, late, win: GOOD, res: null });
  }
  return out;
}
/** Everything to be heard: two soft ticks of count-in, then the beats. */
function countIn(beats) {
  const first = beats[0].at, gap = beats[1].at - first;
  return [{ at: first - 2 * gap, count: true }, { at: first - gap, count: true }, ...beats];
}
