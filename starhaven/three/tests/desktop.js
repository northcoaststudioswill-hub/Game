// Desktop check (usage: node tests/desktop.js OUT_DIR; N=2 for the first two sizes): the title, chapter list, HUD, dialogue and every menu tab at desktop sizes (no touch), each laid out
// inside the window with nothing spilling; then real keys and a real mouse: walk, look, attack, bow, paint, menu.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const URL = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'), results = [];
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  const audit = (page, sel) => page.evaluate(sel => { const W = innerWidth, H = innerHeight, bad = [];
    for (const el of document.querySelectorAll(sel)) { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0 || el.hidden) continue; const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
      let clip = el.parentElement, scroll = false; while (clip) { const o = getComputedStyle(clip).overflowY; if (o === 'auto' || o === 'scroll') { scroll = true; break; } clip = clip.parentElement; }
      if (!scroll && (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1)) bad.push((el.id || el.className || el.tagName) + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(','));
      if (!(el instanceof SVGElement) && el.scrollWidth > el.clientWidth + 2 && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll' && cs.overflowX !== 'hidden' && el.children.length === 0) bad.push('text spills: ' + (el.id || el.className) + ' "' + el.textContent.slice(0, 30) + '"'); }
    return bad; }, sel);
  for (const [w, h] of [[1280, 720], [1920, 1080], [1024, 768], [2560, 1080]].slice(0, +process.env.N || 4)) {
    const tag = w + 'x' + h, ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }), page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
    const ev = (f, a) => page.evaluate(f, a); const shot = n => page.screenshot({ path: out + '/' + tag + '-' + n + '.png' });
    const settle = async ms => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 40000)) { if (await ev(() => SH.ui.blocking())) { await page.mouse.click(w / 2, h * 0.85); await page.waitForTimeout(110); continue; } if (!(await ev(() => SH.story.busy))) break; await page.waitForTimeout(150); } await page.waitForTimeout(250); };
    await page.goto(URL); await ev(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('starhaven3d.settings', JSON.stringify({ textSpeed: 'instant' })); }); await page.goto(URL); await page.waitForTimeout(1800);
    await shot('title'); { const bad = await audit(page, '#title *'); const t = await ev(() => ({ touch: getComputedStyle(document.getElementById('touch')).display, stick: getComputedStyle(document.getElementById('stick')).display }));
      check(tag + ' title: everything inside the window, no touch controls', bad.length === 0 && (t.touch === 'none' || t.stick === 'none'), { bad: bad.slice(0, 4), t }); }
    await page.click('#chapters-btn'); await page.waitForTimeout(350); await shot('chapters');
    { const r = await ev(() => { const bs = [...document.querySelectorAll('#chapters button')], H = innerHeight, c = document.getElementById('chapters'); return { n: bs.length, off: bs.filter(b => { const r = b.getBoundingClientRect(); return r.bottom > H + 1 || r.top < -1 || r.right > innerWidth + 1; }).length, scroll: c.scrollHeight > c.clientHeight + 2, ovf: getComputedStyle(c).overflowY }; });
      check(tag + ' chapter list: all 16 reachable', r.n === 16 && (r.off === 0 || (r.scroll && /auto|scroll/.test(r.ovf))), r); }
    // the first-run how-to, then the hub
    await ev(() => { SH.test.fast = true; SH.startAt('jumpHub'); }); await page.waitForTimeout(1500);
    if (await ev(() => { const e = document.getElementById('howto'); return e && getComputedStyle(e).display !== 'none' && !e.hidden; })) { await shot('howto'); const bad = await audit(page, '#howto *'); check(tag + ' how-to card fits', bad.length === 0, bad.slice(0, 4)); }
    { const t0 = Date.now(); while (Date.now() - t0 < 60000) { if (await ev(() => SH.ui.blocking())) await page.mouse.click(w / 2, h * 0.85); if (await ev(() => SH.story.ready && !SH.story.busy && SH.actors.player.control)) break; await page.waitForTimeout(200); } await page.waitForTimeout(600); }
    await page.keyboard.press('KeyW'); await page.waitForTimeout(300); await shot('hud');
    { const bad = await audit(page, '#hud > *, #wings, #goal, #menu-btn, #prompt, #area'); const r = await ev(() => { const R = id => { const e = document.getElementById(id); return e ? e.getBoundingClientRect() : null; }, hit = (a, b) => a && b && a.width && b.width && !(a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top); const g = R('goal'), wg = R('wings'), mb = R('menu-btn');
        return { overlap: hit(g, wg) || hit(g, mb) || hit(wg, mb), device: SH.input.device, goalFont: parseFloat(getComputedStyle(document.getElementById('goal')).fontSize), touch: [...document.querySelectorAll('#touch > *')].filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0 && e.id !== 'menu-btn').map(e => e.id || e.className).slice(0, 6) }; });
      check(tag + ' HUD: inside the window, nothing overlapping, keyboard prompts', bad.length === 0 && !r.overlap && r.device === 'keys', { bad: bad.slice(0, 4), r }); }
    // the menu, every tab
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    const tabs = await ev(() => [...document.querySelectorAll('#menu .m-tabs button')].map(b => b.dataset.tab)); let tabBad = [];
    for (const t of tabs) { await ev(t => { SH.menu.tab = t; SH.menu.render(); }, t); await page.waitForTimeout(250); await shot('menu-' + t); const bad = await audit(page, '#menu *'); const sz = await ev(() => { const m = document.querySelector('#menu .m-box, #menu > div') || document.getElementById('menu'); const r = m.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }); if (bad.length) tabBad.push(t + ': ' + bad.slice(0, 3).join(' | ')); if (t === tabs[0]) console.log('  menu box ' + sz.join('x') + ' in ' + tag); }
    check(tag + ' menu: all ' + tabs.length + ' tabs fit', tabs.length >= 7 && tabBad.length === 0, tabBad); await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    check(tag + ' Escape closes the menu again', await ev(() => !SH.ui.blocking() && !document.getElementById('menu').classList.contains('show')));
    // dialogue, at this size: talk to whoever is nearest
    { await settle(30000); await ev(() => { const X = SH.star.SX, n = SH.actors.npcs.find(q => !q.hidden && q.talk && q.pos.x > 300); const p = SH.actors.player; if (n) { p.pos.set(n.pos.x + 1.2, SH.world.height(n.pos.x + 1.2, n.pos.z), n.pos.z); p.vx = p.vz = 0; SH.cam.snapBehind(); } }); await page.waitForTimeout(500); await page.keyboard.press('KeyE');
      let got = false; const t0 = Date.now(); while (Date.now() - t0 < 15000 && !got) { got = await ev(() => document.getElementById('dialog').classList.contains('show') && document.getElementById('d-text').textContent.length > 8); await page.waitForTimeout(150); }
      await page.waitForTimeout(500); await shot('dialog'); const bad = await audit(page, '#dialog, #dialog *'); const r = await ev(() => { const d = document.getElementById('dialog').getBoundingClientRect(); return { w: Math.round(d.width), h: Math.round(d.height), bottom: Math.round(d.bottom), font: parseFloat(getComputedStyle(document.getElementById('d-text')).fontSize) }; });
      check(tag + ' dialogue fits and is readable', got && bad.length === 0 && r.font >= 15 && r.w > 300 && r.w <= w && r.bottom <= h, { bad: bad.slice(0, 3), r }); await page.keyboard.press('Escape'); await settle(20000); }
    if (w === 1280) {   // real keys and a real mouse
      await ev(() => { SH.actors.player.ink = SH.T.inkMax; SH.flags.canPaint = 1; }); const st = () => ev(() => { const p = SH.actors.player; return { x: p.pos.x, z: p.pos.z, state: p.state, yaw: SH.cam.yaw != null ? SH.cam.yaw : SH.cam.theta, lit: SH.ui.blocking() }; });
      const a = await st(); await page.keyboard.down('KeyW'); await page.waitForTimeout(1300); await page.keyboard.up('KeyW'); const m1 = await st(); check('keys: W walks her forward', Math.hypot(m1.x - a.x, m1.z - a.z) > 0.8, { d: Math.hypot(m1.x - a.x, m1.z - a.z) });
      await page.keyboard.down('KeyA'); await page.waitForTimeout(500); await page.keyboard.up('KeyA'); const m2 = await st(); check('keys: A strafes/turns', Math.hypot(m2.x - m1.x, m2.z - m1.z) > 0.6);
      const camBefore = await ev(() => SH.gfx.camera.rotation.y + SH.gfx.camera.position.x); await page.mouse.move(600, 300); await page.mouse.down(); await page.mouse.move(820, 320, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(300); const camAfter = await ev(() => SH.gfx.camera.rotation.y + SH.gfx.camera.position.x); check('mouse: dragging turns the camera', Math.abs(camAfter - camBefore) > 0.05, { d: camAfter - camBefore });
      await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(400); await page.keyboard.up('ArrowLeft'); check('keys: arrows turn the camera too', Math.abs(await ev(() => SH.gfx.camera.rotation.y + SH.gfx.camera.position.x) - camAfter) > 0.02);
      await page.keyboard.press('KeyJ'); await page.waitForTimeout(120); const s1 = (await st()).state; check('keys: J attacks', /att|cut|swing|slash/.test(s1), s1); await page.waitForTimeout(900);
      await page.mouse.click(640, 300); await page.waitForTimeout(120); const s2 = (await st()).state; check('mouse: a click attacks', /att|cut|swing|slash/.test(s2), s2); await page.waitForTimeout(1800);
      await page.keyboard.down('KeyB'); await page.waitForTimeout(700); const s3 = (await st()).state; const n0 = await ev(() => SH.actors.arrows.length); await page.keyboard.up('KeyB'); await page.waitForTimeout(400); check('keys: hold B draws the bow, let go looses', s3 === 'bow' && await ev(n => SH.actors.arrows.length > n, n0), s3); await page.waitForTimeout(600);
      await page.keyboard.press('Space'); await page.waitForTimeout(120); const s4 = (await st()).state; check('keys: Space dodges', /roll|dodge|cart|aerial|flip|jump/.test(s4), s4); await page.waitForTimeout(900);
      const w0 = await ev(() => SH.ash.wards.length); await page.waitForTimeout(900); await page.keyboard.press('KeyQ'); await page.waitForTimeout(1200); check('keys: Q paints a ward', await ev(n => SH.ash.wards.length > n, w0), await ev(() => ({ wards: SH.ash.wards.length, state: SH.actors.player.state })));
      await page.keyboard.press('Escape'); await page.waitForTimeout(300); check('keys: Escape opens the menu', await ev(() => document.getElementById('menu').classList.contains('show'))); await ev(() => { SH.menu.tab = 'controls'; SH.menu.render(); }); await page.waitForTimeout(200); console.log('  controls tab says: ' + (await ev(() => document.getElementById('menu').innerText.replace(/\s+/g, ' ').slice(0, 600)))); await page.keyboard.press('Escape');
    }
    check(tag + ' no script errors', errs.length === 0, errs.slice(0, 3)); await ctx.close();
  }
  console.log(results.filter(x => x).length + ' of ' + results.length + ' passed'); await b.close();
})();
