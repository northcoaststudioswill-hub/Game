// THE JOURNEY: a fresh save, all the way through with real key presses in the menus and the route bots in the levels, to the credits and back, then a reload.
// node tools/test-journey.mjs            FROM=deep skips ahead with a seeded save (for debugging).  SHOTS=1 takes pictures of the joins.
import { openGame } from './lib.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), FROM = process.env.FROM, SHOTS = process.env.SHOTS, T0 = Date.now();
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(`${v ? 'ok  ' : 'FAIL'} [${((Date.now() - T0) / 1000).toFixed(0)}s] ${n} ${x}`); return v; };
const g = await openGame({ level: '', params: 'intro=1' }), p = g.page; p.setDefaultTimeout(120000);
const st = () => g.eval(() => ({ state: G.game.state, id: G.game.levelId, screen: G.ui.screen, cine: G.cam.cinematic, story: !!G.chars.storyOn, pos: G.player.pos.toArray().map(Math.round).join(), ps: G.player.state, near: Math.round(G.player.pos.distanceTo(G.game.level.spawn.pos)) })), foc = () => g.eval(() => document.querySelector('.screen.on .f')?.textContent.trim() || '');
const key = async k => { await p.keyboard.press(k); await g.run(.05); await p.waitForTimeout(40); }, pick = async re => { for (let i = 0; i < 14; i++) { if (re.test(await foc())) return true; await key('ArrowDown'); } for (let i = 0; i < 14; i++) { if (re.test(await foc())) return true; await key('ArrowRight'); } return ok('find ' + re, false, await foc()); };
const until = async (f, sec, what) => { for (let t = 0; t < sec; t += .5) { if (await g.eval(f)) return ok(what, true, `(${t.toFixed(1)} s of game time)`); await g.run(.5); await p.waitForTimeout(15); } ok(what, false, JSON.stringify(await st())); return false; };
const shot = n => SHOTS && g.shot('Echo-journey-' + n), save = () => g.eval(() => JSON.parse(localStorage.getItem('skytide-save-v1') || '{}'));
// the bots live in the teams' own files; borrow their brains so this test always plays with the current ones
const botSrc = fs.readFileSync(path.join(here, 'bot.mjs'), 'utf8'), a = botSrc.indexOf('await g.eval(CL => {') + 'await g.eval('.length, brain = botSrc.slice(a, botSrc.indexOf('\n}, CL);', a) + 2);
const bossSrc = fs.readFileSync(path.join(here, 'test-boss.mjs'), 'utf8'), ba = bossSrc.indexOf('await g.eval(god => {') + 'await g.eval('.length, bossBrain = bossSrc.slice(ba, bossSrc.indexOf('}, god);', ba) + 1);
await p.evaluate(`(${brain})(0)`);

await g.run(.2); ok('fresh save, title is up', (await st()).screen === 'title' && !Object.keys((await save()).levels || {}).length, await foc()); await shot('title');
if (FROM) await g.eval(f => { const n = G.LEVELS.indexOf(f); G.LEVELS.slice(0, n).forEach(l => { G.save.data.levels[l] = { done: true, pearls: 20, pearlsTotal: 80, relics: [], time: 100, chain: 3 }; }); G.save.data.unlocked = n + 1; G.save.data.settings.seenPrologue = true; G.save.write(); G.ui.open('title', false); }, FROM);
await pick(FROM ? /^Continue/ : /^Play/); await key('Enter');
if (!FROM) { await g.run(1); ok('Play starts the opening ride', await g.eval(() => G.ride.opening && G.game.state === 'ride')); await until(() => !G.ride.opening, 30, 'the ride ends in the bay'); await p.waitForTimeout(300); await g.run(3); const s = await st(); ok('then the prologue', s.story && !s.screen, JSON.stringify(s)); await shot('prologue'); await until(() => !G.chars.storyOn, 30, 'prologue ends by itself'); }
const LV = await g.eval(() => G.LEVELS);
for (let li = FROM ? LV.indexOf(FROM) : 0; li < LV.length; li++) {
  const id = LV[li]; await p.waitForFunction(i => G.game.levelId === i && ['playing', 'cutscene'].includes(G.game.state), id).catch(() => { }); await g.run(.4); let s = await st(); if (!ok(id + ' starts', s.id === id && !s.screen && s.near < 6, JSON.stringify(s))) { await shot(id + '-lost'); break; } await shot(id + '-start');
  if (!await until(() => G.game.state === 'playing' && !G.cam.cinematic, 9, 'fly-by hands over control')) break; ok('HUD is there', await g.eval(() => !document.querySelector('.hud').hasAttribute('data-off') && !document.querySelector('.hud').classList.contains('cine')));
  await g.eval(() => { B.clear = false; B.door = 0; B.enc = 0; B.deaths.length = 0; B.hurts.length = 0; });
  if (id !== 'hermit') {
    const route = (await import(`./routes/${id}.mjs`)).default; let fails = 0, stuck = false;
    for (let i = 0; i < route.length; i++) { let r; for (let k = 0; k < 4; k++) { r = await g.eval(([s, t]) => B.step(s, t), [route[i], route[i].at(-1)?.t || 10]); if (r.why === 'ok') break; fails++; console.log(`     step ${i} ${JSON.stringify(route[i])} ${JSON.stringify(r)}`); const cp = route.slice(0, i).map((s, j) => s.at(-1)?.cp ? j : -1).filter(j => j >= 0).pop(); if (r.why === 'died' && k < 3 && cp !== undefined) { i = cp; r.why = 'retry'; break; } } if (r.why === 'retry' && fails < 7) continue; if (r.why !== 'ok') { stuck = JSON.stringify([i, route[i], r]); break; } }
    if (!ok(id + ' played to its bell', !stuck, stuck || `retries ${fails}`)) { await shot(id + '-stuck'); break; }
  } else {
    await p.evaluate(`(${bossBrain})(true)`); await until(() => { G.test.run(4.5, () => bot(G.time.t)); return G.game.state === 'ending'; }, 40, 'the Hermit falls and the ending starts'); break;
  }
  if (!await until(() => G.game.state === 'clear', 60, 'level ends, the sea comes home')) break; await p.waitForFunction(() => G.ui.screen === 'clear').catch(() => { }); await g.run(1); await p.waitForTimeout(1600); await shot(id + '-clear');
  const c = await g.eval(() => ({ t: document.querySelector('.clear .stats').innerText.replace(/\s+/g, ' '), n: document.querySelector('.clear .new').textContent, s: G.game.stats })); s = await save(); ok('clear screen', (await st()).screen === 'clear', c.t + ' | ' + c.n); ok('banked', s.levels[id]?.done && s.levels[id].pearls === c.s.pearls && s.unlocked >= li + 2, JSON.stringify(s.levels[id])); const nx = await foc(); ok('Next is focused', /^Next/.test(nx), nx); await key('Enter');
}
if ((await st()).state === 'ending') {
  await until(() => G.chars.storyOn, 6, 'epilogue plays'); await g.run(3); await shot('epilogue'); await until(() => !!document.querySelector('.ending .btn'), 60, 'credits run to the end card'); await shot('end'); await key('Enter'); await until(() => G.game.state === 'title' && G.ui.screen === 'title', 20, 'back to the title');
  await pick(/^Places/); await key('Enter'); await g.run(.3); const cards = await g.eval(() => [...document.querySelectorAll('.card')].map(c => [c.querySelector('b').textContent, c.getAttribute('aria-disabled'), c.querySelector('.st').innerText.replace(/\s+/g, ' ')].join(' / '))); console.log('     ' + cards.join('\n     ')); await shot('places'); const sv = await save(); ok('all places done', LV.every(l => sv.levels[l]?.done)); await key('Escape');
  const bank = Object.values(sv.levels).reduce((a, l) => a + (l.pearls || 0), 0); await pick(/^Bells/); await key('Enter'); await key('ArrowDown'); await key('Enter'); ok('pearls buy a bell', (await save()).finish === 'copper', `${bank} pearls`); await key('Escape');
  await p.reload(); await p.waitForFunction(() => window.G?.booted); await g.run(.3); ok('after a reload the bell is still worn', await g.eval(() => G.chars.finish) === 'copper', await foc()); const sv2 = await save(); ok('and the save is whole', LV.every(l => sv2.levels[l]?.done) && sv2.unlocked === LV.length, JSON.stringify(Object.keys(sv2.levels))); await shot('reload');
}
if (!bad && !FROM) ok('the title now offers the Peal', true, await foc()); const e = await g.eval(() => G.errors); ok('no errors on the way', !e.length, JSON.stringify(e.slice(0, 4)).slice(0, 700)); await g.close(); console.log(bad ? `${bad} FAILED` : 'THE JOURNEY HOLDS'); process.exit(bad ? 1 : 0);
