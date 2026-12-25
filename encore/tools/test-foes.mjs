// node tools/test-foes.mjs [foes]   Day one question: what if I just hold the button? (Knox)
// holder: CHARGE down for ever, steers at the nearest foe. butter: runs at the nearest foe and taps butt on a beat.
// reader: reacts 0.25 s late. Circles outside their reach, goes for whoever is off balance, or swerves round a planted front.
import { openGame } from './lib.mjs';
const sets = process.argv[2] === 'beasts' ? ['dancer,dancer', 'tiger,tiger', 'tiger,shield', 'teapot,shield', 'gnome,gnome,spear'] : process.argv[2] ? [process.argv[2]] : ['shield,shield', 'shield,spear', 'shield,shield,spear', 'spear,spear']; const real = process.argv[2] === 'real'; if (real) sets.splice(0, 9, ...(process.argv[3] ? process.argv[3].split(',').map(Number) : [0, 1, 2, 3, 4])); const N8 = real || process.env.N8; let g = await openGame({ level: real ? 'store' : 'arena', params: 'foes=none' }); await g.run(.2); const sum = [];
for (const set of sets) {
  const res = await g.eval(([set, N8]) => {
    const P = G.player, V = (x, y, z) => new G.THREE.Vector3(x, y, z), out = {}; const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const fight = (kind, k, seed) => {
      for (const e of [...G.entities]) if (e.ctl?.kind || (e.encounter && e.encounter.id === 'x')) G.removeEntity(e); G.foes.tokens = 0; let hurts = 0, deaths = 0, clear = false, how = {}; const def = typeof set === 'number' ? G.game.level.entities.find(e => e.type === 'encounter' && e.floor === set) : null, O = def ? def.pos.clone() : V(0, 0, 0), n = def ? 1 : set.split(',').length; let rnd = seed * 7919 % 997 / 997; const rand = () => (rnd = (rnd * 9301 + .49297) % 1);
      const why = {}, seen0 = f => { const v = f.pos.clone().setY(f.pos.y + 1).project(G.camera); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1 ? 'seen' : 'UNSEEN'; }; const offs = [G.events.on('player:hurt', () => { hurts++; P.health = 4; const f = [...G.foes.list].filter(f => !f.dead).sort((a, b) => flat(a.pos, P.pos) - flat(b.pos, P.pos))[0]; const k = f ? `${f.type.replace('guard_', '')} ${f.state} ${seen0(f)} P:${P.state === 'hurt' ? lastSt : P.state} ${flat(f.pos, P.pos).toFixed(0)}m` : 'none'; why[k] = (why[k] || 0) + 1; }), G.events.on('encounter:clear', () => clear = true), G.events.on('foe:break', e => how[e.how] = (how[e.how] || 0) + 1)];
      if (def) { const h = G.stock.items; for (const c of [...G.foes.encounters]) if (c.state === 'wait') c.skip(); P.teleport(O.clone().add(V(rand() * 2 - 1, .1, 0)), Math.PI); } else P.teleport(V(rand() * 6 - 3, .1, 17), Math.PI); P.health = 4; G.cam.snap?.(); const ent = G.spawn(def ? { ...def, id: 'x' } : { type: 'encounter', id: 'x', pos: V(0, 0, 0), radius: 14, foes: set.split(',').map((t, i) => ({ type: t, pos: [(i - (n - 1) / 2) * 5, 0, -4 - (i % 2) * 3], yaw: 0 })) });
      let t = 0, lastSt = '', side = 1, seen = new Map(), mode = 'circle', goal = null, mt = 0;
      while (!clear && t < 60) { t += 1 / 60; mt += 1 / 60; const L = [...G.foes.list].filter(f => !f.dead).sort((a, b) => flat(a.pos, P.pos) - flat(b.pos, P.pos)), f = L[0], o = { world: { x: 0, z: 0 }, charge: false, jump: false, plant: false }; const to = (x, z) => { const d = Math.hypot(x, z) || 1; o.world = { x: x / d, z: z / d }; };
        if (!f) to(O.x - P.pos.x, O.z - P.pos.z);
        if (f && kind === 'hold') { to(f.pos.x - P.pos.x, f.pos.z - P.pos.z); o.charge = true; }
        if (f && kind === 'butt') { to(f.pos.x - P.pos.x, f.pos.z - P.pos.z); o.charge = (t % k) < .06; }
        if (f && kind === 'read') {
          for (const e of L) if (e.open()) { if (!seen.has(e)) seen.set(e, t); } else seen.delete(e);
          const open = L.find(e => e.type === 'teapot' && e.state !== 'thrust' && !L.some(o => o !== e && o.type !== 'teapot' && flat(o.pos, P.pos) < 5)) || L.find(e => seen.has(e) && t - seen.get(e) > k && flat(e.pos, P.pos) < 9);
          if (open) { to(open.pos.x - P.pos.x, open.pos.z - P.pos.z); o.charge = true; }
          else { // stand just outside the nearest one's reach, sideways to him, so that he comes, strikes and misses
            const danger = L.find(e => (e.state === 'tell' && e.t > k * .6 || e.state === 'thrust') && flat(e.pos, P.pos) < e.T.reach + 2.5), e = danger || f, dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 1, ideal = Math.min(e.T.reach - .3, e.type === 'tiger' ? 6 : e.type === 'teapot' ? 3 : 9), c = Math.hypot(P.pos.x - O.x, P.pos.z - O.z), far = def ? (def.radius || 9) * .8 : 20;
            if (danger) to(dx / d - dz / d * side * 1.2, dz / d + dx / d * side * 1.2); else { const back = d < ideal ? .8 : d > ideal + 1 ? -1 : 0, pull = c > far ? 2 : 0; if (back || pull) to(dx / d * back - dz / d * side * .6 - (P.pos.x - O.x) / (c || 1) * pull, dz / d * back + dx / d * side * .6 - (P.pos.z - O.z) / (c || 1) * pull); }
            if (rand() < .004) side = -side; }
        }
        lastSt = P.state; G.test.run(1 / 60, o); if (G.game.state === 'dead') { G.test.run(1.4); deaths++; } }
      offs.forEach(f => f()); G.removeEntity(ent); for (const e of [...G.entities]) if (e.ctl?.kind) G.removeEntity(e); return { t: +t.toFixed(1), hurts, clear, how, why }; };
    for (const [kind, ks] of N8 ? [['hold', [1, 2, 3, 4, 5, 6, 7, 8]], ['butt', [.3, .42, .6, .8]], ['read', [.2, .25, .3, .25, .28, .22, .33, .25]]] : [['hold', [1, 2, 3, 4]], ['butt', [.3, .42, .6, .8]], ['read', [.2, .25, .3, .25]]]) out[kind] = ks.map((k, i) => fight(kind, k, i + 1)); return out; }, [set, !!N8]);
  const m = (r, k) => r.reduce((s, x) => s + x[k], 0) / r.length, row = [set]; for (const [kind, r] of Object.entries(res)) { console.log(String(set).padEnd(22), kind.padEnd(5), m(r, 't').toFixed(1).padStart(5), 's  hits', m(r, 'hurts').toFixed(1), ' ', r.map(x => `${x.t}s ${x.hurts}h ${JSON.stringify(x.how).replace(/["{}]/g, '')}${x.clear ? '' : ' NOT CLEARED'}`).join(' | ')); if (kind === 'read') { const w = {}; for (const x of r) for (const [k, n] of Object.entries(x.why)) w[k] = (w[k] || 0) + n; if (Object.keys(w).length) console.log('   reader hurt by', JSON.stringify(w)); } row.push(m(r, 't'), m(r, 'hurts'), r.filter(x => x.clear && !x.hurts).length); } sum.push(row);
}
for (const [set, ht, hh, , bt, bh, , rt, rh, ru] of sum) console.log((real ? 'floor ' : '') + String(set).padEnd(22), `hold ${(ht / rt).toFixed(1)}x ${hh.toFixed(1)} hits   butt ${(bt / rt).toFixed(1)}x ${bh.toFixed(1)} hits   reader ${rt.toFixed(1)} s, unhurt ${ru}/${N8 ? 8 : 4}`, ht / rt >= 2 && hh >= 2 && ru >= (N8 ? 7 : 3) ? 'PASS' : 'FAIL');
console.log(JSON.stringify(await g.eval(() => G.errors.slice(0, 4)))); await g.close();
