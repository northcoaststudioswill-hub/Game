// balance: plays whole seasons through the debug API, building and defending. node tests/bot.js [n]
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1]));
await p.goto('file://' + __dirname + '/../index.html'); await p.route('**/three.module.js', r => r.abort()); await p.waitForFunction(() => window.__tm); await p.waitForTimeout(300);
const out = await p.evaluate(([N, SE, DF]) => { const T = __tm; T.FAST = true; const R = {};
  const ORDER = ['june', 'trish', 'brick', 'gary', 'cache', 'zeke', 'volt', 'vern', 'rhett', 'glenn'], PADO = [10, 8, 9, 11, 2, 3, 0, 1, 6, 7, 4, 5, 14, 12, 13, 15, 16];
  const freeLots = () => T.LOTS.map((l, i) => i).filter(i => !T.S.b['L' + i] && T.lotOpen(i)), nearHomes = i => { const L = T.LOTS[i]; return Object.keys(T.S.b).filter(id => T.S.b[id].kind === 'home').reduce((n, id) => n + (Math.hypot(T.LOTS[+id.slice(1)].x - L.x, T.LOTS[+id.slice(1)].y - L.y) < 85 ? 1 : 0), 0); };
  const bestLot = (k) => { const f = freeLots(); if (!f.length) return -1; if (k === 'home') return f.sort((a, b) => Math.hypot(T.LOTS[a].x - 180, T.LOTS[a].y - 290) - Math.hypot(T.LOTS[b].x - 180, T.LOTS[b].y - 290))[0]; return f.sort((a, b) => nearHomes(b) - nearHomes(a))[0]; };
  function manage() { const S = T.S; { const E = T.economy(), k = ['S', 'W', 'E', 'N'].find(k => !S.dist[k]); if (k && E.res >= T.dPop() && S.jar >= T.dCost() + 60 && freeLots().length < 7) T.openDistrict(k); } let g = 20; while (g--) { const E = T.economy(), homes = Object.keys(S.b).filter(id => S.b[id].kind === 'home');
      for (const id of Object.keys(S.b)) if (S.b[id].dark && S.jar >= (S.b[id].kind ? 10 : 25)) T.relight(id);
      if (E.res - E.emp > 2 && S.jar >= 45) { if (T.build(S.jar >= 60 && Math.random() < .3 ? 'bar' : 'diner', bestLot('diner'))) continue; }
      if (E.happy < 55 && S.jar >= 40) { if (T.build('park', bestLot('park'))) continue; }
      if (E.res >= E.cap * .75 && E.happy >= 50 && S.jar >= 45) { const full = homes.find(id => S.b[id].lvl === 1 && S.b[id].occ >= 5); if (full && S.jar >= 60 && T.upLot(full)) continue; if (T.build('home', bestLot('home'))) continue; }
      if (S.day >= 3) { const u = ['six', 'church', 'lucky', 'gutter'].find(k => !Object.values(S.b).some(b => b.kind === k) && S.jar >= T.KIND[k].c + 80); if (u && T.build(u, bestLot('diner'))) continue; }
      break; }
    if (T.arcBeat && S.jar > 320 && S.day >= 3) for (const k of T.seasonArcs().on) if (S.jar > 320) T.arcBeat(k); }
  function defend() { const S = T.S; let g = 40; while (g--) { const nxt = ORDER.find(id => !S.towers.some(t => t.id === id)), pad = PADO.find(i => !S.towers.some(t => t.pad === i)), n = S.towers.length, ups = S.towers.filter(t => t.lvl < 3 && T.TW[t.id].d).sort((a, b) => a.lvl - b.lvl)[0];
      if (nxt && n < 3 + S.day * .8 && S.jar >= T.TW[nxt].c + 20) { T.placeTower(nxt, pad); continue; } if (ups && n >= 3 && S.jar >= Math.round(T.TW[ups.id].c * (ups.lvl === 1 ? 1 : 1.6)) + 40) { T.upTower(ups.pad); continue; } break; } }
  function day(mode) { const S = T.S; if (mode === 'smart') { for (const id of ['L']) ; manage(); defend(); manage(); if (S.day === 1) { T.placeTower('june', 10); T.placeTower('trish', 11); } }
    else { let g = 30; while (g--) { if (Math.random() < .5) { const f = freeLots(), k = T.KIND && Object.keys(T.KIND)[Math.floor(Math.random() * 7)]; if (f.length && T.build(k, f[Math.floor(Math.random() * f.length)])) continue; } const left = T.REG.filter(id => !S.towers.some(t => t.id === id) && T.TW[id].c <= S.jar); if (!left.length) break; const pads = T.PADS.map((_, i) => i).filter(i => T.padOpen(i) && !S.towers.some(t => t.pad === i)); T.placeTower(left[Math.floor(Math.random() * left.length)], pads[Math.floor(Math.random() * pads.length)]); } }
    T.startNight(); let t = 0; while (S.phase === 'night' && !S.over && t < 400) { T.run(2); t += 2; if (mode === 'smart') { T.beef(); T.light(); if (S.down) { T.party(); if (S.jar > 40) T.buyTime(); } } } if (t >= 400) return 'stuck'; }
  for (const mode of ['smart', 'random']) { const r = R[mode] = { win: 0, chord: 0, dark: 0, stuck: 0, days: 0, jar: 0, peak: 0, endpop: 0, happy: 0, lots: 0, n: N };
    for (let i = 0; i < N; i++) { T.newGame(1000 + i * 7919, DF); let g = 20 * SE, st; for (;;) { while (!T.S.over && g-- > 0 && st !== 'stuck') st = day(mode); if (T.S.over === 'win' && (T.S.season || 1) < SE) { T.renew(); continue; } break; } r.season = (r.season || 0) + (T.S.season || 1) / N; const S = T.S, E = T.economy(); r[S.over || 'stuck']++; r.days += S.day; r.jar += S.jar; r.peak += S.peak || 0; r.endpop += E.res; r.happy += E.happy; r.lots += Object.keys(S.b).filter(id => S.b[id].kind).length; r.dist = (r.dist || 0) + Object.keys(S.dist).length / N; }
    for (const k of ['days', 'jar', 'peak', 'endpop', 'happy', 'lots']) r[k] = +(r[k] / N).toFixed(1); }
  return R; }, [+process.argv[2] || 40, +process.argv[3] || 1, process.argv[4] === undefined ? 1 : +process.argv[4]]);
console.log(JSON.stringify({ errs, out })); await b.close(); })();
