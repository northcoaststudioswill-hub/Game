// ---------------------------------------------------------------- graphics tick: fixtures, room light, Harbor air, impacts
let shadowSweep = 0;
function gfxTick(dt) {
  fixTick(dt); roomTint(dt); atmoTick(dt); fxTick(dt); worldTick(dt);
  if (renderer.shadowMap.enabled && (shadowSweep -= dt) <= 0) { shadowSweep = 3; shadowPass(); }
}
