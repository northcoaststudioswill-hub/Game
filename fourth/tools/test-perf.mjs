// Shaders, calls with shadows, triangles, across an afternoon with the pair bot; the resolution steps on faked slow frames. node tools/test-perf.mjs [q]  (Vera)
import { openGame } from './lib.mjs'; import { pairs } from './pair.mjs'; import os from 'os';
const q = process.argv[2] || 'medium', g = await openGame({ level: 'town', q, seed: 5, params: process.env.DAY ? 'day=' + process.env.DAY : '' }); let ok = true;
const chk = (n, v, x) => { console.log((v ? 'ok   ' : 'FAIL ') + n, x ?? ''); if (!v) ok = false; };
await pairs(g);
const c = await g.eval(async () => { const px = new Uint8Array(4), gl = G.renderer.getContext(), draw = () => { const t = performance.now(); G.test.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return Math.round(performance.now() - t); }; const t = performance.now(); await G.art.compile(); return { compile: Math.round(performance.now() - t), first: draw(), second: draw(), programs: G.renderer.info.programs.length }; });
console.log('load', os.loadavg()[0].toFixed(1), JSON.stringify(c));
const r = await g.eval(async () => {
  const keys = () => new Set(G.renderer.info.programs.map(p => p.cacheKey)), a = keys(), out = { calls: 0, tris: 0, worst: '', fresh: [] };
  window.PAIR.start({ a: 'good', b: 'clumsy' });
  for (const p of ['square', 'quay', 'crane', 'carousel', 'yacht', 'church', 'hotel', 'villa']) { const s = G.game.level.places.find(x => x.name === p); G.duo.teleport(s.pos, s.yaw || 0); G.cam.snap(); for (let k = 0; k < 5; k++) { G.test.run(1.1, PAIR.input); G.art.sun(k / 5); G.test.draw(); if (G.art.info.calls > out.calls) { out.calls = G.art.info.calls; out.worst = p; } out.tris = Math.max(out.tris, G.art.info.triangles); } }
  G.loot.both(G.loot.OURS[0].id); G.game.photograph(); G.test.run(4); G.test.draw();
  for (const p of G.renderer.info.programs) if (!a.has(p.cacheKey)) { let who = ''; G.scene.traverse(o => { const q = o.material && G.renderer.properties.get(o.material); if (q?.programs?.has?.(p.cacheKey)) who += ' ' + (o.name || o.parent?.name || o.type) + ':' + o.material.name + (o.isInstancedMesh ? ':inst' : '') + (o.userData.duo != null ? ':duo' : ''); }); out.fresh.push(p.name + who.slice(0, 200)); } out.programs = G.renderer.info.programs.length; return out;
});
console.log(JSON.stringify(r)); chk('under 25 programs', r.programs < 25, r.programs); chk('no shader compiled in play', !r.fresh.length, r.fresh); chk('under 250 calls, shadows counted', r.calls < 250, r.calls + ' at ' + r.worst); chk('under 600k triangles', r.tris < 6e5, r.tris);
const s = await g.eval(() => { const A = G.art, S = G.save.data.settings, o = {}; G.params.delete('q'); const feed = (sec, f) => { for (let t = 0; t < sec;) { const dt = f(A.scale); t += dt; A.adapt(dt); } }, base = () => { delete S.quality; delete S.qualityAuto; A.setQuality('high'); feed(3, () => 1 / 60); }, cost = { high: .06, medium: .045, low: .03 };
  base(); feed(12, k => .008 + .02 * k * k); o.pixels = +A.scale.toFixed(2); feed(150, () => 1 / 60); o.back = +A.scale.toFixed(2); base(); feed(60, k => .012 + cost[G.quality] * k * k); o.weak = G.quality; base(); feed(60, () => 1 / 30); o.hz30 = G.quality; base(); S.quality = 'high'; feed(60, k => .012 + .06 * k * k); o.manual = G.quality; delete S.quality; delete S.qualityAuto; return o; });
chk('slow pixels: resolution down and back', s.pixels < .9 && s.back === 1, [s.pixels, s.back]); chk('weak machine steps down', s.weak !== 'high', s.weak); chk('30 Hz keeps high, own choice kept', s.hz30 === 'high' && s.manual === 'high');
console.log((await g.eval(() => G.errors.slice(0, 3))).join('\n').slice(0, 600)); await g.close(); process.exit(ok ? 0 : 1);
