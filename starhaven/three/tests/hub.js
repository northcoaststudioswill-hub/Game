// Chapter 2's hub: between parts she comes out into Starhaven, lit; a door for each place along the Lamp Road, the one
// she is wanted at marked (glint, goal, the HUD marker); the others say a line; townsfolk to talk to; the marked door
// takes her into that part. A part's end brings her back out, next door marked. CONTINUE comes back to the city.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort());
  const FILE = 'file://' + path.resolve(__dirname, '..', 'starhaven3d.html');
  await page.goto(FILE); await page.waitForTimeout(1200);
  const ev = (f, a) => page.evaluate(f, a); const results = []; let shot = 0;
  const check = (name, ok, extra) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + JSON.stringify(extra) : '')); };
  const snap = async n => { await page.waitForTimeout(250); await page.screenshot({ path: `${out}/hub-${String(shot++).padStart(2, '0')}-${n}.png` }); };
  const advance = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await ev(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') })).catch(() => ({}));
      if (s.ch) await page.click('#choices .choice:nth-child(1)').catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(120); } return false; };
  // the Ring's end hands her to the city, the Library next
  await ev(() => { localStorage.removeItem('starhaven3d.save'); SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.save.put('hub', { next: 'jumpLib', from: 'ring' }); SH.startAt('jumpHub'); });
  const inHub = await advance(() => SH.story.step === 'hub' && !SH.story.busy && SH.actors.player.control, 30000);
  check('She comes out into Starhaven, lit, people about', inHub && await ev(() => SH.star.lamps.every(l => l.lit) && SH.actors.npcs.filter(n => /^hf/.test(n.id) && !n.hidden).length >= 3));
  check('By the Ring\'s gate, where she came out', await ev(() => { const p = SH.actors.player.pos, d = SH.story.DOORS.find(q => q.id === 'ring'); return Math.hypot(p.x - (SH.star.SX + d.lx), p.z - d.z) < 4; }));
  const doors = await ev(() => SH.story.things.filter(t => /^door-/.test(t.id)).map(t => [t.door.id, t.state]));
  check('Seven doors along the road; the Library marked, the Ring done, the rest later', doors.length === 7 && doors.find(d => d[0] === 'library')[1] === 'next' && doors.find(d => d[0] === 'ring')[1] === 'done' && doors.find(d => d[0] === 'wall')[1] === 'later', doors);
  check('The goal and the HUD marker point to the Library\'s door', await ev(() => /Library/.test(document.getElementById('goal').textContent) && (() => { const t = SH.hud && SH.hud.target ? SH.hud.target() : SH.story.hubTarget(); const d = SH.story.DOORS.find(q => q.id === 'library'); return t && Math.abs(t.z - d.z) < 2; })()));
  await snap('city');
  // a door not yet: a line, and she stays
  await ev(() => { const t = SH.story.things.find(q => q.id === 'door-wall'), p = SH.actors.player; p.pos.set(t.x, SH.world.height(t.x, t.z), t.z); }); await page.waitForTimeout(250); await ev(() => SH.story.interact());
  const said = await page.waitForFunction(() => document.getElementById('dialog').classList.contains('show') && /North Gate/.test(document.getElementById('d-text').textContent), null, { timeout: 8000, polling: 50 }).then(() => true).catch(() => false);
  await advance(() => !SH.story.busy, 8000);
  check('A door not yet says a line, and she stays in the city', said && await ev(() => SH.story.step === 'hub'));
  // a townsperson
  await ev(() => { const n = SH.actors.npcs.find(q => q.id === 'hf2'), p = SH.actors.player; p.pos.set(n.pos.x + 1, n.pos.y, n.pos.z); });
  await page.waitForTimeout(200); const lab = await ev(() => (SH.story.nearest() || {}).label || '');
  await ev(() => SH.story.interact()); const talked = await advance(() => document.getElementById('dialog').classList.contains('show'), 8000); await advance(() => !SH.story.busy, 8000);
  check('Townsfolk with names to talk to', /TALK to [A-Z]/.test(lab) && !/undefined/.test(lab) && talked, { lab });
  // one of the Five in the street: Garrick, before the Library
  const goTo = async (fx, k) => { await ev(([fx, k]) => { const p = SH.actors.player; let x, z; if (fx === 'npc') { const n = SH.actors.npcs.find(q => q.id === k); x = n.pos.x + 1; z = n.pos.z; } else { const t = SH.story.things.find(q => q.id === k); x = t.x; z = t.z; } p.pos.set(x, SH.world.height(x, z), z); }, [fx, k]); await page.waitForTimeout(250); };
  const talkTo = async () => { await ev(() => SH.story.interact()); await page.waitForFunction(() => document.getElementById('dialog').classList.contains('show'), null, { timeout: 8000, polling: 50 }).catch(() => {}); await advance(() => !SH.story.busy, 15000); };
  await goTo('npc', 'garrick'); await talkTo();
  check('Garrick in the street, a few words, kept', await ev(() => SH.story.hubMet() === 1));
  // Nell's cat
  await ev(() => { const n = SH.actors.npcs.find(q => q.id === 'hf1'); n.patrol = null; n.walkTo = null; }); await goTo('npc', 'hf1'); await talkTo();
  const s1 = await ev(() => (SH.save.get().errands || {}).soot); await goTo('thing', 'cat0'); await talkTo();
  check('Nell asks after Soot; she finds him on a doorstep down the road; he goes home', s1 === 1 && await ev(() => SH.save.get().errands.soot === 2));
  // the fourth lamp
  await ev(() => { const n = SH.actors.npcs.find(q => q.id === 'hf4'); n.patrol = null; n.walkTo = null; }); await goTo('npc', 'hf4'); await talkTo();
  const l1 = await ev(() => (SH.save.get().errands || {}).lamp); await goTo('thing', 'hublamp'); await talkTo();
  check('The lamplighter\'s fourth lamp: she paints a little light into it', l1 === 1 && await ev(() => SH.save.get().errands.lamp === 2));
  // the city's own curiosities
  check('Five curiosities in the city, glinting', await ev(() => SH.side.LIST.filter(q => q.place === 'starhaven' && SH.side.marks[q.id]).length === 5));
  await page.keyboard.press('Escape'); await page.waitForTimeout(300); await page.click('[data-tab="journal"]').catch(() => {}); await page.waitForTimeout(200);
  check('The journal keeps the errands and the time with the Five', await ev(() => { const t = document.querySelector('#menu .m-body').textContent; return /Errand: Soot/.test(t) && /fourth lamp/.test(t) && /In the city with the Five: 1 of 6/.test(t); }));
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  // walk to the Library's door and in
  await ev(() => { const t = SH.story.things.find(q => q.id === 'door-library'), p = SH.actors.player; p.pos.set(t.x, SH.world.height(t.x, t.z), t.z); });
  await page.waitForTimeout(250); const labL = await ev(() => (SH.story.nearest() || {}).label || '');
  check('At the marked door: GO IN to the Library', /GO IN to the Library/.test(labL), { labL });
  await snap('door');
  const nav = page.waitForNavigation({ timeout: 20000 }).catch(() => null); await ev(() => SH.story.interact()); await nav; await page.waitForTimeout(1500);
  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; });
  const inLib = await advance(() => SH.story.step === 'lib', 60000);
  check('...and the Library begins', inLib);
  // CONTINUE in the city comes back to the city
  await page.goto(FILE); await page.waitForTimeout(1000);
  await ev(() => { const s = JSON.parse(localStorage.getItem('starhaven3d.save') || '{}'); s.last = 'jumpHub'; s.hub = { next: 'jumpRoofs', from: 'terrace' }; localStorage.setItem('starhaven3d.save', JSON.stringify(s)); });
  await page.goto(FILE); await page.waitForTimeout(1200);
  await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; }); await page.click('#continue').catch(() => {});
  const back = await advance(() => SH.story.step === 'hub' && !SH.story.busy, 30000);
  check('CONTINUE in the city: the city, at night, the rooftops next', back && await ev(() => SH.story.things.find(t => t.id === 'door-roofs').state === 'next' && SH.story.forceHour === 'starhaven'));
  await snap('night');
  // Sabine's shutters (from the rooftops on)
  await goTo('npc', 'hf6'); await talkTo(); const sb1 = await ev(() => (SH.save.get().errands || {}).sabine);
  await goTo('thing', 'sabine-shutter'); await talkTo();
  check('Sabine asks; she paints her shutters, the Winter Wood, for herself', sb1 === 1 && await ev(() => SH.save.get().errands.sabine === 2 && !!SH.star.shutterM[0].material.map));
  // Rowan's letter, at the North Gate (the afternoon of the Tether)
  await ev(() => { const s = JSON.parse(localStorage.getItem('starhaven3d.save') || '{}'); s.last = 'jumpHub'; s.hub = { next: 'jumpTether', from: 'library' }; localStorage.setItem('starhaven3d.save', JSON.stringify(s)); });
  await page.goto(FILE); await page.waitForTimeout(1200); await ev(() => { SH.test.fast = true; SH.settings.textSpeed = 'instant'; }); await page.click('#continue').catch(() => {});
  await advance(() => SH.story.step === 'hub' && !SH.story.busy, 30000);
  await goTo('npc', 'herald'); await ev(() => SH.story.interact());
  await advance(() => document.querySelectorAll('#choices .choice').length > 0, 20000); await page.click('#choices .choice:nth-child(3)'); await advance(() => !SH.story.busy, 20000);
  check('A Dawn herald at the gate with Rowan\'s letter; she burns it in a lamp; the journal keeps it', await ev(() => SH.save.get().errands.letter === 3 && SH.story.errands().some(e => /burned/.test(e[0]))));
  check('No script errors', errs.length === 0, errs.slice(0, 3));
  console.log(results.filter(Boolean).length + ' of ' + results.length + ' passed'); await b.close();
})();
