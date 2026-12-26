// How long does anybody sit held? Whole afternoons, longest hold per player. node tools/test-held.mjs a b seed   (Leader, after Juno's #124)
import { openGame } from './lib.mjs'; import { pairs } from './pair.mjs';
const [a = 'good', b = 'clumsy', seed = '2'] = process.argv.slice(2), g = await openGame({ level: 'town', q: 'low', seed: +seed }); await pairs(g);
const r = await g.eval(([a, b]) => { const max = [0, 0], cur = [0, 0]; let slips = 0, cannon = 0; G.events.on('held:slip', () => slips++); G.events.on('cannon', () => cannon++); PAIR.start({ a, b, goal: null }); G.test.run(598, PAIR.input, 60, () => { G.duo.both.forEach((q, i) => { cur[i] = q.state === 'held' ? cur[i] + 1 / 60 : 0; max[i] = Math.max(max[i], cur[i]); }); });
  // on purpose: grabbed from as far away as the arm allows
  return { longest: max.map(v => +v.toFixed(1)), slips, cannon, errors: G.errors.slice(0, 3) }; }, [a, b]);
console.log(a, b, seed, JSON.stringify(r)); await g.close(); process.exit(Math.max(...r.longest) > 12.5 || r.errors.length ? 1 : 0);
