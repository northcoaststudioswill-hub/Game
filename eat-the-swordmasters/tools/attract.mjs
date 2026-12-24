// The fights the title shows when nobody is there (src/frontfights.js). Bots play each of these over and over, and the one that is best to watch is written down.
// node tools/attract.mjs [tries]     Run it again whenever test/front.mjs says that one of them does not agree with itself any more.
import fs from 'fs';
import { bot } from '../test/bot.mjs';
import { open, advance, Tape, pack, unpack, check, mendStart } from '../src/replay.js';
import { plainBody } from '../src/ring.js';
const N = +process.argv[2] || 120,
  HAND = { react: 0.17, slop: 0.02, miss: 0.06, greed: 0.12, aps: 4.6 };
// who, with what, what they have eaten to get here, what is different about it, and where it looks as if it is
const CARD = [
  ['Mother Reed', ['reed'], { blade: 'drowned' }, { hpK: 0.62 }, ['reeds', 3, 'reed']],
  ['A crowd', [['skit', 'skit', 'shell'], ['urchin', 'skit', 'bell']], { blade: 'pair', techs: ['cut', 'thread'], tech: 'thread', mut: { eye: 1 } }, { postK: 0.8 }, ['weir', 1, null]],
  ['Auntie Salt', ['cook'], { blade: 'penance', techs: ['cut', 'reed'], tech: 'reed' }, { hpK: 0.6 }, ['weir', 3, 'cook']],
  ['The Abbot of Shells', ['abbot'], { blade: 'needle', techs: ['cut', 'lamp'], tech: 'lamp' }, { hpK: 0.55 }, ['abbey', 3, 'abbot']],
  ['Little Marrow', ['puppet'], { blade: 'wick', techs: ['cut', 'toad'], tech: 'toad' }, { hpK: 0.6 }, ['deep', 3, 'puppet']],
  ['Two of them', ['toad', 'moth'], { blade: 'drowned', techs: ['cut', 'reed'], tech: 'reed', mut: { eye: 1, root: 1 } }, { hpK: 0.42, turns: 1 }, ['reeds', 2, null]],
]; // prettier-ignore
const one = (foes, p, tw, seed) => {
  const s = mendStart({ k: 'r', foes, f: 1, seed: seed * 7919 + 101, diff: 'swim', p: { ...plainBody(), ...p }, tw }),
    o = open(s),
    T = new Tape();
  T.start(JSON.parse(JSON.stringify(s)));
  o.sim.tape = T;
  let r = seed * 7919 + 13;
  const R = () => (r = (r * 1664525 + 1013904223) >>> 0) / 4294967296,
    b = bot(o.sim, HAND, R),
    say = { parry: 0, hurt: 0, break: 0, tech: 0, slip: 0, bite: 0 };
  let k = 0,
    quiet = 0,
    dull = 0;
  while (o.sim.won === null && k++ < 60 * 40) {
    const E = advance(o, b()) || o.sim.ev || [];
    let any = 0;
    for (const v of Array.isArray(E) ? E : []) {
      if (v.k in say) say[v.k]++;
      if (['hit', 'parry', 'hurt', 'break', 'tech', 'slip', 'bite'].includes(v.k)) any = 1;
    }
    quiet = any ? 0 : quiet + 1;
    dull = Math.max(dull, quiet);
  }
  if (o.sim.won !== 1) return null;
  const d = T.end(o.sim, 1),
    t = k / 60,
    S = o.sim.stats;
  if (!d) return null;
  const n = (v, a) => Math.min(v, a) / a;
  return { d, t, score: n(S.parry || say.parry, 6) * 2 + n(say.break, 2) + n(say.tech, 3) * 1.4 + n(say.slip, 3) + (S.hurt > 5 && S.hurt < 60 ? 1 : 0) - Math.abs(t - 17) / 6 - dull / 150, say, hurt: S.hurt }; // prettier-ignore
};
const out = [];
for (const [name, foes, p, tw, at] of CARD) {
  let best = null;
  for (let i = 1; i <= N; i++) {
    const q = one(foes, p, tw, i);
    if (q && (!best || q.score > best.score)) best = q;
  }
  if (!best) {
    console.log('nobody won', name);
    continue;
  }
  const code = pack(best.d),
    ok = check(unpack(code)).ok;
  console.log(name.padEnd(22), best.t.toFixed(1) + 's', 'score', best.score.toFixed(2), JSON.stringify(best.say), 'hurt', best.hurt | 0, code.length, 'letters', ok ? '' : 'DOES NOT AGREE'); // prettier-ignore
  if (ok) out.push({ name, at, code });
}
fs.writeFileSync(
  new URL('../src/frontfights.js', import.meta.url),
  `// What the title shows when nobody is there: real fights, as they were pressed. Made by tools/attract.mjs, and never by hand.\nexport const FIGHTS = [\n${out.map((f) => `  { name: '${f.name}', at: ${JSON.stringify(f.at)}, code: '${f.code}' },`).join('\n')}\n]; // prettier-ignore\n`,
);
