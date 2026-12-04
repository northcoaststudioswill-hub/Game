// ---- v4.13 arena combat, party-brawler style ----
// Will: "Keep working on the in arena combat" and make hits feel "more like party animals".
// Party brawlers feel good because hits are heavy, toys are wobbly, and fighting has a rhythm of stamina,
// dizziness and knock-outs. This file adds, to every fighting minigame (the ones with grab):
//  - HIT-STOP: the whole game freezes for a few hundredths of a second when a hit lands (longer for big hits)
//  - STUMBLES: a hit toy staggers back and can barely steer for a moment
//  - STAMINA: dashing/rolling, charging a haymaker, carrying and swinging a toy all tire you out; at zero you
//    can't roll, your haymaker fizzles and you drop whoever you're carrying. It comes back when you rest.
//  - DODGE ROLL: the dash (Y) is a quick flip with a split second where nothing can hit or grab you
//  - HEADBUTT: press X while carrying someone. Big dizzy for them, a little for you, and sometimes you see stars too
//  - DIZZY METER: the hidden three-hits-and-DIZZY count is now a little meter over each toy that drains slowly
//  - KNOCKED OUT: mash any button to wake up sooner
//  - CPU PERSONALITIES (FIGHTSTYLE) and GRUDGES: a CPU that gets hit goes after whoever did it for a while
//  - FIGHT STATS: who landed the most hits, KOs, throws and dodges, on the finish screen

let HITSTOP = 0;
// --- physics-based sounds (Party Animals' devs moved from event-triggered sounds to sounds made by the physics):
// how hard two things meet decides how loud, how deep and how long the thud is. kind: toy (soft, squishy),
// land (feet on the floor), wall (hollow wood knock), prop (a light clack). rel: impact speed (physics units/s).
let _sndT = 0, _sndN = 0;
function impactSnd(rel, kind = 'toy') {
  if (TEST || !AC) return;
  const p = clamp((rel - 3) / 10, 0, 1.6); if (p <= 0.02) return;
  if (T - _sndT > 0.05) { _sndT = T; _sndN = 0; } if (++_sndN > 3) return;      // no more than a few at once
  try {
    const v = 0.015 + 0.05 * p, j = rand(0.9, 1.1);
    if (kind === 'toy') { noise(0.05 + 0.05 * p, v, (260 - 70 * p) * j); tone((150 - 40 * p) * j, 0.08 + 0.06 * p, 'sine', v * 0.9, -50); }
    else if (kind === 'land') { noise(0.04 + 0.03 * p, v * 0.8, 180 * j); tone(90 * j, 0.06 + 0.04 * p, 'sine', v * 0.7, -30); }
    else if (kind === 'wall') { noise(0.03 + 0.04 * p, v, (520 - 120 * p) * j); tone((210 - 50 * p) * j, 0.1 + 0.05 * p, 'triangle', v * 0.7, -70); }
    else { noise(0.02 + 0.02 * p, v * 0.7, 1800 * j); tone(700 * j, 0.04, 'triangle', v * 0.4, -200); }
    if (p > 0.9 && INST && INST.kick) INST.kick(AC.currentTime, 0.15 + 0.15 * p);   // the big ones get a body thump
  } catch (e) { }
}
function hitStop(s) { if (TEST) return; HITSTOP = Math.max(HITSTOP, s); }

const STA_MAX = 100;
// how each toy fights when a CPU plays it. roll: how keen it is to dodge an incoming hit. hay: haymaker appetite.
// grab: grab appetite. swing: how long it likes to spin a giant swing. kick: dropkick appetite. butt: headbutts.
// range: the distance it likes to keep (0 = right in your face). grudge: how long it holds one (s).
const FIGHTSTYLE = {
  battery: { name: 'rusher', roll: 0.2, hay: 1.6, grab: 0.8, swing: 0.6, kick: 1.2, butt: 0.6, range: 0, grudge: 7 },
  charger: { name: 'lasso wrangler', roll: 0.3, hay: 0.8, grab: 1.6, swing: 0.9, kick: 0.6, butt: 0.4, range: 90, grudge: 6 },
  remote: { name: 'jabber', roll: 0.45, hay: 0.5, grab: 0.6, swing: 0.4, kick: 0.6, butt: 0.3, range: 60, grudge: 4 },
  earbud: { name: 'counter-puncher', roll: 0.85, hay: 1.2, grab: 0.6, swing: 0.5, kick: 0.5, butt: 0.3, range: 80, grudge: 5 },
  doodle: { name: 'trickster', roll: 0.75, hay: 0.6, grab: 0.8, swing: 0.8, kick: 1.1, butt: 0.4, range: 50, grudge: 4 },
  crayon: { name: 'brawler', roll: 0.25, hay: 1.2, grab: 1.0, swing: 0.7, kick: 0.8, butt: 1.0, range: 0, grudge: 8 },
  receipt: { name: 'wrapper', roll: 0.35, hay: 0.7, grab: 1.5, swing: 0.8, kick: 0.5, butt: 0.6, range: 20, grudge: 6 },
  bug: { name: 'hit-and-run', roll: 0.6, hay: 0.8, grab: 0.7, swing: 0.4, kick: 1.3, butt: 0.5, range: 70, grudge: 5 },
  moth: { name: 'kiter', roll: 0.8, hay: 0.4, grab: 0.5, swing: 0.4, kick: 1.5, butt: 0.2, range: 120, grudge: 3 },
  seed: { name: 'turtle', roll: 0.15, hay: 1.0, grab: 0.8, swing: 0.6, kick: 0.3, butt: 1.2, range: 0, grudge: 9 },
  coin: { name: 'gambler', roll: 0.3, hay: 2.0, grab: 0.7, swing: 1.0, kick: 1.0, butt: 0.8, range: 0, grudge: 6 },
  clip: { name: 'grappler', roll: 0.35, hay: 0.6, grab: 1.8, swing: 1.0, kick: 0.6, butt: 1.0, range: 10, grudge: 6 },
};
const FS = u => FIGHTSTYLE[u.char] || FIGHTSTYLE.remote;
const GRUDGE_LINE = ['YOU!', 'GET BACK HERE!', 'OH, IT\'S ON!', 'THAT\'S IT!', 'REMATCH!'];

// every frame, for each runner in a fighting game, right after its input is read (people and CPUs)
function combatPre(g, u, c, dt, o) {
  if (!o.grab) return;
  if (u.sta == null) { u.sta = STA_MAX; u.staRest = 0; }
  u.iframe = Math.max(0, (u.iframe || 0) - dt); u.dodgeT = Math.max(0, (u.dodgeT || 0) - dt); u.stumbleT = Math.max(0, (u.stumbleT || 0) - dt);
  // the dizzy meter drains a while after the last hit
  if (u.daze > 0 && T - (u.dazeT || -9) > 1.4) u.daze = Math.max(0, u.daze - dt * 0.9);
  // knocked out: mash to wake up sooner
  if (u.ko > 0 && !u.heldBy && c.mash) { u.ko = Math.max(0.05, u.ko - 0.22); u.koMash = 0.25; if (u.toy) toySquash(u.toy, 0.3); }
  u.koMash = Math.max(0, (u.koMash || 0) - dt);
  if (SEATS[u.seat].cpu && !u.dummy) { cpuFight(g, u, c, dt, o); cpuEdgeSense(g, u, c); }   // and still mind the edges
  // stumbling: the toy reels back and can barely steer
  if (u.stumbleT > 0) { const k = 0.25 + 0.75 * (1 - u.stumbleT / 0.5); c.x *= k; c.y *= k; c.dash = false; }
  // --- stamina
  let use = 0;
  if (u.holding) use += 9 * dt;
  if (u.windT > 0) use += 34 * dt;
  if (u.charge > 0.08) use += 14 * dt;
  if (u.hang > 0) use += 6 * dt;
  const canRoll = !o.noDash && c.dash && u.dashCd <= 0 && !u.holding && !(u.stun > 0) && !(u.z > 0) && !u.heldBy && !(u.hang > 0) && !(u.frozen > 0);
  if (canRoll) {
    if (u.sta < 22) { c.dash = false; if (!SEATS[u.seat].cpu && !(u.tiredT > g.t)) { u.tiredT = g.t + 1.2; popText(g, u, 'TOO TIRED!', '#c9e0ff', 0.6); sfx('no'); } }
    else { use += 22; u.dodgeT = 0.34; u.iframe = 0.26; recU(u, 'rolls'); sfx('whoosh'); fx3(g, u.x, u.y, 0.1, { n: 5, col: '#efe2c8', size: 0.09, spread: 1.2, up: 0.4, life: 0.4 }); }
  }
  if (use > 0) { u.sta = Math.max(0, u.sta - use); u.staRest = 0.6; }
  else { u.staRest -= dt; if (u.staRest <= 0) u.sta = Math.min(STA_MAX, u.sta + dt * (u.holding ? 0 : 30)); }
  if (u.sta <= 0) {
    if (u.charge > 0.08) { c.punchHold = false; u.charge = Math.min(u.charge, 0.3); }   // the haymaker fizzles
    if (u.windT > 0) { throwHeld(g, u, Math.min(1, u.windT)); u.windT = 0; popText(g, u, 'PUFF... PUFF...', '#c9e0ff', 0.6); }
    else if (u.holding) { const v = u.holding; releaseHeld(u, v, 80); popText(g, u, 'TOO HEAVY!', '#c9e0ff', 0.7); }
    u.sta = 0.01; u.staRest = 1.0;
  }
  // --- headbutt: X while carrying someone
  if (c.punch && u.holding && !(u.windT > 0) && (u.punchCd || 0) <= 0 && !(u.stun > 0)) { headbutt(g, u); c.punch = false; }
}
// syncToy hook: the toy does a quick tumble-flip through the roll
function dodgeLook(u, t) {
  if (!(u.dodgeT > 0) || !t) return;
  const k = 1 - u.dodgeT / 0.34;
  t.wob.rotation.x = k * Math.PI * 2; t.root.position.y += Math.sin(k * Math.PI) * 0.45;
}
// a hit (punch, kick, throw) about to land on v: true if v rolled out of the way
function dodged(g, v, by) {
  if (!(v.iframe > 0)) return false;
  if (!(v.dodgedT > g.t)) { v.dodgedT = g.t + 0.4; popText(g, v, pick(['DODGED!', 'MISSED ME!', 'NOPE!']), '#9fe8ff', 0.8); recU(v, 'dodges'); tone(900, 0.08, 'triangle', 0.03, 400);
    if (by && by.toy) { by.stumbleT = Math.max(by.stumbleT || 0, 0.25); } }
  return true;
}
// every landed hit: freeze, stumble, and (for CPUs) a grudge
function hitLanded(g, u, v, pow, nx, ny) {
  hitStop(clamp(0.03 + 0.035 * pow, 0.03, 0.14));
  v.stumbleT = Math.max(v.stumbleT || 0, clamp(0.18 + 0.12 * pow, 0.18, 0.5));
  v.kx += nx * 60 * pow; v.ky += ny * 60 * pow;                       // a stagger step back
  if (v.sta != null) v.sta = Math.max(0, v.sta - 6 * pow);              // getting hit is tiring too
  if (u && u !== v && SEATS[v.seat].cpu) {
    const had = v.ai.grudge === u && v.ai.grudgeT > g.t;
    v.ai.grudge = u; v.ai.grudgeT = g.t + FS(v).grudge;
    if (!had && Math.random() < 0.45 && !(v.grudgeSay > g.t)) { v.grudgeSay = g.t + 6; popText(g, v, pick(GRUDGE_LINE), '#ff9a8a', 0.7); }
  }
}
// Party Animals' developer: "the effect of a simple punch will vary based on your position, your enemy's position,
// speed, stamina, and where you land the punch." Here: how fast you're moving into them, and which side you hit.
function hitMod(g, u, v, nx, ny) {
  let k = 1, daze = 0;
  const app = (u.mvx + u.kx * 0.6) * nx + (u.mvy + u.ky * 0.6) * ny, rk = clamp((app - 120) / 160, 0, 1);   // running (or dashing) into them
  k *= 1 + 0.6 * rk; daze += 0.6 * rk;
  const dot = v.face ? v.face[0] * nx + v.face[1] * ny : -1;          // > 0: they're facing away from the punch
  const back = dot > 0.5 && !(v.ko > 0), side = !back && dot > -0.5;
  if (back) { k *= 1.35; daze += 0.6; } else if (side) { k *= 1.12; daze += 0.25; }
  if (back && !(v.backSay > g.t)) { v.backSay = g.t + 1.5; popText(g, v, pick(['FROM BEHIND!', 'SNEAK ATTACK!', 'BLINDSIDED!']), '#ffb0f0', 0.75); recU(u, 'backstabs'); }
  else if (rk > 0.6 && !(u.runSay > g.t)) { u.runSay = g.t + 1.5; popText(g, u, 'RUNNING PUNCH!', '#ffe680', 0.7); }
  return { k, daze };
}
function headbutt(g, u) {
  const v = u.holding; if (!v) return;
  u.punchCd = 0.7; toyAct(u.toy, 'headbutt'); recU(u, 'headbutts');
  hitStop(0.1); SHAKE = Math.max(SHAKE, 10); sfx('kick'); meatHit(1.6);
  popText(g, v, pick(['BONK!', 'CONK!', 'NOGGIN!']), '#ffcf3a', 1.1);
  const mid = [(u.x + v.x) / 2, (u.y + v.y) / 2]; hitBurst(g, mid[0], mid[1], '#ffe680', 1.1);
  fx3(g, mid[0], mid[1], 1.2, { n: 10, col: '#fff2b0', glow: '#ffb020', size: 0.1, spread: 2.5, up: 2 });
  v.lastHit = { u, t: T };
  v.daze = (v.daze || 0) + 1.6; v.dazeT = T; v.esc = Math.max(0, (v.esc || 0) - 2);   // dazed: harder to wriggle free
  if (v.toy) toyHit(v.toy, u.face[0], u.face[1], 1.4);
  if (v.daze >= 3) { releaseHeld(u, v, 120); dazeHit(g, v); }
  // and it hurts your own head too
  u.daze = (u.daze || 0) + 0.7; u.dazeT = T;
  if (u.daze >= 3 || Math.random() < 0.12) { popText(g, u, 'OUCH, MY HEAD!', '#e9e4ff', 0.8); if (u.holding) releaseHeld(u, u.holding, 60); dazeHit(g, u); }
}

// --- CPUs: their personality, their grudges, and reacting to what's coming at them
// what's about to hit this CPU right now (the moment to roll): a haymaker about to be let go, a dropkick flying in,
// a giant swing about to let go nearby, or a thrown toy heading its way
function cpuThreat(g, u) {
  for (const v of g.us) {
    if (v === u || !v.alive || v.out >= 0 || v.heldBy || v.falling || (u.team != null && v.team === u.team)) continue;
    const dx = u.x - v.x, dy = u.y - v.y, d = Math.hypot(dx, dy) || 1, facing = (dx * v.face[0] + dy * v.face[1]) / d;
    const reach = 64 + ((ATTACKS[v.char] || { reach: 0 }).reach) + 26 + v.r + u.r;
    if (v.charge > HAY_MIN && d < reach + 40 && facing > 0.6) {
      const cpu = SEATS[v.seat].cpu;
      if (cpu ? v.ai.charge > 0 && v.ai.charge < 0.07 : v.charge > HAY_FULL * 0.75) return v;     // about to be let go
    }
    if (v.jumping && v.z > 0 && d < 150 && facing > 0.7 && (v.mvx * dx + v.mvy * dy + v.kx * dx + v.ky * dy) > 0) return v;   // a dropkick flying in
    if (v.windT > 0.45 && d < 140) return v;                              // a giant swing about to let go
    if (v.wasThrown > 0.6 && d < 170) { const sp = Math.hypot(v.kx, v.ky) || 1; if ((v.kx * dx + v.ky * dy) / (sp * d) > 0.8) return v; }   // a toy thrown at it
  }
  return null;
}
function cpuFight(g, u, c, dt, o) {
  const S = FS(u);
  if (u.ko > 0 && Math.random() < 0.12) c.mash = true;                 // CPUs mash awake too
  if (u.stun > 0 || u.heldBy || u.hang > 0) return;
  // a grudge: go after whoever hit you (unless it's down, or the edge is close)
  const gr = u.ai.grudge;
  if (gr && u.ai.grudgeT > g.t && gr.alive && gr.out < 0 && !gr.falling && !gr.heldBy && !u.holding) {
    const dx = gr.x - u.x, dy = gr.y - u.y, d = Math.hypot(dx, dy) || 1;
    if (!g.edgeDist || g.edgeDist(gr) > 30) { c.x = c.x * 0.3 + dx / d * 0.85; c.y = c.y * 0.3 + dy / d * 0.85; }
    if (d < 70) u.face = [dx / d, dy / d];
  }
  // spacing: the kiters back off to their favourite distance, the rushers close in
  let near = null, nd = 1e9;
  for (const v of g.us) { if (v === u || !v.alive || v.out >= 0 || v.falling || v.heldBy || (u.team != null && v.team === u.team)) continue; const d = Math.hypot(v.x - u.x, v.y - u.y); if (d < nd) { nd = d; near = v; } }
  if (!near) return;
  const dx = near.x - u.x, dy = near.y - u.y, d = nd || 1;
  if (S.range > 30 && d < S.range && !u.holding && !(near.ko > 0) && (!g.edgeDist || g.edgeDist(u) > 120) && Math.random() < 0.5) { c.x = -dx / d * 0.8; c.y = -dy / d * 0.8; }
  // see a hit coming? Read the moment it lands and roll out of the way (sideways), once per attack
  const threat = cpuThreat(g, u);
  if (threat && u.dashCd <= 0 && u.sta > 25 && !u.holding && !(u.ai.readT > g.t)) {
    u.ai.readT = g.t + 0.5;                                              // one read per attack: it either sees it or it doesn't
    if (Math.random() < 0.75 * S.roll) {
      const tx = u.x - threat.x, ty = u.y - threat.y, tl = Math.hypot(tx, ty) || 1, sd = Math.random() < 0.5 ? 1 : -1;
      let rx = -ty / tl * sd, ry = tx / tl * sd;
      if (g.edgeDist && g.edgeDist({ x: u.x + rx * 120, y: u.y + ry * 120, r: u.r, z: 0 }) < 30) { rx = -rx; ry = -ry; }
      u.face = [rx, ry]; c.x = rx; c.y = ry; c.dash = true;
    }
  }
  // haymaker appetite, grab appetite, headbutts, longer giant swings: in character
  if (!u.holding && d < 150 && d > 60 && Math.random() < 0.004 * S.hay && !(u.ai.charge > 0) && u.sta > 40) { u.face = [dx / d, dy / d]; u.ai.charge = rand(0.5, 1.0); }
  if (!u.holding && d < 78 && Math.random() < 0.006 * S.grab && !(near.rootT > 0)) { u.face = [dx / d, dy / d]; c.grab = true; }
  if (u.holding && !(u.windT > 0) && u.holdT > 0.25 && u.holdT < 1.0 && Math.random() < 0.02 * S.butt && (u.punchCd || 0) <= 0) c.punch = true;
  if (u.windT > 0 && u.ai.windFor > 0 && !u.ai.swingSet) { u.ai.swingSet = true; u.ai.windFor = Math.min(1.1, u.ai.windFor * (0.6 + 0.5 * S.swing)); }
  if (!(u.windT > 0)) u.ai.swingSet = false;
  // dropkick appetite (the base game already sometimes jumps in; the keen ones do it more)
  if (o.grab && !o.noJump && !(u.z > 0) && !u.holding && d > 70 && d < 170 && Math.random() < 0.003 * S.kick) { u.face = [dx / d, dy / d]; c.jump = true; u.ai.kickAt = near; }
}

// --- the look: dizzy meter and stars, stamina ring, wake-up mash hint
function combatDraw(g) {
  if (!g.grabGame) return;
  for (const u of g.us) {
    if (!u.toy || !u.alive || u.out >= 0 || u.falling) continue;
    const q = u.toy.root.position;
    const [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + (HEADTOP[u.char] || 1.3) * u.toy.root.scale.y + 0.35, q.z));
    // dizzy meter: three pips that fill with hits
    if (u.daze > 0.05 && !(u.ko > 0) && !(u.dizzy > 0)) {
      for (let k = 0; k < 3; k++) {
        const f = clamp(u.daze - k, 0, 1), x = sx - 18 + k * 18;
        ctx.beginPath(); ctx.arc(x, sy, 7, 0, 7); ctx.fillStyle = 'rgba(30,20,10,0.55)'; ctx.fill();
        if (f > 0) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.arc(x, sy, 7, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.closePath(); ctx.fillStyle = u.daze > 2 ? (Math.floor(T * 8) % 2 ? '#ffd23f' : '#ff7a3a') : '#ffd23f'; ctx.fill(); }
        ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(x, sy, 7, 0, 7); ctx.stroke();
      }
    }
    // dizzy: little stars circling the head
    if (u.dizzy > 0 && !(u.ko > 0)) for (let k = 0; k < 4; k++) { const a = T * 6 + k * Math.PI / 2; txt(k % 2 ? '✦' : '★', sx + Math.cos(a) * 24, sy + 6 + Math.sin(a) * 8, 14, k % 2 ? '#fff6c0' : '#ffd23f', 'center', 3); }
    // stamina: a ring at the feet, only when it's not full
    if (u.sta != null && u.sta < STA_MAX - 0.5 && !(u.ko > 0)) {
      const [fx, fy] = toScreen(new THREE.Vector3(q.x, q.y + 0.03, q.z)), k = u.sta / STA_MAX, low = u.sta < 22;
      ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,12,6,0.45)'; ctx.beginPath(); ctx.ellipse(fx, fy, 30, 11, 0, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.strokeStyle = low ? (Math.floor(T * 6) % 2 ? '#ff7a5a' : '#ffd0a0') : '#7fe0ff';
      ctx.beginPath(); ctx.ellipse(fx, fy, 30, 11, 0, Math.PI * 0.85 - Math.PI * 0.7 * k, Math.PI * 0.85); ctx.stroke(); ctx.restore();
    }
    // knocked out, and a person: tell them to mash
    if (u.ko > 0 && !SEATS[u.seat].cpu && !u.heldBy) txt(u.koMash > 0 ? 'WAKE UP!' : 'MASH!', sx, sy - 34 + (u.koMash > 0 ? -3 : 0), 15, '#ffe680', 'center', 4);
  }
}

// --- fight stats: counted per minigame (rec() in profiles.js feeds this)
function fightTally(seat, key, n) {
  const g = window.__g; if (!g || !g.grabGame || g.done) return;
  const f = g.fight || (g.fight = {}); const t = f[seat] || (f[seat] = {}); t[key] = (t[key] || 0) + n;
}
const FIGHT_STATS = [
  ['kos', 'KNOCKOUTS', '#ff7ab0'], ['knockoffs', 'RING-OUTS', '#ff6b5a'], ['hits', 'MOST HITS', '#ffcf3a'], ['throws', 'THROWS', '#7dd3ff'],
  ['backstabs', 'SNEAK ATTACKS', '#ffb0f0'], ['dodges', 'DODGES', '#9fe8ff'], ['headbutts', 'HEADBUTTS', '#ffb060'], ['haymakers', 'HAYMAKERS', '#ff9a2e'],
  ['grabs', 'GRABS', '#c49bff'], ['climbs', 'COMEBACKS', '#7dff8a'], ['rolls', 'ROLLS', '#b0e0ff'], ['pickups', 'PICKUPS', '#ffe680'],
];
// v4.15: the card fills up: the first four stats anyone scored, in order of how exciting they are. Ties share the slot.
function fightStatsDraw(g, seats) {
  if (!g.grabGame || !g.fight) return;
  const rows = [];
  for (const [k, label, col] of FIGHT_STATS) {
    const bv = Math.max(0, ...seats.map(s => (g.fight[s] || {})[k] || 0)); if (bv <= 0) continue;
    const who = seats.filter(s => ((g.fight[s] || {})[k] || 0) === bv); if (who.length > 2) continue;   // a three-way tie says nothing
    rows.push([label, col, who, bv]); if (rows.length >= 4) break;
  }
  if (!rows.length) return;
  const n = rows.length, w = 220, x0 = W / 2 - (n * w) / 2, y = H - 118;
  panel(x0 - 14, y - 26, n * w + 28, 88, 'rgba(255,244,224,0.92)', INK, 14, 3);
  txt('FIGHT STATS', W / 2, y - 40, 16, '#fff', 'center', 4);
  rows.forEach(([label, col, who, v], i) => {
    const x = x0 + i * w + w / 2;
    txt(label, x, y, 14, col, 'center', 3);
    who.forEach((s, j) => drawPortrait(SEATS[s].char, x - 62 + j * 24, y + 30, who.length > 1 ? 38 : 46, SEATS[s].look));
    txt(String(v), x + (who.length > 1 ? 4 : -4), y + 30, 28, INK, 'center', 0);
    txtFit(who.length > 1 ? who.map(s => CASTI[SEATS[s].char].name.split(' ').pop()).join(' & ') : CASTI[SEATS[who[0]].char].name, x + 60, y + 30, 13, who.length > 1 ? '#5a4636' : COLORS[who[0]], 84, 'center', 0);
  });
}
