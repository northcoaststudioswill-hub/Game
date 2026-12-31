// The stopwatch. Plays the economy as a first-time player would: finds things, misses half the seams, fumbles the menus.
// node test/economy.test.mjs
import { NODE, RECIPES, PIECE, SIEGE, siege, WEAR, FEED, TABLES, roll } from '../offseason/js/economy.js';
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const SWING = { rock: 0.55, hatchet: 0.58, pick: 0.64, cutter: 0.58, maul: 0.9 };
const DMG = { rock: 14.7, hatchet: 24, pick: 27, cutter: 24, maul: 41 };                 // mean of the three light cuts
const WALK = { trunk: 5, ore: 9, scrapore: 16, fibre: 4, barrel: 13 };                  // seconds to the next one, looking included
const OVER = { craft: 7, place: 6, first: 14, scare: 25 };                                 // menus, ghosts, waking up, one fight
function player(skill) {
  const inv = { rock: 1 }, log = []; let t = OVER.first, n = { blows: 0 };
  const best = (k) => ['cutter', 'pick', 'hatchet', 'rock'].filter((w) => inv[w]).sort((a, b) => (NODE[k].tool[b] || 5) - (NODE[k].tool[a] || 5))[0];
  const work = (k) => { const N = NODE[k], w = best(k); let hp = N.hp; t += WALK[k] / skill; while (hp > 0) { const sweet = rnd() < 0.4 * skill, b = Math.min(hp, (N.tool[w] || 5) * (sweet ? 1.5 : 1)); hp -= b; t += SWING[w] + 0.08 / skill; n.blows++; for (const i in N.give) inv[i] = (inv[i] || 0) + N.give[i] * b * (sweet ? 1.33 : 1); if (enough?.()) return; }
    for (const i in N.last || {}) inv[i] = (inv[i] || 0) + N.last[i]; for (const [i, lo, hi, p] of N.spill || []) if (rnd() < p) inv[i] = (inv[i] || 0) + lo + Math.floor(rnd() * (hi - lo + 1)); };
  let enough = null; const SRC = { wood: 'trunk', stone: 'ore', fibre: 'fibre', scrap: 'barrel', metal: 'scrapore' };
  const get = (need) => { for (const i in need) { enough = SRC[i] === 'barrel' ? null : () => inv[i] >= need[i]; while ((inv[i] || 0) < need[i]) { if (RECIPES[i]) craft(i); else work(SRC[i]); } } enough = null; };
  const spend = (need) => { get(need); get(need); for (const i in need) inv[i] -= need[i]; };
  const craft = (k) => { spend(RECIPES[k].need); t += OVER.craft / skill; inv[k] = (inv[k] || 0) + (RECIPES[k].n || 1); };
  const build = (...ks) => { const sum = {}; for (const k of ks) for (const i in PIECE[k].need) sum[i] = (sum[i] || 0) + PIECE[k].need[i]; spend(sum); t += ks.length * OVER.place / skill; };
  const mark = (s) => log.push([s, t]);
  craft('hatchet'); mark('hatchet'); t += OVER.scare;
  build('foundation', 'wall', 'wall', 'wall', 'doorway', 'door', 'roof'); mark('locked room'); build('box'); mark('claimed');
  craft('pick'); craft('bag'); build('crate'); t += OVER.scare * 2; craft('spear'); mark('pick, bag, crate, spear');
  build('bench'); mark('workbench'); t += OVER.scare * 2; craft('pipegun'); craft('shell'); craft('shell'); mark('first gun, 6 shells');
  spend(PIECE.door.up[0]); mark('alloy door'); craft('charge'); mark('first charge'); return { log, blows: n.blows };
}
const MARK = { hatchet: [40, 85], claimed: [200, 360], 'first gun, 6 shells': [720, 1020] }; let bad = 0;
for (const [who, skill] of [['first time', 1], ['second evening', 1.6]]) {
  const runs = Array.from({ length: 200 }, () => player(skill)), names = runs[0].log.map((l) => l[0]);
  console.log(who + ':'); names.forEach((s, i) => { const v = runs.map((r) => r.log[i][1]).sort((a, b) => a - b), mid = v[100], m = MARK[s], ok = !m || skill > 1 || (mid >= m[0] && mid <= m[1]); if (!ok) bad++; console.log(`  ${ok ? ' ' : 'X'} ${s.padEnd(26)} ${Math.floor(mid / 60)}:${String(Math.round(mid % 60)).padStart(2, '0')}   (${Math.round(v[20] / 60 * 10) / 10} to ${Math.round(v[180] / 60 * 10) / 10} min)`); });
}
console.log('breaking in, seconds of swinging:'); for (const p of ['door', 'wall']) for (const w of ['rock', 'hatchet', 'maul', 'cutter']) console.log(`    ${p} with ${w.padEnd(8)}`, PIECE[p].hp.map((hp, t) => Math.round(hp / (DMG[w] * siege(w, t)) * SWING[w])).join(' / '), 'charges', PIECE[p].hp.map((hp, t) => Math.ceil(hp / (SIEGE.BLAST * SIEGE.blast[t]))).join(' / '));
const room = 7; console.log(`upkeep of a one-room scrap base: ${room * FEED[0][1]} wood an hour, ${Math.round(12 * room * FEED[0][1] / (NODE.trunk.hp * NODE.trunk.give.wood + 10))} trunks for a night`);
console.log(`a hatchet fells ${Math.round(WEAR.hatchet / (NODE.trunk.hp / (NODE.trunk.tool.hatchet * 1.2)))} trunks`);
for (const k in TABLES) { const N = 4000, sum = {}; for (let i = 0; i < N; i++) { const r = roll(k, rnd); for (const j in r) sum[j] = (sum[j] || 0) + r[j]; } console.log(`    ${k.padEnd(7)}`, Object.entries(sum).map(([i, v]) => `${i} ${(v / N).toFixed(v / N < 1 ? 2 : 0)}`).join(', ')); }
process.exit(bad ? 1 : 0);
