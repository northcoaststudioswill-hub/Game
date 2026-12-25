// Is The Peal fair? node tools/test-peal.mjs [metres=300] [seeds=1,2,3,4,5]    FILM=<name> films the first seed.
// 1. the generator's promise, over many random routes   2. a bot with real inputs climbs each seed
import { openGame } from './lib.mjs';
const [goal = '300', seeds = '1,2,3,4,5'] = process.argv.slice(2); let first = true, bad = 0; const clumsy = !!process.env.CLUMSY;
for (const seed of seeds.split(',')) {
  const g = await openGame({ level: 'peal', q: 'low', w: first && process.env.FILM ? 640 : 320, h: first && process.env.FILM ? 360 : 180, params: 'seed=' + seed }); if (!(await g.eval(() => !!G.booted))) { console.log(await g.eval(() => G.errors)); process.exit(2); }
  if (first) { const r = await g.eval(async () => { const m = await import('/src/world/peal-gen.js'); let n = 0, fail = [], types = {}; for (let s = 1; s <= 300; s++) { const R = m.createRoute(s * 7919); R.upTo(600); for (let i = 1; i < R.nodes.length; i++) { n++; const a = R.nodes[i - 1], b = R.nodes[i]; types[b.type] = (types[b.type] || 0) + 1; if (!m.reachable(a, b)) fail.push([a.type, b.type, Math.hypot(b.x - a.x, b.z - a.z).toFixed(1), (b.y - a.y).toFixed(1)].join(' ')); } } return { n, fails: fail.length, ex: [...new Set(fail)].slice(0, 8), types }; }); console.log(`${r.fails ? 'FAIL' : 'PASS'}  every step reachable: ${r.n} steps on 300 routes to 600 m, ${r.fails} out of reach`, r.ex.join(' | '), JSON.stringify(r.types)); bad += r.fails; if (process.env.FILM) await (await import('./juno-film.mjs')).start(g); }
  await g.eval(clumsy => {
    let act = {}, seedR = 9; const rnd = () => (seedR = (seedR * 16807) % 2147483647) / 2147483647, q = []; window.L = { hits: [], bands: [], over: null }; G.events.on('player:hurt', () => L.hits.push(Math.round(G.player.pos.y))); G.events.on('peal:band', e => L.bands.push(e.name)); G.events.on('peal:over', e => { L.over = e; });
    const HANG = { gong: 1, drifter: 1 };
    window.think = () => {
      const S = G.peal, P = G.player, o = { world: { x: 0, z: 0 }, jump: false, throw: false }; if (!S || S.over) return o; const R = S.route.nodes; let n = R[S.cur + 1], c = R[S.cur]; if (!n) return o;
      if (P.pos.y < c.y - 3.2) { let b = null; for (const m of R) if (m.y > S.waterY + 1 && m.i <= S.cur && (HANG[m.type] ? m.y - P.pos.y < 8 : m.y - P.pos.y < 4.4)) { const p = S.posOf(m), d = Math.hypot(p.x - P.pos.x, p.z - P.pos.z); if (d < 9 && (!b || m.y - d * .4 > b.v)) b = { m, v: m.y - d * .4 }; } if (b) { n = b.m; c = { type: 'x', y: 0 }; } }
      const T = S.posOf(n), dx = T.x - P.pos.x, dz = T.z - P.pos.z, d = Math.hypot(dx, dz) || 1, go = k => { o.world.x = dx / d * k; o.world.z = dz / d * k; }, dn = G.input;
      const lift = (c.type === 'vent' || c.type === 'spring') && P.pos.y > c.y - 1 && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < 3;
      if (HANG[n.type]) {
        const can = P.aimTarget && P.aimTarget.pos.distanceTo(new G.THREE.Vector3(T.x, T.y, T.z)) < 1.6; if (lift && !can && P.pos.y < c.y + (c.type === 'vent' ? 7 : 2.5)) { const x = c.x - P.pos.x, z = c.z - P.pos.z; o.world.x = x; o.world.z = z; } else go(d > .7 ? 1 : 0);
        if (can && P.state !== 'zip' && !(P.state === 'ring' && P.stateTime < .06)) o.throw = !dn.throw.down; else if (P.grounded) { o.jump = !dn.jump.down || P.vel.y > 0; } else { o.jump = P.vel.y > 1; if (P.vel.y < -3 && P.airJumps && !lift && P.pos.y < T.y - 1) o.jump = !dn.jump.down; }
      } else if (lift && P.pos.y < n.y + .7) { o.world.x = (c.x - P.pos.x); o.world.z = (c.z - P.pos.z); }
      else { go(d > .5 ? Math.min(1, d / 1.4) : 0); if (P.grounded) { if (S.cur + 1 === n.i || P.pos.y < n.y - .4) o.jump = !dn.jump.down || P.vel.y > 0; if (Math.abs(P.pos.y - T.y) < .5 && d < n.r) o.jump = false; if (n.type === 'slider' && d > 6.4) o.jump = false; } else { o.jump = P.vel.y > 1; if (P.vel.y < -2.5 && P.airJumps && d > .8 && P.pos.y < T.y + .5) o.jump = !dn.jump.down; } }
      return o;
    };
    window.bot = clumsy ? () => { q.push(think()); const o = q.length > 13 ? q.shift() : {}; if (o.world && rnd() < .02) act.off = (rnd() - .5) * .7; const f = act.off || 0, w = o.world || { x: 0, z: 0 }; return { ...o, throw: o.throw && rnd() > .15, world: { x: w.x * Math.cos(f) - w.z * Math.sin(f), z: w.x * Math.sin(f) + w.z * Math.cos(f) } }; } : think;
  }, clumsy);
  let r; for (let i = 0; i < 60; i++) { r = await g.eval(() => { G.test.run(5, () => bot()); const S = G.peal; return { h: Math.round(S.height), over: S.over, t: Math.round(G.game.stats.time), gap: Math.round(S.water), hp: G.player.health, cur: S.cur, next: S.next && S.next.type, p: G.player.pos.toArray().map(v => +v.toFixed(1)), st: G.player.state }; }); if (process.env.V) console.log(JSON.stringify(r)); if (r.over || r.h >= +goal) break; }
  const l = await g.eval(() => ({ ...L, chain: G.game.stats.bestChain, errors: G.errors.slice(0, 3), ent: G.entities.size, tg: G.targets.list.size, mv: G.physics.movers.size, calls: (G.test.draw(), G.renderer.info.render.calls), tris: G.renderer.info.render.triangles })), ok = r.h >= +goal; if (!ok && !clumsy) bad++;
  console.log(`${clumsy ? 'INFO' : ok ? 'PASS' : 'FAIL'}  seed ${seed}: ${r.h} m in ${r.t} s (${(r.h / r.t).toFixed(1)} m/s), hits ${l.hits.length} at [${l.hits}], best chain ${l.chain}, water ${r.gap} m below, entities ${l.ent} movers ${l.mv} calls ${l.calls} tris ${l.tris}${ok ? '' : '  STOPPED ' + JSON.stringify(r)}${l.errors.length ? ' ERRORS ' + l.errors : ''}`);
  if (first && process.env.FILM) await (await import('./juno-film.mjs')).end(g); first = false; await g.close();
}
process.exit(bad ? 1 : 0);
