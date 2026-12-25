// Every ending on the real page: its last evening, walked with a clock of our own, the city from the roof, and the words.
//   node tools/endings.cjs [road ...] [--shots dir] [--size 390x760]     roads as in tools/roads.js; without any, all of them
//   node tools/endings.cjs --lives watch-home share ... [--shots dir]    those lives one after another: the morning after each, and the page of lives
//   node tools/endings.cjs --roof dir [--only watch|share|mend|all] [--at deg,r,y,towards,down,hour/...]   only the picture from the roof, for each city
// The choices up to the evening are made in node (tools/roads.cjs --state) and put into the page; the evening is played by its prompts.
// PAGE=dist/game.html for the release build.
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process'), root = path.resolve(__dirname, '..'), { ROADS, prefer } = require('./roads.js');
const has = (k) => process.argv.includes(k), arg = (k, d) => (has(k) ? process.argv[process.argv.indexOf(k) + 1] : d), [W, H] = arg('--size', '390x760').split('x').map(Number), shots = arg('--shots', arg('--roof', null)); if (shots) fs.mkdirSync(shots, { recursive: true });
const named = process.argv.slice(2).filter((a) => ROADS[a]), roads = named.length ? named : Object.keys(ROADS); let bad = 0; const ok = (what, v, more = '') => { if (!v) bad++; console.log(`${v ? 'ok    ' : 'NOT ok'} ${what}${more ? `  (${more})` : ''}`); };
(async () => {
  const { chromium } = require('playwright'), browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H } }), errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/GPU stall/.test(m.text())) errors.push(m.text()); }); page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 5).join('\n')));
  const src = fs.readFileSync(path.join(__dirname, 'player.cjs'), 'utf8'); await page.addInitScript(`${src.slice(src.indexOf('const clock = '), src.indexOf('const inPage'))}; clock();`);
  await page.goto('file://' + path.resolve(root, process.env.PAGE || 'game.html') + '?nomenu&new&quality=low'); await page.waitForFunction('window.__done === true', null, { timeout: 150000 });
  await page.evaluate(() => {
    const { G } = window.__api, V = window.__v, real = G.post.render.bind(G.post); let draw = false; G.post.render = (...a) => (draw || G.ui.stage.state !== "off" ? real(...a) : 0); V.start(); G.campaign.auto = (n) => (n.wind ? 'good' : 'won'); window.E = {
      step: (n = 1, ms = 1000 / 30) => { for (let i = 0; i < n; i++) V.step(ms); }, see: (n = 2) => { draw = true; for (let i = 0; i < n; i++) V.step(1000 / 30); draw = false; },
      /** The hundredth day, with everything that had been said and done by then. */
      set: ({ S, day, hour, bonus, turned, open }) => { const C = G.campaign; if (!document.querySelector('#ending').hidden) window.__api.newGame(); C.load(S); G.day = day; G.hour = hour; G.ended = G.finale = false; if (S.bridge === 'down') G.low.sync(); G.events.stopped = S.losses.filter((l) => C.c(l.key)).map((l) => ({ id: C.c(l.key).dna.id, day: l.day })); for (const c of G.citizens) { c.trust = Math.max(c.trust, 4); c.stopped = G.events.stopped.some((e) => e.id === c.dna.id); } G.quest.stage = turned ? 4 : 2; G.quest.bonus = bonus || 0; G.projects.menderOpen = open; C.S.upto = day; C.S.dawned = day; C.S.news = day; if (S.bridge === 'down') G.low.sync(); G.loop.closed = null; window.__api.startDay(false); G.campaign.S.dawned = day; G.player.energy = 0.9; G.player.state = 'free'; G.closeDialog(); },
      page: () => ({ text: document.querySelector('#dlgText')?.textContent || '', opts: [...document.querySelectorAll('#dlgOpts button')].map((b) => b.textContent), on: !!G.dialog, run: G.campaign.run?.b.id || null, away: !!G.campaign.away }), answer: (i) => document.querySelectorAll('#dlgOpts button')[i]?.click(),
    };
  });
  const T0 = Date.now(), lap = (w) => { if (has('--time')) console.log(w, ((Date.now() - T0) / 1000).toFixed(1)); };
  const ev = (f, a) => page.evaluate(f, a), step = (n, ms) => ev(([n, ms]) => window.E.step(n, ms), [n, ms]), snap = async (n) => { if (shots) { await step(150); await ev(() => window.E.see()); await new Promise((r) => setTimeout(r, 700)); await page.screenshot({ path: path.join(shots, n + '.png') }); } };
  if (has('--roof')) {
    await page.addStyleTag({ content: 'body > *:not(canvas) { visibility: hidden !important; }' });
    for (const [n, road] of [['watch', 'watch'], ['share', 'share'], ['mend', 'mend'], ['all', 'last-life']]) {
      if (has('--only') && arg('--only') !== n) continue; const S = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'roads.cjs'), road, '--state', '100'], { encoding: 'utf8' }));
      await ev((s) => window.E.set(s), { ...S, day: 100, hour: 23.9 }); await step(20); console.log(n, await ev(() => { const { G } = window.__api, R = G.rule; return JSON.stringify([R.who, R.stage, [...R.works.want.keys()], [...R.works.up.keys()]]); })); await ev(() => { const { G } = window.__api; G.ui.shots.was ||= G.ui.shots.city.bind(G.ui.shots); window.__api.endGame(); });
      for (const at of arg('--at', '').split('/')) {
        await ev(([at, out]) => { const { G } = window.__api, s = G.ui.shots.was(out); if (at) { const [deg, r, y, d, ty, hour] = at.split(',').map(Number), a = deg * Math.PI / 180; s.pos.set(Math.cos(a) * r, y, Math.sin(a) * r); s.at.set(-Math.cos(a) * d, ty ?? s.at.y, -Math.sin(a) * d); if (hour) s.hour = hour; } document.body.classList.remove('reading', 'carded'); document.querySelector('#fade').classList.remove('on'); G.ui.stage.show(s); }, [at, n === 'all']);
        await ev(() => window.E.see(14)); await page.waitForTimeout(150); await page.screenshot({ path: path.join(shots, `roof-${n}${at ? `-${at.split(',')[0]}` : ''}.png`) });
      }
    }
    console.log(errors.length ? 'ERRORS\n' + [...new Set(errors)].join('\n') : 'no console errors'); await browser.close(); return;
  }
  if (has('--lives')) { // one road after another, as lives: the morning after each, and the page of lives at the end
    const see = async (n) => { await page.waitForTimeout(700); await ev(() => window.E.see(3)); await page.waitForTimeout(900); if (shots) await page.screenshot({ path: path.join(shots, n + '.png') }); };
    for (const id of roads) {
      const st = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'roads.cjs'), id, '--state', '100'], { encoding: 'utf8' })); await ev((s) => { const C = window.__api.G.campaign; C.load(s.S); const { G } = window.__api; G.day = 100; G.closeDialog(); window.__api.endGame(); }, st); await step(6);
      await ev(() => { document.querySelector('#restart').click(); }); await step(320); const q = await ev(() => document.querySelector('#dlgText').innerText); ok(`${id}: the morning after`, /^The last tick/.test(q), q.split('\n').filter(Boolean)[0]); await see(`${id}-wake`); await ev(() => { window.__api.G.closeDialog(); }); await step(5);
    }
    await ev(() => { const { G } = window.__api; G.day = 22; G.player.state = 'free'; G.ui.satchel.open('lives'); }); await step(20);
    for (let i = 0; i < roads.length; i++) { await ev((i) => { const v = window.__api.G.ui.satchel.pages.lives; v.P.at = i; v.redraw(); }, i); await step(5); const w = await ev(() => document.querySelector('.p-lives .of').innerText); ok(`${roads[i]}: something is remembered of it`, !!(await ev(() => document.querySelector('.p-lives .of .aside')?.textContent)), w.replace(/\n+/g, ' / ').slice(0, 900)); if (i === 0 || i === roads.length - 1) await see(`lives-${i}`); }
    console.log(errors.length ? 'ERRORS\n' + [...new Set(errors)].join('\n') : 'no console errors'); await browser.close(); process.exit(bad || errors.length ? 1 : 0);
  }
  for (const id of roads) {
    const R = ROADS[id], st = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'roads.cjs'), id, '--state', '100', '--evening'], { encoding: 'utf8' }));
    await ev((s) => window.E.set(s), { ...st, day: 100, hour: 18.9 }); await step(30); let said = [], n = 0, t0 = 0;
    for (; n < 40; n++) {
      const b = await ev(() => { const { G, THREE, findInteractable, openChat } = window.__api, C = G.campaign; if (G.ended) return { end: true }; G.hour = Math.max(G.hour, 19.3); window.E.step(3); const l = C.current().filter((b) => b.main && b.scene && b.hours?.[0] >= 19), b = l[0]; if (!b) return { none: C.goalText };
        const P = G.player, key = b.who && C.whoKey(b), c = key && C.c(key); P.state = 'free'; if (c) { if (c.state === 'inside' || !c.awake) return { id: b.id, hidden: key }; if (c.chatWith) c.endChat?.(); }
        window.E.step(8); const p = (c ? c.pos : C.spot(b.place).pos).clone(), d = p.length() || 1; if (c) { p.x += Math.sin(c.body.yaw) * 1.2; p.z += Math.cos(c.body.yaw) * 1.2; } G.world.resolve(p, 0.3); P.body.pos.set(p.x, 0, p.z); P.body.yaw = c ? Math.atan2(c.pos.x - p.x, c.pos.z - p.z) : C.spot(b.place).yaw; G.cam.yaw = P.body.yaw + Math.PI; G.cam.cur = null; window.E.step(2);
        const want = typeof b.label === 'function' ? b.label(C.S, C) : b.label; if (c) { openChat(c); window.E.step(2); const o = [...document.querySelectorAll('#dlgOpts button')].findIndex((x) => x.textContent.includes(want)); if (o < 0) return { id: b.id, no: want, have: [...document.querySelectorAll('#dlgOpts button')].map((x) => x.textContent) }; window.E.answer(o); } else { const it = findInteractable(); if (it?.label !== want) return { id: b.id, no: want, have: it?.label }; it.act(); } window.E.step(2); return { id: b.id }; });
      if (b.end) break; if (b.none !== undefined || b.no || b.hidden) { ok(`${id}: ${b.id || 'the evening'} can be played`, false, JSON.stringify(b)); break; }
      if (shots) await snap(`${id}-${b.id}`);
      for (let i = 0; i < 60; i++) { const q = await ev(() => window.E.page()); if (q.away && !q.run) { await step(8); continue; } if (!q.on || !q.run) break; said.push(q.text); await ev((i) => window.E.answer(i), q.opts.length > 1 ? prefer(R, b.id, q.opts) : 0); await step(3); }
      await ev(() => { const { G } = window.__api; if (G.dialog && !G.campaign.run) G.closeDialog(); }); await step(40);
      if (!t0) t0 = 1; const h = await ev(() => window.__api.G.hour); if (h > 23.8) { await step(400, 33); }
    }
    await step(200, 40); const e = await ev(() => ({ open: !document.querySelector('#ending').hidden, id: document.querySelector('#ending').dataset.ending, title: document.querySelector('#ending h2').textContent, text: document.querySelector('#endPage').textContent, stage: window.__api.G.ui.stage.state }));
    ok(`${id} ends as ${R.ends}`, e.open && e.id === R.ends, `${e.id}: ${e.title}, ${said.join(' ').split(/\s+/).length} words that evening, ${n} stops`); ok(`${id}: a picture of the city`, e.stage === 'on', e.stage);
    if (shots) { await page.waitForTimeout(400); await ev(() => window.E.see(4)); await page.screenshot({ path: path.join(shots, `${id}-roof.png`) }); await page.waitForTimeout(6500); await page.screenshot({ path: path.join(shots, `${id}-end.png`) }); await ev(() => { const b = document.querySelector('#endScroll'); b.scrollTop = 0; b.scrollTop = 330; }); await page.waitForTimeout(200); await page.screenshot({ path: path.join(shots, `${id}-read.png`) }); }
  }
  console.log(errors.length ? 'ERRORS\n' + [...new Set(errors)].join('\n') : 'no console errors'); console.log(bad ? `${bad} NOT ok` : 'all ok'); await browser.close(); process.exit(bad || errors.length ? 1 : 0);
})();
