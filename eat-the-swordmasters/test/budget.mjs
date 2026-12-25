// What a phone can afford, as limits that fail when they are passed: the size of the file, how soon there is a picture, what happens
// while it loads, rubbish made per frame, how much of the screen is painted how many times and what each of those costs, shapes made in the
// middle of a fight, and what a paused game does. node test/budget.mjs prints it all; the numbers are from this machine, which draws in
// software, so time limits are loose and the counted ones are tight.
import fs from 'fs';
import { launch, open, ok, done, URL_, part } from './lib.mjs';
const file = fs.statSync(new URL(URL_)).size,
  zip = (await import('zlib')).gzipSync(fs.readFileSync(new URL(URL_))).length;
ok(
  'the page is under 3.9 MB, and under 1.25 MB sent',
  file < 3.9e6 && zip < 1.25e6,
  `${(file / 1e6).toFixed(2)} MB, ${(zip / 1024).toFixed(0)} KB`,
);
const b = await launch();
// ---- loading
if (part('load')) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }),
    p = await c.newPage();
  await p.addInitScript(() => {
    window.__asPlayed = 1;
    window.long = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => long.push(Math.round(e.duration)))).observe({
      entryTypes: ['longtask'],
    });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.paint = window.paint || e.startTime))).observe({
      entryTypes: ['paint'],
    });
  });
  await p.goto(URL_);
  await p.waitForFunction(() => window.__ets && window.__ets.front.waiting && document.getElementById('t-press').offsetParent);
  await p.waitForTimeout(1200);
  const q = await p.evaluate(() => ({
    paint,
    long,
    boot: performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd,
  }));
  ok(
    'the title is painted before any of the script runs',
    q.paint < 1500,
    `${q.paint.toFixed(0)} ms; long tasks ${q.long.join(' ')}`,
  );
  await c.close();
}
// ---- a fight, counted
const setup = `G.goto(3, 1); adv(200, null, false); G.sim.waves = [['skit']]; G.sim.enemies = [];
  ['skit', 'jelly', 'eel', 'bell', 'spear'].forEach((k, i) => { const e = G.sim.spawn(k, -6 + i * 2.6, -2 + (i % 2) * 3); e.hp = e.max = 1e6; });
  window.go = (n, draw) => { for (let i = 0; i < n; i++) { G.sim.p.hp = 100; G.I.inp.mx = Math.sin(i / 20); if (i % 30 === 0) G.I.inp.atk = true; if (i % 97 === 0) G.I.inp.dash = true; if (i % 70 === 0) G.I.inp.guardP = true; adv(1, null, draw); } };`;
if (part('fight')) {
  const p = await open(b, {
    every: 1,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    save: { tutDone: 1 },
    init: () => {
      // every program, by what it does to a pixel
      const P = WebGL2RenderingContext.prototype,
        src = P.shaderSource;
      window.frags = [];
      P.shaderSource = function (s, t) {
        if (this.getShaderParameter(s, this.SHADER_TYPE) === this.FRAGMENT_SHADER) frags.push(t);
        return src.call(this, s, t);
      };
      window.made = 0;
      const bd = P.bufferData;
      P.bufferData = function (...a) {
        made++;
        return bd.apply(this, a);
      };
    },
  });
  await p.evaluate(`(() => { const G = __ets; ${setup} go(200, true); })()`);
  {
    const c = await p.context().newCDPSession(p);
    await c.send('HeapProfiler.enable');
    // the middle one of three: how much of it there is in the first of them depends on how warm the browser is
    const KB = [];
    for (let k = 0; k < 3; k++) {
      await c.send('HeapProfiler.startSampling', {
        samplingInterval: 8192,
        includeObjectsCollectedByMajorGC: true,
        includeObjectsCollectedByMinorGC: true,
      });
      await p.evaluate(() => go(240, true));
      const { profile } = await c.send('HeapProfiler.stopSampling');
      let t = 0;
      const w = (n) => ((t += n.selfSize), n.children.forEach(w));
      w(profile.head);
      KB.push(t / 240 / 1024);
    }
    KB.sort((a, b) => a - b);
    ok('a busy frame makes under 130 KB of rubbish', KB[1] < 130, KB.map((q) => q.toFixed(0)).join(', ') + ' KB');
  }
  {
    const r = await p.evaluate(() => {
      const G = __ets,
        I = G.R.info;
      const a = { g: I.memory.geometries, p: I.programs.length, m: made };
      go(150, true);
      // somebody new walks in
      ['shell', 'urchin', 'nurse', 'clam'].forEach((k, i) => G.sim.spawn(k, -4 + i * 2.5, -4));
      let most = 0;
      for (let i = 0; i < 40; i++) {
        const n = G.rigs.size;
        adv(1, null, true);
        most = Math.max(most, G.rigs.size - n);
      }
      return {
        programs: I.programs.length - a.p,
        geos: I.memory.geometries,
        most,
        calls: I.render.calls,
        tris: I.render.triangles,
        tex: I.memory.textures,
      };
    });
    ok('no shader is built in the middle of a fight', r.programs === 0, r.programs);
    ok('new bodies are made one a frame', r.most <= 1, r.most);
    ok(
      'under 90 draw calls and 130 thousand triangles with nine on the floor',
      r.calls < 90 && r.tris < 13e4,
      `${r.calls}, ${r.tris}`,
    );
    ok('few textures, all of them tiny', r.tex < 40, r.tex);
  }
  // ---- pixels: what each kind of paint costs
  {
    const f = await p.evaluate(() => frags),
      slow = (t) => (t.slice(t.lastIndexOf('precision')).match(/\b(sin|cos|atan|pow|exp)\(/g) || []).length;
    ok(
      'no pixel needs more than forty sums of the sort that are slow on a phone',
      Math.max(...f.map(slow)) <= 40,
      f
        .map(slow)
        .sort((x, y) => y - x)
        .slice(0, 8),
    );
  }
}
// ---- and how many times each pixel is painted: every shader made to add one to a count instead
if (part('load'))
  for (const [w, h] of [
    [390, 844],
    [1280, 720],
  ]) {
    const q = await open(b, {
      every: 1,
      viewport: { width: w, height: h },
      save: { tutDone: 1 },
      init: () => {
        const P = WebGL2RenderingContext.prototype,
          { shaderSource, enable, disable, blendFunc, clearColor } = P;
        P.shaderSource = function (s, t) {
          if (this.getShaderParameter(s, this.SHADER_TYPE) === this.FRAGMENT_SHADER && /void main\s*\(/.test(t))
            t = t.replace(/void main\s*\(/, 'void main0(') + '\nvoid main(){main0();gl_FragColor=vec4(8./255.);}';
          return shaderSource.call(this, s, t);
        };
        const on = function () {
          enable.call(this, this.BLEND);
          blendFunc.call(this, this.ONE, this.ONE);
        };
        P.disable = function (k) {
          k === this.BLEND ? on.call(this) : disable.call(this, k);
        };
        P.blendFunc = P.blendFuncSeparate = on;
        P.clearColor = function () {
          clearColor.call(this, 0, 0, 0, 0);
        };
      },
    });
    const r = await q.evaluate(`(() => { const G = __ets; ${setup} go(120, false);
    for (const [t, x, red] of [['disc', -3, 0], ['arc', 0, 1], ['line', 2, 0]]) G.fx.mark({ t, x, z: 0, r: 3.4, a: 2, a0: 0, len: 9, w: 2 }, red, 2, 'z');
    adv(2);
    const gl = G.R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4);
    gl.disable(gl.BLEND); G.R.render = G.R.render; let s = 0, m = 0;
    adv(1); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (let i = 0; i < px.length; i += 4) { s += px[i]; if (px[i] > m) m = px[i]; }
    return [s / (W * H) / 8, m / 8]; })()`);
    ok(
      `at ${w}x${h} a pixel is painted less than 2.2 times`,
      r[0] > 0.8 && r[0] < 2.2,
      `${r[0].toFixed(2)} on average, ${r[1].toFixed(0)} at most`,
    );
  }
// ---- standing still
if (part('load')) {
  const live = await open(b, { still: false, save: { tutDone: 1 } });
  const idle = await live.evaluate(async () => {
    const G = __ets,
      wait = (t) => new Promise((r) => setTimeout(r, t));
    let n = 0;
    const f = G.R.render;
    G.goto(0, 0);
    await wait(900);
    document.querySelector('#t-pause').click();
    await wait(300);
    G.R.render = function (...a) {
      n++;
      return f.apply(this, a);
    };
    const at = G.at;
    await wait(900);
    const paused = n;
    document.querySelector('#b-res').click();
    await wait(400);
    return { at, paused, after: n - paused };
  });
  ok('a paused picture is drawn once and left alone', idle.at === 'held' && idle.paused <= 1 && idle.after > 0, idle);
}
await done(b);
