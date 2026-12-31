/* PLAYER: what his body does in the air and on the walls. Plain key poses for whichever body he has, used only until the animator has
   made a real one of the same name (people.hasPose). A movement with several keys is cut by k, how far through it he is. The channels
   are in people/poses.js: forward is positive for arms and thighs. */
const K = {
  vault_1: { spineX: 0.6, headX: -0.25, sLX: 1.15, eL: 0.15, sLZ: 0.1, sRX: 0.5, eR: 1.3, sRZ: 0.35, tL: 1.2, kL: 1.7, tR: -0.45, kR: 0.5, hipY: 0.02 },
  vault_2: { spineX: 0.5, spineY: -0.35, roll: -0.42, sLX: 0.55, eL: 0.05, sLZ: 0.35, sRX: 0.1, sRZ: 1.15, eR: 0.5, tL: 1.55, kL: 1.35, tR: 1.25, kR: 1.5, tRZ: 0.35, hipY: 0.06 },
  vault_3: { spineX: 0.22, sLX: -0.35, eL: 0.5, sLZ: 0.55, sRX: 0.75, eR: 0.7, sRZ: 0.55, tL: 0.95, kL: 0.35, tR: -0.35, kR: 0.8, hipY: -0.02 },
  mantle_1: { spineX: 0.05, headX: -0.5, sLX: 2.75, sRX: 2.75, eL: 0.25, eR: 0.25, sLZ: 0.12, sRZ: 0.12, tL: 0.7, kL: 1.1, tR: 0.05, kR: 0.5 },
  mantle_2: { spineX: 0.45, headX: -0.2, sLX: 1.35, sRX: 1.35, eL: 1.75, eR: 1.75, sLZ: 0.45, sRZ: 0.45, tL: 1.5, kL: 2, tR: 0.05, kR: 0.45 },
  mantle_3: { spineX: 0.95, headX: -0.35, sLX: 0.9, sRX: 0.8, eL: 0.2, eR: 0.25, sLZ: 0.2, sRZ: 0.2, tL: 1.75, kL: 2.1, tR: 0.25, kR: 0.7, hipY: -0.3 },
  leap: { spineX: 0.3, headX: 0.05, tL: 1.25, kL: 0.75, tR: -0.75, kR: 0.55, sLX: -0.7, eL: 0.9, sLZ: 0.35, sRX: 1.3, eR: 0.7, sRZ: 0.3, hipY: 0 },
  hang: { headX: -0.45, spineX: -0.04, sLX: 2.98, sRX: 2.98, eL: 0.1, eR: 0.1, sLZ: 0.1, sRZ: 0.1, tL: 0.22, kL: 0.4, tR: 0.05, kR: 0.65 },
  lower_1: { spineX: 0.9, headX: 0.1, sLX: 0.9, sRX: 0.9, eL: 0.2, eR: 0.2, sLZ: 0.2, sRZ: 0.2, tL: 1.4, kL: 2, tR: 0.7, kR: 1.9, hipY: -0.42 },
  lower_2: { spineX: 0.5, sLX: 1.9, sRX: 1.9, eL: 1.2, eR: 1.2, sLZ: 0.3, sRZ: 0.3, tL: 0.8, kL: 1.4, tR: 0.2, kR: 0.8 },
  land: { hipY: -0.17, spineX: 0.38, headX: -0.1, tL: 0.85, kL: 1.15, tR: 0.45, kR: 1.05, sLX: 0.5, sRX: 0.1, sLZ: 0.45, sRZ: 0.45, eL: 0.6, eR: 0.6 },
  land_hard: { hipY: -0.5, spineX: 0.85, headX: -0.35, tL: 1.55, kL: 2.05, tR: 0.6, kR: 2, sRX: 1.05, eR: 0.05, sRZ: 0.05, sLX: -0.6, sLZ: 0.75, eL: 0.4 },
  roll: { hipY: -0.42, spineX: 1.25, headX: 0.7, tL: 2, kL: 2.3, tR: 1.7, kR: 2.2, sLX: 1.1, sRX: 1.1, eL: 1.5, eR: 1.5 },
  skid: { hipRX: -0.2, hipY: -0.13, spineX: 0.02, tL: 0.85, kL: 0.12, tR: -0.05, kR: 0.95, sLX: -0.3, sRX: 0.9, eL: 0.7, eR: 0.9, sLZ: 0.45, sRZ: 0.3 },
  aside_l: { hipY: -0.15, roll: -0.16, spineX: 0.2, spineY: -0.3, tL: 0.35, tLZ: 0.6, kL: 0.4, tR: 0.1, tRZ: 0.35, kR: 0.7, sLX: 0.9, sRX: 0.9, eL: 1.9, eR: 1.9, sLZ: 0.3, sRZ: 0.3 },
  aside_r: { hipY: -0.15, roll: 0.16, spineX: 0.2, spineY: 0.3, tR: 0.35, tRZ: 0.6, kR: 0.4, tL: 0.1, tLZ: 0.35, kL: 0.7, sLX: 0.9, sRX: 0.9, eL: 1.9, eR: 1.9, sLZ: 0.3, sRZ: 0.3 },
  aside_b: { hipY: -0.12, hipRX: -0.12, spineX: 0.12, tL: 0.6, kL: 0.35, tR: -0.55, kR: 0.5, sLX: 1, sRX: 0.85, eL: 1.8, eR: 2, sLZ: 0.25, sRZ: 0.25 },
  ladder_slide: { spineX: -0.02, headX: 0.35, sLX: 1.75, sRX: 1.75, eL: 0.55, eR: 0.55, tL: 0.55, kL: 0.75, tR: 0.5, kR: 0.7, tLZ: 0.12, tRZ: 0.12 },
  edge: { hipRX: -0.03, spineX: -0.03, headX: 0.42, sLX: -0.12, sRX: -0.12, sLZ: 0.42, sRZ: 0.42, eL: 0.12, eR: 0.12, tL: 0.03, tR: -0.03, kL: 0.06, kR: 0.06 },
  teeter: { hipRX: -0.14, spineX: 0.3, headX: 0.35, sLX: 1.3, sRX: -0.7, sLZ: 0.9, sRZ: 1, eL: 0.3, eR: 0.3, tL: 0.1, kL: 0.3, tR: -0.12, kR: 0.15, hipY: -0.04 }
};
const KEYS = { vault: ['vault_1', 0.3, 'vault_2', 0.72, 'vault_3'], mantle: ['mantle_1', 0.36, 'mantle_2', 0.6, 'mantle_3', 0.92, 'idle'], lower: ['lower_1', 0.45, 'lower_2', 0.75, 'hang'] };
/* A sculpted body (people/core) does these by itself, once, for as long as we say, and leans of its own accord. Ours are for what it has no name for */
const REAL = { skid: 'stop', about: 'turn', edge: 'ledge', aside_b: 'back', sprint: 'run' }, PLAIN = { about: 'skid', sprint: 'run' }, ONCE = { vault: 1, mantle: 1, roll: 1, land: 1, land_hard: 1, stop: 1, turn: 1, back: 1 };
/* strike(name, over, k, lasts): the animator's movement if there is one, else the right key of ours for k, how far through it he is */
export function makePoses(people) {
  const mine = new Set(['idle', 'walk', 'run', 'sprint', 'guard', 'climb', 'fall', 'crouch', 'about', 'stop', 'turn', 'ledge', 'back']), opt = { over: 0.1, hold: 0 }, whole = {}; let now = 'idle', left = 0, next = 'idle', ours = false, fig = null, real = false;
  for (const n in KEYS) { mine.add(n); whole[n] = people.hasPose(n); } for (const n in K) { mine.add(n); if (!people.hasPose(n)) people.addPose(n, K[n]); }
  return {
    get real() { return real; }, get now() { return now; },
    /* somebody else may put him in a pose too (a blow, a scene). We are told, so that the legs do not talk over it */
    watch(f) { fig = f; real = !!f.settle; const inner = f.pose; now = 'idle'; left = 0; f.pose = (n, o) => { const r = inner(n, o); if (!ours) { const d = people.POSE && people.POSE[n]; now = n; left = o && o.hold || d && d.dur || 0; next = o && o.then || d && d.next || 'idle'; } return r; }; },
    /* once a step: may the legs choose? */
    free(dt) { if (left > 0 && (left -= dt) <= 0) now = next; return mine.has(now); },
    strike(name, over = 0.1, k = 0, lasts = 0) {
      let n = (real ? REAL : PLAIN)[name] || name; const q = KEYS[n]; if (q && !whole[n]) { let key = q[0]; for (let i = 1; i < q.length; i += 2) if (k >= q[i]) key = q[i + 1]; n = key; }
      if (now === n) return; opt.over = over; opt.hold = real && ONCE[n] ? lasts : 0; ours = true; fig.pose(n, opt); ours = false; now = n; left = 0;
    }
  };
}
