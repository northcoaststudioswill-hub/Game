// Phones get a graphics-memory budget. The game paints its textures on canvases (hull plate, cobbles, signage,
// faces, Harbor), mostly 512 to 2048 pixels wide; at that size Meridian alone holds ~95 MB of texture, which is
// enough, with the post chain, to get a page killed on an iPhone. On a phone every large canvas texture is redrawn
// no wider than 512 before it reaches the GPU: a quarter of the memory each (or less). The redrawing itself is texBudget
// in engine/03, which also runs once before the first frame; this module runs it again for whatever arrives later.
// Measured with scripts in the iPhone pass; ?fulltex keeps full size.

export function start(ctx) {
  const { COARSE, QB_SAFE, scene, TICKS, G, texBudget } = ctx;
  if (!(COARSE || QB_SAFE)) return;
  const all = () => { texBudget(scene); if (window.QB_TITLE) texBudget(window.QB_TITLE.scene); };
  all();
  // levels and late systems keep adding things: scan again as play starts, then a few times more
  let t = 0, marks = [0, 1, 4, 15, 40];
  TICKS.push(dt => { if (!marks.length) return; if (G.phase !== 'play' && marks[0] > 0) return; t += dt; if (t >= marks[0]) { marks.shift(); all(); } });
  setTimeout(all, 1500);
}
