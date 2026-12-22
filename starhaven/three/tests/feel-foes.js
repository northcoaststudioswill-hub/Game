// Starhaven 3D, what the foes do and how a blow lands on them: measured frame by frame (1/60 s steps, the loop frozen).
// The wolves' feint and their hunting in pairs, the glasslings' whirl, the brute's rush behind its door, the drowned
// warden's reaping. For each: the warning comes long enough before the blow; stood still for, it lands; there is a way
// out of it that a person has time for; it can be parried where it is meant to be, and not where it is not; it takes its
// turn. Then the weight of her own blows: a wall stops what she throws at it, the way it leans is the way it was hit, the
// catch in time is bounded and never eats a button. And that all of it can be seen far from the village.
// Usage: node starhaven/three/tests/feel-foes.js outDir
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/feel-foes'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
  const ev = (f, a) => page.evaluate(f, a);
  const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await ev(f)) return true; await page.waitForTimeout(150); } return false; };
  let fails = 0; const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' ' + JSON.stringify(info) : '')); if (!ok) fails++; };
  await ev(() => { SH.test.auto = true; SH.test.hold = 30; SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.settings.difficulty = 'normal'; SH.settings.calm = false; SH.start(); });
  await until(() => SH.story.ready && !SH.story.busy, 60000);
  await ev(() => {
    SH.test.frozen = true; SH.test.noRender = true; const F = SH.flags; for (const k of ['wolvesAwake', 'armed', 'canPaint', 'toldParryW', 'toldCounter', 'toldParry']) F[k] = 1; SH.story.event = () => Promise.resolve(); SH.story.tick = () => {}; SH.ring.build(); SH.ash.build(); SH.ash.armed = false;
    const A = SH.actors, I = SH.input, f0 = I.frame, V = SH.vault; I.frame = dt => { f0(dt); if (window.stick) { I.move.x = stick[0]; I.move.y = stick[1]; } };
    // the camera looks along +z throughout: stick [0, 1] is toward +z (the foe), [0, -1] away from it, [1, 0] and [-1, 0] across
    window.FF = {
      at: { wood: () => [112, 0], ring: () => [SH.ring.RX, -4], ash: () => [SH.ash.AX, 20] },
      clear() { for (const w of A.wolves) { w.gone = w.dead = true; SH.gfx.scene.remove(w.g); SH.fx.unwarn(w); if (w.ring) SH.gfx.scene.remove(w.ring); if (w.glow) SH.gfx.scene.remove(w.glow); if (w.shards) w.shards.forEach(s => SH.gfx.scene.remove(s.m)); } A.wolves.length = 0; SH.ash.clearWards(); },
      put(where, foes) { this.clear(); const [x, z] = this.at[where](), p = A.player; window.stick = [0, 0]; Object.assign(p, { state: 'free', combo: 0, special: null, counter: 0, cool: 0, inv: 0, hp: 5, ink: 3, vx: 0, vz: 0, yaw: 0, lastDodge: null, afterCut: null, atkQ: 0, rollQ: 0, queued: false, dodgeQ: false, control: true, climb: false, air: false });
        p.pos.set(x, SH.world.height(x, z), z); A.hitstop = 0; SH.fx.tick(3); SH.fx.scale = 1; A.perfect = A.parries = 0; F.invulnerable = 0; SH.cam.lock = null; SH.cam.mode = 'follow'; SH.cam.yaw = 0; SH.ash.lastRam = -99;
        const made = foes.map(([kind, dx, dz, next]) => { let w; const X = x + dx, Z = z + dz;
          if (kind === 'wolf') { w = A.addWolf(X, Z, { yaw: Math.PI, hp: 4 }); w.aggro = true; w.state = 'circle'; }
          else if (kind === 'glass') { w = SH.roofs.spawn(0, Z, { y: () => 0, clamp: (a, c) => SH.world.resolve(a, c, 0.4), foes: () => [] }, X); w.state = 'stalk'; }
          else if (kind === 'drowned' || kind === 'captain') { w = V.spawn(kind, X, Z); w.free = true; w.boss = false; w.state = 'stalk'; SH.ui.boss(null); }
          else { w = SH.ash.spawn(kind, 0, Z); w.pos.x = X; w.state = 'walk'; }
          w.yaw = Math.PI; w.st = w.t - 9; w.next = next; return w; }); SH.cam.snapBehind(); SH.cam.yaw = 0; return made; },
      // step until her blow lands or n frames pass; f(frame, foe) may hold the stick or press a button; what happened when
      run(w, n, f) { const p = A.player, r = { seq: [], ringAt: -1, hurtAt: -1, foe: '' }, hp = p.hp; let last = '';
        for (let i = 0; i < n; i++) { SH.cam.yaw = 0; if (f) f(i, w, r); SH.test.step(1); if (w.state !== last) { last = w.state; r.seq.push([last, i]); } if (r.ringAt < 0 && SH.fx.warnings().some(q => q.who === w)) r.ringAt = i; if (r.hurtAt < 0 && p.hp < hp) { r.hurtAt = i; if (!f || !f.on) break; } }
        r.hp = p.hp; r.when = s => { const q = r.seq.find(q => q[0] === s); return q ? q[1] : -1; }; return r; },
      sec: f => +(f / 60).toFixed(2) };
  });
  const E = f => ev(f);

  // ---------------------------------------------------------------- far from the village, what the fight draws is drawn
  let r = await E(() => { const [w] = FF.put('ring', [['glass', 0, 2.2, 'whirl']]); SH.test.step(20); SH.fx.burst(SH.actors.player.pos, '#fff', 12, 1, 0.2); SH.fx.chips(SH.actors.player.pos, 'glass', 5, 2);
    const on = o => o.visible && !!o.layers.mask && o.matrixWorldAutoUpdate, n = { away: SH.batch.away(), rings: 0, sparks: 0, chips: 0, marks: 0 }; for (const o of SH.gfx.scene.children) { if (o.renderOrder === 29 && on(o)) n.rings++; if (o.renderOrder === 30 && on(o)) n.sparks++; if (o.isInstancedMesh && o.userData.noBatchTree && on(o)) n.chips++; if (o.isGroup && o.children.length === 3 && o.children.every(c => c.renderOrder === 28) && on(o) && on(o.children[0])) n.marks++; } n.foe = w.state; return n; });
  check('far from the village the warning ring, the disc on the floor, sparks and splinters are all drawn', r.away && r.rings === 1 && r.sparks >= 12 && r.chips === 1 && r.marks === 1, r);

  // ---------------------------------------------------------------- the wolf's feint
  r = await E(() => { const [w] = FF.put('wood', [['wolf', 0, 5, 'feint']]); const q = FF.run(w, 160); return { feint: FF.sec(q.when('crouch') - q.when('feint')), ring: FF.sec(q.when('lunge') - q.ringAt), ringAfterFeint: q.ringAt >= q.when('crouch'), ringToHit: FF.sec(q.hurtAt - q.ringAt), hp: q.hp, seq: q.seq }; });
  check('feint: no warning ring until it means it; then a ring for 0.4 s, and stood still for, it lands', r.ringAfterFeint && r.ring >= 0.39 && r.ringToHit >= 0.55 && r.hp === 4, r);
  r = await E(() => { const [w] = FF.put('wood', [['wolf', 0, 5, 'feint']]); const p = SH.actors.player; let up = -1; const q = FF.run(w, 160, (i, w) => { if (w.state === 'feint' && w.snapped && up < 0) { up = i; } if (up >= 0 && i === up + 5) SH.input.press('dodge'); window.stick = i >= up + 5 && i < up + 8 ? [0, -1] : [0, 0]; }); return { rolledAt: up + 5, perfect: SH.actors.perfect, parries: SH.actors.parries, springAt: q.when('lunge'), cool: +p.cool.toFixed(2) }; });
  check('feint: a roll at the false one earns nothing (no parry, no perfect dodge), and is spent before the real one', r.perfect === 0 && r.parries === 0 && r.springAt > r.rolledAt + 20, r);
  r = await E(() => { const [w] = FF.put('wood', [['wolf', 0, 4, 'feint']]); let c = -1; const q = FF.run(w, 160, Object.assign((i, w) => { if (w.state === 'crouch' && c < 0) c = i; if (c >= 0 && w.state === 'lunge' && !SH.actors.parries && Math.hypot(w.pos.z - SH.actors.player.pos.z) < 3.2 || c >= 0 && i === c + 21) { window.stick = [0, 1]; SH.input.press('dodge'); } }, { on: 1 })); return { parries: SH.actors.parries, hp: q.hp, foe: w.state }; });
  check('feint: wait for the ring, and the real one can be parried', r.parries >= 1 && r.hp === 5, r);

  // ---------------------------------------------------------------- the pair
  r = await E(() => { const [a, c] = FF.put('wood', [['wolf', 0, 5, 'pair'], ['wolf', -3, 4]]); const p = SH.actors.player; c.st = c.t; let both = 0, l1 = -1, l2 = -1, ring2 = -1, h1 = -1, h2 = -1, angle = 0; SH.flags.invulnerable = 1; const seq = [];
    for (let i = 0; i < 260 && l2 < 0 || i < l2 + 24; i++) { SH.cam.yaw = 0; SH.test.step(1); if (a.state === 'lunge' && c.state === 'lunge') both++; if (l1 < 0 && a.state === 'lunge') { l1 = i; angle = Math.abs(SH.angDiff(Math.atan2(a.pos.x - p.pos.x, a.pos.z - p.pos.z), Math.atan2(c.pos.x - p.pos.x, c.pos.z - p.pos.z))); } if (l2 < 0 && c.state === 'lunge') l2 = i; if (ring2 < 0 && SH.fx.warnings().some(q => q.who === c)) ring2 = i;
      if (l1 >= 0 && h1 < 0 && Math.hypot(a.pos.x - p.pos.x, a.pos.z - p.pos.z) < 0.95) h1 = i; if (l2 >= 0 && h2 < 0 && Math.hypot(c.pos.x - p.pos.x, c.pos.z - p.pos.z) < 0.95) h2 = i; const s = a.state + '/' + c.state; if (seq[seq.length - 1] !== s) seq.push(s); }
    SH.flags.invulnerable = 0; return { both, first: l1, second: l2, ring2: FF.sec(l2 - ring2), between: FF.sec(h2 - h1), angle: +angle.toFixed(2), seq }; });
  check('pair: one goes round behind her; never both in the air; the second is rung for 0.7 s and lands 0.64 s or more after the first (a roll and its recovery)', r.both === 0 && r.ring2 >= 0.7 && r.between >= 0.64 && r.angle > 1.7, r);
  r = await E(() => { const [a, c] = FF.put('wood', [['wolf', 0, 5, 'pair'], ['wolf', -3, 4]]); c.st = c.t; const f0 = SH.actors.faltered || 0; let done = false; for (let i = 0; i < 240; i++) { SH.cam.yaw = 0; const p = SH.actors.player; if (!done && a.state === 'crouch' && a.t - a.st > 0.4 && Math.hypot(a.pos.x - p.pos.x, a.pos.z - p.pos.z) > 3) { a.pos.x = p.pos.x + (a.pos.x - p.pos.x) * 0.6; a.pos.z = p.pos.z + (a.pos.z - p.pos.z) * 0.6; } if (!done && a.state === 'lunge') { done = true; const dx = a.pos.x - p.pos.x, dz = a.pos.z - p.pos.z, d = Math.hypot(dx, dz); window.stick = [-dx / d, dz / d]; SH.input.press('dodge'); } SH.test.step(1); if ((SH.actors.faltered || 0) > f0) break; } return { parries: SH.actors.parries, faltered: (SH.actors.faltered || 0) - f0, mate: c.state, hp: SH.actors.player.hp }; });
  check('pair: turn the first aside and the second thinks better of it', r.parries === 1 && r.faltered === 1 && r.mate === 'circle' && r.hp === 5, r);

  // ---------------------------------------------------------------- the glassling's whirl
  r = await E(() => { const [w] = FF.put('ring', [['glass', 0, 1.8, 'whirl']]); const q = FF.run(w, 120); return { warn: FF.sec(q.hurtAt - q.ringAt), hp: q.hp, seq: q.seq }; });
  check('whirl: 0.9 s of warning, and it lands on her if she stays', r.warn >= 0.85 && r.hp === 4, r);
  r = await E(() => { const [w] = FF.put('ring', [['glass', 0, 1.8, 'whirl']]); const p = SH.actors.player; const q = FF.run(w, 120, i => { if (i === 40) { p.pos.z = w.pos.z + 1.5; } }); return { hp: q.hp }; });
  check('whirl: getting round behind it is no way out', r.hp === 4, r);
  r = await E(() => { const [w] = FF.put('ring', [['glass', 0, 1.6, 'whirl']]); const q = FF.run(w, 120, i => { window.stick = i > 26 ? [0, -1] : [0, 0]; }); const s = q.when('spent'); return { hp: q.hp, spent: s, d: +(w.pos.z - SH.actors.player.pos.z).toFixed(1) }; });
  check('whirl: seen, thought about for 0.4 s, and run out from under', r.hp === 5 && r.spent > 0, r);
  r = await E(() => { const [w] = FF.put('ring', [['glass', 0, 1.8, 'whirl']]); let n = 0; const q = FF.run(w, 120, (i, w) => { if (w.state === 'coil' && w.t - w.st > 0.86 && !n) { n = 1; window.stick = [0, 1]; SH.input.press('dodge'); } }); return { hp: q.hp, parries: SH.actors.parries, rolled: n }; });
  check('whirl: it cannot be parried, but a roll goes through it', r.hp === 5 && r.parries === 0 && r.rolled, r);
  r = await E(() => { const [w] = FF.put('ring', [['glass', 0, 1.8, 'whirl']]); const q = FF.run(w, 200, i => { window.stick = i > 20 && i < 60 ? [0, -1] : [0, 0]; }), open = q.seq.findIndex(x => x[0] === 'spent'), o = q.seq[open + 1] ? q.seq[open + 1][1] - q.seq[open][1] : 0; return { open: FF.sec(o) }; });
  check('whirl: after it, about a second when it can do nothing', r.open >= 0.9 && r.open <= 1.3, r);
  r = await E(() => { const [w] = FF.put('ring', [['glass', 0, 1.5]]); SH.actors.hurtWolf(w, 1, 0, 1, { kb: 4 }); const n = []; w.st = w.t - 0.2; for (let i = 0; i < 150 && n.length < 4; i++) { SH.test.step(1); if (n[n.length - 1] !== w.state) n.push(w.state); SH.actors.player.inv = 1; } return n; });
  check('whirl: one she has cut and left standing answers with it', r.includes('coil'), r);

  // ---------------------------------------------------------------- the brute's rush
  r = await E(() => { const [w] = FF.put('ash', [['brute', 0, 7]]); let lock = -1; const q = FF.run(w, 200, (i, w) => { if (lock < 0 && w.locked) lock = i; }); return { warn: FF.sec(q.when('ram') - q.ringAt), locked: FF.sec(q.when('ram') - lock), toHit: FF.sec(q.hurtAt - q.ringAt), hp: q.hp, thrown: +Math.hypot(SH.actors.player.kx, SH.actors.player.kz).toFixed(1), seq: q.seq }; });
  check('rush: a second of warning, the last third with its mind made up; it takes one heart from anyone who stands there', r.warn >= 0.95 && r.locked >= 0.3 && r.toHit > 1.3 && r.hp === 4, r);
  r = await E(() => { const [w] = FF.put('ash', [['brute', 0, 7]]); let lock = -1; const q = FF.run(w, 260, Object.assign((i, w) => { if (lock < 0 && w.locked) lock = i; window.stick = lock >= 0 && i > lock + 15 && i < lock + 45 ? [1, 0] : [0, 0]; }, { on: 1 })); return { hp: q.hp, seq: q.seq.map(x => x[0]) }; });
  check('rush: step off the lane a quarter of a second after it locks, and it goes by', r.hp === 5 && r.seq.includes('ram') && r.seq.includes('stuck'), r);
  const open = async (dx, dz, face) => ev(([dx, dz]) => { const [w] = FF.put('ash', [['brute', dx, dz]]), p = SH.actors.player; w.yaw = Math.atan2(-dx, -dz); const c0 = w.crashed || 0, hp = w.hp; let t = 0, x = 0, stuck = 0; for (let i = 0; i < 420; i++) { SH.test.step(1); if (w.state === 'ram' && !t) { t = 1; p.pos.z += 4; } if (w.state === 'stuck') { stuck++; x = w.pos.x - SH.ash.AX; } else if (stuck) break; } return { crashed: (w.crashed || 0) - c0, stuck: FF.sec(stuck), at: +x.toFixed(1), hurt: hp - w.hp }; }, [dx, dz, face]);
  const crash = await open(-6, 0), plain = await open(0, 7);
  check('rush: into the front of a burnt house, it is caught there a second longer than when it only runs itself out', crash.crashed === 1 && crash.hurt === 1 && crash.stuck > plain.stuck + 0.8 && Math.abs(crash.at) < 9, { crash, plain });
  r = await E(() => { const [w] = FF.put('ash', [['brute', 0, 7]]), p = SH.actors.player; const q = FF.run(w, 160, Object.assign((i, w) => { if (w.state === 'brace' && w.t - w.st > 0.6 && !w.pt) { w.pt = 1; SH.input.press('paint'); } }, { on: 1 })); return { hp: q.hp, foe: w.hp, d: +(w.pos.z - p.pos.z).toFixed(1), seq: q.seq.map(x => x[0]) }; });
  check('rush: a ward across the lane stops it dead', r.hp === 5 && r.foe < 6 && r.seq.includes('stuck') && r.d > 1, r);

  // ---------------------------------------------------------------- the drowned warden's reaping
  r = await E(() => { const [w] = FF.put('ring', [['drowned', 0, 1.9, 'reap']]); const q = FF.run(w, 120); return { warn: FF.sec(q.hurtAt - q.ringAt), hp: q.hp, seq: q.seq }; });
  check('reaping: 0.9 s of warning, and it lands', r.warn >= 0.9 && r.hp === 4, r);
  r = await E(() => { const [w] = FF.put('ring', [['drowned', 0, 1.8]]); const p = SH.actors.player; w.yaw = 0; w.st = w.t - 3; const n = []; for (let i = 0; i < 20; i++) { SH.test.step(1); if (n[n.length - 1] !== w.state) n.push(w.state); } return { n, p: p.state }; });
  check('reaping: it is what she gets for standing behind it', r.n.includes('coil'), r);
  r = await E(() => { const [w] = FF.put('ring', [['drowned', 0, 1.8, 'reap']]); let n = 0; const q = FF.run(w, 130, Object.assign((i, w) => { if (w.state === 'coil' && w.t - w.st > 0.75 && !n) { n = 1; window.stick = [0, 1]; SH.input.press('dodge'); } }, { on: 1 })); return { hp: q.hp, parries: SH.actors.parries, seq: q.seq.map(x => x[0]) }; });
  check('reaping: rolled into at the last moment, it is parried', r.hp === 5 && r.parries === 1 && r.seq.includes('stuck'), r);
  r = await E(() => { const [w] = FF.put('ring', [['drowned', 0, 1.8, 'reap']]); const q = FF.run(w, 90, Object.assign(i => { window.stick = i > 24 ? [0, -1] : [0, 0]; }, { on: 1 })); let cut = null; if (w.state === 'spent') cut = SH.actors.hurtWolf(w, 1, 0, 1, { kb: 4 }); return { hp: q.hp, foe: w.state, cut }; });
  check('reaping: walked away from, it leaves the shield down: a plain cut from the front goes in', r.hp === 5 && r.cut === true, r);

  // ---------------------------------------------------------------- difficulty, and turns
  r = await E(() => { const out = {}; for (const d of ['easy', 'normal', 'hard']) { SH.settings.difficulty = d; out[d] = [['wolf', 'feint', 'wood', 5], ['glass', 'whirl', 'ring', 1.8], ['brute', null, 'ash', 7], ['drowned', 'reap', 'ring', 1.9]].map(([k, n, at, z]) => { const [w] = FF.put(at, [[k, 0, z, n]]); const q = FF.run(w, 260); return FF.sec(q.hurtAt - q.ringAt); }); } SH.settings.difficulty = 'normal'; return out; });
  check('ring to blow (wolf, glass, brute, drowned): longer on easy, shorter on hard, never under 0.45 s', r.easy.every((t, i) => t > r.normal[i] && r.normal[i] >= r.hard[i] && r.hard[i] >= 0.45), r);
  r = await E(() => { const out = {}; for (const [k, at, n, z] of [['wolf', 'wood', 3, 5], ['glass', 'ring', 3, 3], ['brute', 'ash', 2, 6], ['drowned', 'ring', 3, 2.4]]) { FF.put(at, Array.from({ length: n }, (_, i) => [k, (i - 1) * 2, z])); SH.flags.invulnerable = 1; let most = 0, seen = {}, was = []; const A = SH.actors, hit = { lunge: 1, strike: 1, whirl: 1, swing: 1, reap: 1, slam: 1, ram: 1 };
      for (let i = 0; i < 60 * 24; i++) { SH.cam.yaw = 0; SH.test.step(1); const on = A.wolves.filter(w => hit[w.state] && !w.dead).length; most = Math.max(most, on); A.wolves.forEach((w, j) => { if (w.state !== was[j]) { was[j] = w.state; seen[w.state] = (seen[w.state] || 0) + 1; } }); } SH.flags.invulnerable = 0; out[k] = { most, seen }; } return out; });
  check('left to themselves for 24 seconds, no two of a kind strike at the same moment', Object.values(r).every(q => q.most === 1), Object.fromEntries(Object.entries(r).map(([k, q]) => [k, q.most])));
  check('...and each kind uses more than one blow', r.wolf.seen.feint > 0 && r.wolf.seen.call > 0 && r.wolf.seen.crouch > r.wolf.seen.feint && r.glass.seen.whirl > 0 && r.glass.seen.strike > r.glass.seen.whirl && r.drowned.seen.reap > 0 && r.drowned.seen.swing > 0 && r.brute.seen.slam > 0, r);

  // ---------------------------------------------------------------- the weight of her own blows
  r = await E(() => { const go = wall => { const [w] = FF.put('wood', [['wolf', 0, 1.6]]), p = SH.actors.player; w.hp = 99; let c = null; if (wall) { c = SH.world.box(p.pos.x, p.pos.z + 3.7, 3, 1, 0, 3); } SH.actors.hurtWolf(w, 1, 0, 1, { fin: true, kb: 8.5, stag: 0.6 }); let back = 0, deep = 0; for (let i = 0; i < 110; i++) { p.inv = 1; if (w.state === 'hurt') back++; SH.test.step(1); if (c) deep = Math.max(deep, w.pos.z + 0.45 - (c.z - 1)); } if (c) c.off = true; return { slams: w.slamN || 0, down: FF.sec(back), deep: +deep.toFixed(2), z: +(w.pos.z - p.pos.z).toFixed(1) }; }; return { free: go(false), wall: go(true) }; });
  check('thrown at a wall, a wolf hits it (never goes into it) and is longer getting up', r.free.slams === 0 && r.wall.slams >= 1 && r.wall.deep < 0.05 && r.wall.down > r.free.down + 0.25, r);
  r = await E(() => { const [a, c] = FF.put('ring', [['glass', 0, 1.6], ['glass', 0.1, 3.0]]); a.hp = 9; c.state = 'windup'; c.st = c.t; SH.fx.warn(c, 0.7); SH.actors.hurtWolf(a, 1, 0, 1, { kb: 8 }); for (let i = 0; i < 14; i++) SH.test.step(1); return { other: c.state, warned: SH.fx.warnings().length }; });
  check('thrown into another of its kind, it knocks the blow it was winding up out of it', r.other === 'hurt' && r.warned === 0, r);
  r = await E(() => { const lean = (k, sx) => { const [w] = FF.put(k === 'wolf' ? 'wood' : 'ring', [[k, 0, 1.6]]); w.hp = 99; w.yaw = 0; SH.actors.hurtWolf(w, 1, sx, 0, { kb: 7.5, stag: 0.5 }); SH.test.step(4); return +w.g.userData.body.rotation.z.toFixed(2); }; return { wolf: [lean('wolf', 1), lean('wolf', -1)], glass: [lean('glass', 1), lean('glass', -1)] }; });
  check('struck from one side it goes over one way, from the other the other', r.wolf[0] * r.wolf[1] < 0 && r.glass[0] * r.glass[1] < 0, r);
  r = await E(() => { const A = SH.actors, st = []; for (const lvl of [0, 1, 2, 3]) for (const k of [false, true]) { A.hitstop = 0; A.feel(null, lvl, 0, 1, k); st.push(+A.hitstop.toFixed(3)); } A.hitstop = 0; SH.flags.invulnerable = 0; A.player.inv = 0; A.player.state = 'free'; A.hurtPlayer(0, 1, { k: 1.7 }); const her = A.hitstop; A.hitstop = 0; return { st, her }; });
  check('the catch in time is bounded: 0.15 s at the very most, on them or on her', Math.max(...r.st, r.her) <= 0.15 && r.st[0] >= 0.04, r);
  r = await E(() => { const out = []; for (const b of ['dodge', 'attack']) { const [w] = FF.put('ring', [['glass', 0, 8]]); w.state = 'spent'; w.st = w.t; const p = SH.actors.player; SH.actors.hitstop = 0.12; SH.input.press(b); let f = 0; while (p.state === 'free' && f++ < 20) SH.test.step(1); out.push(f); } return out; });
  check('a button pressed in the middle of the catch is answered on the very next frame', r.every(f => f === 1 || f === 0), r);
  r = await E(() => { const go = c => { SH.settings.calm = c; SH.cam.shakeAmt = 0; SH.cam.kx = SH.cam.kz = 0; SH.actors.hitstop = 0; SH.actors.feel(null, 3, 0, 1, false); return [+SH.cam.shakeAmt.toFixed(3), +SH.cam.kz.toFixed(3)]; }; const o = { full: go(false), calm: go(true) }; SH.settings.calm = false; SH.cam.shakeAmt = 0; SH.actors.hitstop = 0; return o; });
  check('with the calm setting on, the shake and the kick are a third of it or less', r.calm[0] <= r.full[0] * 0.34 && r.calm[1] <= r.full[1] * 0.34, r);
  check('no page errors', errs.length === 0, errs.slice(0, 4));
  console.log(fails ? `FAIL feel-foes: ${fails} failed` : 'PASS feel-foes: all checks'); await b.close();
})();
