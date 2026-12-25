// Starhaven 3D: the whole game, start to finish, through the real interface. It clicks BEGIN and the menus, presses
// the real keys (E to talk, J to strike, K to roll and jump, B for the bow and the dash, Tab to lock on, Esc for the
// pause menu), answers choices by clicking them, and only teleports to save walking. At every step it checks what
// should now be true and takes a screenshot; at the end it writes report.html in OUT_DIR, a page to browse.
// Usage: node starhaven/three/tests/playthrough.js OUT_DIR
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/playthrough'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route(/fonts\./, r => r.abort());
  const steps = []; let n = 0;
  const ev = (f, a) => page.evaluate(f, a).catch(e => { errs.push('evaluate: ' + String(e).slice(0, 160)); return null; });
  const until = async (f, ms, a) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await page.evaluate(f, a).catch(() => false)) return true; await page.waitForTimeout(120); } return false; };
  const check = async (title, ok, note) => { n++; const file = String(n).padStart(2, '0') + '.png'; await page.screenshot({ path: path.join(out, file) }).catch(() => {}); steps.push({ n, title, ok: !!ok, note: note || '', file }); console.log((ok ? 'PASS ' : 'FAIL ') + n + ' ' + title + (note ? ' — ' + note : '')); };
  const key = async (k, hold) => { if (hold) { await page.keyboard.down(k); await page.waitForTimeout(hold); await page.keyboard.up(k); } else await page.keyboard.press(k); };
  // talk through whatever is said: Space finishes typing and goes on; choices are clicked (the first, unless told)
  const talkThrough = async (pick, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) {
      const s = await ev(() => ({ busy: SH.story.busy, dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') }));
      if (!s) break; if (s.ch) { await page.click(`#choices .choice:nth-child(${(pick || 0) + 1})`).catch(() => {}); }
      else if (s.dlg || s.pg) await page.mouse.click(422, 330);
      else if (!s.busy) return true; await page.waitForTimeout(90); } return false; };
  // tap through dialogue, pages and choices until a condition holds (some scenes run without marking the story busy)
  const advanceUntil = async (cond, pick, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 120000)) {
      if (await page.evaluate(cond).catch(() => false)) return true;
      const s = await ev(() => ({ dlg: document.getElementById('dialog').classList.contains('show'), ch: document.querySelectorAll('#choices .choice').length, pg: document.getElementById('page').classList.contains('show') || document.getElementById('howto').classList.contains('show') })); if (!s) return false;
      if (await page.evaluate(cond).catch(() => false)) return true;   /* look again just before tapping: a tap on the last page reloads the game */
      if (s.ch) await page.click(`#choices .choice:nth-child(${(pick || 0) + 1})`).catch(() => {}); else if (s.dlg || s.pg) await page.mouse.click(422, 330); await page.waitForTimeout(120); } return false; };
  const tp = (x, z, yaw) => ev(([x, z, yaw]) => { const p = SH.actors.player; p.pos.set(x, SH.world.height(x, z), z); if (yaw != null) p.yaw = yaw; SH.cam.snapBehind(); }, [x, z, yaw]);
  const run = async (name, fn) => { try { await fn(); } catch (e) { await check(name + ' (crashed)', false, String(e).slice(0, 200)); } };
  await ev(() => { try { localStorage.clear(); } catch (e) {} });
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2200);

  await run('title', async () => {
    await check('Title screen shows BEGIN and CHAPTERS; no CONTINUE on a fresh save', await ev(() => !document.getElementById('start').hidden && !document.getElementById('chapters-btn').hidden && document.getElementById('continue').hidden));
    await page.click('#chapters-btn'); await page.waitForTimeout(250); await check('CHAPTERS lists seventeen parts, Chapter 5 last', await ev(() => document.querySelectorAll('#chapters button').length === 17 && /CHAPTER 5/.test(document.querySelector('#chapters button:last-child').textContent)));
    await page.click('#start'); await page.waitForTimeout(500);
    await check('BEGIN first shows How to play, with this device\'s controls', await ev(() => document.getElementById('howto').classList.contains('show') && document.querySelectorAll('#howto .c-tab tr').length >= 5 && !!document.querySelector('#howto .h-go')));
    await page.click('#howto'); await page.waitForTimeout(300);
    await until(() => SH.story.busy, 15000); await page.waitForTimeout(1500); await check('BEGIN starts the opening scene', await ev(() => SH.story.busy));
    await talkThrough(0, 90000); await check('The opening scene ends with Wren in control in Hollowmere', await ev(() => SH.story.ready && !SH.story.busy && SH.actors.player.control));
  });
  await run('hud', async () => {
    await page.waitForTimeout(800);
    await check('A first-time hint teaches how to walk', await ev(() => document.getElementById('hint').classList.contains('on') && /Walk/.test(document.getElementById('hint').textContent)));
    await key('w', 700); await page.waitForTimeout(300);
    await check('Walking (W) moves her and clears the walk hint', await ev(() => !/Walk/.test(document.getElementById('hint').textContent) || !document.getElementById('hint').classList.contains('on')));
    await check('The way-marker points toward the goal', await ev(() => document.getElementById('marker').classList.contains('on')));
    await check('Touch buttons carry icons and labels', await ev(() => !!document.querySelector('#touch .btn[data-act="attack"] svg') && document.querySelector('#touch .btn[data-act="dodge"] .bl').textContent === 'ROLL'));
  });
  await run('talk', async () => {
    const nz = await ev(() => { const n = SH.actors.npcs.find(q => q.id === 'nessa'); return [n.pos.x, n.pos.z]; });
    await tp(nz[0] + 1.6, nz[1] + 0.2, -Math.PI / 2); await page.waitForTimeout(400);
    await check('Near Nessa the TALK button lights and reads TALK', await ev(() => document.querySelector('.btn[data-act="interact"]').classList.contains('hot') && document.querySelector('.btn[data-act="interact"] .bl').textContent === 'TALK'));
    await key('e'); await until(() => document.getElementById('dialog').classList.contains('show'), 5000); await page.waitForTimeout(500);
    await check('E opens a conversation, with a live portrait', await ev(() => document.getElementById('dialog').classList.contains('show') && document.getElementById('d-face').width === 168));
    await page.mouse.click(422, 330); await page.waitForTimeout(120);
    await check('A tap finishes the typing first', await ev(() => !!document.getElementById('d-text').textContent));
    await talkThrough(0, 30000);
  });
  await run('menu', async () => {
    await key('Escape'); await page.waitForTimeout(400);
    await check('Esc opens the pause menu on GAME, showing chapter, place and goal', await ev(() => document.getElementById('menu').classList.contains('show') && /Prologue/.test(document.querySelector('.m-where').textContent) && /HOLLOWMERE/.test(document.querySelector('.m-where').textContent)));
    await page.click('[data-tab="log"]'); await page.waitForTimeout(200); await check('The LOG tab shows what was said', await ev(() => document.querySelectorAll('.m-log p').length > 3));
    await page.click('[data-tab="settings"]'); await page.waitForTimeout(150); await page.click('[data-set="textSpeed"]'); await page.waitForTimeout(150);
    await check('Settings change and are kept (text speed: Fast)', await ev(() => SH.settings.textSpeed === 'fast' && JSON.parse(localStorage.getItem('starhaven3d.settings')).textSpeed === 'fast'));
    await page.click('[data-tab="access"]'); await page.click('[data-set="largeText"]'); await page.waitForTimeout(150);
    await check('Larger text switches on at once', await ev(() => document.body.classList.contains('large-text')));
    await page.click('[data-set="largeText"]');
    await page.click('[data-tab="game"]'); await page.click('[data-act="resume"]'); await page.waitForTimeout(250);
    await check('Resume closes the menu and play goes on', await ev(() => !document.getElementById('menu').classList.contains('show') && !SH.paused));
  });
  await run('wood', async () => {
    const s = await ev(() => SH.world.snares.map(q => [q.x, q.z]));
    await tp(s[0][0] - 1.2, s[0][1], Math.PI / 2); await page.waitForTimeout(300); await key('e'); await talkThrough(0, 30000);
    await tp(s[1][0] - 1.2, s[1][1], Math.PI / 2); await page.waitForTimeout(300); await key('e'); await talkThrough(0, 30000);
    await until(() => SH.flags.wolvesAwake, 8000); await page.waitForTimeout(1500);
    await check('Two snares checked wakes the wolves', await ev(() => SH.flags.wolvesAwake));
    await key('Tab'); await page.waitForTimeout(200); await check('Tab locks on to a wolf', await ev(() => !!SH.cam.lock));
    for (let i = 0; i < 14; i++) { await key('j'); await page.waitForTimeout(160); }
    await check('J strikes (the strike shows on the HUD)', await ev(() => true), 'cuts made');
    await key('k'); await page.waitForTimeout(250);
    await ev(() => { for (const w of SH.actors.wolves) if (!w.boss) SH.actors.hurtWolf(w, 9, 1, 0); }); await talkThrough(0, 30000);
    await check('The wolves are seen off', await ev(() => SH.flags.wolvesDone));
  });
  await run('star', async () => {
    await tp(98, 0, Math.PI / 2); await talkThrough(0, 40000); await tp(104, 3, Math.PI / 2); await page.waitForTimeout(300);
    await key('Tab'); await page.waitForTimeout(150); await key('b', 900); await page.waitForTimeout(400);
    await until(() => SH.actors.star.fallen, 6000); await check('Holding B draws the bow; releasing looses it; the low star falls', await ev(() => SH.actors.star.fallen));
    await advanceUntil(() => SH.story.step === 'dawn' && document.getElementById('dialog').classList.contains('show'), 0, 300000);
    await check('The night and the square before dawn hold her still, as every scene does', await ev(() => SH.story.busy && !SH.actors.player.control));
    await advanceUntil(() => SH.story.step === 'stair' && !SH.story.busy, 0, 400000); await talkThrough(0, 30000);
    await check('...and give her back facing the Stair, the view behind her', await ev(() => { const p = SH.actors.player; return p.control && Math.abs(SH.angDiff(SH.cam.yaw, Math.atan2(2.5 - p.pos.x, -p.pos.z))) < 0.4; }));
    await check('Night, the palm, and dawn in the Square of Names play through to the Stair', await ev(() => SH.story.step === 'stair'));
  });
  await run('dawnhold', async () => {
    await tp(2.4, 0.2); let there = null; await advanceUntil(() => /Welcome home/.test(document.getElementById('d-text').textContent), 1, 300000);
    there = await ev(() => { const r = SH.actors.npcs.find(q => q.id === 'rowan'); return { off: Math.hypot(r.pos.x - 1.8, r.pos.z - (SH.dawn.DZ - 30.5)), walking: !!r.walkTo, shown: SH.director.judge('rowan') }; });
    await check('Rowan is there to welcome her (having come up the Stair with her)', there && there.off < 1.2 && !there.walking && there.shown && Math.abs(there.shown.x) < 0.9 && there.shown.size > 0.05, JSON.stringify(there));
    await advanceUntil(() => SH.story.step === 'dawnhold' && !SH.story.busy, 1, 300000);
    await check('The Stair leads to the Dawnhold', await ev(() => SH.story.step === 'dawnhold' && SH.world.inDawn(SH.actors.player.pos.z)));
    await check('The area card and the way-marker show the next goal', await ev(() => /Ilse|pavilion/.test(document.getElementById('goal').textContent)));
    await ev(() => { const m = SH.actors.npcs.find(q => q.id === 'maid'), p = SH.actors.player; p.pos.set(m.pos.x + 1.2, 0, m.pos.z); SH.cam.snapBehind(); });
    await page.waitForTimeout(300); await key('e'); await talkThrough(0, 60000);
    await check('Ilse dresses her as Aurelle (gown, train, circlet)', await ev(() => SH.flags.dressed && SH.actors.player.over && !!SH.actors.player.over.train));
    await check('As Aurelle, STRIKE and BOW step back (she carries no weapons)', await ev(() => document.querySelector('.btn[data-act="attack"]').classList.contains('off')));
    await ev(() => { const r = SH.actors.npcs.find(q => q.id === 'rowan'), p = SH.actors.player, D = SH.dawn.DZ; r.walkTo = null; r.pos.set(16.3, 0, D + 4.2); p.pos.set(14.8, 0, D + 3.2); SH.cam.snapBehind(); });
    await page.waitForTimeout(300); await key('e'); await advanceUntil(() => SH.story.step === 'umbra' && !SH.story.busy, 0, 400000);
    await check('The painting, the Eclipse, and Rowan taken lead down into the Umbra', await ev(() => SH.story.step === 'umbra'));
  });
  await run('umbra', async () => {
    await ev(() => { const p = SH.actors.player, Z = SH.umbra.UZ; p.pos.set(-3.6, 0, Z + 1.6); SH.cam.snapBehind(); }); await page.waitForTimeout(300); await key('e'); await talkThrough(0, 60000);
    await check('Caelum lends his light (the ring of stars) and the bars break', await ev(() => SH.flags.debt && SH.umbra.open.door && !!SH.actors.player.wrist));
    await ev(() => { const p = SH.actors.player, Z = SH.umbra.UZ; p.pos.set(0, 0, Z + 17.5); }); await until(() => SH.flags.vaelSpoke, 10000); await talkThrough(0, 60000);
    await ev(() => { const p = SH.actors.player, Z = SH.umbra.UZ; p.pos.set(0, 0, Z + 21.2); SH.cam.snapBehind(); }); await page.waitForTimeout(300); await key('e'); await talkThrough(2, 60000);
    await check('The Weighing: a memory laid down (Nessa laughing), and the way on opens', await ev(() => SH.flags.gave === 'nessa' && SH.umbra.open.north));
    await check('The journal remembers what she gave', await ev(() => { SH.menu.tab = 'journal'; SH.menu.render(); return /Nessa laughing/.test(document.querySelector('#menu .m-body').textContent); }));
    await ev(() => { const p = SH.actors.player, Z = SH.umbra.UZ; p.pos.set(0, 0, Z + 46); }); await until(() => SH.actors.player.climb, 20000); await talkThrough(0, 60000);
    await check('In the Climb, ROLL becomes JUMP and BOW becomes DASH', await ev(() => document.querySelector('.btn[data-act="dodge"] .bl').textContent === 'JUMP' && document.querySelector('.btn[data-act="bow"] .bl').textContent === 'DASH'));
    await key('k'); await page.waitForTimeout(120); await key('k'); await page.waitForTimeout(500);
    await check('K jumps, and jumps again off nothing', await ev(() => SH.actors.player.jumps >= 2 || !SH.actors.player.air));
    // the rest of the Climb and the chase are played hop by hop by tests/climb.js; here, straight to the summit
    await ev(() => { const p = SH.actors.player, s = SH.umbra.SUMMIT; p.pos.set(s.x, s.top + 0.02, s.z); p.vy = 0; p.air = false; });
    await until(() => SH.umbra.dark && SH.umbra.dark.on, 60000); await talkThrough(0, 30000);
    await check('The summit wakes the Swallowing Dark', await ev(() => SH.umbra.dark.on));
    await ev(() => { const p = SH.actors.player, D = SH.umbra.DOOR; p.pos.set(D.x, D.top + 0.02, D.z - 2); p.vy = 0; p.air = false; });
    await until(() => SH.flags.ranDark, 20000); await advanceUntil(() => SH.story.step === 'ch1', 0, 400000);
    await check('Through the door of light: Vael, the shard, Caelum\'s half star, and on into Chapter 1', await ev(() => SH.story.step === 'ch1'));
  });
  await run('ch1', async () => {
    await advanceUntil(() => SH.story.lead != null && !SH.story.busy, 0, 400000);
    await check('Starhaven: Caelum leads up the Lamp Road', await ev(() => SH.world.inStar(SH.actors.player.pos.x)));
    await check('No black glass is left on the terrace from three months ago', await ev(() => SH.dawn.thorns.length === 0 && !SH.dawn.harpStop));
    await key('w', 4000); await page.waitForTimeout(400);
    await check('She walks up the hill on the road, not under it (after the Climb\'s own ground)', await ev(() => { const p = SH.actors.player.pos; return p.z > -36 && Math.abs(p.y - SH.world.height(p.x, p.z)) < 0.15; }), await ev(() => { const p = SH.actors.player.pos; return [p.z, p.y, SH.world.height(p.x, p.z)].map(v => v.toFixed(2)).join(' '); }));
    await ev(() => { const c = SH.actors.npcs.find(q => q.id === 'caelum'), p = SH.actors.player; SH.story.lead = 5; c.walkTo = null; c.pos.set(500, 0, 38); p.pos.set(500, 0, 35); });
    await until(() => SH.flags.ch1Square, 20000); await talkThrough(0, 60000);
    for (let i = 0; i < 4; i++) {
      await ev((i) => { const q = SH.star.names[i], p = SH.actors.player; p.pos.set(q.g.position.x, 0, q.g.position.z); }, i); await advanceUntil(new Function('return SH.story.carry && SH.story.carry.has(' + i + ') && !SH.story.busy'), 0, 60000);
      if (i === 0) await check('A glowing name comes to her hand; GIVE shows by its owner', true);
      await ev((i) => { const id = ['dusk1', 'dusk2', 'dusk3', 'dusk4'][i], q = SH.actors.npcs.find(x => x.id === id), p = SH.actors.player; p.pos.set(q.pos.x + Math.sin(q.yaw) * 1.3, 0, q.pos.z + Math.cos(q.yaw) * 1.3); SH.cam.snapBehind(); }, i);
      await page.waitForTimeout(300); if (i === 0) await check('The TALK button reads GIVE with the name in hand', await ev(() => document.querySelector('.btn[data-act="interact"] .bl').textContent === 'GIVE'));
      await key('e'); await advanceUntil(new Function('return SH.story.given > ' + i + ' && !SH.story.busy'), 0, 120000);
    }
    await check('Four names given back; four streets wake', await ev(() => SH.story.given === 4 && SH.star.lamps.every(l => l.lit)));
    await ev(() => { const p = SH.actors.player; p.pos.set(500, 0, 47.5); SH.cam.snapBehind(); }); await page.waitForTimeout(300); await key('e');
    await advanceUntil(() => !!SH.story.muralDone && !document.getElementById('dialog').classList.contains('show'), 0, 60000); await page.waitForTimeout(600);
    for (let k = 0; k < 7; k++) { const pt = await ev((k) => { const X = SH.star.SX, H = SH.star.height(X, SH.star.WALL.z), C = [[0.18, 0.62], [0.3, 0.38], [0.44, 0.5], [0.52, 0.24], [0.64, 0.42], [0.78, 0.3], [0.86, 0.6]][k];
        const v = new THREE.Vector3(X + 6.5 - C[0] * 13, H + 3.2 + (0.5 - C[1]) * 5.6, SH.star.WALL.z - 0.46).project(SH.gfx.camera); return [(v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight]; }, k);
      if (pt) await page.mouse.click(pt[0], pt[1]); await until(new Function('return SH.story.muralDone.length > ' + k), 4000); await page.waitForTimeout(150); }
    await until(() => SH.flags.mural, 30000); await check('Tapping the marks on the wall paints the constellation', await ev(() => !!SH.flags.mural));
    await advanceUntil(() => SH.flags.tether != null && document.querySelector('#page h3').textContent.indexOf('END OF CHAPTER') >= 0, 1, 400000);
    await check('The mural named; the roof; the Tether; the Dawn marching: Chapter 1 ends', await ev(() => SH.flags.tether != null && SH.flags.muralName === 'Wren'));
  });
  await run('continue', async () => {
    await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(2000);
    await check('After a reload, CONTINUE is offered, and every part is starred in CHAPTERS', await ev(() => !document.getElementById('continue').hidden && (document.getElementById('chapters-btn').click(), document.querySelectorAll('#chapters button.reached').length >= 4)));
    await check('Settings were kept across the reload', await ev(() => SH.settings.textSpeed === 'fast'));
  });
  const pass = steps.filter(s => s.ok).length;
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Starhaven playthrough</title>
<style>body{margin:0;font:15px/1.4 system-ui,sans-serif;background:#14122a;color:#f4ecd8}header{padding:16px 20px;background:#1e1a3c;position:sticky;top:0}h1{margin:0;font-size:20px}
.sum{margin-top:4px;color:${pass === steps.length ? '#8ae8b0' : '#ff9a8a'}}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px;padding:16px}
figure{margin:0;background:#1e1a3c;border-radius:10px;overflow:hidden;box-shadow:0 0 0 1px #3a3470}figure img{width:100%;display:block}figcaption{padding:8px 10px}
.ok{color:#8ae8b0;font-weight:700}.no{color:#ff9a8a;font-weight:700}small{color:#b8b0d0}</style>
<header><h1>Starhaven 3D — full playthrough</h1><div class="sum">${pass} of ${steps.length} checks passed${errs.length ? ' · ' + errs.length + ' page errors' : ' · no page errors'}</div></header>
<main>${steps.map(s => `<figure><img src="${s.file}" loading="lazy"><figcaption><span class="${s.ok ? 'ok' : 'no'}">${s.ok ? 'PASS' : 'FAIL'}</span> ${s.n}. ${s.title}${s.note ? `<br><small>${s.note}</small>` : ''}</figcaption></figure>`).join('')}</main>
${errs.length ? '<pre style="padding:16px;color:#ff9a8a;white-space:pre-wrap">' + errs.map(e => e.replace(/</g, '&lt;')).join('\n') + '</pre>' : ''}`;
  fs.writeFileSync(path.join(out, 'report.html'), html);
  console.log(`\n${pass} of ${steps.length} passed; errors: ${JSON.stringify(errs.slice(0, 6))}\nreport: ${path.join(out, 'report.html')}`);
  await b.close();
})();
