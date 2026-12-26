// SALT, the frozen numbers. TUNE drives the controller and the ground, METRICS is what everyone builds from. Owned by Juno.
export const TUNE = {
  radius: .4, height: 1.8,
  cruise: 12, carve: 6, overlean: 6, push: 9, glide: .5, brake: 16, maxSpeed: 32, walk: 4.2,          // m/s, m/s^2
  lateral: 40, turnLow: 5.5, drag: .5,                                                                    // turning radius = v^2 / lateral
  gUp: 27, gDown: 36, jumpV: 11.9, jumpRise: .8, airTurn: 1.5, airPush: 6, maxFall: 40, coyote: .13, buffer: .16, slope: 1.75, step: .55, mantle: 1,
  point: .5, minLoop: 6.5, loopWide: 11, closeAt: 2, minArea: 4, near: 13, loose: .7, maxLine: 700,
  hMax: 16, hR: 4, hFall: .85, stub: 1.2, riseTime: .85, dropTime: .9, cost: .16,
};
const T = TUNE, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// How high a loop shoots up: by its size and by the speed it was closed with. r = radius of a circle of the same area.
export const pillarHeight = (area, speed = 14) => { const r = Math.sqrt(area / Math.PI), size = r < T.hR ? T.hMax * (r / T.hR) ** 1.5 : T.hMax * (T.hR / r) ** T.hFall; return Math.max(T.stub, size * clamp((speed - 5) / 8, .1, 1)); };
export const pitDepth = area => { const r = Math.sqrt(area / Math.PI); return Math.min(9, 1.6 + r * .55, r * .9); };
const air = (v, h) => { let y = 0, vy = v, t = 0, top = 0; while (t < 9) { vy -= (vy > 0 ? T.gUp : T.gDown) / 240; y += vy / 240; t += 1 / 240; top = Math.max(top, y); if (y < h && vy < 0) break; } return { top, t }; }, r1 = v => Math.round(v * 10) / 10, J = air(T.jumpV, 0);
export const METRICS = {
  radius: T.radius, height: T.height, speedStart: 6, speedCruise: T.cruise, speedCarve: T.cruise + T.carve, speedMax: T.maxSpeed,
  turnRadius: { at8: r1(64 / T.lateral), at12: r1(144 / T.lateral), at17: r1(289 / T.lateral) }, tightestLoop: 3, usualLoop: 6, closeAt: T.closeAt, looseTime: T.loose,
  pillar: Object.fromEntries([3, 4, 6, 8, 12, 20, 30, 50].map(r => ['r' + r, r1(pillarHeight(Math.PI * r * r))])), pit: Object.fromEntries([3, 6, 12, 20].map(r => ['r' + r, r1(pitDepth(Math.PI * r * r))])),
  jump: r1(J.top), jumpDist12: r1(J.t * 12), jumpDist17: r1(J.t * 17), pillarJump: r1(air(T.jumpV + T.jumpRise * 16, 0).top), mantle: T.mantle, stepUp: T.step, maxSlopeDeg: Math.round(Math.atan(T.slope) * 57.3),
  // draw with: gaps and heights a first-time player makes
  easyGap: 6, gap: 10, easyLedge: 2.2, firstRaise: 6, hardRaise: 11,
};
