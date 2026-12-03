// Wren herself: reaching a place she thinks something (a line along the bottom, nothing stops); standing still
// somewhere she has not drawn, she is offered SKETCH the view (never over anything else to do there); sketching it
// shows the page, pencil and wash, with her note, and keeps it (a reload too); one page a place; the journal shows
// the sketchbook; left alone a while she does something with her hands.
// Usage: node tests/wren.js [screenshot dir]
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2]; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const URL = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'), results = [];
  const ev = (f, a) => page.evaluate(f, a);
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  const boot = async (part) => { await page.goto(URL); await page.waitForTimeout(1100); await ev(j => { SH.test.fast = true; SH.wren.testOn = true; SH.startAt(j); }, part);
    const t0 = Date.now(); while (Date.now() - t0 < 60000) { if (await ev(() => SH.ui.blocking())) { await page.mouse.click(422, 330); await page.waitForTimeout(100); continue; } if (await ev(() => SH.story.ready && !SH.story.busy && SH.actors.player.control)) break; await page.waitForTimeout(200); } await page.waitForTimeout(300); };
  await page.goto(URL); await ev(() => { localStorage.clear(); localStorage.setItem('starhaven3d.settings', JSON.stringify({ textSpeed: 'instant' })); localStorage.setItem('starhaven3d.howto', '1'); });
  await boot('jumpHub');
  // a quiet spot in the street, away from anyone
  const quiet = await ev(() => { const X = SH.star.SX; for (let z = -30; z < 30; z += 2) { const ok = !SH.actors.npcs.some(n => !n.hidden && Math.hypot(n.pos.x - X, n.pos.z - z) < 5) && !SH.story.things.some(t => !t.hidden && Math.hypot(t.x - X, t.z - z) < 4.5); if (ok) return [X, z]; } return [X, 0]; });
  await ev(([x, z]) => { const p = SH.actors.player; p.pos.set(x, SH.world.height(x, z), z); p.vx = p.vz = 0; SH.cam.snapBehind(); }, quiet);
  { let saw = ''; const t0 = Date.now(); while (Date.now() - t0 < 14000 && !saw) { saw = await ev(() => document.getElementById('thought').classList.contains('show') ? document.querySelector('#thought span').textContent : ((SH.ui.log || []).find(l => l.who === 'Wren, thinking') || {}).text || ''); await page.waitForTimeout(150); }
    check('Reaching Starhaven she thinks something, and nothing stops', /Lissa would never sleep/.test(saw) && await ev(() => SH.actors.player.control && !SH.story.busy), saw);
    if (out) await page.screenshot({ path: out + '/wren-thought.png' }); }
  // stand still: the offer
  await page.waitForTimeout(3800);
  { const r = await ev(() => { const n = SH.story.nearest(); return n && n.label; }); check('Standing still somewhere new: SKETCH the view', r === 'SKETCH the view', r); }
  await ev(() => SH.story.interact());
  { let shown = false; const t0 = Date.now(); while (Date.now() - t0 < 15000) { shown = await ev(() => document.getElementById('page').classList.contains('show')); if (shown) break; if (await ev(() => document.getElementById('dialog').classList.contains('show') && !document.getElementById('page').classList.contains('show'))) await page.mouse.click(422, 330); await page.waitForTimeout(120); }
    await page.waitForTimeout(1900); const r = await ev(() => ({ title: document.querySelector('#page h3').textContent, note: document.querySelector('#page p').textContent }));
    check('Sketched: the page, with what she wrote', shown && r.title === 'STARHAVEN' && /every window has one/.test(r.note), r);
    if (out) await page.screenshot({ path: out + '/wren-page.png' }); await page.mouse.click(422, 330); await page.waitForTimeout(400); }
  { const r = await ev(() => ({ n: SH.wren.count(), img: (SH.wren.pages.starhaven || {}).img || '', kept: !!JSON.parse(localStorage.getItem('starhaven3d.sketches') || '{}').starhaven, free: SH.actors.player.control && !SH.story.busy }));
    check('Kept: a pencil drawing in the book, saved', r.n === 1 && /^data:image\/jpeg/.test(r.img) && r.img.length > 8000 && r.kept && r.free, { n: r.n, len: r.img.length, kept: r.kept, free: r.free }); }
  await page.waitForTimeout(4000);
  check('One page a place: not offered again here', await ev(() => { const n = SH.story.nearest(); return !n || n.label !== 'SKETCH the view'; }));
  // the journal
  await ev(() => { SH.ui.menu(true); SH.menu.tab = 'journal'; SH.menu.render(); }); await page.waitForTimeout(300);
  { const r = await ev(() => ({ figs: document.querySelectorAll('.m-sketch figure img').length, head: [...document.querySelectorAll('#menu h4')].map(h => h.textContent).find(t => /SKETCHBOOK/.test(t)) }));
    check('The journal shows her sketchbook', r.figs === 1 && /1 of 16/.test(r.head || ''), r); }
  await ev(() => document.querySelector('.m-sketch figure').click()); await page.waitForTimeout(300); if (out) await page.screenshot({ path: out + '/wren-journal.png' });
  check('A page opens up big, with her note', await ev(() => { const f = document.querySelector('.m-sketch figure.big'); return f && getComputedStyle(f.querySelector('p')).display !== 'none'; }));
  await ev(() => SH.ui.menu(false)); await page.waitForTimeout(300);
  // left alone, something with her hands
  { let act = null; const t0 = Date.now(); while (Date.now() - t0 < 30000 && !act) { act = await ev(() => SH.actors.player.fig.anim.idleAct); await page.waitForTimeout(200); }
    check('Left alone a while, she does something with her hands', ['frame', 'hair', 'palm', 'warm'].includes(act), act); if (out) { await page.waitForTimeout(700); await ev(() => SH.test.render()); await page.screenshot({ path: out + '/wren-idle.png' }); } }
  // moving stops it
  await ev(() => { SH.input.script = { x: 0, y: 1 }; }); await page.waitForTimeout(600); await ev(() => { SH.input.script = null; });
  check('...and stops when she moves', await ev(() => !SH.actors.player.fig.anim.idleAct));
  // a reload keeps the page, the thought is not thought twice
  await boot('jumpHub');
  check('Reloaded: the page is still in the book; no second Starhaven thought', await ev(() => SH.wren.count() === 1 && !!SH.wren.thoughtSeen.starhaven));
  // a cold place: she blows on her hands
  await ev(() => { SH.wren.testOn = true; }); await boot('begin');
  { const r = await ev(() => { const a = SH.actors.player.fig.anim; return SH.wren.placeKey(); }); check('Hollowmere is a place of its own in the book', r === 'hollowmere', r); }
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(x => x).length + ' of ' + results.length + ' passed'); await b.close(); process.exit(results.every(x => x) ? 0 : 1);
})();
