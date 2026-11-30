// Phones get a graphics-memory budget. The game paints its textures on canvases (hull plate, cobbles, signage,
// faces, Harbor), mostly 512 to 2048 pixels wide; at that size Meridian alone holds ~95 MB of texture, which is
// enough, with the post chain, to get a page killed on an iPhone. On a phone every large canvas texture is redrawn
// no wider than 512 before it reaches the GPU (or re-sent smaller if it already has): a quarter of the memory each.
// Measured with scripts in the iPhone pass; ?fulltex keeps full size.

export function start(ctx) {
  const { COARSE, QB_SAFE, scene, TICKS, G } = ctx;
  if (!(COARSE || QB_SAFE) || new URLSearchParams(location.search).has('fulltex')) return;
  const MAX = QB_SAFE ? 256 : 512, done = new WeakSet();
  const shrink = tex => {
    if (!tex || !tex.isTexture || done.has(tex)) return; done.add(tex);
    const img = tex.image; if (!img || !(img instanceof HTMLCanvasElement) || Math.max(img.width, img.height) <= MAX) return;
    let w = img.width, h = img.height; while (Math.max(w, h) > MAX) { w >>= 1; h >>= 1; }
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
    tex.image = c; tex.needsUpdate = true;
  };
  const scan = root => root && root.traverse(o => { if (!o.material) return; for (const m of [].concat(o.material)) for (const k in m) { const v = m[k]; if (v && v.isTexture) shrink(v); } });
  const all = () => { scan(scene); if (window.QB_TITLE) scan(window.QB_TITLE.scene); };
  all();
  // levels and late systems keep adding things: scan again as play starts, then twice more
  let t = 0, marks = [0, 1, 4];
  TICKS.push(dt => { if (!marks.length) return; if (G.phase !== 'play' && marks[0] > 0) return; t += dt; if (t >= marks[0]) { marks.shift(); all(); } });
  setTimeout(all, 1500);
}
