// Random drops: can she get to everything? Every contract is a different site, so this opens a run of them, walks out from the pad in
// every direction, and lists any salvage, job or person she couldn't get near, and any piece of ground that's cut off.
//   node ../tests/reach.cjs 8765 [first] [how many]      a contract's number is how many she's done
const { chromium } = require('playwright'), fs = require('fs'), PORT = process.argv[2] || '8765', A = +(process.argv[3] || 0), N = +(process.argv[4] || 12), SIM = fs.readFileSync(__dirname + '/fast-sim.js', 'utf8');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0, cut = 0;
  for (let n = A; n < A + N; n++) { const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage(); p.on('pageerror', e => { bad++; console.log('ERROR', n, e.message); }); await p.addInitScript(SIM);
    await p.addInitScript(n => localStorage.setItem('qb-save', JSON.stringify({ coldOpen: 1, onboarded: 1, tutDone: 1, weekDone: 1, runs: n, hours: 300 })), n);
    try { await p.goto(`http://localhost:${PORT}/index.html?nocine&gfx=low#run`); await p.waitForFunction(() => window.QB && !document.getElementById('start').disabled, null, { timeout: 90000 }); await p.evaluate(() => { QBSIM.takeOver(1); document.getElementById('start').click(); });
      for (let i = 0; i < 30; i++) if (await p.evaluate(() => { QBSIM.run(() => QB.G.phase === 'play', 400); return QB.G.phase === 'play'; })) break;
      const r = await p.evaluate(() => { const S = 10, key = (i, j) => i * 5000 + j, P = QB.player, ok = (i, j) => QB.inWalk(i / S, j / S, .381), M = QB.SOLID.map; if (!M) return null;
        // from the pad, and from wherever a lift puts her down: once as if nothing but the hand-made boxes were solid, and once with everything solid
        const walk = () => { const seen = new Set(), q = [], from = (x, z) => { const s = [Math.round(x * S), Math.round(z * S)]; for (let r = 0; r < 24; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) if (ok(s[0] + a, s[1] + c)) { const k = key(s[0] + a, s[1] + c); if (!seen.has(k)) { seen.add(k); q.push([s[0] + a, s[1] + c]); } return; } };
          from(P.x, P.z); for (const u of QB.USES) if (/^lift/.test(u.id)) from(u.x, u.z); for (let h = 0; h < q.length; h++) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = q[h][0] + a, j = q[h][1] + c, k = key(i, j); if (!seen.has(k) && ok(i, j)) { seen.add(k); q.push([i, j]); } } return { seen, q }; };
        QB.SOLID.map = null; const was = walk(); QB.SOLID.map = M; const now = walk(), near = (w, x, z, r) => w.q.some(c => Math.hypot(c[0] / S - x, c[1] / S - z) <= r), miss = [], T = (w, x, z, r) => { if (near(was, x, z, r) && !near(now, x, z, r)) miss.push(`${w} ${x.toFixed(1)},${z.toFixed(1)}`); };
        for (const u of QB.USES) T('use ' + u.id, u.x, u.z, u.r); for (const i of QB.HBS.items || []) if (!i.taken) T('salvage ' + i.kind, i.x, i.z, 1.7); for (const e of QB.enemies) if (e.alive) T('enemy ' + (e.name || e.type), e.x, e.z, .8);
        let off = 0, at = null; for (const [i, j] of was.q) if (!now.seen.has(key(i, j)) && ok(i, j)) { off++; at = at || [i / S, j / S]; }
        return { site: QB.RNS.c.name, miss, off: off / S / S, ground: now.q.length / S / S, at }; });
      if (!r) { console.log(n, 'has no map'); bad++; } else { if (r.miss.length) bad++; if (r.off > 1) cut++; console.log(`${r.miss.length ? 'FAIL' : 'PASS'}  ${n} ${r.site.slice(0, 60)}: ${r.ground.toFixed(0)} m2 to walk, ${r.off.toFixed(1)} cut off${r.at ? ' from ' + r.at : ''}${r.miss.length ? ' · CAN\'T REACH ' + r.miss.join(' · ') : ''}`); }
    } catch (e) { bad++; console.log(n, 'stopped', e.message.slice(0, 160)); } await p.close(); }
  console.log(`${bad} of ${N} sites with something out of reach, ${cut} with ground cut off`); await b.close(); process.exit(bad ? 1 : 0); })();
