// The Leader's audit: a full afternoon by a pair of bots, a frame every N seconds, and a log of what was new when. node tools/leader-evening.mjs <name> <a> <b> [day] [seconds] [seed]
import { openGame } from './lib.mjs'; import { pairs } from './pair.mjs'; import fs from 'fs'; import { execFileSync } from 'child_process';
const [name, a = 'good', b = 'clumsy', day = '', sec = '600', seed = '5'] = process.argv.slice(2), g = await openGame({ level: 'town', q: 'low', seed: +seed, ...(day ? { params: 'day=' + day } : {})   /* openGame knows no `day` and ignored it (Knox) */  }); await pairs(g);
await g.eval(([a, b]) => { window.LOG = []; for (const e of ['happening', 'wish', 'wish:done', 'ours', 'loot', 'steward:grab', 'steward:freed', 'cannon', 'toy', 'last', 'photograph', 'combo', 'perfect', 'splash']) G.events.on(e, x => LOG.push([+G.game.stats.time.toFixed(1), e, x?.name || x?.text || x?.kind || x?.thing?.kind || x?.step || ''])); PAIR.start({ a, b, goal: null }); }, [a, b]);
const N = 24, step = +sec / N, dir = `/tmp/ev-${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
for (let i = 0; i < N; i++) { await g.eval(s => { G.test.run(s, PAIR.input, 60); G.test.draw?.(); }, step); await g.page.screenshot({ path: `${dir}/${String(i).padStart(2, '0')}.png` }); if ((await g.state()).game === 'photograph') { break; } }
const L = await g.eval(() => window.LOG), r = await g.eval(() => PAIR.report()), n = {}; for (const [, e] of L) n[e] = (n[e] || 0) + 1; const big = L.filter(l => !['combo', 'perfect', 'loot'].includes(l[1])); let gap = 0, at = 0, p = 0; for (const [t] of L.filter(l => l[1] !== 'combo' && l[1] !== 'perfect')) { if (t - p > gap) { gap = t - p; at = p; } p = t; }
console.log(name, JSON.stringify(n), 'longest time without anything new', gap.toFixed(0), 's at', at, JSON.stringify(r), JSON.stringify(await g.state()), await g.eval(() => G.errors.slice(0, 4)));
console.log(big.map(l => l.join(' ')).join(' | ').slice(0, 2600)); await g.close();
execFileSync('python3', ['-c', `from PIL import Image;import glob
f=sorted(glob.glob('${dir}/*.png'));W,H=480,270;im=Image.new('RGB',(W*4,H*((len(f)+3)//4)))
for i,x in enumerate(f): im.paste(Image.open(x).convert('RGB').resize((W,H)),((i%4)*W,(i//4)*H))
im.save('${dir}/sheet.jpg',quality=85)`]);
