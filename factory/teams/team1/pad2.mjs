// The rest of the pad: craft in the bag, place a foundation, Menu, options, back. Small window, so it is quick. Owner: marchetti.
import { fake } from './pad.mjs';
export default async ({ page, shot, sleep }) => {
  await page.setViewportSize({ width: 720, height: 405 });
  const ev = (f, a) => page.evaluate(f, a), tap = async (i) => { await ev((i) => { __pad.down[i] = 1; }, i); await sleep(260); await ev((i) => { __pad.down[i] = 0; }, i); await sleep(260); }, st = async (n) => console.log(n, await ev(() => { const p = __off.G.player, f = document.activeElement; return JSON.stringify({ m: __off.G.mode, hat: p.inv.hatchet || 0, wood: p.inv.wood, b: __off.G.building, mine: Object.values(__off.W.pieces).filter(q => q.plot === 14).length, focus: (f?.textContent || '').trim().slice(0, 24), preset: __off.G.preset, vol: localStorage.getItem('offseason.options') }); }));
  await sleep(1800); await ev(() => { window.__step = .2; window.__hour = .3; }); await fake(page); await sleep(300); await tap(0); await sleep(500); await ev(() => { __off.give({ wood: 500, stone: 100, fibre: 100, scrap: 100 }); }); await st('start');
  await tap(3); await st('bag'); await tap(5); await st('RB to Make'); await tap(0); await st('A crafts'); await shot('y-bag'); await tap(1); await st('closed');
  await ev(() => { __off.tp(-18, 112); }); await tap(13); await st('d-pad down builds'); await tap(0); await st('A places'); await tap(0); await tap(0); await st('and again'); await shot('y-build'); await tap(1); await st('B ends');
  await tap(9); await st('Menu'); await shot('y-pause'); await ev(() => { window.__o = [...document.querySelectorAll('#panel button')].findIndex(b => /Option/.test(b.textContent)); }); const n = await ev(() => __o); for (let i = 0; i < n; i++) await tap(13); await st('at options'); await tap(0); await st('options open'); await shot('y-options'); await tap(13); await tap(15); await st('fov up'); await tap(1); await st('B back'); await tap(1); await st('B play');
  console.log(await ev(() => JSON.stringify([...__off.broken])));
};
