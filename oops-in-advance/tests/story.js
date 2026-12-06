// Full story playthrough through the real state machine, checking for bugs as it goes.
const _path = require('path'), _fs = require('fs');
const GAME = 'file://' + _path.resolve(__dirname, '..', process.env.GAME_FILE || 'index.html');
const OUTDIR = _path.resolve(__dirname, 'out'); _fs.mkdirSync(OUTDIR, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; pg.on('pageerror', e => errs.push('PAGE ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await pg.goto(GAME); await pg.waitForTimeout(500);
  await pg.evaluate(() => { localStorage.clear(); location.reload(); }).catch(() => {}); await pg.waitForTimeout(800);
  await pg.evaluate(() => {
    window.__frame = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; // stop the page's own loop: we drive
    const D = window.D = { log: [], bad: [], texts: new Set(), speakers: new Set(), last: '', same: 0, ep: 0, actDied: {}, f: 0, stepErr: [], drawErr: [], visits: [] };
    const BAD = /undefined|NaN|\[object|null\b|function \(|=>/;
    D.check = (where, s) => { if (typeof s !== 'string') s = String(s); D.texts.add(s); if (BAD.test(s)) D.bad.push(where + ': ' + s.slice(0, 140)); };
    G.st = 'menu';
    D.tick = () => {
      D.f++;
      const st = G.st;
      try {
        // input, by state
        for (const k in hit) hit[k] = false;
        const k = D.f;
        if (st === 'cards') { if (k % 8 === 0) hit.jump = true; }
        else if (['ep', 'actcard', 'couch', 'wheel', 'clear', 'nobody', 'bonus', 'over', 'dead'].includes(st)) { if (k % 25 === 0) hit.jump = true; if (st === 'bonus') { held.right = k % 60 < 40; if (k % 30 === 0) hit.jump = true; } }
        else if (st === 'credits') { if (k % 90 === 0) hit.start = true; }
        else if (st === 'play') {
          const key = G.ep + ':' + G.act + ':' + (G.seg || 0), p = G.p;
          D.playT = (D.playKey === key ? D.playT : 0) + 1; D.playKey = key;
          if (D.playT === 1) D.visits.push(key + (G.L.run ? ' run' : '') + (G.hero ? ' as ' + G.hero.who : ''));
          if (D.playT < 240) { DEV.god = 1; held.right = true; if (k % 23 === 0) hit.jump = true; held.jump = k % 23 < 10; if (k % 97 === 0) hit.throw = true; if (k % 140 === 0) { held.right = false; hit.down = true; } }
          else if (!D.actDied[key] && !p.dead && G.p.inv < 1) { D.actDied[key] = 1; DEV.god = 0; held.right = false; die('spawn'); }
          else if (!p.dead) {
            DEV.god = 1; held.right = false; held.jump = false;
            if (G.L.arena && EP().acts.length - 1 === G.act) {
              if (!G.boss) { p.x = (G.L.arena.trigger + 2) * TS; p.y = (12 + (G.L.oy || 0)) * TS; p.vy = 0; p.safe = { x: p.x, y: p.y }; }
              else if (G.boss.st !== 'dead' && k % 30 === 0) { G.boss.inv = 0; bossHit(1, 'btn'); }
            } else {
              const ex = G.ents.find(e => e.t === 'exit' || e.t === 'turn');
              if (ex && k % 10 === 0) { p.x = ex.x; p.y = ex.y; p.vx = p.vy = 0; p.safe = { x: p.x, y: p.y }; }
              if (!ex && D.playT % 600 === 0) D.bad.push('no exit/turn in ' + key);
            }
          }
          if (D.playT > 4000) { D.bad.push('stuck in play ' + key); D.stop = 1; }
        }
        else if (st === 'run') {
          const r = G.run, key = G.ep + ':' + G.act + ':' + (G.seg || 0) + ':run'; DEV.god = 1;
          D.runT = (D.runKey === key ? D.runT : 0) + 1; D.runKey = key;
          if (D.runT === 1) D.visits.push(key);
          if (D.runT === 200 && !D.actDied[key]) { D.actDied[key] = 1; DEV.god = 0; die('spawn'); }
          if (D.runT > 400 && !r.end && r.z < r.rows.length - 6) r.z = r.rows.length - 6;
          if (D.runT > 3000) { D.bad.push('stuck in run ' + key); D.stop = 1; }
        }
        else if (st === 'menu') {
          if (D.ep >= 7) { D.done = 1; return; }
          startEpisode(D.ep); D.log.push('START EP ' + D.ep); D.ep++;
        }
        else if (st === 'turn' || st === 'pause' || st === 'dev') { if (st !== 'turn' && k % 20 === 0) hit.start = true; }
        else if (st !== 'title' && st !== 'ui') { if (k % 30 === 0) hit.jump = true; }
        if (st === 'title' || st === 'ui') { if (k % 30 === 0) { if (st === 'title') hit.jump = true; else hit.back = true; } }
        step();
      } catch (e) { D.stepErr.push(st + ' ' + G.ep + ':' + G.act + ' ' + e.message + ' | ' + (e.stack || '').split('\n').slice(1, 3).join(' ')); if (D.stepErr.length > 20) D.stop = 1; }
      if (D.f % 3 === 0) try { draw(); } catch (e) { D.drawErr.push(G.st + ' ' + G.ep + ':' + G.act + ' ' + e.message + ' | ' + (e.stack || '').split('\n').slice(1, 3).join(' ')); if (D.drawErr.length > 20) D.stop = 1; }
      // text checks
      for (const c of G.cap || []) { D.check('cap ' + c.who, c.text); D.speakers.add(c.who); }
      if (G.st === 'cards' && G.cards && G.cards[G.cardI]) { const c = G.cards[G.cardI]; D.check('card', JSON.stringify(c).replace(/"who":null/g, '')); if (c.who) D.speakers.add(c.who); }
      for (const w of G.words || []) D.check('word', w.s);
      for (const bb of X.bubs || []) D.check('bubble', bb.s);
      if (G.p && (isNaN(G.p.x) || isNaN(G.p.y))) D.bad.push('NaN player at ' + G.ep + ':' + G.act);
      if (G.ep != null && G.st !== 'menu') for (const v of ['pate', 'lives', 'deaths', 'jar', 'J', 'Jtot']) if (typeof G[v] !== 'number' || isNaN(G[v])) D.bad.push('G.' + v + ' = ' + G[v] + ' at ' + G.ep + ':' + G.act);
      // stuck detector
      const sig = G.st + ':' + G.ep + ':' + G.act + ':' + (G.seg || 0) + ':' + (G.cardI || 0);
      if (sig === D.last) { if (++D.same > 3000 && !['play', 'run'].includes(G.st)) { D.bad.push('stuck ' + sig); D.stop = 1; } } else { D.log.push(sig); D.last = sig; D.same = 0; }
    };
  });
  let rounds = 0;
  while (rounds++ < 2000) {
    const r = await pg.evaluate(() => { for (let i = 0; i < 1500 && !D.done && !D.stop; i++) D.tick(); return { done: D.done, stop: D.stop, f: D.f, st: G.st, ep: G.ep, act: G.act }; });
    if (rounds % 20 === 0) console.log('...', JSON.stringify(r));
    if (r.done || r.stop) break;
  }
  const out = await pg.evaluate(() => {
    const miss = [...D.speakers].filter(w => w && (!NAME[w] || !COL[w]));
    const states = {}; for (const l of D.log) { const k = l.split(':')[0]; states[k] = (states[k] || 0) + 1; }
    return { states, frames: D.f, done: D.done, stop: D.stop, visits: D.visits, bad: [...new Set(D.bad)].slice(0, 60), stepErr: [...new Set(D.stepErr)], drawErr: [...new Set(D.drawErr)], speakers: [...D.speakers].join(','), missingSpeakers: miss, texts: D.texts.size, pct: totalPct(), save: JSON.stringify(SAVE.eps.map(e => ({ c: e.clear, r: e.reached, s: e.share }))), st: G.st };
  });
  console.log(JSON.stringify(out, null, 1));
  console.log('ERRS', errs.slice(0, 20).join('\n'));
  await b.close();
})();
