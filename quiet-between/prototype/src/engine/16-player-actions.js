// ---------------------------------------------------------------- player actions
const ACTIONS = {
  jab: { dur: .32, hit: .11, dmg: 9, reach: 1.55, push: 2.5, up: 0 }, /* jab and cross keep him on his feet: any lift and he glides off on the air and the knee that ends the chain misses */
  cross: { dur: .36, hit: .13, dmg: 11, reach: 1.6, push: 3.5, up: 0 },
  knee: { dur: .5, hit: .2, dmg: 20, reach: 1.45, push: 7, up: 3.5 },
  shove: { dur: .5, hit: .15, dmg: 6, reach: 1.7, push: 13, up: 1.5 },
  throw: { dur: .55, hit: .24, dmg: 8 },
  counter: { dur: .5, hit: .12, dmg: 16 }, /* a beat longer so the slip reads before the uppercut; contact stays at .24 of it */
  takedown: { dur: .62, hit: .3, dmg: 45 },
  heavy: { dur: .55, hit: .23, dmg: 30, reach: 1.95, push: 14, up: 2.8 },
  grapple: { dur: .5, hit: .16, dmg: 4 },
};
// who her next strike goes to: the one the stick points at, if there is one; otherwise whoever's nearest in front of her.
// The ring on the floor is drawn from this same choice, so the one marked is the one she hits.
const STRIKE_RANGE = 3.7, HOLD_HEAVY = .3, HEAVY_READY = .25, BUF_T = .3;
function strikeTarget() {
  const P = player; let best = 1e9, t = null;
  for (const e of enemies) { if (!e.alive || e.fled) continue; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); if (d > STRIKE_RANGE || d < .01) continue;
    let s = d; const aim = (P.wishM || 0) > .3; let off = 0; if (aim) { off = Math.acos(clamp((dx * P.wishX + dz * P.wishZ) / (d * (Math.hypot(P.wishX, P.wishZ) || 1)), -1, 1)); s = d * .6 + off * 1.8 + Math.max(0, off - .9) * 2; } /* pointing at somebody counts for more than who's nearer: the fight camera turns, so the stick is seldom dead on */
    else if (Math.abs(angDiff(P.yaw, Math.atan2(dx, dz))) > 1.9) s += 2;
    if (e === P.face && off < .9) s -= aim ? .25 : .5; /* the one she's already squared up to (08b), so the choice doesn't flicker between two at the same distance */
    if (s < best) { best = s; t = e; } }
  return t;
}
function startAction(name, forced) { const yaw0 = player.yaw + (player.bodyOff || 0); if (!forced && isBlow(name)) { const n = blowFits(name, strikeTarget()); /* 16i */ if (n !== name) { if (player.string && player.string[player.link] === name) { player.string = player.string.slice(); player.string[player.link] = n; } name = n; } }
  player.state = name; player.st = 0; player.dur = ACTIONS[name] ? ACTIONS[name].dur : .4; player.hitDone = false; player.hold = null; player.landed = false; player.lunge = 0; player.strikeN = (player.strikeN || 0) + 1; SFX.swing();
  let t = forced || strikeTarget() || (name === 'spring' ? player.face : null); const P = player; if (!forced) foeSees(t, name); /* 16e */
  if (t) player.yaw = Math.atan2(t.x - player.x, t.z - player.z);
  if (!forced) bodyTurnStart(player, yaw0, name); else player.bodyOff = 0; /* 16i */
  if (LITE.k) LITE.leap(t);
  if (forced) { player.vx *= .2; player.vz *= .2; holdStart(player, forced, player.special || name); return; }
  // and she closes the gap: a short lunge that lands her just inside reach as the blow lands (further for a strike thrown from a sprint).
  // It is walked out by distance, not time (see lungeStep), so it neither falls short on a slow frame nor slides past him on a fast one.
  const f = facingVec(player.yaw), d = t ? Math.hypot(t.x - P.x, t.z - P.z) : 0, reach = (ACTIONS[name] && ACTIONS[name].reach) || 1.5;
  const hitT = (ACTIONS[name] && ACTIONS[name].hit) || .12, land = reach - .35, gap = t ? Math.min(P.runHit ? 3 : name === 'spring' ? 3.7 : name === 'backelbow' || name === 'backkick' ? .5 : 2.2, Math.max(0, d - land)) : 0;
  if (gap > .05) { P.lunge = gap + .3; P.lungeV = gap / hitT * 1.15; P.lungeTo = t; P.lungeLand = land; P.vx = P.vz = 0; }
  else { player.vx = player.vx * .3 + f[0] * (P.runHit ? 9 : 2.2); player.vz = player.vz * .3 + f[1] * (P.runHit ? 9 : 2.2); }
}
// one frame of the lunge, run before the blow is checked: she steps toward him (following him if he moves) and stops at the
// distance she meant to strike from, never past it. At an even pace she is there by the contact frame at any frame rate.
function lungeStep(dt) {
  const P = player; if (!(P.lunge > 0)) return;
  const t = P.lungeTo; let ux = Math.sin(P.yaw), uz = Math.cos(P.yaw), need = P.lunge;
  if (t && t.alive) { const ex = t.x - P.x, ez = t.z - P.z, d = Math.hypot(ex, ez) || 1; ux = ex / d; uz = ez / d; need = Math.min(P.lunge, Math.max(0, d - P.lungeLand)); P.yaw = Math.atan2(ux, uz); }
  const step = Math.min(need, P.lungeV * dt); if (step > 0) moveCircle(P, ux * step, uz * step, .38);
  P.lunge -= step; P.vx = P.vz = 0;
  if (need - step < .01 || P.lunge < .01) { P.lunge = 0; P.vx = ux * 1.2; P.vz = uz * 1.2; } // arrived: a little follow-through, then her feet take it
}
// is there a wall (or a crate, or a wreck) right behind this one, from where she's standing?
function wallBehind(e) { const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  return !inWalk(e.x + ux * .9, e.z + uz * .9, .3) || !inWalk(e.x + ux * 1.4, e.z + uz * 1.4, .3); }
function specialMove(sp, t, f) { if (finishLand(sp, t, f)) return true; /* 16d */
  if (sp === 'wallslam') { // she drives them back into the wall: the wall does the work
    damageEnemy(t, 26, f[0] * 2, f[1] * 2, .4, 'heavy'); if (t.alive) { t.state = 'stagger'; t.st = -1.1; } SFX.clang(); shake(.4); debris(t.x + f[0] * .5, 1.2, t.z + f[1] * .5, 8, 0x8a8a8a, 4); puff(t.x + f[0] * .6, 1.3, t.z + f[1] * .6, DUST, 5, .8, .9, .5);
    if (!G.slamQuip) { G.slamQuip = true; say('Walls are just very patient people who agree with me.'); } else after(() => bark('wall', .4), 600); return true; }
  if (sp === 'disarm') { // inside the swing, a twist of the wrist, and his bar is hers
    damageEnemy(t, 10, f[0] * 4, f[1] * 4, .6, 'counter'); t.disarmed = true; t.T = { ...t.T, weapon: 'none', dmg: Math.round(t.T.dmg * .55), ranged: false, reach: 1.4 };
    if (t.h.hand) t.h.hand.children.forEach(c => { if (c.isMesh) c.visible = false; }); if (t.alive) { t.state = 'stagger'; t.st = -.7; } SFX.clang(); hitstop(.12);
    armPlayer(); if (!G.disarmQuip) { G.disarmQuip = true; say('Thank you. I\'ll look after it.', 'I won\'t.'); } return true; }
  if (sp === 'reversal') { // he charges, she steps off the line and helps: he keeps going, faster, into whatever's there
    const k = Math.hypot(t.vx, t.vz) || 1; t.vx = t.vx / k * 18; t.vz = t.vz / k * 18; damageEnemy(t, 12, 0, 0, .3, 'throw'); t.thrown = true; hitstop(.1); shake(.3);
    if (!G.revQuip) { G.revQuip = true; say('He wanted to go somewhere fast. I just agreed with him.'); } return true; }
  return false;
}
// a taken bar: her strikes hit harder for a while, until she's hit hard or it's been long enough
function armPlayer() {
  const P = player; P.armedT = 14; if (P.bar) return;
  const hand = P.h.vrm ? P.h.vrm.humanoid.getRawBoneNode('rightHand') : P.h.hand; if (!hand) return;
  P.bar = new THREE.Mesh(new THREE.BoxGeometry(.045, .045, .8), new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: .5, metalness: .8 })); P.bar.position.set(0, -.05, P.h.vrm ? -.25 : .28); hand.add(P.bar);
}
function resolveHit(name) {
  const A = ACTIONS[name], f = facingVec(player.yaw); let any = false;
  // special moves act on the one opponent she chose
  const t = player.target, sp = player.special; player.special = null;
  if (sp && t && t.alive && specialMove(sp, t, f)) return;
  if (name === 'throw') {
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 17, f[1] * 17, 2.6, 'throw'); t.thrown = true; t.state = 'stagger'; t.st = -.4; hitstop(.08); shake(.25);
      if (!G.throwQuip) { G.throwQuip = true; say('Momentum is just a promise somebody else has to keep.'); } else after(() => bark('throw', .35), 600); }
    return;
  }
  if (name === 'counter') {
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 7, f[1] * 7, 1.5, 'counter'); if (t.alive) { t.state = 'stagger'; t.st = -.6; } hitstop(.14); shake(.2); player.openT = G.t + 1.4;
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
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 4, f[1] * 4, 0, 'takedown') /* driven down and back, not up in the air */; hitstop(.16); shake(.45); spark(t.x, 1, t.z, 0xffd080, 16, 6); }
    return;
  }
  for (const e of enemies) {
    if (!e.alive || yGap(e) > 1.7) continue; const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz);
    if (d > A.reach * (e.T.scale || 1) || Math.abs(angDiff(player.yaw, Math.atan2(dx, dz))) > (A.arc || 1.1)) continue;
    const air = G.zeroG ? 2.5 : LITE.push();
    damageEnemy(e, A.dmg * (player.armedT > 0 ? 1.45 : 1) * (player.hp < 30 && skillHas('nothing') ? 1.25 : 1) * (G.t < (player.openT || 0) ? 1.5 : 1) * (player.runHit ? 1.3 : 1), f[0] * A.push * air, f[1] * A.push * air, A.up * air + LITE.lift(), KIN[name] || name); any = true; if (name === 'slide' && e.alive && e.T.poise) { e.state = 'stagger'; e.st = Math.min(e.st, -.3); } if (A.down) floorHim(e, f, A.push);
  }
  if (name === 'shove' || name === 'slide') for (const c of crates) {
    const dx = c.x - player.x, dz = c.z - player.z, d = Math.hypot(dx, dz);
    if (d < 1.6 && Math.abs(angDiff(player.yaw, Math.atan2(dx, dz))) < .9) { c.vx = f[0] * 11; c.vz = f[1] * 11; c.vy = G.zeroG ? 2 : 1.2; SFX.clang(); any = true; G.kicked = true; }
  }
  if (any) shake(.02 + (HIT_W[KIN[name] || name] || .3) * .26); // the pause comes from hitFeel, by weight
  else SFX.whiff(!!A.down); // a miss is air: no thump, no pause, and (see the chain) no early follow-up
  player.landed = any;
}
function playerDown() { if (G.bout) { G.bout.lost(); return; } /* chalk on a floor, not a war (depot.js) */ player.state = 'down'; player.st = 0; G.input = false; tgtRing.visible = false; rdStart(player.h, player.vx * .5, 1.5, player.vz * .5, 1.5); const dl = DOWN_LINES[(Math.random() * DOWN_LINES.length) | 0]; setTimeout(() => { $('deadline').textContent = dl; $('dead').hidden = false; REC.speak('', dl); }, 1600); }
// what she thinks on the floor: her father's line first among them (hands, clip, breath), never a count
const DOWN_LINES = ['Hands. Clip. Breath. Then get up.', 'The floor has a point. I don\'t have to agree with it.', 'Somebody is going to write this down wrong.', 'Not here. Not like this. Up.'];
// knocked flat (a charge, a sprint into a wall): limp, tumble, then get up the way she landed
function playerKnockdown(vx, vz) {
  const p = player; if (p.state === 'down' || p.state === 'ragdoll') return;
  after(() => bark('bonk'), 2600); p.state = 'ragdoll'; p.st = 0; p.vx = p.vz = 0; p.inv = 9; SFX.big(); shake(.4); rdStart(p.h, vx, 2.2, vz, 3); puff(p.x, .4, p.z, DUST, 4, .7, .7, .6); debris(p.x, 1, p.z, 3);
}

