// The island at the page's far middle, and what stands on it: the ground of the fight with the Corrected
// (drafts/corrected.js), and what is there when it is over.
//
// The Draft decides what to do; this does it to the page: rubs squares out (never the last way off one, never without a
// second and a half of grey), rules walls up (never through him) and lets them go again. Off the island it lets him be.

import * as THREE from 'three';
import { clamp, clamp01, smoothstep } from '../../../core/math.js';
import { FLAGS, RESTS } from '../../plan.js';
import { LEVEL, ISLE, cellAt, cellPos } from './plan.js';
import { Wash, Strokes, PAPER, SHADE, INK, PENCIL, TERRA } from './drawing.js';
import { Corrected } from '../../../drafts/corrected.js';
import { figure, figureStone, FIG_H, FIG_STEPS, FIG_R } from './figure.js';

const WALLS = 6, WALL_H = 2.05, WARN = 1.5, OUT_FOR = 15, MAX_OUT = 8, WALL_FOR = 9, P0 = 8, KEY = 'unwritten.low.blank';     // walls use the wash's parts 8..13

export class Fight {
  constructor(site) {
    this.site = site; this.page = site.page; this.level = LEVEL; this.out = []; this.walls = []; this.boss = null; this.done = false; this.revealT = -1; this.on = false; this.t = 0;
    for (let i = 0; i < WALLS; i++) this.walls.push(this._wall(i));
  }
  build(washMat, inkMat) {
    const S = this.site, e = new THREE.BufferGeometry(); this.wallMesh = S.mesh(e, washMat, { name: 'blank-walls' }); this.wallInk = S.mesh(e, inkMat, { cast: false, name: 'blank-walls-ink' }); this.wallInk.renderOrder = 2; this.wallMesh.visible = this.wallInk.visible = false; this.wallMesh.frustumCulled = this.wallInk.frustumCulled = false;
  }
  register(game) {
    this.game = game; const D = game.drafts;
    if (this.site.has(FLAGS.blank)) { this._finished(true); return; }
    if (!D) return;
    this.arena = { x: ISLE.x, z: ISLE.z, r: 12.4 };
    this.boss = D.spawn({ make: (d, x, z, id) => new Corrected(d, x, z, id, this), x: ISLE.x, z: ISLE.z, y: LEVEL, arena: this.arena, wake: -0.8, respawn: false });
  }
  // ---------------------------------------------------------------- how far he has got with it
  // what it gave up it does not get back because he came apart: kept till he rests anywhere but here, or it is finished
  _mark() { let n = 0; for (const id in RESTS) if (id !== 'blank') try { n += JSON.parse(localStorage.getItem('unwritten.low.rest.' + id) || '{}').n || 0; } catch (e) { /* none saved */ } return n; }
  /** How many of its tries it has given up already: 0, 1 or 2. */
  kept() { let k = this._kept; if (k === undefined) { k = null; try { k = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* none saved */ } this._kept = k; } return k && k.m === this._mark() ? k.p : 0; }
  _keep(p) { this._kept = p ? { p, m: this._mark() } : null; try { if (p) localStorage.setItem(KEY, JSON.stringify(this._kept)); else localStorage.removeItem(KEY); } catch (e) { /* storage unavailable */ } }
  get busy() { const b = this.boss; return !!b && b.alive && b.mode !== 'still' && b.away < 6; }

  // ---------------------------------------------------------------- what the Draft asks of its ground
  solid(x, z) { return this.page.solid(x, z); }
  off(p) { return Math.hypot(p.x - ISLE.x, p.z - ISLE.z) > ISLE.r + 0.6 || Math.abs(p.y - LEVEL) > 7; }
  middle() { return ISLE; }
  /** Somewhere whole between near and far metres from him. */
  spot(p, near, far) { let best = null, bs = -1; for (const c of this.page.cells) { if (!c.on || this.page.out(c.i, c.j) || c.warnTo) continue; const q = cellPos(c.i, c.j); if (Math.hypot(q.x - ISLE.x, q.z - ISLE.z) > 11.5) continue; const d = Math.hypot(q.x - p.x, q.z - p.z), s = -Math.abs(clamp(d, near, far) - d) + Math.random(); if (!best || s > bs) { bs = s; best = q; } } return best; }
  /** Where the page sets him down again in the middle of it: whole ground, well in from the edge and well off from the Draft. */
  haven(p) {
    const b = this.boss; let best = null, bs = -1e9;
    for (const c of this.page.cells) { if (!c.on || this.page.out(c.i, c.j) || c.warnTo) continue; const q = cellPos(c.i, c.j), r = Math.hypot(q.x - ISLE.x, q.z - ISLE.z), n = this.page.solid(q.x, q.z); const s = -Math.hypot(q.x - p.x, q.z - p.z) - 2.5 * Math.max(0, r - 9.5) - 3 * Math.max(0, 5.5 - Math.hypot(q.x - b.pos.x, q.z - b.pos.z)) - (n < 2 ? 3 : 0); if (s > bs) { bs = s; best = q; } }
    return best;
  }
  /** A blow does not put him over an edge: it leaves him on it. Only what he does himself, or the ground going, does that. */
  _railed(p) {
    const k = this.game.drafts.kb, l = Math.hypot(k.x, k.z); if (l < 0.3 || this.page.solid(p.x, p.z) < 0.05) return; const T = 1 / 7;
    for (let t = 1; t > 0.05; t -= 0.2) if (this.page.solid(p.x + k.x * T * t, p.z + k.z * T * t) > 0.45) { if (t < 1) k.multiplyScalar(t); return; } k.multiplyScalar(0.02);
  }
  /** A place at the island's edge square to `yaw` from him: where a second line is ruled from. */
  side(p, yaw) { for (const s of Math.random() < 0.5 ? [1, -1] : [-1, 1]) for (const l of [6.5, 5, 3.8]) { const x = p.x + Math.cos(yaw) * s * l, z = p.z - Math.sin(yaw) * s * l; if (Math.hypot(x - ISLE.x, z - ISLE.z) < ISLE.r - 0.5) return { x, z }; } return { x: ISLE.x, z: ISLE.z }; }
  woke() {
    this.on = true; const S = this.site, k = this.boss.phase; S.keepers && S.keepers.lie(true); if (k === 1) this._cross = 4.2;
    if (k && k < 2) S.toast('Two of them', '<i>It gets up again, with one try fewer than it had. The one it gave up has not come back.</i>', 6);
    if (this.game && this.game.drafts) this.game.drafts.note('corrected');
    if (!S.has('lowBlankMet')) { S.flag('lowBlankMet'); S.toast('Tried again', '<i>It gets up as one figure, and then as another in the same place, and then a third. Only one of them is ever inked.</i><br><small>When it strikes, look for the next one. A line of yours through it holds it still. If it goes off to draw itself again, the ray stops it.</small>', 9); }
  }
  /** The heel of its hand: some squares under and about him go. */
  rub(b, p) {
    const P = this.page, me = cellAt(p.x, p.z), own = cellAt(b.pos.x, b.pos.z), n = b.phase ? 4 : 3, want = [];
    while (this.out.length + n > MAX_OUT) { const o = this.out.find((q) => !q.keep); if (!o) break; this._back(o); }
    const c = P.cells.filter((q) => q.on && !P.out(q.i, q.j) && !(Math.abs(q.i - own.i) <= 0 && Math.abs(q.j - own.j) <= 0)).map((q) => ({ q, d: Math.hypot(q.i - me.i, q.j - me.j) + Math.random() * 0.9 })).sort((a, z) => a.d - z.d);
    for (const { q } of c) { if (want.length >= n) break; want.push(q); if (!this._joined(want)) want.pop(); }
    for (const q of want) { P.warn(q.i, q.j, 1); this.out.push({ q, t: 0, gone: false, keep: false }); }
  }
  /** Would the rest of the island still hang together without these? */
  _joined(list) {
    const P = this.page, ok = (q) => q && q.on && !P.out(q.i, q.j) && !q.warnTo && !list.includes(q), all = P.cells.filter(ok); if (all.length < 24) return false;
    const seen = new Set([all[0]]), st = [all[0]]; while (st.length) { const q = st.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = P.cell(q.i + a, q.j + b); if (ok(m) && !seen.has(m)) { seen.add(m); st.push(m); } } } return seen.size === all.length;
  }
  _back(o) { this.page.warn(o.q.i, o.q.j, 0); this.page.rub(o.q.i, o.q.j, false); this.out.splice(this.out.indexOf(o), 1); }

  /** Two walls either side of the line from it to him. */
  lane(b, p, yaw) {
    this._letGo(); const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = fz, rz = -fx, W = new Wash(), K = new Strokes(17); let i = 0;
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const w = this.walls[i++], a = 2.6 + k * 3.3 + (s > 0 ? 0.7 : 0), l = 1.45, x = b.pos.x + fx * (a + l) + rx * s * 2.5, z = b.pos.z + fz * (a + l) + rz * s * 2.5;
      if (Math.hypot(x - ISLE.x, z - ISLE.z) > ISLE.r - 0.8 || this.page.solid(x, z) < 0.1 || Math.hypot(x - ISLE.x, z - ISLE.z) + l > ISLE.r + 1.2) { w.state = 0; continue; }
      w.at(x, z, yaw, l); w.state = 1; w.t = -k * 0.08; w.hp = 3; const y0 = LEVEL, h = WALL_H + (k === 1 ? 0.12 : 0);
      W.box(x, z, 0.14, l, yaw, y0 - 0.1, y0 + h, k === 1 ? SHADE : PAPER, (_, y) => -1.15 * (y - y0) / h, { part: P0 + w.i, cut: 2 });
      const c = (u, v, y) => [x + rx * u + fx * v, y0 + y, z + rz * u + fz * v]; for (const u of [-0.14, 0.14]) { K.line(c(u, -l, 0.04), c(u, l, 0.04), INK, 0.045, { over: 0.5, twice: true }); K.line(c(u, -l, h), c(u, l, h), PENCIL, 0.03, { over: 0.35 }); } for (const v of [-l, l]) K.line(c(0, v, 0), c(0, v, h), PENCIL, 0.03, { over: 0.2 }); K.line(c(0, -l, 0.05), c(0, l, h), TERRA, 0.018, { over: 0 });
    }
    if (!W.i.length) { this.wallMesh.visible = this.wallInk.visible = false; return; }
    this.wallMesh.geometry.dispose(); this.wallMesh.geometry = W.geometry(); this.wallInk.geometry.dispose(); this.wallInk.geometry = K.geometry(); this.wallInkN = this.wallInk.geometry.index.count; this.wallMesh.visible = this.wallInk.visible = true;
    for (const w of this.walls) this.site.U.uFill.value[P0 + w.i] = -1; this.site.game.sound.scratch(b.pos, 1);
  }
  _wall(i) {
    const F = this, w = { i, state: 0, t: 0, hp: 0, x: 0, z: 0, yaw: 0, l: 1.4, shape: null,       // 0 none, 1 ruled, 2 up, 3 going
      at(x, z, yaw, l) { w.x = x; w.z = z; w.yaw = yaw; w.l = l; } };
    // what blows look for (main.js tests game.cairns): there only while it stands, and the nearest of it to him
    const near = (k) => { const p = F.game.controller.pos, fx = Math.sin(w.yaw), fz = Math.cos(w.yaw), a = clamp((p.x - w.x) * fx + (p.z - w.z) * fz, -w.l, w.l); return k ? w.z + fz * a : w.x + fx * a; };
    w.proxy = { name: 'blank-wall', group: new THREE.Group(), attention: { enabled: false }, mode: null, update() {}, get x() { return near(0); }, get z() { return near(1); }, get y0() { return LEVEL; }, get top() { return LEVEL + WALL_H; }, get state() { return w.state === 2 ? 'standing' : 'down'; },
      strike(p, dx, dz, power, ray) {
        if (w.state !== 2) return false; const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw), a = (p.x - w.x) * fx + (p.z - w.z) * fz, b = (p.x - w.x) * fz - (p.z - w.z) * fx; if (Math.abs(a) > w.l + 0.3 || Math.abs(b) > 0.5 || p.y > LEVEL + WALL_H + 0.4) return false;
        w.hp -= ray ? 2 : power; F.game.sound.ink(p, !!ray); F.site.U.uFill.value[P0 + w.i] -= 0.35; if (w.hp <= 0) { w.state = 3; w.t = 0; F._down(w); F.game.sound.unmake(p); } return true; } };
    return w;
  }
  _down(w) { if (w.shape) { const L = this.site.world.collision.shapes, i = L.indexOf(w.shape); if (i >= 0) L.splice(i, 1); w.shape = null; } }
  _letGo() { for (const w of this.walls) { if (w.state) { this._down(w); w.state = 0; } } }
  drop() { for (const w of this.walls) if (w.state === 1) w.state = 3, w.t = 0; }

  gave(phase) {
    this._keep(phase);
    const S = this.site, D = this.game.drafts, b = this.boss; for (const w of this.walls) if (w.state) { this._down(w); w.state = 3; w.t = 0; }
    for (const o of [...this.out]) this._back(o); D.rules.clear();
    const q = this.spot(b.pos, 3, 4) || ISLE; D.kept.push({ x: q.x, y: LEVEL, z: q.z, t: 0, seed: 91 + phase, got: -1 });
    if (phase === 1) { S.toast('One given up', '<i>It rubs one of itself out for good, and starts on the page.</i>', 5); this._cross = 1.2; }
  }
  still() { const W = this.game.writing; if (W) W.light = Math.max(W.light, 0.75); this.site.toast('The last try', '<i>It has stopped correcting itself. It stands there with one arm not done, and it does not come at you.</i><br><small>One line through it would finish it.</small>', 9); }
  /** It lay down again: the page is put back. */
  clear() { for (const o of [...this.out]) this._back(o); this.page.whole(); this._letGo(); this._cross = 0; if (this.wallMesh) this.wallMesh.visible = this.wallInk.visible = false; if (this.game && this.game.drafts) this.game.drafts.rules.clear(); this.on = false; this.site.keepers && this.site.keepers.lie(false); }
  reset() {
    const b = this.boss; if (!b || this.done || b.mode === 'finished' || (b.phase === 2 && this.kept() === 2)) return;
    this.clear(); if (b.mode !== 'sketch') { b._drop(); for (const t of b.tries) t.go = null; b.start(); b.pos.x = b.home.x; b.pos.z = b.home.z; b.mend(); b.ink = 0; b.erase = 1; b.mode = 'sketch'; b.t = 0; this.arena && (this.boss.arena.alarm = 0); }
  }

  // ---------------------------------------------------------------- finished
  felled() { this._keep(0); this.clear(); this.on = false; this.done = true; this.revealT = 0; this.site.flag(FLAGS.blank); this._stone(); this.fig.geometry.setDrawRange(0, 0); this.page.close(false); }
  _stone() {
    if (this.fig) return; const S = this.site, W = S.world, g = figure(W.strata, ISLE.x, LEVEL, ISLE.z, 0, 1); this.fig = S.mesh(g, figureStone(W), { name: 'blank-figure' }); this.figN = g.index.count; S.farFigure && S.farFigure();
  }
  /** To be walked round, and stepped up on. */
  _solid() {
    if (this.solidUp) return; this.solidUp = true; const C = this.site.world.collision, at = { x: ISLE.x, z: ISLE.z, y0: LEVEL - 1, climbable: false, tag: 'blank' };
    for (const [r, h] of FIG_STEPS) C.addCylinder({ ...at, r, y1: LEVEL + h }); C.addCylinder({ ...at, r: FIG_R, y1: LEVEL + FIG_H, walkable: false });
  }
  _finished(now) { this.done = true; this._stone(); this._solid(); this.page.close(now); this.revealT = -1; }

  update(dt, ctx) {
    const U = this.site.U.uFill.value; this.t += dt;
    if (this.on && this.boss) this._railed(ctx.pos);
    if (this._cross > 0 && (this._cross -= dt) <= 0) { const b = cellAt(this.boss.pos.x, this.boss.pos.z); for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { if (i === b.i && j === b.j) continue; const q = this.page.cell(i, j); if (this.page.out(i, j)) continue; this.page.warn(i, j, 1); this.out.push({ q, t: -0.6, gone: false, keep: true }); } this.game.sound.scratch(this.boss.pos, 5); }
    for (const o of [...this.out]) {
      o.t += dt; if (!o.gone && o.t > WARN) { o.gone = true; this.page.rub(o.q.i, o.q.j, true); this.page.warn(o.q.i, o.q.j, 0); this.game.sound.smudge(_v.set(cellPos(o.q.i, o.q.j).x, LEVEL, cellPos(o.q.i, o.q.j).z)); }
      else if (o.gone && !o.keep && o.t > OUT_FOR) this._back(o);
    }
    let up = false;
    for (const w of this.walls) {
      if (!w.state) continue; up = true; w.t += dt; const k = P0 + w.i;
      if (w.state === 1) { U[k] = -1; if (w.t > 0.95) { w.state = 2; w.t = 0; this.game.sound.scratch(_v.set(w.x, LEVEL, w.z), 2); } }
      else if (w.state === 2) {
        U[k] = Math.min(U[k] + dt * 7, w.hp < 3 ? 1.4 : 2.1);
        if (!w.shape) { const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw), p = ctx.pos, a = (p.x - w.x) * fx + (p.z - w.z) * fz, b = (p.x - w.x) * fz - (p.z - w.z) * fx; if (Math.abs(a) > w.l + 0.4 || Math.abs(b) > 0.55) w.shape = this.site.world.collision.addBox({ x: w.x, z: w.z, hx: 0.14, hz: w.l, yaw: w.yaw, y0: LEVEL - 1, y1: LEVEL + WALL_H, blocksCamera: false, tag: 'blank-wall' }); }
        if (w.t > WALL_FOR) { w.state = 3; w.t = 0; this._down(w); }
      } else { U[k] = Math.max(-1, U[k] - dt * 4.5); if (w.t > 0.8) w.state = 0; }
    }
    if (this.wallMesh.visible) { const r = this.walls.reduce((m, w) => Math.max(m, w.state === 1 ? clamp01(w.t / 0.6) : w.state === 2 ? 1 : w.state === 3 ? 1 - clamp01(w.t / 0.8) : 0), 0); this.wallInk.geometry.setDrawRange(0, Math.floor(this.wallInkN / 3 * r) * 3); if (!up) this.wallMesh.visible = this.wallInk.visible = false; }
    if ((this._en = (this._en || 0) - dt) <= 0) { this._en = 0.5; const g = this.game; if (this.on && Array.isArray(g.cairns)) for (const w of this.walls) if (!g.cairns.includes(w.proxy)) g.cairns.push(w.proxy); if (!this.on && g.cairns) for (const w of this.walls) { const i = g.cairns.indexOf(w.proxy); if (i >= 0) g.cairns.splice(i, 1); } }
    if (this.revealT >= 0) this._reveal(dt);
  }
  /** The ink comes off, from the feet; then it is drawn again on its squares, at the size they were ruled for, in stone. */
  _reveal(dt) {
    const b = this.boss, g = this.game, D = g.drafts, c = g.controller, t0 = this.revealT; this.revealT += dt; const t = this.revealT, k = smoothstep(3.0, 7.0, t), at = (s) => t0 < s && t >= s; this.fig.geometry.setDrawRange(0, Math.floor(this.figN / 3 * k) * 3);
    // it wants room: he is leant back out of it before there is anything there
    const dx = c.pos.x - ISLE.x, dz = c.pos.z - ISLE.z, d = Math.hypot(dx, dz) || 1; if (t > 1 && !this.solidUp) { if (d < 4) D.kb.set((dx || 0.1) / d * 3.4, 0, dz / d * 3.4); else if (t > 2.6) this._solid(); }
    if (at(1) && g.rings) g.rings.spawn(_v.set(ISLE.x, LEVEL + 0.05, ISLE.z), _up, 4.2);
    if (Math.floor(t * 4) !== Math.floor(t0 * 4) && t > 3 && t < 7) g.sound.scratch(_v.set(ISLE.x, LEVEL + FIG_H * k, ISLE.z), 2);
    if (at(4.2) && b) { D.despawn(b); this.boss = null; }
    if (at(7.2)) { g.sound.settle(_v.set(ISLE.x, LEVEL, ISLE.z), 5); g.cam.shake = Math.max(g.cam.shake, 0.05); if (g.rings) g.rings.spawn(_v.set(ISLE.x, LEVEL + 0.05, ISLE.z), _up, 6.5); this.site.toast('Finished', 'It took the line. Then it was drawn once more, on the squares that were ruled for it, at the size it was meant for, with both its arms. The page has closed behind you, on the near side.', 10); }
    if (t > 7.4 && this.solidUp) this.revealT = -1;
  }
  /** How far the ink has come off the stone, from the crown down (corrected.js asks). */
  peel() { return this.revealT >= 0 ? smoothstep(1.4, 3.8, this.revealT) : 0; }
}
const _v = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
