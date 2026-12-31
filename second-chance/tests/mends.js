// Three faults the studio found in v1.1.0, kept mended:
//  1. pressing USE at the marker straight after the last night's fight never leaves the game without its controls;
//  2. the notebook scrolls on a controller and on the keyboard, on every page, and still reaches its buttons;
//  3. the game never says SAVED when the browser refused the save, and says so once.
//   node tests/mends.js [index.html]      (prints no story)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const idx = 'file://' + path.resolve(process.argv[2] && /html$/.test(process.argv[2]) ? process.argv[2] : path.join(__dirname, '../index.html'));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let ok = true; const check = (c, m) => { if (!c) ok = false; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const open = async (vw, vh) => { const p = await b.newPage({ viewport: { width: vw, height: vh } }); p.on('pageerror', e => check(false, 'page error: ' + e.message)); await p.goto(idx); await p.waitForTimeout(700);
    await p.evaluate(() => { localStorage.clear(); SC.manual = true; SC.settings.recaps = false; window.ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); }; window.CH = async n => { SC.ui.closeMenu(); SC.startChapter(SC.CHAPTERS.find(c => c.n === n), 'ember'); for (let k = 0; k < 200 && !SC.chapterReady; k++) await new Promise(r => setTimeout(r, 50)); await new Promise(r => setTimeout(r, 200)); };
      window.CLEAR = () => { for (let i = 0; i < 300 && (SC.ui.blocking() || SC.cine.active()); i++) { if (SC.cine.active()) SC.cine.skip(); else if (SC.ui.dlg && SC.ui.dlg.choosing) SC.ui.pick(0); else if (SC.ui.menuOpen) SC.ui.closeMenu(); else SC.ui.tap(); ST(0.15); } }; }); return p; };

  // 1. the last night's fight, then the button at once, a little later, and after the lines
  for (const wait of [0, 0.2, 0.8, 1.3, 4]) { const p = await open(640, 360);
    const r = await p.evaluate(async w => { await CH(20); const F = SC.story.flags(), U = SC.ui, pl = SC.player; Object.assign(F, { f_hearing: 1, f_t1: 1, f_t2: 1, f_ruled: 1 }); SC.story.cp = { area: 'block', at: 'ferry' }; SC.story.saveNow(); SC.story.load(); await new Promise(r => setTimeout(r, 300)); ST(3);
      const fought = !!SC.story.enc; for (let n = 0; SC.story.enc && n < 60; n++) { SC.enemies.slice().forEach(e => { e.hp = 0; e.state = 'dead'; e.st = 0; }); ST(0.5); SC.enemies.slice().forEach(e => e.remove()); ST(0.3); }
      const it = SC.world.interacts.find(i => i.id === 'fchoice'); pl.place(it.x, 0, it.z); ST(w); const G = () => SC.story.flags();
      for (let k = 0; k < 500 && !G().f_end; k++) { if (U.dlg) { if (U.dlg.choosing) U.pick(0); else U.tap(); } else if (!SC.cine.active()) SC.input.press('interact'); ST(0.15); }
      for (let k = 0; k < 600 && !(U.menuOpen || (pl.control && !U.blocking())); k++) { if (SC.cine.active()) SC.cine.skip(); else if (U.dlg) { if (U.dlg.choosing) U.pick(0); else U.tap(); } ST(0.2); }
      return { fought, chose: !!G().f_end, on: U.menuOpen || pl.control }; }, wait);
    check(r.fought && r.chose && r.on, 'the button ' + wait + ' s after the last fight: the night goes on ' + JSON.stringify(r)); await p.close(); }

  // 2. the notebook, by d-pad and by arrow key
  for (const [vw, vh] of [[844, 390], [1280, 720]]) { const p = await open(vw, vh); await p.evaluate(async () => { await CH(16); CLEAR(); });
    for (const [name, sel, go] of [['jobs', '.nb .cols', "SC.story.openBoard('jobs')"], ['who', '.castpg .ppl', 'SC.ui.cast(() => {})'], ['cases', '.nb .cols', 'SC.ui.casesPage(() => {})']]) {
      const r = await p.evaluate(async ([sel, go]) => { SC.ui.closeMenu(); try { (0, eval)(go); } catch (e) { return { skip: e.message }; } const el = document.querySelector('#menu ' + sel); if (!el) return { skip: 'not here' };
        if (!el.querySelector('[data-pad]')) el.insertAdjacentHTML('beforeend', '<div data-pad style="height:900px;grid-column:1/-1">.</div>');   // a long week's worth of notes
        const most = el.scrollHeight - el.clientHeight, out = { most }; const wait = () => new Promise(r => setTimeout(r, 420));
        for (let i = 0; i < 14; i++) { SC.ui.nav(0, 1); await wait(); if (el.scrollTop >= most - 3) break; } out.down = Math.round(el.scrollTop); SC.ui.nav(0, 1); out.button = !!SC.ui.focEl && (SC.ui.focEl.dataset.go || '');
        for (let i = 0; i < 14 && el.scrollTop > 2; i++) { SC.ui.nav(0, -1); await wait(); } out.up = Math.round(el.scrollTop); return out; }, [sel, go]);
      if (r.skip) { console.log('     ' + name + ': ' + r.skip); check(false, name + ' page did not open'); continue; }
      check(r.down >= r.most - 3 && r.up <= 3 && r.button, vw + 'x' + vh + ' ' + name + ': down reaches the end, a button is still in reach, up comes back ' + JSON.stringify(r)); }
    // real keys and a real pad button take the same road
    const k = await p.evaluate(() => { SC.ui.closeMenu(); SC.story.openBoard('jobs'); const el = document.querySelector('#menu .nb .cols'); el.insertAdjacentHTML('beforeend', '<div style="height:900px;grid-column:1/-1">.</div>'); return el.scrollTop; }); await p.evaluate(() => { SC.manual = false; }); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(700);
    const k2 = await p.evaluate(() => document.querySelector('#menu .nb .cols').scrollTop); check(k2 > k + 40, vw + 'x' + vh + ' the arrow key scrolls the notebook: ' + k + ' to ' + Math.round(k2)); await p.close(); }

  // 3. a browser that will not store anything, and one that will: Friday's marks and the weekend's
  for (const [n, act] of [[2, 'Friday'], [7, 'the weekend']]) for (const blocked of [true, false]) { const p = await open(844, 390);
    const r = await p.evaluate(async ([n, blocked]) => { await CH(n); CLEAR(); if (blocked) Storage.prototype.setItem = function () { throw new Error('QuotaExceededError'); };
      const T = [], t0 = SC.ui.toast; SC.ui.toast = function (a) { T.push(a); return t0.apply(this, arguments); }; const mark = SC.world.interacts.find(i => /^x_/.test(i.id)); if (!mark) return { none: 1 };
      for (let i = 0; i < 2; i++) { mark.act(); ST(0.5); if (SC.ui.menuFns && SC.ui.menuFns.x) SC.ui.menuFns.x(); ST(1); CLEAR(); } return { T }; }, [n, blocked]);
    const t = (r.T || []).join(' | '), said = /^SAVED|\| SAVED/.test(t); check(!r.none && (blocked ? !said && /NOT SAVED|BLOCK/i.test(t) : said && !/NOT SAVED|BLOCK/i.test(t)), act + ', storage ' + (blocked ? 'refused' : 'working') + ': ' + t); await p.close(); }
  await b.close(); console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
})();
