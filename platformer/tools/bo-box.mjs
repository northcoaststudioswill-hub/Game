// Bo: where Tolly stands on the screen, every third picture of a route. NODE=1 W=390 H=844 BOXOUT=file.json node tools/bo-box.mjs <level>   (made from bot.mjs)
// node tools/bot.mjs <level> [fromStep] [shotsPrefix]    Finishes a level through real inputs (G.input.override) using tools/routes/<level>.mjs.
// Route steps: ['go',x,z,{r,air,y}] run there, jumping gaps and walls  ['ring',x,y,z] get to that target and ring it  ['slam',x,z]  ['slide',x,z]  ['wait',sec]  ['until',fnString]  ['swim',x,y,z]
import { openGame } from './lib.mjs';
const [level = 'mesas', from = '0', prefix] = process.argv.slice(2); const RM = await import(`./routes/${level}.mjs`), route = RM.default, start = +from;
const g = await openGame({ level: level.split('-')[0], q: 'low', w: +(process.env.W || 1280), h: +(process.env.H || 720) });
await g.eval(() => { const f = G.cam.frame, v = new G.THREE.Vector3(), D = globalThis.BOX = []; G.cam.frame = function (dt, real) { f.call(G.cam, dt, real); if (G.game.state !== 'playing' || G.cam.cinematic || dt <= 0) return; const P = G.player.pos, c = G.camera; c.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const y of [0, 1.55]) for (const s of [-.6, .6]) { v.set(s, 0, 0).applyQuaternion(c.quaternion).add(P); v.y += y; v.project(c); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } D.push([(x0 + 1) / 2, (1 - y1) / 2, (x1 + 1) / 2, (1 - y0) / 2]); }; }); if (g.logs.length) console.log(g.logs.slice(0, 5));
const CL = +process.env.CLUMSY || 0;                          // CLUMSY=<seed>: plays like a first-timer (see makeClumsy)
await g.eval(CL => {
  const B = window.B = { CL, deaths: [], hurts: [] }; G.events.on('player:death', e => B.deaths.push(e.pos.toArray().map(v => +v.toFixed(1)).join(',') + ' ' + e.reason)); G.events.on('player:hurt', () => B.hurts.push(G.player.pos.toArray().map(v => +v.toFixed(1)).join(','))); G.events.on('level:clear', () => B.clear = true); B.door = 0; B.enc = 0; G.events.on('encounter:clear', () => B.enc++); G.events.on('lamp:door', () => B.door++);
  const toStick = (wx, wz) => { const y = G.cam.yaw, s = Math.sin(y), c = Math.cos(y); return { x: -c * wx + s * wz, y: s * wx + c * wz }; };
  // Clumsy player: 250 ms late, steering off by up to 20 degrees, 15% of presses early, late or missing, stops now and then.
  let rs = CL * 7919 + 13; const rnd = () => ((rs = (rs * 1664525 + 1013904223) >>> 0) / 4294967296), gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5, H = { t: 0, ang: 0, prev: {}, ev: [], hold: {}, pf: 1, stop: 0, nextStop: 4, mv: [] };
  function clumsy(raw) {
    const P = G.player, dt = 1 / 60; H.t += dt; H.ang += (-H.ang * .8 + gauss() * 95) * dt; H.ang = Math.max(-20, Math.min(20, H.ang + gauss() * 1.2));
    if (H.t > H.nextStop && P.grounded) { H.stop = .3 + rnd() * .9; H.nextStop = H.t + 5 + rnd() * 8; } if (H.stop > 0) H.stop -= dt;
    H.mv.push(raw.move); const m = H.mv.length > 15 ? H.mv.shift() : { x: 0, y: 0 }, a = H.ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), out = { move: H.stop > 0 ? { x: 0, y: 0 } : { x: m.x * c - m.y * s, y: m.x * s + m.y * c }, jump: false, throw: false, slam: false };
    for (const b of ['jump', 'throw', 'slam']) { if (raw[b] && !H.prev[b] && H.t > (H.hold[b + 'lock'] || 0)) { let d = .25 + gauss() * .06; const r = rnd(); let miss = false; if (r < .05) miss = true; else if (r < .1) d -= .15 + rnd() * .08; else if (r < .15) d += .12 + rnd() * .2; H.hold[b + 'lock'] = H.t + .3; if (!miss) H.ev.push({ b, t: H.t + Math.max(.02, d), e: H.t + Math.max(.02, d) + (b === 'jump' ? .2 + rnd() * .2 : .09) }); } H.prev[b] = raw[b]; }
    H.ev = H.ev.filter(e => e.e > H.t); for (const e of H.ev) if (H.t >= e.t) out[e.b] = true; return out;
  }
  B.step = (st, timeout) => { if (CL) { H.pf = .6 + rnd() * .6; if (st[0] === 'until' && !/clear/.test(st[1]) && rnd() < .15) return { why: 'ok', t: 0 }; }
    const [op, ...a] = st, P = G.player, o = typeof a.at(-1) === 'object' ? a.pop() : {}, S = { t: 0, jumped: 0, stuck: 0, thrown: 0, slam: 0, done: false }; let died = B.deaths.length, rung = false; const off = G.events.on('ring', e => { if (e.target && op === 'ring' && Math.hypot(e.target.pos.x - a[0], e.target.pos.y - a[1], e.target.pos.z - a[2]) < 3) rung = true; });
    const input = () => {
      const r = { move: { x: 0, y: 0 }, jump: false, throw: false, slam: false }; S.t += 1 / 60;
      const tx = op === 'ring' || op === 'swim' ? a[0] : a[0], tz = op === 'ring' || op === 'swim' ? a[2] : a[1], pk = CL && op !== 'ring' ? .25 * H.pf : 0, dx = tx - P.pos.x - P.vel.x * pk, dz = tz - P.pos.z - P.vel.z * pk, d = Math.max(.01, Math.hypot(dx, dz)), rd = Math.hypot(tx - P.pos.x, tz - P.pos.z), la = 1.1 + (CL ? P.speed * pk : 0), move = k => { r.move = toStick(dx / (d || 1) * k, dz / (d || 1) * k); };
      if (op === 'go') {
        move(Math.min(1, d / (o.r || 1.2) * .8 + .25)); const ux = dx / d, uz = dz / d, sp = P.speed;
        const g1 = G.physics.groundAt(P.pos.x + ux * la, P.pos.y + 1.2, P.pos.z + uz * la, 1.2 + (o.drop ?? 1.1)), gT = G.physics.groundAt(tx, (o.y ?? P.pos.y + 12), tz, 60);
        if (P.grounded) { S.air = false; S.stuck = sp < 2.2 && S.t > .3 ? S.stuck + 1 : 0; if ((!g1 && d > 2) || S.stuck > 6 || (o.jump && S.t > .1)) { r.jump = true; S.jumped = S.t; S.stuck = 0; } }
        else { r.jump = P.vel.y > 0; const under = G.physics.groundAt(P.pos.x + ux * .8, P.pos.y + .5, P.pos.z + uz * .8, 5); if (P.vel.y < 1 && !S.air && (!under || (gT && gT.point.y > P.pos.y + .6)) && d > 1.2) { S.air = true; r.jump = !G.input.jump.down; if (!r.jump) S.air = false; } }
        if (o.nojump) r.jump = false;
        S.done = rd < (o.r || 1.2) + (CL ? .6 : 0) && P.grounded && (o.y === undefined || Math.abs(P.pos.y - o.y) < 2.5);
      } else if (op === 'ring') {
        if (CL && d < 2.5 && S.mv) r.move = S.mv; else { move(d > .6 ? 1 : 0); S.mv = r.move; } const at = P.aimTarget, dy = a[1] - P.pos.y - .75, D = Math.hypot(d, dy), ok = at && Math.hypot(at.pos.x - a[0], at.pos.y - a[1], at.pos.z - a[2]) < 3;
        const g1 = G.physics.groundAt(P.pos.x + dx / d * la, P.pos.y + 1.2, P.pos.z + dz / d * la, 4);
        if (P.grounded) { S.air = false; if (ok && D < (o.range || 10)) r.throw = !G.input.throw.down; else if (!g1 || S.stuck > 6) r.jump = !G.input.jump.down; S.stuck = P.speed < 2 && S.t > .3 ? S.stuck + 1 : 0; }
        else { r.jump = P.vel.y > 0; if (ok && P.vel.y < (o.vy ?? 7) && P.stateTime > .05) r.throw = !G.input.throw.down; else if (P.vel.y < -3 && !S.air) { S.air = true; r.jump = !G.input.jump.down; } }
        S.done = rung && P.state !== 'zip';
      } else if (op === 'slam') {
        move(d > .5 ? Math.min(1, d / 2) : 0); if (P.grounded && d < 1.2 && !S.slam) { r.jump = true; S.jumped = 1; } else if (!P.grounded && S.jumped) { r.jump = P.vel.y > 2; if (P.vel.y < 2 && d < 1.2) { r.slam = true; S.slam = 1; } } S.done = S.slam && P.stateTime > .05 && P.state !== 'slam' && S.t > .6;
      } else if (op === 'swim') { move(d > .5 ? 1 : 0); r.jump = P.pos.y < a[1] - .6 && Math.floor(S.t * 5) % 2 === 0; r.slam = P.pos.y > a[1] + 2; S.done = d < 2 && Math.abs(P.pos.y - a[1]) < 2.2; }
      else if (op === 'slide') { move(1); r.slam = P.grounded; if (P.state === 'slide') S.sl = 1; if (rd < (o.r || 2) && S.sl) { r.jump = true; S.done = !P.grounded; } }   // hold the bell button down a slope, jump at the foot
      else if (op === 'fight') { // walk at the nearest foe near (x,z), jump, throw whenever something is in the lock
        let f = null, bd = 1e9; for (const t of G.targets.list) if (t.active && t.kind === 'enemy' && Math.hypot(t.pos.x - tx, t.pos.z - tz) < 20) { const q = t.pos.distanceTo(P.pos); if (q < bd) { bd = q; f = t; } }
        if (f) { const fx = f.pos.x - P.pos.x, fz = f.pos.z - P.pos.z, l = Math.hypot(fx, fz) || 1, back = bd < 3 && P.grounded ? -1 : 1; r.move = toStick(fx / l * back, fz / l * back); r.throw = P.aimTarget?.kind === 'enemy' && Math.floor(S.t * 60) % 14 === 0; r.jump = P.grounded && bd < 7 && Math.floor(S.t * 4) % 3 === 0; } else move(d > 2 ? 1 : 0); S.enc ??= B.enc; S.done = B.enc > S.enc;
      }
      else if (op === 'wait') S.done = S.t >= a[0]; else if (op === 'until') { S.done = !!(new Function('G', 'B', 'return ' + a[0])(G, B)); if (a.length > 2) move(1); }
      if (o.done) S.done = !!(new Function('G', 'B', 'return ' + o.done)(G, B)); return r;
    };
    let why = 'timeout'; const n = timeout * 60; const q = P.pos.clone(); for (let i = 0; i < n; i++) { q.copy(P.pos); G.test.run(1 / 60, CL ? () => clumsy(input()) : input); if (CL && P.state !== 'cine' && P.state !== 'zip' && P.prevState !== 'zip' && P.pos.distanceTo(q) > 4 && B.deaths.length === died) { why = 'fell'; H.ev = []; G.test.run(.7); break; } if (S.done) { why = 'ok'; break; } if (B.deaths.length > died) { why = 'died'; G.test.run(1.6); break; } } off();
    return { why, t: +S.t.toFixed(1), p: P.pos.toArray().map(v => +v.toFixed(1)), st: P.state, hp: P.health, aim: P.aimTarget ? P.aimTarget.pos.toArray().map(v => +v.toFixed(0)).join(',') : null };
  };
}, CL);
if (process.env.FILM) await (await import('./juno-film.mjs')).start(g);
let fails = 0, T = 0, prev = null;
if (start || route[0][3]?.cp) { const at = route.slice(0, start || 1).filter(s => s[0] === 'go').pop(); await g.eval(([x, z, y]) => { const h = G.physics.groundAt(x, y ?? 60, z, 120); G.player.teleport(h.point.clone(), Math.PI); G.game.setCheckpoint(h.point, Math.PI); G.cam.snap(); }, [at[1], at[2], at[3]?.y !== undefined ? at[3].y + 3 : undefined]); }
if (CL) { // relocate after every mishap, log time, falls and hits per checkpoint section
  const ys = await g.eval(r => r.map(s => s[0] === 'go' ? G.physics.groundAt(s[1], s.at(-1)?.y !== undefined ? s.at(-1).y + 2 : 95, s[2], 140)?.point.y : null), route);
  const secs = []; let sec = null, bad = 0, lastBad = -1, best = start; const open = i => { sec = { from: i, name: JSON.stringify(route[i].filter(v => typeof v !== 'object')).slice(1, -1).replace(/"/g, ''), time: 0, falls: 0, hits: 0, stuck: 0 }; secs.push(sec); }; open(start); const map = new Map([[start, sec]]);
  for (let i = start, guard = 0; i < route.length && guard < 400; guard++) {
    const h0 = await g.eval(() => B.hurts.length), tm = (route[i].at(-1)?.t || 12), r = await g.eval(([s, t]) => { const a = G.time.t, r = B.step(s, t); r.dt = G.time.t - a; return r; }, [route[i], tm]), h1 = await g.eval(() => B.hurts.length); sec.time += r.dt || 0; const fell = r.why === 'fell' || r.why === 'died'; if (fell) sec.falls++; sec.hits += Math.max(0, h1 - h0 - (r.why === 'fell' ? 1 : 0)); if (process.env.V) console.log(i, JSON.stringify(route[i]), JSON.stringify(r));
    if (r.why === 'ok') { if (route[i].at(-1)?.cp && i > best) { const c = i; if (!map.has(c)) { open(c); map.set(c, sec); } } best = Math.max(best, i); i++; continue; }
    bad = lastBad === i ? bad + 1 : 1; lastBad = i; (sec.log ??= []).push(i + ':' + r.why); const p = await g.eval(() => G.player.pos.toArray());
    if (bad >= 7) { sec.stuck++; bad = 0; const t = route[i]; if (t[0] === 'go') await g.eval(([x, z, y]) => { const h = G.physics.groundAt(x, y ?? 60, z, 120); if (h) G.player.teleport(h.point, G.player.yaw); }, [t[1], t[2], t[3]?.y !== undefined ? t[3].y + 3 : undefined]); i++; continue; }
    let bj = i, bd = 1e9, via = null; for (const v of RM.rescue || []) { const d = Math.hypot(v[0] - p[0], v[1] - p[2], (v[2] - p[1]) * 2.5); if (d < 26 && d < bd) { bd = d; bj = v[4]; via = v; } } const up = ys[i] != null && p[1] > ys[i] + 2.5 ? 3 : 0; for (let j = Math.min(route.length - 1, i + up); j >= Math.max(start, i - 14); j--) { const s = route[j], o = s.at(-1); if (s[0] !== 'go') continue; const y = o?.y ?? ys[j] ?? p[1], d = Math.hypot(s[1] - p[0], s[2] - p[2], (y - p[1]) * 2.5); if (y > p[1] + 3.4 && j > start) continue; if (d < bd - .5) { bd = d; bj = j; via = null; } } if (!via) while (bj > start && bj > i - 4 && ['ring', 'until'].includes(route[bj - 1][0]) && route[bj][0] === 'go' && !route[bj].at(-1)?.cp) bj--; i = bj; if (via) { const a = await g.eval(v => { const a = G.time.t; B.step(['go', v[0], v[1], { r: .1, done: 'G.player.pos.y > ' + v[3] }], 12); return G.time.t - a; }, via); sec.time += a; }
  }
  const s = await g.state(); console.log('CLUMSY ' + JSON.stringify({ level, seed: CL, clear: await g.eval(() => !!B.clear), time: +s.stats.time.toFixed(0), deaths: s.stats.deaths, falls: secs.reduce((a, b) => a + b.falls, 0), hits: secs.reduce((a, b) => a + b.hits, 0), stuck: secs.reduce((a, b) => a + b.stuck, 0), pearls: s.stats.pearls, secs: secs.map(s => ({ ...s, time: +s.time.toFixed(0) })) })); await g.close(); process.exit(0);
}
for (let i = start; i < route.length; i++) {
  let r; for (let k = 0; k < 4; k++) { r = await g.eval(([s, t]) => B.step(s, t), [route[i], route[i].at(-1)?.t || 10]); T += r.t; if (r.why === 'ok') break; console.log(`   step ${i} ${JSON.stringify(route[i])} try ${k + 1}: ${JSON.stringify(r)}`); fails++; if (prefix) await g.shot(`${prefix}-fail${i}`); const cp = route.slice(0, i).map((s, j) => s.at(-1)?.cp ? j : -1).filter(j => j >= 0).pop(); if (r.why === 'died' && k < 3 && cp !== undefined) { i = cp; r.why = 'retry'; break; } }
  if (r.why === 'retry') { if (fails > 5) break; continue; }
  if (r.why !== 'ok') { console.log('STUCK at step', i); await g.shot(`Moss-stuck`); break; }
  if (i % 3 === 0 || process.env.V) console.log(i, JSON.stringify(route[i]), JSON.stringify(r)); if (prefix && (route[i].at(-1)?.shot || (process.env.SHOTS || '').split(',').includes(String(i)))) { await g.run(.05); await g.shot(`${prefix}-${i}`); }
}
await g.run(1); { const fs = await import('fs'); fs.writeFileSync(process.env.BOXOUT, JSON.stringify(await g.eval(() => BOX.filter((_, i) => i % 3 === 0).map(b => b.map(v => +v.toFixed(3)))))); } const s = await g.state(); console.log('RESULT', JSON.stringify({ clear: await g.eval(() => !!B.clear), simTime: +T.toFixed(1), retries: fails, deaths: await g.eval(() => B.deaths), hurts: await g.eval(() => B.hurts), stats: s.stats, game: s.game, errors: await g.eval(() => G.errors.slice(0, 4)) })); if (process.env.FILM) await (await import('./juno-film.mjs')).end(g); await g.close();
