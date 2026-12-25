#!/usr/bin/env node
/*
  New Horizon automated playtest. Plays every page, menu and mechanic headlessly and reports pass or fail.
  Run after every build:   python3 build.py && node tests/playtest.js            (all checks)
                           node tests/playtest.js drill carry                    (only checks whose name contains a word)
  Needs Playwright with Chromium. three.js loads from tests/vendor, so it runs offline.
  Exit code 1 if anything fails.
*/
const path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright is not installed (npm i playwright).'); process.exit(2); }
const ROOT = path.resolve(__dirname, '..'), URL = (f) => 'file://' + path.join(ROOT, f);
const THREE_JS = path.join(__dirname, 'vendor', 'three.min.js');
const wait = (p, ms) => p.waitForTimeout(ms);

async function page(browser, file, opts) {
  const p = await browser.newPage({ viewport: (opts && opts.viewport) || { width: 1280, height: 760 } });
  await p.route('**/three@0.149.0/build/three.min.js', (r) => r.fulfill({ path: THREE_JS, contentType: 'application/javascript' }));
  p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') p.errs.push(m.text()); });
  if (opts && opts.storage) await p.addInitScript((s) => { Object.keys(s).forEach((k) => localStorage.setItem(k, s[k])); }, opts.storage);
  // gameplay checks run on a software renderer: the post stack (src/post.js) would make frames too slow to play through.
  // 'pages load without errors' keeps it on (opts.post), so its shaders are still compiled and checked.
  // checks need a predictable flood: bow first, as the deck tests were written for (live runs roll how she sinks)
  await p.addInitScript(() => { try { localStorage.setItem('nh.testSink', 'bow'); } catch (e) {} });
  if (!(opts && opts.post)) await p.addInitScript(() => { const iv = setInterval(() => { if (window.NH_POST) { window.NH_POST.enabled = false; clearInterval(iv); } }, 5); });
  await p.goto(URL(file)); await wait(p, (opts && opts.settle) || 1800);
  return p;
}
const FLOOD = {
  tp: (p, x, z, dk) => p.evaluate(([x, z, dk]) => { const G = window.__G(), D = window.__DECKS, E = G.ezra; dk = dk || E.deck; if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); window.__api.showDeck(dk); } E.x = x; E.z = z; G.trail.length = 0; G.pleaT = 999; G.vault = null; }, [x, z, dk]),
  move: (p, id, x, z, dk) => p.evaluate(([id, x, z, dk]) => { const G = window.__G(), D = window.__DECKS, e = G.byId[id]; e.m.root.parent.remove(e.m.root); e.deck = dk; D[dk].group.add(e.m.root); e.x = x; e.z = z; e.trail.length = 0; }, [id, x, z, dk]),
  start: async (p) => { await p.click('#startBtn'); await wait(p, 500); }
};

const CHECKS = [
  ['pages load without errors', async (b) => {
    const bad = [];
    for (const f of ['menu.html', 'opening.html', 'flood-test.html', 'gallery.html', 'manifest.html']) { const p = await page(b, f, { post: true, settle: 3500 }); if (p.errs.length) bad.push(f + ': ' + p.errs[0]); await p.close(); }
    return bad.length ? bad.join('; ') : true;
  }],
  ['menu: chapters, tabs, options, phone width', async (b) => {
    const p = await page(b, 'menu.html', { viewport: { width: 390, height: 844 }, settle: 600 });
    const links = await p.evaluate(() => [...document.querySelectorAll('.chap')].map((a) => a.getAttribute('href')));
    if (links.join() !== 'flood-test.html#tutorial,opening.html,flood-test.html') return 'chapter links ' + links;
    if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) return 'page scrolls sideways at phone width';
    await p.click('#tabP'); if (!(await p.evaluate(() => !document.getElementById('paneP').hidden))) return 'people tab did not open';
    await p.check('#optEasy'); const o = await p.evaluate(() => JSON.parse(localStorage.getItem('nh.opts') || '{}'));
    if (!o.easy) return 'easier mode not saved';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['opening plays through to the blast and continues', async (b) => {
    const p = await page(b, 'opening.html');
    await p.click('#startBtn'); await wait(p, 6500);
    const keyrun = async (keys, n, gap) => { for (let i = 0; i < n; i++) for (const k of keys) { await p.keyboard.press(k); await wait(p, gap || 140); } };
    await p.evaluate(() => { const O = window.__O; O.E.x = 4.4; O.E.z = 2.4; }); await wait(p, 400); await p.keyboard.press('e'); await wait(p, 500); await keyrun(['1', 'Space'], 18);
    await p.evaluate(() => { const O = window.__O; O.E.x = 0; O.E.z = -5.2; }); await wait(p, 400); await p.keyboard.press('e'); await wait(p, 300); await keyrun(['1', 'Space'], 6);
    await p.evaluate(() => { const O = window.__O; O.E.x = 0.5; O.E.z = 0.5; }); await wait(p, 2500); await p.keyboard.press('e'); await wait(p, 300); await p.keyboard.press('Space'); await wait(p, 600);
    const M = { '↑': 'ArrowUp', '↓': 'ArrowDown', '←': 'ArrowLeft', '→': 'ArrowRight' };
    for (let i = 0; i < 60; i++) { const st = await p.evaluate(() => ({ on: !document.getElementById('dance').hidden, a: document.getElementById('dArrow').textContent })); if (!st.on && i > 3) break; if (st.on) await p.keyboard.press(M[st.a]); await wait(p, 350); }
    await keyrun(['Space'], 6, 200); await p.evaluate(() => { window.__O.CAM.pitch = -0.5; }); await wait(p, 800); await keyrun(['1', 'Space'], 22, 120);
    if ((await p.evaluate(() => window.__O.G.step)) !== 'restroom') return 'stuck before the restroom';
    await p.evaluate(() => { const O = window.__O; O.E.x = 0; O.E.z = 8.2; }); await wait(p, 400); await p.keyboard.press('e'); await wait(p, 300); await keyrun(['Space', '1'], 5, 150); await wait(p, 1800);
    await p.evaluate(() => { window.__O.E.z = 12; }); await wait(p, 3000); await keyrun(['2', 'Space'], 6, 150);
    await p.evaluate(() => { window.__O.E.z = 20; }); await wait(p, 600); await keyrun(['Space'], 5, 200);
    await p.evaluate(() => { window.__O.E.x = 1.5; window.__O.E.z = 21.2; });
    await p.waitForFunction(() => window.__O.ezra && window.__O.ezra.rd, null, { timeout: 30000 }).catch(() => {});
    const rag = await p.evaluate(() => !!(window.__O.ezra && window.__O.ezra.rd));
    await p.waitForFunction(() => !document.getElementById('end').hidden, null, { timeout: 40000 }).catch(() => {});
    const end = await p.evaluate(() => !document.getElementById('end').hidden && document.getElementById('continueBtn').getAttribute('href'));
    if (!rag) return 'the blast did not throw Ezra (no ragdoll)';
    if (end !== 'flood-test.html#from-opening') return 'end screen / continue link: ' + end;
    return p.errs.length ? p.errs[0] : true;
  }],
  ['continuous start: Ezra comes to on Deck D and gets up', async (b) => {
    const p = await page(b, 'flood-test.html#from-opening', { settle: 2500 });
    const s = await p.evaluate(() => { const G = window.__G(); return [G.running, G.ezra.deck, !!G.ezra.gettingUp, G.byId.noor.deck]; });
    if (s.join() !== 'true,D,true,C') return 'state ' + s;
    return p.errs.length ? p.errs[0] : true;
  }],
  ['practice drill: all 12 steps to "Drill complete"', async (b) => {
    const p = await page(b, 'flood-test.html#tutorial', { settle: 2500 });
    const tp = (x, z, dk) => FLOOD.tp(p, x, z, dk || 'D');
    await p.keyboard.down('w'); await wait(p, 1500); await p.keyboard.up('w');
    await tp(16.5, 9.8); await wait(p, 700); await p.keyboard.press('e'); await wait(p, 500); await p.keyboard.press('q'); await wait(p, 500);
    await tp(22.5, 9.7); await wait(p, 600); await p.keyboard.down('f'); await wait(p, 300); await p.evaluate(() => { window.__G().calmT = 0.98; }); await wait(p, 900); await p.keyboard.up('f');
    await tp(26.2, 9.4); await wait(p, 600); await p.keyboard.down('e'); await wait(p, 300); await p.evaluate(() => { window.__G().holdT = 0.98; }); await wait(p, 900); await p.keyboard.up('e');
    await tp(28.7, 10); await wait(p, 600); await p.keyboard.press(' '); await wait(p, 400); await p.evaluate(() => { const V = window.__G().vault; if (V) V.t = 0.97; }); await wait(p, 1200);
    await tp(33.5, 9.6); await wait(p, 600); await p.keyboard.press('c'); await wait(p, 500); await p.keyboard.press('c'); await wait(p, 500);
    await tp(36, 9.8); await wait(p, 600); await p.keyboard.press('e'); await wait(p, 500);
    await tp(38.4, 10); await wait(p, 600); await p.keyboard.press('x'); await wait(p, 1500);
    await p.keyboard.press('l'); await wait(p, 500);
    await tp(8.8, 10); await wait(p, 700); await p.keyboard.press('e'); await wait(p, 500); await p.evaluate(() => { const G = window.__G(); G.ezra.x = 13.5; G.byId.kit.x = 12.6; }); await wait(p, 1500);
    await tp(24, 10); await wait(p, 600); await p.keyboard.press('e'); await wait(p, 500); await p.keyboard.down('w'); await wait(p, 300); await p.evaluate(() => { const C = window.__G().climb; if (C) C.k = 0.995; }); await wait(p, 1500); await p.keyboard.up('w'); await wait(p, 1200);
    const step = await p.evaluate(() => document.getElementById('tutStep').textContent);
    const done = await p.evaluate(() => !document.getElementById('result').hidden && /Drill complete/.test(document.getElementById('resultSheet').innerText) && localStorage.getItem('nh.drillDone'));
    if (!done) return 'stopped at ' + step;
    return p.errs.length ? p.errs[0] : true;
  }],
  ['family: Noor carries Ila through deep water', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p);
    await p.evaluate(() => { const G = window.__G(), D = window.__DECKS; ['ezra', 'noor', 'ila'].forEach((id, i) => { const e = id === 'ezra' ? G.ezra : G.byId[id]; e.m.root.parent.remove(e.m.root); e.deck = 'D'; D.D.group.add(e.m.root); e.x = 56 - i * 0.5; e.z = 10 + i * 0.4; e.trail.length = 0; });
      const n = G.byId.noor; n.state = 'follow'; if (G.followers.indexOf(n) < 0) G.followers.unshift(n); G.byId.ila.state = 'tag'; G.t = 262; G.breath = 1; window.__api.showDeck('D'); });
    let r0 = null; for (let i = 0; i < 12 && !r0; i++) { await wait(p, 500); r0 = await p.evaluate(() => window.__G().byId.ila.carried); }
    const r = await p.evaluate(() => { const G = window.__G(); return [G.byId.ila.carried && G.byId.ila.carried.id, G.byId.ila.state]; });
    if (r[0] !== 'noor') return 'Ila not carried: ' + r;
    return p.errs.length ? p.errs[0] : true;
  }],
  ['Ila wanders when let go, takes your hand again; end screen and memory', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p);
    await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, E = G.ezra; const mv = (e, dk, x, z) => { e.m.root.parent.remove(e.m.root); e.deck = dk; D[dk].group.add(e.m.root); e.x = x; e.z = z; e.trail.length = 0; };
      mv(E, 'C', 56, 10); mv(G.byId.noor, 'D', 55, 10.4); mv(G.byId.ila, 'D', 30, 10.8); G.byId.noor.state = 'follow'; G.followers.unshift(G.byId.noor); G.byId.ila.state = 'tag'; G.byId.ila.lostT = 2.15; G.t = 150; });
    await p.waitForFunction(() => window.__G().byId.ila.state === 'wander', null, { timeout: 20000 }).catch(() => {});
    const s1 = await p.evaluate(() => window.__G().byId.ila.state);
    await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, i = G.byId.ila, E = G.ezra; E.m.root.parent.remove(E.m.root); E.deck = 'D'; D.D.group.add(E.m.root); E.x = i.x + 0.5; E.z = i.z; });
    await p.waitForFunction(() => window.__G().byId.ila.state === 'follow', null, { timeout: 20000 }).catch(() => {}); const s2 = await p.evaluate(() => window.__G().byId.ila.state);
    await p.evaluate(() => { const G = window.__G(); G.shoved[G.ents[20].id] = 1; G.t = 469.9; });
    await p.waitForFunction(() => !document.getElementById('result').hidden, null, { timeout: 90000 });
    const mem = await p.evaluate(() => !!localStorage.getItem('nh.islandMemory'));
    if (s1 !== 'wander') return 'Ila did not wander (' + s1 + ')';
    if (s2 !== 'follow') return 'Ila did not take Ezra\'s hand (' + s2 + ')';
    if (!mem) return 'island memory not saved';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['calls for help: lift the beam off a pinned person', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p);
    let pin = null;
    // stand 6 m from an idle adult so someone is in range to call for help, whatever the run's start position
    await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, E = G.ezra; const t = G.ents.find((e) => !e.family && !e.child && e.state === 'idle' && e.id !== 'rafael' && !e.leader && window.__api.depth(e.deck, e.x, G.t) < 0.3); if (!t) return; if (E.deck !== t.deck) { E.m.root.parent.remove(E.m.root); E.deck = t.deck; D[t.deck].group.add(E.m.root); window.__api.showDeck(t.deck); } E.x = t.x + (t.x > 46 ? -6 : 6); E.z = t.z; G.trail.length = 0; });
    for (let i = 0; i < 10 && !pin; i++) { await p.evaluate(() => { const G = window.__G(); G.ents.forEach((e) => { if (e.plea && e.plea.kind !== 'pinned') { e.plea = null; e.pleaded = false; } }); G.pleaT = 0; }); await wait(p, 1500); pin = await p.evaluate(() => { const e = window.__G().ents.find((x) => x.plea && x.plea.kind === 'pinned'); return e ? e.id : null; }); }
    pin = await p.evaluate(() => { const G = window.__G(), e = G.ents.find((x) => x.plea && x.plea.kind === 'pinned'); if (!e) return null; G.ezra.x = e.x + 0.8; G.ezra.z = e.z; return e.id; });
    if (!pin) return 'no pinned plea spawned';
    await wait(p, 800); await p.keyboard.down('e'); await wait(p, 300); await p.evaluate(() => { window.__G().holdT = 0.98; }); await wait(p, 2000); await p.keyboard.up('e');
    const ok = await p.evaluate((id) => !!window.__G().lifted[id], pin);
    if (!ok) return 'beam not lifted';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['mechanics: carry, fire axe, air-pocket dive, lurch', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p);
    await FLOOD.tp(p, 50, 7, 'B'); await FLOOD.move(p, 'augustin', 50.8, 7, 'B'); await p.evaluate(() => { const G = window.__G(); G.byId.augustin.state = 'idle'; G.t = 200; });
    await wait(p, 900); await p.keyboard.press('c'); await wait(p, 500);
    const carried = await p.evaluate(() => { const s = window.__G().ezra.shoulder; return s && s.id; });
    await p.keyboard.press('c'); await wait(p, 300);
    const ax = await p.evaluate(() => { const a = window.__G().axes[0]; return [a.dk, a.x, a.z]; });
    await FLOOD.tp(p, ax[1], ax[2] + 0.6, ax[0]); await wait(p, 600); await p.keyboard.press('e'); await wait(p, 400);
    const jam = await p.evaluate(() => { const G = window.__G(); return G.jam ? [G.jam.x, G.jam.z] : null; });
    let jamOpen = 'no jam this run';
    if (jam) { await FLOOD.tp(p, jam[0], jam[1] + 0.8, 'C'); await wait(p, 500); await p.keyboard.press('x'); await wait(p, 1500); jamOpen = await p.evaluate(() => window.__G().jam.open); }
    const v = await p.evaluate(() => { const G = window.__G(); const e = G.ents.find((q) => !q.family && !q.child && q.state !== 'trapped' && q.id !== 'rafael' && q.id !== 'augustin'); let tt = 150; for (let t = 150; t < 460; t++) { if (window.__api.depth('D', 40, t) > 1.7) { tt = t; break; } } G.t = tt; return e.id; });
    await FLOOD.tp(p, 40, 10, 'D'); await FLOOD.move(p, v, 41, 10, 'D'); await p.evaluate((id) => { const e = window.__G().byId[id]; e.state = 'go'; e.deepT = 9; }, v);
    await wait(p, 1500); const pocket = await p.evaluate((id) => window.__G().byId[id].state, v);
    await p.keyboard.press('e'); await wait(p, 500); await p.evaluate(() => { window.__G().t = 120; }); await wait(p, 2500);
    const rescued = await p.evaluate((id) => !!window.__G().dove[id], v);
    await p.evaluate(() => { window.__G().lurchT = 0; }); await wait(p, 400);
    const lurch = await p.evaluate(() => window.__G().ents.filter((e) => e.act).length + (window.__G().ezra.act ? 1 : 0));
    const fails = [];
    if (carried !== 'augustin') fails.push('carry');
    if (!(await p.evaluate(() => window.__G().axe))) fails.push('axe pickup');
    if (jamOpen !== true && jamOpen !== 'no jam this run') fails.push('axe on jammed door');
    if (pocket !== 'pocket') fails.push('air pocket (' + pocket + ')');
    if (!rescued) fails.push('tow out');
    if (!lurch) fails.push('lurch stumble');
    if (fails.length) return fails.join(', ');
    return p.errs.length ? p.errs[0] : true;
  }],
  ['watertight door shuts under pressure and bursts when forced', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p);
    // some runs roll a flood that never builds pressure across door 0: reroll the run until one does
    for (let r = 0; r < 6; r++) { const ok = await p.evaluate(() => { const G = window.__G(), d = G.doors[0]; if (!d) return false; for (let tt = 100; tt < 460; tt++) { const a = window.__api.depth(d.dk, d.x + 1.2, tt), c = window.__api.depth(d.dk, d.x - 1.2, tt); if (Math.abs(a - c) > 0.2 && Math.min(a, c) < 1.3) return true; } return false; }); if (ok) break; await p.evaluate(() => { window.__api.newGame(); window.__api.start(); }); await wait(p, 600); }
    const t = await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, E = G.ezra, d = G.doors[0]; E.m.root.parent.remove(E.m.root); E.deck = d.dk; D[d.dk].group.add(E.m.root); E.x = d.x - 0.6; E.z = (d.z0 + d.z1) / 2; window.__api.showDeck(d.dk); G.pleaT = 999;
      for (let tt = 100; tt < 460; tt += 1) { const a = window.__api.depth(d.dk, d.x + 1.2, tt), c = window.__api.depth(d.dk, d.x - 1.2, tt); if (Math.abs(a - c) > 0.2 && Math.min(a, c) < 1.3) { G.t = tt; return tt; } } return -1; });
    if (t < 0) return 'no pressure moment found';
    await wait(p, 2500); if (!(await p.evaluate(() => window.__G().doors[0].stuck))) return 'door did not shut';
    await p.keyboard.down('e'); await wait(p, 300); await p.evaluate(() => { window.__G().holdT = 0.99; });
    await p.waitForFunction(() => window.__G().doors[0].forced, null, { timeout: 20000 }).catch(() => {}); await p.keyboard.up('e');
    if (!(await p.evaluate(() => window.__G().doors[0].forced))) return 'door did not burst';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['stairs and hatch ladders change decks', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p);
    // the aft stair is a real stairwell now: walk up lane A to the landing, turn, walk up lane B onto deck C
    await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, E = G.ezra; E.m.root.parent.remove(E.m.root); E.deck = 'D'; D.D.group.add(E.m.root); E.x = 5.4; E.z = 12.55; G.t = 200; window.__api.showDeck('D'); window.__api.CAM.yaw = Math.PI / 2; G.pleaT = 999; });
    await p.keyboard.down('w');
    await p.waitForFunction(() => window.__G().ezra.x > 8.2, null, { timeout: 60000 }).catch(() => {});
    await p.keyboard.up('w');
    const mid = await p.evaluate(() => { const E = window.__G().ezra; return [E.deck, +(E.sy || 0).toFixed(2)]; });
    if (!(mid[1] > 0.8)) return 'S-A: not up on the landing (' + mid + ')';
    await p.evaluate(() => { const E = window.__G().ezra; E.z = 13.65; window.__api.CAM.yaw = -Math.PI / 2; });
    await p.keyboard.down('w');
    await p.waitForFunction(() => window.__G().ezra.x < 5.6, null, { timeout: 60000 }).catch(() => {});
    await p.keyboard.up('w'); await wait(p, 400);
    const top = await p.evaluate(() => { const E = window.__G().ezra; return [E.deck, +(E.sy || 0).toFixed(2)]; });
    if (top[0] !== 'C' || Math.abs(top[1]) > 0.05) return 'S-A: ended on ' + top;
    // hatch ladders keep their climb
    const ok = await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, E = G.ezra, st = window.__api.STAIRS().find((s) => s.id === 'L-H1'); E.m.root.parent.remove(E.m.root); E.deck = 'D'; D.D.group.add(E.m.root); E.x = st.at.D[0]; E.z = st.at.D[1]; window.__api.showDeck('D'); window.__api.changeDeck(st, 1); return !!G.climb; });
    if (!ok) return 'L-H1: climb did not start';
    await p.keyboard.down('w'); await wait(p, 600); await p.evaluate(() => { const C = window.__G().climb; if (C) C.k = 0.995; }); await wait(p, 1500); await p.keyboard.up('w');
    const dk = await p.evaluate(() => [window.__G().ezra.deck, !!window.__G().climb]);
    if (dk[0] !== 'C' || dk[1]) return 'L-H1: ended on ' + dk;
    return p.errs.length ? p.errs[0] : true;
  }],
  ['water: rising room, held cabin door, corridor wave, atrium flood', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': 'risingRoom,corWave,atrFlood' } }); await FLOOD.start(p);
    // the rising room: walk in, the door slams, the room fills, pull the door once it's full
    const rr = await p.evaluate(() => { const R = window.__api.rr(); return R && { rect: R.rect, door: R.door.dr }; }); if (!rr) return 'no rising room tonight';
    await p.evaluate(() => { window.__G().t = 230; });
    await FLOOD.tp(p, (rr.rect[0] + rr.rect[2]) / 2, (rr.rect[1] + rr.rect[3]) / 2, 'C'); await p.waitForFunction(() => window.__api.rr().phase === 'fill', null, { timeout: 20000 }).catch(() => {});
    if ((await p.evaluate(() => window.__api.rr().phase)) !== 'fill') return 'rising room did not shut';
    const l0 = await p.evaluate(() => window.__api.rr().pool.lvl); await wait(p, 3000); const l1 = await p.evaluate(() => window.__api.rr().pool.lvl); if (!(l1 > l0)) return 'rising room not filling';
    await p.evaluate(() => { window.__api.rr().pool.lvl = 3.49; }); await p.waitForFunction(() => window.__api.rr().full, null, { timeout: 15000 }).catch(() => {});
    await FLOOD.tp(p, rr.door.x, rr.door.z + rr.door.inward * 0.5, 'C'); await wait(p, 300); await p.keyboard.down('e');
    await p.waitForFunction(() => window.__api.rr().phase === 'done', null, { timeout: 40000 }).catch(() => {}); await p.keyboard.up('e');
    if ((await p.evaluate(() => window.__api.rr().phase)) !== 'done') return 'could not pull the rising-room door';
    // a held cabin: dry inside while the corridor floods; opening it lets the sea in
    const cd = await p.evaluate(() => { const d = window.__api.WX().doors[0]; return d && { rect: d.rect, door: d.dr }; }); if (!cd) return 'no held cabin';
    await p.evaluate(() => { window.__G().t = 400; }); await wait(p, 400);
    const dry = await p.evaluate((c) => window.__api.depthAt('C', (c.rect[0] + c.rect[2]) / 2, window.__G().t, (c.rect[1] + c.rect[3]) / 2), cd);
    if (dry > 0.01) return 'held cabin is wet inside (' + dry + ')';
    await FLOOD.tp(p, cd.door.x, cd.door.z - cd.door.inward * 0.8, 'C'); await wait(p, 300); await p.keyboard.down('e');
    await p.waitForFunction(() => window.__api.WX().doors[0].open, null, { timeout: 40000 }).catch(() => {}); await p.keyboard.up('e');
    if (!(await p.evaluate(() => window.__api.WX().doors[0].open))) return 'held cabin door did not open';
    // the corridor wave starts when you're in a long corridor
    await p.evaluate(() => { const G = window.__G(); G.t = 300; G.breath = 1; window.__api.RUN().cwT = 0; G.cwDone = 0; window.__api.WX().cw = null; }); await FLOOD.tp(p, 26, 10, 'C'); await wait(p, 500);
    const cwDbg = await p.evaluate(() => { const G = window.__G(), E = G.ezra; return [G.running, E.deck, E.x.toFixed(1), E.z.toFixed(1), !!E.sw, !!G.climb, G.cwDone, JSON.stringify(window.__api.RUN().wp)].join(' '); });
    await p.waitForFunction(() => { const W = window.__api.WX(); return W.cw && W.cw.phase === 'wave'; }, null, { timeout: 150000 }).catch(() => {});
    if (!(await p.evaluate(() => { const W = window.__api.WX(); return W.cw && W.cw.phase === 'wave'; }))) return 'no corridor wave (' + cwDbg + ') ' + (p.errs[0] || '') + ' ' + (await p.evaluate(() => JSON.stringify(window.__api.WX().cw && { ph: window.__api.WX().cw.phase, t: window.__api.WX().cw.t, run: window.__G().running, over: window.__G().over })));
    // the atrium fills once the sea comes down the grand stair
    await p.evaluate(() => window.__api.pour()); await p.waitForFunction(() => window.__api.WX().atrL > 0.05, null, { timeout: 30000 }).catch(() => {});
    if (!(await p.evaluate(() => window.__api.WX().atrL > 0.05))) return 'atrium not filling';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['running, pick up and throw, push furniture, lift wreckage together', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '' } }); await FLOOD.start(p);
    const speed = () => p.evaluate(() => { const E = window.__G().ezra; return Math.hypot(E.vx, E.vz); });
    // he now stops dead against whatever is in the way, so run along a stretch of corridor with no furniture or wreckage in it,
    // and take the best speed in each window, not the last frame's
    const x0 = await p.evaluate(() => { const P = window.__api.PROPS().filter((q) => q.dk === 'C' && Math.abs(q.z - 10) < 2.5); for (let x = 20; x < 66; x += 2) if (!P.some((q) => q.x > x - 2 && q.x < x + 14)) return x; return 20; });
    await FLOOD.tp(p, x0, 10, 'C'); await p.evaluate(() => { window.__api.CAM.yaw = Math.PI / 2; window.__G().ents.forEach((e) => { if (e.deck === 'C' && Math.abs(e.z - 10) < 2) e.z = 3; }); window.__G().lurchT = 99; window.__G().slipCd = 99; }); // (nobody in the lane, no slip: this is about the speed)
    const best = async (ms) => { let m = 0; for (let t = 0; t < ms; t += 150) { await wait(p, 150); m = Math.max(m, await speed()); } return m; };
    await p.keyboard.down('w'); const walk = await best(1200); await p.keyboard.down('Shift'); const run = await best(1200); await p.keyboard.up('Shift'); await p.keyboard.up('w');
    if (!(run > walk * 1.5)) return 'running is not faster (' + walk.toFixed(2) + ' vs ' + run.toFixed(2) + ')';
    const props = await p.evaluate(() => window.__api.PROPS().map((q) => [q.kind, q.dk, q.x, q.z]));
    const lt = props.find((q) => ['case', 'chair', 'crate'].includes(q[0])); if (!lt) return 'no light props';
    await FLOOD.tp(p, lt[2] - 0.6, lt[3], lt[1]); await wait(p, 300); await p.keyboard.press('e');
    await p.waitForFunction(() => !!window.__G().hold, null, { timeout: 20000 }).catch(() => {}); if (!(await p.evaluate(() => !!window.__G().hold))) return 'could not pick it up';
    await p.waitForFunction(() => !window.__G().pick, null, { timeout: 20000 }).catch(() => {}); await p.keyboard.press('e'); await p.waitForFunction(() => !window.__G().hold && !window.__api.PROPS().some((q) => q.fly), null, { timeout: 30000 }).catch(() => {});
    if (await p.evaluate(() => !!window.__G().hold || window.__api.PROPS().some((q) => q.fly))) return 'throw did not land';
    const hv = props.find((q) => ['trunk', 'bigcrate', 'wardrobe'].includes(q[0]));
    if (hv) { await FLOOD.tp(p, hv[2] - (hv[0] === 'wardrobe' ? 1.25 : 0.95), hv[3], hv[1]); await p.evaluate((h) => { window.__api.CAM.yaw = Math.PI / 2; const near = (q) => q.dk === h[1] && Math.hypot(q.x - h[2], q.z - h[3]) < 3; /* E takes the nearest light thing first, as it should: nothing else lies by the trunk */ window.__api.PROPS().forEach((q) => { if (!q.heavy && near(q)) { q.x = h[2] > 45 ? 6 : 86; q.g.position.x = q.x; } }); window.__G().ents.forEach((e) => { if (e.deck === h[1] && Math.hypot(e.x - h[2], e.z - h[3]) < 3) e.x = h[2] > 45 ? 6 : 86; }); }, hv); await p.keyboard.down('e'); await p.keyboard.down('w'); await p.waitForFunction((x0) => { const q = window.__api.PROPS().find((q) => ['trunk', 'bigcrate', 'wardrobe'].includes(q.kind)); return Math.abs(q.x - x0) > 0.15; }, hv[2], { timeout: 60000 }).catch(() => {}); await p.keyboard.up('w'); await p.keyboard.up('e');
      const moved = await p.evaluate((x0) => { const q = window.__api.PROPS().find((q) => ['trunk', 'bigcrate', 'wardrobe'].includes(q.kind)); return Math.abs(q.x - x0); }, hv[2]); if (!(moved > 0.1)) return 'heavy furniture did not move'; }
    const wk = props.find((q) => q[0] === 'beam'); if (!wk) return 'no wreckage';
    await FLOOD.tp(p, wk[2] - 0.62, wk[3], wk[1]);
    await p.evaluate(([x, z, dk]) => { const G = window.__G(), D = window.__DECKS, h = G.ents.find((e) => !e.family && !e.child && e.state === 'idle'); h.m.root.parent.remove(h.m.root); h.deck = dk; D[dk].group.add(h.m.root); h.x = x - 1.2; h.z = z + 0.6; h.state = 'follow'; G.followers.push(h); }, [wk[2], wk[3], wk[1]]);
    await wait(p, 300); await p.keyboard.down('e'); await p.waitForFunction(() => window.__api.PROPS().find((q) => q.kind === 'beam').cleared, null, { timeout: 60000 }).catch(() => {}); await p.keyboard.up('e');
    if (!(await p.evaluate(() => window.__api.PROPS().find((q) => q.kind === 'beam').cleared))) return 'could not lift the wreckage together';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['the night escalates: no title cards, director set pieces, the plunge', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '' } }); await FLOOD.start(p);
    await p.evaluate(() => { window.__G().t = 232; }); await p.waitForFunction(() => window.__api.DIR().act === 1 && !document.getElementById('actCard').classList.contains('on'), null, { timeout: 30000 }).catch(() => {});
    if (!(await p.evaluate(() => window.__api.DIR().act === 1))) return 'act II did not start';
    await FLOOD.tp(p, 30, 10, 'C'); await p.evaluate(() => window.__api.spectacle('pipe')); await wait(p, 600);
    if (!(await p.evaluate(() => window.__api.WX().flows.some((f) => f.radial === 1.6)))) return 'pipe burst did not start';
    await FLOOD.tp(p, 60, 10, 'D'); await p.evaluate(() => window.__api.spectacle('lights')); await p.waitForFunction(() => window.__DECKS.D.powerOut, null, { timeout: 30000 }).catch(() => {});
    if (!(await p.evaluate(() => window.__DECKS.D.powerOut))) return 'lights cascade did not finish';
    await p.evaluate(() => { window.__G().t = 469.6; }); await p.waitForFunction(() => !document.getElementById('result').hidden, null, { timeout: 180000 }).catch(() => {});
    const r = await p.evaluate(() => document.getElementById('result').innerText); if (!/still aboard/.test(r)) return 'no plunge ending';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['bombs: find one, shout people clear, the blast changes the ship', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '', 'nh.testBombs': '2' } }); await FLOOD.start(p);
    const bs = await p.evaluate(() => window.__api.BOMBS().map((q) => [q.dk, q.x, q.z])); if (bs.length !== 2) return 'expected 2 devices, got ' + bs.length;
    await FLOOD.tp(p, bs[0][1] - 1.2, bs[0][2], bs[0][0]); await p.waitForFunction(() => window.__api.BOMBS()[0].found, null, { timeout: 30000 }).catch(() => {});
    if (!(await p.evaluate(() => window.__api.BOMBS()[0].found))) return 'device not found up close';
    await p.evaluate(([x, z, dk]) => { const G = window.__G(), D = window.__DECKS, h = G.ents.find((e) => !e.family && !e.child && e.state === 'idle'); h.m.root.parent.remove(h.m.root); h.deck = dk; D[dk].group.add(h.m.root); h.x = x + 1.5; h.z = z; window.__h = h.id; }, [bs[0][1], bs[0][2], bs[0][0]]);
    await p.keyboard.press('e'); await wait(p, 800); if ((await p.evaluate(() => window.__G().byId[window.__h].state)) !== 'flee') return 'shout did not clear the area';
    const v0 = await p.evaluate(() => window.__G().vaults.length); await p.evaluate(() => window.__api.blow(0)); await wait(p, 800);
    const after = await p.evaluate(() => ({ gone: window.__G().bombsGone, vaults: window.__G().vaults.length, breach: window.__api.WX().pools.some((q) => q.kind === 'breach') }));
    if (after.gone !== 1 || after.vaults <= v0) return 'blast did not change the ship ' + JSON.stringify(after);
    return p.errs.length ? p.errs[0] : true;
  }],
  ['vault, clue journal, power failure and flashlight', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p);
    const v = await p.evaluate(() => { const v = window.__G().vaults[0]; return [v.dk, v.x0, (v.z0 + v.z1) / 2]; });
    await FLOOD.tp(p, v[1] - 0.4, v[2], v[0]); await wait(p, 600); await p.keyboard.press(' '); await wait(p, 800); await p.evaluate(() => { const V = window.__G().vault; if (V) V.t = 0.97; }); await wait(p, 1500);
    const over = await p.evaluate((x0) => window.__G().ezra.x > x0 + 0.8, v[1]);
    const c = await p.evaluate(() => { const rc = window.__api.RUN().clues[0]; return [rc.at[0], rc.at[1], rc.at[2], rc.c.id]; });
    await FLOOD.tp(p, c[1] + 0.5, c[2], c[0]); await wait(p, 600); await p.keyboard.press('e'); await wait(p, 600);
    const j = await p.evaluate((id) => { const j = JSON.parse(localStorage.getItem('nh.journal') || '{}'); return j[id] && j[id].title; }, c[3]);
    const jdiag = await p.evaluate((c) => { const G = window.__G(), E = G.ezra; return JSON.stringify({ at: c, ez: [E.deck, +E.x.toFixed(2), +E.z.toFixed(2)], run: G.running, over: G.over, climb: !!G.climb, rd: !!E.m.rd, vault: !!G.vault, toast: G.toast && G.toast.name }); }, c);
    await FLOOD.tp(p, 30, 10, 'C'); await p.evaluate(() => { window.__G().t = 380; }); await wait(p, 4000);
    const pw = await p.evaluate(() => [window.__DECKS.C.powerOut, window.__G().torchOn]);
    const fails = []; if (!over) fails.push('vault'); if (!j) fails.push('journal entry ' + jdiag); if (!pw[0] || !pw[1]) fails.push('power out / flashlight ' + pw);
    if (fails.length) return fails.join(', ');
    return p.errs.length ? p.errs[0] : true;
  }],
  ['knockdown ragdoll and Greybox get-up', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p);
    await FLOOD.tp(p, 50.6, 5.6, 'B'); await FLOOD.move(p, 'amos', 50.5, 8.5, 'B'); await p.evaluate(() => { window.__G().byId.amos.state = 'idle'; window.__G().t = 200; });
    await wait(p, 800); await p.evaluate(() => { const G = window.__G(); window.__api.knock(G.byId.amos, 2.5, 0.5); G.byId.amos.fallT = 0.3; });
    await wait(p, 300); const rd = await p.evaluate(() => !!window.__G().byId.amos.m.rd);
    let up = false; for (let i = 0; i < 30 && !up; i++) { await wait(p, 600); up = await p.evaluate(() => !!window.__G().byId.amos.gettingUp); }
    if (!rd) return 'no ragdoll'; if (!up) return 'no get-up';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['lifeboat cutscene leads to the end screen', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p);
    await FLOOD.tp(p, 46, 3, 'A'); await p.evaluate(() => { window.__G().t = 270; }); await wait(p, 1200);
    await p.keyboard.press('e'); await wait(p, 400);
    const c = await p.evaluate(() => { const C = window.__G().cine; return C && C.kind; });
    if (c !== 'boat') return 'no boat cutscene (' + c + ')';
    await p.evaluate(() => { const C = window.__G().cine; if (C) C.t = C.dur - 0.05; });
    await p.waitForFunction(() => !document.getElementById('result').hidden, null, { timeout: 60000 });
    const menuLink = await p.evaluate(() => !!document.querySelector('#resultSheet a[href="menu.html"]'));
    if (!menuLink) return 'no main menu link on the end screen';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['pause menu: freezes time, options, resume', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p); await wait(p, 300);
    await p.keyboard.press('p'); await wait(p, 600);
    const t1 = await p.evaluate(() => window.__G().t); await wait(p, 1200); const t2 = await p.evaluate(() => window.__G().t);
    await p.check('#pMotion'); const o = await p.evaluate(() => JSON.parse(localStorage.getItem('nh.opts') || '{}'));
    await p.click('#resumeBtn'); await wait(p, 1200); const t3 = await p.evaluate(() => window.__G().t);
    if (t1 !== t2) return 'time moved while paused'; if (!(t3 > t2)) return 'did not resume'; if (!o.lessMotion) return 'less motion not saved';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['options apply in game: less motion and easier mode', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.opts': JSON.stringify({ lessMotion: true, easy: true }) } }); await FLOOD.start(p);
    await p.evaluate(() => { window.__G().hugT = 2; }); await wait(p, 500);
    const r = await p.evaluate(() => [document.body.classList.contains('close'), window.__api.RUN().pace < 0.6]);
    if (r[0]) return 'soft-focus blur still on with less motion';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['Ezra\'s body: momentum, swim, wade, ladder and vault poses, planted feet', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p);
    const kind = () => p.evaluate(() => window.NH_ANIM.bodyKind(window.__G().ezra.m));
    const calm = () => p.evaluate(() => { const G = window.__G(); G.breath = 1; G.warm = 1; G.pleaT = 999; G.lurchT = 99; G.slipCd = 99; });
    const floodTo = (dk, x, want) => p.evaluate(([dk, x, want]) => { const G = window.__G(); let best = 150, bd = 1e9; for (let t = 100; t < 470; t += 0.5) { const d = window.__api.depth(dk, x, t); if (Math.abs(d - want) < bd) { bd = Math.abs(d - want); best = t; } } G.t = best; }, [dk, x, want]);
    // every frame: is any joint NaN, how fast is he going, and how far does the planted foot travel over the deck
    await p.evaluate(() => {
      const R = window.__rec = { on: false, sp: [], slide: 0, body: 0, n: 0, last: null, bad: null }, v = new THREE.Vector3();
      const tick = () => { requestAnimationFrame(tick); const G = window.__G(), E = G.ezra, m = E.m, par = m.root.parent; if (!par || !m.N) return;
        const ok = window.NH_ANIM.bodyOK(m); if (ok !== true && !R.bad) R.bad = ok + ' (' + (window.NH_ANIM.bodyKind(m) || 'rig') + ')';
        if (!R.on) { R.last = null; return; }
        const sp = Math.hypot(E.vx, E.vz); R.sp.push(sp);
        const feet = ['ankleL', 'ankleR'].map((n) => { v.setFromMatrixPosition(m.N[n].matrixWorld); par.worldToLocal(v); return [v.x, v.y, v.z]; }), low = feet[0][1] <= feet[1][1] ? 0 : 1, f = feet[low];
        // the planted foot is the one that moved least over the deck since the last frame (which ankle is lower is not a
        // safe guide: waist deep he barely lifts his feet, and the swinging one was sometimes taken for the planted one)
        if (R.last && R.last.t !== G.t && sp > 0.5 && Math.abs(E.x - R.last.x) < 0.3 && window.NH_ANIM.bodyKind(m) === R.want) { R.slide += Math.min.apply(null, feet.map((q, i) => Math.hypot(q[0] - R.last.feet[i][0], q[2] - R.last.feet[i][2]))); R.body += Math.hypot(E.x - R.last.x, E.z - R.last.z); R.n++; }
        R.last = { low, f, feet, t: G.t, x: E.x, z: E.z }; };
      requestAnimationFrame(tick);
    });
    const fails = [];
    // momentum: he speeds up and slows down over several frames, and still reaches walking speed and stops
    await FLOOD.tp(p, 12, 10, 'C'); await p.evaluate(() => { window.__G().t = 150; window.__api.CAM.yaw = Math.PI / 2; window.__rec.on = true; });
    const spd = (f) => p.waitForFunction(f, null, { timeout: 30000 }).catch(() => {});
    await p.keyboard.down('w'); await spd(() => { const R = window.__rec; return R.sp.length > 8 && R.sp[R.sp.length - 1] > 1.8 && R.sp[R.sp.length - 1] === R.sp[R.sp.length - 3]; });
    await p.keyboard.up('w'); await spd(() => { const R = window.__rec; return R.sp[R.sp.length - 1] < 0.05 && R.sp[R.sp.length - 2] < 0.05; });
    const mo = await p.evaluate(() => { const R = window.__rec; R.on = false; const mx = Math.max.apply(null, R.sp), mid = R.sp.filter((s) => s > mx * 0.05 && s < mx * 0.9).length; return [mx, mid, R.sp[R.sp.length - 1]]; });
    if (!(mo[0] > 1.8)) fails.push('walk speed ' + mo[0].toFixed(2)); if (!(mo[1] >= 2)) fails.push('no acceleration (' + mo[1] + ' in-between frames)'); if (!(mo[2] < 0.05)) fails.push('did not stop (' + mo[2].toFixed(2) + ')');
    // wading: the action is on, and the planted foot stays put while the body moves past it
    await FLOOD.tp(p, 35, 10, 'D'); await floodTo('D', 35, 0.8); await p.evaluate(() => { const R = window.__rec; R.sp = []; R.want = 'wade'; R.on = true; window.__api.CAM.yaw = Math.PI / 2; });
    await p.keyboard.down('w'); for (let i = 0; i < 16; i++) { await calm(); await wait(p, 500); if (await p.evaluate(() => window.__rec.n >= 25)) break; }
    const wk = await p.evaluate(() => window.__rec.n > 0 ? 'wade' : window.NH_ANIM.bodyKind(window.__G().ezra.m)); await p.keyboard.up('w');
    const sl = await p.evaluate(() => { const R = window.__rec; R.on = false; return [R.slide, R.body, R.n]; });
    if (wk !== 'wade') fails.push('wading pose (' + wk + ')');
    if (!(sl[2] >= 4)) fails.push('no planted-foot samples (' + sl[2] + ')'); else if (!(sl[0] < sl[1] * 0.35)) fails.push('feet slide while wading (' + sl[0].toFixed(2) + ' of ' + sl[1].toFixed(2) + ')');
    // swimming, under water and at the surface
    await FLOOD.tp(p, 40, 10, 'D'); await floodTo('D', 40, 2.1); await p.evaluate(() => { window.__api.CAM.yaw = -Math.PI / 2; });
    await p.keyboard.down('w'); for (let i = 0; i < 12; i++) { await calm(); await p.evaluate(() => { window.__G().ezra.x = 40; }); await wait(p, 500); if (i >= 2 && (await kind()) === 'swim') break; }
    const sk = await kind(); await p.evaluate(() => { window.__ezUnder = false; }); await calm(); await wait(p, 700); const sk2 = await kind(); await p.keyboard.up('w'); await p.evaluate(() => { window.__ezUnder = null; });
    if (sk !== 'swim' || sk2 !== 'swim') fails.push('swimming pose (' + sk + ', ' + sk2 + ')');
    // a hatch ladder: hands on the rungs above him
    const lad = await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, E = G.ezra, st = window.__api.STAIRS().find((s) => s.id === 'L-H1'); E.m.root.parent.remove(E.m.root); E.deck = 'D'; D.D.group.add(E.m.root); E.x = st.at.D[0]; E.z = st.at.D[1]; G.t = 200; window.__api.showDeck('D'); window.__api.changeDeck(st, 1); return !!G.climb; });
    if (!lad) fails.push('ladder did not start');
    else { await p.keyboard.down('w'); await p.waitForFunction(() => { const C = window.__G().climb; return C && C.k > 0.2; }, null, { timeout: 30000 }).catch(() => {});
      const hd = await p.evaluate(() => { const m = window.__G().ezra.m, par = m.root.parent, v = new THREE.Vector3(); return ['wristL', 'wristR'].map((n) => { v.setFromMatrixPosition(m.N[n].matrixWorld); par.worldToLocal(v); return [v.y - m.root.position.y, v.z]; }); });
      if (!hd.every((h) => h[0] > 0.8 && h[0] < 1.8 && Math.abs(h[1] - 0.14) < 0.2)) fails.push('hands not on the ladder ' + JSON.stringify(hd.map((h) => h.map((x) => +x.toFixed(2)))));
      await p.evaluate(() => { const C = window.__G().climb; if (C) C.k = 0.995; }); await p.waitForFunction(() => !window.__G().climb, null, { timeout: 30000 }).catch(() => {}); await p.keyboard.up('w');
      if (await p.evaluate(() => !!window.__G().climb)) fails.push('ladder did not finish'); }
    // a vault
    const v = await p.evaluate(() => { const v = window.__G().vaults[0]; window.__G().t = 200; return [v.dk, v.x0, (v.z0 + v.z1) / 2]; });
    await FLOOD.tp(p, v[1] - 0.4, v[2], v[0]); await wait(p, 600); await p.keyboard.press(' '); await p.waitForFunction(() => window.NH_ANIM.bodyKind(window.__G().ezra.m) === 'vault', null, { timeout: 8000 }).catch(() => {});
    const vk = await kind(); await p.evaluate(() => { const V = window.__G().vault; if (V) V.t = 0.97; }); await p.waitForFunction(() => !window.__G().vault, null, { timeout: 20000 }).catch(() => {}); await wait(p, 300);
    if (vk !== 'vault') fails.push('vault pose (' + vk + ')');
    const bad = await p.evaluate(() => window.__rec.bad); if (bad) fails.push('NaN joint: ' + bad);
    if (fails.length) return fails.join(', ');
    return p.errs.length ? p.errs[0] : true;
  }],
  // the sound engine (src/audio.js) cannot be listened to here, so it is metered: a counter on the audio thread sees
  // every sample of the final output, and an analyser gives the spectrum
  ['sound: silent until the click, never clips, a blast hits, underwater is dull, mute is silent', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testAudio': 'full' } });
    if (await p.evaluate(() => !window.NH_AUDIO || NH_AUDIO.on || !!NH_AUDIO.ctx())) return 'the sound engine is missing or started before the click';
    await FLOOD.start(p); await wait(p, 1500);
    const up = await p.evaluate(async () => {
      const A = window.NH_AUDIO; if (!A.on || !window.__nhAudio.on()) return 'engine not running after the click'; const an = A.tap(), ac = A.ctx();
      const code = "registerProcessor('nh-meter', class extends AudioWorkletProcessor { constructor() { super(); this.pk = 0; this.s = 0; this.n = 0; this.over = 0; this.port.onmessage = () => { this.port.postMessage({ peak: this.pk, rms: Math.sqrt(this.s / Math.max(1, this.n)), over: this.over }); this.pk = 0; this.s = 0; this.n = 0; }; } process(inputs) { const inp = inputs[0]; for (let c = 0; c < inp.length; c++) { const d = inp[c]; for (let i = 0; i < d.length; i++) { const v = d[i] < 0 ? -d[i] : d[i]; if (v > this.pk) this.pk = v; if (v >= 0.999) this.over++; this.s += v * v; this.n++; } } return true; } });";
      await ac.audioWorklet.addModule('data:application/javascript;base64,' + btoa(code));
      const w = new AudioWorkletNode(ac, 'nh-meter', { numberOfInputs: 1, numberOfOutputs: 0, channelCount: 2, channelCountMode: 'explicit' }); an.connect(w);
      window.__win = () => new Promise((res) => { w.port.onmessage = (e) => res(e.data); w.port.postMessage(1); });
      window.__hi = () => { const f = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(f); const hz = ac.sampleRate / an.fftSize; let hi = 0; for (let i = 1; i < f.length; i++) if (i * hz > 2000) hi += Math.pow(10, f[i] / 10); return hi; };
      // a steady hiss fed into the world bus, so the underwater test has known highs to lose
      const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; const ns = ac.createBufferSource(), ng = ac.createGain(); ns.buffer = nb; ns.loop = true; ng.gain.value = 0; ns.connect(ng); ng.connect(A.world); ns.start(); window.__hiss = ng.gain;
      window.__G().earT = 0; return true; });
    if (up !== true) return up;
    const win = async (ms) => { await p.evaluate(() => window.__win()); await wait(p, ms); return p.evaluate(() => window.__win()); };
    const highs = async () => { let s = 0; for (let i = 0; i < 10; i++) { await wait(p, 200); s += await p.evaluate(() => window.__hi()); } return s / 10; };
    const fixed0 = await p.evaluate(() => NH_AUDIO.stats.fixed);
    const amb = await win(4000); if (!(amb.rms > 0.002)) return 'the ship is silent: rms ' + amb.rms; if (amb.over || amb.peak > 0.99) return 'ambient bed clips: peak ' + amb.peak;
    await p.evaluate(() => { window.__G().earT = 0; window.__hiss.value = 0.08; }); await wait(p, 800); const dryHi = await highs(); // (he wakes with ringing ears, which also dulls the world: clear that first)
    // under the surface: the highs go
    await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, E = G.ezra; window.__home = [E.deck, E.x, E.z]; if (E.deck !== 'E') { E.m.root.parent.remove(E.m.root); E.deck = 'E'; D.E.group.add(E.m.root); window.__api.showDeck('E'); } let bx = 80; for (let x = 10; x < 90; x += 2) if (window.__api.depth('E', x, G.t, 10) > window.__api.depth('E', bx, G.t, 10)) bx = x; E.x = bx; E.z = 10; G.trail.length = 0; window.__br = setInterval(() => { G.breath = Math.max(G.breath, 0.9); }, 100); });
    await p.keyboard.down('z'); // (he floats with his head clear now: hold the dive key to go under)
    await p.waitForFunction(() => window.__G().underK > 0.95, null, { timeout: 30000 }).catch(() => {}); await wait(p, 1500); const uw = await p.evaluate(() => ({ k: window.__G().underK, lv: NH_AUDIO.levels() })); if (!(uw.k > 0.8)) return 'could not get under water for the test: ' + JSON.stringify(uw.k);
    const wetHi = await highs(); await p.keyboard.up('z'); await p.evaluate(() => { window.__hiss.value = 0; }); if (!(wetHi < dryHi / 8)) return 'underwater is not muffled: highs ' + dryHi.toExponential(2) + ' -> ' + wetHi.toExponential(2);
    if (!(uw.lv.under > 0.1)) return 'no underwater layer: ' + JSON.stringify(uw.lv);
    await p.evaluate(() => { clearInterval(window.__br); const G = window.__G(), D = window.__DECKS, E = G.ezra, h = window.__home; G.breath = 1; if (E.deck !== h[0]) { E.m.root.parent.remove(E.m.root); E.deck = h[0]; D[h[0]].group.add(E.m.root); window.__api.showDeck(h[0]); } E.x = h[1]; E.z = h[2]; G.trail.length = 0; G.earT = 0; });
    await wait(p, 2500); const calm = await win(2000);
    // a blast five metres away, then one two decks off
    await p.evaluate(() => { window.__win(); const E = window.__G().ezra; window.__nhAudio.blast(E.deck, E.x + 5, E.z, 1); }); await wait(p, 1200); const bl = await p.evaluate(() => window.__win());
    if (!(bl.peak > 0.3 && bl.peak > calm.rms * 3)   /* against the bed's level, not its loudest instant: one hull groan in the calm window is not the bed */) return 'the blast has no transient: peak ' + bl.peak.toFixed(3) + ' against ' + calm.peak.toFixed(3) + ' before it';
    if (bl.over || bl.peak > 0.99) return 'the blast clips: peak ' + bl.peak;
    await wait(p, 5000); await p.evaluate(() => { const E = window.__G().ezra; window.__nhAudio.blast(E.deck === 'A' || E.deck === 'B' ? 'D' : 'A', 46, 10, 1); }); const far = await win(2500); if (far.over || far.peak > 0.99) return 'the far blast clips';
    // mute
    await p.click('#mute'); await wait(p, 1200); const mu = await win(2000); await p.click('#mute'); if (mu.peak > 0.001) return 'sound while muted: peak ' + mu.peak;
    const st = await p.evaluate(() => Object.assign({}, NH_AUDIO.stats));
    if (st.fixed !== fixed0 || st.fixed > 220) return 'the engine grew its standing nodes: ' + fixed0 + ' -> ' + st.fixed; if (st.voices > 14) return 'too many voices at once: ' + st.voices; if (st.blasts < 2) return 'blasts did not reach the engine';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['look: a blast flashes, throws debris and leaves smoke; dark decks and the plunge stay lit', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testBombs': '2' } }); await FLOOD.start(p);
    const L = () => p.evaluate(() => window.__look.state()), J = JSON.stringify;
    const s0 = await L(); if (!(s0.fill > 0.2 && s0.expo > 0.9 && s0.debris === 0)) return 'no fill light at the start ' + J(s0);
    const bs = await p.evaluate(() => window.__api.BOMBS().map((q) => [q.dk, q.x, q.z])); if (!bs.length) return 'no devices to set off';
    await FLOOD.tp(p, bs[0][1] + (bs[0][1] > 46 ? -9 : 9), bs[0][2], bs[0][0]); await wait(p, 400);
    await p.evaluate(() => window.__api.blow(0)); await wait(p, 200);
    const s1 = await L(); if (!(s1.debris > 0 && s1.glow > 0 && s1.scorch === 1 && s1.srcs > 0)) return 'the blast had no fireball, debris or scorch ' + J(s1);
    await p.waitForFunction(() => { const s = window.__look.state(); return s.smokeK > 0.08 && s.dark > 0; }, null, { timeout: 40000 }).catch(() => {});
    const s2 = await L(); if (!(s2.smokeK > 0.08 && s2.dark > 0)) return 'no smoke hanging after the blast ' + J(s2);
    await p.evaluate(() => window.__api.spectacle('lights'));
    await p.waitForFunction(() => { const G = window.__G(); return window.__DECKS[G.ezra.deck].powerOut && window.__look.state().fill > 0.5; }, null, { timeout: 40000 }).catch(() => {});
    const s3 = await L(); if (!(s3.fill > 0.5 && s3.expo > 1.1)) return 'a deck with the power out is not lit to read ' + J(s3);
    await p.evaluate(() => window.__look.plunge());
    await p.waitForFunction(() => { const c = window.__G().cine; return !c || c.t > 5.6; }, null, { timeout: 120000 }).catch(() => {});
    const s4 = await L(), uo = await p.evaluate(() => +document.getElementById('under').style.opacity);
    if (!(s4.fill > 0.6 && s4.expo > 1.1 && uo < 0.5)) return 'the plunge is too dark ' + J(s4) + ' overlay ' + uo;
    return p.errs.length ? p.errs[0] : true;
  }],
  ['the bomber: device kinds, carrying one, the man, evidence, new set pieces, end screen', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '' } }); await FLOOD.start(p);
    const calm = await p.evaluate(() => { const A = window.__api, R = A.RUN(); return R.bomber === null && R.pieces2.length === 0 && A.BOMBS().length === 0; });
    if (!calm) return 'a forced test night should roll no bomber, devices or new set pieces';
    // set pieces: each can be forced, and none may take the last way off
    await FLOOD.tp(p, 56, 10, 'C'); await wait(p, 300);
    let r = await p.evaluate(() => { const A = window.__api, G = window.__G(), E = G.ezra, out = {}; out.tilt = A.piece('tilt') && !!A.night2().TILT; A.ff(4); E.x = 56; E.z = 10; out.swim = A.piece('crossSwim') && A.WX().pools.some((q) => q.n2);
      A.piece('powerRoom'); out.power = A.breaker() && !window.__DECKS[E.deck].powerOut; out.boat = A.piece('boatEarly') && A.holdBoat(); out.way = A.wayOff(); return out; });
    if (!r.tilt || !r.swim || !r.power || !r.boat || !r.way) return 'set pieces: ' + JSON.stringify(r);
    await FLOOD.tp(p, 30, 10, 'C'); await wait(p, 300);
    // devices: a davit, a dud, a chain, and a stair that is never the last way up
    r = await p.evaluate(() => { const A = window.__api, G = window.__G(); const i = A.device('davit'), bm = A.BOMBS()[i], bt = bm.boat; A.blow(i);
      const d = A.device('corridor', { near: true, dx: 20, secs: 0.4, dud: true }); A.ff(1.5);
      const c1 = A.device('corridor', { near: true, dx: 22, secs: 900 }), c2 = A.device('corridor', { near: true, dx: 27, secs: 900 }); A.blow(c1); A.ff(6);
      const ways = []; for (let n = 0; n < 6; n++) { A.blow(A.device('stair', { near: true })); ways.push(A.wayOff()); }
      const B = A.BOMBS(); return { boat: bt.failed && bt.seats === 0, dud: B[d].fate, chain: B[c2].chained && B[c2].gone, ways: ways.every(Boolean), jam: A.STAIRS().some((s) => s.jammedOn && s.jammedOn.C) }; });
    if (!r.boat) return 'a device on a davit did not wreck its boat'; if (r.dud !== 'dud') return 'a dud went off: ' + r.dud; if (!r.chain) return 'no chain reaction'; if (!r.ways || !r.jam) return 'stair devices: jam ' + r.jam + ', way off kept ' + r.ways;
    // carry a device away from where it was found, then throw another over the side
    let i = await p.evaluate(() => { const A = window.__api, i = A.device('corridor', { near: true, dx: 1, secs: 900, found: true }), q = A.BOMBS()[i]; window.__G().ezra.x = q.x - 0.7; window.__G().ezra.z = q.z; return i; });
    await wait(p, 400); await p.keyboard.press('c'); await wait(p, 400);
    if (!(await p.evaluate((i) => window.__api.BOMBS()[i].held, i))) return 'C did not pick the device up';
    await FLOOD.tp(p, 50, 1.6, 'A'); await wait(p, 500); await p.keyboard.press('c'); await wait(p, 400);
    r = await p.evaluate((i) => { const q = window.__api.BOMBS()[i]; return [q.held, q.moved, q.fate]; }, i); if (r.join() !== 'false,true,overboard') return 'device not thrown over the rail: ' + r;
    // the man: seen walking the wrong way, then grabbed, and he drops a live device
    await FLOOD.tp(p, 30, 10, 'C'); await wait(p, 300);
    r = await p.evaluate(() => { const A = window.__api, G = window.__G(), E = G.ezra; let st = false; for (let n = 0; n < 8 && !st; n++) st = A.bomber('against'); if (!st) return { st };
      const N = A.night2(), e = N.BM.e; N.BM.beat.spd = 0.0001; N.BM.beat.life = 999;
      const stand = (d) => { for (const o of [[d, 0], [-d, 0], [0, d], [0, -d], [d * 0.7, d * 0.7], [-d * 0.7, d * 0.7], [d * 0.7, -d * 0.7], [-d * 0.7, -d * 0.7]]) { const g = A.gridCell(e.deck, e.x + o[0], e.z + o[1]); E.x = g[0]; E.z = g[1]; if (Math.hypot(E.x - e.x, E.z - e.z) > 0.6 && A.sees(e.x, e.z)) return true; } return false; };
      stand(3); A.ff(2); const seen = !!N.BM.seen.against; stand(1.2); const n0 = A.BOMBS().length, c = A.confront('drops'); A.ff(2); const B = A.BOMBS();
      return { st, seen, c, met: G.bomberMet, dropped: B.length === n0 + 1 && B[B.length - 1].kind === 'dropped' && !B[B.length - 1].gone, flee: N.BM.beat && N.BM.beat.kind }; });
    if (!r.st) return 'the bomber did not appear'; if (!r.seen) return 'Ezra did not notice the man'; if (!r.c || r.met !== 'drops' || !r.dropped) return 'confrontation: ' + JSON.stringify(r);
    await p.evaluate(() => { const B = window.__api.BOMBS(); B[B.length - 1].dud = true; });
    // evidence: the marked deck plan
    await FLOOD.tp(p, 36, 10, 'C'); await p.evaluate(() => { window.__api.device('corridor', { near: true, dx: 5, secs: 900, sealed: true }); window.__api.evidence('plan'); }); await wait(p, 400); await p.keyboard.press('e'); await wait(p, 400);
    r = await p.evaluate(() => ({ ev: window.__G().evidence, known: window.__api.BOMBS().some((q) => q.known) })); if (r.ev.indexOf('plan') < 0 || !r.known) return 'deck plan not read: ' + JSON.stringify(r);
    const sheet = await p.evaluate(() => window.__api.sheet());
    for (const need of ['The man who planted them', 'dropped a device', 'His devices', 'went over the side', 'never fired', 'What the ship did']) if (sheet.indexOf(need) < 0) return 'end screen is missing "' + need + '"';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['people aboard: scenes, getting someone up, a wrong warden set right, the end screen account', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testBombs': '0' } }); await FLOOD.start(p);
    await p.waitForFunction(() => window.__people && window.__people.PP().on, null, { timeout: 30000 }).catch(() => {});
    const cast = await p.evaluate(() => { const G = window.__G(); return { on: window.__people.PP().on, scenes: G.ents.filter((e) => e.state === 'scene' && e.sc).map((e) => e.sc.kind), know: G.ents.filter((e) => !e.family && !e.know).length }; });
    if (!cast.on) return 'the people section never started'; if (!cast.scenes.length) return 'no one is in a scene tonight'; if (cast.know) return cast.know + ' people have no idea which stair they would use';
    // someone who has sat down and given up: E is refused, holding F gets them up, and the end screen says so
    const sit = await p.evaluate(() => { const G = window.__G(), P = window.__people; let e = G.ents.find((x) => x.state === 'scene' && x.sc && x.sc.kind === 'sit' && x.deck !== 'A'); if (!e) { e = G.ents.find((x) => x.state === 'idle' && !x.family && !x.child && !x.leader && !x.warden && x.deck === 'C' && !G.ents.some((c) => c.leader === x.id)); P.scene(e, 'sit'); } G.ents.forEach((c) => { if (c !== e && c.deck === e.deck && Math.hypot(c.x - e.x, c.z - e.z) < 2.5) c.x += 4; }); return { id: e.id, x: e.x, z: e.z, dk: e.deck }; });
    await FLOOD.tp(p, sit.x + 0.7, sit.z, sit.dk); await wait(p, 700);
    await p.keyboard.press('e'); await wait(p, 300); if ((await p.evaluate((id) => window.__G().byId[id].state, sit.id)) !== 'scene') return 'someone who has given up followed at the first ask';
    await p.keyboard.down('f'); await wait(p, 400); await p.evaluate(() => { const G = window.__G(); if (G.calmT > 0) G.calmT = 0.9; }); await p.waitForFunction((id) => window.__G().byId[id].state !== 'scene', sit.id, { timeout: 60000 }).catch(() => {}); await p.keyboard.up('f');
    const up = await p.evaluate((id) => { const G = window.__G(), e = G.byId[id]; return { st: e.state, calmed: !!G.calmed[id], notes: window.__people.notes().join(' | '), d: +Math.hypot(e.x - G.ezra.x, e.z - G.ezra.z).toFixed(2), label: document.getElementById('holdLabel').textContent }; }, sit.id);
    if (up.st === 'scene' || !up.calmed) return 'holding F did not get them up ' + JSON.stringify(up); if (!/back on their feet/.test(up.notes)) return 'end screen account does not mention it: ' + up.notes;
    // a warden sending people to a locked stair: the people near them head for it, and Q sets the warden right
    const w = await p.evaluate(() => { const G = window.__G(), P = window.__people; window.__api.STAIRS().find((s) => s.id === 'S-3').locked = true;
      const free = G.ents.filter((x) => x.state === 'idle' && !x.family && !x.child && !x.leader && !x.warden && !x.sc && x.deck === 'C' && !G.ents.some((c) => c.leader === x.id)); const e = free[0], c = free.slice(1).find((x) => x.traits.indexOf('proud') < 0 && !x.plea && !x.carried); if (!e || !c) return null; c.pointed = null; c.learned = null; c.tkRefuse = false; c.fallT = 0; c.stairGo = null; // (someone a warden can send: the proud, the already-told and those who have refused are skipped by the game)
      G.ents.forEach((o) => { if (o !== e && o !== c && o.deck === 'C') o.x = Math.max(1, o.x > 40 ? 85 : 3); }); e.x = 40; e.z = 10; c.x = 42; c.z = 10; c.state = 'go'; c.pref = null; e.warden = { wrong: true }; P.scene(e, 'warden', { stair: 'S-3', pointAt: [30, 10], quiet: 0 }); P.tick(); return { id: e.id, c: c.id, pref: c.pref }; });
    if (!w) return 'no one free to stage a warden'; if (w.pref !== 'S-3') return 'the warden sent no one anywhere (' + w.pref + ')';
    await FLOOD.tp(p, 40.7, 10, 'C'); for (let n = 0; n < 3; n++) { await wait(p, 600); await p.keyboard.press('q'); await wait(p, 400); if (!(await p.evaluate((id) => window.__G().byId[id].warden.wrong, w.id))) break; }
    const t = await p.evaluate(([id, c]) => { const G = window.__G(), e = G.byId[id]; return { wrong: e.warden.wrong, stair: e.sc && e.sc.stair, pref: G.byId[c].pref, notes: window.__people.notes().join(' | ') }; }, [w.id, w.c]);
    if (t.wrong || t.stair === 'S-3' || t.pref === 'S-3') return 'Q did not set the warden right ' + JSON.stringify(t); if (!/until you set them right/.test(t.notes)) return 'end screen account misses the warden: ' + t.notes;
    return p.errs.length ? p.errs[0] : true;
  }],
  ['draw calls: the baked decks look the same, cost less, and give their pieces back when the game touches them', async (b) => {
    const p = await page(b, 'flood-test.html', { viewport: { width: 640, height: 360 } }); await FLOOD.start(p); await wait(p, 1500);
    if (!(await p.evaluate(() => !!window.__bake))) return 'no bake';
    // the same instant drawn baked and plain (people hidden: their shading changes per draw): pictures match, calls drop by half or more
    const ab = (x, z, dk, yaw) => p.evaluate(([x, z, dk, yaw]) => new Promise((res) => { const G = window.__G(), D = window.__DECKS, E = G.ezra; if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); window.__api.showDeck(dk); } E.x = x; E.z = z; G.trail.length = 0; window.__api.CAM.yaw = yaw; window.__api.CAM.pitch = 0.2;
      setTimeout(() => { const R = window.__R, S = window.__scene, cam = window.__cam, gl = R.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
        const ppl = G.ents.map((e) => e.m.root).concat([E.m.root]), was = ppl.map((o) => o.visible); ppl.forEach((o) => { o.visible = false; });
        const grab = () => { R.setRenderTarget(null); R.render(S, cam); const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); let v = 0; S.traverseVisible((o) => { if (o.isMesh) v++; }); return { a, calls: R.info.render.calls, vis: v }; };
        const A = grab(); window.__bake.off(); const B = grab(); window.__bake.on(); ppl.forEach((o, i) => { o.visible = was[i]; });
        let n = 0; for (let i = 0; i < A.a.length; i += 4) if (Math.max(Math.abs(A.a[i] - B.a[i]), Math.abs(A.a[i + 1] - B.a[i + 1]), Math.abs(A.a[i + 2] - B.a[i + 2])) > 6) n++;
        res({ dk, x, diff: n, px: w * h, calls: [A.calls, B.calls], vis: [A.vis, B.vis] }); }, 1600); }), [x, z, dk, yaw]);
    for (const v of [[45, 10, 'C', Math.PI / 2], [20, 10, 'C', -Math.PI / 2], [48, 10, 'B', Math.PI / 2], [30, 10, 'D', Math.PI / 2], [45, 10, 'A', Math.PI / 2], [20, 10, 'E', Math.PI / 2]]) {
      let r = await ab(...v); if (r.diff > r.px * 0.02) { await wait(p, 1200); r = await ab(...v); } /* a lightning flash repaints baked pieces a few frames late: look again */ if (r.diff > r.px * 0.02) return 'baked and plain pictures differ ' + JSON.stringify(r);
      if (v[2] === 'C' && (r.calls[0] > r.calls[1] * 0.55 || r.vis[0] > r.vis[1] * 0.5)) return 'cabin deck is not at least halved ' + JSON.stringify(r); await wait(p, 600); }
    // a baked piece that the game hides, moves or removes goes back into the scene as its own mesh, at once or within a few frames
    await FLOOD.tp(p, 30, 10, 'C'); await wait(p, 1200);
    const t = await p.evaluate(() => new Promise((res) => { const D = window.__DECKS.C, U = window.__bake.state.units.filter((u) => u.live && u.dk === 'C' && u.root.isMesh), a = U[0].root, m = U[1].root, r = U[2].root, n0 = D.group.children.length, out = {};
      out.readsVisible = a.visible === true; a.visible = false; out.hiddenBack = D.group.children.indexOf(a) >= 0 && a.visible === false; a.visible = true;
      D.group.remove(r); out.removed = r.parent === null && D.group.children.indexOf(r) < 0; D.group.add(r);
      m.position.y += 0.25; setTimeout(() => { out.movedBack = D.group.children.indexOf(m) >= 0; m.position.y -= 0.25; out.kids = D.group.children.length - n0; out.restored = window.__bake.stats().restored; res(out); }, 1500); }));
    if (!t.readsVisible || !t.hiddenBack || !t.removed || !t.movedBack || t.kids !== 3) return 'a touched piece did not come back ' + JSON.stringify(t);
    // lights: a fixed pool on every tier, never more than the tier's cap, and no deck lamp lit for real
    const L = await p.evaluate(() => { let pool = 0, deck = 0; window.__scene.traverseVisible((o) => { if (!o.isPointLight || o.distance !== 8.5) return; if (o.parent === window.__scene) pool++; else deck++; }); return { pool, deck, tier: window.NH_GFX.tier }; });
    if (L.deck || L.pool > [3, 4, 10, 12][L.tier]) return 'too many real lights ' + JSON.stringify(L);
    // a blast and a power failure on baked decks: nothing throws, the decks stay baked
    await p.evaluate(() => { window.__api.spectacle('lights'); if (window.__api.BOMBS().length) window.__api.blow(0); }); await wait(p, 4000);
    const s = await p.evaluate(() => window.__bake.stats()); if (s.decks.C.units < 300 || s.decks.C.batches < 10) return 'cabin deck lost its bake ' + JSON.stringify(s.decks.C);
    return p.errs.length ? p.errs[0] : true;
  }],
  ['frame cost: profiler, hidden decks and far crowd skipped, governor steps down and back up', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p); await wait(p, 600);
    // the profiler reports ms per section
    await p.evaluate(() => window.__prof.start()); await wait(p, 1500);
    const pr = await p.evaluate(() => { const o = window.__prof.read(); window.__prof.stop(); return o; });
    if (!(pr.frames > 0) || pr['sync.people'] == null || pr.render == null || !(pr.jsTotal > 0)) return 'profiler gave nothing useful: ' + JSON.stringify(pr);
    // hidden decks are not walked, and a deck that is shown again is right on its first frame
    const g1 = await p.evaluate(() => window.__gov.state().lod.gated); if (!(g1 >= 1)) return 'no hidden deck was skipped';
    const E0 = await p.evaluate(() => { const G = window.__G(); return { dk: G.ezra.deck, x: G.ezra.x, z: G.ezra.z }; }); const other = E0.dk === 'C' ? 'B' : 'C';
    await FLOOD.tp(p, 45, 10, other); await wait(p, 700);
    const stale = await p.evaluate((dk) => { const D = window.__DECKS[dk]; let worst = 0, n = 0; D.group.traverse((o) => { if (n > 400 || !o.isMesh) return; let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (!v) return; n++; const a = o.matrixWorld.elements.slice(); o.updateWorldMatrix(true, false); const c = o.matrixWorld.elements; for (let i = 0; i < 16; i++) worst = Math.max(worst, Math.abs(a[i] - c[i])); }); return { worst, n }; }, other);
    if (!(stale.n > 20) || stale.worst > 0.02) return 'a deck shown again has stale positions: ' + JSON.stringify(stale);
    // someone standing behind the camera keeps their pose most frames but still moves; family never waits
    const who = await p.evaluate(() => { const G = window.__G(), E = G.ezra, CAM = window.__api.CAM; const e = G.ents.filter((c) => !c.family && c.state === 'idle' && !c.sc && !c.plea && !c.leader && c.m.N)[0]; if (!e) return null;
      e.m.root.parent.remove(e.m.root); e.deck = E.deck; window.__DECKS[E.deck].group.add(e.m.root); e.x = E.x - Math.sin(CAM.yaw) * 8; e.z = E.z - Math.cos(CAM.yaw) * 8; e.trail.length = 0; e.barkCd = 999; return e.id; });
    if (!who) return 'no idle passenger to test with';
    // (while Ezra is still coming to, the camera is staged and everyone is posed every frame: wait for the follow camera)
    try { await p.waitForFunction(() => window.__gov.cost.camOk && !window.__G().setCam, null, { timeout: 40000 }); } catch (e) { return 'the follow camera never took over after the start'; }
    await wait(p, 400);
    const lod = await p.evaluate((id) => new Promise((res) => { const G = window.__G(), e = G.byId[id], n = G.byId.noor; let held = 0, fam = 0, off = 0, k = 0; const f = () => { e.talkT = 0; e.barkCd = 999; if (e.m.animHold) held++; if (n.m.animHold) fam++; if (e.m.root.visible && (Math.abs(e.m.root.position.x - e.x) > 0.02 || Math.abs(e.m.root.position.z - e.z) > 0.02)) off++; if (++k < 12) requestAnimationFrame(f); else res({ held, fam, off, d: Math.hypot(e.x - G.ezra.x, e.z - G.ezra.z), st: e.state, vis: e.m.root.visible }); }; requestAnimationFrame(f); }), who);
    if (lod.vis && lod.st === 'idle' && lod.d > 5 && lod.held < 4) return 'a passenger behind the camera was still posed every frame: ' + JSON.stringify(lod);
    if (lod.fam) return 'family was put on the slow animation path'; if (lod.off) return 'a held passenger stopped following their position: ' + JSON.stringify(lod);
    // the governor: off here (software renderer, automation); by hand it trims resolution first, then drops a tier,
    // comes back up slowly, waits longer after a step up that did not hold, and leaves a tier picked in Options alone
    const gv = await p.evaluate(() => { const g = window.__gov, X = window.NH_GFX, out = { off: g.state().on === false };
      X.set('auto'); X.apply(2); g.test(true); const s0 = g.state(); out.on = s0.on; out.pr0 = s0.pixelRatio;
      let s = g.feed(20, 4); out.trim1 = s.trim; out.tier1 = s.tier; out.pr1 = s.pixelRatio;
      s = g.feed(20, 16); out.tierDown = s.tier; out.trimDown = s.trim; out.whyDown = s.log.map((l) => l.why).join('>');
      s = g.feed(60, 7); out.tierUp = s.tier; out.trimUp = s.trim; out.need0 = s.upNeed;
      s = g.feed(20, 4); out.need1 = s.upNeed; out.afterFail = [s.tier, s.trim];
      const calm = g.feed(55, 30); out.steady = [calm.tier, calm.trim].join() === out.afterFail.join();
      X.set('2'); const pin0 = g.state(); s = g.feed(10, 30); out.pinned = { on: pin0.on, tier: s.tier, trim: s.trim, pr: s.pixelRatio === pin0.pixelRatio };
      X.set('auto'); g.test(false); X.apply(0); try { localStorage.removeItem('nh.gfx'); } catch (e) {} out.end = g.state(); return out; });
    if (!gv.off) return 'the governor was running on its own under automation'; if (!gv.on) return 'the governor would not start in test mode';
    if (gv.trim1 !== 1 || gv.tier1 !== 2 || !(gv.pr1 < gv.pr0)) return 'the first step down was not render resolution: ' + JSON.stringify(gv);
    if (gv.tierDown !== 1 || gv.trimDown !== 0) return 'it did not drop a tier once the trims ran out: ' + JSON.stringify(gv);
    if (gv.tierUp !== 2 || gv.trimUp !== 4) return 'it did not come back up a tier (trimmed) after a steady spell: ' + JSON.stringify(gv);
    if (!(gv.need1 > gv.need0)) return 'no back-off after a step up that did not hold: ' + JSON.stringify(gv); if (!gv.steady) return 'it changed quality at a steady 55 fps';
    if (gv.pinned.on || gv.pinned.tier !== 2 || gv.pinned.trim !== 0 || !gv.pinned.pr) return 'it changed a tier the player picked: ' + JSON.stringify(gv.pinned);
    if (gv.end.on || gv.end.trim !== 0) return 'the governor did not switch back off: ' + JSON.stringify(gv.end);
    await wait(p, 600);
    return p.errs.length ? p.errs[0] : true;
  }],
  ['water II: the flood is one shader sheet, the post stack steps down, sea and sky only where they can be seen', async (b) => {
    const p = await page(b, 'flood-test.html', { post: true, storage: { 'nh.gfx': '1', 'nh.testWater': '' } }); await FLOOD.start(p);
    const W = () => p.evaluate(() => window.__water.state()), PS = () => p.evaluate(() => window.NH_POST.stats()), J = JSON.stringify;
    const frames = (n) => p.evaluate((n) => new Promise((r) => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
    const w0 = await W(); if (!(w0.ok && w0.shader && w0.seaTris <= 13000)) return 'the water sheet or the small sea is not in place ' + J(w0);
    // the post stack: Medium is bloom + one composite; the knobs step it down to one pass and to nothing, and scale the picture
    await frames(3); const s2 = await PS(); if (!(s2.on && s2.quality === 2 && s2.passes >= 2 && s2.passes <= 7 && s2.float)) return 'Medium stack is wrong ' + J(s2);
    const cv = await p.evaluate(() => { const c = document.getElementById('scene'); return [c.width, c.height]; });
    if (!s2.targets.every((t) => { const m = /(\d+)x(\d+)/.exec(t); return +m[1] <= cv[0] && +m[2] <= cv[1]; })) return 'a render target is larger than the canvas ' + J(s2.targets);
    await p.evaluate(() => window.NH_POST.setQuality(1)); await frames(3); const s1 = await PS(); if (!(s1.on && s1.passes === 1 && !s1.float && s1.targets.length === 1)) return 'lite stack is not one pass ' + J(s1);
    await p.evaluate(() => { window.NH_POST.renderScale = 0.5; }); await frames(3); const sh = await PS(); if (!(Math.abs(sh.scale - 0.5) < 0.02 && sh.targetPx < s1.targetPx * 0.3)) return 'render scale did not shrink the scene ' + J(sh);
    await p.evaluate(() => { window.NH_POST.renderScale = 1; window.NH_POST.setQuality(0); }); await frames(2); if (await p.evaluate(() => window.NH_POST.enabled)) return 'quality 0 did not switch the stack off';
    await p.evaluate(() => window.NH_POST.setQuality(3)); await frames(3); const s3 = await PS(); if (!(s3.on && s3.passes > s2.passes && s3.passes <= 14)) return 'High stack is wrong ' + J(s3);
    await p.evaluate(() => { window.NH_POST.enabled = false; window.NH_POST.setQuality(2); }); if (await p.evaluate(() => window.NH_POST.enabled)) return 'NH_POST.enabled = false did not stick';
    // wading on the cabin deck: the sheet is drawn, it knows Ezra is in it and which lamps to reflect; nothing of the sea is drawn
    await FLOOD.tp(p, 40, 10, 'C'); await p.evaluate(() => { const G = window.__G(); let lo = 0, hi = 460; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (window.__api.depthAt('C', 40, m) < 0.45) lo = m; else hi = m; } G.t = hi; G.breath = 1; }); await frames(12);
    const w1 = await W(); if (!(w1.sheet && !w1.caustic && w1.dist >= 1 && w1.lamps >= 1 && w1.rings === 0 && w1.wall === 1)) return 'the flood sheet is not live on a wet deck ' + J(w1);
    if (w1.sea || w1.sky) return 'the sea is being drawn from a deck that cannot see it ' + J(w1);
    await FLOOD.tp(p, 55, 17, 'A'); await frames(6); const w2 = await W(); if (!(w2.sea && w2.sky)) return 'no sea or sky from the boat deck ' + J(w2);
    return p.errs.length ? p.errs[0] : true;
    return p.errs.length ? p.errs[0] : true;
  }],
  ['surfaces: worn materials, shared floors, lit signs and contact shadows on every tier', async (b) => {
    const p = await page(b, 'flood-test.html'); await FLOOD.start(p); await wait(p, 1500);
    const S = () => p.evaluate(() => Object.assign(window.__surf.state(), { prog: window.__R.info.programs.length, tier: window.NH_GFX.tier })), J = JSON.stringify;
    const s0 = await S(); if (!(s0.mats > 40 && s0.ao && s0.kinds.steel > 3 && s0.kinds.wood > 3)) return 'the ship has no worn surfaces ' + J(s0);
    if (!(s0.floors >= 3 && s0.floors <= 60)) return 'floors do not share materials ' + J(s0);
    if (!(s0.signs >= 6)) return 'no stair signs ' + J(s0);
    if (s0.tier === 0 && s0.hi) return 'the Low tier compiled the High surface shader ' + J(s0);
    if (!(s0.blobs >= 1)) return 'no contact shadow under Ezra ' + J(s0);
    if (s0.texKB > 1500) return 'surface textures grew past 1.5 MB ' + J(s0);
    // every deck draws with the patch on Low, then on High (bump and highlights), without a shader error
    for (const t of ['0', '2']) { await p.evaluate((t) => window.NH_GFX.set(t), t); for (const dk of ['E', 'D', 'C', 'B', 'A']) { await FLOOD.tp(p, dk === 'E' ? 30 : 45, 10, dk); await wait(p, 700); } const st = await S(); if (st.hi !== (t === '2')) return 'tier ' + t + ' did not switch the surface shader ' + J(st); if (st.prog > (t === '2' ? 260 : 70)) return 'too many shader programs ' + J(st); }
    // the signs are unlit (battery) and stay up when the power dies
    await p.evaluate(() => window.NH_GFX.set('0')); await FLOOD.tp(p, 30, 10, 'C'); await p.evaluate(() => window.__api.spectacle('lights'));
    await p.waitForFunction(() => window.__DECKS.C.powerOut, null, { timeout: 60000 }).catch(() => {});
    const sg = await p.evaluate(() => { const m = window.__DECKS.C.signs; return !!m && m.visible && m.material.isMeshBasicMaterial && window.__DECKS.C.powerOut; }); if (!sg) return 'the stair signs do not stay lit with the power out';
    const bad = p.errs.filter((e) => !/favicon|net::ERR/.test(e)); if (bad.length) return 'errors: ' + bad[0].slice(0, 300);
    return true;
    return p.errs.length ? p.errs[0] : true;
  }],
  ['characters: levels of detail, far figures in one draw call, the family always in full, no pop, the budget hook', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testBombs': '0', 'nh.testCrowd': '1', 'nh.testFam': 'together' } }); await FLOOD.start(p);
    await p.waitForFunction(() => !!window.NH_CROWD_DATA && !!window.__chars, null, { timeout: 60000 }).catch(() => {});
    if (!(await p.evaluate(() => !!window.NH_CROWD_DATA))) return 'the crowd\'s bodies never loaded';
    // fourteen people in a line on the open boat deck, 2.5 m to 32 m from Ezra, the family beside him
    const stage = () => p.evaluate(() => { const G = window.__G(), D = window.__DECKS.A, E = G.ezra; if (E.deck !== 'A') { E.m.root.parent.remove(E.m.root); E.deck = 'A'; D.group.add(E.m.root); window.__api.showDeck('A'); } E.x = 30; E.z = 10; E.vx = E.vz = 0; G.trail.length = 0; G.pleaT = 999; window.__api.CAM.yaw = Math.PI / 2; window.__api.CAM.pitch = 0.15;
      const put = (e, x, z) => { if (e.m.root.parent) e.m.root.parent.remove(e.m.root); e.deck = 'A'; D.group.add(e.m.root); e.x = x; e.z = z; e.vx = e.vz = 0; if (e.trail) e.trail.length = 0; };
      put(G.byId.noor, 30.8, 10.7); put(G.byId.ila, 30.8, 9.3);
      const es = G.ents.filter((e) => !e.family && e.state !== 'escaped' && e.state !== 'lost' && e.state !== 'trapped' && e.state !== 'pinned' && !e.plea).sort((a, c) => (a.id < c.id ? -1 : 1)).slice(0, 14);
      G.ents.forEach((e) => { if (!e.family && es.indexOf(e) < 0 && e.deck === 'A') e.x = 88; });
      es.forEach((e, i) => { put(e, 32.5 + i * 2.3, 10 + (i % 2 ? 0.6 : -0.6)); e.state = 'idle'; }); return es.map((e) => e.id); });
    let ids = await stage(); await wait(p, 2500); ids = await stage(); await wait(p, 1500);
    const r = await p.evaluate((ids) => { const C = window.__chars, G = window.__G(), s = C.stats(), far = C.objects()[0]; let meshes = 0; G.ents.forEach((e) => { if (e.deck === 'A' && e.m.root.visible) e.m.root.traverseVisible((o) => { if (o.isMesh) meshes++; }); });
      return { s, near: C.of(ids[0]), last: C.of(ids[ids.length - 1]), noor: C.of('noor'), ila: C.of('ila'), farN: far ? far.count : -1, farVis: far ? far.visible : false, meshes, groups: G.ezra.m.avatar ? G.ezra.m.avatar.av.mesh.geometry.groups.length : -1 }; }, ids);
    if (!r.s.lod || r.s.lod.full < 1) return 'nobody is in full detail ' + JSON.stringify(r.s);
    if (!r.near.body || r.near.lod !== 0 || r.near.skip) return 'the nearest person is not a full body ' + JSON.stringify(r.near);
    if (!r.last.skip || !r.last.far || r.last.visible) return 'the farthest person is still posed and drawn in full ' + JSON.stringify(r.last);
    if (!r.farVis || r.farN < 1 || r.farN > 14) return 'the far figures are not one instanced mesh of the far people (' + r.farN + ')';
    if (r.noor.lod !== 0 || r.ila.lod !== 0 || !r.noor.body || !r.ila.body || r.noor.skip) return 'the family is not in full detail ' + JSON.stringify([r.noor, r.ila]);
    if (r.groups < 1 || r.groups > 3) return 'Ezra\'s body is ' + r.groups + ' draw calls, not one per material';
    if (r.meshes > 150) return r.meshes + ' meshes drawn for sixteen people (far ones should cost none of their own)';
    // walk the farthest one up close: the body fades in (k passes through part-way values), nothing switches in one frame
    const last = ids[ids.length - 1];
    await p.evaluate((id) => { const e = window.__G().byId[id]; e.x = 33; e.z = 11.6; window.__ks = []; window.__kiv = setInterval(() => { const o = window.__chars.of(id); if (o) window.__ks.push(o.k); }, 16); }, last);
    await p.waitForFunction((id) => { const o = window.__chars.of(id); return o && o.lod <= 1 && o.k === 1 && o.body && o.visible; }, last, { timeout: 20000 }).catch(() => {});
    const f = await p.evaluate((id) => { clearInterval(window.__kiv); const o = window.__chars.of(id); return { o, part: window.__ks.filter((k) => k > 0.02 && k < 0.98).length, ks: window.__ks.length }; }, last);
    if (!(f.o.lod <= 1) || f.o.k !== 1 || !f.o.body) return 'someone who came close never got their body ' + JSON.stringify(f.o); if (f.part < 1) return 'the far figure and the body swapped in one frame (no cross-fade seen in ' + f.ks + ' samples)';
    // the budget hook: half the budget, fewer full bodies; and the hook reports the cost of posing
    const full1 = (await p.evaluate(() => window.__chars.stats())).lod; await p.evaluate(() => window.__chars.budget(0.34)); await stage(); await wait(p, 1200);
    const s2 = await p.evaluate(() => { const s = window.__chars.stats(); window.__chars.budget(1); return s; });
    if (!(s2.lod.full + s2.lod.mid < full1.full + full1.mid)) return 'cutting the budget did not cut the bodies ' + JSON.stringify([full1, s2.lod]);
    if (typeof s2.syncMs !== 'number' || typeof s2.driveMs !== 'number') return 'the stats hook does not report posing time';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['opening: the party within its draw budget, far guests one mesh each, whoever speaks or stands by Ezra whole', async (b) => {
    // everything the renderer draws in two whole frames (shadow pass, mirror and picture), halved
    const frame = (p) => p.evaluate(() => new Promise((res) => { const R = window.__R, was = R.info.autoReset; R.info.autoReset = false;
      requestAnimationFrame(() => { R.info.reset(); requestAnimationFrame(() => requestAnimationFrame(() => { const L = window.__O.lod, r = { calls: Math.round(R.info.render.calls / 2), tris: Math.round(R.info.render.triangles / 2), full: L.full, lite: L.lite }; R.info.autoReset = was; res(r); })); }); }));
    // budgets: the most the wide view of the party measured after the work (Low 267 calls / 149k triangles, High 303 / 204k;
    // it moves with who is walking past) plus about 30%. Before the work: Low 2,440 calls / 518k triangles, High 3,750 / 1,020k.
    for (const [tier, maxCalls, maxTris] of [[0, 350, 195000], [2, 400, 265000]]) {
      const p = await page(b, 'opening.html', { storage: { 'nh.gfx': String(tier) }, viewport: { width: 960, height: 540 } });
      await p.click('#startBtn'); await wait(p, 6500);
      await p.evaluate(() => { const O = window.__O; O.E.x = 0; O.E.z = 4.5; O.CAM.yaw = Math.PI; O.CAM.pitch = 0.22; O.CAM.dist = 3.4; }); await wait(p, 1500);
      const f = await frame(p), tn = ['Low', 'Medium', 'High', 'Ultra'][tier];
      if (process.env.NH_BUDGET) console.log('    ' + tn + ' ' + JSON.stringify(f)); // NH_BUDGET=1 prints the numbers, to set the budgets again after a change
      if (f.calls > maxCalls) return tn + ': ' + f.calls + ' draw calls a frame, the budget is ' + maxCalls + ' ' + JSON.stringify(f);
      if (f.tris > maxTris) return tn + ': ' + f.tris + ' triangles a frame, the budget is ' + maxTris + ' ' + JSON.stringify(f);
      if (!(f.lite >= 20)) return tn + ': the far guests are not on the light figure ' + JSON.stringify(f);
      if (tier === 0) {
        // a named guest beside Ezra is the full figure; the singer across the room is the light one until she speaks
        await p.evaluate(() => { const O = window.__O; O.E.x = 4.6; O.E.z = 2.9; }); await wait(p, 900);
        const s = await p.evaluate(() => new Promise((res) => { const O = window.__O, P = O.people, isolde = P[0], merriam = P[3];
          const out = { near: merriam.lite.on, far: isolde.lite.on, rig: isolde.lite.mesh.isSkinnedMesh && isolde.lite.mesh.skeleton.bones.indexOf(isolde.N.head) >= 0, tris: isolde.lite.tris, parts: isolde.lite.parts.length };
          isolde.talk = true; setTimeout(() => { out.speaking = isolde.lite.on; out.back = isolde.lite.parts.every((q) => !!q[0].parent); isolde.talk = false; O.lod.on = false; setTimeout(() => { out.allFull = O.lod.lite; O.lod.on = true; res(out); }, 400); }, 400); }));
        if (s.near) return 'a named guest two steps from Ezra is on the light figure';
        if (!s.far) return 'the singer across the room is not on the light figure';
        if (!s.rig) return 'the light figure is not on the same rig as the full one';
        if (!(s.tris < 4000 && s.parts > 50)) return 'the light figure is not light: ' + JSON.stringify(s);
        if (s.speaking || !s.back) return 'a named guest who speaks did not get the full figure back: ' + JSON.stringify(s);
        if (s.allFull !== 0) return 'the switch that turns the light figures off left ' + s.allFull + ' on';
        // Auto on this page: the first window never steps; one window far under 20 fps goes straight to Low; it never climbs back to the tier that failed
        const g = await p.evaluate(() => { const X = window.NH_GFX; X.set('auto'); X.apply(2); X.wins = 0; let t = performance.now() + 1e6; X.t0 = t; X.n = 0; X.slowF = 0; X.last = t;
          const run = (ms, n) => { for (let i = 0; i < n; i++) { t += ms; X.tick(t); } return X.tier; };
          const out = { first: run(70, 40), second: run(70, 40), up: run(15, 2500), cap: X.cap }; X.apply(2); X.wins = 5; X.cap = null; t += 5000; X.tick(t); out.stall = run(16, 200);
          X.set('0'); try { localStorage.removeItem('nh.gfx'); localStorage.removeItem('nh.gfxLearned'); } catch (e) {} X.t0 = performance.now(); X.last = X.t0; X.n = 0; return out; });
        if (g.first !== 2 || g.second !== 0) return 'Auto did not go straight to Low after one very slow window (or stepped on the first): ' + JSON.stringify(g);
        if (g.up > 1 || g.cap !== 1) return 'Auto climbed back to the tier that was far too slow: ' + JSON.stringify(g);
        if (g.stall !== 2) return 'one long stall was taken for a slow frame rate: ' + JSON.stringify(g);
      }
      if (p.errs.length) return p.errs[0];
      await p.close();
    }
    return true;
  }],
  ['minds: beliefs and rumour, stress and steady people, ties at the boats, off on calm nights', async (b) => {
    // calm test nights leave the section off
    const p0 = await page(b, 'flood-test.html', { storage: { 'nh.testBombs': '0' } }); await FLOOD.start(p0); await wait(p0, 2500);
    const off = await p0.evaluate(() => ({ hook: !!window.__minds, live: window.__minds && window.__minds.live(), on: window.__minds && window.__minds.MN().on, mn: window.__G().ents.filter((e) => e.mn).length }));
    if (!off.hook) return 'no window.__minds hook'; if (off.live || off.on || off.mn) return 'the minds section runs on a calm test night ' + JSON.stringify(off); await p0.close();
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testBombs': '0', 'nh.testMinds': '1' } }); await FLOOD.start(p);
    await p.waitForFunction(() => window.__minds && window.__minds.MN().on, null, { timeout: 30000 }).catch(() => {});
    const cast = await p.evaluate(() => { const G = window.__G(), M = window.__minds.MN(); const bad = G.ents.filter((e) => !e.mn || !['nerve', 'self', 'defer', 'fit', 'stress'].every((k) => e.mn[k] >= 0 && e.mn[k] <= 1)).length;
      const nerves = G.ents.map((e) => e.mn ? e.mn.nerve : 0); return { on: M.on, bad, spread: +(Math.max(...nerves) - Math.min(...nerves)).toFixed(2), rum: (M.rum || []).length, believers: G.ents.filter((e) => e.mn && Object.keys(e.mn.bel).some((k) => e.mn.bel[k] === -1)).length, bonds: (M.bonds || []).length, crewKnow: G.ents.filter((e) => e.mn && e.mn.crew && Object.keys(e.mn.bel).length).length }; });
    if (!cast.on) return 'the minds section never started with nh.testMinds set'; if (cast.bad) return cast.bad + ' people have no temperament'; if (cast.spread < 0.3) return 'everyone has the same nerve ' + JSON.stringify(cast);
    if (!cast.rum || cast.believers < 2) return 'no rumour was planted tonight ' + JSON.stringify(cast); if (!cast.bonds) return 'no pairs were made tonight ' + JSON.stringify(cast); if (!cast.crewKnow) return 'the crew know nothing about their own deck';
    // belief decides the route; an eyewitness sets a rumour right; seeing a shut stair beats what you were told
    const bel = await p.evaluate(() => { const G = window.__G(), M = window.__minds, st = M.MN().st; M.tune.garble = 0;
      const free = G.ents.filter((x) => x.state === 'idle' && !x.family && !x.child && !x.warden && !x.director && !x.sc && x.deck === 'C'); const a = free[0], w = free[1], c = free[2]; if (!c) return null; free.forEach((x) => { x.mn.waited = 1; x.mn.crew = false; x.leader = null; });
      G.ents.forEach((o) => { if ([a, w, c].indexOf(o) < 0 && o.deck === 'C') o.x = o.x > 40 ? 86 : 60; });
      const out = { a: a.id };
      // right about every stair but one, which they have heard is flooded (doors and wreckage differ each night, so find a spot and a stair where that matters)
      const truth = () => { a.mn.bel = {}; window.__api.STAIRS().forEach((S) => { if (S.at.C) a.mn.bel['C' + S.id] = M.open('C', S.id) ? 3 : -3; }); }; a.state = 'go';
      search: for (const sid of ['S-A', 'S-G', 'S-F']) for (const x of [15, 12, 18, 30, 36, 40, 52, 58, 64]) for (const z of [10, 9.4, 10.6]) { if (!M.open('C', sid)) continue; truth(); a.mn.bel['C' + sid] = -1; a.pref = null; a.mn.mine = 0; a.mn.head = null; a.x = x; a.z = z; out.detour = M.route(a.id); if (out.detour) { out.sid = sid; break search; } }
      out.mine = a.mn.mine; if (!out.sid) return out; const key = 'C' + out.sid;
      w.x = a.x + 1; w.z = a.z; w.mn.bel = {}; w.mn.bel[key] = 3; let ok = false; for (let i = 0; i < 12 && !ok; i++) ok = M.pass(w.id, a.id, out.sid, 3); out.told = ok; out.after = a.mn.bel[key]; out.back = M.route(a.id); out.corrected = st.corrected;
      out.posed = !!(a.mn.talk && w.mn.talk && w.mn.talk.role === 1 && a.mn.talk.role === 0);
      // hearsay weakens as it travels
      c.x = 17; c.z = 10; c.mn.bel = {}; a.mn.bel['CS-G'] = -3; ok = false; for (let i = 0; i < 12 && !ok; i++) ok = M.pass(a.id, c.id, 'S-G', -3); out.second = c.mn.bel['CS-G'];
      w.mn.bel = {}; ok = false; for (let i = 0; i < 20 && !ok; i++) ok = M.pass(c.id, w.id, 'S-G', c.mn.bel['CS-G']); out.third = w.mn.bel['CS-G'];
      // walking up to a stair that is really shut
      const S3 = window.__api.STAIRS().find((s) => s.id === 'S-3'); S3.locked = true; const at = S3.at.C; a.mn.bel = { 'CS-3': 1 }; a.pref = 'S-3'; a.mn.mine = 1; a.mn.head = 'S-3'; a.x = at[0] - 2.5; a.z = at[1]; a.state = 'go'; const ww = st.wrongWay;
      M.think(a.id); out.saw = a.mn.bel['CS-3']; out.pref = a.pref; out.wrongWay = st.wrongWay - ww; S3.locked = false; M.think(a.id); out.sawOpen = a.mn.bel['CS-3']; return out; });
    if (!bel) return 'no one free on the cabin deck to stage beliefs';
    if (!bel.detour || bel.detour === bel.sid || !bel.mine) return 'someone told the aft stair is flooded still walks to it ' + JSON.stringify(bel);
    if (!bel.told || bel.after < 2 || bel.back || !bel.corrected) return 'an eyewitness did not set the rumour right ' + JSON.stringify(bel); if (!bel.posed) return 'the two of them did not turn to each other to talk';
    if (bel.second !== -2 || bel.third !== -1) return 'news does not weaken as it is passed on ' + JSON.stringify(bel);
    if (bel.saw !== -3 || bel.pref === 'S-3' || bel.wrongWay !== 1 || bel.sawOpen !== 3) return 'seeing the stair did not change what they believe ' + JSON.stringify(bel);
    // stress: a nervous person breaks after a blast in the dark; a steady one plants their feet and talks the panic down
    const nerve = await p.evaluate(() => { const G = window.__G(), M = window.__minds, MN = M.MN(), D = window.__DECKS, st = MN.st;
      const free = G.ents.filter((x) => (x.state === 'idle' || x.state === 'go') && !x.family && !x.child && !x.warden && !x.director && !x.sc && x.deck === 'C'); free.forEach((x) => { x.mn.waited = 1; x.leader = null; }); const x = free[0], y = free[1], p1 = free[2], p2 = free[3]; if (!p2) return null;
      const out = {}; x.x = 50; x.z = 10; x.state = 'go'; x.mn.nerve = 0.05; x.mn.stress = 0.1; x.mn.wasP = 0; const powerWas = D.C.powerOut; D.C.powerOut = true; MN.blast.C = MN.now;
      M.think(x.id); out.rose = x.mn.stress > 0.1; let n = 0; M.tune.snap = 0.2; while (x.state === 'go' && n++ < 40) { MN.blast.C = MN.now; M.think(x.id); } out.broke = x.state; out.snapped = st.snapped; M.tune.snap = 0.47;
      D.C.powerOut = powerWas; delete MN.blast.C; x.mn.nerve = 0.9; n = 0; while (x.state === 'panic' && n++ < 60) M.think(x.id); out.cameBack = x.state; out.stressAfter = +x.mn.stress.toFixed(2);
      y.x = 54; y.z = 10; y.state = 'go'; y.mn.nerve = 0.9; y.mn.self = 0.9; y.mn.stress = 0.1; y.mn.anchorCd = 0; [p1, p2].forEach((q, i) => { q.x = 55 + i; q.z = 10.5; q.state = 'panic'; q.mn.wasP = 1; q.mn.stress = 0.8; });
      window.__minds.tick(0.6); n = 0; while (!(y.state === 'scene' && y.sc && y.sc.kind === 'steady') && n++ < 40) { [p1, p2].forEach((q) => { q.state = 'panic'; }); M.think(y.id); } out.anchor = y.sc && y.sc.kind;
      n = 0; while (p1.state === 'panic' && p2.state === 'panic' && n++ < 20) { y.sc.t = 0; M.think(y.id); } out.calmed = [p1.state, p2.state]; out.by = p1.mn.steadyBy || p2.mn.steadyBy; out.y = y.id; return out; });
    if (!nerve) return 'no one free on the cabin deck to stage stress';
    if (!nerve.rose || nerve.broke !== 'panic' || !nerve.snapped) return 'a blast in the dark did not break a nervous person ' + JSON.stringify(nerve); if (nerve.cameBack !== 'go') return 'a steady person never came back to themselves ' + JSON.stringify(nerve);
    if (nerve.anchor !== 'steady' || nerve.calmed.indexOf('go') < 0 || nerve.by !== nerve.y) return 'no one stood and talked the panic down ' + JSON.stringify(nerve);
    // ties: no boat without them, then both get in; and the end screen says so
    const pair = await p.evaluate(() => { const G = window.__G(), MN = window.__minds.MN(); let ids = MN.bonds.map((q) => [G.byId[q[0]], G.byId[q[1]]]).find((q) => q.every((e) => e.state !== 'escaped' && e.state !== 'lost' && !e.sc)); if (!ids) return null; const a = ids[0], c = ids[1]; a.leader = c.leader = null; a.state = c.state = 'idle'; return [a.id, c.id, MN.bonds.length]; });
    if (!pair) return 'no pair left to stage the boats';
    await FLOOD.move(p, pair[0], 61, 15.5, 'A'); await wait(p, 900);
    const bw = await p.evaluate(([a, c]) => { const G = window.__G(), M = window.__minds, e = G.byId[a]; e.state = 'go'; M.think(a); return { st: e.state, kind: e.sc && e.sc.kind, of: e.sc && e.sc.of, refused: M.MN().st.refused }; }, pair);
    if (bw.kind !== 'waitboat' || bw.of !== pair[1] || !bw.refused) return 'they went for the boat without their own person ' + JSON.stringify(bw);
    await wait(p, 1500); if ((await p.evaluate((a) => window.__G().byId[a].state, pair[0])) !== 'scene') return 'they did not keep waiting at the boat';
    await p.evaluate(([a, c]) => { const G = window.__G(), D = window.__DECKS, o = G.byId[c]; o.m.root.parent.remove(o.m.root); o.deck = 'A'; D.A.group.add(o.m.root); o.x = 60; o.z = 14.5; o.trail.length = 0; o.state = 'go'; window.__minds.tick(0.6); window.__minds.think(a); }, pair); await wait(p, 300);
    const tg = await p.evaluate(([a, c]) => { const G = window.__G(), M = window.__minds, e = G.byId[a], o = G.byId[c]; return { st: e.state, o: o.state, lead: o.leader, together: M.MN().st.together, notes: window.__people.notes().join(' | ') }; }, pair);
    if (tg.st === 'scene' || !tg.together || tg.lead !== pair[0]) return 'the pair did not go for the boat together ' + JSON.stringify(tg); if (!/would not get into a boat without/.test(tg.notes)) return 'the end screen does not mention the wait at the boats: ' + tg.notes;
    // the debug overlay, and what it all costs
    const cost = await p.evaluate(() => new Promise((res) => { const M = window.__minds; M.debug(true); const t0 = performance.now(); for (let i = 0; i < 600; i++) M.tick(1 / 60); const ms = (performance.now() - t0) / 600; setTimeout(() => { const el = document.getElementById('mnDebug'); const n = el ? el.children.length : -1; M.debug(false); res({ ms: +ms.toFixed(3), labels: n, gone: !document.getElementById('mnDebug') }); }, 400); }));
    if (cost.ms > 0.5) return 'the minds tick costs ' + cost.ms + ' ms a frame'; if (cost.labels < 0 || !cost.gone) return 'the debug overlay did not come and go ' + JSON.stringify(cost);
    return p.errs.length ? p.errs[0] : true;
  }],
  // (agent/swim) Ezra in the water. Time is held still while each thing is measured (the flood would otherwise rise
  // under the measurement), and a clock of its own counts game seconds, so it does not matter how slow the machine is.
  ['swimming: depth bands, afloat at the surface, diving and buoyancy, a current, holding on, climbing out, the lens and the surface', async (b) => {
    const p = await page(b, 'flood-test.html', { viewport: { width: 640, height: 400 } }); await FLOOD.start(p); await p.evaluate(() => { window.__api.RUN().breach2 = null; }); // a rolled second hole near the aft stair spoils the stair staging
    const S = () => p.evaluate(() => window.__swim.state());
    const calm = () => p.evaluate(() => { const G = window.__G(); G.breath = 1; G.warm = 1; G.pleaT = 999; G.lurchT = 99; G.slipCd = 99; window.__api.RUN().surges = []; });
    await p.evaluate(() => {
      const R = window.__sw = { pin: null, pinZ: null, tPin: null, tPrev: null, clock: 0, sp: [], on: false, y: null, dy: 0, track: false };
      const tick = () => { requestAnimationFrame(tick); const G = window.__G(), E = G.ezra;
        const dt = R.tPrev == null ? 0 : G.t - R.tPrev; if (dt > 0 && dt < 2) R.clock += dt / (window.__api.RUN().pace || 1); if (R.tPin != null) G.t = R.tPin; R.tPrev = G.t;
        if (R.pin != null && Math.abs(E.x - R.pin) > 0.35) E.x = R.pin; if (R.pinZ != null && Math.abs(E.z - R.pinZ) > 0.12) E.z = R.pinZ; /* she lists: across the corridor the depth changes */ if (R.on) R.sp.push(Math.hypot(E.vx, E.vz));
        const y = E.m.root.position.y; if (R.track && R.y != null) R.dy = Math.max(R.dy, Math.abs(y - R.y)); R.y = y; };
      requestAnimationFrame(tick); window.__G().speed = 5;
    });
    const gw = (sec) => p.evaluate((sec) => new Promise((res) => { const R = window.__sw, c0 = R.clock, w0 = performance.now(); const tick = () => { if (R.clock - c0 >= sec || performance.now() - w0 > 90000) return res(); requestAnimationFrame(tick); }; tick(); }), sec);
    // the flood held at the moment the water at (dk, x) is `want` deep
    const floodAt = (dk, x, want, z) => p.evaluate(([dk, x, want, z]) => { const G = window.__G(); let best = 150, bd = 1e9; for (let t = 100; t < 470; t += 0.25) { const d = window.__api.depth(dk, x, t, z == null ? 10 : z); if (Math.abs(d - want) < bd) { bd = Math.abs(d - want); best = t; } } G.t = window.__sw.tPin = best; window.__sw.tPrev = null; }, [dk, x, want, z]);
    const fails = [], r2 = (v) => +(+v).toFixed(2);
    // 1. the bands: each one is slower than the one before, and his feet stay on the floor until the chest
    await FLOOD.tp(p, 40, 10, 'D'); await p.evaluate(() => { window.__api.CAM.yaw = -Math.PI / 2; window.__sw.pin = 40; window.__sw.pinZ = 10; });
    const bands = [];
    for (const [d, name] of [[0, 'dry'], [0.18, 'ankle'], [0.6, 'knee'], [1.2, 'waist'], [1.65, 'chest']]) {
      await floodAt('D', 40, d); await calm(); await p.evaluate(() => { const R = window.__sw; R.sp = []; R.on = false; });
      await p.keyboard.down('w'); await gw(1.2); await p.evaluate(() => { window.__sw.on = true; }); await gw(1.6);
      const r = await p.evaluate(() => { const R = window.__sw; R.on = false; const s = window.__swim.state(); return { sp: R.sp.reduce((a, c) => a + c, 0) / Math.max(1, R.sp.length), band: s.band, feet: s.feet, afloat: s.afloat }; });
      await p.keyboard.up('w'); bands.push(r);
      if (r.band !== name) fails.push('band at depth ' + d + ' is ' + r.band + ', not ' + name);
      if (r.afloat || r.feet > (name === 'chest' ? 0.16 : 0.02)) fails.push(name + ': feet off the floor (' + r2(r.feet) + ')');
    }
    for (let i = 1; i < bands.length; i++) if (!(bands[i].sp < bands[i - 1].sp * 0.97)) fails.push('speed does not fall from ' + bands[i - 1].band + ' to ' + bands[i].band + ' (' + bands.map((q) => r2(q.sp)).join(' > ') + ')');
    // 2. his feet leave the floor at the right depth, with a gap before they find it again; afloat his head is clear
    await floodAt('D', 40, 1.74); await gw(0.6); if ((await S()).afloat) fails.push('afloat too early (1.74)');
    await floodAt('D', 40, 1.95); await calm(); await gw(1.8); let s = await S();
    if (!s.afloat || s.band !== 'afloat') fails.push('not afloat at 1.95 (' + s.band + ')');
    if (!(s.feet > 0.08)) fails.push('feet still on the floor afloat (' + r2(s.feet) + ')');
    if (s.under || s.breath < 0.995) fails.push('afloat but not breathing (under ' + s.under + ', breath ' + r2(s.breath) + ')');
    if (s.camUnder || !(s.camY > s.camSurf + 0.1)) fails.push('lens not above the surface while he is afloat (' + r2(s.camY) + ' vs ' + r2(s.camSurf) + ')');
    await floodAt('D', 40, 1.7); await gw(0.6); if (!(await S()).afloat) fails.push('feet found the floor too soon (1.7 on the way down)');
    await floodAt('D', 40, 1.5); await gw(0.6); if ((await S()).afloat) fails.push('still afloat at 1.5');
    // 3. diving: Z takes him under and the lens with him, breath drains; let go and he floats up; looking down holds him
    //    under while he swims; Space kicks up
    await floodAt('D', 40, 2.15); await calm(); await gw(2.2); const top = await S();
    await p.keyboard.down('z'); await gw(1.7); s = await S();
    if (!s.under || !(s.sub > 0.15)) fails.push('Z did not take him under (sub ' + r2(s.sub) + ' of ' + r2(s.maxSub) + ')');
    if (!s.camUnder || !(s.camY < s.camSurf - 0.1)) fails.push('lens not under the surface with him (' + r2(s.camY) + ' vs ' + r2(s.camSurf) + ')');
    if (!(s.breath < 0.97)) fails.push('breath does not drain under water (' + r2(s.breath) + ')');
    if (!(s.rootY < top.rootY - 0.12)) fails.push('his body did not go down (' + r2(top.rootY) + ' to ' + r2(s.rootY) + ')');
    await p.keyboard.up('z'); await calm(); await gw(2.2); s = await S();
    if (s.under || s.sub > 0.03) fails.push('buoyancy did not bring him up (sub ' + r2(s.sub) + ')');
    if (s.camUnder || !(s.camY > s.camSurf + 0.1)) fails.push('lens did not come back up (' + r2(s.camY) + ' vs ' + r2(s.camSurf) + ')');
    await p.keyboard.down('z'); await gw(1.5); await p.evaluate(() => { window.__api.CAM.pitch = 0.6; }); await p.keyboard.down('w'); await p.keyboard.up('z'); await calm(); await gw(1.4); s = await S();
    if (!s.under || !(s.sub > 0.12)) fails.push('looking down while swimming did not hold him under (sub ' + r2(s.sub) + ')');
    await p.keyboard.down(' '); await gw(1.0); s = await S(); await p.keyboard.up(' '); await p.keyboard.up('w'); await p.evaluate(() => { window.__api.CAM.pitch = 0.2; });
    if (s.under) fails.push('Space did not bring him up (sub ' + r2(s.sub) + ')');
    // 4. moving water moves him; holding on to the wall resists it
    await p.evaluate(() => { window.__sw.pin = null; window.__sw.pinZ = null; });
    let held = null, d0 = 0, d1 = 0, d2 = 0;
    const clear = (x) => p.evaluate((x) => { window.__G().ents.forEach((e) => { if (e.deck === 'D' && Math.abs(e.x - x) < 7) { e.x = x < 60 ? 80 : 10; e.trail.length = 0; } }); }, x); // nobody close by to grab instead of the wall
    await FLOOD.tp(p, 40, 10, 'D'); await floodAt('D', 40, 2.1); await calm(); await clear(40); await gw(2.2);
    { let a = (await S()).x; await gw(1.5); const c = (await S()).x; d0 = c - a; await p.evaluate(() => window.__swim.testFlow([1.5, 0])); await gw(1.5); a = (await S()).x; d1 = a - c; }
    // (a door he could work, a trunk he could shove: by those E does that instead, so look along the corridor for bare wall)
    for (const x of [40, 44, 36, 31, 27, 52, 23]) {
      await FLOOD.tp(p, x, 9.42, 'D'); await floodAt('D', x, 2.1, 9.42); await calm(); await clear(x); await gw(0.6); if (!(await S()).canHold) continue;
      await p.keyboard.down('e'); await gw(0.4); s = await S(); held = s.holdOn; const a = s.x; await gw(1.5); s = await S(); d2 = s.x - a; held = held && s.holdOn; await p.keyboard.up('e'); if (held) break;
    }
    await p.evaluate(() => window.__swim.testFlow(null));
    if (!(d1 - d0 > 1.2)) fails.push('a current does not carry him (' + r2(d1) + ' against ' + r2(d0) + ' without it)');
    if (!held) fails.push('could not hold on by the wall'); else if (!(Math.abs(d2) < Math.abs(d1) * 0.35)) fails.push('holding on does not resist the current (' + r2(d2) + ' of ' + r2(d1) + ')');
    // 5. climbing out: he swims to a stair, his feet find it and he walks up out of the water without a jump
    const w = (await p.evaluate(() => window.__swim.wells())).find((q) => q.id === 'S-3');
    await FLOOD.tp(p, w.x0 - 1.2, (w.z0 + w.zc) / 2, 'D'); await floodAt('D', w.x0 - 1.2, 2.3, (w.z0 + w.zc) / 2); await calm(); await p.evaluate(() => { window.__api.CAM.yaw = Math.PI / 2; }); await gw(1.2);
    const pre = await S(); await p.evaluate(() => { const R = window.__sw; R.dy = 0; R.y = null; R.track = true; window.__G().speed = 1; }); // one step a frame, so a jump is a jump
    await p.keyboard.down('w'); for (let i = 0; i < 14; i++) { await calm(); await gw(0.5); s = await S(); if (!s.afloat && s.rootY > pre.rootY + 0.35) break; } await p.keyboard.up('w');
    const dy = await p.evaluate(() => { const R = window.__sw; R.track = false; window.__G().speed = 5; return R.dy; });
    if (!pre.afloat) fails.push('not afloat at the foot of the stair (' + pre.band + ') ' + JSON.stringify(pre) + JSON.stringify(await p.evaluate(() => { const E = window.__api.E || window.__G().E || {}; return [E.x, E.z, E.deck, window.__G().t]; })) + JSON.stringify(w));
    if (s.afloat || !(s.rootY > pre.rootY + 0.35)) fails.push('did not climb out onto the stair (' + s.band + ', y ' + r2(pre.rootY) + ' to ' + r2(s.rootY) + ', x ' + r2(s.x) + ')');
    if (!(dy < 0.12)) fails.push('his body jumps on the way out (' + r2(dy) + ' in one frame)');
    // 6. water to the ceiling: no air, he is under whatever he does, and the lens is under with him and below the ceiling
    //    (unless he has found one of the night's air pockets: there he can breathe, and the test moves on to a spot without one)
    await p.evaluate(() => { const R = window.__sw; window.__G().t = R.tPin = 460; R.tPrev = null; });
    for (const x of [40, 33, 26, 54]) {
      await FLOOD.tp(p, x, 10, 'D'); await calm(); await gw(2.5); s = await S();
      if (s.air) { if (s.under) fails.push('under water in an air pocket'); continue; }
      if (!s.under || !s.forced) fails.push('breathing with the water at the ceiling (gap ' + r2(s.gap) + ')');
      if (!s.camUnder || !(s.camY < 1.75) || !(s.breath < 0.9)) fails.push('ceiling: lens ' + r2(s.camY) + ', breath ' + r2(s.breath));
      break;
    }
    if (fails.length) return fails.join(', ');
    return p.errs.length ? p.errs[0] : true;
  }],
  ['ship fabric: every deck is dressed, the pieces are baked, nothing stands where people walk, signs share one sheet, fine detail leaves on Low', async (b) => {
    const p = await page(b, 'flood-test.html', { viewport: { width: 960, height: 540 } }); await FLOOD.start(p); await wait(p, 1500); const J = JSON.stringify;
    if (!(await p.evaluate(() => !!(window.__fab && window.__bake)))) return 'no window.__fab';
    for (const dk of ['E', 'D', 'C', 'B', 'A']) { await FLOOD.tp(p, dk === 'E' ? 30 : 45, 10, dk); await wait(p, 900); }
    const s = await p.evaluate(() => window.__fab.stats());
    if (s.collAdded !== 0) return 'the dressing added ' + s.collAdded + ' colliders';
    if (s.texKB > 1536) return 'the sign sheet is over the 1.5 MB texture budget: ' + s.texKB + ' KB';
    if (!(s.brass >= 3)) return 'brass is not patched ' + J(s.brass);
    const need = { A: 400, B: 150, C: 150, D: 150, E: 200 };
    for (const dk of ['E', 'D', 'C', 'B', 'A']) { const d = s.decks[dk];
      if (!(d.base >= need[dk])) return 'deck ' + dk + ' has too little dressing ' + J(d);
      if (!(d.signs >= 8 && d.signMesh)) return 'deck ' + dk + ' has no signs ' + J(d);
      if (d.baked < d.base * 0.97) return 'deck ' + dk + ': dressing left out of the bake ' + J(d);
      if (d.tris + d.fineTris > 15000) return 'deck ' + dk + ': over the 15k triangle budget ' + J(d);
      if (d.ownBatches > 2) return 'deck ' + dk + ': the dressing made ' + d.ownBatches + ' draw calls of its own (it should ride in batches already drawn) ' + J(d);
      if (d.fineOn) return 'deck ' + dk + ': fine detail is drawn on the Low tier'; }
    const bad = await p.evaluate(() => window.__fab.intrusions()); if (bad.length) return bad.length + ' pieces stand in a corridor or doorway, first: ' + J(bad[0]);
    // fixed views with the people hidden: the ship alone stays inside its draw-call and triangle budget
    const view = (x, z, dk, yaw) => p.evaluate(([x, z, dk, yaw]) => new Promise((res) => { const G = window.__G(), D = window.__DECKS, E = G.ezra; if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); window.__api.showDeck(dk); } E.x = x; E.z = z; G.trail.length = 0; window.__api.CAM.yaw = yaw; window.__api.CAM.pitch = 0.2;
      setTimeout(() => { const R = window.__R, auto = R.info.autoReset; R.info.autoReset = true; const ppl = G.ents.map((e) => e.m.root).concat([E.m.root]), was = ppl.map((o) => o.visible); ppl.forEach((o) => { o.visible = false; });
        R.setRenderTarget(null); R.render(window.__scene, window.__cam); const out = [R.info.render.calls, R.info.render.triangles]; ppl.forEach((o, i) => { o.visible = was[i]; }); R.info.autoReset = auto; res(out); }, 1600); }), [x, z, dk, yaw]);
    const H = Math.PI / 2, budget = [['A boat deck', 45, 10, 'A', H, 125, 62000], ['E engine', 20, 10, 'E', H, 250, 62000], ['C corridor, along', 20, 10, 'C', -H, 300, 96000]];
    for (const v of budget) { const r = await view(v[1], v[2], v[3], v[4]); if (r[0] > v[5] || r[1] > v[6]) return v[0] + ': ' + r[0] + ' draw calls, ' + r[1] + ' triangles (budget ' + v[5] + ' / ' + v[6] + ')'; }
    // Medium and up draw the fine pieces (one mesh a deck); back on Low they are gone again
    await p.evaluate(() => window.NH_GFX.set('2')); await FLOOD.tp(p, 20, 10, 'C'); await wait(p, 1200);
    const hi = await p.evaluate(() => window.__fab.stats().decks.C); if (!(hi.fineOn && hi.fine > 60)) return 'no fine detail on the High tier ' + J(hi);
    await p.evaluate(() => window.NH_GFX.set('0')); await wait(p, 800);
    if (await p.evaluate(() => window.__fab.stats().decks.C.fineOn)) return 'fine detail stayed on after dropping to Low';
    const errs = p.errs.filter((e) => !/favicon|net::ERR/.test(e)); return errs.length ? 'errors: ' + errs[0].slice(0, 300) : true;
  }],
  ['the night III: kinds of night, tension and release, rockets, steam, the dark rising, the slide, a fouled boat, the account', async (b) => {
    // a test night stays plain: no kind, no new pieces, the planner off
    let p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '' } }); await FLOOD.start(p);
    const calm = await p.evaluate(() => { const N = window.__night, s = N.state(); return N.kind() === 'plain' && N.pieces().length === 0 && !!s && !s.on && s.quiets === 0 && s.fills === 0; });
    if (!calm) return 'a test night is not plain, with the planner off';
    // steam across the way out
    await FLOOD.tp(p, 30, 10, 'C'); await wait(p, 600);
    if (!(await p.evaluate(() => window.__night.piece('steam')))) return 'the steam burst did not start';
    await p.waitForFunction(() => window.__look.state().dark >= 3, null, { timeout: 40000 }).catch(() => {});
    const st = await p.evaluate(() => ({ s: window.__night.state().steam, look: window.__look.state() }));
    if (!st.s || st.s.dk !== 'C' || st.look.srcs < 1 || st.look.dark < 3) return 'no steam in the corridor ' + JSON.stringify(st);
    // the planner: a big beat raises the tension, holds the director back, and leaves a named line on the timeline
    await p.evaluate(() => { window.__night.plannerOn(true); window.__api.spectacle('any'); }); await p.waitForFunction(() => window.__night.timeline().some((l) => /^dir:/.test(l.k)), null, { timeout: 40000 }).catch(() => {});
    const pl = await p.evaluate(() => { const s = window.__night.state(), T = window.__night.timeline(); return { hold: s.hold, tension: s.tension, cd: window.__api.DIR().cd, big: T.filter((l) => l.big).map((l) => l.k) }; });
    if (!(pl.hold > 5) || !(pl.tension > 0.2) || !(pl.cd >= pl.hold - 1) || !pl.big.some((k) => /^dir:/.test(k))) return 'a big beat did not start a held breath ' + JSON.stringify(pl);
    const q = await p.evaluate(() => [window.__night.quiet('settle'), window.__night.timeline().slice(-1)[0].k]);
    if (q[0] !== 'settle' || q[1] !== 'quiet:settle') return 'the quiet moment did not play ' + q;
    await p.evaluate(() => window.__night.plannerOn(false));
    // once she is listing, everything loose goes across the deck
    await p.evaluate(() => { window.__G().t = 262; }); await FLOOD.tp(p, 50, 6, 'B'); await wait(p, 500);
    const z0 = await p.evaluate(() => window.__G().ezra.z);
    if (!(await p.evaluate(() => window.__night.piece('slide')))) return 'the slide did not start';
    await p.waitForFunction((z) => window.__G().ezra.z > z + 0.25, z0, { timeout: 40000 }).catch(() => {});
    const sl = await p.evaluate(() => ({ z: window.__G().ezra.z, tl: window.__night.timeline().some((l) => l.k === 'slide' && l.big) }));
    if (!(sl.z > z0 + 0.25) || !sl.tl) return 'the slide did not carry Ezra to the low side ' + JSON.stringify([z0, sl]);
    // the engines stop, once
    const eng = await p.evaluate(() => { const N = window.__night; N.plan().engAt = 0; return [N.quiet('engines'), N.state().engStopped, N.quiet('engines')]; });
    if (eng[0] !== 'engines' || !eng[1] || eng[2] !== null) return 'the engines did not stop exactly once ' + eng;
    // rockets over the boat deck
    await FLOOD.tp(p, 50, 10, 'A'); await wait(p, 500); await p.evaluate(() => window.__night.piece('flares'));
    await p.waitForFunction(() => window.__night.state().flare > 0.5, null, { timeout: 30000 }).catch(() => {});
    const fl = await p.evaluate(() => ({ s: window.__night.state(), glow: window.__look.state().glow })); if (!(fl.s.flare > 0.3) || !(fl.s.hemi > 0.6) || !(fl.glow > 3)) return 'the rocket did not light the deck ' + JSON.stringify([fl.s.flare, fl.s.hemi, fl.glow]);
    // a boat fouled in its falls: nobody can board it until the fall is cleared
    const fo = await p.evaluate(() => { const N = window.__night, ok = N.piece('foul'), name = N.state().foul, b0 = window.__api.boats().filter((x) => x.name === name)[0]; return { ok, name, seats0: b0 && b0.seats }; });
    if (!fo.ok || !fo.name || fo.seats0 !== 0) return 'no boat hung up in its falls ' + JSON.stringify(fo);
    const fr = await p.evaluate((name) => { const N = window.__night; N.freeFoul(); const b1 = window.__api.boats().filter((x) => x.name === name)[0]; return { seats: b1.seats, foul: N.state().foul, text: N.timeline().filter((l) => l.k === 'foul').map((l) => l.text).join(' ') }; }, fo.name);
    if (!(fr.seats > 1) || fr.foul || !/You cleared/.test(fr.text)) return 'clearing the fall did not free the boat ' + JSON.stringify(fr);
    // the account, on the end sheet and on the sheet you get when the water takes you
    const sh = await p.evaluate(() => [window.__night.sheet(), window.__night.death()]);
    if (!/The night<\/h3>/.test(sh[0]) || !/Distress rockets/.test(sh[0]) || !/The man who did this/.test(sh[0]) || !/of the six boats/.test(sh[0])) return 'the end sheet does not tell the night ' + sh[0].slice(0, 300);
    if (!/as far as you got/.test(sh[1]) || !/The man who did this/.test(sh[1])) return 'the death sheet has no account of the night or of the man';
    if (p.errs.length) return p.errs[0]; await p.close();
    // a night in the dark: the kind is rolled into the systems, and the lights die from the bottom deck up
    p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '', 'nh.testKind': 'dark', 'nh.testPieces3': 'darkRise', 'nh.testPlan': '1' } }); await FLOOD.start(p);
    const dk = await p.evaluate(() => { const N = window.__night, R = window.__api.RUN(); window.__dkT = {}; window.__dkIv = setInterval(() => { ['E', 'D', 'C', 'B'].forEach((k) => { if (window.__DECKS[k].powerOut && !window.__dkT[k]) window.__dkT[k] = performance.now(); }); }, 100); return { kind: N.kind(), on: N.state().on, p3: N.pieces().map((x) => x.k), powerAt: R.powerAt, panel: R.pieces2.some((x) => x.k === 'powerRoom') }; });
    if (dk.kind !== 'dark' || !dk.on || dk.p3.join() !== 'darkRise' || !(dk.powerAt < 180 + 100) || !dk.panel) return 'the dark night was not rolled into the systems ' + JSON.stringify(dk);
    for (let i = 0; i < 60 && !(await p.evaluate(() => ['E', 'D', 'C', 'B'].every((k) => window.__DECKS[k].powerOut))); i++) { await p.evaluate(() => window.__api.ff(2)); await wait(p, 500); }
    const dr = await p.evaluate(() => { clearInterval(window.__dkIv); return { t: window.__dkT, tl: window.__night.timeline().map((l) => l.k), sheet: window.__night.sheet() }; });
    if (!(dr.t.E && dr.t.B) || !(dr.t.E < dr.t.B)) return 'the decks did not go dark from the bottom up ' + JSON.stringify(dr.t);
    if (dr.tl.indexOf('darkRise') < 0 || !/A night in the dark/.test(dr.sheet)) return 'the dark night is not on the timeline or the sheet ' + dr.tl;
    if (p.errs.length) return p.errs[0]; await p.close();
    // a night of the list: past twelve degrees the port boats cannot be lowered, and the starboard boats take more
    p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '', 'nh.testKind': 'list' } }); await FLOOD.start(p);
    const l0 = await p.evaluate(() => ({ kind: window.__night.kind(), listK: window.__api.RUN().listK, hung: window.__night.state().hung }));
    if (l0.kind !== 'list' || !(l0.listK > 1.2) || l0.hung) return 'the list night was not rolled ' + JSON.stringify(l0);
    await p.evaluate(() => { window.__G().t = 252; }); await p.waitForFunction(() => window.__night.state().hung, null, { timeout: 30000 }).catch(() => {});
    const l1 = await p.evaluate(() => ({ hung: window.__night.state().hung, boats: window.__api.boats().map((x) => x.seats), sheet: window.__night.sheet() }));
    if (!l1.hung || l1.hung.indexOf('Lifeboat 4') < 0 || l1.boats[3] !== 0 || !(l1.boats[2] >= 5) || !/could not be lowered/.test(l1.sheet)) return 'the port boats were not lost to the list ' + JSON.stringify([l1.hung, l1.boats]);
    return p.errs.length ? p.errs[0] : true;
  }],
  ['the flood: water pools low, doors hold it, it falls down stairwells, flows downhill, follows the night\'s curve, and trims the ship', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '' } }); await FLOOD.start(p); await wait(p, 600);
    const J = JSON.stringify, ev = (f, a) => p.evaluate(f, a);
    if (!(await ev(() => !!(window.__flood && window.__flood.state().live && typeof window.flowAt === 'function' && typeof window.floodHot === 'function')))) return 'the flood model is not running';
    const setT = async (t) => { await ev((t) => { const G = window.__G(); G.t = t; G.breath = 1; window.__api.RUN().breach2 = null; window.__flood.snap(); }, t); await wait(p, 500); };
    // settled in open space the model is the old curve: the corridor centre line reads the same with and without z
    await setT(330); await FLOOD.tp(p, 20, 10, 'C');
    const eq = await ev(() => { const G = window.__G(), o = []; for (const x of [44, 52, 60, 70]) o.push([x, +window.__api.depthAt('C', x, G.t, 10).toFixed(3), +window.__api.depth('C', x, G.t).toFixed(3)]); return o; });
    if (!eq.every((q) => Math.abs(q[1] - q[2]) < 0.12)) return 'settled water does not match the night\'s curve on the centre line ' + J(eq);
    // the list: deeper to starboard, and the low side is wet ahead of the centre-line front while the high side is dry
    const li = await ev(() => { const G = window.__G(), f = window.__flood, t = G.t; let xf = 0; for (let x = 80; x > 12; x -= 1) if (window.__api.depth('C', x, t) <= 0) { xf = x; break; }
      return { xf, lo: f.level('C', 60.5, 15.5), hi: f.level('C', 60.5, 4.5), aheadLo: f.level('C', xf - 2.5, 16.5), aheadMid: f.level('C', xf - 2.5, 10), aheadHi: f.level('C', xf - 2.5, 3.5), list: f.state().list }; });
    if (!(li.lo > li.hi + 0.5)) return 'water is not deeper on the low side of a listing deck ' + J(li);
    if (!(li.aheadLo > 0.1 && li.aheadHi === 0 && li.aheadMid < li.aheadLo)) return 'the low side does not flood first ' + J(li);
    const cells = await ev(() => { const c = window.__flood.cells('C'); return { n: c.h.length, wet: c.h.filter((h) => h > 0.01).length, open: c.open.filter(Boolean).length }; });
    if (!(cells.n === 1840 && cells.wet > 100 && cells.wet < cells.open)) return 'per-cell levels look wrong ' + J(cells);
    // a shut cabin door holds the corridor back; opened, the corridor drops, the room fills through the doorway, and they level out
    await setT(430);
    const cd = await ev(() => { const W = window.__api.WX(), f = window.__flood; let bi = -1, bv = 0; W.doors.forEach((d, i) => { if (d.open || !d.pool) return; const v = f.level('C', d.dr.x, d.dr.z - d.dr.inward * 0.8); if (v > bv) { bv = v; bi = i; } }); const d = W.doors[bi]; return d && { i: bi, rect: d.rect, door: d.dr }; }); if (!cd) return 'no held cabin tonight';
    const lv = () => ev((c) => { const f = window.__flood, cx = (c.rect[0] + c.rect[2]) / 2, cz = (c.rect[1] + c.rect[3]) / 2, fl = f.flow('C', c.door.x, c.door.z + c.door.inward * 0.6), mid = f.flow('C', cx, cz + c.door.inward * 2);
      return { hin: f.level('C', cx, cz) - f.sea('C', cx, cz), hout: f.level('C', c.door.x, c.door.z - c.door.inward * 0.8) - f.sea('C', c.door.x, c.door.z - c.door.inward * 0.8), in: f.level('C', cx, cz), near: f.level('C', c.door.x, c.door.z + c.door.inward * 1.5), out: f.level('C', c.door.x, c.door.z - c.door.inward * 0.8), inward: fl[1] * c.door.inward, mid: Math.hypot(mid[0], mid[1]), hot: f.hot('C').filter((h) => h.kind === 'door' && Math.abs(h.x - c.door.x) < 1.6 && Math.abs(h.z - c.door.z) < 0.6).map((h) => h.speed) }; }, cd);
    const h0 = await lv(); if (!(h0.in === 0 && h0.out > 1.2)) return 'the shut door is not holding a head of water ' + J(h0);
    await ev((i) => { window.__G().running = false; window.__flood.burst(i); window.__flood.run(2); }, cd.i); const h1 = await lv();
    if (!(h1.near > 0.05 && h1.out < h0.out - 0.1)) return 'opening the door did not let the corridor into the room ' + J([h0, h1]);
    if (!(h1.inward > 1 && h1.hot.length && Math.max.apply(null, h1.hot) > h1.mid)) return 'the flow is not fastest through the doorway, into the room ' + J(h1);
    await ev(() => window.__flood.run(25)); const h2 = await lv(); if (!(Math.abs(h2.hin - h2.hout) < 0.3 && Math.abs(h2.hin) < 0.4 && h2.in > 0.3)) return 'room and corridor did not level out ' + J(h2);
    // a mound of water runs away downhill on both sides
    await ev(() => { window.__G().running = true; }); await setT(250);
    const fd = await ev(() => { const f = window.__flood; window.__G().running = false; f.pour('D', 26, 9, 29, 11, 1.6, 0.6); f.run(1.0); const a = f.flow('D', 24.5, 10), c = f.flow('D', 30.5, 10); return { left: a[0], right: c[0] }; });
    if (!(fd.left < -0.15 && fd.right > 0.15)) return 'water does not run away from a mound ' + J(fd);
    // water at a stair mouth on a dry deck goes down the stairwell to the deck below
    await ev(() => { window.__G().running = true; }); await setT(200);
    const st = await ev(() => { const f = window.__flood; window.__G().running = false; const d0 = f.level('D', 22.5, 14.5), v0 = f.state().decks.D.vol; f.pour('C', 21, 13, 23, 15, 1.0, 2.5, true); f.run(3); const hot = f.hot('C').filter((h) => h.kind === 'stair' || h.kind === 'fall').length;
      return { d0, d1: f.level('D', 22.5, 14.5), v0, v1: f.state().decks.D.vol, hot, c: f.level('C', 22.5, 14.5) }; });
    if (!(st.d0 === 0 && st.d1 > 0.03 && st.v1 > st.v0 + 1 && st.hot > 0)) return 'water did not go down the stairwell to the deck below ' + J(st);
    // the sheet: one mesh per deck, drawn from the model; the old pool meshes are not drawn
    await ev(() => { window.__G().running = true; }); await setT(340); await FLOOD.tp(p, 50, 10, 'C'); await wait(p, 1500);
    const sh = await ev(() => { const W = window.__DECKS.C.water, P = window.__api.WX().pools; return { vis: W.visible, tris: W.geometry.drawRange.count / 3, pools: P.filter((q) => q.mesh && q.mesh.visible).length, shader: !!W.material.isShaderMaterial }; });
    if (!(sh.vis && sh.shader && sh.tris > 300 && sh.tris < 3200 && sh.pools === 0)) return 'the deck sheet is not drawn from the model ' + J(sh);
    await ev(() => window.__flood.debug(true)); await p.waitForFunction(() => { const m = window.__flood.FL.dbgM; return !!(m && m.parent); }, null, { timeout: 15000 }).catch(() => {}); const dbg = await ev(() => { const m = window.__flood.FL.dbgM, on = !!(m && m.parent); window.__flood.debug(false); return on; }); if (!dbg) return 'the debug overlay did not appear';
    // trim and list grow as she floods
    const att = async (t) => { await setT(t); await wait(p, 900); return ev(() => { const pv = window.__DECKS.C.group.parent.parent; return [Math.abs(pv.rotation.z), Math.abs(pv.rotation.x)]; }); };
    const a1 = await att(230), a2 = await att(380), a3 = await att(462);
    if (!(a1[0] > 0.01 && a2[0] > a1[0] * 1.3 && a3[0] > a2[0] * 2.5 && a2[1] > a1[1])) return 'trim and list do not grow with the flood ' + J([a1, a2, a3]);
    // depthAt stays cheap
    const cost = await ev(() => window.__flood.cost(150000)); if (!(cost.nsModel < cost.nsOld * 2.5 + 400)) return 'depthAt got slow ' + J(cost);
    // the whole night, model alone: the water aboard follows the sea's curve
    const night = await ev(() => { const G = window.__G(), f = window.__flood; G.running = false; G.t = 180; f.snap(); const out = []; for (let k = 0; k < 14; k++) { f.advance(30, 0.65); const s = f.state(); let V = 0, S = 0, mx = 0; for (const d in s.decks) { V += s.decks[d].vol; S += s.decks[d].sea; mx = Math.max(mx, s.decks[d].maxSpeed); } out.push([Math.round(G.t), +(V / S).toFixed(3), mx]); } return out; });
    if (!night.every((q) => q[1] > 0.86 && q[1] < 1.08 && q[2] < 9)) return 'the water aboard does not follow the night\'s curve ' + J(night);
    if (!(night[night.length - 1][0] > 440)) return 'the fast night did not reach the end ' + J(night[night.length - 1]);
    return p.errs.length ? p.errs[0] : true;
  }],
  ['the rooms: every named room is dressed for its work, one decal mesh a deck, seeded, the night has left its marks, nothing collides or blocks a passage', async (b) => {
    const p = await page(b, 'flood-test.html', { viewport: { width: 960, height: 540 } }); await FLOOD.start(p); await wait(p, 1200); const J = JSON.stringify;
    if (!(await p.evaluate(() => !!(window.__rooms && window.__fab)))) return 'no window.__rooms';
    for (const dk of ['E', 'D', 'C', 'B', 'A']) { await FLOOD.tp(p, dk === 'E' ? 30 : 45, 10, dk); await wait(p, 700); }
    const s = await p.evaluate(() => window.__rooms.stats());
    if (s.seed !== 4242) return 'a test night should always get the same rooms (seed 4242), got ' + s.seed;
    if (s.collAdded !== 0) return 'the rooms added ' + s.collAdded + ' colliders';
    if (s.texKB > 1536) return 'the rooms sheet is over the 1.5 MB texture budget: ' + s.texKB + ' KB';
    if (s.skipped.length) return 'pieces lost to doorways on the test night ' + J(s.skipped);
    const need = { 'A-BRIDGE': 40, 'A-GREEN': 50, 'B-REG': 25, 'B-GAL': 50, 'B-DINE': 60, 'B-BAR': 40, 'C-SCHOOL': 60, 'C-LAUN': 35, 'C-INF': 40, 'D-BAG': 25, 'D-WASH': 35, 'E-STORE': 20, 'B-COLD': 12, 'B-TOOL': 8 };
    for (const id in need) if (!(s.rooms[id] >= need[id])) return id + ' is hardly dressed: ' + s.rooms[id] + ' pieces, want ' + need[id];
    for (const dk of ['A', 'B', 'C', 'D', 'E']) if (!(s.decals[dk] > 0 && s.mesh[dk])) return 'deck ' + dk + ' has no decal mesh ' + J(s.decals);
    if (!(s.night.length >= 6 && s.night.length <= 30)) return 'the night left ' + s.night.length + ' marks (want a few, not everywhere) ' + J(s.night);
    for (const w of ['tray', 'lifejacket', 'shoe', 'footprints', 'lamplight']) if (!s.night.some((n) => n.includes(w))) return 'no ' + w + ' tonight ' + J(s.night);
    // seeded: the same seed gives the same night, another seed a different one
    const pl = await p.evaluate(() => [7, 7, 8, 4242, undefined].map((sd) => JSON.stringify(window.__rooms.plan(sd))));
    if (pl[0] !== pl[1]) return 'the same seed gave two different plans'; if (pl[0] === pl[2]) return 'two seeds gave the same plan'; if (pl[3] !== pl[4]) return 'the plan in use is not the seed\'s plan';
    // the scene itself: one decal mesh a deck sharing one sheet, inside the hull; fine detail off on Low; the fabric rules still hold
    const g = await p.evaluate(() => { const out = { n: 0, maps: {}, bad: [], tris: 0 }; for (const k of 'ABCDE') window.__DECKS[k].group.traverse((o) => { if (o.name !== 'roomDecals') return; out.n++; out.maps[o.material.map.uuid] = 1; out.tris += o.geometry.index.count / 3; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (bb.min.x < 2 || bb.max.x > 92 || bb.min.z < 0.4 || bb.max.z > 19.6 || bb.min.y < 0 || bb.max.y > 3) out.bad.push(k); });
      const f = window.__fab.stats(); out.fine = Object.keys(f.decks).map((k) => f.decks[k].fineOn); out.own = Object.keys(f.decks).map((k) => f.decks[k].ownBatches); out.tot = Object.keys(f.decks).map((k) => f.decks[k].tris + f.decks[k].fineTris); out.intr = window.__fab.intrusions().length; out.unbaked = Object.keys(f.decks).filter((k) => f.decks[k].baked < f.decks[k].base * 0.97); return out; });
    if (g.n !== 5 || Object.keys(g.maps).length !== 1) return 'want one decal mesh a deck on one sheet ' + J(g);
    if (g.bad.length) return 'decals outside the hull on deck ' + g.bad.join(',');
    if (g.tris > 1500) return 'the decals are ' + g.tris + ' triangles (they are drawn on every tier: keep them under 1500)';
    if (g.fine.some(Boolean)) return 'fine detail is drawn on the Low tier'; if (g.intr) return g.intr + ' pieces stand in a passage or a doorway'; if (g.unbaked.length) return 'room pieces left out of the bake on ' + g.unbaked.join(',');
    if (g.own.some((n) => n > 2)) return 'the rooms made draw calls of their own ' + J(g.own); if (g.tot.some((n) => n > 15000)) return 'a deck is over the 15k dressing budget ' + J(g.tot);
    return p.errs.length ? p.errs[0] : true;
  }],
  ['the last act: the sea takes the boat deck, loose things slide to the low side and are put back, the plunge keeps the sea and the attitude', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testLast': '1' } }); await FLOOD.start(p); await wait(p, 600);
    const J = JSON.stringify, ev = (f, a) => p.evaluate(f, a), LAs = () => ev(() => window.__lastact.state());
    if (!(await ev(() => !!window.__lastact))) return 'no last act hook';
    const setT = (t) => ev((t) => { const G = window.__G(); G.t = t; G.breath = 1; G.warm = 1; }, t);
    const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t0 > ms) return null; await wait(p, 400); } };
    const collN = () => ev(() => 'ABCDE'.split('').map((k) => window.__DECKS[k].coll.length).join()); // (the night's own events add to G.extra; the deck's colliders are what this must not touch)
    // loose things: the dining hall on a listing deck, before the water gets there
    const coll0 = await collN();
    await FLOOD.tp(p, 33, 10, 'B'); await setT(340); await wait(p, 800);
    const s0 = await LAs(); if (!(s0.act && s0.src > 40)) return 'nothing aboard is marked loose ' + J({ act: s0.act, src: s0.src });
    await ev(() => window.__lastact.burst(7));
    const s1 = await until(async () => { const s = await LAs(); return (s.bodies.filter((q) => q.dk === 'B' && q.dz > 0.4).length >= 2 || s.stats.afloat + s.stats.smashed >= 2) && s.stats.released >= 3 ? s : null; }, 40000);
    if (!s1) return 'loose things did not let go and slide to the low side ' + J(await LAs());
    if (!((s1.live.B || 0) <= s1.cap)) return 'more loose things than the cap ' + J(s1.live);
    if (!(s1.hid >= s1.stats.released)) return 'the pieces that went loose were not taken out of the baked deck ' + J([s1.hid, s1.stats]);
    if ((await collN()) !== coll0) return 'loose things added colliders ' + coll0 + ' -> ' + (await collN());
    // a new game puts them back
    await ev(() => { window.__api.newGame(); window.__api.start(); }); await wait(p, 1200);
    const s2 = await LAs(); if (s2.hid || s2.bodies.length || s2.carved || s2.stats.released) return 'a new game did not put the loose things back ' + J([s2.hid, s2.bodies.length, s2.carved]);
    // the boat deck: early the sea is below it, late it has the low end and the high end stands clear
    await FLOOD.tp(p, 30, 6, 'A'); await setT(300);
    const a1 = await until(async () => { const s = await LAs(); return s.sea != null && s.calm === 1 && Math.abs(s.sea - s.seaY) < 1e-6 && s.rollK > 0.2 ? s : null; }, 15000);
    if (!a1) return 'the sea is not drawn against the boat deck, or the camera does not lean with it ' + J(await LAs());
    await wait(p, 3000); const a2 = await LAs(); if (!(a2.under < 0.05)) return 'the sea is over the boat deck too early ' + J([a2.under, a2.sea, a2.deckLo]);
    await setT(456); let a3 = null; // (the sea eases to its level over a few seconds of frames)
    await until(async () => { a3 = await LAs(); return a3.under > 0.25 && a3.under < 0.9 && a3.deckHi - a3.sea > 3 && a3.sea - a3.deckLo > 3 && a3.sea > a2.sea + 1; }, 60000);
    if (!(a3.under > 0.25 && a3.under < 0.9 && a3.deckHi - a3.sea > 3 && a3.sea - a3.deckLo > 3 && a3.sea > a2.sea + 1)) return 'late on, the sea has not taken the low end with the high end clear ' + J([a3.under, a3.sea, a3.deckLo, a3.deckHi, a2.sea]);
    // a beat of the last act
    const bt = await ev(() => { const G = window.__G(); G.shake = 0; window.__lastact.beat('groan'); const P = window.__lastact.plan(); return [G.shake, Array.isArray(P.q), window.__lastact.state().stats.beats.join()]; });
    if (!(bt[0] > 0.5 && bt[1] && bt[2] === 'groan')) return 'a last-act beat did nothing ' + J(bt);
    // the plunge goes on from the attitude and the sea of the last frame
    await setT(469.5); await wait(p, 300); let pre = await LAs();
    const c0 = await until(async () => { const s = await LAs(), c = await ev(() => { const G = window.__G(); return G.cine && G.cine.kind === 'plunge' ? G.cine.t : null; }); if (c == null) { pre = s; return null; } return [c, s]; }, 40000);
    if (!c0) return 'she did not plunge';
    if (!(c0[0] < 1.2 && Math.abs(c0[1].rz - pre.rz) < 0.04 && Math.abs(c0[1].rx - pre.rx) < 0.01 && Math.abs(c0[1].seaY - pre.sea) < 0.4 && c0[1].py === 0)) return 'the plunge does not start from the last frame ' + J([c0[0], pre.rz, c0[1].rz, pre.sea, c0[1].seaY, c0[1].py]);
    const c1 = await until(async () => { const c = await ev(() => { const G = window.__G(); return G.cine ? G.cine.t : 99; }); return c > 5.2 ? [c, await LAs()] : null; }, 150000); // (the cutscene runs at the frame rate: slow on a loaded machine)
    if (!c1 || c1[0] > 9.5) return 'the plunge did not play ' + J(c1 && c1[0]);
    if (!(Math.abs(c1[1].seaY - c0[1].seaY) < 0.05 && Math.abs(c1[1].rz) > Math.abs(c0[1].rz) + 0.1 && c1[1].py < 0)) return 'in the plunge the sea was reset or she did not go down through it ' + J([c0[1].seaY, c1[1].seaY, c0[1].rz, c1[1].rz, c1[1].py]);
    // and the end screen still comes
    const end = await until(() => ev(() => !window.__G().cine && !document.getElementById('result').hidden), 150000);
    if (!end) return 'no end screen after the plunge';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['the water\'s look: cells share their corners, a soft edge, flow carried to the sheet, a step only where a door holds, a sheet down the stair, portholes, every tier', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '' } }); await FLOOD.start(p); await wait(p, 600);
    const J = JSON.stringify, ev = (f, a) => p.evaluate(f, a);
    const frames = (n) => ev((n) => new Promise((r) => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
    if (!(await ev(() => !!(window.__wl && window.__flood && window.__flood.state().live)))) return 'the water look hook or the flood model is missing';
    const setT = async (t) => { await ev((t) => { const G = window.__G(); G.t = t; G.breath = 1; G.warm = 1; window.__api.RUN().breach2 = null; window.__flood.snap(); }, t); await wait(p, 400); };
    // a part-flooded cabin deck, left to settle: the sheet is drawn by the new shader, cells that join agree on every corner they share, and the edge of the water is a fade, not a cell's side
    await setT(340); await FLOOD.tp(p, 50, 10, 'C'); await frames(6); await ev(() => { window.__G().running = false; }); await frames(14);
    const s0 = await ev(() => ({ st: window.__wl.state(), seams: window.__wl.seams('C'), tris: window.__DECKS.C.water.geometry.drawRange.count / 3 }));
    if (!(s0.st.on && s0.st.ok && s0.st.shader && s0.st.corners && !s0.st.fails.length)) return 'the water look is not running ' + J(s0.st);
    if (!(s0.seams.joined > 300 && s0.seams.bad <= s0.seams.joined * 0.02)) return 'joined cells disagree about their shared corners ' + J(s0.seams);
    if (!(s0.st.soft > 5 && s0.st.soft < s0.st.cells * 0.5 && s0.tris === s0.st.cells * 2)) return 'the water\'s edge is not a soft band of cells ' + J(s0);
    // a shut cabin door with the corridor deep against it: water outside, nothing drawn inside (the step is real, so it is kept)
    await ev(() => { window.__G().running = true; }); await setT(430);
    const cd = await ev(() => { const W = window.__api.WX(), f = window.__flood; let bi = -1, bv = 0; W.doors.forEach((d, i) => { if (d.open || !d.pool) return; const v = f.level('C', d.dr.x, d.dr.z - d.dr.inward * 0.8); if (v > bv) { bv = v; bi = i; } }); const d = W.doors[bi]; return d && { i: bi, rect: d.rect, door: d.dr }; }); if (!cd) return 'no held cabin tonight';
    await FLOOD.tp(p, cd.door.x, 10, 'C'); await frames(10);
    const hd = await ev((c) => { const w = window.__wl; return { inside: w.cell('C', (c.rect[0] + c.rect[2]) / 2, (c.rect[1] + c.rect[3]) / 2), outside: w.cell('C', c.door.x, c.door.z - c.door.inward * 0.8) }; }, cd);
    if (!(hd.inside === null && hd.outside && Math.min.apply(null, hd.outside.y) > 0.4)) return 'a shut door does not keep its step in the sheet ' + J(hd);
    // the door goes: the water through the doorway carries its speed and direction to the sheet (that is what draws the streaks), and the churn stays short of a fill
    await ev((i) => { window.__G().running = false; window.__flood.burst(i); window.__flood.run(1.5); }, cd.i); await frames(12);
    const rn = await ev((c) => { const w = window.__wl; return { st: w.state(), door: w.cell('C', c.door.x, c.door.z + c.door.inward * 0.6) }; }, cd);
    if (!(rn.st.running > 0 && rn.st.maxSpeed > 0.8 && rn.door && rn.door.fz * cd.door.inward > 0.5 && rn.door.churn <= 1.11)) return 'fast water does not carry its flow to the sheet ' + J(rn);
    // water put at a stair mouth on the deck above comes down the flight as a sheet
    await ev(() => { window.__G().running = true; }); await setT(205); await FLOOD.tp(p, 18.5, 14.2, 'D'); await ev(() => window.__flood.pour('C', 20, 12, 23, 16, 1.4, 14, true));
    await p.waitForFunction(() => window.__wl.state().falls > 0, null, { timeout: 25000 }).catch(() => {});
    const fl = await ev(() => window.__wl.state()); if (!(fl.falls > 0 && fl.ok)) return 'no sheet of water down the stair ' + J(fl);
    // the engine deck's portholes are under the sea late in the night
    await setT(440); await FLOOD.tp(p, 45, 10, 'E'); await wait(p, 1500);
    const po = await ev(() => window.__wl.ports('E')); if (!(po && po.holes > 10 && po.under > 0)) return 'no engine deck porthole has gone dark ' + J(po);
    // every tier compiles the sheet
    for (const t of ['0', '2', '3']) { await ev((t) => window.NH_GFX.set(t), t); await frames(4);
      const ok = await ev(() => ({ st: window.__wl.state(), tier: window.__water.state().tier, bad: window.__R.info.programs.filter((q) => q.diagnostics && !q.diagnostics.runnable).length }));
      if (!(ok.st.shader && ok.st.ok && ok.bad === 0 && String(ok.tier) === t)) return 'the sheet does not draw on tier ' + t + ' ' + J(ok); }
    return p.errs.length ? p.errs[0] : true;
  }],
  ['Ezra\'s hands and skin: the test clock, up onto a table and back down, a hand on the wall, the hand that holds on, the waterline on his clothes, the lens crossing the surface, sculling, banking, touch', async (b) => {
    // Everything here is stepped with window.__ezra.step (whole frames of a fixed length), so it measures the same motion on any machine.
    // (the flood is pinned to the night's curve, so the same clock gives the same water every run: nothing here is about how it flows)
    const run = async (hash) => { const p = await page(b, 'flood-test.html' + (hash || ''), { viewport: { width: 640, height: 400 } }); await FLOOD.start(p); await p.evaluate(() => window.__flood.pin(true)); return p; };
    let p = await run('');
    const S = () => p.evaluate(() => Object.assign(window.__swim.state(), window.__ezra.state()));
    const step = (n, dt) => p.evaluate(([n, dt]) => window.__ezra.step(dt || 1 / 30, n || 1, true), [n, dt]);
    const tp = (x, z, dk) => p.evaluate(([x, z, dk]) => { const G = window.__G(), D = window.__DECKS, E = G.ezra; window.__ezra.off(); if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); window.__api.showDeck(dk); } E.x = x; E.z = z; E.sy = 0; E.sw = null; E.m.rd = null; E.gettingUp = false; E.act = null; G.trail.length = 0; G.pleaT = 999; G.vault = null;
      /* alone and empty-handed: some nights start with Ila on his hip or the family at his heels */ E.carrying = null; E.shoulder = null; G.towing = null; G.followers.length = 0; G.ents.forEach((e) => { if (e.carried) e.carried = null; if (e.state === 'follow' || e.state === 'tag' || e.state === 'towed') e.state = 'idle'; if (e.deck === dk && Math.abs(e.x - x) < 10) { e.x = x < 60 ? 84 : 8; e.trail.length = 0; } }); }, [x, z, dk]);
    // nothing of the night's own gets at him while a pose is being measured: no lurch, no surge, and he is on his feet
    const calm = () => p.evaluate(() => { const G = window.__G(), E = G.ezra; G.breath = 1; G.warm = 1; G.pleaT = 999; G.lurchT = 99; G.slipCd = 99; window.__api.RUN().surges = []; if (E.m.rd || E.gettingUp) { E.m.rd = null; E.gettingUp = false; E.fallT = 0; } });
    // the flood held where the water at a spot is `want` deep: bisect the night's clock (no frames run while it looks, so no event of the night fires on the way)
    const depthTo = async (dk, x, z, want) => { const d = await p.evaluate(([dk, x, z, want]) => { const G = window.__G(); let lo = 100, hi = 475, d = 0; window.__api.RUN().surges = []; for (let i = 0; i < 14; i++) { const t = (lo + hi) / 2; G.t = t; window.__flood.snap(); d = window.__api.depthAt(dk, x, G.t, z); if (d < want) lo = t; else hi = t; } return d; }, [dk, x, z, want]); await calm(); await step(2); return d; };
    const yaw = (y) => p.evaluate((y) => { window.__api.CAM.yaw = y; window.__api.CAM.pitch = 0.2; }, y);
    // deep water put round him all at once is a plunge: wait until he has come up and is floating still
    const afloat = async () => { for (let i = 0; i < 40; i++) { await step(6); await calm(); const q = await S(); if (q.afloat && !q.under && q.sub < 0.02 && !q.tumble && q.lensF != null && q.lensF < -1) return true; } return false; };
    const fails = [], r2 = (v) => v == null ? v : +(+v).toFixed(2);
    // 0. the clock: thirty frames of a thirtieth of a second are one second of the night, however long they took
    await wait(p, 300); const c = await p.evaluate(() => { const G = window.__G(), pace = window.__api.RUN().pace || 1, t0 = G.t; window.__ezra.step(1 / 30, 30, false); const t1 = G.t; return [(t1 - t0) / pace, t1]; });
    await wait(p, 400); const c2 = await p.evaluate(() => window.__G().t);
    if (Math.abs(c[0] - 1) > 0.002) fails.push('thirty stepped frames moved the night ' + c[0].toFixed(4) + ' s, not 1');
    if (Math.abs(c2 - c[1]) > 1e-6) fails.push('the page ran frames of its own while the test clock had it');
    // 1. waist deep by a dining table: Space hauls him up onto it, hands on the edge; he ends on top, out of the water; the stick lowers him back in
    await tp(30.5, 7.2, 'B'); await depthTo('B', 30.5, 7.2, 1.0); await tp(30.5, 7.2, 'B'); await calm(); await yaw(Math.PI); await step(12); let s = await S();
    if (s.near !== 'A dining table') fails.push('no table to climb onto offered (' + s.near + ', depth ' + r2(s.depth) + ')');
    if (!/Climb up/.test(await p.evaluate(() => document.getElementById('keys').textContent))) fails.push('no "Climb up" hint');
    await p.keyboard.press(' '); let grip = 9, jump = 0, y0 = s.rootY, sawUp = false;
    for (let i = 0; i < 50; i++) { await step(1); s = await S(); jump = Math.max(jump, Math.abs(s.rootY - y0)); y0 = s.rootY; if (s.perch === 'up') { sawUp = true; if (s.haulGap && s.perchK > 0.25 && s.perchK < 0.7) grip = Math.min(grip, Math.max(s.haulGap[0], s.haulGap[1])); } }
    if (!sawUp || s.perch !== 'on') fails.push('Space did not get him up onto the table (' + s.perch + ')');
    if (!(Math.abs(s.rootY - 0.52) < 0.03) || !(s.depth < 0.1) || s.kind !== 'perch') fails.push('not on top of it, out of the water (y ' + r2(s.rootY) + ', water ' + r2(s.depth) + ', ' + s.kind + ')');
    if (!(grip < 0.08)) fails.push('his hands were not on the edge as he pressed up (' + r2(grip) + ' off)');
    if (!(jump < 0.12)) fails.push('his body jumps on the way up (' + r2(jump) + ' in one frame)');
    if (!/Climb down/.test(await p.evaluate(() => document.getElementById('keys').textContent))) fails.push('no "Climb down" hint on top');
    await p.keyboard.down('s'); jump = 0; y0 = s.rootY; let sawDown = false; for (let i = 0; i < 50; i++) { await step(1); s = await S(); jump = Math.max(jump, Math.abs(s.rootY - y0)); y0 = s.rootY; if (s.perch === 'down') sawDown = true; } await p.keyboard.up('s');
    if (!sawDown || s.perch || s.sy !== 0 || !(s.depth > 0.8)) fails.push('the stick did not lower him back into the water (' + s.perch + ', depth ' + r2(s.depth) + ')');
    if (!(jump < 0.14) || s.sub > 0.05) fails.push('he drops in instead of lowering himself (' + r2(jump) + ' in one frame, ' + r2(s.sub) + ' under)');
    // 2. wading along a corridor wall: the hand on that side is on the wall
    await tp(30, 9.45, 'D'); await depthTo('D', 30, 9.45, 1.15); await calm(); await yaw(Math.PI / 2); await step(10); await p.keyboard.down('w'); let best = null;
    for (let i = 0; i < 60; i++) { await p.evaluate(() => { const E = window.__G().ezra; if (Math.abs(E.z - 9.45) > 0.05) E.z = 9.45; /* she lists: he must stay by the wall for this */ }); await step(1); if (i % 5 === 4) await calm(); s = await S(); const w = Math.max(s.handL, s.handR), g = s.handL > s.handR ? s.gapL : s.gapR, why = s.handL > s.handR ? s.whyL : s.whyR; if (i > 12 && why === 'wall' && w > 0.9 && (!best || g < best[1])) best = [w, g]; } await p.keyboard.up('w');
    if (!best || !(best[1] < 0.06)) fails.push('wading by a wall: no hand flat on it ' + JSON.stringify(best && best.map(r2)) + ' (depth ' + r2(s.depth) + ')');
    // 3. afloat in a current by a wall: E holds on, and the hand is on the wall
    let held = null;
    for (const x of [30, 34, 27, 37, 24, 44]) { await tp(x, 9.5, 'D'); await depthTo('D', x, 9.5, 2.1); await calm(); await step(20); await p.evaluate(() => window.__swim.testFlow([1.5, 0])); await step(4); if (!(await S()).canHold) { await p.evaluate(() => window.__swim.testFlow(null)); continue; }
      // (the water swings him round to face it and he may change hands on the way: the hand that ends up with the wall is the one that counts)
      await p.keyboard.down('e'); let on = 0, gb = [0, 9, null]; for (let i = 0; i < 60; i++) { await step(1); if (i % 5 === 4) await calm(); s = await S(); if (s.holdOn) on++; const w = Math.max(s.handL, s.handR), g = s.handL > s.handR ? s.gapL : s.gapR, why = s.handL > s.handR ? s.whyL : s.whyR; if (i >= 20 && why === 'grip' && w > 0.9 && g < gb[1]) gb = [w, g, why]; } await p.keyboard.up('e'); await p.evaluate(() => window.__swim.testFlow(null)); held = { on: on, gb: gb }; break; }
    if (!held || !(held.on > 45)) fails.push('could not hold on by the wall (' + (held && held.on) + ' frames of 60)');
    else if (!(held.gb[1] < 0.06)) fails.push('holding on: his hand is not on the wall (' + held.gb[2] + ', weight ' + r2(held.gb[0]) + ', ' + r2(held.gb[1]) + ' off)');
    // 4. the waterline on his clothes: waist deep it is at his waist, afloat at his neck, and a dive soaks all of him; the body keeps its own shader when wet
    await tp(30, 10, 'D'); await depthTo('D', 30, 10, 1.1); await calm(); await p.evaluate(() => window.__ezra.dry()); await step(12); s = await S();
    const fr = (q) => (q.wetLine[0] - q.wetSpan[0]) / (q.wetSpan[1] - q.wetSpan[0]);
    if (!s.wetLine) fails.push('no waterline on the body'); else {
      if (!(s.wetH > 0.3 && s.wetH < 0.56) || Math.abs(fr(s) - s.wetH) > 0.02) fails.push('waist deep, the waterline is at ' + r2(s.wetH) + ' of his height (shader ' + r2(fr(s)) + ')');
      await depthTo('D', 30, 10, 2.15); await yaw(-Math.PI / 2); await afloat(); await p.evaluate(() => window.__ezra.dry()); await step(8); s = await S(); const afl = s.wetH;
      if (!s.afloat || !(afl > 0.75 && afl < 0.95)) fails.push('afloat, the waterline is at ' + r2(afl) + ' (afloat ' + s.afloat + ')');
    }
    // 5. the lens: afloat it is above the water; diving, a waterline travels up the picture over several frames before the whole lens is under;
    //    coming up it comes back down and leaves drops on the glass
    await afloat(); s = await S();
    if (s.lensU || s.lensLine || !(s.lensF < -1)) fails.push('afloat: the lens is not clear of the water (' + r2(s.lensF) + ')');
    await p.keyboard.down('z'); let lines = 0, mono = true, lastF = -99, under = false;
    for (let i = 0; i < 90 && !under; i++) { await step(1, 1 / 60); s = await S(); if (s.lensLine && s.lensF > -1 && s.lensF < 1) { lines++; if (s.lensF < lastF - 0.02) mono = false; lastF = s.lensF; } under = s.lensU; }
    if (!under) fails.push('diving did not take the lens under'); if (!(lines >= 4) || !mono) fails.push('the waterline did not travel up the lens (' + lines + ' frames at 60 a second' + (mono ? '' : ', not one way') + ')');
    await step(30); await calm(); s = await S(); if (!(s.wetH > 1)) fails.push('a dive did not soak him to the top (' + r2(s.wetH) + ')');
    const key = await p.evaluate(() => window.__G().ezra.m.avatar ? window.__G().ezra.m.avatar.av.mesh.material[0].customProgramCacheKey().slice(0, 5) : 'none');
    if (key !== 'nhav3' && key !== 'none') fails.push('his body lost its shader when it got wet (' + key + ')');
    let drops = false, clear = false; lines = 0;
    for (let go = 0; go < 2 && lines < 3; go++) { // (once more if a bob at the surface cut the first one short)
      if (go) { await p.keyboard.down('z'); await step(50); await calm(); } await p.keyboard.up('z'); clear = false; lines = 0;
      for (let i = 0; i < 150 && !(clear && drops); i++) { await step(1, 1 / 60); s = await S(); if (s.lensLine && s.lensF > -1 && s.lensF < 1) lines++; if (!s.lensU && s.lensF < -1) clear = true; if (s.lensDrops) drops = true; } }
    if (!clear) fails.push('the lens did not come back up'); if (!(lines >= 3)) fails.push('surfacing: no waterline down the lens (' + lines + ' frames)'); if (!drops) fails.push('no drops on the lens after surfacing');
    // 6. treading water: both hands scull at the surface, where they can be seen
    await calm(); await step(60); s = await S();
    if (s.under || !s.wrists || !(Math.abs(s.wrists[0]) < 0.08 && Math.abs(s.wrists[1]) < 0.08)) fails.push('treading: his hands are not at the surface (' + (s.wrists || []).map(r2) + ')');
    // 7. banking: he rolls into a turn (the shoulder on the inside of it drops), swimming at the surface and under it
    const bank = await p.evaluate(() => { const m = window.__G().ezra.m, v = new THREE.Vector3(), o = {}; const sh = () => { m.fig.updateMatrixWorld(true); const a = [m.N.shoulderL, m.N.shoulderR].map((j) => { j.getWorldPosition(v); m.fig.worldToLocal(v); return v.y; }); return a[0] - a[1]; };
      [['crawl', { speed: 1.5, under: false, phase: 0.025 }], ['under', { speed: 1.5, under: true, phase: 0.9 }]].forEach((q) => { [-0.5, 0.5].forEach((bk) => { for (let i = 0; i < 90; i++) NH_ANIM.act(m, 'swim', Object.assign({ surf: 0.7, bank: bk }, q[1]), 1 / 30, 0); o[q[0] + bk] = sh(); }); }); return o; });
    // (bank > 0 is a turn to his right: his right shoulder should be the low one, so left minus right is positive)
    if (!(bank['crawl0.5'] > 0.08 && bank['crawl-0.5'] < -0.08 && bank['under0.5'] > 0.08 && bank['under-0.5'] < -0.08)) fails.push('he banks out of the turn, or not at all ' + JSON.stringify(bank));
    if (p.errs.length) fails.push(p.errs[0]);
    // 8. a phone: the same climb is on the jump button, labelled; a controller's RB is the same key
    await p.close(); p = await run('#touch'); await tp(30.5, 7.2, 'B'); await depthTo('B', 30.5, 7.2, 1.0); await tp(30.5, 7.2, 'B'); /* whoever ran past him as he came to may have moved him: put him back by the table */ await calm(); await yaw(Math.PI); await step(8); s = await S();
    const lbl = await p.evaluate(() => { const bt = document.querySelector('#pads button[data-k=" "]'); return [bt.querySelector('span').textContent, bt.classList.contains('live'), window.NH_PADCFG.map.RB]; });
    if (lbl[0] !== 'Climb up' || !lbl[1]) fails.push('phone: the jump button does not offer the climb (' + lbl[0] + ', near ' + s.near + ', depth ' + r2(s.depth) + ', at ' + r2(s.x) + ' ' + r2(s.z) + ')'); if (lbl[2] !== ' ') fails.push('controller: RB is not the climb key');
    await p.evaluate(() => { const bt = document.querySelector('#pads button[data-k=" "]'); bt.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7 })); bt.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7 })); }); await step(45); s = await S();
    if (s.perch !== 'on') fails.push('phone: the button did not get him up (' + s.perch + ')');
    if (fails.length) return fails.join(', ');
    return p.errs.length ? p.errs[0] : true;
  }],
  // (agent/talk) People talking to each other. Nothing here waits on the clock: the exchange is stepped by hand, so a
  // slow machine cannot change the result.
  ['talk: people talk to each other about the night and the Ithari aboard, take turns, are cut off, Ezra can cut in, off on calm nights', async (b) => {
    const p0 = await page(b, 'flood-test.html', { storage: { 'nh.testBombs': '0' } }); await FLOOD.start(p0); await wait(p0, 2500);
    const off = await p0.evaluate(() => ({ hook: !!window.__talk, live: window.__talk && window.__talk.live(), on: window.__talk && window.__talk.TK().on, busy: window.__G().ents.filter((e) => e.tkIn).length }));
    if (!off.hook) return 'no window.__talk hook'; if (off.live || off.on || off.busy) return 'people hold exchanges on a calm test night ' + JSON.stringify(off); await p0.close();
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testBombs': '0', 'nh.testMinds': '1', 'nh.testTalk': '1' } }); await FLOOD.start(p);
    await p.waitForFunction(() => window.__talk && window.__talk.TK().on && window.__minds.MN().on, null, { timeout: 30000 }).catch(() => {});
    // the table and the roster
    const tab = await p.evaluate(() => { const T = window.__talk, X = T.table, ids = {}, bad = []; let lines = 0, named = 0;
      X.forEach((x) => { if (ids[x.id]) bad.push('twice: ' + x.id); ids[x.id] = 1; const parts = Object.keys(x.cast); if (parts.length < 2 || parts.length > 3) bad.push('parts: ' + x.id);
        x.lines.forEach((l) => { lines++; if (parts.indexOf(l[0]) < 0) bad.push('no such part in ' + x.id); if (/Rafael|Duarte/.test(l[1])) named++; if (l[1].length > 130) bad.push('long line in ' + x.id); }); });
      const ith = T.ith(); return { on: T.TK().on, n: X.length, lines, bad, named, known: ith.filter((q) => q.ithari && q.ithari.known).map((q) => q.id), hidden: ith.filter((q) => q.ithari && !q.ithari.known).map((q) => q.id), susp: ith.filter((q) => q.suspected).length, about: X.filter((x) => /ith|susp|samir|marisol|ines|talia|bao|zuri/.test(JSON.stringify(x.cast))).length }; });
    if (!tab.on) return 'the talk section never started with nh.testTalk set'; if (tab.n < 60) return 'only ' + tab.n + ' exchanges in the table'; if (tab.bad.length) return 'the table is malformed: ' + tab.bad.slice(0, 3).join('; ');
    if (tab.named) return 'somebody names the bomber'; if (tab.known.length < 2 || tab.hidden.indexOf('rafael') < 0 || !tab.susp) return 'the roster does not say who is Ithari ' + JSON.stringify(tab); if (tab.about < 12) return 'too few exchanges involve the Ithari aboard';
    // one exchange, stepped by hand: two people stop, face each other, take turns, and the bubble carries the line
    await FLOOD.tp(p, 42, 12, 'B'); await wait(p, 400);
    const ex = await p.evaluate(() => { const T = window.__talk, G = window.__G(), TK = T.TK(), out = {}; const step = (f) => { let n = 0; while (TK.cur && n++ < 3000 && !f(TK.cur)) T.tick(0.05); };
      G.ents.forEach((e) => { if (!e.family && e.deck === 'B' && Math.hypot(e.x - 42, e.z - 12) < 6) e.x += 12; });
      const cast = T.stage('cord', null, { place: true }); if (!cast) return null; out.cast = cast; const sam = G.byId.samir, a = G.byId[cast[1]], c = TK.cur; out.acc = a.id; out.accIth = !!T.ith().find((q) => q.id === a.id);
      step((q) => q.i >= 0); out.states = [sam.state, a.state]; out.sp0 = c.sp && c.sp.id; out.bub = [...document.querySelectorAll('.bubble')].some((el) => /cord on your wrist/.test(el.textContent)); a.talkT = 2;
      T.pose(a, a.m, 1, 1); T.pose(sam, sam.m, 1, 1); const want = Math.atan2(sam.x - a.x, sam.z - a.z), d = Math.atan2(Math.sin(want - a.m.fig.rotation.y), Math.cos(want - a.m.fig.rotation.y)); out.faceErr = +Math.abs(d).toFixed(2); out.arm = +a.m.armR.rotation.x.toFixed(2);
      const want2 = Math.atan2(a.x - sam.x, a.z - sam.z), d2 = Math.atan2(Math.sin(want2 - sam.m.fig.rotation.y), Math.cos(want2 - sam.m.fig.rotation.y)); out.faceErr2 = +Math.abs(d2).toFixed(2);
      step((q) => q.i >= 1); out.sp1 = c.sp && c.sp.id; step((q) => q.asking); out.asking = !!c.asking; out.said = c.said.length; out.rep0 = sam.repX || 0;
      // Ezra talks the man with the finger down (what holding F on him does)
      G.ezra.x = a.x + 0.8; G.ezra.z = a.z; a.state = 'go'; G.calmed[a.id] = 1; G.toast = { name: a.name, text: 'Fine. FINE. Not now.' }; G.toastT = 3.8; T.tick(0.05); const L = T.said().slice(-1)[0]; out.end = L && L.end; out.rep1 = sam.repX || 0; out.free = [sam.state, a.state, !!sam.tkIn, !!a.tkIn]; out.note = window.__people.notes().join(' | '); out.st = Object.assign({}, TK.st); return out; });
    if (!ex) return 'could not stage the exchange about the prayer cord'; if (ex.cast[0] !== 'samir' || ex.accIth || ex.acc === 'tomas') return 'the wrong people were given the parts ' + JSON.stringify(ex.cast);
    if (ex.states[0] !== 'argue' || ex.states[1] !== 'argue') return 'the two of them did not stop to talk ' + JSON.stringify(ex.states); if (ex.sp0 !== ex.acc || ex.sp1 !== 'samir') return 'they did not take turns ' + JSON.stringify(ex); if (!ex.bub) return 'the line was not put in a speech bubble';
    if (ex.faceErr > 0.2 || ex.faceErr2 > 0.2) return 'they did not turn to face each other ' + JSON.stringify(ex); if (ex.arm > -1.2) return 'the speaker did not point ' + ex.arm;
    if (!ex.asking || ex.said < 5) return 'Ezra was not asked to take a side ' + JSON.stringify(ex); if (ex.end !== 'ezra:a' || ex.rep1 <= ex.rep0 || !ex.st.ezra) return 'talking the accuser down did not count for Samir ' + JSON.stringify(ex);
    if (ex.free[0] === 'argue' || ex.free[2] || ex.free[3]) return 'they were not let go afterwards ' + JSON.stringify(ex.free); if (!/prayer cord/.test(ex.note)) return 'the end screen does not mention it: ' + ex.note;
    // a lurch cuts them off; an exchange that runs its course changes something
    const fx = await p.evaluate(() => { const T = window.__talk, G = window.__G(), TK = T.TK(), out = {}; const step = (f) => { let n = 0; while (TK.cur && n++ < 3000 && !f(TK.cur)) T.tick(0.05); }; const fresh = () => G.ents.forEach((e) => { e.tkCd = 0; e.talkT = 0; });
      G.ezra.x = 42; G.ezra.z = 12; fresh(); let cast = T.stage('swore', null, { place: true }); if (!cast) return { err: 'swore' }; step((q) => q.i >= 1); const rnd = Math.random; Math.random = () => 0.9; G.lurch = 1; T.tick(0.05); out.braced = !!TK.cur && TK.cur.braced === 1; G.lurch = 0; T.tick(0.05); Math.random = () => 0.1; G.lurch = 1; T.tick(0.05); Math.random = rnd; let L = T.said().slice(-1)[0]; out.cut = L.end; out.cutLine = L.lines.slice(-1)[0][1]; out.after = cast.map((id) => G.byId[id].state); G.lurch = 0;
      fresh(); const ted = G.byId.teodor; ted.leader = null; ted.mate = null; const helper = G.ents.find((e) => !e.family && !e.child && !e.leader && !e.mate && e.id !== 'teodor' && !T.ith().find((q) => q.id === e.id) && (e.state === 'go' || e.state === 'idle') && !G.ents.some((c) => c.leader === e.id)); if (!helper) return { err: 'no helper' };
      cast = T.stage('bulkheads', { a: 'teodor', b: helper.id }, { place: true }); if (!cast) return { err: 'bulkheads' }; step(() => false); L = T.said().slice(-1)[0]; out.done = L.end; out.tie = ted.leader === helper.id; out.tieState = ted.state; out.turns = L.lines.map((q) => q[0]).join(',');
      fresh(); const w = G.ents.find((e) => !e.family && !e.child && e.mn && e !== ted && e !== helper && (e.state === 'go' || e.state === 'idle')), r = G.ents.find((e) => !e.family && !e.child && e.mn && e !== w && e !== ted && e !== helper && (e.state === 'go' || e.state === 'idle')); const d0 = r.mn.defer;
      cast = T.stage('who_put_you', { b: w.id, a: r.id }, { place: true }); if (!cast) return { err: 'who_put_you' }; step(() => false); out.refuse = r.tkRefuse === 1 && r.mn.defer < d0 + 1e-9; out.st = Object.assign({}, TK.st);
      // left alone, the people round Ezra find something to say for themselves, and it is never the same thing twice
      fresh(); G.ents.forEach((e) => { if (!e.family && e.deck === 'B' && e.state === 'argue') e.state = 'go'; }); out.castable = T.castable().length; const seen = {}; let rep = 0, started = 0;
      out.why = [G.toastT, !!G.cine, !!G.climb, window.__api.depth('B', 42, G.t, 12)]; for (let k = 0; k < 6; k++) { fresh(); G.toastT = 0; TK.cd = 0; T.find(); if (!TK.cur) continue; started++; const id = TK.cur.x.id; if (seen[id]) rep++; seen[id] = 1; step(() => false); } out.started = started; out.rep = rep; out.log = T.said().length; out.text = T.said(true).length;
      // what it costs when nobody is talking and when they are
      fresh(); TK.cd = 0; let t0 = performance.now(); for (let i = 0; i < 300; i++) { TK.cd = 0; G.toastT = 0; T.find(); if (TK.cur) T.end(); fresh(); } out.findMs = +((performance.now() - t0) / 300).toFixed(3);
      T.debug(true); out.dbg = !!document.getElementById('tkDebug'); T.debug(false); out.dbgGone = !document.getElementById('tkDebug'); return out; });
    if (fx.err) return 'could not stage ' + fx.err; if (!fx.braced) return 'a lurch did not make them stop and hold on'; if (fx.cut !== 'lurch' || !fx.cutLine || fx.after.indexOf('argue') >= 0) return 'a lurch did not cut them off ' + JSON.stringify(fx);
    if (fx.done !== 'done' || !fx.tie || fx.tieState !== 'tag') return 'the old man was not taken along by the one who listened ' + JSON.stringify(fx); if (fx.turns !== 'teodor,' + fx.turns.split(',')[1] + ',teodor,' + fx.turns.split(',')[1]) return 'the lines were not said in turn: ' + fx.turns;
    if (!fx.refuse || !fx.st.refused) return 'an exchange with a warden did not leave anyone refusing to be sent ' + JSON.stringify(fx);
    if (fx.castable < 4 || fx.started < 3 || fx.rep) return 'people near Ezra do not start exchanges of their own, or repeat themselves ' + JSON.stringify(fx); if (fx.findMs > 1.5) return 'looking for an exchange costs ' + fx.findMs + ' ms';
    if (!fx.dbg || !fx.dbgGone || fx.log < 5 || fx.text < 200) return 'the list of what was said tonight is missing ' + JSON.stringify(fx);
    return p.errs.length ? p.errs[0] : true;
  }],
  ['ways out: off on calm nights, the last air, sealed and short deaths, air and a blast as ways out, the plunge by place, the sea by warmth and by who he helped', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '', 'nh.testBombs': '2' } }); await FLOOD.start(p);
    const ev = (f, a) => p.evaluate(f, a), J = JSON.stringify, st = () => ev(() => window.__ways.state());
    const sheet = () => ev(() => { const r = document.getElementById('result'), s = document.getElementById('resultSheet'); return r.hidden ? null : { h1: s.querySelector('h1').textContent, lead: [...s.querySelectorAll('p.lead')].map((q) => q.textContent).join(' | ') }; });
    const spot = async (x, z, sealed) => { await ev(() => { window.__G().t = 445; }); await FLOOD.tp(p, x, z, 'D'); return ev((sealed) => { const W = window.__ways; W.noAirs(); if (sealed) { W.seal('D', 72, 8.6, 72.4, 11.4); W.seal('D', 78, 8.6, 78.4, 11.4); W.seal('D', 72, 8.6, 78.4, 8.9); W.seal('D', 72, 11.1, 78.4, 11.4); } window.__flood.snap(); window.__G().breath = 1; W.step(1.5); window.__G().breath = 1; return window.__swim.state().forced; }, sealed); };
    const again = async () => { await p.click('#newNight'); await wait(p, 600); };
    const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t0 > ms) return null; await wait(p, 400); } };
    // a calm test night keeps the old ending: out of air is the sheet at once
    if ((await st()).on) return 'ways out is on during a calm test night';
    if (!(await spot(60, 10.4, false))) return 'the bunk deck corridor is not full to the ceiling at 445';
    await ev(() => window.__ways.under()); let sh = await sheet();
    if (!(sh && /Cold, then dark/.test(sh.lead) && !(await st()).struggling)) return 'a calm night no longer ends at once ' + J(sh);
    await again(); await ev(() => window.__ways.on(true));
    // what he could reach from the flooded corridor late on: air on the high side first, a stair further off
    await spot(60, 10.4, false); const ws = await ev(() => window.__ways.ways());
    if (!(ws.length && ws[0].kind === 'air' && ws[0].z < 10 && ws[0].d >= 1 && ws[0].d < 9 && ws.some((w) => w.kind === 'stair'))) return 'the ways out of the corridor are wrong ' + J(ws.slice(0, 4));
    // he does nothing: the light is there, the sight closes in, and he dies short of it; the sheet says how far
    await ev(() => window.__ways.under()); const s1 = await st();
    if (!(s1.struggling && s1.way && s1.way.kind === 'air' && s1.air > 5 && !(await sheet()))) return 'going under did not start the last air ' + J(s1);
    await ev(() => window.__ways.step(2.5)); await wait(p, 300); const s2 = await st();
    if (!(s2.struggling && s2.air < s1.air - 2 && s2.dark > 0.3 && s2.glow > 0.1)) return 'the dark does not close in round the light ' + J(s2);
    await ev(() => window.__ways.step(8)); sh = await sheet();
    if (!(sh && sh.h1 === 'The water took you' && /metres? short of (air under the ceiling|the [a-z ]*stair)/.test(sh.lead) && /Bunk Deck/.test(sh.lead))) return 'no death short of the air ' + J(sh);
    // shut in with no opening: nothing to reach, a shorter end, and the sheet says so
    await again(); await ev(() => window.__ways.on(true)); await spot(75, 10.4, true); await ev(() => window.__ways.under()); const s3 = await st();
    if (!(s3.struggling && !s3.way && s3.air < 4)) return 'a sealed space still offers a way ' + J(s3);
    await ev(() => window.__ways.step(5)); sh = await sheet();
    if (!(sh && /no air, no stair and no hole in the hull/.test(sh.lead))) return 'no sealed death ' + J(sh);
    // swimming for the air: he lives, the night goes on, and it is remembered; a knee-high heap across the passage does not stop a swimmer
    await again(); await ev(() => window.__ways.on(true)); await spot(60, 10.4, false); await ev(() => { const G = window.__G(), v = { dk: 'D', x0: 60.7, x1: 61.6, z0: 9.05, z1: 10.95, vault: true }; G.vaults.push(v); G.extra.D.push(v); }); await ev(() => { const W = window.__ways; W.auto(true); W.under(); for (let i = 0; i < 40 && !W.state().last; i++) W.step(0.25); }); const s4 = await st();
    if (!(!s4.struggling && s4.last && s4.last.kind === 'air' && s4.near.length === 1 && !(await sheet()) && await ev(() => window.__G().running))) return 'he did not reach the air ' + J(s4);
    // drowning in the sealed space when a bomb opens the hull beside it: the water takes him out through the hole
    // (what else the blast does is rolled: wreckage, a wall, a fire. Up to three nights, so one unlucky roll is not a failure.)
    let s5 = null; for (let tries = 0; tries < 3 && !(s5 && s5.cine === 'adrift'); tries++) {
      await ev(() => { window.__ways.auto(false); window.__G().over = true; window.__api.newGame(); window.__api.start(); window.__ways.on(true); }); await wait(p, 500);
      await spot(75, 10.4, true); await ev(() => { window.__G().warm = 0.9; window.__ways.under(); window.__ways.step(1); }); if (!(await st()).struggling) return 'not struggling before the blast';
      if (!(await ev(() => window.__ways.bomb('D', 77, 10.5)))) return 'no bomb to stage';
      await ev(() => { window.__G().warm = 0.9; window.__ways.step(4); }); s5 = await st(); }
    if (!(s5.cine === 'adrift' && s5.res && s5.res.via === 'blast' && !s5.res.dead)) return 'the blast did not take him out through the hull ' + J(s5);
    await ev(() => { const G = window.__G(); G.cine.t = G.cine.dur - 0.4; }); await until(sheet, 30000); sh = await sheet();
    if (!(sh && /a bomb opened the hull beside you/.test(sh.lead) && sh.h1 !== 'Wet sand')) return 'the sheet does not say how he got out ' + J(sh);
    // the sea: warmth, wreckage, and who is in the boats
    await ev(() => { window.__api.newGame(); window.__api.start(); window.__ways.on(true); }); await wait(p, 500);
    const sea = await ev(() => { const G = window.__G(), W = window.__ways, o = {}; G.t = 330; G.warm = 0.8; o.alone = W.sea('hull', 0.15); G.warm = 0.45; o.cold = W.sea('hull', 0.15); G.t = 468; G.warm = 0.5; o.cling = W.sea('free', 0); G.warm = 0.2; o.cold2 = W.sea('free', 0);
      const e = G.ents.filter((q) => !q.family && q.id !== 'rafael')[0]; e.state = 'escaped'; e.how = 'got a seat in Lifeboat 3'; G.calmed[e.id] = 1; o.hauled = W.sea('free', 0); o.id = e.id; G.shoved[e.id] = 1; o.snub = W.sea('free', 0); delete G.shoved[e.id]; G.warm = 0.05; o.late = W.sea('free', 0); return o; });
    if (!(sea.alone.kind === 'alone' && sea.cold.dead && sea.cling.kind === 'cling' && sea.cold2.dead && sea.hauled.kind === 'hauled' && sea.hauled.by === sea.id && sea.snub.dead && /Nobody in it reached for you/.test(sea.snub.text) && sea.late.dead && /did not reach you in time/.test(sea.late.text))) return 'the sea does not decide by warmth, wreckage and the boats ' + J(Object.keys(sea).map((k) => [k, sea[k].kind]));
    // going down with her: the place decides
    const wh = {}; for (const [k, x, z, dk] of [['free', 56, 2.2, 'A'], ['inside', 79, 10, 'A'], ['falls', 46.5, 2.6, 'A'], ['door', 30, 10, 'A'], ['below', 47, 10, 'B']]) { await FLOOD.tp(p, x, z, dk); wh[k] = await ev(() => { window.__G().t = 468; return window.__ways.where(); }); }
    if (!(wh.free.via === 'free' && !wh.free.dead && wh.inside.dead && wh.inside.kind === 'inside' && wh.falls.via === 'falls' && wh.door.via === 'door' && wh.below.dead && wh.below.kind === 'below')) return 'the plunge does not go by place ' + J(Object.keys(wh).map((k) => [k, wh[k].via, wh[k].dead]));
    await FLOOD.tp(p, 79, 10, 'A'); await ev(() => window.__ways.plunge()); await wait(p, 400);
    const pc = await ev(() => { const G = window.__G(), l = document.getElementById('cineLine').textContent; if (G.cine) G.cine.t = G.cine.dur - 0.3; return l; }); await until(sheet, 30000); sh = await sheet();
    if (!(/door is uphill/.test(pc) && sh && sh.h1 === 'She took you down with her' && /inside the bridge/.test(sh.lead))) return 'no death inside the bridge ' + J([pc, sh]);
    return p.errs.length ? p.errs[0] : true;
  }],
  ['the others in the water and the crew: depth stages, weak and strong swimmers, going under, a child on a swimmer\'s back, a tow, the careful route, bracing, a steward, a boat queue, an engineer who goes down', async (b) => {
    const J = JSON.stringify;
    // calm test nights leave the section off: the old rule, untouched
    const p0 = await page(b, 'flood-test.html', { storage: { 'nh.testBombs': '0' }, viewport: { width: 640, height: 400 } }); await FLOOD.start(p0); await p0.evaluate(() => window.__people.sim(2));
    const off = await p0.evaluate(() => ({ hook: !!window.__crowdwater, live: window.__crowdwater && window.__crowdwater.live(), on: window.__crowdwater && window.__crowdwater.CW().on, cw: window.__G().ents.filter((e) => e.cw || e.cwRole).length }));
    if (!off.hook) return 'no window.__crowdwater hook'; if (off.live || off.on || off.cw) return 'the section runs on a calm test night ' + J(off); await p0.close();
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testBombs': '0', 'nh.testWaterPeople': '1', 'nh.testMinds': '1', 'nh.testWaterPeopleTune': '{"rouseP":1}', 'nh.gfx': '2' }, viewport: { width: 480, height: 300 } }); await FLOOD.start(p); // (a higher tier than the software renderer picks: its body budget is too small for the poses checked here)
    const ev = (f, a) => p.evaluate(f, a), sim = (s) => p.evaluate((s) => { window.__people.sim(s); }, s), of = (id) => p.evaluate((id) => window.__crowdwater.of(id), id);
    const setT = (t) => p.evaluate((t) => { const G = window.__G(); G.t = t; window.__api.RUN().pace = 0.0001; window.__flood.snap(); }, t);
    const put = (id, x, z, dk, st) => p.evaluate(([id, x, z, dk, st]) => { const G = window.__G(), D = window.__DECKS, e = G.byId[id]; if (e.deck !== dk) { e.m.root.parent.remove(e.m.root); e.deck = dk; D[dk].group.add(e.m.root); } e.x = x; e.z = z; e.sy = 0; e.trail.length = 0; e.fallT = 0; e.stairGo = null; e.sc = null; e.leader = null; e.pref = null; e.plea = null; e.waitDone = 3; e.tutHold = false; e.talkT = 12; /* (someone speaking is always posed, wherever the lens is) */ if (e.mn) e.mn.stopT = 0; if (st) e.state = st; if (e.cw) { e.cw.st = e.cw.cap; e.cw.afloat = false; e.cw.hold = 0; e.cw.holdCd = 0; } }, [id, x, z, dk, st]);
    await sim(2); await ev(() => { window.__api.RUN().pace = 0.0001; }); // the clock is held from here: the sea comes up only when the check moves it
    // the crew have stations (checked first, on a dry ship)
    const crew = await ev(() => window.__crowdwater.crewSetup()); if (crew.length < 2) return 'tonight\'s crew have no stations ' + J(crew);
    // who is free differs from night to night; the check puts these four to work itself
    await ev(() => { const G = window.__G(), C = window.__crowdwater, D = window.__DECKS, at = (id, dk, x, z) => { const e = G.byId[id]; if (e.deck !== dk) { e.m.root.parent.remove(e.m.root); e.deck = dk; D[dk].group.add(e.m.root); } if (x != null) { e.x = x; e.z = z; } e.trail.length = 0; e.leader = null; e.plea = null; e.fallT = 0; };
      G.ents.forEach((e) => { if (e.cwRole) e.cwRole.done = 1; if (e.sc && e.sc.cw) { e.sc = null; e.state = 'idle'; } });
      at('ruth', 'C', 34.5, 15.2); C.role('ruth', 'steward'); at('kit', 'A', 61, 15); C.role('kit', 'officer', { boat: -1 }); at('halvard', 'E', 30, 9); C.role('halvard', 'pumps'); });
    // an engineer who goes DOWN, and the chief at his valves
    const goDown = () => ev(() => { const G = window.__G(), C = window.__crowdwater, D = window.__DECKS, n = G.ents.filter((e) => !e.family && !e.child && !e.cwRole && !e.sc && !e.plea && !e.leader && !e.mate && !e.moral && e.state === 'idle' && e.id !== 'rafael' && !e.shelter && !e.rrCaller && !e.luggage && !G.ents.some((c) => c.leader === e.id) && e.traits.every((t) => ['elderly', 'injured', 'slow', 'stays'].indexOf(t) < 0))[0]; // tonight's second engineer, wherever the roster put the real one
      const lad = window.__api.STAIRS().filter((S) => S.at.D && S.at.E && !S.locked && window.__api.goesDown(S, 'D') && window.__api.depth('E', S.at.E[0], G.t, S.at.E[1]) < 0.5).sort((a, b) => Math.abs(a.at.D[0] - 36) - Math.abs(b.at.D[0] - 36))[0]; if (!lad) return { err: 'no way down to the engine deck tonight' };
      n.m.root.parent.remove(n.m.root); n.deck = 'D'; D.D.group.add(n.m.root); n.x = lad.at.D[0] + 1.2; n.z = lad.at.D[1]; n.trail.length = 0; n.stairGo = null; C.role(n.id, 'godown');
      for (let i = 0; i < 90 && !(n.deck === 'E' && n.sc && n.sc.work); i++) window.__people.sim(1); const h = G.byId.halvard;
      return { deck: n.deck, state: n.state, sc: n.sc && n.sc.kind, work: !!(n.sc && n.sc.work), down: C.CW().st.wentDown, chief: h.cwRole && h.cwRole.role, chiefSc: h.sc && h.sc.kind, chiefWork: !!(h.sc && h.sc.work), t: G.t, wet: Math.max(window.__api.depth('E', 30, G.t, 9), window.__api.depth('E', n.x, G.t, n.z), window.__api.depth('E', 32, G.t, 4), window.__api.depth('E', 32, G.t, 16)) }; });
    let eng = await goDown(); if (eng.err) return eng.err; if (eng.deck !== 'E' || !eng.work) eng = await goDown(); // (once more with someone else if the first was knocked down or carried off on the way)
    if (eng.deck !== 'E' || eng.down < 1 || (!eng.work && eng.wet < 0.9)) return 'the engineer did not go down to the valves ' + J(eng); if (eng.chief !== 'pumps' || (!eng.chiefWork && eng.wet < 0.9)) return 'the chief is not at his valves ' + J(eng); // (a night with the engine room already flooding sends them both back up: that is the rule working)
    // an officer at the next boat to go: a line, children and the old first, one at a time, until it breaks
    const q0 = await ev(() => { const G = window.__G(), C = window.__crowdwater, off = G.byId.kit; G.ents.forEach((e) => { if (e.deck === 'A' && !e.cwRole && !e.family) { e.x = 30; e.z = 10; e.state = 'idle'; e.sc = null; } });
      for (let i = 0; i < 40 && !(off.sc && off.sc.atPost); i++) window.__people.sim(1);
      if (!off.sc || !off.sc.atPost) return { err: 'the officer never reached a boat ' + off.state + ' ' + (off.sc && off.sc.kind) };
      const bi = off.sc.boat, B = window.__api.boats()[bi], free = G.ents.filter((e) => !e.family && !e.cwRole && !e.sc && !e.plea && e.state !== 'escaped' && e.state !== 'lost' && e.state !== 'trapped' && e.state !== 'pinned' && e.id !== 'rafael');
      const kid = free.filter((e) => e.child)[0], adults = free.filter((e) => !e.child && e.traits.indexOf('elderly') < 0 && e.traits.indexOf('injured') < 0), old = free.filter((e) => !e.child && e.traits.indexOf('elderly') >= 0)[0];
      const line = adults.slice(0, 4).concat(old ? [old] : []), par = adults[4]; line.push(par);
      const inw = B.z < 10 ? 1 : -1; G.ents.forEach((e) => { if (e.leader && line.indexOf(G.byId[e.leader]) >= 0) e.leader = null; });
      line.forEach((e, i) => { if (e.deck !== 'A') { e.m.root.parent.remove(e.m.root); e.deck = 'A'; window.__DECKS.A.group.add(e.m.root); } e.x = B.x - 1.5 - i * 0.6; e.z = B.z + inw * (2.2 + (i % 2) * 0.5); e.state = 'go'; e.leader = null; e.pref = null; e.cw = null; e.trail.length = 0; e.mate = null; e.waitDone = 3; if (e.mn) { e.mn.stress = 0.1; e.mn.boatDone = 1; } });
      if (kid) { if (kid.deck !== 'A') { kid.m.root.parent.remove(kid.m.root); kid.deck = 'A'; window.__DECKS.A.group.add(kid.m.root); } kid.x = par.x + 0.3; kid.z = par.z + 0.3; kid.leader = par.id; kid.state = 'tag'; kid.trail.length = 0; }
      const esc0 = line.filter((e) => e.state === 'escaped').length, n0 = C.queue(bi).order.length; window.__people.sim(0.8); const held = line.filter((e) => e.cw && e.cw.q === bi && !e.cw.adm).length, escA = line.filter((e) => e.state === 'escaped').length;
      window.__people.sim(2.2); const Q = C.queue(bi), escB = line.filter((e) => e.state === 'escaped').length;
      Q.order = Q.order.slice(n0); return { bi, n: line.length, held, esc0, escA, escB, Q, par: par.id, old: old && old.id, kid: kid && kid.id, seats: B.seats, pose: off.sc.kind }; });
    if (q0.err) return q0.err;
    if (q0.held < q0.n - 2) return 'people at an officer\'s boat do not stand in a line ' + J(q0);
    if (q0.escB > 4) return 'the officer lets them all in at once ' + J(q0);
    { const cls = (id) => id === q0.par ? 0 : id === q0.old ? 1 : 2, o = q0.Q ? q0.Q.order : [], first = o.map(cls); // whoever of them reached the line: a plain adult never goes in while the parent or the old man is still waiting, and those two go first
      if (!o.length || (o.some((id) => cls(id) === 2) && q0.Q.waiting.some((id) => cls(id) < 2)) || first.some((c, i) => i > 0 && c < first[i - 1])) return 'the line is not loaded children and the old first ' + J(q0); }
    const q1 = await ev((bi) => { const G = window.__G(), C = window.__crowdwater, off = G.byId.kit; const w0 = C.queue(bi).waiting.length; off.sc.forceBreak = 1; window.__people.sim(1); const Q = C.queue(bi); return { w0, broken: Q.broken, waiting: Q.waiting.length, broke: C.CW().st.broke, still: G.ents.filter((e) => e.cw && e.cw.q === bi && !e.cw.adm).length }; }, q0.bi);
    if (!q1.broken || q1.waiting || q1.broke !== 1) return 'the queue does not break ' + J(q1);
    // a steward goes door to door and the cabins empty toward the stair she names
    const st = await ev(() => { const G = window.__G(), C = window.__crowdwater, s = G.byId.ruth; let seen = false; s.x = 36; s.z = 10; s.sy = 0; s.trail.length = 0; s.fallT = 0; s.stairGo = null; C.role('ruth', 'steward'); const k0 = C.CW().st.knocked; // from the corridor outside the laundry, with every door still to do
      let g = null; const sit = () => { const n = G.ents.filter((e) => e !== g && !e.family && !e.child && !e.cwRole && !e.sc && !e.plea && !e.leader && !e.mate && e.state === 'idle' && e.traits.indexOf('stays') < 0 && e.id !== 'rafael' && !e.shelter && !e.rrCaller && !e.luggage && !G.ents.some((c) => c.leader === e.id))[0]; if (!n) return; /* nobody else is free: stay with the one we have */ g = n; // someone still sitting in a suite further along
      if (g.deck !== 'C') { g.m.root.parent.remove(g.m.root); g.deck = 'C'; window.__DECKS.C.group.add(g.m.root); } g.x = 52.5; g.z = 14; g.sy = 0; g.stairGo = null; g.fallT = 0; g.trail.length = 0; g.tutHold = false; }; sit();
      for (let i = 0; i < 70 && (C.CW().st.knocked - k0 < 4 || g.state === 'idle'); i++) { window.__people.sim(1); if (g.state !== 'idle' && g.movedBy !== s.id) sit(); /* (pinned or panicked by something else tonight: someone else, then) */ if (i === 25 && C.CW().st.knocked === k0) { s.x = 53; s.z = 10; s.fallT = 0; s.trail.length = 0; C.role('ruth', 'steward'); } /* (caught on something, or knocked over: start her again further along) */ const cur = s.cwRole.cur; if (g.state === 'idle' && cur && !cur.done) { g.x = (cur.rc[0] + cur.rc[2]) / 2; g.z = (cur.rc[1] + cur.rc[3]) / 2; } /* (in whichever cabin she is making for) */ if (s.sc && s.sc.kind === 'knock' && s.sc.at > 0) seen = true; }
      return { id: s.id, dk: s.deck, state: s.state, at: [s.x, s.z], rd: !!s.m.rd, role: s.cwRole && [s.cwRole.done, s.cwRole.started], st: C.CW().st, knocked: C.CW().st.knocked - k0, seen, sent: g.movedBy === s.id ? 1 : 0, g: [g.id, g.state, g.pref], doors: C.doors(s.cwRole.dk || s.deck).length }; });
    if (st.knocked < 4 || !st.seen) return 'the steward does not knock along the corridor ' + J(st); if (st.doors < 5) return 'the steward has no doors ' + J(st); if (st.st.roused < 1 || !st.sent || st.g[1] === 'idle') return 'someone sitting in a cabin she knocked at was not got up and sent to a stair ' + J(st);
    // ---- in the water. A plain adult in the bunk deck corridor as it fills.
    const sub = await ev(() => { const G = window.__G(); G.ents.forEach((e) => { if (e.deck === 'D' && !e.family) e.x = Math.min(e.x, 38); }); const ok = (e) => !e.family && !e.child && !e.cwRole && e.id !== 'rafael' && e.state !== 'escaped' && e.state !== 'lost' && e.state !== 'trapped' && e.state !== 'pinned' && e.state !== 'hiding';
      const plain = G.ents.filter((e) => ok(e) && !e.mate && !e.moral && !G.ents.some((c) => c.leader === e.id) && e.traits.every((t) => ['elderly', 'injured', 'swimmer', 'slow', 'stays', 'strong'].indexOf(t) < 0)), old = G.ents.filter((e) => ok(e) && e.traits.indexOf('elderly') >= 0)[0], sw = G.ents.filter((e) => ok(e) && e.traits.indexOf('swimmer') >= 0 && e.id !== 'neve')[0] || G.byId.neve, kid = G.ents.filter((e) => e.child && !e.family && e.state !== 'escaped' && e.state !== 'lost')[0];
      const C = window.__crowdwater, mk = (e) => { const w = C.make(e.id); return { fl: w.fl, cap: w.cap, v: w.v }; };
      plain.slice(0, 3).forEach((e, i) => { if (e.deck !== 'A') { e.m.root.parent.remove(e.m.root); e.deck = 'A'; window.__DECKS.A.group.add(e.m.root); } e.x = 26 + i; e.z = 10; e.state = 'idle'; e.tutHold = true; e.sc = null; e.plea = null; }); // parked out of harm's way until each is needed
      return { a: plain[0].id, b: plain[1].id, c: plain[2].id, A: mk(plain[0]), old: old && mk(old), sw: mk(sw), kid: kid && mk(kid), noor: mk(G.byId.noor) }; });
    if (!(sub.sw.cap > sub.A.cap * 2 && sub.sw.v > sub.A.v) || (sub.old && !(sub.old.cap < sub.A.cap * 0.6 && sub.old.fl < sub.A.fl)) || (sub.kid && !(sub.kid.fl < sub.A.fl * 0.75 && sub.kid.cap < sub.A.cap * 0.4)) || !(sub.noor.cap > sub.A.cap)) return 'weak and strong swimmers do not differ ' + J(sub);
    const stage = async (t) => { await setT(t); await put(sub.a, 59, 10, 'D', 'go'); await FLOOD.tp(p, 57, 10.2, 'D'); await sim(0.5); return of(sub.a); };
    const stage1 = stage, stageP = async (t) => { let r = null; for (let i = 0; i < 4; i++) { r = await stage1(t); if (r.pose) break; } return r; }; // (a body can take a moment to be given to someone who has just arrived)
    const tFor = (want) => ev((want) => { const G = window.__G(), f = window.__flood; window.__api.RUN().pace = 0.0001; for (let t = 196; t < 300; t += 1.5) { G.t = t; f.snap(); if (window.__api.depth('D', 59, t, 10) >= want) return t; } return 300; }, want); // the moment the corridor is that deep tonight
    const tKnee = await tFor(0.55), tChest = await tFor(1.48), tDeep = await tFor(2.1);
    const knee = await stageP(tKnee), chest = await stageP(tChest); let deep = await stageP(tDeep);
    if (!(knee.d > 0.25 && knee.d < 0.9 && !knee.afloat && knee.pose === 'wade')) return 'knee deep: not wading ' + J(knee);
    if (!(chest.d > 1.2 && chest.d < 1.8 && !chest.afloat && chest.pose === 'wade')) return 'chest deep: still on their feet, pushing ' + J(chest);
    if (!(deep.d > 1.8 && deep.afloat && !deep.under && deep.pose === 'swim' && Math.abs(deep.rootY - (deep.d * 0.5 - 0.8)) < 0.12)) return 'past their depth: not afloat at the surface ' + J(deep);
    await put(sub.a, 62, 10, 'D', 'go'); await sim(6); deep = await of(sub.a);
    if (!(deep.afloat && deep.deepT === 0 && (deep.state === 'go' || deep.state === 'panic') && deep.st < deep.cap - 3)) return 'six seconds afloat: the old three-second rule still drowns them, or it costs nothing ' + J(deep);
    // strength gone: struggling, then under, and only then the drowning clock (Ezra a deck away, so nobody is saved)
    await setT(tDeep); await FLOOD.tp(p, 30, 10, 'C'); await put(sub.a, 62, 10, 'D', 'go'); await sim(0.5); await ev((id) => { const w = window.__G().byId[id].cw; w.st = w.thr * 0.4; }, sub.a); await sim(0.6); const strug = await of(sub.a);
    if (!(strug.k > 0.3 && strug.afloat && !strug.under && strug.vmax < 0.6)) return 'low on strength: no struggle ' + J(strug);
    await ev((id) => { window.__G().byId[id].cw.st = 0.2; }, sub.a); await sim(1.5); const und = await of(sub.a); await sim(4); const gone = await ev((id) => window.__G().byId[id].state, sub.a);
    if (!(und.under && und.deepT > 0.5)) return 'nothing left: not under ' + J(und); if (gone !== 'lost') return 'under for four seconds and still ' + gone;
    // the struggle shows, close to
    await setT(tDeep); await FLOOD.tp(p, 59.6, 10.2, 'D'); await put(sub.b, 62, 10, 'D', 'go'); await sim(0.6); await ev((id) => { const w = window.__G().byId[id].cw; w.st = w.thr * 0.35; w.dr = 0; }, sub.b); let sp = null; for (let i = 0; i < 5; i++) { await FLOOD.tp(p, 59.6, 10.2, 'D'); await ev((id) => { const e = window.__G().byId[id]; e.x = 60.6; e.z = 10.2; e.cw.st = e.cw.thr * 0.35; }, sub.b); await sim(0.5); sp = await of(sub.b); if (sp.pose === 'struggle') break; }
    if (sp.pose !== 'struggle') return 'someone struggling beside Ezra is not posed struggling ' + J(sp);
    // a follower going under beside him takes hold, and is towed on their back
    await setT(tDeep); await FLOOD.tp(p, 61, 10, 'D'); await ev(([id]) => { const G = window.__G(), e = G.byId[id]; e.x = 61.8; e.z = 10.2; e.state = 'follow'; if (G.followers.indexOf(e) < 0) G.followers.push(e); e.cw.st = e.cw.thr * 0.2; e.cw.dr = 0; G.breath = 1; }, [sub.b]);
    let tow = null; for (let i = 0; i < 8; i++) { await sim(0.7); tow = await ev((id) => { const G = window.__G(), e = G.byId[id]; return { state: e.state, towing: G.towing && G.towing.id, pose: window.NH_ANIM.bodyKind(e.m), ez: window.__swim.state().afloat, grabbed: window.__crowdwater.CW().st.grabbed }; }, sub.b); if (tow.state === 'towed' && tow.pose === 'towed') break; }
    if (!(tow.state === 'towed' && tow.towing === sub.b && tow.pose === 'towed')) return 'a follower going under beside Ezra is not towed ' + J(tow);
    await ev(() => { const G = window.__G(); if (G.towing) { G.towing.state = 'go'; G.towing = null; } G.followers.length = 0; });
    // Noor past her depth with Ila: afloat, Ila on her back, neither of them drowning
    await setT(tDeep + 5); await FLOOD.tp(p, 61, 10, 'D');
    await ev(() => { const G = window.__G(), D = window.__DECKS; ['noor', 'ila'].forEach((id, i) => { const e = G.byId[id]; e.m.root.parent.remove(e.m.root); e.deck = 'D'; D.D.group.add(e.m.root); e.x = 62 + i * 0.4; e.z = 10 + i * 0.2; e.trail.length = 0; e.cw = null; e.stairGo = null; e.sy = 0; e.fallT = 0; }); const n = G.byId.noor; n.state = 'follow'; G.followers.unshift(n); G.byId.ila.state = 'tag'; G.byId.ila.leader = 'noor'; });
    await sim(4); const fam = await ev(() => { const G = window.__G(), n = G.byId.noor, i = G.byId.ila; return { noor: window.__crowdwater.of('noor'), carried: i.carried && i.carried.id, pose: window.NH_ANIM.bodyKind(i.m), iy: i.m.root.position.y, states: [n.state, i.state], ez: [G.ezra.x, G.ezra.z], deepT: [n.deepT, i.deepT] }; });
    if (!(fam.noor.afloat && fam.noor.pose === 'swim' && fam.states[0] === 'follow' && fam.deepT[0] === 0)) return 'Noor past her depth beside Ezra is not swimming ' + J(fam);
    if (!(fam.carried === 'noor' && fam.pose === 'cling' && fam.iy > fam.noor.rootY)) return 'Ila is not on the back of the swimmer who has her ' + J(fam);
    if (Math.hypot(fam.noor.x - fam.ez[0], fam.noor.z - fam.ez[1]) > 2.2) return 'Noor does not stay beside Ezra in deep water ' + J(fam);
    // fast water: someone wading by a wall braces on it
    await ev(() => { const G = window.__G(); G.followers.length = 0; G.byId.noor.state = 'idle'; G.byId.ila.state = 'idle'; G.byId.noor.x = 20; G.byId.ila.x = 20; });
    await setT(tKnee + 3); await put(sub.c, 59, 9.6, 'D', 'go'); await FLOOD.tp(p, 57, 10.2, 'D'); await sim(0.6);
    const br = await ev((id) => { const G = window.__G(), e = G.byId[id], F = window.__flood.FL.decks.D, C = window.__crowdwater; e.traits = e.traits.concat(['calm']); e.state = 'go'; e.fallT = 0; const c = (e.x | 0) + (e.z | 0) * 92; F.vx[c] = -1.6; const d0 = e.cw.d; C.think(id); const hold = e.cw.hold > 0, x0 = e.x; for (let i = 0; i < 12; i++) { F.vx[(e.x | 0) + (e.z | 0) * 92] = -1.6; window.__people.sim(0.05); } return { d0, hold, moved: Math.abs(e.x - x0), pose: window.NH_ANIM.bodyKind(e.m), braced: C.CW().st.braced, state: e.state }; }, sub.c);
    if (!(br.hold && br.braced >= 1 && br.moved < 0.5 && br.pose === 'brace')) return 'someone wading in fast water by a wall does not brace ' + J(br);
    // the careful route: the low side of the atrium deck under water, and a clear-headed person goes round by the high side
    const rt = await ev(() => { const G = window.__G(), C = window.__crowdwater, f = window.__flood, D = window.__DECKS; G.t = 200; f.snap();
      const e = G.ents.filter((x) => !x.family && !x.child && !x.cwRole && x.state !== 'escaped' && x.state !== 'lost' && x.id !== 'rafael' && x.state !== 'trapped' && x.state !== 'pinned')[0]; if (e.deck !== 'B') { e.m.root.parent.remove(e.m.root); e.deck = 'B'; D.B.group.add(e.m.root); } e.state = 'go'; e.pref = null; e.sc = null; e.leader = null; if (e.mn) e.mn.stress = 0.1;
      const walk = () => { let wet = 0, zmin = 99, n = 0, safe = 0; e.x = 48; e.z = 10; for (let i = 0; i < 90; i++) { const q = C.next(e.id); if (!q.tgt || Math.hypot(q.tgt[0] - e.x, q.tgt[1] - e.z) < 0.1) break; e.x = q.tgt[0]; e.z = q.tgt[1]; n++; if (q.safe) safe++; wet = Math.max(wet, window.__api.depth('B', e.x, G.t, e.z)); zmin = Math.min(zmin, e.z); } return { wet: +wet.toFixed(2), zmin, n, safe, end: [e.x, e.z] }; };
      C.map('B'); const none0 = C.CW().safe.B, dry = walk(); f.set('B', 50, 12, 70, 20, 1.0); C.map('B'); const has = !!C.CW().safe.B, round = walk(); const keep = C.tune.detour; C.tune.detour = -1e9; const through = walk(); C.tune.detour = keep;
      return { dry, round, through, has, none0: !none0 }; });
    if (!(rt.dry.wet < 0.1 && rt.dry.n > 10 && rt.none0)) return 'the dry atrium deck: there is water on the usual way, or a careful route with nothing to avoid ' + J(rt);
    if (!(rt.has && rt.round.safe > rt.round.n * 0.8 && rt.round.wet <= 0.76 && rt.round.n > 10)) return 'with the low side flooded they do not go round by the high side ' + J(rt);
    if (!(rt.through.wet > 0.76)) return 'the staged water is not on the usual route ' + J(rt);
    const cost = await ev(() => { const C = window.__crowdwater, t0 = performance.now(); for (let i = 0; i < 20; i++) C.map('B'); return (performance.now() - t0) / 20; }); if (!(cost < 12)) return 'the route map is slow: ' + cost.toFixed(1) + ' ms';
    return p.errs.length ? p.errs[0] : true;
  }],
  ['the sea level: the water is level in the world on a tilted deck, the low side floods and the high side stays dry, the boat deck\'s sea does not follow the camera, the centre line and the run length are unchanged', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '' } }); await FLOOD.start(p); await wait(p, 600);
    const J = JSON.stringify, ev = (f, a) => p.evaluate(f, a);
    if (!(await ev(() => !!(window.__sea && window.__sea.state().on && window.__flood && window.__flood.state().live)))) return 'the sea level block is not running';
    const setT = async (t) => { await ev((t) => { const G = window.__G(); G.t = t; G.breath = 1; G.warm = 1; window.__api.RUN().breach2 = null; window.__flood.snap(); }, t); await wait(p, 700); };
    // the night's curve on the centre line is the closed form it always was (bow first, calm night), and the settled model still agrees with it there
    const cl = await ev(() => { const A = window.__api, D = window.__DECKS, BR = 390, bad = []; A.RUN().breach2 = null; // (a second hole is its own term in the curve; this is the plain one)
      for (const t of [200, 260, 330, 380, 400, 440]) for (const dk of ['E', 'D', 'C', 'B', 'A']) for (const x of [8, 30, 52, 74, 88]) { const d = D[dk], f = Math.min(d.start + (100 - x) / 100 * d.spread, d.cap); let w = Math.max(0, Math.min(1, (t - f + 25) / 65)) * 2.2; if (t > BR) w += Math.min(1.6, (t - BR) / 30 * 1.2); const g = A.depth(dk, x, t); if (Math.abs(g - w) > 1e-6) bad.push([dk, x, t, g, w]); }
      return { bad: bad.slice(0, 3), k: A.RUN().floodK }; });
    if (cl.bad.length) return 'depthAt without z is not the night\'s curve any more ' + J(cl);
    await setT(385); await FLOOD.tp(p, 30, 10, 'B'); await wait(p, 500);
    const eq = await ev(() => { const G = window.__G(), o = []; window.__flood.snap(); for (const dk of ['B', 'C', 'D']) for (const x of [44.5, 52.5, 60.5]) { const a = window.__api.depth(dk, x, G.t, 10), c = window.__api.depth(dk, x, G.t); if (Math.abs(a - c) > 0.12) o.push([dk, x, a, c]); } return o; });
    if (eq.length) return 'the settled model left the curve on the centre line ' + J(eq);
    // inside a listed hull: across the ship the surface is one level in the world, deep on the low side, dry on the high side
    const ins = await ev(() => { window.__flood.snap(); const G = window.__G(), S = window.__sea, A = window.__api, F = window.__flood.FL.decks.B, cap = window.__DECKS.B.H / 0.5 + 0.2, out = { cols: [], st: S.state() };
      for (const x of [44.5, 48.5, 52.5]) { let lo = 1e9, hi = -1e9, flo = 1e9, fhi = -1e9, dmin = 1e9, dmax = 0, n = 0; for (let z = 4.5; z < 16; z += 1) { if (!F.open[(x | 0) + (z | 0) * 92]) continue; const d = A.depth('B', x, G.t, z); if (d < 0.06 || d > cap) continue; const y = S.surfaceY('B', x, z), fy = S.floorY('B', x, z); n++; lo = Math.min(lo, y); hi = Math.max(hi, y); flo = Math.min(flo, fy); fhi = Math.max(fhi, fy); dmin = Math.min(dmin, d); dmax = Math.max(dmax, d); }
        out.cols.push({ x, n, spread: +(hi - lo).toFixed(3), floor: +(fhi - flo).toFixed(2), dmin: +dmin.toFixed(2), dmax: +dmax.toFixed(2), high: +A.depth('B', x, G.t, 5.5).toFixed(2), low: +A.depth('B', x, G.t, 14.5).toFixed(2), mid: +A.depth('B', x, G.t, 10.5).toFixed(2) }); }
      return out; });
    if (!ins.cols.every((c) => c.n >= 4 && c.spread < 0.03 && c.floor > 0.5 && c.dmax > c.dmin + 1)) return 'the water inside is not level in the world across a listed deck ' + J(ins);
    if (!ins.cols.every((c) => c.high < 0.1 && c.low > c.mid + 1 && c.low > 2)) return 'the low side is not deep and the high side dry ' + J(ins.cols);
    // Ezra wading across the listed atrium: the water he stands in deepens as he goes down the slope
    const wade = []; for (const z of [7.5, 11, 13, 14.5]) { await FLOOD.tp(p, 48.5, z, 'B'); await wait(p, 350); await ev(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); wade.push(await ev(() => { const s = window.__swim.state(); window.__G().breath = 1; return +s.depth.toFixed(2); })); }
    if (!(wade[0] < 0.2 && wade[1] > wade[0] + 0.3 && wade[2] > wade[1] + 0.5 && wade[3] > wade[2] + 0.4)) return 'the depth Ezra reads does not change as he crosses a listed deck ' + J(wade);
    // the boat deck late on: one level sea, the model's water and the drawn sea agree, part of the deck under it and part clear
    const frames = (n) => ev((n) => new Promise((r) => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
    await setT(432); await FLOOD.tp(p, 24, 8, 'A'); await wait(p, 1200); await frames(8); // (432: before the last minute's groans shove the water about)
    const deck = () => ev(() => { const G = window.__G(), S = window.__sea, A = window.__api, st = S.state(), at = S.at(G.t), F = window.__flood.FL.decks.A; let n = 0, wet = 0, off = 0, lo = 1e9, hi = -1e9, flo = 1e9, fhi = -1e9;
      for (let x = 2.5; x < 92; x += 3) for (let z = 0.5; z < 20; z += 1.5) { if (!F.open[(x | 0) + (z | 0) * 92]) continue; n++; const y = S.surfaceY('A', x, z); if (y == null) continue; wet++; lo = Math.min(lo, y); hi = Math.max(hi, y); if (Math.abs(y - st.sea) > 0.05) off++; const fy = S.floorY('A', x, z); flo = Math.min(flo, fy); fhi = Math.max(fhi, fy); }
      G.breath = 1; G.warm = 1; return { t: +G.t.toFixed(2), sea: +st.sea.toFixed(3), pure: +at.sea.toFixed(3), mesh: +st.seaMeshY.toFixed(3), n, wet, off, lo: +lo.toFixed(3), hi: +hi.toFixed(3), floor: +(fhi - flo).toFixed(2), low: +A.depth('A', 88.5, G.t, 16.5).toFixed(2), high: A.depth('A', 6.5, G.t, 4.5), cam: [+window.__cam.position.x.toFixed(1), +window.__cam.position.z.toFixed(1)], ez: [+G.ezra.x.toFixed(1), +G.ezra.z.toFixed(1)] }; });
    const d1 = await deck();
    if (!(d1.wet > d1.n * 0.2 && d1.wet < d1.n * 0.97 && d1.low > 6 && d1.high === 0 && d1.floor > 3.5)) return 'the sea has not taken the low part of the boat deck and left the high part ' + J(d1);
    if (!(d1.lo > d1.sea - 0.03 && d1.off <= d1.wet * 0.1)) return 'the water on the boat deck is not one level surface ' + J(d1);
    if (!(Math.abs(d1.mesh - d1.sea) < 0.2 && Math.abs(d1.sea - d1.pure) < 0.05)) return 'the sea is not drawn at the level the model has ' + J(d1);
    // walk 20 m along the deck and look the other way: the sea is still where the clock puts it
    await FLOOD.tp(p, 44, 9, 'A'); await ev(() => { window.__api.CAM.yaw += 2.2; }); await wait(p, 1200); await frames(8); const d2 = await deck();
    if (!(Math.hypot(d2.cam[0] - d1.cam[0], d2.cam[1] - d1.cam[1]) > 12)) return 'the camera did not move with Ezra ' + J([d1.cam, d2.cam]);
    if (!(Math.abs(d2.mesh - d2.pure) < 0.2 && Math.abs(d2.sea - d2.pure) < 0.05 && Math.abs((d2.mesh - d2.pure) - (d1.mesh - d1.pure)) < 0.2 && d2.pure >= d1.pure - 0.01 && d2.pure - d1.pure < 0.9)) return 'the sea followed the camera ' + J([d1, d2]);
    // the look that comes with it compiled, and nothing fell back
    const lk = await ev(() => ({ st: window.__sea.state(), wl: window.__wl.state().ok, bad: window.__R.info.programs.filter((q) => q.diagnostics && !q.diagnostics.runnable).length }));
    if (!(lk.st.fsOk && lk.st.damp && lk.wl && lk.bad === 0 && !lk.st.glassErr)) return 'the damp floor / glass shaders are not in ' + J(lk);
    // the run still ends when the clock says: not before 470, at once after
    await ev(() => { const G = window.__G(); G.t = 468.6; G.breath = 1; G.warm = 1; G.hp = 1; }); await wait(p, 400);
    const pre = await ev(() => { const G = window.__G(); return { over: !!G.over, t: G.t }; }); if (pre.over && pre.t < 470) return 'the run ended before the clock said ' + J(pre);
    await ev(() => { const G = window.__G(); if (!G.over) G.t = 470.01; });
    const end = await p.waitForFunction(() => { const G = window.__G(); return G.over && G.cine && G.cine.kind === 'plunge'; }, null, { timeout: 20000 }).then(() => true).catch(() => false);
    if (!end) return 'the plunge did not come at 470 ' + J(await ev(() => { const G = window.__G(); return { t: G.t, over: G.over, cine: G.cine && G.cine.kind }; }));
    return p.errs.length ? p.errs[0] : true;
  }],
  ['sea shots: in each closing shot in the open sea his head is out of the drawn sea and he is the subject of the frame, the cold takes him under at the end, and each ends in its own sheet', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '', 'nh.testBombs': '2' } }); await FLOOD.start(p);
    const ev = (f, a) => p.evaluate(f, a), J = JSON.stringify;
    const sheet = () => ev(() => { const r = document.getElementById('result'), s = document.getElementById('resultSheet'); return r.hidden ? null : s.querySelector('h1').textContent; });
    // the shot at cutscene time T, by state: his head against the sea the shader draws there, and where he is in the frame
    const at = (T) => ev((T) => { const G = window.__G(); if (!G.cine || G.cine.kind !== 'adrift') return null; G.cine.t = T - 0.1; window.__ezra.step(0.05, 2); const s = window.__ways.shot(); return s && { T: +s.T.toFixed(2), kind: s.kind, under: s.under, head: +s.head.toFixed(2), top: +s.top.toFixed(2), nx: +s.nx.toFixed(2), ny: +s.ny.toFixed(2), frac: +s.frac.toFixed(3), cam: +s.camUp.toFixed(2), lift: +s.lift.toFixed(2), boat: s.boat, raft: s.raft, body: window.NH_ANIM.bodyOK(G.ezra.m) }; }, T);
    const CASES = [['hauled', 440, 'A', 0.5, 'free', 0, true, 'Pulled from the water'], ['cling', 440, 'A', 0.5, 'free', 0, false, 'A hatch cover'], ['alone', 330, 'D', 0.8, 'hull', 0.15, false, 'Alone in the water'], ['cold', 330, 'D', 0.45, 'hull', 0.15, false, 'The cold took you']];
    for (const [kind, t, dk, warm, via, pen, friend, h1] of CASES) {
      await ev(() => { window.__G().over = true; window.__api.newGame(); window.__api.start(); window.__ways.on(true); }); await wait(p, 400);
      await ev((t) => { window.__G().t = t; }, t); await FLOOD.tp(p, 30, 16, dk);
      await ev(([warm, via, pen, friend]) => { const G = window.__G(); if (friend) { const e = G.ents.filter((q) => !q.family && q.id !== 'rafael' && q.state !== 'escaped' && q.state !== 'lost')[0]; e.state = 'escaped'; e.how = 'got a seat in Lifeboat 3'; G.calmed[e.id] = 1; } G.warm = warm; window.__ways.adrift(via, pen); }, [warm, via, pen, friend]);
      const shots = []; for (const T of [2.6, 4.2, 5.6, 7.2, 9.3]) shots.push(await at(T));
      if (shots.some((s) => !s || s.kind !== kind)) return kind + ': the shot is not that ending ' + J(shots);
      const body = shots.find((s) => s.body !== true); if (body) return kind + ': the rig broke ' + J(body);
      // while he is alive in it: the middle of his head clear of the water, the camera clear of it too, and him near the middle of the frame at a size that reads
      const live = kind === 'cold' ? shots.slice(0, 4) : shots;
      const bad = live.find((s) => s.under || !(s.head > 0.08) || !(s.cam > 0.2) || !(Math.abs(s.nx) < 0.6 && Math.abs(s.ny) < 0.6) || !(s.frac > 0.07 && s.frac < 0.6));
      if (bad) return kind + ': he is under the sea, out of frame or too small ' + J(bad);
      const last = shots[4];
      if (kind === 'cold' && !(last.top < -0.05)) return 'the cold did not take him under ' + J(last);
      if (kind === 'hauled' && !(last.boat && last.lift > 0.8 && last.head > shots[1].head + 0.25)) return 'he was not lifted to the boat ' + J([shots[1], last]);
      if (kind === 'cling' && !(last.raft && last.head > shots[0].head + 0.1)) return 'he is not up on the hatch cover ' + J([shots[0], last]);
      let sh = null; for (let i = 0; i < 40 && !sh; i++) { await ev(() => window.__ezra.step(0.05, 6)); await wait(p, 250); sh = await sheet(); }
      if (sh !== h1) return kind + ': wrong end sheet ' + J(sh);
    }
    return p.errs.length ? p.errs[0] : true;
  }],
  ['the torrent: water the model sends down a stair is drawn down both flights, grows with the flow, stops when it stops, pushes at the foot, within its quads, every tier', async (b) => {
    const p = await page(b, 'flood-test.html', { storage: { 'nh.testWater': '' } }); await FLOOD.start(p); await wait(p, 600);
    const J = JSON.stringify, ev = (f, a) => p.evaluate(f, a);
    const frames = (n) => ev((n) => new Promise((r) => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
    if (!(await ev(() => !!(window.__torrent && window.__flood && window.__flood.state().live)))) return 'the torrent hook or the flood model is missing';
    await ev(() => { const G = window.__G(); window.__R.debug.checkShaderErrors = true; G.t = 205; G.breath = 1; G.warm = 1; window.__api.RUN().breach2 = null; window.__flood.snap(); }); await wait(p, 400);
    const W = await ev(() => window.__torrent.wells().find((w) => w.id === 'S-G' && w.lo === 'D')); if (!W) return 'no grand stair well from C down to D';
    await FLOOD.tp(p, W.xn - W.dir * 2.2, W.zA - 2.2, 'D'); await frames(4); await ev(() => { window.__G().running = false; });
    // hold a depth of water at the stair mouth on the deck above for a while (the model's own clock), then let the drawing catch up
    const hold = (h, secs) => ev(([W, h, secs]) => { const f = window.__flood, d = W.dir, G = window.__G(), x0 = Math.min(W.xn - d * 2, W.xn + d * 0.4), x1 = Math.max(W.xn - d * 2, W.xn + d * 0.4);
      for (let s = 0; s < secs; s += 0.1) { f.set(W.up, x0, W.zc - 1.6, x1, W.zc + 1.6, h); f.run(0.1); } window.__torrent.step(0.1, 40);
      const st = window.__torrent.state(), me = st.list.find((q) => q.i === W.i) || { rate: 0, flow: 0, drawn: false, quads: 0 }, T = window.__torrent.TOR.list[W.i], m = T.mesh, c = window.flowAt(W.lo, W.xn - W.dir * 1.5, W.zA, G.t);
      return { rate: me.rate, flow: me.flow, drawn: me.drawn, quads: me.quads, all: st.drawn, allQuads: st.quads, old: st.oldSheets, ok: st.ok, fails: st.fails, inLower: !!(m && m.parent === window.__DECKS[W.lo].group), tris: m ? m.geometry.drawRange.count / 3 : 0, out: +(c[0] * -W.dir).toFixed(2), pool: window.__api.spray().n }; }, [W, h, secs]);
    const dry = await hold(0, 0.5); if (!(dry.rate === 0 && dry.flow === 0 && dry.all === 0 && dry.ok)) return 'something is drawn on a dry stair ' + J(dry);
    const lo = await hold(0.05, 1.5); if (!(lo.rate > 0.03 && lo.flow > 0.05 && lo.flow < 0.5 && lo.drawn && lo.inLower)) return 'a little water down the well is not drawn as a trickle ' + J(lo);
    const hi = await hold(0.9, 2.5); if (!(hi.rate > lo.rate * 4 && hi.flow > lo.flow + 0.3 && hi.flow > 0.8 && hi.drawn)) return 'the torrent does not grow with the model\'s flow ' + J([lo, hi]);
    if (!(hi.quads > 20 && hi.quads <= 40 && hi.tris === hi.quads * 2 && hi.all <= 2 && hi.allQuads <= 80 && hi.old === 0 && hi.pool === 600)) return 'the torrent is over its budget, or the old sheet is still drawn under it ' + J(hi);
    if (!(hi.out > 0.2)) return 'a strong flow down the stair does not push outward at its foot (flowAt) ' + J(hi);
    // the water stops: the model's rate goes to nothing and the drawing follows it out
    const off = await ev(([W]) => { const f = window.__flood, d = W.dir; f.set(W.up, 30, 0, 60, 20, 0); f.run(1); window.__torrent.step(0.1, 80); const st = window.__torrent.state(); return { rate: f.FL.falls[W.i].rate, flow: st.maxFlow, drawn: st.drawn, quads: st.quads }; }, [W]);
    if (!(off.rate === 0 && off.flow === 0 && off.drawn === 0)) return 'the torrent is still drawn after the flow stopped ' + J(off);
    // every tier compiles it and draws it
    await ev(([W]) => { window.__torrent.set(W.i, 0.8); window.__G().running = true; }, [W]);
    for (const t of ['0', '2', '3']) { await ev((t) => window.NH_GFX.set(t), t); await frames(5);
      const ok = await ev(([W]) => { const G = window.__G(); G.breath = 1; G.warm = 1; const st = window.__torrent.state(), m = window.__torrent.TOR.list[W.i].mesh; return { ok: st.ok, fails: st.fails, drawn: st.drawn, tier: m ? m.torTier : -1, low: !!(m && m.material.defines.W_LOW), bad: window.__R.info.programs.filter((q) => q.diagnostics && !q.diagnostics.runnable).length }; }, [W]);
      if (!(ok.ok && ok.drawn >= 1 && String(ok.tier) === t && ok.low === (t === '0') && ok.bad === 0)) return 'the torrent does not draw on tier ' + t + ' ' + J(ok); }
    await ev(() => window.__torrent.set(null));
    return p.errs.length ? p.errs[0] : true;
  }],
  ['solid furniture: Ezra stops at tables, the bar, beds and bunks and slides along them, is walked out if he is ever inside one, every deck still connects, climbing and swimming over still work, a slid piece stops blocking', async (b) => {
    // stepped with window.__ezra.step (whole frames of a fixed length), so the walking is the same on any machine
    const J = JSON.stringify, r2 = (v) => v == null ? v : +(+v).toFixed(2), fails = [];
    let p = await page(b, 'flood-test.html', { viewport: { width: 640, height: 400 } }); await FLOOD.start(p); await p.evaluate(() => window.__flood.pin(true));
    const step = (n, dt) => p.evaluate(([n, dt]) => window.__ezra.step(dt || 1 / 30, n || 1, true), [n, dt]);
    const tp = (x, z, dk) => p.evaluate(([x, z, dk]) => { const G = window.__G(), D = window.__DECKS, E = G.ezra; window.__ezra.off(); if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); window.__api.showDeck(dk); } E.x = x; E.z = z; E.sy = 0; E.sw = null; E.m.rd = null; E.gettingUp = false; E.act = null; G.trail.length = 0; G.pleaT = 999; G.vault = null;
      E.carrying = null; E.shoulder = null; G.towing = null; G.followers.length = 0; G.ents.forEach((e) => { if (e.carried) e.carried = null; if (e.state === 'follow' || e.state === 'tag' || e.state === 'towed') e.state = 'idle'; if (e.deck === dk && Math.abs(e.x - x) < 10) { e.x = x < 60 ? 84 : 8; e.trail.length = 0; } }); }, [x, z, dk]);
    const calm = () => p.evaluate(() => { const G = window.__G(), E = G.ezra; G.breath = 1; G.warm = 1; G.pleaT = 999; G.lurchT = 99; G.lurch = 0; G.slipCd = 99; window.__api.RUN().surges = []; if (E.m.rd || E.gettingUp) { E.m.rd = null; E.gettingUp = false; E.fallT = 0; } });
    const depthTo = async (dk, x, z, want) => { const d = await p.evaluate(([dk, x, z, want]) => { const G = window.__G(); let lo = 100, hi = 475, d = 0; window.__api.RUN().surges = []; for (let i = 0; i < 14; i++) { const t = (lo + hi) / 2; G.t = t; window.__flood.snap(); d = window.__api.depthAt(dk, x, G.t, z); if (d < want) lo = t; else hi = t; } return d; }, [dk, x, z, want]); await calm(); await step(2); return d; };
    const S = () => p.evaluate(() => Object.assign(window.__swim.state(), window.__ezra.state()));
    // walk: from (sx, sz) toward (tx, tz) with the stick held forward for n frames; where he ended, the closest he came to any piece, the biggest move in one frame
    const walk = async (dk, sx, sz, tx, tz, n, run) => { await tp(sx, sz, dk); await calm(); await p.evaluate(([a]) => { window.__api.CAM.yaw = a; window.__api.CAM.pitch = 0.2; }, [Math.atan2(tx - sx, tz - sz)]); await step(2);
      await p.keyboard.down('w'); if (run) await p.keyboard.down('Shift');
      const r = await p.evaluate(([dk, n]) => { const G = window.__G(), E = G.ezra, o = { min: 9, jump: 0, path: 0, in: 0 }; let x = E.x, z = E.z; for (let i = 0; i < n; i++) { G.lurchT = 99; G.lurch = 0; G.slipCd = 99; window.__ezra.step(1 / 30, 1, true); const d = window.__solid.dist(dk, E.x, E.z)[0], m = Math.hypot(E.x - x, E.z - z); o.min = Math.min(o.min, d); o.jump = Math.max(o.jump, m); o.path += m; if (d < 0) o.in++; x = E.x; z = E.z; } o.x = E.x; o.z = E.z; o.deck = E.deck; o.down = !!(E.m.rd || E.gettingUp); return o; }, [dk, n]);
      await p.keyboard.up('w'); if (run) await p.keyboard.up('Shift'); await step(2); return r; };
    const st = await p.evaluate(() => ({ s: window.__solid.stats(), fab: window.__fab.stats().collAdded, extra: 'ABCDE'.split('').map((k) => (window.__G().extra[k] || []).length) }));
    if (st.s.err || st.s.off) return 'the furniture is not solid: ' + J([st.s.err, st.s.off]);
    for (const dk of 'ABCDE') if (!(st.s.n[dk] >= 10)) return 'deck ' + dk + ' has only ' + st.s.n[dk] + ' solid pieces';
    if (st.fab !== 0) return 'colliders were added to a deck (' + st.fab + ')';
    const at = (dk, x, z) => p.evaluate(([dk, x, z]) => window.__solid.list(dk).filter((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1)[0] || null, [dk, x, z]);
    // 1. head on, from each side that has room: he stops with his body against the edge, never inside
    const PIECES = [['a dining table', 'B', 30.5, 6.1, 'NSWE'], ['the bar', 'B', 22.1, 15.25, 'N'], ['a bed', 'C', 12.8, 4.2, 'SE'], ['a bunk', 'D', 14.45, 5.6, 'S'], ['an engine', 'E', 28, 6, 'SWE']];
    for (const [name, dk, px, pz, sides] of PIECES) { const q = await at(dk, px, pz); if (!q) { fails.push(name + ' is not solid'); continue; }
      for (const sd of sides) { const cx = Math.max(q.x0 + 0.2, Math.min(q.x1 - 0.2, px)), cz = Math.max(q.z0 + 0.2, Math.min(q.z1 - 0.2, pz)), far = 1.2;
        const from = sd === 'N' ? [cx, q.z0 - far] : sd === 'S' ? [cx, q.z1 + far] : sd === 'W' ? [q.x0 - far, cz] : [q.x1 + far, cz], want = sd === 'N' ? q.z0 - 0.3 : sd === 'S' ? q.z1 + 0.3 : sd === 'W' ? q.x0 - 0.3 : q.x1 + 0.3;
        for (const run of [false, true]) { const r = await walk(dk, from[0], from[1], cx, cz, 45, run), got = sd === 'N' || sd === 'S' ? r.z : r.x;
          if (r.down) continue; // he slipped at a run: nothing to measure
          if (!(r.min > 0.285)) fails.push(name + ' from ' + sd + (run ? ' at a run' : '') + ': he got into it (' + r2(r.min) + ' from its edge, wanted 0.3)');
          if (!(Math.abs(got - want) < 0.06)) fails.push(name + ' from ' + sd + (run ? ' at a run' : '') + ': he did not stop at its edge (at ' + r2(got) + ', edge + body is ' + r2(want) + ')'); } } }
    // 2. at a slant: he slides along the edge and goes on round the corner, without sticking
    { const q = await at('B', 30.5, 6.1), r = await walk('B', q.x0 - 0.5, q.z1 + 1.2, q.x1 - 0.2, q.z1 - 0.5, 75);
      if (!(r.min > 0.285)) fails.push('sliding along a table he got into it (' + r2(r.min) + ')');
      if (!(r.x > q.x1 + 0.2 && r.z < q.z1 + 0.2)) fails.push('he stuck on the table instead of sliding along it and round the corner (ended ' + r2(r.x) + ',' + r2(r.z) + ', the corner is ' + r2(q.x1) + ',' + r2(q.z1) + ')');
      const r3 = await walk('B', 40.2, 7.4, 39.0, 4.6, 60), pl = await p.evaluate(() => window.__solid.dist('B', 39, 5));
      if (!(pl[0] < 0) ) fails.push('the atrium pillar at 39,5 is not solid'); if (!(r3.min > 0.285)) fails.push('he walked into the atrium pillar (' + r2(r3.min) + ')'); if (!(r3.path > 1.2)) fails.push('he stuck on the pillar (moved ' + r2(r3.path) + ' m in 2 s)'); }
    // 3. put inside one (a script, the water): he is walked out of the nearest free side, not thrown, and not into a wall
    for (const [dk, x, z, name] of [['B', 30.5, 6.1, 'a table'], ['C', 12.8, 4.2, 'a bed against the wall'], ['D', 14.45, 5.6, 'a bunk'], ['E', 28, 6, 'an engine']]) { await tp(x, z, dk); await calm();
      const r = await p.evaluate(([dk]) => { const G = window.__G(), E = G.ezra, o = { jump: 0, n: 0 }; let x = E.x, z = E.z; for (let i = 0; i < 90; i++) { G.lurchT = 99; window.__ezra.step(1 / 30, 1, true); o.jump = Math.max(o.jump, Math.hypot(E.x - x, E.z - z)); x = E.x; z = E.z; if (window.__solid.dist(dk, x, z)[0] < 0.29) o.n = i + 1; } o.d = window.__solid.dist(dk, x, z)[0]; o.free = window.__solid.free(dk, x, z, 0.29); o.x = x; o.z = z; return o; }, [dk]);
      if (!(r.d > 0.285 && r.free)) fails.push('left inside ' + name + ' ' + J([r2(r.d), r.free, r2(r.x), r2(r.z)])); if (!(r.jump < 0.25)) fails.push('thrown out of ' + name + ' in one frame (' + r2(r.jump) + ' m)'); if (!(r.n < 80)) fails.push('took ' + r.n + ' frames to leave ' + name); }
    // 4. routes. An independent fill on a 0.2 m grid for a body of his width, without and with the pieces: every stair, ladder, boat,
    //    doorway, start and family spot that could be reached still can, from the same part of the deck, and no big part is cut off.
    //    And on the passengers' own 0.5 m route grid no piece stands on a stair or a doorway cell.
    const routes = await p.evaluate(() => { const D = window.__DECKS, api = window.__api, out = {}, cs = 0.2, W = 460, H = 100, N = W * H, R = 0.3, GW = 184, GH = 40;
      const dist = (c, x, z) => c.r ? Math.hypot(x - c.x, z - c.z) - c.r : Math.hypot(Math.max(c.x0 - x, 0, x - c.x1), Math.max(c.z0 - z, 0, z - c.z1));
      const SPOTS = [['E', 10, 10], ['C', 37, 14], ['D', 67.5, 6], ['B', 69, 14], ['D', 67.2, 6.4], ['C', 19.2, 14.6], ['C', 38.5, 6.2], ['B', 44, 6], ['D', 56, 6], ['B', 52, 2.4], ['A', 46, 8]];
      for (const dk of 'ABCDE') { const d = D[dk], pieces = window.__solid.list(dk).filter((q) => !q.open), walls = d.coll;
        const fill = (list) => { const f = new Uint8Array(N); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + 0.5) * cs, z = (j + 0.5) * cs; if (!d.lab[Math.floor(x / 0.5) + Math.floor(z / 0.5) * GW]) continue; let ok = true; for (const L of list) { for (let k = 0; k < L.length; k++) { const c = L[k]; if (x < c.x0 - R || x > c.x1 + R || z < c.z0 - R || z > c.z1 + R) continue; if (dist(c, x, z) < R) { ok = false; break; } } if (!ok) break; } f[i + j * W] = ok ? 1 : 0; } return f; };
        const label = (f) => { const lab = new Int32Array(N), size = [0], q = new Int32Array(N); let n = 0; for (let s = 0; s < N; s++) { if (!f[s] || lab[s]) continue; n++; let h = 0, t = 0; q[t++] = s; lab[s] = n; while (h < t) { const c = q[h++], ci = c % W; for (const nb of [ci > 0 ? c - 1 : -1, ci < W - 1 ? c + 1 : -1, c - W, c + W]) if (nb >= 0 && nb < N && f[nb] && !lab[nb]) { lab[nb] = n; q[t++] = nb; } } size.push(t); } return { lab, size }; };
        const f0 = fill([walls]), f1 = fill([walls, pieces]), L0 = label(f0), L1 = label(f1), main = {}, cnt = {};
        for (let c = 0; c < N; c++) if (f1[c]) { const k = L0.lab[c] + ':' + L1.lab[c]; cnt[k] = (cnt[k] || 0) + 1; }
        for (const k in cnt) { const a = k.split(':')[0]; if (!main[a] || cnt[k] > cnt[a + ':' + main[a]]) main[a] = +k.split(':')[1]; }
        const keys = []; api.STAIRS().forEach((s) => { if (s.at[dk]) keys.push([s.at[dk][0], s.at[dk][1], s.id]); }); if (dk === 'A') api.boats().forEach((bt) => keys.push([bt.x, bt.z < 10 ? 2.6 : 17.4, bt.name]));
        SPOTS.forEach((s) => { if (s[0] === dk) keys.push([s[1], s[2], 'spot']); });
        d.doorRuns.forEach((dr) => { const r = dr.r, line = (r.line + 1) * 0.5; Object.keys(dr.open).forEach((c) => { const a = (+c + 0.5) * 0.5; [-0.75, 0.75].forEach((o) => keys.push(r.h ? [a, line + o, 'door'] : [line + o, a, 'door'])); }); });
        const lost = []; keys.forEach((k) => { const ci = Math.floor(k[0] / cs), cj = Math.floor(k[1] / cs), was = {}; let ok = false; for (let j = cj - 3; j <= cj + 3; j++) for (let i = ci - 3; i <= ci + 3; i++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const c = i + j * W; if (f0[c] && L0.size[L0.lab[c]] >= 40) was[L0.lab[c]] = 1; }
          if (!Object.keys(was).length) return; for (let j = cj - 3; j <= cj + 3; j++) for (let i = ci - 3; i <= ci + 3; i++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const c = i + j * W; if (f1[c] && was[L0.lab[c]] && L1.lab[c] === main[L0.lab[c]]) ok = true; } if (!ok) lost.push(k.map((v) => typeof v === 'number' ? +v.toFixed(1) : v)); });
        const cut = []; for (const k in cnt) { const a = k.split(':')[0], b2 = +k.split(':')[1]; if (b2 !== main[a] && cnt[k] >= 100) cut.push(cnt[k]); }
        // the passengers' grid
        const mask = window.__solid.mask(dk), bad = []; api.STAIRS().forEach((s) => { const a = s.at[dk]; if (a && mask[Math.floor(a[0] / 0.5) + Math.floor(a[1] / 0.5) * GW]) bad.push(s.id); });
        d.doorRuns.forEach((dr) => { const r = dr.r; Object.keys(dr.open).forEach((c) => { const cc = +c, cells = r.h ? [cc + r.line * GW, cc + (r.line + 1) * GW] : [r.line + cc * GW, r.line + 1 + cc * GW]; cells.forEach((ce) => { if (mask[ce]) bad.push('door ' + (ce % GW) / 2 + ',' + ((ce / GW) | 0) / 2); }); }); });
        let s0 = 0, s1 = 0; for (let c = 0; c < N; c++) { s0 += f0[c]; s1 += f1[c]; }
        out[dk] = { keys: keys.length, lost, cut, bad, free0: s0, free1: s1, pieces: pieces.length }; } return out; });
    for (const dk of 'ABCDE') { const r = routes[dk];
      if (r.lost.length) fails.push('deck ' + dk + ': ' + r.lost.length + ' places can no longer be reached, first ' + J(r.lost[0]));
      if (r.cut.length) fails.push('deck ' + dk + ': the furniture cuts off ' + r.cut.length + ' part(s) of the deck (' + r.cut.map((c) => (c * 0.04).toFixed(1) + ' m2').join(', ') + ')');
      if (r.bad.length) fails.push('deck ' + dk + ': a piece stands on a passenger route node ' + J(r.bad.slice(0, 3)));
      if (!(r.free1 < r.free0 && r.free1 > r.free0 * 0.55)) fails.push('deck ' + dk + ': walkable floor went from ' + r.free0 + ' to ' + r.free1 + ' cells'); }
    // 5. climbing still works: waist deep by a dining table, Space hauls him up onto it, Space again lowers him, and he is left standing clear of it
    await tp(30.5, 7.2, 'B'); await depthTo('B', 30.5, 7.2, 1.0); await tp(30.5, 7.2, 'B'); await calm(); await p.evaluate(() => { window.__api.CAM.yaw = Math.PI; }); await step(12); let s = await S();
    if (s.near !== 'A dining table') fails.push('no table to climb onto offered beside a solid table (' + s.near + ')');
    await p.keyboard.press(' '); for (let i = 0; i < 60; i++) { await step(1); s = await S(); if (s.perch === 'on') break; }
    if (s.perch !== 'on' || !(Math.abs(s.rootY - 0.52) < 0.04)) fails.push('he could not climb onto the table (' + s.perch + ', y ' + r2(s.rootY) + ')');
    const onTop = await p.evaluate(() => { const E = window.__G().ezra; return window.__solid.dist('B', E.x, E.z)[0]; }); await step(20);
    const stay = await p.evaluate(() => { const E = window.__G().ezra; return window.__solid.dist('B', E.x, E.z)[0]; }); if (!(onTop < 0 && Math.abs(stay - onTop) < 0.02)) fails.push('sitting on the table he was pushed about (' + r2(onTop) + ' then ' + r2(stay) + ')');
    await p.keyboard.press(' '); for (let i = 0; i < 60; i++) { await step(1); s = await S(); if (!s.perch) break; } await step(20);
    const off = await p.evaluate(() => { const E = window.__G().ezra; return [window.__solid.dist('B', E.x, E.z)[0], E.sy || 0]; });
    if (s.perch || !(off[0] > 0.28)) fails.push('he did not get back down clear of the table (' + s.perch + ', ' + r2(off[0]) + ' from it)');
    // 6. afloat with the water well over a ration-hall bench he swims on over it (to the table beyond, which stands too high); when the water drops him on it he is walked off
    const mt = await at('D', 57.7, 11.85); if (!mt) fails.push('the ration hall bench at 57.7,11.85 is not solid');
    else { const zs = mt.z0 - 0.33; await tp(57.7, zs, 'D'); await depthTo('D', 57.7, zs, 2.2); await tp(57.7, zs, 'D'); for (let i = 0; i < 30; i++) { await step(6); await calm(); s = await S(); if (s.afloat && !s.under && s.sub < 0.03) break; }
      if (!s.afloat || !(await p.evaluate(() => window.__G().running))) fails.push('not afloat for the swim over the bench ' + J([s.afloat, r2(s.depth)]));
      else { await p.evaluate(([zs]) => { const E = window.__G().ezra; E.x = 57.7; E.z = zs; window.__api.CAM.yaw = 0; window.__api.CAM.pitch = 0.2; }, [zs]); await step(2); await p.keyboard.down('w');
        const r = await p.evaluate(([z0, z1]) => { const G = window.__G(), E = G.ezra, o = { over: 0, max: 0 }; for (let i = 0; i < 150; i++) { G.lurchT = 99; G.lurch = 0; G.breath = 1; G.warm = 1; window.__ezra.step(1 / 30, 1, true); if (E.z > z0 && E.z < z1) o.over++; o.max = Math.max(o.max, E.z); } o.af = window.__swim.state().afloat; return o; }, [mt.z0, mt.z1]); await p.keyboard.up('w');
        if (!(r.over >= 5 && r.max > mt.z0 + 0.1)) fails.push('afloat above the bench (top ' + r2(mt.top) + ', water ' + r2(s.depth / 2) + ') he did not pass over it ' + J([r.over, r2(r.max), r2(mt.z0), r.af]));
        await p.evaluate(([x, z]) => { const E = window.__G().ezra; E.x = x; E.z = z; }, [57.7, (mt.z0 + mt.z1) / 2]); await depthTo('D', 57.7, 11.85, 0.5); await calm(); await step(60);
        const d = await p.evaluate(() => { const E = window.__G().ezra; return [window.__solid.dist('D', E.x, E.z)[0], window.__solid.free('D', E.x, E.z, 0.29), E.x, E.z]; }); if (!(d[0] > 0.28 && d[1])) fails.push('when the water dropped him on the bench he was left inside it ' + J(d.map(r2))); } }
    // 7. cost: the pass that runs every frame, the look that runs once a second, and what collide() costs with the block on and off
    //    (about three calls a frame for Ezra and one for each passenger: together well under 0.1 ms a frame)
    await tp(30.5, 7.1, 'B'); await step(2); const cost = await p.evaluate(() => window.__solid.cost(20000));
    if (!(cost.ezra < 0.02)) fails.push('Ezra\'s pass costs ' + cost.ezra.toFixed(4) + ' ms a call (budget 0.02)'); if (!(cost.look < 0.3)) fails.push('the once-a-second look costs ' + cost.look.toFixed(3) + ' ms');
    if (!(cost.ezOn - cost.ezOff < 0.02 && (cost.entOn == null || cost.entOn - cost.entOff < 0.004))) fails.push('collide() costs more with the furniture: Ezra ' + cost.ezOff.toFixed(4) + ' -> ' + cost.ezOn.toFixed(4) + ' ms, a passenger ' + (cost.entOff || 0).toFixed(4) + ' -> ' + (cost.entOn || 0).toFixed(4) + ' ms a call');
    // 8. passengers are never stopped: one standing in a table stays where she is, one following him comes straight through
    const pas = await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, E = G.ezra, e = G.ents.filter((q) => !q.family && q.state === 'idle' && !q.m.rd)[0]; if (!e) return null; e.m.root.parent.remove(e.m.root); e.deck = 'B'; D.B.group.add(e.m.root); e.x = 34.5; e.z = 6.1; e.vx = e.vz = 0; e.trail.length = 0; const x0 = e.x, z0 = e.z; for (let i = 0; i < 30; i++) window.__ezra.step(1 / 30, 1, true); return [Math.hypot(e.x - x0, e.z - z0), e.state]; });
    if (pas && pas[1] === 'idle' && !(pas[0] < 0.05)) fails.push('a passenger standing in a table was moved ' + r2(pas[0]) + ' m');
    if (p.errs.length) fails.push(p.errs[0]); await p.close();
    // 9. a piece THE LAST ACT lets slide stops blocking at once, and blocks again when it is put back
    p = await page(b, 'flood-test.html', { viewport: { width: 640, height: 400 }, storage: { 'nh.testLast': '1' } }); await FLOOD.start(p); await p.evaluate(() => window.__flood.pin(true)); await wait(p, 600); await step(4);
    const loose = await p.evaluate(() => { const out = []; for (const dk of 'ABCDE') window.__solid.list(dk).forEach((q) => { if (q.loose) out.push([dk, (q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, Math.min(q.x1 - q.x0, q.z1 - q.z0)]); }); return { n: out.length, first: out.sort((a, c) => c[3] - a[3])[0], src: window.__lastact.state().src }; });
    if (!loose.n) fails.push('no solid piece is tied to a loose thing of the last act (' + loose.src + ' sources)');
    else { const [dk, x, z] = loose.first, inside = async () => { await tp(x, z, dk); await calm(); await step(45); return p.evaluate(([dk, x, z]) => { const E = window.__G().ezra; return Math.hypot(E.x - x, E.z - z); }, [dk, x, z]); };
      const gone = (v) => p.evaluate(([dk, x, z, v]) => { window.__lastact.LA.src.forEach((s) => { if (s.dk === dk && s.box && x > s.box[0] && x < s.box[1] && z > s.box[4] && z < s.box[5]) s.gone = v; }); }, [dk, x, z, v]);
      const d0 = await inside(); await gone(true); const d1 = await inside(), open = await p.evaluate(([dk, x, z]) => window.__solid.list(dk).filter((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1).every((q) => q.open), [dk, x, z]); await gone(false); const d2 = await inside();
      if (!(d0 > 0.3)) fails.push('a loose piece that has not moved is not solid (he stayed ' + r2(d0) + ' m from its middle)'); if (!(d1 < 0.05 && open)) fails.push('a piece that has slid away still blocks (moved ' + r2(d1) + ' m off its place, open ' + open + ')'); if (!(d2 > 0.3)) fails.push('a piece put back for a new night does not block again (' + r2(d2) + ')'); }
    if (p.errs.length) fails.push(p.errs[0]);
    return fails.length ? fails.slice(0, 6).join(' | ') : true;
  }],
  ['the tilt: level ship is left alone; on a listed deck the camera shows the room leaning by what the tunables say, Ezra and the others stand to the world\'s up, lanterns hang down, bottles roll, the level shows the low side, a lurch is felt, the switch puts it all back', async (b) => {
    const p = await page(b, 'flood-test.html', { viewport: { width: 844, height: 390 } }); await FLOOD.start(p); await wait(p, 600);
    const J = JSON.stringify, ev = (f, a) => p.evaluate(f, a), r1 = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'number' ? +v.toFixed(2) : v)));
    if (!(await ev(() => !!(window.__tilt && window.__tilt.state && window.__tilt.T)))) return 'window.__tilt is missing';
    // everything measured in one frame: the hook's own state beside what the scene graph says
    const read = () => ev(() => { const G = window.__G(), E = G.ezra, T = window.__tilt.T, st = window.__tilt.state(), D = window.__DECKS[E.deck], g = D.group, cam = window.__cam; g.updateWorldMatrix(true, false); cam.updateMatrixWorld();
      const m = g.matrixWorld.elements, n = [m[4], m[5], m[6]], c = cam.matrixWorld.elements, deg = 180 / Math.PI;
      const roll = Math.atan2(n[0] * c[0] + n[1] * c[1] + n[2] * c[2], n[0] * c[4] + n[1] * c[5] + n[2] * c[6]) * deg, shipOff = Math.acos(Math.min(1, n[1])) * deg;
      const im = g.getObjectByName('tilt-lanterns'); let lanOff = -1, lanN = 0, lanVis = false;
      if (im) { lanVis = im.visible; lanN = im.count; lanOff = 0; const M = new THREE.Matrix4(), v = new THREE.Vector3(); for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); if (Math.hypot(M.elements[0], M.elements[1], M.elements[2]) < 0.5) continue; /* the one in front of the lens is not drawn */ M.premultiply(g.matrixWorld); v.set(0, -1, 0).transformDirection(M); lanOff = Math.max(lanOff, Math.acos(Math.min(1, -v.y)) * deg); } }
      const want = Math.max(-T.camMax, Math.min(T.camMax, st.cam.seen * T.camGain)) * st.cam.share + (st.cam.seen < 0 ? -1 : 1) * st.cam.kick;
      const gEl = document.getElementById('attG'); G.breath = 1; G.warm = 1; G.hp = 1;
      return { st, roll, shipOff, lanOff, lanN, lanVis, want, gauge: gEl ? +gEl.style.opacity : -1, fin: [roll, shipOff, lanOff, want].every((x) => x === x && isFinite(x)) }; });
    const setT = async (t) => { await ev((t) => { const G = window.__G(); G.t = t; G.breath = 1; G.warm = 1; window.__api.RUN().breach2 = null; window.__flood.snap(); G.lurchT = 60; }, t); };
    // a level ship: nothing is turned, nothing is shown
    await setT(0.2); await FLOOD.tp(p, 27, 10, 'C'); await ev(() => { window.__api.CAM.yaw = 1.57; window.__api.CAM.pitch = 0.05; }); await wait(p, 1500); await setT(0.2); await wait(p, 300);
    await p.waitForFunction(() => { const s = window.__tilt.state(); window.__G().t = 0.2; return s.roll.live === 0 && s.body.k < 0.01; }, null, { timeout: 15000 }).catch(() => 0); // (whatever the first seconds of the night set going has been let go)
    const lv = await read();
    if (!(lv.st.on && !lv.st.nan && lv.fin && lv.st.total < 0.3 && Math.abs(lv.st.cam.extra) < 0.3 && lv.st.body.offUp < 0.3 && lv.gauge === 0 && lv.st.roll.live === 0 && lv.lanOff < 0.6)) return 'the tilt block does something on a level ship ' + J(r1(lv));
    // eight degrees of list, looking along the cabin passage
    await setT(250); await wait(p, 2500); await setT(250); await wait(p, 500);
    const a = await read(), T0 = await ev(() => Object.assign({}, window.__tilt.T));
    if (a.st.nan || !a.fin) return 'something is not a number ' + J(r1(a));
    if (!(a.st.total > 7 && a.st.total < 9.6 && Math.abs(a.shipOff - a.st.total) < 0.3)) return 'the attitude the hook reports is not the hull\'s ' + J(r1(a));
    if (!(a.st.cam.on && a.st.cam.share > 0.95 && Math.abs(a.st.cam.seen) > a.st.total * 0.6 && Math.abs(a.st.cam.extra - a.want) < 0.2 && Math.abs(a.roll - (a.st.cam.seen + a.st.cam.extra)) < 0.2 && Math.abs(a.st.cam.extra) > Math.min(T0.camMax, a.st.total * 0.6 * T0.camGain) - 0.3 && a.st.cam.extra * a.st.cam.seen > 0 && Math.abs(a.st.cam.extra) <= T0.camMax + 0.01 + Math.abs(a.st.cam.kick)))
      return 'the camera does not show the room leaning by what the tunables say ' + J(r1(a));
    if (!(a.st.body.k > 0.95 && a.st.body.offUp < 2 && a.st.body.othersOff < 2)) return 'Ezra (or someone standing near him) is not upright in the world on a listed deck ' + J(r1(a));
    // a lantern swings (she lurches, something goes off): over four seconds it must come to hang down and stay about there. One that leaned with the ship would never come within five degrees
    const lan = [a]; for (let i = 0; i < 10; i++) { await wait(p, 400); await setT(250); lan.push(await read()); } const lo = lan.map((q) => Math.max(q.lanOff, q.st.hang.off)); if (process.env.SHOW) console.log('    lanterns off plumb', lo.map((v) => v.toFixed(1)).join(' '), 'ship', a.shipOff.toFixed(1));
    if (!(a.lanN >= 6 && a.lanVis && a.st.hang.n === a.lanN && a.st.hang.clamped === 0 && lo.slice(-4).every((v) => v < 5) && Math.min(...lo) < 2.5)) return 'the lanterns do not hang down ' + lo.map((v) => v.toFixed(1)).join(' ') + ' ' + J(r1(a));
    if (!(a.gauge > 0.5 && Math.hypot(a.st.ball[0], a.st.ball[1]) > 3 && a.st.ball[0] * a.st.cam.seen > 0)) return 'the level does not show the low side ' + J(r1(a)); // looking along the ship, the ball lies to the side the room's up leans to
    const rolled = await p.waitForFunction(() => { const G = window.__G(); G.breath = 1; G.warm = 1; return window.__tilt.state().roll.moving > 0; }, null, { timeout: 15000 }).then(() => true).catch(() => false);
    if (!rolled) return 'no bottle rolls on an eight degree deck ' + J(r1((await read()).st.roll));
    // the tunables are what is used: no gain, no extra roll; no body share, he is square to the deck again
    await ev(() => { window.__tilt.T.camGain = 0; window.__tilt.T.bodyK = 0; }); await wait(p, 900); const z = await read();
    await ev((T0) => { window.__tilt.T.camGain = T0.camGain; window.__tilt.T.bodyK = T0.bodyK; }, T0);
    if (!(Math.abs(z.st.cam.extra) < 0.2 + Math.abs(z.st.cam.kick) && Math.abs(z.st.body.offUp - z.shipOff) < 1)) return 'the tunables are not what the block uses ' + J(r1(z));
    // a lurch: counted, and for a moment it shoves the camera and throws him
    await wait(p, 600); const l0 = (await read()).st.lurches; await ev(() => { window.__tilt.S.lurchCd = 0; window.__G().lurchT = 0.02; });
    const lur = await p.waitForFunction((l0) => { const s = window.__tilt.state(); return s.lurches > l0 && (s.stagger > 0 || s.cam.kick > 0); }, l0, { timeout: 8000 }).then(() => true).catch(() => false);
    if (!lur) return 'a lurch is not felt ' + J(r1((await read()).st));
    // switched off, everything is as it was
    await ev(() => { window.__tilt.off(true); }); await wait(p, 600); const off = await read(); await ev(() => { window.__tilt.off(false); });
    if (!(Math.abs(off.st.cam.extra) < 0.01 && Math.abs(off.st.body.offUp - off.shipOff) < 0.3 && !off.lanVis && off.gauge === 0 && off.st.body.others === 0)) return 'switching it off does not put things back ' + J(r1(off));
    await p.waitForFunction(() => window.__tilt.state().body.offUp < 3, null, { timeout: 12000 }).catch(() => 0); const back = await read(); if (!(back.st.body.offUp < 3 && back.lanVis)) return 'it did not come back on ' + J(r1(back));
    return p.errs.length ? p.errs[0] : true;
  }],
  ['water on the stairs: walking every flight up and down on a dry ship and on a listed late night he never floats or swims unless the water at his feet is really deep, a flooded stairwell is still swum, a ladder leaves him on his feet', async (b) => {
    const p = await page(b, 'flood-test.html', { viewport: { width: 320, height: 200 } }); await FLOOD.start(p);
    if (!(await p.evaluate(() => !!(window.__stairwater && window.__swim && window.__ezra && window.__flood)))) return 'the stair water hook is missing';
    await p.keyboard.down('w');
    // one walk, or one ladder, a frame at a time on the test clock. Every frame: is he afloat / in a swim band / in the swim pose, and how
    // deep is the water over his feet really (measured in the world: on a flight, the higher of the two decks' surfaces at the well's mouth)
    const run = (jobs) => p.evaluate((jobs) => {
      const G = window.__G(), D = window.__DECKS, E = G.ezra, api = window.__api, RUN = api.RUN(), VIS = 0.5, DT = 1 / 12, out = [];
      RUN.breach2 = null; RUN.surges = []; RUN.jam = null;
      const wells = window.__swim.wells();
      const place = (x, z, dk) => { if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); api.showDeck(dk); } E.x = x; E.z = z; E.vx = E.vz = 0; E.sw = null; E.sy = 0; G.trail.length = 0; G.vault = null; };
      const calm = () => { G.breath = 1; G.warm = 1; G.pleaT = 999; G.lurchT = 99; G.lurch = 0; G.slipCd = 99; E.fallT = 0; };
      const real = () => { const sw = E.sw, fy = D[E.deck].y + (E.sy || 0);
        if (!sw || !sw.w) { const d = api.depth(E.deck, E.x, G.t, E.z) - (E.sy || 0) / VIS; return [d, d]; }
        const w = sw.w, lo = w.decks[sw.k], hi = w.decks[sw.k + 1], mx = w.xn - w.dir * 0.5, z = Math.max(w.z0 + 0.02, Math.min(w.z1 - 0.02, E.z));
        const dl = api.depth(lo, mx, G.t, z), dh = api.depth(hi, mx, G.t, z), a = (D[lo].y + dl * VIS - fy) / VIS;
        return [Math.max(a, dh > 0.004 ? (D[hi].y + dh * VIS - fy) / VIS : -9), a]; };
      const setT = (t) => { G.t = t; window.__flood.snap(); calm(); window.__ezra.step(DT, 3, true); window.__flood.snap(); };
      for (const J of jobs) {
        const r = { id: J.id, from: J.from, dir: J.dir, t: J.t, frames: 0, bad: 0, swim: 0, deepSwim: 0, oldWrong: 0, first: null };
        const look = () => { const s = window.__swim.state(), tr = real(), sw = s.afloat || s.band === 'afloat' || s.band === 'under' || window.__ezra.state().kind === 'swim';
          r.frames++; if (sw) r.swim++; if (sw && tr[1] > 2.1) r.deepSwim++; if (E.sw && tr[0] < 0.9 && window.__stairwater.old() > 1.8) r.oldWrong++;
          if (sw && tr[0] < 0.9) { r.bad++; if (!r.first) r.first = { deck: E.deck, x: +E.x.toFixed(2), z: +E.z.toFixed(2), sy: +(E.sy || 0).toFixed(2), band: s.band, pose: window.__ezra.state().kind, real: +tr[0].toFixed(2) }; } };
        if (J.ladder) {
          const s = api.STAIRS().find((q) => q.id === J.id), ds = Object.keys(s.at).sort((a, c) => D[a].y - D[c].y), from = J.dir > 0 ? ds[0] : ds[1];
          place(s.at[from][0], s.at[from][1], from); setT(J.t); place(s.at[from][0], s.at[from][1], from); window.__ezra.step(DT, 8, true);
          r.before = window.__swim.state().afloat; api.changeDeck(s, J.dir); let after = 0;
          for (let i = 0; i < 200 && after < 12; i++) { calm(); window.__ezra.step(DT, 1, true); if (!G.climb) { after++; look(); } }
          r.done = !G.climb; r.end = E.deck; out.push(r); continue;
        }
        const w = wells.find((q) => q.id === J.id), k = w.decks.indexOf(J.from) - (J.dir > 0 ? 0 : 1);
        const zA = (w.z0 + w.zc) / 2, zB = (w.zc + w.z1) / 2, xo = w.xn - w.dir * 0.55, xl = w.xn + w.dir * (w.run + 0.6);
        const wp = J.dir > 0 ? [[xl, zA], [xl, zB], [w.xn - w.dir * 0.15, zB], [xo, zB]] : [[xl, zB], [xl, zA], [w.xn - w.dir * 0.15, zA], [xo, zA]], st = [xo, J.dir > 0 ? zA : zB];
        place(st[0], st[1], J.from); setT(J.t); place(st[0], st[1], J.from); window.__ezra.step(DT, 4, true);
        let wi = 0, after = 0;
        for (let i = 0; i < (J.max || 200) && after < 12; i++) {
          calm();
          if (wi < wp.length) { const dx = wp[wi][0] - E.x, dz = wp[wi][1] - E.z; if (Math.hypot(dx, dz) < 0.25) wi++; else api.CAM.yaw = Math.atan2(dx, dz); }
          if (wi >= wp.length) { after++; api.CAM.yaw = Math.atan2(-w.dir, 0); }
          window.__ezra.step(DT, 1, true); look();
        }
        r.done = wi >= wp.length; r.end = E.deck; r.want = w.decks[k + (J.dir > 0 ? 1 : 0)]; r.endAfloat = window.__swim.state().afloat; out.push(r);
      }
      return out;
    }, jobs);
    const wells = await p.evaluate(() => window.__swim.wells()), fails = [], J = JSON.stringify;
    const flights = []; for (const w of wells) for (let k = 0; k < w.decks.length - 1; k++) { flights.push({ id: w.id, from: w.decks[k], dir: 1 }); flights.push({ id: w.id, from: w.decks[k + 1], dir: -1 }); }
    const say = (r) => r.id + ' ' + r.from + (r.dir > 0 ? ' up' : ' down') + ' at ' + r.t;
    // 1. a dry ship: every flight of every stairwell, up and down. He gets there, and never floats. (The old reading, the drop to the
    //    upper floor counted as water, called the landing and the steps above it two metres deep: the check must have walked through that.)
    const dry = await run(flights.map((f) => Object.assign({ t: 100 }, f)));
    let oldWrong = 0;
    for (const r of dry) { oldWrong += r.oldWrong;
      if (!r.done || r.end !== r.want) fails.push('did not walk the flight ' + say(r) + ' (ended on ' + r.end + ')');
      if (r.bad) fails.push('swimming on a dry stair: ' + say(r) + ', ' + r.bad + ' of ' + r.frames + ' frames ' + J(r.first)); }
    if (!(oldWrong >= flights.length)) fails.push('the dry walks never crossed the part of a flight the old reading called deep (' + oldWrong + ' frames)');
    // 2. late, listed hard: the stairs on the high side and the high end are dry or shallow, the others are under. Whatever the water is
    //    at each, he swims only where it is deep
    const late = await run([['S-A', 'C', 1], ['S-A', 'B', -1], ['S-A', 'B', 1], ['S-A', 'A', -1], ['S-G', 'B', -1], ['S-G', 'C', -1], ['S-3', 'C', 1], ['S-3', 'B', -1]].map((f) => ({ id: f[0], from: f[1], dir: f[2], t: 385, max: 140 })));
    let shallow = 0; for (const r of late) { if (!r.swim) shallow++; if (r.bad) fails.push('swimming over shallow water on a listed late night: ' + say(r) + ', ' + r.bad + ' of ' + r.frames + ' frames ' + J(r.first)); }
    if (!(shallow >= 4)) fails.push('the late night had no dry or shallow stairs to walk (' + shallow + ')');
    // 3. a stairwell that really is under water is still swum: afloat at the foot, on his feet by the top
    const wet = (await run([{ id: 'S-3', from: 'D', dir: 1, t: 340, max: 320 }]))[0];
    if (wet.bad) fails.push('swimming over shallow water in the flooded stairwell: ' + wet.bad + ' frames ' + J(wet.first));
    if (!(wet.deepSwim >= 10)) fails.push('a flooded stairwell is not swum (' + wet.deepSwim + ' frames afloat over deep water of ' + wet.frames + ')');
    if (!(wet.done && wet.end === 'C' && !wet.endAfloat)) fails.push('did not come out of the flooded stairwell onto the deck above on his feet ' + J([wet.done, wet.end, wet.endAfloat]));
    // 4. a ladder from a flooded deck to a dry one: he is on his feet the frame he arrives
    const lad = await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, api = window.__api; G.t = 340; window.__flood.snap(); const out = [];
      api.STAIRS().forEach((s) => { if (!/^L-/.test(s.id)) return; const ds = Object.keys(s.at).sort((a, c) => D[a].y - D[c].y), lo = api.depth(ds[0], s.at[ds[0]][0], G.t, s.at[ds[0]][1]), hi = api.depth(ds[1], s.at[ds[1]][0], G.t, s.at[ds[1]][1]); if (lo > 1.9 && hi < 0.6) out.push([s.id, lo, hi]); else out.push([null, s.id, lo, hi]); }); return out; });
    const lid = (lad.find((q) => q[0]) || [])[0];
    if (!lid) fails.push('no ladder with a flooded foot and a dry top at 340 ' + J(lad));
    else { const r = (await run([{ id: lid, ladder: true, dir: 1, t: 340 }]))[0]; if (!r.before) fails.push('not afloat at the foot of the ' + lid + ' ladder'); if (!r.done || r.bad) fails.push('afloat on the dry deck at the top of the ' + lid + ' ladder: ' + r.bad + ' frames ' + J(r.first)); }
    await p.keyboard.up('w');
    if (p.errs.length) fails.push(p.errs[0]);
    return fails.length ? fails.slice(0, 6).join(' | ') : true;
  }],
  ['hands on people: a calm puts his hands on their arms face to face, a help-up keeps forearm to forearm while the hips rise, a led hand holds, breaks when he runs and is taken again, a shove moves both, a carried child stays on his hip, the embrace can be left by moving, holds and outcomes as before', async (b) => {
    // Stepped with window.__ezra.step (whole frames of a fixed length), measured on the skeletons: nothing here is read off the screen.
    const p = await page(b, 'flood-test.html', { viewport: { width: 640, height: 400 }, storage: { 'nh.testBombs': '0' } }); await FLOOD.start(p); await p.evaluate(() => window.__flood.pin(true));
    if (!(await p.evaluate(() => !!(window.__touch && window.__touch.state().on)))) return 'the block is not running';
    const step = (n) => p.evaluate((n) => window.__ezra.step(1 / 30, n || 1, true), n), T = () => p.evaluate(() => window.__touch.state());
    // Ezra alone in the cabin-deck passage (or where asked), one chosen person beside him, nothing of the night's own at work
    const stage = (o) => p.evaluate((o) => { const G = window.__G(), D = window.__DECKS, E = G.ezra, dk = o.dk || 'C', x = o.x || 37.5, z = o.z || 10.5; window.__ezra.off();
      if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); window.__api.showDeck(dk); }
      E.x = x; E.z = z; E.sy = 0; E.sw = null; E.m.rd = null; E.gettingUp = false; E.act = null; E.vx = E.vz = 0; G.trail.length = 0; G.pleaT = 999; G.vault = null; G.lurchT = 99; G.slipCd = 99; window.__api.RUN().surges = []; G.breath = 1; G.warm = 1; G.torchOn = false; G.calmT = 0;
      E.carrying = null; E.shoulder = null; G.towing = null; G.followers.length = 0; G.hugT = 0; G.reunion = null; document.body.classList.remove('cine'); E.m.fig.rotation.y = Math.PI / 2; window.__api.CAM.yaw = Math.PI / 2; window.__api.CAM.pitch = 0.15;
      G.ents.forEach((e) => { if (e.carried) e.carried = null; if (e.state === 'follow' || e.state === 'tag' || e.state === 'towed') e.state = 'idle'; if (e.deck === dk && Math.abs(e.x - x) < 16 && !e.family) { e.x = x < 50 ? 87 : 5; e.trail.length = 0; } });
      ['noor', 'ila'].forEach((id) => { const e = G.byId[id]; e.m.root.parent.remove(e.m.root); e.deck = 'E'; D.E.group.add(e.m.root); e.x = 80; e.z = 10; e.state = 'idle'; e.carried = null; });
      const e = o.who === 'ila' || o.who === 'noor' ? G.byId[o.who] : G.ents.find((q) => q.id !== 'isolde' && (o.not || []).indexOf(q.id) < 0 && !q.family && !q.child && !q.leader && !q.warden && !q.plea && (q.state === 'idle' || q.state === 'go') && !G.ents.some((c) => c.leader === q.id) && q.traits.indexOf('elderly') < 0 && q.traits.indexOf('injured') < 0 && q.m.N);
      if (!e) return null; e.m.root.parent.remove(e.m.root); e.deck = dk; D[dk].group.add(e.m.root); e.x = x + (o.dx == null ? 1 : o.dx); e.z = z; e.trail.length = 0; e.sc = null; e.state = o.state || 'idle'; e.vx = e.vz = 0; e.fallT = 0; e.m.rd = null; e.gettingUp = false; e.frozeT = 99; e.m.fig.rotation.y = -Math.PI / 2; e.luggage = false; delete G.calmed[e.id];
      if (o.scene) window.__people.scene(e, o.scene); if (o.follow) { e.state = 'follow'; G.followers.push(e); } return e.id; }, o);
    // a hold of F on someone: every frame's measurements until the game says it is done (or the frames run out)
    const hold = async (id, max) => { const rows = []; await p.keyboard.down('f'); for (let i = 0; i < max; i++) { await step(1); const r = await p.evaluate((id) => { const G = window.__G(), e = G.byId[id], t = window.__touch.state(); return { c: G.calmT, st: e.state, sc: !!e.sc, calmed: !!G.calmed[id], k: t.kind, w: t.w, g: t.gap, fe: t.faceE, fp: t.faceP, hip: t.hipY, free: t.free, nan: t.nan, err: t.err, d: t.dist }; }, id); rows.push(r); if (r.c === 0 && i > 3) break; } await p.keyboard.up('f'); return rows; };
    const worst = (rs, ks) => Math.max(...rs.map((r) => Math.max(...ks.map((k) => (r.g[k] == null ? 9 : r.g[k]))))), used = [];
    // ---- calm: frames to the end with the block on and off are the same; hands on, face to face
    let id = await stage({ state: 'frozen' }); if (!id) return 'no one free to stage'; used.push(id); await step(8);
    let rows = await hold(id, 70); const nOn = rows.length, late = rows.filter((r) => r.c > 0.55);
    if (rows[nOn - 1].st === 'frozen' || !rows[nOn - 1].calmed) return 'the calm did not end as it used to: ' + JSON.stringify(rows[nOn - 1]);
    if (!late.length || late.some((r) => r.k !== 'calm')) return 'no calm between them while F was held';
    if (worst(late, ['eL', 'eR']) > 0.05) return 'his hands are not on their arms during the calm (worst ' + worst(late, ['eL', 'eR']).toFixed(3) + ' m)';
    if (worst(late, ['pL', 'pR']) > 0.07) return 'their hands are not on his forearms (worst ' + worst(late, ['pL', 'pR']).toFixed(3) + ' m)';
    if (late.some((r) => r.fe < 0.9 || r.fp < 0.9)) return 'they are not facing each other during the calm ' + JSON.stringify(late.find((r) => r.fe < 0.9 || r.fp < 0.9));
    if (rows.some((r) => r.free === false || r.nan || r.err)) return 'someone was drawn inside a wall, or the rig broke, during the calm';
    await step(30); let t = await T(); if (t.st.calms !== 1) return 'the calm that worked was not seen as one ' + JSON.stringify(t.st);
    await p.evaluate(() => window.__touch.off(true)); const id0 = await stage({ state: 'frozen', not: used }); used.push(id0); await step(8); const rows0 = await hold(id0, 70); await p.evaluate(() => window.__touch.off(false));
    const held = (rs) => rs.filter((r) => r.c > 0).length; /* (frames the bar was filling; 39 thirtieths is exactly the hold, so rounding in the frame clock can make it one more) */ if (Math.abs(held(rows0) - held(rows)) > 1 || rows0[rows0.length - 1].st === 'frozen') return 'the calm takes ' + held(rows) + ' frames with hands and ' + held(rows0) + ' without';
    // let go early: they are not calmed, and they shrug him off
    id = await stage({ state: 'frozen', not: used }); used.push(id); await step(8); await p.keyboard.down('f'); await step(22); await p.keyboard.up('f'); await step(6); t = await T();
    const early = await p.evaluate((id) => { const G = window.__G(); return { st: G.byId[id].state, calmed: !!G.calmed[id] }; }, id);
    if (early.st !== 'frozen' || early.calmed) return 'letting go early calmed them ' + JSON.stringify(early); if (t.st.shrugs !== 1 || !t.fx.some((f) => f.kind === 'shrug')) return 'letting go early: no shrug ' + JSON.stringify(t.fx);
    await step(40);
    // ---- help-up: forearm to forearm while the hips come up without a dip, in as many frames as before
    id = await stage({ scene: 'sit', dx: 0.8, not: used }); used.push(id); await step(30); rows = await hold(id, 70); const nUp = rows.length, pull = rows.filter((r) => r.c > 0.4);
    if (rows[nUp - 1].sc || !rows[nUp - 1].calmed) return 'holding F did not get them up ' + JSON.stringify(rows[nUp - 1]);
    if (!pull.length || pull.some((r) => r.k !== 'up')) return 'no help-up between them while F was held';
    if (worst(pull, ['eR', 'pR']) > 0.1) return 'the grip opens during the pull (worst ' + worst(pull, ['eR', 'pR']).toFixed(3) + ' m)';
    for (let i = 1; i < rows.length - 1; i++) if (rows[i].hip < rows[i - 1].hip - 0.006) return 'their hips dip on the way up at frame ' + i + ' (' + rows[i - 1].hip + ' to ' + rows[i].hip + ')';
    if (!(rows[nUp - 2].hip - rows[0].hip > 0.4)) return 'their hips did not rise (' + rows[0].hip + ' to ' + rows[nUp - 2].hip + ')';
    if (rows.some((r) => r.free === false || r.nan || r.err)) return 'someone was drawn inside a wall, or the rig broke, during the help-up';
    await p.evaluate(() => window.__touch.off(true)); const idu = await stage({ scene: 'sit', dx: 0.8, not: used }); used.push(idu); await step(30); const rowsU = await hold(idu, 70); await p.evaluate(() => window.__touch.off(false));
    if (Math.abs(held(rowsU) - held(rows)) > 1) return 'the help-up takes ' + held(rows) + ' frames with hands and ' + held(rowsU) + ' without';
    await step(30);
    // ---- leading: the hand holds while they walk, lets go when he runs on, and is taken again when he waits
    id = await stage({ dx: -1, follow: true, not: used }); used.push(id); await step(25); let pr = (await T()).pairs.find((q) => q.b === id);
    if (!pr || !pr.held || pr.gap > 0.12) return 'a follower beside him does not have his hand ' + JSON.stringify(pr);
    await p.keyboard.down('w'); let lost = 0, seen = 0; for (let i = 0; i < 12; i++) { await step(4); pr = (await T()).pairs.find((q) => q.b === id); if (i > 2) { seen++; if (!pr || !pr.held || pr.gap > 0.12) lost++; } }
    if (lost > 1) return 'the hand is lost while walking together (' + lost + ' of ' + seen + ' looks) ' + JSON.stringify(pr);
    await p.keyboard.down('Shift'); await step(30); t = await T(); pr = t.pairs.find((q) => q.b === id); await p.keyboard.up('Shift'); await p.keyboard.up('w');
    if (pr && pr.held) return 'the hand is still held when he has run on ahead ' + JSON.stringify(pr); if (!t.st.breaks) return 'the hold never broke';
    await step(70); pr = (await T()).pairs.find((q) => q.b === id); if (!pr || !pr.held || pr.gap > 0.12) return 'the hand is not taken again when he waits ' + JSON.stringify(pr);
    const ledAt = await p.evaluate((id) => { const G = window.__G(), e = G.byId[id]; return { st: e.state, n: G.followers.length }; }, id); if (ledAt.st !== 'follow' || pr.off > 2.7) return 'the led person is not where they should be ' + JSON.stringify([ledAt, pr]);
    // ---- a shove: he goes in with the shoulder, they are thrown a step; the game still counts it as it did
    id = await stage({ dx: 3.2, not: used }); used.push(id); await p.evaluate(() => { window.__rnd = Math.random; Math.random = () => 0.99; }); await p.keyboard.down('w'); await p.keyboard.down('Shift'); let sh = null;
    for (let i = 0; i < 40 && !sh; i++) { await step(2); const q = await T(); if (q.st.shoves) { await step(8); const q2 = await T(); sh = { f: q2.fx.find((f) => f.kind === 'shove') || q2.last, live: q2.live }; } }
    await p.keyboard.up('w'); await p.keyboard.up('Shift'); await p.evaluate(() => { Math.random = window.__rnd; });
    if (!sh) return 'running into someone was not a shove'; if (!(await p.evaluate((id) => !!window.__G().shoved[id], id))) return 'the game did not count the shove';
    if (!(sh.f && sh.f.moved > 0.08)) return 'the one shoved was not thrown a step ' + JSON.stringify(sh); if (sh.live.indexOf('ezra') < 0) return 'his own body took no part in the shove ' + JSON.stringify(sh.live);
    await step(40);
    // ---- a child carried through deep water stays on his hip, its arms round his neck
    id = await stage({ who: 'ila', dk: 'D', x: 55, z: 9.5, dx: 0.6, follow: true });
    const deep = await p.evaluate(() => { const G = window.__G(); let lo = 100, hi = 475, d = 0; for (let i = 0; i < 14; i++) { const tt = (lo + hi) / 2; G.t = tt; window.__flood.snap(); d = window.__api.depthAt('D', 55, G.t, 9.5); if (d < 0.75) lo = tt; else hi = tt; } return d; });
    await step(40); t = await T(); if (t.kind !== 'hip' || t.with !== 'ila') return 'Ila in ' + deep.toFixed(2) + ' m of water is not on his hip ' + JSON.stringify({ k: t.kind, w: t.with });
    if (!(t.gap.hip < 0.45)) return 'the carried child is not at his hip (' + t.gap.hip + ' m)'; if (!(t.gap.pL < 0.08 && t.gap.pR < 0.08)) return 'her arms are not round his neck ' + JSON.stringify(t.gap); if (!(t.gap.eL < 0.08 && t.gap.eR < 0.08)) return 'his arms are not under her ' + JSON.stringify(t.gap);
    await p.keyboard.down('w'); await step(20); await p.keyboard.up('w'); t = await T(); if (t.kind === 'hip' && !(t.gap.hip < 0.45 && t.gap.pL < 0.1)) return 'she comes off his hip when he walks ' + JSON.stringify(t.gap);
    // ---- the family: an embrace with arms that arrive, and moving ends it once it has had its moment
    id = await stage({ who: 'noor', dx: 0.8 }); await p.evaluate(() => { const G = window.__G(); G.foundFamily = false; G.byId.noor.state = 'idle'; G.t = 200; window.__flood.snap(); }); await step(3); await p.evaluate(() => { const G = window.__G(), n = G.byId.noor; n.x = G.ezra.x + 0.8; n.z = G.ezra.z; n.state = 'idle'; }); await step(1); await p.keyboard.press('e'); await step(24); t = await T();
    const fam = await p.evaluate(() => { const G = window.__G(); return { hug: G.hugT, st: G.byId.noor.state, found: G.foundFamily }; });
    if (!fam.found || fam.st !== 'follow') return 'E on Noor did not join the family ' + JSON.stringify(fam); if (t.kind !== 'hug') return 'no embrace on finding Noor ' + JSON.stringify({ k: t.kind, hug: fam.hug });
    if (!(t.gap.eL < 0.13 && t.gap.eR < 0.13 && t.gap.pL < 0.13 && t.gap.pR < 0.13)) return 'their arms are not round each other ' + JSON.stringify(t.gap);
    if (!(fam.hug > 1.5)) return 'the embrace is already over ' + fam.hug; await step(8); await p.keyboard.down('w'); await step(6); await p.keyboard.up('w');
    const left = await p.evaluate(() => { const G = window.__G(); return { hug: G.hugT, skips: window.__touch.state().st.hugSkips }; }); if (left.hug > 0 || left.skips !== 1) return 'moving did not end the embrace ' + JSON.stringify(left);
    t = await T(); if (t.err || t.nan) return 'the block stopped itself, or a rig went bad';
    return p.errs.length ? p.errs[0] : true;
  }]
  ,
  ['the boat deck: dressed like a liner in a few draw calls of its own, baked, nothing in a doorway, stair mouth, boat station or the rail walk, every tier, empty davits after a boat, loose things still slide', async (b) => {
    const p = await page(b, 'flood-test.html', { viewport: { width: 844, height: 390 }, storage: { 'nh.testLast': '1' } }); await FLOOD.start(p); await wait(p, 800);
    const J = JSON.stringify, ev = (f, a) => p.evaluate(f, a), TS = () => ev(() => window.__topdeck.stats());
    const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t0 > ms) return null; await wait(p, 400); } };
    if (!(await ev(() => !!(window.__topdeck && window.__solid && window.__lastact)))) return 'no window.__topdeck';
    const coll0 = await ev(() => window.__DECKS.A.coll.length);
    await FLOOD.tp(p, 45, 10, 'A'); await ev(() => { const G = window.__G(); G.t = 190; }); await wait(p, 2500);
    // the dressing is there, rides in the deck's baked batches, and the rest is a handful of meshes
    const s = await TS(); if (s.off || s.err) return 'the block is off ' + J([s.off, s.err]);
    if (!(s.base >= 250 && s.fine >= 150 && s.pools >= 40 && s.lamps >= 15 && s.teak)) return 'the deck is hardly dressed ' + J({ base: s.base, fine: s.fine, pools: s.pools, lamps: s.lamps, teak: s.teak });
    if (s.baked < s.base * 0.97) return 'pieces left out of the bake: ' + s.baked + ' of ' + s.base;
    if (s.ownCalls > 6) return 'the dressing makes ' + s.ownCalls + ' draw calls of its own on Low (want 6 or fewer) ' + J(s.own);
    if (s.tris + s.ownTris > 9000) return 'over the triangle budget on Low: ' + (s.tris + s.ownTris);
    if (s.fineOn) return 'fine detail is drawn on the Low tier';
    if (!(s.boats.length === 6 && s.boats.every((q) => q.one && q.here && q.fallsGone === 0))) return 'each boat should be one mesh hanging in its falls ' + J(s.boats);
    // measured, not only counted: the same frame with and without this block's own meshes
    const dc = await ev(() => { const R = window.__R, T = window.__topdeck.TD, auto = R.info.autoReset; R.info.autoReset = true; const one = () => { R.setRenderTarget(null); R.render(window.__scene, window.__cam); return R.info.render.calls; };
      const a = one(), own = Object.keys(T.own).map((k) => T.own[k]), was = own.map((m) => m.visible); own.forEach((m) => { m.visible = false; }); const c = one(); own.forEach((m, i) => { m.visible = was[i]; }); R.info.autoReset = auto; return [a, c]; });
    if (dc[0] - dc[1] > 6 || dc[0] - dc[1] < 1) return 'its own meshes cost ' + (dc[0] - dc[1]) + ' draw calls in the fixed view (want 1 to 6) ' + J(dc);
    // nothing in the way, no colliders, and what SOLID FURNITURE made of it keeps clear too
    const bad = await ev(() => [window.__topdeck.intrusions(), window.__topdeck.intrusions(true), window.__solid.SOL.dropped.filter((d) => d[0] === 'A')]);
    if (bad[0].length) return bad[0].length + ' pieces stand where people pass, first: ' + J(bad[0][0]);
    if (bad[1].length) return bad[1].length + ' solid pieces stand where people pass, first: ' + J(bad[1][0]);
    if (bad[2].length) return 'solid furniture had to drop a piece on the boat deck ' + J(bad[2][0]);
    if ((await ev(() => window.__DECKS.A.coll.length)) !== coll0 || (await ev(() => window.__fab.stats().collAdded)) !== 0) return 'the dressing added colliders';
    // the roof of the forward house is gone while he is under it, and back when he steps out
    await FLOOD.tp(p, 69, 7, 'A'); if (!(await until(async () => { const q = await TS(); return q.roofIn && !q.own.tdRoof; }, 6000))) return 'the roof stays over his head ' + J((await TS()).own);
    await FLOOD.tp(p, 62, 3, 'A'); if (!(await until(async () => { const q = await TS(); return !q.roofIn && q.own.tdRoof; }, 6000))) return 'the roof did not come back';
    // power out: the lamplight turns dull red, and back
    await ev(() => { window.__DECKS.A.powerOut = true; }); const red = await until(async () => { const c = await ev(() => window.__topdeck.lampColor()); return c && c[0] > c[1] * 3 ? c : null; }, 6000); if (!red) return 'the lamplight does not change when the power is out ' + J(await ev(() => window.__topdeck.lampColor()));
    await ev(() => { window.__DECKS.A.powerOut = false; }); if (!(await until(async () => { const c = await ev(() => window.__topdeck.lampColor()); return c && Math.abs(c[0] - c[1]) < 0.01; }, 6000))) return 'the lamplight stayed red';
    // every tier draws it; the fine pieces only above Low
    for (const t of ['2', '3', '0']) { await ev((t) => window.NH_GFX.set(t), t); await wait(p, 1500); const q = await TS();
      if (q.err) return 'tier ' + t + ': ' + q.err; if (q.fineOn !== (t !== '0')) return 'tier ' + t + ': fine detail ' + (q.fineOn ? 'on' : 'off');
      if (!(q.own.tdLight && q.own.tdFalls && q.own.tdGlass && q.own.tdRoof && q.baked >= q.base * 0.97 && q.boats.every((o) => o.one))) return 'tier ' + t + ': something is missing ' + J(q.own);
      if (q.ownCalls > 7) return 'tier ' + t + ': ' + q.ownCalls + ' draw calls of its own'; }
    // a boat that has gone leaves its davits empty, the falls hanging
    const bt = await ev(() => { const B = window.__api.boats(); return { t: B[0].time, name: B[0].name }; });
    await FLOOD.tp(p, 64, 16.5, 'A'); await ev((t) => { const G = window.__G(); G.t = t + 10; G.breath = 1; G.warm = 1; }, bt.t);
    const gone = await until(async () => { const q = (await TS()).boats[0]; return !q.here && q.fallsGone === 2 && q.fallLen.every((l) => l > 1.9 && l < 2.7) ? q : null; }, 20000);
    if (!gone) return 'the first boat left no empty davits ' + J((await TS()).boats[0]);
    if (!(await TS()).boats.slice(1).some((q) => q.here && q.fallsGone === 0)) return 'the boats still aboard lost their falls';
    // the last act: the deck's loose things (this block's crates and chairs among them) still let go and slide
    const k = await ev(() => window.__lastact.kinds()); if (!((k['A:chest'] || 0) >= 6 && (k['A:deckchair'] || 0) >= 8)) return 'the loose things of the boat deck are not marked ' + J(k);
    await FLOOD.tp(p, 36, 15, 'A'); await ev(() => { const G = window.__G(); G.t = 432; G.breath = 1; G.warm = 1; }); await wait(p, 800); await ev(() => window.__lastact.burst(7));
    const sl = await until(async () => { await ev(() => { const G = window.__G(); G.breath = 1; G.warm = 1; }); const q = await ev(() => window.__lastact.state()); return q.stats.released >= 2 && (q.bodies.some((o) => o.dk === 'A' && Math.hypot(o.dx, o.dz) > 0.3) || q.stats.afloat >= 1) ? q : null; }, 40000);
    if (!sl) return 'loose things on the boat deck did not let go ' + J(await ev(() => { const q = window.__lastact.state(); return [q.stats, q.tan, q.bodies.slice(0, 4)]; }));
    const e2 = await TS(); if (e2.err) return 'the block stopped: ' + e2.err;
    const errs = p.errs.filter((e) => !/favicon|net::ERR/.test(e)); return errs.length ? 'errors: ' + errs[0].slice(0, 300) : true;
  }],
  ['hands on things: a piece lifted off someone pinned, lifted together, dropped early, and a thing carried in his hands', async (b) => {
    const p = await page(b, 'flood-test.html', { viewport: { width: 844, height: 390 }, storage: { 'nh.testWater': '' } }); await FLOOD.start(p);
    const fails = [], J = (o) => JSON.stringify(o), L = () => p.evaluate(() => window.__lift.state());
    if (!(await p.evaluate(() => !!(window.__lift && window.__ezra && window.__ezra.step)))) return 'no window.__lift';
    // run n fixed frames; each frame note what the lift is doing
    const run = (n, o) => p.evaluate(([n, o]) => { const G = window.__G(), out = []; o = o || {};
      for (let i = 0; i < n; i++) { G.lurchT = 99; G.pleaT = Math.max(G.pleaT, 50); if (o.keep) { const h = G.byId[o.keep]; if (h.state !== 'follow') h.state = 'follow'; if (G.followers.indexOf(h) < 0) G.followers.push(h); }
        window.__ezra.step(1 / 30, 1); const s = window.__lift.state(), pin = o.pin ? s.pins.find((q) => q.id === o.pin) : null;
        out.push({ cur: s.cur, done: s.done, bar: s.bar, grip: s.grip, gap: s.gap ? Math.max(s.gap[0], s.gap[1]) : null, h: s.h || (pin ? pin.h : null), end: s.end, ph: pin ? pin.ph : null, st: pin ? pin.state : null, k: s.k, hg: s.helper ? s.helper.grip : null, hgap: s.helper ? Math.max(s.helper.gap[0], s.helper.gap[1]) : null, hits: s.hits, off: s.held ? s.held.off : null, body: s.body });
        if (o.until && o.until.split(',').some((u) => (u === 'clear' && pin && (pin.ph === 'clear' || pin.ph === 'done')) || (u === 'up' && s.h && s.h[s.end] > 0.34) || (u === 'cleared' && window.__api.PROPS().some((q) => q.kind === 'beam' && q.cleared) && !s.cur))) break; }
      return out; }, [n, o]);
    const put = (x, z, dk, strong) => p.evaluate(([x, z, dk, strong]) => { const G = window.__G(), D = window.__DECKS; const t = G.ents.find((e) => !e.family && !e.child && e.state === 'idle' && e.id !== 'rafael' && !e.leader && !e.plea && !e.pleaded && e.m.N && (strong ? e.traits.includes('strong') : !e.traits.includes('strong'))) || (strong && G.ents.find((e) => !e.family && !e.child && e.state === 'idle' && !e.plea && e.m.N)); if (!t) return null;
      if (strong && !t.traits.includes('strong')) t.traits.push('strong'); t.m.root.parent.remove(t.m.root); t.deck = dk; D[dk].group.add(t.m.root); t.x = x; t.z = z; if (t.trail) t.trail.length = 0; return t.id; }, [x, z, dk, strong]);
    const clearAway = (keep) => p.evaluate((keep) => { const G = window.__G(), E = G.ezra; G.followers.length = 0; G.ents.forEach((e) => { if (keep.indexOf(e.id) < 0 && e.deck === E.deck && Math.abs(e.x - E.x) < 12) e.x = 60; }); window.__api.PROPS().forEach((q) => { if (!q.heavy && q.dk === E.deck && Math.hypot(q.x - E.x, q.z - E.z) < 4) { q.x += 30; q.g.position.x = q.x; } }); }, keep);
    // 1. alone: an open stretch of the aft well deck, someone pinned, Ezra a step away
    await FLOOD.tp(p, 8, 10, 'B'); const v1 = await put(11, 10, 'B', false); if (!v1) return 'nobody to pin'; await clearAway([v1]);
    if (!(await p.evaluate((id) => window.__lift.pin(id), v1))) return 'the pinned piece was not made';
    await run(20, { pin: v1 }); let s = await L(), pin = s.pins.find((q) => q.id === v1);
    if (pin.ph !== 'pinned' || pin.state !== 'pinned' || !(pin.under > pin.legH - 0.02 && pin.under < pin.legH + 0.03)) fails.push('pinned: the piece does not lie on their shins ' + J(pin));
    await FLOOD.tp(p, pin.x - Math.sin(pin.yaw) * 0.2, pin.z - Math.cos(pin.yaw) * 0.2 + 0.85, 'B'); await run(4, { pin: v1 });
    await p.keyboard.down('e'); let fr = await run(160, { pin: v1, until: 'clear' }); await p.keyboard.up('e');
    const held = fr.filter((f) => f.cur === 'pin' && f.grip > 0.97 && !f.done), rise = held.map((f) => f.h[f.end]);
    if (held.length < 30) fails.push('alone: his hands were on it for only ' + held.length + ' frames');
    const worst = Math.max.apply(null, held.map((f) => f.gap)); if (!(worst < 0.09)) fails.push('alone: a hand ' + worst.toFixed(3) + ' from the edge of the piece');
    let jump = 0, back = 0; for (let i = 1; i < rise.length; i++) { jump = Math.max(jump, rise[i] - rise[i - 1]); back = Math.min(back, rise[i] - rise[i - 1]); }
    if (!(jump < 0.07) || back < -0.002 || !(rise[rise.length - 1] - rise[0] > 0.5)) fails.push('alone: the piece did not rise smoothly (biggest step ' + jump.toFixed(3) + ', back ' + back.toFixed(3) + ', from ' + (rise[0] || 0).toFixed(2) + ' to ' + (rise[rise.length - 1] || 0).toFixed(2) + ')');
    if (!held.some((f) => f.body === 'heft')) fails.push('alone: no lifting pose');
    const phs = fr.map((f) => f.ph).filter((x, i, a) => i === 0 || a[i - 1] !== x).join('>'); if (!/^pinned>freeing>clear/.test(phs)) fails.push('alone: they went ' + phs);
    if (!(await p.evaluate((id) => !!window.__G().lifted[id], v1))) fails.push('alone: not counted as lifted');
    fr = await run(110, { pin: v1 }); s = await L(); pin = s.pins.find((q) => q.id === v1);
    if (pin.legs || pin.state === 'pinned' || Math.max(pin.h[0], pin.h[1]) > 0.02 || s.cur) fails.push('alone: not left clear with the piece down ' + J({ legs: pin.legs, st: pin.state, h: pin.h, cur: s.cur }));
    // 2. let go early: it drops back on them, and they are still under it
    const v2 = await put(14.5, 12.5, 'B', false); if (!v2) fails.push('nobody to pin a second time'); else {
      await p.evaluate((id) => window.__lift.pin(id), v2); await run(10, { pin: v2 }); s = await L(); pin = s.pins.find((q) => q.id === v2); const hits0 = s.hits;
      await FLOOD.tp(p, pin.x - Math.sin(pin.yaw) * 0.2, pin.z - Math.cos(pin.yaw) * 0.2 + 0.85, 'B'); await run(4, { pin: v2 });
      await p.keyboard.down('e'); fr = await run(120, { pin: v2, until: 'up' }); await p.keyboard.up('e'); const top = fr[fr.length - 1], e2 = top.end;
      if (!(top.h && top.h[e2] > 0.34)) fails.push('early: never got it up (' + J(top.h) + ')'); else {
        fr = await run(45, { pin: v2 }); const last = fr[fr.length - 1];
        if (!(last.h[e2] < 0.3) || last.ph !== 'pinned' || !(last.hits > hits0) || last.bar > 0.05) fails.push('early: let go and it did not drop back ' + J({ h: last.h, ph: last.ph, hits: last.hits - hits0, bar: last.bar }));
        let fall = 0; for (let i = 1; i < fr.length; i++) fall = Math.max(fall, fr[i - 1].h[e2] - fr[i].h[e2]); if (!(fall > 0.02 && fall < 0.2)) fails.push('early: it did not fall, it ' + (fall <= 0.02 ? 'sank' : 'jumped') + ' (' + fall.toFixed(3) + ' a frame)');
        if (await p.evaluate((id) => !!window.__G().lifted[id], v2)) fails.push('early: counted as lifted'); } }
    // 3. the passage wreckage: alone it will not come; with someone on the other end it does, and their hands are on it
    const wk = await p.evaluate(() => { const q = window.__api.PROPS().find((q) => q.kind === 'beam'); return q ? [q.x, q.z, q.dk] : null; });
    if (!wk) fails.push('no wreckage tonight'); else {
      const sd = wk[0] > 46 ? -1 : 1; await FLOOD.tp(p, wk[0] + sd * 0.62, wk[1] + 0.5, wk[2]); await clearAway([]); await run(4);
      await p.keyboard.down('e'); fr = await run(150); let top = fr[fr.length - 1];
      if (top.cur !== 'wreck' || !(top.k <= 0.281) || !(Math.max.apply(null, fr.map((f) => f.h ? Math.max(f.h[0], f.h[1]) : 0)) < 0.2) || await p.evaluate(() => window.__api.PROPS().find((q) => q.kind === 'beam').cleared)) fails.push('together: one man moved the wreckage ' + J({ cur: top.cur, k: top.k, h: top.h }));
      await p.keyboard.up('e'); await run(30);
      const h = await put(wk[0] + sd * 2.2, wk[1] - 0.2, wk[2], false) || await put(wk[0] + sd * 2.2, wk[1] - 0.2, wk[2], true);
      if (!h) fails.push('together: nobody to help'); else {
        await p.evaluate((id) => { const G = window.__G(), e = G.byId[id]; e.state = 'follow'; G.followers.push(e); }, h);
        await p.keyboard.down('e'); fr = await run(420, { keep: h, until: 'cleared' }); await p.keyboard.up('e');
        if (!(await p.evaluate(() => window.__api.PROPS().find((q) => q.kind === 'beam').cleared))) fails.push('together: two could not lift it ' + J(fr[fr.length - 1]));
        const up = fr.filter((f) => f.cur === 'wreck' && !f.done && f.k > 0.3);
        if (!up.length || up.some((f) => !(f.hg > 0.9))) fails.push('together: it moved without the helper\'s hands on it');
        const hw = Math.max.apply(null, up.map((f) => f.hgap)), ew = Math.max.apply(null, up.map((f) => f.gap)); if (!(hw < 0.09 && ew < 0.09)) fails.push('together: hands off the piece (his ' + ew.toFixed(3) + ', the helper\'s ' + hw.toFixed(3) + ')');
        if (up.length && !(Math.min(up[up.length - 1].h[0], up[up.length - 1].h[1]) > 0.4)) fails.push('together: it did not come up level ' + J(up[up.length - 1].h)); } }
    // 4. a thing in his hands stays in them: picked up, walked with, thrown
    const lt = await p.evaluate(() => { const E = window.__G().ezra, q = window.__api.PROPS().find((q) => ['crate', 'chair'].includes(q.kind) && !q.held) ; if (!q) return null; return [q.x, q.z, q.dk, q.kind]; });
    if (!lt) fails.push('nothing light to carry'); else {
      await FLOOD.tp(p, lt[0] - 0.6, lt[1], lt[2]); await p.evaluate(() => { const G = window.__G(), E = G.ezra; G.followers.length = 0; G.ents.forEach((e) => { if (e.deck === E.deck && Math.hypot(e.x - E.x, e.z - E.z) < 5) e.x += e.x < 46 ? 30 : -30; }); window.__api.CAM.yaw = Math.PI / 2; }); await run(4);
      await p.keyboard.press('e'); fr = await run(40); if (!(await p.evaluate(() => !!window.__G().hold))) fails.push('carry: could not pick up the ' + lt[3]); else {
        await p.keyboard.down('w'); fr = await run(40); await p.keyboard.up('w'); fr = fr.concat(await run(10));
        const off = Math.max.apply(null, fr.map((f) => f.off == null ? 9 : f.off)); if (!(off < 0.06)) fails.push('carry: the ' + lt[3] + ' is ' + off.toFixed(3) + ' from his hands');
        s = await L(); if (!s.held || !s.held.onHim || !(s.held.y > 0.15)) fails.push('carry: not in his hands ' + J(s.held));
        await p.keyboard.press('e'); fr = await run(8); if (!fr.slice(0, 4).every((f) => f.off != null && f.off < 0.08)) fails.push('carry: it left his hands before the throw');
        await run(60); if (await p.evaluate(() => !!window.__G().hold || window.__api.PROPS().some((q) => q.fly))) fails.push('carry: the throw did not land'); } }
    s = await L(); if (s.err) fails.push('the lift block switched itself off');
    if (p.errs.length) fails.push(p.errs[0]);
    return fails.length ? fails.slice(0, 6).join(' | ') : true;
  }],
  ['hands on people II: a help-up ends with bent elbows and a steadying hand, a carried adult is folded over his shoulder with arms that hang or hold on, a child\'s free arm hangs, a led walk keeps its captured gait under the held hands, the prompt is for whoever is drawn beside him, the camera shows both heads in a corridor and gives way to the player, people climb over the rail into a boat that has people sitting in it', async (b) => {
    // Stepped with window.__ezra.step, measured on the bodies as drawn (window.__touch.body: the avatar's bones where there is one)
    const p = await page(b, 'flood-test.html', { viewport: { width: 844, height: 390 }, storage: { 'nh.testBombs': '0' } }); await FLOOD.start(p); await p.evaluate(() => window.__flood.pin(true));
    if (!(await p.evaluate(() => !!(window.__touch && window.__touch.state().on && window.__touch.boats && window.__touch.body)))) return 'the block is not running';
    const step = (n) => p.evaluate((n) => window.__ezra.step(1 / 30, n || 1, true), n), T = () => p.evaluate(() => window.__touch.state()), J = JSON.stringify, body = (id) => p.evaluate((id) => window.__touch.body(id), id);
    const stage = (o) => p.evaluate((o) => { const G = window.__G(), D = window.__DECKS, E = G.ezra, dk = o.dk || 'C', x = o.x || 82, z = o.z || 10.5; window.__ezra.off();
      if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); window.__api.showDeck(dk); }
      E.x = x; E.z = z; E.sy = 0; E.sw = null; E.m.rd = null; E.gettingUp = false; E.act = null; E.vx = E.vz = 0; G.trail.length = 0; G.pleaT = 999; G.vault = null; G.lurchT = 99; G.slipCd = 99; window.__api.RUN().surges = []; G.breath = 1; G.warm = 1; G.torchOn = false; G.calmT = 0; E.tired = 0;
      E.carrying = null; E.shoulder = null; G.towing = null; G.followers.length = 0; G.hugT = 0; G.reunion = null; document.body.classList.remove('cine'); E.m.fig.rotation.y = o.face == null ? Math.PI / 2 : o.face; window.__api.CAM.yaw = o.yaw == null ? Math.PI / 2 : o.yaw; window.__api.CAM.pitch = 0.15;
      G.ents.forEach((e) => { if (e.carried) e.carried = null; e.shoulder = false; if (e.state === 'follow' || e.state === 'tag' || e.state === 'towed') e.state = 'idle'; if (e.deck === dk && Math.abs(e.x - x) < 16 && !e.family && e.state !== 'escaped') { e.x = x < 50 ? 87 : 5; e.z = 10; e.trail.length = 0; } });
      ['noor', 'ila'].forEach((id) => { const e = G.byId[id]; e.m.root.parent.remove(e.m.root); e.deck = 'E'; D.E.group.add(e.m.root); e.x = 80; e.z = 10; e.state = 'idle'; e.carried = null; });
      const e = o.id ? G.byId[o.id] : G.ents.find((q) => q.id !== 'isolde' && (o.not || []).indexOf(q.id) < 0 && !q.family && !q.child && !q.leader && !q.warden && !q.plea && (q.state === 'idle' || q.state === 'go') && !G.ents.some((c) => c.leader === q.id) && q.traits.indexOf('elderly') < 0 && q.traits.indexOf('injured') < 0 && q.m.N && (!o.av || q.m.avatar || q._avBase || q.avatar));
      if (!e) return null; e.m.root.parent.remove(e.m.root); e.deck = dk; D[dk].group.add(e.m.root); e.x = x + (o.dx == null ? 1 : o.dx); e.z = z + (o.dz || 0); e.trail.length = 0; e.sc = null; e.leader = null; e.state = o.state || 'idle'; e.vx = e.vz = 0; e.fallT = 0; e.m.rd = null; e.gettingUp = false; e.frozeT = 99; e.m.fig.rotation.y = -Math.PI / 2; e.luggage = false; delete G.calmed[e.id];
      if (o.old && e.traits.indexOf('elderly') < 0) e.traits.push('elderly'); if (o.lifted) G.lifted[e.id] = 1; else delete G.lifted[e.id];
      if (o.scene) window.__people.scene(e, o.scene); if (o.follow) { e.state = 'follow'; G.followers.push(e); } return e.id; }, o);
    const ang = (a, b, c) => { const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - b[0], c[1] - b[1], c[2] - b[2]], d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], l = Math.hypot(...u) * Math.hypot(...v) || 1; return Math.acos(Math.max(-1, Math.min(1, d / l))) * 57.2958; }, used = [];
    // ---- help-up: the finish. Once they are up his arms are folded, not at full stretch, and his other hand is on their arm
    let id = await stage({ scene: 'sit', dx: 0.8 }); if (!id) return 'no one free to stage'; used.push(id); await step(30); await p.keyboard.down('f'); let up = false;
    for (let i = 0; i < 70 && !up; i++) { await step(1); up = i > 5 && (await p.evaluate(() => window.__G().calmT)) === 0; } await p.keyboard.up('f'); if (!up) return 'the help-up never finished';
    const fin = []; for (let i = 0; i < 26; i++) { await step(1); const t = await T(); fin.push({ elb: t.elb, eL: t.gap.eL, fx: t.fx.map((f) => f.kind + (f.ok ? '+' : '')).join() }); }
    if (!fin.some((r) => /fade\+/.test(r.fx))) return 'no finish played after the help-up ' + J(fin[0]);
    const bent = fin.filter((r) => r.elb && r.elb[0] < 162 && r.elb[1] < 162), steady = Math.min(...fin.map((r) => (r.eL == null ? 9 : r.eL)));
    if (bent.length < 4) return 'the help-up ends with the arms at full stretch (elbows ' + J(fin.filter((r) => r.elb).map((r) => r.elb.slice(0, 2)).slice(-3)) + ', 180 is straight)';
    if (!(steady < 0.05)) return 'no steadying hand on their arm at the end of the help-up (nearest ' + steady + ' m)';
    await step(40);
    // ---- a carried adult: folded at the hips over his shoulder, head and knees below the hips; awake, the hands hold his coat
    id = await stage({ dx: 0.9, old: true, not: used }); used.push(id); await step(8); await p.keyboard.press('c'); await step(45); let t = await T(), bd = await body(id);
    if (t.kind !== 'hoist' || t.with !== id) return 'C did not put them over his shoulder ' + J({ k: t.kind, w: t.with });
    if (!(t.bend < 135)) return 'the carried body is a plank (' + t.bend + ' degrees between trunk and thighs, 180 is straight)';
    if (!(bd.head[1] < bd.pelvis[1] - 0.06 && bd.kneeL[1] < bd.pelvis[1] - 0.08 && bd.kneeR[1] < bd.pelvis[1] - 0.08)) return 'the carried body does not hang down either side of his shoulder ' + J([bd.head, bd.pelvis, bd.kneeL]);
    if (t.limp || !(t.gap.pL < 0.1 && t.gap.pR < 0.1)) return 'someone awake on his shoulder is not holding on ' + J(t.gap);
    if (!(t.gap.eR < 0.1)) return 'his arm is not round their legs ' + J(t.gap);
    await p.keyboard.down('a'); const bends = []; for (let i = 0; i < 12; i++) { await step(3); const q = await T(); bends.push(q.bend); if (q.kind !== 'hoist' || q.nan || q.err) return 'the carry broke while he walked ' + J(q.kind); } await p.keyboard.up('a');
    if (!(Math.max(...bends) - Math.min(...bends) > 0.5) || Math.max(...bends) > 140) return 'the carried body does not move with his steps ' + J(bends);
    await p.keyboard.press('c'); await step(40);
    // out cold (pulled from under a beam): arms and head hang, and the arms are not in line with the trunk
    id = await stage({ dx: 0.9, old: true, lifted: true, not: used }); used.push(id); await step(8); await p.keyboard.press('c'); await step(45); t = await T(); bd = await body(id);
    if (t.kind !== 'hoist' || !t.limp) return 'someone out cold is not carried limp ' + J({ k: t.kind, limp: t.limp });
    if (!(t.hang && t.hang[0] < 25 && t.hang[1] < 25)) return 'their arms do not hang ' + J(t.hang);
    const armTrunk = ['L', 'R'].map((S) => { const u = [bd['wrist' + S][0] - bd['shoulder' + S][0], bd['wrist' + S][1] - bd['shoulder' + S][1], bd['wrist' + S][2] - bd['shoulder' + S][2]]; return ang([bd.pelvis[0] + u[0], bd.pelvis[1] + u[1], bd.pelvis[2] + u[2]], bd.pelvis, bd.neck); });
    if (!(armTrunk[0] > 25 && armTrunk[0] < 155 && armTrunk[1] > 25 && armTrunk[1] < 155)) return 'the hanging arms are in line with the trunk ' + J(armTrunk);
    await p.keyboard.press('c'); await step(40);
    // ---- a child led by the hand: the other arm hangs (Ila, and a child who is not his)
    const kid = await p.evaluate(() => { const k = window.__G().ents.find((e) => e.child && !e.family && e.m.N); return k ? k.id : null; });
    for (const who of ['ila', kid]) { if (!who) continue; await stage({ id: who, dx: 0.2, dz: 0.8, follow: true, x: 80.6 }); await step(30); let pr = (await T()).pairs.find((q) => q.b === who);
      if (!pr || !pr.held || !(pr.gap < 0.14)) return who + ' beside him does not have his hand ' + J(pr); if (!(pr.free != null && pr.free < 30)) return who + ' standing with his hand: the other arm sticks out (' + pr.free + ' degrees from hanging)';
      await p.keyboard.down('w'); let worstFree = 0, n = 0, heldN = 0; for (let i = 0; i < 12; i++) { await step(3); pr = (await T()).pairs.find((q) => q.b === who); if (i > 2 && pr) { n++; if (pr.held && pr.gap < 0.14) heldN++; worstFree = Math.max(worstFree, pr.freeSide == null ? 99 : pr.freeSide); } } await p.keyboard.up('w');
      if (heldN < n - 1) return who + ' lost his hand walking (' + heldN + ' of ' + n + ')'; if (!(worstFree < 40)) return who + ' walking with his hand: the other arm is held out sideways (' + worstFree + ' degrees)'; await step(20); } // (walking it swings with the stride, fore and aft; what it must not do is stand out to the side)
    // ---- a led adult: both keep the captured walk (the legs move through its stride) while the hands stay together
    id = await stage({ id: 'noor', dx: 0.2, dz: 0.8, follow: true, x: 81.6, z: 9.6 }); await step(25); // (Noor: on a test night only the family wear the bodies that walk on motion capture)
    for (let i = 0; i < 12 && !(await p.evaluate((id) => { const m = window.__G().byId[id].m; return !!(m.avatar && m.avatar.on); }, id)); i++) await step(10);
    await p.keyboard.down('w'); const kn = { e: [], p: [] }; let okN = 0, lk = 0, pr = null;
    for (let i = 0; i < 25; i++) { await step(2); pr = (await T()).pairs.find((q) => q.b === id); if (pr && pr.mocap && pr.mocap[0] > 0.95 && pr.mocap[1] > 0.95) break; } // (the walk comes in over a quarter of a second of real time)
    await p.evaluate(() => { const G = window.__G(), E = G.ezra; if (E.x > 84.5) { const dx = E.x - 81.2; E.x -= dx; G.followers.forEach((f) => { f.x -= dx; f.trail.length = 0; }); G.trail.length = 0; } });
    for (let i = 0; i < 20; i++) { await step(2); pr = (await T()).pairs.find((q) => q.b === id); const be = await body('ezra'), bp = await body(id); if (i > 4) { lk++; kn.e.push(ang(be.hipL, be.kneeL, be.ankleL)); kn.p.push(ang(bp.hipL, bp.kneeL, bp.ankleL)); if (pr && pr.held && pr.av && pr.gap < 0.12 && pr.mocap && pr.mocap[0] > 0.9 && pr.mocap[1] > 0.9 && be.av && bp.av) okN++; } }
    await p.keyboard.up('w');
    if (okN < lk - 2) return 'walking hand in hand they do not keep the captured walk with the hands together (' + okN + ' of ' + lk + ' looks) ' + J([pr, await p.evaluate((id) => { const G = window.__G(), m = G.byId[id].m; const E = G.ezra; return [window.NH_ANIM.bodyKind(E.m), E.m.loco.ok, { vault: !!G.vault, sh: !!E.shoulder, car: !!E.carrying, tow: !!G.towing, hang: !!E.hang, onHold: !!E.onHold, holdK: G.holdK, swing: E.swingT, hold: !!G.hold, drag: !!G.drag, lift: !!G.lift, pick: !!G.pick, d: window.__api.depthAt(E.deck, E.x, G.t, E.z), sw: !!E.sw, rd: !!E.m.rd, up: !!E.gettingUp, act: E.act, carried: !!E.carried }, (() => { const t = window.__touch.state(), S = window.__touch.S; return [t.kind, t.fx, t.ez, S.offs.map((e) => e.id || 'ezra'), S.soft, G.hugT, G.calmT, window.__ezra.state().kind, window.__ezra.state().handL]; })()]; }, id)]);
    const rng = (a) => Math.max(...a) - Math.min(...a); if (!(rng(kn.e) > 20 && rng(kn.p) > 20)) return 'their knees do not work through a stride while led (ranges ' + rng(kn.e).toFixed(0) + ' and ' + rng(kn.p).toFixed(0) + ' degrees)';
    id = await stage({ dx: 0.2, dz: 0.8, follow: true, x: 80.6, not: used }); used.push(id); await step(25); await p.keyboard.down('w'); await step(40); await p.keyboard.up('w');
    // ---- the prompt is for the one drawn beside him, though the game has them trailing and someone else stands nearer its place for them
    await step(20); const set = await p.evaluate((id) => { const G = window.__G(), D = window.__DECKS, E = G.ezra, f = G.byId[id], gd = Math.hypot(f.x - E.x, f.z - E.z), s = f._tc, dd = Math.hypot(f.x + s.ox - E.x, f.z + s.oz - E.z);
      const o = G.ents.find((q) => q !== f && !q.family && !q.child && !q.leader && (q.state === 'idle' || q.state === 'go') && q.m.N && q.deck !== 'A'); if (!o) return null; o.m.root.parent.remove(o.m.root); o.deck = E.deck; D[o.deck].group.add(o.m.root);
      const side = (f.x + s.ox - E.x) * Math.cos(E.m.fig.rotation.y) - (f.z + s.oz - E.z) * Math.sin(E.m.fig.rotation.y) > 0 ? -1 : 1, r = Math.max(dd + 0.12, Math.min(gd - 0.1, 1.2)), y = E.m.fig.rotation.y; o.x = E.x + Math.cos(y) * side * r; o.z = E.z - Math.sin(y) * side * r; o.state = 'idle'; o.frozeT = 99; o.vx = o.vz = 0; o.trail.length = 0; window.__o = o.id;
      return { o: o.id, gd: gd, dd: dd, r: r }; }, id);
    if (!set) return 'no second person to stage'; await step(2); t = await T(); pr = t.pairs.find((q) => q.b === id);
    if (!(set.gd > set.r && set.dd < set.r)) return 'the staging is wrong for the prompt test ' + J(set); if (!pr || !pr.held) return 'the follower is no longer beside him ' + J(pr);
    if (t.focus !== id) return 'the prompt is for ' + t.focus + ', not for ' + id + ' who is drawn at his side ' + J(set);
    await p.evaluate(() => window.__touch.off(true)); await step(2); const f0 = (await T()).focus; await p.evaluate(() => window.__touch.off(false)); await step(2); if (f0 !== set.o) return 'the staging is wrong: without this block the prompt would also be for the follower ' + J([f0, set]);
    await p.keyboard.press('e'); await step(2); const sent = await p.evaluate(([id, o]) => { const G = window.__G(); return { f: G.byId[id].state, o: G.byId[o].state, n: G.followers.length, commits: window.__touch.state().st.commits || 0 }; }, [id, set.o]);
    if (sent.f !== 'go' || sent.n !== 0 || !sent.commits) return 'E did not act on the one drawn beside him ' + J(sent);
    await step(20);
    // ---- the camera in a corridor: a calm with the other person straight ahead of him, the lens behind him. Both heads in the picture, apart, nothing between
    const look = (id) => p.evaluate((id) => { const G = window.__G(), cam = window.__cam, E = G.ezra, D = window.__DECKS[E.deck], B = window.__touch.body, be = B('ezra'), bp = B(id), V = (a) => new THREE.Vector3(a[0], a[1], a[2]); cam.updateMatrixWorld(true);
      const cl = D.group.worldToLocal(cam.position.clone()), pr = (a) => { const w = D.group.localToWorld(V(a)).project(cam); return [w.x, w.y, w.z]; }, a = pr(be.head), b2 = pr(bp.head);
      const wall = (h) => { for (let k = 1; k < 16; k++) { const x = cl.x + (h[0] - cl.x) * k / 16, z = cl.z + (h[2] - cl.z) * k / 16; if (D.coll.some((c) => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1)) return true; } return false; };
      const hid = (h, o) => ['head', 'neck', 'spine4', 'pelvis'].some((k) => { const q = V(o[k]), d = V(h).sub(cl), L = d.length(); d.normalize(); const tt = q.clone().sub(cl).dot(d); return tt > 0.05 && tt < L - 0.1 && q.clone().sub(cl).addScaledVector(d, -tt).length() < (k === 'head' || k === 'neck' ? 0.09 : 0.15); }); // (the middle of one head behind the other's head or body)
      const inWall = D.coll.some((c) => cl.x > c.x0 && cl.x < c.x1 && cl.z > c.z0 && cl.z < c.z1);
      return { a: a.map((v) => +v.toFixed(2)), b: b2.map((v) => +v.toFixed(2)), sep: +Math.hypot(a[0] - b2[0], (a[1] - b2[1]) * 390 / 844).toFixed(3), wall: wall(be.head) || wall(bp.head), hid: hid(bp.head, be) || hid(be.head, bp), inWall: inWall, cam: window.__touch.state().cam, yaw: window.__api.CAM.yaw }; }, id);
    const good = (v) => Math.abs(v.a[0]) < 0.95 && Math.abs(v.a[1]) < 0.95 && v.a[2] < 1 && Math.abs(v.b[0]) < 0.95 && Math.abs(v.b[1]) < 0.95 && v.b[2] < 1 && v.sep > 0.04 && !v.wall && !v.hid && !v.inWall;
    id = await stage({ state: 'frozen', x: 21.8, z: 10, dx: 1.0, not: used }); used.push(id); await step(8); await p.evaluate(() => window.__touch.T.camOn = 0); await p.keyboard.down('f'); await step(30); const v0 = await look(id); await p.keyboard.up('f'); await p.evaluate(() => window.__touch.T.camOn = 1); await step(60);
    // (v0: the same calm with this block's camera off. Face to face their heads are a hand's breadth apart, so from behind him in a passage they can never be far apart in the picture: what is asked is that the middle of neither is behind the other)
    id = await stage({ state: 'frozen', x: 21.8, z: 10, dx: 1.0, not: used }); used.push(id); await step(8); await p.keyboard.down('f'); await step(30); const v1 = await look(id); await p.keyboard.up('f');
    if (!good(v1)) return 'during a calm in a corridor the camera does not show both heads ' + J(v1); if (!(v1.sep > v0.sep + 0.015)) return 'the camera did no better than it does without this block ' + J([v0.sep, v1.sep]); if (!(Math.abs(v1.cam.dy) > 0.1)) return 'the camera did not come round ' + J(v1.cam);
    await step(90); const back = await T(); if (Math.abs(back.cam.dy) > 0.05) return 'the camera did not ease back after the calm ' + J(back.cam);
    // the player's own look wins: a turn of the camera during the meeting is kept, and the block lets go
    id = await stage({ state: 'frozen', x: 21.8, z: 10, dx: 1.0, not: used }); used.push(id); await step(8); await p.keyboard.down('f'); await step(22); const y1 = await p.evaluate(() => { const C = window.__api.CAM; C.yaw += 0.5; return C.yaw; }); await step(8);
    const v2 = await p.evaluate(() => ({ yaw: window.__api.CAM.yaw, cam: window.__touch.state().cam })); await p.keyboard.up('f');
    if (Math.abs(v2.yaw - y1) > 0.002 || v2.cam.dy !== 0 || !(v2.cam.cool > 0)) return 'the camera fought the player\'s look ' + J([y1, v2]);
    await step(40);
    // ---- the boats: the one loading has as many sitting in it as it has places taken; someone given a seat climbs over the rail
    // (nothing of them inside it), with his hand to help, and is then one more of the people in the boat
    const B = await p.evaluate(() => { const G = window.__G(), lb = window.__api.lastBoat(), q = window.__api.boats().find((x) => x.name === lb.name); G.t = q.time - 24; return { x: q.x, z: q.z, t: q.time, name: q.name }; }), port = B.z < 10;
    const seatOne = async (o, back) => { const who = await stage(Object.assign({ dk: 'A', face: port ? Math.PI : 0, yaw: Math.PI / 2 + (port ? 0.5 : -0.5) }, o)); if (!who) return 'no one free to seat'; await p.evaluate((t) => { const G = window.__G(); G.t = t; G.breath = 1; G.warm = 1; }, B.t - back); await step(8);
      const b0 = (await p.evaluate(() => window.__touch.boats())).find((q) => q.name === B.name); if (!(b0.drawn >= 1 && b0.drawn === 8 - b0.seats && b0.child)) return 'the boat does not have its people sitting in it ' + J(b0); if (b0.seats < 2) return 'skip';
      await p.keyboard.press('e'); await step(1); let q = await T(), f = q.fx.find((x) => x.kind === 'seat'); if (!f) return 'E gave no seat, or nobody climbed ' + J([q.fx, q.focus, who]);
      let top = 0, mid = null; for (let i = 0; i < 110; i++) { await step(2); q = await T(); f = q.fx.find((x) => x.kind === 'seat'); if (!f) break; if (q.err || q.nan) return 'the rig broke during the climb'; const bb = await body(who); top = Math.max(top, Math.min(bb.ankleL[1], bb.ankleR[1])); if (f.cu > 0.5 && !mid) mid = (await p.evaluate(() => window.__touch.boats())).find((x) => x.name === B.name); }
      if (f) return 'the climb never ended'; const last = q.last, b1 = (await p.evaluate(() => window.__touch.boats())).find((x) => x.name === B.name);
      if (!last || last.kind !== 'seat') return 'the climb was cut short ' + J(last); if (last.hit) return 'they went through the rail (' + last.hit + ' joint-frames inside it)';
      if (!(top > 1.05)) return 'they never went up over the rail (feet no higher than ' + top.toFixed(2) + ')'; if (!mid || mid.drawn !== b0.drawn) return 'they were sitting in the boat before they had climbed into it ' + J(mid);
      if (b1.seats !== b0.seats - 1 || b1.drawn !== b0.drawn + 1) return 'the boat does not have one more sitting in it ' + J([b0, b1]); return { last: last, who: who }; };
    let r = await seatOne({ x: B.x - 1.3, z: B.z + (port ? 0.7 : -0.7), dx: 0.9, dz: port ? -0.3 : 0.3, not: used }, 22);
    if (typeof r === 'string' && r !== 'skip') return r; if (r !== 'skip' && !(r.last.hand > 0.5)) return 'his hand was never on them as they went up ' + J(r.last);
    if (kid) { r = await seatOne({ id: kid, x: B.x - 0.4, z: B.z + (port ? 0.3 : -0.3), dx: 0.7, dz: port ? -0.25 : 0.25 }, 14); if (typeof r === 'string' && r !== 'skip') return 'a child: ' + r;
      if (r !== 'skip' && !(r.last.lift && r.last.took > 0.8 && r.last.hand > 0.8 && r.last.held < 0.12)) return 'a child was not lifted across and taken from the boat ' + J(r.last); }
    const all = await p.evaluate(() => window.__touch.boats()); if (all.some((q) => q.drawn && !q.child)) return 'people in a boat are not riding with it ' + J(all); if (all.reduce((a, q) => a + q.tris, 0) > 8 * 6 * 110) return 'the people in the boats cost too many triangles';
    t = await T(); if (t.err || t.nan || t.avErr || (await p.evaluate(() => window.__touch.TB.err))) return 'the block stopped itself, or a rig went bad ' + J([t.err, t.avErr]);
    const errs = p.errs.filter((e) => !/favicon|net::ERR/.test(e)); return errs.length ? 'errors: ' + errs[0].slice(0, 300) : true;
  }],
  ['the crossing: running from a dry floor into deep water and back is one movement: no stall, no snap flat, his face stays out, he lies level with the water, the boom does not jump, a wake follows him', async (b) => {
    const p = await page(b, 'flood-test.html', { viewport: { width: 640, height: 360 }, storage: { 'nh.testWater': '' } }); await FLOOD.start(p); await wait(p, 600); const J = JSON.stringify;
    await FLOOD.tp(p, 36, 9, 'B');
    const put = (want) => p.evaluate((want) => { const G = window.__G(), A = window.__api; A.RUN().breach2 = null; A.RUN().surges = []; G.t = 385; window.__flood.pin(true); window.__flood.snap(); let b = 9, bd = 9; for (let z = 4; z < 17; z += 0.1) { const q = Math.abs(A.depthAt('B', 36, G.t, z) - want); if (q < bd) { bd = q; b = z; } } G.ezra.x = 36; G.ezra.z = b; G.ents.forEach((e) => { if (e.deck === 'B' && Math.abs(e.x - 36) < 22) { e.x = 84; e.trail.length = 0; } }); return bd; }, want);
    const run = async (yaw, n) => { await p.evaluate((y) => { window.__api.CAM.yaw = y; window.__api.CAM.pitch = 0.2; }, yaw); await p.keyboard.down('w'); await p.keyboard.down('Shift');
      const L = await p.evaluate((n) => { const G = window.__G(), out = [], v = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3();
        for (let i = 0; i < n; i++) { G.breath = 1; G.warm = 1; G.lurchT = 99; G.slipCd = 99; G.pleaT = 999; window.__ezra.step(1 / 30, 1, true); const E = G.ezra, N = E.m.N, s = window.__swim.state(), D = window.__DECKS[E.deck]; N.pelvis.getWorldQuaternion(q); up.set(0, 1, 0).applyQuaternion(q); N.head.getWorldPosition(v); D.group.worldToLocal(v);
          out.push({ d: s.depth, a: s.afloat, sp: s.speed, tilt: Math.acos(Math.max(-1, Math.min(1, up.y))) * 57.3, face: v.y - window.__api.depthAt(E.deck, v.x, G.t, v.z) * 0.5, boom: window.__api.CAM.dd, wake: window.__swim.wake ? window.__swim.wake() : {} }); } return out; }, n);
      await p.keyboard.up('w'); await p.keyboard.up('Shift'); return L; };
    const fails = [], judge = (L, nm) => { const i0 = L.findIndex((r, i) => i && r.a !== L[i - 1].a); if (i0 < 4 || i0 > L.length - 4) { fails.push(nm + ': he did not cross ' + J(L.map((r) => +r.d.toFixed(2)).filter((x, i) => i % 8 === 0))); return; }
      const near = L.slice(Math.max(1, i0 - 14), i0 + 16); let snap = 0, dv = 0, df = 0, dc = 0; for (let i = Math.max(1, i0 - 14); i < Math.min(L.length, i0 + 16); i++) { snap = Math.max(snap, Math.abs(L[i].tilt - L[i - 1].tilt)); dv = Math.max(dv, Math.abs(L[i].sp - L[i - 1].sp)); df = Math.max(df, Math.abs(L[i].face - L[i - 1].face)); dc = Math.max(dc, Math.abs(L[i].boom - L[i - 1].boom)); }
      const slow = Math.min(...near.map((r) => r.sp)), low = Math.min(...near.map((r) => r.face)), o = J({ snap, dv, df, dc, slow, low });
      if (snap > 9) fails.push(nm + ': his body snaps ' + o); if (df > 0.06) fails.push(nm + ': his head jumps ' + o); if (dc > 0.2) fails.push(nm + ': the boom jumps ' + o); if (low < -0.02) fails.push(nm + ': his face goes under ' + o); if (slow < 0.4) fails.push(nm + ': he stalls at the edge ' + o); };
    await put(0.3); const a = await run(0, 78); judge(a, 'in'); const e = a.filter((r) => r.a && r.sp > 1).sort((x, y) => y.tilt - x.tilt)[0] || a[a.length - 1]; if (!(e.a && e.tilt > 60 && e.tilt < 88)) fails.push('he does not end up lying along the water ' + J(e)); if (!(e.wake.on && e.wake.n > 6 && e.wake.ok) ) fails.push('no wake behind a swimmer ' + J(e.wake));
    await put(2.6); await p.evaluate(() => { for (let i = 0; i < 50; i++) window.__ezra.step(1 / 30, 1, true); }); const c = await run(Math.PI, 90); judge(c, 'out');
    // the last flight up to a boat deck too steep to stand on: the slope takes hold on the deck, not on the stair
    await p.keyboard.down('w'); const st = await p.evaluate(() => { const G = window.__G(), E = G.ezra, A = window.__api, D = window.__DECKS, w = window.__swim.wells().find((q) => q.id === 'S-A');
      window.__flood.pin(false); A.RUN().sink = 'roll'; G.t = 385; window.__flood.snap(); E.m.root.parent.remove(E.m.root); E.deck = 'A'; D.A.group.add(E.m.root); A.showDeck('A'); G.trail.length = 0;
      E.sw = null; E.sy = 0; E.x = w.xn + w.dir * 0.15; E.z = (w.zc + w.z1) / 2; A.CAM.yaw = Math.atan2(w.dir, 0); window.__ezra.step(1 / 30, 1, true); /* (on the top tread, so the game itself puts him on the flight) */ E.x = w.xn + w.dir * w.run * 0.8; E.z = (w.zc + w.z1) / 2; window.__ezra.step(1 / 30, 1, true); if (E.deck !== 'A') { E.x = w.xn + w.dir * w.run * 0.7; window.__ezra.step(1 / 30, 1, true); } let mz = 0, cam = 0, out = 0; const z0 = E.z;
      for (let i = 0; i < 70; i++) { G.breath = 1; G.lurchT = 99; G.slipCd = 99; G.pleaT = 999; const tx = w.xn - w.dir * 0.6; A.CAM.yaw = Math.atan2(tx - E.x, z0 - E.z); window.__ezra.step(1 / 30, 1, true); if (E.sw) { mz = Math.max(mz, Math.abs(E.z - z0)); if (G.setCam) cam++; } else if (E.deck === 'A') { out = 1; break; } }
      return { mz: +mz.toFixed(2), cam, out, list: +window.__tilt.state().list.toFixed(1) }; }); await p.keyboard.up('w');
    if (!(st.out && st.mz < 0.35 && !st.cam)) fails.push('the steep deck takes him while he is still on the stair ' + J(st));
    await p.evaluate(() => window.__ezra.free()); if (p.errs.length) fails.push(p.errs[0]);
    return fails.length ? fails.slice(0, 5).join(' | ') : true;
  }],
  ['loose things in the water: they lift off, ride level at their own draught, bump, drift, are pushed, sink if they are iron, and ground again without a step', async (b) => {
    const p = await page(b, 'flood-test.html', { viewport: { width: 640, height: 400 } }); await FLOOD.start(p); const J = (o) => JSON.stringify(o, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v);
    if (!(await p.evaluate(() => !!window.__float && window.__float.on()))) return 'no window.__float, or it is off';
    await FLOOD.tp(p, 65.8, 10, 'D');
    await p.evaluate(() => { // nothing here needs the picture: the frames are stepped without drawing them
      const G = window.__G(), R = window.__R, D = window.__DECKS, F = window.__float, P = window.__api.PROPS(); R.render = function () {}; window.__api.RUN().breach2 = null; window.__api.RUN().surges = []; window.__api.RUN().wp = []; window.__flood.pin(true); /* the night's curve: no rolled door holds this passage shallow */ for (let i = G.extra.D.length - 1; i >= 0; i--) { const c = G.extra.D[i]; if (c.x1 > 55 && c.x0 < 90 && (!c.prop || c.prop.wreck)) G.extra.D.splice(i, 1); } /* nor does tonight's wreckage or a blocked passage stand in the lane */
      G.ents.forEach((e) => { if (!e.family && e.deck === 'D' && e.x > 50) e.x = 20; }); P.forEach((q) => { if (q.dk === 'D' && !q.wreck && q.x > 54) { q.x = 5 + Math.random() * 5; q.z = 6 + Math.random() * 8; q.g.position.x = q.x; q.g.position.z = q.z; if (q.coll) { q.coll.x0 = q.x - q.w / 2; q.coll.x1 = q.x + q.w / 2; q.coll.z0 = q.z - q.d / 2; q.coll.z1 = q.z + q.d / 2; } } });
      const T = window.__ft = { ids: {}, prev: {}, wall: {}, afl: {}, r: { jump: 0, wall: 0, level: 0, off: 0, nan: 0 }, last: () => F.list(), find: (i) => { const q = P[i]; return F.list().find((o) => o.prop && o.x === q.x && o.z === q.z); } };
      T.tFor = (x, want) => { let best = 100, bd = 9; for (let t = 60; t < 380; t += 0.5) { const d = Math.abs(window.__api.depth('D', x, t) - want); if (d < bd - 1e-6) { bd = d; best = t; } } return best; };
      T.step = (n, clock, each) => { if (Math.abs(G.ezra.x - (T.ex || 0)) > 3) T.prev = {}; T.ex = G.ezra.x; for (let i = 0; i < n; i++) { G.breath = G.warm = 1; G.pleaT = G.lurchT = G.slipCd = 99; if (each) each(i); const t0 = clock ? clock(i) : G.t; G.t = t0; window.__ezra.step(1 / 30, 1); G.t = t0; const cur = {};
        for (const o of F.list()) { if (!o.vis) continue; cur[o.id] = o; const q = T.prev[o.id]; if (!(o.y === o.y && o.x === o.x && o.level === o.level)) T.r.nan++;
          if (q && !o.air && !q.air && Math.abs(o.y - q.y) > T.r.jump) { T.r.jump = Math.abs(o.y - q.y); T.r.jumpOf = [o.kind, o.x, o.z, o.y, q.y, o.s, q.s, o.vy]; }
          if (!(o.kg > 50 && !o.loose)) { const w = F.inWall(o); T.wall[o.id] = w > 0.04 ? (T.wall[o.id] || 0) + 1 : 0; if (T.wall[o.id] > 10 && w > T.r.wall) { T.r.wall = w; T.r.wallOf = [o.kind, o.x, o.z, 'low ' + o.bot.toFixed(2), D[o.dk || 'D'].coll.concat(G.extra.D).filter((c) => !c.vault && o.x > c.x0 - 0.5 && o.x < c.x1 + 0.5 && o.z > c.z0 - 0.5 && o.z < c.z1 + 0.5).map((c) => [c.x0, c.x1, c.z0, c.z1].map((v) => v.toFixed(2)).join('/') + (c.prop ? ' ' + c.prop.kind : ''))]; } }
          const fl = o.bot > 0.08 && !o.tipping && !o.air && o.wet > 0 && o.wet < 1; T.afl[o.id] = fl ? (T.afl[o.id] || 0) + 1 : 0; if (T.afl[o.id] > 60) { if (o.level > T.r.level) { T.r.level = o.level; T.r.levelOf = [o.kind, o.x, o.z, o.bot, o.s]; } const ho = o.y - o.s - o.eS * (1 - 2 * o.sub); if (o.prop && Math.abs(ho) > T.r.off) { T.r.off = Math.abs(ho); T.r.offOf = [o.kind, o.x, o.z, o.y, o.s, o.eS]; } } }
        T.prev = cur; } };
    });
    const fails = [];
    // 1. the water comes up over them and goes again
    const kinds = ['crate', 'case', 'chair', 'ring', 'trunk', 'bigcrate', 'wardrobe', 'iron'];
    const r1 = await p.evaluate((kinds) => { const T = window.__ft, G = window.__G(), E = G.ezra, top = T.tFor(71, 1.6); let lo = top; while (window.__api.depth('D', 80, lo) > 0.001) lo -= 0.5; G.t = lo; window.__flood.snap(); kinds.forEach((k, i) => { T.ids[k] = window.__float.spawn(k, 'D', 67.5 + i * 1.6, i % 2 ? 9.6 : 10.4, i); });
      const pin = () => { E.x = 65.8; E.z = 10; }, at = () => { const o = {}; kinds.forEach((k) => { o[k] = T.find(T.ids[k]); }); return o; }; T.step(3, () => lo, pin); const a = at(); T.step(300, (i) => lo + (top - lo) * i / 300, pin); T.step(150, () => top, pin); const b = at(); T.step(330, (i) => Math.max(lo - 4, top - (top - lo) * i / 270), pin); T.step(60, () => lo - 4, pin); return { a, b, c: at(), r: T.r, st: window.__float.stats() }; }, kinds);
    if (r1.st.err) return 'the block stopped itself: ' + r1.st.err;
    for (const k of kinds) { const a = r1.a[k], q = r1.b[k], c = r1.c[k]; if (!a || !q || !c) { fails.push(k + ': lost track of it'); continue; }
      if (Math.abs(a.bot) > 0.01 || c.bot > 0.02) fails.push(k + ' is not on the deck when it is dry ' + J([a.bot, c.bot]));
      if (k === 'iron') { if (q.bot > 0.02 || !(q.s > 0.4)) fails.push('iron came up ' + J([q.bot, q.s])); }
      else if (q.s > 2 * q.eS * q.sub + 0.06 && !(q.bot > 0.03 && Math.abs(q.off) < 0.08)) fails.push(k + ' does not ride at its draught ' + J([q.bot, q.s, q.wet, q.sub])); }
    if (kinds.filter((k) => r1.b[k] && r1.b[k].bot > 0.05).length < 4) fails.push('hardly anything floated ' + J(kinds.map((k) => r1.b[k] && [k, r1.b[k].bot, r1.b[k].s])));
    if (r1.b.case && r1.b.case.face < 4) fails.push('the suitcase floats on its edge'); if (r1.b.chair && r1.b.chair.face !== 4 && r1.b.chair.s > 0.55) fails.push('the chair floats standing up');
    // a trunk left in the passage leaves a way past, or is no obstacle at all
    const way = await p.evaluate((ks) => ks.map((k) => { const q = window.__api.PROPS()[window.__ft.ids[k]], on = window.__G().extra.D.indexOf(q.coll) >= 0; return [k, on, q.coll.z0 - 9, 11 - q.coll.z1, q.z]; }), ['trunk', 'bigcrate', 'wardrobe']); way.forEach((w) => { if (w[1] && w[4] > 9 && w[4] < 11 && Math.max(w[2], w[3]) < 0.62) fails.push(w[0] + ' blocks the passage ' + J(w)); });
    // 2. he wades into a crate and it goes ahead of him; a current carries another; one thrown in goes under, comes up and stays up
    const r2 = await p.evaluate(() => { const T = window.__ft, G = window.__G(), E = G.ezra, P = window.__api.PROPS(), F = window.__float, X = window.__api.WX(); G.t = T.tFor(70, 1.2); window.__flood.snap(); const t0 = G.t; T.prev = {}; ['crate', 'case', 'chair', 'ring', 'trunk', 'bigcrate', 'wardrobe', 'iron'].forEach((k) => { const q = P[T.ids[k]]; q.x = 84; q.z = 10; });
      E.x = 72; E.z = 10; const a = F.spawn('crate', 'D', 74, 10, 0.2); T.step(20, () => t0, () => { E.x = 72; E.z = 10; }); let ox = P[a].x, x = P[a].x - 1; for (let i = 0; i < 60; i++) T.step(1, () => t0, () => { x += 0.04; E.x = x; E.z = P[a].z; }); const wade = [P[a].x - ox, P[a].x - E.x];
      E.x = 58; E.z = 10; const c = F.spawn('crate', 'D', 63, 10, 0); T.step(30, () => t0); ox = P[c].x; const f = { dk: 'D', x: 64, z: 10, vx: 1.4, vz: 0, r: 5 }; X.flows.push(f); T.step(60, () => t0, () => { E.x = 58; E.z = 10; }); X.flows.splice(X.flows.indexOf(f), 1); const flow = P[c].x - ox;
      const th = F.spawn('case', 'D', 74, 9.6, 0), q = P[th]; Object.assign(q, { fly: true, y: 1.1, vx: -2.5, vz: 0, vy: 1.5, spin: 4 }); let lo = 9; E.x = 69; T.step(75, () => t0, () => { E.x = 69; E.z = 10.4; const o = T.find(th); if (o && !o.air && o.off > 0.05) lo = Math.min(lo, o.off); }); const o = T.find(th); return { wade, flow, under: lo, end: o && [o.off, o.bot, o.level, q.fly] }; });
    if (!(r2.wade[0] > 0.5 && r2.wade[1] > 0.2)) fails.push('wading into a crate does not push it ahead of him ' + J(r2.wade)); if (!(r2.flow > 0.4)) fails.push('a current does not carry a crate ' + J(r2.flow));
    if (!r2.end || r2.end[3] || Math.abs(r2.end[0]) > 0.12 || !(r2.end[1] > 0.02)) fails.push('a suitcase thrown in does not come to float ' + J(r2.end)); if (!(r2.under < 1)) fails.push('a suitcase thrown in never went under');
    const r = await p.evaluate(() => { const E = window.__G().ezra; E.x = 72; for (let i = 0; i < 8; i++) window.__float.spawn(['crate', 'case', 'chair', 'ring'][i % 4], 'D', 68 + i, 9.6 + (i % 2) * 0.8, i); window.__ft.step(20); window.__float.cost(400); return { r: window.__ft.r, cost: window.__float.cost(800), st: window.__float.stats() }; });
    if (r.r.nan) fails.push('a position is not a number'); if (!(r.r.jump < 0.07)) fails.push('a height jumps in one frame ' + J([r.r.jump, r.r.jumpOf])); if (r.r.wall > 0.06) fails.push('something is inside a wall ' + J([r.r.wall, r.r.wallOf]));
    if (!(r.r.level < 9)) fails.push('what floats does not lie level ' + J([r.r.level, r.r.levelOf])); if (r.r.off > 0.15) fails.push('what floats is not at its draught (metres) ' + J([r.r.off, r.r.offOf])); if (!(r.cost.ms < 0.4)) fails.push('it costs too much a frame ' + J(r.cost)); if (r.st.err) fails.push(r.st.err);
    console.log('     (highest step ' + r.r.jump.toFixed(3) + ' m, lean from level ' + r.r.level.toFixed(1) + ' deg, ' + r.cost.ms.toFixed(3) + ' ms a frame with ' + r.cost.awake + ' awake)');
    return fails.length ? fails.join('; ') : p.errs.length ? p.errs[0] : true;
  }],
  ['with others: a helper gets to his end of the wreckage through a bystander, one who turns up late takes hold, Noor wades and swims with Ila in one movement and does not walk back into the water', async (b) => {
    const p = await page(b, 'flood-test.html', { viewport: { width: 480, height: 270 }, storage: { 'nh.testWater': '', 'nh.testWaterPeople': '1' } }); await FLOOD.start(p); await wait(p, 600); const J = JSON.stringify, fails = [];
    // 1. he strains alone; a companion turns up; a stranger is standing exactly where the companion has to stand
    const wk = await p.evaluate(() => { const q = window.__api.PROPS().find((q) => q.kind === 'beam' && !q.cleared); return q && [q.x, q.z, q.dk]; }); if (!wk) return 'no wreckage tonight';
    await FLOOD.tp(p, wk[0] - 0.62, wk[1], wk[2]); await p.evaluate(() => { const G = window.__G(); G.t = 100; window.__flood.snap(); G.followers.length = 0; G.ents.forEach((e) => { if (e.state === 'shadow') e.state = 'idle'; if (e.deck === G.ezra.deck && Math.hypot(e.x - G.ezra.x, e.z - G.ezra.z) < 7) e.x = G.ezra.x > 45 ? 6 : 86; }); window.__api.PROPS().forEach((q) => { if (!q.heavy && !q.wreck && q.dk === G.ezra.deck && Math.hypot(q.x - G.ezra.x, q.z - G.ezra.z) < 3) q.x = G.ezra.x > 45 ? 6 : 86; }); });
    await p.keyboard.down('e'); const lf = await p.evaluate((w) => { const G = window.__G(), D = window.__DECKS, st = (n) => { for (let i = 0; i < n; i++) { G.pleaT = 999; G.lurchT = 99; window.__ezra.step(1 / 30, 1, true); } }, beam = () => window.__api.PROPS().find((q) => q.kind === 'beam' && q.dk === w[2] && Math.hypot(q.x - w[0], q.z - w[1]) < 1.5);
      st(45); const alone = !!(beam() || {}).cleared, free = G.ents.filter((e) => !e.family && !e.child && e.state === 'idle' && !e.warden && !e.sc), put = (e, x, z) => { e.m.root.parent.remove(e.m.root); e.deck = w[2]; D[w[2]].group.add(e.m.root); e.x = x; e.z = z; e.trail.length = 0; };
      const h = free[0], s = free[1]; put(h, w[0] - 2.5, w[1]); h.state = 'follow'; G.followers.push(h); st(2); const L = h.liftHelp; if (L) put(s, L.x, L.z); let n = 0; for (; n < 60 && !(beam() || {}).cleared; n++) st(5); const r = { alone, sent: !!L, done: !!(beam() || {}).cleared, secs: +(n / 6).toFixed(1) }; st(30); h.state = 'idle'; G.followers.length = 0; return r; }, wk); await p.keyboard.up('e');
    if (lf.alone || !lf.sent || !lf.done) fails.push('two could not clear the wreckage ' + J(lf));
    // 2. Noor behind him with Ila on her hip, in and out of deep water
    const cross = async (dir) => { await FLOOD.tp(p, 36, 8, 'B'); await p.evaluate((dir) => { const G = window.__G(), A = window.__api, D = window.__DECKS, E = G.ezra, n = G.byId.noor, il = G.byId.ila; A.RUN().breach2 = null; A.RUN().surges = []; G.t = 385; window.__flood.pin(true); window.__flood.snap(); const at = (w) => { let b = 9, bd = 9; for (let z = 4; z < 17; z += 0.1) { const q = Math.abs(A.depthAt('B', 36, G.t, z) - w); if (q < bd) { bd = q; b = z; } } return b; };
        G.ents.forEach((e) => { if (e !== n && e !== il && e.deck === 'B' && Math.abs(e.x - 36) < 22) { e.x = 84; e.trail.length = 0; } }); [n, il].forEach((e) => { e.m.root.parent.remove(e.m.root); e.deck = 'B'; D.B.group.add(e.m.root); e.sw = null; e.sy = 0; e.x = 36; e.trail.length = 0; e.z = at(dir ? 2.6 : 0.3); }); il.x = 36.5; il.leader = 'noor'; il.state = 'tag'; n.state = 'follow'; G.foundFamily = true; G.trail.length = 0; if (G.followers.indexOf(n) < 0) G.followers.push(n); E.x = 36; E.z = n.z + (dir ? -1.4 : 1.4); A.CAM.yaw = dir ? Math.PI : 0; }, dir);
      await p.keyboard.down('w'); const L = await p.evaluate((dir) => { const G = window.__G(), n = G.byId.noor, N = n.m.N, q = new THREE.Quaternion(), u = new THREE.Vector3(), out = []; for (let i = 0; i < (dir ? 130 : 95); i++) { G.breath = 1; G.warm = 1; G.lurchT = 99; G.slipCd = 99; window.__api.CAM.yaw = dir ? Math.PI : 0; window.__ezra.step(1 / 30, 1, true); N.pelvis.getWorldQuaternion(q); u.set(0, 1, 0).applyQuaternion(q); out.push({ d: window.__api.depthAt('B', n.x, G.t, n.z), z: n.z, tilt: Math.acos(Math.max(-1, Math.min(1, u.y))) * 57.3, kind: window.NH_ANIM.bodyKind(n.m), af: !!(n.cw && n.cw.afloat) }); } return out; }, dir); await p.keyboard.up('w'); return L; };
    for (const dir of [0, 1]) { const L = (await cross(dir)).slice(dir ? 25 : 5), nm = dir ? 'out' : 'in'; let snap = 0, back = 0, far = L[0].z; L.forEach((r, i) => { if (i) snap = Math.max(snap, Math.abs(r.tilt - L[i - 1].tilt)); far = dir ? Math.min(far, r.z) : Math.max(far, r.z); back = Math.max(back, Math.abs(r.z - far)); });
      const o = J({ snap: +snap.toFixed(1), back: +back.toFixed(2), d: [L[0].d.toFixed(2), L[L.length - 1].d.toFixed(2)], kinds: [...new Set(L.map((r) => r.kind))] });
      if (snap > 8) fails.push('Noor ' + nm + ': her body snaps ' + o); if (back > 0.35) fails.push('Noor ' + nm + ': she walks back the way she came ' + o); if (!L.some((r) => r.kind === 'wade')) fails.push('Noor ' + nm + ': she does not wade with Ila ' + o); }
    await p.evaluate(() => window.__ezra.free()); if (p.errs.length) fails.push(p.errs[0]); return fails.length ? fails.slice(0, 5).join(' | ') : true;
  }],
  ['the phone picture: he stands clear of the text, buttons that do nothing are gone, messages keep off the panels, doors lie back out of the passages, the deckheads are lit and go red with the power', async (b) => {
    const p = await page(b, 'flood-test.html#touch', { viewport: { width: 844, height: 390 } }); await FLOOD.start(p); await wait(p, 1500); const J = JSON.stringify, fails = [];
    if (!(await p.evaluate(() => document.body.classList.contains('touchui')))) return 'the page did not come up with its touch controls';
    await FLOOD.tp(p, 36, 9, 'B'); await p.evaluate(() => { const t = document.getElementById('thought'), m = document.getElementById('toast'); t.innerHTML = '<b>EZRA</b> Someone is under there. There is air in that room. Hold your breath and go.'; m.innerHTML = '<em>Below</em>Shouting from the stairwells. Everyone is rushing the grand staircase.'; t.style.opacity = m.style.opacity = 1; }); await wait(p, 300);
    const r = await p.evaluate(() => { const R = (q) => { const e = document.querySelector(q), b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }, hit = (a, b) => a[0] < b[2] - 3 && a[2] > b[0] + 3 && a[1] < b[3] - 3 && a[3] > b[1] + 3; const th = R('#thought'), ms = R('#toast'), me = [360, 130, 500, 330];
      const dim = [...document.querySelectorAll('#pads button.dim')].map((e) => [e.dataset.k, +getComputedStyle(e).opacity, getComputedStyle(e).pointerEvents]); return { th, ms, onHim: hit(th, me) || hit(ms, me), tl: hit(ms, R('.hud.tl')), bar: hit(ms, R('#tbar')), stick: hit(th, R('#stick')), act: hit(th, R('#pads .act')), dim }; });
    if (r.onHim) fails.push('text is written across him ' + J([r.th, r.ms])); if (r.tl || r.bar) fails.push('the message lies over a panel ' + J(r)); if (r.stick || r.act) fails.push('his thought is under a thumb ' + J(r.th)); if (!r.dim.length || r.dim.some((d) => d[1] > 0.05 || d[2] !== 'none')) fails.push('buttons that do nothing are still there ' + J(r.dim));
    const d = await p.evaluate(() => { let n = 0, out = 0; for (const k of ['B', 'C', 'D', 'E']) { const D = window.__DECKS[k]; (D.openLeaves || []).forEach((l) => { n++; const x = l[2], z = l[3]; if (D.cors.some((c) => x > c[0] + 0.25 && x < c[0] + c[2] - 0.25 && z > c[1] + 0.25 && z < c[1] + c[3] - 0.25)) out++; }); } return [n, out]; });
    if (!(d[0] > 5) || d[1] > d[0] * 0.2) fails.push('open doors stand out into the passages ' + J(d));
    const c = await p.evaluate(() => { const D = window.__DECKS.B, step = (n) => { for (let i = 0; i < n; i++) window.__ezra.step(1 / 30, 1, true); }; step(12); const a = window.__deckhead('B'), was = D.powerOut; D.powerOut = true; step(12); const q = window.__deckhead('B'); D.powerOut = was; step(12); window.__ezra.free(); return [a, q]; });
    if (!(c[0] && c[0].on && c[0].r > 0.2 && c[1].r < c[0].r && c[1].r / c[1].b > c[0].r / c[0].b * 1.2)) fails.push('the deckhead is dark, or does not change with the power ' + J(c));
    if (p.errs.length) fails.push(p.errs[0]); return fails.length ? fails.join(' | ') : true;
  }],
  ['the higher graphics: black stays black, white is not blown, water and polished floors reflect what is above them on High and Ultra and nowhere else, no oil paint, every tier compiles', async (b) => {
    const p = await page(b, 'flood-test.html#debug', { viewport: { width: 480, height: 270 }, storage: { 'nh.gfx': '2', 'nh.testWater': '1' } }); await FLOOD.start(p); await wait(p, 800); const J = JSON.stringify, fails = [], ev = (f, a) => p.evaluate(f, a);
    await ev(() => { window.NH_POST.enabled = true; }); if (!(await ev(() => window.NH_POST.enabled && window.NH_POST.quality >= 3))) return 'the effects are not on: this would test nothing';
    const flat = (v) => ev((v) => { const R = window.__R, gl = R.getContext(), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(50, 1, 0.1, 50), px = new Uint8Array(4), P = window.NH_POST, was = P.ssr.water; s.background = new THREE.Color(v, v, v); P.under = 0; P.exposure = 1; const g = P.grain, w = P.vignette; P.grain = 0; P.vignette = 0; P.render(R, s, c); gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); P.grain = g; P.vignette = w; P.ssr.water = was; return [px[0], px[1], px[2]]; }, v);
    const k = await flat(0), dark = await flat(0.006), mid = await flat(0.2), hot = await flat(1); // (what goes in is linear light)
    if (Math.max(...k) > 6) fails.push('black is not black ' + J(k)); if (Math.max(...dark) - Math.min(...dark) > 14) fails.push('the dark is tinted ' + J(dark)); if (!(mid[1] > 95 && mid[1] < 160)) fails.push('the middle has moved ' + J(mid)); if (!(Math.min(...hot) > 215)) fails.push('white is dull ' + J(hot));
    const stage = async () => { await FLOOD.tp(p, 34, 10, 'C'); await ev(() => { const G = window.__G(), A = window.__api; A.RUN().surges = []; let best = 340, bd = 9; for (let t = 250; t < 390; t += 2) { const d = Math.abs(A.depth('C', 38, t) - 0.7); if (d < bd) { bd = d; best = t; } } G.t = best; window.__flood.pin(true); window.__flood.snap(); A.CAM.yaw = Math.PI / 2; A.CAM.pitch = 0.18; }); await wait(p, 900); };
    await stage();
    const refl = () => ev(() => { const R = window.__R, gl = R.getContext(), P = window.NH_POST, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; let sc = null, cam = null; const r0 = P.render; P.render = function (r, s, c) { sc = s; cam = c; return r0.apply(this, arguments); }; window.__ezra.step(1 / 30, 2, true); P.render = r0; if (!sc) return null; const shot = (k) => { P.ssr.strength = k; P.grain = 0; r0.call(P, R, sc, cam); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; }; const g = P.grain, rp = P.ssr.ripple; P.ssr.ripple = 0; /* the light off the water runs over walls, as it should: it has a check of its own */ const a = shot(0), b = shot(1); P.ssr.ripple = rp; P.grain = g; P.ssr.strength = 1; window.__ezra.free(); let n = 0, up = 0; const hits = [];
      // what is really at a pixel: water or a deck underfoot may shine, whatever its height in a tilted picture; a wall, a door or a ceiling may not
      const rc = new THREE.Raycaster(), v2 = new THREE.Vector2(), nm = new THREE.Vector3(), solid = []; sc.updateMatrixWorld(true); sc.traverseVisible((o) => { const m = o.isMesh && [].concat(o.material)[0]; if (m && !m.transparent && m.depthWrite !== false && !m.isShaderMaterial && !o.isSkinnedMesh) solid.push(o); });
      const upright = (x, y) => { v2.set((x + 0.5) / W * 2 - 1, (y + 0.5) / H * 2 - 1); rc.setFromCamera(v2, cam); const q = rc.intersectObjects(solid, false)[0]; if (!q || !q.face) return false; const ry = rc.ray.direction.y, dw = ry < -1e-4 ? (P.ssr.water + 0.06 - rc.ray.origin.y) / ry : 1e9; if (dw > 0 && dw < q.distance + 0.1) return false; nm.copy(q.face.normal); if (q.object.isInstancedMesh) { const im = new THREE.Matrix4(); q.object.getMatrixAt(q.instanceId, im); nm.transformDirection(im); } nm.transformDirection(q.object.matrixWorld); return nm.y < 0.7; };
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const i = (y * W + x) * 4, d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); if (d > 12) { if (y < H * 0.6) n++; else up++; hits.push([x, y]); } }
      const some = hits.filter((q, i) => i % Math.max(1, Math.floor(hits.length / 150)) === 0), walls = some.filter((q) => [[0, 0], [-4, 0], [4, 0], [0, -4], [0, 4]].every((o) => upright(q[0] + o[0], q[1] + o[1]))).length / Math.max(1, some.length); /* well inside a wall, not on its rim: through the crack over a shut door you see the water behind it */ let ctl = 0, cn = 0; for (let y = H * 0.3; y < H * 0.95; y += H / 9) for (let x = W * 0.06; x < W; x += W / 11) { cn++; if (upright(x, y)) ctl++; } return { share: n / (W * H * 0.15), above: up / (W * H * 0.1), water: P.ssr.water, stats: P.stats().targets.filter((t) => /refl/.test(t)).length, walls: +walls.toFixed(3), control: +(ctl / cn).toFixed(2) }; });
    let h = await refl(); for (let i = 0; i < 2 && h && h.control < 0.4; i++) { await stage(); h = await refl(); } /* knocked about, he can end up facing nothing but water: then there is nothing to tell apart, so look again */ if (!(h && h.stats === 1 && h.water > -90 && h.share > 0.012)) fails.push('the water reflects nothing on High ' + J(h)); if (h && h.walls > 0.25) fails.push('walls and ceilings reflect ' + J(h)); if (h && h.control < 0.4) fails.push('cannot tell walls from water here ' + J(h)); if (process.env.SHOW) console.log('   ', J(h));
    for (const t of ['0', '1', '3', '2']) { await ev((t) => window.NH_GFX.set(t), t); await wait(p, 900); const q = await ev(() => ({ bad: window.__R.info.programs.filter((q) => q.diagnostics && !q.diagnostics.runnable).length, refl: window.NH_POST.stats().targets.filter((t) => /refl/.test(t)).length, paint: window.NH_POST.paint })); if (q.bad) fails.push('tier ' + t + ' does not compile'); if (q.refl !== (+t >= 2 ? 1 : 0)) fails.push('reflections on tier ' + t + ': ' + q.refl); if (q.paint) fails.push('oil paint over the ship on tier ' + t); }
    if (p.errs.length) fails.push(p.errs[0]); return fails.length ? fails.join(' | ') : true;
  }],
  ['no two faces in one plane: frames, doors, trim and furniture do not flicker through each other in dots, pipes are smooth, and the mark under him goes when he swims', async (b) => {
    const p = await page(b, 'flood-test.html#debug', { viewport: { width: 240, height: 140 }, storage: { 'nh.gfx': '2', 'nh.testWater': '1' } }); await FLOOD.start(p); await wait(p, 600); const J = JSON.stringify, fails = [], ev = (f, a) => p.evaluate(f, a);
    for (const dk of ['B', 'C', 'D', 'E', 'A']) { await FLOOD.tp(p, 30, 9, dk); await wait(p, 500);
      // walls and the tops of low things, in the deck's own frame: how much of one lies within a ninth of a millimetre of another of a different colour, facing the same way
      const r = await ev((dk) => { const g = window.__DECKS[dk].group; g.updateWorldMatrix(true, true); const inv = g.matrixWorld.clone().invert(), M = new THREE.Matrix4(), I = new THREE.Matrix4(), v = [0, 1, 2].map(() => new THREE.Vector3()), n = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3(), planes = {}; let tris = 0, area = 0, worst = 0, at = '';
        const see = (o) => { for (let q = o; q; q = q.parent) { if (!q.visible) return false; if (q === g) return true; } return false; };
        g.traverse((o) => { if (!o.isMesh || !see(o) || !o.geometry.attributes.position) return; const m = [].concat(o.material)[0]; if (!m || m.transparent || m.depthWrite === false || m.isShaderMaterial) return; const P = o.geometry.attributes.position, ix = o.geometry.index, C = o.geometry.attributes.color, N = ix ? ix.count : P.count, cnt = o.isInstancedMesh ? o.count : 1; if (N * cnt > 400000) return;
          for (let q = 0; q < cnt; q++) { M.multiplyMatrices(inv, o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(q, I); M.multiply(I); }
            for (let i = 0; i < N; i += 3) { const id = [0, 1, 2].map((k) => ix ? ix.getX(i + k) : i + k); v.forEach((w, k) => w.fromBufferAttribute(P, id[k]).applyMatrix4(M)); n.crossVectors(e.subVectors(v[1], v[0]), f.subVectors(v[2], v[0])); if (n.length() < 0.0016) continue; n.normalize(); const ax = Math.abs(n.x) > 0.9999 ? 0 : Math.abs(n.y) > 0.9999 ? 1 : Math.abs(n.z) > 0.9999 ? 2 : -1; if (ax < 0 || (ax === 1 && (n.y < 0 || v[0].y > 1.7))) continue; tris++;
              const U = v.map((w) => ax === 0 ? w.z : w.x), W = v.map((w) => ax === 1 ? w.z : w.y), d = v[0].getComponent(ax), col = C ? [C.getX(id[0]), C.getY(id[0]), C.getZ(id[0])].map((x) => Math.round(x * 31)).join('.') : m.color ? m.color.getHexString() : '', key = ax + '|' + Math.sign(n.getComponent(ax)) + '|' + Math.round(d * 9000);
              (planes[key] = planes[key] || []).push([Math.min(...U), Math.max(...U), Math.min(...W), Math.max(...W), col + (o.name || o.geometry.type)]); } } });
        for (const k in planes) { const L = planes[k]; if (L.length < 2 || L.length > 4000) continue; L.sort((a, c) => a[0] - c[0]); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length && L[j][0] < L[i][1] - 0.004; j++) { const a = L[i], c = L[j]; if (a[4] === c[4]) continue; const w = Math.min(a[1], c[1]) - Math.max(a[0], c[0]), h = Math.min(a[3], c[3]) - Math.max(a[2], c[2]); if (w < 0.03 || h < 0.03) continue; area += w * h; if (w * h > worst) { worst = w * h; at = k + ' ' + a[4] + ' / ' + c[4]; } } }
        return { tris, area: +area.toFixed(1), worst: +worst.toFixed(2), at }; }, dk);
      if (r.tris < 5000) fails.push('deck ' + dk + ': too little looked at ' + r.tris); if (r.area > 12) fails.push('deck ' + dk + ' ' + J(r)); if (process.env.SHOW) console.log('   ', dk, J(r)); }
    const pipes = await ev(() => { let n = 0; const bad = []; ['B', 'C', 'D', 'E'].forEach((k) => window.__DECKS[k].group.traverse((o) => { if (!o.isInstancedMesh || o.geometry.type !== 'CylinderGeometry') return; const m = new THREE.Matrix4(), s = new THREE.Vector3(); o.getMatrixAt(0, m); s.setFromMatrixScale(m); if (s.y < 8) return; n++; const sf = o.material.userData.surf; if (sf && sf.kind === 'wood') bad.push(k + ' ' + s.y.toFixed(0)); })); return { n, bad }; });
    if (!pipes.n || pipes.bad.length) fails.push('long pipes grained like timber ' + J(pipes)); if (process.env.SHOW) console.log('   ', J(pipes));
    const ring = () => ev(() => { const r = window.__G().ezra.m.ring; return r.visible ? r.material.opacity : 0; });
    await FLOOD.tp(p, 34, 10, 'C'); await ev(() => { const G = window.__G(), A = window.__api; A.RUN().surges = []; G.t = 0; window.__flood.pin(true); window.__flood.snap(); window.__ezra.step(1 / 30, 45, true); }); const dry = await ring();
    await ev(() => { const G = window.__G(), A = window.__api; let best = 340, bd = 9; for (let t = 230; t < 400; t += 2) { const d = Math.abs(A.depth('C', G.ezra.x, t) - 1.5); if (d < bd) { bd = d; best = t; } } G.t = best; window.__flood.snap(); window.__ezra.step(1 / 30, 45, true); }); const wet = await ring(); await ev(() => window.__ezra.free());
    if (process.env.SHOW) console.log('    ring', dry, wet); if (!(dry > 0.5)) fails.push('no mark under him on a dry deck ' + dry); if (wet > 0.05) fails.push('the mark lies on the bottom under a swimmer ' + wet);
    if (p.errs.length) fails.push(p.errs[0]); return fails.length ? fails.join(' | ') : true;
  }],
  ['lamplight: every room has its own lamp, the lamps light it and throw shadows, no sun below decks, wall lamps die with the power, the boat deck and the lower tiers are as they were', async (b) => {
    const p = await page(b, 'flood-test.html#debug', { viewport: { width: 400, height: 225 }, storage: { 'nh.gfx': '2', 'nh.testWater': '1' } }); await FLOOD.start(p); await wait(p, 600); const J = JSON.stringify, fails = [], ev = (f, a) => p.evaluate(f, a);
    if (!(await ev(() => !!window.__lamplight))) return 'no lamplight';
    const bare = await ev(() => ['B', 'C', 'D', 'E'].map((k) => window.__DECKS[k].rooms.filter((r) => !window.__DECKS[k].lamps.some((L) => L.x > r[2] && L.x < r[2] + r[4] && L.z > r[3] && L.z < r[3] + r[5])).map((r) => r[0])).flat()); if (bare.length) fails.push('rooms with no lamp ' + J(bare));
    // what each light adds to the picture, and how much of it the shadows take
    const mix = () => ev(() => { const R = window.__R, gl = R.getContext(), S = window.__scene, cam = window.__cam, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, LC = window.__lamplight.LC; const shot = () => { R.setRenderTarget(null); R.render(S, cam); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; }; const lum = (a) => { let s = 0; for (let i = 0; i < a.length; i += 4) for (let c = 0; c < 3; c++) s += Math.pow(a[i + c] / 255, 2.2); return s; };
      let sun = null; const lamps = []; S.traverseVisible((l) => { if (l.isDirectionalLight) sun = l; else if ((l.isPointLight || (l.isSpotLight && l.castShadow)) && l.intensity > 0) lamps.push(l); }); const A = shot(), all = lum(A), si = sun ? sun.intensity : 0, bias = LC.s.map((q) => q.l.shadow.bias); LC.s.forEach((q) => { q.l.shadow.bias = 1; }); const B = shot(); LC.s.forEach((q, i) => { q.l.shadow.bias = bias[i]; }); let n = 0; for (let i = 0; i < A.length; i += 4) if (B[i] - A[i] > 6) n++; const I = lamps.map((l) => l.intensity); lamps.forEach((l) => { l.intensity = 0; }); const C = lum(shot()); lamps.forEach((l, i) => { l.intensity = I[i]; }); return { sun: +si.toFixed(3), lamps: +((all - C) / all).toFixed(3), shaded: +(n / (W * H)).toFixed(3), mean: +(all / (W * H * 3)).toFixed(3), spots: LC.s.filter((q) => q.l.visible).length }; });
    const go = async (dk, x, z, yaw) => { await FLOOD.tp(p, x, z, dk); await ev((yaw) => { const G = window.__G(); G.t = 0; window.__flood.pin(true); window.__flood.snap(); window.__api.CAM.yaw = yaw; window.__api.CAM.pitch = 0.35; window.__ezra.step(1 / 30, 45, true); }, yaw); };
    for (const [dk, x, z, yaw] of [['B', 32, 12.6, 3.1], ['D', 58, 15.6, 3.0]]) { await go(dk, x, z, yaw); const m = await mix(); if (process.env.SHOW) console.log('   ', dk, J(m)); if (m.spots !== 2) fails.push(dk + ' shadow lamps ' + m.spots); if (m.sun > 0.02) fails.push('the sun shines on deck ' + dk + ' ' + m.sun); if (m.lamps < 0.25) fails.push('the lamps hardly light deck ' + dk + ' ' + J(m)); if (m.shaded < 0.02) fails.push('no shadows on deck ' + dk + ' ' + J(m)); if (m.mean < 0.03) fails.push('deck ' + dk + ' is too dark ' + J(m)); }
    // a lamp shorting out overhead flares, but does not white out the room
    const arc = await ev(() => { const G = window.__G(), D = window.__DECKS.D, E = G.ezra, L = D.lamps.slice().sort((a, b) => Math.hypot(a.x - E.x, a.z - E.z) - Math.hypot(b.x - E.x, b.z - E.z))[0]; let m = 0; for (let i = 0; i < 12; i++) { L.arcT = 0.2; window.__ezra.step(1 / 60, 1, true); const s = window.__lamplight.LC.s.filter((q) => q.src === L.l)[0]; m = Math.max(m, L.l.intensity * L.l.userData.gain, s ? s.l.intensity : 0); } L.arcT = 0; L.l.intensity = L.base; L.l.color.set(L.color); return +m.toFixed(1); }); if (process.env.SHOW) console.log('    arc', arc); if (!(arc > 2 && arc < 5.5)) fails.push('a shorting lamp burns at ' + arc);
    // the numbers go back every frame: nothing drifts
    const drift = await ev(() => { const L = window.__lamplight.LC, a = L.b.slice(); window.__ezra.step(1 / 30, 60, true); return Math.max(Math.abs(a[0] - L.b[0]), Math.abs(a[2] - L.b[2])); }); if (drift > 0.05) fails.push('the sky or the sun drifts ' + drift);
    const wallLamps = () => ev(() => { const S = window.__DECKS.D.sconces, c = S.glow.attributes.color.array; let m = 0; for (let i = 0; i < c.length; i++) m = Math.max(m, c[i]); return m; }); const lit = await wallLamps(); await ev(() => { window.__DECKS.D.powerOut = true; window.__ezra.step(1 / 30, 20, true); }); const out = await wallLamps(); if (!(lit > 0.5 && out < 0.01)) fails.push('wall lamps lit ' + lit + ', with the power out ' + out);
    await go('A', 30, 3, 1.5); const deckA = await mix(); if (deckA.sun < 0.3) fails.push('no light from the sky on the boat deck ' + J(deckA)); if (process.env.SHOW) console.log('    A', J(deckA));
    for (const t of ['1', '0']) { await ev((t) => window.NH_GFX.set(t), t); await go('B', 32, 12.6, 3.1); const m = await mix(); if (process.env.SHOW) console.log('    tier', t, J(m)); if (m.spots || m.sun < 0.3) fails.push('tier ' + t + ' has changed ' + J(m)); }
    await ev(() => window.__ezra.free());
    if (p.errs.length) fails.push(p.errs[0]); return fails.length ? fails.join(' | ') : true;
  }],
  ['nobody in the lens: a passenger between the camera and Ezra dissolves, one against the camera is gone, one beside him is whole', async (b) => {
    const p = await page(b, 'flood-test.html#debug', { viewport: { width: 320, height: 180 }, storage: { 'nh.testWater': '1', 'nh.testCrowd': '1', 'nh.testBombs': '0' } }); await FLOOD.start(p); await p.waitForFunction(() => window.NH_AVATARS && Object.keys(window.NH_AVATARS).length > 3, null, { timeout: 60000 }).catch(() => {}); const fails = [];
    await FLOOD.tp(p, 34, 10, 'C'); const r = await p.evaluate(() => { const G = window.__G(), E = G.ezra, A = window.__api; G.t = 0; window.__flood.pin(true); window.__flood.snap(); A.CAM.yaw = Math.PI / 2; A.CAM.pitch = 0.15; const e = G.ents.find((q) => q.state === 'idle' && !q.family && !q.child && !q.leader && q._avBase) || G.ents.find((q) => q.state === 'idle' && !q.family && !q.child); G.ents.forEach((q) => { if (q !== e && q.deck === 'C' && Math.hypot(q.x - 34, q.z - 10) < 7) q.x += q.x > 34 ? 12 : -12; }); if (e.deck !== 'C') { e.m.root.parent.remove(e.m.root); e.deck = 'C'; window.__DECKS.C.group.add(e.m.root); }
      window.__ezra.step(1 / 30, 30, true); for (let i = 0; i < 40 && !e.m.avatar; i++) { e.x = E.x + 0.8; e.z = E.z + 0.3; window.__ezra.step(1 / 30, 3, true); }
      const at = (f) => { let c; for (let i = 0; i < 24; i++) { c = window.__cam.position.clone(); window.__DECKS.C.group.worldToLocal(c); e.x = c.x + (E.x - c.x) * f + (f === 1 ? 0.2 : 0); e.z = c.z + (E.z - c.z) * f + (f === 1 ? 0.7 : 0); e.vx = e.vz = 0; e.state = 'idle'; window.__ezra.step(1 / 30, 1, true); } const u = e.m.avatar && e.m.avatar.U; return { see: e.m._see, gone: u ? u.uWear.value.w : e.m.fig.visible ? 0 : 1 }; };
      const o = { body: !!e.m.avatar, between: at(0.5), lens: at(0.08), beside: at(1) }; window.__ezra.free(); return o; });
    if (process.env.SHOW) console.log('   ', JSON.stringify(r)); if (!r.body) fails.push('no realistic body to test'); if (!(r.between.gone > 0.5)) fails.push('someone in the way is not dissolved ' + JSON.stringify(r.between)); if (!(r.lens.gone > 0.9)) fails.push('someone fills the lens ' + JSON.stringify(r.lens)); if (r.beside.gone > 0.05) fails.push('someone beside him is faded ' + JSON.stringify(r.beside));
    if (p.errs.length) fails.push(p.errs[0]); return fails.length ? fails.join(' | ') : true;
  }],
  ['lamps swing and water throws light: a room lamp hangs true on a leaning deck, its light goes with it, a flooded lit room ripples and a dry one does not, High and up only', async (b) => {
    const p = await page(b, 'flood-test.html#debug', { viewport: { width: 400, height: 225 }, storage: { 'nh.gfx': '2', 'nh.testWater': '1' } }); await FLOOD.start(p); await wait(p, 600); const J = JSON.stringify, fails = [], ev = (f, a) => p.evaluate(f, a); await ev(() => { window.NH_POST.enabled = true; });
    const flood = (dk, x, lvl) => ev(([dk, x, lvl]) => { const G = window.__G(), A = window.__api, D = window.__DECKS[dk]; A.RUN().surges = []; let best = 0, bd = 9; if (lvl > 0) for (let t = 60; t < 420; t += 2) { const d = Math.abs(A.depth(dk, x, t) - lvl); if (d < bd) { bd = d; best = t; } } G.t = best; window.__flood.pin(true); window.__flood.snap(); D.powerOut = false; Object.defineProperty(D, 'powerOut', { get: () => false, set: () => {}, configurable: true }); D.lamps.forEach((L) => { if (!Object.getOwnPropertyDescriptor(L, 'dead').get) Object.defineProperty(L, 'dead', { get: () => false, set: () => {}, configurable: true }); L.arcT = 0; L.l.intensity = L.base; L.l.color.set(L.color); L.bulb.material = L.bulbMat; }); window.__api.CAM.yaw = 0.4; window.__api.CAM.pitch = 0.12; window.__ezra.step(1 / 30, 60, true); }, [dk, x, lvl]);
    // hanging true: the rod against the world's down, once she has stopped moving
    await FLOOD.tp(p, 33, 10, 'B'); await flood('B', 33, 0.9); const hang = await ev(() => { for (let i = 0; i < 12; i++) window.__ezra.step(1 / 30, 30, true); const D = window.__DECKS.B, q = D.pend[0], v = q.L.l.userData.dir.clone().transformDirection(D.group.matrixWorld), up = new THREE.Vector3(0, 1, 0).transformDirection(D.group.matrixWorld); return { n: D.pend.length, e: (window.__DECKS.E.pend || []).length, off: +(Math.acos(Math.min(1, -v.y)) * 57.3).toFixed(1), lean: +(Math.acos(Math.min(1, up.y)) * 57.3).toFixed(1) }; });
    if (process.env.SHOW) console.log('    hang', J(hang)); if (!(hang.n >= 6 && hang.e >= 3)) fails.push('hanging lamps ' + J(hang)); if (!(hang.lean > 5)) fails.push('the deck does not lean: nothing tested ' + J(hang)); if (hang.off > 4) fails.push('a lamp does not hang true ' + J(hang));
    const sw = await ev(() => { const D = window.__DECKS.B, q = D.pend[0], L = q.L.l, s = window.__lamplight.LC.s; let a = 1e9, z = -1e9, g = 0; window.__lamplight.kick(0, 2.5); for (let i = 0; i < 40; i++) { window.__ezra.step(1 / 30, 1, true); a = Math.min(a, L.position.z); z = Math.max(z, L.position.z); s.forEach((o) => { if (o.src && o.w > 0.5 && o.l.visible) { const w = new THREE.Vector3(); o.src.getWorldPosition(w); g = Math.max(g, w.distanceTo(o.l.position)); } }); } return { swing: +(z - a).toFixed(3), gap: +g.toFixed(3) }; }); if (process.env.SHOW) console.log('    swing', J(sw)); if (!(sw.swing > 0.1)) fails.push('a lurch does not swing the lamps ' + J(sw)); if (sw.gap > 0.1) fails.push('the shadow lamp is left behind ' + J(sw));
    // the ripples: what they change, in the picture
    const rip = () => ev(() => { const R = window.__R, gl = R.getContext(), P = window.NH_POST, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; let sc = null, cam = null; const r0 = P.render; P.render = function (r, s, c) { sc = s; cam = c; return r0.apply(this, arguments); }; window.__ezra.step(1 / 30, 1, true); P.render = r0; const k = P.ssr.ripple, g = P.grain, now = performance.now, n0 = now.call(performance); P.grain = 0; performance.now = () => n0; const shot = (v) => { P.ssr.ripple = v; r0.call(P, R, sc, cam); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; }; const a = shot(0), b = shot(k); performance.now = now; P.grain = g; P.ssr.ripple = k; let up = 0, down = 0; for (let i = 0; i < a.length; i += 4) { const d = b[i] + b[i + 1] + b[i + 2] - a[i] - a[i + 1] - a[i + 2]; if (d > 9) up++; else if (d < -9) down++; } return { k: +k.toFixed(2), up: +(up / (W * H)).toFixed(3), down: +(down / (W * H)).toFixed(4) }; });
    await FLOOD.tp(p, 58, 14, 'D'); await flood('D', 58, 0.6); const wet = await rip(); await FLOOD.tp(p, 58, 14, 'D'); await flood('D', 58, 0); const dry = await rip(); if (process.env.SHOW) console.log('    ripple', J(wet), 'dry', J(dry));
    if (!(wet.k > 0.8 && wet.up > 0.03)) fails.push('no light off the water ' + J(wet)); if (wet.down > 0.01) fails.push('the ripples darken the picture ' + J(wet)); if (dry.k > 0.05 || dry.up > 0.002) fails.push('ripples in a dry room ' + J(dry));
    await ev(() => window.NH_GFX.set('1')); await flood('D', 58, 0.6); const med = await ev(() => window.NH_POST.ssr.ripple); if (med > 0.05) fails.push('ripples on Medium ' + med); await ev(() => window.__ezra.free());
    if (p.errs.length) fails.push(p.errs[0]); return fails.length ? fails.join(' | ') : true;
  }],
  ['no stalls: the number of lights never changes in play, shaders are ready before they are needed, a night gives back what it took, the lens stays under the pipes', async (b) => {
    const p = await page(b, 'flood-test.html#debug', { viewport: { width: 160, height: 90 }, storage: { 'nh.gfx': '2', 'nh.testWater': '1', 'nh.testBombs': '0', 'nh.testCrowd': '1' } }); await FLOOD.start(p); await p.waitForFunction(() => window.NH_AVATARS && Object.keys(window.NH_AVATARS).length > 3, null, { timeout: 60000 }).catch(() => {}); const J = JSON.stringify, fails = [], ev = (f, a) => p.evaluate(f, a); await ev(() => { window.NH_POST.enabled = true; });
    const pre = await ev(() => { window.__ezra.step(1 / 30, 3, true); return window.__prep.all(); }); if (!(pre.objects > 500)) fails.push('nothing made ready ' + J(pre));
    // the power dies, he takes out the flashlight, a fire is lit, he goes from deck to deck, he is out of sight and back
    const run = await ev(() => { const G = window.__G(), E = G.ezra, A = window.__api, R = window.__R, D = window.__DECKS; const census = () => { const c = {}; window.__scene.traverseVisible((l) => { if (l.isLight) { const k = l.type + (l.castShadow ? '+shadow' : ''); c[k] = (c[k] || 0) + 1; } }); return JSON.stringify(c); }; const seen = {}, p0 = R.info.programs.length; let most = 0, last = p0; const tick = (n) => { for (let i = 0; i < n; i++) { window.__ezra.step(1 / 30, 1, true); seen[census()] = 1; const q = R.info.programs.length; most = Math.max(most, q - last); last = q; } };
      tick(5); G.torchOn = true; tick(5); E.m.root.visible = false; tick(3); E.m.root.visible = true; for (const dk of ['C', 'B', 'E', 'A', 'D']) { if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); A.showDeck(dk); } E.x = 45; E.z = 10; tick(6); if (dk === 'B') { A.spectacle('lights'); if (A.blastFire) A.blastFire('B', 47, 10); tick(12); } } return { kinds: Object.keys(seen), built: last - p0, most }; });
    if (process.env.SHOW) console.log('   ', J(pre), J(run)); if (run.kinds.length !== 1) fails.push('lights come and go ' + J(run.kinds)); if (run.most > 8) fails.push(run.most + ' shaders built in one frame of play');
    // three more nights: the graphics card holds no more than after the first
    const night = () => ev(() => { window.__api.newGame(); const G = window.__G(); G.running = true; const E = G.ezra; for (const dk of ['D', 'C']) { if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; window.__DECKS[dk].group.add(E.m.root); window.__api.showDeck(dk); } E.x = 45; E.z = 10; for (let q = 0; q < 4; q++) { window.__api.CAM.yaw = q * 1.57; window.__ezra.step(1 / 20, 4, true); } } window.__ezra.step(1 / 60, 95, true); const m = window.__R.info.memory; return [m.geometries, m.textures]; }); await night(); const n1 = await night(); await night(); const n3 = await night(); if (process.env.SHOW) console.log('    nights', J(n1), J(n3)); if (n3[0] - n1[0] > 60 || n3[1] - n1[1] > 25) fails.push('nights pile up on the graphics card ' + J([n1, n3]));
    // in a passage the lens rides clear of the pipes and is not driven into his back
    await FLOOD.tp(p, 34, 10, 'C'); const cam = await ev(() => { const G = window.__G(), A = window.__api, D = window.__DECKS.C; G.t = 0; window.__flood.pin(true); window.__flood.snap(); A.CAM.yaw = Math.PI / 2; A.CAM.pitch = 0.2; G.ents.forEach((e) => { if (e.deck === 'C' && Math.hypot(e.x - 34, e.z - 10) < 6) e.x += 14; }); window.__ezra.step(1 / 30, 60, true); const v = window.__cam.position.clone(); D.group.worldToLocal(v); return { below: +(D.H - v.y).toFixed(2), back: +Math.hypot(v.x - G.ezra.x, v.z - G.ezra.z).toFixed(2) }; }); if (process.env.SHOW) console.log('    lens', J(cam)); if (cam.below < 0.28) fails.push('the lens is up among the pipes ' + J(cam)); if (cam.back < 0.9) fails.push('the lens is in his back ' + J(cam)); await ev(() => window.__ezra.free());
    if (p.errs.length) fails.push(p.errs[0]); return fails.length ? fails.join(' | ') : true;
  }],
  ['the opening looked after: realistic guests in evening dress, hands that meet in the dance, shadows on the floor, a clear view of the two of them, Rafael with his crate, a blast that does not stop the picture', async (b) => {
    const p = await page(b, 'opening.html', { viewport: { width: 320, height: 180 }, storage: { 'nh.gfx': '2' }, post: true }); const J = JSON.stringify, fails = [], ev = (f, a) => p.evaluate(f, a);
    await p.waitForFunction(() => { const g = window.__O.guests && window.__O.guests(), q = window.__O.prep && window.__O.prep(); return g && g.left === 0 && q && q[1] === 0; }, null, { timeout: 120000 }).catch(() => {}); const g = await ev(() => window.__O.guests ? [window.__O.guests(), window.__O.prep()] : null); if (process.env.SHOW) console.log('    guests', J(g)); if (!g) return 'no realistic guests';
    if (g[0].worn < g[0].all * 0.9) fails.push('guests without a body ' + J(g)); if (!(g[1] && g[1][1] === 0)) fails.push('not everything is ready ' + J(g));
    await p.click('#startBtn'); await wait(p, 1200);
    // the dance: how far the joined hands are apart, and his other hand from her back
    await ev(() => { const O = window.__O; O.G.dlg = null; O.G.step = 'dancing'; O.G.dance = { t: 0, win: 999, n: 0, i: 0, seq: [] }; O.G.song = 'slow'; }); await wait(p, 2500);
    const d = await ev(() => new Promise((res) => requestAnimationFrame(() => { const O = window.__O, D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), e = O.ezra, n = O.noor, mid = (w, x, y) => { const a = O.joint(w, x), b = O.joint(w, y); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }; res({ joined: +D(O.joint(e, 'wristL'), O.joint(n, 'wristR')).toFixed(3), back: +D(O.joint(e, 'wristR'), mid(n, 'shoulderL', 'shoulderR')).toFixed(3), shoulder: +D(O.joint(n, 'wristL'), O.joint(e, 'shoulderR')).toFixed(3), face: +D(O.joint(e, 'wristR'), O.joint(n, 'head')).toFixed(3) }); })));
    if (process.env.SHOW) console.log('    hold', J(d)); if (d.joined > 0.12) fails.push('the joined hands are apart ' + J(d)); if (d.back > 0.32) fails.push('his hand is not on her back ' + J(d)); if (d.shoulder > 0.2) fails.push('her hand is not on his shoulder ' + J(d)); if (d.face < 0.15) fails.push('his hand is in her face ' + J(d));
    // the band and the waiters: her hands on the violin's neck and the bow, a tray on a waiter's hand
    await ev(() => { const O = window.__O; O.G.dance = null; O.G.step = 'band'; O.E.x = 0.6; O.E.z = -4.6; O.CAM.yaw = Math.PI; O.CAM.dist = 2.6; }); await wait(p, 1800);
    const pr = await ev(() => new Promise((res) => requestAnimationFrame(() => { const O = window.__O, V = (o, x, y, z) => o.localToWorld(new THREE.Vector3(x, y, z)).toArray(), D = (a, b) => +Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]).toFixed(3), v = O.violin, w = O.waiters.filter((q) => q.avatar && q.avatar.on && q.lodSeen)[0]; res({ on: !!(v.avatar && v.avatar.on), neck: D(O.joint(v, 'wristL'), V(O.vio.g, 0, -0.05, 0.24)), bow: D(O.joint(v, 'wristR'), V(O.vio.bow, 0.34, 0.03, -0.03)), jaw: D(O.joint(v, 'head'), V(O.vio.g, 0, 0, -0.15)), tray: w ? D(O.joint(w, 'wristL'), V(w.tray, 0, 0, 0)) : null }); })));
    if (process.env.SHOW) console.log('    band', J(pr)); if (!pr.on) fails.push('the violinist is a dummy from in front of the stage'); if (!(pr.neck < 0.1 && pr.bow < 0.12 && pr.jaw < 0.4)) fails.push('she does not hold the violin ' + J(pr)); if (pr.tray != null && pr.tray > 0.22) fails.push('a tray floats ' + J(pr));
    await ev(() => { const O = window.__O; O.G.dance = { t: 0, win: 999, n: 0, i: 0, seq: [] }; O.G.step = 'dancing'; }); await wait(p, 900);
    // nobody between the lens and the two of them
    const block = await ev(() => { const O = window.__O, c = window.__cam.position, t = O.ezra.root.position; return O.people.filter((q) => { if (q.root.parent !== O.ezra.root.parent || !q.root.visible || q.root.position.y > 1) return false; const s = q.root.position, ax = t.x - c.x, az = t.z - c.z, L = ax * ax + az * az, u = ((s.x - c.x) * ax + (s.z - c.z) * az) / L; return u > 0.05 && u < 0.8 && Math.hypot(c.x + ax * u - s.x, c.z + az * u - s.z) < 0.25 && (q.seeK == null || q.seeK > 0.6); }).length; }); if (block) fails.push(block + ' guests stand in the way');
    // below decks: the crate in his hands, then the blast
    await ev(() => { const O = window.__O; O.G.dance = null; O.G.dlg = null; O.goDown(); }); await wait(p, 2500); const cr = await ev(() => new Promise((res) => requestAnimationFrame(() => { const O = window.__O, D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), l = O.joint(O.rafael, 'wristL'), r = O.joint(O.rafael, 'wristR'), h = O.joint(O.rafael, 'head'); res(l && r ? { apart: +D(l, r).toFixed(2), under: +(h[1] - (l[1] + r[1]) / 2).toFixed(2) } : null); }))); if (process.env.SHOW) console.log('    crate', J(cr)); if (!cr || !(cr.apart > 0.3 && cr.apart < 0.6 && cr.under > 0.3)) fails.push('Rafael does not hold the crate ' + J(cr));
    const bl = await ev(async () => { const O = window.__O, R = window.__R, S = window.__scene, census = () => { let n = 0; S.traverseVisible((l) => { if (l.isLight) n++; }); return n; }; O.E.x = 0; O.E.z = 17.5; O.G.step = 'x'; await new Promise((r) => setTimeout(r, 1200)); const pm = R.info.programs.length; O.E.x = 1.1; O.E.z = 21.1; O.G.step = 'blast'; await new Promise((r) => setTimeout(r, 1500)); const mir = O.mirrorOn(), p0 = R.info.programs.length, l0 = census(); O.hit(); let most = 0, last = p0, l1 = l0; for (let i = 0; i < 40; i++) { await new Promise((r) => requestAnimationFrame(r)); const q = R.info.programs.length; most = Math.max(most, q - last); last = q; if (census() !== l0) l1 = census(); } await new Promise((r) => setTimeout(r, 2600)); const v = new THREE.Vector3(); (O.ezra.N.pelvis || O.ezra.N.chest).getWorldPosition(v); v.project(window.__cam); return { built: last - p0, most, lights: [l0, l1], washroom: p0 - pm, mir, lies: [+v.x.toFixed(2), +v.y.toFixed(2)] }; });
    if (process.env.SHOW) console.log('    blast', J(bl)); if (bl.lights[0] !== bl.lights[1]) fails.push('the blast brings new lights ' + J(bl)); if (!bl.mir) fails.push('the washroom mirror is blank'); if (bl.washroom > 4) fails.push('the washroom builds ' + bl.washroom + ' shaders as he walks in'); if (!(Math.abs(bl.lies[0]) < 0.8 && Math.abs(bl.lies[1]) < 0.75)) fails.push('he falls out of the picture ' + J(bl)); if (bl.most > 4) fails.push('the blast builds ' + bl.most + ' shaders in one frame ' + J(bl));
    if (p.errs.length) fails.push(p.errs[0]); return fails.length ? fails.join(' | ') : true;
  }]
];

(async () => {
  const filter = process.argv.slice(2).map((s) => s.toLowerCase());
  const run = CHECKS.filter(([n]) => !filter.length || filter.some((f) => n.toLowerCase().includes(f)));
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  let fails = 0; const t0 = Date.now();
  for (const [name, fn] of run) {
    const s = Date.now(); let res;
    try { res = await Promise.race([fn(browser), new Promise((r) => setTimeout(() => r('timed out'), 420000))]); } catch (e) { res = 'threw: ' + e.message.split('\n')[0]; }
    const ok = res === true; if (!ok) fails++;
    console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  -> ' + res) + '  (' + ((Date.now() - s) / 1000).toFixed(0) + 's)');
    for (const ctx of browser.contexts()) for (const pg of ctx.pages()) await pg.close().catch(() => {});
  }
  console.log('\n' + (run.length - fails) + ' of ' + run.length + ' passed in ' + ((Date.now() - t0) / 60000).toFixed(1) + ' min');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
