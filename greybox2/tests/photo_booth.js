#!/usr/bin/env node
/* The photo booth: a set of pictures of a game, so Claude can look at it instead of having it described.
     node tests/photo_booth.js <game folder or game.greybox.js> [--out folder]
   Takes: the whole level from above, the hero up close (front and side), up to six places that matter (quest goals,
   shops, checkpoints, groups of enemies, doors and keys, pickups), and the screen as a player sees it with the HUD on a
   desktop, a phone held sideways and a phone held upright. Writes each picture and one contact sheet with labels
   (<out>/booth_contact.png); prints the list. */
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const args = process.argv.slice(2), outIx = args.indexOf('--out');
const OUT = outIx >= 0 ? args.splice(outIx, 2)[1] : path.join(__dirname, 'shots', 'booth');
const arg = args[0];
if (!arg) { console.error('node tests/photo_booth.js <game folder or game.greybox.js> [--out folder]'); process.exit(2); }
const file = fs.statSync(arg).isDirectory() ? path.join(arg, 'game.greybox.js') : arg;
const m = fs.readFileSync(file, 'utf8').match(/window\.GREYBOX_GAME\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
if (!m) { console.error(file + ': not a game file'); process.exit(2); }
const game = JSON.parse(m[1]);
game.modules = Object.assign({}, game.modules, { menus: false });
fs.mkdirSync(OUT, { recursive: true });
const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
const HIDE = '#info,#tools,#touch,#hud,#side,#questtrack,#prompt,#toast,#hudarrow,#labels,.hudfoe,.hudnum';

async function open(browser, opts) {
  const ctx = await browser.newContext(opts), p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((g) => { Object.defineProperty(window, 'GREYBOX_GAME', { get: () => g, set: () => {} }); }, game);
  await p.goto(PAGE);
  await p.waitForFunction(() => window.greybox && window.greybox.kit && window.greybox.kit.hero, null, { timeout: 15000 });
  await p.evaluate(() => greybox.test.step(40));
  return { ctx, p, errs };
}
// places worth a picture, from the game's own things and quests
function places() {
  const gb = greybox.gb, specs = gb.placed().map((r) => r.spec), out = [];
  const at = (s) => (s.at.length === 2 ? [s.at[0], 0, s.at[1]] : s.at);
  const add = (label, p) => { if (!out.some((q) => Math.hypot(q.at[0] - p[0], q.at[2] - p[2]) < 6)) out.push({ label, at: p }); };
  for (const q of gb.game.quests || []) for (const g of q.goals || []) if (g.reach) add('Quest goal: ' + (q.title || q.id), g.reach);
  for (const s of specs) if (s.at && (s.type === 'shop' || s.type === 'workbench')) add(s.type === 'shop' ? 'Shop: ' + (s.name || 'Shop') : 'Workbench', at(s));
  const foes = (gb.enemies ? gb.enemies.ENEMIES : []).filter((c) => !c.off && c.state).map((c) => c.state.pos);   // where they are now
  if (foes.length) { const f = foes[0]; add('Enemies (' + foes.length + ')', [f.x, f.y, f.z]); }
  for (const s of specs) if (s.at && (s.type === 'door' || s.type === 'key')) add(s.type === 'door' ? 'Door' : 'Key', at(s));
  for (const s of specs) if (s.at && s.type === 'checkpoint') add('Checkpoint', at(s));
  for (const s of specs) if (s.at && (s.type === 'flag' || s.type === 'pickup')) add(s.type === 'flag' ? 'Flag' : 'Pickups', at(s));
  return out.slice(0, 6);
}
function bounds() {   // what is built, not the room's walls
  const L = greybox.gb.level, R = L.room; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  const grow = (x, z) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); };
  for (const q of L.solids) if (!(q.x0 <= R.x0 + 1 || q.x1 >= R.x1 - 1 || q.z0 <= R.z0 + 1 || q.z1 >= R.z1 - 1)) { grow(q.x0, q.z0); grow(q.x1, q.z1); }
  for (const r of greybox.gb.placed()) if (r.spec.at) { const a = r.spec.at; grow(a[0], a.length === 2 ? a[1] : a[2]); }
  const h = greybox.kit.hero.state.pos; grow(h.x, h.z);
  return { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, span: Math.max(12, x1 - x0, z1 - z0) };
}
async function shot(p, name, setup) {
  await p.evaluate((a) => {
    const gb = greybox.gb, cam = gb.camera.cam, s = a.setup;
    window.SHOT = s;
    if (!window.SHOTFOCUS) { window.SHOTFOCUS = true; gb.camera.focus('booth', () => window.SHOT && window.SHOT.target ? { x: window.SHOT.target[0], y: Math.max(window.SHOT.target[1], gb.level.heightAt(window.SHOT.target[0], window.SHOT.target[2]) + 1), z: window.SHOT.target[2], dist: window.SHOT.dist, follow: 1000, followY: 1000 } : null, 999); }
    if (!window.SHOTFOG) { window.SHOTFOG = {}; gb.render.beforeDraw(() => { const f = gb.render.scene.fog, F = window.SHOTFOG; if (!f) return;   // the overview sees past the fog
      if (window.SHOT && window.SHOT.nofog) { if (F.near == null) { F.near = f.near; F.far = f.far; } f.near = 1e4; f.far = 2e4; } else if (F.near != null) { f.near = F.near; f.far = F.far; F.near = F.far = null; } }); }
    cam.yaw = s.yaw; cam.pitch = s.pitch; greybox.test.step(4, { render: true });
    document.querySelectorAll(a.hide).forEach((e) => { e.dataset.shown = e.style.visibility; e.style.visibility = 'hidden'; });
  }, { setup, hide: HIDE });
  const out = path.join(OUT, 'booth_' + name + '.png');
  await p.screenshot({ path: out });
  await p.evaluate((hide) => { document.querySelectorAll(hide).forEach((e) => { e.style.visibility = e.dataset.shown || ''; }); window.SHOT = null; }, HIDE);
  return out;
}

(async () => {
  const browser = await chromium.launch(), list = [];
  const { ctx, p, errs } = await open(browser, { viewport: { width: 960, height: 640 } });
  const b = await p.evaluate(bounds), spots = await p.evaluate(places), hero = await p.evaluate(() => greybox.kit.hero.state.pos.toArray());
  list.push(['The level from above', await shot(p, 'overview', { target: [b.cx, 0, b.cz], dist: b.span * 1.15 + 6, yaw: Math.PI * 0.85, pitch: 1.15, nofog: true })]);
  list.push(['The level, low angle', await shot(p, 'angle', { target: [b.cx, 0, b.cz], dist: b.span * 0.9 + 6, yaw: Math.PI * 1.25, pitch: 0.45, nofog: true })]);
  list.push(['The hero, front', await shot(p, 'hero_front', { target: [hero[0], hero[1] + 1, hero[2]], dist: 3, yaw: 0, pitch: 0.1 })]);
  list.push(['The hero, side', await shot(p, 'hero_side', { target: [hero[0], hero[1] + 1, hero[2]], dist: 3, yaw: Math.PI / 2, pitch: 0.1 })]);
  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    list.push([s.label, await shot(p, 'place' + (i + 1), { target: [s.at[0], (s.at[1] || 0) + 1, s.at[2]], dist: 9, yaw: Math.PI * (0.75 + i * 0.37), pitch: 0.5 })]);
  }
  // the world map (kits/worldmap): the whole level from above, with roads, places and the goal
  const mapUrl = await p.evaluate(() => (greybox.kit.mapImage ? greybox.kit.mapImage() : null));
  if (mapUrl) { const mf = path.join(OUT, 'booth_map.png'); fs.writeFileSync(mf, Buffer.from(mapUrl.split(',')[1], 'base64')); list.push(['The map', mf]); }
  const screen = path.join(OUT, 'booth_screen_desktop.png');
  await p.evaluate(() => greybox.test.step(20)); await p.screenshot({ path: screen }); list.push(['Screen: desktop', screen]);
  await ctx.close();
  for (const [name, dev] of [['phone_sideways', devices['iPhone 13 landscape']], ['phone_upright', devices['iPhone 13']]]) {
    const o = await open(browser, Object.assign({}, dev));
    const f = path.join(OUT, 'booth_screen_' + name + '.png');
    await o.p.screenshot({ path: f }); list.push(['Screen: ' + name.replace('_', ' '), f]);
    errs.push(...o.errs); await o.ctx.close();
  }
  // the contact sheet
  const cells = list.map(([label, f]) => '<figure><img src="data:image/png;base64,' + fs.readFileSync(f).toString('base64') + '"><figcaption>' + label.replace(/</g, '&lt;') + '</figcaption></figure>').join('');
  const sheet = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await sheet.setContent('<style>body{margin:0;background:#15191e;color:#e6e9ec;font:600 15px system-ui,sans-serif;padding:14px}h1{font-size:20px;margin:0 0 10px}' +
    '.g{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}figure{margin:0;background:#1d2228;border-radius:8px;overflow:hidden}img{width:100%;height:220px;object-fit:contain;display:block;background:#0f1215}figcaption{padding:6px 8px}</style>' +
    '<h1>' + (game.title || 'Game').replace(/</g, '&lt;') + ': photo booth</h1><div class="g">' + cells + '</div>');
  const contact = path.join(OUT, 'booth_contact.png');
  await sheet.screenshot({ path: contact, fullPage: true });
  await browser.close();
  console.log((game.title || 'Game') + ': ' + list.length + ' pictures');
  for (const [label, f] of list) console.log('  ' + label + ': ' + f);
  console.log('  contact sheet: ' + contact);
  for (const e of errs.slice(0, 5)) console.log('  PAGE ERROR ' + e);
})();
