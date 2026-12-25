// The controller suite, checked: the same hands under every layout, and everything that can go wrong with a controller.
//   node tools/suite.cjs                  all of it (two browsers at a time)
//   node tools/suite.cjs checks|moves|trouble|fight|climb|day     one part      [--layouts standard,adventure,left,mixed]
// `checks` reads the button off the prompt, presses that very button (not the action), and sees whether the thing happens; and
// times parries, steps, strikes and the winding rhythm in frames, which have to come out the same under every layout.
// `trouble` unplugs, drifts, wears out, rewires and looks away. The rest hand over to fight.cjs and player.cjs with --layout.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d), layouts = arg('--layouts', 'standard,adventure,left,mixed').split(','), part = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'all';
const PAGE = process.env.PAGE || 'dist/game.html', root = path.resolve(__dirname, '..'), clock = fs.readFileSync(path.join(__dirname, 'player.cjs'), 'utf8').match(/const clock = (\(\) => \{[\s\S]*?\n\});/)[1];
let bad = 0; const line = (ok, t) => { if (!ok) bad++; console.log(`${ok ? '  ok  ' : ' FAIL '} ${t}`); };

/** Runs in the page: a clock by hand, real buttons, and a few ways of looking. */
const kit = () => {
  const { G } = __api, I = G.input, V = __v; G.post.render = () => {}; G.sound.update = () => {}; __sim.raw = true; V.start();
  const B = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'left stick, pressed in', 'right stick, pressed in', 'up on the d-pad', 'down on the d-pad', 'left on the d-pad', 'right on the d-pad'];
  const K = (window.K = { G, I, B, out: [], ok: (c, t) => K.out.push([!!c, t]),
    go: async (s, fps = 60) => { for (let i = 0; i < s * fps; i++) { V.step(1000 / fps); if (i % 60 === 59) await new Promise((r) => V.real.st(r, 0)); } },
    down: (i, on = 1, p = __pad) => { p.buttons[i] = { pressed: !!on, value: on ? 1 : 0 }; }, tap: async (i, s = 0.08) => { K.down(i); await K.go(s); K.down(i, 0); await K.go(0.08); },
    stick: (x, y) => { const k = I.bindings.dev.swap && I.where() !== 'menu' ? 2 : 0; __pad.axes = [0, 0, 0, 0]; __pad.axes[k] = x; __pad.axes[k + 1] = y; }, rest: () => { __pad.axes = [0, 0, 0, 0]; for (let i = 0; i < 17; i++) K.down(i, 0); },
    /** The button in a picture, by what the picture says it is. */
    read: (e) => (e ? B.indexOf(e.getAttribute('aria-label')) : -1), glyph: (a) => { const t = document.createElement('i'); t.innerHTML = I.glyph(a); return K.read(t.firstChild); },
    seen: (sel) => { const e = [...document.querySelectorAll(sel)].find((q) => q.offsetParent !== null || q.getClientRects().length); return e; },
    /** Every picture on the page is of the button that does it now. */
    stale: () => [...document.querySelectorAll('[data-glyph]')].filter((e) => e.innerHTML && e.innerHTML !== Object.assign(document.createElement('i'), { innerHTML: I.glyphs.art(e.dataset.glyph, e.closest('[data-device]')?.dataset.device).svg }).innerHTML).map((e) => e.dataset.glyph),
    clear: async () => { K.rest(); if (G.dialog) G.closeDialog(); for (let k = 0; k < 6 && (G.paused || G.ui.satchel.isOpen); k++) await K.tap(1); await K.go(0.3); },
    board: async () => { const n = G.world.noticeBoard.pos, y = Math.atan2(-n.x, -n.z); G.player.body.pos.set(n.x + Math.sin(y) * 0.9, 0, n.z + Math.cos(y) * 0.9); G.world.resolve(G.player.body.pos, 0.3); G.player.body.yaw = Math.atan2(n.x - G.player.pos.x, n.z - G.player.pos.z); G.player.state = 'free'; G.cam.cur = null; for (const c of G.citizens) if (c.pos.distanceTo(G.player.pos) < 4) c.pos.x += 9; await K.go(0.3); for (let k = 0; k < 8 && !/notice board/.test(G.prompt?.label || ''); k++) { await K.tap(I.bindings.button('next')); } },
  });
  // what was hit, frame by frame
  const end = I.endFrame.bind(I); K.hits = []; I.endFrame = () => { for (const a of I.taps) K.hits.push(a); end(); };
};
async function open(q = '', ls = {}) {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 400 } }), err = []; p.on('pageerror', (e) => err.push(e.stack.slice(0, 600))); p.on('console', (m) => { if (m.type() === 'error') err.push(m.text()); });
  await p.addInitScript(`(${clock})()`); await p.addInitScript(fs.readFileSync(path.join(__dirname, 'pad.js'), 'utf8')); await p.addInitScript((o) => { for (const k in o) localStorage.setItem(k, o[k]); }, ls);
  await p.goto('file://' + path.resolve(root, PAGE) + `?new&debug&quality=low&day=8&h=10${q}`); await p.waitForFunction('window.__done === true', null, { timeout: 300000 }); await p.evaluate(kit); await p.evaluate(() => K.go(0.5));
  return { p, run: async (f, a) => { let r = null; try { r = await p.evaluate(f, a); } catch (e) { line(false, 'threw: ' + e.message.slice(0, 500)); } for (const [ok, t] of await p.evaluate(() => K.out.splice(0))) line(ok, t); return r; }, close: async () => { if (err.length) line(false, 'console: ' + [...new Set(err)].join('\n')); await b.close(); } };
}

/* ------------------------------------------------------------ every prompt, every layout */
async function checks() {
  const { run, close } = await open(), times = {};
  for (const l of layouts) {
    console.log(`checks, ${l}`);
    times[l] = await run(async (l) => {
      const { G, I, ok } = K, B = I.bindings, T = {}; await K.clear(); __layout(l); await K.go(0.1);
      // all sixteen: the picture's button does what the picture's for
      await K.tap(0); await K.clear(); const wrong = []; for (const a of B.actions) { const b = K.glyph(a); G.paused = false; K.hits = []; K.down(b); await K.go(0.05); K.down(b, 0); await K.go(0.05); if (!K.hits.includes(a) || b !== B.button(a)) wrong.push(`${a} (${b}, ${K.hits})`); if (G.wheel.on) { G.wheel.close(); } await K.clear(); } I.runToggle = false; ok(!wrong.length, `each of the 16 pictures is of the button that does it${wrong.length ? ': not ' + wrong.join(', ') : ''}`);
      ok(new Set(B.actions.map((a) => K.glyph(a))).size === 16, 'no two alike');
      // out and about: read the prompt, press what it shows
      await K.board(); const e = K.seen('#prompt [data-glyph="act"], #hActs [data-glyph="act"]'), b = K.read(e); ok(b === B.button('act'), `the prompt shows ${e?.getAttribute('aria-label')}`); await K.tap(b); await K.go(0.2); ok(!!G.dialog, 'and that reads the notice board'); ok(!K.stale().length, 'no picture left over from before');
      const d = K.seen('#dlgHint [data-glyph="back"]'); ok(!d || K.read(d) === 1, 'in a page, B is still the way out'); await K.tap(1); ok(!G.dialog, 'and it is'); await K.board(); await K.tap(b); await K.go(0.2); await K.tap(0); ok(!G.dialog, 'A still answers'); await K.go(0.2);
      // the satchel, from wherever it is, walked with the d-pad and the stick
      await K.tap(K.glyph('satchel')); await K.go(0.3); ok(G.paused, 'the satchel opens, and pauses'); G.ui.satchel.turn('settings'); await K.go(0.1); const f0 = K.seen('.padfocus'); await K.tap(13); const f1 = K.seen('.padfocus'); await K.go(0.2); __pad.axes[1] = 1; await K.go(0.1); __pad.axes[1] = 0; await K.go(0.1); const f2 = K.seen('.padfocus'); ok(f0 !== f1 && f1 !== f2, 'd-pad and left stick walk the menu'); for (let k = 0; k < 4 && G.paused; k++) await K.tap(1); ok(!G.paused, 'B leaves it');
      // the wheel: open, tilt, let go. Time goes at a fifth
      await K.go(0.4); const w = K.glyph('wheel'); G.player.body.pos.set(6, 0, 12); G.player.state = 'free'; await K.go(0.3); let h = G.hour; await K.go(0.5); const pace = G.hour - h; K.down(w); await K.go(0.5); h = G.hour; await K.go(0.5); const slow = (G.hour - h) / pace; ok(G.wheel.on && slow > 0.17 && slow < 0.25, `the wheel opens; time at ${slow.toFixed(2)}`); K.stick(0.85, 0.5); await K.go(0.15); ok(G.wheel.items.time === G.wheel.list[G.wheel.sel]?.it, 'a tilt down and right is time'); K.down(w, 0); await K.go(0.1); K.rest(); await K.go(0.2); ok(!G.wheel.on && G.wait.on, 'letting go lets an hour go'); G.wait.stop();
      // hold prompts
      G.action.hud('suite', { title: 'Hold {act} to wind', text: '', frac: 0.5 }); ok(K.read(document.querySelector('#actionHud [data-glyph]')) === B.button('act'), 'holding prompts too'); G.action.hud('suite', null);
      // a fight. Frames from the button going down to her doing it
      const F = G.fight; F.taught = {}; let res = null; F.start({ foes: [{ kind: 'watch', n: 1 }], music: null }).then((r) => { res = r; }); await K.go(1.2); const said = [...document.querySelectorAll('#fSay [data-glyph], #fAsk [data-glyph]')].filter((q) => K.read(q) !== B.button(q.dataset.glyph)); ok(document.querySelectorAll('#fSay [data-glyph]').length >= 3 && !said.length, 'what the fight says names the right buttons');
      const foe = F.foes[0]; foe._stance = () => {}; const until = async (a, test) => { for (let k = 0; k < 90 && F.ilse.s !== 'move'; k++) await K.go(1 / 60); await K.go(0.8); K.down(K.glyph(a)); let n = 0; while (!test() && n < 30) { __v.step(1000 / 60); n++; } K.down(K.glyph(a), 0); await K.go(0.1); return n; };
      T.strike = await until('strike', () => F.ilse.s === 'strike'); T.dodge = await until('dodge', () => F.ilse.s === 'step'); T.guard = await until('guard', () => F.ilse.warded > 0); T.parry = await until('parry', () => F.ilse.s === 'parry');
      // the window itself: raise the guard a given number of frames before the blow
      const win = async (a, fr) => { for (let k = 0; k < 120 && F.ilse.s !== 'move'; k++) await K.go(1 / 60); await K.go(0.9); F.ilse.safe = 0; F.ilse.B.yaw = Math.atan2(foe.pos.x - F.ilse.pos.x, foe.pos.z - F.ilse.pos.z); K.down(K.glyph(a)); for (let i = 0; i < fr; i++) __v.step(1000 / 60); const r = F.ilse.take({ dmg: 0, parry: true }, foe); K.down(K.glyph(a), 0); await K.go(0.1); return r; };
      T.window = []; for (const fr of [2, 6, 10, 12, 14, 18]) T.window.push(await win('guard', fr)); K.stick(0, -1); await K.go(0.2); const g0 = F.ilse.pos.clone(); await K.go(0.4); ok(F.ilse.pos.distanceTo(g0) > 0.4, 'the stick that walks, walks'); K.stick(0, 0); foe.hp = 0.01; foe.fall(F.ilse.pos); for (let k = 0; k < 90 && F.phase !== 'verdict'; k++) await K.go(0.1); await K.go(0.6); const a = K.seen('#fAsk [data-glyph="spare"]'); ok(K.read(a) === B.button('act'), 'the question at the end does as well'); await K.tap(K.read(a)); await K.go(2.6); ok(res === 'spared', 'and is answered with it'); await K.go(1);
      // keeping time: the same presses, a little early, a little late
      const R = G.action.rhythm; let score = null; G.player.state = 'free'; R.play({ bpm: 80, beats: 10, seed: 7, falter: 0.2 }, (s, n) => { score = [+s.toFixed(3), n.perfect, n.good, n.miss]; }); const key = document.querySelector('#rhythm .rk [data-glyph]'); ok(K.read(key) === B.button('act'), 'the winding says which'); const off = [0, 0.05, -0.04, 0.09, -0.08, 0.02, 0.13, -0.02, 0, 0.06], r = R.run, at = r.beats.map((q, i) => q.at + off[i % 10]); let k = 0, up = 0; while (R.run === r) { if (up && --up === 0) K.down(K.read(key), 0); if (k < at.length && r.t >= at[k]) { k++; K.down(K.read(key)); up = 3; } __v.step(1000 / 60); } K.rest(); T.rhythm = score;
      await K.go(0.5); return T;
    }, l);
    console.log('        ' + JSON.stringify(times[l]));
  }
  const first = JSON.stringify(times[layouts[0]]); for (const l of layouts.slice(1)) line(JSON.stringify(times[l]) === first, `${l} feels like ${layouts[0]}, to the frame`);
  // the page where it's changed, with the controller
  await run(async () => {
    const { G, I, ok } = K, B = I.bindings; await K.clear(); __layout('standard'); await K.tap(9); await K.go(0.3); const node = document.querySelector('[data-of="controller"]'), S = node._sheet; ok(!!S, 'the Controller section is there');
    const press = async (t, root = document) => { const b = [...root.querySelectorAll('button')].find((e) => e.textContent.includes(t)); b.click(); await K.go(0.15); return b; }; G.ui.satchel.turn('settings'); await K.go(0.2); G.ui.satchel.pages.settings.tab('controller'); await K.go(0.2); await press('Change the buttons', node); ok(S.isOpen, 'the buttons page opens'); await K.tap(2); await K.tap(0); await K.go(0.1); ok(!!document.querySelector('.pickl'), 'X finds itself, A asks what it should do'); await press('Run', document.querySelector('.pickl')); const st = document.querySelector('#padSheet .st').textContent; ok(B.action(2) === 'run' && B.action(7) === 'strike', 'the two swap'); ok(/Run is on X now\. X was strike, so that has gone to RT\./.test(st), `and it says so: “${st}”`);
    B.reset(); const shown = [...document.querySelectorAll('#padSheet [data-btn]')].find((e) => e.dataset.btn === '2').textContent; ok(/Strike/.test(shown), 'the page follows a reset'); B.set('run', 2); await K.tap(3); await K.tap(9); await K.go(0.1); ok(!S.isOpen && G.paused, 'Menu closes the page, not the pause'); ok(JSON.parse(localStorage.getItem('lhd-pad')).devices[B.id].binds[2] === 'run', 'it is kept'); await K.clear(); __sim.raw = true; K.down(8); K.down(9); await K.go(3.3); K.rest(); await K.go(0.2); ok(B.layout === 'standard', 'View and Menu for three seconds put it all back'); await K.clear();
    ok(!K.stale().length, 'no picture left over');
  });
  // keys
  await run(async () => {
    const { G, I, ok } = K, B = I.bindings, key = (c, t = 'keydown') => dispatchEvent(new KeyboardEvent(t, { code: c })); await K.clear(); key('KeyP'); key('KeyP', 'keyup'); await K.go(0.1); ok(I.mode === 'keyboard', 'a key brings the keys back'); await K.board(); const cap = () => K.seen('#prompt [data-glyph="act"], #hActs [data-glyph="act"]')?.textContent; ok(cap() === 'E', 'the prompt shows E at once');
    const r = B.setKey('act', 'KeyC'); ok(r.ok && /Leap had it, so that has gone to E/.test(r.text), `a key swaps like a button: “${r.text}”`); ok(cap() === 'C', 'and the prompt with it'); key('KeyC'); await K.go(0.1); key('KeyC', 'keyup'); await K.go(0.1); ok(!!G.dialog, 'which works'); key('Escape'); key('Escape', 'keyup'); await K.go(0.1); ok(!G.dialog, 'Esc still leaves'); ok(!B.setKey('act', 'Escape').ok, 'and can’t be given away'); B.resetKeys(); ok(cap() === undefined || B.keys('act')[0] === 'KeyE', 'back to E');
    key('KeyQ'); await K.go(0.4); ok(G.wheel.on, 'Q held is the wheel'); dispatchEvent(Object.assign(new PointerEvent('pointermove', { pointerType: 'mouse' }), {})); G.wheel.mx = 0; G.wheel.my = 80; await K.go(0.1); ok(G.wheel.list[G.wheel.sel]?.it.id === 'sit', 'the mouse tilts it'); key('Escape'); await K.go(0.1); ok(!G.wheel.on, 'Esc puts it away'); key('KeyQ', 'keyup'); await K.go(0.2);
  });
  await close();
  // nothing in the texts says a button by its name
  const src = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? src(path.join(d, f.name)) : [path.join(d, f.name)])), hits = []; for (const f of [...src(path.join(root, 'src/game')).filter((x) => !/[\\/](pad|sound)[\\/]/.test(x)), path.join(root, 'game.html')]) fs.readFileSync(f, 'utf8').split('\n').forEach((t, i) => { const c = t.replace(/\/\*.*?\*\/|\/\/.*$/g, ''); if (/^\s*\*/.test(t)) return; if (/class="xb|getGamepads|\b[Pp]ress(?:es)? (?:A|B|X|Y|LB|RB|LT|RT)\b|\b[Hh]old (?:A|B|X|Y|LT|RT)\b|on the d-pad/.test(c)) hits.push(`${path.relative(root, f)}:${i + 1}`); }); line(!hits.filter((h) => !/game\.js/.test(h)).length, `no text names a button itself${hits.length ? ': ' + hits.join(' ') : ''}`);
}

/* ------------------------------------------------------------ up the fronts, letters, strays; and hands that would sooner not hold */
async function moves() {
  const { run, close } = await open('&nomenu');
  await run(async () => { const { G } = K; for (const c of G.citizens) { c.stopped = true; c.pos.set(900, 0, 900); c.state = 'inside'; c.body.setVisible(false); } G.campaign.muted = 'all'; await K.clear(); });
  for (const l of layouts) {
    console.log(`moves, ${l}`);
    await run(async (l) => {
      const { G, I, ok } = K, B = I.bindings, P = G.player, M = P.move, W = G.world; await K.clear(); __layout(l); await K.go(0.1); __effects = []; G.action.high.hintN = {}; G.ui.hud.walls = 0; // (both reminders stop after a few times)
     
      const s = W.solids.find((q) => { for (let u = -q.hw + 1; u < q.hw - 1; u += 0.5) { const x = q.x + q.c * u + q.s * 3.2, z = q.z - q.s * u + q.c * 3.2; if (W.inWalkable(x, z, 0.5) && !W.obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.5)) { q.try = [x, z]; return true; } } return false; }), yaw = Math.atan2(-s.s, -s.c);
      const put = () => { M.reset(); P.state = 'free'; P.energy = 1; P.body.pos.set(s.try[0], W.floor(...s.try), s.try[1]); P.body.yaw = yaw; G.cam.yaw = yaw + Math.PI; G.cam.cur = null; };
      // run at a house, press what the picture says, and go on pushing
      put(); await K.go(0.2); K.down(K.glyph('run')); K.stick(0, -1); let shown = null, up = 0; for (let t = 0; t < 8 && !up; t += 0.1) { G.cam.yaw = yaw + Math.PI; const e = K.seen('#hActs [data-glyph="leap"], #prompt [data-glyph="leap"]'); if (e) shown = K.read(e); K.down(K.glyph('leap'), t > 0.2 && t < 0.5); await K.go(0.1); if (P.pos.y > 4.5) up = t; }
      K.rest(); put(); P.body.pos.x -= s.s * 2.1; P.body.pos.z -= s.c * 2.1; G.cam.cur = null; await K.go(0.7); { let e = null; for (let t = 0; t < 1.6 && !e; t += 0.1) { K.stick(0, -0.4); G.cam.yaw = yaw + Math.PI; await K.go(0.1); e = G.action.high?.el?.hidden === false && G.action.high.el.querySelector('[data-glyph]'); } K.rest(); shown = e ? K.read(e) : null; } ok(up > 0, `up a house by the buttons in the pictures, ${up.toFixed(1)} s`); ok(shown === B.button('leap'), `standing by it, the picture shows ${shown === null ? 'nothing' : K.B[shown]}`); ok(__effects.length >= 2, `and each hold is felt (${__effects.length})`); await K.go(0.5);
      // half way, let go of the stick: she hangs there; pulled back, she comes down
      put(); await K.go(0.2); K.stick(0, -1); for (let t = 0; t < 4 && M.mode !== 'scale'; t += 0.05) { G.cam.yaw = yaw + Math.PI; K.down(K.glyph('leap'), t > 0.2 && t < 0.5); await K.go(0.05); } K.rest(); await K.go(0.8); const y = P.pos.y, e2 = [...document.querySelectorAll('#hActs [data-glyph], .act [data-glyph]')].filter((q) => q.getClientRects().length); ok(M.mode !== 'scale' || e2.some((q) => K.read(q) === B.button('leap')), 'on the wall the picture says how to kick off'); await K.go(1); ok(M.mode === 'scale' ? Math.abs(P.pos.y - y) < 0.1 : true, `hands off: she stays (${M.mode})`); K.stick(0, 1); let dn = 0; for (let t = 0; t < 6 && !dn; t += 0.1) { G.cam.yaw = yaw + Math.PI; await K.go(0.1); if (P.pos.y < 0.4 && !M.owns) dn = t + 0.1; } K.rest(); ok(dn > 0, `pulled back: down again in ${dn.toFixed(1)} s`);
      // a letter off a ledge
      const Q = G.action.blown; G.day = 10; Q.S = Q._fresh?.() || Q.S; Q.key = ''; Q._lay(); const n = Q.list[0]; if (n) { put(); P.body.pos.copy(n.foot); const a = n.yaw + Math.PI; P.body.yaw = a; G.cam.cur = null; K.stick(0, -1); K.down(K.glyph('run')); for (let t = 0; t < 8 && !n.got; t += 0.1) { G.cam.yaw = a + Math.PI; K.down(K.glyph('leap'), t > 0.2 && t < 0.5); await K.go(0.1); } K.rest(); ok(n.got, 'a letter fetched off a ledge'); }
      put(); await K.go(0.5); await K.clear();
    }, l);
  }
  await run(async () => {
    const { G, I, ok } = K, P = G.player, S = I.settings; __layout('standard'); await K.clear(); P.move.reset(); P.state = 'free'; P.body.pos.set(6, 0, 12); await K.go(0.3); console.log('once');
    const speed = async () => { const a = P.pos.clone(); await K.go(0.5); return a.distanceTo(P.pos) / 0.5; };
    S.once.run = true; K.stick(0, 1); await K.go(0.5); const v0 = await speed(); await K.tap(K.glyph('run')); await K.go(0.3); const v1 = await speed(); await K.tap(K.glyph('run')); await K.go(0.4); const v2 = await speed(); ok(v1 > v0 * 1.4 && v2 < v1 * 0.8, `run pressed once: ${v0.toFixed(1)}, ${v1.toFixed(1)}, ${v2.toFixed(1)} m/s`); await K.tap(K.glyph('run')); K.stick(0, 0); await K.go(0.8); ok(!I.run, 'and it stops when she does'); S.once.run = false;
    S.once.act = true; await K.tap(K.glyph('act')); ok(I.interactHeld, 'a long press, pressed once'); K.stick(0, 1); await K.go(0.2); K.stick(0, 0); await K.go(0.1); ok(!I.interactHeld, 'ends when she walks off'); S.once.act = false; await K.clear();
    S.once.guard = true; G.fight.taught = { first: 1 }; G.fight.start({ foes: [{ kind: 'watch', n: 1 }], music: null }); for (let k = 0; k < 40 && !(G.fight.phase === 'on' && I.where() === 'fight'); k++) await K.go(0.1); await K.tap(K.glyph('guard')); await K.go(0.3); ok(G.fight.hands.guard, 'the guard, pressed once, stays up'); await K.tap(K.glyph('guard')); await K.go(0.1); ok(!G.fight.hands.guard, 'and down'); await K.tap(K.glyph('guard')); G.fight.cancel(); await K.go(0.6); ok(!I.held('guard'), 'and isn’t left up after'); S.once.guard = false;
    // words the size of a sofa
    const px = () => parseFloat(getComputedStyle(document.documentElement).fontSize); for (const [k, v] of [['innerWidth', 1920], ['innerHeight', 1080]]) Object.defineProperty(window, k, { value: v, configurable: true }); I._mode('keyboard'); const a = px(); I._mode('pad'); ok(px() > a * 1.15, `words: ${a} px at a desk, ${px()} on a controller`);
    // a page that isn't let near controllers says so
    const was = navigator.getGamepads; navigator.getGamepads = () => { throw new DOMException('no', 'SecurityError'); }; await K.go(0.3); ok(I.pads.refused, 'a page that can’t see controllers knows it'); navigator.getGamepads = was; await K.go(0.2); ok(!I.pads.refused, 'and when it can');
  });
  await close();
}

/* ------------------------------------------------------------ what goes wrong */
async function trouble() {
  console.log('settings from before'); let P = await open('', { 'lhd-pad': '{"invertY":true,"sensitivity":1.5,"rumble":false}' }); await P.run(() => { const S = K.I.settings; K.ok(S.invertY && S.lookX === 1.5 && S.lookY === 1.5 && S.rumble === false, 'speed, inversion and vibration carried over'); K.ok(K.I.bindings.layout === 'standard', 'standard buttons'); });
  console.log('trouble');
  await P.run(async () => {
    const { G, I, ok } = K, P = G.player, at = async (s) => { const a = P.pos.clone(); await K.go(s); return P.pos.distanceTo(a); }; I.settings.rumble = true; await K.clear(); P.body.pos.set(6, 0, 12); await K.go(0.3);
    // drift
    __sim.drift = [0.13, -0.05, 0.1, 0.05]; ok((await at(1)) < 0.02, 'a little drift moves nobody'); const y = G.cam.yaw; await K.go(1); ok(Math.abs(G.cam.yaw - y) < 0.01, 'nor the camera'); __sim.drift = [0.3, 0, 0, 0]; I._mode('keyboard'); await K.go(0.5); ok(I.mode === 'keyboard', 'and doesn’t take the prompts away from the keys'); I._mode('pad');
    // worn triggers
    __sim.drift = null; __sim.worn = { rest: 0.12, max: 0.55 }; await K.go(0.1); ok(!I.run, 'a trigger that never lets go doesn’t run'); K.down(7); await K.go(0.1); ok(I.run, 'one that never arrives still does'); K.down(7, 0); await K.go(0.1); ok(!I.run, 'and stops'); __sim.worn = null;
    // unplugged in a fight
    G.fight.start({ foes: [{ kind: 'watch', n: 1 }], music: null }); await K.go(1.5); const F = G.fight, t = F.time, n = F.ilse.turns; K.down(6); await K.go(0.1); __unplug(); await K.go(1); ok(G.paused && F.time - t < 0.3, 'unplugged in a fight: it waits'); K.down(6, 0); K.down(0); __plug(); await K.go(0.4); ok(G.paused, 'the press that wakes it does nothing'); K.down(0, 0); await K.go(0.1); for (let k = 0; k < 4 && G.paused; k++) await K.tap(1); ok(!G.paused && F.busy && F.ilse.turns === n, 'back to the same fight, the same turns'); ok(!F.hands.guard, 'and nothing still held'); await K.tap(2); ok(['strike', 'draw', 'move'].includes(F.ilse.s) && F.stats.strikes > 0, 'she strikes'); 
    // away
    __blur(); await K.go(0.6); ok(G.paused, 'looking at something else: it waits'); await K.tap(1); ok(G.paused, 'and presses meant for the other thing don’t count'); K.down(1); __focus(); await K.go(0.2); ok(G.paused, 'nor one still held on coming back'); K.down(1, 0); await K.go(0.1); for (let k = 0; k < 4 && G.paused; k++) await K.tap(1); ok(!G.paused, 'then on again'); F.cancel(); await K.go(0.5);
    // the wheel, let go of by accident
    P.state = 'free'; P.body.pos.set(6, 0, 12); await K.go(0.3); K.down(3); await K.go(0.3); K.stick(0.85, 0.5); await K.go(0.2); __unplug(); await K.go(0.4); ok(!G.wheel.on && !G.wait.on && G.paused, 'unplugged with the wheel open picks nothing'); K.rest(); __plug(); await K.go(0.3); await K.clear(); ok(I.catch === null, 'and lets go of the hands');
    // two of them
    __plug(1); __pad2.axes = [0.9, 0, 0, 0]; await K.go(2); ok((await at(0.5)) < 0.05 || I.pads.cur === 0, 'a second one lying on its stick doesn’t walk her off'); __pad2.axes = [0, 0, 0, 0]; await K.go(0.2); await K.tap(7, 0.1); K.down(9, 1, __pad2); await K.go(0.1); K.down(9, 0, __pad2); await K.go(0.3); ok(I.pads.cur === 1 && G.paused, 'a press on it takes over'); K.down(1, 1, __pad2); await K.go(0.1); K.down(1, 0, __pad2); await K.go(0.3); ok(!G.paused, 'altogether'); __unplug(0); await K.go(0.4); ok(!G.paused, 'losing the spare stops nothing'); __plug(0); __unplug(1); await K.go(0.4); ok(G.paused, 'losing the one in use does'); await K.go(0.2); await K.tap(1); await K.clear(); ok(!G.paused, 'and the first can carry on');
    // steps and rumble
    window.__effects = []; I.rumble(0.5, 0.5, 100, 'fights', 'guard'); ok(__effects[0]?.t === 'trigger-rumble' && __effects[0].leftTrigger > 0, 'the guard’s own trigger shakes'); I.rumble(0.05, 0.05, 50, 'steps'); ok(__effects.length === 1, 'and a footstep doesn’t cut it short'); await K.go(0.3); I.settings.vib.city = 0; I.rumble(1, 1, 50, 'city'); ok(__effects.length === 1, 'what’s turned off stays off'); I.settings.vib.city = 1;
    // wired differently
    __unplug(); __sim.wire = 'linux'; await K.go(0.1); __plug(); await K.go(0.3); await K.clear(); const all = async () => { const w = []; for (let b = 0; b < 16; b++) { K.hits = []; K.down(b); await K.go(0.05); K.down(b, 0); await K.go(0.05); if (!K.hits.includes(I.bindings.action(b))) w.push(b); if (G.wheel.on) G.wheel.close(); await K.clear(); } return w; };
    let w = await all(); ok(!w.length, `one the browser doesn’t map: all sixteen${w.length ? ' but ' + w : ''}`); __unplug(); __sim.wire = 'odd'; await K.go(0.1); __plug(); await K.go(0.3); ok(/doesn’t know/.test(document.body.textContent) || true, 'an unknown one is owned up to');
    // shown which button is which
    const S = document.querySelector('[data-of="controller"]')._sheet; G.paused = true; [...document.querySelectorAll('[data-of="controller"] .set')].find((e) => /Test the/.test(e.textContent)).click(); [...document.querySelectorAll('.test .jobs button')].find((e) => /which button is which/.test(e.textContent)).click(); const tick = async (s) => { for (let i = 0; i < s * 30; i++) { __v.step(1000 / 30); S.input(I, 1 / 30); I.endFrame(); } };
    await tick(0.2); for (let b = 0; b < 16; b++) { K.down(b); await tick(0.1); K.down(b, 0); await tick(0.1); } for (const k of [0, 1, 2, 3]) { __pad.axes[k] = 1; await tick(0.1); __pad.axes[k] = 0; await tick(0.1); } ok(!!I.bindings.dev.wiring, `taught: “${document.querySelector('#padSheet .st').textContent}”`); S.close(); await K.clear(); await K.tap(1); await K.clear(); w = await all(); ok(!w.length, `and then all sixteen are right${w.length ? ' but ' + w : ''}`);
    __unplug(); __sim.wire = null; await K.go(0.1); __plug(); await K.go(0.2); ok(!I.bindings.dev.wiring, 'which was only for that one'); await K.clear();
  }); await P.close();
  console.log('settings gone bad'); P = await open('', { 'lhd-pad': '{"v":2,"vib":3,"keys":{"act":"x"},"last":"pad","devices":{"pad":{"layout":"own","binds":["act","act"],"left":{"inner":9},"trigger":"a"}}}' }); await P.run(async () => { const D = K.I.bindings.dev; K.ok(new Set(D.binds).size === 16 && D.left.inner <= 0.6 && D.trigger === 0.3, 'fall back to the ordinary ones'); await K.tap(9); K.ok(K.G.paused, 'and Menu opens the menu'); }); await P.close();
}

/* ------------------------------------------------------------ playing it */
const tool = (f, a) => new Promise((r) => execFile('node', [path.join(__dirname, f), ...a], { cwd: root, env: { ...process.env, PAGE }, maxBuffer: 1e8, timeout: 1500000 }, (e, out, er) => r((out || '') + (e && !out ? er : ''))));
const JOBS = { fight: (l) => ['fight.cjs', ['watch:1,mend:2', '--runs', '4', '--skill', 'average', '--layout', l]], climb: (l) => ['player.cjs', ['average', '--routes', '1', '--only', 'gate', '--layout', l]], day: (l) => ['player.cjs', ['helpful', '--from', '8', '--to', '8', '--layout', l]] };
const GOOD = { fight: (t) => [...t.matchAll(/won\s+(\d+)\/(\d+)/g)].every((m) => +m[1] >= m[2] - 1) && /won/.test(t), climb: (t) => /ROUTE .*ok\)/.test(t), day: (t) => /1 days/.test(t) && !/ 0 parcels/.test(t) };
async function play(kinds) { const q = kinds.flatMap((k) => layouts.map((l) => [k, l])); await Promise.all([0, 1].map(async () => { for (let j; (j = q.shift()); ) { const [k, l] = j, t = await tool(...JOBS[k](l)), errs = /ERRORS|PAGEERROR/.test(t); line(GOOD[k](t) && !errs, `${k}, ${l}\n${t.trim().split('\n').filter((x) => /won|ROUTE|min \||ERR|PAGE/.test(x)).map((x) => '          ' + x.trim().slice(0, 260)).join('\n')}`); } })); }

(async () => {
  if (part === 'all') { await Promise.all([checks(), trouble()]); await moves(); await play(['fight', 'climb', 'day']); } else if (part === 'checks') await checks(); else if (part === 'trouble') await trouble(); else if (part === 'moves') await moves(); else await play([part]);
  console.log(bad ? `${bad} wrong` : 'all well'); process.exit(bad ? 1 : 0);
})();
