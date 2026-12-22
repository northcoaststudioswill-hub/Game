// What a frame costs: draw calls, triangles, milliseconds of script and milliseconds of drawing in software (which is mostly how
// many pixels are painted, so it is the slow end of what a real machine does). node test/cost.mjs [--check]
import { launch, open, ok, done } from './lib.mjs';
const CHECK = process.argv.includes('--check'),
  K = ['reed', 'toad', 'abbot', 'cook', 'thread', 'puppet', 'lamp', 'moth', 'first'],
  save = {
    tutDone: 1,
    ends: { between: 1, school: 1 },
    led: {
      blade: 'drowned',
      blades: ['drowned', 'needle', 'penance', 'pair', 'wick'],
      m: Object.fromEntries(K.map((k) => [k, { ate: 1, spared: 3 }])),
    },
    shore: { home: Object.fromEntries(K.map((k) => [k, 1])), student: 'taught', day: 4 },
  };
const b = await launch(),
  R = {};
for (const [w, h] of CHECK
  ? [[640, 360]]
  : [
      [1280, 720],
      [390, 844],
    ]) {
  const p = await open(b, { every: 1, viewport: { width: w, height: h }, save, hasTouch: w < 500, isMobile: w < 500 });
  R[w] = await p.evaluate(async (CHECK) => {
    const G = __ets,
      gl = G.R.getContext(),
      px = new Uint8Array(4),
      o = {};
    const take = (name) => {
      const I = G.R.info.render,
        t0 = performance.now(),
        N = CHECK ? 2 : 24;
      const r = G.R.render;
      G.R.render = () => {};
      for (let i = 0; i < 60; i++) G.step(1 / 240);
      const js = (performance.now() - t0) / 60;
      G.R.render = r;
      G.step(1 / 240);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let calls = 0,
        tris = 0,
        best = 1e9; // the machine is shared, so the quickest frame says the most
      for (let i = 0; i < N; i++) {
        const t1 = performance.now();
        G.step(1 / 240);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        calls = Math.max(calls, I.calls);
        tris = Math.max(tris, I.triangles);
        best = Math.min(best, performance.now() - t1);
      }
      o[name] = { calls, tris, js: +js.toFixed(2), ms: +best.toFixed(1) };
    };
    const crowd = (f, L) => {
      G.goto(f, 0);
      G.sim.waves = [];
      G.sim.enemies = [];
      L.forEach((k, i) => (G.sim.spawn(k, -6 + i * 2.6, -2 + (i % 2) * 3).cool = 99));
      adv(120, () => {
        G.sim.p.hp = 100;
        G.sim.enemies.forEach((e) => (e.cool = 99));
      });
    };
    crowd(3, ['skit', 'jelly', 'eel', 'bell', 'spear']);
    take('five enemies');
    crowd(1, ['shell', 'urchin', 'clam', 'skit', 'huff']);
    take('five more');
    for (const [f, k] of [
      [1, 'abbot'],
      [2, 'puppet'],
      [2, 'thread'],
      [3, 'moth'],
      [4, 'first'],
    ]) {
      const s = ['reed', 'cook', 'thread', 'lamp', 'first'];
      s[f] = k;
      G.goto(f, 3, f > 2 ? ['reed', 'cook'] : [], s);
      adv(30);
      G.endIntro();
      adv(60);
      take(k);
    }
    G.home({ from: 'end' });
    await new Promise((r) => setTimeout(r, 50));
    adv(120);
    take('the shore, nine');
    return o;
  }, CHECK);
  console.log(`${w}x${h}`);
  for (const [k, q] of Object.entries(R[w]))
    console.log(
      '  ',
      k.padEnd(16),
      String(q.calls).padStart(4),
      'calls',
      String(q.tris).padStart(7),
      'triangles',
      String(q.js).padStart(6),
      'ms script',
      String(q.ms).padStart(6),
      'ms drawing',
    );
}
if (CHECK) {
  const q = R[640];
  ok('a full shore under 300 calls', q['the shore, nine'].calls < 300, String(q['the shore, nine'].calls));
  const f = Math.max(
    ...Object.entries(q)
      .filter(([k]) => !/shore/.test(k))
      .map(([, x]) => x.calls),
  );
  ok('a fight under 120 calls', f < 120, String(f));
}
await done(b);
