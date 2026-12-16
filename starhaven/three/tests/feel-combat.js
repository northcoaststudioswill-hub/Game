// Starhaven 3D combat feel: measures what the close-range fighting does, frame by frame (1/60 s steps, the game loop
// frozen). The cut hits what its crescent sweeps over, in the order it sweeps; nothing behind or past its reach; she
// closes the gap to a foe a step out of reach; the stick steers a cut between two foes; a dodge in the swing waits for
// it, a dodge in the wind-up feints; the next cut chains once the last has landed; a cut asked for in a roll comes
// out of it; hitstop, knockback and stagger grow with the weight of the blow; a hit on her stops time too.
// Usage: node starhaven/three/tests/feel-combat.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/feel-combat'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a);
  const shot = n => page.screenshot({ path: `${out}/${n}.png` });
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f)) return true; await page.waitForTimeout(150); } return false; };
  let fails = 0; const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : '')); if (!ok) fails++; };
  await ev(() => { SH.test.auto = true; SH.test.hold = 30; SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.start(); });
  await until(() => SH.story.ready, 60000);
  // the stage: Wren in the wood facing +x, the camera behind her; two wolves held where each check wants them
  await ev(() => {
    SH.test.frozen = true; SH.flags.wolvesAwake = 1; SH.flags.armed = 1; SH.flags.invulnerable = 1;
    const I = SH.input, f0 = I.frame; I.frame = dt => { f0(dt); if (SH.test.stick) { I.move.x = SH.test.stick[0]; I.move.y = SH.test.stick[1]; } };   // a stick the test can hold
    window.FC = {
      reset(wolves) {   // wolves: [[forward, left], ...] in metres from her; the rest sent far away
        const A = SH.actors, p = A.player; SH.test.stick = null; A.hitstop = 0; SH.cam.lock = null;
        p.state = 'free'; p.combo = 0; p.special = null; p.counter = 0; p.cool = 0; p.inv = 0; p.lastDodge = null; p.afterCut = null; p.atkQ = 0; p.queued = false; p.dodgeQ = false;
        p.pos.set(84, 0, SH.world.roadZ(84)); p.pos.y = SH.world.height(p.pos.x, p.pos.z); p.yaw = Math.PI / 2; p.vx = p.vz = 0; SH.cam.yaw = Math.PI / 2; SH.cam.snapBehind();
        A.wolves.forEach((w, i) => { const o = wolves[i]; w.hp = 99; w.dead = false; w.gone = false; w.fled = false; w.boss = false; w.shud = 0;
          if (o) { w.pos.set(p.pos.x + o[0], 0, p.pos.z - o[1]); w.aggro = true; w.state = 'hurt'; w.st = w.t - 10; w.stag = 99; w.kx = w.kz = 0; w.yaw = -Math.PI / 2; }   // held in place: 'hurt' with no throw left
          else { w.pos.set(40 + i * 5, 0, 40); w.aggro = false; w.state = 'prowl'; } });
        SH.test.step(2);
      },
      // run frames until done(), recording the frame each wolf was first hit and the hitstop frames after the first hit
      run(n, done) { const A = SH.actors, hp0 = A.wolves.map(w => w.hp), first = A.wolves.map(() => -1); let stopF = 0, hitF = -1;
        for (let f = 0; f < n; f++) { SH.test.step(1); A.wolves.forEach((w, i) => { if (first[i] < 0 && w.hp < hp0[i]) first[i] = f; }); if (hitF < 0 && first.some(x => x >= 0)) hitF = f; if (hitF >= 0 && A.hitstop > 0) stopF++; if (done && done()) break; }
        return { first, stopF, k: A.player.k, state: A.player.state }; },
    };
  });
  const W = await ev(() => SH.actors.WIN);
  console.log('windows', JSON.stringify(W.cut), JSON.stringify(W.fin));

  // ---- 1. reach and arc: straight ahead in reach hits; behind does not; well past the crescent does not
  let r = await ev(() => { FC.reset([[1.6, 0]]); SH.input.press('attack'); return FC.run(40); });
  check('cut hits a wolf 1.6 m ahead', r.first[0] >= 0, r);
  r = await ev(() => { FC.reset([[-1.3, 0], [0, 4.5]]); SH.cam.lock = null; SH.actors.wolves.forEach(w => { w.noTarget = true; }); SH.input.press('attack'); const q = FC.run(40); SH.actors.wolves.forEach(w => { w.noTarget = false; }); return q; });
  check('cut does not hit behind her, or far off to the side', r.first[0] < 0 && r.first[1] < 0, r);
  r = await ev(() => { FC.reset([[3.4, 0]]); SH.actors.wolves[0].noTarget = true; SH.input.press('attack'); const q = FC.run(40); SH.actors.wolves[0].noTarget = false; return q; });
  check('a cut at nothing does not reach 3.4 m', r.first[0] < 0, r);
  // ---- 2. the hit follows the blade: the first cut sweeps right to left, so a wolf on her right is cut before one on her left
  r = await ev(() => { FC.reset([[1.0, -0.9], [1.0, 0.9]]); SH.actors.wolves.forEach(w => { w.noTarget = true; }); SH.input.press('attack'); const q = FC.run(40); SH.actors.wolves.forEach(w => { w.noTarget = false; }); return q; });
  check('first cut: right side hit before left (sweep order)', r.first[0] >= 0 && r.first[1] >= 0 && r.first[0] < r.first[1], r);
  r = await ev(() => { FC.reset([[1.0, -0.9], [1.0, 0.9]]); const p = SH.actors.player; p.combo = 1; SH.actors.wolves.forEach(w => { w.noTarget = true; }); p.state = 'attack'; p.st = p.t; p.k = 0; p.hit = {}; p.slashed = false; p.arc = null; p.stepK = 0; p.stepD = 0.3; p.dur = 0.42; const q = FC.run(40); SH.actors.wolves.forEach(w => { w.noTarget = false; }); return q; });
  check('second cut: left side hit before right', r.first[0] >= 0 && r.first[1] >= 0 && r.first[1] < r.first[0], r);
  r = await ev(() => { FC.reset([[1.3, 0], [0.3, 1.4]]); const p = SH.actors.player; p.combo = 2; SH.actors.wolves.forEach(w => { w.noTarget = true; }); p.state = 'attack'; p.st = p.t; p.k = 0; p.hit = {}; p.slashed = false; p.arc = null; p.stepK = 0; p.stepD = 0; p.dur = SH.actors.WIN.fin.dur; const q = FC.run(40); SH.actors.wolves.forEach(w => { w.noTarget = false; }); return q; });
  check('finisher comes down overhead: hits in front, not off to her side', r.first[0] >= 0 && r.first[1] < 0, r);
  // the crescent catches with the blow: through a hitstop it barely moves
  r = await ev(() => { FC.reset([[1.3, 0]]); const A = SH.actors; SH.input.press('attack'); let f = 0; while (!(A.hitstop > 0) && f++ < 40) SH.test.step(1); A.hitstop = 0.1; SH.fx.tick(0); const sl = () => { let m = 0; SH.gfx.scene.traverse(o => { if (o.material && o.material.uniforms && o.material.uniforms.prog && o.visible) m = Math.max(m, o.material.uniforms.prog.value); }); return m; };
    const a = sl(); SH.fx.tick(0.05); const b2 = sl(); A.hitstop = 0; SH.fx.tick(0.05); const c = sl(); return { a: +a.toFixed(3), inStop: +(b2 - a).toFixed(3), after: +(c - b2).toFixed(3) }; });
  check('the crescent holds through the hitstop', r.inStop < r.after * 0.5 && r.after > 0, r);
  // ---- 3. timing: no hit before the blade comes through (fx), hits within a few frames of it
  r = await ev(() => { FC.reset([[1.4, 0]]); SH.input.press('attack'); const q = FC.run(40); return Object.assign(q, { fxF: Math.ceil(SH.actors.WIN.cut.fx * 0.42 * 60) }); });
  check('the cut lands as the blade comes through, not before', r.first[0] >= r.fxF - 1 && r.first[0] <= r.fxF + 5, r);
  // ---- 4. closing the gap: a wolf 2.6 m away is out of plain reach; she steps in and the cut lands
  r = await ev(() => { FC.reset([[2.6, 0]]); const p = SH.actors.player, x0 = p.pos.x; SH.input.press('attack'); const q = FC.run(40); return Object.assign(q, { moved: +(p.pos.x - x0).toFixed(2), gap: +(SH.actors.wolves[0].pos.x - p.pos.x).toFixed(2) }); });
  check('steps in to a wolf 2.6 m away and cuts it', r.first[0] >= 0 && r.moved > 0.8, r);
  r = await ev(() => { FC.reset([[0.9, 0]]); const p = SH.actors.player, x0 = p.pos.x; SH.input.press('attack'); const q = FC.run(40); return Object.assign(q, { moved: +(p.pos.x - x0).toFixed(2) }); });
  check('does not step into a wolf already close', r.first[0] >= 0 && r.moved < 0.15, r);
  // ---- 5. the stick steers: wolves off to her left and right; the stick right cuts the right one, left the left
  for (const [side, sx, want] of [['right', 1, 0], ['left', -1, 1]]) {
    r = await ev(a => { FC.reset([[1.2, -1.6], [1.2, 1.6]]); SH.test.stick = [a.sx, 0.3]; SH.input.press('attack'); const q = FC.run(30); SH.test.stick = null; return q; }, { sx });
    check('stick ' + side + ' steers the cut to the ' + side + ' wolf', r.first[want] >= 0 && r.first[1 - want] < 0, r);
  }
  // ---- 6. commitment: a dodge in the swing waits for the blade; a dodge in the wind-up goes at once (a feint)
  r = await ev(() => { FC.reset([[1.5, 0]]); const p = SH.actors.player; SH.input.press('attack'); SH.test.step(1); let f = 0; while (p.k < SH.actors.WIN.cut.lock + 0.03 && f++ < 40) SH.test.step(1);
    const kAsk = p.k; SH.input.press('dodge'); SH.test.step(1); const stayed = p.state === 'attack'; let n = 0; while (p.state === 'attack' && n++ < 40) SH.test.step(1); return { kAsk, stayed, after: p.state, kOut: +p.k.toFixed(2), hit: SH.actors.wolves[0].hp < 99 }; });
  check('dodge mid-swing is held until the blade is through, then rolls', r.stayed && r.after === 'roll' && r.hit, r);
  r = await ev(() => { FC.reset([[1.5, 0]]); const p = SH.actors.player; SH.input.press('attack'); SH.test.step(2); const k = p.k; SH.input.press('dodge'); SH.test.step(1); return { k, state: p.state, hit: SH.actors.wolves[0].hp < 99 }; });
  check('dodge in the wind-up rolls at once (feint, no hit)', r.state === 'roll' && !r.hit, r);
  // ---- 7. the chain: a queued cut starts at the chain point, not before
  r = await ev(() => { FC.reset([[1.5, 0]]); const p = SH.actors.player; SH.input.press('attack'); SH.test.step(1); const t0 = p.st; SH.test.step(2); SH.input.press('attack'); let f = 3, kLast = 0; while (p.combo === 0 && f < 80) { kLast = p.k; SH.test.step(1); f++; } return { f, combo: p.combo, kAt: +kLast.toFixed(3), tAt: +(p.st - t0).toFixed(3), chain: SH.actors.WIN.cut.chain }; });
  check('second cut chains at the chain point (game time)', r.combo === 1 && r.kAt < r.chain + 0.05 && r.kAt > r.chain - 0.06, r);
  // ---- 8. out of a dodge: a cut pressed late in the roll comes out of it as the rising cut
  r = await ev(() => { FC.reset([[3.0, 0]]); const p = SH.actors.player; SH.input.press('dodge'); SH.test.step(2); let f = 0; while (p.k < 0.6 && f++ < 60) SH.test.step(1); SH.input.press('attack'); SH.test.step(1); const inRoll = p.state === 'roll'; f = 0; while (p.state === 'roll' && f++ < 60) SH.test.step(1); SH.test.step(2); return { inRoll, state: p.state, special: p.special }; });
  check('cut asked for in a roll comes out of it as its special', r.inRoll && r.state === 'attack' && ['rise', 'wheel', 'star'].includes(r.special), r);
  // ---- 9. weight: hitstop frames, knockback and stagger grow from the first cut to the finisher to a counter
  const weigh = async (setup) => ev(s => { FC.reset([[1.3, 0]]); const A = SH.actors, p = A.player, w = A.wolves[0]; const x0 = w.pos.x;
    if (s === 'fin') p.combo = 2; if (s === 'ctr') p.counter = 1;
    if (s === 'cut') SH.input.press('attack'); else { p.state = 'attack'; p.st = p.t; p.k = 0; p.hit = {}; p.slashed = false; p.arc = null; p.stepK = 0; p.stepD = 0; p.dur = s === 'fin' ? A.WIN.fin.dur : 0.42; p.special = null; }
    let f = 0; while (w.hp === 99 && f++ < 40) SH.test.step(1); const stag = w.stag; let stopF = 0; for (let i = 0; i < 18; i++) { if (A.hitstop > 0) stopF++; SH.test.step(1); }
    return { hitF: f, stopF, kb: +(w.pos.x - x0).toFixed(2), stag, stop: A.lastStop }; }, setup);
  const L = await weigh('cut'), F = await weigh('fin'), C = await weigh('ctr');
  console.log('weights', JSON.stringify({ L, F, C }));
  check('hitstop frames: light < finisher < counter', L.stopF > 0 && L.stopF < F.stopF && F.stopF < C.stopF, [L.stopF, F.stopF, C.stopF]);
  check('light hitstop is short (2-5 frames)', L.stopF >= 2 && L.stopF <= 5, L.stopF);
  check('knockback: finisher throws further than a light cut', F.kb > L.kb + 0.25, [L.kb, F.kb]);
  check('stagger: finisher reels longer than a light cut', F.stag > L.stag, [L.stag, F.stag]);
  // ---- 10. a blow on her: time catches, she is thrown back, her combo is broken
  r = await ev(() => { FC.reset([[1.5, 0]]); SH.flags.invulnerable = 0; const p = SH.actors.player, hp = p.hp; p.combo = 1; SH.actors.hurtPlayer(-1, 0); const q = { stop: SH.actors.hitstop, combo: p.combo, state: p.state }; const x0 = p.pos.x; SH.test.step(40); q.thrown = +(x0 - p.pos.x).toFixed(2); p.hp = hp; SH.flags.invulnerable = 1; return q; });
  check('hurt: hitstop, thrown back, combo broken', r.stop > 0.05 && r.combo === 0 && r.state === 'hurt' && r.thrown > 0.4, r);
  // ---- pictures from the play camera: the first cut landing, the finisher, a counter
  const pic = async (n, s) => { await ev(s => { FC.reset([[1.5, 0.2]]); const p = SH.actors.player; SH.cam.yaw = Math.PI / 2 + 0.5; SH.cam.snapBehind && SH.cam.snapBehind(); SH.cam.yaw = Math.PI / 2 + 0.5; SH.test.step(20);
    if (s === 'fin') p.combo = 2; if (s === 'ctr') p.counter = 1; if (s === 'cut') SH.input.press('attack'); else { p.state = 'attack'; p.st = p.t; p.k = 0; p.hit = {}; p.slashed = false; p.arc = null; p.stepK = 0; p.stepD = 0; p.dur = s === 'fin' ? 0.5 : 0.42; }
    const w = SH.actors.wolves[0], h0 = w.hp; let f = 0; while (w.hp === h0 && f++ < 40) SH.test.step(1); SH.test.step(1); SH.test.render(); }, s); await shot(n); };
  await pic('fc-01-cut', 'cut'); await pic('fc-02-finisher', 'fin'); await pic('fc-03-counter', 'ctr');
  check('no page errors', errs.length === 0, errs.slice(0, 4));
  console.log(fails ? `FAIL feel-combat: ${fails} failed` : 'PASS feel-combat: all checks');
  await b.close();
})();
