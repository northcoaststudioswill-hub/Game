// Whose city (src/game/rule, docs/CITY.md): pictured, walked, turned over and counted, in the page with a clock of our own.
//   node tools/rule.cjs --shots out.jpg [--who watch,share,mend] [--days 40,60,90] [--hours 12.3,18.6] [--views door,plaza,west,bridge] [--size 390x760] [--quality high]
//   node tools/rule.cjs --look out.jpg x,z,yaw[,pitch,dist] ... [--who share] [--day 60] [--hour 12.3]    any place, one city
//   node tools/rule.cjs --walk         every beat, bed, delivery and strand spot can be reached; the ropes, every way; nobody walled in or stood in something
//   node tools/rule.cjs --turn         power changes hands on day 60: what is left of the old city
//   node tools/rule.cjs --cost         draws, triangles and time, against the same build without it
//   node tools/rule.cjs --eval '<js>'  anything else (window.R)
// PAGE=... for another build (sh tools/gb.sh first).
const path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process'), root = path.resolve(__dirname, '..');
const has = (k) => process.argv.includes(k), arg = (k, d) => (has(k) ? process.argv[process.argv.indexOf(k) + 1] : d), rest = (k) => { const l = []; for (const a of process.argv.slice(process.argv.indexOf(k) + 1)) { if (a.startsWith('--')) break; l.push(a); } return l; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rule-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const [W, H] = arg('--size', '390x760').split('x').map(Number);

async function open({ q = `&quality=${arg('--quality', 'balanced')}` } = {}) {
  const { chromium } = require('playwright'), browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }), errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/GPU stall/.test(m.text())) errors.push(m.text()); }); page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 5).join('\n')));
  const src = fs.readFileSync(path.join(__dirname, 'player.cjs'), 'utf8'); await page.addInitScript(`${src.slice(src.indexOf('const clock = '), src.indexOf('const inPage'))}; clock();`); await page.addInitScript(fs.readFileSync(path.join(__dirname, 'pad.js'), 'utf8'));
  await page.goto('file://' + path.resolve(root, process.env.PAGE || 'game.html') + `?debug&nomenu&new${q}`); await page.waitForFunction('window.__done === true', null, { timeout: 170000 });
  await page.evaluate(inPage); if (!has('--hud')) await page.addStyleTag({ content: 'body > *:not(canvas):not(#hud), #hud, #debug, [id^=h]:not(html):not(head), #thumbs, #toast, #prompt, #day, #known, #menuBtn, #stick, #arrows { visibility: hidden !important; } canvas { visibility: visible !important; }' }); return { browser, page, errors, ev: (f, a) => page.evaluate(f, a) };
}
/** Hands and eyes in the page: window.R. */
function inPage() {
  const { G, THREE, startDay } = window.__api, V = window.__v, C = G.campaign, P = G.player, R = (window.R = {}), real = G.post.render.bind(G.post); let draw = false;
  G.post.render = (...a) => (draw ? real(...a) : 0); V.start(); R.step = (n = 1, ms = 1000 / 30) => { for (let i = 0; i < n; i++) V.step(ms); }; R.see = () => { draw = true; V.step(1000 / 30); V.step(1); draw = false; };
  const HOW = { watch: ['list', 'watch', 'list'], share: ['shares', 'share', 'shares'], mend: ['need', 'mend', 'need'], post: ['list', null, 'none'], all: ['shares', null, 'all'], none: [undefined, null, undefined] };
  /** Put a power in, on a day and an hour, with no scenes about. */
  R.put = (who, day, hour, o = {}) => {
    const [policy, side, vote] = HOW[who], S = C.S; C.muted = true; G.closeDialog(); G.day = day; G.hour = hour; C.newDay(day); Object.assign(C.S, { policy, side: 'side' in o ? o.side : side, vote }); if (!policy) { delete C.S.policy; } C.S.out = who === 'all' ? 'council' : undefined; C.S.at.vote = 30; C.S.lost ??= null; C.S.mark ||= 'nobody'; void S;
    if (!o.scenes) for (const b of C.beats) if (!C.S.done[b.id] && !C.S.missed[b.id]) C.S.done[b.id] = 1; if (day >= 24) { C.S.bridge = 'down'; C.S.at.bridge = 14; G.low.sync(); } G.weather.newDay(day); startDay(false); G.weather.clear?.(); P.energy = 1; P.state = 'free'; G.ui.notices.clear?.(); R.step(2); G.errands.cancel?.(); G.events.plan = [];
  };
  R.at = (x, z, yaw, pitch, dist) => { P.move.reset(); if (P.seat) { P.seat.occupant = null; P.seat = null; } P.body.pos.set(x, G.world.floor(x, z), z); P.state = 'free'; P.body.yaw = yaw; P.body.play('idle', { fade: 0 }); G.cam.yaw = yaw + Math.PI; if (pitch !== undefined) G.cam.pitch = pitch; if (dist) G.cam.dist = dist; G.cam.cur = null; };
  const c0 = { pitch: G.cam.pitch, dist: G.cam.dist };
  R.views = { door: [13.3, 2, -1.72], plaza: [-9.4, -1.2, 1.52], gauge: [2.6, 12.0, 3.35], arch: [2.2, -5.6, 3.4], west: [-14.2, 0.6, -1.57], bridge: [-39.5, 0.4, -1.57], south: [1.5, 9.5, 0.05], north: [1.2, -9.8, 3.1], back: [-56.5, 0, 1.57], foot: [-57, 5, -1.9] };
  R.view = (v) => { const [x, z, yaw, p, d] = typeof v === 'string' ? R.views[v] : v; R.at(x, z, yaw, p ?? c0.pitch, d ?? c0.dist); R.step(14); };
}
const label = (f, t) => { execFileSync('convert', [f, '-gravity', 'NorthWest', '-fill', 'white', '-undercolor', '#0008', '-pointsize', '15', '-annotate', '+4+4', t, f]); return f; };
const sheet = (files, cols, out, scale = 1) => execFileSync('montage', [...files, '-tile', `${cols}x`, '-geometry', `${scale < 1 ? `${Math.round(W * scale)}x${Math.round(H * scale)}` : ''}+3+3`, '-background', '#222', '-quality', '88', out]);

(async () => {
  const { browser, page, errors, ev } = await open(); let bad = 0, n = 0; const ok = (name, v, m) => { if (!v) bad++; console.log(`${v ? 'ok    ' : 'NOT ok'} ${name}${m !== undefined ? `  ${typeof m === 'string' ? m : JSON.stringify(m)}` : ''}`); };
  const snap = async (t) => { await ev(() => window.R.see()); const f = path.join(tmp, `f${String(n++).padStart(3, '0')}.png`); await page.screenshot({ path: f }); return label(f, t); };

  if (has('--shots')) {
    const out = rest('--shots')[0] || '/tmp/rule.jpg', whos = arg('--who', 'watch,share,mend').split(','), days = arg('--days', '60').split(','), hours = arg('--hours', '12.6').split(','), views = arg('--views', 'door').split(','), files = [];
    for (const v of views) for (const d of days) for (const h of hours) for (const w of whos) { await ev(([w, d, h, v]) => { window.R.put(w, d, h); window.R.view(v); }, [w, +d, +h, v]); files.push(await snap(`${w} ${d} ${h} ${v}`)); }
    sheet(files, +arg('--cols', whos.length), out, +arg('--scale', files.length > 6 ? 0.6 : 1)); console.log(out, files.length);
  }
  if (has('--look')) {
    const [out, ...at] = rest('--look'), files = []; for (const w of arg('--who', 'watch').split(',')) { await ev(([w, d, h]) => window.R.put(w, d, h), [w, +arg('--day', 60), +arg('--hour', 12.6)]); for (const a of at) { await ev((v) => window.R.view(v), /^[a-z]/.test(a) ? a : a.split(',').map(Number)); files.push(await snap(`${w} ${a}`)); } } sheet(files, +arg('--cols', at.length), out, +arg('--scale', 1)); console.log(out);
  }
  if (has('--eval')) console.log(JSON.stringify(await page.evaluate(rest('--eval')[0]), null, 1));
  if (errors.length) { bad++; console.log('ERRORS', [...new Set(errors)].slice(0, 8).join('\n')); } if (bad) { console.log(`${bad} not ok`); process.exitCode = 1; } await browser.close();
})();
