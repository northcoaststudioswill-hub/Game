// Runs every line through the city and every flight of stopped things, by pad and by thumb (the hands are flow.cjs's), and says how it went.
//   node tools/lines.cjs [--only wall,mast,air:sack] [--by pad,touch] [--skill sharp,ordinary,clumsy] [--help off,some,lots] [--runs 4] [--talk]
//   node tools/lines.cjs --shot wall out.jpg [--view game|side|back] [--size 480x480] [--every 160] [--n 18] [--skip ms] [--beside]
//   node tools/lines.cjs --teach       writes src/game/move/teach-runs.js: the three short runs Tamsin does
// 4/4 (3): four of four got to the end of it by that way within the time, three of them without missing anything on it.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const arg = (k, d) => (process.argv.includes('--' + k) ? process.argv[process.argv.indexOf('--' + k) + 1] : d), list = (k, d) => arg(k, d).split(','), has = (k) => process.argv.includes('--' + k), shot = arg('shot'), src = fs.readFileSync(path.join(__dirname, 'flow.cjs'), 'utf8');
const clock = fs.readFileSync(path.join(__dirname, 'player.cjs'), 'utf8').match(/const clock = (\(\) => \{[\s\S]*?\n\});/)[1], hands = src.match(/const inPage = (\(\) => \{[\s\S]*?\n\});/)[1];

/* A line is a start and steps. A step: p [x, z], where she's going; then one of
     do: 'press' | 'hold'   when she's within r of p          s: angle     on a bar, let go there         w: seconds   on a wall, let go then (a: along it, until then)
     q: seconds or null     on a pole, let go then, or ride it down        (nothing)    just go by it; any: whatever she's doing */
const inPage = () => {
  const G = __api.G, P = G.player, M = P.move, S = __flow, PI = Math.PI, E = PI / 2, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), sc = (q, r) => Math.hypot(q[0] - P.pos.x, q[1] - P.pos.z) < r;
  const L = {
    scaffold: { at: [15.6, -0.6, 0, E + 0.3], steps: [{ p: [18.3, -1.6], do: 'hold' }, { p: [22.2, -3.1], s: 0.45 }, { p: [24.6, -3.9], s: 0.45 }, { p: [26.9, -4.1], s: 0.5 }, { p: [28.4, -4.1], do: 'hold', r: 1.35, any: 1 }], to: [28.6, -4.3, 7.0, 1.8], t: 12 },
    market: { at: [4.7, 20.6, 8.2, PI], steps: [{ p: [3.75, 18.9], r: 0.35 }, { p: [3.8, 17.6], do: 'press', r: 0.85 }, { p: [4.9, 12.5], any: 1, r: 1.1 }, { p: [8.8, 10.1], any: 1, r: 1.3 }], to: [11.4, 6.2, 0, 4.6], t: 12 },
    mast: { at: [13.0, 17.0, 10.2, PI + 0.8], steps: [{ p: [10.9, 15.6], r: 0.7 }, { p: [9.9, 14.6], do: 'hold', r: 0.9 }, { p: [8.4, 12.9], q: null }, { p: [7.6, 12.1], r: 0.7, do: 'hold' }, { p: [5.1, 8.3], s: 0.4 }, { p: [3.6, 6.4], s: 0.4 }], to: [3.6, 6.4, 0, 2.6], t: 14 },
    watch: { at: [-5.6, -21.6, 7.0, E], steps: [{ p: [-1.75, -21.25], do: 'press', r: 0.45 }, { p: [3.9, -20.4], r: 1 }, { p: [5.0, -18.6], r: 0.7 }, { p: [5.3, -17.7], do: 'hold', r: 0.6 }, { p: [4.5, -14], q: null }], to: [1.4, -8.2, 0, 3], t: 16 },
    wall: { at: [-26.8, 1.6, 0, -E], steps: [{ p: [-30.8, 3.1], do: 'hold', r: 1.7 }, { p: [-37.2, 0.4], a: [-39, 3.2], w: 1.0 }, { p: [-40.6, 0], s: 0.45 }, { p: [-44.6, 0], s: 0.45 }], to: [-44.6, 0, 0, 2.6], t: 12 },
    round: { at: [21.6, 6.4, 11.4, PI], steps: [{ p: [21.6, 3.2], r: 0.8 }, { p: [21.6, -4.6], r: 0.8 }, { p: [20.6, -7.4], r: 1 }, { p: [16, -10.6], r: 1.2 }, { p: [14.6, -12.6], do: 'press', r: 1 }, { p: [13, -15], r: 1 }, { p: [12.1, -16.4], do: 'press', r: 0.8 }, { p: [9.6, -17.4], r: 1.1 }, { p: [9.0, -16.2], do: 'press', r: 1.2 }], to: [2.2, 13.6, 0, 3.2], t: 26 },
    long: { at: [6.4, 38.6, 15.4, 2.3], steps: [{ p: [6.2, 38.6], do: 'hold', r: 1.6 }, { p: [38.4, 6.4], r: 5 }, { p: [37.5, 4.0], do: 'press', r: 0.8 }], to: [44.2, 0, 0, 3], t: 22 },
    stalls: { at: [-91.0, -12.2, 2.2, 0.4], steps: [{ p: [-90.3, -10.4], do: 'press', r: 0.45 }, { p: [-88.8, -8.5], r: 0.7 }, { p: [-86.9, -8.2], do: 'press', r: 0.5 }, { p: [-82.7, -6.5], any: 1, r: 1.1 }, { p: [-79, -6.45], any: 1, r: 1.1 }, { p: [-75, -6.45], any: 1, r: 1.1 }], to: [-72.8, -3.4, -2.6, 2.8], t: 14 },
    gulls: { at: [-95.4, -10.2, 2.2, 0.6], steps: [{ p: [-93.2, -6.8], r: 0.7 }, { p: [-93.1, 2.4], r: 0.5 }, { p: [-93.2, 3.6], do: 'hold' }, { p: [-94.4, 7.4], q: null }, { p: [-94.5, 7.7], do: 'hold', r: 0.6 }, { p: [-97, 11.4], s: 0.4 }], to: [-97.0, 11.4, -2.6, 2.6], t: 16 },
  };
  const play = (l) => (H) => {
    const steps = l.steps, m = M.mode; if (S.k === undefined || S.lineOf !== S.t0) { S.k = 0; S.lineOf = S.t0; S.rode = false; S.bar = null; }
    const s = steps[S.k], to = s ? (s.a && !(m === 'wall' && M.w.t > s.w - 0.2) ? s.a : s.p) : l.to; H.go(Math.atan2(to[0] - P.pos.x, to[1] - P.pos.z), 1); if (m === 'pole') S.rode = true;
    for (const th of [0.4, 0.55, 0.7]) H.when(S.k >= steps.length && m === 'swing' && M.w.om > 0 && M.w.th > th, 'press'); // left hanging
    { const w = m === 'hang' && Math.floor(M.w.t / 0.5), n = M.stats.hangs; for (let i = 0; i < 6; i++) H.when(m === 'hang' && w > 0 && n - S.was.hangs === i + 1, S.down ? 'let' : 'press'); } // and up
    steps.forEach((q, j) => {
      const on = S.k === j; let c = false; if (on) { if (q.s !== undefined) c = m === 'swing' && M.w.q !== S.bar && M.w.om > 0 && M.w.th > q.s; else if (q.w !== undefined) c = m === 'wall' && M.w.t > q.w; else if ('q' in q) c = q.q === null ? S.rode && m !== 'pole' : m === 'pole' && M.w.t > q.q; else c = sc(q.p, q.r || 0.5) && (q.any || !m); }
      const act = q.do || (q.s !== undefined || q.w !== undefined || typeof q.q === 'number' ? 'let' : null); if (act) H.when(c, act === 'let' && !S.down ? 'press' : act); if (on && !c && q.s !== undefined && !m && sc(q.p, 1.3)) { S.k++; S.kt = S.t; } // (got there without it)
      if (on && !c && q.do && m === 'swing' && steps[j + 1]?.s !== undefined) { S.k++; S.kt = S.t; } // (and hanging from it already)
      for (const w of [650, 1500, 2300]) H.when(!!q.do && S.k === j + 1 && !m && P.move.stats.leaps - S.lp < (w > 700 ? 3 : 1) && S.t - S.kt > w && sc(q.p, 2.2), 'press'); // nothing came of it: again
      if (c) S.lp = P.move.stats.leaps; if (c) { if (m === 'swing') S.bar = M.w.q; S.k++; S.rode = false; S.kt = S.t; }
      H.when(q.q === null && S.k === j + 1 && !m, 'let'); // off the pole: a hand free again
      const n = steps[j + 1]; H.when(S.k === j + 1 && !!n && !q.do && (n.s !== undefined || 'q' in n) && act === 'let' && m === 'air' && M.airT > 0.2, 'hold'); // on for the next
    });
  };
  for (const [id, l] of Object.entries(L)) S.moves[id] = { at: l.at, t: l.t, len: l.steps.length, put: () => { G.world.quarter.setBridge(1); if (S.bonus) { G.day = 12; G.still.sync(true); S.bonus = 0; } S.t0 = Math.random(); }, play: play(l), won: () => S.k * 2 >= l.steps.length && !M.mode && Math.hypot(l.to[0] - P.pos.x, l.to[1] - P.pos.z) < l.to[3] && Math.abs(P.pos.y - l.to[2]) < 1.4 };
  // up a flight: on each, look at the next, and off
  const DAY = { sack: 62, cart: 80, sparks: 78, net: 84, birds: 89, pump: 93, washing: 94, tray: 86, umbrellas: 99.7, lanterns: 100.95 };
  for (const f of G.still.path.flights) {
    const A = f.list, a = A[0].at, b = A[1].at, yaw = Math.atan2(b.x - a.x, b.z - a.z), hx = a.x - Math.sin(yaw) * 2.6, hz = a.z - Math.cos(yaw) * 2.6, top = () => G.still.path.where(f);
    S.moves['air:' + f.id] = { at: f.id === 'tray' ? [-3.6, 32.2, 6.6, 0.4] : [hx, hz, f.low ? -2.6 : 0, yaw], t: 16, put: () => { const d = DAY[f.id]; G.day = Math.floor(d); G.hour = (d % 1) * 24 || 10; S.bonus = 1; S.hold = [G.day, G.hour]; G.still.sync(true); G.still.path._rest(); G.still.inT = 0; G.world.quarter.setBridge(1); S.on = -1; S.t0 = Math.random(); },
      play: (H) => {
        [G.day, G.hour] = S.hold; const p = P.pos, cur = M.mode ? -1 : A.findIndex((q) => Math.hypot(q.pos.x - p.x, q.pos.z - p.z) < q.r + 0.14 && Math.abs(q.pos.y - p.y) < 0.28); if (cur > S.on || (cur >= 0 && cur < S.on - 1)) { S.on = cur; S.landed = S.t; }
        if (S.on > 0 && !M.mode && cur < 0 && (!f.low || G.world.quarter.plan.room(p.x, p.z) > 0) && p.y < G.world.floor(p.x, p.z) + 0.3) S.on = -1; // came off: from the beginning
        const n = S.on < A.length - 1 ? A[S.on + 1].pos : f.find.roof ? top() : f.low ? { x: -79.6, z: 17 } : { x: p.x * 1.2, z: p.z * 1.2 }; H.go(Math.atan2(n.x - p.x, n.z - p.z), 1); for (let i = 0; i < A.length; i++) H.when(S.on === i && cur === i && i < A.length - (f.find.roof ? 0 : 1), 'press'); if (S.on < 0) for (let i = 0; i < 30; i++) S.did.delete(i + 1);
      }, won: () => (f.find.roof ? !M.mode && Math.hypot(top().x - P.pos.x, top().z - P.pos.z) < 2.6 && Math.abs(P.pos.y - top().y) < 1.2 : S.on === A.length - 1 || (!f.low && S.on >= A.length - 3 && !M.mode && P.pos.y > 5.6)) }; // (or on the roof from the last but one)
  }
  S.lines = Object.keys(L); S.flights = G.still.path.flights.map((f) => 'air:' + f.id);
};
(async () => {
  const [w, h] = arg('size', shot ? '480x480' : '390x844').split('x').map(Number), br = await chromium.launch(), page = await br.newPage({ viewport: { width: w, height: h } }), err = []; page.on('pageerror', (e) => err.push(e.message + (e.stack || '').split('\n').slice(0, 4).join('\n'))); page.on('console', (m) => { if (m.type() === 'error') err.push(m.text()); });
  await page.addInitScript(`(${clock})()`); await page.addInitScript(fs.readFileSync(path.join(__dirname, 'pad.js'), 'utf8')); await page.goto('file://' + path.resolve(__dirname, '..', process.env.PAGE || 'game.html') + `?new&debug&day=12&h=10&quality=${shot ? 'balanced' : 'low'}`); await page.waitForFunction('window.__done === true', null, { timeout: 240000 });
  await page.evaluate(fs.readFileSync(path.join(__dirname, 'gym.js'), 'utf8')); await page.evaluate(`(${hands})()`); await page.evaluate(`(${inPage})()`);
  await page.evaluate(([shot, view]) => { const G = __api.G; __v.start(); __gym.empty(); G.action.setEnabled(false); const draw = G.post.render.bind(G.post); G.post.render = (...a) => { if (window.__see) draw(...a); }; if (shot) { document.querySelectorAll('.hud,#toast,#debug,.corner,#thumbs,#stick').forEach((e) => (e.style.visibility = 'hidden')); if (view !== 'game') { const cu = G.cam.update.bind(G.cam); G.cam.update = (...a) => { cu(...a); const p = G.player.pos, s = { side: [3.7, 1.5, 0.6], left: [-3.7, 1.5, 0.6], back: [0.5, 1.9, 3.8] }[view] || JSON.parse(view); G.camera.position.set(p.x + s[0], p.y + s[1], p.z + s[2]); G.camera.lookAt(p.x, p.y + 1.0, p.z); }; } } }, [!!shot, arg('view', 'game')]);
  const all = await page.evaluate(() => [...__flow.lines, ...__flow.flights]), only = arg('only', null), names = has('teach') ? [] : shot ? [shot] : only === 'lines' ? all.filter((n) => !n.startsWith('air:')) : only === 'air' ? all.filter((n) => n.startsWith('air:')) : only ? only.split(',') : all;
  if (shot) {
    const out = process.argv[process.argv.indexOf('--shot') + 2], files = [], n = +arg('n', 18), every = +arg('every', 160), skip = +arg('skip', 600); if (has('beside')) await page.evaluate((m) => { for (let i = 1, e = ''; e !== 'done' && i < 9; i++) { __flow.start(m, 'pad', 'sharp', 'lots', i); while (!(e = __flow.frame())); } for (let i = 0; i < 400; i++) __v.step(16.67); return JSON.stringify(__api.G.high.runs.last); }, shot).then(console.log); /* once before, so that there is somebody to run beside */ await page.evaluate(([m, b, s, h]) => __flow.start(m, b, s, h, 1), [shot, arg('by', 'pad'), arg('skill', 'exact'), arg('help', 'some')]);
    for (let i = 0; i < n; i++) { const r = await page.evaluate((ms) => { let e = null; for (let k = Math.max(1, Math.round(ms / 16.67)); k > 0; k--) { window.__see = k === 1; e = __flow.frame() || e; } const M = __api.G.player.move, P = __api.G.player, p = P.pos; return `${__flow.t.toFixed(0)}ms ${p.x.toFixed(2)},${p.z.toFixed(2)} y${p.y.toFixed(2)} ${M.mode || '-'} ${P.body.anim.base.name} flow${M.flow.toFixed(2)} k${__flow.k ?? __flow.on} ${e || ''}`; }, i ? every : skip); const f = `${out}.${String(i).padStart(2, '0')}.png`; await page.screenshot({ path: f, timeout: 120000 }); files.push(f); console.log(r); }
    execFileSync('montage', [...files, '-tile', `${arg('tile', 6)}x`, '-geometry', `${Math.min(w, 380)}x+2+2`, '-quality', '84', out]); files.forEach((f) => fs.unlinkSync(f));
  } else if (has('teach')) {
    const got = {}; // only a run with nothing wrong in it
    for (const [id, line, from, to] of [['cloth', 'market', 1, 99], ['bar', 'mast', 3, 99], ['wall', 'wall', 0, 99]]) for (let seed = 1; seed < 24 && !got[id]; seed++) got[id] = await page.evaluate(([line, from, seed]) => { const G = __api.G, P = G.player, R = P.move.lines, S = __flow; S.start(line, 'pad', seed < 2 ? 'exact' : 'sharp', seed % 2 ? 'some' : 'lots', seed); const M = P.move, f0 = M.stats.falls, b0 = M.stats.bounces; let e = S.frame(), on = false; while (!e) { if (!on && S.k >= from && (from === 0 ? S.t > 250 : !P.move.mode)) { on = true; R.rec.start('teach'); } e = S.frame(); } for (let i = 0; i < 20; i++) __v.step(16.67); R.rec.stop({ keep: true }); const r = R.all.teach; R.forget('teach'); return e === 'done' && M.stats.falls === f0 && r && !r.names.includes('thud') && (line !== 'market' || M.stats.bounces - b0 > 1) ? r : null; }, [line, from, seed]);
    fs.writeFileSync(path.join(__dirname, '../src/game/move/teach-runs.js'), `/** Three short runs, kept as recorder.js keeps them: Tamsin's (teach.js). Made with \`node tools/lines.cjs --teach\`. */\nexport const TAUGHT = ${JSON.stringify(Object.fromEntries(Object.entries(got).filter(([, v]) => v)), null, 1)};\n`); console.log(Object.entries(got).map(([k, v]) => `${k} ${v ? v.time + ' s, ' + v.f.length + ' bytes' : 'NOT made'}`).join('\n'));
  } else {
    const runs = +arg('runs', 4); let sum = 0, n = 0;
    for (const name of names) { const row = []; for (const by of list('by', 'pad,touch')) for (const help of list('help', 'off,some,lots')) for (const skill of list('skill', 'sharp,ordinary,clumsy')) { const r = await page.evaluate(([name, by, skill, help, runs]) => { let ok = 0, all = 0, t = 0; const why = []; for (let i = 1; i <= runs; i++) { const S = __flow; S.start(name, by, skill, help, i); let e = null; while (!e) e = S.frame(); if (e === 'done') { ok++; t += S.t; if (S.k === undefined || S.mv.len === undefined || S.k >= S.mv.len) all++; } else { const M = __api.G.player.move, p = M.pos; why.push(`${i}: k${S.k ?? ''}/${S.on ?? ''} ${M.mode || 'feet'} ${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)} [${S.all.slice(-7).join(' ')}]`); } } return { ok, all, t: ok ? t / ok / 1000 : 0, why }; }, [name, by, skill, help, runs]); sum += r.ok; n += runs; row.push(`${by} ${help} ${skill} ${r.ok}/${runs} (${r.all}) ${r.t.toFixed(1)}s`); if (has('talk') && r.why.length) row.push('   ' + r.why.slice(0, 2).join('\n   ')); } console.log(name + '\n  ' + row.join('\n  ')); }
    console.log(`${sum} of ${n}`);
  }
  if (err.length) console.log('ERRORS', [...new Set(err)].slice(0, 5).join('\n')); await br.close();
})();
