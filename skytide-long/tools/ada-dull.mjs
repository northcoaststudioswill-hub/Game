// Where is it dull? The route bot plays; we log every ring, launch, foe, hit and pearl and list the stretches without the verb, and how often the goal is in sight.
// node tools/ada-dull.mjs mesas,wrecks,deep,cathedral        CLUMSY not needed: this measures the level, not the player.
import { openGame } from './lib.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(here, 'bot.mjs'), 'utf8'), a = src.indexOf('await g.eval(CL => {') + 'await g.eval('.length, brain = src.slice(a, src.indexOf('\n}, CL);', a) + 2);
for (const level of (process.argv[2] || 'mesas,wrecks,deep,cathedral').split(',')) {
  const g = await openGame({ level, q: 'low' }); await g.page.evaluate(`(${brain})(0)`);
  await g.eval(() => {
    const D = window.D = { ev: [], see: 0, n: 0, air: 0, run: 0, land: [] }, t = () => +G.game.stats.time.toFixed(1), at = () => G.player.pos.toArray().map(v => Math.round(v)).join(',');
    for (const [e, n] of [['ring', 'ring'], ['enemy:die', 'foe'], ['vent:launch', 'vent'], ['spring', 'spring'], ['player:slam', 'slam']]) G.events.on(e, x => { if (e !== 'ring' || x.target) D.ev.push([t(), n, at()]); });
    let st = ''; const o = G.cam.frame, v = new G.THREE.Vector3(), d = new G.THREE.Vector3(); G.cam.frame = function (a, b) { o.call(G.cam, a, b); if (G.game.state !== 'playing') return; D.n++; const P = G.player; if (P.grounded) D.run++; if (P.state !== st) { st = P.state; if (/bounce|launch|ride/.test(st)) D.ev.push([t(), st, at()]); }
      if (D.n % 10 === 0) { const f = (G.game.level.entities || []).find(e => e.type === 'finish'); if (f) { v.set(...(f.pos.toArray ? f.pos.toArray() : f.pos)); d.copy(v).project(G.camera); if (Math.abs(d.x) < 1 && Math.abs(d.y) < 1 && d.z < 1) { d.copy(v).sub(G.camera.position); const l = d.length(); if (!G.physics.raycast(G.camera.position, d.clone().normalize(), l - 6)) D.see++; } } } };
  });
  const R = (await import(`./routes/${level}.mjs`)).default; for (let i = 0; i < R.length; i++) { let r; for (let k = 0; k < 3; k++) { r = await g.eval(([s, t]) => B.step(s, t), [R[i], R[i].at(-1)?.t || 10]); if (r.why === 'ok') break; } if (r.why !== 'ok') { console.log('stuck', i, JSON.stringify(R[i])); break; } }
  const D = await g.eval(() => ({ ...D, T: G.game.stats.time })), rings = D.ev.filter(e => e[1] === 'ring'); let last = 0, lp = 'start'; const gaps = []; for (const e of [...D.ev, [D.T, 'end', '']]) { if (e[0] - last > 4) gaps.push([+(e[0] - last).toFixed(1), last, lp, e[2]]); last = e[0]; lp = e[2]; }
  console.log(`${level}: ${D.T.toFixed(0)} s, ${rings.length} rings = ${(rings.length / D.T * 60).toFixed(0)} a minute, on foot ${(100 * D.run / D.n).toFixed(0)}%, great bell in sight ${(1000 * D.see / D.n).toFixed(0)}%, quiet stretches over 4 s: ${gaps.sort((a, b) => b[0] - a[0]).slice(0, 6).map(g => `${g[0]}s from ${g[1]}s (${g[2]})`).join('; ')}\n   ${D.ev.map(e => e[0] + e[1]).join(' ')}`); await g.close();
}
