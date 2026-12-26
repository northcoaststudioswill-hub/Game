// Run after ANY edit to a shader: town at noon and sunset, every material name once, fails on any shader or page error. node tools/check-art.mjs [q]  (Vera)
import { openGame } from './lib.mjs';
const g = await openGame({ level: process.env.LEVEL || 'town', q: process.argv[2] || 'low', w: 320, h: 180, params: process.env.DAY ? 'day=' + process.env.DAY : '' });
const r = await g.eval(async () => {
  const T = G.THREE, geo = new T.BoxGeometry(1, 1, 1), px = new Uint8Array(4), gl = G.renderer.getContext(); let i = 0;
  for (const n in G.art.NAMED) { const o = new T.Mesh(geo, G.art.material(n)); o.position.copy(G.duo.mid); o.position.x += i++ - 20; o.receiveShadow = true; G.scene.add(o); }
  await G.art.compile(); G.test.draw(); G.art.sun(.6); G.test.draw(); G.art.sun(1); G.test.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return { bad: G.renderer.info.programs.filter(p => p.diagnostics && !p.diagnostics.runnable).length, glError: gl.getError(), ...G.art.info, programs: G.renderer.info.programs.length, errors: G.errors.map(e => e.slice(0, 700)) };
});
const ok = !r.bad && !r.errors.length && !r.glError; console.log(ok ? 'art ok' : 'ART BROKEN', JSON.stringify(r)); await g.close(); process.exit(ok ? 0 : 1);
