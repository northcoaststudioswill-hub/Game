// ================================================================ THE LEAGUE ON MERIDIAN: new hands
// A net thrower (a weighted cargo net: it slows you down, it doesn't hurt much), a shield bearer behind a hatch
// door (blows from the front glance off; shove or a heavy knocks the door out of his hands), and a runner who goes for the case.
Object.assign(ENEMY_TYPES, {
  leagueNet: { hp: 30, speed: 2.8, reach: 1.5, windup: .5, dmg: 7, poise: 0, suit: 0x4e5a3a, trim: 0x262c1c, visor: 0x7affd0, weapon: null, scale: .98, ranged: true, net: true },
  leagueShield: { hp: 55, speed: 2.4, reach: 1.7, windup: .65, dmg: 13, poise: 0, suit: 0x6a4424, trim: 0x2a2016, visor: 0xffd060, weapon: 'bar', scale: 1.1, shield: true },
  leagueRunner: { hp: 26, speed: 4.6, reach: 1.5, windup: .45, dmg: 8, poise: 0, suit: 0x8a6a3a, trim: 0x302418, visor: 0xffe080, weapon: null, scale: .92, runner: true },
});
function leagueDress(e) {
  if (e.T.shield) { e.shieldUp = true; e.shieldM = new THREE.Mesh(boxGeo(.75, 1.25, .08, 1, .03), mat(TEX.hull, 0x8a8e92, .5, .6)); e.shieldM.position.set(.05, -.05, .32); e.h.parts.spine.add(e.shieldM);
    box(.74, .12, .09, M.hazard, 0, .5, 0, e.shieldM, .5); }
  if (e.T.net) { const n = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), new THREE.MeshStandardMaterial({ color: 0x6a5a3a, roughness: 1, wireframe: true })); n.position.set(0, -.05, .1); e.h.hand.add(n); e.netM = n; }
}
// a blow from in front of a raised hatch door glances off; a shove or a heavy takes the door away
function shieldCheck(e, dmg, from) {
  if (!e.T.shield || !e.shieldUp) return dmg;
  const front = Math.abs(angDiff(e.yaw, Math.atan2(player.x - e.x, player.z - e.z))) < 1.1;
  if (!front || ['wall', 'crate', 'body', 'acid', 'slam'].includes(from)) return dmg;
  if (['shove', 'heavy', 'takedown', 'throw', 'grapple'].includes(from)) { e.shieldUp = false; e.shieldM.parent.remove(e.shieldM); const s = e.shieldM; scene.add(s); s.position.set(e.x, 1, e.z); s.rotation.set(-1.2, e.yaw, .3);
    const fr = { m: s, vx: Math.sin(e.yaw) * 4, vy: 3, vz: Math.cos(e.yaw) * 4, life: 6, bounce: true, spin: 6 }; fx.push(fr); SFX.clang(); spark(e.x, 1.1, e.z, 0xffffff, 12, 5);
    if (!G.shieldQuip) { G.shieldQuip = true; say('A hatch door makes a fine shield. It makes a finer thing to take off someone.'); } return dmg; }
  SFX.clang(); spark(e.x + Math.sin(e.yaw) * .4, 1.1, e.z + Math.cos(e.yaw) * .4, 0xffe0a0, 8, 4); hint(`Shield: ${KEY.sh} knocks it away, or get round him`, 3); return Math.round(dmg * (skillHas('shield') ? .5 : .12));
}
function fireNet(e) { const sx = e.x + Math.sin(e.yaw) * .5, sz = e.z + Math.cos(e.yaw) * .5, tx = player.x + player.vx * .3, tz = player.z + player.vz * .3, d = Math.hypot(tx - sx, tz - sz) || 1, sp = 9;
  const m = new THREE.Mesh(new THREE.SphereGeometry(.35, 8, 6), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 1, wireframe: true })); m.position.set(sx, 1.4, sz); scene.add(m); SFX.swing();
  bolts.push({ m, vx: (tx - sx) / d * sp, vy: .9, vz: (tz - sz) / d * sp, life: 1.6, net: true }); }
function netTick(dt) {
  const netted = player.netT > G.t; G.slow = netted ? .42 : ST && G.slow === .8 ? .8 : (G.slow === .42 ? 1 : G.slow);
  if (netted && player.netM) { player.netM.position.set(player.x, 1, player.z); player.netM.rotation.y += dt; } else if (player.netM) { scene.remove(player.netM); player.netM = null; }
}
function runnerAI(e) { // with the case, he runs for the lift; at the doors he finds them locked
  const tx = 0, tz = -433, d = Math.hypot(tx - e.x, tz - e.z);
  if (d < 1.6) { if (!e.atLift) { e.atLift = true; say(L('RUNNER!', 'It\'s locked! Spoke control\'s locked the car!'), 'Spoke control has opinions about people running with Structure property.'); } return { sp: 0, a: Math.atan2(player.x - e.x, player.z - e.z) }; }
  return { sp: e.T.speed, a: Math.atan2(tx - e.x, tz - e.z) };
}

