// The numbers of the arm and the two. TUNE drives, METRICS is what was measured with it (tools/test-duo.mjs). Owned by Juno.
export const TUNE = {
  slope: 50, radius: .42, tall: [1.35, 2.05], step: .55,
  run: 8, accel: 60, friction: 46, airSteer: 17, g: 24, dive: 1.9, hop: 9.2, mantle: 2.3, maxFall: 30,
  rest: 6.5, hard: 10.5, pull: 13,                                  // the arm between two who hold nothing
  wind: 1.25, v0: 7, v1: 21, r0: 2.6, r1: 4.9, rise: 2.5,             // swing: seconds to full, speed, radius, height
  t0: 9, t1: 23, wait: .34, bend: 2.6, el0: .5, el1: .46, yank: 6.2,                  // the throw: patience, how far it turns towards the stick, elevation
  tug: 1.2, shot0: 13, shot1: 15, sail: 5, glide: 6, soar: 2.9, soarGlide: 13.5, near: 2.3,
};
// measured 01:24 with test-duo.mjs and duo-ledge.mjs: throw[seconds held] = [metres far, metres high]
export const METRICS = { run: 8, armRest: 2, armMax: 10, radius: .42, height: 2.05, hop: 1.8, step: .5, mantle: 2.3, throw: { .3: [8, 1.6], .6: [12, 3.1], .9: [17, 5.2], 1.2: [23, 9.5], 2: [30, 10] }, easy: 4.5, normal: 9, hard: 12 };
