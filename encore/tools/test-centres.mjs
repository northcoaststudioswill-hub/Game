// node tools/test-centres.mjs [shots]   Each centrepiece broken the way it asks, by the real bull. (Knox)
import { openGame } from './lib.mjs'; let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + n, JSON.stringify(x)); }; const shots = process.argv[2];
for (const f of process.argv[3] ? [+process.argv[3]] : [0, 1, 2, 3]) { const g = await openGame({ level: 'store', floor: f, q: shots || 'low' });
  await g.eval(f => { const V = (x, y, z) => new G.THREE.Vector3(x, y, z), P = G.player; window.V = V; window.R = { clonks: 0, broken: false, t: 0, runs: 0 }; G.events.on('centre:break', e => { if (e.floor === f) R.broken = true; }); G.events.on('player:clonk', () => R.clonks++); G.events.on('player:hurt', () => P.health = 4); window.C = G.stock.items.filter(i => i.tag === 'centre' + f).reduce((a, i) => a.add(i.pos), V(0, 0, 0)).divideScalar(G.stock.items.filter(i => i.tag === 'centre' + f).length); C.y = f * 11;
    window.run = (from, to, sec) => { R.runs++; P.teleport(from, Math.atan2(to.x - from.x, to.z - from.z)); G.cam.snap?.(); G.test.run(sec, () => { const d = V(to.x - from.x, 0, to.z - from.z).normalize(); return { world: { x: d.x, z: d.z }, charge: true }; }, 60, () => { R.t += 1 / 60; return !R.broken; }); }; }, f);
  const dirIn = f % 2 ? -1 : 1;
  const r = await g.eval(async f => { const s = f % 2 ? -1 : 1; for (let k = 0; k < 6 && !R.broken; k++) {
      if (f === 0) run(V(C.x + [0, 4, -4, 2, -2, 0][k], .1, C.z + 15), V(C.x + [1.7, -.5, .5, 2.4, -2.4, 0][k], 0, C.z), 1.6);
      if (f === 1) { const z = C.z + (k % 2 ? 5 : -5), x = k % 2 ? -1 : 1; run(V(C.x + (k % 2 ? 13 : -13) * 1, C.y + .1, z), V(C.x + (k % 2 ? -13 : 13), C.y, z), 1.5); }
      if (f === 2) run(V(C.x + (k % 2 ? 11 : 0), C.y + .1, C.z + (k % 2 ? 0 : 11)), C, 1.5);
      if (f === 3) { const L = G.stock.items.filter(i => i.tag === 'centre3line' && i.type === 'lamp_tall' && i.alive).sort((a, b) => Math.abs(b.pos.x) - Math.abs(a.pos.x)), o = L[0]; if (o) { const d = o.pos.clone().sub(C).setY(0).normalize(); run(o.pos.clone().addScaledVector(d, 8).setY(C.y + .1), o.pos, .8); } }
      G.test.run(3.5, {}, 60, () => { R.t += 1 / 60; return !R.broken; }); } G.test.run(.5); return { ...R, left: G.stock.left('centre' + f), at: P0() }; function P0() { return G.player.pos.toArray().map(v => +v.toFixed(1)); } }, f);
  ok(['pyramid', 'carousel', 'glasshouse', 'great clock'][f], r.broken, r); if (shots) await g.shot('Knox-cent' + f); const er = await g.eval(() => G.errors.slice(0, 3)); if (er.length) console.log(er); await g.close(); }
console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exitCode = bad ? 1 : 0;
