// Regression suite: node tools/regress.mjs [name ...]
//
// Each check runs in a fresh browser context (its own storage) against the built index.html, drives the
// game through window.__game, and asserts on what happened. Any page error fails the check it happened
// in. Exit code 1 if anything failed. Run it after `node build.mjs`, before every commit.
//
// Software rendering is slow: the whole suite takes several minutes.

import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadChecks } from './checks/load.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const URL = 'file://' + resolve('index.html') + '?play';
const only = process.argv.slice(2);
const checks = [];
const check = (name, fn) => checks.push({ name, fn });

const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

// ---------------------------------------------------------------- checks

check('boot', async ({ ev }) => {
  const r = await ev(() => ({ screen: __game.menu.screen, world: !!__game.world.site, drafts: __game.drafts.list.length }));
  assert(r.screen === 'title', `title screen expected, got ${r.screen}`);
  assert(r.world, 'world has no site'); assert(r.drafts >= 9, `expected 9 Drafts, got ${r.drafts}`);
  // the Hollow and the Ouren are built a few milliseconds a frame, so a slower machine takes more frames
  const v = await ev(() => { const g = __game; for (let i = 0; i < 40 && !g.village.ready; i++) g.simulate(1, {}); return g.village.ready; });
  assert(v, 'the Ouren were not built after 40 s');
});

check('saves', async ({ ev, page }) => {
  await ev(() => { __game.player.setFlag('regress', 7); __game.journey.save(); });
  await ev(() => { __game.menu.open('pause'); __game.menu._activate({ dataset: { act: 'saves' } }); });
  await ev(() => __game.menu._saveAct('sv-copy:1'));
  const c = await ev(() => document.querySelector('.uw-code').value);
  assert(/^UNW[01]\./.test(c), `no save code: ${c.slice(0, 20)}`);
  await Promise.all([page.waitForNavigation(), ev(() => __game.menu._saveAct('sv-use:2'))]);
  await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 });
  assert(!(await ev(() => __game.player.progress.flags.regress)), 'slot 2 should start empty');
  await ev((code) => { __game.menu.open('pause'); __game.menu._activate({ dataset: { act: 'saves' } }); document.querySelector('.uw-code').value = code; }, c);
  await Promise.all([page.waitForNavigation(), ev(() => __game.menu._saveAct('sv-load:2'))]);
  await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 });
  assert((await ev(() => __game.player.progress.flags.regress)) === 7, 'the code did not carry the flag into slot 2');
  await ev(() => { __game.menu.open('pause'); __game.menu._activate({ dataset: { act: 'saves' } }); document.querySelector('.uw-code').value = 'nonsense'; });
  await ev(() => __game.menu._saveAct('sv-load:3'));
  assert(/not a save code/.test(await ev(() => document.querySelector('.sv-msg').textContent)), 'a bad code was not refused');
});

check('daylight', async ({ ev }) => {
  await ev(() => { __game.enterSandbox(); __game.sandboxDo('sb-time', 0.9); __game.dayLight(0, true); });
  const n = await ev(() => [__game.dayL.night, __game.sun.intensity, __game.score ? 1 : 0]);
  assert(n[0] > 0.9 && n[1] < 1.2, `night expected: ${n}`);
  await ev(() => { __game.sandboxDo('sb-time', 0.42); __game.dayLight(0, true); });
  const d = await ev(() => [__game.dayL.night, __game.sun.intensity]);
  assert(d[0] < 0.01 && d[1] > 2, `midday expected: ${d}`);
});

check('writing', async ({ ev }) => {
  await ev(() => { __game.enterSandbox(); __game.sandboxDo('sb-time', 0.45); __game.simulate(3, {}); __game.teleportTo(-12.5, -39.5); __game.simulate(1.5, {}); });
  await ev(() => { const g = __game; g.cam.yaw = Math.PI; g.cam.pitch = 0.22; g.simulate(0.1, { press: ['write'] }); g.cam.pitch = -0.5; g.simulate(0.2, {}); });
  const plan = await ev(() => [__game.writing.aiming, __game.writing.plan.ok, __game.writing.plan.len]);
  assert(plan[0] && plan[1] && plan[2] > 4, `a long climbing line expected: ${plan}`);
  await ev(() => { const g = __game; g.simulate(1, { press: ['attack'] }); g.cam.pitch = 0.3; g.simulate(1.0, { moveY: 0.6 }); g.simulate(0.8, { moveY: 0.6 }); g.simulate(0.6, { moveY: 0.5 }); });
  const top = await ev(() => [__game.controller.pos.y, __game.writing.lines.length]);
  assert(top[1] === 1 && top[0] > 7.3, `he should be high on the line: ${top}`);
  await ev(() => __game.simulate(0.5, { press: ['interact'] }));
  assert(await ev(() => __game.sherds.found.has('high')), 'the high sherd was not picked up');
});

check('bind', async ({ ev }) => {
  await ev(() => { __game.enterSandbox(); __game.sandboxDo('sb-time', 0.45); __game.simulate(3, {}); __game.teleportTo(-3, -44); __game.drafts.alarm = 1; __game.simulate(4, {}); });
  let bound = 0;
  for (let i = 0; i < 4 && !bound; i++) {
    bound = await ev(() => {
      const g = __game, c = g.controller, s = g.drafts.list.filter((s) => s.alive).sort((a, b) => a.dist - b.dist)[0];
      if (!s) return 0;
      g.writing.light = 1; g.cam.yaw = Math.atan2(s.pos.x - c.pos.x, s.pos.z - c.pos.z); g.cam.pitch = 0.22;
      g.simulate(0.15, { press: ['write'] }); g.simulate(0.7, { press: ['attack'] });
      return g.writing.bound;
    });
  }
  assert(bound >= 1, 'no Draft was bound by a line');
});

check('finish', async ({ ev, page }) => {
  // not in the sandbox: finishing is saved, and must survive a reload
  await ev(() => { const g = __game; g.menu._activate({ dataset: { act: 'begin' } }); g.paused = false; g.player.setFlag('line', 1); g.player.setFlag('finale', 1); g.simulate(3, {}); g.teleportTo(-3, -44); g.drafts.alarm = 1; g.simulate(4, {}); });
  let r = null;
  for (let i = 0; i < 8 && !(r && r.done); i++) {
    r = await ev(() => {
      const g = __game, c = g.controller, s = g.drafts.list.filter((s) => s.alive).sort((a, b) => a.dist - b.dist)[0];
      if (!s) return { done: 0 };
      g.writing.light = 1; g.player.health.current = g.player.health.max;
      g.cam.yaw = Math.atan2(s.pos.x - c.pos.x, s.pos.z - c.pos.z); g.cam.pitch = 0.22;
      g.simulate(0.15, { press: ['write'] }); g.simulate(0.7, { press: ['attack'] });
      return { done: g.drafts.list.filter((s) => s.mode === 'finished').length, i: g.drafts.list.indexOf(s), mode: s.mode };
    });
  }
  assert(r.done >= 1, `nothing finished: ${JSON.stringify(r)}`);
  assert(await ev(() => __game.drafts.seen.has('finished') && !!__game.player.progress.flags.finishedDraft), 'no note or flag');
  await ev(() => __game.journey.save && __game.journey.save());
  await page.reload();
  await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 });
  const after = await ev(() => { __game.simulate(2, {}); return __game.drafts.list.filter((s) => s.mode === 'finished').length; });
  assert(after === r.done, `finished Drafts after reload: ${after}, expected ${r.done}`);
});

check('ouren-line', async ({ ev }) => {
  // he writes near Oru on written ground: Oru turns to it and says so; then he shows Oru the line in conversation
  const r = await ev(() => {
    const g = __game, V = g.village; g.enterSandbox(); g.sandboxDo('sb-time', 0.1); g.simulate(8, {});
    for (let i = 0; i < 60 && !V.ready; i++) g.simulate(1, {});       // (they are built a few real milliseconds a frame: slower on a busy machine)
    const O = V.people.find((p) => p.id === 'oru'), c = g.controller;
    g.teleportTo(O.pos.x + 4, O.pos.z + 2); g.simulate(0.5, {});
    g.cam.yaw = Math.atan2(-1, 0); g.cam.pitch = 0.22; g.writing.light = 1;
    const n0 = V.barks.length;
    g.simulate(0.15, { press: ['write'] }); g.simulate(0.1, { press: ['attack'] });
    const rx = O.rx && O.rx.kind, said = V.barks.slice(n0).map((b) => b.text).join(' | ') || (g.encounters && g.encounters.lastBark) || '';
    g.player.setFlag('wrote', 1);
    return { rx, saw: O.saw && O.saw.line, said, laid: g.writing.laid, c: [c.pos.x, c.pos.z] };
  });
  assert(r.laid === 1, `no line laid: ${JSON.stringify(r)}`);
  assert(r.saw >= 1 && r.rx === 'wonder', `Oru did not turn to the line: ${JSON.stringify(r)}`);
  const t = await ev(() => {
    const g = __game, E = g.encounters, O = g.village.people.find((p) => p.id === 'oru');
    E.start(E.chat(O));
    for (let i = 0; i < 40 && !(E.wait && E.wait.ask); i++) g.simulate(0.5, {});
    const opts = E.wait && E.wait.ask ? E.wait.ask.map((o) => o.act) : [];
    const i = opts.indexOf('line'); if (i < 0) return { opts };
    E.answer = i; E.wait = null; E._advance();
    for (let k = 0; k < 120 && !(E.wait && E.wait.ask); k++) g.simulate(0.5, {});
    E.answer = 2; E.wait = null; E._advance();
    for (let k = 0; k < 120 && E.script; k++) g.simulate(0.5, {});
    return { opts, shown: !!g.player.progress.flags.showedLine, done: !E.script };
  });
  assert(t.opts.includes('line'), `no line option: ${t.opts}`);
  assert(t.shown && t.done, `showing Oru did not finish: ${JSON.stringify(t)}`);
});

check('sandbox-new', async ({ ev }) => {
  // every shortcut on the sandbox sheet's new row runs, and puts him somewhere sensible
  const r = await ev(() => {
    const g = __game, out = {}; g.enterSandbox(); g.simulate(6, {});
    g.menu.open('pause'); g.menu._activate({ dataset: { act: 'sandbox' } });
    const acts = [...document.querySelectorAll('[data-act^="sb-new:"]')].map((b) => b.dataset.act);
    for (const a of acts) { g.menu._activate({ dataset: { act: a } }); g.simulate(3, {}); out[a] = [+g.controller.pos.x.toFixed(1), +g.controller.pos.z.toFixed(1), g.menu.screen || null]; g.menu.open('pause'); g.menu._activate({ dataset: { act: 'sandbox' } }); }
    g.menu.close();
    return out;
  });
  const keys = Object.keys(r);
  assert(keys.length === 11, `expected 11 shortcuts, got ${keys.join(', ')}`);
  assert(r['sb-new:ladder'][1] < -38 && r['sb-new:finish'][1] < -40, `shortcuts did not move him past the Mouth: ${JSON.stringify(r)}`);
  assert(Math.hypot(r['sb-new:hod'][0] - 792, r['sb-new:hod'][1] + 94) < 8 && r['sb-new:plumb'][1] < -38, `the walking hill's or the plumb's shortcut: ${JSON.stringify(r)}`);
});

check('gamepad', async ({ ev, page }) => {
  // an Xbox controller (standard mapping), stubbed: menus by d-pad and A, then write with d-pad down and lay with X
  await ev(() => {
    const pad = { index: 0, id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.__pad = pad; navigator.getGamepads = () => [pad]; __game.render = () => {};   // (input and menus only: nothing here looks at the picture)
    window.__frames = 0; const f = () => { __frames++; requestAnimationFrame(f); }; requestAnimationFrame(f);
  });
  const frames = async (n) => { const f0 = await ev(() => __frames); await page.waitForFunction((t) => __frames >= t, f0 + n, { timeout: 30000 }); };
  const tap = async (i) => { await ev((i) => { __pad.buttons[i] = { pressed: true, value: 1 }; }, i); await frames(3); await ev((i) => { __pad.buttons[i] = { pressed: false, value: 0 }; }, i); await frames(3); };
  const focusOn = async (act) => {
    for (let k = 0; k < 90; k++) {
      const cur = await ev(() => { const m = __game.menu, el = m.nav[m.focus]; return el && el.dataset.act; });
      if (cur === act) return true;
      // down by rows; along the row once the one wanted is in it
      const along = await ev((act) => { const m = __game.menu, a = m.nav[m.focus], b = m.nav.find((e) => e.dataset.act === act); if (!a || !b) return 0; const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return Math.abs(p.top + p.bottom - q.top - q.bottom) < 24 ? Math.sign(q.left - p.left) : 0; }, act);
      await tap(along > 0 ? 15 : along < 0 ? 14 : 13);
    }
    return false;
  };
  assert(await focusOn('sandbox-start'), 'could not reach Sandbox on the title screen');
  await tap(0);
  await page.waitForFunction(() => __game.sandbox && !__game.menu.screen, null, { timeout: 30000 });
  await frames(5);
  await tap(9);                                                   // Start: pause
  assert((await ev(() => __game.menu.screen)) === 'pause', 'Start did not pause');
  assert(await focusOn('sandbox'), 'could not reach Sandbox in the pause menu');
  await tap(0);
  assert(await focusOn('sb-new:gesture'), 'could not reach the Gesture shortcut');
  await tap(0);
  await frames(5);
  const at = await ev(() => [__game.menu.screen, __game.controller.pos.z, __game.hud.device]);
  assert(!at[0] && at[1] < -40, `the shortcut did not put him past the Mouth: ${at}`);
  assert(at[2] === 'gamepad', `the hud is not showing gamepad prompts: ${at[2]}`);
  await tap(13);                                                  // d-pad down: the writing hand
  assert(await ev(() => __game.writing.aiming), 'd-pad down did not raise the writing hand');
  await tap(2);                                                   // X: lay the line
  await frames(5);
  assert((await ev(() => __game.writing.laid)) >= 1, 'X did not lay the line');
});

check('parry', async ({ ev }) => {
  await ev(() => { __game.enterSandbox(); __game.sandboxDo('sb-time', 0.45); __game.simulate(4, {}); __game.teleportTo(-7.5, -44.5); __game.drafts.alarm = 1; });
  const r = await ev(() => {
    const g = __game, D = g.drafts, c = g.controller, M = D.list.filter((s) => s.kind !== 'hatcher'), told = new Map();
    for (let f = 0; f < 60 * 40 && !(D.parries > 0); f++) {
      D.alarm = 1; g.player.health.current = g.player.health.max;
      let press = null;
      for (const s of M) {
        if (s.mode === 'windup' && s.told && !told.get(s)) { told.set(s, true); c.yaw = Math.atan2(s.pos.x - c.pos.x, s.pos.z - c.pos.z); press = ['attack']; }
        if (s.mode !== 'windup') told.set(s, false);
      }
      g.simulate(1 / 60, press ? { press } : {});
    }
    return [D.parries || 0, M.filter((s) => s.kind === 'gesture').length];
  });
  assert(r[1] === 2, 'two Gestures expected'); assert(r[0] >= 1, 'no parry in 40 s of timed counter-strikes');
  // the Gesture is the one the parry is for: with only the two of them about, a blow on the flicker turns the stroke and leaves it standing
  const q = await ev(() => {
    const g = __game, D = g.drafts, c = g.controller, G = D.list.filter((s) => s.kind === 'gesture'); let ok = 0, tells = 0;
    for (const s of D.list) if (!G.includes(s)) { s.home.z = -400; s.pos.z = -400; s.enter('sketch'); }
    for (const s of G) s.revive();
    g.teleportTo(-7.5, -44.5);
    for (let f = 0, was = null; f < 60 * 45 && !ok; f++) {
      D.alarm = 1; g.player.health.current = g.player.health.max; let press = null;
      const s = G.find((o) => o.mode === 'windup' && o.told);
      if (s && s !== was) { tells++; D.parries = 0; c.yaw = Math.atan2(s.pos.x - c.pos.x, s.pos.z - c.pos.z); press = ['attack']; }
      was = s || null; g.simulate(1 / 60, press ? { press } : {});
      if (D.parries > 0) ok = G.some((o) => o.mode === 'stagger') ? 1 : 0;
    }
    return [ok, tells];
  });
  assert(q[0], `a blow on the Gesture's flicker did not turn it (${q[1]} tells)`);
});

check('melee', async ({ ev }) => {
  // a blow has to touch: facing away hits nothing; facing near a Draft, soft targeting turns, lunges and lands it;
  // Focus (held) locks on, the camera turns to it, a flick moves it, letting go clears it
  const r = await ev(() => {
    const g = __game, c = g.controller, D = g.drafts;
    g.enterSandbox(); g.sandboxDo('sb-time', 0.45); g.simulate(3, {}); g.teleportTo(-3, -43); D.alarm = 1;
    for (const s of D.list) if (s.mode === 'sketch') s.enter('draw');
    g.simulate(2.5, {});
    const near = () => { let b = null, bd = 1e9; for (const s of D.list) if (s.alive) { const d = Math.hypot(s.x - c.pos.x, s.z - c.pos.z); if (d < bd) { bd = d; b = s; } } return [b, bd]; };
    let [t, d] = near();
    { const ux = (c.pos.x - t.x) / d, uz = (c.pos.z - t.z) / d; g.teleportTo(t.x + ux * 2.6, t.z + uz * 2.6); }
    [t, d] = near();
    D.graceT = 2.5;   // (for these two swings no stroke of theirs reaches him: one that did would break his off, and this asks where his go)
    const hp0 = D.list.map((s) => s.hp).join();
    c.yaw = Math.atan2(t.x - c.pos.x, t.z - c.pos.z) + Math.PI;
    g.simulate(0.05, { press: ['attack'] }); g.simulate(0.7, {});
    const away = D.list.map((s) => s.hp).join() === hp0;
    [t, d] = near(); if (d > 3) { const ux = (c.pos.x - t.x) / d, uz = (c.pos.z - t.z) / d; g.teleportTo(t.x + ux * 2.6, t.z + uz * 2.6); [t, d] = near(); }
    const tot = () => D.list.reduce((a, s) => a + Math.max(0, s.hp), 0), before = tot(); c.yaw = Math.atan2(t.x - c.pos.x, t.z - c.pos.z) + 0.6;
    g.input.lastDevice = 'gamepad'; g.input.lastRumble = null;
    g.simulate(0.05, { press: ['attack'] }); let burst = false; for (let i = 0; i < 42; i++) { g.simulate(1 / 60, {}); burst = burst || g.burst.live; }
    const soft = before - tot(), rumble = !!g.input.lastRumble;   // soft aim may pick another in its cone: any of them torn counts
    [t, d] = near();
    // keep striking it to the end: the finishing blow slows the world
    let slow = false;
    for (let i = 0; i < 40 && t.alive; i++) { const dd = Math.hypot(t.x - c.pos.x, t.z - c.pos.z); if (dd > 3.5) g.teleportTo(t.x + (c.pos.x - t.x) / dd * 2, t.z + (c.pos.z - t.z) / dd * 2); c.yaw = Math.atan2(t.x - c.pos.x, t.z - c.pos.z); g.simulate(0.02, { press: ['attack'] }); for (let f = 0; f < 30; f++) { g.simulate(1 / 60, {}); slow = slow || g.slowMo > 0; } }
    const felled = !t.alive;
    g.simulate(0.3, { focus: true });
    const L = c.lockTarget, cam = L ? Math.abs(Math.atan2(Math.sin(g.cam.yaw - Math.atan2(L.x - c.pos.x, L.z - c.pos.z)), Math.cos(g.cam.yaw - Math.atan2(L.x - c.pos.x, L.z - c.pos.z)))) : 9;
    // a flick only goes to one standing on that side: put another there (where the others wandered to is chance)
    const o = L && g.targeting.candidates().find((s) => s !== L && D.list.includes(s)), oy = L ? Math.atan2(L.x - c.pos.x, L.z - c.pos.z) + 0.6 : 0;
    if (o) o.pos.set(c.pos.x + Math.sin(oy) * 4, o.pos.y, c.pos.z + Math.cos(oy) * 4);
    g.simulate(0.05, { focus: true, lookX: 0.4 }); const moved = c.lockTarget && c.lockTarget !== L;
    g.simulate(0.1, {});
    return { away, soft, burst, rumble, felled, slow, locked: !!L, cam, moved: !!moved, other: !!o, released: !c.lockTarget, d, mode: t.mode, kind: t.kind };
  });
  assert(r.away, 'a swing facing away struck a Draft');
  assert(r.soft > 0, 'a swing near a Draft (2.6 m, 35 deg off) did not land: ' + JSON.stringify(r));
  assert(r.burst && r.rumble, 'a landed blow threw no burst or no rumble: ' + JSON.stringify(r));
  assert(r.felled && r.slow, 'the finishing blow did not slow the world: ' + JSON.stringify(r));
  assert(r.locked && r.cam < 0.35, 'Focus did not lock on and frame the target: ' + JSON.stringify(r));
  assert(r.moved, 'a flick did not move Focus: ' + JSON.stringify(r)); assert(r.released, 'letting go of Focus did not clear it');
});

check('moves', async ({ ev }) => {
  // the repertoire: RT heavy (held: charges, shockwave), Strike held into the heavy, the plunge from a jump,
  // a perfect dodge and its riposte, the ray held to charge
  const r = await ev(() => {
    const g = __game, c = g.controller, D = g.drafts, out = {};
    g.enterSandbox(); g.sandboxDo('sb-time', 0.45); g.simulate(3, {}); g.teleportTo(-3, -43); D.alarm = 1;
    for (const s of D.list) if (s.mode === 'sketch') s.enter('draw');
    g.simulate(2.5, {});
    const near = () => { let b = null, bd = 1e9; for (const s of D.list) if (s.alive) { const d = Math.hypot(s.x - c.pos.x, s.z - c.pos.z); if (d < bd) { bd = d; b = s; } } return [b, bd]; };
    const goNear = (k) => { let [t, d] = near(); g.teleportTo(t.x + (c.pos.x - t.x) / d * k, t.z + (c.pos.z - t.z) / d * k); [t, d] = near(); c.yaw = Math.atan2(t.x - c.pos.x, t.z - c.pos.z); return t; };
    const hp = () => D.list.reduce((a, s) => a + Math.max(0, s.hp), 0);
    const run = (sec, sim) => { for (let t = 0; t < sec; t += 1 / 60) g.simulate(1 / 60, sim); };
    let h = hp(); goNear(1.6);
    run(0.02, { press: ['heavy'], heavyHeld: true }); run(1.0, { heavyHeld: true });
    out.heavyCharged = c.attackIndex === 3 && c.charging && c.heavyCharge > 0.95;
    run(0.9, {}); out.heavyDmg = h - hp();
    goNear(1.6); run(0.02, { press: ['attack'], attackHeld: true }); run(0.9, { attackHeld: true });
    out.holdToHeavy = c.attackIndex === 3 && c.charging; run(1.0, {});
    for (let i = 0; i < 120 && c.state !== 'ground'; i++) run(1 / 60, {});
    goNear(1.8); h = hp(); run(0.02, { press: ['jump'], jumpHeld: true });
    for (let i = 0; i < 60 && !(c.state === 'air' && c.vel.y < 1.5); i++) run(1 / 60, { jumpHeld: true });
    out.air = c.state; run(0.02, { press: ['attack'] });
    out.plunge = c.state === 'attack' && c.attackIndex === 4; run(1.2, {}); out.plungeDmg = h - hp();
    const t = goNear(1.6); run(0.02, { press: ['dodge'] }); run(0.05, {}); D.hurtPlayer(t, 1);
    out.perfect = c.riposteT > 0 && g.slowMo > 0; run(0.15, {}); run(0.02, { press: ['attack'] }); out.riposte = c.riposte && c.strikeMul >= 2; run(0.8, {});
    g.player.setFlag('ray'); c.armed = true; run(2.3, {}); run(0.02, { press: ['attack'], attackHeld: true }); run(2.2, { attackHeld: true }); out.rayCharge = c.rayCharge; run(0.05, {}); out.rayK = g._rayK; c.armed = false;
    return out;
  });
  const j = JSON.stringify(r);
  assert(r.heavyCharged && r.heavyDmg > 1, 'RT heavy did not charge and land: ' + j);
  assert(r.holdToHeavy, 'holding Strike did not wind into the heavy: ' + j);
  assert(r.plunge && r.plungeDmg > 0, 'the plunge did not start or did not land: ' + j);
  assert(r.perfect && r.riposte, 'perfect dodge / riposte: ' + j);
  assert(r.rayCharge > 0.95 && r.rayK > 0.95, 'the held ray did not charge: ' + j);
});

check('way', async ({ ev }) => {
  // the road out: walk from Liri's stones through the Low Gate and down Kolu's Way to the head of the stair,
  // on the controller (no teleports), on over the lip onto the Makers' stair, then sing the song-stones
  const r = await ev(() => {
    const g = __game, c = g.controller, out = {};
    g.enterSandbox(); g.sandboxDo('sb-time', 0.45); g.simulate(2, {});
    const W = [[26.5, 5.2], [35, 1.2], [44, -0.9], [50, -1.4], [57, 0.2], [64, 1.8], [72, 1.5], [82, -1.2], [93, -2.5], [103, 0.5], [111, 3.2], [118.6, 4.6]];
    g.teleportTo(W[0][0], W[0][1]); g.simulate(0.5, {});
    for (const [x, z] of W.slice(1)) {
      for (let i = 0; i < 60 * 25 && Math.hypot(x - c.pos.x, z - c.pos.z) > 1.2; i++) { g.cam.yaw = Math.atan2(x - c.pos.x, z - c.pos.z); g.simulate(1 / 60, { moveY: 1 }); }
    }
    out.end = [c.pos.x, c.pos.z, c.pos.y]; out.gate = !!g.player.progress.flags.lowGate;
    for (let i = 0; i < 240; i++) { g.cam.yaw = Math.PI / 2; g.simulate(1 / 60, { moveY: 1 }); }
    out.lip = c.pos.x; out.low = c.pos.y; out.down = !!g.player.progress.flags.wayDown;   // the stair head registers at the lip itself
    for (const s of g.way.stones) g.way.sing(s);
    g.simulate(1, {}); out.kolu = !!g.player.progress.flags.koluStones; out.wet = g.contact.isWet(100, 0);
    out.place = g.place && g.place.id;
    return out;
  });
  const j = JSON.stringify(r);
  assert(r.end[0] > 117 && Math.abs(r.end[1] - 4.6) < 2, 'did not walk down to the stair: ' + j);
  assert(r.gate && r.down, 'the Low Gate or the stair head did not register: ' + j);
  assert(r.lip > 122 && r.low < -8, 'the lip should open onto the Makers\' stair: ' + j);
  assert(r.kolu && !r.wet, 'song-stones or dry ground: ' + j);
});

check('sitter', async ({ ev }) => {
  // the large Draft on the model's stand: wakes on approach, a light blow does not make it reel and a
  // heavy does, the stamp hurts him on the ground and not in the air, it can be undone, and Ochre's echo
  // appears only then
  const r = await ev(() => {
    const g = __game, c = g.controller, D = g.drafts, S = D.sitter, out = {};
    const run = (sec, sim) => { for (let t = 0; t < sec; t += 1 / 60) g.simulate(1 / 60, sim); };
    g.enterSandbox(); g.sandboxDo('sb-time', 0.45); g.simulate(2, {});
    g.menu.open('pause'); g.menu._activate({ dataset: { act: 'sandbox' } }); g.menu._activate({ dataset: { act: 'sb-new:sitter' } }); g.menu.close();
    const echo = g.echoes.list.find((e) => e.def.id === 'ochre');
    run(0.5, {}); out.posed = S.mode; out.echoHidden = !echo.mesh.visible && !echo.item.enabled;
    g.teleportTo(S.pos.x - 5, S.pos.z - 2); run(2.2, {}); out.woke = S.mode;
    out.inTargets = D.targets.includes(S);
    const face = () => { c.yaw = Math.atan2(S.pos.x - c.pos.x, S.pos.z - c.pos.z); };
    const near = (k) => { const dx = c.pos.x - S.pos.x, dz = c.pos.z - S.pos.z, d = Math.hypot(dx, dz) || 1; g.teleportTo(S.pos.x + dx / d * k, S.pos.z + dz / d * k); face(); };
    // a light blow lands but does not make it reel
    S.enter('stalk'); S.cd = 5; near(2.0); let h = S.hp; run(0.02, { press: ['attack'] }); run(0.5, {});
    out.lightDmg = h - S.hp; out.lightMode = S.mode;
    run(0.6, {}); S.enter('stalk'); S.cd = 5; near(2.0); h = S.hp;
    run(0.02, { press: ['heavy'], heavyHeld: true }); run(0.5, { heavyHeld: true }); run(0.5, {});
    out.heavyDmg = h - S.hp; out.heavyMode = S.mode;
    // the stamp on the ground, then in the air
    run(1.5, {}); near(2.2); let hp0 = g.player.health.current; S.enter('stamp'); S.stampCd = 99; run(1.2, {});
    const hp1 = g.player.health.current; out.stampGround = hp0 - hp1;
    run(1.5, {}); near(2.2); S.enter('stamp'); run(0.7, {}); run(0.02, { press: ['jump'], jumpHeld: true }); run(0.4, { jumpHeld: true }); run(0.6, {});
    out.stampAir = hp1 - g.player.health.current;
    // undo it: blows until it goes
    for (let i = 0; i < 40 && S.alive; i++) { S.enter('open'); near(1.9); run(0.02, { press: ['heavy'], heavyHeld: true }); run(0.4, { heavyHeld: true }); run(0.6, {}); }
    run(3, {}); out.felled = S.mode; out.flag = !!g.player.progress.flags.sitterFelled;
    g.teleportTo(echo.pos.x + 3, echo.pos.z + 1); run(3, {}); out.echoShown = echo.mesh.visible && echo.item.enabled;
    return out;
  });
  const j = JSON.stringify(r);
  assert(r.posed === 'pose' && r.echoHidden, 'the Sitter was not posed on the stand with its echo hidden: ' + j);
  assert(r.woke !== 'pose' && r.inTargets, 'the Sitter did not wake on approach: ' + j);
  assert(r.lightDmg > 0 && r.lightMode !== 'stagger', 'a light blow should tear it without making it reel: ' + j);
  assert(r.heavyDmg > 0 && r.heavyMode === 'stagger', 'a heavy should make it reel: ' + j);
  assert(r.stampGround > 0, 'the stamp did not hurt him on the ground: ' + j);
  assert(r.stampAir === 0, 'the stamp hurt him in the air: ' + j);
  assert(r.flag && r.felled === 'gone' && r.echoShown, 'undoing it did not open Ochre\'s echo: ' + j);
});

check('pose', async ({ ev }) => {
  // Ochre's memory: holding a pose past the line. The hunt goes out of them, they gather and draw him;
  // when he moves they leave a drawing and stay calm; a blow straight out of the pose is an ambush
  const r = await ev(() => {
    const g = __game, c = g.controller, D = g.drafts, out = {};
    const run = (sec, sim) => { for (let t = 0; t < sec; t += 1 / 60) g.simulate(1 / 60, sim); };
    g.enterSandbox(); g.sandboxDo('sb-time', 0.45); g.simulate(2, {});
    g.menu.open('pause'); g.menu._activate({ dataset: { act: 'sandbox' } }); g.menu._activate({ dataset: { act: 'sb-new:pose' } }); g.menu.close();
    run(0.3, {}); out.alarmBefore = D.alarm;
    g.player.health.current = g.player.health.max;
    run(4, { interactHeld: true }); out.hunting = D.list.filter((s) => s.alive && ['stalk', 'windup', 'strike', 'measure'].includes(s.mode)).length;
    run(6, { interactHeld: true });
    out.posing = c.posing; out.sitting = D.sitting; out.alarm = +D.alarm.toFixed(2);
    out.drawing = D.list.filter((s) => s.alive && s.mode === 'life' && s.act && s.act.k === 'sit').length;
    out.drawnT = +D.drawnT.toFixed(1);
    // he walks out of the pose: they leave a drawing, and let him be a while, though he is on blank ground
    run(0.4, { moveX: 0.7 }); run(2.5, {});
    out.calmAfter = +D.alarm.toFixed(2); out.calm = +D.calmT.toFixed(1);
    out.portraits = D.portraits.count; out.drawn = !!g.player.progress.flags.drawn;
    out.item = g.interactions.items.some((i) => i.id && i.id.startsWith('portrait-'));
    // again, and this time he breaks the pose with a blow at one of them, close in front
    run(7, { interactHeld: true }); out.again = D.sitting;
    const sat = () => D.list.find((s) => s.alive && s.mode === 'life' && s.act && s.act.k === 'sit' && s.kind === 'scrawl');
    for (let w = 0; w < 24 && !sat(); w++) run(0.5, { interactHeld: true });   // (they come and go: wait for a tall one to settle to it)
    const t = sat(); out.target = !!t;
    if (t) { t.pos.set(c.pos.x + Math.sin(c.yaw) * 1.5, t.pos.y, c.pos.z + Math.cos(c.yaw) * 1.5); t.vel.set(0, 0, 0); t.act = { k: 'stand', dur: 5, t: 0 }; }
    const hp = () => D.list.reduce((a, s) => a + Math.max(0, s.hp), 0), h = hp();
    run(0.02, { press: ['attack'] }); out.ambush = c.ambush; out.mul = c.strikeMul;
    run(0.8, {}); out.dmg = +(h - hp()).toFixed(2);
    return out;
  });
  const j = JSON.stringify(r);
  assert(r.alarmBefore > 0.5, 'the Drafts were not alarmed to begin with: ' + j);
  assert(r.posing && r.sitting && r.alarm < 0.3 && r.hunting === 0, 'holding a pose did not calm them: ' + j);
  assert(r.drawing >= 2 && r.drawnT > 3, 'they did not come to draw him: ' + j);
  assert(r.ambush && r.mul >= 2 && r.dmg > 0, 'a blow out of the pose was not an ambush: ' + j);
  assert(r.portraits >= 1 && r.drawn && r.item && r.calm > 1, 'they left no drawing, or no calm: ' + j);
  assert(r.calmAfter < 0.3, 'they hunted again at once after the pose: ' + j);
  assert(r.again, 'a second pose did not bring them back to draw: ' + j);
});

check('levels', async ({ ev }) => {
  // the three levels on the way down: each rest takes him, each hard fight wakes, and coming apart brings him back
  const r = await ev(() => {
    const g = __game, c = g.controller, out = {}; g.enterSandbox(); g.simulate(1, {});
    const L = { descent: [g.descent, null], meru: [g.meru, null], pits: [g.pits, null] };
    for (const id in L) {
      const D = L[id][0], R = D.rest, P = R.respawn, o = out[id] = {};
      g.teleportTo(P.x, P.z, P.yaw); g.simulate(0.5, {}); o.at = +Math.abs(c.pos.y - P.y).toFixed(2);
      g.player.health.current = 40; R.rest(); g.simulate(0.5, {}); o.healed = g.player.health.current >= g.player.health.max - 1; o.lit = !!R.lit;
      g.teleportTo(P.x + 0.5, P.z + 0.5); g.simulate(0.3, {}); g.player.health.current = 5; g.player.damage ? g.player.damage(50) : g.player.emit('collapse'); g.simulate(0.8, {});
      o.back = +Math.hypot(c.pos.x - P.x, c.pos.z - P.z).toFixed(1); o.hp = g.player.health.current;
    }
    return out;
  });
  const j = JSON.stringify(r);
  for (const id in r) assert(r[id].at < 0.6 && r[id].healed && r[id].lit && r[id].back < 3 && r[id].hp > 50, id + ': ' + j);
});

check('low', async ({ ev }) => {
  // into the Low Country on the controller: the bar holds until the stair's peg is out, then the road round the pit,
  // the long road to the Way-House, and every road from there; he never falls, sticks or leaves the country
  const r = await ev(() => {
    const g = __game, c = g.controller, L = g.low, out = { roads: {} }; g.enterSandbox(); g.sandboxDo('sb-time', 0.42);
    g.teleportTo(363.5, 38.2); g.simulate(0.4, {});
    const go = (x, z, sec, near = 1.6) => { for (let i = 0; i < 30 * sec && Math.hypot(x - c.pos.x, z - c.pos.z) > near; i++) { g.cam.yaw = Math.atan2(x - c.pos.x, z - c.pos.z); g.simulate(1 / 30, { moveY: 1, sprint: true }); g.player.health.current = g.player.health.max; if (c.pos.y < -99) out.fell = [c.pos.x, c.pos.z]; } return +Math.hypot(x - c.pos.x, z - c.pos.z).toFixed(1); };
    const W = L.wayIn; go(W[1].x, W[1].z, 4); out.held = +Math.hypot(c.pos.x - W[0].x, c.pos.z - W[0].z).toFixed(1);
    g.player.setFlag('pitsStair', 1); g.teleportTo(363.5, 38.2); L.roads.openBar(false); g.simulate(1.6, {});
    for (const q of W.slice(1)) out.in = go(q.x, q.z, 12, 2.2);
    for (const id of ['long', 'kiln', 'hill', 'town', 'rows', 'shore', 'blank', 'page']) {
      const P = L.roadLine(id); if (id !== 'long' && id !== 'kiln') { g.teleportTo(P[0].x, P[0].z); g.simulate(0.1, {}); }
      let miss = 0; for (let i = 3; i < P.length + 2; i += 3) { const q = P[Math.min(i, P.length - 1)]; miss = Math.max(miss, go(q.x, q.z, 6, 2.4)); }
      out.roads[id] = miss; g.render();                                       // (and draw it: a place seen from afar has broken this)
    }
    out.reached = !!g.player.progress.flags.lowReached;
    // the edge holds: straight at the ridge from inside
    g.teleportTo(900, 60); for (let i = 0; i < 180; i++) { g.cam.yaw = Math.PI / 2; g.simulate(1 / 30, { moveY: 1, sprint: true }); } out.edge = +c.pos.x.toFixed(1);
    // the valley is not drawn from here, and all of it is drawn again at home
    // (but for what is too small to see from where he is: world/small.js, which must have looked again at once)
    const off = () => { let n = 0; g.scene.traverse((o) => { if (!o.layers.mask && !(o.userData.tiny && o.getWorldPosition(new g.camera.position.constructor()).distanceTo(g.camera.position) > 3)) n++; }); return n; };
    out.gone = off(); g.teleportTo(-12.5, 9.5); g.simulate(0.2, {}); g.render(); out.back = off(); out.looked = g._small.at.distanceTo(g.camera.position) < 1;
    return out;
  });
  const j = JSON.stringify(r);
  assert(r.held < 3, 'the bar did not hold: ' + j);
  assert(r.in < 3 && !r.fell && r.reached, 'the road round the pit: ' + j);
  for (const id in r.roads) assert(r.roads[id] < 3.5, `stuck on the ${id} road: ` + j);
  assert(r.gone > 20 && r.back === 0 && r.looked, 'the valley hidden from here, and back at home: ' + j);
  assert(r.edge < 927 && r.edge > 905, 'the country\'s edge did not hold him: ' + j);
});

check('story', async ({ ev }) => {
  const r = await ev(() => {
    const g = __game, V = g.village; g.enterSandbox(); for (let i = 0; i < 40 && !(V.ready && g._storiesApplied); i++) g.simulate(1, {});
    const S = V.stories, id = Object.keys(S.S)[0], b0 = S.S[id].beat;
    g.sandboxDo('sb-beat', id);
    for (let i = 0; i < 90 && S.S[id].beat === b0; i++) g.simulate(1, {});
    return [id, b0, S.S[id].beat];
  });
  assert(r[2] !== r[1], `story ${r[0]} did not advance a beat in 90 s`);
  // and with him stood in the way, close enough to touch: they go round him, and it goes on
  const q = await ev(() => {
    const g = __game, S = g.village.stories, B = g.village.person('brann'), H = g.village.person('hann'), out = [];
    for (const k of [0.5, 1.05, 1.5]) { S.S.stone.beat = 0; g.sandboxDo('sb-beat', 'stone'); g.simulate(1, {}); let i = 0;
      for (; i < 75 && S.S.stone.beat === 0; i++) { const d = Math.hypot(H.pos.x - B.pos.x, H.pos.z - B.pos.z) || 1; if (i < 25) g.teleportTo(H.pos.x + (B.pos.x - H.pos.x) / d * k, H.pos.z + (B.pos.z - H.pos.z) / d * k, 0); g.simulate(1, {}); } out.push(S.S.stone.beat ? i : -1); }
    return out;
  });
  assert(q.every((t) => t > 0), 'he stood close by and the story stopped: ' + JSON.stringify(q));
});

check('ending', async ({ ev }) => {
  const r = await ev(() => { const g = __game; g.enterSandbox(); g.simulate(3, {}); g.sandboxDo('sb-ending'); for (let i = 0; i < 100 && g.menu.screen !== 'end'; i++) g.simulate(1, {}); return g.menu.screen; });
  assert(r === 'end', `the end card did not come: ${r}`);
});

// the checks that live beside what they check (tools/checks, also run alone by tools/check.mjs)
for (const C of await loadChecks()) check(C.name, (h) => C.fn({ ...h, assert }));

// ---------------------------------------------------------------- runner

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
for (const C of checks) {
  if (only.length && !only.includes(C.name)) continue;
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const t0 = Date.now();
  let err = null;
  try {
    await page.goto(URL);
    // (a game that throws as it starts fails here at once, with why, not after the wait)
    await Promise.race([page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 }),
      new Promise((_, no) => page.on('pageerror', (e) => page.evaluate('!window.__game').then((x) => x && no(new Error('did not start: ' + e.message)), () => {})))]);
    await C.fn({ page, ev: (f, a) => page.evaluate(f, a) });
    if (errors.length) throw new Error('page error: ' + errors[0]);
  } catch (e) { err = e; }
  const s = ((Date.now() - t0) / 1000).toFixed(0);
  if (err) { failed++; console.log(`FAIL ${C.name} (${s}s): ${err.message.split('\n')[0]}`); }
  else console.log(`ok   ${C.name} (${s}s)`);
  await ctx.close().catch(() => {});
}
await browser.close().catch(() => {});
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
