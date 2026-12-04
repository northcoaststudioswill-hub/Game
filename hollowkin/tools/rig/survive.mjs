// Unattended colony: one Maw placed, nothing else. usage: node survive.mjs <minutes> <worldSeed> [storyteller]
// AI randomness is seeded by seedrand.mjs (RSEED env, default 7), but nav relabelling is throttled by
// wall-clock time, so repeat runs are close, not identical.
import './seedrand.mjs';
import { Sim } from '../../src/sim/sim.js';
const mins = +process.argv[2] || 60;
const sim = new Sim({ seed: +(process.argv[3] || 1234), storyteller: process.argv[4] || 'deep' }); await sim.init();
const hm = sim.heartmound; if (!sim.placeStructure('maw', { x: hm.x + 4, y: hm.y, z: hm.z + 3 }).ok) sim.placeStructure('maw', { x: hm.x - 4, y: hm.y, z: hm.z + 2 });
const out = []; const deaths = {}; let tremors = 0; { const oc = sim.chronicle.bind(sim); sim.chronicle = (t, ...r) => { if (/^A tremor/.test(t)) tremors++; return oc(t, ...r); }; }
const dl = []; sim.events.on('death', (c) => { const k = c.causeOfDeath || c.cause || '?'; deaths[k] = (deaths[k] || 0) + 1; dl.push(`${(sim.time/60).toFixed(0)}${k[0]}`); });
const dump = []; for (let m = 1; m <= mins; m++) { for (let i = 0; i < 60 * 30; i++) sim.step(); if (m % 20 === 0) { out.push(`${m}m:${sim.livingCount()}`); if (process.env.V) { const st = sim.flags.init || {}; console.log(m, 'why', st.why, 'next', (st.next/60).toFixed(1), 'des', st.desId, 'site', st.siteId, 'stalls', st.stalls, 'fed', sim.creatures.filter(c=>c.alive).map(c=>Math.min(c.needs.charge,c.needs.saturation).toFixed(2)).join(','), 'alert', sim.alert > sim.time); } } }
const raids = sim.chron.filter((e) => e.text.startsWith('Grinding')).length;
const br = sim.structures.filter((s) => s.type === 'brood' || s.type === 'maw').map((s) => s.type[0] + ':' + s.state[0]).join('|'); console.log(out.join(' '), 'D', dl.join(','), 'brood', br || '-', 'raids', raids, 'deaths', JSON.stringify(deaths), 'births', sim.stats.births, 'esc', sim.stats.escapes || 0, 'ramps', sim.stats.rescueRamps || 0, 'end', sim.flags.ending || '-', 'swell', sim.flags.swell || 0, 'butt', sim.structures.filter((s) => s.type === 'buttress').map((s) => s.state[0]).join(''), 'grit', sim.heartmound.store.grit || 0, 'tremors', tremors);
