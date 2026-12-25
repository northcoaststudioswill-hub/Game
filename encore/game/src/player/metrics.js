// The bull's tuning (TUNE) and the numbers floors are drawn from (METRICS). METRICS is computed with the controller's own rules. Owned by Juno.
export const TUNE = {
  radius: .95, height: 1.75, nose: .6, tail: .35, noseR: .72,        // body capsule plus a head sphere in front
  trot: 9, trotAccel: 34, brake: 42, turnTrot: 8.5,                  // rad/s
  charge: 18, chargeKick: 1.2, chargeAccel: 10.5, coast: 7, turnCharge: 2.65, rampSpeed: 4, maxSpeed: 25,
  tap: .2, buttTime: .26, buttSpeed: 9.5, buttCool: .2, kickTime: .42,
  driftMin: 5.5, driftYaw: 6.5, driftGrip: 4.9, driftDrag: 3.2, driftSlip: 1.15, boostMin: 3, boostMax: 8, boostFull: .8,
  skidBrake: 44, clonkTime: .4, clonkBack: 6.5,
  gUp: 33, gDown: 43, apexV: 2.4, apexMul: .6, maxFall: 30, leapV: 13, leapMinH: 5.5, airAccel: 15, airTurn: 2.4,
  stompWind: .1, stompV: 36, stompR: 3.4,
  coyote: .1, buffer: .14, slopeMin: .7, step: .42, snap: .42, mantle: .7,
  smashSpeed: { light: .3, medium: 1.1, heavy: 2.2 }, smashRamp: { light: .011, medium: .05, heavy: .13 }, rampHold: 1.6, rampFade: .09,
};
const T = TUNE;
export const gravity = vy => vy > T.apexV ? T.gUp : vy > -T.apexV ? T.gUp * T.apexMul : T.gDown;
export function flight(v0, h, landY = 0) { let y = 0, vy = v0, x = 0, t = 0, top = 0; const dt = 1 / 240; while (t < 9) { vy = Math.max(-T.maxFall, vy - gravity(vy) * dt); y += vy * dt; x += h * dt; t += dt; top = Math.max(top, y); if (vy < 0 && y <= landY) break; } return { height: top, dist: x, time: t }; }
export const launchSpeed = h => { let lo = 0, hi = 60; for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; flight(m, 0).height < h ? lo = m : hi = m; } return lo; };
const r1 = v => Math.round(v * 10) / 10, run = (v0, v1, a) => (v1 * v1 - v0 * v0) / (2 * a);
export const METRICS = {
  radius: T.radius, height: T.height, length: 2.6, trot: T.trot, charge: T.charge, rampageSpeed: T.charge + T.rampSpeed,
  turnRadiusTrot: r1(T.trot / T.turnTrot), turnRadiusCharge: r1(T.charge / T.turnCharge), turnRadiusDrift: 3,
  stopDistance: r1(run(0, T.charge, T.skidBrake)), runUpMedium: r1(run(T.trot + T.chargeKick, 11.5, T.chargeAccel) + .5), runUpHeavy: r1(run(T.trot + T.chargeKick, 16, T.chargeAccel) + 1), runUpFull: r1(run(T.trot + T.chargeKick, 18, T.chargeAccel) + 1),
  leapHeight: r1(flight(T.leapV, 0).height), leapDistStand: 7 /* measured: he gathers speed in the air */, leapDistTrot: r1(flight(T.leapV, T.trot).dist), leapDistCharge: r1(flight(T.leapV, T.charge).dist),
  mantle: T.mantle, stepUp: T.step, maxSlope: Math.round(Math.acos(T.slopeMin) * 57.2958), slope: 45, stompRadius: T.stompR,
  // what to draw with
  easyStep: 1.6, maxStep: 2.2, easyGap: 3, trotGap: 5, chargeGap: 10, aisle: 6, corner: 10, doorway: 4, ceiling: 5, minLedge: 3,
};
