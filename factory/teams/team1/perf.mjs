export default async ({ page, sleep }) => {
  await page.evaluate(() => document.getElementById('start').click()); await sleep(6000);
  console.log(await page.evaluate(async () => { const G = __game.G, r = G.renderer, out = { q: G.quality, calls: r.info.render.calls, tris: r.info.render.triangles, geos: r.info.memory.geometries, tex: r.info.memory.textures, prog: r.info.programs.length, shadow: r.shadowMap.enabled, enemies: G.enemies.length };
    for (const k in __game.mods) { const m = __game.mods[k]; if (!m.update) continue; const t = performance.now(); for (let i = 0; i < 20; i++) m.update(0.001, 0.001); out[k] = +((performance.now() - t) / 20).toFixed(2); }
    const t = performance.now(); r.render(G.scene, G.camera); const gl = r.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); out.render = +(performance.now() - t).toFixed(1); return JSON.stringify(out); }));
};
