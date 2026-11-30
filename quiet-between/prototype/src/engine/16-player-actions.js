// ---------------------------------------------------------------- player actions
const ACTIONS = {
  jab: { dur: .32, hit: .11, dmg: 9, reach: 1.55, push: 2.5, up: .6 },
  cross: { dur: .36, hit: .13, dmg: 11, reach: 1.6, push: 3.5, up: .8 },
  knee: { dur: .5, hit: .2, dmg: 20, reach: 1.45, push: 7, up: 3.5 },
  shove: { dur: .5, hit: .15, dmg: 6, reach: 1.7, push: 13, up: 1.5 },
  throw: { dur: .55, hit: .24, dmg: 8 },
  counter: { dur: .42, hit: .1, dmg: 16 },
  takedown: { dur: .62, hit: .3, dmg: 45 },
  heavy: { dur: .55, hit: .2, dmg: 30, reach: 1.95, push: 14, up: 2.8 },
  grapple: { dur: .5, hit: .16, dmg: 4 },
};
function startAction(name, forced) {
  player.state = name; player.st = 0; player.dur = ACTIONS[name] ? ACTIONS[name].dur : .4; player.hitDone = false; SFX.swing();
  const t = forced || nearestEnemy(3.2, 1.6); if (t) player.yaw = Math.atan2(t.x - player.x, t.z - player.z);
  if (forced) { player.vx *= .2; player.vz *= .2; return; }
  const f = facingVec(player.yaw); player.vx += f[0] * 2.2; player.vz += f[1] * 2.2;
}
function resolveHit(name) {
  const A = ACTIONS[name], f = facingVec(player.yaw); let any = false; swingArc(name);
  // special moves act on the one opponent she chose
  const t = player.target;
  if (name === 'throw') {
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 17, f[1] * 17, 2.6, 'throw'); t.thrown = true; t.state = 'stagger'; t.st = -.4; hitstop(.08); shake(.25);
      if (!G.throwQuip) { G.throwQuip = true; say('Momentum is just a promise somebody else has to keep.'); } }
    return;
  }
  if (name === 'counter') {
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 7, f[1] * 7, 1.5, 'counter'); if (t.alive) { t.state = 'stagger'; t.st = -.6; } hitstop(.14); shake(.2);
      if (!G.counterQuip) { G.counterQuip = true; say('They always wind up. I never do.'); } }
    return;
  }
  if (name === 'grapple') {
    if (t && t.alive) { const dx = player.x - t.x, dz = player.z - t.z, d = Math.hypot(dx, dz) || 1;
      const line = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, d, 4), new THREE.MeshBasicMaterial({ color: 0xffe0a0 })); line.position.set((player.x + t.x) / 2, 1.2, (player.z + t.z) / 2); line.lookAt(t.x, 1.2, t.z); line.rotateX(Math.PI / 2); scene.add(line); after(() => scene.remove(line), 220);
      damageEnemy(t, ACTIONS.grapple.dmg, dx / d * 15, dz / d * 15, 1.4, 'grapple'); t.thrown = true; if (t.alive) { t.state = 'stagger'; t.st = -.5; } tone(900, .15, 'square', .04, -600);
      if (!G.grappleQuip) { G.grappleQuip = true; say('Come here. No, closer. Mind the acid.'); } }
    return;
  }
  if (name === 'takedown') {
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 5, f[1] * 5, 4, 'takedown'); hitstop(.16); shake(.45); spark(t.x, 1, t.z, 0xffd080, 16, 6); }
    return;
  }
  for (const e of enemies) {
    if (!e.alive || yGap(e) > 1.7) continue; const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz);
    if (d > A.reach * (e.T.scale || 1) || Math.abs(angDiff(player.yaw, Math.atan2(dx, dz))) > 1.1) continue;
    const air = G.zeroG ? 2.5 : 1;
    damageEnemy(e, A.dmg, f[0] * A.push * air, f[1] * A.push * air, A.up * air, name); any = true;
  }
  if (name === 'shove') for (const c of crates) {
    const dx = c.x - player.x, dz = c.z - player.z, d = Math.hypot(dx, dz);
    if (d < 1.6 && Math.abs(angDiff(player.yaw, Math.atan2(dx, dz))) < .9) { c.vx = f[0] * 11; c.vz = f[1] * 11; c.vy = G.zeroG ? 2 : 1.2; SFX.clang(); any = true; G.kicked = true; }
  }
  if (any) shake(name === 'knee' ? .2 : name === 'heavy' ? .28 : name === 'cross' ? .12 : .08); // the pause comes from hitFeel, by weight
}
function playerDown() { player.state = 'down'; player.st = 0; G.input = false; tgtRing.visible = false; rdStart(player.h, player.vx * .5, 1.5, player.vz * .5, 1.5); setTimeout(() => { $('dead').hidden = false; }, 1600); }
// knocked flat (a charge, a sprint into a wall): limp, tumble, then get up the way she landed
function playerKnockdown(vx, vz) {
  const p = player; if (p.state === 'down' || p.state === 'ragdoll') return;
  p.state = 'ragdoll'; p.st = 0; p.vx = p.vz = 0; p.inv = 9; SFX.big(); shake(.4); rdStart(p.h, vx, 2.2, vz, 3); puff(p.x, .4, p.z, DUST, 4, .7, .7, .6); debris(p.x, 1, p.z, 3);
}

