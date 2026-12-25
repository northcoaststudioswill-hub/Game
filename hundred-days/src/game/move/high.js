/**
 * What there is to do up there, and what people make of it.
 *
 *   always    the hint for the button, plates to wind, people looking up, children having a go (`tick`)
 *   capers    short physical pieces, one at a time, each with a reason: the bird that came back late, Tamsin over the
 *             tops, Penwick's casks, the roof lights, a notice to be got ahead of, the clock in the storm.
 *             They are a module of the action layer (action.js) and switch off with it.
 *
 * Nothing waits for any of them. Losing one is an ending of its own: a flag in the campaign that people talk about.
 */
import * as THREE from 'three';
import { iconSprite } from '../ui/icons.js';
import { CLIPS } from '../../animation/clips.js';
import { CAST } from '../cast.js';
import { onClimb, onRope } from './routes.js';
import { PLATES, LINES, FELL, CAPERS, COURSES } from './high-lines.js';
import { Runs } from './runs.js';
import { Surge } from './surge.js';
import { Chase } from './chase.js';
import { HighPost } from './high-post.js';
import { Teach } from './teach.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const HINTS = { climb: 'ladder', rope: 'line' };

/** Several shapes as one. */
function joined(l) {
  const pos = [], nrm = [], ix = []; for (const q of l) { const b = pos.length / 3; pos.push(...q.attributes.position.array); nrm.push(...q.attributes.normal.array); for (const i of q.index.array) ix.push(i + b); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); m.setIndex(ix); return m;
}

export class High {
  constructor(game) {
    this.game = this.G = game; this.world = game.world; this.F = this.world.field; this.R = this.world.routes; game.high = this;
    this.S = this._fresh(); this.run = null; this.hintN = {}; this.t = 0; this.talkT = 6; this.hops = []; this.glows = [];
    const S = this.world.solids, at = ([i, lx, lz]) => { const s = S[i], x = s.x + s.c * lx + s.s * lz, z = s.z - s.s * lx + s.c * lz; return V(x, this.F.floor(x, z, 40), z); };
    this.at = at; this.plates = PLATES.map((p) => ({ ...p, pos: p.belfry ? this.R.belfry.clone().add(V(0.95, 0, 0.95)) : at(p.at) }));
    this.hatches = S.map((s, i) => i).filter((i) => S[i].back).map((i) => Object.assign(at([i, 0.9, -2.3]), { yaw: Math.atan2(S[i].s, S[i].c) })); this._hatchMesh();
    this._plateMesh();
    this.el = document.createElement('div'); this.el.id = 'leapHint'; this.el.className = 'hud'; this.el.hidden = true; this.el.innerHTML = '<i data-glyph="leap"></i><span></span>'; document.querySelector('#prompt').after(this.el);
    this.el.addEventListener('pointerdown', (e) => { e.preventDefault(); game.input.pressed.add('leap'); });
    this.runs = new Runs(this); this.surge = new Surge(this); this.chase = new Chase(this); this.post = new HighPost(this); this.teach = new Teach(this);
    this.mark = iconSprite('goal', 0.95); this.mark.visible = false; game.scene.add(this.mark);
  }
  _fresh() { return { bird: 0, plates: [], wins: 0, races: 0, raceDay: 0, best: {}, beacons: 0, done: {}, lines: null, surge: null, chase: null, taught: 0 }; }
  _plateMesh() {
    const g = new THREE.CylinderGeometry(0.17, 0.19, 0.05, 20).translate(0, 0.62, 0), post = new THREE.CylinderGeometry(0.03, 0.05, 0.62, 8).translate(0, 0.31, 0), key = new THREE.TorusGeometry(0.07, 0.018, 6, 14).translate(0, 0.76, 0);
    const m = joined([g, post, key]);
    this.mesh = new THREE.InstancedMesh(m, new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0.75, roughness: 0.38 }), this.plates.length); this.mesh.name = 'plates'; this.mesh.frustumCulled = false; this.G.scene.add(this.mesh); this._turnPlates(0);
  }
  /** Skylights in the back lots: there is no street beside those houses, so the way down is through them. */
  _hatchMesh() {
    const n = V(), q = new THREE.Quaternion(), up = V(0, 1, 0), mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o }), M = new THREE.Matrix4();
    this.hatch = [[joined([[1.0, 0.24, 0.1, 0, 0, 0.55], [1.0, 0.24, 0.1, 0, 0, -0.55], [0.1, 0.24, 1.2, 0.45, 0, 0], [0.1, 0.24, 1.2, -0.45, 0, 0], [0.045, 0.06, 1.1, 0, 0.09, 0], [0.9, 0.06, 0.045, 0, 0.09, 0]].map((b) => new THREE.BoxGeometry(b[0], b[1], b[2]).translate(b[3], b[4], b[5]))), mat('#4d5a5e')], [new THREE.BoxGeometry(0.86, 0.05, 1.06).translate(0, 0.05, 0), mat('#a8834f', { emissive: '#e08a3a', emissiveIntensity: 0.22, roughness: 0.2 })]].map(([g, m]) => { const I = new THREE.InstancedMesh(g, m, this.hatches.length); I.name = 'hatches'; I.frustumCulled = false; this.G.scene.add(I); return I; });
    this.hatches.forEach((p, i) => { this.F.normal(p.x, p.z, p.y, n); q.setFromUnitVectors(up, n).multiply(new THREE.Quaternion().setFromAxisAngle(up, p.yaw)); M.compose(p, q, V(1, 1, 1)); for (const I of this.hatch) I.setMatrixAt(i, M); });
  }
  _turnPlates() { const M = new THREE.Matrix4(), c = new THREE.Color(); this.plates.forEach((p, i) => { const on = this.S.plates.includes(i); this.mesh.setMatrixAt(i, M.makeRotationY((p.spin || 0) + i).setPosition(p.pos)); this.mesh.setColorAt(i, c.set(on ? '#e8bd63' : '#7f7257')); }); this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true; }

  /* ------------------------------------------------------------ all the time */

  tick(dt) {
    const G = this.G, P = G.player, M = P.move, p = P.pos; this.t += dt; const outdoors = G.rooms.outdoors;
    this.mesh.visible = outdoors && G.camera.position.y > 4 && p.x > -60; for (const h of this.hatch) h.visible = this.mesh.visible;
    // the back lots are behind everything from the plaza floor
    const cam = G.camera.position, far = cam.x > -62 && (cam.y > 3.6 || Math.hypot(cam.x, cam.z) > 19.5); (this.lots ||= this.world.group.children.filter((o) => /:lot/.test(o.name))).forEach((o) => { o.visible = far; });
    // the hint
    if (G.frame % 5 === 0) {
      let h = !G.dialog && !G.action.busy && !G.fadeTo && (outdoors || G.action.tower?.hall) && P.state === 'free' && G.started ? M.look() : null;
      if (h && /^(Over|Climb up|Jump|Swing|Hang)/.test(h) && (this.hintN[h] || 0) > 5) h = null; // she knows
      if (h !== this._hint) { if (h) this.hintN[h] = (this.hintN[h] || 0) + 1; this._hint = h; }
      this.el.hidden = !h; if (h) this.el.lastChild.textContent = h;
    }
    // plates turn while they are wound
    let turn = false; for (const [i, q] of this.plates.entries()) if (q.wound > 0) { q.wound -= dt; q.spin = (q.spin || 0) + dt * 5 * Math.min(1, q.wound); turn = true; if (Math.random() < dt * 7) G.sound.fx?.('ratchet', { gain: 0.12 }); void i; } if (turn) this._turnPlates();
    this._people(dt); this._hop(dt); this._glow(); this.runs.tick(dt); this.post.tick(); this.post.arrow();
  }
  /** What she can do with A while she is up there. */
  prompt(P) {
    const p = P.pos, i = this.plates.findIndex((q, k) => !this.S.plates.includes(k) && q.pos.distanceTo(p) < 1.5); let it = null;
    const run = this.run?.prompt?.(p) || this.G.still.path.prompt(p) || this.post.prompt(p); if (run) return run;
    if (i >= 0) it = { label: 'Wind the plate', act: () => this._wind(i) };
    else { const k = this.plates.findIndex((q) => q.pos.distanceTo(p) < 1.3); if (k >= 0) it = { label: 'Read the plate again', act: () => this._read(k) }; }
    if (!it && this.hatches.some((h) => h.distanceTo(p) < 2.3)) it = { label: 'Knock at the skylight', act: () => { const L = LINES.skylight; this.G.sound.fx?.('knock', { gain: 0.4 }); this._down(); this.G.toast(this.G.day > 72 ? L[3] : L[(this._sky = (this._sky || 0) + 1) % 3]); } };
    return it;
  }
  _wind(i) {
    const G = this.G, P = G.player, q = this.plates[i]; this.S.plates.push(i); q.wound = 3; P.body.yaw = Math.atan2(q.pos.x - P.pos.x, q.pos.z - P.pos.z); G.rumble(0.3, 0.5, 400); G.sound.kindle?.(Math.min(5, this.S.plates.length)); this._turnPlates();
    P.energy = Math.min(P.cap(G.reserveNow()), P.energy + 0.08); this._read(i);
    if (this.S.plates.length === this.plates.length) G.later(600, () => { if (!G.dialog) this._all(); else this._owed = true; });
    G.save();
  }
  _read(i) { const n = this.S.plates.length; this.G.openPanel(PLATES[i].name, `The High Round · ${n} of ${PLATES.length} wound`, `<p>${PLATES[i].text}</p>`); }
  _all() { this._owed = false; this.G.openPanel('The High Round', 'All nine', LINES.all); for (const c of this.G.citizens) if (c.trust) this.G.bond(c, 0.5, 'round', true); }

  /** Something she has done with her hands and feet. */
  seen(kind) {
    const G = this.G; if (HINTS[kind]) this.S.done[HINTS[kind]] = 1;
    if (kind === 'vault') { const y = G.citizens.find((c) => c.arch === 'youth' && c.awake && !c.busy && ['idle', 'social'].includes(c.state) && c.pos.distanceTo(G.player.pos) < 9 && !this.hops.some((h) => h.c === c)); if (y) { this.hops.push({ c: y, t: -0.5 - Math.random() * 0.6, n: 2 }); if (this.talkT <= 0) this._say(y, LINES.youth); } }
  }
  fell(m) {
    const G = this.G; if (this.run?.fell) this.run.fell(m);
    const near = G.citizens.filter((c) => c.awake && c.state !== 'rundown' && flat(c.pos, G.player.pos) < 9).sort((a, b) => flat(a.pos, G.player.pos) - flat(b.pos, G.player.pos))[0];
    if (near && !this.at_work) { near.body.overlay('fear', 0.2); G.later(1800, () => near.body.anim.overlay?.name === 'fear' && near.body.overlay(null, 0.5)); this._say(near, FELL, true); }
  }
  _say(c, list, now) {
    const G = this.G, k = Object.keys(CAST).find((q) => CAST[q].id === c.dna.id), mine = Array.isArray(list) ? list : list[k] ? [list[k]] : list.any; this._n = (this._n || 0) + 1; if (!now && this.talkT > 0) return; this.talkT = 38;
    G.toast(`${c.trust ? c.name.split(' ')[0] : 'Someone below'}: “${mine[(this._n + G.day) % mine.length]}”`); G.sound.voice(c.dna.seed, 4, 0.07);
  }
  /** Heads turn. */
  _people(dt) {
    const G = this.G, P = G.player, p = P.pos; this.talkT -= dt; if (G.frame % 20 || !P.move.high || p.y < 3 || G.hour < 6 || G.hour > 21.5) return;
    const c = G.citizens.filter((q) => q.awake && !q.busy && ['idle', 'social', 'station'].includes(q.state) && !q.chatWith && flat(q.pos, p) < 13 && !((q._up || 0) > this.t)).sort((a, b) => flat(a.pos, p) - flat(b.pos, p))[0]; if (!c) return;
    c._up = this.t + 45 + Math.random() * 40; const o = c.arch === 'youth' ? 'celebrate' : c.arch === 'elder' || c.arch === 'soldier' ? 'point' : Math.random() < 0.5 ? 'point' : 'wave';
    if (CLIPS[o]?.upper && !c.body.anim.overlay) { c.body.overlay(o, 0.3); G.later(2400, () => c.body.anim.overlay?.name === o && c.body.overlay(null, 0.5)); }
    if (this.talkT <= 0 && !this.at_work) this._say(c, LINES);
  }
  /** Children copy what they see. */
  _hop(dt) {
    for (const h of [...this.hops]) { h.t += dt; if (h.t < 0) continue; const c = h.c, E = c.env, A = c.body.anim; if (!h.on) { if (!['idle', 'social'].includes(c.state)) { this.hops.splice(this.hops.indexOf(h), 1); continue; } h.on = true; h.floor = E.floor; E.floor = () => h.y || 0; E.loose = 1; c.body.play('spring', { fade: 0.1, speed: CLIPS.spring.dur / 0.5 }); }
      const u = Math.min(1, h.t / 0.5); h.y = 0.38 * 4 * u * (1 - u); if (u >= 1) { if (--h.n > 0) { h.t = -0.25; c.body.play('idle', { fade: 0.15 }); E.floor = h.floor; E.loose = 0; h.on = false; } else { E.floor = h.floor; E.loose = 0; A.shift = 0; c.body.play('idle', { fade: 0.2 }); this.hops.splice(this.hops.indexOf(h), 1); } } }
  }

  /* ------------------------------------------------------------ the action module */

  update(dt, ctx) {
    const G = this.G; if (this._owed && !G.dialog && !G.fadeTo) this._all();
    if (this.at_work) G.hour = Math.min(G.hour, 23.85); // midnight waits for whoever is on a roof
    if (this.run && !G.dialog) { if (!G.fadeTo) this.run.update?.(dt, ctx); } else if (!this.run) this._bird(dt, ctx);
    if (!G.dialog && !G.fadeTo) { this.surge.update(dt, ctx); this.chase.update(dt, ctx); }
    const r = this.run; const m = r?.mark; const hush = !!r?.perch && !!G.action?.strays?.cur; this.mark.visible = !!m && !hush; if (m && !hush) { this.mark.position.copy(m).setY(m.y + 1.5 + 0.06 * Math.sin(this.t * 3)); G.arrows.put('high', 'goal', this.mark.position, r.name || ''); }
  }
  /** Something with a clock on it is under way (the bird keeps no hours). */
  get at_work() { return !!this.run && !this.run.perch; }
  get busy() { return !!this.run?.holds; }
  hud(o) { return this.G.action.hud('high', o); }
  newDay() { this.cancel(); }
  cancel() { this.runs?.cancel(); const r = this.run; if (r) { this.run = null; r.stop?.(); this.hud(null); } this.mark.visible = false; }
  journal() {
    const S = this.S, out = []; if (S.bird === 2) out.push(`The High Round: ${S.plates.length} of ${PLATES.length} plates wound.${S.plates.length < PLATES.length ? ` ${PLATES.filter((_, i) => !S.plates.includes(i)).slice(0, 3).map((q) => q.hint).join(' ')}` : ' It ticks.'}`);
    if (this.run?.task) out.push(this.run.task); out.push(...this.post.journal()); if (S.races) out.push(`Over the tops against Tamsin: ${S.wins} won of ${S.races}.`); return out;
  }
  save() { return this.S; }
  load(s) { this.cancel(); this.S = { ...this._fresh(), ...(s || {}) }; this._turnPlates(); }
  reset() { this.cancel(); this.S = this._fresh(); this._turnPlates(); }
  end(flag) { const r = this.run; this.run = null; r?.stop?.(); this.hud(null); if (flag && r?.beat) this.G.campaign.flag(r.beat, flag); this.G.save(); }
  _ready() { const P = this.G.player, need = Math.min(P.cap(this.G.reserveNow()), 0.5); if (P.energy < need) { P.energy = need; P.body.anim.updateGait(); } }

  /** Down again, without having to find the way: the button says so. */
  _down() {
    const G = this.G, P = G.player; G.closeDialog(); if (!P.move.high) return; const c = this.R.climbs.filter((q) => !q.open && !q.low && q.foot.y < 0.1).sort((a, b) => flat(a.head, P.pos) - flat(b.head, P.pos))[0];
    G.fadeOut(() => { P.state = 'free'; P.move.reset(); P.body.pos.copy(c.foot).addScaledVector(c.f, -0.3); P.move.aloft = !this.world.inWalkable(P.pos.x, P.pos.z, 0.1); P.body.yaw = c.yaw + Math.PI; G.cam.yaw = c.yaw; G.cam.cur = null; });
  }
  /** Ask a citizen up there. Their feet are ours until `drop` (`drop(true)`: left where they are, for whoever has them next). */
  _lift(c, pos, yaw) { c._release(); c.busy = true; c.path = null; c.state = 'hold'; c.body.setVisible(true); const E = c.env, was = { floor: E.floor, ground: E.ground }; E.floor = () => c.body.pos.y; E.ground = () => ({ y: E.surfaceY, n: UP }); c.body.pos.copy(pos); c.body.yaw = yaw; E.surfaceY = pos.y; c.body.play('idle', { fade: 0 }); return (stay) => { E.floor = was.floor; E.ground = was.ground; E.loose = 0; E.reach = null; E.surfaceY = 0; c.busy = false; c.body.anim.shift = 0; if (stay) c._release(); else c.placeForHour(this.G.hour); }; }

  /* ---------------- the bird ---------------- */

  _bird(dt, ctx) {
    const G = this.G, S = this.S, B = this.world.birds.b[25]; if (S.bird === 2 || G.day < 2 || G.day > 40 || ctx.hour < 7.5 || ctx.hour > 18 || G.dialog || G.campaign.muted === 'all' || !G.rooms.outdoors || G.player.state !== 'free') return;
    if (G.day === 2 && !G.campaign.S.done.queue && !G.campaign.muted) return;
    const perch = [V(22.4, 1.12, -3.2), this.at([11, 4.0, -6.0]), V(21.62, 8.76, 0.2), this.at([0, 0, -1.0])];
    if (!S.bird) { S.bird = 1; }
    B.mine = true; B.t = 1; B.wait = 1e9; B.down = false; B.p.copy(perch[0]); /* nobody else's crumbs */ let i = 0, told = false, shown = 0;
    this.run = {
      name: 'Number nine', task: 'A Post pigeon has come home late. It’s about the east street, on somebody’s wall, or somebody’s roof.', mark: B.p, perch,
      update: () => {
        B.wait = 1e9; const p = G.player.pos, d = B.p.distanceTo(p); if (!told && (d < 26 || G.frame % 600 === 0)) { told = true; shown = this.t + 14; G.toast(LINES.bird[0]); }
        this.run.mark = d < 13 || this.t < shown ? B.p : null; if (B.t < 1) return; B.p.copy(perch[i]); // pointed at for a while, and then left to be noticed
        if (i < 3 && d < 2.5) { i++; shown = this.t + 25; this.world.birds._fly(B, perch[i].clone(), true); G.toast(LINES.bird[i], { now: true }); G.sound.fx?.('wings', { gain: 0.5 }); this._ready(); }
      },
      prompt: (p) => (i === 3 && B.t >= 1 && B.p.distanceTo(p) < 1.7 ? { label: 'Take the letter off its leg', act: () => { S.bird = 2; const r = this.run; this.run = null; r.stop(); G.openPanel('Number nine', 'Posted in the spring, in Anselm’s writing', LINES.letter); G.sound.fx?.('paper', { gain: 0.5 }); G.save(); } } : null),
      stop: () => { B.wait = 6; B.mine = false; },
    };
  }

  /* ---------------- Tamsin, over the tops ---------------- */

  options(c, ui) { return [...this.teach.options(c, ui), ...this._race(c, ui)]; }
  _race(c, ui) {
    const G = this.G, S = this.S, C = G.campaign; if (!G.action.enabled || c.dna.id !== CAST.tamsin.id || this.run && !this.run.perch || G.day < 5 || !(C.S.done.tamsin || C.S.missed.tamsin) || S.raceDay === G.day || G.hour < 6.4 || G.hour > 18.5 || C.upcoming().some((u) => u.h - G.hour < 1.2) || C.atWinding() || G.errands.race) return [];
    const n = Math.min(2, S.wins); return [[S.races ? 'Over the tops again?' : 'You were on the roof just now', () => { ui.say(c, LINES.race.ask[n]); G.dialogChoice([['You’re on', () => { G.closeDialog(); this.race(c, n); }], ['Not today', () => { ui.say(c, LINES.race.no); ui.refresh(); }]]); }]];
  }
  race(c, n) {
    const G = this.G, S = this.S, K = COURSES[n]; this.cancel(); S.raceDay = G.day; const foot = this.R.climbs.find((q) => q.id === K.legs[0][3]).foot;
    G.fadeOut(() => {
      const P = G.player, yaw = this.R.climbs.find((q) => q.id === K.legs[0][3]).yaw; this._ready(); const s = V(Math.cos(yaw), 0, -Math.sin(yaw)), back = V(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(-0.7);
      this.world.resolve(P.body.pos.copy(foot).add(back).addScaledVector(s, 0.7), 0.1); P.body.pos.copy(foot).add(back).addScaledVector(s, 0.6); P.body.pos.y = 0; P.move.reset(); P.move.aloft = !this.world.inWalkable(P.pos.x, P.pos.z, 0.1); P.body.yaw = yaw; P.state = 'free'; G.cam.yaw = yaw + Math.PI + 0.4; G.cam.cur = null;
      const start = foot.clone().addScaledVector(s, -0.25), drop = this._lift(c, start, yaw), T = this._track(K.legs, start), end = T.end, k = K.pace * (1 - Math.min(0.12, G.day * 0.0016)) * T.time; let t = -2.4, said = 0, over = 0; S.races++; const by = [...K.by.map(([x, z]) => V(x, this.F.floor(x, z, 40), z)), end];
      this.run = {
        name: by.length > 1 ? 'This way' : 'Finish', mark: by[0], task: `Race Tamsin over the tops, to ${K.to}.`,
        update: (dt) => {
          t += dt; if (over) { over += dt; if (over > 7 || flat(P.pos, c.pos) > 18) { this.run = null; drop(); } return; }
          if (t > -1.2 && !said) { said = 1; G.toast('Steady…', { now: true }); G.rumble(0, 0.3, 90); } if (t > 0 && said === 1) { said = 2; G.toast('Go!', { now: true }); G.rumble(0.3, 0.7, 220); }
          const u = Math.max(0, t) * (T.time / k); this._follow(c, T, u); const left = Math.max(0, 1 - u / T.time);
          this.hud({ title: `To ${K.to}`, text: `${t < 0 ? 'Wait for it' : `Tamsin has ${Math.ceil(left * k)} s to go`}`, frac: left, tone: left < 0.25 ? 'warn' : null });
          if (by.length > 1 && t > 0 && flat(P.pos, by[0]) < 3.6 && Math.abs(P.pos.y - by[0].y) < 2.5) { by.shift(); this.run.mark = by[0]; if (by.length === 1) this.run.name = 'Finish'; G.sound.click(); G.rumble(0.1, 0.4, 120); }
          const won = t > 0 && by.length === 1 && P.pos.distanceTo(end) < 2, lost = u >= T.time; if (!won && !lost) return;
          over = 0.01; this.hud(null); this.run.mark = null; if (won) { S.wins++; S.best[n] = Math.min(S.best[n] || 999, Math.round(t * 10) / 10); } G.bond(c, won ? 2.5 : 2, 'race'); c.env.loose = 0; c.env.reach = null; c.body.play('idle', { fade: 0.3 }); c.body.overlay(won ? 'laugh' : 'celebrate', 0.3); G.later(2500, () => c.body.overlay(null, 0.5)); this.last = { n, t, k, won }; G.toast(`Tamsin: “${LINES.race[won ? 'won' : 'lost'][n]}”`); G.sound.voice(c.dna.seed, 5, 0.07); G.save();
        }, stop: () => { this.hud(null); drop(); },
      };
    });
  }
  /** Turn a course into a timetable: segments with a length in seconds, and what each looks like. */
  _track(legs, from) {
    const F = this.F, seg = []; let p = from.clone(), t = 0; const add = (kind, to, T, o) => { seg.push({ kind, a: p.clone(), b: to.clone(), t0: t, T, yaw: Math.atan2(to.x - p.x, to.z - p.z), ...o }); t += T; p = to.clone(); };
    for (const [x, z, how, id] of legs) {
      const to = V(x, F.floor(x, z, 40), z); if (how === 0 && id !== undefined) to.y = id;
      if (how === 3) { const c = this.R.climbs.find((q) => q.id === id); add('climb', c.head, c.len / 2.5 + 0.6, { c, yaw: c.yaw }); } else if (how === 5) { const r = this.R.ropes.find((q) => q.id === id); add('rope', to, r.len / 7 + 0.8, { r, yaw: r.yaw }); } else if (how === 1) add('leap', to, Math.max(0.55, flat(p, to) / 4.2)); else if (how === 2) add('up', to, 0.75); else add('run', to, Math.max(0.05, p.distanceTo(to) / 4.1));
    }
    return { seg, time: t, end: p };
  }
  _follow(c, T, u) {
    const s = T.seg.find((q) => u < q.t0 + q.T) || T.seg.at(-1), k = Math.max(0, Math.min(1, (u - s.t0) / s.T)), p = c.body.pos, B = c.body, E = c.env, F = this.F; let clip = 'run', loose = 1; E.reach = null;
    p.lerpVectors(s.a, s.b, k);
    if (s.kind === 'run') { loose = 0; const y0 = s.a.y + (s.b.y - s.a.y) * k, h = F.floor(p.x, p.z, y0 + 0.6); if (Math.abs(h - y0) < 1) p.y = h; E.surfaceY = p.y; if (u <= 0) clip = 'idle'; } else if (s.kind === 'leap') { p.y += Math.sin(k * Math.PI) * 0.75; clip = 'leap'; } else if (s.kind === 'up') { p.y = s.a.y + (s.b.y - s.a.y) * Math.min(1, k * 1.5); clip = 'stepUp'; } else if (s.kind === 'rope') { onRope(s.r, k, p); p.y -= 2.0; clip = 'zip'; } else { const w = Math.min(1, k / 0.88); onClimb(s.c, w * s.c.len, p); p.x -= s.c.f.x * 0.33; p.z -= s.c.f.z * 0.33; if (k > 0.88) p.lerp(s.b, (k - 0.88) / 0.12); clip = 'ladder'; }
    E.loose = loose; if (B.anim.base.name !== clip) B.play(clip, { fade: 0.14, speed: clip === 'leap' || clip === 'stepUp' ? CLIPS[clip].dur / s.T : clip === 'run' ? 1.15 : 1 }); B.yaw += wrap(s.yaw - B.yaw) * 0.3;
    if (clip === 'ladder') { const R = (E.reach = {}); for (const [key, off, lat, y] of [['hand_L', 0, 1, 1.4], ['hand_R', 0.3, -1, 1.4], ['foot_R', 0.05, -1, 0.1], ['foot_L', 0.35, 1, 0.1]]) { const q = Math.floor((p.y + off) / 0.6) * 0.6 - off + 0.3; R[key] = { p: V(p.x + s.c.f.x * 0.33 + s.c.f.z * lat * 0.19, q + y, p.z + s.c.f.z * 0.33 - s.c.f.x * lat * 0.19), w: 0.9 }; } }
  }

  /* ---------------- the ones the story asks for (script.js: { do: 'high', id }) ---------------- */

  begin(id, beat) { this.cancel(); this._ready(); this['_' + id](beat, CAPERS[id]); }

  /** Penwick and the casks: keep up along the roofs, and don't be seen. */
  _shadow(beat, L) {
    const G = this.G, P = G.player, c = G.campaign.c('penwick'); if (c.stopped) return;
    G.fadeOut(() => {
      G.closeDialog(); const way = [[2.8, 15.6], [9.6, 12.6], [14.2, 6.6], [15.6, 0.6], [14.4, -6.2], [11.7, -11.7]].map(([x, z]) => V(x, 0, z)), foot = this.R.climbs.find((q) => q.id === 'tallow'), chim = this.at([10, -1.9, -4.9]);
      P.body.pos.copy(foot.foot); P.move.reset(); P.move.aloft = true; P.body.yaw = foot.yaw; P.state = 'free'; G.cam.yaw = foot.yaw + Math.PI + 0.3; G.cam.cur = null;
      const drop = this._lift(c, way[0], Math.atan2(way[1].x - way[0].x, way[1].z - way[0].z)); c.env.surfaceY = 0; c.body.overlay('carry', 0.2); let i = 0, wait = 11, sus = 0, away = 0, phase = 0, left = 55, turn = 0; G.toast(L.start);
      const seen = (why) => { this.end({ shadow: 'seen' }); G.sour(c, 1); G.panel('Copperleaf', 'Later', `<p>${why}</p>${L.seen}`, [['Leave it there', () => this._down()]]); };
      this.run = {
        beat, name: 'Penwick', mark: c.pos, task: 'Follow Penwick’s casks along the roofs, and don’t be seen.', fell: (m) => { if (flat(c.pos, P.pos) < 15) sus += 0.25 + m * 0.05; },
        update: (dt) => {
          if (phase === 1) { left -= dt; this.hud({ title: 'Copperleaf’s chimney', text: `Get up to it and listen: ${Math.ceil(left)} s`, frac: left / 55, tone: left < 15 ? 'warn' : null }); if (left <= 0) { this.end({ shadow: 'lost' }); G.toast(L.late); } return; }
          const d = flat(c.pos, P.pos), low = P.pos.y < 1.4, fwd = Math.cos(wrap(Math.atan2(P.pos.x - c.pos.x, P.pos.z - c.pos.z) - c.body.yaw)); const sees = low && d < 13 && (fwd > 0.25 || d < 4);
          sus = Math.max(0, sus + (sees ? dt / (0.7 + d * 0.07) : -dt * 0.12)); away = d > 27 ? away + dt : Math.max(0, away - dt); if (sus >= 1) { seen(L.saw); return; } if (away > 8) { this.end({ shadow: 'lost' }); G.toast(L.lost); return; }
          this.hud({ title: sees ? 'Keep off the street' : P.pos.y < 1.4 ? 'Get up on the roofs' : 'Unseen', text: d > 20 ? 'You’re losing them' : `Penwick is ${Math.round(d)} m off`, frac: 1 - sus, tone: sus > 0.45 || away > 3 ? 'warn' : null });
          const to = way[i + 1]; if (wait > 0) { wait -= dt; turn += dt; if (i && wait > 1) c.body.yaw += Math.sin(turn * 1.7) * dt * 1.9; if (c.body.anim.base.name !== 'idle') c.body.play('idle', { fade: 0.3 }); return; }
          const y = Math.atan2(to.x - c.pos.x, to.z - c.pos.z); c.body.yaw += wrap(y - c.body.yaw) * Math.min(1, dt * 5); if (c.body.anim.base.name !== 'walk') c.body.play('walk', { fade: 0.3 }); const v = 1.25 * dt; c.body.pos.x += Math.sin(y) * v; c.body.pos.z += Math.cos(y) * v;
          if (flat(c.pos, to) < 0.2) { i++; wait = i === 2 || i === 4 ? 6 : 3; if (i === way.length - 1) { phase = 1; c.body.setVisible(false); this.run.mark = chim; this.run.name = 'Chimney'; G.toast(L.inside, { now: true }); G.sound.fx?.('doorShut', { gain: 0.4 }); } }
        },
        prompt: (p) => (phase === 1 && flat(p, chim) < 1.9 ? { label: 'Listen at the chimney', act: () => { this.end({ shadow: 'unseen' }); G.panel('Copperleaf', 'On the roof, by the warm chimney', L.heard, [['Go quietly', () => this._down()]]); } } : null),
        stop: () => { c.body.overlay(null, 0.3); drop(); },
      };
    });
  }

  /** Four lights that used to stand on the roofs. */
  _beacons(beat, L) {
    const G = this.G, P = G.player, spots = [[8, -2.6, -3.0], [5, 0, -4.5], [2, -1.4, -4.5], [11, 0, -4.5]].map((q) => this.at(q)), lit = [], cap = 78; let flame = cap; G.toast(L.start); this.S.beacons = 0; this.S.spots = spots.map((s) => [s.x, s.y, s.z]);
    const finish = () => { const n = lit.length; this.S.beacons = n; this.end({ beacons: n === 4 ? 'all' : n ? 'some' : 'none' }); const w = G.campaign.c('rosamund'); if (w && !w.stopped && n) G.bond(w, n === 4 ? 3 : 1.5, 'lamps'); G.panel('The roof lights', n === 4 ? 'All four' : n ? `${['', 'One', 'Two', 'Three'][n]} of the four` : 'Out', n === 4 ? L.all : n ? L.some : L.none, [['Go down', () => this._down()]]); };
    this.run = {
      beat, name: 'Roof light', task: 'Carry Rosamund’s flame over the roofs to the four old signal lamps.', fell: (m) => { flame -= Math.min(20, 5 + m * 1.6); G.toast(L.fell, { now: true }); },
      update: (dt) => {
        G.action.lamprun._hang?.('highLamp', 'hand_L', V(0, -0.1, 0), 1); flame -= dt * (1 + 0.25 * P.move.wet); const next = spots.filter((_, i) => !lit.includes(i)).sort((a, b) => a.distanceTo(P.pos) - b.distanceTo(P.pos))[0]; this.run.mark = next;
        this.hud({ title: `The flame · ${lit.length} of 4`, text: flame < 14 ? 'It’s guttering' : `${Math.ceil(flame)} s of it left`, frac: flame / cap, tone: flame < 14 ? 'warn' : null }); if (flame <= 0) { finish(); return; }
        for (const [i, s] of spots.entries()) if (!lit.includes(i) && s.distanceTo(P.pos) < 1.7) { lit.push(i); this.S.beacons = lit.length; this.S.lit = [...lit]; flame = Math.min(cap, flame + 24); G.sound.kindle?.(lit.length); G.rumble(0.2, 0.5, 200); if (lit.length === 4) { finish(); return; } G.toast(L.lit[lit.length - 1], { now: true }); }
      }, stop: () => { const l = G.action.lamprun.highLamp; if (l) l.visible = false; },
    };
  }
  _glow() {
    const S = this.S, G = this.G; if (!S.spots) { for (const g of this.glows) g.visible = false; return; }
    if (!this.glows.length) for (let i = 0; i < 4; i++) { const g = new THREE.Group(), iron = new THREE.MeshStandardMaterial({ color: '#4a3a26', metalness: 0.7, roughness: 0.45 }), m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.06, 0.95, 7).translate(0, 0.47, 0), iron), l = G.action.lamprun._sprite(G.action.lamprun.tex.flame), w = G.action.lamprun._sprite(G.action.lamprun.tex.glow, { add: true }); l.position.y = 1.15; l.scale.set(0.34, 0.5, 1); w.position.y = 1.15; w.scale.setScalar(3.2); g.add(m, l, w); g.userData = { l, w }; G.scene.add(g); this.glows.push(g); }
    const run = this.run?.beat === 'beacons'; this.glows.forEach((g, i) => { const on = (S.lit || []).includes(i), show = G.rooms.outdoors && (run || on); g.visible = show; if (!show) return; g.position.fromArray(S.spots[i]); const lit = on && (G.sky.night > 0.2 || run); g.userData.l.visible = g.userData.w.visible = lit; if (lit) { g.userData.w.material.opacity = 0.5 + 0.12 * Math.sin(this.t * 7 + i * 2); g.userData.l.scale.y = 0.5 + 0.05 * Math.sin(this.t * 11 + i); } });
  }

  /** A notice for Corra, who sleeps on the leads now. The cart has one bad wheel. */
  _notice(beat, L) {
    const G = this.G, P = G.player, c = G.campaign.c('corra'); if (c.stopped) return; const bed = this.at([30, 0.6, -2.6]), LIMIT = 88; G.toast(L.start);
    G.closeDialog(); const drop = this._lift(c, bed, Math.atan2(-bed.x, -bed.z)); c.body.play('crouch', { fade: 0 }); let left = LIMIT, tick = 0; const cart = G.action.rescue.cart; void cart;
    this.run = {
      beat, name: 'Corra', mark: bed, task: 'Reach Corra, on the roofs behind Gearwright Hall, before the Watch’s cart does.',
      update: (dt) => {
        left -= dt; tick -= dt; if (left < 12 && tick < 0) { tick = 1; G.sound.click(); G.rumble(0.12, 0.25, 90); } this.hud({ title: 'Ahead of the cart', text: `${Math.round(P.pos.distanceTo(bed))} m · the cart is ${Math.ceil(left)} s away`, frac: left / LIMIT, tone: left < 22 ? 'warn' : null });
        if (left <= 0) { this.end({ notice: 'served' }); G.sour(c, 0.5); G.panel('The leads behind Gearwright Hall', 'Too late', L.late, [['Go down', () => this._down()]]); }
      },
      prompt: (p) => (p.distanceTo(bed) < 2.4 ? { label: 'Tell Corra', act: () => { this.end({ notice: 'ahead' }); G.bond(c, 3, 'scene'); G.panel(c.name, 'On the leads, with a blanket and a kettle', L.told, [['Take the other end of the blanket', () => this._down()]]); } } : null),
      stop: () => G.later(400, drop),
    };
  }

  /** The clock on Clockmaker Court, stuck at twenty to, in a gale. */
  _clock(beat, L) {
    const G = this.G, P = G.player, spot = this.at([6, 0, -0.9]); let gust = 6, blow = 0, cold = 170, wound = 0, tick = 0; G.toast(L.start); this.world.stormy = true;
    this.run = {
      beat, name: 'The clock', mark: spot, task: 'Climb Clockmaker Court in the storm and free the hand of the clock.',
      update: (dt) => {
        cold -= dt; gust -= dt; const p = P.pos, M = P.move, near = p.distanceTo(spot) < 2, H = near && G.input.interactHeld && P.state === 'free';
        if (gust < 1.1 && !this.run.said) { this.run.said = 1; G.sound.fx?.('awning', { gain: 0.9 }); G.rumble(0.05, 0.3, 500); }
        if (gust <= 0) { blow = 1.5; gust = 6.5 + Math.random() * 2.5; this.run.said = 0; G.rumble(0.5, 0.6, 900); }
        if (blow > 0) { blow -= dt; if (M.high && P.state === 'free' && P.moving === 2 && M.help !== 'lots') { M.slow = 0.3; const s = 1.1 * dt, x = p.x + s, z = p.z + s * 0.5; if (!this.F.wall(x, z, p.y) && p.y - this.F.floor(x, z, p.y) < 0.4) { p.x = x; p.z = z; } } }
        wound = Math.max(0, Math.min(1, wound + (H ? dt / 4.5 : -dt * 0.08))); tick -= dt; if (H && tick < 0) { tick = 0.3 - 0.15 * wound; G.sound.click(); G.rumble(0.2 + 0.5 * wound, 0.3, 200); }
        const key = G.input.label('act');
        this.hud(near ? { title: H ? 'It’s giving' : `Hold ${key} to free the hand`, text: H ? 'Don’t look down' : 'Ice, mostly', frac: wound } : { title: blow > 0 ? 'Hold still!' : gust < 1.1 ? 'Here it comes' : 'The storm', text: blow > 0 || gust < 1.1 ? 'It’ll have you if you run' : `Your fingers have ${Math.ceil(cold)} s in them`, frac: cold / 170, tone: blow > 0 || gust < 1.1 || cold < 35 ? 'warn' : null });
        if (wound >= 1) { this.end({ clock: 'struck' }); const c = G.campaign.c('ione'); if (c && !c.stopped) G.bond(c, 3, 'scene'); G.sound.bell(8); G.rumble(0.8, 0.6, 1600); this.world.flare = 1.2; G.panel('Clockmaker Court', 'Twenty to nine', L.struck, [['Hold on to the chimney', () => this._down()]]); } else if (cold <= 0) { this.end({ clock: 'stuck' }); G.panel('Clockmaker Court', 'Still twenty to', L.stuck, [['Go home', () => this._down()]]); }
      },
      prompt: (p) => (p.distanceTo(spot) < 2 ? { label: 'Hold to free the hand', act: () => {} } : null), stop: () => { this.world.stormy = false; },
    };
  }
}
const UP = V(0, 1, 0);
