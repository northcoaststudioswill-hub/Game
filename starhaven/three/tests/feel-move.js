// How Wren handles, measured: time to full speed, stopping distance, reversals, turns, the roll and what comes out of
// it, sliding along a wall, stepping out of a cut, and how the stick's range maps to speed. The game's own update is
// stepped by hand at 60 a second, so the numbers do not depend on how fast the machine renders. Prints a table of
// numbers (for before/after comparison) and PASS/FAIL against the feel targets.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1200);
  await page.evaluate(async () => { localStorage.removeItem('starhaven3d.save'); SH.test.fast = true; SH.test.auto = true; SH.settings.textSpeed = 'instant'; SH.start();
    for (let i = 0; i < 200 && !SH.story.ready; i++) await new Promise(r => setTimeout(r, 100)); });
  const M = await page.evaluate(() => {
    const p = SH.actors.player, I = SH.input, T = SH.T, F = 1 / 60, W = SH.world; SH.test.frozen = true; SH.test.noRender = true;
    const X0 = -6, Z0 = -6;
    const reset = (yaw) => { p.pos.set(X0, W.height(X0, Z0), Z0); p.vx = p.vz = 0; p.speed = 0; p.state = 'free'; p.control = true; p.yaw = yaw || 0; p.cool = 0; p.pivotT = 0; p.recoverT = 0; p.inv = 0; p.auto = null; p.lastDodge = null; p.afterCut = null; p.combo = 0; p.rollQ = 0; SH.cam.yaw = 0; SH.cam.lock = null; I.script = { x: 0, y: 0 }; for (let i = 0; i < 20; i++) SH.test.step(1, F); };
    const run = (x, y, n, each) => { I.script = { x, y }; for (let i = 0; i < n; i++) { SH.test.step(1, F); if (each && each(i) === true) return i + 1; } return n; };
    const vel = () => Math.hypot(p.vx, p.vz);
    // the camera yaw is pinned to 0, so the stick's y is +z and its x is -x (screen right)
    const lockCam = () => { SH.cam.yaw = 0; };
    const out = {};
    // 1. from standing to a full run
    reset(0); let t90 = null, d25 = 0; const z0 = p.pos.z;
    run(0, 1, 90, i => { lockCam(); if (i === 14) d25 = p.pos.z - z0; if (t90 === null && vel() >= T.run * 0.9) t90 = (i + 1) * F; });
    out.toRun90 = t90; out.dist025 = d25;
    // 2. from a full run, let go
    let stopT = null; const zs = p.pos.z; run(0, 0, 120, i => { lockCam(); if (stopT === null && vel() < 0.1) stopT = (i + 1) * F; });
    out.stopTime = stopT; out.stopDist = p.pos.z - zs;
    // 3. a full reversal at a run
    reset(0); run(0, 1, 90, lockCam); let rev = null, face = null;
    run(0, -1, 120, i => { lockCam(); if (rev === null && p.vz < -T.run * 0.9) rev = (i + 1) * F; if (face === null && Math.abs(SH.angDiff(p.yaw, Math.PI)) < 0.17) face = (i + 1) * F; });
    out.reverseTo90 = rev; out.reverseFace = face;
    // 4. a 90-degree turn at a run (stick hard to the side)
    reset(0); run(0, 1, 90, lockCam); let t90b = null, minSp = 99;
    run(-1, 0, 90, i => { lockCam(); if (i < 15) minSp = Math.min(minSp, vel()); if (t90b === null && Math.abs(SH.angDiff(Math.atan2(p.vx, p.vz), Math.PI / 2)) < 0.17 && Math.abs(SH.angDiff(p.yaw, Math.PI / 2)) < 0.17) t90b = (i + 1) * F; });
    out.turn90 = t90b; out.turn90MinSpeed = minSp;
    // 5. standing, turn round and go: how long until she faces the way
    reset(0); let f180 = null; run(0, -1, 60, i => { lockCam(); if (f180 === null && Math.abs(SH.angDiff(p.yaw, Math.PI)) < 0.17) f180 = (i + 1) * F; });
    out.face180 = f180;
    // 6. the roll: how far, how long, and what speed she comes out with when the stick is held
    reset(0); run(0, 1, 60, lockCam); I.press('dodge'); const r0 = p.pos.clone(); let rollF = 0;
    run(0, 1, 80, i => { lockCam(); if (p.state === 'roll') rollF = i + 1; return p.state !== 'roll' && i > 1; });
    out.rollDist = Math.hypot(p.pos.x - r0.x, p.pos.z - r0.z); out.rollTime = rollF * F; out.rollExitSpeed = vel();
    run(0, 1, 6, lockCam); out.rollExit100ms = vel();
    // a roll back the way she came, out of a run, the stick held back: her speed after it, and which way it points
    reset(0); run(0, 1, 60, lockCam); I.script = { x: 0, y: -1 }; I.press('dodge'); run(0, -1, 80, i => { lockCam(); return p.state !== 'roll' && i > 1; }); run(0, -1, 6, lockCam);
    out.rollBackExitVz = p.vz;
    // 6b. a second roll a while after the first, and a roll asked for while still in one (it should follow straight on)
    reset(0); I.press('dodge'); run(0, 1, 80, i => { lockCam(); return p.state !== 'roll' && i > 1; }); run(0, 1, 60, lockCam); I.press('dodge'); SH.test.step(1, F); out.rollAgain = p.state === 'roll';
    run(0, 1, 18, lockCam); I.press('dodge'); let chained = false; run(0, 1, 60, i => { lockCam(); if (p.state === 'roll' && p.t - p.st < 0.1 && i > 2) chained = true; }); out.rollChained = chained;
    // 7. a cut with nobody about, the stick held: when she is moving again
    reset(0); I.press('attack'); SH.test.step(1, F); let freeT = null;
    run(-1, 0, 60, i => { lockCam(); if (freeT === null && p.state === 'free' && vel() > 1) freeT = (i + 2) * F; });
    out.cutToMove = freeT;
    // 7b. a cut with the stick held to her side: does it go that way
    reset(0); I.script = { x: -1, y: 0 }; I.press('attack'); SH.test.step(1, F); run(-1, 0, 6, lockCam); out.cutFacingErr = Math.abs(SH.angDiff(p.yaw, Math.PI / 2));
    // 8. along a wall: a long box ahead, run into it at 45 degrees
    const wall = W.box(X0, Z0 + 2.5, 14, 0.3, 0, 4); reset(0);
    let along = 0, jit = 0, lastZ = null, contactF = 0, animSum = 0, realSum = 0;
    run(-0.7071, 0.7071, 110, i => { lockCam(); const pz = p.pos.z; if (pz > Z0 + 2.5 - 0.3 - 0.38 - 0.02) { contactF++; if (lastZ !== null) jit += Math.abs(pz - lastZ); lastZ = pz; }
      if (i > 60) { animSum += p.speed; realSum += vel(); } });
    along = p.pos.x - X0; W.colliders.splice(W.colliders.indexOf(wall), 1);
    out.wallAlong = along; out.wallJitter = jit; out.wallFacingErr = Math.abs(SH.angDiff(p.yaw, Math.PI / 2));
    out.wallSpeed = realSum / 49;
    // 8b. straight into the wall: does she run in place
    const wall2 = W.box(X0, Z0 + 2.5, 8, 0.3, 0, 4); reset(0); let animS = 0; run(0, 1, 90, i => { lockCam(); if (i > 60) animS += p.speed; }); W.colliders.splice(W.colliders.indexOf(wall2), 1);
    out.wallHeadOnAnimSpeed = animS / 29;
    // 9. the stick's range: speed at each deflection (through the same shaping the pad and the touch stick use)
    out.stick = []; for (const m of [0.1, 0.2, 0.3, 0.45, 0.6, 0.75, 0.9, 1.0]) { const s = I.shape ? I.shape(0, m) : { x: 0, y: m < 0.12 ? 0 : m }; reset(0); run(s.x, s.y, 90, lockCam); out.stick.push([m, +vel().toFixed(2)]); }
    I.script = null; SH.test.frozen = false; SH.test.noRender = false;
    return out;
  });
  const r = v => v === null || v === undefined ? 'never' : typeof v === 'number' ? +v.toFixed(3) : v;
  for (const k in M) if (k !== 'stick') console.log('  ' + k.padEnd(22) + r(M[k]));
  console.log('  stick (deflection, speed): ' + M.stick.map(s => s.join('>')).join('  '));
  const check = (name, ok, v) => console.log((ok ? 'PASS ' : 'FAIL ') + name + (v !== undefined ? ' ' + JSON.stringify(v) : ''));
  check('reaches 90% of a run in under 0.3 s', M.toRun90 !== null && M.toRun90 < 0.3, r(M.toRun90));
  check('stops from a run in under 0.3 s and 0.7 m', M.stopTime !== null && M.stopTime < 0.3 && M.stopDist < 0.7, [r(M.stopTime), r(M.stopDist)]);
  check('a reversal at a run is back to speed in under 0.5 s', M.reverseTo90 !== null && M.reverseTo90 < 0.5, r(M.reverseTo90));
  check('a 90-degree turn at a run settles in under 0.35 s', M.turn90 !== null && M.turn90 < 0.35, r(M.turn90));
  check('turns round from standing in under 0.2 s', M.face180 !== null && M.face180 < 0.2, r(M.face180));
  check('the roll covers 2.6 to 3.4 m', M.rollDist > 2.6 && M.rollDist < 3.4, r(M.rollDist));
  check('out of a roll with the stick held she keeps going (over 60% of a run)', M.rollExit100ms > T_run(0.6), r(M.rollExit100ms));
  check('a roll back out of a run comes out moving back', M.rollBackExitVz < -2, r(M.rollBackExitVz));
  check('she can roll again after her first roll', M.rollAgain, M.rollAgain);
  check('a roll pressed late in a roll follows straight on', M.rollChained, M.rollChained);
  check('steps out of a cut within 0.45 s', M.cutToMove !== null && M.cutToMove < 0.45, r(M.cutToMove));
  check('a cut with no one near goes where the stick points', M.cutFacingErr < 0.35, r(M.cutFacingErr));
  check('slides along a wall at a fair speed, without jitter', M.wallSpeed > 2.5 && M.wallJitter < 0.05, [r(M.wallSpeed), r(M.wallJitter)]);
  check('head on into a wall she does not run in place', M.wallHeadOnAnimSpeed < 0.6, r(M.wallHeadOnAnimSpeed));
  check('the stick has a usable walk range (0.3 to 0.6 gives a walk, more a run)', M.stick[2][1] > 0.4 && M.stick[2][1] < 2.4 && M.stick[7][1] > 5.0, M.stick);
  check('no page errors', !errs.length, errs.slice(0, 3));
  function T_run(k) { return 5.2 * k; }
  await b.close();
})();
