// node tools/bot.mjs <level> [fromStep] [shotsPrefix]    Finishes a level through real inputs (G.input.override) using tools/routes/<level>.mjs.
// Route steps: ['go',x,z,{r,air,y}] run there, jumping gaps and walls  ['ring',x,y,z] get to that target and ring it  ['slam',x,z]  ['wait',sec]  ['until',fnString]  ['swim',x,y,z]
import { openGame } from './lib.mjs';
const [level = 'mesas', from = '0', prefix] = process.argv.slice(2); const route = (await import(`./routes/${level}.mjs`)).default, start = +from;
const g = await openGame({ level: level.split('-')[0], q: 'low' }); if (g.logs.length) console.log(g.logs.slice(0, 5));
await g.eval(() => {
  const B = window.B = { deaths: [], hurts: [] }; G.events.on('player:death', e => B.deaths.push(e.pos.toArray().map(v => +v.toFixed(1)).join(',') + ' ' + e.reason)); G.events.on('player:hurt', () => B.hurts.push(G.player.pos.toArray().map(v => +v.toFixed(1)).join(','))); G.events.on('level:clear', () => B.clear = true); B.door = 0; B.enc = 0; G.events.on('encounter:clear', () => B.enc++); G.events.on('lamp:door', () => B.door++);
  const toStick = (wx, wz) => { const y = G.cam.yaw, s = Math.sin(y), c = Math.cos(y); return { x: -c * wx + s * wz, y: s * wx + c * wz }; };
  B.step = (st, timeout) => {
    const [op, ...a] = st, P = G.player, o = typeof a.at(-1) === 'object' ? a.pop() : {}, S = { t: 0, jumped: 0, stuck: 0, thrown: 0, slam: 0, done: false }; let died = B.deaths.length, rung = false; const off = G.events.on('ring', e => { if (e.target && op === 'ring' && Math.hypot(e.target.pos.x - a[0], e.target.pos.y - a[1], e.target.pos.z - a[2]) < 3) rung = true; });
    const input = () => {
      const r = { move: { x: 0, y: 0 }, jump: false, throw: false, slam: false }; S.t += 1 / 60;
      const tx = op === 'ring' || op === 'swim' ? a[0] : a[0], tz = op === 'ring' || op === 'swim' ? a[2] : a[1], dx = tx - P.pos.x, dz = tz - P.pos.z, d = Math.hypot(dx, dz), move = k => { r.move = toStick(dx / (d || 1) * k, dz / (d || 1) * k); };
      if (op === 'go') {
        move(Math.min(1, d / (o.r || 1.2) * .8 + .25)); const ux = dx / d, uz = dz / d, sp = P.speed;
        const g1 = G.physics.groundAt(P.pos.x + ux * 1.1, P.pos.y + 1.2, P.pos.z + uz * 1.1, 1.2 + (o.drop ?? 1.1)), gT = G.physics.groundAt(tx, (o.y ?? P.pos.y + 12), tz, 60);
        if (P.grounded) { S.air = false; S.stuck = sp < 2.2 && S.t > .3 ? S.stuck + 1 : 0; if ((!g1 && d > 2) || S.stuck > 6 || (o.jump && S.t > .1)) { r.jump = true; S.jumped = S.t; S.stuck = 0; } }
        else { r.jump = P.vel.y > 0; const under = G.physics.groundAt(P.pos.x + ux * .8, P.pos.y + .5, P.pos.z + uz * .8, 5); if (P.vel.y < 1 && !S.air && (!under || (gT && gT.point.y > P.pos.y + .6)) && d > 1.2) { S.air = true; r.jump = !G.input.jump.down; if (!r.jump) S.air = false; } }
        if (o.nojump) r.jump = false;
        S.done = d < (o.r || 1.2) && P.grounded && (o.y === undefined || Math.abs(P.pos.y - o.y) < 2.5);
      } else if (op === 'ring') {
        move(d > .6 ? 1 : 0); const at = P.aimTarget, dy = a[1] - P.pos.y - .75, D = Math.hypot(d, dy), ok = at && Math.hypot(at.pos.x - a[0], at.pos.y - a[1], at.pos.z - a[2]) < 3;
        const g1 = G.physics.groundAt(P.pos.x + dx / d * 1.1, P.pos.y + 1.2, P.pos.z + dz / d * 1.1, 4);
        if (P.grounded) { S.air = false; if (ok && D < (o.range || 10)) r.throw = !G.input.throw.down; else if (!g1 || S.stuck > 6) r.jump = !G.input.jump.down; S.stuck = P.speed < 2 && S.t > .3 ? S.stuck + 1 : 0; }
        else { r.jump = P.vel.y > 0; if (ok && P.vel.y < (o.vy ?? 7) && P.stateTime > .05) r.throw = !G.input.throw.down; else if (P.vel.y < -3 && !S.air) { S.air = true; r.jump = !G.input.jump.down; } }
        S.done = rung && P.state !== 'zip';
      } else if (op === 'slam') {
        move(d > .5 ? Math.min(1, d / 2) : 0); if (P.grounded && d < 1.2 && !S.slam) { r.jump = true; S.jumped = 1; } else if (!P.grounded && S.jumped) { r.jump = P.vel.y > 2; if (P.vel.y < 2 && d < 1.2) { r.slam = true; S.slam = 1; } } S.done = S.slam && P.stateTime > .05 && P.state !== 'slam' && S.t > .6;
      } else if (op === 'swim') { move(d > .5 ? 1 : 0); r.jump = P.pos.y < a[1] - .6 && Math.floor(S.t * 5) % 2 === 0; r.slam = P.pos.y > a[1] + 2; S.done = d < 2 && Math.abs(P.pos.y - a[1]) < 2.2; }
      else if (op === 'fight') { // walk at the nearest foe near (x,z), jump, throw whenever something is in the lock
        let f = null, bd = 1e9; for (const t of G.targets.list) if (t.active && t.kind === 'enemy' && Math.hypot(t.pos.x - tx, t.pos.z - tz) < 20) { const q = t.pos.distanceTo(P.pos); if (q < bd) { bd = q; f = t; } }
        if (f) { const fx = f.pos.x - P.pos.x, fz = f.pos.z - P.pos.z, l = Math.hypot(fx, fz) || 1, back = bd < 3 && P.grounded ? -1 : 1; r.move = toStick(fx / l * back, fz / l * back); r.throw = P.aimTarget?.kind === 'enemy' && Math.floor(S.t * 60) % 14 === 0; r.jump = P.grounded && bd < 7 && Math.floor(S.t * 4) % 3 === 0; } else move(d > 2 ? 1 : 0); S.enc ??= B.enc; S.done = B.enc > S.enc;
      }
      else if (op === 'wait') S.done = S.t >= a[0]; else if (op === 'until') { S.done = !!(new Function('G', 'B', 'return ' + a[0])(G, B)); if (a.length > 2) move(1); }
      if (o.done) S.done = !!(new Function('G', 'B', 'return ' + o.done)(G, B)); return r;
    };
    let why = 'timeout'; const n = timeout * 60; for (let i = 0; i < n; i++) { G.test.run(1 / 60, input); if (S.done) { why = 'ok'; break; } if (B.deaths.length > died) { why = 'died'; G.test.run(1.6); break; } } off();
    return { why, t: +S.t.toFixed(1), p: P.pos.toArray().map(v => +v.toFixed(1)), st: P.state, hp: P.health, aim: P.aimTarget ? P.aimTarget.pos.toArray().map(v => +v.toFixed(0)).join(',') : null };
  };
});
if (process.env.FILM) await (await import('./juno-film.mjs')).start(g);
let fails = 0, T = 0, prev = null;
if (start || route[0][3]?.cp) { const at = route.slice(0, start || 1).filter(s => s[0] === 'go').pop(); await g.eval(([x, z, y]) => { const h = G.physics.groundAt(x, y ?? 60, z, 120); G.player.teleport(h.point.clone(), Math.PI); G.game.setCheckpoint(h.point, Math.PI); G.cam.snap(); }, [at[1], at[2], at[3]?.y !== undefined ? at[3].y + 3 : undefined]); }
for (let i = start; i < route.length; i++) {
  let r; for (let k = 0; k < 4; k++) { r = await g.eval(([s, t]) => B.step(s, t), [route[i], route[i].at(-1)?.t || 10]); T += r.t; if (r.why === 'ok') break; console.log(`   step ${i} ${JSON.stringify(route[i])} try ${k + 1}: ${JSON.stringify(r)}`); fails++; if (prefix) await g.shot(`${prefix}-fail${i}`); const cp = route.slice(0, i).map((s, j) => s.at(-1)?.cp ? j : -1).filter(j => j >= 0).pop(); if (r.why === 'died' && k < 3 && cp !== undefined) { i = cp; r.why = 'retry'; break; } }
  if (r.why === 'retry') { if (fails > 5) break; continue; }
  if (r.why !== 'ok') { console.log('STUCK at step', i); await g.shot(`Moss-stuck`); break; }
  if (i % 3 === 0 || process.env.V) console.log(i, JSON.stringify(route[i]), JSON.stringify(r)); if (prefix && (route[i].at(-1)?.shot || (process.env.SHOTS || '').split(',').includes(String(i)))) { await g.run(.05); await g.shot(`${prefix}-${i}`); }
}
await g.run(1); const s = await g.state(); console.log('RESULT', JSON.stringify({ clear: await g.eval(() => !!B.clear), simTime: +T.toFixed(1), retries: fails, deaths: await g.eval(() => B.deaths), hurts: await g.eval(() => B.hurts), stats: s.stats, game: s.game, errors: await g.eval(() => G.errors.slice(0, 4)) })); if (process.env.FILM) await (await import('./juno-film.mjs')).end(g); await g.close();
