// ---------------------------------------------------------------- more of how she fights: what she does from where she already is
// No new buttons. STRIKE and SHOVE read where her body is at that moment and make use of it:
//   out of a roll, or up off the floor   the rise: legs first, and the fist comes up with them
//   out of a leap back                   the spring: off the back foot and straight in again, long
//   over cover, or off a sprint          the boot she's already swinging; SHOVE from a sprint takes his legs in a slide
//   somebody behind her                  she doesn't turn round first: the elbow if he's close, the heel if he isn't
//   after a heavy                        the weight's still going round, so she goes with it: a back fist, at whoever's in the way
//   a bar in her hand                    she uses the bar
//   the stick, in a string               pushed in at him: close work. pulled away: boots, to make room. across: hooks and the long kick
// Everything here is close, quick, and takes what the room gives her; none of it is a show (LORE-BIBLE, "Fights").
Object.assign(ACTIONS, {
  rise: { dur: .46, hit: .16, dmg: 16, reach: 1.5, push: 3.4, up: .4 }, spring: { dur: .54, hit: .23, dmg: 15, reach: 1.7, push: 5, up: 0 },
  slide: { dur: .74, hit: .25, dmg: 14, reach: 1.75, push: 2.6, up: .3, down: true }, backelbow: { dur: .44, hit: .14, dmg: 13, reach: 1.45, push: 4, up: 0 },
  backkick: { dur: .56, hit: .2, dmg: 18, reach: 2.2, push: 10, up: .5, down: true }, backfist: { dur: .58, hit: .24, dmg: 19, reach: 1.85, push: 7, up: .6, arc: 2.3, down: true },
  barside: { dur: .46, hit: .18, dmg: 11, reach: 2, push: 4, up: 0, arc: 1.5 }, barback: { dur: .44, hit: .17, dmg: 11, reach: 2, push: 4, up: 0, arc: 1.5 }, barover: { dur: .6, hit: .26, dmg: 20, reach: 1.95, push: 5, up: .3, down: true } });
// what each of them is, to whoever it lands on: how hard, where, whether it opens a guard. Everything that asks about a blow by name (15, 16d, 16f, hour) hears this
const KIN = { rise: 'headbutt', spring: 'elbow', slide: 'lowkick', backelbow: 'elbow', backkick: 'teep', backfist: 'roundhouse', barside: 'hook', barback: 'elbow', barover: 'heavy' };
const HAND_BLOW = ['jab', 'cross', 'hook', 'bodyhook', 'elbow', 'headbutt'], FOOT_BLOW = ['knee', 'teep', 'roundhouse', 'lowkick'], isBlow = n => HAND_BLOW.includes(n) || FOOT_BLOW.includes(n) || n in KIN;
Object.assign(TRAIL_OF, { rise: ['rWrist', .13, 0xffc070], spring: ['rWrist', .13, 0xffc070], slide: ['rAnkle', .15, 0xffc070], backelbow: ['rFore', .13, 0xffd890], backkick: ['rAnkle', .16, 0xffb060], backfist: ['rWrist', .17, 0xffb060], barside: ['bar', .16, 0xffc070], barback: ['bar', .16, 0xffc070], barover: ['bar', .2, 0xffa050] });
const MORE = { behind: 2.05, near: 1.35, far: 2.4, after: .3 }; window.MORE = MORE;
// ---- the blow she means turns into the one that fits (from startAction, before anything else is decided)
function blowFits(name, t) { const P = player; if (!t || P.runHit) return P.armedT > 0 ? barFits(name) : name; const d = Math.hypot(t.x - P.x, t.z - P.z);
  if ((HAND_BLOW.includes(name) || FOOT_BLOW.includes(name)) && d < MORE.far && Math.abs(angDiff(P.yaw, Math.atan2(t.x - P.x, t.z - P.z))) > MORE.behind) { tellMove('back', 'She doesn\'t have to turn round · point at somebody behind her and strike'); return d < MORE.near * (t.T.scale || 1) ? 'backelbow' : 'backkick'; }
  return P.armedT > 0 ? barFits(name) : name; }
let barN = 0; const barFits = n => !player.bar ? n : HAND_BLOW.includes(n) ? (barN++ % 2 ? 'barback' : 'barside') : n === 'knee' && !player.runHit || n === 'teep' || n === 'roundhouse' ? 'barover' : n;
const told = {}; function tellMove(k, line) { if (told[k]) return; told[k] = 1; hint(line, 3.5); }
// ---- STRIKE when she isn't already in a string: is there a better way to start than a jab? Returns true if it began one
function strikeFrom(p) { const far = p.was === 'hop' && p.face && p.face.alive && !p.face.fled ? p.face : null, t = strikeTarget() || far, since = G.t - (p.wasT ?? -9), d = t ? Math.hypot(t.x - p.x, t.z - p.z) : 9; if (since > MORE.after || !t) return false;
  if (p.was === 'roll' || p.was === 'getup') { p.string = ['rise', 'elbow', 'lowkick', 'roundhouse']; p.link = 0; startAction('rise'); tellMove('rise', `Out of a roll · ${KEY.atk || 'STRIKE'} comes up from the floor with her`); return true; }
  if (p.was === 'hop' && d < 5) { p.string = ['spring', 'hook', 'elbow', 'teep']; p.link = 0; startAction('spring'); tellMove('spring', `Leap back, then ${KEY.atk || 'STRIKE'} · she's in again before they've finished missing`); return true; }
  if (p.was === 'vault') { p.runHit = true; p.string = null; startAction('teep'); tellMove('vault', 'Over the top and boots first'); return true; }
  return false; }
// remembered from one frame to the next: what she's just come out of (run at the top of her update)
function cameFrom(p) { const s = p.state; if (s !== p.wasSt) { const o = p.wasSt; if (s === 'idle' || s === 'run') { if (o === 'dodge') { p.was = p.wasRoll ? 'roll' : 'hop'; p.wasT = G.t; } else if (o === 'vault' || o === 'getup') { p.was = o; p.wasT = G.t; } } p.wasSt = s; } if (s === 'dodge') p.wasRoll = p.rolling; }
// ---- the stick in a string: which strings suit the way she's pushing
function stringSuits(p, t) { if (!t || (p.wishM || 0) < .35) return null; const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz) || 1, c = (dx * p.wishX + dz * p.wishZ) / (d * (Math.hypot(p.wishX, p.wishZ) || 1)); return c > .75 ? [1, 3] : c < -.35 ? [5] : [2, 4]; }
// ---- her body and the way the blow goes aren't the same thing: she's drawn turned from it by this much. A snap of the head toward somebody new is eased
// over a few frames, a back strike keeps her back to him until it's landed, a spin goes all the way round
function bodyTurnStart(p, from, name) { const o = angDiff(p.yaw, from); p.bodyOff = o; p.bodySgn = o < 0 ? -1 : 1; }
function bodyTurn(p, dt) { const A = ACTIONS[p.state], k = p.dur ? clamp(p.st / p.dur, 0, 1) : 1;
  if (A && (p.state === 'backkick' || p.state === 'backelbow')) { const h = A.hit / A.dur; if (k < h + .1) { p.bodyOff = damp(p.bodyOff || 0, Math.PI * p.bodySgn, 30, dt); return p.bodyOff; } p.bodyOff = Math.PI * p.bodySgn * (1 - hsm(h + .1, .96, k)); return p.bodyOff; }
  if (p.state === 'backfist') { const h = A.hit / A.dur; p.bodyOff = 0; return -(k < h ? 1.5 * Math.PI * Math.pow(hsm(0, h * 1.1, k) / hsm(0, h * 1.1, h), 1.15) : lerp(1.5, 2, hsm(h, .8, k)) * Math.PI); }
  if (lasBack(p)) return p.bodyOff = angDiff(p.yaw, LH.yaw); // 16j
  if (p.bodyOff) { p.bodyOff *= Math.exp(-26 * dt); if (Math.abs(p.bodyOff) < .004) p.bodyOff = 0; } return p.bodyOff || 0; }
// ---- the shapes. Same terms as 08e: e -.22 wound back, 0 stance, 1 contact
Object.assign(FMOVES, {
  // up out of the roll: everything folded, then the legs, the hips and last the fist, straight up the middle of him
  rise: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22, low = Math.max(u, 1 - Math.min(1, g * 1.6 + .001)) * (g > 0 || u > 0 ? 1 : 0);
    p.hips[1] = -.42 - .2 * u + 1.0 * g; p.spine = [.16 + .34 * low - .24 * g, .2 - .1 * u + .1 * g, .1 * g]; p.head = [.2 - .34 * g, .26 - .7 * g, 0];
    p.rArm = [-.5 + .45 * low - 1.35 * g, 0, -.14 + .3 * g]; p.rFore[0] = -1.75 - .1 * low + .62 * g; p.rClav[2] = -.18 * g; p.rWrist = [-.1, -.6 * g, 0]; p.lArm = [-1.05, 0, .1 + .1 * g]; p.lFore[0] = -2.2;
    p.lStep[2] = .12 * g; p.rStep[2] = .06 * g; p.fYaw[1] = .8 * g; p.lKnee[0] = .32 + .7 * low - .14 * g; p.rKnee[0] = .38 + .7 * low - .12 * g; p.crouch = .1 + .27 * low - .08 * g; p.rHeel = 1.05 * g; },
  // back in: she's landed on the back foot, and the back foot throws her
  spring: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 - .22 * u + .98 * g; p.hips[0] = .1 * g; p.fYaw[0] = .3 * g; p.spine = [.2 + .12 * u + .16 * g, .2 - .12 * u + .52 * g, 0]; p.head = [.1 - .1 * g, .26 - .72 * g, 0];
    p.rArm = [-.62 + .3 * u - .98 * g, 0, -.12 - .3 * u + .02 * g]; p.rFore[0] = -2.1 + 1.98 * g; p.rClav[2] = -.2 * g; p.rWrist = [-.05, 0, .4 * g]; p.lArm = [-1.0 + .5 * g, 0, .06 + .1 * g]; p.lFore[0] = -2.1 - .1 * g;
    p.lStep[2] = .2 * g; p.fFree[1] = Math.min(1, g * 3); p.rLeg = [.22 + .72 * g, 0, -.12]; p.rKnee[0] = .38 + .3 * u + .42 * g; p.rPoint = .8 * g; p.lKnee[0] = .36 + .4 * u + .22 * g; p.crouch = .1 + .16 * u + .06 * g; },
  // the slide: down onto the left hip, that leg folded under, the right one out in front of her at the height of his ankles
  slide: (p, e) => { const g = Math.min(1, Math.max(0, e + .22) / .8), u = Math.sin(Math.PI * Math.min(1, g)), a = g * g * (3 - 2 * g); p.fRaw = a;
    p.fFree = [Math.min(1, a * 2.5), Math.min(1, a * 2.5), 0]; p.hips = [-.84 * a, -.42 + .1 * a, .3 * a]; p.spine = [.12 + .36 * a, .2 - .1 * a, -.22 * a]; p.head = [.14 + .1 * a, .26 - .1 * a, -.1 * a]; p.crouch = .09 + .645 * a + .02 * u;
    p.rLeg = [.22 - .94 * a, .1 * a, -.12 + .2 * a]; p.rKnee[0] = .38 - .22 * a + .7 * u * (1 - a); p.lLeg = [-.24 - .5 * a, .5 * a, .1 + .62 * a]; p.lKnee[0] = .32 + 1.8 * a; p.rAnkle = [-.12 * a, 0, 0]; p.lAnkle = [0, 0, 0];
    { const q = { hips: p.hips, crouch: p.crouch }; for (const k of ['Leg', 'Knee', 'Ankle', 'Toe']) q['l' + k] = p['l' + k].slice(); tmPlace(q, 'l', 1, -.04, .13, .27, 1.25, .5, 0); tmMixLeg(p, 'l', q, a); } // that shin flat on the deck under the other knee
    p.lArm = [-1.0 + 1.62 * a, 0, .02 + .6 * a]; p.lFore[0] = -1.94 + 1.5 * a; p.lWrist = [-.9 * a, 0, 0]; p.rArm = [-.76 - .3 * a, 0, -.12 - .5 * a]; p.rFore[0] = -2.18 + 1.2 * a; },
  // the elbow, straight back. She looks first, over that shoulder; the other hand's on her own fist to push it
  backelbow: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 + .3 * u - .5 * g; p.spine = [.14 + .1 * u - .2 * g, .2 + .3 * u - .62 * g, -.08 * g]; p.head = [.12, .1 - .9 * Math.max(u, g), .06 * g];
    p.rArm = [-1.0 - .35 * u + 1.92 * g, 0, -.08 - .16 * g]; p.rFore[0] = -1.75 - .1 * g; p.rClav[2] = -.08 * g; p.lArm = [-1.05 + .25 * g, 0, -.3 * g]; p.lFore[0] = -1.9 + .2 * g;
    p.rStep[2] = -.1 * g; p.fYaw[1] = -.35 * g; p.rKnee[0] = .38 + .22 * g; p.lKnee[0] = .32; p.crouch = .1 + .04 * u + .07 * g; p.lHeel = .4 * g; },
  // the heel, straight back, her weight thrown the other way to pay for it
  backkick: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22, ch = Math.min(1, Math.max(0, e + .22) * 2.4) * (1 - g);
    p.fRaw = Math.min(1, ch + g); p.fFree[1] = Math.min(1, ch * 3 + g * 3); p.hips = [.5 * g + .15 * ch, -.42 - .06 * g, .1 * g]; p.spine = [.14 + .52 * g + .2 * ch, .2 - .34 * g, 0]; p.head = [-.1 - .3 * g, -.2 - .92 * g, .1 * g];
    p.rLeg = [.22 - 1.25 * ch + .72 * g, 0, -.08 * g]; p.rKnee[0] = .38 + 1.55 * ch - .3 * g; p.rAnkle = [-.42 * g, 0, 0];
    p.lArm = [-1.15, 0, .16]; p.lFore[0] = -1.7; p.rArm = [-.8 + .3 * g, 0, -.3 - .2 * g]; p.rFore[0] = -1.8 + .3 * g; p.lKnee[0] = .36 + .2 * u + .06 * g; p.crouch = .1 + .06 * u; },
  // round after a heavy: the arm's a rope with a fist on the end. At contact it points at him and she's side on
  backfist: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22, q = Math.min(1, g * 1.5);
    p.hips[1] = -.42 + .3 * u + .1 * g; p.spine = [.16 - .04 * g, .2 + .25 * u - .42 * g, -.06 * g]; p.head = [.08, .26 - 1.25 * q, 0];
    p.rArm = [-.76 + .5 * q, 0, -.12 - 1.38 * q]; p.rFore[0] = -2.18 + 1.5 * q + .55 * g; p.rClav[2] = -.18 * g; p.rWrist = [-.25 * g, 0, 0]; p.lArm = [-1.1, 0, .05]; p.lFore[0] = -2.3;
    p.fFree[1] = .85 * Math.sin(Math.PI * Math.min(1, g)); p.rLeg = [.3, 0, -.2]; p.rKnee[0] = .5 + .2 * u; p.lKnee[0] = .38; p.crouch = .1 + .05 * u + .02 * g; p.lHeel = .7 * q * (1 - .6 * g); },
  // the bar, forehand: from behind her shoulder, level, hips first
  barside: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 - .34 * u + .86 * g; p.spine = [.14 + .1 * g, .2 - .34 * u + .16 * g, -.05 * u]; p.head = [.18, .26 + .3 * u - .5 * g, 0];
    p.rArm = [-1.0 + .1 * u - .3 * g, 0, -.4 - .85 * u + .5 * g]; p.rFore[0] = -1.75 - .25 * u + 1.45 * g; p.rWrist = [-.3 * u + .95 * g, .2 * g, -.25 * g]; p.rClav[2] = -.14 * g; p.lArm = [-1.0 + .75 * g, 0, .08 + .3 * g]; p.lFore[0] = -1.95 + .4 * g;
    p.lStep[2] = .1 * g; p.fYaw[1] = .85 * g; p.lKnee[0] = .34 + .16 * g; p.rKnee[0] = .4 + .06 * u; p.crouch = .1 + .05 * u + .03 * g; p.rHeel = .9 * g; },
  // and back again along the same line, from her far hip
  barback: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 + .62 * u - .1 * g; p.spine = [.16 + .06 * u, .2 + .4 * u - .5 * g, .04 * g]; p.head = [.18, .26 - .75 * u + .2 * g, 0];
    p.rArm = [-.95 - .05 * u - .42 * g, 0, .5 * u - .42 * g]; p.rFore[0] = -1.7 - .1 * u + 1.4 * g; p.rWrist = [.2 * u + .85 * g, 0, .5 * u + .1 * g]; p.lArm = [-.9, 0, .1 + .3 * g]; p.lFore[0] = -2.0 + .2 * g;
    p.lStep[2] = .06 * g; p.fYaw[0] = -.3 * g; p.lKnee[0] = .36 + .1 * g; p.rKnee[0] = .4; p.crouch = .1 + .06 * u; p.lHeel = .3 * u; },
  // both hands, and down
  barover: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22, up = Math.max(u, Math.sin(Math.PI * Math.min(1, g * .9)) * (1 - g) * 1.1);
    p.hips[1] = -.42 + .3 * g; p.spine = [.12 - .3 * up + .5 * g, .2 - .16 * g, 0]; p.head = [.16 + .12 * up - .22 * g, .26 - .14 * g, 0];
    p.rArm = [-1.2 - 1.45 * up + .12 * g, 0, -.02 + .1 * g]; p.lArm = [-1.2 - 1.4 * up + .1 * g, 0, -.22 - .1 * g]; p.rFore[0] = -1.5 - .1 * up + 1.15 * g; p.lFore[0] = -1.55 - .1 * up + 1.1 * g; p.rWrist = [-.45 * up + .8 * g, 0, 0]; p.lWrist = [-.2 * up + .4 * g, 0, 0];
    p.lStep[2] = .2 * g; p.rStep[2] = .04 * g; p.lKnee[0] = .34 + .34 * g; p.rKnee[0] = .4 + .24 * g; p.crouch = .1 - .02 * up + .13 * g; p.rHeel = 1 * g; },
});
Object.assign(FCONTACT, { rise: .35, spring: .43, slide: .34, backelbow: .32, backkick: .36, backfist: .41, barside: .39, barback: .39, barover: .43 });
// in the slide it's whatever of her is lowest that's on the deck, not her shoes: measured off the suit, the way the roll is (08b)
function slideFloor(p) { const H = p.h, hull = tmHull(H); H.tilt.rotation.set(0, 0, 0); H.tilt.position.set(0, 0, 0); H.root.updateMatrixWorld(true); let lo = 9; for (const [, o, pts] of hull) { const e = o.matrixWorld.elements; for (const v of pts) lo = Math.min(lo, e[1] * v.x + e[5] * v.y + e[9] * v.z + e[13]); } H.tilt.position.y = clamp((H.root.position.y - lo) / H.scale, -.4, .4); }
// the end of the bar, for the streak behind it
function barTip(p, v) { return p.bar && p.bar.parent ? (p.bar.updateWorldMatrix(true, false), v.set(0, 0, p.h.vrm ? -.4 : .4).applyMatrix4(p.bar.matrixWorld)) : null; }
setTimeout(() => { Object.assign(window.QB, { armPlayer, startAction, KIN }); }, 0); // for scripted checks
