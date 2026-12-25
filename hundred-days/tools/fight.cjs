// Fights with the pad only, on a clock driven by hand, and says how it went.
//   node tools/fight.cjs <kind[:n[:level]],...> [--skill good|average|careless|all] [--runs 6] [--place spot] [--knows a,b] [--assist full] [--layout adventure] [--sim '{"drift":[0.1,0,0,0]}'] [--shots out.jpg --every 1.2 --px 420] [-v]
// Reads the game's state the way eyes would (with a delay and mistakes), and only ever writes to window.__pad.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d), has = (k) => process.argv.includes(k);
const list = (process.argv[2] || 'watch:1').split(',').map((s) => { const [a, ...more] = s.split('+'), [kind, n, level] = a.split(':'); if (more.length) return { kind: s, all: s.split('+').map((q) => { const [k, m, l] = q.split(':'); return { kind: k, n: m ? +m : undefined, level: l ? +l : undefined }; }) }; return { kind, n: n ? +n : undefined, level: level ? +level : undefined }; });
const skills = arg('--skill', 'average') === 'all' ? ['good', 'average', 'careless'] : arg('--skill', 'average').split(','), runs = +arg('--runs', 6), shots = arg('--shots', null);
const clock = fs.readFileSync(path.join(__dirname, 'player.cjs'), 'utf8').match(/const clock = (\(\) => \{[\s\S]*?\n\});/)[1];
const hands = fs.readFileSync(path.join(__dirname, 'fighter.js'), 'utf8');
(async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: shots ? 960 : 160, height: shots ? 600 : 100 } }), err = [];
  page.on('pageerror', (e) => err.push(e.message + (e.stack || '').split('\n').slice(0, 4).join('\n'))); page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text())) err.push(m.text()); });
  await page.addInitScript(`(${clock})()`); await page.addInitScript(fs.readFileSync(path.join(__dirname, 'pad.js'), 'utf8'));
  await page.goto('file://' + path.resolve(__dirname, '..', process.env.PAGE || 'game.html') + `?new&debug&quality=balanced&day=${arg('--day', 30)}&h=${arg('--hour', 11)}`);
  await page.waitForFunction("window.__done === true || /^Error/.test(document.querySelector('#loading p')?.textContent)", null, { timeout: 300000 });
  if (arg('--layout', null)) await page.evaluate((l) => __layout(l), arg('--layout')); if (arg('--sim', null)) await page.evaluate((o) => Object.assign(__sim, o), JSON.parse(arg('--sim'))); // tools/pad.js
  await page.evaluate(hands); await page.evaluate(({ s, know, assist }) => { const G = __api.G; if (__v.on === false) __v.start(); const draw = G.post.render.bind(G.post); G.post.render = (...a) => { if (window.__see) draw(...a); }; if (!s) __blind(); for (const k of know) G.fight.learn(k, true); if (assist) G.fight.setAssist(assist); document.querySelector('#debug').style.display = 'none'; }, { s: !!shots, know: arg('--knows', '') ? arg('--knows').split(',') : [], assist: arg('--assist', null) });
  const files = [], out = [], T0 = Date.now();
  for (const foe of list) for (const skill of skills) {
    const R = [];
    for (let r = 0; r < runs; r++) {
      await page.evaluate(([foe, skill, seed, place]) => window.__spar(foe, skill, seed, place), [foe, skill, r * 77 + 5, arg('--place', null)]);
      let res = null, k = 0, next = 0; while (!res) { res = await page.evaluate(([ms, see]) => window.__run(ms, see), [shots ? 1000 * +arg('--every', 1.2) : 4000, !!shots]); if (shots && files.length < +arg('--max', 24)) { const f = `${shots}.${String(files.length).padStart(3, '0')}.png`; await page.screenshot({ path: f }); files.push(f); } if (++k > (shots ? 200 : 45)) { res = { result: 'hung' }; console.log('HUNG', await page.evaluate(() => { const F = __api.G.fight, I = F.ilse; return JSON.stringify({ phase: F.phase, t: F.time, I: [I.s, I.t, I.turns, I.pos.toArray()], cam: __api.G.cam.yaw, R: F.fileR, unarmed: I.unarmed, foes: F.foes.map((f) => [f.kind, f.s, +f.t.toFixed(2), f.hp, f.cool, f.back, f.seen, f.brittle, f.reach, f.pos.toArray()]), ax: __pad.axes, b: __pad.buttons.map((b) => +b.pressed).join('') }); })); await page.reload(); await page.waitForFunction('window.__done === true', null, { timeout: 300000 }); process.exit(1); } void next; }
      R.push(res); if (has('-v')) console.log(JSON.stringify(res));
    }
    const win = R.filter((x) => ['won', 'spared'].includes(x.result)), avg = (f, l = R) => (l.length ? l.reduce((s, x) => s + (f(x) || 0), 0) / l.length : 0);
    out.push(`${(foe.kind + (foe.n ? '×' + foe.n : '') + (foe.level ? ' L' + foe.level : '')).padEnd(18)} ${skill.padEnd(9)} won ${String(win.length).padStart(2)}/${R.length}  time ${avg((x) => x.time).toFixed(0).padStart(3)}s  turns left ${avg((x) => x.turns, win).toFixed(1)} of ${avg((x) => x.from).toFixed(1)}  spring ${(100 * avg((x) => x.spent)).toFixed(0)}%  parries ${avg((x) => x.stats?.parries).toFixed(1)}  blocks ${avg((x) => x.stats?.blocks).toFixed(1)}  dodges ${avg((x) => x.stats?.dodges).toFixed(1)}  hits ${avg((x) => x.stats?.hits).toFixed(1)}${R.some((x) => x.result === 'hung') ? '  HUNG' : ''}`); console.log(out.at(-1));
  }
  if (files.length) { execFileSync('montage', [...files, '-tile', `${arg('--tile', 4)}x`, '-geometry', `${arg('--px', 420)}x+2+2`, '-quality', '84', shots]); files.forEach((f) => fs.unlinkSync(f)); }
  console.log('real seconds', ((Date.now() - T0) / 1000).toFixed(0)); if (err.length) console.log('ERRORS', [...new Set(err)].slice(0, 6).join('\n')); await b.close();
})();
