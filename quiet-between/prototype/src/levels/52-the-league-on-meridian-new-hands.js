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
  if (e.T.net) { const n = netBundle(.17); n.position.set(0, -.05, .1); e.h.hand.add(n); e.netM = n; }
}
// a blow from in front of a raised hatch door glances off; a shove or a heavy takes the door away
function shieldCheck(e, dmg, from) {
  if (!e.T.shield || !e.shieldUp) return dmg;
  const front = Math.abs(angDiff(e.yaw, Math.atan2(player.x - e.x, player.z - e.z))) < 1.1;
  if (!front || ['wall', 'crate', 'body', 'acid', 'slam'].includes(from)) return dmg;
  if (['shove', 'heavy', 'takedown', 'throw', 'grapple'].includes(from)) { e.shieldUp = false; e.shieldM.parent.remove(e.shieldM); const s = e.shieldM; scene.add(s); s.position.set(e.x, 1, e.z); s.rotation.set(-1.2, e.yaw, .3);
    const fr = { m: s, vx: Math.sin(e.yaw) * 4, vy: 3, vz: Math.cos(e.yaw) * 4, life: 6, bounce: true, spin: 6 }; fx.push(fr); SFX.clang(); spark(e.x, 1.1, e.z, 0xffffff, 12, 5);
    if (!G.shieldQuip) { G.shieldQuip = true; say('A hatch door makes a fine shield. It makes a finer thing to take off someone.'); } return dmg; }
  SFX.clang(); spark(e.x + Math.sin(e.yaw) * .4, 1.1, e.z + Math.cos(e.yaw) * .4, 0xffe0a0, 8, 4); hint(from === 'beam' || from === 'lamp' ? `Polished steel. It just bounces · ${KEY.sh} takes the shield away` : `Shield: ${KEY.sh} knocks it away, or get round him`, 3); return Math.round(dmg * (skillHas('shield') ? .5 : .12));
}
// a cargo net: rope, knots, weights round the hem. netDrape() is one that's come down over somebody; netBundle(r) is one that's still in the hand
let NETM = null; const netMats = () => NETM || (NETM = (() => { const t = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const n = 8, s = w / n, L = (a, b, c, d) => { g.strokeStyle = '#3e3324'; g.lineWidth = 6.6; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.strokeStyle = '#a08a62'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#d2bd90'; g.lineWidth = 1.2; g.setLineDash([3, 4]); g.stroke(); g.setLineDash([]); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x * s, Y = y * s; if ((x + y) % 2) L(X + s, Y, X, Y + s); else L(X, Y, X + s, Y + s); } g.fillStyle = '#7c6a48'; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) if ((x + y) % 2 === 0) { g.beginPath(); g.arc(x * s, y * s, 5.6, 0, 7); g.fill(); } }, true); t.repeat.set(3, 1.6);
  return { rope: new THREE.MeshStandardMaterial({ map: t, alphaTest: .4, side: THREE.DoubleSide, roughness: 1 }), hem: mat(null, 0x6a583c, 1, 0), lead: mat(null, 0x4a4e52, .5, .7) }; })());
function netDrape() { const M_ = netMats(), G_ = new THREE.Group(), pr = [[.03, 1.86], [.12, 1.85], [.2, 1.78], [.24, 1.66], [.3, 1.5], [.4, 1.36], [.43, 1.12], [.44, .84], [.5, .54], [.6, .28], [.72, .06]].map(q => new THREE.Vector2(...q)), g = new THREE.LatheGeometry(pr, 40), P = g.attributes.position;
  const fold = (a, y) => 1 + (1 - y / 1.9) * (.13 * Math.sin(a * 6 + 1) + .07 * Math.sin(a * 11)); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = fold(Math.atan2(z, x), y); P.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals(); const rope = new THREE.Mesh(g, M_.rope); rope.castShadow = true;
  const pts = [], lead = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r = .72 * fold(a, .06); pts.push(new THREE.Vector3(Math.cos(a) * r, .06, Math.sin(a) * r)); if (i % 6 === 0) lead.push(bakeGeo(new THREE.CapsuleGeometry(.035, .06, 3, 8), Math.cos(a) * r, .05, Math.sin(a) * r, Math.PI / 2, a, 0)); }
  const hem = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 72, .018, 5, true), M_.hem), w = new THREE.Mesh(mergeGeos(lead), M_.lead); G_.add(rope, hem, w); return G_; }
function netBundle(r) { const M_ = netMats(), g = new THREE.Group(), a = new THREE.Mesh(lumpGeo(2, .18, 3).scale(r * .86, r * .7, r * .86), M_.hem), b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10).scale(1, .82, 1), M_.rope); g.add(a, b); return g; }
function fireNet(e) { const sx = e.x + Math.sin(e.yaw) * .5, sz = e.z + Math.cos(e.yaw) * .5, tx = player.x + player.vx * .3, tz = player.z + player.vz * .3, d = Math.hypot(tx - sx, tz - sz) || 1, sp = 9;
  const m = netDrape(); m.scale.set(.62, .34, .62); m.rotation.x = 1.15; m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(tx - sx, tz - sz); m.position.set(sx, 1.4, sz); m.children[0].onBeforeRender = () => { m.rotation.z += .16; m.scale.x = m.scale.z = Math.min(1.05, m.scale.x + .02); }; scene.add(m); SFX.swing();
  bolts.push({ m, vx: (tx - sx) / d * sp, vy: 2.5 * d / sp - .15 * sp / d, g: 5, vz: (tz - sz) / d * sp, life: 1.7, net: true }); /* lobbed: up, and down onto her, from however far off (it used to go over her head past five metres) */ }
function netTick(dt) {
  const netted = player.netT > G.t; G.slow = netted ? .42 : ST && G.slow === .8 ? .8 : (G.slow === .42 ? 1 : G.slow);
  if (netted && player.netM) { const m = player.netM, left = player.netT - G.t, in_ = clamp((2.4 - left) * 5, 0, 1), off = clamp(left / .35, 0, 1), v = Math.hypot(player.vx || 0, player.vz || 0); /* it lands on her, she fights it, and it goes down round her feet */
    m.position.set(player.x, (player.h.root.position.y || 0) + lerp(.5, 0, in_), player.z); m.rotation.set(0, player.yaw + Math.sin(G.t * 9) * .05, Math.sin(G.t * 13) * .03 * (1 + v * .3)); m.scale.set(lerp(1.35, 1, in_) * lerp(1.7, 1, off), Math.max(.05, lerp(.7, 1, in_) * off) * (1 + .02 * Math.sin(G.t * 21)), lerp(1.35, 1, in_) * lerp(1.7, 1, off)); } else if (player.netM) { scene.remove(player.netM); player.netM = null; }
}
function runnerAI(e) { // with the case, he runs for the lift; at the doors he finds them locked
  const tx = 0, tz = -433, d = Math.hypot(tx - e.x, tz - e.z);
  if (d < 1.6) { if (!e.atLift) { e.atLift = true; say(L('RUNNER!', 'It\'s locked! Spoke control\'s locked the car!'), 'Spoke control has opinions about people running with Structure property.'); } return { sp: 0, a: Math.atan2(player.x - e.x, player.z - e.z) }; }
  return { sp: e.T.speed, a: Math.atan2(tx - e.x, tz - e.z) };
}

