// Starting numbers by the Leader from Juno's plan (#25). Juno corrects these after measuring.
export const METRICS = { trot: 9, charge: 18, turnRadiusCharge: 7, turnRadiusDrift: 3, stopDistance: 4, leapHeight: 2.2, leapDistTrot: 6, leapDistCharge: 12, radius: .9, height: 1.8, stepUp: .4, maxSlope: 45, aisle: 6, corner: 10, slope: 45 };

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
