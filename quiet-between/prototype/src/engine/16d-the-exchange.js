// ---------------------------------------------------------------- the exchange: which blow comes next, what it does to him, whose turn it is
// Strings. STRIKE STRIKE STRIKE used to be jab, cross, knee, every time. Now it's a string of four picked for where he is and
// what she did last, and it turns into a finish the moment he's ready to go down.
Object.assign(ACTIONS, {
  hook: { dur: .4, hit: .15, dmg: 11, reach: 1.45, push: 3.2, up: 0 }, bodyhook: { dur: .42, hit: .155, dmg: 11, reach: 1.45, push: 2, up: 0 }, elbow: { dur: .4, hit: .145, dmg: 12, reach: 1.35, push: 3, up: 0 },
  lowkick: { dur: .44, hit: .175, dmg: 10, reach: 1.6, push: 1.4, up: 0 }, headbutt: { dur: .46, hit: .19, dmg: 13, reach: 1.2, push: 4, up: 0 },
  teep: { dur: .56, hit: .235, dmg: 17, reach: 1.85, push: 10, up: .5, down: true }, roundhouse: { dur: .62, hit: .26, dmg: 21, reach: 1.75, push: 8, up: .8, down: true } });
Object.assign(ACTIONS.knee, { up: 1, push: 5, down: true }); Object.assign(ACTIONS.heavy, { up: 1.6, down: true });
Object.assign(HIT_W, { hook: .6, bodyhook: .55, elbow: .65, lowkick: .5, headbutt: .7, teep: .85, roundhouse: .95 });
const STRINGS = [['jab', 'cross', 'hook', 'knee'], ['jab', 'bodyhook', 'elbow', 'roundhouse'], ['cross', 'hook', 'lowkick', 'roundhouse'], ['jab', 'elbow', 'headbutt', 'teep'], ['lowkick', 'cross', 'bodyhook', 'knee'], ['jab', 'cross', 'lowkick', 'teep']]; window.STRINGS = STRINGS;
const LAST = STRINGS.map(s => s[3]), LINK_T = .5, FINISH_HP = 18;
let stringN = -1;
function stringPick(p) { let n; const first = G.t - (p.comboT || -9) > 6, d = (t => t ? Math.hypot(t.x - p.x, t.z - p.z) : 9)(strikeTarget()); if (first) n = 0; else { const suit = stringSuits(p, strikeTarget()) /* the way the stick's pushed (16i) */, ok = suit ? suit.filter(i => suit.length < 2 || i !== stringN) : STRINGS.map((s, i) => i).filter(i => i !== stringN && !(d > 2.4 && s0far(i))); n = ok[(Math.random() * ok.length) | 0] ?? 0; } stringN = n; p.string = STRINGS[n]; p.link = 0; return p.string[0]; }
const s0far = i => STRINGS[i][0] === 'lowkick'; // that one needs him near
const inString = p => !!p.string && p.string[p.link] === p.state;
// the next blow, or null at the end of the string. A man who's reeling and nearly done gets finished instead
function stringNext(p) { const t = p.lungeTo && p.lungeTo.alive ? p.lungeTo : strikeTarget(); if (finishable(t) && Math.hypot(t.x - p.x, t.z - p.z) < 2.4) { finish(p, t); return true; }
  if (!p.string || p.link >= p.string.length - 1) return false; p.link++; startAction(p.string[p.link]); return true; }
// ---- finishing: any one of them who's reeling with little left, or a big one whose balance has gone
const finishable = e => !!e && e.alive && e.y < .4 && e.state === 'stagger' && (e.hp <= FINISH_HP || e.open > G.t) && !e.T.noFlinch;
const FINISHES = ['kneeface', 'reap', 'dropelbow', null]; let finishN = 0; // null: the double leg, the one it always was
Object.assign(HOLD, { kneeface: .56, reap: .5, dropelbow: .66 });
Object.assign(GRIPS, { kneeface: [['l', 'head', [-.09, 0, -.06], (u, a) => a < 0 ? hsm(.15, .6, u) : 1 - hsm(.04, .16, a)], ['r', 'head', [.09, 0, -.06], (u, a) => a < 0 ? hsm(.15, .6, u) : 1 - hsm(.04, .16, a)]],
  reap: [['l', 'rArm', [0, -.14, .05], (u, a) => a < 0 ? hsm(.1, .5, u) : 1 - hsm(.1, .3, a)], ['r', 'chest', [.05, .14, .15], (u, a) => a < 0 ? hsm(.1, .5, u) : 1 - hsm(.12, .34, a)]],
  dropelbow: [['l', 'chest', [-.02, .16, .12], (u, a) => a < 0 ? hsm(.1, .5, u) : 1 - hsm(.02, .14, a)]] });
function finish(p, t) { const big = !!t.T.poise; finishN = (finishN + 1 + ((Math.random() * 2) | 0)) % FINISHES.length; let k = FINISHES[finishN]; if (big && (k === 'reap' || k === null)) k = 'kneeface'; p.target = t; p.special = k; p.string = null; startAction('takedown', t); p.inv = Math.max(p.inv, .55); if (!big || t.hp <= ACTIONS.takedown.dmg) { G.slowmo = .5; G.slowK = .42; } PUNCH.zoom = Math.max(PUNCH.zoom, 5); }
// what a finish does as it lands (from specialMove, 16)
function finishLand(sp, t, f) { if (!(sp in HOLD) || !FINISHES.includes(sp)) return false; const S = { kneeface: [1.5, 2.2, .5], reap: [.6, .2, .4], dropelbow: [1.2, -.5, .5] }[sp]; damageEnemy(t, ACTIONS.takedown.dmg, f[0] * S[0], f[1] * S[0], Math.max(0, S[1]), 'takedown'); t.open = 0; hitstop(.15); shake(S[2]); if (t.alive) { t.state = 'stagger'; t.st = -.8; } return true; }
// ---- a big one can't be floored by fists, but he can be put off his balance: every blow adds up, and drains when she lets him breathe
const BAL = { need: 100, of: { jab: 9, cross: 11, hook: 14, bodyhook: 14, elbow: 15, lowkick: 20, headbutt: 18, knee: 22, teep: 20, roundhouse: 26, heavy: 38, counter: 45, beam: 24, body: 40, wall: 40 }, drain: 9, wait: 1.6, open: 2.3 }; window.BAL = BAL;
function balance(e, from) { if (!e.T.poise || !e.alive || e.T.noFlinch || e.open > G.t) return; const n = BAL.of[from] * (e.stuck > G.t ? 1.6 : 1); if (!n) return; e.bal = (e.bal || 0) + n; e.balT = G.t; if (e.bal < BAL.need) return; e.bal = 0; e.open = G.t + BAL.open; e.state = 'stagger'; e.st = .4 - BAL.open; e.charging = false; SFX.clang(); shake(.25); burst(e.x, 1.5 * (e.T.scale || 1), e.z, 1.2, 0xffffff); if (!G.balHint) { G.balHint = true; hint(`Off balance · ${KEY.atk || 'STRIKE'} to finish it`, 4); } }
function balanceTick(e, dt) { if (!e.T.poise) return; if (e.bal && G.t - (e.balT || 0) > BAL.wait) e.bal = Math.max(0, e.bal - BAL.drain * dt); }
// ---- knocked off his feet and getting up again, for the last blow of a string: back, over his shoulders, up into a crouch (16b's fall)
function floorHim(e, f, push) { if (!e.alive || e.T.poise || e.T.noFlinch || e.sure > G.t || G.zeroG || e.y > .5) return; e.vic = vicNew(e, 'throw', 'after'); e.state = 'stagger'; e.st = -.75; e.vx = f[0] * push; e.vz = f[1] * push; e.vy = .55 * Math.sqrt(Math.max(1, G.gravity)); e.y = Math.max(e.y, .02); e.react = null; }
// ---- whose turn it is. Two of them work at a time; the others stand off at a few paces, spread round her and shifting, so each
// one coming in can be seen coming in
const TURN = { near: 2, ring: 3.1, slack: .5, pace: 1.15 }; window.TURN = TURN; let turnT = -1; const turnSet = new Set();
function hisTurn(e) { if (turnT !== G.t) { turnT = G.t; turnSet.clear(); const L = enemies.filter(o => o.alive && !o.T.ranged && !(o.wake > 0) && !o.fled).map(o => ({ o, s: Math.hypot(o.x - player.x, o.z - player.z) + Math.max(0, o.cd) * .9 - (o.turn ? 1.2 : 0) - (o.T.poise ? 1.5 : 0) - (o.state === 'windup' || o.state === 'strike' ? 9 : 0) })).sort((a, b) => a.s - b.s);
    L.forEach((q, i) => { q.o.turn = i < TURN.near; if (q.o.turn) turnSet.add(q.o); }); } return turnSet.has(e); }
function standOff(e, d, toP) { if (d > TURN.ring + 1.6) return null; e.orb = e.orb || (Math.random() < .5 ? 1 : -1); if (Math.random() < .004) e.orb = -e.orb;
  if (d < TURN.ring - TURN.slack) return { sp: -e.T.speed * .55, a: toP }; // backs off, still facing her
  const a = toP + e.orb * (Math.PI / 2 - clamp((d - TURN.ring) * .5, -.4, .6)); if (!inWalk(e.x + Math.sin(a) * .8, e.z + Math.cos(a) * .8, .36)) e.orb = -e.orb; return { sp: TURN.pace * (.6 + .4 * Math.sin(G.t * .9 + e.h.root.id)), a }; }
// ---- they don't all swing the same way twice, and some of them follow it with another
const ALT = { side: 'long', long: 'side', low: 'side', chop: 'side', fist: 'fist', maul: 'side', butt: 'butt', mach: 'mach' };
function swingPick(e) { const C = e.h.cast || castFor(e); if (!C) return; e.atk0 = e.atk0 || C.atk; const base = e.disarmed ? 'fist' : e.atk0; e.h.cast.atk = Math.random() < .4 ? ALT[base] || base : base; e.again = !e.T.poise && !e.T.ranged && !e.T.noFlinch && Math.random() < .3; }
function swingAgain(e, d) { if (!e.again || d > e.T.reach + .6 || !e.alive) return false; e.again = false; e.h.cast.atk = ALT[e.h.cast.atk] || e.h.cast.atk; e.state = 'windup'; e.mv = null; e.st = Math.max(0, e.T.windup - .4); e.struck = false; return true; } // .4 s to read the second one

// ---- somebody who's boxed before (the depot's chalk). Land a few and the arms go up: straights bounce off, and one comes back the moment the arms drop. A heavy, a shove or a knee opens them
const COVER = { gap: 1.3, t: .95, soak: .12, opens: ['heavy', 'shove', 'knee', 'teep', 'takedown', 'throw', 'grapple', 'counter', 'roundhouse', 'lowkick'] };
function coverCheck(e, dmg, from) { if (e.T.brain) return e.T.brain.take(e, dmg, from); /* somebody who knows her (hour.js) */ if (!e.T.boxer || !(from in HIT_W || BAL.of[from])) return dmg;
  if (e.cover > G.t) { if (COVER.opens.includes(from)) { e.cover = 0; e.run = -1; e.cd = Math.max(e.cd, .7); return dmg; } SFX.hit(.12); e.soaked = true; return Math.max(1, Math.round(dmg * COVER.soak)); }
  e.run = G.t - (e.runT ?? -9) < COVER.gap ? (e.run || 0) + 1 : 1; e.runT = G.t; if (e.sure > G.t) { e.run = 0; return Math.round(dmg * .6); } if (e.run >= e.T.boxer && e.state !== 'float' && !(e.open > G.t)) { e.run = 0; e.cover = G.t + COVER.t; e.answer = true; if (!G.coverHint) { G.coverHint = true; hint(`Arms up · hold ${KEY.atk || 'STRIKE'} for a heavy, or ${KEY.sh}, to open them`, 4); } } return dmg; }
function coverTick(e) { if (!e.T.boxer || !e.alive) return; if (e.cover > G.t) { if (e.state === 'stagger' && e.st > .16 || e.state === 'windup') { e.state = 'idle'; e.st = 0; } e.cd = Math.max(e.cd, .3); } else if (e.answer && e.cover) { e.answer = false; if (e.state === 'idle' && Math.hypot(player.x - e.x, player.z - e.z) < e.T.reach + .8) { e.state = 'windup'; e.st = 0; e.struck = false; e.cd = 0; e.sure = G.t + e.T.windup + .3; e.run = 0; if (!G.sureHint) { G.sureHint = true; hint(`Here it comes · ${KEY.dg}`, 2.5); } } } }
function coverPose(e, Q) { if (e.cover > G.t) { const s = Math.sin(G.t * 9) * .04; Q.lArm = [-1.5 + s, 0, -.12]; Q.rArm = [-1.58 - s, 0, .12]; Q.lFore = [-2.25, 0, 0]; Q.rFore = [-2.3, 0, 0]; } return Q; }
