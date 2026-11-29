// blind review round, batch 7: a letter card's close button sits in its top corner; the roll line on parchment is dark ink;
// anyone standing between the lens and the two people talking is hidden for the scene and comes back after
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = []; const R = {};
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('http://localhost:8765/index.html'); for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => { if (window.G) { G.bootSkip && G.bootSkip(); G.bootSkip && G.bootSkip(); G.muted = true; } return !!document.getElementById('bNew'); })) break; }
  await p.click('#bNew'); await p.click('.c-skip'); await p.click('#go'); await p.click('#ok'); await p.waitForTimeout(200);
  R.card = await p.evaluate(() => { G.ui.close(); if (G.talk) G.talkApi.skip(); const all = G.EVENTS; G.EVENTS = [all.find(e => e.title === 'Honest Dice')]; G.state.evRecent = G.EVENTS_MORE.map(e => e.title); G.ui.event(); G.EVENTS = all; document.querySelectorAll('#panel [data-c]')[1].click();
    const c = document.querySelector('#panel .card').getBoundingClientRect(), x = document.querySelector('#panel .card-x').getBoundingClientRect(), rb = document.querySelector('#panel .roll b'); return { xTop: Math.round(x.top - c.top), xRight: Math.round(c.right - x.right), ink: getComputedStyle(rb).color }; });
  R.shot = await p.evaluate(() => { G.ui.close(); const W = G.world, w = W.walker; w.x = 2; w.z = 6; w.target = null;
    const n = [2, 9.5], by = G.makeChar({ id: 'test-bystander', cls: 'fighter', race: 'human' }); by.root.position.set(2, 0, 7.8); G.gfx.scene().add(by.root);
    const far = G.makeChar({ id: 'test-far', cls: 'fighter', race: 'human' }); far.root.position.set(-6, 0, 2); G.gfx.scene().add(far.root);
    const sc0 = { place: 'hub', npc: n, you: [w.x, w.z], lines: [{ name: 'Test', who: 'npc', text: 'Hello.', shot: 'npc' }] }; G.playScene(sc0); G.talkApi.update(0.1, 9); const c0 = G.gfx.cine; G.talkApi.skip();
    by.root.position.set((c0.pos[0] + c0.look[0]) / 2, 0, (c0.pos[2] + c0.look[2]) / 2); w.x = 2; w.z = 6; by.root.updateMatrixWorld(true);
    G.playScene({ place: 'hub', npc: n, you: [w.x, w.z], lines: [{ name: 'Test', who: 'npc', text: 'Hello.', shot: 'npc' }, { name: 'You', who: 'you', text: 'Hi.', shot: 'you' }, { name: 'Test', who: 'npc', text: 'Bye.', shot: 'two' }] });
    const seen = []; for (let i = 0; i < 3; i++) { G.talkApi.update(0.1, 10 + i); const c = G.gfx.cine; seen.push({ shot: i, bystander: by.root.visible, far: far.root.visible, cam: c && c.pos.map(v => +v.toFixed(1)) }); G.talkApi.next(); G.talkApi.next(); }
    if (G.talk) G.talkApi.skip(); return { seen, after: by.root.visible }; });
  console.log(JSON.stringify(R));
  const ok = R.card.xTop < 30 && R.card.xRight < 30 && R.card.ink !== 'rgb(255, 154, 143)' && R.shot.seen.some(s => !s.bystander) && R.shot.seen.every(s => s.far) && R.shot.after;
  console.log(ok ? 'PASS' : 'FAIL', 'ERRORS', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(ok && !errs.length ? 0 : 1); })();
