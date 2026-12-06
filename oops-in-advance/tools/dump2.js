const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto('file://' + require('path').resolve(__dirname, '../index.html')); await pg.waitForFunction(() => FONTS_OK);
  const d = await pg.evaluate(() => { const out = [];
    for (let e = 0; e < EPISODES.length; e++) for (let a = 0; a < nActs(e); a++) {
      const A = EPISODES[e].acts[a] || {}; const rec = { ep: e + 1, act: a + 1, title: A.title, start: A.start, run: !!A.run, lines: [] };
      try { startEpisode(e, a, true); G.cardsDone && G.cardsDone(); loadAct(a); startPlay(); } catch (err) { rec.err = String(err); }
      const seen = new Set(); const walk = (o, d, path) => { if (!o || d > 6 || seen.has(o)) return; if (typeof o === 'object') seen.add(o);
        if (typeof o === 'string') { if (o.length > 14 && /[a-z] [a-z]/i.test(o) && !/^#|rgba|px /.test(o)) rec.lines.push(path + ': ' + o); return; }
        if (typeof o !== 'object') return; if (o === G || o === window) return;
        if (Array.isArray(o) && o.length === 2 && typeof o[0] === 'string' && typeof o[1] === 'string' && (NAME[o[0]] || o[0] === 'narr')) { rec.lines.push((NAME[o[0]] || 'NARRATOR') + ': ' + o[1]); return; }
        if (o.who && typeof o.text === 'string') { rec.lines.push((NAME[o.who] || o.who.toUpperCase()) + ': ' + o.text); return; }
        for (const k in o) { if (/^(g|tiles|map|cols|grid|hm)$/.test(k)) continue; walk(o[k], d + 1, k); } };
      walk(G.L, 0, 'L'); if (G.run) walk(G.run.S, 0, 'run');
      rec.lines = [...new Set(rec.lines)]; out.push(rec); }
    return out; });
  require('fs').writeFileSync(require('path').resolve(__dirname, 'acts.json'), JSON.stringify(d, null, 1));
  console.log(d.length, 'acts', d.reduce((a, r) => a + r.lines.length, 0), 'lines', d.filter(r => r.err).map(r => r.ep + '.' + r.act + ' ' + r.err).join(' | '));
  console.log(d[1].lines.slice(0, 12).join('\n'));
  await b.close();
})();
