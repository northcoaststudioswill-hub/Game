// ---------------------------------------------------------------- who they are: gunners between shots, captains, machines, and the crew
// Same terms as 16e: every blow has a windup you can read, a roll beats it, and it can be countered. The Ox and the prologue add nothing here that hurts.
//
// ---- things that get dropped: whatever was in his hand, or a plate off a machine. It falls, and it stays where it fell
const LITTER = [], LITTER_MAX = COARSE ? 6 : 14; const _dq = new THREE.Quaternion(), _de = new THREE.Euler();
function dropMesh(m, vx, vy, vz, long = true, fl = false) { if (!m || !m.visible || !fl && (ZG.on || G.zeroG)) return null; m.updateWorldMatrix(true, false); const g = new THREE.Group(), c = m.clone(true); c.position.set(0, 0, 0); c.quaternion.identity(); m.matrixWorld.decompose(g.position, g.quaternion, g.scale); g.add(c); g.userData.soft = true; scene.add(g); m.visible = false;
  while (LITTER.length >= LITTER_MAX) { const o = LITTER.findIndex(d => !d.keep), d = LITTER.splice(o < 0 ? 0 : o, 1)[0]; scene.remove(d.g); }
  const o = { g, vx, vy, vz, spin: fl ? 1.1 : rnd(4, 8), long, fl, on: true, t: 0 }; LITTER.push(o); return o; }
function dropHand(e, vx = 0, vy = 2, vz = 0) { const H = e.h.hand; if (!H || !e.T.weapon || e.T.net || e.disarmed) return null; const m = H.children.find(c => c.isMesh && c.visible); return m ? dropMesh(m, vx, vy, vz) : null; }
function litterTick(dt) { for (const o of LITTER) { if (!o.on) continue; o.t += dt; const p = o.g.position; if (o.fl) { p.x += o.vx * dt; p.y += o.vy * dt; p.z += o.vz * dt; o.g.rotateX(o.spin * dt); if (o.t > 14) { o.on = false; o.g.visible = false; } continue; } /* no floor: it just goes */ o.vy -= Math.max(2, G.gravity) * dt; p.x += o.vx * dt; p.y += o.vy * dt; p.z += o.vz * dt; if (!inWalk(p.x, p.z, o.keep ? .4 : .1)) { p.x -= o.vx * dt; p.z -= o.vz * dt; o.vx *= -.3; o.vz *= -.3; }
    o.g.rotateX(o.spin * dt); if (p.y < .05 && o.vy < 0) { p.y = .05; if (o.vy < -2.2) { tone(rnd(300, 420), .09, 'triangle', .05, -80); noise(.05, .06, 2200); } o.vy *= -.28; o.vx *= .5; o.vz *= .5; o.spin *= .4; o.n = (o.n || 0) + 1;
      if (o.n > 2 || Math.abs(o.vy) < .5) { o.on = false; _de.setFromQuaternion(o.g.quaternion, 'YXZ'); o.g.quaternion.setFromEuler(_de.set(o.long ? .02 : -Math.PI / 2, _de.y, 0, 'YXZ')); p.y = o.long ? .045 : .03; } } } }

// ---- gunners. A rivet gun has three or four in it, it jams, and it's no use to him when she's in his face
//   reload  down on his heels, fresh strip in: two seconds he isn't aiming     jam    it clicks. He hits it
//   off     she's close and he hasn't got a shot: barrel down, hand out, backing up    butt   and if she keeps coming, the other end of it
//   shift   been here too long, or been hit here: runs for another spot        fetch  it's been knocked out of his hands, and he goes after it
const GUNS = { on: true, reload: 1.9, jam: .13, jamT: 1.5, drop: .5, off: 3.1, pace: 1.35 }; window.GUNS = GUNS;
const gunner = e => GUNS.on && FOES.on && !CO && !G.bout && !ZG.on && !G.zeroG && !LITE.k && !!e.T0gun && !e.T.poise && !e.T.noFlinch && !e.disarmed;
if (MISSION === 'medals') ENEMY_TYPES.foreman = { ...ENEMY_TYPES.foreman, body: { anime: true, crowd: 14, hair: 0x3a2f2a, hairStyle: 'short' } }; // the bosun has a head in his helmet: it comes off when he's half beaten (bossHalf)
function gunInit(e) { if (e.T.body && e.T.body.anime && e.h.setHelmet) e.h.setHelmet(true); if (e.T.ranged && !e.T.net && e.T.weapon === 'gun') { e.T0gun = e.T; e.mag = 2 + ((Math.random() * 3) | 0); } }
function gunDo(e, k, t) { e.ga = { k, t: 0, dur: t }; e.cover = k === 'shift' ? null : e.cover; }
function gunSpot(e) { let b = null, bs = -1; for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28, r = rnd(5.5, 9), x = player.x + Math.sin(a) * r, z = player.z + Math.cos(a) * r, q = Math.hypot(x - e.x, z - e.z); if (q < 2.8 || q > 9 || !inWalk(x, z, .5)) continue; let ok = 1; for (let s = .6; s < q; s += .6) { const u = e.x + (x - e.x) * s / q, v = e.z + (z - e.z) * s / q; if (!inWalk(u, v, .36) || Math.hypot(u - player.x, v - player.z) < 2.2) { ok = 0; break; } } if (!ok) continue; const s = 9 - Math.abs(q - 5) + Math.random() * 3; if (s > bs) { bs = s; b = { x, z }; } } return b; }
const aimT = e => e.shaky ? 1.15 : .8, shakyOff = e => e.shaky ? Math.sin(G.t * 5.3 + e.x) * .55 : 0; // the last of them, and hurt: it takes him longer, and the barrel won't keep still
// the trigger. False: nothing came out
function gunFire(e) { if (!gunner(e)) return true; if (e.shot1 && Math.random() < GUNS.jam) { gunDo(e, 'jam', GUNS.jamT); gest(e.h, 'jam', GUNS.jamT); tone(1500, .03, 'square', .05); tone(900, .05, 'square', .04); e.cd = GUNS.jamT + .3; if (!G.jamHint) { G.jamHint = true; hint(laserFoe(e) ? 'It\'s overheated · get to him' : 'It\'s jammed · get to him', 2.5); } else foeSay(e, laserFoe(e) ? 'cook' : 'jam'); return false; }
  e.shot1 = true; e.mag--; e.here = (e.here || 0) + 1; e.shaky = e.hp < e.T.hp * .6 && !enemies.some(o => o !== e && o.alive); return true; }
// a few words from whoever it is, if there's room for them. Not the Ox after Quill: nobody's joking there
const FOE_SAY = { jam: ['It\'s jammed! It\'s jammed!', 'Not now. Not now, not now.', 'Cheap Concession rubbish!'], gun: ['My gun! Where\'s my gun?', 'Hold on. Hold on, I dropped it.'], headless: ['He\'s down. He\'s actually down.', 'Who\'s in charge now? Is it me? Don\'t let it be me.', 'She put him on the floor. Him.'] };
function foeSay(e, k, chance = .5) { if (captionsBusy() || G.cut || Math.random() > chance) return; const F = fightFaction(e); if (!F || F === 'oxAfter') return; say({ ...L((FIGHT_TALK[F] || {}).who || 'CREW!', talkPick('foe-' + k, k === 'jam' && F === 'warden' ? FOE_SAY.jam.slice(0, 2) : FOE_SAY[k])), soft: 1 }); }
// what he does with himself while he can't shoot, or shouldn't. Null: he carries on as before
function gunAct(e, d, toP, dt) { if (!e.T0gun || !gunner(e)) { e.ga = null; return null; } const T = e.T, early = OX || FF; let A = e.ga;
  if (!A) { if (e.gunOff) gunDo(e, 'fetch', 7); else if (e.mag <= 0 && d > 2.2) { gunDo(e, 'reload', GUNS.reload); gest(e.h, 'reload', GUNS.reload); e.cd = Math.max(e.cd, GUNS.reload); }
    else if (d < GUNS.off && d > 1.5 && e.cd > .3 && !(G.t < (e.offT || 0))) { gunDo(e, 'off', 1.3); gest(e.h, 'back', 1.4); }
    else if (!early && (e.here >= 2 || e.hopT) && d > 1.6 && attackers() < 3) { e.hopT = 0; e.here = 0; const s = gunSpot(e); if (s) { gunDo(e, 'shift', 2.6); e.ga.x = s.x; e.ga.z = s.z; if (Math.random() < .3) gest(e.h, 'call', .8); } } A = e.ga; if (!A) return null; }
  A.t += dt; const end = () => { e.ga = null; };
  if (A.k === 'reload') { if (d < 1.7) { end(); if (e.h.gst) e.h.gst.dur = Math.min(e.h.gst.dur, e.h.gst.t + .15); e.cd = Math.min(e.cd, .15); e.mag = 1; return null; } if (A.t > A.dur * .45 && !A.a) { A.a = 1; tone(700, .04, 'square', .04); } if (A.t >= A.dur) { e.mag = 3 + ((Math.random() * 2) | 0); e.cd = .5; tone(1100, .05, 'square', .05); end(); } return { sp: 0, a: toP }; }
  if (A.k === 'jam') { if (A.t >= A.dur) end(); return { sp: d < 4 ? -T.speed * .5 : 0, a: toP }; }
  if (A.k === 'off') { if (A.t >= A.dur || d > 4.6) { end(); e.offT = G.t + 5; e.cd = d < 2.3 ? .05 : Math.min(e.cd, .8); if (e.h.gst) e.h.gst.dur = Math.min(e.h.gst.dur, e.h.gst.t + .2); } return { sp: inWalk(e.x - Math.sin(toP) * .7, e.z - Math.cos(toP) * .7, .36) ? -T.speed * .75 : 0, a: toP }; }
  if (A.k === 'shift') { const q = Math.hypot(A.x - e.x, A.z - e.z); if (q < .5 || A.t > A.dur) { end(); e.cd = clamp(e.cd, .35, 1); return { sp: 0, a: toP }; } const a = Math.atan2(A.x - e.x, A.z - e.z); return { sp: T.speed * GUNS.pace, a, turn: a }; }
  if (A.k === 'fetch') { const o = e.gunOff, p = o.g.position, q = Math.hypot(p.x - e.x, p.z - e.z); if (!A.got && (A.t > A.dur || !o.g.parent)) { end(); e.gunOff = null; e.disarmed = true; o.keep = false; return null; } // she's stood on it. Fists, then
    if (A.pick) { if ((A.pick -= dt) <= .25 && !A.got) { A.got = 1; scene.remove(o.g); const i = LITTER.indexOf(o); if (i >= 0) LITTER.splice(i, 1); const m = e.h.hand.children.find(c => c.isMesh); if (m) m.visible = true; tone(620, .05, 'square', .05); } if (A.pick <= 0) { end(); e.gunOff = null; e.T = e.T0gun; e.h.wk = 'gun'; e.h.cast.atk = 'butt'; e.cd = .5; } return { sp: 0, a: toP }; }
    if (d < 1.5 && !(e.cd > .1)) return null; if (q < .75 && !o.on) { A.pick = .75; gest(e.h, 'pick', .8); return { sp: 0, a: toP }; } const a = Math.atan2(p.x - e.x, p.z - e.z); return { sp: T.speed * 1.25, a, turn: a }; }
  return null; }
// she's at arm's length: the boot, or the other end of the gun
function gunClose(e) { e.struck = false; if (!gunner(e) || OX || FF) { e.mv = null; return; } moveSet(e, Math.random() < .3 ? 'boot' : 'butt'); }
// a real blow can have the gun out of his hands
function gunHit(e, from) { if (!e.T0gun || !gunner(e) || !e.alive || e.gunOff) return; if (e.ga) { if (e.h.gst) e.h.gst = null; e.ga = null; } e.hopT = 1; if (e.gunLost || !['heavy', 'beam', 'roundhouse', 'counter', 'wall', 'body', 'knee', 'takedown'].includes(from) || Math.random() > GUNS.drop) return;
  const dx = e.x - player.x, dz = e.z - player.z, l = Math.hypot(dx, dz) || 1, s = Math.random() < .5 ? 1 : -1, o = dropHand(e, dx / l * 2.4 + dz / l * s * 1.6, 2.6, dz / l * 2.4 - dx / l * s * 1.6); if (!o) return; o.keep = true; e.gunLost = true; e.gunOff = o; e.T0gun = e.T; e.T = { ...e.T, ranged: false, weapon: 'none', dmg: Math.round(e.T.dmg * .7) }; e.h.wk = null; e.h.cast.atk = 'fist'; SFX.clang(); foeSay(e, 'gun', .4); }

// ---- the ones with names. Each has a habit of his own on top of the maul; early on (the Ox, the prologue, the flash-forwards) they don't
//   slam   straight down into the ground, and the ground passes it on: everybody within three metres. Then he has to get it out again
//   grit   a boot of dirt in the visor, and the swing comes behind it. Fletcher's, and every captain who learned from somebody like him
//   haft   the other end, short: it isn't to hurt her, it's to put her at the range he likes. Then he charges
//   nut    Ruslan. Forehead
Object.assign(MOVES, { butt: { w: .5, r: 1.6, d: .9, hit: .09, dur: .4, gap: 0 }, slam: { w: 1.02, r: 3, d: .85, hit: .1, dur: .5, gap: 8, abs: true, all: true }, grit: { w: .62, r: 2.5, d: .2, hit: .12, dur: .46, gap: 11, abs: true }, haft: { w: .52, r: 2.05, d: .4, hit: .09, dur: .38, gap: 7, abs: true }, nut: { w: .52, r: 1.35, d: .8, hit: .1, dur: .42, gap: 6 } });
FOE_MOVES.ruslan.push('nut', 'grab');
const BOSS_MOVES = { boss: ['grit', 'slam'], heavy: ['slam'], foreman: ['slam', 'haft'], ashcombe: ['haft', 'slam'], captain: ['haft'], chief: ['grit', 'sweep'], colony: ['slam'], buried: ['slam'], loader: ['slam'] };
const bossly = e => FOES.on && !CO && !OX && !FF && !G.bout && !ZG.on && !G.zeroG && !LITE.k && !!e.T.poise;
function bossPick(e) { if (!e.T.poise) return false; const L0 = BOSS_MOVES[e.type]; if (!L0 || !bossly(e) || Math.random() > (FOES.boss ?? .5)) return false; const L = L0.filter(k => G.t - (FOES.at[k] ?? -99) > MOVES[k].gap); if (!L.length) return false; moveSet(e, L[(Math.random() * L.length) | 0]); return true; }
let shockM = null; const shocks = [];
function smash(e) { const x = e.x + Math.sin(e.yaw) * .9, z = e.z + Math.cos(e.yaw) * .9; shake(.4); SFX.big(); SFX.clang(); tone(48, .35, 'sine', .22, -18); surfaceFx(x, z, 2); debris(x, .1, z, COARSE ? 5 : 10, 0x6a645a, 4); for (let i = 0; i < (COARSE ? 6 : 12); i++) { const a = i / (COARSE ? 6 : 12) * 6.28; puff(e.x + Math.sin(a) * 1.5, .08, e.z + Math.cos(a) * 1.5, DUST, 1, 1, .6, .5); }
  const m = new THREE.Mesh(shockM || (shockM = new THREE.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide })); m.position.set(e.x, .05, e.z); m.scale.setScalar(.6); scene.add(m); shocks.push({ m, t: 0, r: reachOf(e) }); }
function shockTick(dt) { for (let i = shocks.length - 1; i >= 0; i--) { const s = shocks[i]; s.t += dt; const u = s.t / .32; if (u >= 1) { scene.remove(s.m); s.m.material.dispose(); shocks.splice(i, 1); continue; } s.m.scale.setScalar(.6 + (s.r - .6) * (1 - (1 - u) * (1 - u))); s.m.material.opacity = .8 * (1 - u); } }
// if it lands (moveLand, 16e, asks)
function bossLand(e, m, ux, uz) { const p = player; if (m === 'butt') { p.vx += ux * 5; p.vz += uz * 5; e.hopT = 1; SFX.clang(); } else if (m === 'slam') { playerKnockdown(ux * 3, uz * 3); if (!G.slamHint) { G.slamHint = true; after(() => hint(`The ground's no safer than he is · get clear, or ${KEY.dg} as it lands`, 4), 1400); } }
  else if (m === 'grit') { p.state = 'hit'; p.st = 0; p.dur = .52; puff(p.x - ux * .25, 1.5, p.z - uz * .25, DUST, 7, .7, .9, .3); e.follow = true; } else if (m === 'haft') { p.vx += ux * 8; p.vz += uz * 8; p.dur = Math.max(p.dur, .46); SFX.clang(); lineUp(e); } else if (m === 'nut') { p.state = 'hit'; p.st = 0; p.dur = .56; shake(.4); } }
function lineUp(e) { if (e.T.charger) { e.chT = Math.min(e.chT ?? 9, .5); e.cd = Math.max(e.cd, 1.2); } }
const bossT = (e, t) => { if (e.chT !== undefined) e.chT = Math.max(e.chT, t); if (HB && HBS.boss === e && HBS.chT !== undefined) HBS.chT = Math.max(HBS.chT, t); };
// the swing's over: what's left of him. A maul in the ground has to come out again, and a big man who's been hurt leans on it
function swingOver(e, m) { if (!e.alive || CO) return; if (m === 'slam') { e.stuck = G.t + 1.35; e.cd = Math.max(e.cd, 1.5); bossT(e, 1.7); gest(e.h, e.T.noFlinch ? 'vent' : 'haul', 1.35); if (e.T.noFlinch) machVent(e, 1.35); else if (!G.haulHint) { G.haulHint = true; hint('It\'s stuck in the ground · now', 2.5); } return; }
  if (e.follow) { e.follow = false; e.cd = .12; return; } if (m === 'butt') { e.hopT = 1; e.cd = Math.max(e.cd, .9); return; }
  if (e.T.noFlinch) { if (FOES.on && !ZG.on && !G.zeroG && e.T.poise && (e.blows = (e.blows || 0) + 1) >= 3) { e.blows = 0; e.stuck = G.t + 1.6; e.cd = Math.max(e.cd, 1.7); bossT(e, 1.8); gest(e.h, 'vent', 1.6); machVent(e, 1.6); } return; }
  if (e.T.poise && FOES.on && !ZG.on && !G.zeroG && !LITE.k && e.hp < e.T.hp * .4) { e.stuck = G.t + .95; e.cd = Math.max(e.cd, 1.15); bossT(e, 1.2); gest(e.h, 'spent', 1.05); } }
const rooted = e => e.stuck > G.t; // hauling it out, or getting his breath: he isn't going anywhere, and what she lands counts for more
// half gone. You can see it: he limps, he bleeds sparks, and his people look at him
// the skirt of an officer's coat hangs down whatever his back's doing, and swings out behind him when he moves
function coatHang(e, dt) { const h = e.h, p = h.parts.spine.rotation.x + h.parts.chest.rotation.x; h.coatLow.rotation.x = damp(h.coatLow.rotation.x, clamp(-p * .95 + Math.min(.45, (e.speed || 0) * .07) + Math.sin(G.t * 2.3) * .03, -1.35, .5), 7, dt); }
function bossTick(e, dt) { if (e.h.coatLow && e.alive) coatHang(e, dt); if (!e.T.poise || !e.alive || !FOES.on || CO) return; const k = e.hp / e.T.hp; if (e.T.noFlinch) { machTick(e, dt, k); return; } if (ZG.on || G.zeroG || LITE.k) return;
  e.h.hurt = damp(e.h.hurt || 0, clamp((.5 - k) / .25, 0, 1) * .75, 3, dt); if (k < .5 && !e.half) { e.half = true; if (e.state === 'idle') gest(e.h, 'rage'); if (!OX && !FF) bossHalf(e); }
  if (k < .35 && (e.bleed = (e.bleed ?? 1) - dt) < 0) { e.bleed = rnd(.7, 1.8); spark(e.x + rnd(-.25, .25), e.T.scale * rnd(.9, 1.45), e.z + rnd(-.25, .25), 0xffc070, 3, 2); e.flick = G.t + .12; } }
function bossHalf(e) { if (e.h.face && e.h.face.name === 'BOSUN' && e.T.body && e.h.setHelmet) { const h = e.h; h.setHelmet(false); SFX.clang(); const m = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10, 0, 6.29, 0, 2.1), h.trimMat); m.position.set(e.x, 1.65 * e.T.scale, e.z); scene.add(m); m.updateMatrixWorld(true); dropMesh(m, Math.cos(e.yaw) * 2.2, 2.4, -Math.sin(e.yaw) * 2.2); scene.remove(m); say({ ...L('BOSUN!', 'Off. I want to see you properly.'), soft: 1 }); }
  if (/^(ashcombe|captain)$/.test(e.type)) after(() => { if (e.alive) { gest(e.h, 'call', 1.4); for (const o of enemies) if (o !== e && o.alive && o.family === 'warden') o.cd = Math.min(o.cd, .6); } }, 900); }
// ---- how it ends for them. A captain's maul goes one way and he goes the other, and nobody he brought is keen any more
function fallen(e) { if (CO || ZG.on || G.zeroG) return; const a = Math.atan2(e.x - player.x, e.z - player.z), k = e.T.poise ? 1.6 : 1; dropHand(e, Math.sin(a + .9) * 2.4 * k, 2.4 * k, Math.cos(a + .9) * 2.4 * k); if (e.gunOff) e.gunOff.keep = false;
  if (!e.T.poise || e.T.noFlinch || !bossly(e)) return; if (G.enc) G.enc.headless = true; let n = 0; for (const o of enemies) if (o !== e && o.alive && !o.T.poise && !o.T.noFlinch) { n++; o.shy = rnd(.9, 1.5); gest(o.h, 'shy', 1.2); o.cd = Math.max(o.cd, 1.4); } if (n) { G.slowmo = Math.max(G.slowmo || 0, .5); G.slowK = .3; after(() => { const o = enemies.find(q => q.alive && !q.T.noFlinch && !(q.wake > 0)); if (o) foeSay(o, 'headless', .8); }, 1100); }
  for (let i = 0; i < 3; i++) after(() => { const p = e.h.rd && e.h.rd.R ? e.h.rd.R.pel.p : e; puff(p.x, .06, p.z, DUST, 5, 1.3, 1.3, .5); }, 480 + i * 60); }
// some of them don't fall down when they're beaten. True: leave the ragdoll for later
function standsDown(e) { if (CO || ZG.on || G.zeroG || G.bout || !FOES.on) return false; e.fast = Math.hypot(e.vx, e.vz) > 9 || e.y > .4;
  if (e.T.noFlinch && !e.fast) { e.stop = { t: 0 }; e.state = 'stop'; e.vic = null; e.react = null; e.mv = null; tone(300, 1, 'sawtooth', .05, -260); return true; }
  if (e.type === 'ruslan' && !LITE.k) { e.state = 'yield'; e.vic = null; e.react = null; e.mv = null; e.h.faceKO = false; e.y = 0; e.vy = 0; e.vx *= .35; e.vz *= .35; e.yield = { t: 0, ph: 'kneel', x: 0, z: 0 }; return true; } // he goes down on one knee and stays there, looking at her
  return false; }
function stopTick(e, dt) { const s = e.stop, h = e.h; s.t += dt; const u = Math.min(1, s.t / 1.05), fr = Math.exp(-9 * dt); e.vx *= fr; e.vz *= fr; moveCircle(e, e.vx * dt, e.vz * dt, .36); h.root.position.set(e.x, e.y, e.z); hpBar(e); h.visorMat.emissive.setHex(e.T.visor); h.visorMat.emissiveIntensity = (1 - u) * (Math.sin(s.t * 47) > -.2 ? 1.6 : .05); if (h.warn) h.warn.visible = false;
  const p = ZERO(), q = tmS(.15, .8, u); p.spine[0] = .1 + .62 * q; p.head[0] = .15 + .5 * q; p.lArm = [-.9 * (1 - q) - .45 * q, 0, .2]; p.rArm = [-.7 * (1 - q) - .5 * q, 0, -.2]; p.lFore[0] = p.rFore[0] = -.5 * (1 - q) - .1; p.lKnee[0] = p.rKnee[0] = .5 * q; p.lLeg[0] = p.rLeg[0] = -.35 * q; p.crouch = .07 * q; h.pose(p, 9, dt);
  if (Math.random() < dt * 9) spark(e.x + rnd(-.3, .3), rnd(.8, 1.7) * (e.T.scale || 1), e.z + rnd(-.3, .3), 0x8fe8ff, 2, 2);
  if (u >= 1) { e.stop = null; e.state = 'down'; const f = facingVec(e.yaw); rdStart(h, f[0] * 1.2, .2, f[1] * 1.2, 1.6); fallen(e); after(() => { const q = h.rd && h.rd.R ? h.rd.R.pel.p : e; surfaceFx(q.x, q.z, 2); shake(.25); SFX.clang(); smoke(q.x, .5, q.z, COARSE ? 1 : 3, .6, 1, 3); }, 480); } }
// ---- machines. Plates come off, the arm hangs, it smokes; and after three blows it has to vent, which is when to hit it
function machVent(e, t) { e.vent = G.t + t; noise(t * .8, .09, 3200, 'highpass'); if (!G.ventHint) { G.ventHint = true; hint('It has to vent · hit it now', 3); } }
function machTick(e, dt, k) { const h = e.h; if (e.vent > G.t && (e.vT = (e.vT || 0) - dt) < 0) { e.vT = COARSE ? .2 : .09; const s = Math.sin(e.yaw), c = Math.cos(e.yaw), x = rnd(-.16, .16); puff(e.x - s * .42 + c * x, 1.35 * e.T.scale, e.z - c * .42 - s * x, 0xdfe6e6, 1, .8, .8, 1.6); }
  const P = h.plates || []; const n = k < .3 ? 3 : k < .55 ? 2 : k < .8 ? 1 : 0; while ((e.shed || 0) < n) { const m = P[e.shed = (e.shed || 0) + 1, e.shed - 1]; if (m && !ZG.on) { const a = e.yaw + rnd(-1, 1) + Math.PI / 2 * (e.shed % 2 ? 1 : -1); dropMesh(m, Math.sin(a) * 2.6, 2.6, Math.cos(a) * 2.6, false); SFX.clang(); } }
  h.broken = damp(h.broken || 0, clamp((.45 - k) / .2, 0, 1), 3, dt); if (k < .5 && (e.bleed = (e.bleed ?? .5) - dt) < 0) { e.bleed = rnd(.35, 1.2) * (.5 + k); spark(e.x + rnd(-.3, .3), e.y + rnd(.7, 1.5) * e.T.scale, e.z + rnd(-.3, .3), 0x8fe8ff, COARSE ? 2 : 4, 3); e.flick = G.t + .1; if (k < .35) smoke(e.x, 1.5 * e.T.scale, e.z, 1, .7, .8, 2.2); } }
function brokenLay(h, b, att) { const w = h.broken || 0; if (w < .02) return; b[10] += .17 * w; b[11] += .12 * w; if (!att) { b[0] += (.05 - b[0]) * w; b[2] += (.1 - b[2]) * w; b[3] += (-.12 - b[3]) * w; } } // the left arm's gone dead, and it lists

// ---- the poses: gestures (GST, 16e) and blows (CPOSE, 08d)
Object.assign(GST, {
  reload: [1.9, (b, t, k) => { const s = Math.sin(Math.min(1, Math.max(0, (k - .15) / .7)) * Math.PI), q = k > .55 ? Math.max(0, Math.sin((k - .55) * 26)) * .3 * (k < .8 ? 1 : 0) : 0; gRow(b, [-.35 - .75 * s, .35, -.05, -1.0 - .75 * s + q, -.75, .15, -.05, -1.6, .2, .12, 0, .34, .2], 'LRt'); b[13] = -1.15; }],
  jam: [1.5, (b, t) => { const s = Math.abs(Math.sin(t * 7.5)); gRow(b, [-1.55 + .75 * s, .45, -.1, -1.35 + .2 * s, -.85, .1, -.05, -1.5, .16 + .06 * s, .1, 0, .36, .06], 'LRt'); b[13] = -.35 + .15 * s; }],
  back: [1.4, (b, t) => { gRow(b, [-1.5, .05, .12, -.42, -.15, 0, -.3, -.35, -.16, .18, 0, .04, .02], 'LRt'); b[13] = 1.1; }],
  pick: [.8, (b, t, k) => { const s = Math.sin(Math.PI * k); b[8] += .95 * s; b[12] += .3 * s; b[11] -= .3 * s; b[4] += (-1.1 - b[4]) * s; b[7] += (-.1 - b[7]) * s; }],
  haul: [1.35, (b, t, k) => { const s = Math.sin(t * 9) * .06 * (k < .75 ? 1 : 0), u = tmS(.72, .95, k); gRow(b, [-.95 - .3 * u, .28, -.05, -.2 - .5 * u, -.95 - .3 * u, 0, .05, -.15 - .6 * u, .5 - .4 * u + s, .1, 0, -.25 + .2 * u, .1 - .04 * u], 'LRt'); b[13] = .7 - 1.6 * u; }],
  spent: [1.05, (b, t) => { gRow(b, [-.75, .5, -.1, -.75, -.8, .1, 0, -.6, .38 + .05 * Math.sin(t * 7), .1, 0, .12, .12], 'LRt'); b[13] = 1.5; }], // both hands on the top of it, head down
  vent: [1.6, (b, t) => { gRow(b, [.1, 0, .35, -.15, .1, 0, -.35, -.15, .5 + .012 * Math.sin(t * 60), 0, 0, .35, .1], 'LRt'); }],
});
Object.assign(CPOSE, {
  slamA: [-2.5, 0, .1, -.5, -2.6, 0, -.1, -.4, -.3, 0, 0, .15, .02, -1.7], slamB: [-2.9, 0, .06, -.35, -3.0, 0, -.06, -.3, -.46, 0, 0, .25, 0, -2.2], slamH: [-1.0, .28, -.05, -.12, -1.0, 0, .05, -.08, .72, .05, 0, -.25, .24, .6], slamF: [-.92, .28, -.05, -.15, -.92, 0, .05, -.1, .86, .05, 0, -.3, .27, .75],
  gritA: [-.8, .4, .2, -1.1, -.5, 0, -.5, -1.4, .16, -.3, 0, .15, .1, -1.9], gritB: [-.7, .4, .3, -1.0, -.4, 0, -.6, -1.4, .2, -.42, 0, .15, .13, -1.9], gritH: [-.5, .2, .6, -.7, -.1, 0, -.75, -1.1, -.18, .1, 0, .15, .04, -1.7], gritF: [-.6, .3, .5, -.9, -.3, 0, -.6, -1.3, .05, 0, 0, .05, .08, -1.9],
  haftA: [-.7, .5, -.05, -1.7, -.35, 0, -.45, -1.9, .08, -.55, 0, 0, .1, -1.55], haftB: [-.6, .55, -.05, -1.9, -.25, 0, -.5, -2.0, .06, -.72, 0, 0, .13, -1.55], haftH: [-1.45, .35, 0, -.35, -1.3, 0, -.1, -.4, .34, .3, 0, -.12, .15, -1.55], haftF: [-1.35, .35, 0, -.55, -1.2, 0, -.15, -.6, .28, .25, 0, -.1, .13, -1.55],
  nutA: [-1.3, 0, .5, -.8, -1.3, 0, -.5, -.8, -.12, 0, 0, -.25, .06, 0], nutB: [-1.35, 0, .4, -1.1, -1.35, 0, -.4, -1.1, -.3, 0, 0, -.4, .04, 0], nutH: [-1.0, 0, .3, -1.7, -1.0, 0, -.3, -1.7, .5, 0, 0, .35, .14, 0], nutF: [-.8, 0, .4, -1.6, -.8, 0, -.4, -1.6, .42, 0, 0, .2, .14, 0],
});

// ---- her side, when it goes against them. They stagger when they're hit, they pull people off her, and afterwards they see to whoever's down
function allyKnock(a, x, z) { a.stag = .42; const dx = a.x - x, dz = a.z - z, l = Math.hypot(dx, dz) || 1; a.kx = dx / l * 3.2; a.kz = dz / l * 3.2; if (a.hp < 45 && !a.grim) { a.grim = true; for (const o of allies) if (o !== a && !o.down) gest(o.h, 'point', 1); } }
const allyCalm = () => G.t - (G.foeT ?? -9) > 2.2;
// true: this one's busy, and the ordinary standing and following can wait
function allyOwn(a, dt) { if (enemies.some(e => e.alive)) G.foeT = G.t; if (a.static || a.script) return false;
  { const x = a.x - player.x, z = a.z - player.z, q = Math.hypot(x, z); if (q < .62 && q > .01 && player.state !== 'down' && !G.zeroG) moveCircle(a, x / q * Math.min(.62 - q, 3 * dt), z / q * Math.min(.62 - q, 3 * dt), .35); } // not in the same place as her
  let sp = 0, state = 'idle', k = 0, P = null, own = false; a.h.hurt = HB && a.hp !== undefined ? clamp((55 - a.hp) / 40, 0, .8) : 0;
  if (a.stag > 0) { a.stag -= dt; moveCircle(a, a.kx * dt, a.kz * dt, .35); a.kx *= Math.exp(-6 * dt); a.kz *= Math.exp(-6 * dt); state = 'hit'; own = true; a.swing = 0; }
  else if (HELD.e && HELD.t > .7 && !a.noFight && !G.zeroG) { const e = HELD.e, dx = e.x - a.x, dz = e.z - a.z, d = Math.hypot(dx, dz); if (d < 7) { own = true; a.yaw += angDiff(a.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 12); if (d > 1.15) { sp = 5.6; moveCircle(a, dx / d * sp * dt, dz / d * sp * dt, .35); } else { a.swing = .3; a.cd = 1.2; damageEnemy(e, 8, dx / d * 3, dz / d * 3, .4); if (HELD.e === e) heldEnd(e, 'out'); if (a.name === 'RUSLAN' && !G.heldQuip) { G.heldQuip = true; say({ ...L('RUSLAN', 'Hm. No.'), soft: 1 }); } } } }
  else if (allyCalm() && !G.cut) { const o = allies.find(q => q !== a && q.down && (q.satT === undefined || q.satT < 6) && Math.hypot(q.x - a.x, q.z - a.z) < 14 && (!q.mate || q.mate === a)); if (o && Math.hypot(player.x - o.x, player.z - o.z) < 9) { o.mate = a; const dx = o.x - a.x, dz = o.z - a.z, d = Math.hypot(dx, dz); own = true; a.yaw += angDiff(a.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7); if (d > 1.15) { sp = 3; const x0 = a.x, z0 = a.z; moveCircle(a, dx / d * sp * dt, dz / d * sp * dt, .35); if (Math.hypot(a.x - x0, a.z - z0) < sp * dt * .2) { o.mate = null; own = false; } } else P = YKNEEL; } }
  if (!own) return false; a.speed = damp(a.speed, sp, 8, dt); a.phase += dt * strideRate(a.speed); a.h.root.position.set(a.x, 0, a.z); a.h.root.rotation.y = a.yaw;
  if (P) { const p = vicCopy(P); p.rArm[0] += .1 * Math.sin(G.t * 3.1); p.head[1] = .12 * Math.sin(G.t * .9); a.h.pose(poseDetail(p, { state: 'hit', t: G.t }), 6, dt); bodyOnFloor(a.h, 0, 0); a.knelt = true; } else { if (a.knelt) { a.knelt = false; a.h.tilt.position.set(0, 0, 0); } a.h.pose(poseFor({ state, t: G.t + a.x, phase: a.phase, speed: a.speed, guard: true, since: 9, k, h: a.h }), 12, dt); } return true; }
// one of hers who was knocked down sits up once it's quiet, and holds the bit that hurts
function allyDown(a, dt) { if (!HB || !allyCalm() || G.zeroG) return false; const h = a.h; if (a.satT === undefined) { if (!h.rd || !h.rd.on) return false; const q = h.rd.R.pel.p; if (inWalk(q.x, q.z, .2)) { a.x = q.x; a.z = q.z; } a.yaw = Math.atan2(player.x - a.x, player.z - a.z); rdEnd(h); a.satT = 0; h.tilt.rotation.x = -1.35; a.th = -1.35; }
  a.satT += dt; a.th = damp(a.th, 0, 3.2, dt); const p = vicCopy(YSIT), s = Math.sin(G.t * 1.9), near = clamp(angDiff(a.yaw, Math.atan2(player.x - a.x, player.z - a.z)), -1, 1); p.spine[0] += .03 * s; p.lArm = [-.6, .7, -.15]; p.lFore[0] = -1.75; p.head[0] = .12; p.head[1] = near * .7; h.root.position.set(a.x, 0, a.z); h.root.rotation.y = a.yaw; h.pose(poseDetail(p, { state: 'hit', t: G.t }), 7, dt); bodyOnFloor(h, a.th, 0); return true; }
setTimeout(() => TICKS.push(litterTick, shockTick), 0); // TICKS comes later in the build (57)
Object.assign(FOES.do, { gunDo, gunFire, gunHit, bossPick, machVent, smash, allyKnock, standsDown });
