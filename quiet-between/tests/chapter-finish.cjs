// The Quiet Between: plays chapters to the end with the autopilot (tests/bot.js) and says, for each, whether it finished.
//   cd quiet-between/prototype && python3 -m http.server 8765
//   node ../tests/chapter-finish.cjs 8765                       (all 32; the clock runs ~20x with drawing off, see tests/fast-sim.js)
//   node ../tests/chapter-finish.cjs 8765 harbor terra          (just these)
//   LOG=1 prints the autopilot's whole log · REAL=1 plays at normal speed with drawing on · SEED=7 · CHOICE=last|0|1 · SHOT=dir keeps
//   a picture of the last frame · SAVE='{"tug":{}}' adds to the starting save · MAX=1500 game seconds before giving up
//   NOVICE=1 plays like a first-timer (slow, misses most dodges, rarely sprints)
//   LOSE=1 loses every fight once before winning it · SLOW=1 hears every line out before moving on · LOOT=n picks up n things first
//   RELOAD=60 reloads the page once, 60 game seconds in, and plays on from what the save remembers · DROP=drop-daily takes that terminal on the tug
//   CHAIN=20 plays on from the first chapter named through the game's own buttons and hand-overs, carrying the save, for 20 chapters
// "finished" means the end card came up (or, in chapters with none, the hand-over to the next chapter, or every place on the
// list seen and the way out used). Nothing is teleported or set by hand: anything else is reported as stopped, with where and why.
const { chromium } = require('playwright'); const fs = require('fs'); const E = process.env, PORT = process.argv[2] || '8765';
const ALL = 'coldopen ox berth ff2 medals midwatch struck harbor terra outpost landing escape paper files hour assembly price keel keeper reckoning eight meridian lowmarket spine hull vaults tug orbit depot run daily outworks'.split(' ');
const hs = process.argv.length > 3 ? process.argv.slice(3) : ALL, bot = fs.readFileSync(__dirname + '/bot.js', 'utf8'), sim = fs.readFileSync(__dirname + '/fast-sim.js', 'utf8'), MAX = +E.MAX || 1500, SEED = +E.SEED || 1, QUIET = +E.IDLE || 150;
const mmss = t => { const s = Math.round(t); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let failed = 0, carry = null, links = 0;
  for (const h of hs) { const ctx = await b.newContext({ viewport: E.SHOT ? { width: 844, height: 390 } : { width: 320, height: 200 } }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message + ' @' + ((e.stack || '').split('\n')[1] || '').trim().slice(0, 90))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 160)); });
    const save = carry || { coldOpen: 1, onboarded: 1, tutDone: 1, weekDone: 1, hours: 300, ...JSON.parse(E.SAVE || '{}') }; await p.addInitScript(sim); await p.addInitScript(s => { if (!localStorage.getItem('qb-save')) localStorage.setItem('qb-save', s); }, JSON.stringify(save));
    const start = async () => { await p.waitForFunction(() => window.QB && !document.getElementById('start').disabled, null, { timeout: 240000 }); if (!E.REAL) await p.evaluate(s => QBSIM.takeOver(s), SEED); await p.evaluate(() => document.getElementById('start').click());
      if (E.REAL) await p.waitForFunction(() => QB.G.phase === 'play', null, { timeout: 120000 }); await p.evaluate(c => { window.BOTCFG = c; }, { choice: E.CHOICE === undefined ? 0 : E.CHOICE, loot: E.LOOT === undefined ? 3 : +E.LOOT, lose: !!E.LOSE, novice: !!E.NOVICE, slow: !!E.SLOW, drop: E.DROP }); await p.evaluate(bot); };
    let how = '', s = null, tot = 0, downs = 0, seen = 0, beaten = 0, reloads = 0, n = 0, quiet = [], w0 = Date.now(), shown = 0;
    const flush = async () => { if (!E.LOG) return; const L = await p.evaluate(k => BOT.L.slice(k), shown).catch(() => []); shown += L.length; for (const l of L) console.log('   ' + l); };
    try { await p.goto(`http://localhost:${PORT}/index.html?nocine#${h}`); await start();
      while (!how) { let r;
        try { if (E.REAL) await p.waitForTimeout(700);
          r = await p.evaluate(([real, cut]) => { /* once the page is on its way to the next chapter the clock stops: the load takes real seconds, and they'd count twentyfold */ const away = () => location.hash.length > 1 && location.hash.slice(1) !== QB.MISSION, go = () => QB.G.phase === 'end' || BOT.finished() || away() || BOT.stats().t > cut; if (!real && !away()) QBSIM.run(go, 1500); const $ = i => document.getElementById(i), P = QB.player, st = BOT.stats();
            return { m: QB.MISSION, end: QB.G.phase === 'end' ? ($('end').querySelector('h2') || {}).textContent + ' · ' + ($('endstats') || {}).textContent : '', fin: BOT.finished(), next: $('next') && !$('next').hidden ? $('next').textContent : '', obj: ($('obj') || {}).textContent, pos: [P.x, P.y || 0, P.z].map(v => +v.toFixed(1)), hp: Math.round(P.hp), enc: QB.G.enc ? QB.G.enc.id + (QB.G.enc.done ? ' over' : ' on') : '', live: QB.enemies.filter(e => e.alive).map(e => `${e.type}@${e.x.toFixed(1)},${e.z.toFixed(1)}`), bot: BOT.L.length, save: localStorage.getItem('qb-save'), hash: location.hash, ...st }; }, [!!E.REAL, E.RELOAD && !reloads ? +E.RELOAD : 1e9]); }
        catch (e) { if (!/context|navigat|(BOT|QB) is not defined|QBSIM|undefined/i.test(e.message)) throw e; await p.waitForTimeout(1200); // the page went somewhere: the next chapter, or a reload after a loss
          await p.waitForFunction(() => window.QB, null, { timeout: 240000 }); const m = await p.evaluate(() => QB.MISSION); if (m !== h) { how = 'finished'; if (s) { s.end = 'handed over to ' + m; s.to = m; } break; }
          reloads++; if (s) { tot += s.t; downs += s.deaths; seen += s.seen; beaten += s.beaten; quiet.push(...s.quiet); } if (reloads > 4) { how = 'stopped: reloaded ' + reloads + ' times'; break; } shown = 0; if (E.LOG) console.log('   -- reloaded --'); await start(); continue; }
        await flush(); s = r; if (r.hash.length > 1 && r.hash.slice(1) !== r.m) { await p.waitForTimeout(250); continue; } if (E.RELOAD && !reloads && r.t > +E.RELOAD && !r.end) { await p.reload(); continue; } if (r.end || r.fin) how = 'finished'; else if (r.pos.some(v => !isFinite(v))) how = 'stopped: position not finite'; else if (tot + r.t > MAX) how = `stopped: ${MAX} s of game time gone`; else if (r.idle > QUIET) how = `stopped: nothing happened for ${QUIET} s`; else if (r.deaths + downs > 14) how = 'stopped: 15 downs'; } }
    catch (e) { how = 'stopped: ' + e.message.split('\n')[0]; }
    if (!how.startsWith('finished') || errs.length) failed++; s = s || { t: 0, deaths: 0, seen: 0, beaten: 0, quiet: [], pos: [] }; quiet.push(...s.quiet); quiet.sort((a, b) => b.s - a.s);
    console.log(`${h}: ${how} · ${mmss(tot + s.t)} · downs ${downs + s.deaths} · reloads ${reloads} · fought ${seen + s.seen} (beaten ${beaten + s.beaten}, ${s.fight || 0} s) · errors ${errs.length ? errs.slice(0, 3).join(' | ') : 'none'}`);
    console.log(`   ${s.end || s.fin || `at ${s.pos} hp ${s.hp} · "${s.obj}" · enc ${s.enc} · live ${(s.live || []).join(' ')} · doing: ${s.note}`}${s.next ? ` · button "${s.next}"` : s.end && !/handed/.test(s.end) ? ' · NO NEXT BUTTON' : ''}`);
    if (quiet.length) console.log('   quiet: ' + quiet.slice(0, 3).map(q => `${q.s} s from ${mmss(q.from)} (after ${q.after}, "${(q.obj || '').slice(0, 50)}")`).join(' · ')); if (E.VERBOSE) console.log('   save: ' + s.save + ' · wall ' + Math.round((Date.now() - w0) / 1000) + ' s');
    if (E.SHOT) { await p.evaluate(() => { if (window.QBSIM) QBSIM.frame(); }).catch(() => { }); await p.screenshot({ path: `${E.SHOT}/${h}-end.png` }).catch(() => { }); }
    if (E.CHAIN && how === 'finished' && ++links < +E.CHAIN) { const to = s.to || await p.evaluate(() => { const n = document.getElementById('next'); if (!n || n.hidden) return ''; n.click(); return location.hash.slice(1); }); await p.waitForTimeout(500);
      if (to) { carry = JSON.parse(await p.evaluate(() => localStorage.getItem('qb-save'))); hs.push(to); } else { failed++; console.log(`   the story stops here: nothing leads on from ${h}`); } }
    await ctx.close(); }
  await b.close(); process.exit(failed ? 1 : 0); })();
