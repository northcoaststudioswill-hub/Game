// ---------------------------------------------------------------- fight visuals: swing arcs, impact flashes, the ground answering, the last blow slowed
const FFX = { arcs: [], flashes: [] };
// what the floor throws up when somebody lands on it
function surfaceFx(x, z, k = 1) {
  if (HB) { puff(x, .1, z, 0x8a7a5a, 3 + 2 * k, .8, .9, .5); if (G.inAcid) spark(x, .1, z, 0xd8ff40, 4, 2); return; }
  if (MF || LM) { puff(x, .08, z, 0xb8b0a2, 2 + 2 * k, .7, .8, .35); spark(x, .05, z, 0xd8d0c0, 3, 1.5); return; } // paving: stone dust and grit
  puff(x, .08, z, 0x8a9096, 1 + k, .55, .6, .3); spark(x, .05, z, 0xffd090, 4 + 3 * k, 3.5); // deck plate: a scrape of sparks
}
const ARC_GEO = [0, 1].map(h => new THREE.RingGeometry(h ? .55 : .7, h ? 1.65 : 1.3, 18, 1, -1.1, 2.2));
function swingArc(name) {
  if (!['jab', 'cross', 'hook', 'bodyhook', 'elbow', 'lowkick', 'headbutt', 'teep', 'roundhouse', 'knee', 'heavy', 'shove', 'takedown', 'throw'].includes(name)) return;
  const heavy = name === 'heavy' || name === 'takedown', a = FFX.arcs.find(x => !x.on) || (() => { const m = new THREE.Mesh(ARC_GEO[0], new THREE.MeshBasicMaterial({ color: 0xffe8c0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false }));
    scene.add(m); const o = { m, on: false }; FFX.arcs.push(o); return o; })();
  a.on = true; a.t = 0; a.dur = heavy ? .26 : .18; a.m.geometry = ARC_GEO[heavy ? 1 : 0]; a.m.material.color.set(heavy ? 0xffa050 : name === 'shove' ? 0xc8dcff : 0xffe8c0);
  const side = name === 'cross' ? -1 : 1, tilt = name === 'knee' ? 1.2 : name === 'jab' ? .35 : name === 'cross' ? -.35 : .15;
  a.m.position.set(player.x, (player.fy || 0) + (name === 'knee' ? .8 : 1.15), player.z); a.m.rotation.set(-Math.PI / 2 + tilt * .3, 0, 0); a.m.rotation.order = 'YXZ'; a.m.rotation.y = player.yaw; a.m.rotation.z = -Math.PI / 2 + tilt * side; a.spin = side * (heavy ? 5 : 8);
}
function hitFlash(x, y, z, k) {
  const f = FFX.flashes.find(x => !x.on) || (() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(3, 2.4, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); s.renderOrder = 15; scene.add(s); const o = { s, on: false }; FFX.flashes.push(o); return o; })();
  f.on = true; f.t = 0; f.k = clamp(k, .15, 1.6); f.s.position.set(x, y, z); f.s.scale.setScalar(.4 * f.k); /* or the first frame shows last time's size */ f.s.visible = true;
}
function fightFxTick(rdt) { burstTick(rdt);
  for (const a of FFX.arcs) if (a.on) { a.t += rdt; const u = a.t / a.dur; a.m.rotation.z += a.spin * rdt; a.m.material.opacity = (u < .3 ? u / .3 * .8 : Math.max(0, (1 - u) / .7 * .8)) * clamp((camera.position.distanceTo(a.m.position) - 1.5) / 1.2, 0, 1); /* with the camera pushed in close the arc would sweep through the lens and white the frame out */ a.m.scale.setScalar(.9 + u * .25); if (u >= 1) { a.on = false; a.m.material.opacity = 0; } }
  for (const f of FFX.flashes) if (f.on) { f.t += rdt; const u = f.t / .12; f.s.scale.setScalar((.4 + u * 1.1) * f.k); f.s.material.opacity = Math.max(0, 1 - u); if (u >= 1) { f.on = false; f.s.visible = false; } }
}
// the last of them goes down: time drags for a moment so you see it land
function lastBlow(e) { if (!G.enc || G.enc.done || G.cut) return; if (enemies.some(o => o.alive)) return; G.slowmo = .55; G.slowK = e.T.poise ? .18 : .28; shake(.35); }
function shake(a) { G.shake = Math.max(G.shake, a); }
// ---- hit feel: every blow has a weight. The pause, the camera's punch, the zoom and the sound scale with it, and the
// body answers where it was hit: jabs and crosses snap the head, knees fold the middle, heavies and takedowns turn it.
const HIT_W = { jab: .35, cross: .55, knee: .8, heavy: 1, takedown: 1, counter: .85, throw: .7, grapple: .6, shove: .45, body: .5, slam: .9 };
const PUNCH = { v: new THREE.Vector3(), zoom: 0 };
function hitFeel(e, dmg, kx, kz, from) {
  if (from === 'acid' || dmg >= 900) return;
  const w = HIT_W[from] ?? Math.min(1, dmg / 30), byPlayer = from in HIT_W && from !== 'body' && from !== 'slam';
  if (byPlayer) { hitstop(.03 + w * .09); buzz(Math.round(8 + w * 22)); /* the hand feels it too: a tick for a jab, a thump for a heavy (controller rumble; phone buzz where the browser allows) */ const k = Math.hypot(kx, kz) || 1; PUNCH.v.set(kx / k, 0, kz / k).multiplyScalar(.05 + w * .16); PUNCH.zoom = Math.max(PUNCH.zoom, w > .75 ? w * 4 : 0); }
  if (w >= .8) tone(62, .22, 'sine', .22, -20); // the low thud under a heavy blow
  // where it landed: a short additive kick on the body, decaying over a fraction of a second
  if (e.T.noFlinch && w < .8) return; // a machine doesn't rock back from a jab
  const hd = Math.atan2(kx, kz) - (e.yaw || 0);
  e.react = { t: 0, dur: .22 + w * .2, w, part: from === 'wall' ? 'wall' : ['knee', 'bodyhook', 'teep'].includes(from) ? 'mid' : from === 'lowkick' ? 'leg' : ['heavy', 'takedown', 'throw', 'hook', 'elbow', 'roundhouse'].includes(from) ? 'turn' : 'head', side: from === 'hook' ? -1 : from === 'elbow' || from === 'roundhouse' || from === 'heavy' ? 1 : Math.sin(hd) };
}
// applied after the enemy's pose each frame
function hitReact(e, dt) {
  vicTick(e, dt); // held, thrown, slammed or reeling: the other half of her moves (16b)
  const r = e.react; if (!r) return; r.t += dt; const k = 1 - r.t / r.dur; if (k <= 0) { e.react = null; return; }
  const P = e.h.parts, a = Math.sin(Math.min(1, r.t / .06) * Math.PI / 2) * k * k; if (!P) return;
  if (r.part === 'head' && P.head) { P.head.rotation.x -= .55 * r.w * a; P.head.rotation.y += .5 * r.side * r.w * a; if (P.chest) P.chest.rotation.x -= .15 * r.w * a; }
  if (r.part === 'mid' && P.chest) { P.chest.rotation.x += .7 * r.w * a; if (P.head) P.head.rotation.x += .35 * a; if (P.spine) P.spine.rotation.x += .3 * a; }
  if (r.part === 'turn' && P.chest) { P.chest.rotation.y += .8 * r.side * r.w * a; P.chest.rotation.z += .25 * r.side * a; if (P.head) P.head.rotation.y += .4 * r.side * a; }
}
function hitstop(t) { G.hitstop = Math.max(G.hitstop, t); }

const ENEMY_TYPES = {
  bruiser: { hp: 40, speed: 3.1, reach: 1.7, windup: .55, dmg: 11, poise: 0, suit: 0x8a4a22, trim: 0x3b3027, visor: 0xffa030, weapon: 'bar', scale: 1 },
  gunner: { hp: 32, speed: 2.6, reach: 1.5, windup: .5, dmg: 8, poise: 0, suit: 0x6d5a2a, trim: 0x2f2b22, visor: 0xff5030, weapon: 'gun', scale: 1, ranged: true },
  rival: { hp: 44, speed: 3, reach: 1.7, windup: .55, dmg: 12, poise: 0, suit: 0x55604c, trim: 0x262b22, visor: 0x9cff6a, weapon: 'bar', scale: 1 },
  rivalGun: { hp: 34, speed: 2.5, reach: 1.5, windup: .5, dmg: 9, poise: 0, suit: 0x4c5744, trim: 0x23281f, visor: 0x9cff6a, weapon: 'gun', scale: 1, ranged: true },
  convict: { hp: 38, speed: 3.2, reach: 1.6, windup: .5, dmg: 10, poise: 0, suit: 0x6d7075, trim: 0x34363a, visor: 0xffe8c0, scale: 1 },
  ruslan: { hp: 95, speed: 3.4, reach: 1.8, windup: .6, dmg: 14, poise: 0, suit: 0x5d6066, trim: 0x2a2c30, visor: 0xff8a50, scale: 1.1 },
  boss: { hp: 190, speed: 2.4, reach: 2.4, windup: .85, dmg: 22, poise: 1, suit: 0x3c4636, trim: 0x1e231a, visor: 0xd8ff40, weapon: 'maul', scale: 1.3 },
  heavy: { hp: 140, speed: 2.2, reach: 2.3, windup: .9, dmg: 22, poise: 1, suit: 0x5a3220, trim: 0x2a2420, visor: 0xff2a10, weapon: 'maul', scale: 1.28 },
};
Object.assign(ENEMY_TYPES, {
  outworker: { hp: 40, speed: 3.3, reach: 1.7, windup: .5, dmg: 11, poise: 0, suit: 0x7a4a24, trim: 0x2e261c, visor: 0xffb030, weapon: 'bar', scale: 1 },
  outworkerGun: { hp: 32, speed: 2.7, reach: 1.5, windup: .5, dmg: 9, poise: 0, suit: 0x6a5228, trim: 0x2a2418, visor: 0xff7030, weapon: 'gun', scale: 1, ranged: true },
  foreman: { hp: 185, speed: 2.6, reach: 2.3, windup: .8, dmg: 20, poise: 1, suit: 0x5a3a1e, trim: 0x22180e, visor: 0xffc040, weapon: 'maul', scale: 1.32, charger: true },
});
// zero g: a blow only lands on someone at about your own height
const yGap = e => ZG.on ? ZG.dist(e) : SP ? Math.abs((e.y || 0) - (player.fy || 0)) : 0;
function spawnEnemy(type, x, z, yaw = 0) {
  const T = ENEMY_TYPES[type]; const h = humanoid({ suit: T.suit, trim: T.trim, visor: T.visor, weapon: T.weapon, scale: T.scale, kind: type === 'convict' || type === 'ruslan' ? 'convict' : 'work', stripe: type === 'heavy' || type === 'boss' ? 0xff6a00 : null, cast: type === 'ruslan' ? 'RUSLAN' : type === 'boss' ? RN && BOSSES.rival.name || 'FLETCHER' : undefined, vary: type !== 'boss' && type !== 'ruslan', ...(T.body || {}) });
  const e = { flank: T.ranged || T.poise ? 0 : rnd(-1.3, 1.3), type, T, h, x, z, y: 0, vx: 0, vy: 0, vz: 0, yaw, hp: T.hp, state: 'idle', st: 0, cd: rnd(.6, 1.6), phase: 0, speed: 0, spin: 0, alive: true, down: false, aimT: 0, wake: rnd(0, .6) };
  h.root.position.set(x, 0, z); enemies.push(e); if (T.shield || T.net) leagueDress(e); familyInit(e); gunInit(e); if (laserFoe(e)) laserDress(e); /* 16h */ return e;
}
function damageEnemy(e, dmg, kx, kz, kup = 0, from = 'hit') {
  if (!e.alive) return;
  const hers = from in HIT_W && from !== 'body' && from !== 'slam'; if (hers) { const c = contactPoint(e, from), w = HIT_W[from]; burst(c.x, c.y, c.z, w); hitFlash(c.x, c.y, c.z, .1 + w * .3); } else if (from !== 'acid' && from !== 'burn' && dmg < 900) hitFlash(e.x, 1.25 * (e.T.scale || 1) + e.y, e.z, dmg / 40);
  dmg = coverCheck(e, shieldCheck(e, dmg, from), from); e.h.faceHurt = G.t + .5;
  e.hp -= dmg; if (from === 'burn') { e.h.reg.flash = Math.max(e.h.reg.flash || 0, .1); if (Math.random() < .3) lampSfx('lp-hit', .35, () => noise(.12, .05, 2600, 'highpass')); } else if (from === 'lamp' || from === 'beam') lampSfx('lp-hit', from === 'beam' ? .9 : .6, () => noise(.18, .1, 2600, 'highpass')); else SFX.hit(clamp(dmg / 40, .1, 1)); if (from !== 'burn' && from !== 'lamp' && from !== 'beam') spark(e.x, 1.2 + e.y, e.z, 0xffc070, hers ? 3 + Math.round(HIT_W[from] * 6) : 6); if (from !== 'burn') e.h.reg.flash = .16 + (hers ? HIT_W[from] : .4) * .14;
  if (from === 'acid') puff(e.x, .1, e.z, 0xc8e050, 2, .5, .6, .4);
  const resist = e.T.poise ? .35 : e.sure > G.t ? .2 : 1; e.vx += kx * resist; e.vz += kz * resist; e.vy += kup * resist;
  if (from !== 'burn') hitFeel(e, dmg, kx, kz, from); familyHit(e, dmg, from); balance(e, from);
  if (e.hp <= 0) { knockOut(e); return; } nerveCheck(e); if (e.yield) return; /* 16e */ gunHit(e, from); /* 16f */
  if (e.T.noFlinch && !(e.vent > G.t) && !['heavy', 'takedown', 'throw', 'counter', 'slam', 'body', 'grapple'].includes(from)) return; // machines: only real force staggers them
  if (e.state !== 'float' && !(e.open > G.t) && !(e.cover > G.t) && !(e.sure > G.t) && (!e.T.poise || dmg >= 18) && (from !== 'lamp' && from !== 'burn' || lampStuns(e))) { e.state = 'stagger'; e.st = 0; }
}
const HPBG = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .6, depthTest: false, fog: false }), HPFG = new THREE.MeshBasicMaterial({ color: 0xff8a50, depthTest: false, fog: false });
const HPBAL = new THREE.MeshBasicMaterial({ color: 0xf4f0e0, depthTest: false, fog: false }); /* a big one's balance, under his health: fill it and he can be finished (16d) */
const HPGEO = new THREE.PlaneGeometry(.8, .09);
function hpBar(e) {
  if (!e.bar) { const g = new THREE.Group(), bg = new THREE.Mesh(HPGEO, HPBG), fg = new THREE.Mesh(HPGEO, HPFG); bg.renderOrder = fg.renderOrder = 10; fg.position.z = .001; g.add(bg, fg); scene.add(g); e.bar = { g, fg }; }
  const show = e.alive && e.hp < e.T.hp; e.bar.g.visible = show; if (!show) return;
  if (e.T.poise && !e.T.noFlinch) { if (!e.bar.bl) { e.bar.bl = new THREE.Mesh(HPGEO, HPBAL); e.bar.bl.renderOrder = 10; e.bar.bl.position.set(0, -.08, .001); e.bar.bl.scale.y = .45; e.bar.g.add(e.bar.bl); } const b = e.open > G.t ? 1 : clamp((e.bal || 0) / BAL.need, 0, 1); e.bar.bl.visible = b > .01; e.bar.bl.scale.x = Math.max(.01, b); e.bar.bl.position.x = -(1 - b) * .4; }
  const k = clamp(e.hp / e.T.hp, 0, 1); e.bar.fg.scale.x = k; e.bar.fg.position.x = -(1 - k) * .4;
  e.bar.g.position.set(e.x, e.y + 2.15 * (e.T.scale || 1), e.z); e.bar.g.quaternion.copy(camera.quaternion);
}
// the one her next strike will go to
const tgtRing = new THREE.Mesh(new THREE.RingGeometry(.5, .6, 32), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: .5, depthWrite: false }));
tgtRing.rotation.x = -Math.PI / 2; tgtRing.visible = false; scene.add(tgtRing);
function knockOut(e) {
  if (!e.alive) return; if (/^warden/.test(e.type) && !G.wardenHit) { G.wardenHit = 1; standAdd('council', -1, 'a warden down'); } e.h.faceKO = true; e.alive = false; e.down = true; e.state = 'down'; e.st = 0; e.hp = 0;
  e.h.visorMat.emissiveIntensity = .05; hitstop(.09); shake(.25); SFX.big();
  G.count++; bigCount(G.count); buzz(25); voiceKill();
  { const a = Math.atan2(e.x - player.x, e.z - player.z), sp = Math.hypot(e.vx, e.vz), push = sp < 2 ? 2.5 : 0;
    if (e.aimLine) e.aimLine.visible = false; e.h.warn.visible = false;
    const wt = e.T.poise ? .85 : 1.2; if (!standsDown(e)) { fallen(e); /* 16f */ rdStart(e.h, (e.vx + Math.sin(a) * push) * wt, Math.max(1.2, e.vy + 1.2) * (e.T.poise ? .8 : 1), (e.vz + Math.cos(a) * push) * wt, e.T.poise ? 1.4 : 2.6); } }
  if (!ZG.on && !e.stop && !e.yield) after(() => { const p = e.h.rd && e.h.rd.R ? e.h.rd.R.pel.p : e; surfaceFx(p.x, p.z, e.T.poise ? 2 : 1); shake(e.T.poise ? .3 : .12); tone(e.T.poise ? 55 : 80, .2, 'sine', .14, -30); }, e.T.poise ? 520 : 380);
  lastBlow(e); foesFeel(e);
}
function hurtPlayer(dmg, fx_, fz) {
  if (player.inv > 0 || player.state === 'down' || G.cut) return false;
  if (player.state === 'dodge') return false;
  if (HB && SAVE.plate) dmg = Math.round(dmg * .75);
  player.h.faceHurt = G.t + .7; if (dmg >= 12) after(() => bark('hit', .55), 600);
  player.hp -= dmg; player.lastHurt = G.t; player.h.reg.flash = 1; hitFrom(fx_ || 0, fz || 0); buzz(dmg > 15 ? 60 : 30); SFX.hurt(); shake(.3); hitstop(.05);
  $('flash').style.opacity = .28; setTimeout(() => $('flash').style.opacity = 0, 90);
  player.vx += fx_ * 4; player.vz += fz * 4; player.inv = .35;
  if (player.hp <= 0 && HB && (SAVE.tug || {}).medbay && !G.revived) { G.revived = true; player.hp = 40; say('The med-bay stim hits like a slammed door. I\'m up. I\'m not happy about it.'); hint('Med bay revive used', 3); }
  if (player.hp <= 0) { player.hp = 0; playerDown(); } else if (player.state === 'idle' || player.state === 'run' || player.state === 'lamp') { player.state = 'hit'; player.st = 0; player.dur = .36; } /* long enough to settle back into guard; a dodge comes out of it after .15 s */
  return true;
}
function nearestEnemy(range, arc = Math.PI) {
  let best = null, bd = range;
  for (const e of enemies) { if (!e.alive) continue; const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz);
    if (d < bd && Math.abs(angDiff(player.yaw, Math.atan2(dx, dz))) < arc) { bd = d; best = e; } }
  return best;
}

