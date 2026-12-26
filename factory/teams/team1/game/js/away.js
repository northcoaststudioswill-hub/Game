// What happened while nobody was looking. Pure functions of the clock: no scene, no G, no randomness.
// Used on load for your own base and husks, and on read for everyone else's.
export const HUSK_SPEED = 1.2;           // m/s
export const MAX_FUEL = 100;
const HOUR = 3600e3, DECAY = 10, OFFLINE_BREAKS = 4;   // hp per hour once the fuel is out; pieces one husk breaks before it sits down

export const HP = { hearth: 400, wall: 100, door: 80, floor: 80, roof: 80, bench: 60, spikes: 60, lantern: 40 };
export const NAMES = { wall: 'a hull plate', door: 'the bulkhead door', floor: 'a deck plate', roof: 'a roof panel', bench: 'the workbench', spikes: 'a shock post', lantern: 'a floodlight' };

export const fuelRate = (base) => 6 + 0.35 * base.pieces.length;                       // per hour
export const fuelAt = (base, t) => Math.max(0, base.fuel - Math.max(0, t - base.at) / HOUR * fuelRate(base));
export const fuelEnds = (base) => base.at + base.fuel / fuelRate(base) * HOUR;
export const huskTravel = (h) => Math.max(0, Math.hypot(h.x1 - h.x0, h.z1 - h.z0) - 3) / HUSK_SPEED * 1000;
export const huskArrives = (h) => h.t0 + huskTravel(h);
export function huskAt(h, t) {
  const d = Math.hypot(h.x1 - h.x0, h.z1 - h.z0) || 1, m = Math.min(Math.max(0, t - h.t0) / 1000 * HUSK_SPEED, Math.max(0, d - 3));
  return { x: h.x0 + (h.x1 - h.x0) * m / d, z: h.z0 + (h.z1 - h.z0) * m / d, yaw: Math.atan2(h.x1 - h.x0, h.z1 - h.z0), arrived: t >= huskArrives(h) };
}

// Moves base and husks from base.at to `to`. Returns new objects and a list of {t, s} lines, oldest first.
export function elapse(base, husks, to, killed = {}) {
  const log = [];
  husks = husks.map((h) => ({ ...h })).filter((h) => {
    const k = killed[h.id]; if (!k) return true;
    log.push({ t: k.t, s: `${k.name} put your body down and kept most of what it carried` }); return false;
  });
  if (!base) return { base, husks, log: log.sort((a, b) => a.t - b.t) };
  const from = base.at, out = fuelEnds(base);
  let pieces = base.pieces.map((p) => ({ ...p }));
  if (out < to && base.fuel > 0) log.push({ t: out, s: 'The reactor burned its last fuel' });
  const events = [];
  for (const h of husks) {
    const arrive = huskArrives(h);
    if (arrive > from && arrive < to) log.push({ t: arrive, s: 'Your body reached the reactor and let itself in' });
    const posts = pieces.filter((p) => p.k === 'spikes').length, sits = Math.max(1, OFFLINE_BREAKS - posts) - (h.broke || 0);   // shock posts wear it down
    if (arrive > from && arrive < to && posts) h.hp = Math.max(8, h.hp - 14 * posts);
    for (let i = 1; i <= sits; i++) { const t = Math.max(arrive, from) + i * HOUR; if (t < to) events.push({ t, h, last: i === sits }); }
  }
  events.sort((a, b) => a.t - b.t);
  const fallen = (t) => {                                    // time decay up to t
    const dry = Math.max(0, t - Math.max(out, from)) / HOUR * DECAY;
    pieces = pieces.filter((p) => { if (p.hp - dry > 0) return true; log.push({ t: Math.max(out, from) + p.hp / DECAY * HOUR, s: cap(NAMES[p.k]) + ' came down in the salt wind' }); return false; });
  };
  for (const e of events) {
    fallen(e.t); e.h.broke = (e.h.broke || 0) + 1;
    const near = pieces.filter((p) => p.k !== 'floor').sort((a, b) => Math.hypot(a.x - e.h.x0, a.z - e.h.z0) - Math.hypot(b.x - e.h.x0, b.z - e.h.z0) || a.i - b.i)[0];
    if (near) { pieces = pieces.filter((p) => p !== near); log.push({ t: e.t, s: 'It broke ' + NAMES[near.k] }); }
    if (e.last || !near) { if (!e.h.sat) log.push({ t: e.t + 1, s: 'It sat down at your reactor to wait for you' }); e.h.sat = 1; }
  }
  fallen(to);
  const dry = Math.max(0, to - Math.max(out, from)) / HOUR * DECAY;
  for (const p of pieces) p.hp -= dry;
  log.sort((a, b) => a.t - b.t);
  return { base: { ...base, fuel: fuelAt(base, to), at: to, pieces }, husks, log };
}
export const LABEL = { wall: 'Hull plate', door: 'Bulkhead door', floor: 'Deck', roof: 'Roof panel', bench: 'Workbench', spikes: 'Shock post', lantern: 'Floodlight' };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
