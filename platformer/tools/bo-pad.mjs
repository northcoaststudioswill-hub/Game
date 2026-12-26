// Bo: a pad and nothing else (faked standard mapping), from the empty page through every screen. node tools/bo-pad.mjs <outdir> [w] [h]   prints what each press did, photographs each screen
import { openGame } from './lib.mjs';
const [out, w = 1280, h = 720] = process.argv.slice(2), g = await openGame({ q: process.env.Q || 'low', w: +w, h: +h, live: true, params: process.env.PARAMS || '' }), p = g.page; let bad = 0;
await p.evaluate(() => { const r = G.art.render; let n = 5; G.art.render = dt => { if (n > 0) { n--; r(dt); } }; window.DRAW = k => { n = k; }; });   // draw only for pictures: the rest is about buttons
await p.evaluate(() => { const P = window.PAD = { connected: true, id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)', mapping: 'standard', index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [P]; });
const set = (i, on) => p.evaluate(([i, on]) => { PAD.buttons[i] = { pressed: on, value: on ? 1 : 0 }; }, [i, on]);
const press = async (i, ms = 160) => { const f = () => p.evaluate(() => G.time.real), t0 = await f(); await set(i, true); await p.waitForFunction(t => G.time.real > t + .06, t0, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(ms); const t1 = await f(); await set(i, false); await p.waitForFunction(t => G.time.real > t + .04, t1, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(120); };
const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, VIEW = 8, MENU = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const where = () => p.evaluate(() => ({ screen: document.querySelector('.screen.on')?.dataset.s || null, f: document.querySelector('.screen.on .f')?.textContent.trim().slice(0, 40) || null, game: G.game.state, dev: G.input.device, level: G.game.levelId }));
const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, typeof x === 'string' ? x : JSON.stringify(x)); };
let k = 0; const shot = async n => { await p.waitForTimeout(250); await p.evaluate(() => { DRAW(1); return new Promise(r => setTimeout(r, 60)); }); await p.waitForTimeout(150); await p.screenshot({ path: `${out}/pad${w}-${String(k++).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 88 }); };
const only = process.env.ONLY;
const until = async (f, ms = 40000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
await p.waitForTimeout(1500); await shot('title-before');
await press(DOWN); let s = await where(); ok('first pad press moves in the title', s.screen === 'title', s); await shot('title-pad');
const texts = () => p.evaluate(() => document.querySelector('.screen.on')?.innerText.replace(/\s+/g, ' ').slice(0, 400)); console.log('   ', await texts());
s = await where(); if (s.f !== 'Places') { for (let i = 0; i < 4 && (await where()).f !== 'Places'; i++) await press(DOWN); }
await press(A); s = await where(); ok('A opens Places', s.screen === 'levels', s); await shot('places'); await press(B); await p.waitForTimeout(300); ok('B goes back', (await where()).screen === 'title', await where());
for (let i = 0; i < 6 && (await where()).f !== 'Settings'; i++) await press(DOWN); await press(A); ok('A opens Settings', (await where()).screen === 'settings', await where()); await shot('settings');
const v0 = await p.evaluate(() => document.querySelector('.screen.on input').value); await press(LEFT); ok('left changes a slider', await p.evaluate(v => document.querySelector('.screen.on input').value !== v, v0)); await press(RIGHT);
for (let i = 0; i < 12 && (await where()).f !== 'Controls'; i++) await press(DOWN); await press(A); await shot('controls'); console.log('   ', await texts()); await press(B); await press(B); ok('back at the title', (await where()).screen === 'title', await where());
for (let i = 0; i < 6 && !/Play|Continue/.test((await where()).f); i++) await press(UP); await press(A); await p.waitForTimeout(1500); await shot('prologue');
for (let i = 0; i < 6 && (await where()).game !== 'playing'; i++) { await press(A); await p.waitForTimeout(900); } ok('playing', await until(() => G.game.state === 'playing'), await where());
await p.waitForTimeout(3500); await press(A); await p.waitForTimeout(500); await p.evaluate(() => { PAD.axes[1] = -1; }); await p.waitForTimeout(3000); await p.evaluate(() => { PAD.axes[1] = 0; }); await shot('play'); console.log('    prompt', await p.evaluate(() => document.querySelector('.prompt').innerText));
await press(MENU); ok('Menu pauses', await until(() => G.game.state === 'paused', 6000), await where()); await shot('pause'); await press(MENU); ok('Menu resumes', await until(() => G.game.state === 'playing', 4000), await where());
if ((await where()).game !== 'playing') await press(B); await p.waitForTimeout(400);
await p.evaluate(() => { G.player.hurt({ damage: 99, from: G.player.pos }); }); await p.waitForTimeout(700); await shot('death'); ok('back in play after dying', await until(() => G.game.state === 'playing', 20000), await where());
await p.evaluate(() => { G.game.stats.pearls = 77; G.game.stats.time = 183; G.game.stats.bestChain = 6; G.game.stats.relics[1] = true; G.game.completeLevel(); }); await until(() => document.querySelector('.screen.clear.on .btn')); await p.waitForTimeout(3500); await shot('clear'); s = await where(); ok('clear screen has a focus', !!s.f, s);
await press(A); await p.waitForTimeout(500); ok('A starts the next place', await until(() => G.game.levelId === 'wrecks' && G.game.state === 'playing' && !G.loading, 60000), await where()); await p.waitForTimeout(2500); await shot('next');
console.log('errors', JSON.stringify(await p.evaluate(() => G.errors.slice(0, 5)))); await g.close(); process.exit(bad ? 1 : 0);
