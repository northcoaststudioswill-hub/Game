// Who draws what, shadows counted. node tools/calls.mjs [q] [place] [sun]  (Vera)
import { openGame } from './lib.mjs';
const [q = 'medium', place = 'square', sun = '0'] = process.argv.slice(2), g = await openGame({ level: 'town', at: place, q, sun: +sun, w: 640, h: 360 });
console.log(await g.eval(() => {
  G.test.run(1.5, [{ move: { x: .5, y: .6 } }, { move: { x: .1, y: .8 } }]); const r = G.renderer, o = r.renderBufferDirect; let c = {}, best = null;
  r.renderBufferDirect = function (cam, sc, geo, mat, obj) { let t = obj; while (t.parent && t.parent !== G.scene && t.parent !== G.game.level.root) t = t.parent; const k = (cam === G.camera ? 'view   ' : 'shadow ') + (t.name || t.type) + ' > ' + (obj.name || '-') + ' : ' + obj.material.name + (obj.isInstancedMesh ? ' x' + obj.count : ''); c[k] = (c[k] || 0) + 1; return o.apply(this, arguments); };
  for (let i = 0; i < 4; i++) { c = {}; G.test.run(1 / 60); G.test.draw(); if (!best || G.art.info.calls > best[0]) best = [G.art.info.calls, G.art.info.triangles, r.info.programs.length, c]; }
  return best.slice(0, 3).join(' calls/tris/programs ') + '\n' + Object.entries(best[3]).sort((a, b) => b[1] - a[1]).slice(0, 45).map(e => e[1] + '  ' + e[0]).join('\n');
}));
await g.close();
