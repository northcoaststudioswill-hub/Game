// The Sleeper arc's resolution. Once the colony has learned that the Sleeper is listening
// (insight step 4), the simulation, not a menu, decides how the story closes:
//   The Answer:  a mature, living Neural Spire stands near the Sleeper and at least four kin (fewer
//                in a tiny colony) gather before it together for 15 seconds. Severed kin can't join.
//   The Silence: the colony seals the Sleeper's chamber away — after they have begun sealing, its
//                standing ground stays disconnected from the Heartmound for 45 seconds.
// Either way the game continues: the ending changes how the world behaves from then on.
import { createCreature, remember, relation } from './creature.js';
import { randomGenome, makeName } from './genome.js';
import { learn } from './collective.js';
import { dist3 } from '../core/util.js';

export const ANSWER_RANGE = 12, GATHER_RANGE = 8, GATHER_NEED = 4, ANSWER_SECONDS = 15, SILENCE_SECONDS = 45;

// a living spire beside the Sleeper carries the gathered voices to it
export const spireNearSleeper = (sim) => sim.structures.find((s) => s.type === 'spire' && s.state === 'mature' && s.vitality > 0.1 && dist3(s, sim.signalStand) < ANSWER_RANGE);
export const arcOpen = (sim) => !sim.flags.ending && (sim.insightStep || 0) >= 4;
export const callOpen = (sim) => arcOpen(sim) && !!spireNearSleeper(sim);
export const gatheredKin = (sim) => sim.creatures.filter((c) => c.alive && c.unboundUntil <= sim.time && dist3(c.pos, sim.signalStand) < GATHER_RANGE);

// called once per simulated second from Sim.slowUpdate
export function updateEnding(sim, dt) {
  if (!arcOpen(sim)) return;
  if (sim.flags.filledAtArc == null) sim.flags.filledAtArc = sim.stats.voxelsFilled;
  const st = sim.arc || (sim.arc = { answer: 0, sealed: 0, gathered: 0 });
  // --- the Answer
  if (callOpen(sim)) {
    const g = gatheredKin(sim);
    st.gathered = g.length;
    const need = Math.min(GATHER_NEED, Math.max(2, sim.livingCount() - 1));
    st.need = need;
    if (g.length >= need) {
      if (st.answer === 0) sim.events.emit('hint', 'The chorus has gathered before the Sleeper. Hold together…');
      st.answer += dt;
    } else st.answer = Math.max(0, st.answer - dt * 0.15);
    if (st.answer >= ANSWER_SECONDS) return answer(sim, g);
  } else st.gathered = 0;
  // --- the Silence: the Sleeper was reachable, then the colony sealed it off (≥40 voxels since it spoke)
  const hm = sim.heartmound, nav = sim.nav;
  const s = nav.nearest(hm.x, hm.y + 0.3, hm.z, 3), t = nav.nearest(sim.signalStand.x, sim.signalStand.y + 0.3, sim.signalStand.z, 3);
  if (nav.compVersion !== nav.version) nav.labelComponents(); // at most once a second, and only during the arc
  const conn = s >= 0 && t >= 0 ? nav.connectivity(s, t) : 0;
  if (conn === 2) { sim.flags.sleeperReached = true; st.sealed = 0; }
  if (sim.flags.sleeperReached && sim.stats.voxelsFilled - sim.flags.filledAtArc > 40) {
    const cut = s >= 0 && conn === 0;
    st.sealed = cut ? st.sealed + dt : 0;
    if (st.sealed === dt) sim.events.emit('hint', 'The way to the Sleeper is closed. If it stays closed, the chorus will forget the sound.');
    if (st.sealed >= SILENCE_SECONDS) return silence(sim);
  }
}

function answer(sim, gathered) {
  sim.flags.ending = 'answer'; sim.flags.endingAt = sim.time;
  const names = gathered.map((c) => c.name);
  sim.chronicle(`${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} answered the Sleeper together, through the spire, in one voice.`, 'mystery', gathered.map((c) => c.id), sim.layout.signal);
  sim.chronicle('The Sleeper answered back. The nine-beat call became a conversation: slow, patient, and full of names.', 'mystery', [], sim.layout.signal);
  for (const c of sim.creatures) if (c.alive) {
    c.needs.coherence = 1; c.belief.call += 0.5; c.belief.self += 0.4;
    remember(sim, c, gathered.includes(c) ? 'We spoke to the Sleeper and it spoke back. It knows every one of our names.' : 'Far away, the others spoke to the Sleeper. I felt it answer, even here.', 'mystery', 3);
  }
  learn(sim, gathered[0], 'answered', 'The Sleeper is one of us — the first, and the largest. It has been waiting for a chorus loud enough to hear.');
  // the Sleeper gives the colony a child of its own
  const g = randomGenome(sim.rng, 'weaver');
  g.signalAdapt = 1; g.glowHue = 0.9; g.mutation = 'sleeperborn';
  const p = sim.standNear(sim.signalStand.x + 0.8, sim.signalStand.y + 0.5, sim.signalStand.z) || { ...sim.signalStand };
  const child = createCreature(sim, g, makeName(sim.rng), p, { traits: ['echoBorn', 'deepListener'], generation: 0, scale: 0.6, needs: { charge: 0.8, saturation: 0.8, coherence: 1, integrity: 1 } });
  child.knowledge = [...sim.colonyKnowledge];
  for (const c of gathered) { relation(child, c.id).res = 0.5; relation(c, child.id).res = 0.5; }
  remember(sim, child, 'Before I had a shell, I was a sound in the Sleeper. I remember all of you from the inside.', 'echo', 4);
  sim.creatures.push(child); sim.stats.births++;
  sim.chronicle(`${child.name} uncurled from a fold of the Sleeper's body: a kin no brood made. It already knows the colony's names.`, 'birth', [child.id], p);
  sim.events.emit('birth', child);
  sim.tension = 0;
  sim.events.emit('ending', { kind: 'answer', names, child });
}

function silence(sim) {
  sim.flags.ending = 'silence'; sim.flags.endingAt = sim.time;
  sim.chronicle('The chorus sealed the Sleeper away. Resin and stone closed over the last passage.', 'mystery', [], sim.layout.signal);
  sim.chronicle('For the first time since waking, the Signal stopped. The silence was enormous.', 'mystery');
  for (const c of sim.creatures) if (c.alive) {
    c.belief.call -= 0.6; c.belief.warning += 0.4; c.drift = Math.min(1, c.drift + 0.15);
    remember(sim, c, 'We closed the stone over it. The pulse I had felt my whole life is gone, and my thoughts are suddenly my own.', 'mystery', 3);
  }
  sim.tension = Math.max(0, sim.tension - 0.3);
  sim.events.emit('ending', { kind: 'silence' });
}
