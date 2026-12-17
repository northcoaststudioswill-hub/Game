// Starhaven 3D bow feel: the draw (fast off the rest, heavy at the end, full in the same time as before), the bow in her
// left fist and the string in her right hand, the arrow leaving from the string, an arrow that lands where the reticle
// sits (on a wolf, on the ground) and stops in a trunk, the reticle warming on a target, striking to loose while
// staying on the mark, a cut straight into the bow, a roll out of the draw that keeps the arrow on the string, the bow
// down into paint, the knives put away at her back while the bow is up, and all of it again in a later outfit.
// Usage: node starhaven/three/tests/feel-bow.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/feel-bow'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a);
  const shot = n => page.screenshot({ path: `${out}/${n}.png` });
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f)) return true; await page.waitForTimeout(150); } return false; };
  const check = (name, ok, info) => console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${info !== undefined ? ' ' + JSON.stringify(info) : ''}`);
  await ev(() => { SH.test.auto = true; SH.test.hold = 30; SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.start(); });
  await until(() => SH.story.ready, 60000);
  // helpers in the page: put her in the open wood, measure her hands against the bow, aim the view at a point
  await ev(() => {
    const T = SH.test; T.fb = {};
    T.fb.place = () => { SH.test.frozen = true; SH.flags.invulnerable = 1; SH.flags.armed = 1; SH.flags.wolvesAwake = 1; const p = SH.actors.player; const z = SH.world.roadZ(84); p.pos.set(84, SH.world.height(84, z), z); p.yaw = Math.PI / 2; p.state = 'free'; p.nockT = 0; p.cool = 0;
      for (const w of SH.actors.wolves) { w.pos.set(40, 0, 40); w.aggro = false; w.hp = 99; w.state = 'idle'; } SH.cam.lock = null; SH.input.held = {}; SH.cam.snapBehind(); SH.cam.revealK = 0; SH.test.step(30); SH.cam.revealK = 0; };
    T.fb.hands = () => { const p = SH.actors.player, J = p.fig.J, V = () => new THREE.Vector3(), H = p.fig.H, r = H * 0.42; if (J.bowM.parent !== J.gripL) return { inHand: false };
      const gl = V().setFromMatrixPosition(J.gripL.matrixWorld), gr = V().setFromMatrixPosition(J.gripR.matrixWorld), ps = J.bowM.userData.str.geometry.attributes.position;
      const nock = V().set(ps.getX(1), ps.getY(1), ps.getZ(1)).applyMatrix4(J.bowM.matrixWorld), grip = V().set(-r * 0.78 + r, 0, 0).applyMatrix4(J.bowM.matrixWorld);
      return { inHand: true, grip: +grip.distanceTo(gl).toFixed(3), string: +nock.distanceTo(gr).toFixed(3), knives: (J.daggers || []).map(d => d.parent === J.hips ? 'back' : d.parent === J.gripR || d.parent === J.gripL ? 'hand' : '?') }; };
    T.fb.aimAt = (x, y, z) => { const c = SH.gfx.camera, v = new THREE.Vector3(); for (let i = 0; i < 40; i++) { SH.cam.sinceLook = 0; SH.test.step(1); v.set(x, y, z).project(c); if (Math.abs(v.x) < 0.004 && Math.abs(v.y) < 0.006) break; SH.cam.yaw -= v.x * 0.35; SH.cam.pitch -= v.y * 0.25; } return { x: +v.x.toFixed(3), y: +v.y.toFixed(3) }; };
  });

  // ---- the draw: quick to half, the second half heavier, full in about the time a steady pull took
  const draw = await ev(() => { SH.test.fb.place(); const p = SH.actors.player; SH.input.held.bow = true; SH.test.step(1); const T = SH.T.bowDraw; let t = 0, half = 0, full = 0;
    while (t < 2 && p.draw < 1) { SH.test.step(1); t += 1 / 60; if (!half && p.draw >= 0.5) half = t; } full = t; return { half: +half.toFixed(3), full: +full.toFixed(3), T, state: p.state }; });
  check('draw: full in about the old time', draw.state === 'bow' && Math.abs(draw.full - draw.T) < draw.T * 0.12, draw);
  check('draw: the first half comes faster than the second', draw.half < draw.full * 0.45, draw);
  await ev(() => { SH.test.step(6); SH.test.render(); }); await shot('01-full-draw');
  const hands = await ev(() => SH.test.fb.hands());
  check('full draw: the grip in her left fist', hands.inHand && hands.grip < 0.03, hands);
  check('full draw: the string in her right hand', hands.inHand && hands.string < 0.09, hands);
  check('drawn, armed: both knives put away at her back', hands.knives && hands.knives.length === 2 && hands.knives.every(k => k === 'back'), hands);
  // the arrow leaves from the string, not from her chest
  const leave = await ev(() => { const p = SH.actors.player, J = p.fig.J, nk = new THREE.Vector3().setFromMatrixPosition(J.nocked.matrixWorld), n0 = SH.actors.arrows.length; SH.input.held.bow = false; SH.test.step(1);
    const a = SH.actors.arrows[SH.actors.arrows.length - 1], back = a.pos.clone().addScaledVector(a.vel.clone().normalize(), -0.45 - a.vel.length() / 60); return { fired: SH.actors.arrows.length > n0, d: +back.distanceTo(nk).toFixed(3), full: a.full, state: p.state }; });
  check('loose: the arrow leaves from the string at full draw', leave.fired && leave.full && leave.d < 0.3, leave);
  await ev(() => { SH.test.step(2); SH.test.render(); }); await shot('02-loose');

  // ---- free aim at a wolf 18 m off: the reticle warms on it, and the arrow goes in
  const wolfShot = await ev(() => { SH.test.fb.place(); const p = SH.actors.player, w = SH.actors.wolves[0]; w.pos.set(p.pos.x + 18, SH.world.height(p.pos.x + 18, p.pos.z + 2), p.pos.z + 2); w.state = 'idle'; w.aggro = false; w.hp = 99;
    SH.input.held.bow = true; SH.test.step(70); const aim = SH.test.fb.aimAt(w.pos.x, w.pos.y + (w.aimY != null ? w.aimY : 0.5), w.pos.z); SH.test.step(2); SH.test.render();
    const ray = SH.actors.aimRay(45); return { aim, onWolf: ray.e === w, warm: document.body.classList.contains('ontarget'), hp0: w.hp }; });
  await shot('03-on-target');
  check('reticle: warms on a wolf in its middle', wolfShot.onWolf && wolfShot.warm, wolfShot);
  const wolfHit = await ev(() => { const w = SH.actors.wolves[0]; SH.input.held.bow = false; SH.test.step(1); for (let i = 0; i < 90 && SH.actors.arrows.some(a => !a.dead); i++) SH.test.step(1); return { hp: w.hp, stuck: (w.stuck || []).length }; });
  check('free aim: the arrow lands in the wolf under the reticle', wolfHit.hp < wolfShot.hp0 && wolfHit.stuck > 0, wolfHit);

  // ---- free aim at the snow 25 m off: it lands near where the reticle sat
  const ground = await ev(() => { SH.test.fb.place(); const p = SH.actors.player, gx = p.pos.x + 25, gz = p.pos.z - 1.5, gy = SH.world.height(gx, gz);
    SH.input.held.bow = true; SH.test.step(70); const aim = SH.test.fb.aimAt(gx, gy + 0.02, gz); const r = SH.actors.aimRay(); SH.input.held.bow = false; SH.test.step(1); const a = SH.actors.arrows[SH.actors.arrows.length - 1];
    for (let i = 0; i < 120 && !a.dead; i++) SH.test.step(1); return { aim, reticle: [+r.at.x.toFixed(2), +r.at.z.toFixed(2)], landed: [+a.pos.x.toFixed(2), +a.pos.z.toFixed(2)], miss: +Math.hypot(a.pos.x - r.at.x, a.pos.z - r.at.z).toFixed(2), stuck: !!a.g.parent }; });
  check('free aim: a full-draw arrow lands where the reticle sat on the ground (25 m)', ground.miss < 1.2 && ground.stuck, ground);
  await ev(() => { SH.test.render(); }); await shot('04-in-the-snow');

  // ---- a trunk stops it: no arrow passes through a tree
  const trunk = await ev(() => { SH.test.fb.place(); const p = SH.actors.player; let best = null, bd = 1e9;
    for (const c of SH.world.colliders) { if (c.box || c.off || c.noCam || !c.r) continue; const d = Math.hypot(c.x - p.pos.x, c.z - p.pos.z); if (d > 5 && d < 14 && d < bd && c.r > 0.15) { bd = d; best = c; } }
    if (!best) return { none: true }; SH.input.held.bow = true; SH.test.step(70); const ty = SH.world.height(best.x, best.z) + 1.3; SH.test.fb.aimAt(best.x, ty, best.z); SH.input.held.bow = false; SH.test.step(1);
    const a = SH.actors.arrows[SH.actors.arrows.length - 1]; for (let i = 0; i < 90 && !a.dead; i++) SH.test.step(1);
    const d = Math.hypot(a.pos.x - best.x, a.pos.z - best.z); return { r: best.r, d: +d.toFixed(2), stuck: !!a.g.parent, dead: a.dead, beyond: (a.pos.x - p.pos.x) * (best.x - p.pos.x) + (a.pos.z - p.pos.z) * (best.z - p.pos.z) > bd * bd + 1 }; });
  check('a trunk stops the arrow, which stays in it', trunk.none || (trunk.dead && trunk.stuck && trunk.d < trunk.r + 0.5 && !trunk.beyond), trunk);
  await ev(() => { SH.test.render(); }); await shot('05-in-the-trunk');

  // ---- strike while drawn: loose, stay on the mark, the next arrow comes up after the nock
  const chain = await ev(() => { SH.test.fb.place(); const p = SH.actors.player, n0 = SH.actors.arrows.length; SH.input.held.bow = true; SH.test.step(40); SH.input.press('attack'); SH.test.step(1);
    const after = { state: p.state, fired: SH.actors.arrows.length - n0, draw: p.draw }; SH.test.step(Math.ceil(SH.T.nock * 60) + 30); const later = { state: p.state, draw: +p.draw.toFixed(2) };
    SH.input.press('attack'); SH.test.step(1); const again = SH.actors.arrows.length - n0; SH.input.held.bow = false; SH.test.step(2); return { after, later, again }; });
  check('strike while drawn: looses and keeps aiming', chain.after.state === 'bow' && chain.after.fired === 1 && chain.after.draw === 0, chain);
  check('strike while drawn: draws the next arrow and looses again', chain.later.state === 'bow' && chain.later.draw > 0.3 && chain.again === 2, chain);

  // ---- a cut straight into the bow, once the cut has landed
  const cutBow = await ev(() => { SH.test.fb.place(); const p = SH.actors.player; SH.input.press('attack'); SH.test.step(2); const s0 = p.state; SH.input.held.bow = true; let at = null;
    for (let i = 0; i < 40; i++) { const k = p.k; SH.test.step(1); if (p.state === 'bow') { at = +k.toFixed(2); break; } } const r = { s0, state: p.state, at }; SH.test.step(3); r.hands = SH.test.fb.hands(); SH.input.held.bow = false; SH.test.step(2); return r; });
  check('a cut flows into the bow before its recovery ends', cutBow.s0 === 'attack' && cutBow.state === 'bow' && cutBow.at !== null && cutBow.at < 0.95, cutBow);
  check('out of the cut: the knives go away, the bow comes to her fist', cutBow.hands.inHand && cutBow.hands.knives.every(k => k === 'back'), cutBow.hands);

  // ---- a roll out of a full draw keeps the arrow on the string
  const rollBow = await ev(() => { SH.test.fb.place(); const p = SH.actors.player; SH.input.held.bow = true; SH.test.step(60); const d0 = p.draw; SH.input.press('dodge'); SH.test.step(1); const s1 = p.state;
    for (let i = 0; i < 120 && p.state === 'roll'; i++) SH.test.step(1); SH.test.step(2); const r = { d0, s1, state: p.state, draw: +p.draw.toFixed(2) }; SH.input.held.bow = false; SH.test.step(2); return r; });
  check('bow into a roll, and back up with the arrow still partly drawn', rollBow.s1 === 'roll' && rollBow.state === 'bow' && rollBow.draw >= 0.5, rollBow);

  // ---- a later outfit (the Tide's Bay, dusk colours): the same hands on the same bow, then the bow down into paint
  await ev(() => { SH.test.frozen = false; SH.story.jumpTide(); });
  await until(() => SH.story.ready && !SH.story.busy && SH.actors.player.state === 'free' && SH.actors.player.control, 90000);
  const tide = await ev(() => { SH.test.frozen = true; SH.flags.invulnerable = 1; const p = SH.actors.player; p.ink = SH.T.inkMax; p.nockT = 0; SH.input.held = {}; SH.cam.lock = null; SH.cam.snapBehind(); SH.test.step(10);
    SH.input.held.bow = true; SH.test.step(70); SH.test.render(); const h = SH.test.fb.hands(); return { state: p.state, h, canPaint: SH.flags.canPaint }; });
  await shot('06-tide-full-draw');
  check('later outfit: the grip in her fist and the string in her hand', tide.state === 'bow' && tide.h.inHand && tide.h.grip < 0.03 && tide.h.string < 0.09, tide);
  const paint = await ev(() => { const p = SH.actors.player, n0 = SH.actors.arrows.length; SH.input.press('paint'); SH.test.step(1); const r = { state: p.state, loosed: SH.actors.arrows.length - n0 }; SH.input.held.bow = false; SH.test.step(40); r.after = p.state; return r; });
  check('bow down into paint, without loosing', paint.state === 'paint' && paint.loosed === 0, paint);

  check('no page errors', errs.length === 0, errs.slice(0, 4));
  await b.close();
})();
