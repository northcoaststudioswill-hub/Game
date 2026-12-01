// ---- v2.3: movement tech, moods, fight stances, getting-up styles, friendships, the victory party ----
// Movement tech: every toy has one, and every one trades something away, so nobody is simply better.

// --- movement tech (minigames). Hook called from stepRunners each frame for a runner that can move.
// Sets: u.techSpd (speed multiplier), u.techGrip (steering multiplier), u.techKb (knockback multiplier),
// u.techFlat (can't be hit), and may change dash/jump behaviour. c = this frame's input (dashHold, jumpHold added).
const TECH = {
  battery: { name: 'Charge Sprint', how: 'Hold dash to charge up (it slows and sparks), let go to blast off. A full charge goes a long way.' },
  charger: { name: 'Plug Brake', how: 'Let go of the stick and it stops dead. It also gets going a little slower.' },
  remote: { name: 'Channel Flip', how: 'Push the stick the opposite way and it flips around instantly, losing a bit of speed.' },
  earbud: { name: 'On the Beat', how: 'Run in time with its beat for a speed boost. Off the beat it slows down a little.' },
  doodle: { name: 'Go Flat', how: 'Hold dash to go paper-flat: punches pass right over it, but it can\'t move.' },
  crayon: { name: 'Wax Skid', how: 'Dashes slide further, but it can\'t steer while sliding.' },
  receipt: { name: 'Curl Roll', how: 'Dashes become a rolling tube that goes further, then it wobbles for a moment.' },
  bug: { name: 'Scuttle', how: 'Slow to start, then it scuttles fast and low and often slips out of grabs. Standing still it hunkers down against knockback.' },
  moth: { name: 'Glide', how: 'Hold jump in the air to glide down slowly, but it drifts slower sideways.' },
  seed: { name: 'Plant Feet', how: 'Right after it stops, it\'s planted and hard to shove. It turns more slowly.' },
  coin: { name: 'Edge Roll', how: 'Hold dash to roll on its edge, faster and faster: anyone it rolls into gets rammed. It steers badly and wobbles when it stops.' },
  clip: { name: 'Pogo', how: 'Hold jump to keep bouncing higher and higher, but it can\'t attack while pogoing.' },
};
function techTick(g, u, c, dt) {
  u.techSpd = 1; u.techGrip = 1; u.techKb = 1; u.techFlat = false;
  const m = Math.hypot(c.x, c.y), moving = m > 0.15;
  u.stillT = moving ? 0 : (u.stillT || 0) + dt; u.moveT = moving ? (u.moveT || 0) + dt : 0;
  switch (u.char) {
    case 'battery':                                         // Charge Sprint: hold dash to charge, let go to blast
      if ((c.dashHold || (c.dash && !(u.bchg > 0))) && !u.holding && !(u.z > 0) && u.dashCd <= 0) {
        const was = u.bchg || 0; u.bchg = Math.min(1, was + dt * 1.1); c.dash = false; u.techSpd = 0.45;
        if (Math.random() < 0.35) fx3(g, u.x, u.y, 0.7, { n: 1, col: '#fff6a0', glow: '#ffe020', size: 0.05, spread: 1.5, up: 1.5, life: 0.4 });
        if (was < 1 && u.bchg >= 1) { popText(g, u, 'FULL CHARGE!', '#ffe020', 0.7); tone(1400, 0.1, 'square', 0.03); }
      } else if (u.bchg > 0) {
        const k = u.bchg; u.bchg = 0; u.kx += u.face[0] * (380 + 720 * k); u.ky += u.face[1] * (380 + 720 * k); u.dashT = 0.3 + 0.3 * k; u.dashCd = 1.1; sfx('dash'); if (k > 0.6) { sfx('hit_zap'); popText(g, u, 'ZOOM!', '#ffe020', 0.7); }
        fx3(g, u.x, u.y, 0.5, { n: 6 + 10 * k, col: '#fff6a0', glow: '#ffe020', size: 0.07, spread: 2.5, up: 1, life: 0.5 });
      }
      break;
    case 'charger': if (!moving) { u.mvx *= 0.6; u.mvy *= 0.6; } else if (u.moveT < 0.4) u.techSpd = 0.85; break;
    case 'remote':
      if (moving && (u.mvx * c.x + u.mvy * c.y) < -60 * m) { u.mvx = -u.mvx * 0.7; u.mvy = -u.mvy * 0.7; if (u.toy) u.toy.root.rotation.y += Math.PI; }
      break;
    case 'earbud': { const beat = Math.abs(Math.sin(T * 7.85)); if (moving) u.techSpd = beat > 0.6 ? 1.12 : 0.92; break; }
    case 'doodle': if (c.dashHold && !u.holding && !(u.z > 0)) { u.techFlat = true; u.techSpd = 0; c.dash = false; } break;
    case 'crayon': if (u.dashT > 0) { u.techGrip = 0.1; u.kx *= 1.004; u.ky *= 1.004; } break;
    case 'receipt':
      if (u.dashT > 0) { u.techGrip = 0.3; u.rolledT = 0.6; }
      else if (u.rolledT > 0) { u.rolledT -= dt; if (u.rolledT < 0.35) u.techSpd = 0.55; }
      break;
    case 'bug': if (u.stillT > 0.4) u.techKb = 0.6; if (moving && u.moveT < 0.35) u.techSpd = 0.75; else if (moving && u.moveT > 0.6) { u.techSpd = 1.18; if (u.toy) u.toy.wob.position.y -= 0.05; } break;   // slow start, then a fast low scuttle
    case 'moth': u.glide = u.z > 0 && c.jumpHold; if (u.z > 0 && c.jumpHold && u.vz < 0) { u.vz = Math.max(u.vz, -160); u.techSpd = 0.7; } else if (u.glide) u.techSpd = 0.7; break;
    case 'seed': if (u.stillT > 0 && u.stillT < 0.8) u.techKb = 0.55; u.techGrip = 0.75; break;
    case 'coin':
      if (c.dashHold && moving && !u.holding) { u.edgeT = Math.min(1.2, (u.edgeT || 0) + dt); u.techSpd = 1 + u.edgeT * 0.35; u.techGrip = 0.35; c.dash = false; }
      else if (u.edgeT > 0.3) { u.edgeT = 0; u.wobbleT = 0.45; popText(g, u, 'WOBBLE', '#ffd23f', 0.6); }
      else u.edgeT = 0;
      if (u.wobbleT > 0) { u.wobbleT -= dt; u.techSpd = 0.3; }
      break;
    case 'clip':
      if (c.jumpHold && !(u.z > 0) && !u.holding && u.stun <= 0) { u.pogo = Math.min(3, (u.pogo || 0) + 1); u.z = 2; u.vz = 420 + u.pogo * 90; u.jumping = true; u.kicked = true; sfx('hop'); }
      if (!c.jumpHold && !(u.z > 0)) u.pogo = 0;
      if (u.pogo) c.punch = false;
      break;
  }
}

// --- moods: how a toy feels about the game so far, from its place on the board. Changes how it carries itself.
const MOOD_LINES = { cocky: ['TOO EASY.', 'TRY TO KEEP UP.', 'YOU SEE THAT?'], nervous: ['IS IT WARM IN HERE?', 'OKAY. OKAY OKAY OKAY.', 'NOBODY PANIC.'], sulky: ['...', 'WHATEVER.', 'NOT FAIR.'], beaming: ['BEST. DAY. EVER.', 'DID EVERYONE SEE THAT?', 'WOOO!'] };
const MOOD_NAME = { cocky: 'Cocky', nervous: 'Nervous', sulky: 'Sulky', beaming: 'Beaming' };
function updateMoods() {
  if (!G || !G.players) return;
  const fans = G.players.map(p => p.fans), top = Math.max(...fans), low = Math.min(...fans);
  for (const p of G.players) {
    const second = Math.max(...G.players.filter(o => o !== p).map(o => o.fans));
    let m = null;
    if (p.beamRounds > 0) m = 'beaming';
    else if ((p.lossStreak || 0) >= 2) m = 'sulky';
    else if (p.fans === top && p.fans - second >= 3) m = 'cocky';
    else if (p.fans === low && top - p.fans >= 5) m = 'nervous';
    p.moodState = m;
    if (p.toy) p.toy.persona = m;
  }
}
// after each round minigame: winners beam for a round, last places build a losing streak
function moodAfterMinigame(ranks) {
  if (!G) return;
  const worst = Math.max(...Object.values(ranks));
  for (const p of G.players) {
    const r = ranks[p.seat];
    p.beamRounds = Math.max(0, (p.beamRounds || 0) - 1);
    if (r === 0) { p.beamRounds = 1; p.lossStreak = 0; }
    else if (r === worst) p.lossStreak = (p.lossStreak || 0) + 1;
    else p.lossStreak = 0;
  }
  updateMoods();
}
// applied inside toyTick before the limbs (so the limbs follow): posture, bounce and expression for each mood
function moodPose(t, s, dt, limp) {
  const m = t.persona; if (!m || limp || t.emote || t.act) return;
  if (m === 'cocky') { t.wob.rotation.x -= 0.09; if (s.moving) t.wob.position.y += Math.abs(Math.sin(t.phase)) * 0.05; if (!s.moving && Math.random() < dt * 0.3) t.glance = [0, 0.5]; }
  if (m === 'nervous') { t.wob.rotation.x += 0.08; t.wob.rotation.z += (Math.random() - 0.5) * 0.03; if (Math.random() < dt * 1.5) t.glance = [rand(-1, 1), rand(-0.2, 0.3)]; }
  if (m === 'sulky') { t.wob.rotation.x += 0.16; t.wob.scale.y *= 0.95; if (!s.moving && ['happy'].includes(t.mood)) setMood(t, 'sad'); }
  if (m === 'beaming') { t.wob.position.y += Math.abs(Math.sin(T * 6 + t.seed)) * (s.moving ? 0.05 : 0.03); if (!s.moving && t.mood === 'happy') setMood(t, 'big'); }
}

// --- fight stances: in a fight, a standing toy holds its own ready pose (arms come from stanceArm)
const STANCE = {
  battery: 'buzz', charger: 'cordback', remote: 'aim', earbud: 'bounce', doodle: 'scribble', crayon: 'poke', receipt: 'guardup',
  bug: 'hunker', moth: 'shyhover', seed: 'wide', coin: 'shadowbox', clip: 'boxer',
};
function stanceTick(t, s, dt, limp) {
  if (!s.fight || limp || s.moving || t.act || t.emote || s.carry || s.punch) return;
  const a = T * 8 + t.seed;
  switch (STANCE[t.id]) {
    case 'buzz': t.wob.position.y += Math.abs(Math.sin(a * 1.5)) * 0.04; s.quirkArm = 'guard'; break;
    case 'cordback': t.wob.rotation.x += 0.08; s.quirkArm = 'cordback'; break;
    case 'aim': s.quirkArm = 'point'; break;
    case 'bounce': t.wob.position.y += Math.abs(Math.sin(T * 7.85)) * 0.08; s.quirkArm = 'guard'; break;
    case 'scribble': t.wob.rotation.z += Math.sin(a) * 0.06; s.quirkArm = 'guard'; break;
    case 'poke': t.wob.rotation.x += 0.15; s.quirkArm = 'point'; break;
    case 'guardup': s.quirkArm = 'guardhigh'; break;
    case 'hunker': t.wob.scale.y *= 0.88; t.wob.position.y -= 0.04; s.quirkArm = 'guard'; break;
    case 'shyhover': t.wob.position.y += 0.12 + Math.sin(a * 0.4) * 0.05; t.wob.rotation.x += 0.12; s.quirkArm = 'guardhigh'; break;
    case 'wide': t.wob.rotation.z += Math.sin(a * 0.3) * 0.04; s.quirkArm = 'guard'; s.wideLegs = true; break;
    case 'shadowbox': s.quirkArm = Math.sin(a * 0.9) > 0 ? 'jabL' : 'jabR'; t.wob.position.y += Math.abs(Math.sin(a)) * 0.03; break;
    case 'boxer': t.wob.position.y += Math.abs(Math.sin(a * 1.2)) * 0.07; s.quirkArm = 'guard'; break;
  }
}
// extra arm poses for stances (returns true when it set the targets)
function stanceArm(kind, L, A, sd, tg1, tg2) {
  if (kind === 'guard') { tg1.set(A.x + sd * 0.12, A.y - 0.05, A.z + 0.12); tg2.set(A.x + sd * 0.02, A.y + 0.12, A.z + 0.28); return true; }
  if (kind === 'guardhigh') { tg1.set(A.x + sd * 0.1, A.y + 0.05, A.z + 0.1); tg2.set(A.x + sd * 0.02, A.y + 0.28, A.z + 0.2); return true; }
  if (kind === 'cordback') { if (sd === 1) { tg1.set(A.x + 0.1, A.y, A.z - L.l1 * 0.7); tg2.set(A.x + 0.15, A.y + 0.15, A.z - L.l1 - L.l2 * 0.5); } else { tg1.set(A.x - 0.1, A.y - 0.05, A.z + 0.15); tg2.set(A.x - 0.02, A.y + 0.1, A.z + 0.3); } return true; }
  if (kind === 'jabL' || kind === 'jabR') { const out = (kind === 'jabL') === (sd === -1); if (out) { tg1.set(A.x, A.y + 0.05, A.z + L.l1 * 0.9); tg2.set(A.x - sd * 0.03, A.y + 0.08, A.z + L.l1 + L.l2 * 0.9); } else { tg1.set(A.x + sd * 0.1, A.y - 0.04, A.z + 0.1); tg2.set(A.x + sd * 0.02, A.y + 0.14, A.z + 0.25); } return true; }
  return false;
}

// --- getting up: each toy recovers from a knockdown its own way (played as a short act)
const GETUP_LINE = { battery: 'BZZT!', charger: 'ugh...', remote: 'REBOOTING...', earbud: '♪ back! ♪', doodle: 'REDRAWN!', crayon: 'STILL SHARP.', receipt: '(unfolds)', bug: 'SKRT!', moth: '...okay.', seed: 'BOUNCE BACK.', coin: 'MEANT THAT.', clip: 'BOING!' };
function getupTick(t, k) {
  const e = Math.sin(Math.min(1, k) * Math.PI);
  switch (t.id) {
    case 'battery': if (k < 0.3) t.wob.scale.y *= 0.8; else t.wob.position.y += e * 0.35; break;                         // jolts upright
    case 'charger': t.wob.rotation.x += (1 - k) * 0.6; t.wob.scale.y *= 0.9 + k * 0.1; break;                             // groans, drags itself up
    case 'remote': t.wob.rotation.z += Math.sin(k * 60) * 0.06 * (1 - k); break;                                         // reboot shudder
    case 'earbud': t.wob.position.y += Math.abs(Math.sin(k * Math.PI * 3)) * 0.15 * (1 - k); break;                      // bounces back on the beat
    case 'doodle': t.wob.scale.x *= 1 + Math.sin(k * 50) * 0.1 * (1 - k); break;                                         // redraws itself
    case 'crayon': t.wob.rotation.z += Math.sin(k * 30) * 0.12 * (1 - k); break;                                         // dusts itself off
    case 'receipt': t.wob.scale.y *= 0.4 + k * 0.6; break;                                                               // unfolds
    case 'bug': t.wob.rotation.x += (1 - k) * Math.PI; break;                                                            // flips back over
    case 'moth': t.wob.position.y += e * 0.4; break;                                                                     // flutters up
    case 'seed': t.wob.scale.y *= 0.5 + k * 0.5; break;                                                                  // sprouts back up
    case 'coin': t.root.rotation.y += (1 - k) * Math.PI * 3; break;                                                      // spins back upright
    case 'clip': { const q = 1 + e * 0.4; t.wob.scale.y *= q; t.wob.position.y += e * 0.3; break; }                      // springs up
  }
}

// --- friendships: pairs who look out for each other
const FRIENDS = [
  ['seed', 'moth', 'COME SIT BY THE LIGHT.', 'THANK YOU.'], ['doodle', 'crayon', 'WE MAKE A GREAT TEAM!', 'COLOURED IN!'],
  ['charger', 'battery', 'GOT YOU, BUDDY.', 'BZZT! (Hug!)'], ['clip', 'charger', 'ALL UNTANGLED.', 'YOU\'RE A GOOD ONE.'],
  ['bug', 'moth', 'STICK WITH ME.', '...okay.'], ['clip', 'receipt', 'FILED AND SAFE.', 'MUCH OBLIGED.'],
];
function friendOf(a, b) { for (const f of FRIENDS) { if (f[0] === a && f[1] === b) return [f[2], f[3]]; if (f[1] === a && f[0] === b) return [f[3], f[2]]; } return null; }
// in a minigame: when a toy gets back up and a friend is close, they high-five
function friendGetup(g, u) {
  for (const v of g.us) {
    if (v === u || !v.toy || !v.alive || v.out >= 0 || v.stun > 0) continue;
    const fl = friendOf(v.char, u.char); if (!fl || Math.hypot(v.x - u.x, v.y - u.y) > 180) continue;
    emote(v.toy, 'cheer', 0.9); emote(u.toy, 'cheer', 0.9); popText(g, v, fl[0], COLORS[v.seat], 0.75); babble(v.char, 3); sfx('ok'); return;
  }
}
