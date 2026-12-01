/* DREAMSTATE smoke test: boots the game headless (Playwright, as the engine's own tests do), steps it at a fixed
   60 fps and checks the dream systems. Run from the game folder:   node tests/smoke.js
   It needs the playwright package (the engine's tests/ folder installs it) and a Chromium. */
const { chromium } = require('playwright');
const path = require('path');
const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
let failed = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) failed++; };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(PAGE); await page.waitForTimeout(600);
  await page.evaluate(() => { localStorage.clear(); greybox.test.hold(); dreamstate.dev.noSave = true; });

  ok(await page.evaluate(() => !!window.dreamstate && dreamstate.director.state === 'title'), 'boots to the title');

  // every place builds, with all of its own anomalies, and has a start and something to touch
  for (const id of await page.evaluate(() => dreamstate.env.list())) {
    const r = await page.evaluate((id) => {
      const ds = dreamstate;
      if (ds.director.state !== 'dream') ds.director.startDream(1, { place: id });
      const m = ds.mutate.generate(id, { anoms: ds.env.get(id).anomalies || [] });
      ds.director.link({ kind: 'thing', key: 'test', resolved: { place: id, m, entrance: ['spawn'], kind: 'thing', style: 'flash' } });
      greybox.test.seconds(6);
      const w = ds.director.world;
      return { place: ds.director.place.id, start: !!w.anchors.start, touches: w.touches.length, y: ds.player.pos.y };
    }, id);
    ok(r.place === id && r.start && r.touches > 3 && r.y > -5, `${id} builds (touchables ${r.touches})`);
  }

  // touching things leads somewhere; the dream ends in the journal
  const flow = await page.evaluate(() => {
    const ds = dreamstate; const seen = new Set();
    for (let i = 0; i < 6; i++) {
      const w = ds.director.world, list = w.touches.filter((t) => !t.being && t.verb !== 'open' && !t.gaze && t.use);
      if (!list.length) break;
      ds.player.use(list[i % list.length], 'press'); greybox.test.seconds(5); seen.add(ds.director.place.id);
    }
    ds.director.D.falseWakes = 9; ds.director.D.depth = 0; ds.director.D.left = 0.2; greybox.test.seconds(7);
    return { places: [...seen], state: ds.director.state, journal: !document.getElementById('ds-journal').hidden, entries: ds.psyche.state.archive.length };
  });
  ok(flow.places.length >= 2, 'touches lead to other places: ' + flow.places.join(', '));
  ok(flow.state === 'journal' && flow.journal && flow.entries === 1, 'the dream ends in the journal');

  // the same seed and the same subconscious give the same dream
  const same = await page.evaluate(() => {
    const ds = dreamstate, snap = JSON.stringify(ds.psyche.state), out = [];
    for (let k = 0; k < 2; k++) {
      ds.psyche.replace(JSON.parse(snap));
      ds.director.startDream(0xC0FFEE); greybox.test.seconds(6);
      const n = ds.director.D.record.nodes[0];
      const t = ds.links.resolve({ kind: 'door', motifs: ['door', 'home'], key: 'seedtest' });
      out.push(n.place + '|' + n.notes.join(',') + '|' + Math.round(ds.director.D.length) + '|' + t.place + '|' + t.m.notes.join(','));
      ds.director.wake('test'); greybox.test.seconds(6);
    }
    return out;
  });
  ok(same[0] === same[1], 'a seed replays: ' + same[0]);

  // the street loops without a cut
  const loop = await page.evaluate(() => {
    const ds = dreamstate; ds.director.startDream(5, { place: 'suburb' }); greybox.test.seconds(6);
    const m = ds.mutate.generate('suburb', { anoms: ['loopStreet'] });
    ds.director.link({ kind: 'thing', key: 'test', resolved: { place: 'suburb', m, entrance: ['spawn'], kind: 'thing', style: 'flash' } }); greybox.test.seconds(4);
    ds.player.place(0, 0, 64.4, 0); greybox.test.seconds(0.1);
    ds.player.hero.state.pos.z = 64.8; greybox.test.seconds(0.2);
    return { z: ds.player.pos.z, loops: ds.director.m.loops, place: ds.director.place.id };
  });
  ok(loop.place === 'suburb' && loop.loops === 1 && loop.z < -60, 'the street loops back to its start');

  // the subconscious moves with behaviour and is kept
  const psyche = await page.evaluate(() => { const v0 = Object.assign({}, dreamstate.psyche.v); dreamstate.psyche.observe('follow'); dreamstate.psyche.observe('follow'); return dreamstate.psyche.v.attachment > v0.attachment; });
  ok(psyche, 'behaviour changes the hidden variables');
  ok(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  await browser.close();
  console.log(failed ? failed + ' failed' : 'all passed');
  process.exit(failed ? 1 : 0);
})();
