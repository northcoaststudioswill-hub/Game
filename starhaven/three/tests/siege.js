// Chapter 4, the Night of Glass: the Lamp Road starts with three fires and four people in glass; going near one brings
// glasslings up out of the cobbles; cutting a cocoon frees whoever is in it (they run to the square); a fire is put
// out by painting rain, but not with glass at her back; with the road clear the Glass Herald breaks the North Gate;
// its glass rings off cuts until a parry or a ward softens it; its glass rain hurts where the rings are; broken, the
// part ends. Progress is kept: a restart puts the fires out and the people in the square again.
// Usage: node tests/siege.js [screenshot dir]
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2]; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const URL = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html'), results = [];
  const ev = (f, a) => page.evaluate(f, a);
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  const settle = async (ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 30000)) { if (await ev(() => SH.ui.blocking())) { await page.mouse.click(422, 330); await page.waitForTimeout(120); continue; } if (!(await ev(() => SH.story.busy))) break; await page.waitForTimeout(150); } await page.waitForTimeout(200); };
  const boot = async () => { await page.goto(URL); await page.waitForTimeout(1200); await ev(() => { SH.test.fast = true; SH.startAt('jumpSiege'); });
    let t0 = Date.now(); while (Date.now() - t0 < 60000 && !(await ev(() => SH.story.step === 'siege' && SH.siege.active))) { if (await ev(() => SH.ui.blocking())) await page.mouse.click(422, 330); await page.waitForTimeout(200); } await settle(); };
  await page.goto(URL); await ev(() => { localStorage.clear(); localStorage.setItem('starhaven3d.settings', JSON.stringify({ textSpeed: 'instant' })); localStorage.setItem('starhaven3d.howto', '1'); });
  await boot();
  { const r = await ev(() => ({ step: SH.story.step, fires: SH.siege.fires.filter(f => !f.out).length, cocoons: SH.siege.cocoons.filter(c => !c.dead).length, hour: SH.story.hourNow, goal: document.getElementById('goal').textContent }));
    check('Starts on the Lamp Road: 3 fires, 4 people in glass', r.step === 'siege' && r.fires === 3 && r.cocoons === 4 && r.hour === 'siege' && /0 of 3/.test(r.goal), r); }
  if (out) { await ev(() => { SH.test.render(); }); await page.screenshot({ path: out + '/siege-start.png' }); }
  check('In the chapter list and the menu', await ev(() => SH.CHAPTERS.some(c => c[0] === 'jumpSiege') && SH.menu.chapter && SH.menu.chapter() === 'jumpSiege'));
  // the first cocoon: a pack comes up round it
  const go = (x, z) => ev(a => { const p = SH.actors.player; p.pos.set(a[0], 0, a[1]); p.pos.y = SH.world.height(a[0], a[1]); SH.cam.snapBehind(); }, [x, z]);
  const c0 = await ev(() => { const c = SH.siege.cocoons[0]; return [c.pos.x, c.pos.z]; });
  await go(c0[0] + 1.5, c0[1] + 6); await page.waitForTimeout(500);
  check('Near a cocoon: glasslings come up out of the road', await ev(() => SH.siege.foes.filter(w => w.kind === 'glassling' && !w.dead).length >= 2));
  if (out) { await page.waitForTimeout(900); await ev(() => { SH.test.render(); }); await page.screenshot({ path: out + '/siege-pack.png' }); }
  // clear the glass (Thane's word: shards broken for good)
  const clearGlass = () => ev(() => { for (const w of SH.siege.foes) if (w.kind === 'glassling' && !w.dead) { w.state = 'stalk'; w.broken = true; SH.roofs.hurt(w, 99, 0, 1, {}); } });
  await clearGlass(); await page.waitForTimeout(400);
  check('Glasslings broken', await ev(() => SH.siege.foes.filter(w => w.kind === 'glassling').every(w => w.dead)));
  // cut the cocoon open
  await ev(() => { const c = SH.siege.cocoons[0]; for (let i = 0; i < 6 && !c.dead; i++) SH.actors.hurtWolf(c, 1, 0, 1, {}); }); await page.waitForTimeout(1500);
  { const r = await ev(() => { const c = SH.siege.cocoons[0], n = c.npc; return { dead: c.dead, pose: n.pose, walking: !!n.walkTo || n.pos.z > c.pos.z + 0.5, saved: (JSON.parse(localStorage.getItem('starhaven3d.save')).cp || {}).folk }; });
    check('Cut free: she runs for the square, and it is kept', r.dead && !r.pose && r.walking && r.saved && r.saved.length === 1, r); }
  // a fire: not with glass at her back; then rain
  const f0 = await ev(() => { const f = SH.siege.fires[1]; return [f.spot.x, f.spot.z]; });
  await go(f0[0], f0[1]); await page.waitForTimeout(400);
  check('...near a fire, glass comes too', await ev(() => SH.siege.foes.some(w => w.kind === 'glassling' && !w.dead)));
  await ev(() => SH.siege.foes.forEach(w => { if (!w.dead) { w.state = 'stalk'; w.pos.set(SH.actors.player.pos.x + 1.5, w.pos.y, SH.actors.player.pos.z); } }));
  await ev(() => SH.story.interact()); await settle();
  check('Not with glass at her back', await ev(() => !SH.siege.fires[1].out));
  await clearGlass(); await page.waitForTimeout(300); await go(f0[0], f0[1]); await page.waitForTimeout(200);
  await ev(() => SH.story.interact()); await page.waitForTimeout(700); if (out) { await ev(() => { SH.test.render(); }); await page.screenshot({ path: out + '/siege-rain.png' }); } await settle();
  check('Rain painted: the fire goes out', await ev(() => SH.siege.fires[1].out && /1 of 3/.test(document.getElementById('goal').textContent)), await ev(() => document.getElementById('goal').textContent));
  // a restart keeps it
  await boot();
  check('Restarted: the fire still out, the freed one in the square', await ev(() => SH.siege.fires[1].out && SH.siege.cocoons.length === 3 && !SH.actors.npcs.find(n => n.id === 'sf1').hidden));
  // the rest of the road, quickly
  await ev(() => { for (const f of SH.siege.fires) SH.siege.douse(f); for (const c of SH.siege.cocoons) { c.packed = true; while (!c.dead) SH.actors.hurtWolf(c, 1, 0, 1, {}); } for (const f of SH.siege.fires) f.packed = true; });
  await clearGlass(); await page.waitForTimeout(800);
  { let t0 = Date.now(); while (Date.now() - t0 < 30000 && !(await ev(() => !!SH.siege.herald))) { if (await ev(() => SH.ui.blocking())) await page.mouse.click(422, 330); await page.waitForTimeout(150); } }
  if (out) { await page.waitForTimeout(600); await ev(() => { SH.test.render(); }); await page.screenshot({ path: out + '/siege-herald-gate.png' }); }
  await settle(); { let t0 = Date.now(); while (Date.now() - t0 < 20000 && (await ev(() => SH.siege.herald.state === 'enter' || SH.siege.herald.state === 'roar' || SH.story.busy))) { if (await ev(() => SH.ui.blocking())) await page.mouse.click(422, 330); await page.waitForTimeout(150); } }
  check('The road clear: the gate goes in and the Herald comes', await ev(() => SH.siege.gateBroken && SH.siege.herald && !SH.siege.herald.dead && (JSON.parse(localStorage.getItem('starhaven3d.save')).cp || {}).herald));
  if (out) { await ev(() => { SH.test.render(); }); await page.screenshot({ path: out + '/siege-herald.png' }); }
  // its glass is hard; a parry softens it
  { const r = await ev(() => { const h = SH.siege.herald; h.state = 'stalk'; h.st = h.t; h.soft = 0; h.softT = 0; const hp = h.hp, hit = SH.actors.hurtWolf(h, 1, 0, 1, {}); return { hit, same: h.hp === hp }; });
    check('Out of the light, cuts ring off it', r.hit === false && r.same, r); }
  { const r = await ev(() => { const h = SH.siege.herald; SH.siege.onParry(h, SH.actors.player); SH.test.step(30); const hp = h.hp, hit = SH.actors.hurtWolf(h, 1, 0, 1, {}); return { st: h.state, hit, lost: hp - h.hp }; });
    check('Parried: it reels, soft, and takes a cut and a half', r.st === 'stagger' && r.hit && r.lost > 1.2, r); }
  // the glass rain hurts where the ring is
  { const r = await ev(() => { const p = SH.actors.player; p.inv = 0; p.state = 'free'; const hp = p.hp; SH.siege.herald.state = 'stagger'; SH.siege.herald.st = SH.siege.herald.t; SH.siege.dropGlass(p.pos.x, p.pos.z, 0.3); SH.test.step(40); return { hp, now: p.hp }; });
    check('Glass rain: standing in the ring hurts', r.now < r.hp, r); }
  // summons at half
  { const r = await ev(() => { const h = SH.siege.herald; h.hp = h.maxHp * 0.45; h.state = 'stalk'; h.st = h.t; SH.test.step(70); return SH.siege.foes.filter(w => w.kind === 'glassling' && !w.dead).length; });
    check('Hurt to half: it calls glasslings', r === 2, r); }
  if (out) { await ev(() => { SH.test.render(); }); await page.screenshot({ path: out + '/siege-fight.png' }); }
  // broken: the end
  await ev(() => { const o = SH.ui.page; SH.ui.page = function (t) { try { sessionStorage.setItem('pagesSeen', (sessionStorage.getItem('pagesSeen') || '') + '|' + t); } catch (e) {} return o.apply(this, arguments); }; });   // every page, as it opens (it can be tapped away before a look catches it)
  await ev(() => { const h = SH.siege.herald; h.state = 'stagger'; h.st = h.t; h.softT = 3; h.soft = 1; SH.actors.player.hp = SH.T.hearts; while (!h.dead) SH.actors.hurtWolf(h, 3, 0, 1, {}); });
  check('Broken: its glasslings go with it', await ev(() => SH.siege.foes.every(w => w.dead)), await ev(() => SH.siege.foes.filter(w => !w.dead).map(w => [w.kind, w.state, w.hp])));
  { let t0 = Date.now(), saw = false; while (Date.now() - t0 < 40000) { const t = await ev(() => { const el = document.getElementById('page'); return el && el.classList.contains('show') ? el.textContent : ''; }).catch(() => ''); if (/NIGHT OF GLASS/.test(t) || /NIGHT OF GLASS/.test(await ev(() => sessionStorage.getItem('pagesSeen') || '').catch(() => ''))) { saw = true; if (out) await page.screenshot({ path: out + '/siege-end.png' }); break; } if (await ev(() => SH.ui.blocking()).catch(() => false)) await page.mouse.click(422, 330); await page.waitForTimeout(150); }
    check('The part ends with its page', saw, saw ? undefined : await ev(() => ({ step: SH.story.step, busy: SH.story.busy, dlg: document.getElementById('dialog').classList.contains('show') ? document.getElementById('d-text').textContent.slice(0, 80) : null, pg: document.getElementById('page').classList.contains('show') ? document.querySelector('#page h3').textContent : null, herald: SH.siege.herald && SH.siege.herald.dead, foes: SH.siege.foes.filter(w => !w.dead).length, errs: (SH.errors || []).slice(-3) })).catch(e => String(e))); }
  check('No script errors', errs.length === 0, errs);
  console.log(results.filter(x => x).length + ' of ' + results.length + ' passed'); await b.close(); process.exit(results.every(x => x) ? 0 : 1);
})();
