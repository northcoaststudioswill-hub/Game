// Good Paper (game/levels/paper.js): the alias, the two who'd know her, the three notes, her mother. node paper.cjs <port>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const SIM = fs.readFileSync(path.join(__dirname, 'fast-sim.js'), 'utf8'), port = process.argv[2] || 8785;
let pass = 0, fail = 0; const ok = (c, n, x = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${n}${x !== '' ? '  · ' + x : ''}`); c ? pass++ : fail++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async (hash, save) => { const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => m.type() === 'error' && /level failed|Error:/.test(m.text()) && p.errs.push(m.text().slice(0, 160)));
    await p.addInitScript(SIM); await p.addInitScript(s => { if (!sessionStorage.k) { sessionStorage.k = 1; localStorage.setItem('qb-save', JSON.stringify({ coldOpen: 1, onboarded: 1, tutDone: 1, weekDone: 1, hours: 300, crateRead: 1, ...s })); } }, save);
    await p.goto(`http://localhost:${port}/index.html?nocine&gfx=low#${hash}`); await p.waitForFunction(() => window.QB && !document.getElementById('start').disabled, null, { timeout: 60000 });
    await p.evaluate(() => { QBSIM.takeOver(3); document.getElementById('start').click(); window.until = (f, s = 60) => { if (s >= 60) s *= 3; /* a conversation is read at reading speed */ const t = QB.G.t; QBSIM.run(() => f() || QB.G.t - t > s, 60000); return !!f(); }; window.wait = s => { const t = QB.G.t; QBSIM.run(() => QB.G.t - t > s, 6000); };
      window.buy = (id, n) => { const S = QB.XS.paper, u = QB.USES.find(q => q.id === id); S.seen = 0; u.use(); until(() => QB.G.choosing); const o = [...document.getElementById('chopts').children]; const t = o.map(q => q.textContent); o[n < 0 ? o.length + n : n].click(); until(() => QB.G.input && !S.busy || S.step !== 'buy'); return t; }; });
    return p; };
  const start = p => p.evaluate(() => until(() => QB.XS.paper && QB.XS.paper.step === 'buy' && QB.G.input, 90));
  const lane1 = async () => {
    const p = await open('paper', { reportedKilled: 1 }); ok(await start(p), 'she gets into the hall, and the buying starts');
    ok(await p.evaluate(() => { let f = null; QB.player.h.root.traverse(o => { if (o.material && o.material.map && o.geometry && o.geometry.type) f = f || o; }); return QB.player.h.face && QB.player.h.face.name === 'TENDER' && !QB.player.h.face.ch; }), 'it is her own head on Ilse Varga\'s coat');
    const see = await p.evaluate(() => { const S = QB.XS.paper, e = S.EYES[0], P = QB.player, put = d => { e.i = 0; e.t = 99; e.yaw = e.looks[0][0]; P.x = e.g.x + Math.sin(e.yaw) * d; P.z = e.g.z + Math.cos(e.yaw) * d; P.vx = P.vz = 0; };
      for (const o of S.EYES) if (o !== e) { o.i = 1; o.t = 99; } S.seen = 0; put(3); wait(.5); const a = S.seen; put(-3); wait(1.4); const c = S.seen; return [a, c]; });
    ok(see[0] > .1, 'in front of Idris, he starts to wonder', see[0].toFixed(2)); ok(see[1] < see[0], 'behind him, he stops', see[1].toFixed(2));
    const cov = await p.evaluate(() => { const S = QB.XS.paper, e = S.EYES[0], P = QB.player, g = Object.values(QB.BHS.npcs).find(n => /^GUEST-3/.test(n.name || '')) || QB.BHS.npcs['GUEST-3'], ox = g.x, oz = g.z; S.seen = 0; e.yaw = e.looks[0][0]; e.t = 99; P.x = e.g.x + Math.sin(e.yaw) * 4; P.z = e.g.z + Math.cos(e.yaw) * 4; g.x = e.g.x + Math.sin(e.yaw) * 2; g.z = e.g.z + Math.cos(e.yaw) * 2; wait(.5); const r = S.seen; g.x = ox; g.z = oz; return r; });
    ok(cov < .02, 'somebody standing between them hides her', cov.toFixed(2));
    const sp = await p.evaluate(() => { const S = QB.XS.paper, e = S.EYES[0], P = QB.player; S.seen = 0; e.yaw = e.looks[0][0]; e.t = 99; P.x = e.g.x + Math.sin(e.yaw) * 2; P.z = e.g.z + Math.cos(e.yaw) * 2; const c = until(() => S.caught === 1, 12); const back = until(() => QB.G.input && !S.busy, 40); return [c, back, P.z, S.step, S.seen]; });
    ok(sp[0] && sp[1] && sp[2] > -3 && sp[3] === 'buy', 'known: she walks out to the doors and can start again', `z ${sp[2].toFixed(1)}`);
    const t = await p.evaluate(() => { const S = QB.XS.paper; S.heard = {}; for (const e of S.EYES) { e.i = 0; e.t = 1e9; } const o = buy('p-marg', -1); S.heard.ade = 1; const q = buy('p-ade', 0); return [o.length, q.length, S.have.marg, S.have.ade, S.left]; });
    ok(t[0] === 2 && t[1] === 3, 'what she overheard is an extra thing to say', `${t[0]} then ${t[1]}`); ok(t[2] === 24 && t[3] === 10 && t[4] === 26, 'and it changes the price', t.slice(2).join(' / '));
    const e = await p.evaluate(() => { const S = QB.XS.paper; buy('p-oka', -1); until(() => S.step === 'ruth', 80); const st = S.step; QB.USES.find(u => u.id === 'p-ruth').use(); until(() => QB.G.choosing); document.getElementById('chopts').children[1].click(); until(() => QB.G.phase !== 'play', 90); return [st, S.close, JSON.parse(localStorage.getItem('qb-save')).paper]; });
    ok(e[0] === 'ruth', 'three notes, and her mother comes in'); ok(e[1] === 1, 'short of hours: Derya puts hers in'); ok(e[2] && e[2].ruth === 'cups' && e[2].spent === 64 && e[2].derya === 1, 'kept in the save', JSON.stringify(e[2])); ok(!p.errs.length, 'no errors in the hall', p.errs[0] || ''); await p.close(); };
  const lane2 = async () => {
    const p = await open('tug', { reportedKilled: 1, tLoyal: 1 }); await p.evaluate(() => until(() => QB.G.phase === 'play' && QB.G.t > 6, 30)); const r = await p.evaluate(() => { const u = QB.USES.find(q => q.id === 'go-paper'); return u && [u.label(), Math.hypot(u.x, u.z) > 0]; }); ok(r, 'on the tug, once they are all dead: Yusuf\'s boat', r && r[0]);
    const g = await p.evaluate(() => { QB.USES.find(q => q.id === 'go-paper').use(); return until(() => location.hash === '#paper', 25); }).catch(() => true); ok(g, 'and it takes her there'); ok(!p.errs.length, 'no errors on the tug', p.errs[0] || ''); await p.close();
    const q = await open('tug', {}); await q.evaluate(() => until(() => QB.G.phase === 'play' && QB.G.t > 3, 30)); ok(await q.evaluate(() => !QB.USES.some(u => u.id === 'go-paper')), 'not before'); await q.close(); };
  await Promise.all([lane1(), lane2()].map(q => q.catch(e => ok(false, 'ran', e.message.slice(0, 200)))));
  console.log(`${pass} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
})();
