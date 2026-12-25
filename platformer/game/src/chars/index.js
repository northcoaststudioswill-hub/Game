// Characters (Pip): draws Tolly from G.player, builds creature rigs.
import { makeTolly } from './tolly.js';
import { makeCreature } from './creatures.js';
import { makeGong } from './gong.js';
import { makeHermit } from './hermit.js';
export default function create(G) {
  const live = new Set(), tolly = makeTolly(G);
  return {
    tolly,
    creature(type, opts) { const c = makeCreature(type, G, opts), d = c.dispose; live.add(c); c.dispose = () => { live.delete(c); d?.call(c); }; return c; },
    hermit: () => makeHermit(G),
    gong(opts) { const c = makeGong(G, opts), d = c.dispose; live.add(c); c.dispose = () => { live.delete(c); d(); }; return c; },
    levelStart() { tolly.reset(); },
    frame(dt, real) { tolly.frame(dt, real); for (const c of live) c.frame?.(dt, real); },
  };
}
