// Characters (Pip): draws Tolly from G.player, builds creature rigs.
import { makeTolly } from './tolly.js';
import { makeCreature } from './creatures.js';
import { makeGong } from './gong.js';
import * as DEV from './devices.js';
import { makeHermit } from './hermit.js';
export default function create(G) {
  const live = new Set(), tolly = makeTolly(G);
  const track = c => { const d = c.dispose; live.add(c); c.dispose = () => { live.delete(c); d?.call(c); }; return c; };
  return {
    tolly,
    creature(type, opts) { const c = makeCreature(type, G, opts), d = c.dispose; live.add(c); c.dispose = () => { live.delete(c); d?.call(c); }; return c; },
    hermit: () => makeHermit(G),
gong: o => track(makeGong(G, o)), finishBell: o => track(DEV.finishBell(G, o)), checkpoint: o => track(DEV.checkpoint(G, o)), spring: o => track(DEV.springPad(G, o)), ventRim: o => track(DEV.ventRim(G, o)), relic: o => track(DEV.relic(G, o)), pearl: () => DEV.pearl(G),
    levelStart() { tolly.reset(); },
    frame(dt, real) { tolly.frame(dt, real); for (const c of live) c.frame?.(dt, real); },
  };
}
