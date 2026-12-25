// Makes any saved file safe to use: old ones, half-written ones, ones from a newer copy with things this one has never heard of.
import { FLOORS, SEATS, MASTERS, TECHS, LESSONS, MUTATIONS, DEEP, DIFFS, BLADES } from './data.js';
import { ROOMS, DOORS, rooms } from './run.js';
import { mendWide } from './widerun.js';
import { mendRivals } from './widerivals.js';
import { mend as mendGrow } from './growth.js'; // which also adds its mutations to the tables, so this comes before MUT
import { mendTide, MAXTIDE } from './tides.js';
import { mendMast } from './forge.js';
import { mendRoad, mendRoadLed } from './road.js';
import { mend as mendKid } from './kid.js';
import { mend as mendTale } from './tale.js';
import { mend as mendShip } from './shipmarks.js';
import { mendUp, mendUpLed } from './upper.js';
import { mend as mendPace, mendQ } from './pacefolk.js';
import { mend as mendLiveLed, mendLive } from './liverules.js';
import { TOP as HARDEST } from './hardhand.js';
const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : null),
  num = (v, d, a = -1e9, b = 1e9) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d),
  only = (L, T) => [...new Set((Array.isArray(L) ? L : []).filter((k) => Object.hasOwn(T, k)))],
  pick = (o, T) => Object.fromEntries(Object.entries(obj(o) || {}).filter(([k, v]) => Object.hasOwn(T, k) && v));
const MUT = Object.fromEntries([...MUTATIONS, ...DEEP].map((m) => [m.id, 1]));
const counts = (o) => Object.fromEntries(Object.entries(obj(o) || {}).filter(([, v]) => Number.isFinite(v)));
// a run in progress, or null when there is nothing left worth continuing
export function mendRun(r) {
  if (!obj(r)) return null;
  r.floor = num(r.floor, 0, 0, FLOORS.length - 1) | 0;
  mendWide(r);
  r.room = num(r.room, 0, 0, rooms(r)) | 0;
  // the first version had two rooms a floor, no routes and one master to a seat
  if (r.v !== 2) {
    r.v = 2;
    r.door = 'hunt';
    r.pooled = 0;
    if (r.floor < 4 && r.room >= 2) r.room = ROOMS;
  }
  if (!DIFFS[r.diff]) r.diff = 'swim';
  if (!Object.hasOwn(DOORS, r.door)) r.door = 'hunt';
  if (!Array.isArray(r.seats) || r.seats.length !== SEATS.length || r.seats.some((k) => !Object.hasOwn(MASTERS, k)))
    r.seats = FLOORS.map((f) => f.master);
  r.eaten = only(r.eaten, MASTERS);
  r.spared = only(r.spared, MASTERS);
  r.met = Array.isArray(r.met) ? r.met : [];
  for (const k of ['deaths', 'time', 'fell', 'picks']) r[k] = num(r[k], 0, 0);
  if (!Object.hasOwn(BLADES, r.blade)) r.blade = 'drowned';
  r.deeds = counts(r.deeds);
  if (r.below) return null; // you cannot be half way down: the step is still open, and it remembers how far you got
  r.after = r.after ? 1 : 0;
  if (r.road) {
    r.road = mendRoad(r.road);
    if (!r.road) return null;
    r.after = 1;
    r.floor = Math.min(3, r.floor);
  }
  if (r.upper && !r.road) {
    // above the chair
    r.upper = mendUp(r.upper);
    if (r.upper) r.floor = 4;
  } else delete r.upper;
  r.tide = num(r.tide, 0, 0, MAXTIDE) | 0;
  r.spec = (Array.isArray(r.spec) ? r.spec : []).filter((k) => Object.hasOwn(DOORS, k));
  r.help = (Array.isArray(r.help) ? r.help : []).filter((k) => typeof k === 'string');
  if (r.red && !Array.isArray(r.red)) r.red = [];
  r.kid = obj(r.kid) || undefined;
  mendLive(r);
  mendQ(r);
  if (!obj(r.owed) || !Array.isArray(r.owed.help)) r.owed = null;
  const p = obj(r.p);
  r.p = p;
  if (p) {
    p.max = num(p.max, 100, 1);
    p.hp = num(p.hp, p.max, 1, p.max);
    p.meterMax = num(p.meterMax, 3, 1, 9);
    p.meter = num(p.meter, 1, 0, 9);
    p.techs = only(p.techs, TECHS);
    if (!p.techs.includes('cut')) p.techs.unshift('cut');
    if (!p.techs.includes(p.tech)) p.tech = p.techs[p.techs.length - 1];
    p.mut = pick(p.mut, MUT);
    p.lesson = pick(p.lesson, LESSONS);
    p.perk = counts(p.perk);
    if (!Object.hasOwn(BLADES, p.blade)) p.blade = r.blade;
    for (const k of ['whet', 'ate', 'arts', 'curse', 'saved']) p[k] = num(p[k], 0, k === 'whet' || k === 'curse' ? -5 : 0);
  }
  return r;
}
export function mendLedger(l) {
  l = obj(l) || {};
  const blades = only(l.blades, BLADES);
  if (!blades.includes('drowned')) blades.unshift('drowned');
  const m = {};
  for (const [k, v] of Object.entries(obj(l.m) || {}))
    if (obj(v)) m[k] = { ...v, ate: num(v.ate, 0, 0), spared: num(v.spared, 0, 0) };
  const grow = mendGrow(l.grow);
  return {
    ...l,
    ...(l.grow ? { grow: grow || undefined } : {}),
    blades,
    blade: blades.includes(l.blade) ? l.blade : 'drowned',
    m,
    deeds: counts(l.deeds),
    tide: mendTide(l.tide),
    ...(l.road ? { road: mendRoadLed(l.road) } : {}),
    mast: mendMast(l.mast),
    ship: mendShip(l.ship),
    ...(l.kid ? { kid: mendKid(l.kid) } : {}),
    ...(l.wide ? { wide: { seen: {}, ...(obj(l.wide) || {}), riv: mendRivals((obj(l.wide) || {}).riv) } } : {}),
    ...(l.tale ? { tale: mendTale(l.tale) || undefined } : {}),
    ...(l.upper ? { upper: mendUpLed(l.upper) } : {}),
    ...(l.hardW !== undefined ? { hardW: num(l.hardW, 0, 0, HARDEST) } : {}), // how much of a name you have (hardhand.js)
    ...(l.pacemet ? { pacemet: mendPace(l.pacemet) } : {}),
    ...(l.live ? { live: mendLiveLed(l.live) || undefined } : {}),
  };
}
