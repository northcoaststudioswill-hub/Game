/**
 * What the Low Water sounds like, through the plaza's own soundscape (sound/scape.js): water lapping along whichever
 * quay is nearest, more of it where the lock or the wheel is running; the furnace breathing; the wheel, once it goes;
 * and, up on the lane, nineteen clocks, when somebody has wound them.
 */
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** What is underfoot: planks on the bridge and by the wheel, flags along the lock and on the stairs, setts elsewhere. */
export function lowSurface(x, z, wet) { const u = -x; if (u < 56 || (u < 58 && z > 9.2 && z < 14.4)) return ['stepWood', wet]; if (z > 14 || (u < 72 && z > 4.6) || (u < 71.5 && z < -4.6 && u > 64) || (u > 93 && z < 4.2 && z > -9.5)) return ['stepSlab', wet]; return ['stepCobble', Math.max(wet, z > -8.2 && u > 71 ? 0.22 : 0)]; }

export function lowBeds(A, G, out) {
  const Q = G.world?.quarter, E = A.ear; if (!Q || E.x > -22 || E.x < -500 || A.S.room) { for (const k of ['lap', 'race', 'forge', 'wheel']) if (A.beds[k]) A.bed(k, 'lap', 0); return; }
  const u = -E.x, zc = clamp(E.z, 1, 16), uc = clamp(u, 70, 86), basin = { x: -uc, z: zc }, canal = { x: -51.4, z: E.z }, near = Math.hypot(basin.x - E.x, basin.z - E.z) < Math.hypot(canal.x - E.x, 0) ? basin : canal;
  const w = A.place(near.x, near.z, 4.5, 0.9), t = A.S.ctx.currentTime;
  A.bed('lap', 'lap', 0.34 * w.g * (0.75 + 0.25 * Math.sin(t * 0.23)) * out, { pan: w.pan * 0.7, lp: w.lp || 9000, tc: 0.6 });
  const pour = Q.pour ? { x: -63.4, z: 11.8, k: 0.7 } : Q.running ? { x: -81.2, z: 14, k: 0.42 } : null, p = pour && A.place(pour.x, pour.z, 6); A.bed('race', 'rainStone', p ? pour.k * p.g * out : 0, { pan: p?.pan || 0, lp: 1500, rate: 0.55, tc: 0.7 });
  const f = A.place(-101, 9.2, 5); A.bed('forge', 'fire', 0.75 * f.g * (Q.fire || 0) * out, { pan: f.pan, lp: f.lp || 2600, rate: 0.55, tc: 0.6 });
  const s = A.place(-81.2, 17, 5); A.bed('wheel', 'gears', Q.running ? 0.34 * s.g * out : 0, { pan: s.pan, rate: 0.32, lp: 1100, tc: 0.8 });
}
/** Nineteen clocks that have never agreed about anything since; a drip under the arches; the wheel's slow knock. */
export function lowEvents(A, dt, G, now) {
  const Q = G.world?.quarter, E = A.ear; if (!Q || E.x > -56 || E.x < -500 || A.S.room) return; const N = (A.next.low ||= { tick: 0, drip: 2, knock: 1 }), names = G.campaign?.S.names;
  if ((names === 'said' || names === 'sent') && (N.tick -= dt) < 0) { const all = names === 'said'; N.tick = all ? 0.09 + Math.random() * 0.16 : 0.62; const a = all ? Math.random() * 5 - 2.5 : 0; A.at(Math.random() < 0.5 ? 'heartTick' : 'heartTock', -94.6 + a, -16, { gain: 0.085, ref: 4.5, rate: all ? 1.5 + Math.random() * 0.9 : 1.8 }); }
  if ((N.drip -= dt) < 0) { N.drip = 1.5 + Math.random() * 5; A.at('drip', -(73 + Math.random() * 18), -8.6, { gain: 0.2, ref: 4, rate: 0.7 + Math.random() * 0.5 }); }
  if (Q.running && (N.knock -= dt) < 0) { N.knock = 1.86; A.at('stepWood', -81.2, 16.6, { gain: 0.5, ref: 6, rate: 0.45, t: now + 0.02 }); }
}
