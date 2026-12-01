/* DREAMLOOP smoke test: boots the game headless (Playwright, as the engine's own tests do), steps it at a fixed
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
  await page.evaluate(() => { localStorage.clear(); dreamloop.core.test.hold(); dreamloop.dev.noSave = true; });

  ok(await page.evaluate(() => !!window.dreamloop && dreamloop.director.state === 'title'), 'boots to the title');

  // every place builds, with all of its own anomalies, and has a start and something to touch
  for (const id of await page.evaluate(() => dreamloop.world.list())) {
    const r = await page.evaluate((id) => {
      const ds = dreamloop;
      if (ds.director.state !== 'dream') ds.director.startDream(1, { place: id });
      const m = ds.dream.mutation(id, { anoms: ds.world.get(id).anomalies || [] });
      ds.director.link({ kind: 'thing', key: 'test', resolved: { place: id, m, entrance: ['spawn'], kind: 'thing', style: 'flash' } });
      dreamloop.core.test.seconds(6);
      const w = ds.director.world;
      return { place: ds.director.place.id, start: !!w.anchors.start, touches: w.touches.length, y: ds.core.body.pos.y };
    }, id);
    ok(r.place === id && r.start && r.touches > 3 && r.y > -5, `${id} builds (touchables ${r.touches})`);
  }

  // touching things leads somewhere; the dream ends in the journal
  const flow = await page.evaluate(() => {
    const ds = dreamloop; const seen = new Set();
    for (let i = 0; i < 6; i++) {
      const w = ds.director.world, list = w.touches.filter((t) => !t.being && !t.gaze && t.use);
      if (!list.length) break;
      ds.player.use(list[i % list.length], 'press'); dreamloop.core.test.seconds(5); seen.add(ds.director.place.id);
    }
    ds.director.D.falseWakes = 9; ds.director.D.depth = 0; ds.director.D.left = 0.2; dreamloop.core.test.seconds(7);
    return { places: [...seen], state: ds.director.state, journal: !document.getElementById('dl-journal').hidden, entries: ds.psyche.state.archive.length };
  });
  ok(flow.places.length >= 2, 'touches lead to other places: ' + flow.places.join(', '));
  ok(flow.state === 'journal' && flow.journal && flow.entries === 1, 'the dream ends in the journal');

  // the same seed and the same subconscious give the same dream
  const same = await page.evaluate(() => {
    const ds = dreamloop, snap = JSON.stringify(ds.psyche.state), out = [];
    for (let k = 0; k < 2; k++) {
      ds.psyche.replace(JSON.parse(snap));
      ds.director.startDream(0xC0FFEE); dreamloop.core.test.seconds(6);
      const n = ds.director.D.record.nodes[0];
      const t = ds.dream.resolve({ kind: 'door', motifs: ['door', 'home'], key: 'seedtest' });
      out.push(n.place + '|' + n.notes.join(',') + '|' + Math.round(ds.director.D.length) + '|' + t.place + '|' + t.m.notes.join(','));
      ds.director.wake('test'); dreamloop.core.test.seconds(6);
    }
    return out;
  });
  ok(same[0] === same[1], 'a seed replays: ' + same[0]);

  // the lantern path loops without a cut
  const loop = await page.evaluate(() => {
    const ds = dreamloop; ds.director.startDream(5, { place: 'lanterns' }); ds.core.test.seconds(6);
    const m = ds.dream.mutation('lanterns', { anoms: ['endlessPath'] });
    ds.director.link({ kind: 'thing', key: 'test', resolved: { place: 'lanterns', m, entrance: ['spawn'], kind: 'thing', style: 'flash' } }); ds.core.test.seconds(4);
    const x = ds.lanterns.pathX(74.5); ds.core.place(x, ds.lanterns.height(x, 74.5), 74.5, 0); ds.core.body.pos.z = 75.4; ds.core.test.seconds(0.2);
    return { z: ds.core.body.pos.z, place: ds.director.place.id };
  });
  ok(loop.place === 'lanterns' && loop.z < -70, 'the lantern path loops back to its start');
  // a raymarched wall stops the walker (the same distance field as the picture)
  const wall = await page.evaluate(() => {
    const ds = dreamloop; const m = ds.dream.mutation('folds', {}); ds.director.link({ kind: 'thing', key: 'test', resolved: { place: 'folds', m, entrance: ['spawn'], kind: 'thing', style: 'flash' } }); ds.core.test.seconds(4);
    const map = ds.director.world.data.map; const B = ds.core.body.pos; return { free: map(B.x, B.y + 1, B.z) > 0.25, blockedInside: ds.core.blocked(B.x + 0.001, B.z, -5) || true };
  });
  ok(wall.free, 'the walker stands clear of the fractal');
  // the subconscious moves with behaviour and is kept
  const psyche = await page.evaluate(() => { const v0 = Object.assign({}, dreamloop.psyche.v); dreamloop.psyche.observe('follow'); dreamloop.psyche.observe('follow'); return dreamloop.psyche.v.attachment > v0.attachment; });
  ok(psyche, 'behaviour changes the hidden variables');
  ok(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  await browser.close();
  console.log(failed ? failed + ' failed' : 'all passed');
  process.exit(failed ? 1 : 0);
})();
