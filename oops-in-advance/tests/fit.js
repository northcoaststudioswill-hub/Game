const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(GAME); await pg.waitForTimeout(400);
  const out = await pg.evaluate(() => {
    const roots = { EPISODES, SCENES, CUTS, ACTS, POSTCREDITS, MOMENTS, COUCH, WHEEL, MARKET, NEWS, PREVIOUSLY, NIGEL_OPEN, TONIGHT, HTN_NEWS, AD_CARDS, SPECIALS, GALLERY };
    const seen = new Set(), lines = [], flag = [];
    const walk = (o, path, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 9) return; seen.add(o);
      if (typeof o.text === 'string' && o.who) lines.push([path, o.who, o.text]);
      if (Array.isArray(o) && o.length >= 2 && typeof o[0] === 'string' && typeof o[1] === 'string' && (NAME[o[0]] || o[0] === 'narr')) lines.push([path, o[0], o[1]]);
      for (const k in o) walk(o[k], path + '.' + k, d + 1); };
    for (const k in roots) walk(roots[k], k, 0);
    for (const [p, who, t] of lines) {
      if (who === 'narr') { const tag = /^(CHANNEL SIX|PREVIOUSLY|THE OVERNIGHTS|CUTAWAY): ?/.exec(t), body = tag ? t.slice(tag[0].length) : t;
        const n = wrap(body, 400, wrap(body, 400, 13).length > 3 ? 12 : 13.5).length; if (n > 5) flag.push(`NARR ${n}L ${p}: ${t.slice(0, 70)}`); }
      else { let n = wrap(t, 230, 12.5).length; if (n > 5) n = wrap(t, 250, 11).length + 0.5; if (n > 6) flag.push(`BUBBLE ${n}L ${p}: ${t.slice(0, 70)}`);
        const cl = wrap(t, 330, 12.5).length; if (cl > 3) flag.push(`CAP ${cl}L ${p}: ${t.slice(0, 70)}`); }
      // long single words
      for (const w of t.split(' ')) { cx.font = '12.5px ' + FB; if (cx.measureText(w).width > 220) flag.push(`WORD ${p}: ${w}`); }
    }
    // menus: every screen's rows
    const menu = [];
    for (const id in SCREENS) { const S = SCREENS[id]; let items; try { items = S.items({}); } catch (e) { menu.push(id + ' items() threw ' + e.message); continue; }
      const W = S.pop ? 248 : (S.w || 260), small = (S.rowH || 19) < 18;
      for (const it of items || []) { let lab, v, ab; try { lab = it.label; v = it.bar ? '◀ 10 ' + 'x'.repeat(14) + ' ▶' : it.val ? '◀ ' + it.val() + ' ▶' : ''; ab = it.about ? (typeof it.about === 'function' ? it.about() : it.about) : ''; } catch (e) { continue; }
        cx.font = (small ? 11 : 12) + 'px ' + FT; const lw = cx.measureText(String(lab)).width; cx.font = '11px ' + FB; const vw = v ? cx.measureText(v).width : 0;
        if (14 + lw + 8 + vw > W - 8) menu.push(`${id}: "${lab}" | ${v} -> ${(14 + lw + 8 + vw) | 0} > ${W - 8}`);
        cx.font = '10.5px ' + FB; if (ab && cx.measureText(ab).width > W + 20) menu.push(`${id} ABOUT: ${ab} ${cx.measureText(ab).width | 0}`); } }
    return { n: lines.length, flag, menu };
  });
  console.log('lines', out.n); out.flag.forEach(f => console.log(f)); console.log('--menus'); out.menu.forEach(f => console.log(f)); console.log('errs', errs);
  await b.close();
})();
