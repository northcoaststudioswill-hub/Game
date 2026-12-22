// Automated playtest: boots the game headless, drives both players through the core loop via window.WB,
// presses real keys for movement/menus, screenshots key moments and reports any runtime errors.
// NODE_PATH=$(npm root -g) node tools/playtest.mjs <outDir>
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/wb-playtest'; fs.mkdirSync(out, { recursive: true });
const only = process.argv[3] ? process.argv[3].split(',') : null;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  const f = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p;
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !t.includes('useProgram')) errors.push(t); if (t.startsWith('[T]')) console.log(t); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]));
await page.goto(`http://localhost:${server.address().port}/`);
await page.waitForFunction(() => window.WB && WB.title, null, { timeout: 60000 }); await page.waitForTimeout(800);
const ev = (fn, arg) => page.evaluate(fn, arg).catch((e) => { errors.push('eval: ' + e.message); });
const shot = (n) => page.screenshot({ path: path.join(out, n + '.png') });
const wait = (ms) => page.waitForTimeout(ms);
const step = async (name, fn) => { if (only && !only.includes(name)) return; const before = errors.length; try { await fn(); } catch (e) { errors.push(`${name}: ${e.message}`); } console.log(`${errors.length > before ? '✗' : '✓'} ${name}${errors.length > before ? ' – ' + errors.slice(before).join(' | ') : ''}`); };

await step('start', async () => {
  await page.keyboard.press('Space'); await wait(300);
  await ev(() => { WB.title.choose('new'); }); await page.waitForFunction(() => WB.started && WB.players && WB.players[0], null, { timeout: 60000 }); await wait(800);
  await page.keyboard.down('KeyW'); await wait(1200); await page.keyboard.up('KeyW');
  await shot('01-start');
});
await step('player2', async () => {
  await ev(() => { WB.title.lateJoin.call({ game: WB }); }); // no-op without input
  await ev(() => { const p = WB.addPlayer(1, 'kb2'); p.teleport(WB.players[0].pos.x + 2, WB.players[0].pos.y, WB.players[0].pos.z + 1, 'world'); });
  await wait(1500); await shot('02-coop-shared');
});
await step('home+letter', async () => {
  await ev(() => { const p = WB.players[0]; WB.interiors.enter(p, 'home'); }); await wait(800);
  await ev(() => { const p = WB.players[0], d = WB.interiors.get('home').spot('desk'); p.teleport(d.x, 0, d.z + 1, 'home', Math.PI); }); await wait(600);
  const lab = await ev(() => { const n = WB.interactions.nearest(WB.players[0]); return n && n.label; }); console.log('  prompt:', lab);
  await page.keyboard.press('KeyE'); await wait(500); await shot('03-letter');
  for (let i = 0; i < 4; i++) { await page.keyboard.press('KeyE'); await wait(250); }
  console.log('  story', await ev(() => WB.state.story));
  await shot('04-split-inside');
});
await step('device', async () => {
  await ev(() => { WB.interiors.exit(WB.players[0]); }); await wait(300);
  await page.keyboard.press('Tab'); await wait(400);
  for (let i = 0; i < 11; i++) { await shot('05-device-' + i); await page.keyboard.press('Digit2'); await wait(250); }
  await page.keyboard.press('Tab'); await wait(300);
});
await step('npc-dialogue', async () => {
  await ev(() => { const n = WB.npcs.byId.hollis; const p = WB.players[0]; WB.state.hour = 10; n.pos.set(0, WB.world.height(0, -20), -20); p.teleport(0, WB.world.height(0, -18), -18.5, 'world', Math.PI); WB.dialogue.open(p, n); }); await wait(600);
  await shot('06-dialogue');
  await page.keyboard.press('KeyS'); await wait(100); await page.keyboard.press('KeyE'); await wait(300);
  await ev(() => { WB.dialogue.close(WB.players[0]); const n = WB.npcs.byId.ilse; WB.dialogue.open(WB.players[0], n); WB.dialogue.close(WB.players[0]); });
  console.log('  story', await ev(() => WB.state.story));
});
await step('vehicle', async () => {
  await ev(() => { const v = WB.vehicles.list.find((x) => x.type === 'scooter'); const p = WB.players[0]; p.teleport(v.x + 1, WB.world.height(v.x, v.z), v.z, 'world'); WB.vehicles.enter(v, p, 0); }); await wait(300);
  await page.keyboard.down('KeyW'); await wait(2500); await page.keyboard.down('KeyD'); await wait(800); await page.keyboard.up('KeyD'); await wait(800); await page.keyboard.up('KeyW');
  console.log('  story', await ev(() => WB.state.story), 'speed', await ev(() => WB.players[0].speed));
  await shot('07-driving');
  await ev(() => { const v = WB.vehicles.list.find((x) => x.type === 'car'); WB.state.funds = 2000; const p = WB.players[1]; p.teleport(v.x + 2, WB.world.height(v.x, v.z), v.z, 'world'); WB.vehicles.interact(v, p); p.dialog.options[0].fn(); WB.vehicles.interact(v, p); });
  await wait(500); await page.keyboard.press('KeyE'); await wait(400);
});
await step('build+research', async () => {
  await ev(() => { const p = WB.players[0]; WB.state.funds = 5000; p.give('brass', 6); WB.economy.build('researchDesk', p); WB.economy.build('habitat', p); WB.economy.build('bay', p); WB.economy.build('garden', p); });
  await ev(() => { WB.economy.build('fabricator', WB.players[0]); WB.players[0].give('glowmoss', 4); WB.economy.build('courier', WB.players[0]); });
  await ev(() => { for (let i = 0; i < 3; i++) { WB.state.hour += 1; WB.economy.hourly(); } WB.economy.build('fabricator', WB.players[0]); for (let i = 0; i < 2; i++) { WB.state.hour += 1; WB.economy.hourly(); } });
  console.log('  built', await ev(() => Object.keys(WB.state.property.built).join(',')));
  await ev(() => { const p = WB.players[0]; p.teleport(-66, WB.world.height(-66, -118), -116, 'world'); });
  await wait(600);
  const lab = await ev(() => { const n = WB.interactions.nearest(WB.players[0]); return n && n.label; }); console.log('  near glowstone prompt:', lab);
  await page.keyboard.press('KeyE'); await wait(600); await shot('08-glowstone');
  await ev(() => { const p = WB.players[0]; WB.economy.startResearch('glowstone', p); for (let i = 0; i < 7; i++) WB.economy.hourly(); });
  await ev(() => { const p = WB.players[0]; const ws = WB.interiors.get('workshop'); WB.interiors.enter(p, 'workshop'); WB.economy.fabricate('tuner', p); WB.economy.fabricate('wrench', p); });
  await wait(800); await shot('09-workshop');
  console.log('  equipment', await ev(() => WB.players[0].rec.equipment.join(',')));
});
await step('wildlife', async () => {
  await ev(() => { const p = WB.players[1]; const c = WB.wildlife.list.find((x) => x.sid === 'mossback'); p.teleport(c.pos.x + 3, c.pos.y, c.pos.z, 'world', -Math.PI / 2); p.yaw = Math.atan2(c.pos.x - p.pos.x, c.pos.z - p.pos.z); });
  await wait(1200);
  await ev(() => { WB.tools.lens(WB.players[1]); const p = WB.players[1]; p.give('glowmoss', 3); const c = WB.wildlife.list.find((x) => x.sid === 'mossback'); for (let i = 0; i < 3; i++) WB.wildlife.interact(c, p); WB.wildlife.interact(c, p); });
  await wait(1500); await shot('10-wildlife');
});
await step('clues+gate', async () => {
  await ev(() => { const p = WB.players[1]; WB.story.clue('tablet', p); WB.story.clue('mural', p); WB.story.clue('resonance', p); WB.economy.startResearch('calibrate', p); for (let i = 0; i < 5; i++) WB.economy.hourly(); });
  await ev(() => { const p = WB.players[0]; WB.interiors.exit(p); p.teleport(-132, WB.world.height(-132, -188), -186, 'world', Math.PI); p.rec.equip = p.rec.equipment.filter((e) => e !== 'glider').indexOf('tuner'); });
  await wait(600); await ev(() => WB.tools.use(WB.players[0])); await wait(3000); await shot('11-gate');
  console.log('  gateOpen', await ev(() => WB.state.flags.gateOpen), 'story', await ev(() => WB.state.story));
});
await step('dungeon', async () => {
  await ev(() => { const p = WB.players[0]; WB.dungeon.enter(p, 'dungeon'); const q = WB.players[1]; WB.dungeon.enter(q, 'dungeon'); q.teleport(1401.5, 0, 2, 'dungeon'); }); await wait(1200); await shot('12-dungeon-entry');
  await ev(() => { const p = WB.players[0]; WB.tools.tuner(p); }); await wait(1500);
  for (const [x, z] of [[-5, -12], [5, -12], [0, -18]]) { await ev(([x, z]) => { const p = WB.players[0]; p.teleport(1400 + x, 0, z + 2.5, 'dungeon', Math.PI); p.toolCooldown = 0; WB.tools.tuner(p); }, [x, z]); await wait(300); }
  await wait(1500); await shot('13-pylons');
  await ev(() => { const a = WB.players[0], b = WB.players[1]; a.teleport(1395.5, 0, -32, 'dungeon'); b.teleport(1404.5, 0, -32, 'dungeon'); }); await wait(1800); await shot('14-plates');
  await ev(() => { const p = WB.players[0]; p.teleport(1394, 0, -40, 'dungeon'); p.give('glowmoss', 2); WB.dungeon.feed(p, 0); WB.dungeon.feed(p, 1); }); await wait(1600); await shot('15-bridge');
  await ev(() => { const a = WB.players[0], b = WB.players[1]; a.teleport(1400, 0, -48, 'dungeon'); b.teleport(1401, 0, -48, 'dungeon'); }); await wait(800);
  console.log('  on bridge y', await ev(() => WB.players[0].pos.y));
  await ev(() => { const a = WB.players[0]; a.teleport(1400, 0, -61, 'dungeon', Math.PI); }); await wait(2000); await shot('16-sentinels');
  await ev(() => { const a = WB.players[0]; for (let i = 0; i < 8; i++) { for (const s of WB.dungeon.sentinels) { s.pos.set(a.pos.x + 1, 1.4, a.pos.z - 1); } a.toolCooldown = 0; WB.tools.tuner(a); } });
  console.log('  sentinels', await ev(() => JSON.stringify(WB.state.dungeon.sentinels)));
  await ev(() => { const a = WB.players[0]; a.teleport(1400, 0, -69.5, 'dungeon', Math.PI); WB.dungeon.takeLens(a); }); await wait(1200); await shot('17-lens');
  await ev(() => { const a = WB.players[0]; WB.dungeon.exit(a); WB.interiors.enter(a, 'workshop'); WB.story.installLens(a); }); await wait(2000); await shot('18-finale');
  console.log('  story', await ev(() => WB.state.story), 'lens', await ev(() => WB.state.flags.lens));
});
await step('contracts', async () => {
  await ev(() => { const p = WB.players[1]; WB.dungeon.exit(p); const list = WB.state.contracts.list.filter((c) => c.status === 'open'); for (const c of list.slice(0, 3)) WB.contracts.accept(c, p); });
  await ev(() => { const p = WB.players[1]; const c = WB.contracts.mine(p).find((x) => x.type === 'delivery'); if (c) { const fp = WB.contracts.place(c.from); p.teleport(fp.x, WB.world.height(fp.x, fp.z), fp.z, 'world'); } });
  await wait(600); await page.keyboard.press('KeyH'); await wait(600); await shot('19-carry');
  console.log('  carry', await ev(() => !!WB.players[1].carry));
});
await step('fishing', async () => {
  await ev(() => { const p = WB.players[0], n = WB.npcs.byId.rosalind; WB.state.hour = 16; WB.dialogue.open(p, n); const o = p.dialog.options.find((x) => x.label === 'Ask about fishing'); if (o) o.fn(); WB.dialogue.close(p); p.rec.equip = p.rec.equipment.filter((e) => e !== 'glider').indexOf('rod'); p.teleport(30, 1.3, 128, 'world', 0); });
  await wait(700); await ev(() => WB.tools.use(WB.players[0])); await wait(900);
  await ev(() => { WB.players[0].fishing.wait = 0; WB.players[0].fishing.window = 30; }); await page.waitForFunction(() => WB.players[0].fishing && WB.players[0].fishing.phase === 'bite', null, { timeout: 15000 }); await shot('20-fishing');
  await ev(() => WB.tools.use(WB.players[0])); await wait(300);
  console.log('  fish', JSON.stringify(await ev(() => WB.state.fishLog)));
});
await step('requests', async () => {
  const r = await ev(() => {
    const g = WB, p = g.players[0], n = g.npcs.byId.bettina; g.npcs.rec('bettina').friendship[0] = 4;
    n.pos.set(p.pos.x + 1, p.pos.y, p.pos.z); g.dialogue.open(p, n);
    const o = p.dialog.options.find((x) => /need a hand/.test(x.label)); if (!o) return 'no offer';
    o.fn(); let k = 0; while (p.dialog && p.dialog.kind === 'say' && k++ < 10) p.dialog.options[0].fn(); if (p.dialog) g.dialogue.close(p);
    p.give('honey', 1); p.give('berries', 3); g.dialogue.open(p, n);
    const h = p.dialog.options.find((x) => /Hand over/.test(x.label)); if (!h) return 'no hand-over'; h.fn();
    k = 0; while (p.dialog && p.dialog.kind === 'say' && k++ < 10) p.dialog.options[0].fn(); if (p.dialog) g.dialogue.close(p);
    return JSON.stringify(g.state.quests.bettina_buns);
  });
  console.log('  request', r); if (!/"done":true/.test(r)) throw new Error('request did not complete');
});
await step('weather', async () => {
  await ev(() => { WB.state.hour = 13; WB.weather.force = { kind: 'rain', from: 0, to: 24 }; const p = WB.players[0]; p.teleport(6, WB.world.height(6, 2), 2, 'world', Math.PI); });
  await wait(1500); await shot('21-rain');
  console.log('  weather', JSON.stringify(await ev(() => ({ now: WB.weather.now, umbrellas: WB.npcs.list.filter((n) => n.umb).length, mood: WB.weather.mood('mossback'), rainVis: WB.rain.mesh.visible }))));
  await ev(() => { WB.weather.force = null; });
});
await step('cooking+wardrobe', async () => {
  const r = await ev(() => {
    const g = WB, p = g.players[0], home = g.interiors.get('home');
    g.interiors.enter(p, 'home'); const s = home.spot('stove'); p.teleport(s.x + 0.8, s.y, s.z + 0.6, 'home', -Math.PI / 2);
    p.give('fish', 1); p.give('ray', 1); p.give('berries', 1); g.kitchen.open(p);
    const o = p.dialog.options.find((x) => /Lantern Supper/.test(x.label)); if (!o || o.disabled) return 'cannot cook'; o.fn(); g.dialogue.close(p);
    const ate = g.kitchen.eat(p, 'lantern_supper');
    const w = home.spot('wardrobe'); p.teleport(w.x + 0.5, w.y, w.z, 'home', -Math.PI / 2);
    g.wardrobe.open(p); p.dialog.options.find((x) => /^Jacket/.test(x.label)).fn(); p.dialog.options.find((x) => /^Hat:/.test(x.label)).fn(); g.dialogue.close(p);
    g.state.property.decor.push('rosette', 'globe'); g.interiors.setDecor(g.state.property.decor);
    return JSON.stringify({ ate, glow: g.kitchen.has(p, 'nighteyes'), look: p.rec.look, comfort: g.comfort(), recipes: g.state.recipes });
  });
  console.log('  home', r); if (!/"glow":true/.test(r) || !/"hat"/.test(r)) throw new Error('cooking/wardrobe failed');
  await wait(1500); await shot('22-wardrobe');
  await ev(() => { const p = WB.players[0]; WB.interiors.exit(p); });
});
await step('wayposts', async () => {
  const r = await ev(() => {
    const g = WB, p = g.players[0]; g.wayposts.wake(p, 'plaza'); g.wayposts.wake(p, 'cliffs'); g.wayposts.menu(p, 'plaza');
    const o = p.dialog.options.find((x) => /North cliffs/.test(x.label)); if (!o || o.disabled) return 'no option'; o.fn();
    return JSON.stringify({ at: [Math.round(p.pos.x), Math.round(p.pos.z)], loc: p.loc, woken: g.state.wayposts });
  });
  console.log('  waypost', r); if (!/"at":\[-38,-120\]/.test(r)) throw new Error('waypost travel failed');
  await wait(1800); await shot('23-waypost');
});
await step('almanac', async () => {
  const r = await ev(() => { const g = WB; g.almanac.check(false); const p = g.players[0]; g.device.open(p, 'almanac'); return g.almanac.overall() + '% paid ' + JSON.stringify(g.state.almanac.paid); });
  console.log('  almanac', r); await wait(900); await shot('24-almanac');
  await ev(() => WB.device.close(WB.players[0]));
});
await step('garden', async () => {
  const r = await ev(() => {
    const g = WB, p = g.players[0], G = g.garden;
    if (!g.economy.isBuilt('garden')) { g.state.property.built.garden = true; g.economy.applyBuilt('garden', false); }
    G.update(); G.beds[2] = { crop: null, grown: 0, water: false };
    G.act(p, 2); const o = p.dialog.options.find((x) => /Honeyclover/.test(x.label)); o.fn(); G.act(p, 2);
    const watered = G.beds[2].water; G.hourly(6); G.beds[2].water = true; G.hourly(6);
    const before = p.rec.inv.honey || 0; G.act(p, 2);
    return JSON.stringify({ watered, harvested: (p.rec.inv.honey || 0) - before, bed: G.beds[2] });
  });
  console.log('  garden', r); if (!/"harvested":[23]/.test(r)) throw new Error('garden harvest failed');
  await ev(() => { const pl = WB.economy.structures.garden.position, p = WB.players[0]; p.teleport(pl.x + 5, WB.world.height(pl.x + 5, pl.z + 3) + 0.3, pl.z + 3, 'world', -2.2); });
  await wait(1500); await shot('25-garden');
});
await step('emotes', async () => {
  const r = await ev(() => {
    const g = WB, [p, q] = g.players; for (const a of [p, q]) if (a.carry) a.dropCarry(); // no high fives with your hands full
    q.teleport(p.pos.x + 1.5, p.pos.y, p.pos.z, 'world');
    g.emotes.open(p); const labels = p.dialog.options.map((o) => o.label).join('|');
    p.dialog.options[0].fn(); const hf = p.anim.action;
    return JSON.stringify({ labels, hf, qa: q.anim.action });
  });
  console.log('  emotes', r); if (!/High five/.test(r) || !/"hf":"highfive"/.test(r)) throw new Error('high five failed');
  await wait(400); await shot('26-highfive');
  await ev(() => { const g = WB, p = g.players[0]; g.emotes.run(p, 'dance'); g.emotes.run(g.players[1], 'sit'); });
  await wait(1200); await shot('27-dance-sit');
});
await step('chapter2', async () => {
  const r = await ev(() => {
    const g = WB, p = g.players[0], C = g.chapter2;
    g.state.story = 6; g.state.flags.island = true;
    const n = g.npcs.byId.ilse; n.pos.set(p.pos.x + 1, p.pos.y, p.pos.z); g.dialogue.open(p, n); g.dialogue.close(p);
    if (g.state.story !== 7) return 'ilse did not brief';
    C.echo.seq = [0, 1, 2, 3, 0]; C.echo.heard = true; C.echo.busy = false; for (const k of C.echo.seq) C.strike(p, k);
    for (const c of C.crystals) { C.pickCrystal(p, c); C.socket(p); }
    C.startWind(p); for (const i of [0, 1, 2]) C.light(p, i);
    return 'ok';
  });
  if (r !== 'ok') throw new Error(r);
  await page.waitForFunction(() => WB.state.story === 8, null, { timeout: 180000 }); // ~6 game-seconds of timers: slow software-GL machines need the headroom
  const r2 = await ev(() => {
    const g = WB, p = g.players[0], C = g.chapter2;
    if (!p.rec.equipment.includes('glider')) p.rec.equipment.push('glider');
    p.teleport(-40, 52.3, -55, 'world', Math.PI); C.meetElder(p); let k = 0; while (p.dialog && p.dialog.kind === 'say' && k++ < 10) p.dialog.options[0].fn();
    return JSON.stringify({ story: g.state.story, spires: g.state.ch2.spires, aerie: C.aerie.visible, windsong: g.state.flags.windsong, drafts: C.drafts.length });
  });
  console.log('  chapter2', r2); if (!/"story":9/.test(r2) || !/"windsong":true/.test(r2)) throw new Error('chapter 2 incomplete');
  await wait(1500); await shot('28-aerie');
});
await step('sleep+save', async () => {
  await ev(() => { WB.economy.sleep(WB.players[0]); WB.saveNow(); }); await wait(500);
  console.log('  day', await ev(() => WB.state.day), 'saved bytes', await ev(() => localStorage.getItem('wildborough.save.v3').length));
});
await step('reload-continue', async () => {
  await page.reload(); await wait(3500);
  await page.keyboard.press('Space'); await wait(300);
  await ev(() => WB.title.choose('continue')); await wait(2500); await shot('20-continue');
  console.log('  after load story', await ev(() => WB.state.story), 'funds', await ev(() => WB.state.funds), 'gate', await ev(() => WB.state.flags.gateOpen));
});
await step('gallery', async () => { await page.goto(`http://localhost:${server.address().port}/?mode=anim`); await wait(3000); await shot('21-inspector'); });
console.log(errors.length ? `\n${errors.length} errors:\n` + [...new Set(errors)].slice(0, 25).join('\n') : '\nno errors');
await browser.close(); server.close();
