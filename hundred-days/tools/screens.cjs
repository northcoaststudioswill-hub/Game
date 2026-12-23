// Pictures of everything the player reads, reached with the pad only, on a clock driven by hand.
//   node tools/screens.cjs outdir [--set title,first,walk,talk,desk,bed,pages,pause,fight,end] [--sizes 1280x720,1920x1080] [--text normal|large|largest]
//        [--mode pad|keyboard|touch] [--page game.html] [--json report.json]
// Every shot is also measured against docs/LOOK.md: type that isn't one of its sizes (in the drawn pixels: 1rem is 10), words that lie over
// each other, and words cut off.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const out = path.resolve(process.argv[2] || 'screens'), sizes = arg('--sizes', '1280x720,1920x1080').split(',').map((s) => s.split('x').map(Number));
const sets = arg('--set', 'title,first,walk,talk,desk,bed,pages,pause,fight,end').split(','), text = arg('--text', 'normal'), mode = arg('--mode', 'pad'), page_ = path.resolve(arg('--page', path.join(__dirname, '..', 'game.html')));
const clock = fs.readFileSync(path.join(__dirname, 'player.cjs'), 'utf8').match(/const clock = (\(\) => \{[\s\S]*?\n\});/)[1];
fs.mkdirSync(out, { recursive: true });

/** What is on the screen, measured. */
const measure = () => {
  const px = parseFloat(document.documentElement.style.fontSize) / 10, seen = (e) => { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none') return 0; let o = 1; for (let n = e; n && n !== document.body; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; };
  const small = {}, cut = [], W = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = W.nextNode());) {
    const t = n.textContent.trim(), e = n.parentElement; if (!t || !e.offsetParent && getComputedStyle(e).position !== 'fixed' || /SCRIPT|STYLE/.test(e.tagName) || e.closest('.sr, #debug, svg, #loading, .ghost')) continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > innerHeight || seen(e) < 0.3) continue;
    const f = parseFloat(getComputedStyle(e).fontSize) / px; if (f < 10.8 || f > 67) { const k = `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : e.className ? '.' + String(e.className).split(' ')[0] : ''}`; const s = (small[k] ||= [f, t.slice(0, 24)]); s[0] = Math.min(s[0], f); }
    if (b.right > innerWidth + 1 || b.left < -1) cut.push(t.slice(0, 40));
  }
  const ids = ['#toast', '#actionHud', '#hLate', '#hDanger', '#prompt', '#leapHint', '#dlgHead', '#dlgText', '#dlgOpts', '#hSpring', '#hGoal', '#hBag', '#hDoom', '#hActs', '#runBadge', '#menuBtn', '#fSay', '#fAsk', '#fFoe', '.tt', '#mMain', '.foot1'], box = [];
  for (const id of ids) { const e = document.querySelector(id); if (!e || seen(e) < 0.25) continue; const b = e.getBoundingClientRect(); if (b.width > 4 && b.height > 4) box.push([id, b]); }
  const over = []; for (let i = 0; i < box.length; i++) for (let j = i + 1; j < box.length; j++) { const [a, p] = box[i], [b, q] = box[j]; const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (w > 3 && h > 3 && !document.querySelector(a).contains(document.querySelector(b)) && !document.querySelector(b).contains(document.querySelector(a))) over.push(`${a} over ${b}`); }
  const off = []; for (const b of document.querySelectorAll('button, [data-a], [data-close]')) { const r = b.getBoundingClientRect(); if (!r.width || seen(b) < 0.3) continue; const x = r.x + r.width / 2, y = r.y + r.height / 2; let roll = false; for (let n = b.parentElement; n; n = n.parentElement) { const o = getComputedStyle(n).overflowY; if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 2) roll = true; } if (roll && y > 0 && y < innerHeight * 1.6) continue; const t = document.elementFromPoint(x, y); if (y > innerHeight - 4 || y < 4 || x > innerWidth || x < 0) off.push(`${b.id || b.className || b.dataset.act || ''} “${b.innerText.trim().slice(0, 24)}”`); else if (document.body.classList.contains('touch') && r.height < 43 && !b.closest('#dlgHead, .sheet:not(#menu):not(#ending)')) off.push(`thin ${Math.round(r.height)}: ${b.id || b.className} “${b.innerText.trim().slice(0, 24)}”`); void t; }
  return { off, small: Object.entries(small).map(([k, [f, t]]) => `${k} ${f.toFixed(1)} “${t}”`), over, cut };
};

/** A life in full swing, so that every page has something on it. */
const middle = () => {
  const { G } = __api, C = G.campaign, S = C.S; C.muted = false; S.dawned = G.day;
  G.citizens.slice(0, 14).forEach((c, i) => { c.trust = [6, 5, 4, 4, 3, 3, 2, 2, 1, 1, 1, 2, 3, 1][i]; c.told = Math.min(3, c.trust >> 1); c.memory = [{ day: 9, kind: 'wound' }, { day: 14, kind: 'got', item: 'a jar of plums' }, { day: 18, kind: 'sat' }]; });
  C.side?.('mend'); S.standing.mend = 3; S.standing.watch = -2; S.standing.share = 1; S.policy ||= 'need';
  G.stories.keepsakes.push({ text: 'a button from a coat that isn’t made any more', who: 'Odile' }, { text: 'a tram ticket, punched', who: 'Bastien' }, { text: 'one good candle', who: 'Ione' });
  G.courier.delivered = 23; G.events.helped = 6; G.quest.bonus = 4; G.errands.stats = { done: 7, races: 2, quarrels: 3 };
  for (const [i, j] of G.courier.table().entries()) if (i < 4) G.courier.accept(j);
  const t = G.citizens.slice(3, 6); [['a lamp chimney', { size: 1, by: G.hour + 1.2, glass: true }], ['a letter in green ink', { size: 1 }], ['a jar of soup', { size: 2, hot: true }]].forEach(([item, o], i) => { const j = G.courier._add({ id: `t${i}`, from: G.citizens[9 + i].dna.id, to: t[i].dna.id, item, state: 'table', day: G.day, ...o }); G.courier.accept(j); });
  C.warnQuiet?.('corra', 'The frost has got into her housing. Somebody should bring her oil before day 32.', G.day + 6);
};

(async () => {
  const b = await chromium.launch(), rep = [], err = [], T0 = Date.now(); let presses = 0, page;
  const boot = async (q, init) => {
    await page?.close(); page = await b.newPage({ viewport: { width: sizes[0][0], height: sizes[0][1] }, hasTouch: mode === 'touch' });
    page.on('pageerror', (e) => err.push(e.message + (e.stack || '').split('\n').slice(0, 4).join('\n'))); page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader|willReadFrequently/i.test(m.text())) err.push(m.text()); });
    await page.addInitScript(`(${clock})()`); if (mode !== 'keyboard') await page.addInitScript(fs.readFileSync(path.join(__dirname, 'pad.js'), 'utf8'));
    await page.addInitScript((t) => { localStorage.setItem('lhd-ui', JSON.stringify({ text: t })); }, text); if (init) await page.addInitScript(init);
    await page.goto('file://' + page_ + q); await page.waitForFunction("window.__done === true || /^Error/.test(document.querySelector('#loading p')?.textContent)", null, { timeout: 300000 });
    await page.evaluate(() => { __v.start(); const G = __api.G, draw = G.post.render.bind(G.post); G.post.render = (...a) => { if (window.__see || G.ui.stage.state !== 'off') draw(...a); }; });
  };
  const ev = (f, a) => page.evaluate(f, a), run = (ms) => ev((ms) => { for (let t = 0; t < ms; t += 33.34) __v.step(33.34); }, ms);
  const press = async (i, n = 1, ms = 90) => { for (let k = 0; k < n; k++) { presses++; await ev((i) => { __pad.buttons[i] = { pressed: true, value: 1 }; }, i); await run(ms); await ev((i) => { __pad.buttons[i] = { pressed: false, value: 0 }; }, i); await run(100); } };
  const stick = async (x, y, ms, rt = 0) => { await ev(([x, y, rt]) => { __pad.axes[0] = x; __pad.axes[1] = y; __pad.buttons[7] = { pressed: rt > 0.5, value: rt }; }, [x, y, rt]); await run(ms); }, rest = () => stick(0, 0, 40);
  const until = async (f, max = 9000) => { for (let t = 0; t < max; t += 200) { if (await ev(f)) return true; await run(200); } return false; };
  const shot = async (name, settle = 520) => {
    for (const [w, h] of sizes) {
      await page.setViewportSize({ width: w, height: h }); await ev(() => new Promise((r) => __v.real.raf(() => __v.real.raf(r)))); if (mode === 'touch') await ev(() => { __api.G.input._mode('touch'); __v.step(16); __v.step(16); }); await run(200); await ev(() => { window.__see = true; const S = __api.G.ui.stage; if (S?.on) { S.next = S.stack.at(-1).shot; S.here = false; for (let i = 0; i < 24; i++) __v.step(33); } __v.step(16); __v.step(16); window.__see = false; }); await page.waitForTimeout(settle);
      const f = `${out}/${name}-${w}x${h}.png`; await page.screenshot({ path: f }); const m = await ev(measure);
      for (const [k, l] of Object.entries(m)) if (l.length) rep.push(`${name} ${w}x${h} ${k}: ${l.join(' | ')}`);
    }
    await page.setViewportSize({ width: sizes[0][0], height: sizes[0][1] });
  };
  const A = 0, B = 1, X = 2, LB = 4, RB = 5, VIEW = 8, MENU = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
  const steps = {
    async info() { await boot('?new&debug&quality=balanced&day=22&h=10'); await ev(middle); await run(2500); await stick(0, -1, 1500); await press(UP); await run(500); await shot('info'); await rest(); await ev(() => { const G = __api.G; G.ui.hud.owed = 1; G.campaign.warn('dmitri', 'They’ve been put off the stools, and they won’t ask anybody.', G.day); }); await run(1200); await shot('toll', 300); await ev(() => { __api.G.ui.hud.owed = 1; __v.step(33); }); await shot('ring', 350); await rest(); },
    async title() {
      await boot('?new&debug&quality=balanced'); await run(300); await shot('title'); await press(DOWN); await press(A); await shot('title-settings'); await press(B);
    },
    async first() {
      await boot('?new&debug&quality=balanced'); await run(200); await press(A); await page.waitForTimeout(200); await until(() => __api.G.started, 60000); await run(700); await shot('daycard');
      await until(() => __api.G.dialog, 12000); await run(400); await shot('first-page'); await press(A); await run(2600); await shot('first-minutes'); await stick(0, -1, 1500); await shot('first-walk'); await rest();
    },
    async walk() {
      await boot('?new&debug&quality=balanced&day=22&h=10'); await ev(middle); await run(3000); await stick(0, -1, 2600); await shot('walk'); await run(6000); await shot('walk-calm'); await rest(); await run(3500); await shot('stand');
      await ev(() => { __api.G.toast('<b>Corra is in danger.</b> The frost has got into her housing. Somebody should bring her oil before day 32.'); __api.G.toast('Far off, the grey lets go of something.'); }); await run(500); await shot('notice');
      await run(9000); await ev(() => { __api.G.player.body.pos.set(0.4, 0, 4.4); __api.G.player.body.yaw = Math.PI; __api.G.cam.yaw = 0; __api.G.cam.cur = null; __api.G.player.energy = 0.16; }); await run(1200); await shot('heartwell-low');
    },
    async timed() {
      await boot('?new&debug&quality=balanced&day=22&h=10'); await ev(middle); await run(500); await ev(() => { const G = __api.G; G.action.hud('t', { title: 'Osric has run down', text: 'Get there before the cart does. 0:24', frac: 0.6 }); G.toast('Osric has run down by the Exchange steps.'); }); await run(500); await stick(0, -1, 900); await shot('timed'); await rest();
    },
    async talk() {
      await boot('?new&debug&quality=balanced&day=22&h=10'); await ev(middle); await run(800); await ev(() => { const G = __api.G, c = G.citizens.find((c) => c.awake && c.trust >= 3 && !['door-in', 'enter', 'exit', 'door-out'].includes(c.state)); G.player.body.pos.set(c.pos.x + 0.9, 0, c.pos.z + 0.9); __api.openChat(c); }); await run(600); await shot('talk-typing'); await press(A); await run(1200); await shot('talk');
      await press(DOWN, 2); await shot('talk-choose'); await press(B); await ev(() => { __api.G.player.body.pos.set(0, 0, 4.2); __api.G.player.body.yaw = Math.PI; }); await run(200); await ev(() => __api.findInteractable()?.act()); await run(500); await shot('gauge'); await press(B);
    },
    async desk() {
      await boot('?new&debug&quality=balanced&day=10&h=7'); await run(400); await ev(() => __api.G.courier.desk.show('post')); await run(400); await shot('desk'); await press(DOWN); await press(A); await run(200); await shot('desk-packed'); await press(B);
    },
    async bed() {
      await boot('?new&debug&quality=balanced&day=22&h=18.5'); await ev(middle); await ev(() => __api.tryRest()); await run(500); await shot('bed'); await ev(() => { const o = __api.G.dialog.opts.find((o) => /Let the days/.test(o[0])); o?.[1](); }); await run(400); await shot('bed-days'); await ev(() => __api.G.closeDialog()); await ev(() => __api.G.sleep(false)); await until(() => __api.G.dialog, 15000); await run(300); await shot('morning');
    },
    async pages() {
      await boot('?new&debug&quality=balanced&day=44&h=10'); await ev(middle); await run(1200);
      await ev(() => { const L = __api.G.loop; L.lives.push({ life: 1, side: 'watch', ending: 'list-line', title: 'The Line Held', day: 100, lost: [{ k: 'corra', day: 14 }], turns: [{ id: 'corra', day: 14, v: 'lost', text: 'left Corra where she was' }, { id: 'policy', day: 30, v: 'list', text: 'voted for the List' }] }); L.life = 2; L.learn?.('corra', 'Corra falls on the fourteenth, by the oil stall.'); }); await run(400);
      const isOpen = () => ev(() => !!__api.G.dialog || !!__api.G.ui.satchel?.isOpen); await press(VIEW); if (!(await isOpen())) await press(X); await run(1900);
      const n = await ev(() => document.querySelectorAll('.journal [data-tab], #satchelTabs [data-tab]').length); const id = () => ev(() => document.querySelector('.journal [data-tab].on, #satchelTabs [data-tab].on')?.dataset.tab);
      for (let i = 0; i < n; i++) { await shot(`page-${await id()}`); if (process.argv.includes('--deep')) { await press(DOWN, 2); await run(200); await shot(`page-${await id()}-2`); } await press(RB); await run(350); }
      await press(B);
    },
    async pause() {
      await boot('?new&debug&quality=balanced&day=22&h=10'); await ev(middle); await run(500); await ev(() => { __api.G.ui.notices.page = null; }); await press(MENU); await run(300); await shot('pause'); await press(LB, 2); await run(300); await shot('settings');
      for (const k of ['controller', 'help']) { await ev((k) => __api.G.ui.satchel.pages.settings.tab(k), k); await run(200); await shot(`settings-${k}`); if (k === 'controller') for (const t of ['Change the buttons', 'Sticks and triggers', 'Test the controller', 'Change the keys']) { await ev((t) => [...document.querySelectorAll('[data-of=controller] button')].find((b) => b.textContent.includes(t)).click(), t); await run(200); await shot(`pad-${t.split(' ').pop()}`); await press(B); await run(100); } await press(B); }
    },
    async fight() {
      await boot('?new&debug&quality=balanced&day=30&h=11'); await run(400); await ev(() => { const G = __api.G; G.player.body.pos.set(8, 0, 10); G.player.energy = 0.8; G.fight.start({ foes: [{ kind: 'watch', n: 2, level: 2 }] }).then((r) => (window.__res = r)); }); await until(() => __api.G.fight.phase === 'on', 9000); await run(2600); await shot('fight'); await ev(() => { __api.G.fight.foes.forEach((f) => (f.hp = Math.min(f.hp, 1))); }); await stick(0, -0.6, 600); for (let i = 0; i < 26 && !(await ev(() => __api.G.fight.asking)); i++) await press(X, 1, 60); await rest(); await run(700); await shot('fight-ask');
    },
    async end() {
      await boot('?new&debug&quality=balanced&day=100&h=20'); await ev(middle); await run(300); await ev(() => __api.endGame()); await run(900); await shot('ending'); await run(9000); await shot('ending-read'); await press(A); await until(() => __api.G.day === 1 && __api.G.started && !__api.G.ended, 9000); await until(() => __api.G.dialog, 9000); await run(400); await shot('wake2'); await press(A); await run(2500); await shot('wake2-room');
    },
  };
  for (const s of sets) { presses = 0; try { await steps[s](); } catch (e) { err.push(`${s}: ${e.message.slice(0, 400)}`); } console.log(s, 'done', ((Date.now() - T0) / 1000).toFixed(0) + 's'); }
  await b.close(); fs.writeFileSync(arg('--json', path.join(out, `report-${sets.join('-').slice(0, 40)}-${text}.txt`)), rep.join('\n')); console.log(rep.join('\n').slice(0, +arg('--print', 4000))); if (err.length) console.log('ERRORS\n' + [...new Set(err)].slice(0, 8).join('\n'));
})();
