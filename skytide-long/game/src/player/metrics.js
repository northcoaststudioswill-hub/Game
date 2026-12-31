// Movement tuning (TUNE) and the numbers level design builds from (METRICS). Owned by Juno.
// METRICS is simulated from TUNE with the same gravity function the player uses, so it cannot drift from the real controller.
export const TUNE = {
  radius: 0.45, height: 1.5,
  run: 9.5, accel: 105, turnAccel: 150, brake: 75,          // m/s, m/s^2
  airAccel: 52, airBrake: 9, overDragGround: 15, overDragAir: 2.5, maxH: 24,
  gUp: 36, gCut: 88, gDown: 44, apexV: 2.6, apexMul: 0.52, maxFall: 31,
  jumpV: 14.8, airJumpV: 12.6, longV: 11.6, longH: 16.5,
  coyote: 0.1, buffer: 0.13,
  wallSlide: 4.5, wallJumpV: 13.6, wallJumpH: 10.5,
  slideH: 13, slideDrag: 7,
  ringV: 16.8, ringH: 11, perfectV: 23.5,
  zipRange: 11, zipCone: 0.61, missRange: 9, clapperV: 130, zipV: 95, zipVMiss: 58, popV: 8.5, popH: 12, hang: 1.2,
  slamV: 38, slamWind: 0.1, slamBounce: 11.5, slamBounceMax: 15.5, slamHold: 2.6,
  slopeMin: 0.64, step: 0.35, snap: 0.35, mantle: 0.75,
};
// Vertical acceleration for the current vertical speed. held = jump held or an uncuttable launch.
export function gravity(vy, held, T = TUNE) {
  if (vy > T.apexV) return held ? T.gUp : T.gCut;
  if (vy > -T.apexV) return T.gUp * (held ? T.apexMul : 1);
  return T.gDown;
}
// Flight from launch until falling back to `landY`; airJump = fire the air jump at the apex.
export function flight(v0, hSpeed, { landY = 0, airJump = false, held = true } = {}) {
  let y = 0, vy = v0, x = 0, t = 0, top = 0, used = !airJump; const dt = 1 / 180;
  while (t < 10) { if (!used && vy <= -TUNE.apexV * 0.6) { vy = TUNE.airJumpV; used = true; } vy = Math.max(-TUNE.maxFall, vy - gravity(vy, held) * dt); y += vy * dt; x += hSpeed * dt; t += dt; top = Math.max(top, y); if (vy < 0 && y <= landY && used) break; }
  return { height: top, dist: x, time: t };
}
export const launchSpeed = h => { let lo = 0, hi = 80; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; flight(m, 0).height < h ? lo = m : hi = m; } return lo; };
const r1 = v => Math.round(v * 10) / 10, T = TUNE;
const J = flight(T.jumpV, T.run), D = flight(T.jumpV, T.run, { airJump: true }), L = flight(T.longV, T.longH), LD = flight(T.longV, T.longH, { airJump: true });
export const METRICS = {
  radius: T.radius, height: T.height, runSpeed: T.run, stepHeight: T.step, maxSlopeDeg: Math.round(Math.acos(T.slopeMin) * 180 / Math.PI),
  jumpHeight: r1(J.height), tapJumpHeight: r1(flight(T.jumpV, 0, { held: false }).height), doubleJumpHeight: r1(D.height),
  mantle: T.mantle,                                         // extra ledge height forgiven on top of any jump
  jumpDist: r1(J.dist), doubleJumpDist: r1(D.dist), longJumpDist: r1(L.dist), longDoubleDist: r1(LD.dist), longJumpHeight: r1(L.height),
  zipRange: T.zipRange, missZipDist: T.missRange,
  ringHeight: r1(flight(T.ringV, 0).height), ringDist: r1(flight(T.ringV, T.ringH).dist), perfectHeight: r1(flight(T.perfectV, 0).height),
  slamBounceHeight: r1(flight(T.slamBounce + 1.7, 0).height), slamBounceHeldMax: r1(flight(T.slamBounceMax + T.slamHold, 0).height),
  wallJumpHeight: r1(flight(T.wallJumpV, 0).height),
  // comfortable design numbers for a first-time player
  easyStep: 2, easyGap: 5, mediumGap: 7, doubleGap: 10.5, longGap: 10.5, chainSpacing: 8, minPlatform: 2.5,
};
