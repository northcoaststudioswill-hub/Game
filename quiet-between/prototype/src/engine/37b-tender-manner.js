// ---------------------------------------------------------------- Tender's manner: how she stands, listens, talks and carries herself
// A layer over the pose the game has already chosen (idle, walk, fight), blended on top just before it's applied.
// Nothing here changes what she can do; it's who she is while she does it.
//   standing still   fidgets, one at a time: her father's check (hand to the clip at her hip), a rolled shoulder, arms
//                    folded with her weight on one hip, a slow look round the room, knuckles rubbed after a fight,
//                    hands on her hips, the filter gauge on her wrist, a hand to her neck, weight onto the other leg
//   someone speaks   she turns her head to them and listens, weight shifted, chin a little down
//   a radio voice    two fingers to her ear, head tipped, eyes off to one side
//   she speaks       her hands talk: small, clipped gestures, a nod on the stress. She's from the Vaults; she talks with her hands
//   her own thoughts (narration) she goes inward: head down a few degrees, still
//   moving           leans into a start and back into a stop; her head leads a turn; a slow stick is a walk, not a slow jog
//   something near   glances at whatever she could use or look at
//   hurt             under a third health she guards her ribs and carries one shoulder low
const MANNER = { w: {}, fid: null, next: 4, lastSp: 0, acc: 0, gest: 0, lineT: -9, still: 0 };
const _mix = (a, b, w) => { a[0] += (b[0] - a[0]) * w; a[1] += (b[1] - a[1]) * w; a[2] += (b[2] - a[2]) * w; };
const _ease = k => k * k * (3 - 2 * k);
// the fidgets: each returns the pose pieces it wants at progress k (0..1)
const FIDGETS = {
  line(t, k) { const reach = Math.min(1, k * 4) * Math.min(1, (1 - k) * 4), tug = Math.sin(k * Math.PI * 6) * .06 * reach; // hands, clip, breath
    return { rArm: [-.2 + tug, 0, .2], rFore: [-1.1 - tug, 0, 1], rWrist: [.2, 0, .3], head: [.32 * reach, .28 * reach, 0], spine: [.06, .1 * reach, 0], lArm: [-.1, 0, .16], rGrip: [.6, .2, .6] }; },
  shoulder(t, k) { const r = Math.sin(k * Math.PI * 2); return { lClavX: 1, lArm: [-.1 + r * .25, 0, .22 + Math.abs(r) * .12], head: [-.08, -.2 * Math.sin(k * Math.PI), .16 * r], spine: [0, 0, -.05 * r], chest: [-.05 * Math.abs(r), 0, 0] }; },
  fold(t, k) { return { lArm: [-.3, -1.2, .05], rArm: [-.3, 1.2, -.05], lFore: [-1.6, 0, 0], rFore: [-1.7, 0, 0], spine: [-.03, 0, .06], head: [.04, Math.sin(t * .5) * .12, -.05], lLeg: [0, 0, .09], rLeg: [.05, 0, -.02], rKnee: [.16, 0, 0], crouch: .012, lGrip: [.4, .1, .4], rGrip: [.4, .1, .4] }; },
  look(t, k) { const a = Math.sin(k * Math.PI * 2) * .75; return { head: [-.06, a, 0], spine: [0, a * .22, 0], chest: [0, a * .15, 0] }; },
  knuckles(t, k) { const r = Math.sin(t * 7) * .08; return { lArm: [-.42, 0, -.3], rArm: [-.4, 0, .32], lFore: [-1.45, 0, 0], rFore: [-1.5 + r, 0, 0], rWrist: [.1, r * 3, .2], head: [.28, .05, 0], spine: [.08, 0, 0], lGrip: [.9, .1, .9], rGrip: [.3, .3, .3] }; },
  hips(t, k) { const sw = Math.sin(t * .6) * .03; return { lArm: [.3, 0, .7], rArm: [.3, 0, -.7], lFore: [-1.3, 0, -1.2], rFore: [-1.3, 0, 1.2], spine: [-.05, 0, sw], chest: [-.04, 0, 0], head: [-.05, Math.sin(k * Math.PI * 2) * .3, 0], lLeg: [0, 0, .06], rLeg: [0, 0, -.06] }; }, /* hands on her hips, taking the room in */
  gauge(t, k) { const tap = Math.max(0, Math.sin(k * Math.PI * 8)) * (k > .3 && k < .7 ? .12 : 0); /* the filter gauge on her left wrist: look, tap it twice, believe it */
    return { lArm: [-.5, 0, -.25], lFore: [-1.7, 0, 0], lWrist: [0, .6, 0], head: [.35, .2, 0], spine: [.05, 0, 0], rArm: [-.45, 0, .35], rFore: [-1.6 - tap, 0, 0], rGrip: [.2, .6, .7] }; },
  neck(t, k) { const r = Math.sin(t * 3.2) * .07; return { lArm: [-.35, 0, .3], lFore: [-2.6 + r, 0, 0], lWrist: [.2, 0, r * 2], head: [.26, .1 + r * .6, -.12], spine: [.04, 0, -.03], lGrip: [.5, .2, .5] }; }, /* a hand to the back of her neck, head rolled into it */
  settle(t, k) { const s = Math.sin(k * Math.PI); return { spine: [0, 0, .07 * s], chest: [0, 0, -.03 * s], lLeg: [0, 0, .1 * s], rLeg: [.06 * s, 0, 0], rKnee: [.2 * s, 0, 0], head: [0, 0, -.05 * s], crouch: .015 * s }; }, /* weight onto the other leg */
};
const FID_LEN = { line: 2.6, shoulder: 2.2, fold: 6.5, look: 3.2, knuckles: 2.8, hips: 5.5, gauge: 3.4, neck: 3, settle: 4 };
function mannerSpeaker() { // who's talking, and where they are, if they're in the room
  if (typeof capCur === 'undefined' || !capCur) return null; const who = capCur.who || '';
  if (!who) return { inner: true }; const radio = /~$/.test(who), name = who.replace(/[~!]$/, '');
  if (name === 'TENDER') return { self: true }; if (radio) return { radio: true };
  let at = allies.find(a => a.name === name && a.h.root.visible);
  if (!at && typeof CREW !== 'undefined' && CREW[name] && CREW[name].h) at = CREW[name];
  if (!at) { let bd = 7; for (const e of enemies) { if (!e.alive) continue; const d = Math.hypot(e.x - player.x, e.z - player.z); if (d < bd && (e.name === name || name === 'HIJACKER' || name === 'CREW')) { bd = d; at = e; } } }
  return { other: true, at };
}
function tenderManner(tgt, p, dt, s) { // s: { free, inCombat, moving, m }
  const M_ = MANNER, W = M_.w, sp = mannerSpeaker(), calm = s.free && !s.inCombat && p.state === 'idle' && !G.zeroG && !G.burn;
  const still = calm && p.speed < .25 && s.m < .1; M_.still = still ? M_.still + dt : 0;
  const want = { self: sp && sp.self && calm ? 1 : 0, listen: sp && sp.other && calm ? 1 : 0, radio: sp && sp.radio && calm && still ? 1 : 0, inner: sp && sp.inner && calm && still ? 1 : 0, hurt: p.hp < 34 && p.state !== 'down' ? 1 : 0, fid: 0 };
  // ---- fidgets: only when she's been standing a while and nobody's talking
  if (still && !sp && M_.still > 2.5) { M_.next -= dt;
    if (!M_.fid && M_.next <= 0) { const pool = ['line', 'shoulder', 'look', 'fold', 'settle', 'hips', 'neck', 'settle', 'look']; pool.push('gauge'); if (HB) pool.push('gauge', 'gauge'); /* on the surface the filter is the clock */ if (M_.still > 40) pool.push('fold', 'hips', 'neck'); /* a long wait wears on her */ if (G.t - M_.lineT < 20) pool.push('knuckles', 'knuckles');
      let k = pool[(Math.random() * pool.length) | 0]; if (M_.forceLine) { k = 'line'; M_.forceLine = false; } else if (k === M_.lastFid) k = pool[(pool.indexOf(k) + 1) % pool.length]; M_.fid = { k, t: 0 }; M_.lastFid = k; } }
  if (M_.fid && (!still || sp)) M_.fid.t = Math.max(M_.fid.t, FID_LEN[M_.fid.k] - .35); // cut it short, gracefully
  if (M_.fid) { M_.fid.t += dt; const L = FID_LEN[M_.fid.k], k = M_.fid.t / L; if (k >= 1) { M_.fid = null; M_.next = 3.5 + Math.random() * 5; } else want.fid = Math.min(1, k * 5) * Math.min(1, (1 - k) * 5); }
  for (const key in want) W[key] = (W[key] || 0) + (want[key] - (W[key] || 0)) * Math.min(1, dt * (want[key] > (W[key] || 0) ? 6 : 8));
  const t = G.t, put = (f, w) => { for (const key in f) { if (key === 'crouch') tgt.crouch += (f.crouch - tgt.crouch) * w; else if (key === 'lClavX') { } else if (tgt[key]) _mix(tgt[key], f[key], w); } };
  if (M_.fid && W.fid > .01) put(FIDGETS[M_.fid.k](t, M_.fid.t / FID_LEN[M_.fid.k]), _ease(W.fid));
  // ---- someone in the room is speaking: look at them, listen
  if (W.listen > .01) { const w = _ease(W.listen); let yaw = 0;
    if (sp && sp.at) { yaw = clamp(angDiff(p.yaw, Math.atan2(sp.at.x - p.x, sp.at.z - p.z)), -1.25, 1.25); M_.lastYawTo = yaw; } else yaw = M_.lastYawTo || 0;
    tgt.head[1] += (yaw * .72 - tgt.head[1]) * w; tgt.head[0] += .05 * w; tgt.head[2] += Math.sign(yaw || 1) * -.06 * w; tgt.spine[1] += yaw * .16 * w; tgt.spine[2] += .03 * w; tgt.rKnee[0] += .1 * w; tgt.lLeg[2] += .04 * w; }
  // ---- a voice on the radio: fingers to her ear
  if (W.radio > .01) { const w = _ease(W.radio); put({ rArm: [-.35, 0, -.3], rFore: [-2.5, 0, 0], rWrist: [.1, 0, -.3], head: [.1, -.22, .14], rGrip: [.75, .2, .2] }, w); }
  // ---- her own thoughts: inward
  if (W.inner > .01) { const w = _ease(W.inner) * (1 - W.fid); tgt.head[0] += .11 * w; tgt.spine[0] += .02 * w; }
  // ---- she speaks: her hands do too
  if (W.self > .01) { const w = _ease(W.self), beat = Math.sin(t * 5.2), b2 = Math.sin(t * 3.1 + 1), open = .5 + .5 * Math.sin(t * 1.3);
    put({ rArm: [-.42 - beat * .08, 0, -.2 - open * .12], rFore: [-1.35 - beat * .22, 0, 0], rWrist: [-.1, b2 * .35, .25 * open], rGrip: [.25 + open * .3, .5, .2] }, w * (still ? 1 : .45));
    put({ lArm: [-.2 - b2 * .05, 0, .2], lFore: [-.7 - b2 * .15, 0, 0], lWrist: [.05, 0, -.15 * open] }, w * (still ? .7 : .2));
    tgt.head[0] += (Math.max(0, beat) * .07 - .02) * w; tgt.head[2] += b2 * .04 * w; tgt.spine[0] += -.03 * w;
    if (sp && M_.lastYawTo) tgt.head[1] += (M_.lastYawTo * .5 - tgt.head[1]) * w * .6; } // she talks to whoever spoke last
  // ---- moving: lean with the acceleration, head into the turn, and a real walk at a slow stick
  const acc = (p.speed - M_.lastSp) / Math.max(dt, 1e-3); M_.lastSp = p.speed; M_.acc += (clamp(acc, -18, 18) - M_.acc) * Math.min(1, dt * 7);
  if (s.free && p.state === 'idle') { tgt.spine[0] += M_.acc * .011; tgt.head[0] -= M_.acc * .005;
    if (p.speed > .4 && p.speed < 2.6 && !s.inCombat) { const k = 1 - (p.speed - .4) / 2.2; tgt.lFore[0] += .35 * k; tgt.rFore[0] += .35 * k; tgt.spine[0] -= .04 * k; tgt.lArm[2] += .04 * k; tgt.rArm[2] -= .04 * k; }
    if (p.speed > 1) { const turn = clamp(angDiff(p.yaw, Math.atan2(p.wishX || 0, p.wishZ || 0)), -.9, .9) * (p.wishM > .3 ? 1 : 0); tgt.head[1] += turn * .5; } }
  // ---- something she could use is close: a glance at it
  if (calm && !sp && !M_.fid && typeof useTarget === 'function') { const u = useTarget(); if (u && Number.isFinite(u.x)) { const yaw = clamp(angDiff(p.yaw, Math.atan2(u.x - p.x, u.z - p.z)), -1.1, 1.1); W.glance = (W.glance || 0) + (1 - (W.glance || 0)) * Math.min(1, dt * 5); tgt.head[1] += (yaw * .7 - tgt.head[1]) * W.glance; tgt.head[0] += .12 * W.glance; } else W.glance = (W.glance || 0) * Math.max(0, 1 - dt * 6); }
  // ---- hurt: an arm across the ribs, one shoulder low
  if (W.hurt > .01) { const w = _ease(W.hurt) * (ACTIONS[p.state] ? .15 : 1); put({ lArm: [-.3, 0, -.38], lFore: [-1.5, 0, 0] }, w * .85); tgt.spine[0] += .14 * w; tgt.spine[2] += .07 * w; tgt.head[0] += .08 * w; tgt.crouch += .03 * w; }
}
// after a fight she checks her line: the next time she's still, that's the fidget she does first
function mannerAfterFight() { MANNER.lineT = G.t; MANNER.fid = null; MANNER.next = .6; MANNER.lastFid = 'look'; MANNER.forceLine = true; }
