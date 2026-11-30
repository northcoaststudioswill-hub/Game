#!/usr/bin/env node
/* A bot that plays greybox 2 on a virtual Xbox controller and reports what went wrong (from greybox v22's bot).
     node tests/bot.js [minutes=15] [seed=1]
   The page gets a fake gamepad (navigator.getGamepads); the bot moves its sticks and presses its buttons like a player
   who knows the game. Its game is v22's whole world (examples/v22-world.greybox.js: the yard, the city, the Shiba, the
   ocelot and the crew) with an item rack and a mission. It tours the yard's parkour, the lake, the item rack, every beast
   form, partial shifts, the powers, a fight with the crew, riding the ocelot, the dog's tricks, the mission, save and
   load and playing as other characters, then plays freely. The game is stepped at 60 fps (game time), drawn only for the
   screenshots. Watched: page errors, NaN or runaway positions, falling out of the world, a body stuck inside a solid,
   being stuck in one state too long, and slow frames. Writes tests/shots/bot_*.png and tests/shots/bot_report.json. */
const fs = require('fs'), path = require('path'), http = require('http');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright is missing: cd tests && npm install && npx playwright install chromium'); process.exit(2); }
const KIT = path.resolve(__dirname, '..'), SHOTS = path.join(__dirname, 'shots');
const MINUTES = +(process.argv[2] || 15), SEED = +(process.argv[3] || 1);
let seed = SEED; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// The bot's game: v22's world, an item rack by the start and a mission with a giver.
const world = JSON.parse(fs.readFileSync(path.join(KIT, 'examples', 'v22-world.greybox.js'), 'utf8').match(/=\s*(\{[\s\S]*\})\s*;/)[1]);
world.title = 'Bot run';
world.things = world.things.concat(['bat', 'bow', 'rope', 'shield', 'nunchucks'].map((item, i) => ({ type: 'item', item, at: [-3 + i * 1.5, 0, 2.2] })));
world.missions = [{ id: 'bot-errand', title: 'Errand', giver: [-30, 0, -19.5], steps: [{ text: 'Get to the plaza', goal: { reach: [65, 0.15, 20], radius: 3 } }, { text: 'Wait', goal: { wait: 2 } }] }];
const GAME = 'window.GREYBOX_GAME = ' + JSON.stringify(world) + ';\n';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/game.greybox.js') { res.writeHead(200, { 'Content-Type': 'text/javascript' }); return res.end(GAME); }
  if (url === '/game.js' && !fs.existsSync(path.join(KIT, 'game.js'))) { res.writeHead(200, { 'Content-Type': 'text/javascript' }); return res.end(''); }   // the playground has no code of its own
  const f = path.join(KIT, url === '/' ? 'index.html' : url);
  if (!f.startsWith(KIT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
// Xbox standard mapping, and what greybox 2 does with each: A jump, B crouch, X use, Y (hold) next shift, LB (hold) next
// form, RB roll, LT aim / throw / tail, RT sprint, View controls (hold: pose mode), Menu (hold: reset), R3 next emote,
// d-pad up lock on (someone near; else an emote), right next item (else an emote), down and left emotes; tap LB power.
const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, MENU: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const launch = { args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] };
  if (process.env.GREYBOX_CHROMIUM) launch.executablePath = process.env.GREYBOX_CHROMIUM;
  const browser = await chromium.launch(launch);
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  let clock = 0;
  page.on('pageerror', (e) => errors.push({ t: clock, msg: String(e.stack || e).split('\n').slice(0, 4).join(' | ') }));
  page.on('console', (m) => { if (m.type() === 'error') errors.push({ t: clock, msg: 'console: ' + m.text().slice(0, 300) }); });
  await page.addInitScript(() => {   // the virtual controller
    const btns = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }));
    window.__pad = { id: 'Xbox Wireless Controller (virtual)', index: 0, connected: true, mapping: 'standard', timestamp: 0, buttons: btns, axes: [0, 0, 0, 0] };
    navigator.getGamepads = () => [window.__pad, null, null, null];
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html');
  await page.waitForFunction(() => window.greybox && window.greybox.test, null, { timeout: 60000 });
  await page.evaluate(() => { greybox.test.hold(true); try { localStorage.clear(); } catch (e) { /* storage blocked */ } });
  const pad = (state) => page.evaluate((s) => { const p = window.__pad; if (s.axes) p.axes = s.axes.slice(); if (s.btn) for (const [i, v] of Object.entries(s.btn)) { p.buttons[i].pressed = !!v; p.buttons[i].value = v ? 1 : 0; } p.timestamp++; }, state);
  const release = () => pad({ axes: [0, 0, 0, 0], btn: Object.fromEntries(Object.values(BTN).map((i) => [i, 0])) });
  const frameMs = [];
  const step = async (seconds) => {   // advance game time, watching every half second
    const n = Math.round(seconds * 60);
    for (let i = 0; i < n; i += 30) {
      const k = Math.min(30, n - i), t0 = Date.now();
      await page.evaluate((k) => greybox.test.step(k), k);
      frameMs.push((Date.now() - t0) / k);
      clock += k / 60;
      await watch();
    }
  };
  const tap = async (b, hold) => { await pad({ btn: { [BTN[b]]: 1 } }); await step(hold || 0.1); await pad({ btn: { [BTN[b]]: 0 } }); await step(0.05); };
  const stick = (x, y) => pad({ axes: [x, y, 0, 0] });
  const look = (x, y) => page.evaluate(([x, y]) => { window.__pad.axes[2] = x; window.__pad.axes[3] = y; }, [x, y]);
  const tp = (x, y, z, yaw) => page.evaluate(([x, y, z, yaw]) => { const c = greybox.kit.playing ? greybox.kit.playing() : greybox.kit.hero; greybox.gb.motion.teleport(c, x, y, z); c.state.yaw = yaw || 0; greybox.gb.camera.cam.yaw = (yaw || 0) + Math.PI; }, [x, y, z, yaw]);
  // ---- the watcher
  const issues = [], seen = new Set(), stuck = { key: '', since: 0 }, log = [];
  let scene = 'start';
  const issue = (kind, detail) => { const k = kind + ':' + detail; if (seen.has(k)) return; seen.add(k); issues.push({ t: +clock.toFixed(1), scene, kind, detail }); console.log('  ! ' + clock.toFixed(1) + 's [' + scene + '] ' + kind + ': ' + detail); };
  async function watch() {
    const s = await page.evaluate(() => {
      const c = greybox.gb.character.ALL.find((q) => q.player === 0) || greybox.kit.hero, P = c.state, b = c.riding ? c.riding.creature : P;
      const L = greybox.gb.level, human = !c.creature && !c.riding;
      const inside = human && !P.climb && !P.hang && !P.pole && !P.bar && !P.mantle && !c.attached && !(c.rd && c.rd.on) && L.solids.some((q) => !q.ramp && !q.seat && !q.vehicle && b.pos.x > q.x0 + 0.05 && b.pos.x < q.x1 - 0.05 && b.pos.z > q.z0 + 0.05 && b.pos.z < q.z1 - 0.05 && b.pos.y + 1.2 > q.y0 + 0.05 && b.pos.y + 1.2 < L.topAt(q, b.pos.x, b.pos.z) - 0.05);
      return { x: b.pos.x, y: b.pos.y, z: b.pos.z, vx: b.vel.x, vy: b.vel.y, vz: b.vel.z, form: c.creature ? c.creature.id : 'human', who: c.name, act: P.act && typeof P.act === 'object' ? P.act.type : c.creature && c.creature.act ? c.creature.act.name : '',
        climb: !!P.climb, hang: !!P.hang, pole: !!P.pole, bar: !!P.bar, swim: !!P.swim || P.state === 'swim' || (c.riding && c.riding.creature.state === 'swim'), morph: !!c.morph, inside, attached: c.attached ? c.attached.name : '', riding: !!c.riding, tail: c.tail ? c.tail.state : '' };
    });
    if (![s.x, s.y, s.z, s.vx, s.vy, s.vz].every(Number.isFinite)) issue('nan', 'position or velocity is not a number in ' + JSON.stringify(s));
    if (Math.abs(s.x) > 400 || Math.abs(s.z) > 400 || s.y > 300) issue('runaway', 'far out of the world at ' + [s.x, s.y, s.z].map((v) => v.toFixed(0)).join(','));
    if (Math.hypot(s.vx, s.vz) > 60 || Math.abs(s.vy) > 80) issue('speed', 'velocity ' + [s.vx, s.vy, s.vz].map((v) => v.toFixed(1)).join(',') + ' (' + (s.act || s.form) + ')');
    if (s.inside) { stuck.inside = (stuck.inside || 0) + 0.5; if (stuck.inside >= 1.5) issue('clip', 'her chest inside a solid at ' + [s.x, s.y, s.z].map((v) => v.toFixed(1)).join(',') + ' (' + (s.act || 'moving') + ')'); } else stuck.inside = 0;
    if (!s.swim && s.y < -1.5 && !s.morph) { stuck.low = (stuck.low || 0) + 0.5; if (stuck.low >= 2 && !stuck.sank) { stuck.sank = true; issue('sink', 'below the floor at ' + [s.x, s.y, s.z].map((v) => v.toFixed(1)).join(',') + ' as ' + s.form + (s.riding ? ' (riding)' : '')); } } else { stuck.low = 0; stuck.sank = false; }
    const key = [s.who, s.form, s.act, s.climb, s.hang, s.pole, s.bar, s.morph, s.attached, s.tail].join('|');
    if (key !== stuck.key) { stuck.key = key; stuck.since = clock; }
    const long = clock - stuck.since;
    if (s.morph && long > 4) issue('stuck', 'transformation not finished after ' + long.toFixed(0) + ' s');
    if (s.act && !/emote|netted|sit|lie|coil/.test(s.act) && long > 12) issue('stuck', 'in act "' + s.act + '" for ' + long.toFixed(0) + ' s');
    if (s.attached && !/sit|ride/.test(s.attached) && long > 15) issue('stuck', 'held by "' + s.attached + '" for ' + long.toFixed(0) + ' s');
    if (s.tail === 'hook' && long > 12) issue('stuck', 'swinging on the tail for ' + long.toFixed(0) + ' s');
    log.push(s);
  }
  async function shot(name) { await page.evaluate(() => greybox.test.step(1, { render: true })); fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, 'bot_' + name + '.png') }); }
  // ---- what a player who knows the game does
  const wander = async (seconds, opts) => {
    opts = opts || {};
    let left = seconds;
    while (left > 0) {
      const a = rnd() * Math.PI * 2, mag = 0.5 + rnd() * 0.5;
      await pad({ axes: [Math.cos(a) * mag, Math.sin(a) * mag, (rnd() - 0.5) * 0.6, (rnd() - 0.5) * 0.3], btn: { [BTN.RT]: rnd() < (opts.sprint || 0.4) ? 1 : 0 } });
      const d = 0.8 + rnd() * 2.2;
      await step(d * 0.6);
      if (rnd() < (opts.jump || 0.35)) await tap('A');
      if (rnd() < (opts.roll || 0.1)) await tap('RB');
      if (rnd() < (opts.crouch || 0.05)) await tap('B');
      if (rnd() < (opts.power || 0)) await tap('LB');
      await step(d * 0.4);
      left -= d + 0.3;
    }
    await release();
  };
  const toHero = async () => {   // back to herself, in her own body, on her feet
    await page.evaluate(() => {
      const h = greybox.kit.hero;
      if (greybox.kit.playAs && greybox.kit.playing() !== h) greybox.kit.playAs();
      if (greybox.kit.editing && greybox.kit.editing()) greybox.kit.edit(false);
      if (greybox.kit.dismount) greybox.kit.dismount(h);
      if (greybox.kit.form && greybox.kit.form() !== 'human') greybox.kit.transform('human');
    });
    await step(1);
  };
  const SCENES = [
    ['yard parkour', async () => { await tp(0, 0, 0); await wander(25, { sprint: 0.7, jump: 0.6 });
      await tp(-27, 0, -38, 0); await stick(0, -1); await tap('A'); await step(0.3); await step(2.5); await stick(0, 0); await tap('A'); await step(2);   // the climbing gym
      await tp(-16, 0, -38.5, 0); await stick(0, -1); await tap('A'); await step(1.5); await stick(1, 0); await step(1); await tap('A'); await step(2); }],   // the pole
    ['lake swim', async () => { await tp(30, 0.5, 20, Math.PI); await stick(0, -1); await step(3); await pad({ btn: { [BTN.B]: 1 } }); await step(1.2); await pad({ btn: { [BTN.B]: 0 } }); await look(0, 0.6); await step(1); await look(0, 0); await tap('RB'); await wander(15, { jump: 0.3 }); }],
    ['item rack', async () => { await tp(-3, 0, 1, 0); for (let i = 0; i < 5; i++) { await tp(-3 + i * 1.5, 0, 1.2, 0); await step(0.3); await tap('X'); await step(0.4); }
      await pad({ btn: { [BTN.LT]: 1 } }); await step(1); await tap('X'); await step(0.5); await tap('RB'); await pad({ btn: { [BTN.LT]: 0 } }); await step(1);
      for (let i = 0; i < 4; i++) { await tap('RIGHT'); await step(0.4); await tap('X'); await step(0.6); } await wander(10); }],
    ['beast forms', async () => { await tp(0, 0, -10); for (let i = 0; i < 7; i++) { await tap('LB', 0.7); await step(1); await wander(5, { jump: 0.5, roll: 0.3, power: 0.2 }); } }],
    ['partial shifts', async () => { await tp(0, 0, -10); for (let i = 0; i < 5; i++) { await tap('Y', 0.7); await wander(4, { jump: 0.6 }); } }],
    ['powers', async () => { await tp(0, 0, 6); await tap('LB'); await step(1); await pad({ btn: { [BTN.B]: 1 } }); await step(0.3); await tap('LB'); await pad({ btn: { [BTN.B]: 0 } }); await step(2);
      await stick(0, -1); await pad({ btn: { [BTN.RT]: 1 } }); await step(0.6); await tap('LB'); await step(0.5); await release(); await tap('A'); await step(0.2); await tap('LB'); await step(2); await wander(8, { power: 0.3 }); }],
    ['city crew fight', async () => { await tp(62, 0.15, 18, 0); await step(1);
      await page.evaluate(() => { const h = greybox.kit.hero; for (const m of greybox.kit.crewMembers()) { const S = m.c.crewMember; if (S.out) continue; S.mode = 'chase'; S.target = h; greybox.gb.motion.teleport(m.c, h.state.pos.x + 6, h.state.pos.y, h.state.pos.z + 4); } });
      await tap('UP'); for (let i = 0; i < 12; i++) { const a = rnd() * 6.28; await stick(Math.cos(a), Math.sin(a)); await step(0.6); if (rnd() < 0.5) await tap('RB'); if (rnd() < 0.6) await tap('X'); if (rnd() < 0.3) await tap('LB'); await step(0.4); } await release(); await tap('UP'); await wander(10, { sprint: 0.8 }); }],
    ['ride the ocelot', async () => { const m = await page.evaluate(() => { const o = greybox.kit.mounts()[0]; return o ? o.creature.pos.toArray() : null; }); if (!m) return;
      await tp(m[0] + 3, m[1], m[2]); await step(0.3); await tap('X'); await step(0.5); await wander(8, { sprint: 0.8, jump: 0.3, roll: 0.2 });
      await tap('A'); await step(0.3); await tap('A'); await pad({ btn: { [BTN.A]: 1 } }); await step(2); await pad({ btn: { [BTN.A]: 0 } }); await wander(6); await tap('R3'); await step(2); await tap('X'); await step(1); }],
    ['the dog', async () => { const d = await page.evaluate(() => { const o = greybox.kit.dogs()[0]; return o ? o.creature.pos.toArray() : null; }); if (!d) return;
      await tp(d[0] + 1.5, d[1], d[2]); await step(0.5); await tap('X'); for (let i = 0; i < 8; i++) { await page.evaluate(() => greybox.kit.dogTrick()); await step(1.5); }
      await tap('X'); await step(0.3); await tap('LT'); await step(4); await wander(10, { sprint: 0.6 }); }],
    ['tail and play as', async () => { await tp(0, 0, -4); await page.evaluate(() => greybox.kit.transform('shiba')); await step(1.5); await tap('LT'); await step(1); await tap('LT'); await step(1); await tap('A'); await tap('LT'); await step(2); await tap('LT'); await step(1);
      await page.evaluate(() => greybox.kit.playNext()); await step(0.3); await wander(6, { jump: 0.4 }); await page.evaluate(() => greybox.kit.playNext()); await wander(6); }],
    ['mission', async () => { await tp(-30, 0, -18.5, 0); await step(3); await tp(65, 0.15, 20, 0); await step(4); }],
    ['save and load', async () => { await tp(10, 0, 10); await page.evaluate(() => greybox.kit.save('bot')); await wander(6); await page.evaluate(() => greybox.kit.load('bot')); await step(1); }],
    ['free play', async () => { await wander(40, { sprint: 0.6, jump: 0.5, roll: 0.15, crouch: 0.08, power: 0.05 }); }]
  ];
  const total = MINUTES * 60, t0 = Date.now();
  let si = 0, shots = 0;
  console.log('Bot playing ' + MINUTES + ' min of game time on a virtual Xbox controller (seed ' + SEED + ')');
  while (clock < total) {
    const [name, fn] = si < SCENES.length ? SCENES[si] : SCENES[Math.floor(rnd() * SCENES.length)];
    scene = name; si++;
    const c0 = clock;
    try { await toHero(); await fn(); } catch (e) { issue('bot', name + ': ' + String(e.message || e).split('\n')[0]); }
    await release();
    if (clock - shots * 120 >= 120) { shots++; await shot(String(shots).padStart(2, '0') + '_' + name.replace(/\W+/g, '-')); }
    console.log(clock.toFixed(0).padStart(5) + 's game  ' + ((Date.now() - t0) / 1000).toFixed(0).padStart(4) + 's real  ' + name + ' (' + (clock - c0).toFixed(0) + ' s)' + (errors.length ? '  errors so far: ' + errors.length : ''));
  }
  frameMs.sort((a, b) => a - b);
  const pct = (p) => frameMs[Math.floor(frameMs.length * p)] || 0;
  const report = { minutes: MINUTES, seed: SEED, realSeconds: (Date.now() - t0) / 1000, scenes: si, frameMs: { median: pct(0.5), p95: pct(0.95), max: frameMs[frameMs.length - 1] },
    errors: errors.slice(0, 50), errorCount: errors.length, issues };
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.writeFileSync(path.join(SHOTS, 'bot_report.json'), JSON.stringify(report, null, 2));
  console.log('\nDone: ' + si + ' scenes, script time per frame median ' + pct(0.5).toFixed(1) + ' ms, 95% ' + pct(0.95).toFixed(1) + ' ms (this machine, no drawing)');
  console.log(errors.length + ' page errors, ' + issues.length + ' issues');
  for (const e of errors.slice(0, 10)) console.log('  error at ' + e.t.toFixed(1) + 's: ' + e.msg);
  await browser.close(); server.close();
  process.exit(errors.length || issues.length ? 1 : 0);
})();
