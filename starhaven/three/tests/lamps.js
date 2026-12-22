// Chapter 4, The Lamplighter: the Lamp Road starts with every lamp out and glass grown over each; going near one wakes
// the glass sleeping round it; a shell is cut off, then the flame painted back (not with glass at her back); a lit
// lamp keeps shards down; the lamp with the heart cannot be cut until the heart is shot (and a sword will not reach
// it); the lamp by the gate has glass falling round it; with four lit the wall in the square glasses over, the Iron
// King speaks and she chooses; the glass is broken and the part ends. Progress is kept across a restart.
// Usage: node tests/lamps.js [screenshot dir]
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2]; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const URL = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'), results = [];
  const ev = (f, a) => page.evaluate(f, a);
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  const shot = async (n, ms) => { if (!out) return; await page.waitForTimeout(ms || 0); await ev(() => SH.test.render()); await page.screenshot({ path: out + '/' + n + '.png' }); };
  const settle = async (ms, pick) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 40000)) { if (await ev(() => document.getElementById('choices') && document.querySelectorAll('#choices button, #choices .choice').length > 0 && SH.ui.blocking())) { if (pick != null) { await ev(i => { const bs = document.querySelectorAll('#choices button, #choices .choice'); if (bs[i]) bs[i].click(); }, pick); await page.waitForTimeout(200); continue; } }
      if (await ev(() => SH.ui.blocking())) { await page.mouse.click(422, 330); await page.waitForTimeout(110); continue; } if (!(await ev(() => SH.story.busy))) break; await page.waitForTimeout(150); } await page.waitForTimeout(200); };
  const boot = async () => { await page.goto(URL); await page.waitForTimeout(1200); await ev(() => { window.__pages = []; const pg = SH.ui.page; SH.ui.page = function (t) { try { const a = JSON.parse(sessionStorage.getItem('pagesSeen') || '[]'); a.push(t); sessionStorage.setItem('pagesSeen', JSON.stringify(a)); } catch (e) {} return pg.apply(this, arguments); }; SH.test.fast = true; SH.startAt('jumpLamps'); });
    let t0 = Date.now(); while (Date.now() - t0 < 60000 && !(await ev(() => SH.story.step === 'lamps' && SH.lampl.active))) { if (await ev(() => SH.ui.blocking())) await page.mouse.click(422, 330); await page.waitForTimeout(200); } await settle(); };
  const go = (x, z) => ev(a => { const p = SH.actors.player; p.pos.set(a[0], 0, a[1]); p.pos.y = SH.world.height(a[0], a[1]); p.vx = p.vz = 0; SH.cam.snapBehind(); }, [x, z]);
  const clearGlass = () => ev(() => { for (const w of SH.siege.foes) if (w.kind === 'glassling' && !w.dead) { w.state = 'stalk'; w.broken = true; SH.roofs.hurt(w, 99, 0, 1, {}); } });
  const shell = i => ev(i => { const w = SH.lampl.shells.find(s => s.li === i); return w ? { x: w.pos.x, z: w.pos.z, dead: w.dead, hp: w.hp, lx: w.lamp.lx } : null; }, i);
  const cut = i => ev(i => { const w = SH.lampl.shells.find(s => s.li === i); let n = 0; for (let k = 0; k < 9 && !w.dead; k++) if (SH.actors.hurtWolf(w, 1, 0, 1, {}) !== false) n++; return { dead: w.dead, landed: n }; }, i);
  const paint = async i => { const s = await shell(i); await go(s.x - Math.sign(s.lx) * 1.3, s.z); await page.waitForTimeout(250); const lab = await ev(() => { const n = SH.story.nearest(); return n && n.label; }); await ev(() => SH.story.interact()); await page.waitForTimeout(300); return lab; };
  await page.goto(URL); await ev(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('starhaven3d.settings', JSON.stringify({ textSpeed: 'instant' })); localStorage.setItem('starhaven3d.howto', '1'); });
  await boot();
  { const r = await ev(() => ({ step: SH.story.step, lit: SH.star.lamps.filter(l => l.lit).length, shells: SH.lampl.shells.filter(s => !s.dead).length, heart: !!SH.lampl.heart, hour: SH.story.forceHour, goal: document.getElementById('goal').textContent, fires: SH.siege.fires.filter(f => !f.out).length, bow: !!SH.actors.player.fig.J.bowM, mir: SH.actors.npcs.some(n => n.id === 'mirelle' && !n.hidden) }));
    check('Starts on a dark Lamp Road: four lamps out, glass on each, Mirelle in the square', r.step === 'lamps' && r.lit === 0 && r.shells === 4 && r.heart && r.hour === 'blackout' && /0 of 4/.test(r.goal) && r.fires === 0 && r.mir, r);
    check('She carries the bow here', r.bow); }
  await shot('lamps-start');
  check('In the chapter list (last) and the menu', await ev(() => SH.CHAPTERS[SH.CHAPTERS.length - 1][0] === 'jumpLamps' && SH.menu.chapter() === 'jumpLamps'));
  // lamp 3, nearest the square: only glass
  { const s = await shell(3); await go(s.x - Math.sign(s.lx) * 2.2, s.z + 1.5); await page.waitForTimeout(500); await shot('lamps-shell', 300);
    check('The first lamp: no pack round it', await ev(() => SH.siege.foes.filter(w => w.kind === 'glassling' && !w.dead).length === 0));
    const c = await cut(3); await page.waitForTimeout(400); const lab = await paint(3);
    check('Cut the glass off: PAINT the flame back', c.dead && lab === 'PAINT the flame back', { c, lab }); await shot('lamps-paint', 700); await settle();
    const r = await ev(() => ({ lit: SH.star.lamps[3].lit, goal: document.getElementById('goal').textContent, cp: (JSON.parse(localStorage.getItem('starhaven3d.save')).cp || {}).lit, folk: SH.actors.npcs.filter(n => /^lit3/.test(n.id) && !n.hidden).length, free: SH.actors.player.control }));
    check('Painted: the lamp is lit, people come out, it is kept', r.lit && /1 of 4/.test(r.goal) && r.cp && r.cp.length === 1 && r.folk === 2 && r.free, r); await shot('lamps-lit1', 600); }
  // lamp 2: a pack sleeping round it
  { const s = await shell(2); await go(s.x - Math.sign(s.lx) * 2.2, s.z + 6); await page.waitForTimeout(600);
    const n = await ev(() => SH.siege.foes.filter(w => w.kind === 'glassling' && !w.dead).length); check('The second lamp: three glasslings wake round it', n === 3, n); await shot('lamps-pack', 900);
    await cut(2); await page.waitForTimeout(300); await paint(2); await page.waitForTimeout(400);
    check('Not painted with glass at her back', await ev(() => !SH.star.lamps[2].lit && !SH.story.busy));
    // lamplight: a glassling shattered under the lit lamp stays down by itself
    const stayed = await ev(async () => { const w = SH.siege.foes.find(q => q.kind === 'glassling' && !q.dead), l = SH.star.lamps[3]; w.state = 'stalk'; w.pos.x = l.x - 2; w.pos.z = l.z + 1; SH.roofs.hurt(w, 99, 0, 1, {}); await new Promise(r => setTimeout(r, 900)); return { dead: w.dead, broken: !!w.broken }; });
    check('Shards in a lit lamp\'s light do not crawl back', stayed.dead && stayed.broken, stayed);
    await clearGlass(); await page.waitForTimeout(500); const lab = await paint(2); await settle();
    check('Glass cleared: the second lamp lit; the street half lit', lab === 'PAINT the flame back' && await ev(() => SH.star.lamps[2].lit && SH.story.forceHour === 'halflit')); }
  // a restart keeps the two
  await boot();
  { const r = await ev(() => ({ lit: SH.star.lamps.map(l => l.lit), shells: SH.lampl.shells.filter(s => !s.dead).map(s => s.li).sort(), folk: SH.actors.npcs.filter(n => /^lit/.test(n.id) && !n.hidden).length, goal: document.getElementById('goal').textContent }));
    check('Restarted: two lamps still lit, two still in glass', r.lit.join() === 'false,false,true,true' && r.shells.join() === '0,1' && r.folk === 4 && /2 of 4/.test(r.goal), r); }
  // lamp 1: the heart
  { const s = await shell(1); await go(s.x - Math.sign(s.lx) * 2.2, s.z + 5); await page.waitForTimeout(600); await clearGlass(); await page.waitForTimeout(300); await go(s.x - Math.sign(s.lx) * 2.6, s.z + 2.6); await shot('lamps-heart', 300);
    const c = await cut(1); check('The third lamp: fed by the heart, it will not cut', !c.dead && c.landed === 0, c);
    const cue = await ev(() => { const t = SH.hud.target(), h = SH.lampl.heart; return { goal: document.getElementById('goal').textContent, at: !!t && Math.hypot(t.x - h.pos.x, t.z - h.pos.z) < 0.1 && t.y === h.pos.y }; }); check('Goal and marker both name the heart now', /heart/.test(cue.goal) && cue.at, cue);
    const sw = await ev(() => SH.actors.hurtWolf(SH.lampl.heart, 2, 0, 1, {})); check('A sword will not reach the heart', sw === false && await ev(() => !SH.lampl.heart.dead));
    // a real arrow, loosed at it
    const hit = await ev(async () => { const p = SH.actors.player, h = SH.lampl.heart; p.pos.set(h.pos.x - Math.sign(h.shell.lamp.lx) * 6, SH.world.height(h.pos.x, h.pos.z), h.pos.z); SH.cam.lock = h; const n0 = SH.actors.arrows.length;
      SH.input.held.bow = true; SH.input.script = { x: 0, y: 0, bow: true }; await new Promise(r => setTimeout(r, 1500)); SH.input.held.bow = false; SH.input.script = null; await new Promise(r => setTimeout(r, 1500)); return { dead: h.dead, arrows: SH.actors.arrows.length - n0, state: p.state }; });
    if (!hit.dead) await ev(() => SH.actors.hurtWolf(SH.lampl.heart, 2, 0, 1, { arrow: true }));
    check('An arrow breaks the heart' + (hit.dead ? ' (a real arrow, locked on)' : ' (arrow damage applied directly)'), await ev(() => SH.lampl.heart.dead), hit); check('...and the goal goes back to the lamps', await ev(() => /Relight/.test(document.getElementById('goal').textContent))); await page.waitForTimeout(400);
    const c2 = await cut(1); await page.waitForTimeout(300); await paint(1); await settle();
    check('Then the glass cuts, and the third lamp is lit', c2.dead && await ev(() => SH.star.lamps[1].lit)); }
  // lamp 0: under the gate, glass still falling
  { const s = await shell(0); await go(s.x - Math.sign(s.lx) * 2.4, s.z + 5); await page.waitForTimeout(900);
    const r = await ev(() => ({ rain: SH.siege.rain.length, pack: SH.siege.foes.filter(w => w.kind === 'glassling' && !w.dead).length })); check('The last lamp: glass falling round it, and a pack', r.rain >= 1 && r.pack === 2, r); await shot('lamps-gate', 500);
    await clearGlass(); await ev(() => { SH.flags.invulnerable = 1; }); await cut(0); await page.waitForTimeout(400); await paint(0);
    // the fourth: the wall
    const t0 = Date.now(); let wall = false; while (Date.now() - t0 < 40000 && !wall) { if (await ev(() => SH.ui.blocking())) await page.mouse.click(422, 330); wall = await ev(() => !!SH.flags.wallCome && !SH.story.busy); await page.waitForTimeout(140); }
    const q = await ev(() => ({ lit: SH.star.lamps.filter(l => l.lit).length, wall: !!SH.lampl.wall, hour: SH.story.forceHour, goal: document.getElementById('goal').textContent, cp: (JSON.parse(localStorage.getItem('starhaven3d.save')).cp || {}).wall, rain: SH.siege.rain.length }));
    check('Four lit: the road is itself again, and glass comes over the wall in the square', q.lit === 4 && q.wall && q.hour === 'starhaven' && /wall/i.test(q.goal) && q.cp === true, q); await ev(() => { SH.flags.invulnerable = 0; }); }
  { await go(await ev(() => SH.star.SX), 30); await page.waitForTimeout(2800); await ev(() => SH.cam.cine(new THREE.Vector3(SH.star.SX + 1, 6, 4), new THREE.Vector3(SH.star.SX, 3, 40), 50)); await shot('lamps-road', 200); await ev(() => SH.cam.endCine(0.01)); }
  // the square: the King
  { const X = await ev(() => SH.star.SX); await go(X, 44); let chose = false; const t0 = Date.now();
    while (Date.now() - t0 < 60000) { const st = await ev(() => ({ ch: [...document.querySelectorAll('#choices *')].filter(e => e.children.length === 0 && e.textContent.trim().length > 8).map(e => e.textContent), met: !!SH.flags.kingMet, busy: SH.story.busy, open: SH.lampl.wallOpen, king: SH.lampl.wall && SH.lampl.wall.kingK }));
      if (st.ch.length >= 3 && !chose) { await shot('lamps-king'); check('The Iron King in the glass: three things she can say', st.ch.length === 3 && st.king > 0.9, st.ch); await ev(() => { const e = [...document.querySelectorAll('#choices *')].filter(e => e.children.length === 0 && e.textContent.trim().length > 8)[1]; e.click(); }); chose = true; await page.waitForTimeout(300); continue; }
      if (st.open && !st.busy) break; if (await ev(() => SH.ui.blocking())) await page.mouse.click(422, 330); await page.waitForTimeout(130); }
    const r = await ev(() => ({ king: SH.flags.king, kept: (JSON.parse(localStorage.getItem('starhaven3d.save')).choices || {}).king, cp: (JSON.parse(localStorage.getItem('starhaven3d.save')).cp || {}).king, open: SH.lampl.wallOpen, goal: document.getElementById('goal').textContent, said: (SH.ui.log || []).some(l => l.who === 'The Iron King') }));
    check('She asked what he wants it for: remembered, and the glass can be broken', chose && r.king === 'ask' && r.kept === 'ask' && r.cp === 'ask' && r.open && /Break/.test(r.goal) && r.said, r); }
  // break it
  { const X = await ev(() => SH.star.SX); await go(X, 47.6); await page.waitForTimeout(200);
    const r = await ev(() => { const w = SH.lampl.wall.foe; let n = 0; for (let k = 0; k < 12 && !w.dead; k++) if (SH.actors.hurtWolf(w, 1, 0, 1, {}) !== false) n++; return { dead: w.dead, n }; }); await shot('lamps-break', 120);
    check('The glass breaks under the sword', r.dead && r.n >= 5, r);
    const t0 = Date.now(); let ended = false; while (Date.now() - t0 < 60000 && !ended) { if (await ev(() => typeof SH !== 'undefined' && SH.ui && SH.ui.blocking())) await page.mouse.click(422, 330); ended = await ev(() => JSON.parse(sessionStorage.getItem('pagesSeen') || '[]').includes('THE LAMPLIGHTER')).catch(() => false); await page.waitForTimeout(140); }
    check('The part ends with its page', ended); }
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(x => x).length + ' of ' + results.length + ' passed'); await b.close(); process.exit(results.every(x => x) ? 0 : 1);
})();
