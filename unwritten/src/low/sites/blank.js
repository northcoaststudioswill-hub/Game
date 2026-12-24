// The Blank: a page of the Low Country that was never written. The Makers' road comes north to a last line, set in
// stone, and past it the land is paper: ruled, squared up, begun in a dozen places and rubbed out in some.
//
//   blank/plan.js      where everything is, and the page as fields          blank/page.js      the sheet, and what is out of it
//   blank/drawing.js   line and wash: how the drawings are drawn             blank/drawings.js  the drawings
//   blank/written.js   the stone side: the drawing stone (his rest), the kerb
//   blank/flanks.js    what stands off its two sides: where the sheets were made, where the next were to go
//   blank/keepers.js   the Drafts that live on it                            blank/fight.js     the one at its far middle
//   drafts/corrected.js  that one's kind
//
// How it plays: rest at the drawing stone; over the line; the rub lies across the road (a line written over it, or round
// its end on foot); the square; the ring (a line written over it); the island, and what stands on it. Falling into what
// was rubbed out only puts him back at its edge. Once the drawing on the island is finished it stays finished
// (FLAGS.blank), the ring closes on the near side, and the drawing can be seen from half the country.

import { Site } from './site.js';
import { Rest } from '../rest.js';
import { RESTS, FLAGS, lineZ } from '../plan.js';
import { patch, LEVEL, ISLE, BOARD, PEG, HOUSE, inPage, sdGap } from './blank/plan.js';
import { drawingUniforms, Wash, Strokes, washMaterial, strokeMaterial } from './blank/drawing.js';
import { drawings } from './blank/drawings.js';
import { stoneside, boardLines } from './blank/written.js';
import { Page } from './blank/page.js';
import { farPage, farFigure } from './blank/far.js';
import { Keepers } from './blank/keepers.js';
import { Fight } from './blank/fight.js';
import { Studies } from './blank/studies.js';
import { Flanks } from './blank/flanks.js';

/** Where he stands to see what is drawn on the back of the house's front. */
const WHOLE = { x: HOUSE.x + Math.cos(HOUSE.yaw) * -3.95 - Math.sin(HOUSE.yaw) * 1.4, z: HOUSE.z + Math.sin(HOUSE.yaw) * 3.95 - Math.cos(HOUSE.yaw) * 1.4 };

export class Blank extends Site {
  static patches() { return [patch()]; }
  constructor(low, spec) { super(low, spec); this.page = new Page(this); this.boilT = 0; this.taught = 0; this.keepers = new Keepers(this); this.fight = new Fight(this); this.studies = new Studies(this); this.flanks = new Flanks(this); }

  buildFar(group) { farPage(this, group); if (this.has(FLAGS.blank)) this.farFigure(); }
  farFigure() { if (!this._ff) this._ff = farFigure(this); }

  *build(group) {
    const U = this.U = drawingUniforms(this.world, this.game.sunDir), C = this.world.collision;
    yield* this.page.build(group, U);
    const by = yield* stoneside(this, C);
    const W = new Wash(), K = new Strokes(5);
    yield* drawings(W, K, C, this);
    this.wash = this.mesh(yield* W.made(), this.washMat = washMaterial(U), { name: 'blank-wash' }); yield;
    this.ink = this.mesh(yield* K.made(), this.inkMat = strokeMaterial(U), { cast: false, name: 'blank-ink' }); this.ink.renderOrder = 2; yield;
    yield* this.flanks.build();
    const G = new Strokes(9); boardLines(G, by); this.glowMat = strokeMaterial({ ...U, uNight: { value: 0 } }); this.glowLines = this.mesh(G.geometry(), this.glowMat, { cast: false, name: 'blank-board' }); this.glowLines.renderOrder = 2;
    this.fight.build(this.washMat, this.inkMat);
    this.glowMat.uniforms.uGlow = { value: 0 }; this.glowMat.fragmentShader = this.glowMat.fragmentShader.replace('uniform float uNight;', 'uniform float uNight, uGlow;').replace('vC * (1.0 - 0.75 * min(1.0, uNight * 1.8)), a)', 'mix(vec3(0.16, 0.12, 0.09), vC * 1.5, uGlow), a * mix(0.75, 1.0, uGlow))');
    const R = RESTS.blank;
    this.rest = new Rest(this.low, {
      id: 'blank', at: { x: BOARD.x, y: by + 1.0, z: BOARD.z }, respawn: { x: R.x - 0.2, y: this.y(R.x - 0.2, R.z + 0.6), z: R.z + 0.6, yaw: Math.PI }, radius: 2.4,
      prompt: 'Lay a hand on the drawing stone', again: 'Rest',
      first: ['The drawing stone', 'A board of dressed stone, tilted to work at, and the page in front of it. The straightedge is still where it was put down. The lines on the board take the light, all of them that go to one point, and none past it.'],
      rested: ['Rested', 'The lines on the board brighten under his hand.'], woke: ['The drawing stone', 'You come apart, and are drawn again, from the feet up, beside the board.'],
      sound: (S, at, first) => { S.settle(at, first ? 5 : 2); S.scratch(at, 1); },
    });
    this.rest.canRest = () => !this.awake();
  }

  register(I, game) {
    super.register(I, game); this.rest.register(I, game); this.keepers.register(game); this.fight.register(game);
    this.rest.onRest.push(({ reason }) => { if (reason === 'rest') { this.keepers.reset(); this.fight.reset(); this.reward = 0; } });
  }

  update(dt, ctx) {
    const c = ctx.c, p = ctx.pos, g = this.game, W = g.writing; this.night = ctx.night || 0;
    this.boilT += dt; this.U.uBoil.value = Math.floor(this.boilT * 5); this.U.uNight.value = this.night;
    const cam = g.camera; if (cam && cam.isPerspectiveCamera) this.U.uPx.value = 1.35 * 2 * Math.tan(cam.fov * Math.PI / 360) / Math.max(400, g.renderer.domElement.height);
    this.page.update(dt); this.fight.update(dt, ctx); this.studies.update(dt, ctx); this.flanks.update(dt, p); this.U.uT.value = this.boilT % 600; this.U.uGust.value = this.low.wild ? this.low.wild.gust : 0; this.keepers.update(dt, ctx); this._landing(dt, p); this.rest.update(dt, ctx); this.glowMat.uniforms.uGlow.value = this.rest.glow * (0.86 + 0.14 * Math.sin(this.boilT * 1.3));
    const ip = inPage(p.x, p.z), on = Math.min(ip.s, ip.o) > 0.4 && Math.abs(p.y - LEVEL) < 9; this.on = on;
    // his light comes back quicker where nothing is written yet, and at the drawing stone once it is lit
    if (W && W.light < 1) W.light = Math.min(1, W.light + dt * (this.rest.lit && Math.hypot(p.x - BOARD.x, p.z - BOARD.z) < 4.5 ? 0.2 : on ? 0.05 : 0));
    if (on) this._onPage(dt, ctx);
    if (this.page.fallen(c)) this._back(c);
  }

  _onPage(dt, ctx) {
    const g = this.game, p = ctx.pos, F = g.player.progress.flags;
    if (!this.has('lowBlankOn')) { this.flag('lowBlankOn'); this.toast('Never written', 'Past the kerb there is no sand and no stone, only the page. Somebody ruled it, and began, and began again.', 7); }
    if (!this.has('lowBlankPeg') && Math.hypot(p.x - PEG.x, p.z - PEG.z) < 1.7) { this.flag('lowBlankPeg'); this.toast('The peg', 'A wooden peg, let in through the page, and a cord still tied to it. Every ruled line on the sheet was struck from here. It was pulled tight so often that it has cut the peg half through.', 8); ctx.sound.knock?.(p); }
    if (!this.has('lowBlankHouse') && Math.hypot(p.x - WHOLE.x, p.z - WHOLE.z) < 1.6) { this.flag('lowBlankHouse'); this.toast('The house, whole', 'On the back of the front, no bigger than two hands, somebody drew all of it: the other three sides, the roof, the way up to the door, and a person standing in it.', 8); }
    // he can always write here, however he came: the page is the place it was learned for
    if (!F.line) g.player.setFlag('line');
    if (this.taught < 1 && sdGap(p.x, p.z) < 3.2) {
      this.taught = 1; const far = Math.hypot(p.x - ISLE.x, p.z - ISLE.z) > ISLE.ring + 6;
      if (!F.wrote && !(g.writing && g.writing.laid) || !this.has('lowBlankRub')) { this.flag('lowBlankRub'); this.toast(far ? 'Rubbed out' : 'Out, all round', `<i>${far ? 'The page has been rubbed right through, all the way across the road. It gives out before it gets to the east side.' : 'Nothing joins the round in the middle to the rest of the page.'}</i><br><small>${{ gamepad: 'Press d-pad down to write', touch: 'Tap Write' }[g.input.lastDevice] || 'Press T to write'}, look across, and strike to lay the line. Then walk it.</small>`, 9); }
    }
  }

  /** On the landing nobody drew the way to: one kept line, and his light with it. Again after a rest. */
  _landing(dt, p) {
    const D = this.game.drafts, L = this.landing, d = Math.hypot(p.x - L[0], p.z - L[2]); if (!D || this.reward === 2) return;
    if (!this.reward && d < 34) { this.reward = 1; this.kept = { x: L[0], y: L[1], z: L[2], t: 0, seed: 77, got: -1 }; D.kept.push(this.kept); }
    if (this.reward === 1) {
      const k = this.kept; if (k.got >= 0) { this.reward = 2; if (this.game.writing) this.game.writing.light = 1; if (!this.has('lowBlankStair')) { this.flag('lowBlankStair'); this.toast('Drawn first', 'The landing was done before any of the steps were. From up here you can see what the rest of it was for: all of the page, and the one place in it that everything points to.', 8); } }
      else { if (k.t > 8) k.t = 2; if (!D.kept.includes(k)) { if (d < 40) D.kept.push(k); } else if (d > 50) { D.kept.splice(D.kept.indexOf(k), 1); this.reward = 0; } }
    }
  }

  _back(c) {
    const P = this.page, g = this.game, p = P.last; P.falls++;
    // (never stood on the page near here: put here some other way. The nearest whole ground, or the written side)
    if (!P.hasLast || Math.hypot(p.x - c.pos.x, p.z - c.pos.z) > 16) {
      let ok = false; for (let r = 1; r < 9 && !ok; r += 1) for (let a = 0; a < 12 && !ok; a++) { const x = c.pos.x + Math.sin(a * 0.524) * r, z = c.pos.z + Math.cos(a * 0.524) * r; if (P.solid(x, z) > 0.6) { p.set(x, LEVEL, z); ok = true; } }
      if (!ok) { const z = lineZ(c.pos.x) + 2; p.set(c.pos.x, this.y(c.pos.x, z), z); }
    }
    else if (P.solid(p.x, p.z) < 0.4 && !this.fight.busy) { const q = this.fight.spot(p, 0, 2.5) || p; p.x = q.x; p.z = q.z; }
    const hurt = this.fight.busy && Math.hypot(p.x - ISLE.x, p.z - ISLE.z) < ISLE.r + 1; if (hurt) { const q = this.fight.haven(p); if (q) { p.x = q.x; p.z = q.z; } }
    c.teleport(p.x, p.y + 0.1, p.z, c.yaw); if (g.drafts) g.drafts.kb.set(0, 0, 0); g.post.pulse('erase', 0.9); g.sound.smudge(c.pos); g.input.rumble(0.4, 0.3, 160);
    if (hurt) { const H = g.player.health; if (H.current > 9) g.player.damage(8, 'blank'); if (g.drafts) g.drafts.graceT = 1.3; const b = this.fight.boss; if (b && b.mode === 'stalk') b.cd = Math.max(b.cd, 1.1); }
    if (P.falls === 1) this.toast('Not there', 'There is nothing down there to land on. You are drawn again at the edge.', 5);
  }

  awake() { return this.fight.busy || this.keepers.awake; }
  away() { this.keepers.away(); this.fight.reset(); }
  reset() { this.keepers.reset(); this.fight.reset(); }
}
