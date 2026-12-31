// Characters (Pip): draws Tolly from G.player, builds creature rigs.
import { makeTolly, FINISHES } from './tolly.js';
import { makeLife } from './life.js';
import { makeSmall } from './small.js';
import { makeAngler } from './angler.js';
import { makeHome } from './home.js';
import { makeStory } from './story.js';
import { makeNip } from '../cine/nip.js';
import { makeGhost } from './ghost.js';
import { makeCreature } from './creatures.js';
import { makeGong } from './gong.js';
import * as DEV from './devices.js';
import { makeHermit } from './hermit.js';
import { makeDwell } from './dwell.js';
export default function create(G) {
  const live = new Set(), life = makeLife(G), dwell = makeDwell(G), tolly = makeTolly(G); tolly.setFinish(G.save.data.finish || 'brass'); const small = makeSmall(G, tolly);
  const story = makeStory(G), home = makeHome(G), nip = makeNip(G);
  const track = c => { const d = c.dispose; live.add(c); c.dispose = () => { live.delete(c); d?.call(c); }; return c; };
  return {
    home, prologue: () => story.prologue(), epilogue: () => story.epilogue(), bridge: () => story.bridge(), story, get storyOn() { return story.on; },
    tolly, small, ghost: () => makeGhost(G), angler: () => makeAngler(G),
    // wardrobe: pearls banked = sum of the best pearls of every level
    finishes: FINISHES.map(({ id, name, cost }) => ({ id, name, cost })), get pearlsBanked() { return Object.values(G.save.data.levels || {}).reduce((s, l) => s + (l.pearls || 0), 0); },
    setFinish(id) { return tolly.setFinish(id).id; }, get finish() { return tolly.finish; },
    creature(type, opts) { const c = makeCreature(type, G, opts), d = c.dispose; live.add(c); c.dispose = () => { live.delete(c); d?.call(c); }; return c; },
    hermit: () => makeHermit(G),
gong: o => track(makeGong(G, o)), finishBell: o => track(DEV.finishBell(G, o)), checkpoint: o => track(DEV.checkpoint(G, o)), spring: o => track(DEV.springPad(G, o)), ventRim: o => track(DEV.ventRim(G, o)), relic: o => track(DEV.relic(G, o)), pearl: () => DEV.pearl(G),
    life, dwell, levelStart(level) { tolly.reset(); life.start(level); dwell.start(level); home.build(); }, levelEnd() { story.stop(); home.clear(); life.clear(); dwell.clear(); },
    frame(dt, real) { tolly.frame(dt, real); small.frame(dt, real); life.frame(dt); dwell.frame(dt); home.frame(dt); nip.frame(real); for (const c of live) c.frame?.(dt, real); },
  };
}
