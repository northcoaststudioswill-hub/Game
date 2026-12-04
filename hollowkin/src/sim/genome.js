// Hollowkin genome: one body plan, continuous variation. Morphs are attractors in genome space,
// not classes — offspring blend and drift between them.
import { RNG } from '../core/rng.js';

export const MORPHS = {
  delver: { name: 'Delver', desc: 'Heavy rasp-limbs and a ridged crown-shield. Born to open stone.', affinity: { dig: 1.6, haul: 0.9, weave: 0.8, tend: 0.8, guard: 1.3, interpret: 0.8 } },
  bearer: { name: 'Bearer', desc: 'Long-legged, with a vast translucent lumen-sac for carrying.', affinity: { dig: 0.85, haul: 1.6, weave: 0.9, tend: 1.0, guard: 0.9, interpret: 0.9 } },
  weaver: { name: 'Weaver', desc: 'Slender, with secretion glands and a tall sensory crown.', affinity: { dig: 0.75, haul: 0.9, weave: 1.6, tend: 1.4, guard: 0.7, interpret: 1.4 } },
};

export const TRAITS = {
  deepListener: { name: 'Deep-listener', desc: 'Hears the Signal twice as loudly. Better at interpreting it.' },
  restless:     { name: 'Restless', desc: 'Drifts from the chorus quickly; drawn to explore.' },
  steadfast:    { name: 'Steadfast', desc: 'Neural coherence fades slowly when alone.' },
  voracious:    { name: 'Voracious', desc: 'Burns charge fast, digs harder.' },
  thinShell:    { name: 'Thin-shelled', desc: 'Takes more damage from falls, fights and collapses.' },
  resonant:     { name: 'Resonant', desc: 'Its presence steadies others during communion.' },
  hoarder:      { name: 'Hoarder', desc: 'Prefers carrying and storing material.' },
  tunnelborn:   { name: 'Tunnel-born', desc: 'Excavates noticeably faster.' },
  skittish:     { name: 'Skittish', desc: 'Flees threats early and avoids the dark beyond the colony.' },
  echoBorn:     { name: 'Echo-born', desc: 'Carries a memory that did not come from its parents.' },
};
const TRAIT_POOL = ['deepListener', 'restless', 'steadfast', 'voracious', 'thinShell', 'resonant', 'hoarder', 'tunnelborn', 'skittish'];

// Names are rendered from click-and-hum phonemes; they are translations, not words the kin speak.
const SYL_A = ['Ksh', 'Tl', 'Vae', 'Oru', 'Ith', 'Ul', 'Qe', 'Myr', 'Ass', 'Zho', 'En', 'Pek', 'Rhu', 'Sil', 'Tse'];
const SYL_B = ['ri', 'ka', 'tth', 'oon', 'el', 'ix', 'ae', 'um', 'vi', 'sk', 'ra', 'ul', 'enn', 'o'];
export function makeName(rng) {
  let s = rng.pick(SYL_A) + rng.pick(SYL_B);
  if (rng.chance(0.4)) s += '-' + rng.pick(SYL_B);
  return s;
}

export function randomGenome(rng, morph) {
  const base = {
    delver: { size: 1.08, legLen: 0.9, sac: 0.8, crown: 0.8, plates: 6, rasp: 1.5, girth: 1.15 },
    bearer: { size: 1.0, legLen: 1.22, sac: 1.45, crown: 0.95, plates: 5, rasp: 0.9, girth: 0.95 },
    weaver: { size: 0.9, legLen: 1.05, sac: 1.0, crown: 1.45, plates: 4, rasp: 0.75, girth: 0.82 },
  }[morph];
  const j = (v, s) => v * (1 + rng.gauss() * s);
  return {
    morph,
    seed: Math.floor(rng.next() * 1e9),
    size: j(base.size, 0.06), legLen: j(base.legLen, 0.07), sac: j(base.sac, 0.1), crown: j(base.crown, 0.1),
    plates: base.plates, rasp: j(base.rasp, 0.08), girth: j(base.girth, 0.06),
    hue: (morph === 'delver' ? 0.05 : morph === 'bearer' ? 0.55 : 0.82) + rng.gauss() * 0.05,
    hue2: rng.next(), pattern: rng.int(0, 3), patternScale: rng.range(0.6, 1.6),
    glowHue: rng.pick([0.08, 0.13, 0.48, 0.52, 0.86]) + rng.gauss() * 0.02,
    freq: rng.next(),               // neural frequency: determines natural resonance with others
    gaitPhase: rng.range(0.85, 1.15), // personal gait tempo
    nervous: rng.range(0, 1),        // sensory-stalk twitchiness
    lumenAdapt: 0, signalAdapt: 0,   // environmental adaptation accumulates over generations
  };
}

// Genetic exchange inside a brood membrane: blend two parents + mutation + environmental pressure.
export function blendGenome(rng, a, b, env) {
  const mix = (x, y, s = 0.06) => (rng.chance(0.5) ? x : y) * 0.6 + (x + y) * 0.2 + rng.gauss() * s * (x + y) * 0.5;
  const morphVotes = [a.morph, b.morph, rng.pick(['delver', 'bearer', 'weaver'])];
  const morph = rng.chance(0.75) ? rng.pick(morphVotes.slice(0, 2)) : morphVotes[2];
  const g = randomGenome(rng, morph);
  for (const k of ['size', 'legLen', 'sac', 'crown', 'rasp', 'girth', 'patternScale', 'gaitPhase', 'nervous']) g[k] = mix(a[k], b[k]);
  g.hue = rng.chance(0.5) ? a.hue + rng.gauss() * 0.03 : b.hue + rng.gauss() * 0.03;
  g.pattern = rng.chance(0.5) ? a.pattern : b.pattern;
  g.freq = ((a.freq + b.freq) / 2 + rng.gauss() * 0.15 + 1) % 1;
  // environmental adaptation: lineages that live among lumen/the Signal change
  g.lumenAdapt = Math.min(1, (a.lumenAdapt + b.lumenAdapt) / 2 + env.lumenExposure * 0.25);
  g.signalAdapt = Math.min(1, (a.signalAdapt + b.signalAdapt) / 2 + env.signalExposure * 0.25);
  if (g.lumenAdapt > 0.2) g.glowHue = 0.5 + rng.gauss() * 0.02;
  if (g.signalAdapt > 0.3) g.crown *= 1 + g.signalAdapt * 0.3;
  g.mutation = rng.chance(0.25) ? rng.pick(['extraPlates', 'paleShell', 'longCrown', 'doubleSac']) : null;
  if (g.mutation === 'extraPlates') g.plates += 1;
  if (g.mutation === 'longCrown') g.crown *= 1.3;
  if (g.mutation === 'doubleSac') g.sac *= 1.35;
  return g;
}

export function rollTraits(rng, n = 2, exclude = []) {
  const out = [];
  while (out.length < n) { const t = rng.pick(TRAIT_POOL); if (!out.includes(t) && !exclude.includes(t)) out.push(t); }
  return out;
}

export function resonanceCompat(a, b) {
  let d = Math.abs(a.freq - b.freq); d = Math.min(d, 1 - d); // circular frequency distance 0..0.5
  return 1 - d * 4; // +1 identical, -1 opposite
}
