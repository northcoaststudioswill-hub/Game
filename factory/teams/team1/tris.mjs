export default async ({ page, sleep }) => {
  await page.evaluate(() => document.getElementById('start').click()); await sleep(2500);
  console.log(await page.evaluate(() => { const L = []; __game.G.scene.traverse((o) => { if (!o.geometry) return; const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position?.count || 0) / 3 * (o.isInstancedMesh ? o.count : 1); let v = true; for (let q = o; q; q = q.parent) v &&= q.visible; L.push([Math.round(n), (o.name || o.parent?.name || o.type) + (o.isSkinnedMesh ? ' skin' : ''), v ? '' : 'hid', o.castShadow ? 'sh' : '', o.frustumCulled ? '' : 'nocull']); }); L.sort((a, b) => b[0] - a[0]); return L.slice(0, 24).map(x => x.join(' ')).join('\n') + '\n total ' + L.reduce((s, x) => s + x[0], 0) + ' objs ' + L.length; }));
};
