// ---------------------------------------------------------------- their side of it: more than one way to come at her, and nerves
// Moves. A swing (08d) is still what most of them do most of the time. Now and then it's one of these instead, by who they are:
//   boot   a front kick. Quick, and it sends her back a few paces
//   sweep  low, with a long windup. If it lands she's on the floor
//   bash   the shield, short and early: it stops whatever she was starting
//   leap   from four metres off, both feet, bar overhead. People raised without weight don't walk at you
//   grab   arms wide. If he gets hold of her somebody else gets a free one, till she's fought her way out
//   feint  he starts, thinks better of it, and then he doesn't
// w: windup (s) · r: reach (m) · d: share of his ordinary damage · hit, dur: when it lands and how long it takes · gap: seconds before anyone does it again
const MOVES = { boot: { w: .5, r: 1.8, d: .7, hit: .1, dur: .42, gap: 3 }, sweep: { w: .74, r: 1.65, d: .6, hit: .12, dur: .5, gap: 13 }, bash: { w: .4, r: 1.6, d: .45, hit: .09, dur: .36, gap: 4 },
  leap: { w: .5, r: 1.8, d: 1.1, hit: .46, dur: .8, gap: 6 }, grab: { w: .8, r: 1.35, d: .25, hit: .12, dur: .4, gap: 20 } }; window.MOVES = MOVES;
const FOE_MOVES = { crew: ['boot', 'grab'], out: ['boot'], poach: ['sweep', 'feint', 'boot'], warden: ['bash', 'boot'], cordon: ['feint', 'boot'], con: ['grab', 'boot'], ruslan: ['boot'] };
const FOES = { on: true, move: .4, slip: .3, slipGap: 7, yield: .5, at: {}, held: 0 }; window.FOES = FOES; // chances, for tuning and for tests
const foeKin = e => { if (!e.kin) for (const [r, n] of CAST_TYPE) if (r.test(e.type)) { e.kin = n; break; } return e.kin; };
const foePlain = e => FOES.on && !CO && !G.bout && !ZG.on && !G.zeroG && !LITE.k && !e.T.poise && !e.T.noFlinch && !e.T.boxer && !e.T.runner && !e.T.net && !e.loot; // nobody special: a person with a bar and a bad job
const windupOf = e => e.mv && e.mv.abs ? e.mv.w : e.mv ? e.mv.w * Math.max(1, e.T.windup / .55) : e.T.windup, reachOf = e => e.mv && e.mv.abs ? e.mv.r : e.mv ? e.mv.r * (e.T.scale || 1) : e.T.reach;
const strikeK = e => { const m = e.mv; return !m ? e.st / .35 : e.st < m.hit ? e.st / m.hit * .24 : .24 + (e.st - m.hit) / (m.dur - m.hit) * .76; }; // the poses have contact at .24 of the swing
function moveSet(e, k) { FOES.at[k] = G.t; e.mv = MOVES[k]; e.mvk = k; e.again = false; e.h.cast.atk = k; }
// he's in reach and it's his go: which one is it?
function movePick(e) { e.mv = null; e.mvk = ''; if (e.T.brain) { e.T.brain.pick(e); return; } if (bossPick(e)) return; /* 16f */ if (!foePlain(e) || e.disarmed && foeKin(e) === 'warden') return; if (Math.random() > FOES.move) return;
  const early = OX || FF, L = (FOE_MOVES[foeKin(e)] || []).filter(k => (!early || k === 'boot') && (k !== 'bash' || e.shieldUp) && (k !== 'grab' || !e.T.weapon && attackers() < 2 && enemies.filter(o => o.alive).length > 1 || k === 'grab' && e.disarmed) && (k !== 'grab' || !HELD.e) && G.t - (FOES.at[k] ?? -99) > (MOVES[k] ? MOVES[k].gap : 5));
  if (!L.length || e.T.ranged && !L.includes('boot')) return; const k = e.T.ranged ? 'boot' : L[(Math.random() * L.length) | 0]; if (k === 'feint') { FOES.at.feint = G.t; e.feint = true; return; } moveSet(e, k); }
// out of reach and it's his go: does he jump it?
function leapPick(e, d, toP, dt) { if (foeKin(e) !== 'out' || OX || FF || !foePlain(e) || e.T.ranged || e.T.shield || e.cd > 0 || d < 2.9 || d > 4.7 || attackers() > 1 || G.t - (FOES.at.leap ?? -99) < MOVES.leap.gap || Math.random() > dt * 1.4) return false;
  for (let s = .5; s < d - .6; s += .5) if (!inWalk(e.x + Math.sin(toP) * s, e.z + Math.cos(toP) * s, .36)) return false;
  moveSet(e, 'leap'); e.state = 'windup'; e.st = 0; e.struck = false; return true; }
// the windup's over: what his body does
function moveGo(e, d) { const m = e.mvk, s = Math.sin(e.yaw), c = Math.cos(e.yaw); if (m === 'leap') { const T = MOVES.leap.hit, v = clamp((d - 1.05) / T, 0, 9.5); e.vx = s * v * 1.1; e.vz = c * v * 1.1; e.y = .01; e.vy = G.gravity * T / 2; puff(e.x, .05, e.z, DUST, 3, .6, .6, .4); return true; }
  const k = m === 'slam' ? 1 : m === 'nut' ? 5 : m === 'grab' ? 6.5 : m === 'boot' ? 3 : m === 'sweep' ? 2 : 4; e.vx += s * k; e.vz += c * k; return true; }
// and if it lands
function moveLand(e, ux, uz) { const p = player, m = e.mvk; if (p.hp <= 0 || e.T.brain && e.T.brain.land(e, m, ux, uz)) return; if (m === 'boot') { p.vx += ux * 6.5; p.vz += uz * 6.5; p.dur = Math.max(p.dur, .44); surfaceFx(p.x, p.z, 1); }
  else if (m === 'bash') { p.vx += ux * 2; p.vz += uz * 2; p.state = 'hit'; p.st = 0; p.dur = .5; SFX.clang(); }
  else if (m === 'sweep') { playerKnockdown(ux * 1.2, uz * 1.2); if (!G.sweepHint) { G.sweepHint = true; after(() => hint(`He went for your legs · when one drops low, ${KEY.dg}`, 4), 1400); } }
  else if (m === 'leap') { shake(.3); surfaceFx(e.x, e.z, 1); }
  else if (m === 'grab') heldStart(e); else bossLand(e, m, ux, uz); }
// a feint: cut short before there's anything to counter, and the real one comes quicker
function feintTick(e) { if (!e.feint || e.st < windupOf(e) * .34) return false; e.feint = false; e.state = 'idle'; e.st = 0; e.cd = rnd(.22, .4); e.warned = true; return true; }

// ---- he sees it coming. The first blow of hers finds nobody there: a hop back, and he's quick to answer. Never twice running
function foeSees(e, name) { if (!e || !e.alive || OX || FF || !foePlain(e) || e.state !== 'idle' || e.wake > 0 || e.shy > 0 || e.T.ranged || e.T.shield || !['jab', 'cross', 'lowkick', 'heavy', 'knee'].includes(name) || G.t - (FOES.slipAt ?? -99) < FOES.slipGap || e.hp < e.T.hp * .4 || Math.random() > FOES.slip) return;
  const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d; if (d > 2.6 || !inWalk(e.x + ux * 1.5, e.z + uz * 1.5, .4)) return;
  FOES.slipAt = G.t; const T = .26, need = Math.max(.9, 2.6 - d); e.vx = ux * need / T; e.vz = uz * need / T; e.y = .01; e.vy = G.gravity * T / 2; e.cd = Math.min(e.cd, .3); gest(e.h, 'slip', .42); SFX.whiff && SFX.whiff(false); }

// ---- gestures: a pose laid over the upper body for a moment (castPose, 08d, calls gestLay). Numbers are CPOSE's columns
const GST = { // seconds, what it does with the row b (t: seconds in, k: 0..1)
  beckon: [1.5, (b, t) => gRow(b, [-1.3, .1, .1, -1.1 - .75 * Math.max(0, Math.sin(t * 7)), 0, 0, 0, 0, -.06, .15, 0, -.12, 0], 'Lt')],
  slap: [1.9, (b, t) => { const s = Math.max(0, Math.sin(t * 7.5)); gRow(b, [-.8, .55, -.05, -1.25, -.75 + .1 * s, 0, .12, -1.75 + .5 * s, .02, 0, 0, .06, 0], 'LRt'); b[13] = -.5 + .7 * s; }], // the bar into his palm
  knock: [1.7, (b, t) => { const s = Math.max(0, Math.sin(t * 8)); gRow(b, [-1.05, .5, .05, -1.35, -1.0 + .15 * s, 0, .3, -1.7 + .45 * s, .08, .1, 0, 0, .03], 'LRt'); b[13] = -1.1 + .6 * s; }], // and on the shield
  roll: [1.8, (b, t, k) => { const s = Math.sin(k * Math.PI * 2); b[10] += .1 * s; b[9] += .16 * s; b[11] -= .1; b[2] += .12; b[6] -= .12; }],
  point: [1.4, b => gRow(b, [-1.55, .1, -.05, -.1, 0, 0, 0, 0, .08, -.2, 0, -.05, 0], 'Lt')],
  call: [1.3, (b, t) => gRow(b, [-2.55 + .25 * Math.sin(t * 9), 0, .35, -.5, 0, 0, 0, 0, -.06, .45, 0, -.1, 0], 'Lt')], // over here
  shy: [.9, b => gRow(b, [-1.65, .35, -.1, -1.55, -.3, 0, -.35, -1.2, -.2, .25, 0, .12, .08], 'LRt')],
  rage: [.9, (b, t) => { gRow(b, [-.1, 0, .62, -1.0, -.1, 0, -.62, -1.2, -.2, 0, 0, -.32, .1], 'LRt'); b[10] += .03 * Math.sin(t * 34); }],
  slip: [.42, b => { b[8] -= .34; b[11] += .2; b[12] += .1; b[0] -= .25; }],
  wave: [1.7, (b, t) => gRow(b, [-2.35, 0, .3 + .22 * Math.sin(t * 9), -.75, 0, 0, 0, 0, 0, 0, 0, -.08, 0], 'Lt')],
  nod: [1, (b, t, k) => { b[11] += .3 * Math.sin(k * Math.PI); b[8] += .05 * Math.sin(k * Math.PI); }],
  rummage: [2, (b, t) => { const s = Math.sin(t * 6); gRow(b, [-.75 + .12 * s, .1, .1, -.7, -.8 - .12 * s, 0, -.1, -.75, .46, .06 * s, 0, .22, .13], 'LRt'); }],
  start: [.55, b => { gRow(b, [-.7, 0, .55, -1.2, -.5, 0, -.5, -1.3, -.14, 0, 0, -.08, 0], 'LRt'); }],
  up: [99, (b, t) => { gRow(b, [-2.5, 0, .5, -.75 + .03 * Math.sin(t * 7), -2.5, 0, -.5, -.75 - .03 * Math.sin(t * 7), .04, 0, 0, .05, .05], 'LRt'); }], // hands where she can see them
};
function gRow(b, r, which) { if (which.includes('L')) for (let i = 0; i < 4; i++) b[i] = r[i]; if (which.includes('R')) for (let i = 4; i < 8; i++) b[i] = r[i]; if (which.includes('t')) { for (let i = 8; i < 12; i++) b[i] += r[i]; b[12] += r[12]; } }
function gest(h, k, dur) { const g = h.gst; if (g && g.k === 'up') return; h.gst = { k, t: 0, dur: dur || GST[k][0], at: G.t }; }
const _gb = new Float32Array(14);
function gestLay(h, b, dt) { if (h.load) { for (let i = 0; i < 8; i++) b[i] = h.load[i]; b[8] += h.load[8]; } const g = h.gst; if (!g) return; g.t += dt; if (g.t > g.dur) { h.gst = null; return; } _gb.set(b); GST[g.k][1](_gb, g.t, g.t / g.dur); const w = _ease(Math.min(1, g.t / .16) * Math.min(1, (g.dur - g.t) / .22)); for (let i = 0; i < 14; i++) b[i] += (_gb[i] - b[i]) * w; }
// hurt: an arm across the ribs, bent over it, and a leg that doesn't want to
function hurtLay(h, b, g, att) { const w = (h.hurt || 0) * (att ? .25 : 1); if (w < .02) return; const L = [-.62, .75, -.2, -1.75]; for (let i = 0; i < 4; i++) b[i] += (L[i] - b[i]) * w * .85; b[8] += .17 * w; b[10] += .1 * w; b[11] -= .06 * w; b[12] += .03 * w + (g.mov ? .055 * w * Math.max(0, Math.cos(2 * Math.PI * g.ph)) : 0); }
// a leg that isn't walking (castPose, after the feet are placed): st as in castPose, k 0..1
function kickLeg(p, A, st, k) { if (A === 'leap') { if (st === 'strike') { const w = tmS(0, .07, k) * (1 - tmS(.19, .245, k)); for (const [L, K, a, n] of [[p.lLeg, p.lKnee, -1.35, 1.5], [p.rLeg, p.rKnee, -.55, 1.7]]) { L[0] += (a - L[0]) * w; K[0] += (n - K[0]) * w; } } return; } let a, n, z = -.1, pt = 0, w; if (A === 'grit') { const c = st === 'windup' ? tmS(.2, .85, k) : 1, e = st === 'strike' ? tmS(0, .26, k) : 0, f = st === 'strike' ? tmS(.5, 1, k) : 0; a = .5 * c - 1.35 * e; n = .75 * c - .6 * e; w = c * (1 - f); pt = .35 * c - .7 * e; } else if (A === 'boot') { const c = st === 'windup' ? tmS(.15, .7, k) : 1, e = st === 'strike' ? tmS(0, .24, k) : 0, f = st === 'strike' ? tmS(.42, .95, k) : 0; a = -1.15 * c - .4 * e; n = 1.75 * c - 1.6 * e; w = c * (1 - f); pt = -.3 * e; }
  else if (A === 'sweep') { const c = st === 'windup' ? tmS(.3, .9, k) : 1, e = st === 'strike' ? tmS(0, .24, k) : 0, f = st === 'strike' ? tmS(.5, 1, k) : 0; a = .35 * c - 1.15 * e; n = .8 * c - .62 * e; z = -.25 - .42 * Math.sin(Math.PI * Math.min(1, e * .8 + .1)); w = c * (1 - f); }
  else return; const L = p.rLeg, K = p.rKnee, N = p.rAnkle; L[0] += (a - L[0]) * w; L[1] += (0 - L[1]) * w; L[2] += (z - L[2]) * w; K[0] += (n - K[0]) * w; N[0] += (pt - N[0]) * w; N[1] *= 1 - w; N[2] *= 1 - w; }
Object.assign(CPOSE, {
  bootA: [-.9, 0, .5, -1.1, -.4, 0, -.65, -1.2, -.02, .2, 0, .02, .05, -1.1], bootB: [-.8, 0, .6, -1.0, -.3, 0, -.75, -1.1, -.1, .25, 0, .06, .05, -1.1], bootH: [-.5, 0, .75, -.8, .2, 0, -.7, -1.0, -.3, -.2, 0, .3, .02, -1.0], bootF: [-.7, 0, .55, -1.0, -.1, 0, -.6, -1.1, .16, -.1, 0, 0, .1, -1.0],
  sweepA: [-1.0, 0, .55, -.6, .1, 0, -.9, -.6, .42, -.55, -.06, -.3, .2, .9], sweepB: [-1.0, 0, .7, -.5, .25, 0, -1.05, -.5, .5, -.75, -.1, -.34, .27, 1.0], sweepH: [-.3, 0, .9, -.5, -.6, 0, -.7, -.5, .5, .75, .1, -.3, .29, .7], sweepF: [-.3, 0, .7, -.8, -.7, 0, -.4, -.8, .5, .95, .12, -.3, .24, .6],
  bashA: [-.55, .7, -.05, -1.75, -.4, 0, -.45, -1.7, .2, -.5, 0, 0, .13, -1.6], bashB: [-.5, .8, -.05, -1.9, -.4, 0, -.45, -1.7, .22, -.65, 0, 0, .15, -1.6], bashH: [-1.45, .35, .0, -.45, -.1, 0, -.6, -1.5, .3, .55, 0, -.1, .12, -1.4], bashF: [-1.3, .35, .0, -.7, -.3, 0, -.5, -1.6, .26, .4, 0, -.08, .11, -1.5],
  leapA: [-.5, .1, .4, -.9, -2.3, 0, -.3, -.7, .3, -.2, 0, -.2, .22, -1.9], leapB: [-.3, .1, .5, -.8, -2.75, 0, -.25, -.85, .1, -.3, 0, -.05, .26, -2.4], leapH: [-.3, 0, .6, -.8, -1.05, 0, .05, -.12, .5, .3, 0, -.2, .2, .2], leapF: [.1, 0, .6, -.8, -.8, 0, .25, -.15, .62, .5, .06, -.25, .24, .6],
  grabA: [-1.35, 0, 1.0, -.5, -1.35, 0, -1.0, -.5, .14, 0, 0, -.05, .1, 0], grabB: [-1.4, 0, 1.2, -.4, -1.4, 0, -1.2, -.4, .1, 0, 0, -.05, .13, 0], grabH: [-1.3, .1, .1, -1.25, -1.3, 0, -.1, -1.25, .24, 0, 0, .1, .1, 0], grabF: [-1.3, .1, .1, -1.35, -1.3, 0, -.1, -1.35, .2, 0, 0, .1, .09, 0],
});

// ---- somebody goes down, and the rest of them see it. Some flinch; now and then one of them takes it badly
function foesFeel(dead) { if (ZG.on && FOES.on && ZG.feel) ZG.feel(dead); if (!FOES.on || CO || ZG.on || G.zeroG) return; let raged = false; for (const o of enemies) { if (o === dead || !o.alive || o.T.poise || o.T.noFlinch || o.wake > 0 || o.state !== 'idle' || o.ga && o.ga.k === 'fetch' || Math.hypot(o.x - dead.x, o.z - dead.z) > 7) continue; o.nerve = o.nerve ?? Math.random();
    if (o.nerve > .7 && !raged) { raged = true; gest(o.h, 'rage'); o.cd = Math.min(o.cd, .7); o.orbT = 0; } else { o.shy = rnd(.5, .95); o.shyAt = dead; gest(o.h, 'shy', o.shy + .2); o.cd = Math.max(o.cd, .55); } } }
function shyMove(e, dt, toP) { if (!(e.shy > 0)) return null; e.shy -= dt; if (e.loot || e.family === 'warden' && e.shieldUp) return null; return { sp: -1.5, a: toP }; }
// standing off, waiting for his go: he doesn't just walk round her
function ringGest(e, dt) { e.gT = (e.gT ?? rnd(.4, 2.5)) - dt; if (e.gT > 0 || e.h.gst || e.hp < e.T.hp * .45 || e.T.noFlinch) return; e.gT = rnd(3.5, 7.5); const kin = foeKin(e), bar = e.T.weapon === 'bar' && !e.disarmed, k = e.T.shield && e.shieldUp ? 'knock' : bar && Math.random() < .5 ? 'slap' : ['beckon', 'roll', kin === 'poach' ? 'roll' : 'point'][(Math.random() * 3) | 0];
  gest(e.h, k); if (k === 'slap' || k === 'knock') for (let i = 0; i < 2; i++) after(() => { if (e.alive && e.h.gst && e.h.gst.k === k) { const v = .05 * clamp(1 - Math.hypot(e.x - player.x, e.z - player.z) / 12, 0, 1); tone(k === 'knock' ? 210 : 130, .09, 'triangle', v, -50); noise(.05, v * .8, 1400); } }, 260 + i * (k === 'knock' ? 785 : 838)); }
function noticeHer(e) { if (e.seen || e.wake > 0) return; e.seen = true; if (!FOES.on || CO || ZG.on || G.zeroG || e.T.noFlinch || G.enc && G.enc.noticed) return; if (G.enc) G.enc.noticed = true; if (enemies.filter(o => o.alive).length > 1) { gest(e.h, Math.random() < .5 ? 'point' : 'call'); e.cd = Math.max(e.cd, .8); } }
// they weren't stood there waiting for her: bent over something, or looking the other way. Then somebody hears the door
function wakeTick(e, dt, toP) { if (e.busyT === undefined) { e.busyT = 0; if (!FOES.on || CO || G.bout || ZG.on || G.zeroG || e.T.poise || e.T.noFlinch || e.wake < .45 || e.wake > 2.2 || Math.hypot(player.x - e.x, player.z - e.z) < 3) { e.yaw = toP; return; } e.busyT = Math.max(.3, Math.min(e.wake, .5)); e.yaw = toP + (Math.random() < .5 ? -1 : 1) * rnd(1.1, 2.2); if (!e.T.ranged) gest(e.h, 'rummage', e.wake); }
  if (!e.busyT) { e.yaw = toP; return; } if (e.wake < e.busyT) { if (!e.heard) { e.heard = true; gest(e.h, 'start'); } e.yaw += angDiff(e.yaw, toP) * Math.min(1, dt * 13); if (e.wake <= dt) e.yaw = toP; } }
const hurtTick = (e, dt) => { if (e.T.poise && !e.T.noFlinch && e.alive) return; /* the big ones: bossTick, 16f */ const w = e.alive && !e.T.noFlinch && !e.T.poise ? clamp((.5 - e.hp / e.T.hp) / .25, 0, 1) : 0; e.h.hurt = damp(e.h.hurt || 0, w, 3, dt); };

// ---- held. Arms round her; every press is a bit more room, and the elbow that ends it is hers
const HELD = { e: null, t: 0, n: 0, need: 4, max: 2.4, jerk: 0 }; window.HELD = HELD;
function heldStart(e) { const p = player; if (p.hp <= 0 || G.cut || G.t - FOES.held < 14 && FOES.held) return; FOES.held = G.t; HELD.e = e; HELD.t = HELD.n = HELD.jerk = 0; p.state = 'held'; p.st = 0; p.dur = 9; p.vx = p.vz = 0; p.lunge = 0; p.string = null; p.buffer = false; p.buf = null; e.state = 'hold'; e.st = 0; e.vx = e.vz = 0;
  hint(`He's got hold of you · keep hitting ${KEY.atk || 'STRIKE'}`, 2.4); for (const o of enemies) if (o !== e && o.alive && !o.T.ranged && o.state === 'idle' && Math.hypot(o.x - p.x, o.z - p.z) < 4) { gest(o.h, 'point', .7); o.cd = Math.min(o.cd, .5); break; } }
function heldEnd(e, how) { const p = player; HELD.e = null; if (p.state === 'held') { p.state = 'idle'; p.st = 0; } if (e && e.state === 'hold') { e.state = 'idle'; e.st = 0; e.cd = rnd(1, 1.6); } if (e) e.mv = null; if (!e || !e.alive) return;
  if (how === 'out') { e.state = 'stagger'; e.st = -.35; p.inv = Math.max(p.inv, .5); startAction('elbow'); }
  else if (how === 'thrown') { const f = facingVec(e.yaw); p.inv = 0; if (hurtPlayer(8, f[0], f[1]) && p.hp > 0) playerKnockdown(f[0] * 4, f[1] * 4); } }
function heldTick(p, dt) { const e = HELD.e; if (!e || !e.alive || e.state !== 'hold' || G.cut || SIDE.on) { heldEnd(e); return; } HELD.t += dt; HELD.jerk = Math.max(0, HELD.jerk - dt * 5);
  const n = ['atk', 'shove', 'dodge'].filter(k => pressed.has(k)).length; pressed.clear(); if (n) { HELD.n += n; HELD.jerk = 1; HELD.side = -(HELD.side || 1); shake(.06); buzz(12); SFX.whiff && SFX.whiff(false); }
  const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) || 1, D = .5 * (1 + (e.T.scale || 1)) / 2, st = (d - D) * Math.min(1, dt * 14); moveCircle(e, -dx / d * st, -dz / d * st, .3); p.yaw += angDiff(p.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 14); e.yaw = Math.atan2(-dx, -dz); p.vx = p.vz = 0;
  if (HELD.n >= HELD.need) heldEnd(e, 'out'); else if (HELD.t > HELD.max) heldEnd(e, 'thrown'); }
function heldPose(p, tgt) { const s = Math.sin(G.t * 11), j = HELD.jerk * (HELD.side || 1); tgt.lArm = [-.55, 0, .12 + .1 * HELD.jerk]; tgt.rArm = [-.5, 0, -.12 - .1 * HELD.jerk]; tgt.lFore[0] = -1.55; tgt.rFore[0] = -1.6; tgt.spine[0] = -.16 + .05 * s; tgt.spine[1] = .4 * j + .05 * s; tgt.head[0] = -.3; tgt.head[1] = .3 * j; tgt.hips[1] = .15 * j; tgt.crouch = .05 + .04 * HELD.jerk; }

// ---- the last of them, hurt, with everybody else on the floor: sometimes that's enough. Hands up; then he goes to see to whoever's nearest
const YIELD_SAY = { ox: ['All right. All right! I\'m done. Look, I\'m done.', 'I\'ve put it down. It\'s down. Don\'t.'], oxAfter: ['I\'m done. I was done when the kid went down.'],
  crew: ['Done! I\'m done! Take the lot, I\'m not dying for a share.', 'Stop. Please. I\'ve only got forty hours left on my card.', 'You win. I\'ll say there were six of you.'],
  warden: ['That\'s... I\'m standing down. Log it how you like.', 'I\'ve a pension in four years. I\'m putting it down.'], out: ['Enough. Enough. Let me see to them.', 'I vote we stop. That\'s everyone who\'s awake.'],
  league: ['Stop! I give up! Is that a thing? I give up!', 'All right. You\'re exactly as bad as they said.'], poach: ['I was never here. I\'m going to go on not being here.'], any: ['All right! I\'m done.'] };
const YIELDS = /^(bruiser|gunner|rival|rivalGun|outworker|outworkerGun|warden|wardenGun|poacher|poacherGun|league\w*)$/;
function nerveCheck(e) { const E = G.enc; if (ZG.on) { if (ZG.nerve) ZG.nerve(e); return; } /* the ones who fly: 37c */ if (!FOES.on || CO || FF || !E || E.done || G.cut || G.bout || ZG.on || G.zeroG || LITE.k || !YIELDS.test(e.type) || e.T.poise || e.loot || e.y > .3 || e.hp <= 0 || e.hp > e.T.hp * (E.headless ? .8 : .5) || E.yielded !== undefined || G.count - (E.c0 || 0) < 2 || enemies.some(o => o !== e && o.alive)) return;
  E.yielded = Math.random() < FOES.yield * (E.headless ? 1.5 : 1); if (E.yielded) yieldNow(e); }
function yieldNow(e) { if (HELD.e === e) heldEnd(e); e.alive = false; e.state = 'yield'; e.st = 0; e.vic = null; e.react = null; e.mv = null; e.shy = 0; e.vx *= .3; e.vz *= .3; e.yield = { t: 0, ph: 'up', x: 0, z: 0 }; e.h.hurt = .8; e.h.warn.visible = false; e.h.weaponMat.emissiveIntensity = 0; e.h.visorMat.emissive.setHex(e.T.visor); e.h.visorMat.emissiveIntensity = .3; if (e.aimLine) e.aimLine.visible = false; e.h.tilt.rotation.x = 0; e.h.tilt.position.set(0, 0, 0);
  if (e.h.wk && e.h.hand && !e.disarmed) { e.h.hand.children.forEach(c => { if (c.isMesh) c.visible = false; }); const o = e.x + Math.cos(e.yaw) * .5, q = e.z - Math.sin(e.yaw) * .5, b = box(.05, .05, .8, M.beam, o, .03, q); b.rotation.y = e.yaw + .7; b.userData.soft = true; e.yield.bar = b; after(() => SFX.clang(), 260); } e.h.wk = null; e.h.cast = { ...castLook(e.h), carry: 'hang', guard: 'gBrawl', atk: 'fist' };
  gest(e.h, 'up'); G.count++; bigCount(G.count); player.string = null; const F = fightFaction(e), pool = YIELD_SAY[F] || YIELD_SAY.any, who = (FIGHT_TALK[F] || {}).who || 'CREW!'; say({ ...L(who, talkPick('yield-' + F, pool)), soft: 1 }); }
const YKNEEL = vicMake({ lArm: [-.75, 0, .1], rArm: [-1.0, 0, -.05], lFore: -.7, rFore: -.45, spine: [.5, 0, 0], head: [.25, 0, 0], lLeg: [-1.5, 0, .12], rLeg: [.12, 0, -.1], lKnee: 1.55, rKnee: 1.6, crouch: .34 }), YSIT = vicMake({ lArm: [-.95, 0, .3], rArm: [-.95, 0, -.3], lFore: -.7, rFore: -.7, spine: [.5, 0, 0], head: [.4, 0, 0], lLeg: [-2.0, 0, .2], rLeg: [-1.85, 0, -.2], lKnee: 1.75, rKnee: 1.7, crouch: .5 });
function yieldTick(e, dt) { const y = e.yield, h = e.h, dx = player.x - e.x, dz = player.z - e.z, d = Math.hypot(dx, dz) || 1, toP = Math.atan2(dx, dz); y.t += dt; if (d > 26) e.st += dt; else e.st = 0; let sp = 0, a = toP;
  if (y.ph === 'up') { if (d < 3.4 && y.t < 3) { sp = 1; a = toP + Math.PI; } e.yaw += angDiff(e.yaw, toP) * Math.min(1, dt * 6); if (y.t > 3.2) { y.ph = 'go'; y.t = 0; if (h.gst) h.gst.dur = h.gst.t + .3; let b = null, bd = 13; for (const o of enemies) { if (o === e || o.alive || o.yield || !o.h.rd || !o.h.rd.R || !o.h.root.visible) continue; const q = o.h.rd.R.pel.p, k = Math.hypot(q.x - e.x, q.z - e.z); if (k < bd) { bd = k; b = q; } } y.to = b; if (!b) y.ph = 'sit'; } }
  else if (y.ph === 'go') { const tx = y.to.x - e.x, tz = y.to.z - e.z, q = Math.hypot(tx, tz); a = Math.atan2(tx, tz); e.yaw += angDiff(e.yaw, a) * Math.min(1, dt * 5); if (q < .85 || y.t > 9) { y.ph = q < 2 ? 'tend' : 'sit'; y.t = 0; } else sp = 1.7; }
  else if (y.ph === 'tend') e.yaw += angDiff(e.yaw, Math.atan2(y.to.x - e.x, y.to.z - e.z)) * Math.min(1, dt * 4);
  const fr = Math.exp(-8 * dt); e.vx *= fr; e.vz *= fr; if (e.y > 0) e.y = Math.max(0, e.y - 3 * dt); moveCircle(e, (e.vx + Math.sin(a) * sp) * dt, (e.vz + Math.cos(a) * sp) * dt, .36); e.speed = damp(e.speed || 0, sp, 8, dt); e.phase += dt * strideRate(e.speed);
  h.root.position.set(e.x, e.y, e.z); h.root.rotation.y = e.yaw; h.shadow.position.y = .015; hpBar(e); h.hurt = damp(h.hurt || 0, .6, 2, dt);
  if (y.ph === 'tend' || y.ph === 'sit' || y.ph === 'kneel') { const p = vicCopy(y.ph === 'sit' ? YSIT : YKNEEL), s = Math.sin(G.t * 2.1); p.spine[0] += .03 * s; const near = d < 3 ? clamp(angDiff(e.yaw, toP), -1.1, 1.1) : 0; if (y.ph === 'tend') { p.rArm[0] += .08 * Math.sin(G.t * 3.1); if (near) { p.head[0] = -.2; p.lArm = [-1.5, 0, .5]; p.lFore[0] = -1.2; } } p.head[1] = near * .8; if (y.ph === 'kneel') { p.head[0] = y.t > 1.3 ? -.42 : .35; p.spine[0] = y.t > 1.3 ? .28 : .6; } h.pose(poseDetail(p, { state: 'hit', t: G.t }), 7, dt); bodyOnFloor(h, 0, 0); }
  else { h.tilt.rotation.x = 0; h.tilt.position.set(0, 0, 0); h.pose(poseFor({ state: 'idle', t: G.t, phase: e.phase, speed: e.speed, guard: false, since: 9, h }), 12, dt); } }

// ---- her side fights like people too: they step in to him, and it isn't the same blow every time
const ALLY_BLOWS = { cordon: ['chop', 'boot', 'side'], out: ['long', 'boot', 'side'], ruslan: ['fist', 'boot', 'fist'], old: ['butt'], con: ['fist', 'boot'] };
function allyBlow(a) { const h = a.h; if (!a.own) { a.own = true; h.cast = { ...castLook(h) }; a.kin = CAST_NAME[h.face && h.face.name] || (h.cls === 'escort' ? 'cordon' : 'out'); a.atk0 = h.cast.atk; } const L = ALLY_BLOWS[a.kin]; h.cast.atk = !L || Math.random() < .35 ? a.atk0 : L[(Math.random() * L.length) | 0]; if (!h.wk && !['fist', 'boot', 'butt'].includes(h.cast.atk)) h.cast.atk = 'fist'; }
FOES.do = { moveSet, yieldNow, gest, heldStart, foeSees, foesFeel }; // for tests
