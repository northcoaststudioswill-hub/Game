const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto('file://' + require('path').resolve(__dirname, '../index.html')); await pg.waitForFunction(() => FONTS_OK);
  const d = await pg.evaluate(() => {
    const P = new Proxy({}, { get: (_, k) => typeof k === 'string' ? '[' + k + ']' : undefined });
    const safe = v => JSON.parse(JSON.stringify(v, (k, x) => { if (typeof x !== 'function') return x; try { const r = x(P); return typeof r === 'string' || Array.isArray(r) ? r : undefined; } catch (_) { return undefined; } }));
    const g = n => { try { return safe(eval(n)); } catch (e) { return null; } };
    const names = ['NAME', 'COL', 'GALLERY', 'CREDITS', 'TIMECARDS', 'BEEF_SUBS', 'EPISODES', 'SCENES', 'CUTS', 'COUCH', 'WHEEL', 'MARKET', 'BRICK_IDLE', 'HTN_NEWS', 'SPECIALS', 'AD_CARDS', 'TRACKS', 'NIGEL_OPEN', 'TONIGHT', 'PREVIOUSLY', 'NEWS', 'POSTCREDITS', 'TIMELINE', 'MOMENTS', 'EXTRA', 'VOLT_IDLE', 'VOLT_USERS', 'VERN_SAYS', 'BCHEER', 'MODS', 'HEROES', 'BONUS', 'QUIZ', 'JQ', 'VOLT_HEAR', 'BOOTH', 'J_CLUES', 'J_HUFF', 'DIANE_NOTES', 'ZQUIP', 'FAVOR', 'RCHEER', 'PEOPLE', 'GARY_SAYS', 'CHALK', 'RECEIPTS', 'PATCHN', 'LINDA', 'AMB', 'DRIVE', 'CRIT', 'ASSIST'];
    const o = {}; for (const n of names) o[n] = g(n);
    // generated cards per episode: cold opens etc. come from functions; capture what startEpisode puts up
    o.EPCARDS = EPISODES.map((_, i) => { try { startEpisode(i, 0); return safe(G.cards); } catch (e) { return String(e); } });
    return o; });
  require('fs').writeFileSync(require('path').resolve(__dirname, 'data.json'), JSON.stringify(d, null, 1));
  console.log(Object.entries(d).map(([k, v]) => k + ':' + (v == null ? 'null' : Array.isArray(v) ? v.length : typeof v === 'object' ? Object.keys(v).length : typeof v)).join(' '));
  await b.close();
})();
