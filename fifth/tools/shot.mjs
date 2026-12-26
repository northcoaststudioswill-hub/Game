// node tools/shot.mjs <name> [z or place] [seconds] [q] [input: level|dive|skim]
import { openGame } from './lib.mjs';
const [name, where = '-60', sec = '3', q = 'low', how = 'skim'] = process.argv.slice(2), num = /^-?\d+$/.test(where);
const g = await openGame({ ...(num ? { z: where } : { at: where }), q, seed: 7 }); await g.eval(([s, how]) => { G.test.run(s, (t, G) => how === 'level' ? {} : how === 'dive' ? { y: .8 } : { y: Math.max(-1, Math.min(1, (G.flight.agl - 4) * .09 + G.flight.pitch * 1.2)) }); }, [+sec, how]);
console.log(await g.shot(name), JSON.stringify(await g.state())); console.log(JSON.stringify(await g.eval(() => ({ calls: G.renderer.info.render.calls, tris: G.renderer.info.render.triangles, programs: G.renderer.info.programs.length, errors: G.errors.slice(0, 5) })))); await g.close();
